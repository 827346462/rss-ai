.PHONY: help build build-all start stop test clean install

help:
	@echo "RSS AI System - Available Commands"
	@echo ""
	@echo "  make build         Build MCP Server"
	@echo "  make build-all     Build all packages"
	@echo "  make start         Start Docker services"
	@echo "  make stop          Stop Docker services"
	@echo "  make test          Run integration tests"
	@echo "  make clean         Clean build artifacts"
	@echo "  make install       Install all dependencies"

build:
	cd packages/mcp-server && npm run build

build-all:
	cd packages/mcp-server && npm run build
	cd packages/api && npm run build

start:
	docker-compose up -d

stop:
	docker-compose down

test:
	chmod +x scripts/test-integration.sh
	./scripts/test-integration.sh

clean:
	rm -rf packages/mcp-server/dist
	rm -rf packages/api/dist

install:
	cd packages/mcp-server && npm install
	cd packages/api && npm install
