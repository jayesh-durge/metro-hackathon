# PartsSOS

PartsSOS helps a factory find an urgently needed spare part from nearby suppliers. This repository starts with a runnable, dependency-free demo: create a request, view supplier responses, and track the request lifecycle in a small dashboard.

## Run locally

Requires Node.js 18 or newer. No package install is needed.

```sh
npm start
```

Open http://localhost:3000. The demo stores data in memory, so restarting the server resets it.

## What's included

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
- `POST /api/requests` with `{ "message": "...", "businessId": "factory-1" }`
- `POST /api/requests/:id/responses` with `{ "supplierId": "...", "hasPart": true, "price": 450, "etaMinutes": 30 }`
- `POST /api/requests/:id/confirm` with `{ "supplierId": "..." }`

See [docs/contracts.md](docs/contracts.md) before changing interfaces shared across owners.

## Current demo limitations

Data is in-memory and sample-only. AI extraction, distance, delivery, and supplier replies are simulated. Do not use this demo to make real purchasing or safety decisions.
