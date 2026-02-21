@echo off
echo.
echo ================================
echo   BenchmarkTool Startup
echo ================================
echo.

echo Starting Backend Server...
start "Backend Server" cmd /k "cd server && node server.js"

timeout /t 2 /nobreak >nul

echo Starting Frontend Dev Server...
start "Frontend Dev Server" cmd /k "cd web && npm run dev"

echo.
echo ================================
echo Both servers are starting!
echo.
echo Backend:  http://localhost:4000
echo Frontend: http://localhost:5173
echo ================================
echo.
pause
