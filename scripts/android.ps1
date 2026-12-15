param([ValidateSet('connect', 'cms')][string]$App)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$appRoot = Join-Path $root "apps\vast-$App"
$port = if ($App -eq 'cms') { 8082 } else { 8081 }
$env:GRADLE_USER_HOME = Join-Path $env:LOCALAPPDATA 'Vast\gradle'
$cli = '..\..\node_modules\react-native\cli.js'
$logs = New-Item -ItemType Directory -Force -Path "$appRoot\android\.gradle"
Set-Location -LiteralPath $appRoot

function Test-AppMetro {
    try {
        $response = Invoke-WebRequest "http://127.0.0.1:$port/status" -UseBasicParsing -TimeoutSec 2
    } catch {
        return $false
    }
    $project = $response.Headers['X-React-Native-Project-Root']
    if (!$project -or [IO.Path]::GetFullPath($project) -ne $appRoot) {
        throw "Port $port is in use by another project. Expected $appRoot."
    }
    return $true
}

if (!(Test-AppMetro)) {
    Write-Host "Starting Vast $App Metro on port $port"
    $metro = Start-Process node -ArgumentList $cli,'start','--port',$port -WorkingDirectory $appRoot -WindowStyle Hidden -PassThru `
        -RedirectStandardOutput "$logs\metro.log" -RedirectStandardError "$logs\metro-error.log"
    $deadline = (Get-Date).AddSeconds(90)
    while (!(Test-AppMetro)) {
        if ($metro.HasExited -or (Get-Date) -gt $deadline) {
            throw "Metro failed to start. See $logs\metro-error.log and $logs\metro.log"
        }
        Start-Sleep -Milliseconds 500
    }
}

$buildLock = [IO.File]::Open("$logs\vast-$App-run.lock", 'OpenOrCreate', 'ReadWrite', 'None')
try {
    if ($args -notcontains '--active-arch-only') { $args += '--active-arch-only' }
    node $cli run-android --no-packager --port $port @args
    exit $LASTEXITCODE
} finally {
    $buildLock.Dispose()
}
