@echo off
title Midway Scout
if not exist "%~dp0app\midway.ps1" (
  echo Please extract the whole zip file to a folder first, then start START.bat from there.
  pause
  exit /b 1
)
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -STA -ExecutionPolicy Bypass -File "%~dp0app\midway.ps1"
if errorlevel 1 pause
