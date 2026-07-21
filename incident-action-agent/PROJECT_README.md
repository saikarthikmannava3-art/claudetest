# ✨ SPA - Sephora Personal Assistant

> Your AI-Powered Office Companion for Engineering Excellence

<div align="center">

![SPA Logo](https://via.placeholder.com/200x200/000000/C9A962?text=SPA)

**Elegant** • **Intelligent** • **Powerful**

[Features](#-features) • [Quick Start](#-quick-start) • [Architecture](#-architecture) • [Configuration](#-configuration)

</div>

---

## 🌟 What is SPA?

**SPA (Sephora Personal Assistant)** is an AI-powered personal assistant designed exclusively for Sephora engineering teams. It combines incident management, code quality monitoring, personal productivity tools, and real-time analytics into one beautiful, elegant interface.

### Why You'll Love It

- **🎨 Sephora Design**: Elegant black, white, and gold color scheme
- **⚡ Lightning Fast**: Real-time updates via WebSocket
- **🤖 AI-Powered**: Intelligent incident analysis and recommendations
- **📊 Comprehensive**: One dashboard for everything you need
- **🔒 Secure**: JWT authentication and role-based access

---

## 🎯 Features

### 🚨 Incident Management
- **Real-time Incident Tracking**: Monitor production issues as they happen
- **AI Analysis**: Automatic root cause analysis and suggested actions
- **Smart Filtering**: Multi-select filters for services, severity, status, and branches
- **Jira Integration**: One-click ticket creation
- **Slack Integration**: Automatic incident threads

### 📈 Analytics & History
- **Visual Dashboards**: Beautiful charts showing trends over time
- **MTTR Tracking**: Mean Time To Resolution analytics
- **Severity Distribution**: Understand your incident patterns
- **Branch Analytics**: Track issues by git branch (correction, maintaining, release)

### 💻 Code Quality Monitoring
- **SonarQube Integration**: Real-time code quality metrics
- **Multi-Repo Selection**: Monitor multiple repositories at once
- **Quality Gates**: Track passing/failing projects
- **Branch Health Checks**: Monitor dev, qa, preview, and main branches
- **Quick Actions**:
  - 📝 Update Logs
  - 🔔 Create Alert Tickets
  - 📄 Update README

### 📝 Personal Productivity
- **My Notes**: Personal knowledge base with tags and favorites
- **Meetings**: Calendar integration with video links
- **Tasks & Todos**: Priority-based task management with Jira links
- **Quick Links**: Organized shortcuts to your most-used tools
- **Sprint Goals**: Track your sprint progress with visual indicators

### 🌿 Branch Management
- **Multi-Environment Support**:
  - 🔧 Dev Environment
  - 🧪 QA Environment
  - 👁️ Preview/Staging
  - 🚀 Main/Production
- **Health Monitoring**: Real-time health checks for each environment
- **Branch Cleanup**: One-click cleanup operations

---

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 18+ (for local development)
- Python 3.9+ (for local development)
- PostgreSQL 15+ (or use Docker)

### 🐳 Docker (Recommended)

```bash
# Clone the repository
git clone https://github.com/sephora/spa.git
cd spa

# Start all services
docker-compose up -d

# Access the application
Frontend: http://localhost:5173
Backend API: http://localhost:8000
API Docs: http://localhost:8000/api/docs
```

That's it! 🎉

### 💻 Local Development

#### Backend Setup

```bash
cd backend

# Create virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env
# Edit .env with your configuration

# Start the server
./start.sh
# Or manually: uvicorn app.main:app --reload
```

#### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

---

## 🏗️ Architecture

### Technology Stack

#### Frontend
- **React 18** - Modern UI library
- **TypeScript** - Type-safe JavaScript
- **Vite 7** - Lightning-fast build tool
- **TailwindCSS v4** - Utility-first CSS
- **React Query v5** - Data fetching & caching
- **Zustand** - Lightweight state management
- **Recharts** - Beautiful data visualization
- **React Router 7** - Navigation

#### Backend
- **FastAPI** - Modern Python web framework
- **PostgreSQL** - Robust relational database
- **SQLAlchemy** - Powerful ORM
- **Alembic** - Database migrations
- **JWT** - Secure authentication
- **WebSocket** - Real-time updates

#### External Integrations
- **SonarQube** - Code quality analysis
- **Jira** - Issue tracking
- **Datadog** - Monitoring & alerting
- **Grafana** - Metrics visualization
- **Prometheus** - Metrics collection
- **Slack** - Team communication
- **OpenAI** - AI analysis (optional)

### Project Structure

```
spa/
├── frontend/                 # React + TypeScript frontend
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Page components
│   │   ├── hooks/           # Custom React hooks
│   │   ├── services/        # API client
│   │   ├── store/           # Zustand state management
│   │   ├── types/           # TypeScript definitions
│   │   └── mocks/           # Mock data for development
│   ├── Dockerfile
│   └── package.json
│
├── backend/                  # FastAPI backend
│   ├── app/
│   │   ├── api/
│   │   │   └── routes/      # API endpoints
│   │   ├── core/            # Core functionality
│   │   ├── db/              # Database config
│   │   ├── models/          # SQLAlchemy models
│   │   ├── schemas/         # Pydantic schemas
│   │   └── services/        # Business logic
│   ├── alembic/             # Database migrations
│   ├── Dockerfile
│   ├── requirements.txt
│   └── start.sh
│
└── docker-compose.yml        # Docker orchestration
```

---

## ⚙️ Configuration

### Environment Variables

#### Backend (.env)

```env
# Application
APP_NAME=SPA - Sephora Personal Assistant
APP_VERSION=1.0.0
DEBUG=True
ENVIRONMENT=development

# Database
DATABASE_URL=postgresql+asyncpg://spa_user:spa_password@localhost:5432/spa_db

# Security
SECRET_KEY=your-secret-key-here
ACCESS_TOKEN_EXPIRE_MINUTES=30

# External Services
SONARQUBE_URL=https://sonarqube.sephora.com
SONARQUBE_TOKEN=your-token-here

JIRA_URL=https://jira.sephora.com
JIRA_USERNAME=your-username
JIRA_PASSWORD=your-password

DATADOG_API_KEY=your-api-key
GRAFANA_URL=https://grafana.sephora.com
SLACK_BOT_TOKEN=your-slack-token
```

#### Frontend (.env)

```env
VITE_API_URL=http://localhost:8000
VITE_USE_MOCK_DATA=false
```

---

## 🎨 Design System

### Color Palette

```css
Sephora Black:  #000000
Sephora White:  #FFFFFF
Accent Gold:    #C9A962

Status Colors:
Success:        #10b981
Error:          #ef4444
Warning:        #f59e0b
Info:           #3b82f6

Quality Ratings:
Good (A):       #10b981
Fair (B):       #f59e0b
Poor (C-F):     #ef4444
```

### Typography
- **Font Family**: Inter (Google Fonts)
- **Headings**: Bold, Sephora Black
- **Body**: Regular, Primary Gray
- **Accents**: Medium, Accent Gold

---

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Incidents
- `GET /api/incidents` - List all incidents
- `GET /api/incidents/{id}` - Get specific incident
- `POST /api/incidents` - Create incident
- `PATCH /api/incidents/{id}` - Update incident
- `GET /api/incidents/metrics/summary` - Get metrics

### Code Quality
- `GET /api/quality/overall` - Overall quality metrics
- `GET /api/quality/services` - All services quality
- `GET /api/quality/branches/health` - Branch health status
- `POST /api/quality/actions/update-logs` - Update logs
- `POST /api/quality/actions/create-alert-ticket` - Create alert ticket
- `POST /api/quality/actions/update-readme` - Update README

### Personal Tools
- `GET/POST/PATCH/DELETE /api/notes` - Notes CRUD
- `GET/POST/PATCH/DELETE /api/meetings` - Meetings CRUD
- `GET/POST/PATCH/DELETE /api/tasks` - Tasks CRUD
- `GET/POST/PATCH/DELETE /api/quick-links` - Quick Links CRUD
- `GET/POST/PATCH/DELETE /api/sprint-goals` - Sprint Goals CRUD

### WebSocket
- `WS /ws/incidents` - Real-time incident updates

Full API documentation: http://localhost:8000/api/docs

---

## 🛠️ Development

### Running Tests

```bash
# Backend tests
cd backend
pytest

# Frontend tests
cd frontend
npm test
```

### Database Migrations

```bash
cd backend

# Create a new migration
alembic revision --autogenerate -m "description"

# Apply migrations
alembic upgrade head

# Rollback migration
alembic downgrade -1
```

### Code Quality

```bash
# Backend linting
cd backend
flake8 app/
black app/

# Frontend linting
cd frontend
npm run lint
npm run format
```

---

## 🌐 Deployment

### Production Build

```bash
# Frontend production build
cd frontend
npm run build

# Backend (Docker recommended)
cd backend
docker build -t spa-backend .
docker run -p 8000:8000 spa-backend
```

### Sephora Cloud Deployment

Configuration for Sephora Cloud will be provided separately after initial setup.

---

## 📚 User Guide

### Getting Started
1. **Login**: Use your Sephora credentials
2. **Dashboard**: View your personalized dashboard with sprint goals and recent activity
3. **Active Issues**: Monitor production incidents in real-time
4. **Code Quality**: Select repositories to monitor quality metrics
5. **Personal Tools**: Manage notes, meetings, tasks, and quick links

### Pro Tips
- ⭐ Star important notes for quick access
- 🔔 Enable notifications for critical incidents
- 📊 Use filters in History & Analytics to find patterns
- 🎯 Set sprint goals at the start of each sprint
- 🔗 Add quick links to your most-used tools

---

## 🤝 Contributing

We welcome contributions! Please see our Contributing Guide for details.

---

## 📄 License

Proprietary - Sephora Internal Use Only

---

## 💬 Support

For support, please contact:
- **Email**: spa-support@sephora.com
- **Slack**: #spa-support
- **Jira**: SPA project

---

<div align="center">

Made with ❤️ by Sephora Engineering

**SPA** - Because every engineer deserves an assistant

</div>
