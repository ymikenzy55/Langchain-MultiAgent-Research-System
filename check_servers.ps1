# Check if servers are running
Write-Host "`n=== Server Status Check ===" -ForegroundColor Cyan

# Check Backend (port 5000)
Write-Host "`nChecking Backend (port 5000)..." -NoNewline
try {
    $response = Invoke-WebRequest -Uri "http://localhost:5000/api/health" -TimeoutSec 2 -UseBasicParsing -ErrorAction Stop
    Write-Host " ✓ RUNNING" -ForegroundColor Green
    Write-Host "  Status: $($response.StatusCode)"
} catch {
    Write-Host " ✗ NOT RUNNING" -ForegroundColor Red
    Write-Host "  Please start backend: .\run_backend.bat" -ForegroundColor Yellow
}

# Check Frontend (port 3000)
Write-Host "`nChecking Frontend (port 3000)..." -NoNewline
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000" -TimeoutSec 2 -UseBasicParsing -ErrorAction Stop
    Write-Host " ✓ RUNNING" -ForegroundColor Green
    Write-Host "  Status: $($response.StatusCode)"
} catch {
    Write-Host " ✗ NOT RUNNING" -ForegroundColor Red
    Write-Host "  Please start frontend: cd frontend; npx next@latest dev" -ForegroundColor Yellow
}

Write-Host "`n========================`n"
