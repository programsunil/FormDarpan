@echo off
set "NoDefaultCurrentDirectoryInExePath=1"
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Get the LTS version from https://nodejs.org and run this file again.
  pause
  exit /b 1
)
title Site Preview
node --import ./src/lib/black-window.mjs build.mjs
if errorlevel 1 (
  pause
  exit /b 1
)
start "" http://127.0.0.1:4701
node --import ./src/lib/black-window.mjs preview.mjs
pause
