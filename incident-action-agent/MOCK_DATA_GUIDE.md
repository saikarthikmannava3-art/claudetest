# Mock Data Guide

## Status: ✅ MOCK DATA ACTIVE

The frontend is now running with **full mock data**! All API calls are being intercepted and returning realistic sample data.

## What's Working

### Mock Data Features
- ✅ **3 Sample Incidents**:
  - Critical: API Gateway 503 errors (active, 30 mins ago)
  - High: Database replication lag (mitigating, 2 hours ago)
  - Medium: Slow dashboard response (resolved, 1 day ago)

- ✅ **Incident Metrics**:
  - Active incidents, MTTR, resolution rate
  - Trend data for charts (last 7 days)
  - Incidents by severity and service

- ✅ **Quality Metrics**:
  - 2 sample services (api-gateway, payment-service)
  - SonarQube metrics (quality gates, coverage, bugs)
  - Alert quality tracking
  - Log health monitoring

- ✅ **All API Endpoints**:
  - GET /api/incidents - Returns filtered mock incidents
  - GET /api/incidents/:id - Returns specific incident
  - POST /api/incidents - Creates new mock incident
  - GET /api/incidents/metrics - Returns mock metrics
  - GET /api/quality/* - Returns mock quality data
  - POST /api/config/test/* - Simulates connection tests

### Simulated Delays
Mock API calls include realistic delays:
- 200-400ms for data fetching
- 500-1000ms for mutations
- 1500-2000ms for complex operations (scans, postmortems)

## How to Use

### View the UI
Open **http://localhost:5173/** and you'll see:

1. **Dashboard** - Shows 2 active incidents with metrics
2. **Click on an incident** - See full details with AI analysis
3. **Trigger Incident** - Create a new incident (it gets added to the list!)
4. **History** - See all 3 sample incidents with charts
5. **Code Quality** - View SonarQube metrics for 2 services
6. **Configuration** - Test connection buttons work!

### Test Creating an Incident
1. Go to "Trigger Incident" page
2. Fill in the form:
   - Title: "Test Incident"
   - Description: "This is a test"
   - Severity: "High"
   - Service: "test-service"
   - Owner: "me"
3. Click "Create Incident"
4. You'll be redirected to the new incident's detail page!
5. Go back to Dashboard - your incident is now in the feed!

### Explore the Data

**Sample Incident Details (inc-001)**:
- Title: "API Gateway returning 503 errors"
- AI Confidence: 87%
- 3 suggested actions: Rollback, Restart, Scale up
- Recent logs with timestamps
- Deployment history (v2.3.1 deployed 45 mins ago)
- Linked Jira ticket (INC-456)
- Slack thread with 15 messages

**Quality Data**:
- **api-gateway**: Quality Gate PASSED, 85% coverage, 3 bugs, Rating A
- **payment-service**: Quality Gate FAILED, 65% coverage, 8 bugs, Rating C

**Alert Quality**:
- API Gateway Error Rate High: 82.2% accuracy, 85 quality score
- Database Replication Lag: 57.1% accuracy, 62 quality score
- Frontend Response Time: 92.5% accuracy, 91 quality score

## Switching to Real API

When you build the backend, update the `.env` file:

```.env
# Use mock data (default)
VITE_USE_MOCK_DATA=true

# Use real API
VITE_USE_MOCK_DATA=false
VITE_API_URL=http://localhost:8000/api
VITE_WS_URL=ws://localhost:8000/ws
```

Then restart the dev server:
```bash
npm run dev
```

## Mock Data Files

**Location**: `frontend/src/mocks/mockData.ts`

**What's included**:
- `mockIncidents` - 3 sample incidents with full context
- `mockMetrics` - Aggregated incident metrics
- `mockOverallQuality` - Overall quality dashboard data
- `mockServicesQuality` - Per-service SonarQube data
- `mockAlertQuality` - Alert accuracy metrics
- `mockLogQuality` - Log health metrics

**Customizing**:
- Edit `mockData.ts` to add/modify incidents
- Changes will be hot-reloaded instantly
- Add more services, incidents, or quality data as needed

## API Client Logic

**Location**: `frontend/src/services/api.ts`

**How it works**:
```typescript
// Check if mock data is enabled
if (USE_MOCK_DATA) {
  await delay(300); // Simulate network delay
  return mockIncidents; // Return mock data
}

// Otherwise, call real API
const { data } = await api.get<Incident[]>('/incidents');
return data;
```

Every API function has this same pattern, so switching between mock and real is seamless.

## Current Limitations

### What's Mocked
- ✅ All incident CRUD operations
- ✅ All quality metrics
- ✅ Configuration test endpoints
- ✅ Metrics and analytics

### What's Not Implemented
- ❌ WebSocket real-time updates (shows "disconnected")
- ❌ Actual Jira ticket creation
- ❌ Actual Slack posting
- ❌ Real SonarQube scans
- ❌ Real log fetching

These will work once you build the backend!

## Next Steps

Now that you can see the full UI working, you can:

1. **Customize the mock data** to match your team's services
2. **Take screenshots** to share with stakeholders
3. **Start building the backend** to make it real
4. **Deploy the frontend** as a static site to show progress

## Troubleshooting

**No data showing up?**
- Check browser console for errors
- Verify `VITE_USE_MOCK_DATA` is not set to `false`
- Clear browser cache and reload

**WebSocket disconnected warning?**
- Normal! WebSocket requires backend
- Doesn't affect mock data functionality

**Errors in console?**
- Some Tailwind CSS warnings are expected
- API errors from WebSocket are normal (no backend)

---

**Enjoy exploring your fully functional Incident Action Agent UI!** 🎉
