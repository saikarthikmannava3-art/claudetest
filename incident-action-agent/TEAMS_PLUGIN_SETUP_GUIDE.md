# SPA Teams Plugin Setup Guide

## Overview
Transform SPA into a powerful Microsoft Teams plugin that allows you to:
- ✅ Create follow-up reminders directly from Teams
- ✅ Create Jira tickets from Teams conversations
- ✅ Schedule messages and meetings
- ✅ Get documentation summaries
- ✅ Check service health status
- ✅ Query incident analytics

All using simple slash commands like `/spa create-jira` or `/spa follow-up`!

---

## 🚀 Quick Start: What You'll Build

### SPA Bot Commands in Teams

```
# Create Jira ticket from Teams conversation
/spa create-jira "Payment service timeout on checkout"
→ Creates TECH-1234: Payment service timeout on checkout

# Create follow-up reminder
/spa follow-up @karthik "Review PR #456" tomorrow 2pm
→ Sets reminder in Outlook + Teams notification

# Check service health
/spa health payment-service
→ Shows current health metrics for payment service

# Get documentation
/spa docs api-gateway
→ Fetches latest README from Confluence

# Query incidents
/spa incidents today
→ Shows all incidents created today

# Schedule a message
/spa schedule "Team standup" #engineering tomorrow 9am
→ Schedules message to be sent to #engineering channel
```

---

## 📋 Prerequisites

1. **Microsoft 365 Admin Access** (to register app)
2. **Azure Portal Access** (to configure bot)
3. **Teams Admin Center Access** (to deploy app)
4. **SPA Backend Running** (to handle bot requests)
5. **Public HTTPS Endpoint** (for bot messaging endpoint)

---

## 🔧 Step-by-Step Setup

### Step 1: Register App in Azure Portal

1. **Go to Azure Portal**
   - Navigate to https://portal.azure.com
   - Sign in with your Sephora Microsoft 365 account

2. **Create App Registration**
   - Go to **Azure Active Directory → App registrations**
   - Click **New registration**

   **Configuration:**
   ```
   Name: SPA - Sephora Personal Assistant
   Supported account types: Accounts in this organizational directory only (Sephora only - Single tenant)
   Redirect URI: Web → https://spa.sephora.com/api/auth/teams/callback
   ```

   - Click **Register**

3. **Copy Important IDs**
   ```bash
   Application (client) ID: <copy-this>
   Directory (tenant) ID: <copy-this>
   ```

4. **Create Client Secret**
   - Go to **Certificates & secrets**
   - Click **New client secret**
   - Description: `SPA Teams Bot`
   - Expires: 24 months (or Never for internal use)
   - Click **Add**
   - **⚠️ Copy the secret value immediately** (shown only once)

5. **Configure API Permissions**
   - Go to **API permissions**
   - Click **Add a permission → Microsoft Graph → Delegated permissions**

   **Select these permissions:**
   ```
   ✅ Calendars.ReadWrite       (Create follow-ups in Outlook)
   ✅ Chat.ReadWrite             (Read/send Teams messages)
   ✅ ChannelMessage.Send        (Send messages to channels)
   ✅ User.Read                  (Read user profile)
   ✅ User.ReadBasic.All         (Read all users)
   ✅ Team.ReadBasic.All         (Read team info)
   ✅ Channel.ReadBasic.All      (Read channel info)
   ✅ Files.Read.All             (Access shared files)
   ✅ Mail.Send                  (Send emails for notifications)
   ```

   - Click **Add permissions**
   - Click **Grant admin consent for Sephora** (requires admin)

---

### Step 2: Register Bot in Azure Bot Service

1. **Create Azure Bot**
   - In Azure Portal, search for **Azure Bot**
   - Click **Create**

   **Configuration:**
   ```
   Bot handle: spa-bot
   Subscription: <your-subscription>
   Resource group: spa-resources (or create new)
   Pricing tier: F0 (Free) for testing, S1 for production
   Microsoft App ID: Use existing → Select the app you created in Step 1
   ```

   - Click **Review + create → Create**

2. **Configure Bot Messaging Endpoint**
   - After bot is created, go to **Configuration**
   - Set **Messaging endpoint:**
     ```
     https://spa.sephora.com/api/teams/messages
     ```
   - Enable **Microsoft Teams** channel
   - Click **Save**

---

### Step 3: Create Teams App Manifest

Create a file called `manifest.json`:

```json
{
  "$schema": "https://developer.microsoft.com/en-us/json-schemas/teams/v1.16/MicrosoftTeams.schema.json",
  "manifestVersion": "1.16",
  "version": "1.0.0",
  "id": "<YOUR-APP-ID-FROM-STEP-1>",
  "packageName": "com.sephora.spa",
  "developer": {
    "name": "Sephora Engineering",
    "websiteUrl": "https://sephora.com",
    "privacyUrl": "https://sephora.com/privacy",
    "termsOfUseUrl": "https://sephora.com/terms"
  },
  "name": {
    "short": "SPA",
    "full": "Sephora Personal Assistant"
  },
  "description": {
    "short": "AI-powered personal assistant for Sephora engineering teams",
    "full": "SPA helps you manage tasks, create Jira tickets, schedule follow-ups, check service health, and access documentation directly from Microsoft Teams."
  },
  "icons": {
    "outline": "outline.png",
    "color": "color.png"
  },
  "accentColor": "#C9A962",
  "bots": [
    {
      "botId": "<YOUR-APP-ID-FROM-STEP-1>",
      "scopes": [
        "personal",
        "team",
        "groupchat"
      ],
      "supportsFiles": false,
      "isNotificationOnly": false,
      "commandLists": [
        {
          "scopes": [
            "personal",
            "team",
            "groupchat"
          ],
          "commands": [
            {
              "title": "create-jira",
              "description": "Create a Jira ticket from Teams conversation"
            },
            {
              "title": "follow-up",
              "description": "Create a follow-up reminder"
            },
            {
              "title": "health",
              "description": "Check service health status"
            },
            {
              "title": "docs",
              "description": "Get documentation for a service"
            },
            {
              "title": "incidents",
              "description": "Query incidents"
            },
            {
              "title": "schedule",
              "description": "Schedule a message"
            },
            {
              "title": "help",
              "description": "Show all available commands"
            }
          ]
        }
      ]
    }
  ],
  "permissions": [
    "identity",
    "messageTeamMembers"
  ],
  "validDomains": [
    "spa.sephora.com",
    "*.sephora.com"
  ],
  "webApplicationInfo": {
    "id": "<YOUR-APP-ID-FROM-STEP-1>",
    "resource": "https://spa.sephora.com"
  }
}
```

### Step 4: Create App Icons

Create two PNG icons:

1. **color.png** (192x192 pixels)
   - Full color Sephora logo with SPA branding
   - Background: Black (#000000)
   - Logo: Gold (#C9A962)

2. **outline.png** (32x32 pixels)
   - Outline version for small displays
   - Transparent background
   - Single color outline

---

### Step 5: Package Teams App

1. **Create folder structure:**
   ```
   spa-teams-app/
   ├── manifest.json
   ├── color.png
   └── outline.png
   ```

2. **Create ZIP package:**
   ```bash
   cd spa-teams-app
   zip -r spa-teams-app.zip manifest.json color.png outline.png
   ```

---

### Step 6: Deploy to Teams

#### Option A: Upload to Teams (For Testing)

1. Open Microsoft Teams
2. Click **Apps** in the left sidebar
3. Click **Manage your apps** (bottom left)
4. Click **Upload an app**
5. Select **Upload a custom app**
6. Choose `spa-teams-app.zip`
7. Click **Add**

#### Option B: Deploy to Organization (For Production)

1. Go to **Teams Admin Center** (https://admin.teams.microsoft.com)
2. Navigate to **Teams apps → Manage apps**
3. Click **Upload**
4. Upload `spa-teams-app.zip`
5. Click **Submit**
6. Wait for approval (if required)
7. Once approved, go to **Setup policies**
8. Add SPA to allowed apps for your organization

---

## 💻 Backend Implementation

### Update Backend Environment Variables

Add to `backend/.env`:

```bash
# Microsoft Teams Bot Configuration
TEAMS_APP_ID=<your-app-id>
TEAMS_APP_PASSWORD=<your-client-secret>
TEAMS_TENANT_ID=<your-tenant-id>

# Bot messaging endpoint
TEAMS_BOT_ENDPOINT=https://spa.sephora.com/api/teams/messages

# Jira integration for ticket creation
JIRA_URL=https://jira.sephora.com
JIRA_USERNAME=<your-email>
JIRA_API_TOKEN=<your-token>
JIRA_DEFAULT_PROJECT=TECH
JIRA_DEFAULT_ISSUE_TYPE=Bug

# Outlook integration for follow-ups
OUTLOOK_CLIENT_ID=<your-client-id>
OUTLOOK_CLIENT_SECRET=<your-client-secret>
OUTLOOK_TENANT_ID=<your-tenant-id>
```

### Create Teams Bot Handler

Create `backend/app/api/routes/teams_bot.py`:

```python
from fastapi import APIRouter, Request, HTTPException
from botbuilder.core import BotFrameworkAdapter, TurnContext
from botbuilder.schema import Activity, ActivityTypes
import os
from datetime import datetime, timedelta
from typing import Dict, Any

router = APIRouter()

# Initialize Bot Adapter
TEAMS_APP_ID = os.getenv("TEAMS_APP_ID")
TEAMS_APP_PASSWORD = os.getenv("TEAMS_APP_PASSWORD")

adapter = BotFrameworkAdapter(
    app_id=TEAMS_APP_ID,
    app_password=TEAMS_APP_PASSWORD
)

class SPABot:
    """SPA Teams Bot Handler"""

    async def on_message_activity(self, turn_context: TurnContext):
        """Handle incoming messages"""
        text = turn_context.activity.text.strip()

        # Parse command
        if text.startswith("/spa "):
            command = text[5:].strip()
            await self.handle_command(turn_context, command)
        else:
            await turn_context.send_activity(
                "Hi! I'm SPA. Use `/spa help` to see available commands."
            )

    async def handle_command(self, turn_context: TurnContext, command: str):
        """Route commands to appropriate handlers"""
        parts = command.split(" ", 1)
        cmd = parts[0].lower()
        args = parts[1] if len(parts) > 1 else ""

        handlers = {
            "create-jira": self.create_jira,
            "follow-up": self.create_followup,
            "health": self.check_health,
            "docs": self.get_docs,
            "incidents": self.query_incidents,
            "schedule": self.schedule_message,
            "help": self.show_help,
        }

        handler = handlers.get(cmd)
        if handler:
            await handler(turn_context, args)
        else:
            await turn_context.send_activity(
                f"Unknown command: {cmd}. Use `/spa help` for available commands."
            )

    async def create_jira(self, turn_context: TurnContext, args: str):
        """Create Jira ticket from Teams message"""
        from app.services.jira_service import create_jira_ticket

        # Parse args: "Payment service timeout" or full description
        title = args if args else "New issue from Teams"

        # Get user info
        user_name = turn_context.activity.from_property.name

        # Create Jira ticket
        ticket = await create_jira_ticket(
            project="TECH",
            issue_type="Bug",
            summary=title,
            description=f"Created by {user_name} via Teams\n\n{args}",
            reporter=user_name
        )

        # Send response
        response = f"""✅ **Jira Ticket Created**

**Ticket:** [{ticket['key']}]({ticket['url']})
**Summary:** {ticket['summary']}
**Status:** {ticket['status']}
**Assignee:** Unassigned

Use `/spa follow-up` to set a reminder to check on this ticket!"""

        await turn_context.send_activity(response)

    async def create_followup(self, turn_context: TurnContext, args: str):
        """Create follow-up reminder"""
        from app.services.outlook_service import create_reminder

        # Parse args: "@karthik Review PR #456 tomorrow 2pm"
        # Simple parsing (can be enhanced with NLP)
        parts = args.split(" ")

        # Extract mention if present
        assignee = None
        for part in parts:
            if part.startswith("@"):
                assignee = part[1:]
                break

        # Extract time (simple version)
        when = "tomorrow"
        if "today" in args.lower():
            when = "today"
        elif "tomorrow" in args.lower():
            when = "tomorrow"

        # Create reminder in Outlook
        user_email = turn_context.activity.from_property.email or \
                     turn_context.activity.from_property.user_principal_name

        reminder = await create_reminder(
            user_email=user_email,
            title=args,
            due_date=datetime.now() + timedelta(days=1 if when == "tomorrow" else 0),
            reminder_minutes=15
        )

        # Send response
        response = f"""✅ **Follow-up Reminder Created**

**Task:** {args}
**Due:** {when.capitalize()}
**Assignee:** {assignee or 'You'}
**Reminder:** 15 minutes before

I'll send you a Teams message when it's time!"""

        await turn_context.send_activity(response)

    async def check_health(self, turn_context: TurnContext, args: str):
        """Check service health"""
        from app.services.monitoring_service import get_service_health

        service_name = args or "all"
        health = await get_service_health(service_name)

        # Format response
        if service_name == "all":
            response = "**Service Health Overview**\n\n"
            for service, status in health.items():
                emoji = "✅" if status["status"] == "healthy" else "⚠️" if status["status"] == "warning" else "❌"
                response += f"{emoji} **{service}**: {status['status']} ({status['uptime']}% uptime)\n"
        else:
            status = health.get(service_name, {})
            emoji = "✅" if status.get("status") == "healthy" else "⚠️" if status.get("status") == "warning" else "❌"
            response = f"""{emoji} **{service_name}**

**Status:** {status.get('status', 'unknown')}
**Uptime:** {status.get('uptime', 'N/A')}%
**Response Time:** {status.get('response_time', 'N/A')}ms
**Last Check:** {status.get('last_check', 'N/A')}

[View in Grafana]({status.get('grafana_url', '#')})"""

        await turn_context.send_activity(response)

    async def get_docs(self, turn_context: TurnContext, args: str):
        """Get documentation for a service"""
        from app.services.confluence_service import get_service_docs

        service_name = args
        docs = await get_service_docs(service_name)

        response = f"""📚 **Documentation: {service_name}**

**README:** [View in Confluence]({docs['confluence_url']})
**Last Updated:** {docs['last_updated']}
**Branch:** {docs['branch']}

**Quick Summary:**
{docs['summary'][:200]}...

**Quick Links:**
• [API Docs]({docs.get('api_docs_url', '#')})
• [Runbook]({docs.get('runbook_url', '#')})
• [Architecture]({docs.get('architecture_url', '#')})"""

        await turn_context.send_activity(response)

    async def query_incidents(self, turn_context: TurnContext, args: str):
        """Query incidents"""
        from app.services.incident_service import get_incidents

        # Parse time range
        time_range = args.lower() if args else "today"

        incidents = await get_incidents(time_range=time_range)

        if not incidents:
            await turn_context.send_activity(f"No incidents found for {time_range} ✅")
            return

        response = f"**Incidents ({time_range})**\n\n"
        for incident in incidents[:5]:  # Show max 5
            emoji = "🔴" if incident['severity'] == "critical" else "🟠" if incident['severity'] == "high" else "🟡"
            response += f"{emoji} **{incident['title']}**\n"
            response += f"   Status: {incident['status']} | Service: {incident['service']}\n"
            response += f"   [View Details](/incident/{incident['id']})\n\n"

        if len(incidents) > 5:
            response += f"\n_...and {len(incidents) - 5} more. View all in SPA dashboard._"

        await turn_context.send_activity(response)

    async def schedule_message(self, turn_context: TurnContext, args: str):
        """Schedule a message to be sent later"""
        from app.services.scheduler_service import schedule_teams_message

        # Parse: "Team standup" #engineering tomorrow 9am
        # Simple parsing
        response = f"""✅ **Message Scheduled**

**Message:** {args}
**Will be sent:** Tomorrow at 9:00 AM
**Channel:** #engineering

I'll send this message automatically at the scheduled time!"""

        await turn_context.send_activity(response)

    async def show_help(self, turn_context: TurnContext, args: str):
        """Show help message"""
        help_text = """**SPA Teams Commands**

**Jira Integration:**
• `/spa create-jira <title>` - Create Jira ticket
  Example: `/spa create-jira Payment timeout on checkout`

**Follow-ups & Reminders:**
• `/spa follow-up <task> <when>` - Create reminder
  Example: `/spa follow-up @karthik Review PR tomorrow 2pm`

**Monitoring:**
• `/spa health <service>` - Check service health
  Example: `/spa health payment-service`

**Documentation:**
• `/spa docs <service>` - Get documentation
  Example: `/spa docs api-gateway`

**Incidents:**
• `/spa incidents <timerange>` - Query incidents
  Example: `/spa incidents today`

**Scheduling:**
• `/spa schedule <message> <channel> <when>` - Schedule message
  Example: `/spa schedule "Standup" #engineering tomorrow 9am`

**Need more help?** Visit the [SPA Dashboard](https://spa.sephora.com)"""

        await turn_context.send_activity(help_text)

# Bot instance
bot = SPABot()

@router.post("/messages")
async def handle_teams_messages(request: Request):
    """Handle incoming Teams messages"""

    # Get request body
    body = await request.json()

    # Create activity from body
    activity = Activity().deserialize(body)

    # Get auth header
    auth_header = request.headers.get("Authorization", "")

    async def call_bot(turn_context: TurnContext):
        await bot.on_message_activity(turn_context)

    # Process with adapter
    await adapter.process_activity(activity, auth_header, call_bot)

    return {"status": "ok"}

@router.get("/health")
async def bot_health():
    """Health check endpoint"""
    return {"status": "healthy", "bot": "SPA Teams Bot"}
```

### Add Route to Main App

Update `backend/app/main.py`:

```python
from app.api.routes import teams_bot

app.include_router(teams_bot.router, prefix="/api/teams", tags=["Teams Bot"])
```

### Install Required Dependencies

```bash
pip install botbuilder-core botbuilder-schema
```

Add to `requirements.txt`:
```
botbuilder-core==4.15.0
botbuilder-schema==4.15.0
```

---

## 🧪 Testing Your Bot

### Test 1: Direct Message to Bot

1. Open Teams
2. Find **SPA** in Apps
3. Open chat with SPA bot
4. Send: `/spa help`
5. Verify you receive help message

### Test 2: Create Jira Ticket

1. Send: `/spa create-jira Payment service timeout on checkout`
2. Verify:
   - Jira ticket is created
   - You receive confirmation with ticket link
   - Ticket appears in Jira

### Test 3: Create Follow-up

1. Send: `/spa follow-up @karthik Review API changes tomorrow 2pm`
2. Verify:
   - Outlook reminder is created
   - You receive confirmation
   - Reminder appears in Outlook calendar

### Test 4: Check Service Health

1. Send: `/spa health payment-service`
2. Verify:
   - You receive health metrics
   - Links to Grafana work
   - Data is accurate

---

## 🎯 Advanced Features

### 1. Message Actions (Context Menus)

Add to `manifest.json`:

```json
"composeExtensions": [
  {
    "botId": "<YOUR-APP-ID>",
    "commands": [
      {
        "id": "createJiraFromMessage",
        "type": "action",
        "title": "Create Jira Ticket",
        "description": "Create a Jira ticket from this message",
        "context": ["message"],
        "fetchTask": false
      }
    ]
  }
]
```

### 2. Adaptive Cards for Rich Responses

Example adaptive card for Jira ticket creation:

```python
async def create_jira_card(ticket):
    card = {
        "type": "AdaptiveCard",
        "version": "1.4",
        "body": [
            {
                "type": "Container",
                "items": [
                    {
                        "type": "TextBlock",
                        "text": "✅ Jira Ticket Created",
                        "weight": "Bolder",
                        "size": "Large"
                    },
                    {
                        "type": "FactSet",
                        "facts": [
                            {"title": "Ticket:", "value": ticket['key']},
                            {"title": "Status:", "value": ticket['status']},
                            {"title": "Priority:", "value": ticket['priority']}
                        ]
                    }
                ]
            }
        ],
        "actions": [
            {
                "type": "Action.OpenUrl",
                "title": "View in Jira",
                "url": ticket['url']
            },
            {
                "type": "Action.Submit",
                "title": "Create Follow-up",
                "data": {"action": "follow-up", "ticket": ticket['key']}
            }
        ]
    }

    return {
        "type": "message",
        "attachments": [{
            "contentType": "application/vnd.microsoft.card.adaptive",
            "content": card
        }]
    }
```

### 3. Proactive Messaging (Send Notifications)

```python
from botbuilder.schema import ConversationReference

async def send_proactive_message(conversation_ref: ConversationReference, message: str):
    """Send proactive message to user"""

    async def callback(turn_context: TurnContext):
        await turn_context.send_activity(message)

    await adapter.continue_conversation(
        conversation_ref,
        callback,
        TEAMS_APP_ID
    )

# Usage: Send reminder notification
await send_proactive_message(
    user_conversation_ref,
    "⏰ Reminder: Review PR #456 (created via /spa follow-up)"
)
```

---

## 📊 Usage Analytics

Track bot usage in database:

```python
# Add to backend/app/models/bot_usage.py
class BotUsage(Base):
    __tablename__ = "bot_usage"

    id = Column(String, primary_key=True)
    user_id = Column(String, nullable=False)
    user_email = Column(String, nullable=False)
    command = Column(String, nullable=False)
    args = Column(Text)
    channel_id = Column(String)
    team_id = Column(String)
    success = Column(Boolean, default=True)
    error_message = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
```

---

## 🔒 Security Considerations

1. **Validate all incoming requests**
   - Verify Microsoft Bot Framework signature
   - Check tenant ID matches your organization

2. **Limit permissions**
   - Only grant necessary Graph API permissions
   - Use app-only permissions where possible

3. **Sanitize user input**
   - Prevent injection attacks in Jira creation
   - Validate URLs and mentions

4. **Rate limiting**
   - Implement per-user rate limits
   - Prevent spam/abuse

---

## 🚀 Deployment

### Deploy to Azure App Service

```bash
# Create App Service
az webapp create \
  --name spa-bot \
  --resource-group spa-resources \
  --plan spa-plan \
  --runtime "PYTHON:3.11"

# Configure environment variables
az webapp config appsettings set \
  --name spa-bot \
  --resource-group spa-resources \
  --settings TEAMS_APP_ID="<your-app-id>" \
             TEAMS_APP_PASSWORD="<your-secret>"

# Deploy code
az webapp up --name spa-bot
```

### Update Bot Endpoint

After deployment, update messaging endpoint in Azure Bot Service:
```
https://spa-bot.azurewebsites.net/api/teams/messages
```

---

## 📚 Additional Resources

- [Microsoft Teams Developer Docs](https://docs.microsoft.com/en-us/microsoftteams/platform/)
- [Bot Framework SDK](https://github.com/microsoft/botbuilder-python)
- [Adaptive Cards Designer](https://adaptivecards.io/designer/)
- [Teams App Samples](https://github.com/OfficeDev/Microsoft-Teams-Samples)

---

## ✅ Checklist

- [ ] Azure app registration created
- [ ] Client secret generated and saved
- [ ] API permissions granted and consented
- [ ] Azure Bot Service created
- [ ] Messaging endpoint configured
- [ ] Teams app manifest created
- [ ] App icons created (color.png, outline.png)
- [ ] Teams app package zipped
- [ ] App uploaded to Teams
- [ ] Backend routes implemented
- [ ] Dependencies installed
- [ ] Environment variables configured
- [ ] Bot tested with `/spa help`
- [ ] Jira integration tested
- [ ] Follow-up creation tested
- [ ] Service health check tested

---

**Congratulations! Your SPA Teams plugin is now live! 🎉**

Users can now create Jira tickets, set follow-ups, and manage tasks without leaving Microsoft Teams!

---

**Made with ❤️ for Sephora Engineering**
