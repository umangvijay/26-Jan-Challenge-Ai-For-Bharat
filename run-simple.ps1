# Simple Start Script - Run in VS Code Terminal
# This script runs both servers and shows output in the same terminal

Write-Host "=== Starting Samanvay ===" -ForegroundColor Green
Write-Host ""

# Start Backend
Write-Host "Starting Backend on http://localhost:8000 ..." -ForegroundColor Cyan
cd backend
Start-Process powershell -ArgumentList "-NoExit", "-Command", ".\venv\Scripts\Activate.ps1; python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"
cd ..

Start-Sleep -Seconds 3

# Start Frontend
Write-Host "Starting Frontend on http://localhost:5173 ..." -ForegroundColor Cyan
cd frontend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run dev"
cd ..

Write-Host ""
Write-Host "=== Servers Started ===" -ForegroundColor Green
Write-Host "Backend: http://localhost:8000" -ForegroundColor Yellow
Write-Host "Frontend: http://localhost:5173" -ForegroundColor Yellow
Write-Host "API Docs: http://localhost:8000/docs" -ForegroundColor Yellow
Write-Host ""
Write-Host "Two new PowerShell windows opened - close them to stop servers" -ForegroundColor Gray
