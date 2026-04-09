# FinanceOS System Design

## Architecture Evolution
This document outlines the architectural enhancements introduced by the 8 modules:

### 1. Push Notification System (Event-Driven)
The backend uses `expo-server-sdk`. Rather than heavy sockets or polling, notifications are handled asynchronously natively:
- **Client Side:** `expo-notifications` hooks tie into iOS/Android native notification gateways.
- **Backend Flow:** Trigger points (`POST /api/save-token`, `decisionEngine`) fire lightweight asynchronous promises wrapped loosely into try-catches. PushTokens are stored inside MongoDB alongside `userId`.

### 2. PDF Parsing Module (Memory Constraints)
PDF parsers hold the entire document in memory. To combat huge spikes:
- `multer` will enforce a strict `4MB` limit on PDF uploads.
- Password combination cracking logic loops synchronously prior to text translation to avoid out-of-memory thread blocking.
- After raw `string` extraction, the string is shipped cleanly into the existing OCR deductive models since credit card pdf structures vary wildly by bank pattern.

### 3. Fuzzy Match Dedup Engine
Using the `string-similarity` algorithm (Sorensen-Dice coefficient) the backend identifies potential merchant naming variances (e.g., "UBER RIDES" vs "Uber BV").
- Transactions triggering an 80%+ match simultaneously matching exact integer costs and dates bounding 24hrs are rejected locally.

### 4. Decision Engine Refactoring
The decision logic operates mathematically inline.
- `Safe Daily Limit` = `Remaining Monthly Budget` / `Days Remaining in Month (calculated dynamically using DayJS)`
- Hard outputs sent cleanly down to the context layer so the frontend UI doesn't have to derive heavy math equations, speeding up JavaScript thread render cycles on older physical Android devices.
