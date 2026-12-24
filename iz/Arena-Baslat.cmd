@echo off
setlocal
cd /d "%~dp0"
chcp 65001 >nul
set "PY=%LOCALAPPDATA%\Programs\Python\Python314\python.exe"
if not exist "%PY%" (
  echo Python 3.11+ ve websockets gerekir. ARENA.md dosyasina bak.
  pause
  exit /b 1
)
"%PY%" -X utf8 server.py --open-local
if errorlevel 1 pause
