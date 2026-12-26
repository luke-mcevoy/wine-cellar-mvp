# Wine Cellar MVP — UX Audit

**Subject:** Draft PRD (`wine-cellar-mvp-prd.md`)  
**Date:** 2026-12-26  
**Audience:** Product and design, before build

---

## Executive summary

The MVP intent is sound for a private collector: photograph a bottle, confirm identity, see what is in the house, know what is ready, and get a pairing from wines actually owned. The PRD already protects the collector from silent bad reads, empty-cellar dead ends, and invented bottles.

The UX risk is that the draft still describes a small-cellar app. Capture is gated on a strict vertical hold with thin recovery. Inventory is specified as a list plus search, while the user-flow diagram quietly adds country, drink-or-hold, and drinking-window filters that the functional requirements do not lock. Drink-or-hold, Hold / Ready / Past peak, and in-cellar / consumed are three different status languages, and they compete on the same row. Consume confirmation, quantity handling, history, and dashboard chart states are sketched in flows but not specified as UI.

For a collector with hundreds of bottles, the highest-leverage locks before build are: capture recovery that does not trap the user in the vertical gate; a review screen that shows the photo and every extracted field; inventory browse that can filter, sort, and group at cellar scale; one prominent, text-labeled drink-or-hold badge; and a consume path that confirms quantity, last-bottle status change, and undo.

---

## Scope and method

This audit is a **PRD review only**. No running app, prototype, or visual design exists. Findings are taken from:

- Problem, user, goals, and user stories (sections 1–4)
- Functional requirements FR-1 through FR-70 (section 5)
- Suggested screens (section 6.1)
- Data model and identity rules (section 7)
- Success metrics and open questions (sections 8–9)
- User flows 11.1–11.6, including the inventory filter branches and consume confirmation

Issues are judged against the primary user: a collector who drinks from a personal cellar of hundreds of bottles. Severity reflects impact on logging, finding, trusting, or changing a bottle at the moment of use.

This report does not invent screens, copy, or visual layout beyond what the PRD already names.

---

## What already works well for MVP UX

- **Label-first add path.** Photographing the bottle matches how the collector actually works. Manual entry is a real fallback, not an afterthought (FR-11, FR-12, FR-31, FR-32).
- **No silent low-confidence save.** Unreadable labels stop, explain, and offer retry or typing (FR-9). That protects inventory trust.
- **Review before save.** Extracted producer, vintage, and region can be corrected (FR-10, user story in section 4).
- **Partial reads stay useful.** Missing vintage can open review with an empty field instead of failing the whole capture (section 5.2).
- **Empty and permission states are named.** Empty cellar, camera denied, vision/network failure, and orientation-not-yet-valid each have a required response (FR-30–FR-33).
- **Inventory stays honest.** Active list is in-cellar only; consumed records are kept, not deleted (FR-14, FR-60, FR-61, FR-63).
- **Unknown is allowed.** Missing window, profile, serving, or drink-or-hold values can be unknown without blocking save (FR-23, FR-35, FR-45, FR-50).
- **Sommelier stays inside the cellar.** Empty inventory does not invent bottles (FR-28). Suggestions prefer Ready, then near-window, and name a reason (FR-26, FR-27). Copy is advisory (FR-29).
- **Dashboard refuses to hide gaps.** Unpriced bottles are counted separately; figures are labeled as estimates (FR-55, section 5.11 UI surface).
- **Quantity is a first-class field.** Same wine increments quantity after confirmation (section 7, identity and duplicates), which matches how collectors actually store cases.

---

## Findings

### 1. Friction points in the capture flow

#### 1.1 Vertical-hold gate can block the only fast add path

- **Severity:** High
- **Where:** Capture flow 11.3; FR-2, FR-3, FR-33; user story “refuse capture until the bottle is vertical”; open question 1
- **Why it matters:** The collector is often standing in a cellar, holding a bottle in one hand and a phone in the other. A hard gate with only “Hold the bottle upright” will cause retries, shaky frames, and abandoned captures. The PRD never says whether the shutter is manual or automatic after a pass, how long the bottle must stay vertical, or what happens if OpenCV cannot find a bottle at all (dark cellar, foil capsule, bottle out of frame).
- **Suggested fix:** Keep the vertical check, but specify the live states: no bottle detected, bottle found but tilted, pass. Show a simple tilt cue, not only a sentence. Allow a manual shutter once the gate passes. After a small number of failed attempts, offer “Capture anyway” or jump to manual entry without leaving the camera. Lock the angle tolerance and the no-bottle-detected behavior before build (open question 1).

#### 1.2 Unreadable-label recovery is a dead-end fork, not a guided retry

- **Severity:** High
- **Where:** Flow 11.3 (`readable -->|No|`); FR-9, FR-32; user story “clear message when the label is not readable enough”
- **Why it matters:** Hundreds of bottles include glare, stained labels, foil, and obscure producers. The PRD offers retry or manual entry, but it does not say what the user sees: the failed photo, which fields failed, lighting advice, or whether the previous still is kept. A generic failure after a successful vertical hold feels like the app wasted the hard part.
- **Suggested fix:** On failure, keep the captured photo on screen, name the reason in plain language (unreadable, low confidence, network), and offer three actions: retake, type details with the photo attached, or cancel. If the failure is network (FR-32), keep the photo and retry vision without recapturing. Do not send the user back to a blank camera with no explanation.

#### 1.3 Review/edit of vision results is underspecified

- **Severity:** High
- **Where:** Flow 11.3 review step; FR-6, FR-8, FR-10, FR-36, FR-37; section 5.2 partial-read rule; open questions 3 and 11
- **Why it matters:** The collector must trust the cellar. Review currently names producer, vintage, and region, but vision may also return wine mix, style, and estimated price (FR-36, FR-37). Confidence is collected (FR-8) and never shown. The review screen is not required to show the photo next to the fields. Partial reads are allowed in section 5.2, while flow 11.3 still draws a binary readable / not-readable branch. Open question 3 is still open, so engineering could fail a usable partial read.
- **Suggested fix:** Lock review as: photo, all extracted fields (identity plus mix, style, and price when present), empty required fields highlighted, and a visible confidence or “please check” cue on weak fields. Confirm that partial reads open review (section 5.2) and update flow 11.3 to match. Save stays blocked until producer, vintage, and region are filled (FR-13). Edited values stay on the bottle; do not silently train later reads (open question 11 can wait).

#### 1.4 Quantity confirmation is an open question on the happy path

- **Severity:** Medium
- **Where:** Flow 11.3 `qty[Confirm quantity]`; FR-13; open question 8; identity rule “increments quantity after user confirmation”
- **Why it matters:** For a single bottle, an extra quantity screen slows every add. For a case, skipping quantity creates duplicate records or wrong counts. The duplicate rule also needs a confirmation the PRD never designs: same producer + vintage + region may be a different cuvée (open question 4).
- **Suggested fix:** Default quantity to 1 on the review screen, editable before save, so a single bottle needs no extra step. When identity matches an existing in-cellar record, show the existing wine, current quantity, and “Add N more” versus “This is a different wine.” Lock open questions 4 and 8 before build.

#### 1.5 Capture-to-detail wait after save is unspecified

- **Severity:** Medium
- **Where:** Flow 11.3 after save: enrichment, then sommelier outputs, then bottle detail
- **Why it matters:** After confirm, the collector expects the bottle in the cellar. Enrichment and sommelier work may need the network. The PRD does not say whether save is instant, whether detail shows placeholders, or whether the user is stuck on a spinner.
- **Suggested fix:** Save identity immediately and return the bottle to inventory. Show profile, window, serving, and drink-or-hold as loading or unknown, then fill in. Never block “bottle is logged” on enrichment.

#### 1.6 Manual add is available, but capture failure does not keep the photo by default

- **Severity:** Medium
- **Where:** FR-11 (manual entry, no photo required); FR-12; flow 11.3 manual form
- **Why it matters:** FR-11 correctly allows typing with no photo. After a failed read, the collector still has a useful label photo. Dropping it makes later correction and trust harder, especially when identity is producer + vintage + region only.
- **Suggested fix:** Manual entry from inventory may omit a photo. Manual entry after a capture attempt should attach the last still unless the user removes it.

---

### 2. Clarity of the sommelier outputs

#### 2.1 Drink-or-hold and Hold / Ready / Past peak speak two languages

- **Severity:** Critical
- **Where:** FR-21, FR-22, FR-46–FR-50; inventory row FR-15 vs FR-48; flow 11.4; section 5.10 mapping note
- **Why it matters:** The collector’s second question is “what should I drink now?” The PRD answers with two systems: window status **Hold / Ready / Past peak**, and recommendation **Drink now / Hold**. Past-peak bottles still show **Drink now**, with a rationale that the window has closed. A row that shows both “Past peak” and “Drink now” will be read as a contradiction. Inventory FR-15 asks for drinking-window status; FR-48 asks for a drink-or-hold badge. Flow 11.4 lists both.
- **Suggested fix:** Pick one primary label for the list. Recommended MVP: badge **Drink now** or **Hold**, with window status as secondary text (Ready, Hold until 2028, Past peak). If past peak, do not use the same “Drink now” treatment as in-window Ready; use a distinct label such as **Drink soon — past peak**, still with the rationale. Lock this mapping in FR-15, FR-21, FR-46, and FR-48 so list, detail, filter, and sommelier agree.

#### 2.2 Drink-or-hold rationale is required, but placement and length are not

- **Severity:** High
- **Where:** FR-46, FR-47, FR-49; example rationale in section 7
- **Why it matters:** The badge without the reason is a black box. The example rationale is useful (“2016 Barolo is 10 years old and inside its 2024–2036 drinking window”), but the list cannot carry that sentence, and detail is not required to show window years next to the badge.
- **Suggested fix:** List: badge plus short window (“2024–2036” or “Unknown”). Detail: badge, rationale, and the same window years. If the window is unknown, show **Unknown** and the manual-set action from FR-23, not a guessed badge (FR-50).

#### 2.3 Serving temperature and decanting are named, not explained

- **Severity:** Medium
- **Where:** FR-41–FR-45; bottle detail FR-44; flow 11.4 profile
- **Why it matters:** At dinner, the collector needs a number they can act on: fridge or cellar, how long to open the bottle. The PRD stores `16–18°C` and `decantingMinutes` (`0` = none, null = unknown) but does not say how unknown, zero, and a range are shown, or whether Fahrenheit is needed. Temperature without “serve from cellar / fridge” is easy to misread on a phone.
- **Suggested fix:** On detail, show temperature as a range with a one-line serve note, decanting as “No decant,” “Decant 60 minutes,” or “Unknown,” and never blank. Keep units consistent with the app language lock (open question 10). Do not put temperature or decant on the inventory row.

#### 2.4 Pairings vs meal ideas vs “what should I open” are three jobs on one sommelier entry

- **Severity:** High
- **Where:** Goals in section 3; FR-24–FR-28, FR-43; screens in 6.1; flow 11.4 “Ask sommelier”; app map 11.1 has no sommelier node
- **Why it matters:** The collector asks either “I have this bottle, what do I cook?” or “I am cooking this, what do I open?” FR-24 and FR-25 are different tasks. Pairings are stored on the profile (FR-43) and also requested from the sommelier. The app map never shows how the user reaches meal-to-bottle suggestions. Bottle detail has a sommelier entry point (FR-17), but cellar home does not.
- **Suggested fix:** Split the entry points. From a bottle: pairings and one meal idea, using stored profile pairings when present. From cellar home: “What should I open for…” with a dish field, returning inventory bottles only, each with producer, vintage, region, drink-or-hold, and a short reason (FR-27). Add sommelier to the app map and to the screen list as a first-class surface.

#### 2.5 Sommelier preference for Ready bottles is invisible to the user

- **Severity:** Medium
- **Where:** FR-26, FR-27; ripening user stories
- **Why it matters:** If the assistant prefers Ready bottles, the collector needs to see that preference, especially when a younger, more famous bottle is omitted. Past-peak bottles “only if nothing better” can surprise someone who asked for a specific style.
- **Suggested fix:** On each suggestion, show drink-or-hold or window status beside the reason. If only past-peak bottles match, say so. If nothing matches the dish, say that and offer Ready bottles as a fallback, still only from inventory (FR-28).

#### 2.6 Advisory tone is required, but not placed

- **Severity:** Low
- **Where:** FR-29; section 5.11 estimate note (dashboard has a disclaimer; sommelier does not)
- **Why it matters:** Pairing and drink-or-hold will be treated as authority unless the UI says they are guidance. The dashboard already requires an estimate note; sommelier outputs do not.
- **Suggested fix:** Put a short advisory line on sommelier results and on drink-or-hold rationale: guidance for this cellar, not a certified recommendation.

---

### 3. Information hierarchy in the inventory and dashboard views

#### 3.1 Inventory row tries to carry too many statuses

- **Severity:** High
- **Where:** FR-15, FR-48; flow 11.4 list line “producer, vintage, region, quantity, window, drink-or-hold badge”
- **Why it matters:** At hundreds of rows, the eye needs identity first, then the action cue. The PRD asks each row for producer, vintage, region, quantity, drinking-window status, and a drink-or-hold badge. Wine mix is often what distinguishes two wines from the same producer, vintage, and region, and it is not on the row.
- **Suggested fix:** Row hierarchy: producer and vintage as the title; region and wine mix as the subtitle; quantity if greater than 1; drink-or-hold badge as the only status chip. Window years can sit in secondary text. Leave price, critic rating, temperature, and pairings to detail.

#### 3.2 Bottle detail has no reading order

- **Severity:** High
- **Where:** FR-17, FR-39, FR-44, FR-49; flow 11.4 profile
- **Why it matters:** Detail is the decision surface: drink, hold, pair, edit, or consume. The PRD lists photo, identity, quantity, window, sommelier, full wine profile, serving, pairings, and rationale, with no order. A collector opening a bottle at dinner should not hunt through critic rating and price history to find “drink or hold” and “what to cook.”
- **Suggested fix:** Lock detail order: photo and identity; drink-or-hold plus rationale and window; quantity and consume; serving temperature and decanting; pairings and sommelier; then profile extras (mix, style, vintage quality, critic rating, price); then edit. Price history can live behind the price field.

#### 3.3 Value dashboard mixes a summary with a chart and a price-edit loop

- **Severity:** High
- **Where:** Section 5.11 UI surface; FR-51–FR-56; flow 11.5, including “User updates a bottle price?”
- **Why it matters:** The collector opens the dashboard to answer “what is this cellar worth, roughly?” The required surface is total, country breakdown, priced/unpriced counts, and an estimate note. Flow 11.5 then routes into a fluctuation chart and a price-override loop. Price edits belong on the bottle (FR-39, FR-54), not as a dashboard decision diamond.
- **Suggested fix:** Dashboard first screen: total estimated worth, unpriced count, country breakdown, estimate note. Chart below, only when history exists. Tapping a country or unpriced count goes to the matching inventory filter, not to a hidden price editor. Manual price override stays on bottle detail.

#### 3.4 Dashboard chart readability is unspecified

- **Severity:** High
- **Where:** FR-68–FR-70; section 5.13 UI surface; flow 11.5 sparse vs available history
- **Why it matters:** Three series (Italian, French, others) over months or years will be hard to read on a phone if the PRD only says “chart or timeline.” Sparse history (FR-70) can look like a flat line that the collector reads as “value did not change,” when the app simply has one price record. Consumed bottles drop from current totals (FR-62) while historical points use prices at those times (FR-69); without a caption, a drop looks like a market crash.
- **Suggested fix:** Specify a phone chart: labeled series, current totals beside or above the chart, time axis chosen from history length, and empty/sparse states (“Not enough history yet” / “Showing value from first estimate”). Caption that totals follow bottles currently in the cellar, and that a drop can mean bottles were consumed. Do not plot unpriced bottles as zero (FR-55, FR-70).

#### 3.5 Country breakdown can hide unknown origin

- **Severity:** Medium
- **Where:** FR-52; data model `country`; aggregation “Others / unknown”; example “Italian wine vs French wine vs others”
- **Why it matters:** Region is required; country may be null until enrichment. Rolling unknown into “others” makes Italy vs France look complete when several bottles were never mapped.
- **Suggested fix:** Show unknown country as its own count or line, separate from other named countries. Tapping it opens those bottles so the collector can set country.

#### 3.6 Ready-to-drink is a goal, but home hierarchy is only “inventory”

- **Severity:** Medium
- **Where:** Goals; FR-22; flow 11.2 “If the cellar already has in-cellar bottles, home shows inventory”; screen list includes ready-to-drink filter
- **Why it matters:** The collector’s daily question is often “what is ready?” Landing on an unfiltered hundreds-row list buries that. FR-22 allows a Ready filter; home does not surface a ready count.
- **Suggested fix:** Cellar home can still be inventory, with a visible Ready count that applies the FR-22 filter in one tap. Keep search and add-bottle equally reachable.

---

### 4. Accessibility of key actions

#### 4.1 Drink-or-hold badge prominence is required, but not defined

- **Severity:** High
- **Where:** FR-48, FR-49; flow 11.4
- **Why it matters:** “Prominently” is not a spec. If the badge is a color dot, a small flag, or color-only Drink now vs Hold, it fails for glare, dark cellars, and color-vision deficiency. Past-peak Drink now makes color even less reliable.
- **Suggested fix:** Badge is always text: **Drink now**, **Hold**, or **Unknown**. Color may reinforce, never replace, the word. Minimum tap/read size suitable for a list row. Same words on detail. Do not rely on icon-only flags.

#### 4.2 Status change and consume are easy to trigger and hard to reverse

- **Severity:** Critical
- **Where:** FR-19, FR-57–FR-63; flow 11.4 consume action; flow 11.6 confirmation; section 5.12 quantity rule
- **Why it matters:** Marking the last bottle consumed removes it from inventory and from cellar value. Flow 11.6 asks “Drink or remove from cellar?” with cancel, which is the right instinct. FR-19 and FR-59 describe decrement and automatic status change without requiring that confirmation in the functional requirements. Quantity greater than 1 does not say how the user chooses “drink one” versus “remove the rest.” There is no undo. Accidental consume on a phone in a cellar is likely.
- **Suggested fix:** Put consume confirmation in the FRs, not only in the flow. From detail: **Drink one** (or remove one) with confirm; if quantity is 1, confirm that the wine will leave the active cellar and remain in history. After consume, show a short undo. Do not use a swipe-only or unlabeled icon as the only consume control. Inventory may offer the same action, still with confirm.

#### 4.3 Consume vs remove vs drank is three verbs for one status

- **Severity:** Medium
- **Where:** FR-19 “decrement quantity or mark bottles consumed”; FR-57 `consumed / drank`; FR-59 “drinks it or takes it out”; flow 11.6 “Drink or remove”
- **Why it matters:** The collector needs to know whether the bottle was opened or gifted or broken. MVP status is only in cellar vs consumed. Mixed verbs make the confirm dialog unclear, and history (FR-63) cannot say why the bottle left.
- **Suggested fix:** One MVP action label, for example **Remove from cellar**, with optional reason later. Confirm copy should say the wine leaves the active list and stays in history. Keep status values to `in_cellar` and `consumed`.

#### 4.4 Key actions are not given accessible names or alternatives

- **Severity:** Medium
- **Where:** FR-3, FR-33 (capture blocked); FR-16, FR-22 (search/filter); FR-48 (badge); FR-19 (consume); section 6.1 screens. No accessibility requirements in the PRD.
- **Why it matters:** Capture disabled until vertical, icon filters, and status badges are common screen-reader and motor traps. The PRD is a React Native iOS and Android MVP; VoiceOver / TalkBack names are part of shipping those platforms.
- **Suggested fix:** Add MVP accessibility requirements: capture button announces enabled/disabled and the orientation guidance; drink-or-hold is text; consume is a named button with confirm; search and filters have labels; unknown fields are announced as unknown, not skipped. Manual entry remains available whenever capture is blocked (already FR-12, FR-31).

#### 4.5 Edit after save is allowed, but the path is only on detail

- **Severity:** Low
- **Where:** FR-18, FR-39; flow 11.4 Edit
- **Why it matters:** Wrong vintage or quantity is a trust break. Edit exists on detail, which is enough for MVP if the control is visible, not hidden behind the photo or an overflow with no label.
- **Suggested fix:** Bottle detail shows a named **Edit** action for identity, quantity, window, and price. Saving an edit updates inventory and dashboard immediately.

---

### 5. Missing UX affordances for a user managing hundreds of bottles

#### 5.1 Hundreds-of-bottles browsing is not designed

- **Severity:** Critical
- **Where:** Target user (hundreds of bottles); FR-14–FR-16; flow 11.4; success metric “Inventory coverage”
- **Why it matters:** A mental inventory does not scale, and neither does an unsorted flat list of every wine. The PRD lists search by producer, region, or vintage, and a Ready filter. It does not specify sort, grouping, sticky search, or how quantity totals appear. Logging hundreds of bottles is already called out as a success question; finding them later is the daily job.
- **Suggested fix:** For MVP browse: persistent search; sort by producer, vintage, or recently added; default sort locked before build; show wine count and bottle count (sum of quantity). Optional grouping by producer or region if the list is long. Do not require rack maps (non-goal).

#### 5.2 Filter by country, status, and drinking window appears in the flow, not in the FRs

- **Severity:** Critical
- **Where:** Flow 11.4 filters Country, Status / drink-or-hold, Drinking window, Search; FR-16 search only; FR-22 Ready filter only; FR-48 drink-or-hold; FR-52 country
- **Why it matters:** The collector will ask “French wines,” “what is on hold,” and “what is past peak.” The flow diagram promises those filters. Functional requirements lock only text search and Ready. Build could ship a diagram the FRs do not require, or ship FRs that cannot support the diagram.
- **Suggested fix:** Add FRs for inventory filters: country, drink-or-hold (Drink now / Hold / Unknown), and window status (Hold / Ready / Past peak / Unknown), combinable with search. Align flow 11.4 and FR-16 / FR-22. Empty filter results need a clear “no bottles match” state with clear-filters.

#### 5.3 Search fields omit wine mix and country

- **Severity:** High
- **Where:** FR-16; identity key producer + vintage + region; FR-36 wine mix; country on the bottle record
- **Why it matters:** Collectors search “Barolo,” “Nebbiolo,” and “Italy.” Region may be stored as an appellation; mix and country may be the words they remember. Two wines can share producer, vintage, and region (open question 4).
- **Suggested fix:** Search producer, region, vintage, wine mix, and country. Show mix on the row when present. Revisit identity if cuvée is required to keep search results distinct.

#### 5.4 No consumed history surface, despite retained records

- **Severity:** High
- **Where:** FR-60, FR-63; flow 11.4 “Those remain in history”; app map 11.1 has no history node; screen list in 6.1 omits history
- **Why it matters:** Consume accuracy is a success metric. If a bottle vanishes with no history entry point, the collector cannot check a mistaken consume or recall what they drank. FR-63 says records remain readable; no UI surface is named.
- **Suggested fix:** Add a consumed-history list, reachable from inventory or home, showing identity, date consumed if available, and full profile on tap. Keep it out of the active inventory (FR-61).

#### 5.5 Bulk logging of an existing cellar is unsupported

- **Severity:** High
- **Where:** Capture flow 11.3 (one bottle per pass); inventory coverage metric; non-goals exclude barcode as primary path
- **Why it matters:** First-run with hundreds of bottles is the adoption cliff. One vertical capture, vision wait, review, and enrichment per wine will stall coverage. The PRD measures this and does not offer a faster session.
- **Suggested fix:** MVP can stay one-bottle-at-a-time, but add a capture session: after save, return to camera, not only to detail. Show a running “N wines added this session” count. Keep manual add one tap from inventory (FR-12).

#### 5.6 Duplicate confirmation and identity collisions will pile up

- **Severity:** High
- **Where:** Section 7 identity and duplicates; open question 4
- **Why it matters:** In a large cellar, producer + vintage + region will collide (same house, same year, different vineyard or cuvée). Silent increment would merge different wines. The PRD requires confirmation, but not the UI, and wine name is still open.
- **Suggested fix:** On collision, show both records’ photo, mix, and style if known, and require an explicit choice. Lock whether wine name / cuvée is in the MVP identity key before build.

#### 5.7 Empty, loading, and error states stop at capture and empty cellar

- **Severity:** High
- **Where:** FR-30–FR-33; FR-23 unknown window; FR-45 unknown serving; FR-50 unknown drink-or-hold; FR-55 unpriced; flow 11.5 sparse history. No FRs for filter-empty, enrichment-pending, dashboard-empty, or history-empty.
- **Why it matters:** A large cellar spends time in partial data: windows unknown, prices missing, enrichment in flight, filters that match nothing. Unspecified empty and error states become blank screens or misleading zeros.
- **Suggested fix:** Specify states for: empty cellar (already FR-30); search/filter no matches; vision/network failure (already FR-32); enrichment pending vs unknown; dashboard with zero priced bottles; chart with no history; consumed history empty. Never show missing price as $0 (FR-55).

#### 5.8 Ready list, sommelier, and dashboard are not connected as cellar-scale shortcuts

- **Severity:** Medium
- **Where:** FR-22, FR-25, FR-56; app map 11.1
- **Why it matters:** With hundreds of bottles, the useful views are Ready, Hold, unpriced, and “open for tonight,” not only the full list. The app map connects home, capture, inventory, dashboard, and manual add, and leaves Ready and sommelier off the map.
- **Suggested fix:** From cellar home, one-tap paths to Ready, add bottle, sommelier meal prompt, and value dashboard. Dashboard unpriced count opens the unpriced bottles so the collector can fill prices.

#### 5.9 On-device-only storage is a UX risk for a large cellar

- **Severity:** Medium
- **Where:** Section 6 storage; open question 7
- **Why it matters:** Hundreds of bottle records and photos on one phone, with no account, means a lost or replaced device loses the cellar. That is a product risk the collector will feel as soon as logging succeeds.
- **Suggested fix:** For MVP, if storage stays on device, say so in onboarding and offer export. If sync is required for this user, lock open question 7 before build. This is a UX trust issue, not only an architecture choice.

---

## UX decisions to lock before build

These are the decisions that most change screens, copy, and FRs. Several are already open questions in the PRD; they are listed here because they are UX blockers, not only technical ones.

1. **Orientation gate behavior.** Angle tolerance, no-bottle-detected state, manual vs auto shutter, and whether “capture anyway” exists after repeated failures (open question 1; FR-3, FR-33).
2. **Partial-read rule.** Confirm section 5.2: missing vintage opens review; only untrusted full reads fail (open question 3). Update flow 11.3 to match.
3. **Review screen contents.** Photo, identity fields, mix/style/price when extracted, confidence cue, quantity default 1, required-field validation (FR-10, FR-13, open question 8).
4. **Identity key.** Whether wine name / cuvée is required to keep hundreds of bottles distinct (open question 4), and the duplicate-confirm UI.
5. **Status language.** One list badge vocabulary; how Past peak is labeled relative to Drink now; how Hold / Ready / Past peak appear as secondary text (FR-15, FR-21, FR-46, FR-48).
6. **Inventory filters and sort.** Lock country, drink-or-hold, window status, search fields, default sort, and empty-filter copy. Align FR-16 / FR-22 with flow 11.4.
7. **Drink-or-hold badge.** Text always visible; Unknown when window is unknown; same label on list and detail.
8. **Consume confirmation.** Named action, quantity handling, last-bottle copy, history destination, and undo. Put this in FRs, not only in flow 11.6.
9. **Consumed history surface.** Where the collector opens records that left the cellar (FR-63).
10. **Detail reading order.** Drink-or-hold, window, quantity, serving, pairings first; profile extras after.
11. **Sommelier entry points.** Bottle pairings vs cellar “what to open for this meal”; Ready preference visible on suggestions.
12. **Dashboard hierarchy.** Totals and unpriced first; chart second; sparse/empty chart copy; unknown country not hidden inside “others”; price edit stays on the bottle.
13. **Post-save timing.** Identity save is immediate; enrichment and sommelier fields may load or stay unknown.
14. **Capture session for first fill.** After save, return to camera so hundreds of bottles can be logged without re-entering the add path each time.
15. **Language and units.** English-only vs multilingual labels; °C vs °F (open question 10).
16. **Storage trust.** On-device only vs sync, stated in onboarding (open question 7).

---

## Appendix: requested gap checklist

| Gap | Covered in |
| --- | --- |
| Vertical-hold capture friction | 1.1 |
| Unreadable-label recovery | 1.2, 1.6 |
| Review/edit of vision results | 1.3, 1.4 |
| Hundreds-of-bottles browsing | 5.1, 5.3, 5.5 |
| Filter by country / status / drinking window | 5.2 |
| Drink-or-hold badge prominence | 2.1, 4.1 |
| Consume confirmation | 4.2, 4.3 |
| Empty / error states | 1.2, 5.7, plus existing FR-30–FR-33 |
| Dashboard chart readability | 3.3, 3.4 |

---

*PRD review only. No running UI was inspected or assumed.*
