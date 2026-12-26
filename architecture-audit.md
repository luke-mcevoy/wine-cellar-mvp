# Wine Cellar MVP — Architecture Audit

**Subject:** Draft PRD `wine-cellar-mvp-prd.md` (2026-12-26)  
**Audit date:** 2026-12-26  
**Scope:** Architecture and data-model review of the written PRD only. No running app, backend, or codebase exists in this workspace.

---

## Executive summary

The PRD describes a React Native cellar app: on-device OpenCV gates capture, a hosted end-to-end vision model reads the label, the user confirms identity, then enrichment and a sommelier layer fill a wine profile. Inventory is specified as on-device for the first slice. That capture-and-confirm spine is workable for a draft MVP.

The architecture risk sits after identity is confirmed. Sections 5.8–5.13 and the data model add profile enrichment, country aggregation, portfolio value, drink-or-hold badges, serving guidance, and timestamped price history, while section 3 still lists price tracking as a non-goal and section 6’s diagram still stops at drinking window and sommelier. The capture-to-profile path is a long serial chain of network calls with no retry queue. Portfolio math is internally inconsistent: one wine record holds `quantity` and a single `status`, current totals use `estimatedPrice`, charts use `priceHistory`, and historical points multiply past prices by **current** quantity while filtering to **currently** in-cellar bottles. Those rules rewrite history when bottles are drunk or added.

Lock the contradictions below before build. Hundreds of bottle rows on SQLite are fine. Hundreds of bottles, nested price histories, hosted vision/enrichment/sommelier calls, and a full-cellar prompt are not specified tightly enough to implement without guessing.

---

## Scope and method

- **Reviewed:** the full PRD, including goals/non-goals, functional requirements 5.1–5.13, architecture overview (section 6), data model (section 7), open questions, and user flows (section 11).
- **Not reviewed:** no application code, APIs, models, databases, or devices. Nothing was executed.
- **Method:** trace each MVP path (capture → review → save → enrich → sommelier → inventory → consume → value dashboard) against the stated architecture and data model. Flag bottlenecks, scale limits, offline/online gaps, single points of failure, consistency breaks, and missing integration boundaries. Call out PRD contradictions that would force implementers to invent behavior.
- **Severity:** Critical = specified numbers or inventory truth would be wrong, or the cellar can be lost. High = a stated MVP capability is unreliable or the data model cannot stay consistent. Medium = degraded UX, cost, or maintainability. Low = naming or later-scale cleanup.

---

## What is sound enough for MVP

These choices can stand if the issues below are closed:

- **On-device OpenCV used only as an orientation gate** (FR-2–FR-4, §6.2). It does not identify the wine. That keeps the native module small.
- **One end-to-end vision call, no crop/OCR pipeline** (FR-6, FR-7, §6.3). Matches the non-goal and keeps the label-read boundary simple.
- **User review before save, and no silent low-confidence write** (FR-9, FR-10). Correct trust boundary for a collector inventory.
- **Manual entry with no photo required** (FR-11–FR-13, FR-31, FR-32). Gives a path when camera, orientation, vision, or network fails.
- **Save is not blocked by missing profile fields** (FR-23, FR-35, FR-45). Enrichment can fail without losing the bottle.
- **On-device SQLite plus local image files for hundreds of bottle rows** (§6, §6.5). Row count is not the scale problem; nested history scans, photos, and network fan-out are.
- **Drinking-window years stored on the bottle, status derived from the current year** (§6.4, derived `windowStatus`). Inventory can render Hold / Ready / Past peak offline after the window is known.
- **Unpriced bottles excluded from totals and counted separately** (FR-55). Avoids treating missing price as zero.
- **Consumed records retained, not deleted** (FR-60, FR-63). Needed if history is ever shown honestly.
- **Append-only price history as an intent** (§7 Price history). The right shape, once current price, quantity, and consume rules are aligned.
- **Manual profile edits marked manual and not overwritten unless the user refreshes** (FR-39), if periodic re-enrichment is required to honor that lock.

---

## Findings

Each finding lists title, severity, where it appears, why it matters for this MVP, and a suggested fix.

### 1. Data pipeline bottlenecks between capture and profile enrichment

#### 1.1 Capture-to-profile path is a serial network chain

- **Severity:** High
- **Where:** Flow 11.3 (`still` → vision → review → quantity → save → enrichment → sommelier serving / pairings / drink-or-hold → detail). §6.3 hosted vision. FR-35–FR-43, FR-46–FR-47.
- **Why it matters:** After the user confirms identity, the bottle is saved, then enrichment runs, then the sommelier produces serving temperature, decanting, pairings, and drink-or-hold. The flow draws these as one sequence before bottle detail. A collector logging a hundreds-of-bottles cellar will feel every extra round trip. Time-to-log is an MVP metric (§8).
- **Suggested fix:** Save immediately after identity + quantity confirm. Show the bottle in inventory with profile fields as unknown. Run enrichment and sommelier as background jobs with per-field completion. Open detail without waiting for the full profile. Keep vision on the capture critical path; keep everything after save off it.

#### 1.2 Architecture diagram omits enrichment, country, price history, and the value path

- **Severity:** High
- **Where:** §6 diagram and §6.3–6.4 vs FR-34–FR-40, FR-51–FR-70, §7. Vision output in §6.3 is producer, vintage, region, confidence. FR-36–FR-37 also expect wine mix, style, and possibly estimated price from vision.
- **Why it matters:** Implementers following section 6 will build a shorter pipeline than sections 5.8–5.13 require. Enrichment, country resolution, price-history writes, and sommelier profile fields have no place in the overview. That is how dual sources and skipped writes appear.
- **Suggested fix:** Replace the section 6 diagram with the post-confirm pipeline: confirmed identity → persist bottle → enrichment adapter → sommelier adapter → profile write → price-history append. Update §6.3 vision outputs to match FR-6, FR-8, FR-36, and FR-37.

#### 1.3 Drinking window has three owners

- **Severity:** High
- **Where:** §5.5 / FR-20–FR-23 and open question 5 (rules table, wine knowledge, or sommelier model). FR-37 and the field-source table (window enriched from external data, not from the label). §6.4 (computed at save from producer, vintage, and region). FR-40 (profile window is the same guidance as §5.5). Data model stores `drinkFromYear` / `drinkToYear` / `windowSource` on both the bottle and `wineProfile`.
- **Why it matters:** Window years drive Hold / Ready / Past peak, the Ready filter, drink-or-hold, and sommelier ranking (FR-26). Two stored copies can drift. Two compute owners can disagree on the same bottle.
- **Suggested fix:** Pick one writer. Store window years once (bottle or profile, not both). Have enrichment propose years; allow manual override; let the sommelier read the stored window and never write a second copy. Derive `windowStatus` and drink-or-hold from that single pair of years.

#### 1.4 Country is absent from the capture and required-save path

- **Severity:** High
- **Where:** FR-6 and FR-13 require producer, vintage, region. Review story (§4) shows those three fields. `country` in §7 is nullable and “from label, enrichment, or mapped from region.” FR-52 and `valueByCountry` group by country. Flow 11.4 filters inventory by country; FR-16 search is only producer, region, vintage.
- **Why it matters:** Portfolio breakdown and the Italy / France / others chart need country. Capture can finish with `country: null`. Those bottles roll into Others / unknown (§7), so Italian vs French totals are wrong even when region is Barolo or Burgundy. Enrichment is async and may fail, so country can stay empty after a successful save.
- **Suggested fix:** Resolve country before the bottle is used in value views: map from confirmed region when the mapping is unique; otherwise ask on the review screen; otherwise leave unknown and keep it out of named country series. Add country to the review/edit surface. Do not treat capture as complete for portfolio purposes until country is set or explicitly unknown.

#### 1.5 Vision vs enrichment field ownership is split across outdated and newer requirements

- **Severity:** High
- **Where:** FR-6 vs FR-36–FR-38. Field-source table in §5.8. FR-37: estimated price may come from vision or enrichment. Flow 11.3 `sources` step: “Vision or external: mix, style, price, vintage quality, critic rating, drinking window,” which contradicts FR-37 (vintage quality, critic rating, and window are not label-read fields).
- **Why it matters:** The merge order decides what the user sees and what `profileSources` records. If vision and enrichment both write mix, style, or price, a later pass can overwrite a label read the user already confirmed. Flow 11.3 also invites the vision model to invent critic scores and windows.
- **Suggested fix:** Lock a merge table: identity fields from confirmed review only; mix and style from vision if `profileSources` is vision, else enrichment; vintage quality, critic rating, and window from enrichment only; price from vision only if a price is actually visible, else enrichment, else unknown; user override wins. Reject flow 11.3’s combined “vision or external” list.

#### 1.6 Sommelier runs on a profile that may still be empty

- **Severity:** Medium
- **Where:** FR-42 (serving from identity and wine profile). FR-47 (drink-or-hold from window and age). Flow 11.3 runs sommelier after the enrichment `sources` step, but FR-35 allows enrichment fields to remain unknown. FR-50 allows drink-or-hold to be omitted if the window is unknown.
- **Why it matters:** If enrichment is slow or fails, the sommelier either waits, guesses, or writes guidance from identity alone. Pairings stored on the profile (FR-43) can then disagree with a later enriched mix or style.
- **Suggested fix:** Define sommelier inputs as confirmed identity plus whatever profile fields are currently non-null. If mix/style/window arrive later, re-run sommelier only for fields whose `profileSources` is still `sommelier` or `unknown`. Do not block save.

#### 1.7 Identity key can merge distinct wines and stall enrichment

- **Severity:** High
- **Where:** §7 Identity and duplicates: key is normalized producer + vintage + region. Open question 4. Adding the same wine increments quantity after confirmation. Enrichment (FR-37) keys off producer, vintage, and region, plus mix/style when known.
- **Why it matters:** Many producers release several wines from the same region and year. A merge increments quantity on the wrong record, attaches one photo and one price history to two wines, and sends enrichment a non-unique key. Critic rating, price, and window then attach to the merged row.
- **Suggested fix:** For MVP, add wine name / cuvée to the identity key, or refuse auto-merge and always create a new record unless the user picks an existing match. Do not increment quantity on producer + vintage + region alone.

#### 1.8 Partial vision reads lack a per-field confidence contract

- **Severity:** Medium
- **Where:** FR-8 (one readability / confidence signal). FR-6 / §6.3 (one score). Text under FR-10: partial reads should open review with missing fields empty unless confidence is too low to trust any field. Open question 3. Data model `labelConfidence` is a single number or null.
- **Why it matters:** Enrichment needs trustworthy producer, vintage, and region. A single score cannot say “producer and region are solid, vintage is missing.” The pipeline either fails a usable capture or sends a guessed vintage into vintage charts and price lookup.
- **Suggested fix:** Require per-field confidence for producer, vintage, region, and optional mix/style/price. Gate each field independently. Keep one overall readable-enough rule for the unreadable path (FR-9).

#### 1.9 Style means two different things

- **Severity:** Medium
- **Where:** FR-36 style examples: Brut, Riserva, Grand Cru (label designations). §7 `style`: “full-bodied red, brut sparkling, sweet” (sensory style). Vision attempts style when printed; otherwise enrichment (FR-36, FR-38).
- **Why it matters:** Vision and enrichment will write incompatible values into one field. Sommelier serving and pairing then key off a mixed vocabulary.
- **Suggested fix:** Split `designation` (Brut, Riserva, Grand Cru) from `style` (body, sweetness, color), or pick one definition and use it in vision, enrichment, and the profile UI.

---

### 2. Scalability concerns for hundreds of bottles and timestamped price records

#### 2.1 Historical value scan is specified as a full recompute with no quantity timeline

- **Severity:** Critical
- **Where:** §7 `valueByCountryOverTime`: for each month or year bucket, sum `amount * quantity` grouped by country, using the latest price-history record at or before that bucket. FR-68–FR-70. Dashboard flow 11.5.
- **Why it matters:** The target user has hundreds of bottles. Each dashboard open walks every bottle and every price record, for every bucket. That can still run on device, but the formula uses **current** `quantity`. Price history stores amount, currency, time, and source — not quantity at that time. A wine that was quantity 3 in March and quantity 1 in December will plot March as `MarchPrice * 1`. The example fluctuation (Italian $4,000 in March, $4,200 in December) cannot be reproduced from the written rule once quantity changes.
- **Suggested fix:** Record quantity on each value-affecting event, or store periodic cellar snapshots (bottle id, quantity, status, country, price). Compute the chart from snapshots or from a quantity ledger. Do not multiply historical prices by today’s quantity.

#### 2.2 Nested `priceHistory` on the wine profile makes every price write rewrite the bottle

- **Severity:** Medium
- **Where:** §7 Wine profile embeds `priceHistory`. Price records also carry `bottleId`. FR-64–FR-67. Periodic re-enrichment may refresh every in-cellar bottle.
- **Why it matters:** Hundreds of bottles times months of prices is still modest for SQLite **if** history is a child table. Embedding the array on the bottle document means each re-enrichment or manual override rewrites the full profile blob, including pairings and sources. Dashboard queries cannot index `recordedAt` cleanly.
- **Suggested fix:** Store `price_history` as its own table keyed by `bottleId` + `recordedAt`. Keep `estimatedPrice` as a cached current value updated in the same transaction as the append. Hundreds of bottles do not need a server for this.

#### 2.3 Periodic re-enrichment of the whole cellar is an unbounded fan-out

- **Severity:** High
- **Where:** FR-67 (periodic re-enrichment of in-cellar bottles; cadence open). FR-66. §5.8 external sources: vintage charts, critic databases, retail prices, aging norms. Vendors open.
- **Why it matters:** A few hundred in-cellar records, each triggering one or more vendor calls, will hit rate limits, battery, and cost on a phone. No queue, backoff, batch API, or “only if stale” rule is specified. Failed bottles leave `estimatedPrice` and history out of date while the dashboard still presents current totals.
- **Suggested fix:** Cap MVP re-enrichment: manual refresh plus a sparse cadence (for example monthly), batched, in-cellar only, skip records whose price `profileSources` is `manual` unless the user asks (FR-39). Persist a job cursor so a killed app resumes. Treat vendor quota as a first-class limit.

#### 2.4 Sommelier prompted with the full cellar does not scale to hundreds of bottles

- **Severity:** High
- **Where:** §6.5: “Hosted language model prompted with cellar contents.” FR-25–FR-26: suggest bottles from current inventory, prefer Ready, then near start of window. FR-28: do not invent bottles.
- **Why it matters:** Sending hundreds of bottle profiles on every meal query is slow, costly, and may exceed context limits. Ranking by drinking window should be a local filter before any model call. A truncated prompt can omit bottles the user owns, which violates FR-28 in spirit if the model never saw them.
- **Suggested fix:** Filter and rank on device first (in cellar, window status, drink-or-hold). Send the model a short candidate list plus the meal text. Keep a rules fallback for pairings when the model is unavailable.

#### 2.5 Full-resolution photos for every vision add

- **Severity:** Medium
- **Where:** FR-5 (captured image stored with the bottle). §6.1 local image files. §7 `photoUri`. Target cellar is hundreds of bottles (§1, §2).
- **Why it matters:** Hundreds of camera stills dominate on-device storage long before bottle rows do. There is no thumbnail, compression, or max-dimension rule. Inventory and detail both need the image (FR-17).
- **Suggested fix:** Store a compressed display image and a smaller thumbnail. Keep the original only if vision retry needs it, then drop it after confirm. Manual adds stay `photoUri: null`.

#### 2.6 OpenCV on every live preview frame

- **Severity:** Medium
- **Where:** FR-2 (OpenCV analyzes live camera frames). §6.2 React Native OpenCV binding or native module. FR-3 capture blocked until vertical.
- **Why it matters:** This is the capture hot path on both iOS and Android. A slow bridge makes the orientation gate feel broken and inflates the orientation-retry metric (§8). It is independent of cellar size but sits in front of every photo log.
- **Suggested fix:** Run detection on a downscaled frame at a capped rate, not every preview frame. Keep pass/fail on the native side. Define a timeout and a manual “capture anyway” escape if the detector cannot start (see 4.4).

#### 2.7 On-device bottle rows scale; list queries still need indexes

- **Severity:** Low
- **Where:** FR-14–FR-16, FR-22, FR-61. Filters in flow 11.4: country, drink-or-hold, window status, text search. Derived `windowStatus` and `inInventory`.
- **Why it matters:** Hundreds of rows are easy if the inventory query is `status = in_cellar`. Computing window status and drink-or-hold in JavaScript on every render is unnecessary. Search is specified as producer, region, or vintage.
- **Suggested fix:** Index `status`, `producer`, `region`, `vintage`, `country`. Persist derived window status only as a cache if profiling shows a need; otherwise compute from stored years at read time.

---

### 3. Offline vs online handling for the vision model and enrichment calls

#### 3.1 Label reading requires network; post-save enrichment and sommelier have no offline contract

- **Severity:** High
- **Where:** Non-goal: “Offline vision inference. Capture can work on device; label reading may require a network call.” FR-32 covers vision or network failure with retry and manual entry. FR-35 attempts profile fill after save. FR-41–FR-47 sommelier outputs. §6.3 hosted inference acceptable. §6.5 hosted language model.
- **Why it matters:** A collector in a cellar often has poor connectivity. Vision failure has a specified fallback. Enrichment, serving guidance, pairings, drink-or-hold, drinking-window lookup, and country mapping do not. The user can save (good) but the PRD never says whether those calls retry later, stay unknown, or block detail.
- **Suggested fix:** Treat vision, enrichment, and sommelier as three online dependencies. On failure: keep the saved bottle, mark affected fields unknown, enqueue retry, and show a non-blocking “profile pending” state. Manual entry remains available with no network. Inventory, consume, and stored windows must work offline.

#### 3.2 No durable retry queue for failed hosted calls

- **Severity:** High
- **Where:** FR-32 (retry on the capture screen). FR-35 / FR-39 (enrichment and optional refresh). FR-67 (periodic re-enrichment). Flow 11.3 enrichment after save, then navigate to detail.
- **Why it matters:** If the user leaves the capture flow, a failed enrichment is gone unless something persists the job. Hundreds of first-time adds will include many transient failures. Profiles stay empty; value dashboard unpriced counts jump; drink-or-hold badges stay unknown (FR-50).
- **Suggested fix:** Persist a local job table: `vision_pending`, `enrich_pending`, `sommelier_pending`, `reprice_pending`, with attempt count and last error. Drain when the app is foregrounded and online. Surface pending vs unknown on bottle detail.

#### 3.3 Periodic price refresh assumes connectivity the storage model does not provide

- **Severity:** Medium
- **Where:** FR-67, FR-69, FR-70. §6: inventory on device; backend optional. FR-70: if only one price record exists, plot that value from the record date forward.
- **Why it matters:** FR-70 makes a stale price look like a flat current value. After weeks offline, the fluctuation chart still draws Italian vs French totals as if prices were current. Current dashboard totals (FR-53) use the same stale `estimatedPrice`.
- **Suggested fix:** Show “prices as of” the newest `recordedAt` on the dashboard. If re-enrichment is overdue, mark totals as stale. Do not invent intermediate price points.

#### 3.4 Hosted sommelier vs on-device inventory

- **Severity:** Medium
- **Where:** FR-24–FR-28. §6.4 sommelier reads current inventory. §6 storage on device. §6.5 hosted model option.
- **Why it matters:** Meal-to-bottle suggestions need the current in-cellar list. If the model is hosted, the client must send inventory over the network. Offline, FR-24–FR-26 have no specified behavior. Empty-inventory copy (FR-28) is not the same as “sommelier unavailable.”
- **Suggested fix:** Specify an offline sommelier state distinct from empty cellar. Prefer on-device ranking plus a small pairing ruleset for MVP; use the hosted model when online. If inventory is sent off device, say so in the architecture and send only in-cellar identity and window fields.

#### 3.5 “Optional backend” is easy to misread as “fully offline product”

- **Severity:** Medium
- **Where:** §6 opening: backend optional until sync. Non-goal: offline vision inference. Hosted vision, external enrichment, optional hosted sommelier, periodic re-enrichment.
- **Why it matters:** The first slice can store bottles locally and still depend on the network for the main add path and for profile completeness. Planning as an offline app will under-build error states; planning as an online app will break cellar use without signal.
- **Suggested fix:** Write the runtime split into the architecture: on-device always (camera, OpenCV, inventory, consume, stored profile, local value math); online required (vision read, enrichment, price refresh, optional LLM sommelier).

---

### 4. Potential single points of failure

#### 4.1 On-device-only cellar with no backup

- **Severity:** Critical
- **Where:** §6 and §6.1 local persistence. §6.5 SQLite plus local images. Open question 7 (sync vs phone replacement). Target user has hundreds of bottles (§2). FR-63 history lives on the same records.
- **Why it matters:** Phone loss, app delete, or storage corruption wipes the inventory, photos, profiles, and price history. Re-photographing hundreds of labels is the failure mode this MVP exists to avoid. Local-only is acceptable only with an export the user can actually restore.
- **Suggested fix:** For MVP, add local export/import of bottle records and photos (file share is enough). Decide open question 7 before calling local-only done. Do not wait for multi-device sync to protect the only copy.

#### 4.2 Hosted vision vendor is the only automatic add path

- **Severity:** High
- **Where:** §6.3 one hosted model. Open question 2. FR-9 / FR-32 manual fallback. Non-goal: barcode and wine-database search are not the primary add path.
- **Why it matters:** If the vision endpoint is down, over quota, or rejects the image, every photo add becomes typing. Manual fallback saves the MVP, but capture completion and time-to-log metrics collapse. There is no second reader and no on-device model.
- **Suggested fix:** Keep manual fallback prominent. Put a thin first-party proxy in front of the vendor so keys are not in the app and the vendor can be swapped. Define timeouts and FR-32 copy for outage vs unreadable label.

#### 4.3 Enrichment vendors sit on the path to window, price, country, and critic fields

- **Severity:** High
- **Where:** FR-37–FR-38, §5.8 field sources, FR-52 country, FR-53 price, FR-20 window. Vendors unnamed (open).
- **Why it matters:** Save still works if enrichment fails, but Ready lists, drink-or-hold, portfolio totals, and country charts stay thin. One aggregator for prices, critics, and aging norms is a single outage for most of the profile. Disagreement between sources is unspecified.
- **Suggested fix:** One enrichment adapter with a documented fallback order per field. Cache the last successful payload on the bottle. Allow unknown. Do not block inventory. Prefer a region→country table on device so country does not depend on a live vendor.

#### 4.4 OpenCV or camera-bridge failure can trap the add path

- **Severity:** High
- **Where:** FR-3 capture blocked until orientation passes. FR-31 covers permission denial, not detector init failure. FR-11 manual entry from inventory and from capture failure. §6.2 binding may be a native module.
- **Why it matters:** If OpenCV fails to load on a device, the live check never passes and capture stays disabled. The user may never reach the vision or unreadable-label states that offer manual entry.
- **Suggested fix:** If the orientation module fails to start, show the error and offer manual entry and, if needed, capture without the gate. Permission denial already has this escape; detector failure needs the same.

#### 4.5 Sommelier layer owns pairings, serving, and drink-or-hold

- **Severity:** High
- **Where:** FR-24–FR-29, FR-41–FR-50. FR-48 inventory badge. §6.4–6.5.
- **Why it matters:** One sommelier outage removes the pairing stories, serving guidance, and the Drink now / Hold badge the inventory is supposed to surface. Drinking-window status can still be derived locally if years are stored.
- **Suggested fix:** Derive drink-or-hold locally from stored window years (FR-46 mapping is already mechanical). Keep serving and pairings as sommelier outputs that may be unknown. Inventory remains useful when the sommelier is down.

#### 4.6 API keys and vendor calls from the React Native client

- **Severity:** High
- **Where:** §6 backend optional. §6.3 hosted vision. §6.5 hosted sommelier. External enrichment in §5.8. No first-party API is specified.
- **Why it matters:** A mobile binary cannot hold vendor secrets. Direct client-to-vendor calls also prevent quota control, logging, and swapping models. This is a security and operations failure point even for a single-user MVP.
- **Suggested fix:** A minimal backend-for-frontend: authenticate the app, hold vendor keys, proxy vision / enrich / sommelier, enforce timeouts. Local bottle storage can remain on device for the first slice.

#### 4.7 Local `photoUri` files

- **Severity:** Medium
- **Where:** FR-5, FR-17, §7 `photoUri`.
- **Why it matters:** The record can survive while the image file is missing after an OS cleanup or failed write. Detail then has a broken photo with no repair path. Combined with 4.1, photos have no second copy.
- **Suggested fix:** Write the image before committing the bottle row; on detail, if the file is missing, show a placeholder and keep identity. Include photos in export.

---

### 5. Data model consistency

#### 5.1 Quantity and status describe a lot, while requirements talk about “each bottle”

- **Severity:** High
- **Where:** §7: one record is one wine with `quantity`; physical bottles are not tracked. FR-57 “each bottle record has a status.” FR-59 / consume flow 11.6: decrement while quantity > 1; last bottle sets `consumed`. FR-14 inventory: quantity > 0 and not fully consumed. FR-61: status `in_cellar`. Derived `inInventory`: `status == in_cellar` **and** `quantity > 0`. FR-18 allows editing quantity after save. FR-19 decrement or mark consumed.
- **Why it matters:** Status and quantity can diverge. Editing quantity to 0 is not specified to flip status. Editing quantity up from a consumed record is unspecified. Inventory rules in FR-14 and FR-61 only match if both fields stay in lockstep. Price and country aggregates use quantity; history uses status. A split brain shows a wine in the list and drops it from value, or the reverse.
- **Suggested fix:** Make `quantity` the source of truth for how many are in the house. Set `status = consumed` if and only if `quantity == 0`; `in_cellar` if `quantity > 0`. Apply that invariant on consume, edit, and merge. Drop the dual inventory predicate or keep it as an assertion. If per-bottle consume history is required, that is a different model than §7.

#### 5.2 Current `estimatedPrice` and `priceHistory` can diverge

- **Severity:** Critical
- **Where:** FR-65: current `estimatedPrice` is the latest price-history record. §7: profile price mirrors the newest history record; new record on first estimate, re-enrichment when the value changes, and manual override. FR-53 / `lineValue` use `estimatedPrice`. FR-68–FR-70 charts use `priceHistory`. `profileSources.estimatedPrice` includes `external`; history `source` is `vision` | `re_enrichment` | `manual`. Example JSON: `createdAt` 2026-12-26, first history row 2026-03-01 `re_enrichment`, current price matches the December manual row — the example itself is not a coherent timeline, and it has no initial capture estimate despite FR-66.
- **Why it matters:** Dashboard totals and the fluctuation chart will disagree if one write updates price without appending history, or appends history without updating the cached price. Initial enrichment has no history source named `external`. Implementers can follow FR-53 or FR-65 and get two different “current” values.
- **Suggested fix:** One write path: append history and set `estimatedPrice` in the same transaction. Current totals read either the cache or the latest history row, never a separately edited field. Add history source `external` for the first enrichment fill, or map it explicitly to `re_enrichment`. Align `profileSources` with history sources. Fix the example so `createdAt` precedes history.

#### 5.3 In-cellar filters vs historical country charts

- **Severity:** Critical
- **Where:** FR-62 / FR-69: only in-cellar bottles count toward current totals. FR-69: “historical points use the prices recorded at those times.” Flow 11.5: only in-cellar bottles count toward current worth, country breakdown, **and the current end of the fluctuation chart**. Flow 11.6: consume drops the bottle from value dashboard totals. FR-60 / FR-63: consumed records keep full profile history. §7 `valueByCountryOverTime` does not say whether consumed bottles contribute to past buckets. §7 also says historical sum uses `amount * quantity` with no as-of quantity.
- **Why it matters:** If consumed wines are excluded from the whole series, drinking a bottle in December lowers March Italian value — the chart rewrites the past. If they are included at current quantity, consumed rows have quantity 0 and still vanish from history. If they are included at last in-cellar quantity, that quantity was never stored. FR-69 tries to say both “only in cellar” and “prices recorded at those times.”
- **Suggested fix:** Split the rules. Current totals: `status == in_cellar` and `quantity > 0`. Historical buckets: include every bottle that was in the cellar in that bucket, at the quantity and price as of that bucket, including bottles later consumed. State that consume changes the series from the consume date forward, not backward.

#### 5.4 Manual price lock vs periodic re-enrichment

- **Severity:** High
- **Where:** FR-39: edited values stored as manual and not overwritten by a later enrichment pass unless the user asks to refresh. FR-54 user override of estimated price. FR-66–FR-67: history from capture, periodic re-enrichment, or manual update; periodic pass may refresh in-cellar prices and append when the value changes.
- **Why it matters:** A collector who overrides a price can have that override replaced on the next cadence, which also appends history and moves country totals. FR-39 and FR-67 conflict unless re-enrichment skips manual prices.
- **Suggested fix:** Re-enrichment updates price only when `profileSources.estimatedPrice` is not `manual`, or when the user requests refresh. Manual override always appends history and sets the source to manual.

#### 5.5 Window years duplicated on bottle and profile

- **Severity:** High
- **Where:** §7 Bottle fields `drinkFromYear`, `drinkToYear`, `windowSource`. Same three fields repeated on `wineProfile`, with a note that they stay aligned. Derived `windowStatus` uses the years. FR-40 says the profile window drives status.
- **Why it matters:** Two write locations for the values that drive Ready filters, drink-or-hold, and sommelier ranking. A partial update leaves inventory and detail showing different windows.
- **Suggested fix:** Store the window once. Profile and bottle detail read the same fields. Document the single writer from finding 1.3.

#### 5.6 Two overlapping readiness vocabularies

- **Severity:** Medium
- **Where:** FR-21 window status: Hold / Ready / Past peak. FR-15 list row shows drinking-window status. FR-46–FR-48 drink-or-hold: Drink now / Hold; past peak still shows Drink now. Flow 11.4 lists window and drink-or-hold badge, and filters by both. FR-22 Ready filter is window status.
- **Why it matters:** Hold means “before window” in both systems, but Ready and Past peak both collapse to Drink now. Inventory can show Ready next to Drink now, or Past peak next to Drink now. Filters in 11.4 go beyond FR-16 and FR-22 without a single status model.
- **Suggested fix:** Keep window status as the stored/derived ripening state. Treat drink-or-hold as a display mapping of that state plus rationale, computed locally. Use one filter model on the inventory screen.

#### 5.7 Country nullability vs portfolio and inventory filters

- **Severity:** High
- **Where:** §7 `country` string or null. `valueByCountry`: unknown country rolls into Others / unknown. FR-52 examples: Italian vs French vs others. Flow 11.4 filter by country. Capture does not collect country (finding 1.4).
- **Why it matters:** Others becomes a mix of New World wines and unresolved European regions. Current totals and the fluctuation series then mis-attribute value. Null country at save is allowed; the dashboard still has to group somehow.
- **Suggested fix:** Persist country as a resolved code plus `countrySource`. Chart series: Italy, France, other **known** countries, and unknown as its own series if needed. Do not fold unknown into Others without labeling it.

#### 5.8 Mixed currency is unspecified while every price record carries a currency

- **Severity:** Medium
- **Where:** §7 `estimatedPrice.currency`, history `currency`, aggregate `currency`: “MVP displays one currency. Mixed-currency handling is an open question.” FR-51–FR-53 sum amounts.
- **Why it matters:** Vision, a US retailer, and a European enrichment source can return different currencies. Summing them produces a meaningless cellar total. History charts would mix units across months.
- **Suggested fix:** Lock one MVP display currency. Store original amount and currency, plus a converted display amount, or reject non-display currencies until the user confirms conversion. Do not sum mixed `amount` fields.

#### 5.9 Price history does not record quantity, status, or country at the time of the estimate

- **Severity:** High
- **Where:** §7 Price history fields: id, bottleId, amount, currency, recordedAt, source. FR-68 groups fluctuation by country. Country can be filled after capture (enrichment or region map). Quantity changes on consume and edit.
- **Why it matters:** Even with finding 5.3 fixed, a later country correction would move past value between Italy and France, and a later quantity edit would rescale past points. History rows are price-only.
- **Suggested fix:** Either snapshot country and quantity onto each history row / cellar snapshot, or freeze country after first portfolio use and record quantity events separately. Pick one and write it into §7.

#### 5.10 Non-goals deny price tracking that later sections require

- **Severity:** High
- **Where:** §3 non-goals: “Marketplace, purchasing, price tracking, or investment valuation.” §5.11–5.13 and §7 add estimated price, portfolio value, price history, and fluctuation charts. §5.8: “Enrichment is informational… not a marketplace or live price-tracking feature.” §10 MVP slice omits profile, enrichment, portfolio, and price history. §11 includes the value dashboard.
- **Why it matters:** Architecture for storage, enrichment cadence, currency, and consume-vs-history depends on whether price history is in MVP. Teams building to §3 or §10 will skip the data model that §5.13 needs. Teams building to §5.13 will ship price tracking the non-goals forbade.
- **Suggested fix:** Amend the PRD so MVP scope is one list. If portfolio and price history stay, remove “price tracking” from non-goals and keep “not a marketplace or appraisal.” If they are out, delete FR-51–FR-70 from the MVP architecture.

#### 5.11 NV vintage vs window and identity

- **Severity:** Low
- **Where:** §7 `vintage` integer or `NV`. FR-47 rationale mentions NV. Open question 5 includes NV windows. Identity key includes vintage.
- **Why it matters:** Window math and enrichment lookups keyed by year need a defined NV path. Low for architecture if unknown windows are allowed (FR-23, FR-50).
- **Suggested fix:** Store NV as a dedicated sentinel. Enrichment and window rules must accept NV without coercing a year. Identity treats NV as a value, not a missing vintage.

---

### 6. API/integration boundaries

#### 6.1 No first-party API boundary between the app and vendors

- **Severity:** High
- **Where:** §6 optional backend. §6.3 hosted vision. §5.8 external sources. §6.5 hosted sommelier. §6.1–6.5 describe components, not request/response contracts.
- **Why it matters:** The client would integrate three or more vendor shapes directly. Confidence, price, critic rating, and pairing payloads will leak vendor fields into the bottle record. Swapping the open-question vendors becomes a data-model change.
- **Suggested fix:** Define three internal contracts the app owns: `LabelRead`, `ProfileEnrichment`, `SommelierResult`. Adapters map vendors into those contracts. Persist only internal fields.

#### 6.2 Vision contract is incomplete relative to later FRs

- **Severity:** High
- **Where:** §6.3 output: producer, vintage, region, confidence. FR-8 confidence. FR-36 mix and style. FR-37 price from vision if visible or estimable. Partial-read text under FR-10.
- **Why it matters:** The capture client cannot be built to §6.3 and also satisfy §5.8. “Model can estimate” a price from the label blurs vision and enrichment and weakens `profileSources`.
- **Suggested fix:** Vision returns per-field values and confidences for producer, vintage, region, mix, style, and visible price only. No critic score, no window, no guessed market price. Unreadable fields return empty.

#### 6.3 Enrichment contract has no inputs, outputs, or conflict rules

- **Severity:** High
- **Where:** FR-37 inputs: confirmed producer, vintage, region, and mix/style when known. Outputs: vintage quality, critic rating, window, price, and mix/style if missing. Sources “may include” charts, critics, retail prices, aging norms. No match threshold, no multi-critic rule, no “usable price” definition.
- **Why it matters:** Wrong-wine enrichment is worse than unknown fields for a collector. Price and rating from a near-match will flow into portfolio totals and the profile. FR-37 “usable price” is undefined.
- **Suggested fix:** Enrichment accepts the confirmed identity key only. Returns field values, source name, match confidence, and as-of date. Below a match threshold, return unknown. One critic rating string is enough for MVP. Usable price means amount + currency + source date.

#### 6.4 Sommelier contract mixes stored profile writes with on-demand advice

- **Severity:** Medium
- **Where:** FR-24–FR-27 on-demand pairings and meal picks. FR-43 pairings stored on the profile and also available from the sommelier flow. FR-42 serving generated by the sommelier. FR-25 reads current inventory.
- **Why it matters:** Stored pairings can go stale after profile edits. On-demand meal suggestions must not write new bottles (FR-28). Without a contract, the same model call may be asked to persist profile fields and rank inventory.
- **Suggested fix:** Two calls: `profileGuidance(bottle)` writes serving, pairings, and rationale for one saved bottle; `suggestFromCellar(meal, candidates)` returns inventory ids and reasons and writes nothing. Inventory ranking stays local.

#### 6.5 Re-enrichment is a second integration with a narrower job

- **Severity:** Medium
- **Where:** FR-67 periodic price refresh. FR-66 history sources. FR-37 initial enrichment fills many fields. Cadence open.
- **Why it matters:** Reusing the full enrichment call for price-only refresh can overwrite critic rating, window, mix, and style, including manual fields (FR-39). A price-only vendor API may differ from the capture-time enricher.
- **Suggested fix:** `refreshPrice(bottle)` returns amount, currency, as-of, source. It appends history only. Full re-enrichment is a separate user-triggered action that still honors manual locks.

#### 6.6 Image handoff from camera to vision is unspecified

- **Severity:** Medium
- **Where:** FR-4 still capture. FR-5 local store. §6.3 input is the captured still. Hosted inference. §6.2 OpenCV uses live frames, not the still.
- **Why it matters:** The vision boundary needs format, max size, orientation (already gated), and whether the full bottle or a label crop is sent. FR-7 forbids a crop/OCR pipeline, but the hosted model still needs a defined image. Upload size affects the capture bottleneck (finding 1.1).
- **Suggested fix:** After orientation pass, capture a still, compress to a max edge length, store locally, upload that same file to `LabelRead`. No separate crop step.

#### 6.7 OpenCV native boundary across iOS and Android

- **Severity:** Medium
- **Where:** §6.1–6.2, §6.5. Open question 9 (both platforms or one first). FR-2–FR-3.
- **Why it matters:** Orientation is the only on-device CV piece, but it is also the hardest cross-platform module. An unbound threshold (open question 1) plus two camera pipelines can block one platform’s capture path.
- **Suggested fix:** Specify a native interface: input frame, output `{ vertical: boolean, guidance: string }`. Implement per platform. Ship one platform first if the bridge is the schedule risk. Keep the angle threshold in one config value.

#### 6.8 Region-to-country mapping is an unnamed integration

- **Severity:** Medium
- **Where:** §7 country “from label, enrichment, or mapped from region.” FR-6 vision does not return country. FR-52 needs country.
- **Why it matters:** Mapping is a data dependency with the same importance as enrichment, but it has no owner, table, or failure mode. Ambiguous regions (e.g. user-typed “Burgundy” vs “Bourgogne”) will miss.
- **Suggested fix:** Ship a small on-device region alias → country table for MVP. Unknown mapping leaves country null and visible on review. Enrichment may fill country only when the table misses.

#### 6.9 Client-to-sommelier inventory disclosure

- **Severity:** Medium
- **Where:** §6.5 prompt with cellar contents. FR-25. Optional hosted model. No privacy or payload boundary in §6.
- **Why it matters:** The cellar list is the user’s private inventory. A hosted prompt sends producer, vintage, region, quantity, and possibly price off device. The PRD never draws that boundary.
- **Suggested fix:** Document what leaves the device. Send candidate ids and identity fields only. Keep prices and photos on device unless a call truly needs them. Prefer the first-party proxy from 4.6.

---

## Open architecture decisions the team should lock before build

1. **MVP scope line for price and portfolio.** Do FR-51–FR-70 stay in, given §3 non-goals and the §10 slice summary?
2. **Runtime split.** On-device vs online for vision, enrichment, sommelier, and re-enrichment; whether a thin proxy backend exists even if bottle storage stays local.
3. **Cellar durability.** Local-only plus export, or account sync (open question 7), before hundreds of bottles are entered.
4. **Identity key.** Producer + vintage + region, or add wine name / cuvée (open question 4). Merge vs always-new-record.
5. **Quantity and status invariant.** Lot-level record as in §7, including how quantity edit, consume, and `inInventory` interact.
6. **Historical value rules.** As-of quantity and status, treatment of consumed bottles, and whether snapshots or a quantity ledger exist.
7. **Single writer for drinking window** and a single storage location for window years.
8. **Country resolution.** Review-time field, on-device region map, enrichment, and how unknown country appears in charts.
9. **Vision and enrichment contracts.** Per-field confidence, allowed vision fields, match threshold, usable price, vendor fallback order.
10. **Price write path.** `estimatedPrice` as cache of latest history; manual lock vs FR-67 refresh; history source enum; one display currency.
11. **Sommelier placement.** Local window ranking vs hosted model; what inventory fields leave the device; local drink-or-hold derivation.
12. **Re-enrichment cadence and skip rules** (FR-67), including offline staleness on the dashboard.
13. **Vision hosting and confidence cutoff** (open question 2), plus image size on the upload boundary.
14. **Orientation failure escape** and angle threshold (open question 1).
15. **Platform order** (open question 9) because OpenCV and camera are the native integration risk.

---

## Suggested MVP architecture stance

Keep the PRD’s capture spine: React Native, on-device OpenCV gate, one hosted vision read, user confirm, local bottle store, manual fallback. Save on confirm. Fill profile asynchronously through internal enrichment and sommelier contracts. Derive window status and drink-or-hold on device from stored years. Put price history in a child table, write current price in the same transaction, and compute portfolio charts from as-of quantity and status. Add export before relying on a single phone. Draw the online boundary in the architecture section so cellar use still works when vision or enrichment cannot be reached.
