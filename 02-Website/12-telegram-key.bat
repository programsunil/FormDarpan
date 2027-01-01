@echo off
set "NoDefaultCurrentDirectoryInExePath=1"
cd /d "%~dp0"
title Telegram Key
if not exist data mkdir data
:again
cls
echo.
echo  This Lets FormDarpan Send One Message A Day To Your Telegram Channel.
echo.
echo  1. In Telegram Open BotFather (The One With The Blue Tick).
echo  2. Under "Use This Token" Click Once On The Long Line. Telegram Copies It.
echo     (Or Send /mybots, Choose FormDarpan Post, Then API Token.)
echo  3. Come Back Here And Press Any Key. You Need Not Paste Anything.
echo.
echo  The Key Is Locked By Windows For Your User Only. Show It To Nobody, Not Even To Claude.
echo.
pause >nul
powershell -NoProfile -STA -Command "$k = (Get-Clipboard -Raw) + ''; if ($k -notmatch '(?<![0-9])([0-9]{6,12}:[A-Za-z0-9_-]{30,50})') { Write-Host ' No Key Was Copied Yet. Click Once On The Long Line In BotFather, Then Try Again.'; exit 1 }; ConvertTo-SecureString $Matches[1] -AsPlainText -Force | ConvertFrom-SecureString | Set-Content -LiteralPath 'data\telegram.key' -Encoding ascii; Set-Clipboard -Value ' '; Write-Host ' Saved. The Message Of The Day Goes Out With The Evening Update.'"
if errorlevel 1 (
  echo  Press Any Key To Try Again.
  pause >nul
  goto again
)
echo.
pause
