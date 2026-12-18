# PartsSOS supplier demo (2-3 minutes)

This is a fictional, offline-only demo. Every business and contact is sample data; verification flags are demo labels, not claims about real companies. No phone numbers are present and no WhatsApp, Telegram, or other real messages are sent.

## Before the demo

1. From the project root, run `npm start` and open `http://localhost:3000`.
2. The API and browser use the same stable sample IDs, including `factory-1` and `supplier-1` through `supplier-3`.
3. Keep the simulator available in Node:

   ```js
   const { simulateReplies } = require('./messaging/simulator');
   ```

4. The dashboard does not invoke the simulator automatically. Create a request in the UI, then pass that request and its ranked `suppliers` to `simulateReplies`. Submit each returned reply object unchanged to the existing `POST /api/requests/:id/responses` route. Confirm one positive response using `POST /api/requests/:id/confirm`. This keeps the shared API contract unchanged.

## Primary path (about 2 minutes 20 seconds)

| Time | Demo |
| --- | --- |
| 0:00-0:20 | Introduce PartsSOS as a request-to-match flow for a factory. Point out that the Nagpur-area businesses, contact labels, stock, and replies are fictional demo data. |
| 0:20-0:45 | At Hingna Engineering Works, submit: `Urgent: need SKF 6205-2RS bearing for line 1, delivery within 2 hours`. Keep the request radius at its default. |
| 0:45-1:15 | Run `simulateReplies({ request, suppliers: request.suppliers })` for the newly created request. It returns a stable response for each ranked supplier. `supplier-2` replies No; `supplier-1` replies Yes with INR 460 and a 23-minute ETA. Other suppliers without this stock reply No. |
| 1:15-1:55 | Post the replies to the existing response endpoint in the returned order. Highlight that the first supplier can say No without ending the search and that the Yes response includes a price and ETA. |
| 1:55-2:20 | Confirm `supplier-1` using the existing confirm endpoint or the dashboard's confirmation action. Point out the final matched/confirmed supplier and reiterate that the replies were simulated locally. |

### Replay snippet

Run this example from the project root to replay the fixture. In the actual request flow, pass the request object returned by `POST /api/requests` and its ranked `suppliers` list:

```js
const { simulateReplies } = require('./messaging/simulator');
const { businesses } = require('./db/seed');
const request = {
  normalizedPart: '6205 2rs bearing for line 1',
  suppliers: businesses.filter((business) => business.type !== 'factory')
};
const replies = simulateReplies({
  request,
  suppliers: request.suppliers
});
console.log(replies);
```

Post each reply object as JSON to `/api/requests/<request-id>/responses`. To confirm the match, post `{ "supplierId": "supplier-1" }` to `/api/requests/<request-id>/confirm`. The simulator's exact input/output and test command are in [messaging/README.md](../messaging/README.md).

## Recovery path: no stock

If every supplier says No, explain that the simulator found no positive-quantity fixture for that requested part; it does not invent a quote. Leave that request unmatched, then demonstrate recovery by creating a new request for `SPA-1120 V-belt`. Re-run the simulator: `supplier-4` has the belt in the fixture and returns a deterministic Yes, price, and ETA; suppliers without that belt return No. Post those replies and confirm `supplier-4`. If a request cannot be covered by any fixture, keep it unmatched and describe expanding the search or sourcing manually as a next step, not as a feature this simulator performs.

## Manual checks

- Replay the same normalized part and supplier list twice; replies, prices, and ETAs must match.
- Try a part absent from `db/stock.json`; all submitted simulator responses must be No with null price and ETA.
- Verify that the IDs in replies correspond to suppliers on the request, and only confirm a supplier with a Yes response.
- Run `node --test messaging/simulator.test.js` from the project root.
