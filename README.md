# Wine Cellar MVP

Expo / React Native app for a personal wine cellar. Photograph a bottle, keep an inventory, get sommelier guidance, track labeled storage locations, and review estimated cellar value.

The product draft is in `wine-cellar-mvp-prd.md`. Pre-build reviews are in `ux-audit.md` and `architecture-audit.md`.

## Run locally

```bash
npm install
npx expo start
```

Press `w` for the web preview, or open the project in Expo Go.

## What works in this slice

- Capture flow with a vertical-bottle orientation check, then a mock vision read
- Manual entry fallback when a label is unreadable
- Cellar inventory with country, drink-or-hold, and drinking-window filters
- Sommelier serving, decanting, pairings, and drink-or-hold rationale
- Value dashboard with country totals and a price-history chart
- Consume flow that keeps profile history
- Location schematic and location picker

Vision and enrichment calls are mocked so the app runs without API keys. Swap `src/modules/vision/mock.ts` and `src/modules/enrichment/mock.ts` when real services are available.

A sample cellar is loaded on first launch so the web preview has bottles, locations, and price history to review.
