#!/bin/bash
# Setup script for RSS AI System

set -e

echo "========================================"
echo "RSS AI System - Setup"
echo "========================================"

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

info() {
    echo -e "${YELLOW}ℹ $1${NC}"
}

success() {
    echo -e "${GREEN}✓ $1${NC}"
}

# Step 1: Install dependencies
info "Step 1: Installing dependencies..."
cd packages/mcp-server && npm install
cd ../api && npm install
cd ../..
success "Dependencies installed"

# Step 2: Build packages
info "Step 2: Building packages..."
make build-all
success "Packages built"

# Step 3: Docker setup
info "Step 3: Docker setup..."
if command -v docker &> /dev/null; then
    if docker info > /dev/null 2>&1; then
        info "Starting Docker services..."
        docker-compose up -d
        success "Docker services started"
        info "Please wait 30 seconds for FreshRSS to initialize"
    else
        info "Docker is not running. Please start Docker and run 'make start'"
    fi
else
    info "Docker not found. Please install Docker Desktop."
fi

# Step 4: Configuration
info "Step 4: Configuration..."
if [ ! -f packages/mcp-server/.env ]; then
    cp packages/mcp-server/.env.example packages/mcp-server/.env
    info "Created packages/mcp-server/.env - Please edit with your FreshRSS API token"
fi

if [ ! -f packages/api/.env ]; then
    cp packages/api/.env.example packages/api/.env
    info "Created packages/api/.env - Please edit with your settings"
fi
success "Configuration complete"

echo ""
echo "========================================"
echo "Setup Complete!"
echo "========================================"
echo ""
echo "Next steps:"
echo "1. Configure FreshRSS at http://localhost:8080"
echo "2. Generate API token in FreshRSS settings"
echo "3. Update .env files with your token"
echo "4. Import feeds.opml into FreshRSS"
echo "5. Run 'make test' to verify everything works"
echo ""
