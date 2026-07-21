# 🎉 How to Use SPA - Sephora Personal Assistant

## Welcome, Karthik!

SPA is your all-in-one assistant for work. Think of it as your personal helper that:
- ✅ Keeps track of your tasks and reminders
- ✅ Monitors your code quality and services
- ✅ Creates Jira tickets and follow-ups
- ✅ Syncs your documentation automatically
- ✅ Works right inside Microsoft Teams!

**No technical knowledge needed. Just point, click, and go!**

---

## 🚀 Quick Start (3 Steps)

### Step 1: Open SPA
```
1. Open your browser
2. Go to: http://localhost:5173 (or your SPA URL)
3. You're in! That's it.
```

### Step 2: Add Your Office Links (One-Time Setup)
```
1. Click "Configuration" in the left menu
2. Paste your office URLs (see below for where to find them)
3. Click "Save"
4. Done! SPA is now connected.
```

### Step 3: Start Using!
```
- Click "Dashboard" to see everything at a glance
- Click any menu item to explore
- That's all there is to it!
```

---

## 📍 Where to Find Your Office Links

### For Configuration Page

Just copy-paste these URLs from your bookmarks or browser:

| What You Need | Where to Find It | Example |
|--------------|------------------|---------|
| **Jira URL** | Open Jira → Copy URL from browser | `https://jira.sephora.com` |
| **Confluence URL** | Open Confluence → Copy URL from browser | `https://confluence.sephora.com` |
| **SonarQube URL** | Open SonarQube → Copy URL from browser | `https://sonarqube.sephora.com` |
| **GitHub URL** | Open GitHub → Copy organization URL | `https://github.com/sephora` |
| **Grafana URL** | Open Grafana → Copy URL from browser | `https://grafana.sephora.com` |
| **Teams Webhook** | Teams channel → ⋯ → Connectors → Copy webhook | `https://outlook.office.com/webhook/...` |

**That's it!** Just paste these URLs in the Configuration page and SPA will handle the rest.

---

## 📱 How to Use Each Page (Super Simple Guide)

### 🏠 **Dashboard** - Your Home Page

**What it does:** Shows everything important in one place.

**How to use:**
1. Open Dashboard
2. See your sprint goals, tasks, and Jira tickets
3. Click any card to see more details
4. Toggle between "Personal" and "Engineering" views at the top

**Tips:**
- Check this page every morning to start your day
- High-priority Jira tickets auto-appear here
- Green = good, Red = needs attention

---

### 📝 **My Notes** - Your Personal Notepad

**What it does:** Save notes, ideas, and reminders.

**How to use:**
1. Click "+ New Note"
2. Type your note
3. Add tags (like #meeting, #idea, #todo)
4. Click "Save"

**Tips:**
- Use tags to organize notes
- Click the star ⭐ to favorite important notes
- Search notes using the search bar

---

### 📅 **Meetings** - Your Calendar

**What it does:** Shows your meetings from Outlook.

**How to use:**
1. View today's meetings
2. Click a meeting to see details
3. Join Teams meeting directly from here

**Tips:**
- Syncs with your Outlook calendar automatically
- See upcoming meetings for the week
- No need to open Outlook separately

---

### ✅ **Tasks & Todos** - Your Task List

**What it does:** Manage all your tasks in one place.

**How to use:**
1. Click "+ Add Task"
2. Enter task name
3. Set priority (High, Medium, Low)
4. Click "Save"

**Tips:**
- Tasks with Jira links show the Jira icon
- Mark tasks as done by clicking the checkbox
- Sort by priority, due date, or status

---

### 🔔 **Reminders** - Never Forget Anything

**What it does:** Set reminders for yourself or send scheduled Teams messages.

**How to use:**

**Personal Reminder:**
1. Click "Personal Reminders" tab
2. Click "+ New Reminder"
3. Enter what to remind you about
4. Pick date and time
5. Save

**Teams Reminder:**
1. Click "Teams Reminders" tab
2. Click "+ Schedule Message"
3. Write your message
4. Pick channel and time
5. Save (message will be sent automatically!)

**Tips:**
- Use AI to clean up your message before sending
- Set follow-ups for meetings
- SPA will notify you in Teams at the right time

---

### 🔗 **Quick Links** - Your Bookmarks

**What it does:** Save frequently used links.

**How to use:**
1. Click "+ Add Link"
2. Paste URL
3. Give it a name
4. Pick a category
5. Save

**Tips:**
- Organize by category (Tools, Documentation, etc.)
- One-click access to any link
- Share links with your team

---

### 🚨 **Active Issues** - Monitor Incidents

**What it does:** Shows all active incidents and issues.

**How to use:**
1. View list of all incidents
2. Click an incident to see details
3. Update status or add notes
4. Close when resolved

**Tips:**
- Color-coded by severity (Red = Critical, Yellow = Warning)
- Filter by service, status, or date
- Auto-syncs with Jira

---

### 🎯 **Code Quality** - Check Your Code Health

**What it does:** Shows SonarQube metrics for all your services.

**How to use:**
1. See overall health at the top
2. Select services to monitor (checkboxes)
3. View bugs, vulnerabilities, code smells
4. Click "Update Logs" or "Create Alert" for each service

**Tips:**
- Green = Excellent, Yellow = Needs attention
- Multi-select multiple services to compare
- Quick actions: Update logs, Create Jira ticket, Update README

---

### 🔍 **Code Review** - Compare Environments

**What it does:** Compare code between dev, qa, preview, and main branches.

**How to use:**
1. Select two environments to compare
2. View differences
3. See AI suggestions for improvements
4. Review security, performance, and quality tips

**Tips:**
- AI will suggest code improvements automatically
- Color-coded by severity (Red = High priority)
- Click to see detailed suggestions

---

### 📚 **Documentation Intelligence** (NEW!)

**What it does:** Analytics dashboard for all your documentation.

**How to use:**
1. View key metrics at the top (coverage, sync status, etc.)
2. Scroll down to see charts
3. Search for specific services
4. Click "Sync Now" to update documentation

**Tips:**
- Shows which docs are stale (need updating)
- "Recommended Actions" at bottom tells you what to do
- One-click to view in Confluence

---

### 🤖 **AI Assistant** - Your Daily Helper (NEW!)

**What it does:** Chat with AI to get things done faster.

**How to use:**
1. Click "AI Assistant" in left menu
2. Type your question or request in the chat
3. AI will respond with helpful information and actions
4. Click suggested buttons to do things instantly

**What you can ask:**
- "What's my schedule today?"
- "Create a task to review PR"
- "Check payment-service health"
- "Show me today's incidents"
- "Create a Jira ticket for bug fix"
- "Set a reminder for tomorrow"

**Quick Actions:**
- Click the colored pills at top for instant shortcuts
- Task, Reminder, Jira, Health, Docs, Summary

**Tips:**
- AI remembers your conversation
- Click "New Chat" to start fresh
- Suggestions appear below each response
- Action buttons let you confirm actions quickly

---

### ⚙️ **Configuration** - One-Time Setup

**What it does:** Connect SPA to your office tools.

**How to use:**
1. Paste your URLs (see table above)
2. Click "Test Connection" for each
3. When green checkmark appears, click "Save"
4. Done!

**What to add:**
- ✅ Jira URL
- ✅ Confluence URL
- ✅ SonarQube URL
- ✅ GitHub Organization URL
- ✅ Grafana URL
- ✅ Teams Webhook URL

**That's all you need!** SPA will handle authentication and connections automatically.

---

## 💬 Using SPA in Microsoft Teams

### Quick Commands (Type in Teams):

```
/spa help
→ Shows all available commands

/spa create-jira "Fix payment bug"
→ Creates a Jira ticket instantly

/spa follow-up @karthik "Review PR" tomorrow 2pm
→ Sets a reminder

/spa health payment-service
→ Checks if service is healthy

/spa docs api-gateway
→ Gets documentation

/spa incidents today
→ Shows today's incidents
```

### How to Set Up Teams Integration:

**Super Simple Version:**
1. Ask your IT admin to install "SPA" app in Teams
2. Once installed, find SPA in Teams Apps
3. Click "Add"
4. Start chatting with SPA!

**That's it!** No coding, no complex setup.

---

## 🎨 Understanding the UI

### Colors Mean Things:

| Color | Meaning | Example |
|-------|---------|---------|
| 🟢 Green | Good / Healthy / Success | "Service is running well" |
| 🟡 Yellow/Orange | Warning / Needs Attention | "Documentation is 5 days old" |
| 🔴 Red | Critical / Error / Urgent | "Service is down" |
| ⚫ Gold | Important / Featured | "Primary action button" |
| ⚪ Gray | Normal / Neutral | "Regular information" |

### Icons Mean Things:

| Icon | Meaning |
|------|---------|
| ✅ Checkmark | Completed / Success |
| ⚠️ Triangle | Warning |
| ❌ X | Error / Failed |
| 🔄 Refresh | Sync / Update |
| 📝 Note | Documentation |
| 🎯 Target | Goal / Objective |
| ⏰ Clock | Reminder / Time |
| 🔗 Link | External link |

---

## ⚡ Pro Tips for Power Users

### 1. **Use Keyboard Shortcuts**
- `Ctrl + K` = Quick search (coming soon)
- Click menu items directly instead of scrolling

### 2. **Set Up Morning Routine**
Open SPA every morning and check:
1. Dashboard → See what needs attention today
2. Tasks → Review your todos
3. Reminders → Check upcoming follow-ups
4. Active Issues → See if any critical incidents

Takes 2 minutes, keeps you organized all day!

### 3. **Auto-Sync Everything**
SPA syncs automatically every:
- **15 minutes** = Jira tickets
- **30 minutes** = Documentation
- **5 minutes** = Service health
- **Real-time** = Teams messages

You don't need to click "Refresh" - it happens automatically!

### 4. **Use Teams Integration for Quick Actions**
Instead of opening SPA in browser:
- Create Jira ticket → `/spa create-jira "title"`
- Set reminder → `/spa follow-up "task" tomorrow`
- Check health → `/spa health service-name`

Super fast!

---

## 🆘 Troubleshooting (If Something Doesn't Work)

### Problem: "Configuration page shows red X"
**Solution:**
- Check the URL you entered (should not have "/" at the end)
- Ask IT if you have access to that tool
- Try clicking "Test Connection" again

### Problem: "No data showing on Dashboard"
**Solution:**
- Go to Configuration page
- Click "Test Connection" for each tool
- Make sure all show green checkmarks
- Wait 5 minutes for data to sync

### Problem: "Teams bot not responding"
**Solution:**
- Make sure you're typing `/spa` before the command
- Check if SPA app is installed in Teams
- Try `/spa help` first to wake up the bot

### Problem: "Documentation not syncing"
**Solution:**
- Check Confluence URL in Configuration
- Make sure you have access to Confluence spaces
- Click "Sync Now" button manually

**Still stuck?** Ask in #engineering-help channel!

---

## 📊 What All The Numbers Mean

### Dashboard Metrics:

| Metric | What It Means | Good vs Bad |
|--------|---------------|-------------|
| **87.5% Doc Coverage** | 87.5% of your services have documentation | Above 80% = Good ✅ |
| **94.2% Sync Success** | 94.2% of syncs worked successfully | Above 90% = Good ✅ |
| **1.8s Avg Sync Time** | Takes 1.8 seconds to sync docs | Under 3s = Good ✅ |
| **7 Stale Docs** | 7 documents haven't been updated in 7+ days | Lower = Better |

### Code Quality Scores:

| Score | Meaning |
|-------|---------|
| A | Excellent! Keep it up 🌟 |
| B | Good, minor improvements needed |
| C | Okay, some attention needed ⚠️ |
| D | Needs work 🔧 |
| E | Critical issues, fix ASAP 🚨 |

---

## 🎯 Common Use Cases

### Use Case 1: "I need to create a Jira ticket"
**Option A: From Dashboard**
1. Click "Tasks & Todos"
2. Click "+ Add Task"
3. Add Jira link to existing ticket

**Option B: From Teams**
1. Type: `/spa create-jira "Bug in payment service"`
2. Done! Ticket created instantly

### Use Case 2: "I need to set a reminder for tomorrow"
1. Click "Reminders"
2. Click "+ New Reminder"
3. Fill in details and save

OR in Teams: `/spa follow-up "Review PR" tomorrow 2pm`

### Use Case 3: "I need to check if a service is healthy"
1. Click "Code Quality"
2. Find your service
3. See green/yellow/red status

OR in Teams: `/spa health payment-service`

### Use Case 4: "I need to update documentation"
1. Click "Documentation Intelligence"
2. Find your service
3. Click "Sync Now"
4. Documentation updates from GitHub → Confluence automatically

### Use Case 5: "I want to see all incidents from today"
1. Click "Active Issues"
2. Use date filter to select "Today"
3. View list

OR in Teams: `/spa incidents today`

---

## 🌟 Best Practices

### Daily Habits:
- ☀️ **Morning:** Check Dashboard for high-priority items
- 🕐 **Midday:** Review Active Issues and Code Quality
- 🌙 **Evening:** Set reminders for tomorrow

### Weekly Habits:
- 📅 **Monday:** Review sprint goals and upcoming tasks
- 📊 **Friday:** Check Analytics to see progress

### Monthly Habits:
- 🔍 **Review stale documentation** and update
- 📈 **Check code quality trends** over time
- 🎯 **Clean up completed tasks** and old reminders

---

## ✨ What Makes SPA Special

### Before SPA:
- ❌ Open 10 different tools (Jira, Confluence, SonarQube, etc.)
- ❌ Manually check each service health
- ❌ Forget to update documentation
- ❌ Miss important reminders
- ❌ Switch between browser tabs constantly

### With SPA:
- ✅ Everything in one place
- ✅ Auto-sync and auto-update
- ✅ AI-powered suggestions
- ✅ Works in Teams (where you already are!)
- ✅ Beautiful, easy-to-use interface
- ✅ Saves you hours every week

---

## 🎓 Learn More

### Video Tutorials (Coming Soon):
- Getting Started with SPA (5 min)
- Setting Up Teams Integration (3 min)
- Creating Jira Tickets in 10 Seconds (2 min)
- Using Documentation Intelligence (7 min)

### Need Help?
- 💬 **Teams Channel:** #spa-help
- 📧 **Email:** spa-support@sephora.com
- 📚 **Full Documentation:** [Link to detailed docs]

---

## 🎉 You're All Set!

**Congratulations!** You now know everything you need to use SPA like a pro.

**Remember:**
1. **Configuration** = Set it up once (5 minutes)
2. **Dashboard** = Check daily (2 minutes)
3. **Teams** = Use for quick actions (anytime!)

**That's it!** Simple, easy, powerful.

---

## 🔥 Quick Reference Card

Print this and keep it on your desk!

```
┌─────────────────────────────────────────┐
│         SPA QUICK REFERENCE              │
├─────────────────────────────────────────┤
│ TEAMS COMMANDS:                         │
│ /spa create-jira "title"                │
│ /spa follow-up "task" tomorrow          │
│ /spa health service-name                │
│ /spa docs service-name                  │
│ /spa incidents today                    │
│ /spa help                               │
├─────────────────────────────────────────┤
│ COLOR CODE:                             │
│ 🟢 Green = Good                         │
│ 🟡 Yellow = Warning                     │
│ 🔴 Red = Urgent                         │
│ ⚫ Gold = Important                     │
├─────────────────────────────────────────┤
│ DAILY CHECKLIST:                        │
│ □ Check Dashboard                       │
│ □ Review Tasks                          │
│ □ Check Active Issues                   │
│ □ Update Status                         │
└─────────────────────────────────────────┘
```

---

**Made with ❤️ for Sephora Engineering**

**Enjoy using SPA! You're going to love it! 🚀**
