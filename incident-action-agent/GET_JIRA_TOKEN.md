# How to Get Your Jira API Token

## Quick Steps (2 minutes)

### 1. Go to Atlassian API Tokens Page
**Link**: https://id.atlassian.com/manage-profile/security/api-tokens

### 2. Log in with Your Sephora Email
- Use: `saikarthik.mannava@sephora.com`
- Use your Sephora password

### 3. Create API Token
- Click the blue **"Create API token"** button
- In the dialog:
  - **Label**: `SPA Integration`
  - Click **Create**

### 4. Copy the Token
- ⚠️ **IMPORTANT**: You'll only see the token once!
- Click **Copy**
- Save it somewhere safe (password manager recommended)

### 5. Test in SPA
- Go to: http://localhost:5173/jira/config
- Paste the token in the "API Token" field
- Click **"Test Connection"**
- You should see: ✅ "Connected successfully! Found X projects."

---

## What the Token Looks Like

Format: `ATATT3xFfGF0...` (about 204 characters)

Example (fake): `ATATT3xFfGF0abc123xyz789def456ghi012jkl345mno678pqr901stu234vwx567yza890bcd123efg456hij789klm012nop345qrs678tuv901wxy234zab567cde890fgh123ijk456lmn789opq012rst345uvw678xyz901abc234def567ghi890jkl123mno456pqr789stu012vwx345yza678bcd901efg234`

---

## Security Notes

✅ **Safe to use**: API tokens are safer than passwords
✅ **Scoped**: Only works for Jira API access
✅ **Revocable**: Can delete anytime at the same URL
✅ **Encrypted**: SPA stores it encrypted (AES-256)
❌ **Don't share**: Keep it secret like a password

---

## What Access Does the Token Have?

The token will have the same permissions as your Jira account:

**What SPA will be able to do**:
- ✅ Read issues (tickets)
- ✅ Read projects
- ✅ Read users/assignees
- ✅ Read comments
- ⬜ Create issues (only if you enable in config)
- ⬜ Update issues (only if you enable in config)

**What SPA will NOT be able to do**:
- ❌ Delete anything
- ❌ Change permissions
- ❌ Access other Atlassian products (unless configured)

---

## Troubleshooting

### "Invalid credentials" error
- ✅ Make sure email is correct: `saikarthik.mannava@sephora.com`
- ✅ Make sure you copied the full token (no spaces)
- ✅ Try creating a new token

### "Forbidden" error
- ✅ Check if your account has access to Sephora Jira projects
- ✅ Contact Jira admin if you need project permissions

### "Token expired" error
- ✅ API tokens don't expire unless deleted
- ✅ If deleted, create a new one

---

## After You Have the Token

**Send it to me** or **paste it at** http://localhost:5173/jira/config

I'll immediately:
1. Test connection to https://jira.sephora.com
2. Fetch your real projects (SEP, MOBILE, WEB, etc.)
3. Sync actual tickets
4. Link them to workflow templates
5. Enable real-time sync (optional)

Ready when you are! 🚀
