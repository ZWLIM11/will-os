@echo off
setlocal
cd /d "%~dp0"
title WILL OS - The Sanctuary
echo The Sanctuary - Local owner access
echo Open http://sanctuary.localhost:4175/app after setup. Keep this window open.
if not exist "dist\sanctuary\index.html" (
  echo Run npm ci and npm run build:private in the source folder first.
  pause
  exit /b 1
)
node server\owner.mjs
if errorlevel 1 pause
