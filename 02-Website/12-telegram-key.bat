@echo off
set "NoDefaultCurrentDirectoryInExePath=1"
cd /d "%~dp0"
title Telegram Key
echo.
echo  TELEGRAM BOT SETUP
echo.
echo  Only One Thing To Do: In BotFather, Right Click On The Last Message And Choose Copy Text.
echo  This Window Does The Rest By Itself: It Checks The Key, Locks It And Sends The First Message.
echo.
echo  Waiting For The Key...
node tools\telegram-key.mjs
echo.
pause
