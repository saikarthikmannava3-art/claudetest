# How to Get Your Confluence API Token

**Good news**: No IT admin access required! You can create this yourself in 2 minutes.

---

## Step-by-Step Instructions

### Step 1: Go to Atlassian Account Settings

Click this link (will open in new tab):

**https://id.atlassian.com/manage-profile/security/api-tokens**

Sign in with your Sephora account if prompted.

---

### Step 2: Create API Token

1. Click the blue button: **"Create API token"**

2. Give it a label (name):
   - **Label**: `SPA - Confluence Integration`

3. Click **"Create"**

4. **IMMEDIATELY COPY THE TOKEN** - It looks like:
   ```
   ATATT3xFfGF0abcdefghijklmnopqrstuvwxyz123456789...
   ```

⚠️ **IMPORTANT**: Save this token somewhere safe! You won't see it again.

---

### Step 3: Paste It Into SPA

**Option A: Via UI (Recommended)**
1. Go to: http://localhost:5173/confluence/config
2. Email is already filled: `saikarthik.mannava@sephora.com`
3. Paste your API token
4. Click **"Test Connection"**
5. Select which Confluence spaces to sync
6. Done!

**Option B: Via File**
Edit `/backend/.env.confluence`:
```bash
CONFLUENCE_API_TOKEN=ATATT3xFfGF0abcdefghijklmnopqrstuvwxyz123456789...
```

---

## What You'll Get

Once connected:

### 1. **Meeting Notes from Confluence** 📝
- Auto-import meeting notes from Confluence pages
- Link to sprint planning docs
- Search across all your spaces

### 2. **Documentation Search** 🔍
- Search all Confluence pages from SPA
- Quick links to your team's documentation
- Recent pages you've edited

### 3. **Auto-Create Pages** ✨
- Create Confluence pages directly from SPA
- Meeting notes automatically published
- Link sprint goals to Confluence docs

### 4. **Team Knowledge Base** 📚
- Access team runbooks
- Link incident postmortems to Confluence
- Share workflow documentation

---

## Confluence Spaces to Sync

You'll be asked which spaces to sync. Common ones:

- **Your team's space** (e.g., "Engineering", "Platform", "Mobile")
- **Your personal space**
- **Project spaces** (e.g., "Black Friday 2026")
- **Documentation** (e.g., "Runbooks", "Architecture")

You can select multiple spaces!

---

## Security Notes

✅ **Safe**:
- Same process as Jira API token
- Only works with your Sephora email
- You can revoke anytime at the same URL
- Read/write only your accessible pages

⚠️ **Important**:
- Never commit `.env.confluence` to git
- Regenerate if token is exposed
- Token has same permissions as your account

---

## Troubleshooting

### "Token doesn't work"
- Make sure you copied the entire token (very long string)
- Check for extra spaces at beginning/end
- Try creating a new token

### "Can't access certain spaces"
- You can only sync spaces you have access to
- Ask space admin to grant you access

### "Rate limited"
- Confluence has API limits
- SPA caches results to minimize calls
- Limits reset hourly

---

## Next Steps

1. Create your token: https://id.atlassian.com/manage-profile/security/api-tokens
2. Copy the token
3. Go to: http://localhost:5173/confluence/config
4. Paste and test
5. Select spaces to sync
6. Start using Confluence integration!

---

**Estimated Time**: 2 minutes
**Difficulty**: Easy (just copy/paste)
**Admin Access Required**: No! ✅

**Ready?** Go to: https://id.atlassian.com/manage-profile/security/api-tokens
