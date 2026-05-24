@echo off
echo ========================================
echo   Tomato Timer - Clean Build Script
echo ========================================
echo.

echo [1/4] Killing any running Electron processes...
taskkill /f /im electron.exe >nul 2>&1
echo Done.

echo [2/4] Cleaning old build artifacts...
timeout /t 3 /nobreak >nul
if exist node_modules rmdir /s /q node_modules
if exist package-lock.json del /f package-lock.json
if exist dist rmdir /s /q dist
echo Done.

echo [3/4] Installing dependencies...
call npm install
if %ERRORLEVEL% neq 0 (
    echo ERROR: npm install failed
    pause
    exit /b 1
)
echo Done.

echo [4/4] Building portable executable...
echo.
echo The output will be in the "dist" folder.
echo Target: PomodoroTimer.exe (portable, no installation needed)
echo.
call npx electron-builder --win portable
if %ERRORLEVEL% neq 0 (
    echo ERROR: Build failed
    pause
    exit /b 1
)

echo.
echo ========================================
echo   Build successful!
echo   Find your app at: dist\PomodoroTimer.exe
echo ========================================
pause
