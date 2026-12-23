# 语音操控（dsh-voice-control）

在 DeepSeek Harness 里用语音唤醒词（默认 `Computer`）+ 可选声纹操控会话与工作区。唤醒词由本机 sherpa-onnx KWS zipformer（zh/en）检测，声纹为 3D-Speaker ERes2Net 512 维，唤醒确认始终使用本地 SenseVoice；命令转写默认本地 SenseVoice，可在面板切换为 DeepSeek 云端识别。自动朗读走 DSH 的 `readAloud`。插件不引入外部数据库。

## 功能

- **免点击自动启动**：`autoStart` 默认开启；页面加载后约 1.5 秒自动打开麦克风进入待唤醒监听（无需点按钮）。加载时若系统/浏览器未授予麦克风权限会失败并在输入框下方提示；点一次输入框麦克风按钮可重试/手动开关。
- **自动朗读回复**：`autoSpeak` 默认开启；语音发出的消息进入当前会话后，新的最终 assistant 回复会通过 DSH 自带 `readAloud` Remote（`ctx.remote.readAloud.plan/synthesize`）自动合成并播放（PCM 流在浏览器用 Web Audio 排队播放）。朗读期间暂停 KWS 喂入以免 TTS 自触发；检测到用户大声说话（0.09 RMS × 5 帧）会停止朗读并直接进入监听，实现打断。网络或凭据不可用时朗读会报错并提示。
- **提示音**：`cueStart`（默认开）在唤醒成功 / 开始聆听时播放上扬双音（约 659→988 Hz）；`cueEnd`（默认开）在说完结束识别时播放下行双音（约 880→587 Hz）。用 Web Audio 振荡器合成，不依赖额外音频文件。
- **连续对话**：`continuous` 默认关闭（可在面板开启）；开启后回复朗读结束后自动打开 8 秒续听窗口（并再播一次提示音），期间直接说话即可继续发送，无需再次喊唤醒词；8 秒内没说话就静默回到待唤醒状态（不会把唤醒词残片当命令发出去）。
- **命令识别引擎**：`asrProvider` 默认 `local`（本地 SenseVoice，稳定优先）；可选 `auto`（按 DSH 语音输入自身设置优先 DeepSeek 云端 `deepseek-asr`，失败回落本地 `sensevoice-local`）或 `deepseek`。**唤醒词确认始终用本地 SenseVoice**（避免常驻监听时每段语音都上云）；命令转写按此选择，云端识别会把命令语音发给 DeepSeek 并可能计费。面板可查看云端 ASR 就绪状态。
- **朗读调用的注入要求**：Cordis 里调用 `ctx.remote.readAloud` 需要插件 `inject` 同时声明 `'remote'` 与命名空间 `'remote.readAloud'`（只写 `remote` 会抛 `cannot get property "remote.readAloud" without inject`）。
- **输入框按钮**：会话输入框工具行左侧的麦克风按钮（可选手动开关），点一下启动/停止监听，状态点显示待唤醒、已唤醒、识别中、朗读中、出错。输入框下方 dock 会显示当前状态与错误原因。
- **侧边栏入口**：左侧栏「语音操控」图标；另外在左侧栏底部、设置旁边还有一个「语音操控」按钮（`sidebar.footer.action`），点一下直接打开配置面板（不用去「更多」里找），面板里可管理唤醒词、唤醒模式、声纹并查看最近识别日志。
- **唤醒词**：默认 `Computer`。中文自动转拼音（pinyin-pro），英文按零依赖的 CMN 发音词典（`en.phone`）转换，例如 `Computer`、`Hey Jarvis`、`语音助手`。
- **唤醒模式**：
  - `hybrid`（默认）：KWS 声学关键词触发 + 语音识别确认 + 声纹校验；同时做语音识别兜底唤醒。
  - `kws`：仅声学关键词触发（仍做识别确认和声纹校验）。
  - `asr`：任意短语音识别文本匹配，适合 KWS 词表转换不了的唤醒词。
- **声纹**：录入 3 段 4 秒语音，求平均并 L2 归一化；唤醒确认时计算余弦相似度，默认阈值 0.62，低于阈值拒绝并提示。可在面板里开关、调阈值、测试、删除。存储优先使用 Electron `safeStorage` 加密，不可用时回落为普通 JSON（位于用户目录 `$DSH_HOME/voice-control/voiceprint.enc`）。
- **语音命令**（唤醒词之后的文字，或同一句里唤醒词后的部分）：
  - `新建会话` / `新会话` / `new session`
  - `打开会话 <标题>` / `切换到会话 <标题>` / `open session <title>`
  - `切换工作区 <名称>` / `打开工作区 <名称>` / `open workspace <name>`
  - `语音设置` / `打开语音设置`（语音打开本插件面板，无需鼠标）、`返回会话` / `回到对话`（切回会话）、`停止监听` / `关闭语音`、`开始监听` / `打开语音`
  - 其他内容：**直接自动发送到当前会话**（调用当前 session 的 `prompt([{type:'text',text}], 'queue')`，等同输入后回车；会话忙时进入队列），例如 `Computer, play me a soft song.` 会把 `Play me a soft song.` 发出去，无需手动点发送
  - 同一口气说完唤醒词和命令时，若唤醒确认音频里已经包含完整命令且尾部已静音，直接执行/发送，不再等第二段话；若刚说完唤醒词后停顿，则继续监听最多 8 秒等待命令
  - 整条链路：自动监听 → 喊唤醒词 → 说话 → 自动发送 → 回复自动朗读；朗读时直接说话即可打断并继续说下一条命令（Zero 式连续语音交互）
- **隐私与边界**：未点击启动时不占用麦克风；停止监听即释放音频设备；未录入声纹时不校验；识别服务未就绪时拒绝启动并提示先准备官方语音输入模型。自动发送失败（会话未绑定等）时才回退到输入框插入并触发送出，仍失败会明确提示。

## 模型文件

- `$DSH_HOME/voice-control/models/kws/`：`encoder.int8.onnx`、`decoder.onnx`、`joiner.int8.onnx`、`tokens.txt`、`en.phone`
- `$DSH_HOME/voice-control/models/speaker/3dspeaker_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx`

模型文件通过 `scripts/setup-models.ps1` 安装到 `$DSH_HOME/voice-control/models/`：脚本优先从本机 Zero（`%LOCALAPPDATA%\Programs\Zero\resources\models`）复制，找不到时从 sherpa-onnx 官方 GitHub Release 下载。来源与许可：

- KWS zipformer：`sherpa-onnx-kws-zipformer-zh-en-3M-2025-12-20`（Apache-2.0，sherpa-onnx）
- 声纹：`3dspeaker_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx`（3D-Speaker，Apache-2.0）
- `en.phone`：CMU 风格英文发音词典，用于把英文唤醒词转成 KWS 音素
- pinyin-pro（MIT，见 `vendor/pinyin-pro/LICENSE`）
- 语音识别使用官方 `dsh-experimental-voice-input-bundle` 已下载的本地 SenseVoice 模型（`$DSH_HOME/speech-to-text/sensevoice`）

实现注记：在 DSH 自带的 Electron V8 沙箱下，`sherpa-onnx-node` 的 `SpeakerEmbeddingExtractor.compute()` 默认外部缓冲路径会抛 `External buffers are not allowed`，worker 已改为 `compute(stream, false)` 走内部拷贝路径。

## 本地接口（Host）

所有接口注册在 DSH Web 服务器，默认需要登录会话（`auth` 默认 `required`），统一在 `/voice-control/v2/` 前缀下：

- `GET /voice-control/v2/status`
- `POST /voice-control/v2/config`
- `POST /voice-control/v2/kws/feed`、`POST /voice-control/v2/kws/reset`
- `POST /voice-control/v2/confirm`
- `POST /voice-control/v2/transcribe`
- `POST /voice-control/v2/voiceprint/enroll`、`/delete`、`/test`
- `POST /voice-control/v2/diag`（客户端把启动/识别/渲染错误写到 `$DSH_HOME/voice-control/diag.log`，便于排查）

Host 进程环境不保证带 `DSH_INSTALL_DIR`，`resolveSherpa()` 会从当前 Electron 安装的 `resources/app.asar/dsh/node_modules/sherpa-onnx-node` 回退查找，避免 worker 找不到原生模块。

## 已验证与未验证

- 已验证（2026-12-18，本机）：
  - `plugin_manager install_bundle` 安装成功，Host 入口 `include:voice-control` 为 `enabled: true / fiberPhase: active`。
  - 实时 Client 槽位均注册且 active：`conversation.input.left`（id `voice-control`，order 14）、`sidebar.panellist`（id `voice-control`，order 34）、`main`（key `voice-control`）。
  - Host 集成测试 22/22 通过（Electron Node 模式，真实 sherpa 模型 + 合成音频）：
    - KWS 在 “Computer” 与中文 “小助手” 上均触发；
    - “Computer, play me a soft song.” 转写为 “Play me a soft song.”（前缀唤醒词被剥离）；
    - 声纹录入 3 段得到 512 维，同一说话人余弦相似度 0.96 / 0.76，另一说话人 0.39 / 0.31，在阈值 0.62 下被拒（`voiceprint-mismatch`）；
    - 无法转成音素的唤醒词（如 “zzzzqqqq”）在 hybrid 模式下返回 400 `wake-word-unsupported`。
- 交互参考：OpenAI Skydive 的公开描述（[Meet Skydive](https://openai.com/index/meet-skydive/)、[VentureBeat 报道](https://venturebeat.com/orchestration/openai-unveils-skydive-a-persistent-audio-visual-agent-that-controls-your-entire-computer-by-voice-in-near-realtime)）强调“随时开口、连续音频流直接进模型、边说边做、可随时打断”。DSH 插件无法把原始音频 token 直接灌进模型，这里落地的是其交互体验中可做的部分：常驻监听、提示音确认、连续续听、自动发送、回复朗读与打断。
- 未验证（需要使用者本人实测）：
  - 真实麦克风采集、桌面端免点击自动获取麦克风权限（`autoStart` 调用 `getUserMedia` 可能受 Electron/浏览器权限与自动播放策略影响）、端到端唤醒/命令识别；
  - 提示音在目标音频输出设备上的实际音量/音色、连续对话续听窗口、DeepSeek 云端 ASR 的实际准确率与计费；
  - 自动朗读：`readAloud` 需要 DSH 的朗读/语音合成已启用并有 DeepSeek 账号或 API key；实测中 DeepSeek 云端合成曾因连接 api.deepseek.com:443 超时失败；真实音频播放、打断阈值（0.09 RMS × 5 帧）与回声环境下的表现未实测；
  - 真实语音测试中英文短命令出现过误识别（如 play → Clay），命令识别准确率仍需继续调优；
  - 浏览器/桌面页面的实际视觉渲染、按钮点击与面板交互（当前无浏览器控制通道）；
  - 自动发送路径（`sessions.binding(sessionId).session.prompt` + 输入框 `insertText`/`submit` 回退）在真实会话上的实际发送结果；已按当前 DSH 客户端源码的 `InputActions` 与 SessionBinding 接口实现；
  - 自动朗读触发依赖 `conversation.chat.assistant-actions` 槽位在新 assistant 回复出现时挂载；若用户停留在非会话全局面板，该槽位不渲染，朗读不会触发；
  - 真实工作区/会话标题的匹配与切换（依赖运行时 `useWorkspaces` / `useSessions` 快照，已按源码结构实现）；
  - 声纹跨设备、跨环境噪声准确率。
