@echo off
title REST Express Server - Setup and Start
color 0A

echo ========================================
echo    REST Express Server
echo ========================================
echo.

REM Check Node.js
node --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed!
    echo Download from https://nodejs.org/
    pause
    exit /b 1
)

echo [OK] Node.js version:
node --version
echo.

REM Always check and install dependencies
echo [INFO] Checking dependencies...
if not exist "node_modules\" (
    echo [WARN] node_modules not found
    echo [INFO] Installing ALL dependencies...
    echo This may take a few minutes...
    echo.
    npm install
    if %ERRORLEVEL% NEQ 0 (
        echo.
        echo [ERROR] Failed to install dependencies!
        echo Try running manually: npm install
        pause
        exit /b 1
    )
    echo.
    echo [OK] Dependencies installed successfully!
    echo.
) else (
    echo [OK] node_modules folder found
    echo.
)

REM Check .env
if not exist ".env" (
    echo [WARN] .env file not found!
    echo Create .env file with your configuration
    echo.
)

REM Startup menu
:menu
echo ========================================
echo Choose mode:
echo [1] Development (hot reload)
echo [2] Build and run Production
echo [3] Run Production (must build first)
echo [4] Install dependencies again
echo [5] Exit
echo ========================================
set /p choice="Enter 1-5: "
echo.

if "%choice%"=="1" goto dev
if "%choice%"=="2" goto prod
if "%choice%"=="3" goto start
if "%choice%"=="4" goto install
if "%choice%"=="5" goto exit
echo [ERROR] Invalid choice!
echo.
goto menu

:dev
echo [INFO] Starting Development server...
echo Press Ctrl+C to stop
echo.
npm run dev
goto end

:prod
echo [INFO] Building application...
npm run build
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] Build failed!
    pause
    exit /b 1
)
echo.
echo [OK] Build successful!
echo [INFO] Starting Production server...
echo.
npm start
goto end

:start
echo [INFO] Starting Production server...
echo.
npm start
goto end

:install
echo [INFO] Reinstalling dependencies...
echo.
npm install
echo.
echo [OK] Done!
echo.
goto menu

:exit
echo Goodbye!
exit /b 0

:end
echo.
echo ========================================
echo Server stopped
echo ========================================
pause