@echo off
title Remove Midway Scout
if not exist "%~dp0app\midway.ps1" (
  echo Please extract the whole zip file to a folder first, then start REMOVE.bat from there.
  pause
  exit /b 1
)
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0app\midway.ps1" -Remove
pause
