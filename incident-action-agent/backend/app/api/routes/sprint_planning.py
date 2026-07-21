from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import logging
from app.services.wbs_generator import WBSGenerator

router = APIRouter()
logger = logging.getLogger(__name__)


class TeamStructure(BaseModel):
    productManager: int = 1
    designer: int = 1
    frontendEngineers: int = 2
    backendEngineers: int = 2
    qaEngineer: int = 1
    devopsEngineer: int = 1
    techLead: int = 1


class ProjectConstraints(BaseModel):
    demoableValueEarly: bool = True
    internalProduct: bool = True
    jiraIntegrationPriority: str = "high"
    aiHumanReview: bool = True
    mvpFocus: bool = True


class GenerateWBSRequest(BaseModel):
    prdContent: str
    teamStructure: TeamStructure
    constraints: ProjectConstraints


class PRDSummary(BaseModel):
    problemStatement: str
    targetUsers: str
    businessValue: str
    mvpScope: str
    outOfScope: str


class Epic(BaseModel):
    id: str
    name: str
    objective: str
    phase: str  # MVP or Later


class Ticket(BaseModel):
    id: str
    type: str  # Story, Task, Bug, Spike, Epic
    title: str
    description: str
    acceptanceCriteria: List[str]
    storyPoints: int
    assignee: str
    sprint: int
    labels: List[str]
    component: str
    dependencies: List[str]


class SprintPlan(BaseModel):
    sprintNumber: int
    goal: str
    tickets: List[Ticket]
    demoMilestone: str


class WBSResponse(BaseModel):
    prdSummary: PRDSummary
    epics: List[Epic]
    tickets: List[Ticket]
    sprints: List[SprintPlan]
    criticalPath: List[str]
    missingWork: List[str]
    estimatedDuration: str
    teamSize: int


@router.post("/generate-wbs", response_model=WBSResponse)
async def generate_wbs(request: GenerateWBSRequest):
    """
    Generate a Work Breakdown Structure from a PRD document.

    This endpoint uses AI to analyze the PRD and create:
    - PRD summary
    - Epic breakdown
    - Jira-ready tickets with story points
    - Sprint planning
    - Critical path analysis
    - Missing work identification
    """
    try:
        logger.info("Generating WBS from PRD content")

        # Initialize WBS generator
        generator = WBSGenerator(
            team_structure=request.teamStructure.dict(),
            constraints=request.constraints.dict()
        )

        # Generate WBS
        wbs_data = await generator.generate(request.prdContent)

        return wbs_data

    except Exception as e:
        logger.error(f"Error generating WBS: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Failed to generate WBS: {str(e)}")


@router.post("/export-jira-csv")
async def export_jira_csv(tickets: List[Ticket]):
    """
    Export tickets to Jira-compatible CSV format
    """
    try:
        # Generate CSV content
        csv_rows = [
            "Issue Type,Summary,Description,Story Points,Assignee,Sprint,Labels,Component"
        ]

        for ticket in tickets:
            row = [
                ticket.type,
                f'"{ticket.title}"',
                f'"{ticket.description}"',
                str(ticket.storyPoints),
                ticket.assignee,
                str(ticket.sprint),
                ";".join(ticket.labels),
                ticket.component,
            ]
            csv_rows.append(",".join(row))

        csv_content = "\n".join(csv_rows)

        return {
            "csv": csv_content,
            "filename": "jira-import.csv"
        }

    except Exception as e:
        logger.error(f"Error exporting to CSV: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Failed to export CSV: {str(e)}")
