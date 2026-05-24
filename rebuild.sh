#!/bin/bash
echo "========================================"
echo "  Tomato Timer - Clean Build Script"
echo "========================================"
echo ""

echo "[1/4] Killing any running Electron processes..."
taskkill //f //im electron.exe 2>/dev/null
echo "Done."

echo "[2/4] Cleaning old build artifacts..."
sleep 3
rm -rf node_modules package-lock.json dist
echo "Done."

echo "[3/4] Installing dependencies..."
npm install
if [ $? -ne 0 ]; then
    echo "ERROR: npm install failed"
    exit 1
fi
echo "Done."

echo "[4/4] Building portable executable..."
echo ""
echo "The output will be in the 'dist' folder."
echo "Target: PomodoroTimer.exe (portable, no installation needed)"
echo ""
npx electron-builder --win portable
if [ $? -ne 0 ]; then
    echo "ERROR: Build failed"
    exit 1
fi

echo ""
echo "========================================"
echo "  Build successful!"
echo "  Find your app at: dist/PomodoroTimer.exe"
echo "========================================"
