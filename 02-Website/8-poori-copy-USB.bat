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
title Poori Copy
set "TO="
set /p "TO=Pen drive ka folder yahan likhen, jaise E:\backup (khali = setting wala folder): "
if defined TO set "TO=%TO:"=%"
if defined TO (
  node --import ./src/lib/black-window.mjs tools/full-copy.mjs "%TO%"
) else (
  node --import ./src/lib/black-window.mjs tools/full-copy.mjs
)
pause
