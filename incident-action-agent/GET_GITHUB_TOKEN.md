# How to Get Your GitHub Personal Access Token

**Easy!** No admin access needed. Takes 1 minute.

---

## Step-by-Step Instructions

### Step 1: Go to GitHub Token Settings

Click this link (will open in new tab):

**https://github.com/settings/tokens?type=beta**

Sign in with your GitHub account if needed.

---

### Step 2: Generate New Token

1. Click **"Generate new token"** → **"Generate new token (classic)"**

2. **Note (Name)**: `SPA - GitHub Integration`

3. **Select Scopes** (check these boxes):
   - ✅ `repo` - Full control of private repositories
   - ✅ `read:org` - Read org and team membership
   - ✅ `read:user` - Read user profile data
   - ✅ `read:project` - Read access to projects

4. **Expiration**: 90 days (or custom)

5. Click **"Generate token"**

6. **IMMEDIATELY COPY THE TOKEN** - Looks like:
   ```
   ghp_abcdefghijklmnopqrstuvwxyz123456789ABC
   ```

⚠️ **IMPORTANT**: Save this token! You won't see it again.

---

## Alternative: Fine-Grained Tokens (Recommended)

For better security, use fine-grained tokens:

1. Go to: https://github.com/settings/tokens?type=beta
2. Click **"Generate new token"**
3. **Token name**: `SPA Integration`
4. **Resource owner**: Select `sephora` organization
5. **Repository access**: Select repositories you want to track
6. **Permissions**:
   - Contents: Read-only
   - Metadata: Read-only
   - Pull requests: Read-only
   - Issues: Read-only
7. Click **"Generate token"**

---

### Step 3: Paste It Into SPA

**Option A: Via UI (Recommended)**
1. Go to: http://localhost:5173/github/config
2. Paste your token
3. Click **"Test Connection"**
4. Select repos to track
5. Done!

**Option B: Via File**
Edit `/backend/.env.github`:
```bash
GITHUB_TOKEN=ghp_abcdefghijklmnopqrstuvwxyz123456789ABC
```

---

## What You'll Get

Once connected:

### 1. **Pull Request Tracking** 📊
- See all PRs assigned to you
- Track review requests
- PR merge statistics

### 2. **Code Reviews** 👀
- Outstanding code reviews
- Review response time metrics
- Link to Manager Dashboard

### 3. **Commit Activity** 💻
- Your commit history
- Team commit activity
- Link commits to Jira tickets

### 4. **Repository Stats** 📈
- Active branches
- Recent deployments
- Code quality metrics

### 5. **Jira Integration** 🔗
- Auto-link commits to Jira tickets (via commit messages)
- Track PR status in Jira
- Deployment tracking

---

## Sephora Repos to Track

Common Sephora repositories:
- Mobile apps
- E-commerce platform
- Analytics services
- Microservices

You'll select which repos to sync during setup.

---

## Security Notes

✅ **Safe**:
- Same as Jira/Confluence tokens
- Only works with your GitHub account
- Read-only access
- Can revoke anytime

⚠️ **Important**:
- Never commit `.env.github` to git
- Regenerate if exposed
- Use fine-grained tokens for better security

---

## Troubleshooting

### "Token doesn't work"
- Make sure you selected the right scopes
- Try classic token if fine-grained fails
- Check token hasn't expired

### "Can't access sephora org"
- Make sure you're a member of sephora org
- Use fine-grained token with sephora as resource owner
- Contact org admin if needed

### "Rate limited"
- GitHub has API limits (5000 requests/hour)
- SPA caches results to minimize calls
- Limits reset hourly

---

## Next Steps

1. Create your token: https://github.com/settings/tokens?type=beta
2. Copy the token
3. Go to: http://localhost:5173/github/config
4. Paste and test
5. Select repos to track
6. See your PRs in Manager Dashboard!

---

**Estimated Time**: 1 minute
**Difficulty**: Easy (just copy/paste)
**Admin Access Required**: No! ✅

**Ready?** Go to: https://github.com/settings/tokens?type=beta
