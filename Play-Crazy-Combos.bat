@echo off
setlocal
title Crazy Combos
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0Play-Crazy-Combos.ps1"
if errorlevel 1 (
  echo.
  echo Crazy Combos could not start. Press any key to close.
  pause >nul
)
endlocal

