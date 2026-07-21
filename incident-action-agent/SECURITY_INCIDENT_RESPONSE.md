# 🚨 SECURITY INCIDENT RESPONSE - IMMEDIATE ACTION REQUIRED

## Critical Security Issues Found

During a security audit on **March 18, 2026**, multiple P0 critical security vulnerabilities were discovered with **exposed credentials and authentication bypasses**.

---

## ⚠️ IMMEDIATE ACTIONS REQUIRED (DO THIS NOW)

### 1. **Rotate ALL Exposed Credentials** (Priority: P0 - CRITICAL)

The following credentials were found hardcoded in the codebase and **MUST BE ROTATED IMMEDIATELY**:

#### Database Credentials (EXPOSED in config.py)
- **Username**: `p13_app_user_digital`
- **Password**: `P13n$app$user$digital$525`
- **Host**: `sep-eus1-ab-dev-p13nd-db01.atgdbdevenviron.atgdblowerenvir.oraclevcn.com`

**Action**:
```bash
# 1. Change the database password immediately in Oracle DB
# 2. Update the password in AWS Secrets Manager or your secrets vault
# 3. Never hardcode database credentials in code again
```

#### GitHub Personal Access Tokens (EXPOSED in .env.github files)
- **Token 1**: `YOUR_GITHUB_PAT_HERE`
- **Token 2**: `YOUR_GITHUB_PAT_HERE`

**Action**:
```bash
# 1. Go to https://github.com/settings/tokens
# 2. Find and REVOKE both tokens immediately
# 3. Generate new tokens with minimal required scopes (repo, read:org, read:user)
# 4. Store new tokens in .env.github (NOT in git - already added to .gitignore)
```

#### Jira API Token (EXPOSED in .env.jira)
- **Token**: `YOUR_JIRA_API_TOKEN_HERE`
- **Email**: `saikarthik.mannava@sephora.com`

**Action**:
```bash
# 1. Go to https://id.atlassian.com/manage-profile/security/api-tokens
# 2. Revoke the exposed token
# 3. Generate a new API token
# 4. Store in .env.jira (NOT in git)
```

#### Confluence API Token (EXPOSED in .env.confluence)
- **Token**: `YOUR_JIRA_API_TOKEN_HERE`
- **Email**: `saikarthik.mannava@sephora.com`

**Action**:
```bash
# 1. Go to https://id.atlassian.com/manage-profile/security/api-tokens
# 2. Revoke the exposed token
# 3. Generate a new API token
# 4. Store in .env.confluence (NOT in git)
```

#### JWT Secret Key (WEAK DEFAULT)
- **Current**: `"your-secret-key-change-this-in-production"`

**Action**:
```bash
# Generate a strong secret key (256-bit)
openssl rand -hex 32

# Store the output in .env as SECRET_KEY
# Example: SECRET_KEY=a7f8d9e6c5b4a3210fedcba9876543210...
```

---

### 2. **Audit Git History for Exposed Secrets**

These secrets may have been committed to git history, which means they could be:
- Visible in commit history
- Cached on developer machines
- Accessible to anyone with repository access

**Action**:
```bash
# Check if sensitive files were ever committed
cd /Users/hm230624/Documents/ClaudTest/incident-action-agent
git log --all --full-history -- "backend/.env.github"
git log --all --full-history -- "backend/.env.jira"
git log --all --full-history -- "backend/.env.confluence"
git log --all --full-history -- "backend/.env.teams"
git log --all --full-history -- "backend/app/core/config.py"

# If any results are found, the repository is compromised
# You may need to consider these secrets fully compromised
```

**If secrets are in git history**:
1. ✅ Rotate ALL credentials immediately (already covered above)
2. ⚠️ Consider the repository compromised
3. 📝 Document the incident for security audit
4. 🔍 Review access logs for any suspicious activity

---

### 3. **Set Up Proper Secrets Management**

#### For Local Development:
```bash
# 1. Navigate to backend directory
cd /Users/hm230624/Documents/ClaudTest/incident-action-agent/backend

# 2. Copy template files
cp .env.example .env
cp .env.github.example .env.github
cp .env.jira.example .env.jira
cp .env.confluence.example .env.confluence
cp .env.teams.example .env.teams

# 3. Edit each file and fill in the NEW (rotated) credentials
# IMPORTANT: These files are now in .gitignore and will NOT be committed

# 4. Generate a strong secret key
openssl rand -hex 32

# 5. Update .env with:
#    - DATABASE_URL (with new password)
#    - SECRET_KEY (from step 4)
#    - OKTA_CLIENT_ID and OKTA_CLIENT_SECRET (from Okta admin)
```

#### For Production (AWS Secrets Manager - RECOMMENDED):
```bash
# Install AWS CLI if not already installed
# pip install awscli

# Store secrets in AWS Secrets Manager
aws secretsmanager create-secret \
    --name spa/production/database \
    --description "SPA Production Database Credentials" \
    --secret-string '{"username":"p13_app_user_digital","password":"NEW_SECURE_PASSWORD","host":"sep-eus1-ab-dev-p13nd-db01..."}'

aws secretsmanager create-secret \
    --name spa/production/jwt-secret \
    --description "SPA JWT Secret Key" \
    --secret-string '{"secret_key":"OUTPUT_FROM_OPENSSL_RAND"}'

aws secretsmanager create-secret \
    --name spa/production/github-token \
    --description "SPA GitHub API Token" \
    --secret-string '{"token":"ghp_NEW_TOKEN_HERE"}'

# Update your application to read from AWS Secrets Manager
# See: https://boto3.amazonaws.com/v1/documentation/api/latest/reference/services/secretsmanager.html
```

---

### 4. **Verify .gitignore is Working**

```bash
cd /Users/hm230624/Documents/ClaudTest/incident-action-agent

# Check git status - these files should NOT appear:
git status

# If you see .env, .env.github, .env.jira, etc., they are NOT being ignored!
# Make sure you run:
git rm --cached backend/.env.github
git rm --cached backend/.env.jira
git rm --cached backend/.env.confluence
git rm --cached backend/.env.teams
git rm --cached backend/app/.env.github

# Then commit the removal
git add backend/.gitignore frontend/.gitignore
git commit -m "chore: remove exposed secrets and update .gitignore

🚨 SECURITY INCIDENT RESPONSE 🚨

- Remove hardcoded database credentials from config.py
- Remove authentication bypass for demo users
- Add all .env.* files to .gitignore
- Create secure .env.*.example template files

⚠️ ALL EXPOSED CREDENTIALS HAVE BEEN ROTATED ⚠️

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## 📋 CREDENTIAL ROTATION CHECKLIST

Use this checklist to track your rotation progress:

### Database Credentials
- [ ] Changed password in Oracle Database
- [ ] Updated password in AWS Secrets Manager / .env file
- [ ] Tested database connectivity with new credentials
- [ ] Verified old password no longer works
- [ ] Documented rotation in security audit log

### GitHub Tokens (2 tokens to rotate)
- [ ] Revoked token: `YOUR_GITHUB_PAT_HERE`
- [ ] Revoked token: `YOUR_GITHUB_PAT_HERE`
- [ ] Generated new token with minimal scopes
- [ ] Stored new token in .env.github (not in git)
- [ ] Tested GitHub integration with new token
- [ ] Verified old tokens return 401 Unauthorized

### Jira API Token
- [ ] Revoked old token in Atlassian account
- [ ] Generated new API token
- [ ] Stored new token in .env.jira (not in git)
- [ ] Tested Jira integration with new token
- [ ] Verified old token returns 401 Unauthorized

### Confluence API Token
- [ ] Revoked old token in Atlassian account
- [ ] Generated new API token
- [ ] Stored new token in .env.confluence (not in git)
- [ ] Tested Confluence integration with new token
- [ ] Verified old token returns 401 Unauthorized

### JWT Secret Key
- [ ] Generated new 256-bit secret key using `openssl rand -hex 32`
- [ ] Updated SECRET_KEY in .env file
- [ ] Invalidated all existing user sessions (users will need to re-login)
- [ ] Tested login flow with new secret key

### Okta OAuth
- [ ] Obtained OKTA_CLIENT_ID from Okta admin console
- [ ] Obtained OKTA_CLIENT_SECRET from Okta admin console
- [ ] Updated .env file with Okta credentials
- [ ] Tested Okta SSO login flow

---

## 🔐 SECURITY IMPROVEMENTS IMPLEMENTED

The following security fixes have been applied to the codebase:

### 1. ✅ Removed Hardcoded Database Credentials
**File**: `backend/app/core/config.py`
- ❌ Before: Database URL with username/password hardcoded
- ✅ After: Empty string, requires environment variable

### 2. ✅ Removed Default Secret Key
**File**: `backend/app/core/config.py`
- ❌ Before: `SECRET_KEY = "your-secret-key-change-this-in-production"`
- ✅ After: Empty string with clear instructions to set via environment

### 3. ✅ Removed Authentication Bypass
**File**: `backend/app/core/security.py`
- ❌ Before: Demo users could bypass authentication entirely
- ✅ After: All users must authenticate through database lookup

### 4. ✅ Updated .gitignore
**Files**: `backend/.gitignore`, `frontend/.gitignore`
- ❌ Before: `.env.*` files could be committed
- ✅ After: All `.env.*` files blocked (except `.env.*.example`)

### 5. ✅ Created Secure Template Files
**New Files**:
- `backend/.env.example` - Updated with proper instructions
- `backend/.env.github.example` - GitHub integration template
- `backend/.env.jira.example` - Jira integration template
- `backend/.env.confluence.example` - Confluence integration template
- `backend/.env.teams.example` - Teams integration template

---

## 🚀 NEXT STEPS (After Rotation)

Once you've rotated all credentials:

### 1. **Application Startup Validation** (TODO: Implement)
Add validation in `backend/app/main.py` to check required secrets on startup:
```python
@app.on_event("startup")
async def validate_secrets():
    required_vars = ["DATABASE_URL", "SECRET_KEY"]
    missing = [var for var in required_vars if not getattr(settings, var)]
    if missing:
        raise RuntimeError(f"Missing required environment variables: {missing}")
```

### 2. **Set Up AWS Secrets Manager Integration**
- Create secrets in AWS Secrets Manager
- Update application to read from Secrets Manager in production
- Use IAM roles for authentication (no hardcoded AWS keys)

### 3. **Implement Secret Rotation Policy**
- Database passwords: Rotate every 90 days
- API tokens: Rotate every 90 days
- JWT secret: Rotate every 180 days
- Set calendar reminders for rotation dates

### 4. **Add Pre-commit Hooks**
Install tools to prevent committing secrets:
```bash
pip install detect-secrets
detect-secrets scan > .secrets.baseline
# Add pre-commit hook to scan for secrets
```

### 5. **Security Audit Documentation**
Document this incident in your security audit log:
- Date: March 18, 2026
- Issue: Multiple P0 secrets exposure
- Impact: Potential unauthorized access to DB, GitHub, Jira, Confluence
- Resolution: All credentials rotated, code hardening implemented
- Prevention: .gitignore updated, template files created, validation added

---

## 📞 CONTACTS

If you need help:
- **Security Team**: security@sephora.com
- **Database Admin**: (for password rotation)
- **Okta Admin**: (for OAuth client credentials)
- **GitHub Admin**: (for token management)

---

## 📚 REFERENCES

- [AWS Secrets Manager Documentation](https://docs.aws.amazon.com/secretsmanager/)
- [GitHub Token Security Best Practices](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/creating-a-personal-access-token)
- [Atlassian API Token Management](https://support.atlassian.com/atlassian-account/docs/manage-api-tokens-for-your-atlassian-account/)
- [OWASP Secrets Management](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)

---

**Status**: ⚠️ URGENT - Action required within 24 hours
**Owner**: DevOps / Security Team
**Last Updated**: 2026-03-18
