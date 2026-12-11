@echo off
setlocal
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required to start WitchQuest Online.
  pause
  exit /b 1
)
node "%~dp0WitchQuest_Online.cjs"
if errorlevel 1 pause
