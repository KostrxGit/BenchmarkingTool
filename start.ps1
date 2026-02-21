# BenchmarkTool Startup Script for PowerShell

Write-Host "🚀 Starting BenchmarkTool..." -ForegroundColor Green
Write-Host ""

# Start Backend
Write-Host "📡 Starting Backend Server..." -ForegroundColor Cyan
$backendPath = "$PSScriptRoot\server"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backendPath'; Write-Host '🟢 Backend Server' -ForegroundColor Green; node server.js"

# Wait a moment for backend to start
Start-Sleep -Seconds 2

# Start Frontend
Write-Host "🎨 Starting Frontend..." -ForegroundColor Cyan
$webPath = "$PSScriptRoot\web"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$webPath'; Write-Host '🟢 Frontend Dev Server' -ForegroundColor Green; npm run dev"

Write-Host ""
Write-Host "✅ Both servers are starting in separate windows!" -ForegroundColor Green
Write-Host ""
Write-Host "📍 Backend: http://localhost:4000" -ForegroundColor Yellow
Write-Host "📍 Frontend: http://localhost:5173 (check frontend window for actual port)" -ForegroundColor Yellow
Write-Host ""
Write-Host "Press any key to exit this launcher..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
