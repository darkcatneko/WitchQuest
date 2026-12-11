@echo off
setlocal
cd /d "%~dp0"
if not exist "node_modules\vite\bin\vite.js" (
  call npm install --no-audit --no-fund
  if errorlevel 1 goto error
)
call npm run dev
if errorlevel 1 goto error
exit /b 0
:error
pause
exit /b 1
