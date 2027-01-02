@echo off
title BRUTRAX-Server
cd /d "%~dp0"
echo Hole die neueste Fassung ...
git -C seite pull --ff-only
start "BRUTRAX-Tunnel" /min playit\playitd.exe --secret-path playit\playit.toml --socket-path \\.\pipe\brutrax-playit --log-path playit\playit.log
node seite\brutrax-server\server.mjs 4313
taskkill /fi "WINDOWTITLE eq BRUTRAX-Tunnel*" /f >nul 2>nul
pause
