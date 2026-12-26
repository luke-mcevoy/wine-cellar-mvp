# Wine Cellar MVP

Expo / React Native scaffold for a personal wine cellar app. This first slice is structure only: module boundaries, stub services, and TypeScript data models. Feature logic is not implemented yet.

The product draft lives in `wine-cellar-mvp-prd.md`. Pre-build reviews are in `ux-audit.md` and `architecture-audit.md`.

## What is here

- Capture and OpenCV orientation gate stubs
- End-to-end vision label reader stub
- Cellar inventory stub
- Sommelier layer stub
- Value dashboard stub
- Bottle status (`in_cellar` / `consumed`) stub
- Human-labeled location tracking stub
- Wine profile, price history, and storage location types

## Run locally

```bash
npm install
npx expo start
```

Then open the app in Expo Go, an emulator, or press `w` for web.

## Project layout

```
src/app/                 Expo Router screens
src/modules/             Feature modules and service interfaces
src/types/               Bottle, wine profile, location, and price history types
src/components/          Shared UI
```
