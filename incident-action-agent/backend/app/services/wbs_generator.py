import os
import json
import logging
from typing import Dict, List, Any
from anthropic import Anthropic

logger = logging.getLogger(__name__)


class WBSGenerator:
    """
    Generate Work Breakdown Structure from PRD using Claude AI.

    This service analyzes a PRD document and creates:
    - Comprehensive PRD summary
    - Epic breakdown
    - Detailed Jira-ready tickets
    - Story point estimates
    - Sprint planning
    - Critical path analysis
    - Missing/hidden work identification
    """

    def __init__(self, team_structure: Dict[str, int], constraints: Dict[str, Any]):
        self.team_structure = team_structure
        self.constraints = constraints
        self.client = None

        # Try to initialize Anthropic client
        api_key = os.getenv("ANTHROPIC_API_KEY")
        if api_key:
            self.client = Anthropic(api_key=api_key)
        else:
            logger.warning("ANTHROPIC_API_KEY not set. WBS generation will use fallback mode.")

    async def generate(self, prd_content: str) -> Dict[str, Any]:
        """Generate complete WBS from PRD content"""

        if self.client:
            return await self._generate_with_ai(prd_content)
        else:
            return self._generate_fallback(prd_content)

    async def _generate_with_ai(self, prd_content: str) -> Dict[str, Any]:
        """Generate WBS using Claude AI"""

        prompt = self._build_prompt(prd_content)

        try:
            message = self.client.messages.create(
                model="claude-sonnet-4-5-20250929",
                max_tokens=16000,
                temperature=0.3,
                messages=[
                    {
                        "role": "user",
                        "content": prompt
                    }
                ]
            )

            # Parse the response
            response_text = message.content[0].text

            # Extract JSON from the response
            # Claude will return structured JSON
            wbs_data = self._parse_ai_response(response_text)

            return wbs_data

        except Exception as e:
            logger.error(f"Error calling Claude API: {str(e)}", exc_info=True)
            return self._generate_fallback(prd_content)

    def _build_prompt(self, prd_content: str) -> str:
        """Build the prompt for Claude AI"""

        team_info = f"""
Team Structure:
- Product Manager: {self.team_structure.get('productManager', 1)}
- Designer: {self.team_structure.get('designer', 1)}
- Frontend Engineers: {self.team_structure.get('frontendEngineers', 2)}
- Backend Engineers: {self.team_structure.get('backendEngineers', 2)}
- QA Engineer: {self.team_structure.get('qaEngineer', 1)}
- DevOps Engineer: {self.team_structure.get('devopsEngineer', 1)}
- Engineering Manager / Tech Lead: {self.team_structure.get('techLead', 1)}
"""

        constraints_info = f"""
Constraints:
- Need demoable value early: {self.constraints.get('demoableValueEarly', True)}
- Internal engineering workflow product: {self.constraints.get('internalProduct', True)}
- Jira integration priority: {self.constraints.get('jiraIntegrationPriority', 'high')}
- Agentic AI recommendations must be human-reviewed: {self.constraints.get('aiHumanReview', True)}
- MVP should be practical, not overbuilt: {self.constraints.get('mvpFocus', True)}
"""

        return f"""You are a senior engineering program manager, scrum lead, and technical architect.

I am giving you a PRD for an internal engineering product. Your job is to read it carefully and convert it into a delivery-ready execution package.

{team_info}

{constraints_info}

Here is the PRD:

{prd_content}

Please analyze this PRD and generate a comprehensive Work Breakdown Structure in JSON format with the following structure:

{{
  "prdSummary": {{
    "problemStatement": "...",
    "targetUsers": "...",
    "businessValue": "...",
    "mvpScope": "...",
    "outOfScope": "..."
  }},
  "epics": [
    {{
      "id": "EPIC-1",
      "name": "Epic name",
      "objective": "What this epic achieves",
      "phase": "MVP" or "Later"
    }}
  ],
  "tickets": [
    {{
      "id": "TICKET-1",
      "type": "Story|Task|Bug|Spike|Epic",
      "title": "Jira-friendly title",
      "description": "Detailed description",
      "acceptanceCriteria": ["Criterion 1", "Criterion 2"],
      "storyPoints": 1|2|3|5|8|13,
      "assignee": "Frontend Engineer|Backend Engineer|QA Engineer|DevOps Engineer|Designer|Product Manager",
      "sprint": 1,
      "labels": ["P13N-MARVELS", "MVP", ...],
      "component": "Frontend|Backend|DevOps|Testing|Design",
      "dependencies": ["TICKET-X", ...]
    }}
  ],
  "sprints": [
    {{
      "sprintNumber": 1,
      "goal": "Sprint goal",
      "tickets": [...tickets for this sprint...],
      "demoMilestone": "What will be demoed"
    }}
  ],
  "criticalPath": [
    "Critical dependency 1",
    "Critical dependency 2"
  ],
  "missingWork": [
    "Database migrations",
    "Authentication setup",
    "CI/CD pipeline",
    ...
  ],
  "estimatedDuration": "3-5 weeks",
  "teamSize": 8
}}

Important rules:
- Be implementation-oriented, not aspirational
- If requirements are unclear, create a Spike ticket instead of guessing
- Separate MVP from later phases
- Include frontend, backend, QA, design, DevOps, security, analytics, data, and integration work
- Make ticket titles Jira-friendly
- Acceptance criteria must be testable
- Use role-based assignment
- Respect dependencies and sequencing
- Group work so demoable value appears early
- Use Fibonacci sequence for story points: 1, 2, 3, 5, 8, 13
- All tickets should have the label "P13N-MARVELS"

Return ONLY the JSON object, no additional text."""

    def _parse_ai_response(self, response_text: str) -> Dict[str, Any]:
        """Parse Claude's response and extract JSON"""

        # Try to find JSON in the response
        try:
            # Remove markdown code blocks if present
            response_text = response_text.strip()
            if response_text.startswith("```json"):
                response_text = response_text[7:]
            if response_text.startswith("```"):
                response_text = response_text[3:]
            if response_text.endswith("```"):
                response_text = response_text[:-3]

            response_text = response_text.strip()

            # Parse JSON
            wbs_data = json.loads(response_text)

            return wbs_data

        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse AI response as JSON: {str(e)}")
            # Return a basic fallback structure
            return self._generate_fallback("")

    def _generate_fallback(self, prd_content: str) -> Dict[str, Any]:
        """Generate a basic WBS when AI is not available"""

        logger.info("Using fallback WBS generation")

        # Create a basic structure based on common patterns
        return {
            "prdSummary": {
                "problemStatement": "AI service unavailable. Please configure ANTHROPIC_API_KEY or manually create tickets.",
                "targetUsers": "Engineering teams",
                "businessValue": "Improved productivity and workflow automation",
                "mvpScope": "Basic functionality with manual ticket creation",
                "outOfScope": "Advanced AI features until API key is configured"
            },
            "epics": [
                {
                    "id": "EPIC-1",
                    "name": "Foundation Setup",
                    "objective": "Set up basic infrastructure and authentication",
                    "phase": "MVP"
                },
                {
                    "id": "EPIC-2",
                    "name": "Core Features",
                    "objective": "Implement primary user workflows",
                    "phase": "MVP"
                },
                {
                    "id": "EPIC-3",
                    "name": "Integrations",
                    "objective": "Connect with external services (Jira, etc.)",
                    "phase": "Later"
                }
            ],
            "tickets": [
                {
                    "id": "SPIKE-1",
                    "type": "Spike",
                    "title": "Configure Anthropic API Key for AI-powered WBS Generation",
                    "description": "Set up ANTHROPIC_API_KEY in backend/.env to enable AI-powered Work Breakdown Structure generation from PRD documents.",
                    "acceptanceCriteria": [
                        "ANTHROPIC_API_KEY is set in environment variables",
                        "WBS generation successfully uses Claude AI",
                        "Generated tickets are comprehensive and well-structured"
                    ],
                    "storyPoints": 1,
                    "assignee": "DevOps Engineer",
                    "sprint": 1,
                    "labels": ["P13N-MARVELS", "MVP", "Setup"],
                    "component": "DevOps",
                    "dependencies": []
                },
                {
                    "id": "TASK-1",
                    "type": "Task",
                    "title": "Manual PRD Analysis and Ticket Creation",
                    "description": "Manually analyze the PRD content and create Jira tickets until AI service is configured.",
                    "acceptanceCriteria": [
                        "PRD is reviewed and understood",
                        "Tickets are created in Jira",
                        "Story points are estimated"
                    ],
                    "storyPoints": 5,
                    "assignee": "Product Manager",
                    "sprint": 1,
                    "labels": ["P13N-MARVELS", "MVP"],
                    "component": "Planning",
                    "dependencies": []
                }
            ],
            "sprints": [
                {
                    "sprintNumber": 1,
                    "goal": "Configure AI services and create initial backlog",
                    "tickets": [
                        {
                            "id": "SPIKE-1",
                            "type": "Spike",
                            "title": "Configure Anthropic API Key for AI-powered WBS Generation",
                            "description": "Set up ANTHROPIC_API_KEY in backend/.env",
                            "acceptanceCriteria": ["API key configured"],
                            "storyPoints": 1,
                            "assignee": "DevOps Engineer",
                            "sprint": 1,
                            "labels": ["P13N-MARVELS", "MVP"],
                            "component": "DevOps",
                            "dependencies": []
                        }
                    ],
                    "demoMilestone": "AI-powered WBS generation working"
                }
            ],
            "criticalPath": [
                "Configure Anthropic API key to enable AI features",
                "Upload and analyze PRD document",
                "Generate comprehensive ticket backlog"
            ],
            "missingWork": [
                "Anthropic API key configuration",
                "PRD document upload and parsing",
                "AI prompt engineering for ticket generation"
            ],
            "estimatedDuration": "Unable to estimate without AI analysis",
            "teamSize": sum(self.team_structure.values()) if self.team_structure else 8
        }
