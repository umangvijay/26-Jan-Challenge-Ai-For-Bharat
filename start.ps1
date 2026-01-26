# Samanvay - Start Script (PowerShell)
# Starts both backend and frontend servers in VS Code terminal

Write-Host "Starting Samanvay - Multilingual Mandi Platform" -ForegroundColor Green
Write-Host ""

# Check if backend virtual environment exists
if (-Not (Test-Path "backend\venv")) {
    Write-Host "Backend virtual environment not found!" -ForegroundColor Red
    Write-Host "Please run setup-backend.ps1 first" -ForegroundColor Yellow
    exit 1
}

# Check if frontend node_modules exists
if (-Not (Test-Path "frontend\node_modules")) {
    Write-Host "Frontend dependencies not installed!" -ForegroundColor Red
    Write-Host "Please run setup-frontend.ps1 first" -ForegroundColor Yellow
    exit 1
}

Write-Host "Starting Backend Server (http://localhost:8000)..." -ForegroundColor Cyan
Write-Host ""

# Start backend in background job
$backendJob = Start-Job -ScriptBlock {
    Set-Location $using:PWD
    cd backend
    .\venv\Scripts\Activate.ps1
    python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
}

Start-Sleep -Seconds 3

Write-Host "Starting Frontend Server (http://localhost:5173)..." -ForegroundColor Cyan
Write-Host ""

# Start frontend in background job
$frontendJob = Start-Job -ScriptBlock {
    Set-Location $using:PWD
    cd frontend
    npm run dev
}

Start-Sleep -Seconds 2

Write-Host ""
Write-Host "Samanvay is running!" -ForegroundColor Green
Write-Host ""
Write-Host "Backend API: http://localhost:8000" -ForegroundColor Yellow
Write-Host "Frontend UI: http://localhost:5173" -ForegroundColor Yellow
Write-Host "API Docs: http://localhost:8000/docs" -ForegroundColor Yellow
Write-Host ""
Write-Host "Press Ctrl+C to stop all servers" -ForegroundColor Gray
Write-Host ""

# Show output from both jobs
try {
    while ($true) {
        Receive-Job -Job $backendJob
        Receive-Job -Job $frontendJob
        Start-Sleep -Seconds 1
    }
} finally {
    Write-Host ""
    Write-Host "Stopping servers..." -ForegroundColor Yellow
    Stop-Job -Job $backendJob -ErrorAction SilentlyContinue
    Stop-Job -Job $frontendJob -ErrorAction SilentlyContinue
    Remove-Job -Job $backendJob -Force -ErrorAction SilentlyContinue
    Remove-Job -Job $frontendJob -Force -ErrorAction SilentlyContinue
    Write-Host "All servers stopped" -ForegroundColor Green
}
