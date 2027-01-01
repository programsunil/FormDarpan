@echo off
chcp 65001 >nul
echo Stopping Ngrok Tunnel...
taskkill /IM ngrok.exe /F >nul 2>nul
echo Ngrok Stopped.
pause
