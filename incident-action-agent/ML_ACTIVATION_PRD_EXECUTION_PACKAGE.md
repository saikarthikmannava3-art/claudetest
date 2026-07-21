# ML Activation with P13N Ecosystem - Execution Package

**Epic**: [Code freeze] Enhancing A/B Testing Consistency and Reliability Across Next Best Experiences
**Project**: Personalization Digital Experiences (PDE)
**Team**: Marvels (P13N-MARVELS)
**Lead**: Sai Karthik Mannava

---

## SECTION 1: PRD Summary

### Problem Statement
The current P13N (Personalization) ecosystem lacks consistent ML model activation and A/B testing reliability. Teams need an internal engineering platform that integrates ML recommendations with human oversight before execution, particularly for next best experiences like hero carousel optimization.

### Target Users
- **Primary**: Personalization Engineering Team (Marvels)
- **Secondary**: QA Engineers, Product Managers, Data Scientists
- **Stakeholders**: Digital Experience Team, E2E Testing Teams

### Business Value
- Increase A/B testing reliability and consistency across personalization features
- Enable agentic AI recommendations with human-in-the-loop approval
- Reduce manual testing overhead for hero carousel and similar components
- Improve ML model activation workflow efficiency

### MVP Scope
- Jira integration for tracking ML activation tickets
- QA/E2E test automation for Login Hero Carousel (PDE-724)
- Human-reviewed AI recommendation system
- Basic dashboard for P13N-MARVELS team workflow
- Integration with existing SPA (Sephora Personal Assistant) platform

### Out of Scope (Later Phases)
- Automatic execution of AI recommendations without human approval
- Cross-team personalization features beyond Marvels
- Advanced ML model training/retraining workflows
- Production deployment automation (manual approval required for MVP)

---

## SECTION 2: Epics

### Epic 1: ML Activation Infrastructure
**Objective**: Build foundation for ML model activation with human oversight

**Why it matters**: Ensures AI recommendations are safe, traceable, and require human approval before execution

**Key dependencies**:
- Jira API integration (already built in SPA)
- Database for storing approval workflows
- Authentication system (Okta SSO already configured)

**Classification**: MVP

---

### Epic 2: QA/E2E Test Automation for Hero Carousel
**Objective**: Automate L7 Login Hero Carousel testing (PDE-724)

**Why it matters**: Reduces manual QA overhead and ensures consistency in A/B testing for critical user-facing component

**Key dependencies**:
- Access to E2E testing framework
- Test data setup
- Integration with CI/CD pipeline

**Classification**: MVP

---

### Epic 3: Agentic AI Recommendation Engine
**Objective**: Build AI-powered recommendation system with human-in-the-loop approval

**Why it matters**: Enables intelligent automation while maintaining control and safety

**Key dependencies**:
- OpenAI API integration (already configured)
- Approval workflow database
- Notification system for reviewers

**Classification**: MVP

---

### Epic 4: Personalization Workflow Dashboard
**Objective**: Extend SPA dashboard with P13N-specific workflow views

**Why it matters**: Gives Marvels team centralized visibility into ML activation status, pending approvals, and test results

**Key dependencies**:
- Existing SPA Personal Dashboard
- Jira webhook integration
- Real-time data updates

**Classification**: MVP

---

### Epic 5: A/B Testing Consistency Framework
**Objective**: Standardize A/B testing setup and validation across P13N features

**Why it matters**: Ensures reliability and reduces configuration errors

**Key dependencies**:
- Testing framework selection
- Analytics integration
- Documentation and templates

**Classification**: Should Have (Post-MVP)

---

## SECTION 3: Work Breakdown Structure

### WBS 1.1: Jira Integration Enhancement
- **Stream**: Backend API
- **Title**: Extend Jira API to support ML activation workflow
- **Description**: Add endpoints for creating/updating PDE tickets, filtering by P13N-MARVELS label, tracking approval status
- **Deliverable**: REST API endpoints with documentation
- **Dependencies**: Refresh Jira API token
- **Risks**: Token expiration, API rate limits
- **Suggested owner role**: Backend Engineer
- **Priority**: MVP

### WBS 1.2: Approval Workflow Database Schema
- **Stream**: Database
- **Title**: Design and implement ML approval workflow tables
- **Description**: Tables for: ml_recommendations, approval_requests, approval_history, test_results
- **Deliverable**: Database migration scripts, SQLAlchemy models
- **Dependencies**: MySQL database access (already configured)
- **Risks**: Schema changes may require DBA approval
- **Suggested owner role**: Backend Engineer
- **Priority**: MVP

### WBS 1.3: Human-in-the-Loop Approval API
- **Stream**: Backend API
- **Title**: Build approval workflow endpoints
- **Description**: Create, review, approve/reject ML recommendations with audit trail
- **Deliverable**: REST API with role-based access control
- **Dependencies**: WBS 1.2 (database schema)
- **Risks**: Complex state machine for approval flow
- **Suggested owner role**: Backend Engineer
- **Priority**: MVP

### WBS 2.1: E2E Test Framework Setup
- **Stream**: QA Automation
- **Title**: Configure E2E testing framework for hero carousel
- **Description**: Set up Playwright/Cypress for L7 login flow testing
- **Deliverable**: Test framework configuration, sample tests
- **Dependencies**: Access to QA environments
- **Risks**: Environment access permissions
- **Suggested owner role**: QA Engineer
- **Priority**: MVP

### WBS 2.2: Hero Carousel Test Cases (PDE-724)
- **Stream**: QA Automation
- **Title**: Implement automated tests for Login Hero Carousel
- **Description**: Cover A/B test variants, personalization logic, edge cases
- **Deliverable**: Automated test suite with CI integration
- **Dependencies**: WBS 2.1 (framework setup)
- **Risks**: Flaky tests in CI environment
- **Suggested owner role**: QA Engineer
- **Priority**: MVP

### WBS 2.3: Test Results Reporting Integration
- **Stream**: Backend + Frontend
- **Title**: Display E2E test results in SPA dashboard
- **Description**: Parse test results, store in database, visualize in dashboard
- **Deliverable**: API endpoint + UI component
- **Dependencies**: WBS 2.2 (test suite)
- **Risks**: Test result format parsing complexity
- **Suggested owner role**: Full-stack work (Backend + Frontend)
- **Priority**: MVP

### WBS 3.1: AI Recommendation Service
- **Stream**: Backend AI/ML
- **Title**: Build agentic AI recommendation engine
- **Description**: Analyze test results, suggest optimizations, generate insights
- **Deliverable**: AI service with OpenAI integration
- **Dependencies**: OpenAI API key (already configured)
- **Risks**: API costs, response quality
- **Suggested owner role**: Backend Engineer with ML experience
- **Priority**: MVP

### WBS 3.2: Recommendation Review UI
- **Stream**: Frontend
- **Title**: Build UI for reviewing AI recommendations
- **Description**: Display recommendations, show rationale, approve/reject actions
- **Deliverable**: React component integrated into SPA
- **Dependencies**: WBS 1.3 (approval API)
- **Risks**: UX complexity for technical users
- **Suggested owner role**: Frontend Engineer
- **Priority**: MVP

### WBS 3.3: Notification System
- **Stream**: Backend + Integration
- **Title**: Send notifications for pending approvals
- **Description**: Email/Slack notifications when AI recommendations need review
- **Deliverable**: Notification service
- **Dependencies**: Microsoft Graph API (via Okta)
- **Risks**: Email deliverability, Slack webhook access
- **Suggested owner role**: Backend Engineer
- **Priority**: Should Have

### WBS 4.1: P13N Dashboard UI
- **Stream**: Frontend
- **Title**: Create Personalization workflow dashboard
- **Description**: Extend SPA with P13N-specific views: ML activations, approvals, test status
- **Deliverable**: New dashboard section in SPA
- **Dependencies**: Existing SPA dashboard (already built)
- **Risks**: UI performance with real-time updates
- **Suggested owner role**: Frontend Engineer
- **Priority**: MVP

### WBS 4.2: Real-time Jira Webhook Handler
- **Stream**: Backend
- **Title**: Implement Jira webhook listener for real-time updates
- **Description**: Receive Jira ticket updates, invalidate cache, push to frontend
- **Deliverable**: Webhook endpoint with WebSocket broadcasting
- **Dependencies**: Jira webhook configuration
- **Risks**: Webhook security, payload validation
- **Suggested owner role**: Backend Engineer
- **Priority**: Should Have

### WBS 4.3: Analytics and Metrics
- **Stream**: Backend + Frontend
- **Title**: Add P13N team metrics and velocity tracking
- **Description**: Sprint velocity, approval turnaround time, test pass rates
- **Deliverable**: Metrics API + dashboard charts
- **Dependencies**: WBS 4.1 (dashboard UI)
- **Risks**: Data accuracy
- **Suggested owner role**: Backend Engineer
- **Priority**: Should Have

### WBS 5.1: A/B Test Configuration Templates
- **Stream**: Documentation + Tooling
- **Title**: Create A/B test setup templates and validation
- **Description**: Standardized JSON schemas, validation scripts
- **Deliverable**: Template library + docs
- **Dependencies**: None
- **Risks**: Adoption by other teams
- **Suggested owner role**: Tech Lead / Product Manager
- **Priority**: Nice to Have

### WBS 5.2: Consistency Validation Service
- **Stream**: Backend
- **Title**: Build A/B test configuration validator
- **Description**: Check for common errors, inconsistencies before deployment
- **Deliverable**: Validation API
- **Dependencies**: WBS 5.1 (templates)
- **Risks**: False positives in validation
- **Suggested owner role**: Backend Engineer
- **Priority**: Nice to Have

---

## SECTION 4: Jira Shell Tickets

### Ticket 1: Spike - Confluence PRD Analysis
**Issue Type**: Spike
**Title**: [SPIKE] Analyze ML Activation with P13N Ecosystem PRD
**Summary**: Confluence API token is expired. Need to refresh token and extract full requirements from PRD.

**Description**:
The PRD at https://confluence.sephora.com/wiki/pages/viewpage.action?spaceKey=AIML&title=2025+%7C+ML+Activation+with+P13N+Ecosystem+PRD is not accessible due to expired API token.

Tasks:
1. Generate fresh Confluence API token
2. Fetch and parse PRD content
3. Identify all technical requirements not covered in this initial analysis
4. Document assumptions made in this execution package
5. Create follow-up tickets for any missing work

**Acceptance Criteria**:
- [ ] Fresh Confluence token generated and configured
- [ ] Full PRD content extracted and analyzed
- [ ] Gap analysis completed between this package and actual PRD
- [ ] Additional tickets created for any missing scope

**Dependencies**: Confluence admin access
**Labels**: P13N-MARVELS, spike, infrastructure
**Component**: Integration
**Suggested owner role**: Tech Lead
**Sprint phase**: Foundation

---

### Ticket 2: Refresh Jira and Confluence API Tokens
**Issue Type**: Task
**Title**: Refresh expired Jira and Confluence API tokens
**Summary**: Current tokens are expired (401 Unauthorized), blocking integration work

**Description**:
Current Jira API token: YOUR_JIRA_API_TOKEN_HERE

Steps:
1. Go to https://id.atlassian.com/manage-profile/security/api-tokens
2. Generate new Jira API token
3. Generate new Confluence API token (if separate)
4. Update backend/.env file
5. Update K8s secrets (if deployed)
6. Test Jira API endpoints
7. Test Confluence API access

**Acceptance Criteria**:
- [ ] New Jira token generated and working
- [ ] New Confluence token generated and working
- [ ] .env file updated
- [ ] Jira integration tests pass (GET /api/integrations/jira/*)
- [ ] Confluence PRD is accessible via API

**Dependencies**: None
**Labels**: P13N-MARVELS, infrastructure, blocker
**Component**: Integration
**Suggested owner role**: DevOps Engineer or Tech Lead
**Sprint phase**: Foundation

---

### Ticket 3: ML Approval Workflow Database Schema
**Issue Type**: Story
**Title**: Design and implement ML approval workflow database schema
**Summary**: Create tables for storing ML recommendations, approval requests, and audit history

**Description**:
Design and implement database schema to support human-in-the-loop ML recommendation workflow.

Tables needed:
1. `ml_recommendations` - AI-generated suggestions
2. `approval_requests` - Pending approvals
3. `approval_history` - Audit trail
4. `ml_test_results` - Associated test results
5. `ml_configurations` - A/B test configurations

**Acceptance Criteria**:
- [ ] Database schema designed with ER diagram
- [ ] Migration scripts created (Alembic)
- [ ] SQLAlchemy models implemented in app/models/ml_workflow.py
- [ ] Foreign key relationships established with users table
- [ ] Indexes created for common queries
- [ ] Database migration tested on dev environment
- [ ] Documentation added to schema docs

**Dependencies**: Ticket 2 (token refresh for DB access)
**Labels**: P13N-MARVELS, database, backend
**Component**: Database
**Suggested owner role**: Backend Engineer
**Sprint phase**: Foundation

---

### Ticket 4: ML Approval Workflow API Endpoints
**Issue Type**: Story
**Title**: Build REST API for ML recommendation approval workflow
**Summary**: Create API endpoints for creating, reviewing, approving/rejecting ML recommendations

**Description**:
Implement REST API to support ML recommendation approval workflow with RBAC.

Endpoints:
- POST /api/ml/recommendations - Create new AI recommendation
- GET /api/ml/recommendations - List all recommendations (with filters)
- GET /api/ml/recommendations/{id} - Get recommendation details
- POST /api/ml/recommendations/{id}/approve - Approve recommendation
- POST /api/ml/recommendations/{id}/reject - Reject with reason
- GET /api/ml/approvals/pending - Get pending approvals for current user
- GET /api/ml/approvals/history - Get approval history with audit trail

**Acceptance Criteria**:
- [ ] All endpoints implemented in app/api/routes/ml_workflow.py
- [ ] Role-based access control enforced (only leads can approve)
- [ ] Approval state machine implemented (draft → pending → approved/rejected)
- [ ] Audit trail captured for all state changes
- [ ] API documentation added to Swagger
- [ ] Unit tests written with 80%+ coverage
- [ ] Integration tests pass

**Dependencies**: Ticket 3 (database schema)
**Labels**: P13N-MARVELS, backend, api
**Component**: Backend
**Suggested owner role**: Backend Engineer
**Sprint phase**: Build

---

### Ticket 5: E2E Test Framework Setup for Hero Carousel
**Issue Type**: Task
**Title**: Configure E2E testing framework for Login Hero Carousel (PDE-724)
**Summary**: Set up Playwright/Cypress for automated L7 login flow testing

**Description**:
Configure E2E testing framework to automate QA for Login Hero Carousel.

Tasks:
1. Choose framework: Playwright vs Cypress
2. Install and configure chosen framework
3. Set up test environments (dev, staging)
4. Configure test data fixtures
5. Create base test utilities (login helpers, wait utilities)
6. Integrate with CI/CD pipeline
7. Set up test result reporting

**Acceptance Criteria**:
- [ ] E2E framework installed and configured
- [ ] Sample "hello world" test passing
- [ ] Test environments configured
- [ ] CI/CD integration complete
- [ ] Test result artifacts saved
- [ ] Documentation added to /docs/testing/e2e-setup.md

**Dependencies**: None
**Labels**: P13N-MARVELS, qa, testing, PDE-724
**Component**: QA
**Suggested owner role**: QA Engineer
**Sprint phase**: Foundation

---

### Ticket 6: Implement Hero Carousel E2E Tests (PDE-724)
**Issue Type**: Story
**Title**: [QA][E2E][L7] Automated tests for Login Hero Carousel
**Summary**: Implement automated E2E tests covering all hero carousel scenarios

**Description**:
Implement comprehensive E2E test suite for Login Hero Carousel covering:
- L7 login flow
- Hero carousel rendering
- A/B test variant validation
- Personalization logic
- Edge cases and error states

Reference Jira: PDE-724
Epic: [Code freeze] Enhancing A/B Testing Consistency and Reliability

Test scenarios:
1. Anonymous user sees default hero carousel
2. Logged-in user sees personalized carousel
3. A/B test variant A displays correctly
4. A/B test variant B displays correctly
5. Carousel navigation works
6. Images load correctly
7. Click tracking fires
8. Error state handling

**Acceptance Criteria**:
- [ ] All 8 test scenarios implemented
- [ ] Tests run in both Chrome and Safari
- [ ] Tests integrated into CI pipeline
- [ ] Test execution time < 5 minutes
- [ ] Flakiness rate < 5%
- [ ] Test results published to dashboard
- [ ] PDE-724 ticket marked as complete

**Dependencies**: Ticket 5 (framework setup)
**Labels**: P13N-MARVELS, qa, testing, PDE-724, e2e
**Component**: QA
**Suggested owner role**: QA Engineer
**Sprint phase**: Build

---

### Ticket 7: Test Results API and Database
**Issue Type**: Story
**Title**: Store and serve E2E test results via API
**Summary**: Build backend to store test results and serve them to dashboard

**Description**:
Create database schema and API for storing and retrieving E2E test results.

Database:
- Table: test_runs (id, suite_name, start_time, end_time, status, environment)
- Table: test_cases (id, run_id, test_name, status, duration, error_message, screenshot_url)

API endpoints:
- POST /api/tests/results - Upload test results (called by CI)
- GET /api/tests/results - Get recent test runs
- GET /api/tests/results/{run_id} - Get details of specific run
- GET /api/tests/stats - Get test statistics (pass rate, avg duration)

**Acceptance Criteria**:
- [ ] Database schema created
- [ ] API endpoints implemented
- [ ] CI integration to auto-upload results
- [ ] Screenshot storage configured (S3 or local)
- [ ] API documentation added
- [ ] Tests written

**Dependencies**: Ticket 6 (E2E tests)
**Labels**: P13N-MARVELS, backend, testing
**Component**: Backend
**Suggested owner role**: Backend Engineer
**Sprint phase**: Build

---

### Ticket 8: AI Recommendation Engine Service
**Issue Type**: Story
**Title**: Build agentic AI recommendation engine for ML activation
**Summary**: Create AI service that analyzes test results and suggests optimizations

**Description**:
Build AI recommendation service using OpenAI API to analyze E2E test results, Jira tickets, and code changes to suggest ML activation optimizations.

Capabilities:
1. Analyze test failures and suggest fixes
2. Recommend A/B test configurations
3. Identify potential personalization improvements
4. Generate test case suggestions
5. Detect inconsistencies in A/B test setup

Integration:
- Use existing OpenAI API key from .env
- Store recommendations in database (Ticket 3 schema)
- Trigger via API or scheduled jobs

**Acceptance Criteria**:
- [ ] AI service implemented in app/services/ai_recommendations.py
- [ ] OpenAI API integration working
- [ ] Prompt engineering completed for all 5 capabilities
- [ ] Recommendations stored in database
- [ ] Cost tracking implemented (<$50/month target)
- [ ] Error handling for API failures
- [ ] Rate limiting configured

**Dependencies**: Ticket 3 (database schema), Ticket 7 (test results API)
**Labels**: P13N-MARVELS, backend, ai, ml
**Component**: AI/ML
**Suggested owner role**: Backend Engineer
**Sprint phase**: Build

---

### Ticket 9: AI Recommendation Review UI
**Issue Type**: Story
**Title**: Build frontend UI for reviewing AI recommendations
**Summary**: Create React component for reviewing and approving AI-generated recommendations

**Description**:
Build UI component in SPA for Marvels team leads to review AI recommendations before execution.

Features:
- Display recommendation with rationale
- Show supporting data (test results, metrics)
- Approve/reject buttons with comment field
- View recommendation history
- Filter by status (pending, approved, rejected)
- Notifications for new recommendations

Design:
- Integrate into existing SPA dashboard
- Use existing design system (Tailwind)
- Mobile-responsive

**Acceptance Criteria**:
- [ ] React component created in src/components/ml/RecommendationReview.tsx
- [ ] All features implemented
- [ ] Connected to approval API (Ticket 4)
- [ ] Notifications working
- [ ] Responsive on mobile
- [ ] Accessibility standards met (WCAG 2.1 AA)
- [ ] Unit tests with React Testing Library

**Dependencies**: Ticket 4 (approval API)
**Labels**: P13N-MARVELS, frontend, ui
**Component**: Frontend
**Suggested owner role**: Frontend Engineer
**Sprint phase**: Build

---

### Ticket 10: Test Results Dashboard UI
**Issue Type**: Story
**Title**: Display E2E test results in SPA dashboard
**Summary**: Create dashboard view showing test run history and statistics

**Description**:
Add test results visualization to SPA dashboard showing:
- Recent test runs with pass/fail status
- Test execution trends (line chart)
- Flaky test detection
- Pass rate by test suite
- Failed test details with screenshots
- Link to CI build logs

**Acceptance Criteria**:
- [ ] Dashboard component created in src/components/testing/TestResultsDashboard.tsx
- [ ] Connected to test results API (Ticket 7)
- [ ] Charts implemented with Recharts
- [ ] Screenshot viewer implemented
- [ ] Real-time updates via WebSocket (optional)
- [ ] Export to CSV functionality
- [ ] Unit tests written

**Dependencies**: Ticket 7 (test results API)
**Labels**: P13N-MARVELS, frontend, testing
**Component**: Frontend
**Suggested owner role**: Frontend Engineer
**Sprint phase**: Build

---

### Ticket 11: Jira Webhook Handler for Real-time Updates
**Issue Type**: Story
**Title**: Implement Jira webhook listener for real-time P13N ticket updates
**Summary**: Build webhook endpoint to receive Jira updates and push to frontend via WebSocket

**Description**:
Implement Jira webhook handler to receive real-time updates for P13N-MARVELS tickets and broadcast to connected dashboard clients.

Flow:
1. Jira sends webhook on ticket update
2. Backend validates webhook signature
3. Parse relevant fields (status, assignee, comments)
4. Invalidate Redis cache
5. Broadcast update via WebSocket to dashboard
6. Update local database

Webhook events:
- issue_created
- issue_updated
- issue_deleted
- comment_added

**Acceptance Criteria**:
- [ ] Webhook endpoint created: POST /api/webhooks/jira
- [ ] Webhook signature validation implemented
- [ ] WebSocket broadcasting working
- [ ] Redis cache invalidation on updates
- [ ] Error handling and retry logic
- [ ] Jira webhook configured in admin console
- [ ] Security review completed
- [ ] Documentation added

**Dependencies**: Existing WebSocket implementation in SPA
**Labels**: P13N-MARVELS, backend, integration, real-time
**Component**: Backend
**Suggested owner role**: Backend Engineer
**Sprint phase**: Integration

---

### Ticket 12: P13N Workflow Dashboard Page
**Issue Type**: Story
**Title**: Create Personalization workflow dashboard in SPA
**Summary**: Build new dashboard section for P13N-MARVELS team workflow

**Description**:
Create comprehensive P13N workflow dashboard showing:

Sections:
1. My Tasks - Current user's assigned PDE tickets
2. Team Workload - Marvels team ticket distribution
3. ML Activations - Active ML recommendations and approvals
4. Test Status - E2E test run results
5. Sprint Progress - Current sprint metrics
6. Upcoming Releases - Digital 2026.06, 2026.07

Features:
- Pinnable sections
- Drag-and-drop reordering
- Filters by status, assignee, priority
- Export to PDF/CSV

**Acceptance Criteria**:
- [ ] Dashboard page created at /p13n-workflow
- [ ] All 6 sections implemented
- [ ] Data fetched from existing APIs
- [ ] Pinnable sections with localStorage
- [ ] Drag-and-drop working
- [ ] Export functionality working
- [ ] Performance: initial load < 2s
- [ ] Unit and integration tests

**Dependencies**: Tickets 4, 7, 10 (APIs)
**Labels**: P13N-MARVELS, frontend, dashboard
**Component**: Frontend
**Suggested owner role**: Frontend Engineer
**Sprint phase**: Integration

---

### Ticket 13: Notification Service for Approvals
**Issue Type**: Story
**Title**: Send email/Teams notifications for pending ML approvals
**Summary**: Implement notification service to alert team leads when approvals are needed

**Description**:
Build notification service to send alerts when:
- New AI recommendation needs review
- Test failures detected
- Jira ticket assigned to user
- Sprint deadline approaching

Channels:
1. Email (via Microsoft Graph API)
2. Microsoft Teams (via Graph API)
3. In-app notifications (SPA dashboard)

Configuration:
- User preferences for notification types
- Digest mode (daily summary vs real-time)
- Quiet hours

**Acceptance Criteria**:
- [ ] Notification service created in app/services/notifications.py
- [ ] Email notifications working via Microsoft Graph
- [ ] Teams notifications working
- [ ] In-app notifications in SPA
- [ ] User preferences API and UI
- [ ] Unsubscribe links in emails
- [ ] Rate limiting (max 10/hour per user)
- [ ] Templates created for all notification types

**Dependencies**: Okta OAuth configured for Microsoft Graph access
**Labels**: P13N-MARVELS, backend, notifications
**Component**: Backend
**Suggested owner role**: Backend Engineer
**Sprint phase**: Integration

---

### Ticket 14: A/B Test Configuration Templates
**Issue Type**: Task
**Title**: Create standardized A/B test configuration templates
**Summary**: Build library of JSON templates for common A/B test scenarios

**Description**:
Create standardized templates and JSON schemas for A/B test configurations to ensure consistency.

Templates needed:
1. Hero carousel A/B test
2. Recommendation engine variant testing
3. Personalization rule A/B test
4. Feature flag rollout
5. Multivariate test (2x2 grid)

Each template includes:
- JSON schema for validation
- Example configuration
- Documentation
- Common pitfalls to avoid

**Acceptance Criteria**:
- [ ] 5 templates created in /docs/templates/ab-tests/
- [ ] JSON schemas written
- [ ] Validation script created (validate-ab-config.py)
- [ ] Documentation with examples
- [ ] Templates added to SPA UI as starting points
- [ ] Team training session completed

**Dependencies**: None
**Labels**: P13N-MARVELS, documentation, templates
**Component**: Documentation
**Suggested owner role**: Tech Lead + Product Manager
**Sprint phase**: Hardening

---

### Ticket 15: A/B Test Configuration Validator Service
**Issue Type**: Story
**Title**: Build API to validate A/B test configurations
**Summary**: Create validation service to check A/B test configs before deployment

**Description**:
Build validation service that checks A/B test configurations for:
- Schema compliance
- Common errors (traffic split != 100%, duplicate variant IDs)
- Naming convention compliance
- Dependency conflicts
- Historical collision detection

API:
- POST /api/ml/validate-config - Upload config, get validation report
- GET /api/ml/config-templates - List available templates

Integration:
- CLI tool for pre-deployment validation
- GitHub Action for PR checks

**Acceptance Criteria**:
- [ ] Validation service implemented
- [ ] All 5 validation checks working
- [ ] API endpoints created
- [ ] CLI tool created (ab-config-validator)
- [ ] GitHub Action created
- [ ] Documentation added
- [ ] 20+ test cases covering edge cases

**Dependencies**: Ticket 14 (templates)
**Labels**: P13N-MARVELS, backend, validation
**Component**: Backend
**Suggested owner role**: Backend Engineer
**Sprint phase**: Hardening

---

## SECTION 5: Story Point Estimates

| Ticket | Story Points | Confidence | Rationale | Split Needed? |
|--------|--------------|------------|-----------|---------------|
| Ticket 1: Confluence PRD Spike | 2 | High | Simple token refresh + documentation | No |
| Ticket 2: Token Refresh | 1 | High | Straightforward admin task | No |
| Ticket 3: ML Workflow DB Schema | 5 | High | 5 tables, relationships, migration - moderate complexity | No |
| Ticket 4: ML Approval API | 8 | Medium | Complex state machine, RBAC, audit trail | Yes - consider splitting approve/reject into separate ticket |
| Ticket 5: E2E Framework Setup | 3 | Medium | Standard setup, but env config may be tricky | No |
| Ticket 6: Hero Carousel Tests | 5 | Medium | 8 test scenarios, but framework is set up | No |
| Ticket 7: Test Results API | 5 | High | Database + API + CI integration - well understood | No |
| Ticket 8: AI Recommendation Engine | 13 | Low | Complex AI logic, prompt engineering unpredictable | Yes - split into 5 capability tickets |
| Ticket 9: AI Review UI | 5 | High | Standard React component with API integration | No |
| Ticket 10: Test Dashboard UI | 5 | High | Charts + tables - similar to existing dashboards | No |
| Ticket 11: Jira Webhook Handler | 8 | Medium | WebSocket + security + validation - moderate risk | No |
| Ticket 12: P13N Workflow Dashboard | 8 | Medium | 6 sections, complex layout, multiple data sources | Yes - could split into 2 phases |
| Ticket 13: Notification Service | 8 | Medium | 3 channels, preferences, rate limiting | No |
| Ticket 14: A/B Test Templates | 3 | High | Documentation and examples | No |
| Ticket 15: Config Validator | 5 | High | Well-scoped validation logic | No |

**Total MVP Points**: 88 points (assuming splits reduce Ticket 8 and 12)
**Adjusted MVP Points**: ~75 points after splitting large tickets

---

## SECTION 6: Team Assignment

### Ticket 1: Confluence PRD Spike
- **Primary**: Tech Lead (Sai Karthik Mannava)
- **Supporting**: Product Manager
- **Reason**: Requires admin access and high-level PRD understanding

### Ticket 2: Token Refresh
- **Primary**: DevOps Engineer
- **Supporting**: Tech Lead
- **Reason**: Infrastructure task with secrets management

### Ticket 3: ML Workflow DB Schema
- **Primary**: Backend Engineer 1
- **Supporting**: Backend Engineer 2
- **Reason**: Database expertise needed, pair for review

### Ticket 4: ML Approval API
- **Primary**: Backend Engineer 2
- **Supporting**: Tech Lead
- **Reason**: Complex logic needs senior oversight

### Ticket 5: E2E Framework Setup
- **Primary**: QA Engineer
- **Supporting**: DevOps Engineer
- **Reason**: QA owns testing, DevOps helps with CI integration

### Ticket 6: Hero Carousel Tests
- **Primary**: QA Engineer
- **Supporting**: Frontend Engineer (for troubleshooting)
- **Reason**: QA owns test implementation

### Ticket 7: Test Results API
- **Primary**: Backend Engineer 1
- **Supporting**: QA Engineer
- **Reason**: Backend owns API, QA consults on result format

### Ticket 8: AI Recommendation Engine
- **Primary**: Backend Engineer 2
- **Supporting**: Tech Lead
- **Reason**: Requires ML/AI experience and architecture decisions

### Ticket 9: AI Review UI
- **Primary**: Frontend Engineer 1
- **Supporting**: Designer
- **Reason**: Complex UI with approval workflow UX

### Ticket 10: Test Dashboard UI
- **Primary**: Frontend Engineer 2
- **Supporting**: Designer
- **Reason**: Data visualization expertise

### Ticket 11: Jira Webhook Handler
- **Primary**: Backend Engineer 1
- **Supporting**: DevOps Engineer
- **Reason**: Integration + security, DevOps helps with webhook config

### Ticket 12: P13N Workflow Dashboard
- **Primary**: Frontend Engineer 1
- **Supporting**: Frontend Engineer 2
- **Reason**: Large frontend work, pair programming

### Ticket 13: Notification Service
- **Primary**: Backend Engineer 2
- **Supporting**: DevOps Engineer
- **Reason**: Integration work with external services

### Ticket 14: A/B Test Templates
- **Primary**: Tech Lead
- **Supporting**: Product Manager
- **Reason**: Requires domain knowledge and team adoption

### Ticket 15: Config Validator
- **Primary**: Backend Engineer 1
- **Supporting**: Tech Lead
- **Reason**: Validation logic needs architectural input

---

## SECTION 7: Sprint Plan

### Sprint 1: Foundation (2 weeks)
**Sprint Goal**: Set up infrastructure and unblock development

**Tickets**:
- Ticket 1: Confluence PRD Spike (2 pts)
- Ticket 2: Token Refresh (1 pt)
- Ticket 3: ML Workflow DB Schema (5 pts)
- Ticket 5: E2E Framework Setup (3 pts)
- Ticket 14: A/B Test Templates (3 pts)

**Total**: 14 points

**Dependencies**: Need fresh API tokens before any Jira/Confluence integration
**Demo**: Database schema ERD, working E2E "hello world" test, template library

---

### Sprint 2: Build (2 weeks)
**Sprint Goal**: Implement core APIs and test automation

**Tickets**:
- Ticket 4: ML Approval API (8 pts)
- Ticket 6: Hero Carousel E2E Tests (5 pts)
- Ticket 7: Test Results API (5 pts)
- Ticket 8a: AI Recommendations - Test Analysis (5 pts - split from Ticket 8)

**Total**: 23 points

**Dependencies**: Sprint 1 must complete (database schema, framework)
**Demo**: Working approval API, automated tests running in CI, AI analyzing test failures

---

### Sprint 3: Integration (2 weeks)
**Sprint Goal**: Connect frontend to backend, enable end-to-end workflow

**Tickets**:
- Ticket 9: AI Review UI (5 pts)
- Ticket 10: Test Dashboard UI (5 pts)
- Ticket 11: Jira Webhook Handler (8 pts)
- Ticket 8b: AI Recommendations - A/B Config Suggestions (5 pts)

**Total**: 23 points

**Dependencies**: Sprint 2 APIs must be stable
**Demo**: End-to-end approval workflow, live test results in dashboard, real-time Jira updates

---

### Sprint 4: Hardening (2 weeks)
**Sprint Goal**: Polish, performance, and production readiness

**Tickets**:
- Ticket 12: P13N Workflow Dashboard (8 pts)
- Ticket 13: Notification Service (8 pts)
- Ticket 15: Config Validator (5 pts)

**Total**: 21 points

**Dependencies**: All core features from Sprint 2-3
**Demo**: Complete P13N dashboard, notifications working, config validation in PR checks

---

### Sprint 5: Launch Prep (1 week)
**Sprint Goal**: Documentation, training, production deployment

**Tasks**:
- Production deployment checklist
- User documentation
- Team training sessions
- Load testing
- Security review
- Go-live readiness assessment

**Total**: 8 points (buffer)

**Demo**: Production deployment, team training completed, go-live approval

---

## SECTION 8: Critical Path

### Top Critical Path Items
1. **Ticket 2: Token Refresh** - Blocks all Jira/Confluence integration work
2. **Ticket 3: ML Workflow DB Schema** - Blocks all approval workflow development
3. **Ticket 4: ML Approval API** - Blocks frontend and AI integration
4. **Ticket 5: E2E Framework Setup** - Blocks PDE-724 test automation
5. **Okta OAuth Configuration** - Needed for Microsoft Graph notifications

### External Blockers
1. **Jira/Confluence API Token** - Need admin access to generate (Ticket 2)
2. **Database Creation Permissions** - May need DBA approval for spa_db creation
3. **Okta Client ID/Secret** - Requires Sephora Okta admin console access
4. **CI/CD Pipeline Access** - Need permissions to integrate E2E tests
5. **Production Deployment Approval** - K8s MRs need review (#5545, #4065)

### Top Risks
1. **AI Cost Overrun** - OpenAI API costs could exceed budget
   - Mitigation: Set monthly spend limit, cache responses, monitor usage
2. **E2E Test Flakiness** - Tests may be unreliable in CI
   - Mitigation: Retry logic, better waits, isolated test data
3. **Database Permission Issues** - Cannot create spa_db with current credentials
   - Mitigation: Request DBA support or use existing database
4. **Jira Webhook Security** - Webhook endpoint vulnerable to attacks
   - Mitigation: Signature validation, rate limiting, IP allowlist
5. **Team Capacity** - 75+ points over 4 sprints = ~19 pts/sprint (may be aggressive)
   - Mitigation: Cut nice-to-have features, extend timeline

### Mitigation Suggestions
- **For Token Issues**: Assign Ticket 2 to DevOps immediately, escalate if blocked
- **For Database**: Meet with DBA in Sprint 1 to resolve permissions
- **For Okta**: Begin OAuth app creation process in parallel with Sprint 1
- **For Capacity**: De-scope Ticket 15 (validator) and Ticket 13 (notifications) to post-MVP if needed
- **For AI Costs**: Implement cost tracking from day 1, set $100/month alert

---

## SECTION 9: Missing Work / Hidden Work

### 1. Migrations and Data
- [ ] Database migration strategy (rollback plan)
- [ ] Test data fixtures for E2E tests
- [ ] Production data seeding (test result history)
- [ ] Data retention policy (how long to keep test results)

### 2. Authentication and Authorization
- [ ] RBAC matrix documentation (who can approve, reject, etc.)
- [ ] Service account for CI to upload test results
- [ ] API key rotation policy
- [ ] Session timeout configuration

### 3. Health Checks and Monitoring
- [ ] Health check endpoint for ML recommendation service
- [ ] Prometheus metrics for approval workflow (time to approve, etc.)
- [ ] OpenAI API failure alerting
- [ ] Database connection pool monitoring

### 4. Observability and Logging
- [ ] Structured logging for approval actions (audit trail)
- [ ] Correlation IDs across services
- [ ] Log retention policy
- [ ] APM integration (DataDog, New Relic)

### 5. Testing
- [ ] Load testing for webhook handler (can it handle 100 webhooks/sec?)
- [ ] Security penetration testing
- [ ] Accessibility testing (WCAG 2.1 AA)
- [ ] Browser compatibility testing (Chrome, Safari, Edge)
- [ ] Mobile responsiveness testing

### 6. CI/CD
- [ ] GitHub Actions workflow for E2E tests
- [ ] Deployment pipeline for backend (Docker build, K8s apply)
- [ ] Frontend build optimization (bundle size < 500KB)
- [ ] Staging environment setup
- [ ] Blue-green deployment strategy

### 7. Error Handling
- [ ] Global error boundary in React app
- [ ] API error codes and messages standardization
- [ ] User-friendly error messages (not raw stack traces)
- [ ] Retry logic for transient failures
- [ ] Circuit breaker for external APIs (Jira, OpenAI)

### 8. Documentation
- [ ] API reference (Swagger/OpenAPI)
- [ ] Architecture decision records (ADRs)
- [ ] Runbook for common issues
- [ ] Onboarding guide for new team members
- [ ] Video demo of key workflows

### 9. Rollout and Support
- [ ] Feature flags for gradual rollout
- [ ] User training sessions (2-3 sessions)
- [ ] Support rotation schedule
- [ ] Incident response plan
- [ ] Feedback collection mechanism

### 10. Compliance and Security
- [ ] PII data handling review (are we storing sensitive data?)
- [ ] API rate limiting (prevent abuse)
- [ ] SQL injection prevention audit
- [ ] CSRF protection on state-changing endpoints
- [ ] HTTPS enforcement

---

## SECTION 10: Immediate Backlog to Create First

### Priority Order (First 15 Tickets)

1. **Ticket 2: Refresh Jira and Confluence API Tokens** (BLOCKER)
   - Unblocks all integration work
   - Estimated: 1 point
   - Owner: DevOps

2. **Ticket 1: Confluence PRD Spike** (HIGH)
   - Validates this entire execution package
   - Estimated: 2 points
   - Owner: Tech Lead

3. **Ticket 3: ML Workflow DB Schema** (CRITICAL PATH)
   - Foundation for all approval workflow
   - Estimated: 5 points
   - Owner: Backend Engineer 1

4. **Ticket 5: E2E Framework Setup** (CRITICAL PATH)
   - Enables PDE-724 test automation
   - Estimated: 3 points
   - Owner: QA Engineer

5. **Ticket 14: A/B Test Templates** (QUICK WIN)
   - Documentation task, delivers early value
   - Estimated: 3 points
   - Owner: Tech Lead + PM

6. **Hidden: Database Permissions Investigation** (BLOCKER)
   - Resolve spa_db creation issue
   - Estimated: 1 point
   - Owner: DevOps + Tech Lead

7. **Hidden: Okta OAuth App Creation** (BLOCKER)
   - Needed for notifications and Teams integration
   - Estimated: 2 points
   - Owner: DevOps

8. **Ticket 4: ML Approval API** (CRITICAL PATH)
   - Core backend functionality
   - Estimated: 8 points
   - Owner: Backend Engineer 2

9. **Ticket 6: Hero Carousel E2E Tests (PDE-724)** (HIGH VALUE)
   - Directly addresses user's ticket
   - Estimated: 5 points
   - Owner: QA Engineer

10. **Ticket 7: Test Results API** (CRITICAL PATH)
    - Enables dashboard integration
    - Estimated: 5 points
    - Owner: Backend Engineer 1

11. **Hidden: CI/CD Pipeline Setup** (FOUNDATION)
    - GitHub Actions for E2E tests
    - Estimated: 3 points
    - Owner: DevOps

12. **Ticket 8a: AI Recommendations - Test Analysis** (MVP FEATURE)
    - First AI capability
    - Estimated: 5 points
    - Owner: Backend Engineer 2

13. **Ticket 9: AI Review UI** (USER-FACING)
    - First approval workflow UI
    - Estimated: 5 points
    - Owner: Frontend Engineer 1

14. **Ticket 10: Test Dashboard UI** (USER-FACING)
    - Shows test results to team
    - Estimated: 5 points
    - Owner: Frontend Engineer 2

15. **Ticket 11: Jira Webhook Handler** (INTEGRATION)
    - Real-time updates
    - Estimated: 8 points
    - Owner: Backend Engineer 1

---

## Next Steps

1. **Immediate Actions** (This Week):
   - Create Ticket 2 (token refresh) and assign to DevOps - BLOCKER
   - Create Ticket 1 (PRD spike) and assign to Tech Lead
   - Schedule kickoff meeting with full team
   - Request database permissions from DBA
   - Begin Okta OAuth app creation process

2. **Sprint 1 Prep**:
   - Create all 15 tickets in Jira with P13N-MARVELS label
   - Set up project board in Jira
   - Schedule sprint planning meeting
   - Reserve designer time for UI tickets

3. **Stakeholder Communication**:
   - Share this execution package with Product Manager
   - Get sign-off on MVP scope
   - Confirm team capacity for 4-sprint plan
   - Identify external dependencies and escalate

---

**Generated**: March 11, 2026
**Version**: 1.0
**Team**: Marvels (P13N-MARVELS)
**Lead**: Sai Karthik Mannava
**Epic**: [Code freeze] Enhancing A/B Testing Consistency and Reliability Across Next Best Experiences
