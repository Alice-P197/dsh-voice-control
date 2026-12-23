window.__ModuleLoader__.load({
  id: '@local/dsh-voice-control',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useEffect, useRef, useState, useSyncExternalStore } = React;

    /* ------------------------------------------------------------------ */
    /* i18n                                                                 */
    /* ------------------------------------------------------------------ */

    const ZH = {
      title: '语音操控',
      subtitle: '用唤醒词和声纹本地操控 DSH：在输入框启动监听，在侧边栏管理唤醒词与声纹。',
      phaseOff: '未启动',
      phaseStandby: '等待唤醒',
      phaseListening: '已唤醒，请说指令',
      phaseRecognizing: '识别中…',
      phaseSpeaking: '正在朗读回复',
      phaseError: '出错',
      startListening: '启动语音监听',
      stopListening: '停止语音监听',
      toggleTip: '点击启动或停止语音监听',
      wakeWord: '唤醒词',
      wakeMode: '唤醒模式',
      modeHybrid: '混合（声学关键词 + 语音确认）',
      modeKws: '关键词触发（仍需语音确认）',
      modeAsr: '语音识别文本匹配',
      wakeHint: '中文自动转拼音，英文按本机 CMN 发音词典转换。支持 Computer、Hey Jarvis、你好小助手 等；不支持的词请改用 asr 模式。',
      save: '保存',
      saved: '配置已保存',
      sectionWake: '唤醒词',
      sectionVoiceprint: '声纹',
      sectionEnv: '本地环境',
      sectionCommands: '语音命令',
      sectionLogs: '最近识别',
      voiceprintNotEnrolled: '未录入声纹',
      voiceprintEnrolledInfo: '已录入（{samples} 段，{dim} 维）',
      voiceprintEnabled: '唤醒时校验声纹',
      voiceprintThreshold: '相似度阈值',
      enrollVoiceprint: '录入声纹（3 段 × 4 秒）',
      testVoiceprint: '测试声纹（录 3 秒）',
      deleteVoiceprint: '删除声纹',
      enrolling: '正在录音 {sample}/{count} · {percent}%',
      enrollingTest: '正在录音测试 · {percent}%',
      voiceprintEnrolled: '声纹已录入',
      voiceprintDeleted: '声纹已删除',
      voiceprintMismatch: '声纹不匹配（{score}%），已忽略这次唤醒',
      voiceprintTestResult: '声纹相似度 {score}%（阈值 {threshold}%）',
      recordTimeout: '录音超时',
      confirmWake: '确认唤醒词…',
      confirmingWake: '正在确认唤醒词…',
      wakeNotConfirmed: '未确认唤醒词：{text}',
      recognizing: '识别指令中…',
      awakeHint: '已唤醒，请说指令',
      emptySpeech: '没有录到声音',
      didNotCatch: '没听清，请再说一次',
      listeningStarted: '语音监听已启动',
      listeningStopped: '语音监听已停止',
      noMic: '没有可用的麦克风',
      modelsMissing: 'KWS 唤醒模型缺失：请检查 DSH_HOME/voice-control/models/kws',
      speechNotReady: '本地 SenseVoice 语音识别未就绪：请先在插件 → 语音输入 里准备本地模型',
      noVoiceprint: '还没有录入声纹',
      newSessionStarted: '已新建会话',
      workspaceSwitched: '已切换工作区：{name}',
      workspaceNotFound: '找不到工作区：{name}',
      sessionOpened: '已打开会话：{name}',
      sessionNotFound: '找不到会话：{name}',
      targetNotFound: '找不到会话或工作区：{name}',
      noComposer: '当前没有可写入的输入框',
      insertFailed: '输入框不可编辑，未能写入',
      inserted: '已写入当前输入框',
      noWorkspaceService: '会话服务不可用',
      envKws: '唤醒模型（KWS zipformer zh/en）',
      envSpeaker: '声纹模型（3D-Speaker ERes2Net）',
      envSpeech: '本地语音识别（SenseVoice）',
      ready: '就绪',
      missing: '缺失',
      envNoSpeech: '语音识别服务未启用',
      envHint: '复用官方语音输入的本地 SenseVoice 模型，以及本地 Zero 的 KWS 与声纹模型；所有识别都在本机完成。',
      cmdNew: '新建会话 / 新会话 / new session',
      cmdSession: '打开会话 <标题>（或 切换到会话 … / open session …）',
      cmdWorkspace: '切换工作区 <名称>（或 打开工作区 … / open workspace …）',
      cmdInsert: '其他话 → 直接发送到当前会话（自动发送）',
      cmdExample: '例：Computer, new session · Computer, 打开会话 光学设计 · Computer, 切换工作区 deepseek · Computer, play me a soft song.',
      sent: '已发送到当前会话',
      sendFailed: '发送失败',
      noActiveSession: '当前没有可发送的会话',
      openSettingsHint: '打开语音操控设置',
      noLayout: '布局服务不可用，无法打开面板',
      sectionAuto: '自动交互',
      autoStart: '加载后自动开始语音监听（无需点击）',
      autoSpeak: '自动朗读语音对话的回复',
      autoHint: 'Zero 式交互：常驻监听 → 语音唤醒 → 自动发送 → 自动朗读回复；朗读时直接说话可打断。',
      ttsUnavailable: '朗读服务不可用：请确认 DSH 的朗读与语音合成已启用并已登录 DeepSeek。',
      ttsFailed: '朗读失败：{message}',
      cueStart: '唤醒成功 / 开始聆听时播放提示音',
      cueEnd: '说完 / 结束识别时播放提示音',
      continuous: '连续对话（回复后 8 秒内可直接接着说，无需再喊唤醒词）',
      asrProvider: '命令识别引擎',
      asrAuto: '自动（优先 DeepSeek 云端，失败回落本地）',
      asrDeepseek: 'DeepSeek 云端识别',
      asrLocal: '本地 SenseVoice',
      envCloudAsr: '云端识别（DeepSeek ASR）',
      asrHint: '唤醒词确认始终用本地 SenseVoice；命令转写按这里的选择。云端识别会把命令语音发送到 DeepSeek，可能计费。',
      logsEmpty: '暂无记录',
      kindHeard: '听到',
      kindConfirm: '唤醒',
      kindReject: '拒绝',
      kindMiss: '未匹配',
      kindAction: '动作',
      kindInsert: '写入',
      kindSend: '发送',
      kindInfo: '信息',
      kindError: '错误',
      kindEmpty: '空',
      noticeLabel: '状态',
      listeningHint: '识别到的普通话语会直接发送到当前会话；「新建会话 / 切换会话 / 切换工作区」等命令会先执行导航。',
      voiceprintHint: '录入 3 段 4 秒语音，自动求平均；默认阈值 0.62。未录入时不校验声纹。',
      saveHint: '保存唤醒词后会自动重建关键词文件；监听中会重启监听以应用新设置。',
      unsaved: '有未保存的修改',
      confirmDeleteVoiceprint: '确定删除已录入的声纹？删除后需要重新录入。',
      errSpeechUnavailable: '未找到本地语音识别服务：请先启用官方语音输入插件。',
      errSpeechNotReady: '本地 SenseVoice 语音识别未就绪：请先在插件 → 语音输入里准备本地模型。',
      errModelsMissing: 'KWS 唤醒模型缺失：请检查 DSH_HOME/voice-control/models/kws。',
      errSpeakerModelMissing: '声纹模型缺失：请检查 DSH_HOME/voice-control/models/speaker。',
      errNoVoiceprint: '还没有录入声纹。',
      errWakeUnsupported: '唤醒词无法转换为 KWS 音素：中文按拼音，英文按本机发音词典；请换一个词或改用 asr 模式。',
    };

    const EN = {
      title: 'Voice control',
      subtitle: 'Control DSH locally with a wake word and voiceprint: start listening from the composer, manage them in the sidebar.',
      phaseOff: 'Off',
      phaseStandby: 'Waiting for wake word',
      phaseListening: 'Awake, say a command',
      phaseRecognizing: 'Recognizing…',
      phaseSpeaking: 'Speaking reply',
      phaseError: 'Error',
      startListening: 'Start voice listening',
      stopListening: 'Stop voice listening',
      toggleTip: 'Start or stop voice listening',
      wakeWord: 'Wake word',
      wakeMode: 'Wake mode',
      modeHybrid: 'Hybrid (keyword + speech confirmation)',
      modeKws: 'Keyword trigger (speech confirmation still required)',
      modeAsr: 'ASR text match',
      wakeHint: 'Chinese converts via pinyin; English via the local CMN pronunciation lexicon. Supports Computer, Hey Jarvis, 你好小助手; use asr mode for other phrases.',
      save: 'Save',
      saved: 'Configuration saved',
      sectionWake: 'Wake word',
      sectionVoiceprint: 'Voiceprint',
      sectionEnv: 'Local environment',
      sectionCommands: 'Voice commands',
      sectionLogs: 'Recent activity',
      voiceprintNotEnrolled: 'No voiceprint enrolled',
      voiceprintEnrolledInfo: 'Enrolled ({samples} samples, {dim}-dim)',
      voiceprintEnabled: 'Verify voiceprint on wake',
      voiceprintThreshold: 'Similarity threshold',
      enrollVoiceprint: 'Enroll voiceprint (3 × 4 s)',
      testVoiceprint: 'Test voiceprint (3 s)',
      deleteVoiceprint: 'Delete voiceprint',
      enrolling: 'Recording {sample}/{count} · {percent}%',
      enrollingTest: 'Recording test · {percent}%',
      voiceprintEnrolled: 'Voiceprint enrolled',
      voiceprintDeleted: 'Voiceprint deleted',
      voiceprintMismatch: 'Voiceprint mismatch ({score}%), wake ignored',
      voiceprintTestResult: 'Voiceprint similarity {score}% (threshold {threshold}%)',
      recordTimeout: 'Recording timed out',
      confirmWake: 'Confirming wake word…',
      confirmingWake: 'Confirming wake word…',
      wakeNotConfirmed: 'Wake word not confirmed: {text}',
      recognizing: 'Recognizing command…',
      awakeHint: 'Awake, say a command',
      emptySpeech: 'No speech captured',
      didNotCatch: "Didn't catch that",
      listeningStarted: 'Voice listening started',
      listeningStopped: 'Voice listening stopped',
      noMic: 'No microphone available',
      modelsMissing: 'KWS model missing: check DSH_HOME/voice-control/models/kws',
      speechNotReady: 'Local SenseVoice is not ready: prepare the local model under Plugins → Voice input',
      noVoiceprint: 'No voiceprint enrolled yet',
      newSessionStarted: 'New session started',
      workspaceSwitched: 'Switched workspace: {name}',
      workspaceNotFound: 'Workspace not found: {name}',
      sessionOpened: 'Opened session: {name}',
      sessionNotFound: 'Session not found: {name}',
      targetNotFound: 'No session or workspace named {name}',
      noComposer: 'No editable composer available',
      insertFailed: 'Composer is not editable',
      inserted: 'Inserted into the composer',
      noWorkspaceService: 'Workspace service unavailable',
      envKws: 'Wake model (KWS zipformer zh/en)',
      envSpeaker: 'Speaker model (3D-Speaker ERes2Net)',
      envSpeech: 'Local speech recognition (SenseVoice)',
      ready: 'Ready',
      missing: 'Missing',
      envNoSpeech: 'Speech service unavailable',
      envHint: 'Reuses the local SenseVoice model from Voice input and the local Zero KWS/voiceprint models; all recognition runs on this machine.',
      cmdNew: 'New session / new session',
      cmdSession: 'Open session <title> (or switch to session …)',
      cmdWorkspace: 'Switch workspace <name> (or open workspace …)',
      cmdInsert: 'Anything else → sent to the current session (auto-send)',
      cmdExample: 'e.g. Computer, new session · Computer, open session Optics · Computer, open workspace deepseek · Computer, play me a soft song.',
      sent: 'Sent to the current session',
      sendFailed: 'Send failed',
      noActiveSession: 'No active session to send to',
      openSettingsHint: 'Open voice control settings',
      noLayout: 'Layout service unavailable; cannot open the panel',
      sectionAuto: 'Hands-free',
      autoStart: 'Start voice listening automatically on load (no click)',
      autoSpeak: 'Read replies to voice turns aloud automatically',
      autoHint: 'Zero-style flow: always-on listening → wake word → auto-send → read the reply aloud; speak during playback to barge in.',
      ttsUnavailable: 'Read-aloud unavailable: make sure DSH Read aloud and text-to-speech are enabled and DeepSeek is signed in.',
      ttsFailed: 'Read aloud failed: {message}',
      cueStart: 'Play a cue when wake succeeds / listening starts',
      cueEnd: 'Play a cue when speech ends / recognition finishes',
      continuous: 'Continuous conversation (talk again within 8 s after a reply without the wake word)',
      asrProvider: 'Command recognition engine',
      asrAuto: 'Auto (prefer DeepSeek cloud, fall back to local)',
      asrDeepseek: 'DeepSeek cloud recognition',
      asrLocal: 'Local SenseVoice',
      envCloudAsr: 'Cloud recognition (DeepSeek ASR)',
      asrHint: 'Wake-word confirmation always uses local SenseVoice; command transcription follows this choice. Cloud recognition sends command audio to DeepSeek and may be billed.',
      logsEmpty: 'No activity yet',
      kindHeard: 'Heard',
      kindConfirm: 'Wake',
      kindReject: 'Rejected',
      kindMiss: 'Not matched',
      kindAction: 'Action',
      kindInsert: 'Insert',
      kindSend: 'Sent',
      kindInfo: 'Info',
      kindError: 'Error',
      kindEmpty: 'Empty',
      noticeLabel: 'Status',
      listeningHint: 'Recognized speech is sent directly to the current session; navigation commands (new session / switch session / switch workspace) run first.',
      voiceprintHint: 'Enroll 3 × 4 s of speech (averaged); default threshold 0.62. No verification until a voiceprint exists.',
      saveHint: 'Saving rebuilds the keyword file; when listening is active it restarts listening with the new settings.',
      unsaved: 'Unsaved changes',
      confirmDeleteVoiceprint: 'Delete the enrolled voiceprint? You will need to enroll it again.',
      errSpeechUnavailable: 'Local speech recognition service not found: enable the official Voice input plugin first.',
      errSpeechNotReady: 'Local SenseVoice is not ready: prepare the local model under Plugins → Voice input.',
      errModelsMissing: 'KWS wake model missing: check DSH_HOME/voice-control/models/kws.',
      errSpeakerModelMissing: 'Speaker model missing: check DSH_HOME/voice-control/models/speaker.',
      errNoVoiceprint: 'No voiceprint enrolled yet.',
      errWakeUnsupported: 'The wake word cannot be converted to KWS phonemes; try another word or use ASR mode.',
    };

    const rt = {
      ctx: null,
      t: null,
      inputActions: null,
      inputSessionId: null,
      workspaces: null,
      sessions: null,
      voiceTurn: null,
      spokenIds: new Set(),
      autoSpeakTimer: null,
      autoSpeakCandidate: null,
    };

    function getService(name) {
      try {
        const ctx = rt.ctx;
        if (!ctx) return undefined;
        return typeof ctx.get === 'function' ? ctx.get(name) : ctx[name];
      } catch {
        return undefined;
      }
    }

    function tr(key, params) {
      let text = key;
      if (rt.t) {
        try {
          text = rt.t(key);
        } catch {
          text = key;
        }
      }
      if (text === key) {
        let active = 'zh';
        try {
          active = getService('locale')?.getLocale?.().active || 'zh';
        } catch {
          active = 'zh';
        }
        const dict = String(active).toLowerCase().startsWith('en') ? EN : ZH;
        text = dict[key] || ZH[key] || key;
      }
      if (params) {
        for (const [name, value] of Object.entries(params)) {
          text = String(text).split('{' + name + '}').join(String(value));
        }
      }
      return text;
    }

    /* ------------------------------------------------------------------ */
    /* reactive store                                                       */
    /* ------------------------------------------------------------------ */

    let state = {
      phase: 'off',
      status: null,
      config: {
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
      },
      notice: '',
      noticeKind: 'info',
      lastHeard: '',
      logs: [],
      enrolling: null,
      busy: false,
      speaking: false,
      voiceprintTest: null,
    };
    const listeners = new Set();
    function setState(patch) {
      state = { ...state, ...patch };
      for (const listener of [...listeners]) {
        try {
          listener();
        } catch {
          /* ignore */
        }
      }
    }
    function subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    }
    function getSnapshot() {
      return state;
    }
    function useVoice() {
      return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
    }
    let localeListeners = new Set();
    function useLocaleTick() {
      const [, force] = useState(0);
      useEffect(() => {
        const locale = getService('locale');
        if (!locale?.subscribe) return undefined;
        return locale.subscribe(() => force((value) => value + 1));
      }, []);
      return null;
    }

    function log(kind, text, detail) {
      const entry = { time: Date.now(), kind, text: String(text || ''), detail: detail ? String(detail) : '' };
      setState({ logs: [entry, ...state.logs].slice(0, 40) });
    }
    let noticeTimer = null;
    function flash(text, kind = 'info', ms = 4000) {
      if (noticeTimer) clearTimeout(noticeTimer);
      noticeTimer = null;
      setState({ notice: text, noticeKind: kind });
      if (text && ms > 0) {
        noticeTimer = setTimeout(() => {
          noticeTimer = null;
          setState({ notice: '', noticeKind: 'info' });
        }, ms);
      }
    }

    function reportDiag(event, message, detail) {
      try {
        fetch('/voice-control/v2/diag', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            event: String(event || 'diag').slice(0, 120),
            message: String(message || '').slice(0, 1800),
            detail: String(detail || '').slice(0, 3500),
          }),
        }).catch(() => {});
      } catch {
        /* diagnostics must never break voice control */
      }
    }

    async function api(path, options = {}) {
      const init = { method: options.body !== undefined ? 'POST' : 'GET', credentials: 'same-origin' };
      if (options.body !== undefined) {
        init.headers = { 'content-type': 'application/json' };
        init.body = JSON.stringify(options.body);
      }
      const response = await fetch('/voice-control/v2/' + path, init);
      let data = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }
      if (!response.ok || (data && data.ok === false)) {
        const code = data?.code;
        const mapped = {
          'speech-unavailable': 'errSpeechUnavailable',
          'speech-not-ready': 'errSpeechNotReady',
          'models-missing': 'errModelsMissing',
          'speaker-model-missing': 'errSpeakerModelMissing',
          'no-voiceprint': 'errNoVoiceprint',
          'wake-word-unsupported': 'errWakeUnsupported',
        }[code];
        const message = mapped
          ? tr(mapped)
          : (data && (data.message || data.error)) || 'HTTP ' + response.status + (data === null ? ' (non-JSON response)' : '');
        const error = new Error(message);
        error.code = code;
        error.detail = data && (data.message || data.error);
        throw error;
      }
      if (data === null) throw new Error('HTTP ' + response.status + ' (non-JSON response)');
      return data;
    }

    async function refreshStatus() {
      try {
        const data = await api('status');
        setState({ status: data, config: data.config });
        return data;
      } catch (error) {
        flash(error?.message || String(error), 'error', 6000);
        reportDiag('status-error', error?.message || String(error), error?.stack || '');
        throw error;
      }
    }

    async function saveConfig(patch) {
      try {
        const data = await api('config', { body: patch });
        setState({ status: data, config: data.config });
        flash(tr('saved'), 'success', 2500);
        return true;
      } catch (error) {
        flash(error?.message || String(error), 'error', 6000);
        log('error', error?.message || String(error));
        return false;
      }
    }

    /* ------------------------------------------------------------------ */
    /* audio helpers                                                        */
    /* ------------------------------------------------------------------ */

    function totalSamples(chunks) {
      let total = 0;
      for (const chunk of chunks) total += chunk.length;
      return total;
    }
    function concatFloat(chunks, total) {
      const output = new Float32Array(total);
      let offset = 0;
      for (const chunk of chunks) {
        output.set(chunk, offset);
        offset += chunk.length;
      }
      return output;
    }
    function resampleLinear(input, fromRate, toRate) {
      if (fromRate === toRate) return new Float32Array(input);
      const ratio = fromRate / toRate;
      const length = Math.max(1, Math.round(input.length / ratio));
      const output = new Float32Array(length);
      for (let i = 0; i < length; i += 1) {
        const source = i * ratio;
        const left = Math.floor(source);
        const right = Math.min(input.length - 1, left + 1);
        const mix = source - left;
        output[i] = input[left] * (1 - mix) + input[right] * mix;
      }
      return output;
    }
    function pcm16Base64(samples) {
      const bytes = new Uint8Array(samples.length * 2);
      for (let i = 0; i < samples.length; i += 1) {
        let value = samples[i];
        value = Number.isFinite(value) ? Math.max(-1, Math.min(1, value)) : 0;
        const int = value < 0 ? Math.round(value * 32768) : Math.round(value * 32767);
        bytes[i * 2] = int & 255;
        bytes[i * 2 + 1] = (int >> 8) & 255;
      }
      let binary = '';
      const step = 0x8000;
      for (let i = 0; i < bytes.length; i += step) {
        binary += String.fromCharCode.apply(null, bytes.subarray(i, i + step));
      }
      return btoa(binary);
    }
    function rmsOf(samples) {
      let energy = 0;
      for (let i = 0; i < samples.length; i += 1) energy += samples[i] * samples[i];
      return Math.sqrt(energy / Math.max(1, samples.length));
    }

    let cueContext = null;
    function ensureCueContext() {
      try {
        if (!cueContext) {
          const AudioCtor = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtor) return null;
          cueContext = new AudioCtor();
        }
        if (cueContext.state === 'suspended') cueContext.resume().catch(() => {});
        return cueContext;
      } catch {
        return null;
      }
    }
    function playCue(kind) {
      const cfg = state.config || {};
      if ((kind === 'wake' && cfg.cueStart === false) || ((kind === 'end' || kind === 'error') && cfg.cueEnd === false)) {
        return;
      }
      const cues = {
        wake: [[659.25, 0, 0.09], [987.77, 0.1, 0.14]],
        end: [[880, 0, 0.08], [587.33, 0.09, 0.14]],
        error: [[246.94, 0, 0.18]],
      };
      const notes = cues[kind] || [];
      if (!notes.length) return;
      try {
        const ctx = ensureCueContext();
        if (!ctx) return;
        const volume = typeof cfg.cueVolume === 'number' ? cfg.cueVolume : 0.18;
        const now = ctx.currentTime + 0.01;
        for (const [freq, delay, duration] of notes) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = freq;
          gain.gain.setValueAtTime(0.0001, now + delay);
          gain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume), now + delay + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + delay);
          osc.stop(now + delay + duration + 0.03);
        }
      } catch {
        /* cues are best-effort */
      }
    }

    /* ------------------------------------------------------------------ */
    /* engine                                                               */
    /* ------------------------------------------------------------------ */

    const engine = {
      active: false,
      starting: false,
      mode: 'hybrid',
      stream: null,
      context: null,
      source: null,
      processor: null,
      mute: null,
      ring: [],
      ringSamples: 0,
      txQueue: [],
      pumping: false,
      confirming: false,
      confirmPending: [],
      confirmBase: [],
      confirmTimer: null,
      noiseFloor: 0.01,
      wakeSpeechMs: 0,
      wakeLastVoiceAt: 0,
      wakeCheckCooldown: 0,
      wakeChecking: false,
      listen: { chunks: [], total: 0, speechStarted: false, speechMs: 0, startedAt: 0, lastVoiceAt: 0 },
      speaking: false,
      speakToken: null,
      bargeFrames: 0,
      userStopped: false,
    };

    function pushRing(samples) {
      engine.ring.push(samples);
      engine.ringSamples += samples.length;
      const max = 16000 * 4;
      while (engine.ringSamples > max && engine.ring.length > 1) {
        const removed = engine.ring.shift();
        engine.ringSamples -= removed.length;
      }
    }
    function snapshotRing(seconds) {
      const want = Math.min(16000 * seconds, engine.ringSamples);
      const out = [];
      let total = 0;
      for (let i = engine.ring.length - 1; i >= 0 && total < want; i -= 1) {
        const chunk = engine.ring[i];
        if (total + chunk.length >= want) {
          const take = want - total;
          out.unshift(chunk.subarray(chunk.length - take));
          total = want;
          break;
        }
        out.unshift(chunk);
        total += chunk.length;
      }
      return concatFloat(out, total);
    }
    function clearRing() {
      engine.ring = [];
      engine.ringSamples = 0;
    }
    function speechThreshold() {
      return Math.max(0.02, engine.noiseFloor * 2.4);
    }
    function hasSpeechSamples(samples) {
      const frameSize = 320;
      let frames = 0;
      let active = 0;
      const threshold = speechThreshold();
      for (let offset = 0; offset + frameSize <= samples.length; offset += frameSize) {
        let energy = 0;
        for (let i = offset; i < offset + frameSize; i += 1) energy += samples[i] * samples[i];
        const rms = Math.sqrt(energy / frameSize);
        frames += 1;
        if (rms > threshold) active += 1;
      }
      return frames > 0 && (active * 20 >= 180 || active / frames >= 0.08);
    }
    function meaningfulText(text) {
      const compact = String(text || '').replace(/[^\p{L}\p{N}]/gu, '');
      if (compact.length < 1) return false;
      return !/^(buzz|buzzer|buzzel|buzzing|static|noise|silence|inaudible|blankaudio|music|applause|beep)$/i.test(compact);
    }

    function enqueueKws(samples) {
      if (engine.mode === 'asr') return;
      engine.txQueue.push(pcm16Base64(samples));
      if (engine.txQueue.length > 30) engine.txQueue.splice(0, engine.txQueue.length - 30);
      void pumpKws();
    }

    async function pumpKws() {
      if (engine.pumping) return;
      engine.pumping = true;
      try {
        while (
          engine.txQueue.length &&
          engine.active &&
          !engine.confirming &&
          !engine.speaking &&
          state.phase === 'standby' &&
          engine.mode !== 'asr'
        ) {
          const pcm = engine.txQueue.shift();
          let result;
          try {
            result = await api('kws/feed', { body: { pcm } });
          } catch (error) {
            log('error', error?.message || String(error));
            flash(error?.message || String(error), 'error', 6000);
            reportDiag('kws-feed-error', error?.message || String(error), error?.stack || '');
            cleanupAudio();
            setState({ phase: 'error' });
            return;
          }
          if (result && result.keyword) {
            engine.txQueue = [];
            beginConfirmFromKws(result.keyword);
            return;
          }
        }
      } finally {
        engine.pumping = false;
        if (engine.txQueue.length && engine.active && !engine.confirming && !engine.speaking && state.phase === 'standby' && engine.mode !== 'asr') {
          void pumpKws();
        }
      }
    }

    function beginConfirmFromKws(keyword) {
      if (!engine.active || engine.confirming) return;
      engine.confirming = true;
      engine.confirmPending = [];
      engine.txQueue = [];
      engine.confirmBase = [snapshotRing(2.5)];
      setState({ phase: 'recognizing', notice: tr('confirmingWake'), noticeKind: 'info' });
      if (engine.confirmTimer) clearTimeout(engine.confirmTimer);
      engine.confirmTimer = setTimeout(() => {
        engine.confirmTimer = null;
        const chunks = [...engine.confirmBase, ...engine.confirmPending];
        engine.confirmBase = [];
        engine.confirmPending = [];
        void confirmWake(chunks, keyword);
      }, 650);
    }

    async function confirmWake(chunks, keyword) {
      if (!engine.active) {
        engine.confirming = false;
        return;
      }
      const samples = concatFloat(chunks, totalSamples(chunks));
      try {
        const result = await api('confirm', { body: { pcm: pcm16Base64(samples) } });
        await afterConfirm(result, chunks, keyword);
      } catch (error) {
        engine.confirming = false;
        engine.wakeChecking = false;
        flash(error?.message || String(error), 'error', 6000);
        log('error', error?.message || String(error));
        reportDiag('confirm-error', error?.message || String(error), error?.stack || '');
        backToStandby();
      }
    }

    async function afterConfirm(result, seedChunks, keyword) {
      if (!engine.active) {
        engine.confirming = false;
        engine.wakeChecking = false;
        return;
      }
      engine.confirming = false;
      engine.wakeChecking = false;
      engine.confirmPending = [];
      engine.confirmBase = [];
      if (result && result.confirmed) {
        const score = result.speaker?.score;
        log(
          'confirm',
          result.transcript || keyword || '',
          score != null ? tr('sectionVoiceprint') + ' ' + Math.round(score * 100) + '%' : '',
        );
        // If the wake phrase and the command were spoken in one breath and already
        // ended (quiet tail), act on the whole sentence now instead of waiting for
        // another utterance. Otherwise keep listening for the rest of the command.
        const seedAudio = concatFloat(seedChunks, totalSamples(seedChunks));
        const tail = seedAudio.length > 8000 ? seedAudio.subarray(seedAudio.length - 8000) : seedAudio;
        const tailSpeaking = tail.length > 0 && hasSpeechSamples(tail);
        const command = String(result.command || '').trim();
        if (command && meaningfulText(command) && !tailSpeaking) {
          playCue('wake');
          setTimeout(() => playCue('end'), 280);
          await executeTranscript(command);
          backToStandby();
          return;
        }
        playCue('wake');
        beginListening(seedChunks);
        return;
      }
      const score = result?.speaker?.score;
      if (result?.reason === 'voiceprint-mismatch') {
        flash(tr('voiceprintMismatch', { score: score != null ? Math.round(score * 100) : '?' }), 'error', 5000);
        log('reject', result?.transcript || '', 'voiceprint-mismatch');
      } else {
        flash(tr('wakeNotConfirmed', { text: result?.transcript || '' }), 'warn', 4000);
        log('miss', result?.transcript || '');
      }
      backToStandby();
    }

    function triggerAsrConfirm() {
      if (!engine.active || engine.confirming || engine.wakeChecking) return;
      engine.wakeChecking = true;
      engine.wakeCheckCooldown = Date.now() + 2500;
      engine.wakeSpeechMs = 0;
      engine.confirming = true;
      engine.confirmPending = [];
      engine.confirmBase = [];
      setState({ phase: 'recognizing', notice: tr('confirmingWake'), noticeKind: 'info' });
      const base = [snapshotRing(3)];
      engine.confirmBase = [base];
      void (async () => {
        try {
          const result = await api('confirm', { body: { pcm: pcm16Base64(base[0]) } });
          const seed = [base, ...engine.confirmPending];
          await afterConfirm(result, seed);
        } catch (error) {
          engine.confirming = false;
          engine.wakeChecking = false;
          flash(error?.message || String(error), 'error', 6000);
          log('error', error?.message || String(error));
          backToStandby();
        }
      })();
    }

    function standbyVad(samples, level) {
      if (level < Math.max(0.05, engine.noiseFloor * 3)) {
        engine.noiseFloor = engine.noiseFloor * 0.97 + level * 0.03;
      }
      if (engine.confirming || engine.wakeChecking) return;
      const now = Date.now();
      const threshold = Math.max(0.025, engine.noiseFloor * 2.4);
      const deltaMs = samples.length / 16;
      if (level > threshold) {
        engine.wakeSpeechMs += deltaMs;
        engine.wakeLastVoiceAt = now;
      } else if (now - engine.wakeLastVoiceAt > 1600) {
        engine.wakeSpeechMs = 0;
      }
      if (engine.wakeSpeechMs >= 260 && now - engine.wakeLastVoiceAt > 500 && now > engine.wakeCheckCooldown) {
        triggerAsrConfirm();
      }
    }

    function beginListening(seedChunks) {
      engine.confirming = false;
      engine.wakeChecking = false;
      engine.txQueue = [];
      if (engine.confirmTimer) {
        clearTimeout(engine.confirmTimer);
        engine.confirmTimer = null;
      }
      const chunks = seedChunks && seedChunks.length ? seedChunks.slice() : [];
      const total = totalSamples(chunks);
      const seedAudio = concatFloat(chunks, total);
      // Only treat the command as already started when the tail of the wake
      // audio is still speech; a quiet tail means the user stopped after the
      // wake word, so wait for a new command instead of ending immediately.
      const tail = seedAudio.length > 8000 ? seedAudio.subarray(seedAudio.length - 8000) : seedAudio;
      const speaking = tail.length > 0 && hasSpeechSamples(tail);
      engine.listen = {
        chunks,
        total,
        speechStarted: speaking,
        speechMs: speaking ? 220 : 0,
        startedAt: Date.now(),
        lastVoiceAt: Date.now(),
      };
      setState({ phase: 'listening', notice: '', noticeKind: 'info' });
      flash(tr('awakeHint'), 'success', 2500);
    }

    function listeningAudio(samples, level) {
      const L = engine.listen;
      L.chunks.push(samples);
      L.total += samples.length;
      const threshold = speechThreshold();
      const deltaMs = samples.length / 16;
      if (level > threshold) {
        L.speechMs += deltaMs;
        L.lastVoiceAt = Date.now();
        if (L.speechMs >= 180) L.speechStarted = true;
      } else {
        L.speechMs = Math.max(0, L.speechMs - deltaMs * 0.4);
        if (!L.speechStarted) engine.noiseFloor = engine.noiseFloor * 0.985 + level * 0.015;
      }
      const now = Date.now();
      const elapsed = now - L.startedAt;
      const silence = now - L.lastVoiceAt;
      if (L.speechStarted && silence > 1800) {
        void finishUtterance();
        return;
      }
      if (elapsed > 30000) {
        void finishUtterance();
        return;
      }
      if (!L.speechStarted && elapsed > 8000) {
        // No command speech arrived inside the follow-up window: close it
        // silently instead of transcribing the wake-word audio (which can
        // otherwise produce and send a stray fragment like "uter.").
        backToStandby();
      }
    }

    async function finishUtterance() {
      if (state.phase !== 'listening') return;
      const L = engine.listen;
      if (!L.speechStarted) {
        backToStandby();
        return;
      }
      const chunks = L.chunks;
      const total = L.total;
      playCue('end');
      engine.listen = { chunks: [], total: 0, speechStarted: false, speechMs: 0, startedAt: Date.now(), lastVoiceAt: Date.now() };
      setState({ phase: 'recognizing', notice: tr('recognizing'), noticeKind: 'info' });
      try {
        if (!total) {
          flash(tr('emptySpeech'), 'warn', 3000);
          backToStandby();
          return;
        }
        const audio = concatFloat(chunks, total);
        if (!hasSpeechSamples(audio)) {
          flash(tr('didNotCatch'), 'warn', 3000);
          backToStandby();
          return;
        }
        const result = await api('transcribe', { body: { pcm: pcm16Base64(audio) } });
        const text = String(result?.text || '').trim();
        if (!text || !meaningfulText(text)) {
          log('empty', result?.raw || '');
          flash(tr('didNotCatch'), 'warn', 3000);
          return;
        }
        setState({ lastHeard: text });
        log('heard', text);
        await executeTranscript(text);
      } catch (error) {
        log('error', error?.message || String(error));
        flash(error?.message || String(error), 'error', 6000);
        reportDiag('transcribe-error', error?.message || String(error), error?.stack || '');
      } finally {
        backToStandby();
      }
    }

    function backToStandby() {
      if (!engine.active) {
        setState({ phase: 'off' });
        return;
      }
      engine.confirming = false;
      engine.wakeChecking = false;
      engine.confirmPending = [];
      engine.confirmBase = [];
      engine.txQueue = [];
      engine.wakeSpeechMs = 0;
      if (engine.confirmTimer) {
        clearTimeout(engine.confirmTimer);
        engine.confirmTimer = null;
      }
      clearRing();
      engine.listen = { chunks: [], total: 0, speechStarted: false, speechMs: 0, startedAt: 0, lastVoiceAt: 0 };
      setState({ phase: 'standby' });
      if (engine.mode !== 'asr') api('kws/reset', { body: {} }).catch(() => {});
    }

    function onAudio(samples) {
      if (!engine.active) return;
      const level = rmsOf(samples);
      if (engine.speaking) {
        // While the reply is being read aloud, do not feed the wake spotter
        // (it would hear the TTS output). Loud nearby speech stops playback
        // and starts listening for the interrupting command, like Zero.
        if (level > 0.09) {
          engine.bargeFrames += 1;
          if (engine.bargeFrames >= 5) {
            engine.bargeFrames = 0;
            stopSpeaking();
            if (engine.active) beginListening([]);
          }
        } else {
          engine.bargeFrames = Math.max(0, engine.bargeFrames - 1);
        }
        return;
      }
      if (engine.confirming) {
        pushRing(samples);
        engine.confirmPending.push(samples);
        return;
      }
      if (state.phase === 'standby') {
        pushRing(samples);
        if (engine.mode !== 'asr') enqueueKws(samples);
        if (engine.mode !== 'kws') standbyVad(samples, level);
        return;
      }
      if (state.phase === 'listening') listeningAudio(samples, level);
    }

    function cleanupAudio() {
      engine.active = false;
      stopSpeaking();
      engine.bargeFrames = 0;
      try {
        if (engine.processor) {
          engine.processor.onaudioprocess = null;
          engine.processor.disconnect();
        }
      } catch {
        /* ignore */
      }
      try {
        engine.source?.disconnect();
      } catch {
        /* ignore */
      }
      try {
        engine.mute?.disconnect();
      } catch {
        /* ignore */
      }
      try {
        engine.stream?.getTracks().forEach((track) => track.stop());
      } catch {
        /* ignore */
      }
      try {
        engine.context?.close?.();
      } catch {
        /* ignore */
      }
      engine.processor = null;
      engine.source = null;
      engine.mute = null;
      engine.stream = null;
      engine.context = null;
      if (engine.confirmTimer) {
        clearTimeout(engine.confirmTimer);
        engine.confirmTimer = null;
      }
      engine.txQueue = [];
      engine.confirming = false;
      engine.confirmPending = [];
      engine.confirmBase = [];
      engine.wakeChecking = false;
      engine.listen = { chunks: [], total: 0, speechStarted: false, speechMs: 0, startedAt: 0, lastVoiceAt: 0 };
      clearRing();
    }

    async function startEngine(preloadedStatus) {
      if (engine.active || engine.starting) return;
      engine.userStopped = false;
      engine.starting = true;
      setState({ busy: true });
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error(tr('noMic'));
        const status = preloadedStatus || (await refreshStatus());
        if (status.config.wakeMode !== 'asr' && !status.models.kws) throw new Error(tr('modelsMissing'));
        if (!status.speech?.ready) throw new Error(tr('speechNotReady') + ' (' + (status.speech?.phase || 'missing') + ')');
        const stream = await Promise.race([
          navigator.mediaDevices.getUserMedia({
            audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true },
          }),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('microphone permission request timed out')), 15000),
          ),
        ]);
        let context;
        try {
          context = new AudioContext({ sampleRate: 16000 });
        } catch {
          context = new AudioContext();
        }
        if (context.state === 'suspended') await context.resume();
        const inputRate = context.sampleRate;
        const source = context.createMediaStreamSource(stream);
        const processor = context.createScriptProcessor(4096, 1, 1);
        const mute = context.createGain();
        mute.gain.value = 0;
        source.connect(processor);
        processor.connect(mute);
        mute.connect(context.destination);
        engine.stream = stream;
        engine.context = context;
        engine.source = source;
        engine.processor = processor;
        engine.mute = mute;
        engine.active = true;
        engine.mode = status.config.wakeMode === 'asr' ? 'asr' : status.config.wakeMode === 'kws' ? 'kws' : 'hybrid';
        engine.noiseFloor = 0.01;
        engine.ring = [];
        engine.ringSamples = 0;
        engine.txQueue = [];
        engine.confirming = false;
        engine.confirmPending = [];
        engine.confirmBase = [];
        engine.wakeChecking = false;
        engine.wakeSpeechMs = 0;
        engine.wakeLastVoiceAt = 0;
        engine.wakeCheckCooldown = 0;
        engine.processor.onaudioprocess = (event) => {
          if (!engine.active) return;
          const raw = event.inputBuffer.getChannelData(0);
          const samples = inputRate === 16000 ? new Float32Array(raw) : resampleLinear(raw, inputRate, 16000);
          if (samples.length) onAudio(samples);
        };
        if (engine.mode !== 'asr') await api('kws/reset', { body: {} }).catch(() => {});
        setState({ phase: 'standby', notice: '', noticeKind: 'info' });
        log('info', tr('listeningStarted'), tr('wakeWord') + ': ' + status.config.wakeWord);
        reportDiag('started', 'listening started', 'wake=' + status.config.wakeWord + ' mode=' + engine.mode);
      } catch (error) {
        cleanupAudio();
        setState({ phase: 'error', notice: error?.message || String(error), noticeKind: 'error' });
        log('error', error?.message || String(error));
        reportDiag('start-error', error?.message || String(error), error?.stack || '');
      } finally {
        engine.starting = false;
        setState({ busy: false });
      }
    }

    function stopEngine() {
      engine.userStopped = true;
      if (!engine.active) {
        cleanupAudio();
        setState({ phase: 'off' });
        return;
      }
      cleanupAudio();
      setState({ phase: 'off', notice: '', noticeKind: 'info' });
      log('info', tr('listeningStopped'));
      api('kws/reset', { body: {} }).catch(() => {});
    }

    async function autoStartEngine() {
      if (engine.active || engine.starting || engine.userStopped) return;
      try {
        reportDiag('autostart-attempt', 'auto start requested');
        const status = await refreshStatus();
        if (status.config.autoStart === false) {
          reportDiag('autostart-skipped', 'autoStart disabled');
          return;
        }
        if (!status.speech?.ready) throw new Error(tr('speechNotReady'));
        await startEngine(status);
      } catch (error) {
        reportDiag('autostart-error', error?.message || String(error), error?.stack || '');
      }
    }

    /* ------------------------------------------------------------------ */
    /* voice commands                                                       */
    /* ------------------------------------------------------------------ */

    function normText(value) {
      return String(value || '')
        .replace(/[\s，。,.!?！？：:；;、"'“”‘’()（）\[\]【】]/g, '')
        .toLowerCase();
    }
    function cleanTarget(value) {
      return String(value || '')
        .replace(/^[：:，,\s"'“”‘’]+|[。.!！？\s"'“”‘’]+$/g, '')
        .replace(/^(名为|叫做|叫)/, '')
        .replace(/(吧|啊|呀)$/, '')
        .trim();
    }
    function parseVoiceCommand(text) {
      const s = String(text || '').trim().replace(/^[，,。.！!？?、\s]+/, '');
      const compact = normText(s);
      if (!compact) return { kind: 'empty' };
      if (
        /^(请|帮我|麻烦)?(新建|新开|创建|开始|开)(一个|个)?(新的|新)?(会话|对话|聊天|会化|绘画|回话)$/.test(compact) ||
        compact === '新会话' ||
        compact === '新对话' ||
        compact === 'newsession' ||
        compact === 'newchat' ||
        compact === 'news' ||
        /^new(session|chat)$/.test(compact)
      ) {
        return { kind: 'new-session' };
      }
      if (
        /^(请|帮我)?(打开)?(语音设置|语音操控设置|语音操控|语音配置|设置语音)$/.test(compact) ||
        compact === 'voicesettings' ||
        compact === 'openvoicesettings'
      ) {
        return { kind: 'voice-settings' };
      }
      if (
        /^(返回会话|回到对话|回到会话|关闭设置|关闭面板)$/.test(compact) ||
        compact === 'backtochat' ||
        compact === 'closesettings'
      ) {
        return { kind: 'back-to-chat' };
      }
      if (/^(停止监听|关闭监听|关闭语音|停止语音)$/.test(compact) || compact === 'stoplistening') {
        return { kind: 'stop-listening' };
      }
      if (/^(开始监听|启动监听|打开语音|继续监听)$/.test(compact) || compact === 'startlistening') {
        return { kind: 'start-listening' };
      }
      let match = s.match(/^(?:please\s+)?(?:open|switch\s+to|go\s+to)\s+(?:the\s+)?workspace\s+(.+)$/i);
      if (match) return { kind: 'workspace', target: cleanTarget(match[1]) };
      match = s.match(/^(?:please\s+)?(?:open|switch\s+to|go\s+to)\s+(?:the\s+)?(?:session|chat)\s+(.+)$/i);
      if (match) return { kind: 'session', target: cleanTarget(match[1]) };
      const VERB = '(?:请|帮我|麻烦)?(?:打开|切换到|切到|进入|换到|切换|接入|跳到|跳转到|回到|去)';
      match = s.match(new RegExp('^' + VERB + '\\s*(?:到)?\\s*(?:工作区|项目|workspace)\\s*[：:，,]?\\s*(.+?)(?:工作区|项目)?$', 'i'));
      if (match) return { kind: 'workspace', target: cleanTarget(match[1]) };
      match = s.match(new RegExp('^' + VERB + '\\s*(?:到)?\\s*(.+?)\\s*(?:工作区|项目)$', 'i'));
      if (match) return { kind: 'workspace', target: cleanTarget(match[1]) };
      match = s.match(new RegExp('^' + VERB + '\\s*(?:到)?\\s*(?:会话|对话|聊天|chat|session)\\s*[：:，,]?\\s*(.+?)(?:会话|对话|聊天)?$', 'i'));
      if (match) return { kind: 'session', target: cleanTarget(match[1]) };
      match = s.match(new RegExp('^' + VERB + '\\s*(?:到)?\\s*(.+?)\\s*(?:会话|对话|聊天|chat|session)$', 'i'));
      if (match) return { kind: 'session', target: cleanTarget(match[1]) };
      match = s.match(new RegExp('^' + VERB + '\\s*(?:到)?\\s*(.+)$', 'i'));
      if (match) return { kind: 'auto', target: cleanTarget(match[1]) };
      return { kind: 'insert' };
    }
    function scoreCandidate(candidate, query) {
      const q = normText(query);
      if (!q) return 0;
      let score = 0;
      for (const raw of candidate) {
        const text = normText(raw);
        if (!text) continue;
        if (text === q) score = Math.max(score, 100);
        else if (text.startsWith(q) || q.startsWith(text)) score = Math.max(score, 80);
        else if (text.includes(q) || q.includes(text)) score = Math.max(60, score);
      }
      return score;
    }
    function matchWorkspace(query, snapshot) {
      const items = snapshot?.items || [];
      const list = items.map((workspace) => {
        const base = String(workspace.path || '').split(/[\\/]/).filter(Boolean).pop() || '';
        const titles = [workspace.title === 'default-workspace' ? '' : workspace.title, base];
        return { workspace, score: Math.max(scoreCandidate(titles, query), workspace.path && normText(workspace.path).includes(normText(query)) ? 30 : 0) };
      });
      list.sort((a, b) => b.score - a.score);
      return list[0] && list[0].score > 0 ? list[0].workspace : null;
    }
    function matchSession(query, snapshot) {
      const byId = snapshot?.byId || {};
      const list = Object.values(byId)
        .filter((session) => session && !session.blank && session.origin !== 'subagent' && session.origin !== 'side' && String(session.title || '').trim())
        .map((session) => ({ session, score: scoreCandidate([session.title], query) }))
        .sort((a, b) => {
          if (b.score !== a.score) return b.score - a.score;
          return (b.session.updatedAt || 0) - (a.session.updatedAt || 0);
        });
      return list[0] && list[0].score > 0 ? list[0].session : null;
    }

    function currentMainSessionId() {
      const byId = rt.sessions?.byId || {};
      for (const session of Object.values(byId)) {
        if (session && (session.retainedBy?.mainView ?? 0) > 0) return session.id;
      }
      return null;
    }

    async function sendToCurrentSession(text) {
      const sessions = getService('sessions');
      const sessionId = currentMainSessionId() || rt.inputSessionId || null;
      if (sessions && sessionId && typeof sessions.binding === 'function') {
        try {
          const binding = sessions.binding(sessionId);
          const session = binding && binding.session;
          if (session && typeof session.prompt === 'function') {
            const result = await session.prompt([{ type: 'text', text }], 'queue');
            if (result && result.ok === false) {
              return { ok: false, error: result.error?.message || result.error?.code || tr('sendFailed') };
            }
            clearAutoSpeakSchedule();
            rt.voiceTurn = { sessionId, sentAt: Date.now(), spoken: new Set(), done: false };
            return { ok: true, via: 'prompt' };
          }
        } catch (error) {
          return { ok: false, error: error?.message || String(error) };
        }
      }
      // Fallback when no materialized session binding is available: write into
      // the mounted composer and trigger its own submit path.
      const actions = rt.inputActions;
      if (
        actions &&
        typeof actions.captureInsertion === 'function' &&
        typeof actions.insertText === 'function' &&
        typeof actions.submit === 'function'
      ) {
        try {
          const span = actions.captureInsertion();
          const inserted = await Promise.resolve(actions.insertText(text, span));
          if (inserted === false) return { ok: false, error: tr('sendFailed') };
          actions.submit();
          const turnSession = sessionId || currentMainSessionId() || rt.inputSessionId;
          if (turnSession) {
            clearAutoSpeakSchedule();
            rt.voiceTurn = { sessionId: turnSession, sentAt: Date.now(), spoken: new Set(), done: false };
          }
          return { ok: true, via: 'composer' };
        } catch (error) {
          return { ok: false, error: error?.message || String(error) };
        }
      }
      return { ok: false, error: tr('noActiveSession') };
    }

    async function executeTranscript(text) {
      const command = parseVoiceCommand(text);
      if (command.kind === 'empty') return;
      if (command.kind === 'insert') {
        const compact = normText(text);
        const shortWhitelist = new Set(['ok', 'okay', 'hi', 'hey', 'no', 'yes', 'go', 'stop', 'play', 'next', 'again']);
        if (compact.length < 2 || (/^[a-z]+$/.test(compact) && compact.length <= 2 && !shortWhitelist.has(compact))) {
          flash(tr('didNotCatch'), 'warn', 2500);
          return;
        }
      }
      const uiWorkspace = getService('uiWorkspace');
      if (command.kind === 'voice-settings' || command.kind === 'back-to-chat') {
        const layout = getService('layout');
        if (!layout || typeof layout.selectPanel !== 'function') throw new Error(tr('noLayout'));
        if (command.kind === 'voice-settings') {
          layout.selectPanel('voice-control');
          log('action', '语音操控设置');
          flash(tr('openSettingsHint'), 'success', 2000);
        } else {
          layout.selectPanel(null);
          log('action', '返回会话');
        }
        return;
      }
      if (command.kind === 'stop-listening') {
        stopEngine();
        flash(tr('listeningStopped'), 'success', 2500);
        return;
      }
      if (command.kind === 'start-listening') {
        await startEngine();
        return;
      }
      if (command.kind === 'new-session') {
        if (!uiWorkspace) throw new Error(tr('noWorkspaceService'));
        uiWorkspace.startSession();
        log('action', tr('newSessionStarted'));
        flash(tr('newSessionStarted'), 'success', 3000);
        return;
      }
      if (command.kind === 'workspace' || command.kind === 'auto') {
        const target = matchWorkspace(command.target, rt.workspaces);
        if (target) {
          if (!uiWorkspace) throw new Error(tr('noWorkspaceService'));
          try {
            await Promise.resolve(uiWorkspace.openWorkspace(target.workspaceId));
          } catch (error) {
            flash(error?.message || String(error), 'error', 5000);
            log('error', error?.message || String(error));
            return;
          }
          log('action', tr('workspaceSwitched', { name: target.title }), target.path);
          flash(tr('workspaceSwitched', { name: target.title }), 'success', 3000);
          return;
        }
        if (command.kind === 'workspace') {
          flash(tr('workspaceNotFound', { name: command.target }), 'error', 4000);
          log('miss', tr('workspaceNotFound', { name: command.target }));
          return;
        }
      }
      if (command.kind === 'session' || command.kind === 'auto') {
        const target = matchSession(command.target, rt.sessions);
        if (target) {
          if (!uiWorkspace) throw new Error(tr('noWorkspaceService'));
          try {
            await Promise.resolve(uiWorkspace.openSession(target.id));
          } catch (error) {
            flash(error?.message || String(error), 'error', 5000);
            log('error', error?.message || String(error));
            return;
          }
          log('action', tr('sessionOpened', { name: target.title }), target.id);
          flash(tr('sessionOpened', { name: target.title }), 'success', 3000);
          return;
        }
        flash(tr(command.kind === 'session' ? 'sessionNotFound' : 'targetNotFound', { name: command.target }), 'error', 4000);
        log('miss', tr('targetNotFound', { name: command.target }));
        return;
      }
      const sendResult = await sendToCurrentSession(text);
      if (!sendResult.ok) {
        flash(sendResult.error || tr('sendFailed'), 'error', 5000);
        log('error', sendResult.error || tr('sendFailed'));
        reportDiag('send-failed', sendResult.error || 'send failed', text);
        return;
      }
      log('send', text, sendResult.via === 'composer' ? 'composer' : '');
      reportDiag('voice-send', text, 'via ' + sendResult.via);
      flash(tr('sent'), 'success', 2500);
    }

    /* ------------------------------------------------------------------ */
    /* enrollment / voiceprint test                                         */
    /* ------------------------------------------------------------------ */

    async function recordSamples(seconds, count, onProgress) {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error(tr('noMic'));
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      let context;
      try {
        context = new AudioContext({ sampleRate: 16000 });
      } catch {
        context = new AudioContext();
      }
      if (context.state === 'suspended') await context.resume();
      const sampleRate = context.sampleRate;
      const source = context.createMediaStreamSource(stream);
      const processor = context.createScriptProcessor(4096, 1, 1);
      const mute = context.createGain();
      mute.gain.value = 0;
      source.connect(processor);
      processor.connect(mute);
      mute.connect(context.destination);
      try {
        const results = [];
        for (let index = 0; index < count; index += 1) {
          const target = 16000 * seconds;
          const chunks = [];
          let total = 0;
          await new Promise((resolve, reject) => {
            const timer = setTimeout(() => {
              processor.onaudioprocess = null;
              reject(new Error(tr('recordTimeout')));
            }, (seconds + 4) * 1000);
            processor.onaudioprocess = (event) => {
              const raw = event.inputBuffer.getChannelData(0);
              const samples = sampleRate === 16000 ? new Float32Array(raw) : resampleLinear(raw, sampleRate, 16000);
              chunks.push(samples);
              total += samples.length;
              onProgress?.({ sample: index + 1, count, progress: Math.min(1, total / target) });
              if (total >= target) {
                clearTimeout(timer);
                processor.onaudioprocess = null;
                resolve();
              }
            };
          });
          const merged = concatFloat(chunks, total);
          results.push(merged.subarray(0, Math.min(merged.length, target)));
          if (index < count - 1) await new Promise((resolve) => setTimeout(resolve, 700));
        }
        return results;
      } finally {
        try {
          processor.onaudioprocess = null;
          processor.disconnect();
          source.disconnect();
          mute.disconnect();
        } catch {
          /* ignore */
        }
        try {
          stream.getTracks().forEach((track) => track.stop());
        } catch {
          /* ignore */
        }
        try {
          await context.close();
        } catch {
          /* ignore */
        }
      }
    }

    async function enrollVoiceprint() {
      if (engine.active) stopEngine();
      setState({ enrolling: { sample: 0, count: 3, progress: 0 } });
      try {
        const samples = await recordSamples(4, 3, (progress) =>
          setState({ enrolling: { sample: progress.sample, count: progress.count, progress: progress.progress } }),
        );
        await api('voiceprint/enroll', { body: { samples: samples.map((sample) => pcm16Base64(sample)) } });
        await refreshStatus();
        flash(tr('voiceprintEnrolled'), 'success', 4000);
        log('info', tr('voiceprintEnrolled'));
      } catch (error) {
        flash(error?.message || String(error), 'error', 6000);
        log('error', error?.message || String(error));
      } finally {
        setState({ enrolling: null });
      }
    }

    async function testVoiceprint() {
      if (engine.active) stopEngine();
      setState({ enrolling: { sample: 0, count: 1, progress: 0, test: true } });
      try {
        const samples = await recordSamples(3, 1, (progress) =>
          setState({ enrolling: { sample: progress.sample, count: progress.count, progress: progress.progress, test: true } }),
        );
        const result = await api('voiceprint/test', { body: { pcm: pcm16Base64(samples[0]) } });
        setState({ voiceprintTest: result });
        flash(
          tr('voiceprintTestResult', {
            score: Math.round(result.score * 100),
            threshold: Math.round(result.threshold * 100),
          }),
          result.verified ? 'success' : 'warn',
          6000,
        );
      } catch (error) {
        flash(error?.message || String(error), 'error', 6000);
        log('error', error?.message || String(error));
      } finally {
        setState({ enrolling: null });
      }
    }

    async function deleteVoiceprint() {
      try {
        await api('voiceprint/delete', { body: {} });
        await refreshStatus();
        flash(tr('voiceprintDeleted'), 'success', 3000);
      } catch (error) {
        flash(error?.message || String(error), 'error', 6000);
      }
    }

    /* ------------------------------------------------------------------ */
    /* speech output (DSH read-aloud remote)                                */
    /* ------------------------------------------------------------------ */

    function decodeBase64Bytes(base64) {
      const binary = atob(String(base64 || ''));
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
      return bytes;
    }

    function createPcmPlayer() {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      const context = new AudioCtor();
      const playing = new Set();
      let end = 0;
      return {
        context,
        enqueue(pcm, sampleRate) {
          if (!pcm || pcm.length < 2) return;
          const view = new DataView(pcm.buffer, pcm.byteOffset, pcm.byteLength);
          const buffer = context.createBuffer(1, pcm.byteLength >> 1, sampleRate);
          const channel = buffer.getChannelData(0);
          for (let i = 0; i < channel.length; i += 1) channel[i] = view.getInt16(i * 2, true) / 32768;
          const source = context.createBufferSource();
          source.buffer = buffer;
          source.connect(context.destination);
          const start = Math.max(end, context.currentTime + 0.03);
          source.start(start);
          end = start + buffer.duration;
          playing.add(source);
          source.addEventListener('ended', () => playing.delete(source), { once: true });
        },
        bufferedSeconds() {
          return Math.max(0, end - context.currentTime);
        },
        close() {
          for (const source of playing) {
            try {
              source.stop();
            } catch {
              /* ignore */
            }
          }
          playing.clear();
          try {
            context.close();
          } catch {
            /* ignore */
          }
        },
      };
    }

    function waitMs(ms, signal) {
      return new Promise((resolve) => {
        const wake = () => {
          clearTimeout(timer);
          signal.removeEventListener('abort', wake);
          resolve();
        };
        const timer = setTimeout(wake, Math.max(0, ms));
        signal.addEventListener('abort', wake, { once: true });
      });
    }

    function stopSpeaking() {
      const token = engine.speakToken;
      engine.speakToken = null;
      engine.speaking = false;
      engine.bargeFrames = 0;
      if (token) {
        try {
          token.abort.abort();
        } catch {
          /* ignore */
        }
        try {
          token.player?.close();
        } catch {
          /* ignore */
        }
      }
      if (state.speaking) setState({ speaking: false });
    }

    async function speakAssistantMessage(sessionId, messageId) {
      if (!state.config || state.config.autoSpeak === false) return;
      let readAloud;
      try {
        // Access through ctx.remote directly: Cordis tracks the nested
        // `remote.<namespace>` accessor against the plugin's inject list;
        // ctx.get('remote') returns an untracked face that rejects readAloud.
        const remote = rt.ctx && rt.ctx.remote;
        readAloud = remote && remote.readAloud;
      } catch (error) {
        flash(tr('ttsUnavailable'), 'warn', 5000);
        reportDiag('tts-unavailable', error?.message || String(error), error?.stack || '');
        return;
      }
      if (!readAloud || typeof readAloud.plan !== 'function') {
        flash(tr('ttsUnavailable'), 'warn', 5000);
        reportDiag('tts-unavailable', 'remote.readAloud.plan is not available');
        return;
      }
      stopSpeaking();
      const token = { abort: new AbortController(), player: null };
      engine.speakToken = token;
      engine.speaking = true;
      setState({ speaking: true });
      const signal = token.abort.signal;
      try {
        reportDiag('tts-start', sessionId + ' ' + messageId);
        const planResult = await readAloud.plan({ sessionId, messageId }, signal);
        if (signal.aborted) return;
        if (!planResult || planResult.ok === false) {
          const message = planResult?.error?.message || planResult?.error?.code || 'read aloud unavailable';
          throw new Error(message);
        }
        const plan = planResult.value;
        if (!plan || !Array.isArray(plan.segments) || plan.segments.length === 0) {
          reportDiag('tts-empty', sessionId + ' ' + messageId);
          return;
        }
        reportDiag('tts-plan', 'segments=' + plan.segments.length + ' sampleRate=' + plan.sampleRate);
        token.player = createPcmPlayer();
        if (token.player.context.state === 'suspended') {
          try {
            await token.player.context.resume();
          } catch {
            /* ignore; playback below will fail or stay silent */
          }
        }
        for (const segment of plan.segments) {
          if (signal.aborted) break;
          while (!signal.aborted && token.player.bufferedSeconds() * 1000 > plan.dispatchBelowMs) {
            const excess = token.player.bufferedSeconds() * 1000 - plan.dispatchBelowMs;
            await waitMs(Math.min(250, Math.max(20, excess)), signal);
          }
          if (signal.aborted) break;
          const frames = await readAloud.synthesize(
            { sessionId, messageId, seq: plan.seq, voice: plan.voice, start: segment.start, end: segment.end },
            signal,
          );
          for await (const frame of frames) {
            if (signal.aborted) break;
            if (frame && frame.pcm) token.player.enqueue(decodeBase64Bytes(frame.pcm), plan.sampleRate);
          }
        }
        while (!signal.aborted && token.player.bufferedSeconds() > 0.02) {
          await waitMs(100, signal);
        }
        reportDiag('tts-done', 'playback finished' + (signal.aborted ? ' (aborted)' : ''));
      } catch (error) {
        if (!signal.aborted) {
          const message = error?.message || String(error);
          flash(tr('ttsFailed', { message }), 'warn', 6000);
          log('error', tr('ttsFailed', { message }));
          reportDiag('tts-error', message, error?.stack || '');
        }
      } finally {
        if (engine.speakToken === token) {
          engine.speakToken = null;
          engine.speaking = false;
          engine.bargeFrames = 0;
          try {
            token.player?.close();
          } catch {
            /* ignore */
          }
          setState({ speaking: false });
          if (engine.active && state.phase === 'standby' && engine.mode !== 'asr') {
            api('kws/reset', { body: {} }).catch(() => {});
          }
          if (
            engine.active &&
            state.phase === 'standby' &&
            !engine.userStopped &&
            state.config &&
            state.config.continuous === true
          ) {
            // Hands-free follow-up window: after a reply, allow the next command
            // without repeating the wake word (talk within 8 seconds).
            setTimeout(() => {
              if (engine.active && !engine.speaking && !engine.confirming && state.phase === 'standby') {
                playCue('wake');
                beginListening([]);
              }
            }, 300);
          }
        }
      }
    }

    function clearAutoSpeakSchedule() {
      if (rt.autoSpeakTimer) {
        clearTimeout(rt.autoSpeakTimer);
        rt.autoSpeakTimer = null;
      }
      rt.autoSpeakCandidate = null;
    }

    function maybeAutoSpeak(sessionId, messageId) {
      if (!sessionId || !messageId) return;
      if (!state.config || state.config.autoSpeak === false) return;
      const turn = rt.voiceTurn;
      if (!turn || turn.sessionId !== sessionId) return;
      if (turn.done) return;
      if (Date.now() - turn.sentAt > 180000) {
        rt.voiceTurn = null;
        return;
      }
      const key = String(sessionId) + ':' + String(messageId);
      if (turn.spoken.has(key) || rt.spokenIds.has(key)) return;
      // Coalesce mounts: a re-render/HMR can mount the action row for many
      // historical messages at once. Keep only the last candidate of this
      // batch and speak a single, newest reply once per voice turn.
      rt.autoSpeakCandidate = { sessionId, messageId, turn };
      if (rt.autoSpeakTimer) clearTimeout(rt.autoSpeakTimer);
      rt.autoSpeakTimer = setTimeout(() => {
        rt.autoSpeakTimer = null;
        const candidate = rt.autoSpeakCandidate;
        rt.autoSpeakCandidate = null;
        if (!candidate) return;
        if (rt.voiceTurn !== candidate.turn || candidate.turn.done) return;
        if (!state.config || state.config.autoSpeak === false) return;
        const candidateKey = String(candidate.sessionId) + ':' + String(candidate.messageId);
        if (candidate.turn.spoken.has(candidateKey) || rt.spokenIds.has(candidateKey)) return;
        candidate.turn.spoken.add(candidateKey);
        candidate.turn.done = true;
        rt.spokenIds.add(candidateKey);
        if (rt.spokenIds.size > 120) {
          const first = rt.spokenIds.values().next().value;
          if (first !== undefined) rt.spokenIds.delete(first);
        }
        void speakAssistantMessage(candidate.sessionId, candidate.messageId);
      }, 400);
    }

    /* ------------------------------------------------------------------ */
    /* UI                                                                   */
    /* ------------------------------------------------------------------ */

    const CSS = `
.dshvc-icon-btn{width:32px;height:32px;border-radius:999px;border:0;background:transparent;color:var(--dsw-alias-label-secondary);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;position:relative;padding:0;transition:background .15s ease,color .15s ease}
.dshvc-icon-btn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.dshvc-icon-btn[data-phase="standby"],.dshvc-icon-btn[data-phase="listening"]{color:var(--dsw-alias-brand-primary)}
.dshvc-icon-btn[data-phase="error"]{color:var(--dsw-alias-state-error-primary)}
.dshvc-dot{position:absolute;top:5px;right:5px;width:7px;height:7px;border-radius:999px;background:var(--dsw-alias-state-success-primary)}
.dshvc-dot[data-phase="standby"]{background:var(--dsw-alias-state-success-primary)}
.dshvc-dot[data-phase="listening"]{background:var(--dsw-alias-brand-primary)}
.dshvc-dot[data-phase="recognizing"]{background:var(--dsw-alias-state-warn-primary)}
.dshvc-dot[data-phase="error"]{background:var(--dsw-alias-state-error-primary)}
.dshvc-side-icon{position:relative;display:inline-flex;align-items:center;justify-content:center}
.dshvc-side-icon .dshvc-dot{top:-2px;right:-3px;width:6px;height:6px}
.dshvc-panel{height:100%;overflow:auto;padding:28px 28px 64px;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-base);box-sizing:border-box}
.dshvc-inner{max-width:760px;margin:0 auto;display:flex;flex-direction:column;gap:16px}
.dshvc-title{font-size:22px;font-weight:600;margin:0;line-height:1.3}
.dshvc-sub{color:var(--dsw-alias-label-secondary);font-size:13px;margin:0;line-height:1.6}
.dshvc-card{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:12px;padding:16px 18px;display:flex;flex-direction:column;gap:12px}
.dshvc-card h2{font-size:14px;font-weight:600;margin:0;color:var(--dsw-alias-label-primary)}
.dshvc-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.dshvc-label{font-size:13px;color:var(--dsw-alias-label-secondary);min-width:86px}
.dshvc-input,.dshvc-select{height:32px;padding:0 10px;border-radius:8px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-size:13px;box-sizing:border-box}
.dshvc-input:focus,.dshvc-select:focus{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}
.dshvc-btn{height:32px;padding:0 14px;border-radius:8px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font-size:13px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.dshvc-btn:hover{background:var(--dsw-alias-interactive-bg-hover)}
.dshvc-btn:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}
.dshvc-btn[data-kind="primary"]{background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary-inverted);border-color:transparent}
.dshvc-btn[data-kind="danger"]{color:var(--dsw-alias-state-error-primary)}
.dshvc-btn:disabled{opacity:.5;cursor:default}
.dshvc-badge{display:inline-flex;align-items:center;gap:6px;padding:2px 10px;border-radius:999px;font-size:12px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary)}
.dshvc-badge[data-phase="standby"]{color:var(--dsw-alias-state-success-primary);border-color:var(--dsw-alias-state-success-primary)}
.dshvc-badge[data-phase="listening"]{color:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary)}
.dshvc-badge[data-phase="recognizing"]{color:var(--dsw-alias-state-warn-primary);border-color:var(--dsw-alias-state-warn-primary)}
.dshvc-badge[data-phase="error"]{color:var(--dsw-alias-state-error-primary);border-color:var(--dsw-alias-state-error-primary)}
.dshvc-notice{font-size:13px;padding:8px 12px;border-radius:8px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-primary);line-height:1.5}
.dshvc-notice[data-kind="error"]{color:var(--dsw-alias-state-error-primary);border-color:var(--dsw-alias-state-error-primary)}
.dshvc-notice[data-kind="success"]{color:var(--dsw-alias-state-success-primary);border-color:var(--dsw-alias-state-success-primary)}
.dshvc-notice[data-kind="warn"]{color:var(--dsw-alias-state-warn-primary);border-color:var(--dsw-alias-state-warn-primary)}
.dshvc-hint{font-size:12px;color:var(--dsw-alias-label-tertiary);line-height:1.6;margin:0}
.dshvc-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px;font-size:13px;line-height:1.6}
.dshvc-list li::before{content:"· ";color:var(--dsw-alias-label-tertiary)}
.dshvc-env{display:flex;flex-direction:column;gap:6px;font-size:13px}
.dshvc-env-row{display:flex;justify-content:space-between;gap:12px;align-items:center}
.dshvc-env-name{color:var(--dsw-alias-label-secondary)}
.dshvc-ok{color:var(--dsw-alias-state-success-primary)}
.dshvc-bad{color:var(--dsw-alias-state-error-primary)}
.dshvc-logs{display:flex;flex-direction:column;gap:8px;max-height:260px;overflow:auto}
.dshvc-log{font-size:12px;line-height:1.6;display:flex;gap:8px;align-items:baseline}
.dshvc-log-time{color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums;white-space:nowrap}
.dshvc-log-kind{color:var(--dsw-alias-label-secondary);white-space:nowrap}
.dshvc-log-text{color:var(--dsw-alias-label-primary);word-break:break-word}
.dshvc-log-detail{color:var(--dsw-alias-label-tertiary)}
.dshvc-progress{height:4px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);overflow:hidden}
.dshvc-progress > div{height:100%;background:var(--dsw-alias-brand-primary);transition:width .1s linear}
.dshvc-dock{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:2px 8px;font-size:12px;line-height:1.5;color:var(--dsw-alias-label-secondary);max-width:100%}
.dshvc-dock-msg{color:var(--dsw-alias-label-primary);word-break:break-word}
.dshvc-dock[data-kind="error"] .dshvc-dock-msg,.dshvc-dock[data-kind="error"] .dshvc-dock-state{color:var(--dsw-alias-state-error-primary)}
.dshvc-dock[data-kind="success"] .dshvc-dock-msg{color:var(--dsw-alias-state-success-primary)}
.dshvc-dock[data-kind="warn"] .dshvc-dock-msg,.dshvc-dock[data-kind="warn"] .dshvc-dock-state{color:var(--dsw-alias-state-warn-primary)}
.dshvc-footer-btn{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 8px;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font:inherit}
.dshvc-footer-btn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.dshvc-footer-btn:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}
`;

    function phaseKey(phase) {
      switch (phase) {
        case 'standby':
          return 'phaseStandby';
        case 'listening':
          return 'phaseListening';
        case 'recognizing':
          return 'phaseRecognizing';
        case 'error':
          return 'phaseError';
        default:
          return 'phaseOff';
      }
    }

    function MicIcon({ size = 18, filled = false }) {
      return h(
        'svg',
        { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true },
        h('rect', {
          x: 9,
          y: 3,
          width: 6,
          height: 11,
          rx: 3,
          fill: filled ? 'currentColor' : 'none',
          stroke: 'currentColor',
          strokeWidth: 1.6,
        }),
        h('path', { d: 'M5 11a7 7 0 0 0 14 0', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' }),
        h('path', { d: 'M12 18v3M8.5 21h7', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' }),
      );
    }

    function ComposerVoiceButton(props) {
      useLocaleTick();
      const st = useVoice();
      const useWs = props.useWorkspaces;
      const useSs = props.useSessions;
      const workspaces = useWs ? useWs((value) => value) : null;
      const sessions = useSs ? useSs((value) => value) : null;
      useEffect(() => {
        rt.inputActions = props.inputActions;
        rt.inputSessionId = props.sessionId;
        return () => {
          if (rt.inputActions === props.inputActions) rt.inputActions = null;
        };
      }, [props.inputActions, props.sessionId]);
      useEffect(() => {
        if (workspaces) rt.workspaces = workspaces;
      }, [workspaces]);
      useEffect(() => {
        if (sessions) rt.sessions = sessions;
      }, [sessions]);
      useEffect(() => {
        if (!state.status) refreshStatus().catch(() => {});
      }, []);
      const active = st.phase === 'standby' || st.phase === 'listening' || st.phase === 'recognizing';
      const busy = st.phase === 'recognizing' || st.phase === 'error' ? st.phase === 'recognizing' : false;
      const label = tr(active ? 'stopListening' : 'startListening');
      const title =
        tr('title') +
        ' · ' +
        (st.speaking ? tr('phaseSpeaking') : tr(phaseKey(st.phase))) +
        ' · ' +
        tr('wakeWord') +
        ': ' +
        (st.config?.wakeWord || 'Computer') +
        (st.notice ? '\n' + st.notice : '') +
        '\n' +
        tr('toggleTip');
      return h(
        React.Fragment,
        null,
        h('style', null, CSS),
        h(
          'button',
          {
            type: 'button',
            className: 'dshvc-icon-btn',
            'data-dshvc': 'composer',
            'data-phase': st.phase,
            'aria-label': label,
            'aria-pressed': active ? 'true' : 'false',
            'aria-busy': busy ? 'true' : undefined,
            title,
            onClick: () => {
              if (active) stopEngine();
              else void startEngine();
            },
          },
          h(MicIcon, { size: 18, filled: st.phase === 'listening' }),
          active ? h('span', { className: 'dshvc-dot', 'data-phase': st.phase, 'aria-hidden': true }) : null,
        ),
      );
    }

    function VoiceSidebarIcon(props) {
      const st = useVoice();
      const useWs = props.useWorkspaces;
      const useSs = props.useSessions;
      const workspaces = useWs ? useWs((value) => value) : null;
      const sessions = useSs ? useSs((value) => value) : null;
      useEffect(() => {
        if (workspaces) rt.workspaces = workspaces;
      }, [workspaces]);
      useEffect(() => {
        if (sessions) rt.sessions = sessions;
      }, [sessions]);
      const size = props.size || 18;
      const active = st.phase !== 'off';
      return h(
        React.Fragment,
        null,
        h('style', null, CSS),
        h(
          'span',
          { className: 'dshvc-side-icon', 'aria-hidden': true },
          h(MicIcon, { size }),
          active ? h('span', { className: 'dshvc-dot', 'data-phase': st.phase }) : null,
        ),
      );
    }

    function VoicePanel(props) {
      useLocaleTick();
      const st = useVoice();
      const useWs = props.useWorkspaces;
      const useSs = props.useSessions;
      const workspaces = useWs ? useWs((value) => value) : null;
      const sessions = useSs ? useSs((value) => value) : null;
      useEffect(() => {
        if (workspaces) rt.workspaces = workspaces;
      }, [workspaces]);
      useEffect(() => {
        if (sessions) rt.sessions = sessions;
      }, [sessions]);
      useEffect(() => {
        refreshStatus().catch(() => {});
      }, []);

      const [wakeInput, setWakeInput] = useState('');
      const [modeInput, setModeInput] = useState('hybrid');
      const [thresholdInput, setThresholdInput] = useState(0.62);
      const [vpEnabledInput, setVpEnabledInput] = useState(true);
      const [autoStartInput, setAutoStartInput] = useState(true);
      const [autoSpeakInput, setAutoSpeakInput] = useState(true);
      const [cueStartInput, setCueStartInput] = useState(true);
      const [cueEndInput, setCueEndInput] = useState(true);
      const [continuousInput, setContinuousInput] = useState(false);
      const [asrProviderInput, setAsrProviderInput] = useState('local');
      const syncedSignature = useRef('');
      useEffect(() => {
        if (!st.config) return;
        const signature = JSON.stringify(st.config);
        if (syncedSignature.current === signature) return;
        syncedSignature.current = signature;
        setWakeInput(st.config.wakeWord);
        setModeInput(st.config.wakeMode);
        setThresholdInput(st.config.voiceprintThreshold);
        setVpEnabledInput(st.config.voiceprintEnabled);
        setAutoStartInput(st.config.autoStart !== false);
        setAutoSpeakInput(st.config.autoSpeak !== false);
        setCueStartInput(st.config.cueStart !== false);
        setCueEndInput(st.config.cueEnd !== false);
        setContinuousInput(st.config.continuous === true);
        setAsrProviderInput(st.config.asrProvider || 'local');
      }, [st.config]);

      const active = st.phase === 'standby' || st.phase === 'listening' || st.phase === 'recognizing';
      const enrolling = st.enrolling;
      const status = st.status;
      const vp = status?.voiceprint;
      const models = status?.models;
      const speech = status?.speech;
      const savingDisabled = st.busy || Boolean(enrolling);
      const dirty =
        wakeInput !== (st.config?.wakeWord || '') ||
        modeInput !== (st.config?.wakeMode || 'hybrid') ||
        Number(thresholdInput) !== Number(st.config?.voiceprintThreshold ?? 0.62) ||
        vpEnabledInput !== Boolean(st.config?.voiceprintEnabled) ||
        autoStartInput !== (st.config?.autoStart !== false) ||
        autoSpeakInput !== (st.config?.autoSpeak !== false) ||
        cueStartInput !== (st.config?.cueStart !== false) ||
        cueEndInput !== (st.config?.cueEnd !== false) ||
        continuousInput !== (st.config?.continuous === true) ||
        asrProviderInput !== (st.config?.asrProvider || 'local');
      const save = async () => {
        const wasActive = engine.active;
        const ok = await saveConfig({
          wakeWord: wakeInput,
          wakeMode: modeInput,
          voiceprintThreshold: Number(thresholdInput),
          voiceprintEnabled: vpEnabledInput,
          autoStart: autoStartInput,
          autoSpeak: autoSpeakInput,
          cueStart: cueStartInput,
          cueEnd: cueEndInput,
          continuous: continuousInput,
          asrProvider: asrProviderInput,
        });
        if (!ok) return;
        syncedSignature.current = '';
        if (wasActive) {
          stopEngine();
          await startEngine();
        } else if (autoStartInput && !engine.active) {
          engine.userStopped = false;
          await startEngine();
        }
      };
      const percent = enrolling ? Math.round((enrolling.progress || 0) * 100) : 0;
      const enrollText = enrolling
        ? enrolling.test
          ? tr('enrollingTest', { percent })
          : tr('enrolling', { sample: enrolling.sample, count: enrolling.count, percent })
        : '';
      const formatTime = (time) => {
        try {
          return new Date(time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        } catch {
          return '';
        }
      };
      const kindLabel = (kind) => {
        const map = {
          heard: 'kindHeard',
          confirm: 'kindConfirm',
          reject: 'kindReject',
          miss: 'kindMiss',
          action: 'kindAction',
          insert: 'kindInsert',
          send: 'kindSend',
          info: 'kindInfo',
          error: 'kindError',
          empty: 'kindEmpty',
        };
        return tr(map[kind] || 'kindInfo');
      };

      return h(
        'div',
        { className: 'dshvc-panel' },
        h('style', null, CSS),
        h(
          'div',
          { className: 'dshvc-inner' },
          h(
            'header',
            { style: { display: 'flex', flexDirection: 'column', gap: 6 } },
            h('h1', { className: 'dshvc-title' }, tr('title')),
            h('p', { className: 'dshvc-sub' }, tr('subtitle')),
          ),
          h(
            'section',
            { className: 'dshvc-card' },
            h(
              'div',
              { className: 'dshvc-row' },
              h('span', { className: 'dshvc-badge', 'data-phase': st.phase }, st.speaking ? tr('phaseSpeaking') : tr(phaseKey(st.phase))),
              h(
                'button',
                {
                  type: 'button',
                  className: 'dshvc-btn',
                  'data-kind': active ? undefined : 'primary',
                  disabled: st.busy || Boolean(enrolling),
                  onClick: () => (active ? stopEngine() : void startEngine()),
                },
                active ? tr('stopListening') : tr('startListening'),
              ),
              st.lastHeard ? h('span', { className: 'dshvc-hint' }, tr('kindHeard') + ': ' + st.lastHeard) : null,
            ),
            st.notice ? h('div', { className: 'dshvc-notice', 'data-kind': st.noticeKind, role: 'status' }, st.notice) : null,
            h('p', { className: 'dshvc-hint' }, tr('listeningHint')),
          ),
          h(
            'section',
            { className: 'dshvc-card' },
            h('h2', null, tr('sectionWake')),
            h(
              'div',
              { className: 'dshvc-row' },
              h('label', { className: 'dshvc-label', htmlFor: 'dshvc-wake-word' }, tr('wakeWord')),
              h('input', {
                id: 'dshvc-wake-word',
                className: 'dshvc-input',
                style: { flex: '1 1 220px', minWidth: 160 },
                value: wakeInput,
                disabled: Boolean(enrolling),
                spellCheck: false,
                onChange: (event) => setWakeInput(event.target.value),
                placeholder: 'Computer',
              }),
            ),
            h(
              'div',
              { className: 'dshvc-row' },
              h('label', { className: 'dshvc-label', htmlFor: 'dshvc-wake-mode' }, tr('wakeMode')),
              h(
                'select',
                {
                  id: 'dshvc-wake-mode',
                  className: 'dshvc-select',
                  value: modeInput,
                  disabled: Boolean(enrolling),
                  onChange: (event) => setModeInput(event.target.value),
                },
                h('option', { value: 'hybrid' }, tr('modeHybrid')),
                h('option', { value: 'kws' }, tr('modeKws')),
                h('option', { value: 'asr' }, tr('modeAsr')),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'dshvc-btn',
                  'data-kind': 'primary',
                  disabled: savingDisabled,
                  onClick: () => void save(),
                },
                tr('save'),
              ),
              dirty ? h('span', { className: 'dshvc-hint' }, tr('unsaved')) : null,
            ),
            h('p', { className: 'dshvc-hint' }, tr('wakeHint')),
            h('p', { className: 'dshvc-hint' }, tr('saveHint')),
          ),
          h(
            'section',
            { className: 'dshvc-card' },
            h('h2', null, tr('sectionVoiceprint')),
            h(
              'div',
              { className: 'dshvc-row' },
              h('span', { className: 'dshvc-label' }, tr('sectionVoiceprint')),
              h(
                'span',
                { className: 'dshvc-hint' },
                vp?.enrolled
                  ? tr('voiceprintEnrolledInfo', { samples: vp.samples, dim: vp.dim })
                  : tr('voiceprintNotEnrolled'),
              ),
              st.voiceprintTest
                ? h(
                    'span',
                    { className: 'dshvc-hint' },
                    tr('voiceprintTestResult', {
                      score: Math.round(st.voiceprintTest.score * 100),
                      threshold: Math.round(st.voiceprintTest.threshold * 100),
                    }),
                  )
                : null,
            ),
            h(
              'div',
              { className: 'dshvc-row' },
              h('label', { className: 'dshvc-label', htmlFor: 'dshvc-vp-enabled' }, tr('voiceprintEnabled')),
              h('input', {
                id: 'dshvc-vp-enabled',
                type: 'checkbox',
                checked: vpEnabledInput,
                disabled: Boolean(enrolling),
                onChange: (event) => setVpEnabledInput(event.target.checked),
              }),
              h('span', { className: 'dshvc-hint' }, tr('voiceprintHint')),
            ),
            h(
              'div',
              { className: 'dshvc-row' },
              h('label', { className: 'dshvc-label', htmlFor: 'dshvc-threshold' }, tr('voiceprintThreshold')),
              h('input', {
                id: 'dshvc-threshold',
                type: 'range',
                min: 0.3,
                max: 0.9,
                step: 0.01,
                value: thresholdInput,
                disabled: Boolean(enrolling),
                onChange: (event) => setThresholdInput(Number(event.target.value)),
              }),
              h('span', { className: 'dshvc-hint' }, Number(thresholdInput).toFixed(2)),
            ),
            h(
              'div',
              { className: 'dshvc-row' },
              h(
                'button',
                {
                  type: 'button',
                  className: 'dshvc-btn',
                  disabled: savingDisabled || Boolean(vp?.enrolled),
                  onClick: () => void enrollVoiceprint(),
                },
                tr('enrollVoiceprint'),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'dshvc-btn',
                  disabled: savingDisabled || dirty || !vp?.enrolled,
                  onClick: () => void testVoiceprint(),
                },
                tr('testVoiceprint'),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'dshvc-btn',
                  'data-kind': 'danger',
                  disabled: savingDisabled || !vp?.enrolled,
                  onClick: () => {
                    if (window.confirm(tr('confirmDeleteVoiceprint'))) void deleteVoiceprint();
                  },
                },
                tr('deleteVoiceprint'),
              ),
            ),
            h(
              'div',
              { className: 'dshvc-row' },
              h(
                'button',
                {
                  type: 'button',
                  className: 'dshvc-btn',
                  'data-kind': 'primary',
                  disabled: savingDisabled,
                  onClick: () => void save(),
                },
                tr('save'),
              ),
              dirty ? h('span', { className: 'dshvc-hint' }, tr('unsaved')) : null,
            ),
            enrolling
              ? h(
                  'div',
                  { style: { display: 'flex', flexDirection: 'column', gap: 6 } },
                  h('span', { className: 'dshvc-hint' }, enrollText),
                  h(
                    'div',
                    {
                      className: 'dshvc-progress',
                      role: 'progressbar',
                      'aria-valuemin': 0,
                      'aria-valuemax': 100,
                      'aria-valuenow': percent,
                      'aria-label': tr('sectionVoiceprint'),
                    },
                    h('div', { style: { width: percent + '%' } }),
                  ),
                )
              : null,
          ),
          h(
            'section',
            { className: 'dshvc-card' },
            h('h2', null, tr('sectionAuto')),
            h(
              'div',
              { className: 'dshvc-row' },
              h('input', {
                id: 'dshvc-auto-start',
                type: 'checkbox',
                checked: autoStartInput,
                disabled: Boolean(enrolling),
                onChange: (event) => setAutoStartInput(event.target.checked),
              }),
              h('label', { className: 'dshvc-hint', htmlFor: 'dshvc-auto-start' }, tr('autoStart')),
            ),
            h(
              'div',
              { className: 'dshvc-row' },
              h('input', {
                id: 'dshvc-auto-speak',
                type: 'checkbox',
                checked: autoSpeakInput,
                disabled: Boolean(enrolling),
                onChange: (event) => setAutoSpeakInput(event.target.checked),
              }),
              h('label', { className: 'dshvc-hint', htmlFor: 'dshvc-auto-speak' }, tr('autoSpeak')),
            ),
            h(
              'div',
              { className: 'dshvc-row' },
              h('input', {
                id: 'dshvc-cue-start',
                type: 'checkbox',
                checked: cueStartInput,
                disabled: Boolean(enrolling),
                onChange: (event) => setCueStartInput(event.target.checked),
              }),
              h('label', { className: 'dshvc-hint', htmlFor: 'dshvc-cue-start' }, tr('cueStart')),
            ),
            h(
              'div',
              { className: 'dshvc-row' },
              h('input', {
                id: 'dshvc-cue-end',
                type: 'checkbox',
                checked: cueEndInput,
                disabled: Boolean(enrolling),
                onChange: (event) => setCueEndInput(event.target.checked),
              }),
              h('label', { className: 'dshvc-hint', htmlFor: 'dshvc-cue-end' }, tr('cueEnd')),
            ),
            h(
              'div',
              { className: 'dshvc-row' },
              h('input', {
                id: 'dshvc-continuous',
                type: 'checkbox',
                checked: continuousInput,
                disabled: Boolean(enrolling),
                onChange: (event) => setContinuousInput(event.target.checked),
              }),
              h('label', { className: 'dshvc-hint', htmlFor: 'dshvc-continuous' }, tr('continuous')),
            ),
            h(
              'div',
              { className: 'dshvc-row' },
              h('label', { className: 'dshvc-label', htmlFor: 'dshvc-asr-provider' }, tr('asrProvider')),
              h(
                'select',
                {
                  id: 'dshvc-asr-provider',
                  className: 'dshvc-select',
                  value: asrProviderInput,
                  disabled: Boolean(enrolling),
                  onChange: (event) => setAsrProviderInput(event.target.value),
                },
                h('option', { value: 'auto' }, tr('asrAuto')),
                h('option', { value: 'deepseek' }, tr('asrDeepseek')),
                h('option', { value: 'local' }, tr('asrLocal')),
              ),
            ),
            h('p', { className: 'dshvc-hint' }, tr('asrHint')),
            h(
              'div',
              { className: 'dshvc-row' },
              h(
                'button',
                {
                  type: 'button',
                  className: 'dshvc-btn',
                  'data-kind': 'primary',
                  disabled: savingDisabled,
                  onClick: () => void save(),
                },
                tr('save'),
              ),
              dirty ? h('span', { className: 'dshvc-hint' }, tr('unsaved')) : null,
            ),
            h('p', { className: 'dshvc-hint' }, tr('autoHint')),
          ),
          h(
            'section',
            { className: 'dshvc-card' },
            h('h2', null, tr('sectionEnv')),
            h(
              'div',
              { className: 'dshvc-env' },
              h(
                'div',
                { className: 'dshvc-env-row' },
                h('span', { className: 'dshvc-env-name' }, tr('envKws')),
                h(
                  'span',
                  { className: status ? (models?.kws ? 'dshvc-ok' : 'dshvc-bad') : 'dshvc-hint' },
                  status ? tr(models?.kws ? 'ready' : 'missing') : '…',
                ),
              ),
              h(
                'div',
                { className: 'dshvc-env-row' },
                h('span', { className: 'dshvc-env-name' }, tr('envSpeaker')),
                h(
                  'span',
                  { className: status ? (models?.speaker ? 'dshvc-ok' : 'dshvc-bad') : 'dshvc-hint' },
                  status ? tr(models?.speaker ? 'ready' : 'missing') : '…',
                ),
              ),
              h(
                'div',
                { className: 'dshvc-env-row' },
                h('span', { className: 'dshvc-env-name' }, tr('envSpeech')),
                h(
                  'span',
                  { className: status ? (speech?.ready ? 'dshvc-ok' : 'dshvc-bad') : 'dshvc-hint' },
                  status
                    ? speech?.ready
                      ? tr('ready') + ' (' + (speech.phase || '') + ')'
                      : speech?.available
                        ? tr('missing') + ' (' + (speech.phase || '') + ')'
                        : tr('envNoSpeech')
                    : '…',
                ),
              ),
              h(
                'div',
                { className: 'dshvc-env-row' },
                h('span', { className: 'dshvc-env-name' }, tr('envCloudAsr')),
                h(
                  'span',
                  { className: status ? (speech?.cloud?.ready ? 'dshvc-ok' : 'dshvc-bad') : 'dshvc-hint' },
                  status
                    ? speech?.cloud?.ready
                      ? tr('ready') + ' (' + (speech.cloud.phase || '') + ')'
                      : tr('missing') + ' (' + (speech?.cloud?.phase || 'missing') + ')'
                    : '…',
                ),
              ),
            ),
            h('p', { className: 'dshvc-hint' }, tr('envHint')),
          ),
          h(
            'section',
            { className: 'dshvc-card' },
            h('h2', null, tr('sectionCommands')),
            h(
              'ul',
              { className: 'dshvc-list' },
              h('li', null, tr('cmdNew')),
              h('li', null, tr('cmdSession')),
              h('li', null, tr('cmdWorkspace')),
              h('li', null, tr('cmdInsert')),
            ),
            h('p', { className: 'dshvc-hint' }, tr('cmdExample')),
          ),
          h(
            'section',
            { className: 'dshvc-card' },
            h('h2', null, tr('sectionLogs')),
            st.logs.length
              ? h(
                  'div',
                  { className: 'dshvc-logs' },
                  st.logs.map((entry, index) =>
                    h(
                      'div',
                      { className: 'dshvc-log', key: entry.time + '-' + index },
                      h('span', { className: 'dshvc-log-time' }, formatTime(entry.time)),
                      h('span', { className: 'dshvc-log-kind' }, kindLabel(entry.kind)),
                      h('span', { className: 'dshvc-log-text' }, entry.text),
                      entry.detail ? h('span', { className: 'dshvc-log-detail' }, entry.detail) : null,
                    ),
                  ),
                )
              : h('p', { className: 'dshvc-hint' }, tr('logsEmpty')),
          ),
        ),
      );
    }

    class VoiceErrorBoundary extends React.Component {
      constructor(props) {
        super(props);
        this.state = { error: null };
      }
      static getDerivedStateFromError(error) {
        return { error };
      }
      componentDidCatch(error, info) {
        reportDiag(
          'render-error',
          error?.message || String(error),
          String(error?.stack || '') + '\n' + String(info?.componentStack || ''),
        );
      }
      render() {
        if (this.state.error) {
          const message = (this.state.error && this.state.error.message) || String(this.state.error);
          if (this.props.compact) {
            return h(
              'span',
              {
                title: 'Voice control error: ' + message,
                style: { color: 'var(--dsw-alias-state-error-primary)', fontSize: 11, lineHeight: 1 },
              },
              '!',
            );
          }
          return h(
            'div',
            { className: 'dshvc-panel' },
            h('style', null, CSS),
            h(
              'div',
              { className: 'dshvc-inner' },
              h(
                'div',
                { className: 'dshvc-notice', 'data-kind': 'error', role: 'alert' },
                tr('title') + ': ' + message,
              ),
            ),
          );
        }
        return this.props.children;
      }
    }

    function VoiceDock() {
      useLocaleTick();
      const st = useVoice();
      if (st.phase === 'off' && !st.notice) return null;
      return h(
        React.Fragment,
        null,
        h('style', null, CSS),
        h(
          'div',
          {
            className: 'dshvc-dock',
            'data-kind': st.noticeKind,
            role: st.noticeKind === 'error' ? 'alert' : 'status',
          },
          h('span', {
            className: 'dshvc-dot',
            'data-phase': st.phase,
            style: { position: 'static', flex: '0 0 auto' },
            'aria-hidden': true,
          }),
          h('span', { className: 'dshvc-dock-state' }, st.speaking ? tr('phaseSpeaking') : tr(phaseKey(st.phase))),
          st.notice ? h('span', { className: 'dshvc-dock-msg' }, st.notice) : null,
          st.lastHeard ? h('span', { className: 'dshvc-dock-msg' }, '“' + st.lastHeard + '”') : null,
        ),
      );
    }

    function VoiceFooterButton(props) {
      useLocaleTick();
      const st = useVoice();
      const openPanel = () => {
        const layout = getService('layout');
        if (layout && typeof layout.selectPanel === 'function') {
          layout.selectPanel('voice-control');
          return;
        }
        flash(tr('noLayout'), 'error', 4000);
      };
      return h(
        React.Fragment,
        null,
        h('style', null, CSS),
        h(
          'button',
          {
            type: 'button',
            className: 'dshvc-footer-btn',
            title: tr('openSettingsHint'),
            'aria-label': tr('openSettingsHint'),
            onClick: openPanel,
          },
          h(MicIcon, { size: 16, filled: false }),
          props?.wide !== false
            ? h('span', { style: { fontSize: 12, lineHeight: 1.2 } }, tr('title'))
            : null,
          st.phase !== 'off'
            ? h('span', {
                className: 'dshvc-dot',
                'data-phase': st.phase,
                style: { position: 'static', width: 6, height: 6, marginLeft: 2 },
                'aria-hidden': true,
              })
            : null,
        ),
      );
    }

    function VoiceAutoSpeak(props) {
      const st = useVoice();
      useEffect(() => {
        if (!st.config) return;
        if (st.config.autoSpeak === false) return;
        maybeAutoSpeak(props.sessionId, props.messageId);
      }, [props.sessionId, props.messageId, st.config?.autoSpeak]);
      return null;
    }
    function VoiceAutoSpeakGuarded(props) {
      return h(VoiceErrorBoundary, { compact: true }, h(VoiceAutoSpeak, props));
    }

    function ComposerVoiceButtonGuarded(props) {
      return h(VoiceErrorBoundary, { compact: true }, h(ComposerVoiceButton, props));
    }
    function VoiceSidebarIconGuarded(props) {
      return h(VoiceErrorBoundary, { compact: true }, h(VoiceSidebarIcon, props));
    }
    function VoicePanelGuarded(props) {
      return h(VoiceErrorBoundary, null, h(VoicePanel, props));
    }
    function VoiceDockGuarded() {
      return h(VoiceErrorBoundary, { compact: true }, h(VoiceDock, null));
    }
    function VoiceFooterGuarded(props) {
      return h(VoiceErrorBoundary, { compact: true }, h(VoiceFooterButton, props));
    }

    /* ------------------------------------------------------------------ */
    /* plugin                                                               */
    /* ------------------------------------------------------------------ */

    return {
      inject: ['slots', 'remote', 'remote.readAloud'],
      apply(ctx) {
        rt.ctx = ctx;
        const locale = getService('locale');
        if (locale && typeof locale.register === 'function') {
          ctx.effect(() => locale.register('voice-control', 'zh', ZH), 'voice-control: locale zh');
          ctx.effect(() => locale.register('voice-control', 'en', EN), 'voice-control: locale en');
          if (typeof locale.bind === 'function') {
            try {
              rt.t = locale.bind('voice-control');
            } catch {
              rt.t = null;
            }
          }
        }
        ctx.effect(() => {
          const disposers = [];
          const mount = (key, id, component, extra = {}) => {
            try {
              disposers.push(
                ctx.slots.inject(key, () =>
                  ctx.slots.register({ name: key, id, ...extra }, component),
                ),
              );
            } catch (error) {
              console.warn('[voice-control] slot unavailable:', key, error?.message || error);
              reportDiag('slot-unavailable', key + ': ' + (error?.message || String(error)));
            }
          };
          mount('conversation.input.left', 'voice-control', ComposerVoiceButtonGuarded, {
            order: 14,
            label: () => tr('title'),
          });
          mount('conversation.composer.dock', 'voice-control', VoiceDockGuarded, { order: 6 });
          mount('sidebar.footer.action', 'voice-control', VoiceFooterGuarded, {
            order: 4,
            label: () => tr('title'),
          });
          mount('sidebar.panellist', 'voice-control', VoiceSidebarIconGuarded, {
            order: 34,
            label: () => tr('title'),
          });
          try {
            disposers.push(
              ctx.slots.inject('conversation.chat.assistant-actions', () =>
                ctx.slots.register(
                  { name: 'conversation.chat.assistant-actions', id: 'voice-control-autospeak', order: 30 },
                  VoiceAutoSpeakGuarded,
                ),
              ),
            );
          } catch (error) {
            console.warn('[voice-control] assistant-actions slot unavailable:', error?.message || error);
            reportDiag('slot-unavailable', 'assistant-actions: ' + (error?.message || String(error)));
          }
          try {
            disposers.push(
              ctx.slots.inject('main', () =>
                ctx.slots.register({ name: 'main', key: 'voice-control' }, VoicePanelGuarded),
              ),
            );
          } catch (error) {
            console.warn('[voice-control] main slot unavailable:', error?.message || error);
            reportDiag('slot-unavailable', 'main: ' + (error?.message || String(error)));
          }
          const onWindowError = (event) => {
            const message = String((event && (event.message || event.error?.stack || event.error)) || '');
            if (/voice-control|dshvc|voice worker/i.test(message)) reportDiag('window-error', message);
          };
          const onRejection = (event) => {
            const reason = event && event.reason;
            const message = String((reason && (reason.stack || reason.message)) || reason || '');
            if (/voice-control|dshvc|voice worker/i.test(message)) reportDiag('unhandled-rejection', message);
          };
          window.addEventListener('error', onWindowError);
          window.addEventListener('unhandledrejection', onRejection);
          const autoStartTimer = setTimeout(() => {
            void autoStartEngine();
          }, 1500);
          return () => {
            clearTimeout(autoStartTimer);
            window.removeEventListener('error', onWindowError);
            window.removeEventListener('unhandledrejection', onRejection);
            rt.voiceTurn = null;
            for (const dispose of disposers) {
              try {
                dispose();
              } catch {
                /* ignore */
              }
            }
            if (noticeTimer) {
              clearTimeout(noticeTimer);
              noticeTimer = null;
            }
            clearAutoSpeakSchedule();
            cleanupAudio();
            setState({ phase: 'off', notice: '', logs: [], lastHeard: '', speaking: false });
          };
        }, 'voice-control: slots and engine');
      },
    };
  },
});
