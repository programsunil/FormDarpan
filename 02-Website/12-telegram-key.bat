@echo off
set "NoDefaultCurrentDirectoryInExePath=1"
cd /d "%~dp0"
title Telegram Key
echo.
echo  This Lets FormDarpan Send One Message A Day To Your Telegram Channel.
echo.
echo  1. Open BotFather In Telegram (The One With The Blue Tick).
echo  2. Send /mybots, Choose FormDarpan Post, Press API Token And Copy It.
echo  3. Paste It Here With A Right Click And Press Enter. You Will See Only Stars.
echo.
echo  The Key Is Locked By Windows For Your User Only. Show It To Nobody, Not Even To Claude.
echo.
if not exist data mkdir data
powershell -NoProfile -Command "$k = Read-Host ' Key' -AsSecureString; if ($k.Length -lt 35) { Write-Host ' This Is Too Short. Nothing Was Saved.'; exit 1 }; $k | ConvertFrom-SecureString | Set-Content -LiteralPath 'data\telegram.key' -Encoding ascii; Write-Host ' Saved. The First Message Goes Out With The Evening Update.'"
echo.
pause
