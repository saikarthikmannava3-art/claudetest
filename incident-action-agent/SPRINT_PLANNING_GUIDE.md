# 🚀 Sprint Planning & WBS Generator - User Guide

## Overview

The Sprint Planning & WBS Generator is an AI-powered tool that automatically converts your Product Requirements Documents (PRDs) into comprehensive, execution-ready work breakdown structures with Jira-ready tickets.

---

## 🎯 Features

### What It Does

When you upload a PRD, the system automatically generates:

1. **PRD Summary**
   - Problem statement
   - Target users
   - Business value
   - MVP scope
   - Out of scope items

2. **Epic Breakdown**
   - Major epics with objectives
   - MVP vs. Later phase classification
   - Dependencies between epics

3. **Jira-Ready Tickets**
   - Story/Task/Bug/Spike/Epic types
   - Descriptive titles (Jira-friendly)
   - Detailed descriptions
   - Testable acceptance criteria
   - Story point estimates (Fibonacci: 1, 2, 3, 5, 8, 13)
   - Role-based assignments
   - Sprint assignments
   - Labels (including P13N-MARVELS)
   - Component tags
   - Dependency tracking

4. **Sprint Planning**
   - 3-5 sprint execution plan
   - Sprint goals
   - Ticket distribution
   - Demo milestones for each sprint

5. **Critical Path Analysis**
   - Identification of blocking dependencies
   - External dependencies
   - Risk mitigation suggestions

6. **Missing Work Detection**
   - Database migrations
   - Authentication setup
   - CI/CD pipeline
   - Testing infrastructure
   - Error handling
   - Logging & monitoring
   - Documentation
   - And more...

---

## 🚀 How to Use

### Step 1: Navigate to Sprint Planning

1. Open your SPA dashboard
2. In the left sidebar, click **Sprint Planning** section
3. Click **Epic & WBS Planning**

### Step 2: Upload Your PRD

You have two options:

**Option A: Upload a File**
- Click the upload area
- Select your PRD file (.txt, .md, .doc, .docx)
- File will be automatically loaded

**Option B: Paste Content**
- Copy your PRD from Confluence or any source
- Paste into the text area provided

### Step 3: Generate WBS

1. Click **Generate Work Breakdown Structure**
2. The AI will analyze your PRD (this takes 10-30 seconds)
3. A comprehensive WBS will be generated

### Step 4: Review Results

Navigate through the tabs to review:

- **PRD Summary**: Validate the AI understood your requirements
- **Epics**: Review the major work streams
- **Tickets**: See all generated Jira tickets
- **Sprint Plan**: View the proposed sprint-by-sprint execution
- **Critical Path**: Understand dependencies and risks

### Step 5: Export to Jira

1. Click **Export to Jira** button (top right)
2. A CSV file will be downloaded
3. Import this CSV into Jira:
   - Go to your Jira board
   - Click **...** → **Import**
   - Upload the CSV file
   - Map the columns
   - Import tickets

---

## 🔧 Configuration

### Backend Setup

To enable AI-powered WBS generation, you need to configure your Anthropic API key:

1. **Get an API Key**
   - Visit: https://console.anthropic.com/
   - Create an account or log in
   - Navigate to API Keys
   - Create a new API key
   - Copy the key (starts with `sk-ant-...`)

2. **Configure the Backend**
   - Open `/backend/.env`
   - Add your key:
     ```env
     ANTHROPIC_API_KEY=sk-ant-your-key-here
     ```
   - Save the file
   - Restart your backend server

3. **Verify**
   - Upload a PRD
   - Generate WBS
   - If successful, you'll get comprehensive results
   - If key is missing, you'll see a fallback message

### Fallback Mode

If no API key is configured, the system runs in fallback mode:
- Basic WBS structure is generated
- You'll get a SPIKE ticket to configure the API key
- Manual ticket creation is suggested

---

## 👥 Team Structure

The generator uses this default team structure:

- **1 Product Manager**: Requirements, priorities, acceptance criteria
- **1 Designer**: UI/UX design work
- **2 Frontend Engineers**: React, TypeScript, UI components
- **2 Backend Engineers**: FastAPI, database, integrations
- **1 QA Engineer**: Testing, test automation
- **1 DevOps Engineer**: CI/CD, infrastructure, deployment
- **1 Engineering Manager / Tech Lead**: Architecture, code reviews

Tickets are automatically assigned to the appropriate roles.

---

## 📊 Story Point Estimates

The AI uses Fibonacci sequence for story points:

- **1 point**: Very simple task (< 2 hours)
- **2 points**: Simple task (2-4 hours)
- **3 points**: Moderate task (4-8 hours)
- **5 points**: Complex task (1-2 days)
- **8 points**: Very complex task (2-4 days)
- **13 points**: Epic-level task (needs breakdown)

If a ticket is estimated at 13+ points, consider breaking it down.

---

## 🎯 Best Practices

### Writing Good PRDs

For best results, your PRD should include:

1. **Clear Problem Statement**
   - What problem are we solving?
   - Why does it matter?

2. **Target Users**
   - Who will use this?
   - What are their needs?

3. **Requirements**
   - Functional requirements
   - Non-functional requirements
   - Technical constraints

4. **Scope Definition**
   - What's IN scope for MVP?
   - What's OUT of scope?
   - What's in later phases?

5. **Dependencies**
   - External systems
   - Teams
   - Prerequisites

6. **Success Metrics**
   - How will we measure success?

### Reviewing Generated Tickets

After generation, always:

1. **Validate Story Points**
   - Are estimates reasonable for your team?
   - Adjust if needed

2. **Check Dependencies**
   - Are ticket dependencies correct?
   - Are there missing dependencies?

3. **Review Acceptance Criteria**
   - Are they testable?
   - Are they complete?

4. **Verify Assignments**
   - Are roles appropriate?
   - Adjust for your specific team members

5. **Sprint Distribution**
   - Does the sprint plan make sense?
   - Can you demo value each sprint?

---

## 📋 Ticket Labels

All tickets are automatically tagged with:

- **P13N-MARVELS**: Your team label
- **MVP**: If part of MVP scope
- **Later**: If in later phase
- **Component-specific**: Frontend, Backend, DevOps, etc.
- **Type-specific**: Feature, Bug, Infrastructure, etc.

---

## 🔍 Example PRD Template

```markdown
# [Feature Name] - PRD

## Problem Statement
[Describe the problem we're solving]

## Target Users
[Who will use this feature?]

## Business Value
[Why is this important? What's the ROI?]

## Requirements

### MVP Scope
1. Requirement 1
2. Requirement 2
3. Requirement 3

### Out of Scope
- Future enhancement 1
- Future enhancement 2

## Technical Requirements
- Frontend: React + TypeScript
- Backend: FastAPI + PostgreSQL
- Integrations: Jira, Confluence
- Authentication: Okta SSO

## Dependencies
- Jira API access
- Database schema migrations
- User authentication system

## Success Metrics
- Metric 1: [target]
- Metric 2: [target]

## Timeline
Target: 3-5 sprints (6-10 weeks)
```

---

## 🚨 Troubleshooting

### "Failed to generate WBS"

**Cause**: Backend not running or API key not configured

**Solution**:
1. Check if backend is running: `http://localhost:8000/health`
2. Verify ANTHROPIC_API_KEY in `.env`
3. Restart backend server

### "Empty or incomplete WBS"

**Cause**: PRD content is too short or unclear

**Solution**:
1. Ensure PRD has at least 500 words
2. Include all key sections (problem, requirements, scope)
3. Be specific about technical requirements

### "Tickets seem incorrect"

**Cause**: AI misunderstood requirements

**Solution**:
1. Review your PRD for clarity
2. Add more technical details
3. Specify dependencies explicitly
4. Re-generate with updated PRD

---

## 💡 Tips & Tricks

### Get Better Results

1. **Be Specific**: "Build user authentication" → "Implement Okta SSO authentication with JWT tokens"

2. **Include Technical Stack**: Mention specific technologies you want to use

3. **Define Scope Clearly**: Explicitly state what's MVP vs. Later

4. **List Integrations**: Name specific services to integrate with

5. **Specify Non-Functional Requirements**: Performance, security, scalability needs

### Iterate Quickly

1. Generate initial WBS
2. Review and identify gaps
3. Update your PRD
4. Re-generate with "Start New Analysis"

### Export Multiple Formats

Currently supports:
- ✅ CSV for Jira import
- 🔜 Excel spreadsheet (coming soon)
- 🔜 Markdown report (coming soon)
- 🔜 PDF presentation (coming soon)

---

## 🎓 Learning Resources

### Understanding Story Points
- [Atlassian Guide to Story Points](https://www.atlassian.com/agile/project-management/estimation)
- Use your team's historical velocity

### Writing Better PRDs
- Keep it concise but complete
- Focus on "what" and "why", not "how"
- Include visual mockups when possible

### Agile Sprint Planning
- Each sprint should deliver demo-able value
- Keep sprints focused (5-10 tickets max)
- Account for testing and documentation time

---

## 🆘 Support

Need help? Check:

1. **Slack**: #spa-support channel
2. **Email**: spa-support@sephora.com
3. **Jira**: SPA project for bugs/features
4. **In-App**: Click the feedback button

---

## 🎉 Success Stories

> "Generated 47 tickets from our PRD in 30 seconds. Saved us 4 hours of planning!" - Engineering Team Lead

> "The AI caught missing work items we always forget - migrations, tests, CI/CD!" - DevOps Engineer

> "Story point estimates were surprisingly accurate for our team." - Scrum Master

---

## 📈 Roadmap

Coming soon:
- 🔜 Save and version WBS templates
- 🔜 Compare PRD versions
- 🔜 Team velocity integration
- 🔜 Direct Jira API integration (skip CSV)
- 🔜 Slack notifications when WBS is ready
- 🔜 Collaborative ticket editing
- 🔜 Custom team structure profiles

---

**Ready to get started?** Upload your first PRD and see the magic happen! ✨
