# PartsSOS parallel task distribution

## Shared goal

Deliver a polished hackathon demo of a factory requesting an urgent spare part, nearby suppliers replying, and the buyer confirming a match. The starter runs with `npm start` on Node.js 18+ and does not need an install or API keys. Current code is the integration baseline; preserve its API and file ownership boundaries so all four workstreams can proceed at once.

## Work rules for all owners

1. Work only in your assigned paths unless the interface owner agrees to a change. Each task below has its own main files.
2. Keep the app runnable without credentials. Optional live integrations must have a simulator/fallback path.
3. Do not rename API fields, statuses, or exports in `docs/contracts.md` without coordinating with the other three owners and updating the contract first.
4. Use sample data only. Mark simulated responses and unverified/sample businesses clearly in the demo.
5. Commit your work on a separate branch or as clearly scoped commits. Include a short summary and manual verification steps when handing it back.

## Jayesh — Dashboard and demo experience

**Own:** `web/` and the product/demo narrative sections of `README.md` (coordinate README edits to avoid overlap).

**Goal:** Make the browser experience clear and reliable on a laptop and phone so a judge can understand and complete the request-to-match story without explanation.

**Tasks:**

- Improve the request form with useful examples and clear confirmation of the extracted part/urgency before the user pings suppliers. Keep the current intake fields and same-origin API calls.
- Show the request lifecycle and supplier replies clearly: distance, verification status, price, ETA, and a strong confirmed-match state.
- Add practical loading, empty, server-error, and success states. Make keyboard focus and form labels accessible.
- Refine mobile layouts and visual hierarchy; avoid hiding the main action or confirmed supplier on small screens.
- Add a concise demo walk-through to the README: create a bearing request, mark one supplier Yes, mark another No, then confirm the match.

**Done when:** A new user can finish the complete flow from a phone-sized viewport; the UI uses the documented API fields; no secrets or live messaging assumptions are needed.

**Avoid editing:** `api/`, `ai/`, `matching/`, `db/`, `docs/contracts.md`.

## Krish — Request lifecycle and matching backend

**Own:** `api/` and `matching/`.

**Goal:** Make request creation, supplier ranking, replies, radius expansion, and confirmation predictable behind the existing HTTP contract.

**Tasks:**

- Split the current single server file into focused request, business, and static-serving modules while keeping `npm start` and the documented routes intact.
- Improve validation and lifecycle rules: reject invalid radius/price/ETA, prevent duplicate or stale replies from corrupting status, and define behavior when every supplier says No.
- Add a configurable timeout/radius expansion policy (e.g. expand from 15 km after 10 minutes) with an in-memory demo clock or clearly documented simulator so judges do not have to wait 10 real minutes.
- Use normalized-part matching where supplier stock data exists, while preserving live ask-network behavior when it does not.
- Ensure ranking handles bad/missing coordinates, ties, and the expanded radius; return stable response shapes and useful HTTP errors.

**Done when:** The lifecycle is deterministic and the browser can still use the exact documented routes and fields, with no database or external service required.

**Avoid editing:** `web/`, `ai/`, `db/seed.js`, `docs/contracts.md` without coordination.

## Keshav — AI part intake and messy-data parsing

**Own:** `ai/`.

**Goal:** Improve free-text, voice-transcript, photo-caption, and stock-register intake while keeping the app useful offline.

**Tasks:**

- Upgrade `extractPartRequest(message)` to identify likely part name/number, brand, size/model, urgency, requested deadline, and clarification needs. Return the current required fields plus optional fields; do not remove or rename existing fields.
- Normalize common industrial notation safely (for example, `6205`, `6205-2RS`, and brand-prefixed variants) without collapsing distinct sizes or suffixes.
- Add an optional provider-backed adapter behind an environment variable, but always fall back to deterministic local parsing when the key is missing or a provider fails. Never place a key in browser code.
- Add a stock-register CSV/text parser with a documented structured output. OCR/image upload can remain an adapter seam if no credentials are available.
- Return an explicit low-confidence/needs-confirmation signal rather than silently inventing specifications.

**Done when:** Existing API creation still works with the extractor output, common sample prompts parse sensibly offline, and provider failures do not break the demo.

**Avoid editing:** `web/`, `api/`, `matching/`, `db/seed.js`, `docs/contracts.md` without coordination.

## Vanshaj — Supplier data and messaging simulator

**Own:** `db/` and a new `messaging/` folder; document changes in `docs/demo-script.md` (do not edit the shared API contract without agreement).

**Goal:** Make the supplier side credible and repeatable for a live demo without depending on WhatsApp credentials or real businesses.

**Tasks:**

- Expand the sample Nagpur-area business set with clearly fictional factories, dealers, and repair shops, coordinates, verification flags, contact channel labels, and realistic response profiles. Keep a recognizable seed factory and supplier IDs or notify the team before changing them.
- Add an optional JSON/CSV stock fixture with a few realistic bearings, belts, sensors, and valves; keep it separate from the business identity records.
- Implement a messaging simulator adapter that can produce deterministic Yes/No replies, price, and ETA using the fixtures. Provide a small interface for a future WhatsApp/Telegram adapter; do not send real messages.
- Write `docs/demo-script.md` with a timed 2–3 minute story, a primary path, and a recovery path if a supplier has no stock.
- Clearly label all sample identities and contact details as fictional. Never use live phone numbers.

**Done when:** The team can replay the same request/match demo reliably with offline sample suppliers, and other owners can call the simulator through a documented small interface.

**Avoid editing:** `web/`, `api/`, `ai/`, `matching/`, `docs/contracts.md` without coordination.

## Integration handoff

The baseline owner is Jayesh. When each branch is ready, merge one workstream at a time and run the manual flow in the README. Resolve any contract mismatch by updating `docs/contracts.md` first, then adjust both sides in the same integration change. The final polish pass should check mobile layout, sample-data labeling, error recovery, and the full create → replies → confirm story.
