#!/bin/bash

# Emma Robot - Quick Setup Script
# This script helps set up the project after extracting the zip file

echo "🤖 Emma Robot - Quick Setup"
echo "=============================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ from https://nodejs.org/"
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version $NODE_VERSION is too old. Please install Node.js 18+"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Check if MySQL is running
if ! command -v mysql &> /dev/null; then
    echo "⚠️  MySQL not found in PATH. Please ensure MySQL is installed and running."
else
    echo "✅ MySQL detected"
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed successfully"
else
    echo "❌ Failed to install dependencies"
    exit 1
fi

# Install Playwright browsers
echo "🎭 Installing Playwright browsers..."
npx playwright install chromium

if [ $? -eq 0 ]; then
    echo "✅ Playwright browsers installed"
else
    echo "❌ Failed to install Playwright browsers"
    exit 1
fi

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "✅ .env file created. Please edit it with your credentials."
    echo ""
    echo "Required credentials:"
    echo "- KAGGLE_EMAIL: Your Kaggle account email"
    echo "- KAGGLE_PASSWORD: Your Kaggle account password"
    echo "- HUBSPOT_API_KEY: Your HubSpot Private App token"
    echo "- DB_PASS: Your MySQL root password"
    echo ""
    echo "Edit .env file and then run: npm start"
else
    echo "✅ .env file already exists"
fi

echo ""
echo "🎉 Setup complete!"
echo ""
echo "Next steps:"
echo "1. Edit .env file with your credentials"
echo "2. Create MySQL database: CREATE DATABASE emma_robot_db;"
echo "3. Run the application: npm start"
echo ""
echo "For detailed instructions, see README.md"
