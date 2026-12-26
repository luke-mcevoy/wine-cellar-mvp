# Wine Cellar MVP — local development handoff

This document transfers context from the cloud session to a new local development session.

## 1. PRD summary

The product is a React Native Expo wine cellar MVP for a private collector. The source of truth is `wine-cellar-mvp-prd.md`. Pre-build reviews are in `ux-audit.md` and `architecture-audit.md`.

Core product requirements:

- Photograph a bottle held vertically. OpenCV checks orientation and blocks capture until the bottle is upright.
- Read the label with a single end-to-end vision model. Required identity fields are producer, vintage, and region. The model may also return wine mix, style, and an estimated price when those are available from the label.
- Fall back to manual text entry when the label is not readable enough. Required save fields remain producer, vintage, and region.
- Keep a wine profile on each bottle: vintage quality, critic rating, wine mix, estimated price, best drinking window, and style.
- Sommelier outputs, generated after identification rather than read from the label: serving temperature, decanting time, food pairings, and a drink-or-hold recommendation with rationale.
- Track bottle status as in-cellar or consumed. Consuming a bottle removes it from active inventory and keeps the full profile history. Inventory and value count only in-cellar bottles.
- Track storage with human-labeled locations arranged in a 3D schematic, plus a location picker during bottle entry and edit. Auto-detection is out of scope.
- Show a value dashboard with total estimated cellar worth, breakdown by country of origin, and historical price fluctuation charts from timestamped price history.

## 2. Current code state

The repo is an Expo SDK 58 / Expo Router app in TypeScript.

Implemented modules:

| Module | Role |
| --- | --- |
| Capture | Camera view, OpenCV vertical check, capture trigger, handoff to vision |
| Vision | End-to-end label read for producer, vintage, and region; unreadable labels open manual review |
| Inventory | In-cellar list with country, drink-or-hold, and drinking-window filters; drink-or-hold badge |
| Sommelier | Serving temperature, decanting time, food pairings, meal ideas, drink-or-hold rationale |
| Value | Total worth, country breakdown, historical fluctuation from price history |
| Bottle status | In-cellar to consumed transitions; consumed bottles leave active inventory and remain in history |
| Locations | Human-labeled schematic and location picker |

Supporting pieces:

- TypeScript domain types live in `src/types/wine.ts`, including wine profile, price history, and storage locations.
- Original module stubs remain beside the implementations (`stub.ts`, `api.ts`, `types.ts`).
- Persistence is on-device AsyncStorage. A sample cellar seeds on first launch.
- Typecheck and lint were clean at handoff (`npx @expo/agent-cli typecheck`, `npx @expo/agent-cli lint`).
- The web preview works. It has five tabs: Cellar, Capture, Sommelier, Value, and Locations. Those tabs now run the implemented flows. Capture on web uses sample upright, tilted, and unreadable labels when a physical bottle or camera is unavailable.
- Local setup notes are in `README.md`. Native app IDs are `com.winecellar.mvp`.

Latest cloud commit before this handoff file: `59d5dc4` (`Add local development setup, native app IDs, and environment notes`) on `main`. This handoff was then committed on top of that history.

## 3. Mocked vs real

Real in this slice:

- App UI, navigation, local persistence, inventory filters, sommelier rules, value math, status transitions, and location labeling.
- OpenCV.js orientation check on web, with a canvas fallback if the OpenCV script cannot load.
- Camera permission flow through `expo-camera`.

Mocked / simulated:

- Vision model label reading: `src/modules/vision/mock.ts`, called from `src/modules/vision/service.ts`.
- External enrichment and price refresh: `src/modules/enrichment/mock.ts`, called from `src/modules/enrichment/service.ts`.
- Sample capture URIs (`sample://barolo`, `sample://tilted`, `sample://unreadable`) for web preview.

No API keys are required to run the current app. `.env.example` documents future `VISION_API_KEY` and `ENRICHMENT_API_KEY` placeholders only.

## 4. Open decisions

- Real vision API integration. Swap `mockReadLabel` for a hosted model while keeping `visionService.readLabel`.
- Real enrichment vendor integration. Swap `mockEnrichBottle` and `mockRefreshPrice` while keeping the enrichment service interface.
- Device camera testing on a physical iPhone or Android phone. Cloud verification covered the web preview and sample captures; native camera orientation was not exercised on a device.
- OpenCV on native. Web uses OpenCV.js. A production native path still needs an on-device OpenCV integration if Expo Go / the current helper is not enough.
- Spending limit considerations. Browser automation in the cloud session hit a monthly spend limit, so later UI checks used headless Chrome instead of the computer-use worker.
- Remaining PRD open questions, including the exact vertical-angle threshold, enrichment vendors, and re-enrichment cadence.

## 5. Git remote and local path

Git remote used for the pushed history:

```text
https://origin.cursor.com/luke-mcevoy/tmp-7776ee38604645ab.git
```

Fallback remote:

```text
https://origin.cursor.com/git/luke-mcevoy/tmp-7776ee38604645ab.git
```

Intended local path on the MacBook Pro:

```text
/Users/lukemcevoy/Develop/Code/wine-cellar-mvp
```

At the time this handoff was written, the Mac clone had been started against that path, but the Origin HTTPS clone was still waiting on local credentials. Confirm the folder exists and that `git rev-parse HEAD` matches `main` before treating the local copy as ready. If the clone did not finish, clone from the remote above into that path, then run `npm install` and `npx expo start`.

Do not put access tokens in the remote URL when sharing this document.
