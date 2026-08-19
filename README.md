# WorkBridge — Frontend

React (Vite) frontend for the WorkBridge banking onboarding demo. Walks a user through: **Onboard → KYC Verification → Link Bank Accounts → Make a Payment**, consuming the WorkBridge backend API.

## Live Demo
- App: `<your-vercel-url>`
- Backend API: `<your-render-url>`

## Related Repository
Backend (Node/Express): https://github.com/aniketsahaaaa/workbridge-api-integration

## Tech Stack
- React 18 (Vite)
- Axios for API calls
- Plain CSS (no framework)

## Features
- Step-based onboarding flow with progress indicator
- Real-time KYC verification against mock BFSI provider (with retry on failure)
- Bank account linking via simulated Account Aggregator flow
- Payment initiation with idempotency-safe submission
- Responsive, SaaS-style UI

## Running Locally

```bash
git clone https://github.com/aniketsahaaaa/workbridge-frontend.git
cd workbridge-frontend
npm install
npm run dev
```

App runs on `http://localhost:5173`. Requires the backend running separately (see backend repo) — update `src/api.js` if your backend URL differs from `http://localhost:4000`.

## Environment
No `.env` file required for local dev. For production, the backend base URL is configured in `src/api.js` (see deployment notes in backend repo README).

## Disclaimer
All data shown (KYC results, bank accounts, transactions) is simulated for demonstration purposes. No real financial data or APIs are involved.