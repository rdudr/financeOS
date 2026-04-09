# FinanceOS Module 1-8 Implementation Plan

This implementation plan covers the complete rollout of Modules 1 through 8 to transform FinanceOS into a fully proactive, reliable, and frictionless application.

## User Review Required

> [!IMPORTANT]
> **Push Notifications Setup:** To fully push to real iOS devices, Apple Developer account certificates will be needed eventually. We will implement `expo-notifications` and test against the Expo Go / Android device simulators for the scope of this project.
> 
> **Password-Protected PDFs:** PDF decoding in Node.js natively struggles with password brute-forcing unless we use specific binaries or `pdfjs-dist`. We will implement a structured password-guessing loop (using configurations like PAN, DOB) in pure Node, but recognize PDF parsing might require memory overhead.

## Proposed Changes

---

### Backend Dependencies
#### [MODIFY] package.json
- Add `expo-server-sdk` for sending push notifications.
- Add `pdf-parse` (or compatible PDF extractor) for PDF document text extraction.

### Core Architecture (Module 1: Notifications)
#### [NEW] backend/src/models/PushToken.js
- Mongoose schema tracking `userId` and `token`.
#### [NEW] backend/src/services/notification.service.js
- Implements `expo-server-sdk` to dispatch push chunks.
#### [NEW] backend/src/controllers/notification.controller.js
- Handles `POST /api/save-token`.
#### [MODIFY] backend/src/routes/notification.routes.js
- Registers endpoints.
#### [MODIFY] frontend/package.json
- Add `expo-notifications` and `expo-device`.
#### [NEW] frontend/src/hooks/usePushNotifications.ts
- Requests system permissions, grabs device token, and sends to backend on app load.

### OCR Share Flow (Module 2)
#### [MODIFY] frontend/src/screens/AddExpenseScreen.tsx
- Already primarily built from the UX pass! Will wrap the existing `ImagePicker` outputs to seamlessly direct image paths into the OCR state and confirm pipeline.

### PDF Parsing Engine (Module 3)
#### [NEW] backend/src/services/pdf.service.js
- Accept `buffer` plus an array of `passwords` (based on user settings configs). Loop through passwords and try to extract text. Feed raw text into `dedup` and `ocr` fallback pipelines.
#### [NEW] backend/src/controllers/pdf.controller.js
- Exposes `POST /api/pdf/upload` using multer.

### Decision Engine & Triggers (Modules 4 & 7 & 8)
#### [MODIFY] backend/src/services/decisionEngine.service.js
- Expand `dailyStatus` calculations.
- Dispatch `notification.service.sendPush` when `status === 'exceeded'`.
- Dispatch `notification.service.sendPush` when new OCR transactions are confirmed.

### Data Reliability (Module 6)
#### [MODIFY] backend/src/services/dedupe.service.js
- Integrate fuzzy matching via `string-similarity` to flag high collision transactions (same date, same absolute amount, string-similarity > 80% on merchant name).

## Open Questions

> [!WARNING]
> Do you have a preferred method for gathering Bank PDF passwords (e.g. should we securely prompt the user for their CC PDF password in the app and store it encrypted, or just brute force common combos like Date of Birth and PAN)?

## Verification Plan

### Automated Tests
- Run `npm run dev` and test `/api/pdf/upload` using Postman.
- Monitor console instances for the Push Token handshakes.

### Manual Verification
- Share/upload an image natively in the app and verify the flow.
- Add an expense forcing a budget breach and visually confirm the local Expo Notification arrives.
