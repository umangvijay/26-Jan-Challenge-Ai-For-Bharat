#!/bin/bash
# Frontend setup script for Unix-based systems

echo "Setting up Samanvay Frontend..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "Error: Node.js is not installed. Please install Node.js v18 or higher."
    exit 1
fi

echo "Node.js version: $(node --version)"

# Navigate to frontend directory
cd frontend

# Install dependencies
echo "Installing dependencies..."
npm install

echo ""
echo "Frontend setup complete!"
echo "To start the development server, run:"
echo "  cd frontend"
echo "  npm run dev"
