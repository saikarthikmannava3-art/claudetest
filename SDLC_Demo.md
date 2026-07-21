# SDLC Agent Demo Guide

## Overview
This demo covers the SDLC workflow orchestrator defined in the `sdlc` skill. The orchestrator manages the AISDLC pipeline across two phases:

1. Initiative phase (run once per initiative)
2. Per-Jira phase (run for each Jira ticket)

The skill supports the following commands:

- `create <one-pager-path>` — start a new initiative workflow from a one-pager
- `status [initiative|jira-id]` — show current workflow status
- `continue [initiative|jira-id]` — resume a paused workflow
- `list` — list all active workflows
- `stage <N> [initiative|jira-id]` — jump to a specific stage

---

## Initiative Phase Agents (Stages 1-5)

| Stage | Agent | Purpose |
|-------|-------|---------|
| 1 | `sephora-prd-creator` | Generate the PRD / product intent |
| 2 | `sephora-acceptance-test-creator` | Create acceptance tests for the initiative |
| 3 | `sephora-arch-design-creator` | Generate the architecture design |
| 4 | `sephora-arch-reviewer` | Review the architecture design |
| 5 | `sephora-jira-creator` | Create Jira tickets for implementation |

---

## Per-Jira Phase Agents (Stages 6-14)

| Stage | Agent | Purpose |
|-------|-------|---------|
| 6 | `sephora-dependency-checker` | Validate dependencies and gating issues |
| 7 | `sephora-implementation-planner` | Build the implementation plan |
| 8 | `sephora-adr-reviewer` | Review architecture decision records (conditional) |
| 9 | `sephora-test-creator` | Generate tests for the Jira work item |
| 10 | `sephora-code-writer` | Implement the code for the Jira work item |
| 11 | `sephora-quality-gate-validator` | Run quality gate validation checks |
| 12 | built-in doc sync | Synchronize documentation |
| 13 | `sephora-pr-assembler` | Assemble pull request artifacts |
| 14 | `sephora-deployment-agent` | Deploy the change |

---

## Status Tracking
The workflow stores state in metadata files under:

- `sephora-project-docs/2026/{initiative_name}/metadata.json`
- `sephora-project-docs/2026/{initiative_name}/jiras/{jira-id}/metadata.json`

Artifacts are stored under matching `artifacts/` folders.

---

## Demo Script

### 1. Start a new workflow

```bash
/sdlc create path/to/one-pager.md
```

Explanation:
- Reads the one-pager
- Creates initiative directories
- Initializes workflow metadata
- Starts Stage 1 with `sephora-prd-creator`

### 2. Check initiative status

```bash
/sdlc status <initiative-name>
```

This shows:
- current stage
- phase progress
- initiated Jira count
- blocking conditions

### 3. List active workflows

```bash
/sdlc list
```

This shows all ongoing initiative and Jira workflows.

### 4. Resume a paused workflow

```bash
/sdlc continue <initiative-name>
```

or for a Jira workflow:

```bash
/sdlc continue <jira-id>
```

### 5. Jump to a specific stage

```bash
/sdlc stage 7 <jira-id>
```

This is useful for demoing stage-level control.

---

## Key Demo Messages

- The SDLC skill is an orchestrator, not a single agent.
- It splits work into initiative-level and per-Jira pipelines.
- It is designed to run both automated and human-approval stages.
- It uses a JSON metadata state machine to track progress and gate decisions.

---

## Suggested presentation flow

1. Introduce the purpose: convert one-pagers into action.
2. Explain the two-phase structure.
3. Show the command set.
4. Run `create`, `status`, `list`, `continue` live.
5. Emphasize the end-to-end coverage: PRD → tests → code → PR → deploy.
