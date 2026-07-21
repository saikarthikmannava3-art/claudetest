# Lower Environment Connection Guide

## Overview
This guide outlines all the information and credentials needed to connect SPA (Sephora Personal Assistant) to your lower environments (dev, qa, preview, staging) for full integration and functionality.

---

## 🔐 Required Connection Information

### 1. **SonarQube Integration**

**Purpose:** Code quality monitoring across all environments

**Information Needed:**
```bash
# For each environment (dev, qa, preview, main)
SONARQUBE_URL_DEV=https://sonarqube-dev.sephora.com
SONARQUBE_URL_QA=https://sonarqube-qa.sephora.com
SONARQUBE_URL_PREVIEW=https://sonarqube-preview.sephora.com
SONARQUBE_URL_MAIN=https://sonarqube.sephora.com

# Authentication tokens (one per environment or shared)
SONARQUBE_TOKEN_DEV=<your-dev-token>
SONARQUBE_TOKEN_QA=<your-qa-token>
SONARQUBE_TOKEN_PREVIEW=<your-preview-token>
SONARQUBE_TOKEN_MAIN=<your-main-token>

# Project keys to monitor (comma-separated)
SONARQUBE_PROJECTS=api-gateway,payment-service,inventory-service,user-service
```

**How to obtain:**
1. Log in to SonarQube for each environment
2. Go to **My Account → Security**
3. Generate a new token with name "SPA Integration"
4. Copy the token (it's only shown once)

---

### 2. **Jira Integration**

**Purpose:** Issue tracking, ticket creation, priority management

**Information Needed:**
```bash
# Jira instance URLs (may be same for all environments)
JIRA_URL=https://jira.sephora.com

# Authentication
JIRA_USERNAME=<your-email@sephora.com>
JIRA_API_TOKEN=<your-api-token>

# Project keys to monitor
JIRA_PROJECTS=TECH,INFRA,ENG,OPS

# Board IDs for different environments
JIRA_BOARD_ID_DEV=123
JIRA_BOARD_ID_QA=124
JIRA_BOARD_ID_PREVIEW=125
JIRA_BOARD_ID_MAIN=126
```

**How to obtain:**
1. Go to https://id.atlassian.com/manage-profile/security/api-tokens
2. Click **Create API token**
3. Name it "SPA Integration"
4. Copy the token and store securely

---

### 3. **GitHub Integration**

**Purpose:** Branch monitoring, README extraction, code comparison

**Information Needed:**
```bash
# GitHub Enterprise or GitHub.com
GITHUB_URL=https://github.com/sephora
# Or for GitHub Enterprise:
GITHUB_URL=https://github.sephora.com

# Personal Access Token (PAT)
GITHUB_TOKEN=<your-personal-access-token>

# Organization/Owner
GITHUB_ORG=sephora

# Repositories to monitor (comma-separated)
GITHUB_REPOS=api-gateway,payment-service,inventory-service,user-service,order-service

# Branches to monitor per environment
GITHUB_BRANCHES_DEV=develop,dev
GITHUB_BRANCHES_QA=qa,test
GITHUB_BRANCHES_PREVIEW=preview,staging
GITHUB_BRANCHES_MAIN=main,master
```

**How to obtain:**
1. Go to GitHub Settings → Developer settings → Personal access tokens
2. Click **Generate new token (classic)**
3. Select scopes:
   - `repo` (Full control of private repositories)
   - `read:org` (Read org data)
   - `read:user` (Read user profile data)
4. Generate and copy the token

---

### 4. **Confluence Integration**

**Purpose:** Documentation sync, README updates, knowledge base

**Information Needed:**
```bash
# Confluence instance URLs per environment
CONFLUENCE_URL_DEV=https://confluence-dev.sephora.com
CONFLUENCE_URL_QA=https://confluence-qa.sephora.com
CONFLUENCE_URL_PREVIEW=https://confluence-preview.sephora.com
CONFLUENCE_URL_MAIN=https://confluence.sephora.com

# Authentication
CONFLUENCE_USERNAME=<your-email@sephora.com>
CONFLUENCE_API_TOKEN=<your-api-token>

# Space keys to sync
CONFLUENCE_SPACE_KEYS=TECH,ENG,OPS

# Parent page IDs for documentation (one per environment)
CONFLUENCE_PARENT_PAGE_ID_DEV=123456
CONFLUENCE_PARENT_PAGE_ID_QA=123457
CONFLUENCE_PARENT_PAGE_ID_PREVIEW=123458
CONFLUENCE_PARENT_PAGE_ID_MAIN=123459
```

**How to obtain:**
1. Go to https://id.atlassian.com/manage-profile/security/api-tokens
2. Create API token (same process as Jira)
3. Find space keys: Confluence → Space Settings → Space details
4. Find parent page IDs: Navigate to page → Click ⋯ → Page Information

---

### 5. **Microsoft Teams Integration**

**Purpose:** Send reminders, scheduled messages, team notifications

**Information Needed:**
```bash
# Incoming Webhook URLs per team/channel
TEAMS_WEBHOOK_URL_GENERAL=https://outlook.office.com/webhook/...
TEAMS_WEBHOOK_URL_ENGINEERING=https://outlook.office.com/webhook/...
TEAMS_WEBHOOK_URL_OPS=https://outlook.office.com/webhook/...

# Bot credentials (for advanced features)
TEAMS_BOT_APP_ID=<your-app-id>
TEAMS_BOT_APP_PASSWORD=<your-app-password>
TEAMS_BOT_TENANT_ID=<your-tenant-id>

# Teams to monitor/post to
TEAMS_CHANNELS=Engineering,Operations,Incidents
```

**How to obtain:**
1. **Incoming Webhooks:**
   - Go to Teams channel → ⋯ → Connectors
   - Search for "Incoming Webhook"
   - Configure and copy webhook URL

2. **Bot credentials:**
   - Register app in Azure Portal
   - Create app registration
   - Copy Application (client) ID, Directory (tenant) ID
   - Generate client secret under Certificates & secrets

---

### 6. **Outlook/Office 365 Integration**

**Purpose:** Calendar sync, email notifications, meeting reminders

**Information Needed:**
```bash
# Microsoft Graph API credentials
OUTLOOK_CLIENT_ID=<your-client-id>
OUTLOOK_CLIENT_SECRET=<your-client-secret>
OUTLOOK_TENANT_ID=<your-tenant-id>

# Redirect URI for OAuth flow
OUTLOOK_REDIRECT_URI=http://localhost:8000/api/auth/outlook/callback

# Scopes needed
OUTLOOK_SCOPES=Calendars.ReadWrite,Mail.Send,User.Read

# User email to sync
OUTLOOK_USER_EMAIL=karthik@sephora.com
```

**How to obtain:**
1. Go to Azure Portal → App registrations
2. Click **New registration**
3. Name: "SPA Outlook Integration"
4. Copy Application (client) ID and Tenant ID
5. Under Certificates & secrets → New client secret
6. Copy the secret value
7. Under API permissions → Add permissions:
   - Microsoft Graph → Delegated permissions
   - Select: Calendars.ReadWrite, Mail.Send, User.Read

---

### 7. **Datadog Integration**

**Purpose:** Monitoring, alerting, performance metrics

**Information Needed:**
```bash
# API and App keys per environment
DATADOG_API_KEY_DEV=<your-dev-api-key>
DATADOG_API_KEY_QA=<your-qa-api-key>
DATADOG_API_KEY_PREVIEW=<your-preview-api-key>
DATADOG_API_KEY_MAIN=<your-main-api-key>

DATADOG_APP_KEY=<your-app-key>

# Datadog site (US, EU, etc.)
DATADOG_SITE=datadoghq.com

# Environment tags
DATADOG_ENV_DEV=dev
DATADOG_ENV_QA=qa
DATADOG_ENV_PREVIEW=preview
DATADOG_ENV_MAIN=production

# Services to monitor
DATADOG_SERVICES=api-gateway,payment-service,inventory-service
```

**How to obtain:**
1. Log in to Datadog
2. Go to **Organization Settings → API Keys**
3. Create API key for each environment
4. Go to **Organization Settings → Application Keys**
5. Create application key named "SPA Integration"

---

### 8. **Grafana Integration**

**Purpose:** Metrics visualization, custom dashboards

**Information Needed:**
```bash
# Grafana URLs per environment
GRAFANA_URL_DEV=https://grafana-dev.sephora.com
GRAFANA_URL_QA=https://grafana-qa.sephora.com
GRAFANA_URL_PREVIEW=https://grafana-preview.sephora.com
GRAFANA_URL_MAIN=https://grafana.sephora.com

# API tokens
GRAFANA_API_TOKEN_DEV=<your-dev-token>
GRAFANA_API_TOKEN_QA=<your-qa-token>
GRAFANA_API_TOKEN_PREVIEW=<your-preview-token>
GRAFANA_API_TOKEN_MAIN=<your-main-token>

# Dashboard UIDs to embed
GRAFANA_DASHBOARD_UIDS=system-health,service-metrics,error-rates
```

**How to obtain:**
1. Log in to Grafana for each environment
2. Go to **Configuration → API Keys**
3. Click **Add API key**
4. Role: Viewer (or Editor if you need write access)
5. Copy the API key

---

### 9. **Prometheus Integration**

**Purpose:** Metrics collection, time-series data

**Information Needed:**
```bash
# Prometheus URLs per environment
PROMETHEUS_URL_DEV=http://prometheus-dev.sephora.com:9090
PROMETHEUS_URL_QA=http://prometheus-qa.sephora.com:9090
PROMETHEUS_URL_PREVIEW=http://prometheus-preview.sephora.com:9090
PROMETHEUS_URL_MAIN=http://prometheus.sephora.com:9090

# Authentication (if basic auth is enabled)
PROMETHEUS_USERNAME=<username>
PROMETHEUS_PASSWORD=<password>

# Metrics to query
PROMETHEUS_METRICS=http_requests_total,error_rate,response_time_seconds
```

**How to obtain:**
1. Contact your DevOps team for Prometheus URLs
2. Ask if authentication is required
3. Obtain credentials if needed

---

### 10. **Slack Integration**

**Purpose:** Team notifications, alerts, bot commands

**Information Needed:**
```bash
# Slack Bot Token
SLACK_BOT_TOKEN=xoxb-your-bot-token

# Slack App Token (for Socket Mode)
SLACK_APP_TOKEN=xapp-your-app-token

# Signing Secret
SLACK_SIGNING_SECRET=<your-signing-secret>

# Channels to post to
SLACK_CHANNELS=engineering,incidents,alerts

# Webhook URLs (alternative to bot)
SLACK_WEBHOOK_URL_INCIDENTS=https://hooks.slack.com/services/...
SLACK_WEBHOOK_URL_ALERTS=https://hooks.slack.com/services/...
```

**How to obtain:**
1. Go to https://api.slack.com/apps
2. Click **Create New App** → From scratch
3. Name: "SPA Integration"
4. Select workspace
5. Under **OAuth & Permissions:**
   - Add scopes: `chat:write`, `channels:read`, `users:read`
   - Install app to workspace
   - Copy **Bot User OAuth Token**
6. Under **Basic Information:**
   - Copy **Signing Secret**
7. For webhooks:
   - Go to channel → Integrations → Add an app
   - Search for "Incoming Webhooks"
   - Copy webhook URL

---

## 🗄️ Database Configuration

### PostgreSQL Databases per Environment

**Information Needed:**
```bash
# Dev environment
DATABASE_URL_DEV=postgresql://user:password@dev-db.sephora.com:5432/spa_dev

# QA environment
DATABASE_URL_QA=postgresql://user:password@qa-db.sephora.com:5432/spa_qa

# Preview/Staging environment
DATABASE_URL_PREVIEW=postgresql://user:password@preview-db.sephora.com:5432/spa_preview

# Production environment
DATABASE_URL_MAIN=postgresql://user:password@prod-db.sephora.com:5432/spa_prod

# Connection pool settings
DATABASE_POOL_SIZE=20
DATABASE_MAX_OVERFLOW=10
DATABASE_POOL_TIMEOUT=30
```

**How to obtain:**
1. Contact your database administrator
2. Request read/write access to databases for each environment
3. Ensure user has permissions for schema creation and migrations

---

## 🔑 Security & Authentication

### Secret Management

**Information Needed:**
```bash
# Secret key for JWT tokens (generate unique per environment)
SECRET_KEY_DEV=<generate-random-256-bit-key>
SECRET_KEY_QA=<generate-random-256-bit-key>
SECRET_KEY_PREVIEW=<generate-random-256-bit-key>
SECRET_KEY_MAIN=<generate-random-256-bit-key>

# Algorithm for JWT
ALGORITHM=HS256

# Token expiration (in minutes)
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7
```

**How to generate secret keys:**
```bash
# Using Python
python -c "import secrets; print(secrets.token_urlsafe(32))"

# Using OpenSSL
openssl rand -base64 32

# Using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

---

## 🌐 Network & Infrastructure

### VPN / Network Access

**Information Needed:**
1. **VPN credentials** to access internal Sephora services
2. **Firewall rules** to allow SPA backend to connect to:
   - SonarQube instances
   - Jira
   - Confluence
   - Internal databases
   - Prometheus/Grafana
3. **IP whitelisting** for:
   - GitHub webhooks
   - Datadog
   - External services

**What to request:**
```
Please whitelist the following IP for SPA backend:
- Production: <your-prod-ip>
- Preview: <your-preview-ip>
- QA: <your-qa-ip>
- Dev: <your-dev-ip>

Access needed to:
- SonarQube (ports 9000, 443)
- Jira/Confluence (port 443)
- PostgreSQL (port 5432)
- Prometheus (port 9090)
- Grafana (port 3000)
```

---

## 📋 Configuration Checklist

Use this checklist to track what you've configured:

### Core Integrations
- [ ] SonarQube (dev, qa, preview, main)
- [ ] Jira
- [ ] GitHub
- [ ] Confluence (all environments)

### Communication
- [ ] Microsoft Teams webhooks
- [ ] Microsoft Teams bot
- [ ] Outlook/Office 365
- [ ] Slack

### Monitoring
- [ ] Datadog (all environments)
- [ ] Grafana (all environments)
- [ ] Prometheus (all environments)

### Infrastructure
- [ ] PostgreSQL databases (all environments)
- [ ] VPN access configured
- [ ] Firewall rules in place
- [ ] IP whitelisting done

### Security
- [ ] Secret keys generated
- [ ] API tokens created
- [ ] OAuth apps registered
- [ ] Credentials stored securely

---

## 🚀 Quick Start Commands

### 1. Test SonarQube Connection
```bash
curl -u <SONARQUBE_TOKEN>: https://sonarqube.sephora.com/api/system/health
```

### 2. Test Jira Connection
```bash
curl -u <JIRA_USERNAME>:<JIRA_API_TOKEN> \
  https://jira.sephora.com/rest/api/2/myself
```

### 3. Test GitHub Connection
```bash
curl -H "Authorization: token <GITHUB_TOKEN>" \
  https://api.github.com/user
```

### 4. Test Confluence Connection
```bash
curl -u <CONFLUENCE_USERNAME>:<CONFLUENCE_API_TOKEN> \
  https://confluence.sephora.com/rest/api/space
```

### 5. Test Datadog Connection
```bash
curl -X GET "https://api.datadoghq.com/api/v1/validate" \
  -H "DD-API-KEY: <DATADOG_API_KEY>"
```

---

## 📁 Environment File Template

Create a `.env` file for each environment:

```bash
# ===============================
# SPA - Environment Configuration
# ===============================

# Environment
NODE_ENV=development  # or production, qa, preview
ENVIRONMENT=dev       # dev, qa, preview, main

# Backend
BACKEND_URL=http://localhost:8000
FRONTEND_URL=http://localhost:5173

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/spa_dev
DATABASE_POOL_SIZE=20

# Security
SECRET_KEY=<your-secret-key>
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# SonarQube
SONARQUBE_URL=https://sonarqube-dev.sephora.com
SONARQUBE_TOKEN=<your-token>
SONARQUBE_PROJECTS=api-gateway,payment-service

# Jira
JIRA_URL=https://jira.sephora.com
JIRA_USERNAME=<your-email>
JIRA_API_TOKEN=<your-token>
JIRA_PROJECTS=TECH,INFRA

# GitHub
GITHUB_URL=https://github.com/sephora
GITHUB_TOKEN=<your-token>
GITHUB_ORG=sephora
GITHUB_REPOS=api-gateway,payment-service

# Confluence
CONFLUENCE_URL=https://confluence-dev.sephora.com
CONFLUENCE_USERNAME=<your-email>
CONFLUENCE_API_TOKEN=<your-token>
CONFLUENCE_SPACE_KEYS=TECH,ENG

# Microsoft Teams
TEAMS_WEBHOOK_URL=<your-webhook>
TEAMS_BOT_TOKEN=<your-bot-token>

# Outlook
OUTLOOK_CLIENT_ID=<your-client-id>
OUTLOOK_CLIENT_SECRET=<your-client-secret>
OUTLOOK_TENANT_ID=<your-tenant-id>

# Datadog
DATADOG_API_KEY=<your-api-key>
DATADOG_APP_KEY=<your-app-key>
DATADOG_SITE=datadoghq.com

# Grafana
GRAFANA_URL=https://grafana-dev.sephora.com
GRAFANA_API_TOKEN=<your-token>

# Prometheus
PROMETHEUS_URL=http://prometheus-dev.sephora.com:9090

# Slack
SLACK_BOT_TOKEN=<your-bot-token>
SLACK_SIGNING_SECRET=<your-secret>
```

---

## 🛠️ Troubleshooting

### Common Issues

1. **"Connection refused" errors**
   - Check VPN connection
   - Verify firewall rules
   - Test with curl commands above

2. **"Unauthorized" errors**
   - Verify API tokens are correct
   - Check token permissions/scopes
   - Ensure tokens haven't expired

3. **"Not found" errors**
   - Verify URLs are correct
   - Check project/space/board IDs
   - Ensure resources exist in environment

4. **Database connection errors**
   - Check DATABASE_URL format
   - Verify database user permissions
   - Test with `psql` command line

---

## 📞 Support Contacts

| System | Contact | Email |
|--------|---------|-------|
| SonarQube | DevOps Team | devops@sephora.com |
| Jira/Confluence | IT Support | it-support@sephora.com |
| GitHub | DevOps Team | devops@sephora.com |
| Microsoft 365 | IT Support | it-support@sephora.com |
| Datadog | SRE Team | sre@sephora.com |
| Grafana/Prometheus | SRE Team | sre@sephora.com |
| Database | DBA Team | dba@sephora.com |
| Network/VPN | Network Team | network@sephora.com |

---

## ✅ Next Steps

1. **Gather all credentials** using this guide
2. **Test each integration** with curl commands
3. **Update .env files** for each environment
4. **Run SPA backend** in each environment
5. **Verify connections** in Configuration page
6. **Monitor logs** for any connection errors
7. **Document any issues** and contact support teams

---

**Made with ❤️ for Sephora Engineering**
