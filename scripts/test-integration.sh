#!/bin/bash
# Test script for RSS AI System

set -e

echo "========================================"
echo "RSS AI System - Test Suite"
echo "========================================"

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

PASSED=0
FAILED=0

pass() {
    echo -e "${GREEN}✓ $1${NC}"
    ((PASSED++))
}

fail() {
    echo -e "${RED}✗ $1${NC}"
    ((FAILED++))
}

info() {
    echo -e "${YELLOW}ℹ $1${NC}"
}

# Test 1: Check Docker is running
echo ""
info "Test 1: Checking Docker..."
if docker info > /dev/null 2>&1; then
    pass "Docker is running"
else
    fail "Docker is not running"
    echo "Please start Docker and run this script again"
    exit 1
fi

# Test 2: Check Docker Compose file exists
echo ""
info "Test 2: Checking Docker Compose configuration..."
if [ -f "docker-compose.yml" ]; then
    pass "docker-compose.yml exists"
else
    fail "docker-compose.yml not found"
fi

# Test 3: Start services
echo ""
info "Test 3: Starting Docker services..."
docker-compose up -d
sleep 10

# Test 4: Check FreshRSS is running
echo ""
info "Test 4: Checking FreshRSS..."
if curl -s http://localhost:8080 > /dev/null; then
    pass "FreshRSS is accessible"
else
    fail "FreshRSS is not accessible"
fi

# Test 5: Check PostgreSQL
echo ""
info "Test 5: Checking PostgreSQL..."
if docker exec freshrss-db pg_isready -U freshrss > /dev/null 2>&1; then
    pass "PostgreSQL is ready"
else
    fail "PostgreSQL is not ready"
fi

# Test 6: MCP Server build
echo ""
info "Test 6: Building MCP Server..."
cd packages/mcp-server
if npm run build > /dev/null 2>&1; then
    pass "MCP Server builds"
else
    fail "MCP Server build failed"
fi

# Test 7: API Gateway build
echo ""
info "Test 7: Building API Gateway..."
cd ../api
if npm run build > /dev/null 2>&1; then
    pass "API Gateway builds"
else
    fail "API Gateway build failed"
fi

# Test 8: API Gateway health check
echo ""
info "Test 8: Testing API Gateway..."
cd ../..
if curl -s http://localhost:3000/api/health > /dev/null; then
    pass "API Gateway is accessible"
else
    fail "API Gateway is not accessible"
fi

# Summary
echo ""
echo "========================================"
echo "Test Results"
echo "========================================"
echo -e "Passed: ${GREEN}${PASSED}${NC}"
echo -e "Failed: ${RED}${FAILED}${NC}"

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}All tests passed!${NC}"
    exit 0
else
    echo -e "${RED}Some tests failed${NC}"
    exit 1
fi
