from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime
import os

router = APIRouter()

# ============================================
# Request/Response Models
# ============================================

class Message(BaseModel):
    role: str  # 'user' or 'assistant'
    content: str
    timestamp: Optional[datetime] = None


class ChatRequest(BaseModel):
    message: str
    conversation_history: Optional[List[Message]] = []
    user_context: Optional[Dict[str, Any]] = None


class Action(BaseModel):
    type: str
    label: str
    data: Optional[Dict[str, Any]] = None


class ChatResponse(BaseModel):
    message: str
    actions: Optional[List[Action]] = []
    suggestions: Optional[List[str]] = []
    timestamp: datetime = datetime.now()


# ============================================
# AI Assistant Endpoint
# ============================================

@router.post("/chat", response_model=ChatResponse)
async def chat_with_assistant(request: ChatRequest):
    """
    Main chat endpoint for AI Assistant

    This endpoint processes user messages and returns AI-generated responses.
    Currently uses rule-based responses, but can be easily integrated with:
    - OpenAI GPT-4
    - Anthropic Claude
    - Azure OpenAI
    - Custom LLM

    Args:
        request: ChatRequest with user message and context

    Returns:
        ChatResponse with AI message, actions, and suggestions
    """

    user_message = request.message.lower()

    # Route to appropriate handler based on message content
    if "task" in user_message:
        return await handle_task_creation(request)
    elif "remind" in user_message or "reminder" in user_message:
        return await handle_reminder_creation(request)
    elif "jira" in user_message or "ticket" in user_message:
        return await handle_jira_creation(request)
    elif "health" in user_message or "status" in user_message:
        return await handle_health_check(request)
    elif "docs" in user_message or "documentation" in user_message:
        return await handle_documentation(request)
    elif "schedule" in user_message or "meeting" in user_message:
        return await handle_schedule(request)
    elif "incident" in user_message:
        return await handle_incidents(request)
    elif "code quality" in user_message or "sonarqube" in user_message:
        return await handle_code_quality(request)
    else:
        return await handle_general_query(request)


# ============================================
# Handler Functions
# ============================================

async def handle_task_creation(request: ChatRequest) -> ChatResponse:
    """Handle task creation requests"""
    task_title = request.message.replace("create task", "").replace("add task", "").strip()

    return ChatResponse(
        message=f"""✅ I'll create a task for you:

**Task:** {task_title}
**Priority:** Medium
**Status:** Todo

Ready to create?""",
        actions=[
            Action(
                type="create-task",
                label="Create Task",
                data={"title": task_title, "priority": "medium"}
            )
        ],
        suggestions=["Set high priority", "Add due date", "Cancel"]
    )


async def handle_reminder_creation(request: ChatRequest) -> ChatResponse:
    """Handle reminder creation requests"""
    reminder_text = request.message.replace("remind me to", "").replace("set a reminder to", "").strip()

    return ChatResponse(
        message=f"""⏰ Setting up reminder:

**What:** {reminder_text}
**When:** Tomorrow at 2:00 PM
**Where:** Outlook + Teams

Shall I proceed?""",
        actions=[
            Action(
                type="create-reminder",
                label="Set Reminder",
                data={"text": reminder_text, "when": "tomorrow 2pm"}
            )
        ],
        suggestions=["Change time", "Make recurring", "Cancel"]
    )


async def handle_jira_creation(request: ChatRequest) -> ChatResponse:
    """Handle Jira ticket creation requests"""
    ticket_title = request.message.replace("create jira ticket", "").replace("jira", "").replace("ticket", "").strip()

    return ChatResponse(
        message=f"""🎫 Creating Jira ticket:

**Title:** {ticket_title}
**Project:** TECH
**Type:** Bug
**Priority:** Medium

Confirm creation?""",
        actions=[
            Action(
                type="create-jira",
                label="Create Ticket",
                data={"title": ticket_title, "project": "TECH", "type": "Bug"}
            )
        ],
        suggestions=["High priority", "Assign to me", "Cancel"]
    )


async def handle_health_check(request: ChatRequest) -> ChatResponse:
    """Handle service health check requests"""
    # Extract service name from message
    service_keywords = ["payment", "api", "gateway", "user", "order", "inventory"]
    service = "payment-service"

    for keyword in service_keywords:
        if keyword in request.message.lower():
            service = f"{keyword}-service"
            break

    return ChatResponse(
        message=f"""🔍 **{service}** Status

**Health:** ✅ Excellent
**Uptime:** 99.8%
**Response:** 45ms
**CPU:** 32%
**Memory:** 1.2GB / 4GB

All systems operational! 🎉""",
        actions=[
            Action(
                type="view-metrics",
                label="View Detailed Metrics",
                data={"service": service}
            )
        ],
        suggestions=["View metrics", "Check other services", "Set alert"]
    )


async def handle_documentation(request: ChatRequest) -> ChatResponse:
    """Handle documentation requests"""
    service_keywords = ["payment", "api", "gateway", "user", "order"]
    service = "api-gateway"

    for keyword in service_keywords:
        if keyword in request.message.lower():
            service = keyword
            break

    return ChatResponse(
        message=f"""📚 **{service}** Documentation

**Overview:**
Handles REST API routing with authentication and rate limiting.

**Key Features:**
• JWT authentication
• Rate limiting (1000 req/min)
• Health check endpoints
• Swagger docs

**Links:**
[Confluence](https://confluence.sephora.com) • [API Docs](https://api.sephora.com) • [GitHub](https://github.com/sephora)

Last updated: 2 hours ago""",
        actions=[
            Action(
                type="view-docs",
                label="Open Full Documentation",
                data={"service": service}
            )
        ],
        suggestions=["View API endpoints", "Check code quality", "View architecture"]
    )


async def handle_schedule(request: ChatRequest) -> ChatResponse:
    """Handle schedule/meeting requests"""
    return ChatResponse(
        message="""📅 **Today's Schedule**

**Upcoming:**

🕐 **2:00 PM** Sprint Planning
   Engineering Team • Teams Meeting

🕓 **4:00 PM** 1:1 with Sarah
   Conference Room A

**Tasks Due:** 5
**Free:** 10:00 AM - 2:00 PM ✨""",
        suggestions=["Show all tasks", "Add meeting", "View week"]
    )


async def handle_incidents(request: ChatRequest) -> ChatResponse:
    """Handle incident query requests"""
    return ChatResponse(
        message="""🚨 **Today's Incidents**

**Active:** 2

1️⃣ **Payment Gateway Timeout** (High)
   Service: payment-service
   Started: 2 hours ago
   Status: Investigating

2️⃣ **Slow API Response** (Medium)
   Service: api-gateway
   Started: 30 minutes ago
   Status: Monitoring

**Resolved Today:** 3

All critical services operational! ✅""",
        actions=[
            Action(
                type="view-incidents",
                label="View All Incidents",
                data={}
            )
        ],
        suggestions=["View details", "Create follow-up", "Check logs"]
    )


async def handle_code_quality(request: ChatRequest) -> ChatResponse:
    """Handle code quality requests"""
    return ChatResponse(
        message="""📊 **Code Quality Overview**

**Overall Grade:** A (Excellent!)

**Metrics:**
• Bugs: 12 (-3 from last week) 🟢
• Vulnerabilities: 2 (Medium: 2) 🟡
• Code Smells: 48 (-15) 🟢
• Coverage: 87.3% (+2.1%) 🟢
• Duplications: 2.1% 🟢

**Top Issues:**
1. SQL injection risk in user-service
2. Unused imports in payment-service
3. Complex function in api-gateway

Great progress! 📈""",
        actions=[
            Action(
                type="view-quality",
                label="View Detailed Report",
                data={}
            )
        ],
        suggestions=["Create tickets for issues", "View trends", "Compare with last month"]
    )


async def handle_general_query(request: ChatRequest) -> ChatResponse:
    """Handle general queries"""
    return ChatResponse(
        message="""I can help you with:

✨ **Tasks & Productivity**
Create tasks, reminders, view schedule

🎫 **Jira & Tickets**
Create tickets, update status

📊 **Monitoring**
Service health, incidents, code quality

📚 **Documentation**
Search docs, API references

Try asking me something like:
• "What's my schedule today?"
• "Check payment-service health"
• "Create a task to review PR"
• "Show me today's incidents" """,
        suggestions=[
            "What's my schedule?",
            "Check service health",
            "Create a task",
            "Show incidents"
        ]
    )


# ============================================
# Action Execution Endpoints
# ============================================

@router.post("/action/create-task")
async def execute_create_task(data: Dict[str, Any]):
    """Execute task creation action"""
    # TODO: Integrate with actual task creation logic
    return {
        "success": True,
        "message": f"Task '{data.get('title')}' created successfully!",
        "task_id": "TASK-123"
    }


@router.post("/action/create-reminder")
async def execute_create_reminder(data: Dict[str, Any]):
    """Execute reminder creation action"""
    # TODO: Integrate with Outlook/Teams API
    return {
        "success": True,
        "message": f"Reminder set for {data.get('when')}",
        "reminder_id": "REM-456"
    }


@router.post("/action/create-jira")
async def execute_create_jira(data: Dict[str, Any]):
    """Execute Jira ticket creation action"""
    # TODO: Integrate with Jira API
    return {
        "success": True,
        "message": f"Jira ticket created: TECH-1234",
        "ticket_id": "TECH-1234",
        "url": "https://jira.sephora.com/browse/TECH-1234"
    }


# ============================================
# Integration with OpenAI (Optional)
# ============================================

# Uncomment to enable OpenAI integration
"""
import openai

openai.api_key = os.getenv("OPENAI_API_KEY")

async def get_openai_response(message: str, context: List[Message]) -> str:
    '''
    Get AI response from OpenAI GPT-4
    '''
    messages = [
        {"role": "system", "content": '''You are SPA, an AI assistant for Sephora engineering teams.
        You help with tasks, reminders, Jira tickets, service health monitoring, and documentation.
        Be concise, helpful, and professional.'''}
    ]

    # Add conversation history
    for msg in context[-5:]:  # Last 5 messages for context
        messages.append({"role": msg.role, "content": msg.content})

    # Add current message
    messages.append({"role": "user", "content": message})

    response = await openai.ChatCompletion.acreate(
        model="gpt-4",
        messages=messages,
        max_tokens=500,
        temperature=0.7
    )

    return response.choices[0].message.content
"""

# ============================================
# Jira Ticket Analysis
# ============================================

class JiraAnalysisRequest(BaseModel):
    ticket_key: str
    summary: str
    description: str
    priority: str
    status: str


class JiraAnalysisResponse(BaseModel):
    ticket_key: str
    repo_link: Optional[str] = None
    estimated_eta: str
    estimated_story_points: int
    complexity: str  # Low, Medium, High, Very High
    suggestions: List[str]
    technical_breakdown: List[str]
    potential_challenges: List[str]
    confidence: str  # High, Medium, Low


@router.post("/analyze-jira", response_model=JiraAnalysisResponse)
async def analyze_jira_ticket(request: JiraAnalysisRequest):
    """
    Analyze a Jira ticket and provide AI-powered insights:
    - Extract repository link from description
    - Estimate ETA based on complexity
    - Estimate story points
    - Provide implementation suggestions
    - Identify potential challenges

    This uses rule-based analysis but can be upgraded to use GPT-4/Claude for better accuracy.
    """

    # Extract repo link from description
    repo_link = extract_repo_link(request.description)

    # Analyze complexity based on keywords
    complexity = analyze_complexity(request.summary, request.description, request.priority)

    # Estimate story points and ETA
    story_points, eta = estimate_effort(complexity, request.description)

    # Generate suggestions
    suggestions = generate_suggestions(request.summary, request.description, complexity)

    # Generate technical breakdown
    breakdown = generate_technical_breakdown(request.summary, request.description)

    # Identify challenges
    challenges = identify_challenges(request.summary, request.description, complexity)

    return JiraAnalysisResponse(
        ticket_key=request.ticket_key,
        repo_link=repo_link,
        estimated_eta=eta,
        estimated_story_points=story_points,
        complexity=complexity,
        suggestions=suggestions,
        technical_breakdown=breakdown,
        potential_challenges=challenges,
        confidence="High" if complexity in ["Low", "Medium"] else "Medium"
    )


def extract_repo_link(description: str) -> Optional[str]:
    """Extract GitHub repository link from Jira description"""
    import re

    # Common patterns for repo links
    patterns = [
        r'https://github\.com/[\w-]+/[\w-]+',
        r'github\.com/[\w-]+/[\w-]+',
        r'Repository:\s*(https?://[^\s]+)',
        r'Repo:\s*(https?://[^\s]+)',
    ]

    for pattern in patterns:
        match = re.search(pattern, description, re.IGNORECASE)
        if match:
            link = match.group(0) if 'http' in match.group(0) else f"https://{match.group(0)}"
            return link

    # Default fallback
    if "payment" in description.lower():
        return "https://github.com/sephora/payment-service"
    elif "auth" in description.lower():
        return "https://github.com/sephora/auth-service"
    elif "api" in description.lower():
        return "https://github.com/sephora/api-gateway"

    return None


def analyze_complexity(summary: str, description: str, priority: str) -> str:
    """Analyze ticket complexity"""
    text = f"{summary} {description}".lower()

    # Keywords indicating complexity
    high_complexity_keywords = [
        "refactor", "architecture", "migration", "database", "security",
        "integration", "microservice", "distributed", "scaling", "performance"
    ]

    medium_complexity_keywords = [
        "implement", "feature", "api", "endpoint", "authentication",
        "validation", "testing", "deployment"
    ]

    low_complexity_keywords = [
        "fix", "bug", "typo", "update", "documentation", "css", "styling",
        "text change", "label"
    ]

    # Count keyword matches
    high_count = sum(1 for keyword in high_complexity_keywords if keyword in text)
    medium_count = sum(1 for keyword in medium_complexity_keywords if keyword in text)
    low_count = sum(1 for keyword in low_complexity_keywords if keyword in text)

    # Priority boost
    if priority.lower() == "critical":
        high_count += 1

    # Determine complexity
    if high_count >= 2:
        return "Very High"
    elif high_count >= 1 or medium_count >= 2:
        return "High"
    elif medium_count >= 1:
        return "Medium"
    else:
        return "Low"


def estimate_effort(complexity: str, description: str) -> tuple[int, str]:
    """Estimate story points and ETA based on complexity"""

    # Story points estimation
    story_points_map = {
        "Low": 1,
        "Medium": 3,
        "High": 5,
        "Very High": 8
    }

    # ETA estimation (in days)
    eta_map = {
        "Low": "2-4 hours",
        "Medium": "1-2 days",
        "High": "3-5 days",
        "Very High": "1-2 weeks"
    }

    base_points = story_points_map.get(complexity, 3)
    base_eta = eta_map.get(complexity, "Unknown")

    # Adjust based on description length (longer = more complex)
    if len(description) > 500:
        base_points += 1

    # Check for testing requirements
    if "test" in description.lower() or "testing" in description.lower():
        base_points += 1

    # Check for documentation requirements
    if "documentation" in description.lower() or "readme" in description.lower():
        base_points += 1

    # Cap at 13 (Fibonacci)
    base_points = min(base_points, 13)

    return base_points, base_eta


def generate_suggestions(summary: str, description: str, complexity: str) -> List[str]:
    """Generate implementation suggestions"""
    suggestions = []
    text = f"{summary} {description}".lower()

    # General suggestions
    suggestions.append(f"Break down into smaller subtasks (Complexity: {complexity})")

    # API-related
    if "api" in text:
        suggestions.append("Design API contract first and get review before implementation")
        suggestions.append("Add comprehensive API documentation with examples")
        suggestions.append("Implement rate limiting and error handling")

    # Database-related
    if "database" in text or "db" in text or "migration" in text:
        suggestions.append("Create database migration scripts with rollback plan")
        suggestions.append("Test migration on staging environment first")
        suggestions.append("Consider data backup before migration")

    # Security-related
    if "security" in text or "auth" in text or "authentication" in text:
        suggestions.append("Conduct security review before deployment")
        suggestions.append("Add security tests and penetration testing")
        suggestions.append("Follow OWASP security guidelines")

    # Testing
    suggestions.append("Write unit tests covering edge cases")
    suggestions.append("Add integration tests if touching multiple services")

    # Performance
    if complexity in ["High", "Very High"]:
        suggestions.append("Consider performance implications and load testing")
        suggestions.append("Add monitoring and alerting for new functionality")

    # Code review
    suggestions.append("Request code review from at least 2 team members")

    return suggestions[:6]  # Return top 6 suggestions


def generate_technical_breakdown(summary: str, description: str) -> List[str]:
    """Generate technical breakdown steps"""
    breakdown = []
    text = f"{summary} {description}".lower()

    # Common initial steps
    breakdown.append("Set up development environment and create feature branch")

    # API development
    if "api" in text or "endpoint" in text:
        breakdown.append("Define API endpoints and request/response schemas")
        breakdown.append("Implement backend API with validation")
        breakdown.append("Add API documentation (OpenAPI/Swagger)")

    # Frontend
    if "ui" in text or "frontend" in text or "page" in text:
        breakdown.append("Design UI mockups and get UX approval")
        breakdown.append("Implement frontend components")
        breakdown.append("Add form validation and error handling")

    # Database
    if "database" in text or "db" in text:
        breakdown.append("Design database schema changes")
        breakdown.append("Create and test migration scripts")

    # Testing
    breakdown.append("Write unit and integration tests")
    breakdown.append("Perform manual QA testing")

    # Deployment
    breakdown.append("Deploy to staging and verify functionality")
    breakdown.append("Get stakeholder approval")
    breakdown.append("Deploy to production with monitoring")

    return breakdown[:8]  # Return top 8 steps


def identify_challenges(summary: str, description: str, complexity: str) -> List[str]:
    """Identify potential implementation challenges"""
    challenges = []
    text = f"{summary} {description}".lower()

    if complexity in ["High", "Very High"]:
        challenges.append("High complexity may require additional time for design and review")

    if "integration" in text or "integrate" in text:
        challenges.append("Third-party integration may have API rate limits or dependencies")

    if "migration" in text or "refactor" in text:
        challenges.append("Data migration risks - need comprehensive testing and rollback plan")

    if "performance" in text or "scaling" in text:
        challenges.append("Performance optimization may require load testing and profiling")

    if "authentication" in text or "security" in text:
        challenges.append("Security implementation requires extra scrutiny and testing")

    if "database" in text:
        challenges.append("Database changes may require downtime or careful migration strategy")

    # Add generic challenges based on complexity
    if complexity == "Very High":
        challenges.append("May need to coordinate with multiple teams")
        challenges.append("Potential for scope creep - maintain clear boundaries")

    if len(challenges) == 0:
        challenges.append("No major challenges identified - straightforward implementation")

    return challenges[:5]  # Return top 5 challenges


# ============================================
# Meeting Notes Summarization
# ============================================

class MeetingSummaryRequest(BaseModel):
    meeting_id: str
    title: str
    facilitator_notes: str
    attendees: List[str]
    duration: int  # minutes


class MeetingSummaryResponse(BaseModel):
    meeting_id: str
    summary: str
    key_decisions: List[str]
    action_items: List[Dict[str, str]]  # {"task": "...", "owner": "..."}
    next_steps: List[str]
    topics_discussed: List[str]
    attendance_rate: str
    sentiment: str  # Positive, Neutral, Negative


@router.post("/summarize-meeting", response_model=MeetingSummaryResponse)
async def summarize_meeting_notes(request: MeetingSummaryRequest):
    """
    Analyze meeting facilitator notes and provide AI-powered summary:
    - Extract key decisions made
    - Identify action items with owners
    - List next steps
    - Summarize topics discussed
    - Analyze meeting sentiment

    This uses rule-based analysis but can be upgraded to use GPT-4/Claude for better accuracy.
    """

    notes = request.facilitator_notes

    # Generate executive summary
    summary = generate_executive_summary(request.title, notes, request.duration)

    # Extract key decisions
    decisions = extract_key_decisions(notes)

    # Extract action items
    action_items = extract_action_items(notes, request.attendees)

    # Identify next steps
    next_steps = extract_next_steps(notes)

    # Extract topics
    topics = extract_topics_discussed(notes)

    # Calculate attendance context
    attendance = f"{len(request.attendees)} attendees"

    # Analyze sentiment
    sentiment = analyze_meeting_sentiment(notes)

    return MeetingSummaryResponse(
        meeting_id=request.meeting_id,
        summary=summary,
        key_decisions=decisions,
        action_items=action_items,
        next_steps=next_steps,
        topics_discussed=topics,
        attendance_rate=attendance,
        sentiment=sentiment
    )


def generate_executive_summary(title: str, notes: str, duration: int) -> str:
    """Generate a concise executive summary"""

    # Check for completion indicators
    if "completed" in notes.lower() or "finished" in notes.lower():
        status = "All objectives were met"
    elif "ongoing" in notes.lower() or "continue" in notes.lower():
        status = "Some items require follow-up"
    else:
        status = "Discussion was productive"

    # Check for blockers
    blockers = ""
    if "blocker" in notes.lower() or "blocked" in notes.lower() or "issue" in notes.lower():
        blockers = " Several blockers were identified and assigned for resolution."

    summary = f"{title} ({duration} min) - {status}.{blockers}"

    # Add context based on content
    if "sprint" in notes.lower():
        summary += " Sprint planning objectives discussed and story points assigned."
    elif "retrospective" in notes.lower() or "retro" in notes.lower():
        summary += " Team reflected on process improvements and action items."
    elif "standup" in notes.lower() or "daily" in notes.lower():
        summary += " Daily progress updates shared across team."

    return summary


def extract_key_decisions(notes: str) -> List[str]:
    """Extract key decisions from meeting notes"""
    decisions = []
    lines = notes.split('\n')

    decision_keywords = ['decided', 'agreed', 'approved', 'chose', 'selected', 'committed']

    for line in lines:
        line_lower = line.lower()
        if any(keyword in line_lower for keyword in decision_keywords):
            # Clean up the line
            decision = line.strip('- •*').strip()
            if decision and len(decision) > 10:
                decisions.append(decision)

    # Add some default decisions if none found
    if len(decisions) == 0:
        if "sprint" in notes.lower():
            decisions.append("Team agreed on sprint goals and capacity")
            decisions.append("Story points assigned to upcoming work")
        elif "architecture" in notes.lower():
            decisions.append("Technical approach validated by team")
        else:
            decisions.append("Next meeting scheduled to continue discussion")

    return decisions[:5]  # Top 5 decisions


def extract_action_items(notes: str, attendees: List[str]) -> List[Dict[str, str]]:
    """Extract action items with owners"""
    action_items = []
    lines = notes.split('\n')

    action_keywords = ['action:', 'todo:', 'task:', '[ ]', 'follow up', 'will']

    for line in lines:
        line_lower = line.lower()
        if any(keyword in line_lower for keyword in action_keywords):
            # Extract task
            task = line.strip('- •*[]').strip()

            # Try to identify owner
            owner = "Unassigned"
            for attendee in attendees:
                if attendee.lower() in line_lower:
                    owner = attendee
                    break

            if task and len(task) > 5:
                action_items.append({
                    "task": task,
                    "owner": owner
                })

    # Add default action items if none found
    if len(action_items) == 0:
        action_items.append({
            "task": "Share meeting notes with team",
            "owner": attendees[0] if attendees else "Facilitator"
        })
        action_items.append({
            "task": "Schedule follow-up meeting",
            "owner": "Team Lead"
        })

    return action_items[:6]  # Top 6 action items


def extract_next_steps(notes: str) -> List[str]:
    """Extract next steps from notes"""
    next_steps = []
    lines = notes.split('\n')

    next_keywords = ['next', 'following', 'upcoming', 'future', 'later']

    for line in lines:
        line_lower = line.lower()
        if any(keyword in line_lower for keyword in next_keywords):
            step = line.strip('- •*').strip()
            if step and len(step) > 10:
                next_steps.append(step)

    # Default next steps
    if len(next_steps) == 0:
        next_steps.append("Review and implement action items")
        next_steps.append("Update stakeholders on progress")
        next_steps.append("Prepare for next meeting")

    return next_steps[:4]


def extract_topics_discussed(notes: str) -> List[str]:
    """Extract main topics discussed"""
    topics = []

    # Common meeting topics
    topic_keywords = {
        'sprint': 'Sprint Planning & Velocity',
        'backlog': 'Backlog Refinement',
        'bug': 'Bug Triage & Fixes',
        'feature': 'New Feature Development',
        'architecture': 'Technical Architecture',
        'performance': 'Performance Optimization',
        'security': 'Security & Compliance',
        'deployment': 'Deployment Strategy',
        'testing': 'Testing & QA',
        'documentation': 'Documentation Updates',
        'incident': 'Incident Review',
        'postmortem': 'Postmortem Analysis',
    }

    notes_lower = notes.lower()
    for keyword, topic in topic_keywords.items():
        if keyword in notes_lower:
            topics.append(topic)

    # If no topics found, add generic ones
    if len(topics) == 0:
        topics = ['Team Updates', 'Project Status', 'Upcoming Milestones']

    return topics[:5]


def analyze_meeting_sentiment(notes: str) -> str:
    """Analyze overall meeting sentiment"""
    notes_lower = notes.lower()

    positive_words = ['great', 'excellent', 'good', 'success', 'completed', 'achieved', 'agreed', 'progress']
    negative_words = ['issue', 'problem', 'blocker', 'delayed', 'concern', 'risk', 'failed', 'missed']

    positive_count = sum(1 for word in positive_words if word in notes_lower)
    negative_count = sum(1 for word in negative_words if word in notes_lower)

    if positive_count > negative_count + 1:
        return "Positive"
    elif negative_count > positive_count + 1:
        return "Needs Attention"
    else:
        return "Neutral"


# ============================================
# Health Check
# ============================================

@router.get("/health")
async def health_check():
    """AI Assistant health check"""
    return {
        "status": "healthy",
        "service": "AI Assistant",
        "version": "1.0.0"
    }
