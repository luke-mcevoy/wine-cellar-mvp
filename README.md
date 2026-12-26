# Wine Cellar MVP

Expo / React Native app for a personal wine cellar. Photograph a bottle, keep an inventory, get sommelier guidance, track labeled storage locations, and review estimated cellar value.

The product draft is in `wine-cellar-mvp-prd.md`. Pre-build reviews are in `ux-audit.md` and `architecture-audit.md`.

This repository is the full project: source, TypeScript types, module stubs and implementations, config, PRD, and audit reports. `node_modules` is installed locally from `package-lock.json`.

## Get the project

Clone the git repository, or unpack the source archive, then work from the project root.

This cloud copy stays in place. Local work happens on your machine after you clone or unpack.

## Prerequisites

- Node.js 20 or newer
- npm 10 or newer
- For a phone: Expo Go
- For a local iOS build: a Mac with Xcode
- For a local Android build: Android Studio and an emulator or device

## Install dependencies

```bash
npm install
```

## Run the Expo dev server locally

```bash
npx expo start
```

Then:

- Press `w` for the web preview
- Scan the QR code with Expo Go on a phone
- Press `i` for the iOS simulator, or `a` for the Android emulator, after a native build is installed

Useful variants:

```bash
npx expo start --web
npx expo start --ios
npx expo start --android
npx expo start --tunnel
```

`--tunnel` helps when the phone is not on the same network as the computer.

A sample cellar loads on first launch so the app has bottles, locations, and price history to review. To reset it, clear the app's local storage. On web, clear site data for the Expo origin. The stored keys are `wine-cellar.bottles.v1`, `wine-cellar.locations.v1`, and `wine-cellar.seeded.v1`.

## Build for iOS and Android

This project uses Continuous Native Generation. Do not hand-edit `ios/` or `android/`; those folders are generated and gitignored.

Debug builds on your machine:

```bash
npx expo run:ios
npx expo run:android
```

Those commands generate native projects if needed, compile a debug build, install it, and start Metro. After the first native build, `npx expo start` is enough for JavaScript changes.

Release builds:

```bash
npx expo run:ios --configuration Release
npx expo run:android --variant release
```

Local release builds from those commands are unsigned. For store-signed binaries, use Xcode / Android Studio after `npx expo prebuild`, or Expo Build:

```bash
npx eas-cli@latest build --platform ios
npx eas-cli@latest build --platform android
```

Expo Build needs an Expo account. Local debug builds do not.

## Checks

```bash
npx tsc --noEmit
npx expo lint
```

## Environment variables and cloud services

No API keys or cloud services are required to run this project locally.

| Concern | Local behavior | What to reconfigure later |
| --- | --- | --- |
| Vision label reading | Mock reader in `src/modules/vision/mock.ts`, called from `src/modules/vision/service.ts` | Add a hosted vision client and any `VISION_API_KEY` (or vendor equivalent). Keep the `visionService.readLabel` interface. |
| External enrichment and price refresh | Mock catalog in `src/modules/enrichment/mock.ts`, called from `src/modules/enrichment/service.ts` | Add a real vendor client and any enrichment API key. Keep `enrichmentService.enrichBottle` and `refreshPrice`. |
| Cellar persistence | On-device AsyncStorage | No database URL is required. |
| Camera | `expo-camera` with the permission string in `app.json` | Grant camera access on the device or browser. |
| OpenCV orientation | Web loads OpenCV.js from `https://docs.opencv.org/4.x/opencv.js`, with a canvas fallback if that script cannot load. Native uses the same orientation helper and sample captures. | Allow that CDN on web, or vendor OpenCV.js locally if you want offline web capture. |
| Sample captures | Built-in sample URIs for upright, tilted, and unreadable labels | Optional; useful when a physical bottle is not available. |

Copy `.env.example` to `.env` only after you add real vision or enrichment clients. The current app does not read those variables.

## What works in this slice

- Capture flow with a vertical-bottle orientation check, then a mock vision read
- Manual entry fallback when a label is unreadable
- Cellar inventory with country, drink-or-hold, and drinking-window filters
- Sommelier serving, decanting, pairings, and drink-or-hold rationale
- Value dashboard with country totals and a price-history chart
- Consume flow that keeps profile history
- Location schematic and location picker
