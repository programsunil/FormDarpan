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
title Full Copy
set "TO="
set /p "TO=Type the folder of the USB stick here, such as E:\backup (empty = the folder from the settings): "
if defined TO set "TO=%TO:"=%"
if defined TO (
  node tools/full-copy.mjs "%TO%"
) else (
  node tools/full-copy.mjs
)
pause
