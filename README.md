# PartsSOS

PartsSOS helps a factory find an urgently needed spare part from nearby suppliers. This repository starts with a runnable, dependency-free demo: create a request, view supplier responses, and track the request lifecycle in a small dashboard.

## Run locally

Requires Node.js 18 or newer. No package install is needed.

```sh
npm start
```

Open http://localhost:3000. The demo stores data in memory, so restarting the server resets it.

## 2-minute demo walkthrough

1. Start the app and enter `SKF 6205 bearing, line 2 stopped, need within 2 hours` in the request box.
2. Select **Review request**. Check the exact text that will be shared with suppliers, then choose **Send to suppliers**.
3. In the new request, use **Yes** for one nearby supplier and **No** for another. These controls record simulated replies; they do not send messages. A Yes reply uses the sample quote of ₹450 and 30 minutes.
4. Choose **Choose this supplier** on the Yes reply you want. The selected supplier, distance, and confirmed status appear on the request card.

For a recovery path, record **No** for every supplier and explain that the request remains open until a supplier responds. The pilot concept would widen the search radius after a timeout; this starter does not yet run a real timer or contact suppliers.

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

Data is in-memory and sample-only. Supplier replies and the ₹450/30-minute quote are simulated. The pre-send readback mirrors the deterministic offline parser for convenience; the original text is sent and the server returns its parsed result. Keep the browser preview aligned if the parser changes. The starter does not send WhatsApp messages, book delivery, widen the radius on a timer, or use a live AI service. Do not use it to make real purchasing or safety decisions.
