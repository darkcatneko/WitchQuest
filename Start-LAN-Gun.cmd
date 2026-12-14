@echo off
setlocal
cd /d "%~dp0"
if not "%~1"=="" set "WITCHQUEST_LAN_PORT=%~1"
where node >nul 2>nul
if errorlevel 1 (
  echo Install Node.js 20 or later, then run Start-LAN-Gun.cmd again.
  pause
  exit /b 1
)
node lan\server.cjs
if errorlevel 1 pause
