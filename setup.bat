@echo off
REM Emma Robot - Quick Setup Script for Windows
REM This script helps set up the project after extracting the zip file

echo  Emma Robot - Quick Setup
echo ==============================

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js 18+ from https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js detected
node --version

REM Check if MySQL is available
mysql --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ⚠️  MySQL not found in PATH. Please ensure MySQL is installed and running.
) else (
    echo ✅ MySQL detected
)

REM Install dependencies
echo 📦 Installing dependencies...
call npm install

if %errorlevel% neq 0 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)

echo ✅ Dependencies installed successfully

REM Install Playwright browsers
echo 🎭 Installing Playwright browsers...
call npx playwright install chromium

if %errorlevel% neq 0 (
    echo ❌ Failed to install Playwright browsers
    pause
    exit /b 1
)

echo ✅ Playwright browsers installed

REM Check if .env file exists
if not exist ".env" (
    echo 📝 Creating .env file from template...
    copy .env.example .env
    echo ✅ .env file created. Please edit it with your credentials.
    echo.
    echo Required credentials:
    echo - KAGGLE_EMAIL: Your Kaggle account email
    echo - KAGGLE_PASSWORD: Your Kaggle account password
    echo - HUBSPOT_API_KEY: Your HubSpot Private App token
    echo - DB_PASS: Your MySQL root password
    echo.
    echo Edit .env file and then run: npm start
) else (
    echo ✅ .env file already exists
)

echo.
echo 🎉 Setup complete!
echo.
echo Next steps:
echo 1. Edit .env file with your credentials
echo 2. Create MySQL database: CREATE DATABASE emma_robot_db;
echo 3. Run the application: npm start
echo.
echo For detailed instructions, see README.md
pause
