'use strict';
/*
 * Local speech worker for dsh-voice-control.
 * Runs in a Node-mode process (Electron with ELECTRON_RUN_AS_NODE=1, or plain node).
 * Owns sherpa-onnx-node: KeywordSpotter (KWS) for streaming wake-word spotting and
 * SpeakerEmbeddingExtractor (3D-Speaker ERes2Net 512-dim) for voiceprint checks.
 * The configuration mirrors the local Zero (ayla) voice service.
 */
const readline = require('node:readline');

let sherpa = null;
let spotter = null;
let spotterStream = null;
let spotterKey = '';
let extractor = null;
let extractorModel = '';
let initialized = false;

function getSherpa() {
  if (sherpa) return sherpa;
  const modPath = process.env.DSH_VOICE_SHERPA;
  if (!modPath) throw new Error('DSH_VOICE_SHERPA is not set');
  sherpa = require(modPath);
  return sherpa;
}

function pcmToFloat32(base64) {
  const buf = Buffer.from(String(base64 || ''), 'base64');
  const count = Math.floor(buf.length / 2);
  const samples = new Float32Array(count);
  for (let i = 0; i < count; i += 1) {
    const value = buf.readInt16LE(i * 2) / 32768;
    samples[i] = Number.isFinite(value) ? Math.max(-1, Math.min(1, value)) : 0;
  }
  return samples;
}

function normalize(vector) {
  let norm = 0;
  for (let i = 0; i < vector.length; i += 1) norm += vector[i] * vector[i];
  norm = Math.sqrt(norm) || 1;
  const out = new Float32Array(vector.length);
  for (let i = 0; i < vector.length; i += 1) out[i] = vector[i] / norm;
  return out;
}

function ensureSpotter(cfg, version) {
  const key = [cfg.encoder, cfg.decoder, cfg.joiner, cfg.tokens, cfg.keywordsFile, cfg.score, cfg.threshold, version ?? ''].join('|');
  if (spotter && spotterKey === key) return;
  const s = getSherpa();
  if (!s || typeof s.KeywordSpotter !== 'function') throw new Error('sherpa-onnx-node has no KeywordSpotter');
  spotter = new s.KeywordSpotter({
    featConfig: { sampleRate: 16000, featureDim: 80 },
    modelConfig: {
      transducer: {
        encoder: cfg.encoder,
        decoder: cfg.decoder,
        joiner: cfg.joiner,
      },
      tokens: cfg.tokens,
      numThreads: cfg.numThreads || 2,
      provider: 'cpu',
      debug: 0,
    },
    maxActivePaths: 4,
    keywordsFile: cfg.keywordsFile,
    keywordsScore: Number(cfg.score) || 3.0,
    keywordsThreshold: Number(cfg.threshold) || 0.3,
    numTrailingBlanks: 1,
  });
  spotterStream = spotter.createStream();
  spotterKey = key;
}

function ensureExtractor(model) {
  if (extractor && extractorModel === model) return;
  const s = getSherpa();
  if (!s || typeof s.SpeakerEmbeddingExtractor !== 'function') {
    throw new Error('sherpa-onnx-node has no SpeakerEmbeddingExtractor');
  }
  extractor = new s.SpeakerEmbeddingExtractor({
    model,
    numThreads: 1,
    debug: false,
    provider: 'cpu',
  });
  extractorModel = model;
}

function resetSpotter() {
  if (!spotter) return;
  try {
    spotter.reset(spotterStream);
  } catch {
    spotterStream = spotter.createStream();
  }
}

const handlers = {
  init(msg) {
    if (msg.kws) {
      ensureSpotter(msg.kws, msg.keywordsVersion);
      resetSpotter();
    }
    if (msg.speakerModel) {
      ensureExtractor(msg.speakerModel);
    }
    initialized = true;
    return { ok: true };
  },

  feed(msg) {
    if (!spotter || !spotterStream) throw new Error('KWS is not initialized');
    const samples = pcmToFloat32(msg.pcm);
    if (samples.length) {
      spotterStream.acceptWaveform({ sampleRate: 16000, samples });
      while (spotter.isReady(spotterStream)) spotter.decode(spotterStream);
      const result = spotter.getResult(spotterStream);
      if (result && result.keyword) {
        const keyword = result.keyword;
        const tokens = result.tokens || null;
        resetSpotter();
        return { keyword, tokens };
      }
    }
    return { keyword: null };
  },

  reset() {
    resetSpotter();
    return { ok: true };
  },

  embed(msg) {
    if (!msg.model) throw new Error('speaker model path is missing');
    ensureExtractor(msg.model);
    const samples = normalize(pcmToFloat32(msg.pcm));
    const stream = extractor.createStream();
    stream.acceptWaveform({ sampleRate: 16000, samples });
    stream.inputFinished();
    if (!extractor.isReady(stream)) throw new Error('recording too short for speaker embedding');
    // Disable the external-buffer fast path: Electron's V8 sandbox rejects the
    // external Float32Array that sherpa-onnx-node would otherwise hand back.
    const embedding = extractor.compute(stream, false);
    const out = Array.from(normalize(Float32Array.from(embedding)));
    return { embedding: out };
  },

  shutdown() {
    setTimeout(() => process.exit(0), 5);
    return { ok: true };
  },
};

const rl = readline.createInterface({ input: process.stdin, terminal: false });
rl.on('line', (line) => {
  if (!line.trim()) return;
  let msg;
  try {
    msg = JSON.parse(line);
  } catch (error) {
    process.stdout.write(JSON.stringify({ id: null, error: 'bad json: ' + error.message }) + '\n');
    return;
  }
  const id = msg.id;
  const fn = handlers[msg.op];
  if (!fn) {
    process.stdout.write(JSON.stringify({ id, error: 'unknown op: ' + msg.op }) + '\n');
    return;
  }
  try {
    const result = fn(msg);
    process.stdout.write(JSON.stringify({ id, ...result }) + '\n');
  } catch (error) {
    const message = error && error.message ? error.message : String(error);
    process.stdout.write(JSON.stringify({ id, error: message }) + '\n');
  }
});
rl.on('close', () => process.exit(0));
process.on('uncaughtException', (error) => {
  process.stderr.write('[voice-control worker] uncaught: ' + (error && error.stack || error) + '\n');
  process.exit(1);
});
process.on('unhandledRejection', (error) => {
  process.stderr.write('[voice-control worker] reject: ' + (error && error.stack || error) + '\n');
});
