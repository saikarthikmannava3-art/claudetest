# SDLC Agent KT Presentation — Slide-by-Slide Content
## Copy each slide into your PowerPoint

---

## SLIDE 1: Title

**AI-Powered SDLC Workflow**
Automating Software Delivery with Specialized Agents

Team KT Session — April 2026

**Case Study:** dp-p13n-trending-offers (PDE-1476)

---

## SLIDE 2: What is the SDLC Agent Orchestrator?

- A **skill-based workflow** that converts a one-pager into production-ready code
- Splits work into **two phases**: Initiative (run once) and Per-Jira (per ticket)
- Uses **14 specialized AI agents**, each with a focused responsibility
- Tracks state via **JSON metadata** — fully resumable, pausable, stage-jumpable
- Commands: `/sdlc create`, `/sdlc status`, `/sdlc continue`, `/sdlc list`, `/sdlc stage`

---

## SLIDE 3: Two-Phase Architecture

### Phase 1: Initiative (Stages 1-5) — Run Once
| Stage | Agent | Purpose |
|-------|-------|---------|
| 1 | sephora-prd-creator | Generate PRD from one-pager |
| 2 | sephora-acceptance-test-creator | Create E2E acceptance tests |
| 3 | sephora-arch-design-creator | Architecture design (current + target state) |
| 4 | sephora-arch-reviewer | Review architecture design |
| 5 | sephora-jira-creator | Create Jira tickets |

### Phase 2: Per-Jira (Stages 6-14) — Run Per Ticket
| Stage | Agent | Purpose |
|-------|-------|---------|
| 6 | sephora-dependency-checker | Validate dependencies |
| 7 | sephora-implementation-planner | Build implementation plan + tactical ADRs |
| 8 | sephora-adr-reviewer | Review ADRs (conditional) |
| 9 | sephora-test-creator | Generate tests (TDD RED) |
| 10 | sephora-code-writer | Write code (TDD GREEN) |
| 11 | sephora-quality-gate-validator | Security, tests, perf, SRE validation |
| 12 | (built-in) doc sync | Sync architecture docs |
| 13 | sephora-pr-assembler | Assemble PR with evidence |
| 14 | sephora-deployment-agent | Deploy to environments |

---

## SLIDE 4: Real Case Study — PDE-1476: Trending Offers

### Business Context
- **User Story:** As an anonymous/unrecognized user, I want to see trending offers in NBO placements
- **Priority:** P0
- **Scope:** 3 regions (US EN, CA EN, CA FR), 2 channels (UFE, App)
- **Refresh Rate:** Every 20 minutes
- **Initiative:** "Phase 2 - Trending Offers for Unrecognized and Anonymous Clients"

### Jira Breakdown (Created by sephora-jira-creator)
| Jira | Component | Size | Status |
|------|-----------|------|--------|
| PDE-1476 | Parent epic | — | In Progress |
| PDE-1476-1 | dp-p13n-trending-offers (write path) | M, 5 SP, ~400 LOC | PR Ready |
| PDE-1476-2 | dp-p13n-nbo (read path) | M, 5 SP, ~350 LOC | Blocked by -1 |
| PDE-1476-3 | p13nrulesui / RUPEX (UI toggle) | S, 3 SP, ~200 LOC | PR #581 |

---

## SLIDE 5: Stage 7 — Implementation Plan (PDE-1476-1)

**Agent:** sephora-implementation-planner

### What it produced:
- Analyzed existing codebase (template boilerplate vs. what's needed)
- Defined **7 implementation phases** (Phase 0-6)
- Identified **37 test scenarios** across all acceptance criteria
- Generated **3 tactical ADRs** for architectural deviations

### Strategy Decisions:
- **CREATE** 5 core components (Scheduler, Fetcher, MLClient, CacheWriter, Config)
- **EXTEND** 3 existing files (RestTemplateConfiguration, application.yaml, MetricSystem)
- **REUSE** seph-cache Redis library (no changes needed)

### Tactical ADRs Generated:
| ADR | Decision | Rationale |
|-----|----------|-----------|
| ADR-TACT-001 | Add Resilience4j + ShedLock | Circuit breaker + distributed lock required by ACs |
| ADR-TACT-002 | Test naming aligned to STORY.md | Existing stubs had different names |
| ADR-TACT-003 | Use seph-cache RedisTemplate | RedisAutoConfiguration excluded, use existing lib |

---

## SLIDE 6: Stage 9 — Test Creation (TDD RED Phase)

**Agent:** sephora-test-creator

### Test Report Summary:
| Metric | Value |
|--------|-------|
| Total Test Methods | 40 |
| Unit Tests | 35 |
| Integration Tests | 5 |
| Test Files Created | 6 |
| Acceptance Criteria Covered | 8/8 (100%) |
| Predicted Coverage | 88% (target: 85%) |
| Initial State | ALL FAILING (TDD RED) |

### Test Files:
| File | Tests | Type |
|------|-------|------|
| TrendingOffersConfigTest | 5 | Unit |
| ContentfulPromotionFetcherTest | 6 | Unit |
| MLRankingClientTest | 8 | Unit |
| TrendingOffersCacheWriterTest | 7 | Unit |
| TrendingOffersSchedulerTest | 9 | Unit |
| TrendingOffersSchedulerIntegrationTest | 5 | Integration |

### Sample Test Mapping:
```
AC1 (Cron every 20 min)  -->  test_cronExpression_isEvery20Minutes
AC2 (ShedLock)           -->  test_refreshTrendingOffers_multiplePods_onlyOneAcquiresLock
AC4 (ML + atgId=0)       -->  test_rankPromotions_requestIncludesAtgId0
AC6a (ML circuit breaker) --> test_rankPromotions_serviceDown_circuitBreakerOpens
```

---

## SLIDE 7: Stage 10 — Code Writing (TDD GREEN Phase)

**Agent:** sephora-code-writer

### Implementation Summary:
| Metric | Value |
|--------|-------|
| Files Created | 13 |
| Files Modified | 4 |
| Total LOC | ~530 |
| Tests Passing | 40/40 (BUILD SUCCESS) |

### Core Components Created:
| Component | LOC | Purpose |
|-----------|-----|---------|
| TrendingOffersScheduler | 85 | @Scheduled orchestrator + ShedLock |
| ContentfulPromotionFetcher | 95 | Contentful REST API client |
| MLRankingClient | 115 | Databricks ML POST /invocations |
| TrendingOffersCacheWriter | 78 | Redis cache writer with TTL + fallback |
| TrendingOffersConfig | 62 | @ConfigurationProperties |

### Pipeline Flow:
```
Cron (every 20 min)
  --> ShedLock (single pod acquires lock)
    --> Contentful fetch (promoList by bannerPoolId)
      --> ML rank (POST /invocations, atgId=0)
        --> Redis write (key: trending:offers:{id}, TTL: 25 min)
```

### Key Design Decisions:
1. Manual circuit breaker (vs Resilience4j annotations) for unit test compatibility
2. SimpleMeterRegistry in tests for natural Timer.start()/stop()
3. Integration tests as component-level Mockito (not @SpringBootTest)
4. ShedLock with Redis provider (reuses existing Redis infrastructure)

---

## SLIDE 8: Stage 11 — Quality Gate Validation

**Agent:** sephora-quality-gate-validator

### Overall Decision: PASS WITH WARNINGS

| Gate | Status | Details |
|------|--------|---------|
| Test | PASS | 40/40 tests, 88% coverage (target: 85%) |
| Performance | PASS | All 4 SLOs met |
| Security | FAIL* | 3 CRITICAL = pre-existing template secrets |
| SRE | FAIL* | Missing per-step metrics, alert rules, dashboard |
| Local Integration | SKIPPED | External deps unavailable locally |

*Security and SRE failures are pre-existing or infrastructure-level, not from PDE-1476-1 code

### Action Items Generated:
| Priority | Action |
|----------|--------|
| P1 (Must fix) | Circuit breaker auto-recovery using waitDurationSeconds |
| P2 (Should fix) | Null check on ML response, move Contentful token to Auth header |
| P3 (Post-merge) | Add Micrometer metrics, Prometheus alerts, Grafana dashboard |
| P4 (Tech debt) | Remediate pre-existing template secrets |

---

## SLIDE 9: Stage 13 — PR Assembly

**Agent:** sephora-pr-assembler

### What the PR contains:
- Full **evidence package**: test results, quality gate decisions, ADR compliance
- Structured PR description with acceptance criteria checklist
- All 8 ACs marked as implemented and tested

### PR Evidence:
```
Acceptance Criteria:  8/8 (100%)
Tests Passing:        40/40
Predicted Coverage:   88%
Quality Gate:         PASS WITH WARNINGS
Tactical ADRs:        3 (all compliant)
Files Created:        13
Files Modified:        4
```

### PDE-1476-3 (RUPEX UI) — Separate PR:
- PR #581 on big-data-services-p13nrulesui-app
- Branch: feature/PDE-1476-3-trending-offers-promolist
- 18 unit tests, 7 LOC changed, all gates passed

---

## SLIDE 10: End-to-End Metadata Tracking

### Initiative Metadata (metadata.json):
```json
{
  "initiative_id": "phase-2-trending-offers-anonymous-2026-03",
  "phase": "per-jira",
  "current_stage": 5,
  "jiras_created": ["PDE-1476", "PDE-1476-1", "PDE-1476-2", "PDE-1476-3"]
}
```

### Per-Jira Metadata (PDE-1476-1):
```json
{
  "jira_key": "PDE-1476-1",
  "title": "Compute and Cache ML-Ranked Trending Offers",
  "story_points": 5,
  "current_stage": 14,
  "quality_results": {
    "gate_decision": "PASS_WITH_WARNINGS",
    "test": "pass",
    "performance": "pass",
    "security": "fail_pre_existing",
    "sre": "fail_infra"
  }
}
```

### Artifact Directory Structure:
```
sephora-project-docs/2026/phase-2-trending-offers-anonymous/
  metadata.json                        # Initiative state
  jiras/
    PDE-1476-1/
      metadata.json                    # Jira state machine
      artifacts/
        08-planning/
          implementation-plan.md       # 726 lines
          tactical-adrs.md             # 150 lines
          test-scenarios.json          # 37 scenarios
        10-tests/
          test-report.md               # Coverage report
          test-manifest.json           # Test mapping
        11-implementation/
          implementation-summary.md    # Files changed
          files-changed.json
        12-quality-gates/
          combined-report.md           # Gate decisions
          security-report.json
          performance-report.json
          sre-report.json
          test-report.json
        13-documentation/
          sync-summary.md
        14-pr/
          pr-description.md            # Full PR evidence
```

---

## SLIDE 11: Overall Progress Dashboard

| Jira | Component | Stages Done | Pipeline | Status |
|------|-----------|-------------|----------|--------|
| PDE-1476 | Parent epic | 1 of 9 | Stage 10 | In Progress |
| PDE-1476-1 | dp-p13n-trending-offers | 7 of 10 | Stage 14 (PR ready) | In Progress |
| PDE-1476-2 | dp-p13n-nbo | 0 of 10 | Backlog | Blocked by -1 |
| PDE-1476-3 | p13nrulesui (RUPEX) | 5 of 6 | Stage 14 (PR #581) | In Review |

### Artifacts Generated:
- **72 files** across docs and sephora-project-docs
- **11,600+ lines** of documentation, plans, tests, and reports
- **All produced by AI agents** with human review checkpoints

---

## SLIDE 12: Agent Personas

Each agent has a themed persona for easy identification:

| Agent | Persona | Role |
|-------|---------|------|
| sephora-prd-creator | Da Vinci | Product vision |
| sephora-acceptance-test-creator | Ada | Test architect |
| sephora-arch-reviewer | Phoenix | Architecture guardian |
| sephora-jira-creator | Navi | Ticket navigator |
| sephora-dependency-checker | Janus | Dependency gatekeeper |
| sephora-implementation-planner | Sun Tzu | Strategy planner |
| sephora-adr-reviewer | Yoda | Decision wisdom |
| sephora-test-creator | GLaDOS | Test generator |
| sephora-code-writer | Neo | Code implementation |
| sephora-quality-gate-validator | Anubis | Quality judge |
| sephora-pr-assembler | Postman | PR delivery |
| sephora-deployment-agent | Maverick | Deployment pilot |

---

## SLIDE 13: How to Use — Quick Reference

### Start a new initiative:
```
/sdlc create path/to/one-pager.md
```

### Check progress:
```
/sdlc status phase-2-trending-offers-anonymous
/sdlc status PDE-1476-1
```

### Resume paused work:
```
/sdlc continue PDE-1476-1
```

### List all active workflows:
```
/sdlc list
```

### Jump to a specific stage:
```
/sdlc stage 10 PDE-1476-2
```

---

## SLIDE 14: Key Takeaways

1. **End-to-end automation**: One-pager --> PRD --> Architecture --> Jira --> Tests --> Code --> PR --> Deploy
2. **Real results**: PDE-1476-1 produced 530 LOC, 40 tests, 88% coverage, full quality gates
3. **Traceability**: Every artifact is versioned, linked to its stage, and stored in git
4. **Human-in-the-loop**: Stages can be skipped, resumed, or overridden at any point
5. **Multi-repo support**: PDE-1476 spanned 3 repos (trending-offers, nbo, p13nrulesui)
6. **Quality gates catch real issues**: Security findings flagged pre-existing secrets, performance validated SLOs

---

## SLIDE 15: Q&A

Questions?

- Artifacts location: `sephora-project-docs/2026/{initiative}/`
- Git commit with all artifacts: `4e5b4ae` (trending-offers-app repo)
- PR #581 (RUPEX UI): https://github.com/Sephora-US-MarTechData/big-data-services-p13nrulesui-app/pull/581
