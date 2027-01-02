@echo off
title BRUTRAX-Server
cd /d "%~dp0"
echo Hole die neueste Fassung ...
git -C seite pull --ff-only
where playit >nul 2>nul && start "" playit
node seite\brutrax-server\server.mjs 4313
pause
