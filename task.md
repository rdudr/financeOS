# FinanceOS Task Checklist

## 1. Environment & Dependencies Setup
- [x] 1.1 `cd backend` and `npm install expo-server-sdk pdf-parse string-similarity`
- [x] 1.2 `cd frontend` and `npx expo install expo-notifications expo-device`

## 2. Notification Pipeline (Module 1 & 8)
- [x] 2.1 Backend: Create `backend/src/models/PushToken.js`
- [x] 2.2 Backend: Create `backend/src/services/notification.service.js` using `expo-server-sdk`
- [x] 2.3 Backend: Expose `POST /api/save-token` via `notification.controller.js` and `routes/notification.routes.js`
- [x] 2.4 Frontend: Create `frontend/src/hooks/usePushNotifications.ts`
- [x] 2.5 Frontend: Run the hook upon app init in `App.tsx` or Root Navigation
- [x] 2.6 Triggers: Add notification dispatch to backend OCR confirmation and Expense logic.

## 3. PDF Parsing Infrastructure (Module 3)
- [x] 3.1 Backend: Mount `backend/src/services/pdf.service.js` with password cracking iteration loop
- [x] 3.2 Backend: Hook up `POST /api/pdf/upload` using multer

## 4. Decision Engine Finalization (Module 4)
- [x] 4.1 Backend: Refactor `decisionEngine.service.js` calculating absolute logic for Daily Safe Limits.
- [x] 4.2 Backend: Connect limits and insights to trigger proactive Push Notifications when boundaries are breached.

## 5. Security & Verification Testing (Module 6)
- [x] 5.1 Backend: Implement fuzzy matching algorithm utilizing `string-similarity` inside `dedupe.service.js`.

## 6. Frontend Assembly (Modules 2, 7)
- [x] 6.1 Frontend: Wire `/api/pdf/upload` into the frontend screens via `expo-document-picker`.
- [x] 6.2 Frontend: Complete Notification and Alerts visualization on the dashboard.
