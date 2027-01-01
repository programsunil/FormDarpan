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
node tools/restore.mjs <nul
echo.
set /p "NAME=Paste the name of the backup file here (empty = close): "
if not defined NAME exit /b 0
set "NAME=%NAME:"=%"
node tools/restore.mjs "%NAME%" <nul
echo.
set "OK="
set /p "OK=To put this very backup into the real site, type LAGAO: "
if defined OK set "OK=%OK:"=%"
if /i "%OK%"=="LAGAO" node tools/restore.mjs "%NAME%" --apply <nul
pause
