#!/bin/bash

# SPA Setup Script
# This script will set up the entire SPA application

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
GOLD='\033[38;5;220m'
NC='\033[0m' # No Color

# Sephora ASCII Art
echo ""
echo -e "${GOLD}"
cat << "EOF"
   _____ _____
  / ____|  __ \  /\
 | (___ | |__) |/  \
  \___ \|  ___// /\ \
  ____) | |   / ____ \
 |_____/|_|  /_/    \_\

  Sephora Personal Assistant
EOF
echo -e "${NC}"

echo -e "${BLUE}========================================${NC}"
echo -e "${GREEN}  Welcome to SPA Setup!${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# Check prerequisites
echo -e "${YELLOW}Checking prerequisites...${NC}"

command -v docker >/dev/null 2>&1 || { echo -e "${RED}❌ Docker is required but not installed. Please install Docker first.${NC}"; exit 1; }
echo -e "${GREEN}✓ Docker found${NC}"

command -v docker-compose >/dev/null 2>&1 || { echo -e "${RED}❌ Docker Compose is required but not installed.${NC}"; exit 1; }
echo -e "${GREEN}✓ Docker Compose found${NC}"

command -v node >/dev/null 2>&1 || { echo -e "${RED}❌ Node.js is required but not installed.${NC}"; exit 1; }
echo -e "${GREEN}✓ Node.js found ($(node --version))${NC}"

command -v python3 >/dev/null 2>&1 || { echo -e "${RED}❌ Python 3 is required but not installed.${NC}"; exit 1; }
echo -e "${GREEN}✓ Python 3 found ($(python3 --version))${NC}"

echo ""
echo -e "${BLUE}========================================${NC}"
echo -e "${GREEN}  Choose Installation Method${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""
echo "1) 🐳 Docker (Recommended - Easiest)"
echo "2) 💻 Local Development (Full control)"
echo ""
read -p "Enter your choice [1-2]: " choice

case $choice in
    1)
        echo ""
        echo -e "${GREEN}🐳 Setting up with Docker...${NC}"
        echo ""

        # Check if .env exists
        if [ ! -f "backend/.env" ]; then
            echo -e "${YELLOW}Creating backend/.env from example...${NC}"
            cp backend/.env.example backend/.env 2>/dev/null || true
        fi

        # Start services
        echo -e "${GREEN}Starting all services...${NC}"
        docker-compose up -d

        echo ""
        echo -e "${GREEN}✅ Setup complete!${NC}"
        echo ""
        echo -e "${GOLD}========================================${NC}"
        echo -e "${GOLD}  🎉 SPA is now running!${NC}"
        echo -e "${GOLD}========================================${NC}"
        echo ""
        echo -e "${GREEN}Frontend:${NC}    http://localhost:5173"
        echo -e "${GREEN}Backend API:${NC} http://localhost:8000"
        echo -e "${GREEN}API Docs:${NC}    http://localhost:8000/api/docs"
        echo ""
        echo -e "${BLUE}Next steps:${NC}"
        echo "1. Open http://localhost:5173 in your browser"
        echo "2. Register a new account"
        echo "3. Start using SPA!"
        echo ""
        echo -e "${YELLOW}To stop: docker-compose down${NC}"
        echo -e "${YELLOW}To view logs: docker-compose logs -f${NC}"
        ;;

    2)
        echo ""
        echo -e "${GREEN}💻 Setting up for local development...${NC}"
        echo ""

        # Backend setup
        echo -e "${BLUE}Setting up Backend...${NC}"
        cd backend

        if [ ! -f ".env" ]; then
            echo -e "${YELLOW}Creating .env from example...${NC}"
            cp .env.example .env 2>/dev/null || true
        fi

        if [ ! -d "venv" ]; then
            echo -e "${YELLOW}Creating Python virtual environment...${NC}"
            python3 -m venv venv
        fi

        echo -e "${YELLOW}Activating virtual environment...${NC}"
        source venv/bin/activate

        echo -e "${YELLOW}Installing Python dependencies...${NC}"
        pip install -q -r requirements.txt

        cd ..

        # Frontend setup
        echo -e "${BLUE}Setting up Frontend...${NC}"
        cd frontend

        if [ ! -d "node_modules" ]; then
            echo -e "${YELLOW}Installing Node dependencies (this may take a while)...${NC}"
            npm install
        fi

        cd ..

        # Start database
        echo -e "${BLUE}Starting PostgreSQL database...${NC}"
        docker-compose up -d db

        echo ""
        echo -e "${GREEN}✅ Setup complete!${NC}"
        echo ""
        echo -e "${GOLD}========================================${NC}"
        echo -e "${GOLD}  🎉 SPA is ready for development!${NC}"
        echo -e "${GOLD}========================================${NC}"
        echo ""
        echo -e "${BLUE}To start the services:${NC}"
        echo ""
        echo -e "${YELLOW}Terminal 1 - Backend:${NC}"
        echo "  cd backend"
        echo "  source venv/bin/activate"
        echo "  uvicorn app.main:app --reload"
        echo ""
        echo -e "${YELLOW}Terminal 2 - Frontend:${NC}"
        echo "  cd frontend"
        echo "  npm run dev"
        echo ""
        echo -e "${BLUE}Then open:${NC}"
        echo -e "${GREEN}Frontend:${NC}    http://localhost:5173"
        echo -e "${GREEN}Backend API:${NC} http://localhost:8000"
        echo -e "${GREEN}API Docs:${NC}    http://localhost:8000/api/docs"
        ;;

    *)
        echo -e "${RED}Invalid choice. Exiting.${NC}"
        exit 1
        ;;
esac

echo ""
echo -e "${GOLD}⭐ Made with ❤️  by Sephora Engineering${NC}"
echo ""
