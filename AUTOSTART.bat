@echo off
title Midway Scout: start by itself
if not exist "%~dp0app\auto.ps1" (
  echo Please extract the whole zip file to a folder first, then start AUTOSTART.bat from there.
  pause
  exit /b 1
)
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0app\auto.ps1" -Switch
pause
