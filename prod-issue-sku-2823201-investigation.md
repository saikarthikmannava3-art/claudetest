# Prod Issue: SKU 2823201 On Hold Since 7/2 Still Showing in NBO PB

## Issue
- **SKU:** 2823201
- **Context ID:** Ln3y6dJTGIASHllxlS6lv
- **Variation:** Bdgw63NJQakUq1jJx7X6I
- **Zip:** 11105
- **Channel:** web
- **Env:** prod
- **Rule:** ruleId=c71a1a8b-2649-4251-b68b-6f52cee1b4eb, ruleSetId=04b0954a-684b-4e1b-a579-b9e668ea4848
- **SKU on hold since:** 2026-07-02

## Log Analysis (Grafana/Loki, prod, last 3 hours from 7/22 15:31 UTC)

### What logs show
- **Query:** `{app="dp-p13n", env="prod"} |= "Ln3y6dJTGIASHllxlS6lv"`
- Multiple concurrent requests hitting this context (~50+ traces in 10 seconds)
- All traces show:
  - `isIsControl=true, isIsDefault=true`
  - `isNBOEnabled=false` (NBO flag not set in Drools response)
  - `ruleType=BO, boVersion=v2`
  - `boVariationCheck` START logged for every trace
  - **No END/completion logs captured** (Grafana query only captured dp-p13n-service, not detailed NBO flow output)

### Key observation from content object
```
PersonalizationResponse.Content(
  context=Ln3y6dJTGIASHllxlS6lv,
  variation=Bdgw63NJQakUq1jJx7X6I,
  isIsControl=true,
  isIsDefault=true,
  isNBOEnabled=false,
  ruleType=BO,
  boVersion=v2,
  boPromotions=null
)
```

`isNBOEnabled=false` means Drools/CosmosDB rule definition does NOT have `IS_NBO` flag set. `isIsDefault=true` means user hit default rule (no audience-specific rule matched).

## How NBO PB Promo Resolution Works

### Flow
```
1. Drools matches rule → returns variation=Bdgw63NJQakUq1jJx7X6I
2. isBoVariationCheckNeeded() checks ruleType=BO → true → calls boVariationCheck()
3. boVariationCheck() flow:
   a. Get ranked offers from ranked_offers table (pre-computed by ML model)
   b. Get active promos via ACTIVE_PROMO_QUERY (has on_hold filtering at PROMO level)
   c. Match ranked promos against CMS variation slots (static/dynamic/banner)
   d. Return promo CONTENT_IDs (Contentful entry IDs)
4. Frontend receives content IDs → fetches from Contentful → renders promo cards
```

### Where on_hold filtering exists

**`ACTIVE_PROMO_QUERY`** (CmsMappingDao.java:49-70):
```sql
SELECT DISTINCT od.PROMO_ID, cp.CONTENT_ID
FROM offer_details od
JOIN cms_promotion cp ON od.promo_id = cp.PROMO_ID
LEFT JOIN promo_sku_mapping psm ON od.promo_id = psm.promo_id
LEFT JOIN sku_inventory si ON psm.sku_id = si.sku_id
LEFT JOIN sku_details sd ON psm.sku_id = sd.sku_id
WHERE ...
  AND (ISNULL(psm.sku_id)
       OR ('US' = 'US' AND (ISNULL(sd.us_on_hold) OR sd.us_on_hold = 0))
       OR ('CA' = 'CA' AND (ISNULL(sd.ca_on_hold) OR sd.ca_on_hold = 0)))
  ...
```

**Problem:** This filters at **promo level** using `SELECT DISTINCT`. If a promo has multiple SKUs and only SKU 2823201 is on_hold, the promo **still qualifies** because other SKUs pass the on_hold check.

### Where on_hold filtering does NOT exist
- `SQL_DYNAMINC_PROMO` — no on_hold check
- `SQL_STATIC_PROMO` — no on_hold check
- `SQL_DYNAMIC_BANNER` — no on_hold check
- `ranked_offers` table — just promo_ids per user, no SKU-level filtering

## Root Cause Analysis

### Two possible scenarios

#### Scenario 1: `sku_details.us_on_hold` not updated in prod MySQL
- Data pipeline may not have updated `us_on_hold = 1` for SKU 2823201 since 7/2
- **Verification needed:** Query prod MySQL `sku_details` table for SKU 2823201
  ```sql
  SELECT sku_id, us_on_hold, ca_on_hold FROM sku_details WHERE sku_id = '2823201';
  ```

#### Scenario 2: Promo has multiple SKUs — on_hold filtering doesn't exclude it
- Even if `us_on_hold = 1` for SKU 2823201, the promo containing it also has other active SKUs
- `ACTIVE_PROMO_QUERY` uses `SELECT DISTINCT PROMO_ID` — promo passes because other SKUs aren't on_hold
- dp-p13n returns the promo's **Contentful content ID**, not individual SKUs
- The Contentful content (promo card creative) still shows SKU 2823201
- **This is by design** — dp-p13n doesn't control which SKU appears in the promo creative

#### Scenario 3 (related to yesterday's preview issue): DB sync issue
- Similar to preview env where data eng had to reload prod data
- If `sku_details` table in prod hasn't been refreshed with on_hold status since 7/2, the query won't filter it

## What dp-p13n does NOT do
- dp-p13n does **not** return individual SKU IDs — it returns promo content IDs (Contentful entries)
- dp-p13n does **not** control what the promo card shows (that's Contentful + frontend)
- SKU 2823201 text search in logs yields **zero results** — dp-p13n never processes this SKU directly

## Verification Steps

1. **Check `sku_details` table in prod MySQL:**
   ```sql
   SELECT sku_id, us_on_hold, ca_on_hold, updated_at
   FROM sku_details WHERE sku_id = '2823201';
   ```

2. **Check which promo contains SKU 2823201:**
   ```sql
   SELECT psm.promo_id, od.category, od.sub_category, od.campaign
   FROM promo_sku_mapping psm
   JOIN offer_details od ON psm.promo_id = od.promo_id
   WHERE psm.sku_id = '2823201';
   ```

3. **Check if that promo has other active (non-on-hold) SKUs:**
   ```sql
   SELECT psm.sku_id, sd.us_on_hold
   FROM promo_sku_mapping psm
   LEFT JOIN sku_details sd ON psm.sku_id = sd.sku_id
   WHERE psm.promo_id = '<promo_from_step_2>';
   ```

## Recommendation

### If Scenario 1 (data not synced):
- Data eng needs to verify `sku_details` pipeline is running and `us_on_hold` is updated for SKU 2823201
- Same class of issue as yesterday's preview data load problem

### If Scenario 2 (promo-level vs SKU-level filtering):
- **Short term:** Remove/update the promo content in Contentful to not feature SKU 2823201
- **Long term:** Consider adding SKU-level on_hold filtering in `SQL_DYNAMINC_PROMO` and `SQL_STATIC_PROMO` queries — but this changes NBO behavior for all promos and needs careful impact analysis

### If Scenario 3 (DB sync):
- Same fix as Scenario 1 — ensure data pipeline is current

## Key Source Files
| File | Location | Relevance |
|------|----------|-----------|
| CmsMappingDao.java | `dp-p13n/src/main/java/.../repository/psql/impl/` | ACTIVE_PROMO_QUERY with on_hold filter (line 67) |
| CMSVariationsService.java | `dp-p13n/src/main/java/.../service/impl/cmsService/` | boVariationCheck flow, NBO ranking logic |
| PersonalizationResponse.java | `dp-p13n/src/main/java/.../model/response/` | isBoVariationCheckNeeded gate, content object structure |
| BeautyOfferActionImpl.java | `dp-p13n/src/main/java/.../action/` | Sets checkForBeautyOffer=true, merges ranked offers |
