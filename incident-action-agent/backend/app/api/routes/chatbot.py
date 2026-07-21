"""
AI Chatbot API Routes
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from app.integrations.openai_client import get_openai_client, Message, ChatResponse

router = APIRouter()

class ChatRequest(BaseModel):
    messages: List[Message]
    user_context: Optional[dict] = None  # User info, current page, etc.

class ChatHistoryRequest(BaseModel):
    conversation_id: str

# In-memory conversation storage (replace with database in production)
conversations = {}

@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """
    Handle chat message and return AI response
    """
    try:
        client = get_openai_client()

        # Build system prompt with context
        system_prompt = """You are SPA (Sephora Personal Assistant), an AI assistant for Sephora engineering teams.

You help with:
- Creating and managing tasks, notes, meetings, and reminders
- Answering questions about projects and schedules
- Providing information about Jira issues and code quality
- Helping with productivity and time management
- Answering technical questions

Be helpful, concise, and professional. Use emojis occasionally to be friendly.
If asked to create something (task, note, etc.), confirm what you'll create and ask for any missing details.
"""

        # Add system message if not present
        if not request.messages or request.messages[0].role != "system":
            messages = [Message(role="system", content=system_prompt)] + request.messages
        else:
            messages = request.messages

        # Add user context to system prompt if available
        if request.user_context:
            context_info = f"\n\nCurrent context: {request.user_context}"
            messages[0].content += context_info

        # Get AI response
        response = await client.chat(messages)

        return response

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/chat/suggestions")
async def get_suggestions(prompt: str):
    """
    Get smart suggestions based on user input
    """
    # Context-aware suggestions
    suggestions = []

    prompt_lower = prompt.lower()

    if "task" in prompt_lower or "todo" in prompt_lower:
        suggestions = [
            "Create a task",
            "Show my tasks",
            "What tasks are due today?",
            "Mark task as complete"
        ]
    elif "meeting" in prompt_lower or "schedule" in prompt_lower:
        suggestions = [
            "Schedule a meeting",
            "What's my schedule today?",
            "Show upcoming meetings",
            "Find available time slots"
        ]
    elif "jira" in prompt_lower or "ticket" in prompt_lower:
        suggestions = [
            "Create a Jira ticket",
            "Show my Jira issues",
            "Update issue status",
            "Search Jira tickets"
        ]
    elif "code" in prompt_lower or "quality" in prompt_lower:
        suggestions = [
            "Check code quality",
            "Show coverage report",
            "Recent code reviews",
            "Quality metrics"
        ]
    else:
        suggestions = [
            "What's my schedule?",
            "Create a task",
            "Show my Jira tickets",
            "Check service health"
        ]

    return {"suggestions": suggestions}

@router.get("/chat/history/{conversation_id}")
async def get_chat_history(conversation_id: str):
    """
    Retrieve chat history for a conversation
    """
    if conversation_id not in conversations:
        return {"messages": []}

    return {"messages": conversations[conversation_id]}

@router.post("/chat/clear/{conversation_id}")
async def clear_chat_history(conversation_id: str):
    """
    Clear chat history for a conversation
    """
    if conversation_id in conversations:
        del conversations[conversation_id]

    return {"message": "Chat history cleared"}
