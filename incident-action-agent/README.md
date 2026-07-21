# Incident Action Agent

An intelligent incident management platform that transforms production alerts into actionable insights using AI. Built for engineering teams to reduce toil and improve incident response.

## Overview

The Incident Action Agent watches logs, alerts, Slack/Teams messages, and Jira context, then turns noisy production issues into real action. When an alert fires, the agent:

- Pulls alert details and context
- Fetches related logs and recent deployments
- Checks linked Jira tickets, runbooks, and service ownership
- Summarizes likely cause using AI (Claude)
- Creates or updates Jira tickets
- Drafts status updates for Slack/email
- Suggests next steps (rollback, restart, config change, escalation)
- Generates postmortem documents after resolution

Additionally, the platform monitors:
- **Code Quality**: SonarQube integration for quality gates, bugs, vulnerabilities, coverage
- **Alert Quality**: Tracks alert accuracy, false positives, and noise
- **Log Quality**: Monitors structured logging, error rates, and trace coverage

## Features

### Incident Management
- **Real-time Monitoring**: WebSocket-based live updates
- **AI-Powered Analysis**: Claude analyzes incidents and suggests actions
- **Automated Ticket Creation**: Auto-creates Jira tickets with context
- **Slack Integration**: Posts updates and manages incident threads
- **Context Gathering**: Pulls logs, deployments, and related data
- **Postmortem Generation**: AI-generated incident reports

### Quality Monitoring
- **SonarQube Integration**: Code quality metrics, quality gates, technical debt
- **Alert Quality Tracking**: Measures alert accuracy and effectiveness
- **Log Health Monitoring**: Structured logging compliance and error rates
- **Trend Analysis**: Historical data and quality trends over time

### User Interface
- **Sephora-Inspired Design**: Elegant black and white theme with gold accents
- **Responsive Dashboard**: Real-time metrics and incident feed
- **Detailed Views**: Comprehensive incident analysis and context
- **Analytics**: Charts and trends for incidents and quality metrics
- **Configuration**: Easy setup for integrations

## Architecture

### Frontend
- **React + TypeScript**: Type-safe component architecture
- **Vite**: Fast build tool and dev server
- **TailwindCSS**: Utility-first styling with custom theme
- **React Router**: Client-side routing
- **React Query**: Data fetching and caching
- **Recharts**: Analytics visualizations
- **Zustand**: Lightweight state management
- **WebSocket**: Real-time updates

### Backend (To Be Implemented)
- **FastAPI**: High-performance async Python API
- **LangGraph/CrewAI**: Multi-agent orchestration
- **Claude API**: AI-powered analysis
- **PostgreSQL**: Incident and metrics storage
- **Redis**: Caching and async task queue
- **WebSocket**: Real-time communication

### Integrations
- **Jira Server/Data Center**: Ticket creation and management
- **Slack/Teams**: Incident notifications and threads
- **SonarQube**: Code quality metrics
- **Observability Platforms**: Datadog, Grafana, Prometheus
- **Log Aggregation**: Kibana, Splunk
- **Git/Deployment Systems**: Context for recent changes

## Getting Started

### Prerequisites
- Node.js 18+ (for frontend)
- Python 3.11+ (for backend - upcoming)
- PostgreSQL 14+ (for backend - upcoming)
- Redis (for backend - upcoming)

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd incident-action-agent/frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create environment file:
   ```bash
   cp .env.example .env
   ```

4. Update `.env` with your configuration:
   ```
   VITE_API_URL=http://localhost:8000/api
   VITE_WS_URL=ws://localhost:8000/ws
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

6. Open http://localhost:5173 in your browser

### Backend Setup (Coming Soon)

The backend implementation is in progress and will include:
- FastAPI server with WebSocket support
- LangGraph agent orchestration
- Jira, Slack, and SonarQube integrations
- Claude API integration for AI analysis
- Database models and migrations
- Mock data for development

## Project Structure

```
incident-action-agent/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/         # Reusable components (Badge, CodeBlock, etc.)
│   │   │   ├── dashboard/      # Dashboard-specific components
│   │   │   ├── incident/       # Incident detail components
│   │   │   ├── layout/         # Layout components (Navbar, Sidebar)
│   │   │   └── quality/        # Quality monitoring components
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx   # Main dashboard
│   │   │   ├── IncidentDetail.tsx
│   │   │   ├── TriggerIncident.tsx
│   │   │   ├── History.tsx
│   │   │   ├── CodeQuality.tsx
│   │   │   └── Configuration.tsx
│   │   ├── hooks/
│   │   │   ├── useIncidents.ts # React Query hooks for incidents
│   │   │   ├── useQuality.ts   # React Query hooks for quality
│   │   │   └── useWebSocket.ts # WebSocket connection
│   │   ├── services/
│   │   │   └── api.ts          # API client
│   │   ├── store/
│   │   │   └── appStore.ts     # Zustand global state
│   │   ├── types/
│   │   │   ├── incident.ts     # Incident types
│   │   │   └── quality.ts      # Quality metrics types
│   │   ├── App.tsx             # Main app component with routing
│   │   └── index.css           # Global styles with Tailwind
│   ├── package.json
│   └── tailwind.config.js
└── backend/                    # Coming soon
```

## UI Pages

### Dashboard
- Real-time metrics: active incidents, MTTR, resolution rate
- Live incident feed with WebSocket updates
- Quick actions panel
- System health indicators

### Incident Detail
- Full incident context and timeline
- AI analysis with confidence scores
- Related logs and deployments
- Suggested remediation actions
- Linked Jira tickets and Slack threads

### Trigger Incident
- Manual incident creation form
- Severity selection and service assignment
- Optional alert JSON payload
- Triggers full agent workflow

### History & Analytics
- Incident trends over time
- MTTR trending
- Severity distribution charts
- Searchable incident table
- Filters and exports

### Code Quality
- SonarQube metrics for all services
- Quality gate status
- Bug, vulnerability, and code smell tracking
- Test coverage metrics
- Alert quality analysis
- Log health monitoring

### Configuration
- Jira Server credentials and project setup
- Slack webhook and bot token
- SonarQube server connection
- Claude API configuration
- Connection testing tools

## Design System

The UI follows a **Sephora-inspired design** with:
- **Colors**: Black (#000000), White (#FFFFFF), Gold (#C9A962)
- **Typography**: Inter font family
- **Components**: Clean, elegant cards with subtle shadows
- **Status Colors**:
  - Success: Green (#10b981)
  - Warning: Orange (#f59e0b)
  - Error: Red (#ef4444)
  - Critical: Dark Red (#dc2626)
- **Quality Ratings**: A (Excellent) through E (Critical)

## Development

### Available Scripts

**Frontend:**
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Technology Choices

**Why React + TypeScript?**
- Type safety reduces bugs
- Great ecosystem and tooling
- Fast development with Vite

**Why TailwindCSS?**
- Rapid UI development
- Consistent design system
- Small production bundle

**Why React Query?**
- Automatic caching and refetching
- Loading and error states
- Optimistic updates

**Why Zustand?**
- Minimal boilerplate
- No context provider hell
- Easy to test

## API Endpoints (Backend - Coming Soon)

### Incidents
- `GET /api/incidents` - List incidents
- `GET /api/incidents/:id` - Get incident details
- `POST /api/incidents` - Create manual incident
- `PATCH /api/incidents/:id/status` - Update status
- `POST /api/incidents/:id/actions/:actionId/execute` - Execute action
- `GET /api/incidents/metrics` - Get metrics
- `POST /api/incidents/:id/postmortem` - Generate postmortem

### Quality
- `GET /api/quality/overall` - Overall quality metrics
- `GET /api/quality/services` - All services quality
- `GET /api/quality/services/:name` - Specific service quality
- `GET /api/quality/alerts` - Alert quality metrics
- `GET /api/quality/logs` - Log quality metrics

### Configuration
- `GET /api/config` - Get configuration
- `PUT /api/config` - Update configuration
- `POST /api/config/test/jira` - Test Jira connection
- `POST /api/config/test/slack` - Test Slack connection

### Webhooks
- `POST /api/webhooks/alert` - Receive alert webhook

### WebSocket
- `WS /ws` - Real-time updates

## Next Steps

1. **Backend Implementation**: FastAPI server with agent orchestration
2. **Mock Data**: Development fixtures for testing UI
3. **Integration Testing**: End-to-end tests with real services
4. **Deployment**: Docker containerization and Kubernetes manifests
5. **Documentation**: API docs, architecture diagrams, runbooks

## Contributing

This is a work in progress. The frontend is complete and functional (with mock data needed). The backend implementation is upcoming.

## License

MIT

---

**Built with**: React, TypeScript, TailwindCSS, FastAPI (upcoming), Claude AI

**Status**: Frontend Complete ✅ | Backend In Progress 🚧
