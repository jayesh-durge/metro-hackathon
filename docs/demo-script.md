# PartsSOS supplier demo (2-3 minutes)

This is a fictional, offline-only demo. Every business and contact is sample data; verification flags are demo labels, not claims about real companies. No phone numbers are present and no WhatsApp, Telegram, or other real messages are sent.

## Before the demo

1. From the project root, run `npm start` and open `http://localhost:3000`.
2. The API and browser use the same stable sample IDs, including `factory-1` and `supplier-1` through `supplier-3`.
3. Enter `SKF 6205-2RS bearing in 30 minutes`, review the urgency and send.
4. Compare negative replies with Nagpur Bearing House at ₹460 per unit and 23 minutes. Choose that supplier to confirm.
5. Send `7 SKF 6205-2RS bearings`. The sample supplier only has six, so the request stays open.
6. Send `SPA-1120 V-belt` to see Hingna Belt & Drive Demo at ₹755 per unit and 32 minutes.
7. For radius expansion, send `B-68 V-belt`. Refresh after ten minutes to see the new supplier. For a faster demo set RADIUS_EXPANSION_AFTER_MS to 10000 before starting the server and refresh after ten seconds.

See [the simulator guide](../messaging/README.md) for standalone tests.
