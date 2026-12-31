@echo off
chcp 65001 >nul
echo Stopping Ngrok tunnel...
taskkill /IM ngrok.exe /F >nul 2>nul
echo Ngrok stopped.
pause
