# Shared contracts

Keep these contracts stable so each owner can work in their folder without blocking others. If an interface needs to change, update this file and tell the other owners before merging.

## Request intake

`ai/intake.js` exports `extractPartRequest(message)` and `normalizePart(value)`. The extractor returns `{ partText, normalizedPart, urgency, confidence }`; urgency is `urgent` or `normal`, confidence is 0–1. It must work offline as a deterministic fallback when no API key is configured.

## Supplier ranking

`matching/rank.js` exports `distanceKm(a, b)` and `rankSuppliers(suppliers, origin, radiusKm)`. Locations use `{ lat, lng }`; ranked suppliers include `distanceKm` and are nearest-first within the radius.

## HTTP API

- `GET /api/catalog` returns `{ origin, parts }` with sample stock, supplier details and distances from the demo factory.

- `GET /api/requests` returns an array of request objects.
- `POST /api/requests/preview` parses `{ message }` without saving it.
- `POST /api/requests` accepts `{ message, businessId?, radiusKm?, simulateReplies? }`. The dashboard sets `simulateReplies` to true for automatic inventory replies on creation and radius expansion. Omit it for manual responses.
- `POST /api/requests/:id/responses` accepts `{ supplierId, hasPart, price?, etaMinutes? }`.
- `POST /api/requests/:id/confirm` accepts `{ supplierId }` for a positive response.

Request object: `{ id, message, partText, normalizedPart, urgency, confidence, businessId, status, createdAt, radiusKm, suppliers, responses, confirmedSupplierId? }`. Status values: `searching`, `matched`, `confirmed`.

## Supplier data

Businesses in `db/seed.js` have `id`, `name`, `type`, `verified`, and `location: { lat, lng }`. Supplier-only display fields may be added without removing these fields.

## Browser

The UI calls same-origin `/api` routes and must continue to work on a narrow mobile viewport. Browser code must escape user-supplied strings before inserting markup.
