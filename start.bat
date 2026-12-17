@echo off
cd /d "%~dp0"
if not exist node_modules call npm ci
if errorlevel 1 goto fail
if not exist .next\BUILD_ID call npm run build
if errorlevel 1 goto fail
call npm start -- -H 127.0.0.1
:fail
pause
