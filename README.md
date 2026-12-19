# PartsSOS

PartsSOS helps a factory find an urgently needed spare part from nearby suppliers. This repository starts with a runnable, dependency-free demo: create a request, view supplier responses, and track the request lifecycle in a small dashboard.

## Run locally

Requires Node.js 18 or newer. No package install is needed.

```sh
npm start
```

Open http://localhost:3000. The demo stores data in memory, so restarting the server resets it.

## Deploy frontend on Vercel and API on Render

1. Create a Render **Web Service** from this repository. Render can use [`render.yaml`](render.yaml); set `CORS_ORIGINS` to your Vercel site origin, for example `https://your-project.vercel.app` (comma-separate origins if you use a preview/custom domain). The API starts with `npm start`.
2. Create a Vercel project from the same repository. The included [`vercel.json`](vercel.json) builds the static site from `web/` into `dist/` and serves that output.
3. In Vercel project settings, add `PARTS_API_URL` with the Render service base URL, such as `https://your-api.onrender.com` (no `/api` suffix). Set it for Production and Preview as needed, then redeploy so the static build embeds it.
4. If you change the Vercel domain, update Render's `CORS_ORIGINS` to match exactly, including `https://` and excluding a trailing slash. The API responds to preflight requests and only grants browser access to listed origins.

`PARTS_API_URL` is a public browser setting, not a secret. `CORS_ORIGINS` is a server setting. For local single-server use, leave `PARTS_API_URL` empty; the browser calls the same-origin `/api` path.

### Database and credentials

The current demo does **not** connect to a database. Requests are held in process memory and reset when Render restarts or sleeps. There is no database environment variable to fill in yet; setting a MongoDB/Postgres URL by itself will not make data persistent. To prepare credentials for a future database adapter, create a database/project with a provider such as [MongoDB Atlas](https://www.mongodb.com/atlas) or [Neon](https://neon.tech/), create a least-privilege database user, allow the Render service to connect, and copy its connection URL into a server-only Render environment variable (for example `DATABASE_URL`). Never put database credentials in Vercel or frontend code. The adapter/schema still needs to be implemented before that URL is used.

Optional AI extraction settings are `PARTS_AI_URL`, `PARTS_AI_KEY`, and `PARTS_AI_MODEL`. Get these from the AI provider account whose API you intend to call; `PARTS_AI_KEY` is secret and belongs only in Render environment settings. Leave them blank to use offline extraction. `DEMO_TIME_OFFSET_MS` can adjust demo time and `PORT` is supplied by Render automatically.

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
