#Requires -Version 5.1
<#
.SYNOPSIS
Installs the local wake-word (KWS) and voiceprint models for dsh-voice-control.

.DESCRIPTION
Copies models from an existing Zero (ayla) installation when present, otherwise
downloads them from the official sherpa-onnx GitHub releases into
$env:DSH_HOME\voice-control\models (or ~\.dsh\voice-control\models).

.PARAMETER TargetDir
Override the models directory.

.PARAMETER ZeroModelsDir
Optional Zero resources\models directory to copy from instead of downloading.

.PARAMETER NoDownload
Fail instead of downloading when no local Zero models are found.
#>
param(
  [string]$TargetDir = $(if ($env:DSH_HOME) { Join-Path $env:DSH_HOME 'voice-control\models' } else { Join-Path $env:USERPROFILE '.dsh\voice-control\models' }),
  [string]$ZeroModelsDir = (Join-Path $env:LOCALAPPDATA 'Programs\Zero\resources\models'),
  [switch]$NoDownload
)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'

$kwsDir = Join-Path $TargetDir 'kws'
$speakerDir = Join-Path $TargetDir 'speaker'
New-Item -ItemType Directory -Force -Path $kwsDir, $speakerDir | Out-Null

$kwsTargets = @{
  'encoder.int8.onnx' = 'encoder-epoch-13-avg-2-chunk-16-left-64.int8.onnx'
  'decoder.onnx'      = 'decoder-epoch-13-avg-2-chunk-16-left-64.onnx'
  'joiner.int8.onnx'  = 'joiner-epoch-13-avg-2-chunk-16-left-64.int8.onnx'
  'tokens.txt'        = 'tokens.txt'
  'en.phone'          = 'en.phone'
}
$speakerFile = '3dspeaker_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx'

$missing = @()
foreach ($dst in $kwsTargets.Keys) {
  if (-not (Test-Path -LiteralPath (Join-Path $kwsDir $dst))) { $missing += "kws/$dst" }
}
if (-not (Test-Path -LiteralPath (Join-Path $speakerDir $speakerFile))) { $missing += "speaker/$speakerFile" }
if ($missing.Count -eq 0) {
  Write-Host "Models already present in $TargetDir"
  exit 0
}

$kwsSource = $null
if (Test-Path -LiteralPath $ZeroModelsDir) {
  $candidate = Get-ChildItem -LiteralPath (Join-Path $ZeroModelsDir 'kws') -Directory -ErrorAction SilentlyContinue |
    Where-Object { $_.Name -like 'sherpa-onnx-kws-zipformer-zh-en*' } |
    Select-Object -First 1
  if ($candidate -and (Test-Path -LiteralPath (Join-Path $candidate.FullName 'encoder-epoch-13-avg-2-chunk-16-left-64.int8.onnx'))) {
    $kwsSource = $candidate.FullName
  }
  $localSpeaker = Join-Path $ZeroModelsDir "speaker\$speakerFile"
  if (Test-Path -LiteralPath $localSpeaker) {
    Copy-Item -LiteralPath $localSpeaker -Destination (Join-Path $speakerDir $speakerFile) -Force
    Write-Host "Copied speaker model from $ZeroModelsDir"
  }
}
if ($kwsSource) {
  foreach ($dst in $kwsTargets.Keys) {
    Copy-Item -LiteralPath (Join-Path $kwsSource $kwsTargets[$dst]) -Destination (Join-Path $kwsDir $dst) -Force
  }
  Write-Host "Copied KWS model from $kwsSource"
}

foreach ($dst in $kwsTargets.Keys) {
  if (-not (Test-Path -LiteralPath (Join-Path $kwsDir $dst))) { $missing += "kws/$dst" }
}
if (-not (Test-Path -LiteralPath (Join-Path $speakerDir $speakerFile))) { $missing += "speaker/$speakerFile" }

if ($missing.Count -gt 0) {
  if ($NoDownload) {
    throw "Missing models: $($missing -join ', '). Re-run without -NoDownload or copy them manually."
  }
  Write-Host "Downloading models from github.com/k2-fsa/sherpa-onnx releases..."
  $tmp = Join-Path $env:TEMP ("dsh-voice-models-" + [guid]::NewGuid().ToString('N'))
  New-Item -ItemType Directory -Force -Path $tmp | Out-Null
  try {
    $needKws = $missing | Where-Object { $_ -like 'kws/*' }
    if ($needKws) {
      $archive = Join-Path $tmp 'kws.tar.bz2'
      $kwsUrl = 'https://github.com/k2-fsa/sherpa-onnx/releases/download/kws-models/sherpa-onnx-kws-zipformer-zh-en-3M-2025-12-20.tar.bz2'
      Invoke-WebRequest -Uri $kwsUrl -OutFile $archive -UseBasicParsing
      tar.exe -xjf $archive -C $tmp
      $extracted = Get-ChildItem -LiteralPath $tmp -Directory | Where-Object { $_.Name -like 'sherpa-onnx-kws-zipformer-zh-en*' } | Select-Object -First 1
      if (-not $extracted) { throw 'KWS archive did not contain the expected model directory.' }
      foreach ($dst in $kwsTargets.Keys) {
        Copy-Item -LiteralPath (Join-Path $extracted.FullName $kwsTargets[$dst]) -Destination (Join-Path $kwsDir $dst) -Force
      }
      Write-Host 'Installed KWS model.'
    }
    if ($missing | Where-Object { $_ -like 'speaker/*' }) {
      $speakerUrl = 'https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx'
      Invoke-WebRequest -Uri $speakerUrl -OutFile (Join-Path $speakerDir $speakerFile) -UseBasicParsing
      Write-Host 'Installed speaker model.'
    }
  } finally {
    Remove-Item -LiteralPath $tmp -Recurse -Force -ErrorAction SilentlyContinue
  }
}

Write-Host "Models ready in $TargetDir"
