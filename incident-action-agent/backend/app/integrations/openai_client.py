"""
OpenAI Integration for AI Chatbot
"""

import os
from typing import List, Dict, Optional
import httpx
from pydantic import BaseModel

class Message(BaseModel):
    role: str  # 'system', 'user', or 'assistant'
    content: str

class ChatResponse(BaseModel):
    message: str
    suggestions: Optional[List[str]] = None

class OpenAIClient:
    def __init__(self, api_key: str):
        self.api_key = api_key
        self.base_url = "https://api.openai.com/v1"
        self.model = "gpt-4"  # or "gpt-3.5-turbo" for faster/cheaper responses

    async def chat(
        self,
        messages: List[Message],
        temperature: float = 0.7,
        max_tokens: int = 500
    ) -> ChatResponse:
        """Send chat request to OpenAI"""

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }

        payload = {
            "model": self.model,
            "messages": [{"role": m.role, "content": m.content} for m in messages],
            "temperature": temperature,
            "max_tokens": max_tokens
        }

        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                f"{self.base_url}/chat/completions",
                headers=headers,
                json=payload
            )

            if response.status_code != 200:
                raise Exception(f"OpenAI API error: {response.text}")

            data = response.json()
            message_content = data["choices"][0]["message"]["content"]

            # Generate contextual suggestions
            suggestions = self._generate_suggestions(message_content)

            return ChatResponse(
                message=message_content,
                suggestions=suggestions
            )

    def _generate_suggestions(self, response: str) -> List[str]:
        """Generate contextual follow-up suggestions"""
        # You can make this smarter based on response content
        default_suggestions = [
            "Tell me more",
            "Show me an example",
            "What else can you help with?"
        ]
        return default_suggestions

# Initialize client
openai_client = None

def get_openai_client() -> OpenAIClient:
    global openai_client
    if not openai_client:
        api_key = os.getenv("OPENAI_API_KEY")
        if not api_key:
            raise ValueError("OPENAI_API_KEY environment variable not set")
        openai_client = OpenAIClient(api_key)
    return openai_client
