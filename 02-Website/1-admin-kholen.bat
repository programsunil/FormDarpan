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
rem Too old to run the panel at all (before Node.js 21), or older than 24.7 with a login made by a newer one.
node -e "var a='';try{a=JSON.parse(require('fs').readFileSync('data/admin.json','utf8')).cost.alg}catch(e){}process.exit(typeof Object.groupBy!='function'||(a=='argon2id'&&!require('crypto').argon2)?9:0)" >nul 2>nul
if errorlevel 9 (
  echo Node.js on this computer is old, so the panel cannot open.
  echo Install the new LTS version from https://nodejs.org, then open this file again.
  echo Your posts and your login are safe.
  pause
  exit /b 1
)
title Admin Panel - keep this window open
node admin/server.mjs --open
pause
