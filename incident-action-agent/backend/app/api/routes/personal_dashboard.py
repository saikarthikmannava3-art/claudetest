"""
Personal Dashboard API Routes - Customized for each user
"""
from fastapi import APIRouter, HTTPException
from typing import List, Dict
from datetime import datetime, timedelta
import random

router = APIRouter()


# Mock data for Saikarthik - Marvels team lead, PDE project
MOCK_TEAM_DATA = {
    "user": {
        "name": "Sai Karthik Mannava",
        "email": "saikarthik.mannava@sephora.com",
        "role": "Team Lead",
        "team": "Marvels",
        "projects": ["PDE - Personalization Digital Experiences"]
    },
    "team_members": [
        {"name": "Suneel Kumar", "role": "Consultant", "status": "active"},
        {"name": "Team Member 2", "role": "Senior Developer", "status": "active"},
        {"name": "Team Member 3", "role": "Developer", "status": "active"},
        {"name": "Team Member 4", "role": "QA Engineer", "status": "active"},
    ]
}


@router.get("/summary")
async def get_dashboard_summary():
    """Get personalized dashboard summary for the user"""
    return {
        "success": True,
        "user": MOCK_TEAM_DATA["user"],
        "stats": {
            "my_tickets": 12,
            "team_tickets": 45,
            "in_progress": 8,
            "blocked": 2,
            "completed_this_week": 6,
            "upcoming_releases": 2
        },
        "quick_metrics": {
            "sprint_progress": 65,  # percentage
            "velocity": 38,  # story points
            "bugs_this_sprint": 3,
            "prs_pending_review": 5
        }
    }


@router.get("/my-tickets")
async def get_my_tickets():
    """Get current user's Jira tickets"""
    tickets = [
        {
            "key": "PDE-1302",
            "summary": "[Preview] Enhance DP-CMS in preview env to fetch future dated promos",
            "status": "Open",
            "priority": "Not Prioritized",
            "assignee": "Suneel Kumar",
            "reporter": "Sai Karthik Mannava",
            "created": "2026-01-29T10:52:00Z",
            "updated": datetime.now().isoformat(),
            "dueDate": "2026-02-27",
            "labels": ["P13N-MARVELS"],
            "epic": "[PlaceHolder]- NBO Enhancements",
            "estimate": 8,
            "description": "Currently, DP-CMS in the Preview environment does not fetch or surface future-dated promotional content."
        },
        {
            "key": "PDE-1298",
            "summary": "Optimize recommendation engine performance",
            "status": "In Progress",
            "priority": "High",
            "assignee": "Sai Karthik Mannava",
            "reporter": "Product Manager",
            "created": "2026-01-25T09:30:00Z",
            "updated": datetime.now().isoformat(),
            "dueDate": "2026-03-15",
            "labels": ["P13N-MARVELS", "PERFORMANCE"],
            "epic": "Personalization Engine V2",
            "estimate": 13
        },
        {
            "key": "PDE-1295",
            "summary": "Implement A/B testing framework for promo campaigns",
            "status": "In Review",
            "priority": "Medium",
            "assignee": "Team Member 2",
            "reporter": "Sai Karthik Mannava",
            "created": "2026-01-20T14:20:00Z",
            "updated": datetime.now().isoformat(),
            "dueDate": "2026-03-10",
            "labels": ["P13N-MARVELS", "AB-TESTING"],
            "epic": "Campaign Management",
            "estimate": 8
        }
    ]

    return {
        "success": True,
        "total": len(tickets),
        "tickets": tickets
    }


@router.get("/team-tickets")
async def get_team_tickets():
    """Get Marvels team's tickets"""
    # Generate mock tickets for the team
    statuses = ["Open", "In Progress", "In Review", "Blocked", "Done"]
    priorities = ["Critical", "High", "Medium", "Low"]

    team_tickets = []
    for i in range(15):
        ticket_num = 1300 + i
        team_tickets.append({
            "key": f"PDE-{ticket_num}",
            "summary": f"Marvels team task {i+1}",
            "status": random.choice(statuses),
            "priority": random.choice(priorities),
            "assignee": random.choice([m["name"] for m in MOCK_TEAM_DATA["team_members"]]),
            "labels": ["P13N-MARVELS"],
            "estimate": random.choice([3, 5, 8, 13])
        })

    return {
        "success": True,
        "total": len(team_tickets),
        "team": "Marvels",
        "tickets": team_tickets
    }


@router.get("/sprint-progress")
async def get_sprint_progress():
    """Get current sprint progress for Marvels team"""
    return {
        "success": True,
        "sprint": {
            "name": "Sprint 2026.06",
            "startDate": "2026-02-10",
            "endDate": "2026-02-24",
            "goal": "Complete NBO enhancements and optimize recommendation engine",
            "daysRemaining": 7,
            "progress": {
                "totalPoints": 89,
                "completedPoints": 58,
                "inProgressPoints": 21,
                "notStartedPoints": 10
            },
            "tickets": {
                "total": 18,
                "done": 11,
                "inProgress": 5,
                "blocked": 1,
                "notStarted": 1
            }
        }
    }


@router.get("/team-velocity")
async def get_team_velocity():
    """Get Marvels team velocity over last 6 sprints"""
    return {
        "success": True,
        "team": "Marvels",
        "sprints": [
            {"name": "Sprint 2026.01", "committed": 75, "completed": 72, "velocity": 72},
            {"name": "Sprint 2026.02", "committed": 80, "completed": 78, "velocity": 78},
            {"name": "Sprint 2026.03", "committed": 85, "completed": 82, "velocity": 82},
            {"name": "Sprint 2026.04", "committed": 82, "committed": 85, "velocity": 85},
            {"name": "Sprint 2026.05", "committed": 90, "completed": 87, "velocity": 87},
            {"name": "Sprint 2026.06", "committed": 89, "completed": 58, "velocity": null}  # Current sprint
        ],
        "averageVelocity": 81
    }


@router.get("/upcoming-releases")
async def get_upcoming_releases():
    """Get upcoming releases for PDE project"""
    return {
        "success": True,
        "releases": [
            {
                "name": "Digital 2026.06",
                "releaseDate": "2026-03-15",
                "status": "In Progress",
                "completionPercentage": 75,
                "ticketsTotal": 45,
                "ticketsCompleted": 34,
                "features": [
                    "NBO Enhancements",
                    "Recommendation Engine V2",
                    "A/B Testing Framework"
                ]
            },
            {
                "name": "Digital 2026.07",
                "releaseDate": "2026-04-12",
                "status": "Planning",
                "completionPercentage": 15,
                "ticketsTotal": 38,
                "ticketsCompleted": 6,
                "features": [
                    "Personalization API v3",
                    "Customer Segmentation Engine"
                ]
            }
        ]
    }


@router.get("/team-members")
async def get_team_members():
    """Get Marvels team members and their current work"""
    return {
        "success": True,
        "team": "Marvels",
        "lead": MOCK_TEAM_DATA["user"]["name"],
        "members": MOCK_TEAM_DATA["team_members"],
        "workload": [
            {"member": "Suneel Kumar", "activeTickets": 3, "totalPoints": 21, "capacity": 80},
            {"member": "Team Member 2", "activeTickets": 2, "totalPoints": 13, "capacity": 65},
            {"member": "Team Member 3", "activeTickets": 4, "totalPoints": 26, "capacity": 95},
            {"member": "Team Member 4", "activeTickets": 2, "totalPoints": 8, "capacity": 40}
        ]
    }


@router.get("/recent-activity")
async def get_recent_activity():
    """Get recent activity feed for the user"""
    activities = [
        {
            "type": "ticket_updated",
            "title": "PDE-1302 updated",
            "description": "Status changed to In Progress by Suneel Kumar",
            "timestamp": (datetime.now() - timedelta(hours=1)).isoformat(),
            "icon": "ticket"
        },
        {
            "type": "pr_merged",
            "title": "PR #234 merged",
            "description": "Optimize DP-CMS preview environment",
            "timestamp": (datetime.now() - timedelta(hours=3)).isoformat(),
            "icon": "git"
        },
        {
            "type": "comment_added",
            "title": "New comment on PDE-1298",
            "description": "Performance benchmarks look good",
            "timestamp": (datetime.now() - timedelta(hours=5)).isoformat(),
            "icon": "comment"
        },
        {
            "type": "meeting_scheduled",
            "title": "Sprint Planning 2026.07",
            "description": "Scheduled for March 18, 2026 at 10:00 AM",
            "timestamp": (datetime.now() - timedelta(days=1)).isoformat(),
            "icon": "calendar"
        }
    ]

    return {
        "success": True,
        "activities": activities
    }
