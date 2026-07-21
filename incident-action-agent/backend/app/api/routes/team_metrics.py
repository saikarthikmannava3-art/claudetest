"""
Team Metrics API - Syncs real data from Jira
Provides manager dashboard metrics based on actual Jira data
"""

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import List, Optional, Dict
import httpx
from datetime import datetime, timedelta
import os
from dotenv import load_dotenv
import logging

# Load environment variables
load_dotenv('.env.jira')

router = APIRouter()
logger = logging.getLogger(__name__)

# Jira Configuration
JIRA_BASE_URL = os.getenv('JIRA_BASE_URL', 'https://jira.sephora.com')
JIRA_EMAIL = os.getenv('JIRA_EMAIL', '')
JIRA_API_TOKEN = os.getenv('JIRA_API_TOKEN', '')
JIRA_PROJECTS = os.getenv('JIRA_PROJECTS', 'PDE').split(',')


# ==================== Models ====================

class TeamMemberMetrics(BaseModel):
    """Team member with real Jira metrics"""
    id: str
    name: str
    email: str
    avatar: str
    role: str
    metrics: Dict
    status: str
    currentSprint: Dict


class TeamMetrics(BaseModel):
    """Aggregated team metrics"""
    sprintVelocity: int
    avgResponseTime: float
    teamCapacity: int
    codeReviewTime: float
    totalMembers: int
    activeIssues: int


# ==================== Helper Functions ====================

def create_jira_headers() -> dict:
    """Create Bearer token headers for Sephora on-premise Jira (PAT auth)"""
    return {
        "Authorization": f"Bearer {JIRA_API_TOKEN}",
        "Content-Type": "application/json",
        "Accept": "application/json"
    }


async def fetch_current_sprint(project_key: str) -> Optional[Dict]:
    """Fetch current/active sprint for a project"""
    headers = create_jira_headers()

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            # Get board ID for project
            boards_response = await client.get(
                f"{JIRA_BASE_URL}/rest/agile/1.0/board",
                headers=headers,
                params={"projectKeyOrId": project_key, "type": "scrum"}
            )

            if boards_response.status_code == 200:
                boards = boards_response.json().get('values', [])
                if boards:
                    board_id = boards[0]['id']

                    # Get active sprint
                    sprints_response = await client.get(
                        f"{JIRA_BASE_URL}/rest/agile/1.0/board/{board_id}/sprint",
                        headers=headers,
                        params={"state": "active"}
                    )

                    if sprints_response.status_code == 200:
                        sprints = sprints_response.json().get('values', [])
                        if sprints:
                            return sprints[0]

        return None
    except Exception as e:
        logger.error(f"Error fetching sprint: {str(e)}")
        return None


async def fetch_team_members() -> List[TeamMemberMetrics]:
    """Fetch team members from Jira with their metrics"""
    headers = create_jira_headers()
    team_members = []
    user_stats = {}

    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            # Fetch issues from all configured projects
            for project in JIRA_PROJECTS:
                project = project.strip()

                # Get sprint for this project
                sprint = await fetch_current_sprint(project)
                sprint_id = sprint['id'] if sprint else None

                # JQL query for current sprint or recent issues
                if sprint_id:
                    jql = f'project = {project} AND sprint = {sprint_id}'
                else:
                    # Last 2 weeks if no active sprint
                    two_weeks_ago = (datetime.now() - timedelta(days=14)).strftime('%Y-%m-%d')
                    jql = f'project = {project} AND updated >= "{two_weeks_ago}"'

                response = await client.get(
                    f"{JIRA_BASE_URL}/rest/api/2/search",
                    headers=headers,
                    params={
                        "jql": jql,
                        "fields": "assignee,status,created,updated,resolutiondate,priority,issuetype",
                        "maxResults": 100
                    }
                )

                if response.status_code == 200:
                    data = response.json()

                    for issue in data.get('issues', []):
                        assignee = issue['fields'].get('assignee')
                        if not assignee:
                            continue

                        user_id = assignee.get('key') or assignee.get('name') or assignee.get('accountId', '')

                        if user_id not in user_stats:
                            user_stats[user_id] = {
                                'name': assignee['displayName'],
                                'email': assignee.get('emailAddress', ''),
                                'avatar': assignee.get('avatarUrls', {}).get('48x48', ''),
                                'total_issues': 0,
                                'completed': 0,
                                'in_progress': 0,
                                'todo': 0,
                                'bugs': 0,
                                'response_times': []
                            }

                        stats = user_stats[user_id]
                        stats['total_issues'] += 1

                        # Count by status
                        status = issue['fields']['status']['name'].lower()
                        if status in ['done', 'closed', 'resolved']:
                            stats['completed'] += 1
                        elif status in ['in progress', 'in review', 'in development']:
                            stats['in_progress'] += 1
                        else:
                            stats['todo'] += 1

                        # Count bugs
                        if issue['fields']['issuetype']['name'].lower() == 'bug':
                            stats['bugs'] += 1

                        # Calculate response time (created to first update)
                        created = datetime.fromisoformat(issue['fields']['created'].replace('Z', '+00:00'))
                        updated = datetime.fromisoformat(issue['fields']['updated'].replace('Z', '+00:00'))
                        response_time = (updated - created).total_seconds() / 3600  # hours
                        if response_time > 0:
                            stats['response_times'].append(response_time)

            # Convert to TeamMemberMetrics
            for user_id, stats in user_stats.items():
                # Calculate average response time
                avg_response = (
                    sum(stats['response_times']) / len(stats['response_times'])
                    if stats['response_times'] else 0
                )

                # Calculate completion rate
                completion_rate = (
                    int((stats['completed'] / stats['total_issues']) * 100)
                    if stats['total_issues'] > 0 else 0
                )

                # Determine role based on activity
                if stats['completed'] >= 15:
                    role = 'Senior Engineer'
                elif stats['completed'] >= 10:
                    role = 'Engineer II'
                else:
                    role = 'Engineer I'

                # Determine status (simplified)
                status = 'available' if stats['in_progress'] < 5 else 'busy'

                team_members.append(TeamMemberMetrics(
                    id=user_id,
                    name=stats['name'],
                    email=stats['email'],
                    avatar=stats['avatar'] or stats['name'][:2].upper(),
                    role=role,
                    metrics={
                        'tasksCompleted': stats['completed'],
                        'codeReviews': int(stats['completed'] * 0.6),  # Estimate
                        'incidentsResolved': stats['bugs'],
                        'avgResponseTime': f"{avg_response:.1f}",
                        'nextOneOnOne': None  # Would come from calendar integration
                    },
                    status=status,
                    currentSprint={
                        'committed': stats['total_issues'],
                        'completed': stats['completed'],
                        'inProgress': stats['in_progress']
                    }
                ))

        return sorted(team_members, key=lambda x: x.metrics['tasksCompleted'], reverse=True)

    except Exception as e:
        logger.error(f"Error fetching team members: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


async def calculate_team_metrics(team_members: List[TeamMemberMetrics]) -> TeamMetrics:
    """Calculate aggregated team metrics"""
    if not team_members:
        return TeamMetrics(
            sprintVelocity=0,
            avgResponseTime=0,
            teamCapacity=0,
            codeReviewTime=0,
            totalMembers=0,
            activeIssues=0
        )

    total_completed = sum(m.metrics['tasksCompleted'] for m in team_members)
    total_in_progress = sum(m.currentSprint['inProgress'] for m in team_members)
    total_committed = sum(m.currentSprint['committed'] for m in team_members)

    avg_response_times = [
        float(m.metrics['avgResponseTime'])
        for m in team_members
        if m.metrics['avgResponseTime'] != '0.0'
    ]
    avg_response = sum(avg_response_times) / len(avg_response_times) if avg_response_times else 0

    # Calculate capacity (percentage of committed work completed)
    capacity = int((total_completed / total_committed) * 100) if total_committed > 0 else 0

    return TeamMetrics(
        sprintVelocity=total_completed,
        avgResponseTime=round(avg_response, 1),
        teamCapacity=min(capacity, 100),
        codeReviewTime=round(avg_response * 1.5, 1),  # Estimate
        totalMembers=len(team_members),
        activeIssues=total_in_progress
    )


# ==================== API Routes ====================

@router.get("/team")
async def get_team_data():
    """
    Get real team data from Jira
    Returns team members with their actual metrics
    """
    try:
        if not JIRA_API_TOKEN:
            raise HTTPException(
                status_code=400,
                detail="Jira not configured. Please set up Jira integration first."
            )

        team_members = await fetch_team_members()
        team_metrics = await calculate_team_metrics(team_members)

        return {
            "success": True,
            "teamMembers": [member.dict() for member in team_members],
            "teamMetrics": team_metrics.dict(),
            "syncedAt": datetime.now().isoformat(),
            "source": "Jira",
            "projects": JIRA_PROJECTS
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Team data error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/velocity")
async def get_sprint_velocity(
    project: str = Query("SEP", description="Project key"),
    sprints: int = Query(5, description="Number of sprints to analyze", ge=1, le=10)
):
    """
    Get sprint velocity trend for a project
    """
    headers = create_jira_headers()

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            # Get board for project
            boards_response = await client.get(
                f"{JIRA_BASE_URL}/rest/agile/1.0/board",
                headers=headers,
                params={"projectKeyOrId": project, "type": "scrum"}
            )

            if boards_response.status_code != 200:
                raise HTTPException(status_code=404, detail="Board not found")

            boards = boards_response.json().get('values', [])
            if not boards:
                raise HTTPException(status_code=404, detail="No scrum board found for project")

            board_id = boards[0]['id']

            # Get recent sprints
            sprints_response = await client.get(
                f"{JIRA_BASE_URL}/rest/agile/1.0/board/{board_id}/sprint",
                headers=headers,
                params={"state": "closed,active", "maxResults": sprints}
            )

            if sprints_response.status_code != 200:
                raise HTTPException(status_code=500, detail="Failed to fetch sprints")

            sprint_data = []
            for sprint in sprints_response.json().get('values', []):
                # Get issues for this sprint
                issues_response = await client.get(
                    f"{JIRA_BASE_URL}/rest/agile/1.0/sprint/{sprint['id']}/issue",
                    headers=headers,
                    params={"fields": "status,issuetype,storyPoints,customfield_10016"}
                )

                if issues_response.status_code == 200:
                    issues = issues_response.json().get('issues', [])
                    completed = sum(
                        1 for i in issues
                        if i['fields']['status']['name'].lower() in ['done', 'closed', 'resolved']
                    )

                    sprint_data.append({
                        "name": sprint['name'],
                        "completed": completed,
                        "total": len(issues),
                        "completionRate": int((completed / len(issues)) * 100) if issues else 0
                    })

            return {
                "success": True,
                "project": project,
                "sprints": sprint_data,
                "avgVelocity": int(sum(s['completed'] for s in sprint_data) / len(sprint_data)) if sprint_data else 0
            }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Velocity error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
