# How to Set Up Microsoft Teams Integration

## Overview
To connect SPA with your Microsoft Teams account, you need to register an Azure AD application and get OAuth credentials.

## Prerequisites
- Sephora email: `saikarthik.mannava@sephora.com` ✅ (already configured)
- Access to Azure Portal (usually IT admin access)
- 10 minutes

---

## Step-by-Step Instructions

### Step 1: Register Azure AD Application

1. Go to: **https://portal.azure.com**
2. Sign in with your Sephora account
3. Search for "Azure Active Directory" in the top search bar
4. Click **"App registrations"** in the left menu
5. Click **"+ New registration"**

### Step 2: Configure App Registration

**Application Name**: `SPA - Sephora Personal Assistant`

**Supported account types**:
- Select: **"Accounts in this organizational directory only (Sephora only - Single tenant)"**

**Redirect URI**:
- Platform: **Web**
- URL: `http://localhost:5173/teams/callback`

Click **"Register"**

### Step 3: Get Your Client ID & Tenant ID

After registration, you'll see the **Overview** page.

Copy these values:
- **Application (client) ID**: This is your `TEAMS_CLIENT_ID`
  - Example: `a1b2c3d4-e5f6-7890-abcd-ef1234567890`
- **Directory (tenant) ID**: This is your `TEAMS_TENANT_ID`
  - Example: `98765432-dcba-0987-6543-210fedcba098`

### Step 4: Create Client Secret

1. In the left menu, click **"Certificates & secrets"**
2. Click **"+ New client secret"**
3. Description: `SPA Integration Secret`
4. Expires: **24 months** (recommended)
5. Click **"Add"**
6. **IMMEDIATELY COPY THE SECRET VALUE** (you won't see it again!)
   - This is your `TEAMS_CLIENT_SECRET`
   - Example: `xYz~8Q~AbCdEfGhIjKlMnOpQrStUvWxYz1234567`

⚠️ **IMPORTANT**: Save this secret immediately! It will only be shown once.

### Step 5: Configure API Permissions

1. In the left menu, click **"API permissions"**
2. Click **"+ Add a permission"**
3. Select **"Microsoft Graph"**
4. Select **"Delegated permissions"**
5. Add these permissions:
   - ✅ **Calendars.ReadWrite** - Read and write calendars
   - ✅ **OnlineMeetings.ReadWrite** - Create and manage Teams meetings
   - ✅ **User.Read** - Read user profile
   - ✅ **Mail.Read** - Read emails (for meeting invites)
   - ✅ **Chat.ReadWrite** - Send Teams messages

6. Click **"Add permissions"**
7. Click **"Grant admin consent for Sephora"** (requires admin)
   - If you don't have admin access, ask your IT admin to grant consent

### Step 6: Enable Public Client (Optional but Recommended)

1. In the left menu, click **"Authentication"**
2. Scroll to **"Advanced settings"**
3. Under **"Allow public client flows"**: Select **Yes**
4. Click **"Save"**

---

## Step 7: Add Credentials to SPA

Once you have all three values:
- Client ID
- Client Secret
- Tenant ID

You can add them in two ways:

### Option A: Via UI (Recommended)
1. Go to: http://localhost:5173/teams/config
2. Email is already filled: `saikarthik.mannava@sephora.com`
3. Paste your Client ID, Secret, and Tenant ID
4. Click **"Connect to Teams"**
5. You'll be redirected to Microsoft login
6. Grant permissions
7. Done! Calendar will sync automatically

### Option B: Via .env File
Edit `/backend/.env.teams`:
```bash
TEAMS_CLIENT_ID=a1b2c3d4-e5f6-7890-abcd-ef1234567890
TEAMS_CLIENT_SECRET=xYz~8Q~AbCdEfGhIjKlMnOpQrStUvWxYz1234567
TEAMS_TENANT_ID=98765432-dcba-0987-6543-210fedcba098
```

---

## What You'll Get

Once connected:

### 1. **Calendar Sync** 📅
- All your Outlook/Teams meetings in SPA
- Auto-update when meetings change
- Meeting details, attendees, links

### 2. **Auto Meeting Notes** 📝
- Create meeting notes with one click
- Pre-filled with agenda from invite
- Link to sprint planning
- Action items tracking

### 3. **Teams Meeting Creation** 🎥
- Create Teams meetings from SPA
- Auto-add attendees
- Generate meeting links
- Set recurring meetings

### 4. **Sprint Meeting Automation** 🚀
- Auto-create sprint planning meetings
- Send reminders before planning
- Link meetings to sprint calendar
- Attendance tracking

### 5. **Smart Reminders** 🔔
- Meeting starting in 15 min
- Prep time before important meetings
- Follow-up on action items
- Unread meeting invites

---

## Troubleshooting

### "Admin consent required"
- Ask your IT admin to approve the app
- Share this URL: `https://portal.azure.com/#blade/Microsoft_AAD_IAM/ActiveDirectoryMenuBlade/RegisteredApps`
- They need to click "Grant admin consent"

### "Redirect URI mismatch"
- Make sure redirect URI is exactly: `http://localhost:5173/teams/callback`
- Check for trailing slashes (should NOT have one)

### "Invalid client secret"
- Secret expires after 24 months
- Create a new one in Azure Portal
- Update in SPA config

### "Permission denied"
- Make sure all 5 permissions are granted
- Admin consent must be given
- Try signing out and back in

---

## Security Notes

✅ **Safe**:
- OAuth 2.0 is industry standard
- No passwords stored
- Only works with your Sephora email
- Tokens expire and refresh automatically

⚠️ **Important**:
- Never commit `.env.teams` to git
- Regenerate secrets if exposed
- Only grant access on trusted devices

---

## Next Steps

After setup:
1. Test connection at `/teams/config`
2. View synced meetings at `/meetings`
3. Create your first Teams meeting from SPA
4. Enable auto-notes for sprint planning meetings

---

## Need Help?

**Azure AD Issues**: Contact Sephora IT Support
**SPA Integration Issues**: Check logs at `/config` page
**Permission Issues**: Verify all 5 Graph API permissions are granted

---

**Estimated Setup Time**: 10 minutes
**Technical Difficulty**: Easy (just copy/paste credentials)
**Admin Access Required**: Yes (for permission consent)
