@echo off
set "NoDefaultCurrentDirectoryInExePath=1"
chcp 65001 >nul <nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Get the LTS version from https://nodejs.org and run this file again.
  pause
  exit /b 1
)
title Reset Login
node --import ./src/lib/black-window.mjs admin/reset-login.mjs
pause
