# PDE-2239: Audience Count in Rule Flyout - Investigation

## Summary

Investigate feasibility of showing audience counts in preview rule flyout so QA doesn't need to go to Contentful.

## Current Architecture

### Preview Flow (how frontend gets ruleId/ruleSetId today)
```
Frontend (iOS/UFE/Android)
  → dp-p13n-content (gateway, GET /content/preview)
    → reads cust360 cookie (Base64 JSON with context, channel, locale, previewDateTime, atg_id)
    → calls dp-p13n (POST /v1/preview/personalization/customer360)
      → Drools rule engine matches rules to user/context
      → Returns ruleId, ruleSetId per context in response
    → dp-p13n-content passes through as raw JsonNode under "p13n" field
  → Frontend receives response with ruleId/ruleSetId
```

### Preview Response Structure (what frontend gets)
```json
{
  "data": [
    {
      "context": "632FGX701OvCiBCp8xQTG",
      "variationData": { ... },
      "p13n": {
        "context": "632FGX701OvCiBCp8xQTG",
        "variation": "6dn2t1S1s26ARFwh0ocu5h",
        "ruleId": "41d12dac-6f65-4476-9b86-fc4f2622a082",
        "ruleSetId": "268e719d-7551-497d-b67c-4fec5f31374f",
        "startDate": "2026-03-01T08:00:00.000Z",
        "endDate": "2050-12-31T08:00:00.000Z",
        "caching": true,
        "isControl": false,
        "isAbTest": false,
        "isDefault": false
      }
    }
  ]
}
```

**Key:** `p13n.ruleSetId` is what frontend would pass to audience count API.

Source: `P13NPreviewResponse.java:124` — `innerObject.set("p13n", pData.getNode())` passes raw dp-p13n response through.

### Audience Count Flow (today - used by Rupex/internal tools only)
```
Rupex UI → dp-p13nops (/v1/audienceCount)
         → Fetches rule definition from CosmosDB by rulesetId
         → Determines rule type (STANDARD/SCOREBASED/NESTED)
         → Builds SQL from rule tree conditions
         → Executes COUNT(*) against customer data warehouse (MySQL)
         → Returns count per ruleId
```

### Proposed Flow (for rule flyout)
```
Frontend opens rule flyout
  → Extracts ruleSetId from preview response (p13n.ruleSetId)
  → Calls dp-p13nops /v1/audienceCount (needs SDN route or proxy)
    → Request: {"rulesetIds": ["268e719d-..."], "campaign": null}
    → Response: count per rule
  → Displays audience count in flyout
```

## Existing APIs in dp-p13nops

| Endpoint | Method | Request | Response | Use Case |
|----------|--------|---------|----------|----------|
| `/v1/getAudienceCountForRuleSet` | POST | Full RuleSet with rule tree | `List<AudienceCountResponse>` per ruleId | When you have full rule definition |
| `/v1/audienceCount` | POST | `{"rulesetIds": [...], "campaign": null}` | `List<SampleCustomerKey>` with count per rule | **Recommended** - simpler, just pass ruleSetId |
| `/v1/getSampleData` | POST | Same as audienceCount | Sample customer data list | Debugging |

### Request Model (`/v1/audienceCount`)
```json
{
  "rulesetIds": ["268e719d-7551-497d-b67c-4fec5f31374f"],
  "campaign": null
}
```

### Response Model
```json
[
  {
    "ruleSetId": "268e719d-7551-497d-b67c-4fec5f31374f",
    "rules": [
      {
        "ruleid": "41d12dac-6f65-4476-9b86-fc4f2622a082",
        "queryResponse": {
          "count": 1523456,
          "timeinms": 342,
          "query": "select count(*) FROM (...)",
          "error": ""
        }
      }
    ]
  }
]
```

### Key Source Files (dp-p13nops)
- `AudienceController.java` — REST endpoints
- `AudienceCountServiceImpl.java` — Core logic, rule type detection, async execution
- `IdMappingDaoImpl.getAudienceCount()` — SQL execution
- `StandardRuleQueryBuilder.java` / `ScoreBasedRuleQueryBuilder.java` / `NestedRuleQueryBuilder.java` — Query builders per rule type

## dp-p13n also has audience count API

- `POST /v1/getAudienceCountForRuleSet` — older/duplicate copy of same logic
- dp-p13nops is the enhanced version (has `/audienceCount` by rulesetId + `/getSampleData`)
- **Use dp-p13nops, not dp-p13n** for audience count

## How Audience Count Works

- **Never stored** — computed dynamically via SQL count query against customer data warehouse
- Rules stored in CosmosDB have no count field
- Three rule types: STANDARD, SCOREBASED, NESTED — each has its own query builder
- Response time: 200-2000ms depending on rule complexity

## Open Questions / Blockers

### SDN / Network Routing
- `dp-p13nops` is an **internal service** (not exposed via API gateway)
- Current hostname pattern: `dp-p13nops-eus1-preview.prod.internal.sephora.com`
- Frontend (iOS/UFE/Android) **cannot call dp-p13nops directly** — needs SDN flow or API gateway route
- Options:
  1. **Add SDN route** for dp-p13nops audience count endpoint through API gateway (preview-api-developer.sephora.com)
  2. **Proxy through dp-p13n-content** — add endpoint in dp-p13n-content that calls dp-p13nops internally
  3. **Proxy through dp-p13n** — dp-p13n already has the endpoint, but dp-p13nops version is better

### Preview vs Prod
- Audience count queries run against MySQL data warehouse
- Preview env may have different/stale data than prod (same issue we saw with promo data load)
- Need to confirm which DB instance dp-p13nops preview connects to

## Repos Scanned

| Repo | Audience Count API | Notes |
|------|-------------------|-------|
| dp-p13nops | Yes - 3 endpoints | Primary service, enhanced version |
| dp-p13n | Yes - 1 endpoint | Older duplicate |
| dp-p13n-content | No | Pass-through only, returns ruleId/ruleSetId in preview response |

## Recommendation

1. **Backend:** Need to expose dp-p13nops audience count endpoint to frontend — likely via SDN route or dp-p13n-content proxy
2. **Frontend:** Call audience count on rule flyout open (lazy load), not on page load
3. **Data:** ruleSetId already available in preview response (`p13n.ruleSetId`)
