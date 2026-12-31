@echo off
chcp 65001 >nul
title FormDarpan Public Preview (Ngrok)
echo Starting FormDarpan public preview on http://127.0.0.1:4701 ...
echo (Admin panel on port 4700 is NEVER exposed to Ngrok.)
start "FormDarpan Preview 4701" /D "%~dp002-Website" cmd /c "node preview.mjs"
timeout /t 2 /nobreak >nul
ngrok http 4701 --host-header=127.0.0.1:4701
