@echo off
REM CSPro POC - Quick Start Script for Windows

echo.
echo ========================================
echo   CSPro WebAssembly POC - Quick Start
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed!
    echo.
    echo Please install Node.js from: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

REM Show Node.js version
echo Node.js version:
node --version
echo.

REM Check if node_modules exists
if not exist "node_modules" (
    echo [INFO] Installing dependencies...
    echo.
    call npm install
    if %ERRORLEVEL% NEQ 0 (
        echo.
        echo [ERROR] Failed to install dependencies!
        pause
        exit /b 1
    )
    echo.
    echo [SUCCESS] Dependencies installed!
    echo.
)

REM Check if build exists
if not exist "build\cspro-poc.mjs" (
    echo.
    echo ============================================
    echo   WARNING: Build files not found!
    echo ============================================
    echo.
    echo You need to build the POC first:
    echo   1. Install Emscripten SDK
    echo   2. Run: emcmake cmake -B build
    echo   3. Run: cd build ^&^& emmake make
    echo.
    echo See QUICKSTART.md for detailed instructions.
    echo.
    echo The server will start anyway, but tests will fail.
    echo.
    timeout /t 5
)

REM Start the server
echo.
echo Starting development server...
echo.
echo Press Ctrl+C to stop the server
echo.

node server.js

pause
