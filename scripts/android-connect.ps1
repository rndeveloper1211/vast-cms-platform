$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$gradleHome = Join-Path $env:LOCALAPPDATA "Vast\gradle"

New-Item -ItemType Directory -Force -Path $gradleHome | Out-Null
$env:GRADLE_USER_HOME = $gradleHome

Set-Location $repoRoot
$lockDirectory = New-Item -ItemType Directory -Force -Path "apps\vast-connect\android\.gradle"
$lockPath = Join-Path $lockDirectory.FullName "vast-connect-run.lock"
try {
    $buildLock = [IO.File]::Open($lockPath, 'OpenOrCreate', 'ReadWrite', 'None')
} catch [IO.IOException] {
    throw "Cannot acquire Android build lock at $lockPath. Check whether another Connect build is running. $_"
}
try {
    Start-Process powershell -ArgumentList '-NoProfile -Command "yarn start:connect"' -WorkingDirectory $repoRoot -WindowStyle Hidden
    yarn workspace @vast/connect android
    exit $LASTEXITCODE
} finally {
    $buildLock.Dispose()
}
