@echo off
title Our Little World
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required. Install Node.js 20 or newer from https://nodejs.org/
  pause
  exit /b 1
)
if not exist node_modules (
  echo Installing game dependencies for first launch...
  call npm install
  if errorlevel 1 pause & exit /b 1
)
echo.
echo Starting Our Little World...
echo Keep this window open while playing.
call npm run dev
pause
