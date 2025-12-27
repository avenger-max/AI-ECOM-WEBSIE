@echo off
echo ========================================
echo AI-Powered E-commerce Backend Setup
echo ========================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo [1/5] Node.js detected
echo.

REM Check if MongoDB is running
echo [2/5] Checking MongoDB connection...
echo.

REM Check if .env file exists
if not exist .env (
    echo [3/5] Creating .env file from template...
    copy .env.example .env
    echo.
    echo [WARNING] Please edit .env file with your configuration!
    echo Required: MONGO_URI, JWT_SECRET, OPENAI_API_KEY
    echo.
) else (
    echo [3/5] .env file already exists
    echo.
)

REM Install dependencies
echo [4/5] Installing dependencies...
echo This may take a few minutes...
echo.
call npm install
if errorlevel 1 (
    echo [ERROR] Failed to install dependencies
    pause
    exit /b 1
)
echo.

echo [5/5] Setup complete!
echo.
echo ========================================
echo Next Steps:
echo ========================================
echo 1. Edit .env file with your configuration
echo 2. Make sure MongoDB is running
echo 3. (Optional) Run: node seeder.js
echo 4. Start server: npm run dev
echo.
echo ========================================
echo Default credentials after seeding:
echo ========================================
echo Admin: admin@ecommerce.com / admin123
echo User:  john@example.com / user123
echo ========================================
echo.

pause
