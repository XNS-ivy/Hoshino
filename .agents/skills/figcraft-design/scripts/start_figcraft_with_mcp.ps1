param(
    [int]$Port = 7979,
    [string]$WorkspaceRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..\..\..")).Path,
    [switch]$RestartIfRunning
)

$figcraftApp = "C:\Program Files\ArtCraft\FigCraft\figcraft.exe"

Write-Host "=== Launching FigCraft Desktop (Control Port $Port) ===" -ForegroundColor Cyan
Write-Host "Workspace Roots: $WorkspaceRoot" -ForegroundColor DarkGray

if (-not (Test-Path $figcraftApp)) {
    Write-Host "[ERROR] figcraft.exe not found at $figcraftApp" -ForegroundColor Red
    exit 1
}

if (-not (Test-Path $WorkspaceRoot)) {
    Write-Host "[ERROR] Workspace root does not exist: $WorkspaceRoot" -ForegroundColor Red
    exit 1
}

$portCheck = Test-NetConnection -ComputerName 127.0.0.1 -Port $Port -WarningAction SilentlyContinue
if ($portCheck.TcpTestSucceeded) {
    Write-Host "[OK] FigCraft is already listening on 127.0.0.1:$Port." -ForegroundColor Green
    exit 0
}

$existing = Get-Process -Name "figcraft" -ErrorAction SilentlyContinue
if ($existing) {
    if (-not $RestartIfRunning) {
        Write-Host "[WARN] FigCraft Desktop is already running without control port $Port." -ForegroundColor Yellow
        Write-Host "Save any open files first, then re-run with -RestartIfRunning to relaunch safely." -ForegroundColor Yellow
        exit 2
    }
    Write-Host "Restarting FigCraft with --control $Port..." -ForegroundColor Yellow
    Stop-Process -Name "figcraft" -Force -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 1
}

$argList = @(
    "--control", "$Port",
    "--automation-read-root", "`"$WorkspaceRoot`"",
    "--automation-write-root", "`"$WorkspaceRoot`""
)

Start-Process -FilePath $figcraftApp -ArgumentList $argList

Start-Sleep -Seconds 2
$postCheck = Test-NetConnection -ComputerName 127.0.0.1 -Port $Port -WarningAction SilentlyContinue
if ($postCheck.TcpTestSucceeded) {
    Write-Host "[OK] FigCraft Desktop is listening on port $Port." -ForegroundColor Green
} else {
    Write-Host "FigCraft Desktop is starting up; port $Port will become ready shortly." -ForegroundColor Yellow
}
