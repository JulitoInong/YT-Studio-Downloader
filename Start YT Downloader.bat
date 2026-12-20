@echo off
cd /d "%~dp0"
echo Starting YT Studio Downloader at http://127.0.0.1:3456 ...

set "APP_URL=http://127.0.0.1:3456"
set "APP_BROWSER="

if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (
  set "APP_BROWSER=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
) else if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" (
  set "APP_BROWSER=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
) else if exist "%LocalAppData%\Google\Chrome\Application\chrome.exe" (
  set "APP_BROWSER=%LocalAppData%\Google\Chrome\Application\chrome.exe"
) else if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" (
  set "APP_BROWSER=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
) else if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" (
  set "APP_BROWSER=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
)

if defined APP_BROWSER (
  start "" "%APP_BROWSER%" --app=%APP_URL%
) else (
  start "" "%APP_URL%"
)

node server.js
pause
