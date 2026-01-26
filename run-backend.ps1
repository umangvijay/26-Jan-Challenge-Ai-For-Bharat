# Run Backend Server in VS Code Terminal
Write-Host "Starting Backend Server..." -ForegroundColor Green
Write-Host ""

# Activate virtual environment and run server
cd backend
.\venv\Scripts\Activate.ps1
Write-Host "Backend running at: http://localhost:8000" -ForegroundColor Cyan
Write-Host "API Docs at: http://localhost:8000/docs" -ForegroundColor Cyan
Write-Host ""
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
