#!/bin/bash

# CircuitGenie AI - Startup Script for Hugging Face Spaces
# This script initializes the application environment

echo "🔧 CircuitGenie AI - Starting Deployment Setup"

# Check if Node.js is available
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Installing..."
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
    sudo apt-get install -y nodejs
fi

echo "📦 Installing Backend Dependencies..."
cd backend
npm install
if [ $? -ne 0 ]; then
    echo "❌ Backend dependency installation failed"
    exit 1
fi
cd ..

echo "📦 Installing Frontend Dependencies..."
cd frontend
npm install
if [ $? -ne 0 ]; then
    echo "❌ Frontend dependency installation failed"
    exit 1
fi

echo "🏗️ Building Frontend..."
npm run build
if [ $? -ne 0 ]; then
    echo "❌ Frontend build failed"
    exit 1
fi
cd ..

echo "🔑 Setting up Environment..."
if [ ! -f "backend/.env" ]; then
    echo "⚠️ Backend .env file not found. Using template..."
    cp .env.template backend/.env
fi

echo "✅ CircuitGenie AI setup complete!"
echo "🚀 Ready to launch Gradio app..."

# Start the Python Gradio app
python app.py