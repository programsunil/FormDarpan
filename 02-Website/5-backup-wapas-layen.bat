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
title Backup
node --import ./src/lib/black-window.mjs tools/restore.mjs <nul
echo.
set /p "NAME=Backup file ka naam yahan paste karen (khali = band): "
if not defined NAME exit /b 0
set "NAME=%NAME:"=%"
node --import ./src/lib/black-window.mjs tools/restore.mjs "%NAME%" <nul
echo.
set "OK="
set /p "OK=Isi backup ko asli site me lagana hai to LAGAO likhen: "
if defined OK set "OK=%OK:"=%"
if /i "%OK%"=="LAGAO" node --import ./src/lib/black-window.mjs tools/restore.mjs "%NAME%" --apply <nul
pause
