# DermaAI — Unified Launch Script
# Installs backend dependencies and starts both Flask (5000) and Next.js (3000)

$OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host " Starting DermaAI Integration..." -ForegroundColor Cyan

# 0. Cleanup existing processes
Write-Host " Cleaning up existing processes on ports 5000 and 3000..." -ForegroundColor Cyan
Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }

# 1. Install Backend Dependencies
Write-Host " Installing Python dependencies..." -ForegroundColor Yellow
pip install -r backend/requirements.txt

# 2. Check for .env
if (-not (Test-Path .env)) {
    Write-Host " Warning: .env file missing! Creating one..." -ForegroundColor Red
    $envLines = @(
        "GEMINI_API_KEY=YOUR_KEY_HERE",
        "ADMIN_USERNAME=admin",
        "ADMIN_PASSWORD=admin123",
        "NEXT_PUBLIC_PREDICT_API_URL=http://localhost:5000"
    )
    $envLines | Out-File -FilePath .env -Encoding utf8 -Force
}

# 3. Start Servers
Write-Host "Launching Backend (Port 5000) and Frontend (Port 3000)..." -ForegroundColor Green

# Use jobs to run both in parallel in the same terminal session
$CurrentDir = $PWD.Path
Start-Job -Name DermaBackend -ScriptBlock { 
    param($workingDir)
    Set-Location -Path $workingDir
    python backend/predict_api.py 
} -ArgumentList $CurrentDir

# Run frontend in the main process so logs are visible
npm run dev
