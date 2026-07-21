# Sephora Jira Integration Setup Guide

## What We Need to Connect to https://jira.sephora.com/

### 1. Authentication Credentials

#### Option A: API Token (Recommended)
**What we need from you:**
- **Jira Email**: Your Sephora email (e.g., karthik.menon@sephora.com)
- **API Token**: Generate from https://id.atlassian.com/manage-profile/security/api-tokens
- **Base URL**: https://jira.sephora.com

**How to get the API token:**
1. Go to https://id.atlassian.com/manage-profile/security/api-tokens
2. Click "Create API token"
3. Name it "SPA Integration"
4. Copy the token (you won't see it again!)
5. Paste into SPA configuration page

#### Option B: OAuth 2.0 (More Secure, Enterprise)
**What we need:**
- OAuth Client ID
- OAuth Client Secret
- Redirect URI: `https://spa.sephora.com/api/auth/jira/callback`

---

### 2. Project Information

**Which Jira projects should SPA sync?**

Based on the demo tickets, we'll need:
- **SEP** - Sephora Platform
- **MOBILE** - Sephora Mobile
- **WEB** - Sephora Web
- **ANALYTICS** - Sephora Analytics
- **ML** - Sephora ML
- **QA** - Sephora QA

**Question**: Are there other projects we should track?

---

### 3. Custom Fields (Sephora-Specific)

Jira instances often have custom fields. We need to know:

**Standard Fields (we already support):**
- Summary
- Description
- Status
- Priority
- Assignee
- Reporter
- Created Date
- Updated Date
- Labels

**Custom Fields (please provide field IDs):**
- Business Impact (custom field ID: ?)
- Affected Service (custom field ID: ?)
- Incident Severity (custom field ID: ?)
- Customer Impact (custom field ID: ?)
- Revenue Impact (custom field ID: ?)
- Team (custom field ID: ?)

**How to find custom field IDs:**
1. Go to any Jira ticket
2. Click "..." menu → View in JSON
3. Look for `customfield_xxxxx` entries
4. Share the field name → field ID mapping

---

### 4. Workflow Mappings

**Sephora's Jira Statuses:**

We need to map Sephora's actual workflow statuses to SPA's workflow templates.

**Standard Jira statuses:**
- To Do
- In Progress
- In Review
- Done

**Does Sephora use custom statuses?** (e.g., "Waiting for Approval", "Testing", "Blocked")

---

### 5. Team/User Mapping

**Team Structure:**

For auto-assignment to work, we need to know:

| Service/Component | Team | Lead | On-Call Rotation |
|-------------------|------|------|------------------|
| Platform/Infrastructure | Platform Team | Karthik Menon | ? |
| Mobile (iOS/Android) | Mobile Team | Sarah Chen | ? |
| Web Frontend | Frontend Team | ? | ? |
| Backend APIs | Backend Team | ? | ? |
| Analytics/Data | Analytics Team | Mike Johnson | ? |
| QA/Testing | QA Team | Emily Davis | ? |
| ML/Recommendations | ML Team | David Park | ? |

**Questions:**
1. Who are the team leads for each area?
2. Do you use PagerDuty or similar for on-call rotations?
3. Any other teams we should know about?

---

### 6. Webhook Configuration (Real-Time Updates)

For real-time sync, we need to set up webhooks in Jira.

**Webhook URL**: `https://spa.sephora.com/api/webhooks/jira`

**Events to subscribe to:**
- Issue Created
- Issue Updated
- Issue Deleted
- Issue Transitioned (status changed)
- Issue Assigned
- Comment Added

**How to set up:**
1. Jira Admin → System → Webhooks
2. Create webhook
3. URL: `https://spa.sephora.com/api/webhooks/jira`
4. Select events above
5. Save

---

### 7. Permissions & Access

**What SPA needs permission to do:**

**Read Access:**
- ✅ View all issues in tracked projects
- ✅ View comments
- ✅ View attachments
- ✅ View workflow transitions
- ✅ View users/assignees

**Write Access:**
- ⬜ Create issues (for workflow templates)
- ⬜ Update issue status
- ⬜ Add comments
- ⬜ Assign issues
- ⬜ Add labels

**Question**: Which write permissions are you comfortable granting?

---

## Implementation Checklist

### Phase 1: Read-Only Integration (Week 1)
- [ ] Get Jira API token from admin
- [ ] Configure base URL (jira.sephora.com)
- [ ] Test connection
- [ ] Fetch projects list
- [ ] Sync existing tickets
- [ ] Map custom fields
- [ ] Display in SPA

### Phase 2: Workflow Linking (Week 2)
- [ ] Map ticket labels to workflow templates
- [ ] Auto-detect workflow type (promo, bug, release, etc.)
- [ ] Show linked workflows in Jira page
- [ ] Filter tickets by workflow

### Phase 3: Real-Time Sync (Week 3)
- [ ] Set up webhooks in Jira
- [ ] Handle webhook events
- [ ] Real-time updates in SPA
- [ ] Sync status changes

### Phase 4: Auto-Assignment (Week 4)
- [ ] Configure team ownership mapping
- [ ] Implement auto-assignment logic
- [ ] Test with sample tickets
- [ ] Enable for all workflows

### Phase 5: Write Access (Week 5)
- [ ] Enable ticket creation from SPA
- [ ] Enable status updates
- [ ] Enable commenting
- [ ] Enable auto-labeling

---

## Quick Start: 5-Minute Setup

**Minimum to get started:**

1. **Jira API Token** (from admin)
2. **Email address** (your Sephora email)
3. **Project keys** (which projects to sync)

That's it! We can start syncing tickets immediately.

**Later we can add:**
- Custom field mappings
- Team assignments
- Webhooks
- Write permissions

---

## Configuration Page UI

I'll create a configuration page where you can:

1. **Enter Jira credentials**
   - Base URL: jira.sephora.com (pre-filled)
   - Email: [input]
   - API Token: [password input]
   - Test Connection: [button]

2. **Select projects to sync**
   - [x] SEP - Sephora Platform
   - [x] MOBILE - Sephora Mobile
   - [x] WEB - Sephora Web
   - [ ] ANALYTICS - Sephora Analytics
   - [ ] ML - Machine Learning
   - [ ] QA - Quality Assurance
   - [ ] OTHER - Other projects

3. **Map custom fields** (optional)
   - Business Impact → customfield_10001
   - Team → customfield_10002
   - [Add more...]

4. **Configure team ownership** (optional)
   - Platform → Karthik Menon
   - Mobile → Sarah Chen
   - QA → Emily Davis
   - [Add more...]

5. **Test & Save**
   - [Test Connection] → ✅ Connected successfully
   - [Save Configuration]

---

## Security & Privacy

**How we handle credentials:**
- API tokens encrypted at rest (AES-256)
- Stored in secure environment variables
- Never logged or displayed
- Automatic token rotation (optional)

**What data we store:**
- Ticket metadata (key, summary, status, etc.)
- Comments (for AI context)
- Attachments (links only, not files)
- User names (for assignment)

**What we DON'T store:**
- API tokens (except encrypted)
- Full ticket descriptions (if sensitive)
- Personal data (unless needed for assignment)

---

## API Endpoints We'll Use

### Read Operations:
```
GET /rest/api/3/project - List projects
GET /rest/api/3/search - Search issues (JQL)
GET /rest/api/3/issue/{issueKey} - Get issue details
GET /rest/api/3/issue/{issueKey}/comment - Get comments
GET /rest/api/3/issue/{issueKey}/transitions - Get workflow transitions
GET /rest/api/3/myself - Get current user info
```

### Write Operations (if enabled):
```
POST /rest/api/3/issue - Create issue
PUT /rest/api/3/issue/{issueKey} - Update issue
POST /rest/api/3/issue/{issueKey}/transitions - Transition status
POST /rest/api/3/issue/{issueKey}/comment - Add comment
POST /rest/api/3/issue/{issueKey}/assignee - Assign user
```

---

## Example JQL Queries We'll Use

**All open tickets in Sephora projects:**
```jql
project IN (SEP, MOBILE, WEB, ANALYTICS, ML, QA)
AND status NOT IN (Done, Closed, Resolved)
ORDER BY priority DESC, updated DESC
```

**Critical incidents (P0):**
```jql
project IN (SEP, MOBILE, WEB)
AND priority = "P0"
AND status NOT IN (Done, Resolved)
ORDER BY created DESC
```

**Promo launch tickets:**
```jql
labels IN ("promo-launch", "black-friday", "sale")
AND created >= -30d
ORDER BY created DESC
```

**Bugs assigned to me:**
```jql
assignee = currentUser()
AND type = Bug
AND status NOT IN (Done, Resolved)
ORDER BY priority DESC
```

---

## Testing Plan

### Test Cases:

1. **Connection Test**
   - Enter credentials
   - Click "Test Connection"
   - Verify: ✅ Connected to jira.sephora.com

2. **Project Sync**
   - Fetch all projects
   - Verify: Shows SEP, MOBILE, WEB, etc.

3. **Ticket Sync**
   - Sync last 100 tickets
   - Verify: Displays in /jira page
   - Check: Correct status, priority, assignee

4. **Custom Fields**
   - Fetch ticket with custom fields
   - Verify: Business impact shows correctly

5. **Workflow Linking**
   - Ticket with "promo-launch" label
   - Verify: Auto-links to "Promo Launch" template

6. **Real-Time Updates**
   - Change ticket status in Jira
   - Verify: Updates in SPA within 5 seconds

7. **Auto-Assignment**
   - Create ticket with "platform" label
   - Verify: Auto-assigns to Karthik

---

## Troubleshooting

### Common Issues:

**"Authentication failed"**
- ❌ Wrong API token
- ❌ Wrong email address
- ✅ Regenerate API token
- ✅ Check email matches Jira account

**"Forbidden - insufficient permissions"**
- ❌ API token doesn't have project access
- ✅ Check project permissions in Jira
- ✅ Contact Jira admin to grant access

**"Custom field not found"**
- ❌ Wrong custom field ID
- ✅ Verify field ID in Jira JSON view
- ✅ Update mapping in SPA config

**"Webhook not triggering"**
- ❌ Webhook URL incorrect
- ❌ Firewall blocking requests
- ✅ Check webhook logs in Jira
- ✅ Verify SPA API is accessible

---

## Next Steps

**What I need from you:**

1. **Immediate** (to make demo work):
   - [ ] Jira email address
   - [ ] API token (or approval to create one)
   - [ ] List of project keys to sync

2. **This Week** (to enhance integration):
   - [ ] Custom field mappings
   - [ ] Team ownership structure
   - [ ] On-call rotation info

3. **Next Week** (for real-time sync):
   - [ ] Webhook configuration access
   - [ ] Write permission approval

4. **Optional** (for advanced features):
   - [ ] OAuth setup (more secure)
   - [ ] SSO integration
   - [ ] Auto-assignment rules

---

## Cost & Rate Limits

**Jira Cloud API Limits:**
- Free: 60 requests/minute
- Standard: 200 requests/minute
- Premium: 400 requests/minute

**SPA's API usage:**
- Initial sync: ~50 requests (one-time)
- Polling: 1 request/minute (when webhooks not available)
- Webhooks: 0 requests (real-time push)

**Recommendation**: Use webhooks to stay well under rate limits.

---

## Questions for Sephora Team

1. **Access**: Can we get a service account for the integration? (vs personal API token)
2. **Projects**: Which projects beyond SEP, MOBILE, WEB should we sync?
3. **Custom Fields**: What custom fields does Sephora use?
4. **Workflows**: Does Sephora have custom workflow statuses?
5. **Teams**: Can you share the team structure and ownership?
6. **Webhooks**: Can we set up webhooks for real-time updates?
7. **Write Access**: Should SPA be able to create/update tickets?
8. **Security**: Any compliance requirements (SOC2, HIPAA, etc.)?

---

**Ready to integrate! Just provide the credentials and I'll build the connection.** 🚀
