# Run Frontend Server in VS Code Terminal
Write-Host "Starting Frontend Server..." -ForegroundColor Green
Write-Host ""

cd frontend
Write-Host "Frontend will run at: http://localhost:5173" -ForegroundColor Cyan
Write-Host ""
npm run dev
