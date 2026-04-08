# FinanceOS Backend (Express + MongoDB)

Production-ready backend scaffold for FinanceOS with authentication, transaction CRUD, deduplication, Gmail sync ingestion, OCR parsing, encrypted sensitive fields, and input validation.

## Stack

- Node.js + Express
- MongoDB + Mongoose
- JWT auth
- Gmail API (`googleapis`) incremental sync via `historyId`
- OCR via `tesseract.js`
- Security: Helmet, CORS, bcrypt, encrypted sensitive fields

## Setup

1. Copy `.env.example` to `.env`
2. Fill required values:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `FIELD_ENCRYPTION_KEY`
3. Install deps:
   - `npm install`
4. Run:
   - `npm run dev`

## Project Structure

- `src/models` - MongoDB schemas (`users`, `transactions`, `emis`, `insights`)
- `src/controllers` - API controller logic
- `src/routes` - Route definitions
- `src/middleware` - Auth, validation, async + error handlers
- `src/services` - Deduplication, Gmail sync, OCR parsing
- `src/utils` - Encryption utilities

## API Routes

### Auth

- `POST /api/auth/register`
  - body: `{ name, email, password }`
- `POST /api/auth/login`
  - body: `{ email, password }`

### Transactions (JWT required)

- `GET /api/transactions`
- `POST /api/transactions`
  - body: `{ merchant, amount, date, currency?, notes?, source? }`
- `PATCH /api/transactions/:id`
- `DELETE /api/transactions/:id`

### Gmail (JWT required)

- `POST /api/email/gmail/connect`
  - body: `{ accessToken, refreshToken?, historyId? }`
- `POST /api/email/gmail/sync`
  - incremental sync with stored `historyId`

### OCR (JWT required)

- `POST /api/ocr/parse`
  - multipart/form-data: `image`
- `POST /api/ocr/confirm`
  - body: `{ confirmationToken, confirmed, data? }`

## Deduplication Engine

Implemented in `src/services/dedupe.service.js`.

- Normalization:
  - merchant lowercased and whitespace-normalized
  - date normalized to standard minute precision
- Fingerprint:
  - `amount|merchantNormalized|dateISO`
- Fuzzy matching:
  - merchant similarity check (threshold `>= 0.85`)
- Time window:
  - candidate lookup within +/- 24 hours
- Behavior:
  - exact fingerprint duplicate -> prevent insert, merge `source`
  - fuzzy + window duplicate -> prevent insert, merge `source`
  - otherwise create transaction

## Security

- JWT middleware (`protect`) secures private routes
- Input validation via `express-validator`
- Password hashing with bcrypt
- Sensitive fields encrypted at rest:
  - transaction notes
  - Gmail tokens
- Headers hardened with Helmet

## Notes

- Gmail OAuth redirect flow is app-specific; this backend currently exposes:
  - token connect endpoint (`/gmail/connect`)
  - incremental ingestion endpoint (`/gmail/sync`)
- OCR/Email extraction uses pragmatic regex parsing and can be replaced with a richer NLP parser later.

## OCR Flow (Parse -> Confirm)

1. Frontend uploads image to `/api/ocr/parse`
2. Backend runs Tesseract OCR, normalizes text, extracts fields
3. Frontend shows detected data to user for confirmation/edit
4. Frontend posts confirmed values to `/api/ocr/confirm`
5. Backend sends confirmed payload through deduplication pipeline and stores/merges transaction
6. Confirmation token is marked used (one-time use)

### OCR Parsing Details

- Real OCR engine: `tesseract.js` worker (English)
- Text normalization:
  - removes common receipt/message noise patterns
  - standardizes currency symbols to `INR`
- Field extraction:
  - `amount` (INR/USD/$ patterns)
  - `merchant` (at/to/from patterns + fallback heuristic)
  - `date` (multiple formats; defaults to current date if missing)
- Performance:
  - upload size capped at 4MB
  - OCR timeout via `OCR_TIMEOUT_MS` (default `12000`)
  - page segmentation mode optimized for small images
- Security:
  - uploaded images are processed then deleted immediately
  - no permanent image storage

### OCR Example Response (`POST /api/ocr/parse`)

Success example:

```json
{
  "requiresConfirmation": true,
  "ocrFailed": false,
  "message": "Parsed successfully. Confirm before saving.",
  "rawText": "INR 499 paid to AMAZON on 2026-04-08",
  "normalizedText": "INR 499 paid to AMAZON on 2026-04-08",
  "data": {
    "amount": 499,
    "merchant": "AMAZON",
    "date": "2026-04-08T00:00:00.000Z",
    "currency": "INR"
  },
  "confidence": 92.1,
  "confirmationToken": "a2eb6b6f-7a7c-4324-a5d9-23c4e159d7e3"
}
```

Fallback example (manual correction path):

```json
{
  "requiresConfirmation": true,
  "ocrFailed": true,
  "message": "Could not confidently parse transaction. Please confirm manually.",
  "rawText": "",
  "normalizedText": "",
  "data": {
    "merchant": null,
    "amount": null,
    "date": null,
    "currency": "INR"
  },
  "confirmationToken": "3ad6ac6b-c6cf-4547-92ce-848f7247d3df"
}
```

Confirm request example:

```json
{
  "confirmationToken": "a2eb6b6f-7a7c-4324-a5d9-23c4e159d7e3",
  "confirmed": true,
  "data": {
    "merchant": "AMAZON",
    "amount": 499,
    "date": "2026-04-08T00:00:00.000Z",
    "currency": "INR"
  }
}
```

### Confirmation Token Security

- Token generated during `/api/ocr/parse`
- Token bound to the requesting user and parsed OCR payload
- Token expiry: 5 minutes (configurable via `OCR_CONFIRM_TTL_MS`)
- One-time usage: token is marked used after successful confirm
- Confirm is rejected when:
  - token missing
  - token invalid
  - token belongs to another user
  - token expired
  - token already used
  - `confirmed` is not `true`

## Testing Helpers

- Postman collection:
  - import `docs/FinanceOS.postman_collection.json`
  - set `baseUrl` and run Auth -> Login to auto-store `jwt`
- PowerShell smoke test:
  - `.\scripts\smoke.ps1`
  - optional params:
    - `.\scripts\smoke.ps1 -BaseUrl http://localhost:5000 -Email test@example.com -Password secret123`
