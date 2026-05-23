# FeastForward — AI Recommendation & Priority System
## Part 1 Implementation Guide

---

## 🤖 1. AI-Inspired Donation Recommendation System

### How It Works
Located in: `server/recommendationService.ts`

The rule-based engine assigns a **score from 0–100** to each donation:

| Rule | Condition | Points |
|------|-----------|--------|
| Cooked food | `simpleFoodType === "cooked"` | +40 |
| Large quantity | `quantityNumber > 50` | +30 |
| Expiring soon | Expiry < 4 hours away | +20 |
| Nearby NGO | Location contains hub keywords | +10 |

### Labels by Score
- **Score ≥ 70** → `"Recommended for Immediate Pickup"` (shown with ⚡)
- **Score ≥ 40** → `"Standard Priority Donation"` (shown with 📊)
- **Score < 40** → `"Suitable for Scheduled Pickup"` (shown with 📅)

### Viva Explanation
> "We implemented an AI-inspired recommendation engine using a rule-based scoring system. Each donation is evaluated against four key factors — food type, quantity, expiry urgency, and location proximity — and assigned a weighted score. This simulates the behavior of an intelligent allocation system without requiring external ML libraries, making it lightweight, explainable, and easy to maintain."

---

## 🎯 2. Donation Priority System

### How It Works
Located in: `server/priorityService.ts`

The `calculatePriority()` function evaluates three factors:

| Factor | Weight |
|--------|--------|
| Expiry urgency | Up to 50 pts |
| Quantity | Up to 30 pts |
| Food type | Up to 20 pts |

### Priority Rules
```
HIGH   → Expiry < 3 hrs  OR  (Cooked food AND Qty > 40)
MEDIUM → Expiry 3–8 hrs  OR  Qty between 15–40
LOW    → Packaged food   OR  Expiry > 8 hrs  OR  default
```

### Visual Indicators
- 🔴 **HIGH** — Red border, "Urgent Pickup Required" banner
- 🟡 **MEDIUM** — Amber border, "Pickup Recommended Soon"
- 🟢 **LOW** — Green badge, "Scheduled Pickup"

### Viva Explanation
> "The priority system acts as a resource allocation optimizer. It classifies every donation into HIGH, MEDIUM, or LOW priority using a composite score based on expiry time, food quantity, and food type. HIGH priority items are surfaced first across all dashboards — donors see urgency alerts, NGOs get filtered views, and volunteers see urgent pickups highlighted in red with 'Suggested Route' labels."

---

## 🗄️ Database Fields Added

```sql
-- donations table new columns:
simple_food_type     TEXT          -- "cooked" | "packaged" | "raw"
quantity_number      INTEGER       -- numeric quantity for scoring
recommendation_score INTEGER       -- 0-100 AI score
recommendation_label TEXT          -- human-readable recommendation
priority_level       TEXT          -- "high" | "medium" | "low"
priority_score       INTEGER       -- 0-100 priority score
```

**Run migration:**
```sql
-- File: migrations/0001_add_recommendation_priority_fields.sql
ALTER TABLE donations ADD COLUMN IF NOT EXISTS simple_food_type TEXT;
ALTER TABLE donations ADD COLUMN IF NOT EXISTS quantity_number INTEGER DEFAULT 0;
ALTER TABLE donations ADD COLUMN IF NOT EXISTS recommendation_score INTEGER DEFAULT 0;
ALTER TABLE donations ADD COLUMN IF NOT EXISTS recommendation_label TEXT;
ALTER TABLE donations ADD COLUMN IF NOT EXISTS priority_level TEXT DEFAULT 'low';
ALTER TABLE donations ADD COLUMN IF NOT EXISTS priority_score INTEGER DEFAULT 0;
```

---

## 🌐 New API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/donations` | GET | All active donations, sorted by AI score (desc) |
| `/api/donations/recommended` | GET | Only "Recommended for Immediate Pickup" |
| `/api/donations/priority/:level` | GET | Filter by `high` / `medium` / `low` |
| `/api/donations/score` | POST | Preview score without saving |

**Score Preview Example:**
```bash
POST /api/donations/score
{
  "simpleFoodType": "cooked",
  "quantityNumber": 60,
  "expiryTime": "2025-01-01T14:00:00Z",
  "location": "Downtown Market"
}
# Response:
{
  "recommendationScore": 100,
  "recommendationLabel": "Recommended for Immediate Pickup",
  "priorityLevel": "high",
  "priorityScore": 95,
  "priorityLabel": "Urgent Pickup Required",
  "isExpiringSoon": true
}
```

---

## 🎨 UI Changes

### Donor Dashboard (`DonorDashboard.tsx`)
- New "Food Type" selector (Cooked / Packaged / Raw) for AI scoring
- New "Quantity (number)" field for scoring engine
- Post-submission shows `RecommendationBadge` + `PriorityBadge`
- Track tab shows recommendation and priority on each donation card
- Dashboard shows high-priority alert banner

### NGO Dashboard (`NgoDashboard.tsx`)
- Available tab has Priority Filter buttons (All / High / Medium / Low)
- Donations sorted by AI recommendation score
- "Recommended" badge shown on top picks
- Red/Yellow/Green priority labels with borders
- Analytics tab shows AI Priority Overview card

### Volunteer Dashboard (`AvailablePickups.tsx`)
- Sort by: AI Recommended / Priority Score / Distance
- Filter by: All / High / Medium / Low priority
- Urgent banner when high-priority pickups exist
- Priority score progress bar on each card
- "Suggested Route" label on non-low priority pickups
- Red "Accept Urgent Pickup" button for high priority
- AI Score overlay on card image

---

## 🧪 Testing the AI System

1. **Create a HIGH priority donation:**
   - Food Type: Cooked
   - Quantity Number: 60+
   - Location: "Downtown Market"
   - Category: Freshly Cooked (expires in 4 hours)
   - Expected: Score ≈ 100, Label = "Recommended for Immediate Pickup", Priority = HIGH

2. **Create a LOW priority donation:**
   - Food Type: Packaged
   - Quantity Number: 5
   - Location: "Rural Area"
   - Category: Packed Food (expires in 24 hours)
   - Expected: Score ≈ 0–10, Label = "Suitable for Scheduled Pickup", Priority = LOW

