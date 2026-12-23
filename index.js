import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { appendFile, mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import os from 'node:os';

export const name = 'voice-control';
export const inject = ['webServer'];

const HERE = dirname(fileURLToPath(import.meta.url));
const requireHere = createRequire(import.meta.url);
let pinyin = null;
try {
  pinyin = requireHere('./vendor/pinyin-pro/dist/index.js').pinyin;
} catch (error) {
  console.warn('[voice-control] pinyin-pro unavailable:', error?.message || error);
}

const PINYIN_INITIALS = [
  'zh', 'ch', 'sh',
  'b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h',
  'j', 'q', 'x', 'r', 'z', 'c', 's', 'y', 'w',
];

const DEFAULT_CONFIG = {
  wakeWord: 'Computer',
  wakeMode: 'hybrid',
  voiceprintEnabled: true,
  voiceprintThreshold: 0.62,
  autoStart: true,
  autoSpeak: true,
  cueStart: true,
  cueEnd: true,
  continuous: false,
  asrProvider: 'local',
};

const KWS_FILES = {
  encoder: 'encoder.int8.onnx',
  decoder: 'decoder.onnx',
  joiner: 'joiner.int8.onnx',
  tokens: 'tokens.txt',
  lexicon: 'en.phone',
};
const SPEAKER_MODEL = '3dspeaker_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx';

function httpError(status, code, message) {
  const error = new Error(message);
  error.status = status;
  error.code = code;
  return error;
}

function getSpeech(ctx) {
  try {
    return typeof ctx.get === 'function' ? ctx.get('speechToText') : ctx.speechToText;
  } catch {
    return undefined;
  }
}

async function fileExists(path) {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

function toBase64(buf) {
  return Buffer.from(buf).toString('base64');
}

function pcm16Base64ToBuffer(pcmBase64) {
  if (typeof pcmBase64 !== 'string' || !pcmBase64) throw httpError(400, 'bad-audio', '缺少音频数据');
  if (pcmBase64.length > 6 * 1024 * 1024) throw httpError(413, 'audio-too-large', '音频过长');
  const pcm = Buffer.from(pcmBase64, 'base64');
  if (!pcm.length || pcm.length % 2 !== 0) throw httpError(400, 'bad-audio', '音频格式错误');
  return pcm;
}

function pcmToWav(pcm) {
  const wav = Buffer.alloc(44 + pcm.length);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(36 + pcm.length, 4);
  wav.write('WAVE', 8);
  wav.write('fmt ', 12);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(16000, 24);
  wav.writeUInt32LE(32000, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(pcm.length, 40);
  pcm.copy(wav, 44);
  return wav;
}

function normalizeVector(vector) {
  let norm = 0;
  for (let i = 0; i < vector.length; i += 1) norm += vector[i] * vector[i];
  norm = Math.sqrt(norm) || 1;
  return Array.from(vector, (v) => v / norm);
}

function cosine(a, b) {
  const n = Math.min(a.length, b.length);
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < n; i += 1) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (!normA || !normB) return 0;
  return dot / Math.sqrt(normA * normB);
}

function wakeTokens(wakeWord) {
  const tokens = new Set();
  for (const token of wakeWord.split(/\s+/)) {
    const normalized = token.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
    if (normalized.length >= 2) tokens.add(normalized);
  }
  for (const run of wakeWord.match(/[㐀-鿿]{2,}/g) || []) tokens.add(run.toLowerCase());
  for (const word of wakeWord.match(/[A-Za-z]{2,}/g) || []) tokens.add(word.toLowerCase());
  if (!tokens.size) {
    const normalized = wakeWord.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
    if (normalized) tokens.add(normalized);
  }
  return [...tokens];
}

function transcriptHasWake(text, wakeWord) {
  const compact = String(text || '').replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
  if (!compact) return false;
  const tokens = wakeTokens(wakeWord);
  if (tokens.some((token) => compact.includes(token))) return true;
  if (tokens.includes('zero') && /^(0[a-z]{2,}|z[a-z]{3,})/.test(compact)) return true;
  return false;
}

function cleanTranscript(raw, wakeWord) {
  let text = String(raw || '')
    .trim()
    .replace(/^[，,。.！!？?、\s]+/, '');
  const tokens = wakeTokens(wakeWord);
  const variants = [
    wakeWord,
    wakeWord.replace(/\s+/g, ''),
    ...tokens,
  ].filter(Boolean).sort((a, b) => b.length - a.length);
  let changed = true;
  while (changed && text) {
    changed = false;
    const lower = text.toLowerCase();
    for (const variant of variants) {
      if (lower.startsWith(variant.toLowerCase())) {
        text = text.slice(variant.length).replace(/^[，,。.！!？?、\s]+/, '');
        changed = true;
        break;
      }
    }
  }
  return text.trim();
}

function readJsonBody(req, limit = 5 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(httpError(413, 'too-large', '请求体过大'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(httpError(400, 'bad-json', '请求体不是合法 JSON'));
      }
    });
    req.on('error', (error) => reject(error));
  });
}

class VoiceWorker {
  constructor(workerPath, sherpaPath) {
    this.workerPath = workerPath;
    this.sherpaPath = sherpaPath;
    this.child = null;
    this.pending = new Map();
    this.nextId = 1;
    this.chain = Promise.resolve();
    this.disposed = false;
  }

  ensure() {
    if (this.disposed) throw new Error('voice worker disposed');
    if (this.child && this.child.exitCode === null && !this.child.killed) return;
    if (!this.sherpaPath) {
      throw new Error('sherpa-onnx-node not found in the DSH installation (needed by the local voice-input bundle)');
    }
    const env = { ...process.env, DSH_VOICE_SHERPA: this.sherpaPath };
    if (process.versions && process.versions.electron) env.ELECTRON_RUN_AS_NODE = '1';
    const child = spawn(process.execPath, [this.workerPath], {
      env,
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true,
    });
    this.child = child;
    this.nextId = 1;
    let buffer = '';
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (data) => {
      buffer += data;
      let idx;
      while ((idx = buffer.indexOf('\n')) >= 0) {
        const line = buffer.slice(0, idx).trim();
        buffer = buffer.slice(idx + 1);
        if (!line) continue;
        let msg;
        try {
          msg = JSON.parse(line);
        } catch {
          continue;
        }
        const pending = this.pending.get(msg.id);
        if (!pending) continue;
        this.pending.delete(msg.id);
        clearTimeout(pending.timer);
        if (msg.error) pending.reject(new Error(msg.error));
        else pending.resolve(msg);
      }
    });
    child.stderr.setEncoding('utf8');
    child.stderr.on('data', (data) => {
      const text = String(data || '').trim();
      if (text) console.warn('[voice-control worker]', text);
    });
    child.on('exit', (code) => {
      if (this.child === child) this.child = null;
      for (const [, pending] of this.pending) {
        clearTimeout(pending.timer);
        pending.reject(new Error('voice worker exited (' + code + ')'));
      }
      this.pending.clear();
      if (!this.disposed) console.warn('[voice-control] worker exited with code', code);
    });
    child.on('error', (error) => {
      if (this.child === child) this.child = null;
      for (const [, pending] of this.pending) {
        clearTimeout(pending.timer);
        pending.reject(error);
      }
      this.pending.clear();
    });
  }

  call(op, payload, timeoutMs = 20000) {
    const run = () =>
      new Promise((resolve, reject) => {
        try {
          this.ensure();
        } catch (error) {
          reject(error);
          return;
        }
        const id = this.nextId++;
        const child = this.child;
        const timer = setTimeout(() => {
          if (this.pending.has(id)) {
            this.pending.delete(id);
            reject(new Error('voice worker timed out: ' + op));
          }
        }, timeoutMs);
        this.pending.set(id, { resolve, reject, timer });
        try {
          child.stdin.write(JSON.stringify({ id, op, ...payload }) + '\n');
        } catch (error) {
          clearTimeout(timer);
          this.pending.delete(id);
          reject(error);
        }
      });
    const promise = this.chain.then(run, run);
    this.chain = promise.catch(() => {});
    return promise;
  }

  dispose() {
    this.disposed = true;
    const child = this.child;
    this.child = null;
    for (const [, pending] of this.pending) {
      clearTimeout(pending.timer);
      pending.reject(new Error('voice worker disposed'));
    }
    this.pending.clear();
    if (child && child.exitCode === null) {
      try {
        child.stdin.write(JSON.stringify({ id: 0, op: 'shutdown' }) + '\n');
      } catch {
        /* ignore */
      }
      setTimeout(() => {
        try {
          child.kill();
        } catch {
          /* ignore */
        }
      }, 400).unref?.();
    }
  }
}

function resolveSherpa() {
  const anchors = [];
  if (process.env.DSH_INSTALL_DIR) {
    anchors.push(join(process.env.DSH_INSTALL_DIR, 'package.json'));
  }
  try {
    anchors.push(fileURLToPath(new URL('./package.json', import.meta.url)));
  } catch {
    /* ignore */
  }
  for (const anchor of anchors) {
    try {
      return createRequire(anchor).resolve('sherpa-onnx-node');
    } catch {
      /* try next */
    }
  }
  // The host process may not carry DSH_INSTALL_DIR in its environment; derive
  // the installation location from Electron's resources directory instead.
  const resources =
    process.resourcesPath || (process.execPath ? join(dirname(process.execPath), 'resources') : null);
  if (resources) {
    const direct = [
      join(resources, 'app.asar', 'dsh', 'node_modules', 'sherpa-onnx-node', 'sherpa-onnx.js'),
      join(resources, 'app.asar.unpacked', 'dsh', 'node_modules', 'sherpa-onnx-node', 'sherpa-onnx.js'),
      join(resources, 'app.asar', 'node_modules', 'sherpa-onnx-node', 'sherpa-onnx.js'),
      join(resources, 'app', 'node_modules', '@deepseek-ai', 'dsh', 'node_modules', 'sherpa-onnx-node', 'sherpa-onnx.js'),
    ];
    for (const candidate of direct) {
      try {
        if (existsSync(candidate)) return candidate;
      } catch {
        /* try next */
      }
    }
  }
  return null;
}

export function apply(ctx, config = {}) {
  const dataDir =
    config.dataDir ||
    (process.env.DSH_HOME ? join(process.env.DSH_HOME, 'voice-control') : join(os.homedir(), '.dsh', 'voice-control'));
  const configFile = join(dataDir, 'config.json');
  const diagFile = join(dataDir, 'diag.log');
  const voiceprintFile = join(dataDir, 'voiceprint.enc');
  const keywordsFile = join(dataDir, 'keywords.txt');
  const kwsDir = join(dataDir, 'models', 'kws');
  const speakerDir = join(dataDir, 'models', 'speaker');
  const kwsModel = {
    encoder: join(kwsDir, KWS_FILES.encoder),
    decoder: join(kwsDir, KWS_FILES.decoder),
    joiner: join(kwsDir, KWS_FILES.joiner),
    tokens: join(kwsDir, KWS_FILES.tokens),
    lexicon: join(kwsDir, KWS_FILES.lexicon),
  };
  const speakerModel = join(speakerDir, SPEAKER_MODEL);
  const workerPath = join(HERE, 'worker.cjs');
  const sherpaPath = resolveSherpa();
  const worker = new VoiceWorker(workerPath, sherpaPath);

  let cfg = { ...DEFAULT_CONFIG };
  let cfgGeneration = 0;
  let kwsConfiguredGeneration = -1;
  let voiceprint = null;
  let voiceprintLoaded = false;
  let tokensSet = null;
  let lexicon = null;
  let safeStorageResolved = false;
  let safeStorage = null;

  async function appendDiag(entry) {
    try {
      await mkdir(dataDir, { recursive: true });
      const line = new Date().toISOString() + ' ' + JSON.stringify(entry) + '\n';
      await appendFile(diagFile, line, 'utf8');
    } catch {
      /* diagnostics must never break a request */
    }
  }

  function loadConfig() {
    try {
      if (!existsSync(configFile)) return;
      const raw = JSON.parse(readFileSync(configFile, 'utf8'));
      const next = { ...DEFAULT_CONFIG };
      if (typeof raw.wakeWord === 'string' && raw.wakeWord.trim()) next.wakeWord = raw.wakeWord.trim().slice(0, 60);
      if (['hybrid', 'kws', 'asr'].includes(raw.wakeMode)) next.wakeMode = raw.wakeMode;
      if (typeof raw.voiceprintEnabled === 'boolean') next.voiceprintEnabled = raw.voiceprintEnabled;
      if (typeof raw.autoStart === 'boolean') next.autoStart = raw.autoStart;
      if (typeof raw.autoSpeak === 'boolean') next.autoSpeak = raw.autoSpeak;
      if (typeof raw.cueStart === 'boolean') next.cueStart = raw.cueStart;
      if (typeof raw.cueEnd === 'boolean') next.cueEnd = raw.cueEnd;
      if (typeof raw.continuous === 'boolean') next.continuous = raw.continuous;
      if (['auto', 'deepseek', 'local'].includes(raw.asrProvider)) next.asrProvider = raw.asrProvider;
      if (typeof raw.voiceprintThreshold === 'number' && raw.voiceprintThreshold > 0 && raw.voiceprintThreshold < 1) {
        next.voiceprintThreshold = raw.voiceprintThreshold;
      }
      cfg = next;
    } catch (error) {
      console.warn('[voice-control] cannot read config:', error?.message || error);
    }
  }

  async function saveConfig(next) {
    await mkdir(dataDir, { recursive: true });
    const tmp = configFile + '.' + process.pid + '.tmp';
    await writeFile(tmp, JSON.stringify(next, null, 2), 'utf8');
    await rename(tmp, configFile);
    cfg = next;
    cfgGeneration += 1;
  }

  async function getSafeStorage() {
    if (safeStorageResolved) return safeStorage;
    safeStorageResolved = true;
    try {
      const electron = await import('electron');
      const ss = electron.safeStorage || electron.default?.safeStorage;
      if (ss && typeof ss.isEncryptionAvailable === 'function') safeStorage = ss;
    } catch {
      safeStorage = null;
    }
    return safeStorage;
  }

  async function loadVoiceprint() {
    if (voiceprintLoaded) return voiceprint;
    voiceprintLoaded = true;
    try {
      if (!existsSync(voiceprintFile)) return null;
      const raw = await readFile(voiceprintFile);
      const ss = await getSafeStorage();
      let text;
      if (ss && ss.isEncryptionAvailable()) {
        try {
          text = ss.decryptString(raw);
        } catch {
          text = raw.toString('utf8');
        }
      } else {
        text = raw.toString('utf8');
      }
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed.embedding) && parsed.embedding.length) voiceprint = parsed;
    } catch (error) {
      console.warn('[voice-control] cannot read voiceprint:', error?.message || error);
    }
    return voiceprint;
  }

  async function saveVoiceprint(record) {
    await mkdir(dataDir, { recursive: true });
    const json = JSON.stringify(record);
    const ss = await getSafeStorage();
    let data = Buffer.from(json, 'utf8');
    if (ss && ss.isEncryptionAvailable()) {
      try {
        data = ss.encryptString(json);
      } catch {
        /* plaintext fallback */
      }
    }
    await writeFile(voiceprintFile, data);
    voiceprint = record;
    voiceprintLoaded = true;
  }

  function getTokensSet() {
    if (tokensSet) return tokensSet;
    try {
      const lines = readFileSync(kwsModel.tokens, 'utf8').split(/\r?\n/);
      tokensSet = new Set(
        lines
          .map((line) => line.trim().split(/\s+/)[0])
          .filter(Boolean),
      );
    } catch {
      tokensSet = new Set();
    }
    return tokensSet;
  }

  function getLexicon() {
    if (lexicon) return lexicon;
    lexicon = new Map();
    try {
      const text = readFileSync(kwsModel.lexicon, 'utf8');
      for (const line of text.split(/\r?\n/)) {
        const parts = line.trim().split(/\s+/);
        if (parts.length < 2) continue;
        lexicon.set(parts[0].toUpperCase(), parts.slice(1));
      }
    } catch (error) {
      console.warn('[voice-control] cannot read English lexicon:', error?.message || error);
    }
    return lexicon;
  }

  function tokenizeWake(text) {
    const tokens = getTokensSet();
    if (!tokens.size) return null;
    const out = [];
    const cleaned = String(text || '')
      .replace(/[，。！？、,.!?;；:："'“”‘’()（）\[\]【】]/g, ' ')
      .trim();
    if (!cleaned) return null;
    for (const part of cleaned.split(/\s+/).filter(Boolean)) {
      const runs = part.match(/[㐀-鿿]+|[A-Za-z][A-Za-z'’-]*|\d+/g) || [];
      if (!runs.length) continue;
      for (const run of runs) {
        if (/[㐀-鿿]/.test(run)) {
          if (!pinyin) return null;
          const syllables = pinyin(run, { toneType: 'symbol', type: 'array', v: true });
          for (const syllable of syllables) {
            const clean = String(syllable || '').trim();
            if (!clean) continue;
            const lower = clean.toLowerCase();
            const initial = PINYIN_INITIALS.find((item) => lower.startsWith(item)) || '';
            const finalPart = clean.slice(initial.length);
            if (initial && tokens.has(initial) && tokens.has(finalPart)) {
              out.push(initial, finalPart);
            } else if (tokens.has(clean)) {
              out.push(clean);
            } else {
              return null;
            }
          }
        } else if (/^[A-Za-z]/.test(run)) {
          const upper = run.toUpperCase();
          const phones = getLexicon().get(upper) || getLexicon().get(upper.replace(/[’']/g, ''));
          if (phones && phones.every((p) => tokens.has(p))) {
            out.push(...phones);
          } else if (tokens.has(run)) {
            out.push(run);
          } else {
            return null;
          }
        } else {
          return null;
        }
      }
    }
    return out.length ? out : null;
  }

  async function buildKeywordsFile(wakeWord) {
    const variants = [];
    const push = (tokens, threshold = 0.3) => {
      if (tokens && !variants.some((item) => item.tokens.join(' ') === tokens.join(' '))) {
        variants.push({ tokens, threshold });
      }
    };
    push(tokenizeWake(wakeWord), 0.25);
    push(tokenizeWake(wakeWord.replace(/\s+/g, '')), 0.25);
    if (/[A-Za-z]/.test(wakeWord)) {
      for (const run of wakeWord.match(/[㐀-鿿]{2,}/g) || []) push(tokenizeWake(run));
      for (const word of wakeWord.match(/[A-Za-z]+/g) || []) {
        if (word.length >= 2) push(tokenizeWake(word), 0.2);
      }
    }
    if (/zero/i.test(wakeWord)) {
      for (const phrase of ['hello zero', 'hi zero', 'hey zero']) {
        push(tokenizeWake(phrase), 0.25);
        push(tokenizeWake(phrase.split(' ')[0]), 0.2);
      }
    }
    if (!variants.length) {
      throw httpError(
        400,
        'wake-word-unsupported',
        `唤醒词「${wakeWord}」无法转换成 KWS 模型音素：中文会按拼音转换；英文按本机发音词典转换，请换一个词或改用 asr 模式。`,
      );
    }
    const display = wakeWord.replace(/\s+/g, '_');
    const lines = variants.map((variant) => `${variant.tokens.join(' ')} :3.0 #${variant.threshold} @${display}`);
    await mkdir(dataDir, { recursive: true });
    const tmp = keywordsFile + '.' + process.pid + '.tmp';
    await writeFile(tmp, lines.join('\n') + '\n', 'utf8');
    await rename(tmp, keywordsFile);
  }

  async function speechStatus() {
    const svc = getSpeech(ctx);
    if (!svc) {
      return {
        provider: 'sensevoice-local',
        available: false,
        ready: false,
        phase: 'missing',
        providers: [],
        cloud: { available: false, ready: false, phase: 'missing' },
      };
    }
    try {
      const snapshot = svc.snapshot();
      const providers = (snapshot.providers || []).map((item) => {
        const phase = item.preparation?.phase || 'unknown';
        return {
          id: String(item.id),
          name: String(item.name || item.id),
          phase,
          ready: phase === 'ready' || phase === 'standby',
        };
      });
      const local = providers.find((p) => p.id === 'sensevoice-local');
      const cloud = providers.find((p) => p.id === 'deepseek-asr');
      return {
        provider: 'sensevoice-local',
        available: Boolean(local),
        ready: Boolean(local && local.ready),
        phase: local ? local.phase : 'missing',
        providers,
        cloud: cloud
          ? { available: true, ready: cloud.ready, phase: cloud.phase }
          : { available: false, ready: false, phase: 'missing' },
      };
    } catch (error) {
      return {
        provider: 'sensevoice-local',
        available: false,
        ready: false,
        phase: 'error',
        providers: [],
        cloud: { available: false, ready: false, phase: 'missing' },
        message: error?.message || String(error),
      };
    }
  }

  async function transcribePcm(pcmBase64, signal, providerId = 'sensevoice-local') {
    const svc = getSpeech(ctx);
    if (!svc) {
      throw httpError(503, 'speech-unavailable', '未找到本地语音识别服务：请先在插件里启用官方「语音输入」bundle');
    }
    const wav = pcmToWav(pcm16Base64ToBuffer(pcmBase64));
    let spec;
    try {
      const request = { audio: new Uint8Array(wav), language: 'auto' };
      if (providerId) request.providerId = providerId;
      spec = svc.resolve(request);
    } catch (error) {
      throw httpError(
        503,
        'speech-not-ready',
        '语音识别引擎未就绪：请先在插件 → 语音输入里准备模型或登录 DeepSeek。' + (error?.message || ''),
      );
    }
    const result = await svc.transcribe(spec, signal);
    return String(result?.text || '');
  }

  async function modelStatus() {
    const kwsReady =
      (await fileExists(kwsModel.encoder)) &&
      (await fileExists(kwsModel.decoder)) &&
      (await fileExists(kwsModel.joiner)) &&
      (await fileExists(kwsModel.tokens)) &&
      (await fileExists(kwsModel.lexicon));
    return {
      kws: kwsReady,
      speaker: await fileExists(speakerModel),
      lexicon: await fileExists(kwsModel.lexicon),
    };
  }

  async function statusPayload() {
    const vp = await loadVoiceprint();
    return {
      ok: true,
      config: {
        wakeWord: cfg.wakeWord,
        wakeMode: cfg.wakeMode,
        voiceprintEnabled: cfg.voiceprintEnabled,
        voiceprintThreshold: cfg.voiceprintThreshold,
        autoStart: cfg.autoStart,
        autoSpeak: cfg.autoSpeak,
        cueStart: cfg.cueStart,
        cueEnd: cfg.cueEnd,
        continuous: cfg.continuous,
        asrProvider: cfg.asrProvider,
      },
      models: await modelStatus(),
      voiceprint: vp
        ? { enrolled: true, dim: vp.dim || 0, samples: vp.samples || 0, createdAt: vp.createdAt }
        : { enrolled: false },
      speech: await speechStatus(),
      dataDir,
    };
  }

  async function ensureKwsConfigured() {
    if (cfg.wakeMode === 'asr') return;
    const models = await modelStatus();
    if (!models.kws) throw httpError(503, 'models-missing', 'KWS 唤醒模型文件缺失：请运行 scripts/setup-models.ps1（或参考 README）准备模型：' + kwsDir);
    if (kwsConfiguredGeneration === cfgGeneration && worker.child) return;
    await worker.call('init', {
      kws: {
        encoder: kwsModel.encoder,
        decoder: kwsModel.decoder,
        joiner: kwsModel.joiner,
        tokens: kwsModel.tokens,
        keywordsFile,
        score: 3.0,
        threshold: 0.3,
        numThreads: 2,
      },
      keywordsVersion: cfgGeneration,
      speakerModel,
    });
    kwsConfiguredGeneration = cfgGeneration;
  }

  async function ensureSpeakerModel() {
    if (!(await fileExists(speakerModel))) {
      throw httpError(503, 'speaker-model-missing', '声纹模型文件缺失：请运行 scripts/setup-models.ps1（或参考 README）准备模型：' + speakerDir);
    }
    return speakerModel;
  }

  async function embedPcm(pcmBase64) {
    await ensureSpeakerModel();
    const result = await worker.call('embed', { pcm: pcmBase64, model: speakerModel }, 30000);
    return result.embedding;
  }

  function parseWakeConfigChange(body) {
    const next = { ...cfg };
    if (body.wakeWord !== undefined) {
      const word = String(body.wakeWord || '').trim();
      if (!word) throw httpError(400, 'bad-wake-word', '唤醒词不能为空');
      if (word.length > 60) throw httpError(400, 'bad-wake-word', '唤醒词过长');
      next.wakeWord = word;
    }
    if (body.wakeMode !== undefined) {
      if (!['hybrid', 'kws', 'asr'].includes(body.wakeMode)) throw httpError(400, 'bad-mode', '未知的唤醒模式');
      next.wakeMode = body.wakeMode;
    }
    if (body.voiceprintEnabled !== undefined) next.voiceprintEnabled = Boolean(body.voiceprintEnabled);
    if (body.autoStart !== undefined) next.autoStart = Boolean(body.autoStart);
    if (body.autoSpeak !== undefined) next.autoSpeak = Boolean(body.autoSpeak);
    if (body.cueStart !== undefined) next.cueStart = Boolean(body.cueStart);
    if (body.cueEnd !== undefined) next.cueEnd = Boolean(body.cueEnd);
    if (body.continuous !== undefined) next.continuous = Boolean(body.continuous);
    if (body.asrProvider !== undefined) {
      if (!['auto', 'deepseek', 'local'].includes(body.asrProvider)) {
        throw httpError(400, 'bad-asr-provider', '未知的语音识别引擎');
      }
      next.asrProvider = body.asrProvider;
    }
    if (body.voiceprintThreshold !== undefined) {
      const value = Number(body.voiceprintThreshold);
      if (!Number.isFinite(value) || value < 0.2 || value > 0.95) {
        throw httpError(400, 'bad-threshold', '声纹阈值需要在 0.2 到 0.95 之间');
      }
      next.voiceprintThreshold = value;
    }
    return next;
  }

  async function handleConfig(body) {
    const next = parseWakeConfigChange(body || {});
    if (next.wakeMode !== 'asr' || next.wakeWord !== cfg.wakeWord) {
      // Validate the new wake word against the KWS phoneme table unless ASR-only mode.
      if (next.wakeMode !== 'asr') {
        await buildKeywordsFile(next.wakeWord);
      }
    }
    await saveConfig(next);
    // The worker rereads the regenerated keyword file lazily on the next feed/reset.
    kwsConfiguredGeneration = -1;
    return statusPayload();
  }

  async function handleConfirm(body) {
    const pcm = pcm16Base64ToBuffer(body?.pcm);
    const pcmBase64 = toBase64(pcm);
    const raw = await transcribePcm(pcmBase64, AbortSignal.timeout(45000), 'sensevoice-local');
    const wakeMatched = transcriptHasWake(raw, cfg.wakeWord);
    const vp = await loadVoiceprint();
    let speaker = { enrolled: Boolean(vp), enabled: cfg.voiceprintEnabled, score: null, verified: null };
    if (vp) {
      let score = null;
      try {
        const embedding = await embedPcm(pcmBase64);
        score = cosine(embedding, vp.embedding);
      } catch (error) {
        console.warn('[voice-control] speaker check failed:', error?.message || error);
      }
      speaker = {
        enrolled: true,
        enabled: cfg.voiceprintEnabled,
        score,
        verified: score === null ? null : score >= cfg.voiceprintThreshold,
      };
    }
    const voiceprintBlocks = cfg.voiceprintEnabled && speaker.enrolled && speaker.verified === false;
    const confirmed = wakeMatched && !voiceprintBlocks;
    let reason = null;
    if (!wakeMatched) reason = 'wake-not-matched';
    else if (voiceprintBlocks) reason = 'voiceprint-mismatch';
    const command = cleanTranscript(raw, cfg.wakeWord);
    return { ok: true, confirmed, wakeMatched, transcript: raw, command, speaker, reason };
  }

  async function handleTranscribe(body) {
    const pcmBase64 = toBase64(pcm16Base64ToBuffer(body?.pcm));
    const mode = cfg.asrProvider || 'local';
    const primary = mode === 'local' ? 'sensevoice-local' : mode === 'deepseek' ? 'deepseek-asr' : undefined;
    let raw = '';
    let failure = null;
    try {
      raw = await transcribePcm(pcmBase64, AbortSignal.timeout(60000), primary);
    } catch (error) {
      failure = error;
      if (primary !== 'sensevoice-local') {
        try {
          raw = await transcribePcm(pcmBase64, AbortSignal.timeout(60000), 'sensevoice-local');
          failure = null;
        } catch (fallbackError) {
          failure = fallbackError;
        }
      }
    }
    if (failure) throw failure;
    const text = cleanTranscript(raw, cfg.wakeWord);
    return { ok: true, raw, text, provider: primary || 'dsh-default' };
  }

  async function handleEnroll(body) {
    const samples = Array.isArray(body?.samples) ? body.samples : [];
    if (!samples.length) throw httpError(400, 'no-samples', '没有录音样本');
    if (samples.length > 3) throw httpError(400, 'too-many-samples', '最多 3 段录音');
    const embeddings = [];
    for (const sample of samples) {
      const pcm = pcm16Base64ToBuffer(sample);
      if (pcm.length < 32000 * 0.8 * 2) throw httpError(400, 'sample-too-short', '每段录音至少 0.8 秒');
      if (pcm.length > 32000 * 15 * 2) throw httpError(400, 'sample-too-long', '每段录音不能超过 15 秒');
      const embedding = await embedPcm(toBase64(pcm));
      embeddings.push(embedding);
    }
    const dim = Math.min(...embeddings.map((item) => item.length));
    const average = new Float32Array(dim);
    for (const embedding of embeddings) {
      for (let i = 0; i < dim; i += 1) average[i] += embedding[i];
    }
    for (let i = 0; i < dim; i += 1) average[i] /= embeddings.length;
    const record = {
      embedding: normalizeVector(average),
      dim,
      samples: embeddings.length,
      createdAt: new Date().toISOString(),
    };
    await saveVoiceprint(record);
    const vp = await loadVoiceprint();
    return {
      ok: true,
      voiceprint: vp
        ? { enrolled: true, dim: vp.dim || 0, samples: vp.samples || 0, createdAt: vp.createdAt }
        : { enrolled: false },
    };
  }

  async function handleDeleteVoiceprint() {
    voiceprint = null;
    voiceprintLoaded = true;
    try {
      await rm(voiceprintFile, { force: true });
    } catch {
      /* ignore */
    }
    return { ok: true, voiceprint: { enrolled: false } };
  }

  async function handleTestVoiceprint(body) {
    const vp = await loadVoiceprint();
    if (!vp) throw httpError(400, 'no-voiceprint', '还没有录入声纹');
    const pcm = pcm16Base64ToBuffer(body?.pcm);
    const embedding = await embedPcm(toBase64(pcm));
    const score = cosine(embedding, vp.embedding);
    return {
      ok: true,
      score,
      threshold: cfg.voiceprintThreshold,
      verified: score >= cfg.voiceprintThreshold,
    };
  }

  function route(method, handler) {
    return async (req, res) => {
      const send = (status, payload) => {
        try {
          res.writeHead(status, {
            'content-type': 'application/json; charset=utf-8',
            'cache-control': 'no-store',
          });
          res.end(JSON.stringify(payload));
        } catch {
          /* socket closed */
        }
      };
      if (req.method !== method) {
        send(405, { ok: false, code: 'method-not-allowed', message: 'Method not allowed', error: 'Method not allowed' });
        return;
      }
      try {
        const body = method === 'POST' ? await readJsonBody(req) : {};
        const result = await handler(body, req);
        send(200, result);
      } catch (error) {
        const status = Number.isInteger(error?.status) ? error.status : 500;
        if (status >= 500) console.warn('[voice-control] request failed:', error?.stack || error);
        void appendDiag({
          source: 'host',
          event: 'request-failed',
          path: typeof req.url === 'string' ? req.url.slice(0, 200) : '',
          code: error?.code || 'error',
          message: String(error?.message || error).slice(0, 2000),
        });
        send(status, {
          ok: false,
          code: error?.code || 'error',
          message: error?.message || String(error),
          error: error?.message || String(error),
        });
      }
    };
  }

  loadConfig();

  const routes = [
    ['/voice-control/v2/status', 'GET', async () => statusPayload()],
    ['/voice-control/v2/config', 'POST', async (body) => handleConfig(body)],
    ['/voice-control/v2/kws/feed', 'POST', async (body) => {
      if (cfg.wakeMode === 'asr') throw httpError(400, 'asr-mode', '当前是语音识别唤醒模式，不使用 KWS');
      await ensureKwsConfigured();
      const pcm = pcm16Base64ToBuffer(body?.pcm);
      const result = await worker.call('feed', { pcm: toBase64(pcm) }, 15000);
      return { ok: true, keyword: result.keyword || null };
    }],
    ['/voice-control/v2/kws/reset', 'POST', async () => {
      if (worker.child) await worker.call('reset', {}, 5000).catch(() => {});
      return { ok: true };
    }],
    ['/voice-control/v2/confirm', 'POST', async (body) => handleConfirm(body)],
    ['/voice-control/v2/transcribe', 'POST', async (body) => handleTranscribe(body)],
    ['/voice-control/v2/voiceprint/enroll', 'POST', async (body) => handleEnroll(body)],
    ['/voice-control/v2/voiceprint/delete', 'POST', async () => handleDeleteVoiceprint()],
    ['/voice-control/v2/voiceprint/test', 'POST', async (body) => handleTestVoiceprint(body)],
    ['/voice-control/v2/diag', 'POST', async (body) => {
      await appendDiag({
        source: 'client',
        event: String(body?.event || 'diag').slice(0, 120),
        message: String(body?.message || '').slice(0, 2000),
        detail: String(body?.detail || '').slice(0, 4000),
      });
      return { ok: true };
    }],
  ];

  ctx.effect(() => {
    const disposers = routes.map(([path, method, handler]) =>
      ctx.webServer.register({
        kind: 'exact',
        path,
        handler: route(method, handler),
      }),
    );
    return () => {
      for (const dispose of disposers) {
        try {
          dispose();
        } catch {
          /* ignore */
        }
      }
      worker.dispose();
    };
  }, 'voice-control routes and worker');
}
