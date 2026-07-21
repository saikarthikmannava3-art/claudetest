# Request for IT Admin: Azure AD App Registration for SPA

**From**: Saikarthik Mannava (saikarthik.mannava@sephora.com)
**Request Type**: Azure AD App Registration
**Purpose**: Personal productivity tool integration with Microsoft Teams/Outlook
**Urgency**: Low (nice to have)

---

## What I Need

I'm building a personal productivity assistant (SPA) that syncs my Teams calendar and meetings. To integrate with Microsoft Graph API, I need an Azure AD app registration.

**Specific Requirements**:

### 1. App Registration Details:
- **Name**: `SPA - Sephora Personal Assistant`
- **Account Type**: Single tenant (Sephora only)
- **Redirect URI**:
  - Platform: `Web`
  - URL: `http://localhost:5173/teams/callback`

### 2. API Permissions Needed:
Under **Microsoft Graph** → **Delegated permissions**:
- ✅ `Calendars.ReadWrite` - Read and write my calendar
- ✅ `OnlineMeetings.ReadWrite` - Create Teams meetings
- ✅ `User.Read` - Read my profile
- ✅ `Mail.Read` - Read my emails (for meeting invites)
- ✅ `Chat.ReadWrite` - Send Teams messages

**Admin consent**: Yes, please grant admin consent for these permissions

### 3. Credentials I Need:
After creating the app registration, I need these 3 values:

1. **Application (client) ID** - From Overview page
2. **Directory (tenant) ID** - From Overview page
3. **Client Secret** - Create in "Certificates & secrets" → New client secret
   - Description: `SPA Integration Secret`
   - Expires: 24 months

---

## Why I Need This

**Use Case**:
- Sync my Outlook/Teams calendar into my personal dashboard
- Auto-create meeting notes
- Get reminders before sprint planning meetings
- Track 1-on-1s with my team

**Security**:
- OAuth 2.0 standard authentication
- Only works with my Sephora email
- Runs locally on my machine (localhost)
- No external servers or third-party access

**Scope**:
- Only affects my personal account
- No access to other users' data
- Read/write only my own calendar and meetings

---

## Alternative Option

If creating a custom app registration is not allowed due to security policy, are there any pre-approved enterprise apps for calendar integration I could use instead?

---

## Contact

**Name**: Saikarthik Mannava
**Email**: saikarthik.mannava@sephora.com
**Team**: [Your team name]
**Manager**: [Your manager's name if needed]

---

## Technical Details (For IT Admin)

**Redirect URI**: `http://localhost:5173/teams/callback`
**Grant Type**: Authorization Code Flow
**Token Endpoint**: `https://login.microsoftonline.com/{tenant-id}/oauth2/v2.0/token`
**Auth Endpoint**: `https://login.microsoftonline.com/{tenant-id}/oauth2/v2.0/authorize`

**Scopes**: `Calendars.ReadWrite OnlineMeetings.ReadWrite User.Read Mail.Read Chat.ReadWrite`

**Reference Documentation**:
- https://learn.microsoft.com/en-us/graph/auth-v2-user
- https://learn.microsoft.com/en-us/azure/active-directory/develop/quickstart-register-app

---

Thank you!
