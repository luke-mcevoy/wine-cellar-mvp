# Wine Cellar MVP — Product Requirements Document

**Status:** Draft for reaction  
**Platform:** React Native (iOS and Android)  
**Date:** 2026-12-26

This is an MVP draft, not a final spec. It captures the intended product, the smallest useful slice, and the decisions still open.

---

## 1. Problem statement

A collector with hundreds of bottles cannot reliably answer three questions at the moment of use:

1. **What do I own?** Bottles come from different producers, regions, and vintages, and a mental inventory does not scale.
2. **What should I drink now?** Each wine ripens on its own schedule. Opening too early wastes the bottle; waiting too long can miss the peak.
3. **What should I cook with it?** Pairing knowledge is uneven, and looking up a match plus a meal idea is slow when dinner is already in motion.

Existing cellar tools tend to assume typed entry, barcode lookup, or a wine database the user must search. The friction is highest at the bottle: the label is the source of truth, and photographing it should be enough to log the wine.

---

## 2. Target user

**Primary:** A private collector who keeps a personal cellar of hundreds of bottles across producers, regions, and vintages, and who drinks from that cellar rather than buying for the same night.

They want to:

- Log a bottle by photographing the label, with a fast manual fallback.
- See what is currently in the house.
- Know whether a bottle is ready, approaching peak, or past its window.
- Ask what to open and what to cook, based on what they actually own.

**Not the MVP user:** Retail buyers scanning a shop shelf, restaurants managing a wine list, or social/community collectors sharing ratings.

---

## 3. MVP goals and non-goals

### Goals

- Let the user photograph a bottle held vertically and add it to the cellar.
- Use OpenCV to confirm bottle orientation before capture.
- Read producer, vintage, and region from the label with a single end-to-end vision model.
- Fall back to manual text entry when the label is not readable enough.
- Show a cellar inventory of bottles currently in the house.
- Show drinking-window / ripening guidance for each bottle.
- Act as a sommelier: suggest food pairings and recipe or meal ideas for a chosen bottle, or suggest a bottle for a planned meal.

### Non-goals (out of MVP)

- Separate crop, straighten, and OCR pipeline. MVP uses one vision model on the captured image.
- Barcode, QR, or wine-database search as the primary add path.
- Marketplace, purchasing, price tracking, or investment valuation.
- Social features, ratings feeds, or sharing a cellar.
- Multi-user households, cellar staff roles, or restaurant inventory.
- Sensor, NFC/RFID, camera, or other automatic detection of where a bottle sits. MVP locations are labeled by the user.
- Tasting notes, scoring, or a personal review journal beyond a short optional note.
- Full recipe cooking mode (timers, step-by-step kitchen UI). Meal ideas are suggestions, not a recipe app.
- Offline vision inference. Capture can work on device; label reading may require a network call.
- Perfect identification of every obscure label. Unreadable labels go to manual entry.

---

## 4. User stories

### Capture and logging

- As a collector, I want to photograph a bottle held upright so the app can log it without typing.
- As a collector, I want the app to refuse capture until the bottle is vertical, so the label is presented consistently to the vision model.
- As a collector, I want to see the extracted producer, vintage, and region and confirm or correct them before the bottle is saved.
- As a collector, I want a clear message when the label is not readable enough, and a way to type the details myself.
- As a collector, I want to add quantity when I own more than one bottle of the same wine.

### Inventory

- As a collector, I want to see every bottle currently in the house, so I know what I own.
- As a collector, I want to search or filter by producer, region, or vintage.
- As a collector, I want to open a bottle record and see its photo, identity, quantity, and drinking window.
- As a collector, I want to mark a bottle as consumed so the inventory stays accurate.

### Ripening

- As a collector, I want each bottle to show a drinking window and a simple status (hold, ready, past peak) so I know when to open it.
- As a collector, I want a view of bottles that are ready to drink now.

### Sommelier

- As a collector, I want pairing suggestions for a bottle I selected, including what to cook.
- As a collector, I want to name a dish or meal and get bottle suggestions from my cellar.
- As a collector, I want the sommelier to prefer bottles that are in or near their drinking window.

---

## 5. Functional requirements

### 5.1 Photo capture and orientation

| ID | Requirement |
| --- | --- |
| FR-1 | The app provides an in-app camera for bottle capture. |
| FR-2 | OpenCV analyzes the live camera frames and estimates whether the bottle is held vertically. |
| FR-3 | Capture is blocked, with on-screen guidance, until orientation passes the vertical check. |
| FR-4 | After a successful orientation check, the app captures a still image of the bottle and label. |
| FR-5 | The captured image is stored with the bottle record for later review. |

Vertical means the bottle’s long axis is upright in the frame, label facing the camera, within a tolerance to be set during implementation. The exact angle threshold is an open question.

### 5.2 Label reading

| ID | Requirement |
| --- | --- |
| FR-6 | A single end-to-end vision model reads the captured image and returns producer, vintage, and region. |
| FR-7 | MVP does not run a separate crop, straighten, and OCR pipeline. |
| FR-8 | The model also returns a readability / confidence signal. |
| FR-9 | If the label is not readable enough, the app tells the user and offers retry or manual entry. It does not silently save a low-confidence guess. |
| FR-10 | The user reviews extracted fields and can edit any of them before saving. |

“Readable enough” means the model produced producer, vintage, and region above the confidence threshold, or the user accepted the result after review. Partial reads (for example producer and region, vintage missing) should still open the review screen with the missing field empty, rather than failing the whole capture, unless confidence is too low to trust any field.

### 5.3 Manual entry fallback

| ID | Requirement |
| --- | --- |
| FR-11 | The user can add a bottle by typing producer, vintage, and region, with no photo required. |
| FR-12 | Manual entry is offered from the capture failure state and from the inventory screen. |
| FR-13 | Required fields for save: producer, vintage, region. Quantity defaults to 1. |

### 5.4 Cellar inventory

| ID | Requirement |
| --- | --- |
| FR-14 | The inventory lists bottles currently in the house (quantity greater than zero, not fully consumed). |
| FR-15 | Each list row shows producer, vintage, region, quantity, and drinking-window status. |
| FR-16 | The user can search by producer, region, or vintage. |
| FR-17 | Bottle detail shows the photo (if any), identity fields, quantity, drinking window, and sommelier entry point. |
| FR-18 | The user can edit identity fields and quantity after save. |
| FR-19 | The user can decrement quantity or mark bottles consumed. Consumed bottles leave the active inventory. |

### 5.5 Drinking window / ripening

| ID | Requirement |
| --- | --- |
| FR-20 | Each saved bottle receives a drinking window: start year, end year, and a status derived from the current year. |
| FR-21 | Status values for MVP: **Hold** (before window), **Ready** (inside window), **Past peak** (after window). |
| FR-22 | The inventory can filter to bottles that are Ready. |
| FR-23 | If the app cannot estimate a window from producer, vintage, and region, it still saves the bottle and shows window as unknown, with a way to set it manually. |

Window estimation may use a rules table, a wine knowledge source, or the same model family as the sommelier. The source is an open question. The product requirement is that guidance appears on the bottle, not that a specific estimator is locked.

### 5.6 Sommelier / pairing assistant

| ID | Requirement |
| --- | --- |
| FR-24 | From a bottle, the user can request food pairings and at least one recipe or meal idea. |
| FR-25 | From a meal or dish the user types, the sommelier suggests bottles from the current inventory. |
| FR-26 | Suggestions prefer Ready bottles, then bottles near the start of their window. Past-peak bottles may appear only if nothing better is in the cellar. |
| FR-27 | Each suggestion names the bottle (producer, vintage, region) and a short reason. |
| FR-28 | If inventory is empty, the sommelier says so and does not invent bottles the user does not own. |
| FR-29 | Pairing and meal copy is advisory. The app does not claim certified sommelier authority. |

### 5.7 Errors and empty states

| ID | Requirement |
| --- | --- |
| FR-30 | Empty cellar: inventory explains that no bottles are logged and offers capture or manual add. |
| FR-31 | Camera permission denied: explain why the camera is needed and offer manual entry. |
| FR-32 | Vision or network failure: show the error, allow retry, and offer manual entry. |
| FR-33 | Orientation not yet valid: show live guidance (“Hold the bottle upright”) and keep capture disabled. |

### 5.8 Wine profile

Each bottle in the cellar has a wine profile. Identity fields from capture (producer, vintage, region) remain on the bottle record. The profile adds the fields below.

| ID | Requirement |
| --- | --- |
| FR-34 | Each saved bottle has a wine profile containing: vintage quality, critic rating, wine mix, estimated price, best drinking window, and style. |
| FR-35 | After capture or manual entry, the app attempts to fill the wine profile and stores whatever values it can resolve. Missing profile fields are shown as unknown; they do not block save. |
| FR-36 | The vision model attempts to extract from the label only those profile fields that commonly appear on the label: **wine mix** (varietal or blend, e.g. Cabernet Sauvignon or a named blend) and **style** when printed (for example Brut, Riserva, Grand Cru). Producer, vintage, and region remain the required vision outputs (FR-6). |
| FR-37 | The vision model does not treat vintage quality, critic rating, or best drinking window as label-read fields. Those are enriched from external data sources after capture, using the confirmed producer, vintage, and region (and wine mix / style when known). Estimated price may come from the vision model or from external enrichment, and the user can override it manually. |
| FR-38 | If wine mix or style is not readable on the label, those fields are also enriched from external data sources after capture. |
| FR-39 | Bottle detail shows the wine profile. The user can edit profile fields after save. Edited values are stored as manual and are not overwritten by a later enrichment pass unless the user asks to refresh. |
| FR-40 | Best drinking window on the profile is the same guidance as section 5.5: start year, end year, and source. It drives Hold / Ready / Past peak status. |

**Field sources**

| Profile field | Vision model attempts from label | Enriched from external data after capture |
| --- | --- | --- |
| Wine mix | Yes, when printed on the label | Yes, if the label does not state it |
| Style | Yes, when printed on the label | Yes, if the label does not state it |
| Vintage quality | No | Yes |
| Critic rating | No | Yes |
| Estimated price | Yes, if a price is visible or the model can estimate it from the label | Yes, if vision does not return a usable price. User may override |
| Best drinking window | No | Yes |

External sources may include vintage charts, critic databases, retail price references, and regional aging norms. The specific vendors are an open question. Enrichment is informational for the collector; it is not a marketplace or live price-tracking feature.

### 5.9 Serving guidance

Serving guidance lives on the wine profile. It is produced after the bottle is identified, not read from the label.

| ID | Requirement |
| --- | --- |
| FR-41 | Each wine profile includes serving guidance: serving temperature, recommended decanting time (or none if decanting is not needed), and food pairing suggestions. |
| FR-42 | Serving temperature and decanting time are generated by the sommelier layer from the bottle’s identity and wine profile. They are not extracted from the label by the vision model. |
| FR-43 | Food pairing suggestions are a core output of the sommelier / pairing engine. They are stored on the profile for the bottle and also available from the sommelier flow in section 5.6. |
| FR-44 | Bottle detail shows serving temperature, decanting guidance, and food pairing suggestions with the rest of the wine profile. |
| FR-45 | If the sommelier layer cannot produce temperature or decanting guidance, the profile shows those fields as unknown. Pairing suggestions follow FR-28 when inventory or bottle identity is insufficient. |

### 5.10 Drink-or-hold recommendation

| ID | Requirement |
| --- | --- |
| FR-46 | Each wine profile includes a drink-or-hold recommendation: **Drink now** or **Hold**, plus a short rationale. |
| FR-47 | The recommendation is a core output of the sommelier engine. The rationale is tied to the best drinking window and the bottle’s current age / vintage (for example years since harvest, or NV). |
| FR-48 | The cellar inventory view surfaces the recommendation prominently on each bottle, as a badge or flag (Drink now / Hold). |
| FR-49 | Bottle detail shows the same recommendation and rationale. |
| FR-50 | If the best drinking window is unknown, the recommendation may be omitted and shown as unknown rather than guessed. |

Drink now maps to bottles inside or past the best drinking window. Hold maps to bottles that have not yet entered the window. Past-peak bottles still show Drink now, with a rationale that the window has closed.

### 5.11 Portfolio value analysis

| ID | Requirement |
| --- | --- |
| FR-51 | The app calculates and displays the total estimated worth of the entire cellar. |
| FR-52 | The app displays a breakdown of cellar value by country of origin, for example Italian wine vs French wine vs others, using estimated price. |
| FR-53 | Portfolio value uses the `estimatedPrice` field on each bottle’s wine profile, multiplied by quantity, for bottles currently in the house. |
| FR-54 | Price estimates may come from the vision model or from external enrichment after capture. The user can manually override estimated price on the bottle. |
| FR-55 | Bottles with no estimated price are excluded from the totals and counted separately as unpriced, so the dashboard does not treat missing prices as zero without saying so. |
| FR-56 | Value analysis is shown on a dedicated UI surface: a value dashboard or summary view, reachable from the cellar inventory. |

**UI surface.** The value dashboard / summary view shows:
- Total estimated worth of the cellar
- Value by country of origin
- Count of bottles included and count of unpriced bottles
- A note that figures are estimates, not appraisals or offers to buy or sell

This is a personal inventory summary. It is not a marketplace, live price ticker, or investment product.

### 5.12 Bottle status tracking

| ID | Requirement |
| --- | --- |
| FR-57 | Each bottle record has a `status` field with at least two states: **in cellar** and **consumed / drank**. |
| FR-58 | New bottles are saved with status **in cellar**. |
| FR-59 | When the user removes a bottle from the cellar — drinks it or takes it out — the app updates status automatically. If quantity reaches zero, status becomes **consumed / drank**. |
| FR-60 | A consumed bottle leaves the active cellar inventory and retains its full profile history, including identity, wine profile, photo, and serving guidance. |
| FR-61 | The cellar inventory view shows only bottles with **in cellar** status. |
| FR-62 | The value dashboard counts only **in cellar** bottles toward total estimated worth and the country breakdown. Consumed bottles do not contribute to cellar value. |
| FR-63 | Consumed records remain readable from history so the user can review what was in the cellar. They are not deleted on consume. |

If a wine record has quantity greater than 1, drinking or removing one bottle decrements quantity and leaves status **in cellar** until the last bottle is removed. Status then becomes **consumed / drank**.

### 5.13 Historical price tracking and fluctuation analysis

| ID | Requirement |
| --- | --- |
| FR-64 | Each bottle stores a price history: timestamped estimated-price records. |
| FR-65 | The current `estimatedPrice` on the wine profile is the latest price-history record. Earlier records are kept when the estimate changes. |
| FR-66 | Price history can be populated from the initial capture estimate, from periodic re-enrichment, or from a manual price update. |
| FR-67 | A periodic re-enrichment pass may refresh estimated prices for in-cellar bottles and append a new history record when the value changes. Cadence is an open question. |
| FR-68 | The value dashboard shows how the total sum of wine value per country has fluctuated over time within the user’s collection, for example Italian wine value vs French wine value vs other countries across months or years. |
| FR-69 | Fluctuation analysis uses price history for bottles that count toward cellar value. Only **in cellar** bottles contribute to the current totals; historical points use the prices recorded at those times. |
| FR-70 | If a bottle has only one price record, the chart still plots that value from the record date forward until a later change. Bottles with no price history are omitted from the fluctuation series and remain in the unpriced count. |

**UI surface.** The value dashboard adds a fluctuation chart or timeline view:
- One series per country group: Italian wine, French wine, and others
- Time axis in months or years, depending on how much history exists
- Current country totals remain visible above or beside the chart

Price history is for the collector’s own cellar view. It is not a market ticker or trading feed.

### 5.14 Bottle location tracking

For the first iteration, location is human-input only. The app does not use sensors or auto-detection to find a bottle.

| ID | Requirement |
| --- | --- |
| FR-71 | The user can create and name storage locations, for example fridges in the basement, fridges upstairs, or several fridges next to each other. |
| FR-72 | Locations are labeled and arranged in a 3D schematic view. The user places each location in that view and gives it a name such as “fridge one upstairs” or “fridge four downstairs”. |
| FR-73 | The user can rename, rearrange, or remove a location in the schematic. Removing a location does not delete bottles; those bottles become unassigned until the user picks a new location. |
| FR-74 | When entering or editing a bottle, the user assigns it to one labeled location with a location picker. |
| FR-75 | Each bottle record stores a location reference to one of the user’s labeled locations. Location may be empty if the user has not assigned one yet. |
| FR-76 | Bottle detail and the cellar inventory can show the assigned location name. |
| FR-77 | Auto-detection of bottle position is out of scope for MVP. The app does not infer location from the camera, sensors, or the schematic beyond the user’s own labels and placement. |

**UI surfaces**
- **3D schematic:** a spatial view of the user’s storage. The user adds locations, names them, and arranges them to match the house, for example two fridges upstairs and four downstairs.
- **Location picker:** shown during bottle entry and edit, listing the labeled locations from the schematic so the user can assign “fridge one upstairs”, “fridge four downstairs”, and so on.

---

## 6. Technical architecture overview

MVP is a React Native client with on-device OpenCV for orientation and a remote vision model for label reading. Inventory can live on device for the first slice; a backend is optional until sync or multi-device use is required.

```
┌─────────────────────────────────────────────┐
│              React Native app               │
│  Camera UI · Inventory · Bottle detail      │
│  Drinking window · Sommelier                │
└───────────────┬───────────────┬─────────────┘
                │               │
        live frames        confirmed fields
                │               │
                ▼               ▼
        ┌──────────────┐  ┌─────────────┐
        │ OpenCV       │  │ Local store │
        │ orientation  │  │ (bottles)   │
        │ check        │  └─────────────┘
        └──────┬───────┘
               │ still image, only if vertical
               ▼
        ┌──────────────────────────┐
        │ Vision model (e2e)       │
        │ producer, vintage,       │
        │ region, confidence       │
        └────────────┬─────────────┘
                     │
                     ▼
              Review / edit
                     │
          ┌──────────┴──────────┐
          ▼                     ▼
   Drinking-window         Sommelier
   estimator               (pairings + meals)
```

### 6.1 React Native

- Single app for iOS and Android.
- Screens: camera capture, extraction review, manual entry, inventory list, bottle detail, ready-to-drink filter, sommelier.
- Camera access through the platform camera APIs; frames passed to the OpenCV bridge.
- Local persistence for bottle records and photos.

### 6.2 OpenCV orientation validation

- Runs on device against the live preview, before the still is taken.
- Detects the bottle (or its silhouette / long axis) and measures tilt from vertical.
- Returns a pass/fail plus a simple guidance state the UI can render.
- Does not identify the wine. Its only job in MVP is orientation gating.
- Implementation may use a React Native OpenCV binding or a thin native module. The product constraint is on-device, pre-capture, vertical check.

### 6.3 Vision model

- Input: the captured still of the upright bottle.
- Output: producer, vintage, region, and a confidence or readability score.
- One model call. No MVP pipeline that crops the label, deskews it, then runs OCR.
- Hosted inference is acceptable for MVP. On-device models are a later optimization.
- Low confidence or unreadable label routes to the user message and manual fallback (FR-9, FR-11).

### 6.4 Drinking window and sommelier

- Drinking window: computed at save time from producer, vintage, and region, then stored on the bottle so the inventory does not recompute on every scroll.
- Sommelier: reads current inventory plus the selected bottle or the user’s meal text, and returns pairings, meal ideas, or bottle picks.
- Both can be rule-based, model-based, or mixed. MVP needs useful, inventory-aware answers more than a specific model brand.

### 6.5 Suggested MVP stack (not locked)

| Layer | Choice |
| --- | --- |
| App | React Native, TypeScript |
| Orientation | OpenCV on device |
| Label read | Hosted multimodal / vision model |
| Storage | On-device database (e.g. SQLite) plus local image files |
| Sommelier | Hosted language model prompted with cellar contents, or a pairing ruleset plus model for meal copy |

---

## 7. Data model for bottles

One record represents one wine in the cellar (same producer, vintage, and region), with a quantity. Individual physical bottles are not tracked separately in MVP.

### Bottle

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | Stable local identifier |
| `producer` | string | Required. From vision model or manual entry |
| `vintage` | integer or `NV` | Required. Non-vintage stored as `NV` |
| `region` | string | Required. Appellation or region as read or typed |
| `country` | string or null | Country of origin, e.g. `Italy`, `France`. Used for portfolio value breakdown. From label, enrichment, or mapped from region |
| `quantity` | integer | Bottles currently in the house. Default 1. Zero means consumed / removed from active inventory |
| `status` | enum | `in_cellar` or `consumed`. New saves are `in_cellar`. Set to `consumed` automatically when the last bottle is drunk or removed. Consumed records keep full profile history |
| `locationId` | string or null | Reference to a user-labeled storage location. Human-assigned only. Null if unassigned |
| `photoUri` | string or null | Local path to the capture. Null if added manually without a photo |
| `captureMethod` | enum | `vision` or `manual` |
| `labelConfidence` | number or null | Model confidence when `captureMethod` is `vision` |
| `drinkFromYear` | integer or null | Start of drinking window |
| `drinkToYear` | integer or null | End of drinking window |
| `windowSource` | enum | `estimated`, `manual`, or `unknown` |
| `wineProfile` | object | Wine profile for this bottle. See below |
| `notes` | string or null | Optional free text |
| `createdAt` | datetime | When the record was added |
| `updatedAt` | datetime | Last edit, quantity change, or consume |

### Storage location

Locations are created by the user and arranged in the 3D schematic. They are not detected automatically.

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | Stable identifier referenced by `bottle.locationId` |
| `name` | string | User label, e.g. `fridge one upstairs` or `fridge four downstairs` |
| `schematicX` | number | Position in the 3D schematic |
| `schematicY` | number | Position in the 3D schematic |
| `schematicZ` | number | Position in the 3D schematic |
| `createdAt` | datetime | When the location was labeled |
| `updatedAt` | datetime | Last rename or rearrange |

MVP stores one `locationId` per wine record. If quantity is greater than 1, those bottles share the assigned location.

### Wine profile

Stored on each bottle as `wineProfile`. Best drinking window uses the bottle’s `drinkFromYear`, `drinkToYear`, and `windowSource` so inventory status and the profile stay aligned.

| Field | Type | Notes |
| --- | --- | --- |
| `vintageQuality` | string or null | Enriched after capture from external data. Not read from the label |
| `criticRating` | string or null | Enriched after capture from external data. Score and critic name when available |
| `wineMix` | string or null | Varietal or blend, e.g. `Cabernet Sauvignon` or `Cabernet Sauvignon, Merlot`. Vision attempts from the label; otherwise enriched |
| `estimatedPrice` | object or null | `{ "amount": number, "currency": string }` or null. May come from the vision model or external enrichment. User can override manually. Used for portfolio value |
| `drinkFromYear` | integer or null | Best drinking window start. Same values as the bottle-level window fields |
| `drinkToYear` | integer or null | Best drinking window end. Same values as the bottle-level window fields |
| `windowSource` | enum | `estimated`, `manual`, or `unknown` |
| `style` | string or null | e.g. full-bodied red, brut sparkling, sweet. Vision attempts when printed; otherwise enriched |
| `servingTemperature` | string or null | Generated by the sommelier layer, e.g. `16–18°C`. Not read from the label |
| `decantingMinutes` | integer or null | Recommended decant time in minutes. `0` means none / not needed. Null if unknown. Generated by the sommelier layer |
| `foodPairings` | string array | Core output of the sommelier / pairing engine |
| `drinkOrHold` | enum or null | `drink_now` or `hold`. Core sommelier output. Null if window is unknown |
| `drinkOrHoldRationale` | string or null | Short rationale tied to the best drinking window and current age / vintage |
| `profileSources` | object | Per-field source: `vision`, `external`, `sommelier`, `manual`, or `unknown` |
| `priceHistory` | array | Timestamped price records for this bottle. See below |

### Price history

Each bottle has a `priceHistory` list. Records are append-only for MVP.

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | Stable identifier for the price record |
| `bottleId` | string | Parent bottle record |
| `amount` | number | Estimated price at this point in time |
| `currency` | string | Currency of `amount` |
| `recordedAt` | datetime | When this estimate was stored |
| `source` | enum | `vision`, `re_enrichment`, or `manual` |

The wine profile’s `estimatedPrice` mirrors the newest history record. A new record is written on first estimate, on periodic re-enrichment when the price changes, and on manual override.

### Derived (not stored, or stored as a cache)

| Field | Rule |
| --- | --- |
| `windowStatus` | `unknown` if years are null; `hold` if current year &lt; `drinkFromYear`; `ready` if current year is inside the window; `past_peak` if current year &gt; `drinkToYear` |
| `inInventory` | `status == in_cellar` and `quantity > 0` |
| `lineValue` | `estimatedPrice.amount * quantity` when price is present and status is `in_cellar`; otherwise unpriced or excluded |

### Portfolio value aggregation

Not a stored bottle field. Computed from current inventory when the value dashboard is opened.

| Aggregate | Rule |
| --- | --- |
| `totalEstimatedWorth` | Sum of `lineValue` for **in cellar** bottles that have `estimatedPrice`. Consumed bottles are excluded |
| `valueByCountry` | Same sum, grouped by `country`, **in cellar** bottles only. Bottles with unknown country roll into `Others` / unknown |
| `pricedBottleCount` | Sum of `quantity` for **in cellar** bottles included in the total |
| `unpricedBottleCount` | Sum of `quantity` for **in cellar** bottles with null `estimatedPrice` |
| `currency` | MVP displays one currency. Mixed-currency handling is an open question |
| `valueByCountryOverTime` | For each time bucket (month or year), sum of `amount * quantity` grouped by `country`, using the latest price-history record at or before that bucket for each bottle |

Example breakdown: Italian wine $4,200, French wine $3,100, others $850, total $8,150, with 6 bottles unpriced.

Example fluctuation: in March, Italian $4,000 / French $3,200 / others $800; in December, Italian $4,200 / French $3,100 / others $850.

### Identity and duplicates

- MVP identity key: normalized `producer` + `vintage` + `region`.
- Adding the same wine again increments `quantity` on the existing record, after user confirmation.
- Bottle size, vineyard designation, and exact wine name are out of the MVP identity key unless they are folded into `producer` or `region` by the user. This is an open question.

### Example

```json
{
  "id": "b_1042",
  "producer": "Domaine Example",
  "vintage": 2016,
  "region": "Barolo",
  "country": "Italy",
  "quantity": 3,
  "status": "in_cellar",
  "locationId": "loc_fridge_1_upstairs",
  "photoUri": "file://bottles/b_1042.jpg",
  "captureMethod": "vision",
  "labelConfidence": 0.91,
  "drinkFromYear": 2024,
  "drinkToYear": 2036,
  "windowSource": "estimated",
  "wineProfile": {
    "vintageQuality": "Excellent",
    "criticRating": "95, Example Critic",
    "wineMix": "Nebbiolo",
    "estimatedPrice": { "amount": 85, "currency": "USD" },
    "drinkFromYear": 2024,
    "drinkToYear": 2036,
    "windowSource": "estimated",
    "style": "Full-bodied red",
    "servingTemperature": "16–18°C",
    "decantingMinutes": 60,
    "foodPairings": ["Braised beef", "Aged cheese", "Mushroom risotto"],
    "drinkOrHold": "drink_now",
    "drinkOrHoldRationale": "2016 Barolo is 10 years old and inside its 2024–2036 drinking window.",
    "profileSources": {
      "vintageQuality": "external",
      "criticRating": "external",
      "wineMix": "external",
      "estimatedPrice": "external",
      "drinkFromYear": "external",
      "drinkToYear": "external",
      "style": "external",
      "servingTemperature": "sommelier",
      "decantingMinutes": "sommelier",
      "foodPairings": "sommelier",
      "drinkOrHold": "sommelier",
      "drinkOrHoldRationale": "sommelier"
    },
    "priceHistory": [
      {
        "id": "ph_1",
        "bottleId": "b_1042",
        "amount": 78,
        "currency": "USD",
        "recordedAt": "2026-03-01T12:00:00Z",
        "source": "re_enrichment"
      },
      {
        "id": "ph_2",
        "bottleId": "b_1042",
        "amount": 85,
        "currency": "USD",
        "recordedAt": "2026-12-01T12:00:00Z",
        "source": "manual"
      }
    ]
  },
  "notes": null,
  "createdAt": "2026-12-26T16:00:00Z",
  "updatedAt": "2026-12-26T16:00:00Z"
}
```

---

## 8. Success metrics

These are MVP learning metrics, not launch KPIs with locked targets.

| Metric | What it tells us |
| --- | --- |
| Capture completion rate | Share of capture sessions that end in a saved bottle (vision or manual) |
| Orientation gate usefulness | Share of captures taken only after a vertical pass; user retries caused by the gate |
| Vision accept rate | Share of readable-enough extractions the user saves without editing producer, vintage, or region |
| Manual fallback rate | Share of adds completed by typing after an unreadable label or failed vision call |
| Time to log a bottle | Median time from opening the camera to a saved record |
| Inventory coverage | Number of bottles logged in the first sessions; whether a hundreds-of-bottles cellar is practical to enter |
| Drinking-window coverage | Share of bottles with a non-unknown window |
| Ready-list use | Whether users open the ready-to-drink filter |
| Sommelier completion | Share of sommelier requests that return a pairing or bottle suggestion the user can act on |
| Consume accuracy | Whether quantity / consume actions keep the inventory matching what is in the house |

A successful MVP lets the collector log bottles faster than typing, trust the inventory, see what is ready, and get a pairing plus a meal idea from wines they own.

---

## 9. Open questions

1. **Orientation threshold.** How many degrees off vertical still counts as upright? Should a tilted label that is still readable pass, or is the gate strict?
2. **Vision hosting.** Which model or vendor, and what confidence cutoff means “not readable enough”?
3. **Partial labels.** If vintage is missing but producer and region are clear, is that a review-and-edit case or a failed read?
4. **Wine identity.** Is producer + vintage + region enough, or must MVP also capture wine name / cuvée? Many producers release several wines from the same region and year.
5. **Drinking-window source.** Rules by region and vintage, a wine database, or model estimate? How should the app behave for NV wines and for regions with weak aging norms?
6. **Sommelier engine.** Pairing rules, a language model, or both? Should meal ideas include ingredients the user must already have, or unconstrained recipe suggestions?
7. **Storage.** Is on-device only acceptable for MVP, or is account sync required because the cellar is large and the phone may be replaced?
8. **Quantity capture.** After a successful read, does the user always confirm quantity, including cases of a single bottle?
9. **Platforms.** Ship iOS and Android together, or one platform first?
10. **Language.** English labels only for MVP, or multilingual labels from the start?
11. **Corrections.** When the user edits a vision result, should that correction be kept only on the bottle, or also used later to improve reads?
12. **“In the house.”** Does inventory mean one physical cellar, or any bottle the user owns, including offsite storage?

---

## 10. MVP slice summary

The first usable product is: hold the bottle upright, pass the OpenCV check, read producer / vintage / region with one vision model, confirm or type the details, see the bottle in the cellar with a drinking window, and ask the sommelier what to cook or what to open.

---

## 11. User flows

This section is the pre-build map of how a collector moves through the app. Diamonds are decision points. The user can branch at camera permission, orientation, label readability, review edits, inventory filters, and consume confirmation.

### 11.1 App map

```mermaid
flowchart TD
  launch[First launch / open app] --> onboard{First launch?}
  onboard -->|Yes| onboarding[Onboarding: camera, cellar, sommelier]
  onboard -->|No| home[Cellar home]
  onboarding --> home

  home --> capture[Capture a bottle]
  home --> inventory[Browse cellar inventory]
  home --> dashboard[Value dashboard]
  home --> manualAdd[Manual text entry]

  capture --> inventory
  manualAdd --> inventory
  inventory --> detail[Bottle detail and wine profile]
  detail --> consume[Consume or remove bottle]
  consume --> inventory
  inventory --> dashboard
  dashboard --> inventory
```

### 11.2 Onboarding / first launch

```mermaid
flowchart TD
  start[Open app for the first time] --> welcome[Welcome: log bottles, see what is ready, get pairings]
  welcome --> camPerm{Grant camera access?}
  camPerm -->|Yes| emptyCellar[Empty cellar home]
  camPerm -->|No| camDenied[Explain camera need]
  camDenied --> emptyCellar
  emptyCellar --> firstAction{What next?}
  firstAction -->|Photograph a bottle| captureFlow[Go to capture flow]
  firstAction -->|Type a bottle| manualFlow[Go to manual entry]
  firstAction -->|Look around| emptyState[Empty inventory: add first bottle]
```

On later launches, skip welcome and land on cellar home. If the cellar already has in-cellar bottles, home shows inventory.

### 11.3 Capture a new bottle

```mermaid
flowchart TD
  openCam[Open camera] --> perm{Camera permitted?}
  perm -->|No| fallbackManual[Offer manual text entry]
  perm -->|Yes| live[Live preview]
  live --> orient{OpenCV: bottle vertical?}
  orient -->|No| guide[Hold the bottle upright]
  guide --> live
  orient -->|Yes| still[Capture still image]
  still --> vision[Vision model reads label]
  vision --> readable{Label readable enough?}

  readable -->|No| unread[Tell user label is not readable]
  unread --> retryOrManual{Retry photo or type details?}
  retryOrManual -->|Retry| live
  retryOrManual -->|Manual| manualForm[Enter producer, vintage, region]

  readable -->|Yes| review[Review producer, vintage, region]
  review --> edit{User edits fields?}
  edit -->|Yes| review
  edit -->|No / confirm| qty[Confirm quantity]
  manualForm --> qty

  qty --> save[Save bottle: status in cellar]
  save --> enrich[Wine profile enrichment]
  enrich --> sources[Vision or external: mix, style, price, vintage quality, critic rating, drinking window]
  sources --> somm[Sommelier outputs]
  somm --> serve[Serving temperature and decanting time]
  somm --> pair[Food pairings]
  somm --> drinkHold[Drink now or Hold, with rationale]
  serve --> detail[Bottle detail]
  pair --> detail
  drinkHold --> detail
  detail --> inv[Appears in cellar inventory]
```

Decision points on this path:
- Camera permission denied → manual entry, no capture.
- Bottle not vertical → capture stays blocked.
- Label not readable enough → retry or manual text entry. No silent low-confidence save.
- User can edit extracted fields before save.
- Enrichment or sommelier fields may remain unknown; save is not blocked.

### 11.4 Browse cellar inventory

```mermaid
flowchart TD
  openInv[Open cellar inventory] --> onlyIn[Show only status: in cellar]
  onlyIn --> empty{Any in-cellar bottles?}
  empty -->|No| emptyInv[Empty state: capture or type a bottle]
  empty -->|Yes| list[List producer, vintage, region, quantity, window, drink-or-hold badge]
  list --> filter{Apply filter?}
  filter -->|Country| byCountry[Filter by country of origin]
  filter -->|Status / drink-or-hold| byStatus[Filter Drink now or Hold]
  filter -->|Drinking window| byWindow[Filter Hold / Ready / Past peak]
  filter -->|Search| byText[Search producer, region, vintage]
  filter -->|None| list
  byCountry --> list
  byStatus --> list
  byWindow --> list
  byText --> list
  list --> tap[Open bottle detail]
  tap --> profile[Wine profile, serving guidance, pairings, drink-or-hold rationale]
  profile --> actions{Next?}
  actions -->|Ask sommelier| somm[Pairings or meal ideas]
  actions -->|Edit| editBottle[Edit identity, quantity, price, profile]
  actions -->|Consume| consumeFlow[Go to consume flow]
  actions -->|Back| list
```

Inventory never lists consumed bottles. Those remain in history with full profile data.

### 11.5 Value dashboard

```mermaid
flowchart TD
  openDash[Open value dashboard] --> totals[Total estimated worth of in-cellar bottles]
  totals --> unpriced[Show unpriced bottle count]
  totals --> byCountry[Breakdown by country: Italy, France, others]
  byCountry --> chart[Fluctuation chart: country value over months or years]
  chart --> history{Price history available?}
  history -->|Yes| plot[Plot Italian vs French vs other value over time]
  history -->|Sparse| plotSparse[Plot from first price record forward]
  plot --> override{User updates a bottle price?}
  plotSparse --> override
  override -->|Yes| newRecord[Append manual price-history record]
  newRecord --> totals
  override -->|No| stay[Stay on dashboard]
  stay --> backInv[Return to inventory]
```

Only **in cellar** bottles count toward total worth, country breakdown, and the current end of the fluctuation chart. Price history may come from capture, periodic re-enrichment, or manual updates.

### 11.6 Consume a bottle

```mermaid
flowchart TD
  detail[Bottle detail or inventory action] --> ask{Drink or remove from cellar?}
  ask -->|Cancel| detail
  ask -->|Confirm| qty{Quantity greater than 1?}
  qty -->|Yes| dec[Decrement quantity]
  dec --> stillIn[Status stays in cellar]
  stillIn --> inv[Remains in active inventory]
  qty -->|No / last bottle| consumed[Status changes: in cellar to consumed]
  consumed --> keep[Retain full profile history]
  keep --> hide[Remove from active inventory]
  hide --> value[Drop from value dashboard totals]
  value --> hist[Still readable in consumed history]
```

Decision points: cancel leaves the bottle unchanged; quantity above 1 only decrements; the last bottle flips status to consumed and leaves the active cellar.
