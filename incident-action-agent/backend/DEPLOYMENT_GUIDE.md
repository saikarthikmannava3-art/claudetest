# SPA (Sephora Personal Assistant) - Deployment Guide

## Overview
Complete deployment guide for the SPA application with all features built for the Marvels team at Sephora.

## 🎯 What Was Built

### 1. **Personal Dashboard API** (`/api/personal/*`)
Customized dashboard for **Sai Karthik Mannava** - Team Lead, Marvels Team, PDE Project
- `/api/personal/summary` - Dashboard stats and metrics
- `/api/personal/my-tickets` - Your Jira tickets (including PDE-1302)
- `/api/personal/team-tickets` - Marvels team tickets
- `/api/personal/sprint-progress` - Current sprint progress (Sprint 2026.06)
- `/api/personal/team-velocity` - Last 6 sprints velocity
- `/api/personal/upcoming-releases` - Digital 2026.06 & 2026.07 releases
- `/api/personal/team-members` - Marvels team roster and workload
- `/api/personal/recent-activity` - Activity feed

### 2. **Retrospective Dashboard API** (`/api/retrospective/*`)
Team retrospective with feedback collection and action items
- `/api/retrospective/sessions` - Create/list retrospectives
- `/api/retrospective/sessions/{id}/feedback` - Add feedback (went well, needs improvement, kudos)
- `/api/retrospective/sessions/{id}/feedback/{index}/like` - Like feedback items
- `/api/retrospective/sessions/{id}/action-items` - Create action items from feedback
- `/api/retrospective/action-items` - Track all action items across sprints
- `/api/retrospective/templates/categories` - Standard retro categories

**Demo Session**: Pre-loaded with Sprint 2026.06 retrospective data

### 3. **User Credentials Management** (`/api/user-credentials/*`)
Individual users can store their own API tokens (encrypted)
- GitHub Personal Access Token
- Jira API Token
- Confluence API Token
- Microsoft Teams OAuth tokens

### 4. **Okta SSO Authentication** (`/api/auth/okta/*`)
Enterprise SSO with Sephora Okta (sephoraus.okta.com)
- `/api/auth/okta/login` - Initiate Okta login
- `/api/auth/okta/callback` - OAuth callback handler
- `/api/auth/okta/status` - Check Okta configuration
- Auto-creates users from Okta on first login

### 5. **GitHub Integration** (`/api/integrations/github/*`)
- Repository listing (Sephora-US-MarTechData org)
- Branch information
- Workflow status
- Currently configured for: big-data-services-dp-p13n-app and related repos

### 6. **Jira Integration** (`/api/integrations/jira/*`)
- Project listing
- Issue search with JQL
- Filter by project (PDE), labels (P13N-MARVELS), assignee
- Webhook support for real-time updates

## 📝 Login Credentials

### Option 1: Okta SSO (Recommended)
**Domain**: https://sephoraus.okta.com
**Login**: Use your Sephora email (saikarthik.mannava@sephora.com)

**Setup Required**:
1. Create Okta App Integration in Sephora Okta Admin Console
2. Add to `.env`:
```bash
OKTA_CLIENT_ID=your_client_id
OKTA_CLIENT_SECRET=your_client_secret
```

### Option 2: Demo Account (Development)
**Email**: demo@sephora.com
**Password**: demo123

(Created via init_db.py if MySQL access is configured)

### Option 3: Register New Account
POST to `/api/auth/register`:
```json
{
  "email": "your.email@sephora.com",
  "name": "Your Name",
  "password": "your_password"
}
```

## 🔑 API Tokens Required

### 1. GitHub Token
Get from: https://github.com/settings/tokens
- Scope: `repo`, `read:org`
- Already configured in `.env`: `YOUR_GITHUB_PAT_HERE`

### 2. Jira API Token
Get from: https://id.atlassian.com/manage-profile/security/api-tokens
- Server: https://jira.sephora.com
- **Current credentials need refresh** (401 error encountered)

### 3. Okta OAuth (for Teams/Outlook access)
Once Okta is configured, can access Microsoft Graph API for:
- Teams channels and messages
- Outlook calendar and emails
- OneDrive documents

## 🚀 Installation & Deployment

### Prerequisites
```bash
# Python dependencies
pip install -r requirements.txt

# Key packages:
# - fastapi, uvicorn - Web framework
# - sqlalchemy, pymysql - Database
# - httpx, aiohttp - HTTP clients
# - python-jose, passlib - Authentication
# - authlib - OAuth/Okta
# - cryptography - Credential encryption
```

### Environment Configuration
Copy `.env` file to backend directory with these values:

```bash
# Database - MySQL
DATABASE_URL=mysql+pymysql://p13_app_user_digital:P13n$app$user$digital$525@sep-eus1-ab-dev-p13nd-db01.atgdbdevenviron.atgdblowerenvir.oraclevcn.com:3306/spa_db

# Okta OAuth
OKTA_DOMAIN=sephoraus.okta.com
OKTA_CLIENT_ID=<GET_FROM_OKTA_ADMIN>
OKTA_CLIENT_SECRET=<GET_FROM_OKTA_ADMIN>
OKTA_REDIRECT_URI=http://localhost:8000/api/auth/okta/callback
OKTA_ISSUER=https://sephoraus.okta.com/oauth2/default

# Jira
JIRA_SERVER=https://jira.sephora.com
JIRA_EMAIL=saikarthik.mannava@sephora.com
JIRA_API_TOKEN=<GENERATE_NEW_TOKEN>

# GitHub
GITHUB_TOKEN=YOUR_GITHUB_PAT_HERE
GITHUB_ORG=Sephora-US-MarTechData

# Security
SECRET_KEY=sephora-spa-secret-key-change-in-production-2024
ACCESS_TOKEN_EXPIRE_MINUTES=480

# CORS
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
```

### Run Backend
```bash
cd backend
python3 -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### Run Frontend
```bash
cd frontend
npm install
npm run dev
```

Access at: http://localhost:5173

### Docker Deployment
```bash
# Backend
docker build -t spa-backend ./backend
docker run -p 8000:8000 --env-file backend/.env spa-backend

# Frontend
docker build -t spa-frontend ./frontend
docker run -p 80:80 spa-frontend
```

## 🏢 Kubernetes Deployment (Sephora Infrastructure)

### Repositories Created
- **Backend**: personalization-services-spa-sephora-personal-assistant-app
- **Frontend**: personalization-services-spa-sephora-personal-assistant-fe-app
- **Backend Config**: personalization-services-spa-sephora-personal-assistant-config
- **Frontend Config**: personalization-services-spa-sephora-personal-assistant-fe-config

### DNS Endpoint
**Dev**: `spa-sephora-personal-assistant-eus1-dev1.lower.internal.sephora.com` (10.187.105.24)

### K8s Merge Requests
- Apps MR: https://github.com/Sephora-US-SharedServices/k8s-helm-apps-lower/pull/5545
- System MR: https://github.com/Sephora-US-SharedServices/k8s-helm-system-lower/pull/4065

### Next Steps for K8s
1. Update `OKTA_REDIRECT_URI` for production:
   ```
   https://spa-sephora-personal-assistant-eus1-dev1.lower.internal.sephora.com/api/auth/okta/callback
   ```

2. Configure secrets in K8s:
   - `JIRA_API_TOKEN`
   - `GITHUB_TOKEN`
   - `OKTA_CLIENT_SECRET`
   - `DATABASE_URL`

3. Review and merge K8s MRs

4. Configure Cosmos DB serviceCreationNotificationList for BU: PERSONALIZATION

## 📊 Your Data Structure

### Marvels Team
- **Team Lead**: Sai Karthik Mannava (you)
- **Project**: PDE - Personalization Digital Experiences
- **Members**: Suneel Kumar (Consultant), 3 other developers
- **Current Sprint**: 2026.06 (7 days remaining)
- **Velocity**: 81 points average

### Sample Tickets (from your actual work)
- **PDE-1302**: [Preview] Enhance DP-CMS in preview env to fetch future dated promos
  - Status: Open → Assigned to Suneel Kumar
  - Estimate: 8 points
  - Due: Feb 27, 2026
  - Labels: P13N-MARVELS

### Upcoming Releases
- **Digital 2026.06** (March 15) - 75% complete
  - NBO Enhancements
  - Recommendation Engine V2
  - A/B Testing Framework

## 🔧 API Documentation
Once running, visit:
- **Swagger UI**: http://localhost:8000/api/docs
- **ReDoc**: http://localhost:8000/api/redoc

## 🎨 Frontend Features (To Be Built)
1. Personal Dashboard with Marvels team metrics
2. Retrospective Board (Kanban-style feedback collection)
3. Sprint Planning view
4. Team velocity charts
5. Okta "Sign in with Sephora" button
6. User settings for API tokens

## 📞 Support
For issues or questions:
- GitHub Issues: [repository URL]
- Team Lead: Sai Karthik Mannava
- Built with: Claude Code (Anthropic)

---

**Generated**: March 11, 2026
**Version**: 1.0.0
**Built for**: Sephora Personalization Team (Marvels)
