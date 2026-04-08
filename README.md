# FinanceOS Expo App

FinanceOS is a React Native app scaffold built with Expo and TypeScript.

## Features

- Face ID / Touch ID lock screen with `expo-local-authentication`
- Secure session storage with `expo-secure-store`
- Dashboard, Add Expense, Transaction List, AI Insights, and Chatbot screens
- Manual expense entry and receipt screenshot upload
- OCR extraction pipeline for amount, merchant, and date detection
- Chart-based analytics
- Backend-ready API layer with offline mock fallback
- Dark glassmorphism UI with smooth animated unlock feedback

## Folder Structure

```text
src/
  components/        Reusable UI building blocks
  constants/         Theme and mock data
  context/           Shared app state providers
  hooks/             Feature-specific data hooks
  navigation/        Bottom tab navigation and root routing
  screens/           App screens
  services/          API, auth, biometrics, secure storage
  types/             Shared TypeScript models
  utils/             Formatting helpers
```

## Setup

1. Install dependencies with Expo's package manager so versions match your SDK.
2. Replace `app.json` `extra.apiBaseUrl` with your backend URL.
3. Run the app with `npm run ios` or `npx expo start`.

## Notes

- The API layer falls back to mock data when no backend is configured.
- The lock screen stores a session token in secure storage after biometric unlock.
- The app is organized so screens stay thin and shared state lives in providers and hooks.

## OCR Pipeline

The receipt flow in Add Expense works like this:

1. The user uploads a screenshot.
2. The app sends the image to an OCR provider through `src/services/ocr.ts`.
3. Raw OCR text is normalized in `src/utils/ocr.ts`.
4. The parser extracts the amount, merchant, and date.
5. Merchant matching maps the result to an existing category automatically.
6. The detected fields are shown to the user for confirmation before saving.

The OCR provider is abstracted so you can back it with ML Kit or Tesseract in a native build, or with a backend OCR endpoint in the current Expo app.

## Example Cases

- `LUNA CAFE\n04/08/2026\nTotal $42.50` -> amount `42.50`, merchant `Luna Cafe`, date `2026-04-08`, category `Food`
- `RideFlow\n05 Apr 2026\nAMOUNT 88.20` -> amount `88.20`, merchant `RideFlow`, date `2026-04-05`, category `Transport`
- `CloudStack invoice\n2026-04-03\nTOTAL: 210.45 USD` -> amount `210.45`, merchant `CloudStack`, date `2026-04-03`, category `Bills`
