@echo off
setlocal
cd /d "%~dp0"
title WILL OS - Local Codex
if not exist "node_modules\vite\bin\vite.js" (
  echo Run npm ci in this project first.
  pause
  exit /b 1
)
call npm.cmd run build:private
if errorlevel 1 (
  pause
  exit /b 1
)
cls
node server\companion.mjs --open
if errorlevel 1 pause
