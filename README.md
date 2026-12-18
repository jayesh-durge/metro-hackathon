# PartsSOS

PartsSOS helps a factory find an urgently needed spare part from nearby suppliers. This repository starts with a runnable, dependency-free demo: create a request, view supplier responses, and track the request lifecycle in a small dashboard.

## Run locally

Requires Node.js 18 or newer. No package install is needed.

```sh
npm start
```

Open http://localhost:3000. The demo stores data in memory, so restarting the server resets it.

## 2-minute demo walkthrough

1. Select **Request a part** on the home page and enter `SKF 6205-2RS bearing, line 2 stopped, need within 2 hours`.
2. Select **Review request**, then **Send to suppliers**. The server checks nearby fictional stock and records simulated replies.
3. Choose Nagpur Bearing House at ₹460 per unit with a 23-minute ETA.
4. Try `SPA-1120 belt` for a different quote or `6205-ZZ bearing` for no stock.

Unmatched searches expand on the next request list refresh after ten minutes by default. Reload the dashboard to see new replies.

## Workspace

Open [Dashboard](http://localhost:3000/dashboard.html) for request status and recent activity. Browse the catalogue or supplier map to start a prefilled request. The form selects a radius that includes the listed supplier. Active request lists check for updates every 30 seconds.

## What's included

Use **Requests** to search, filter, and expand supplier quotes. **Suppliers** lists the fictional network by business type.
**Demo login** opens the shared workspace in one click. **Sign in** accepts the sample email `demo@partssos.example` and PIN `6205`.
Both flows set a per-tab demo flag only. They provide no access control or private data separation.

- Responsive dashboard with request form, request list, supplier response controls, and summary metrics.
- JSON API under `/api` backed by sample Nagpur-area businesses.
- Deterministic part-text extraction and nearby-supplier ranking as replaceable demo adapters.
- No WhatsApp, maps, database, or external AI credentials required.

## Project map

- `web/`: browser UI and styles
- `api/`: HTTP server, request lifecycle, and API routes
- `ai/`: part-intake adapter and extraction contract
- `matching/`: distance and supplier ranking
- `db/`: sample data and future schema
- `docs/`: demo notes and shared API contract
- `distribution.md`: parallel ownership plan for Jayesh, Krish, Keshav, and Vanshaj

## API quick reference

- `GET /api/health`
- `GET /api/requests`
- `POST /api/requests` with `{ "message": "...", "businessId": "factory-1", "simulateReplies": true }`
- `POST /api/requests/:id/responses` with `{ "supplierId": "...", "hasPart": true, "price": 450, "etaMinutes": 30 }`
- `POST /api/requests/:id/confirm` with `{ "supplierId": "..." }`

See [docs/contracts.md](docs/contracts.md) before changing interfaces shared across owners.

## Current demo limitations

Data is in-memory and sample-only. The dashboard uses offline parsing and simulated per-unit quotes. No real stock is reserved, messages sent or delivery booked. Run `node --test` to verify the project.
