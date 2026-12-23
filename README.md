# dsh-voice-control

DeepSeek Harness 的语音操控插件：喊一声唤醒词，说一句命令，自动发送到当前会话，回复自动朗读。支持自定义唤醒词、声纹校验、提示音和连续对话。

## 功能

- 默认唤醒词 `Computer`，可改。中文唤醒词按拼音转换，英文按本机 CMU 发音词典转换。
- 唤醒成功播上扬提示音，说完播下行提示音；提示音可在面板关闭。
- 语音内容自动发送到当前会话（会话忙时进入队列），不写草稿、不需要再点发送。
- 回复自动朗读（走 DSH 自带的 Read aloud / readAloud Remote）；朗读时说话可打断。
- 可选连续对话：回复结束后 8 秒内可直接接着说，不用再喊唤醒词。
- 声纹：录入 3 段 4 秒语音，唤醒确认时做余弦相似度校验，默认阈值 0.62。
- 语音命令：`新建会话`、`打开会话 <标题>`、`切换工作区 <名称>`；`语音设置`、`返回会话`、`停止监听`、`开始监听`。
- 入口：输入框左侧麦克风按钮、侧边栏底部「语音操控」按钮、侧边栏「语音操控」面板。
- 页面加载后约 1.5 秒自动开始监听（`autoStart` 默认开），不需要先点按钮。

## 前置条件

- DeepSeek Harness（Desktop 或 Web）已安装并启用官方的 `@deepseek-ai/dsh-experimental-voice-input-bundle`，且本地 SenseVoice 模型 `sensevoice-local` 已准备好（插件用它做唤醒词确认和本地命令识别），安装里同时提供 `sherpa-onnx-node`。
- 自动朗读需要 DSH 的 Read aloud 与语音合成可用（需要 DeepSeek 账号或 API key，按 DSH 的计费规则）。
- 需要麦克风权限。

## 安装

1. 安装插件：

   ```sh
   dsh plugin add github:Alice-P197/dsh-voice-control
   ```

   桌面端也可以在 插件 → 添加插件 里填 GitHub 地址，或在本机克隆仓库后让插件管理器安装本地目录。

2. 安装本地模型。克隆仓库后运行：

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\scripts\setup-models.ps1
   ```

   脚本会先从本机 Zero（`%LOCALAPPDATA%\Programs\Zero\resources\models`）复制模型；找不到 Zero 时从 sherpa-onnx 官方 GitHub Release 下载，放到 `%DSH_HOME%\voice-control\models\`（默认 `C:\Users\<你>\.dsh\voice-control\models\`）。

3. 在 DSH 里准备官方语音输入的本地 SenseVoice 模型（插件 → 语音输入 → 本地模型），然后重启或刷新 DSH。

4. 首次使用请允许麦克风；加载后几秒应听到提示音并进入监听。打开侧边栏底部「语音操控」可查看状态、改唤醒词、录声纹。

## 模型

- 唤醒：`sherpa-onnx-kws-zipformer-zh-en-3M-2025-12-20`（Apache-2.0）
- 声纹：`3dspeaker_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx`（3D-Speaker，Apache-2.0）
- 英文发音词典：`en.phone`（随 KWS 模型提供）
- 拼音转换：pinyin-pro（MIT，见 `vendor/pinyin-pro/LICENSE`）

模型不进仓库，由 `scripts/setup-models.ps1` 安装到 `$DSH_HOME/voice-control/models/`。

## 配置与数据

- 配置：`$DSH_HOME/voice-control/config.json`
- 声纹：`$DSH_HOME/voice-control/voiceprint.enc`（Electron `safeStorage` 可用时加密，否则明文 JSON）
- 诊断日志：`$DSH_HOME/voice-control/diag.log`（`tts-*`、`voice-send`、启动错误等）
- 面板里的开关：自动启动、自动朗读、提示音、连续对话、唤醒模式（hybrid/kws/asr）、声纹开关与阈值、命令识别引擎（默认本地 `local`，可选 `auto` / `deepseek`）。

## 隐私

- 唤醒词检测（KWS）和声纹比对在本机进行；唤醒词确认始终用本地 SenseVoice。
- 命令转写默认本地 SenseVoice；切到 `auto` 或 `deepseek` 会把命令语音发送到 DeepSeek 云端，可能计费。
- 自动朗读通过 DSH 的 readAloud 调用语音合成（默认 DeepSeek），需要联网和账号/API key；网络不可用时会提示朗读失败。
- 插件不引入外部数据库，不写除上述文件之外的内容。

## 已知限制

- 识别准确率依赖麦克风与环境噪声；英文短命令可能被误识别，可在面板切换识别引擎或改用中文命令。
- 自动朗读依赖 DSH 的朗读服务和网络；朗读前需要等回复最终生成完成。
- 提示音使用 Web Audio 合成，受系统输出设备音量影响。
- 免点击自动监听需要用户授予麦克风权限（Electron/浏览器策略可能要求首次授权）。

详细说明与排障见 [docs/DETAIL.md](docs/DETAIL.md)。
