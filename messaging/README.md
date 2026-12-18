# Offline supplier messaging simulator

The simulator is a deterministic, offline adapter. It reads fictional supplier response profiles from `db/seed.js` and available quantities, prices, and ETA ranges from `db/stock.json`. It does not use a network, send messages, or contact real businesses.

## Interface

```js
const { simulateReplies } = require('./messaging/simulator');

const replies = simulateReplies({
  request: {
    normalizedPart: '6205 2rs bearing',
    partText: 'Urgent: need SKF 6205-2RS bearing'
  },
  suppliers: request.suppliers
});
```

`request` needs at least one non-empty `normalizedPart`, `partText`, or `message`. `suppliers` is optional; pass the supplier list already ranked for the request to limit replies to that list. When omitted, the simulator considers all non-factory sample businesses.

The synchronous return value is an array shaped for the existing response route:

```js
[
  { supplierId: 'supplier-1', hasPart: true, price: 460, etaMinutes: 23 },
  { supplierId: 'supplier-2', hasPart: false, price: null, etaMinutes: null }
]
```

The dashboard sends `simulateReplies: true` when creating requests. The server records the replies for nearby suppliers and checks new suppliers when the radius expands. Manual API clients can omit this flag and submit replies via `POST /api/requests/:id/responses`. Replaying a request against the same fixtures returns the same replies. A Yes is produced only when the supplier has a matching, positive-quantity stock row. A No is produced otherwise. Prices and ETAs use the stock row and supplier's fixed response profile.

## Future adapter seam

Keep callers dependent on the `simulateReplies({ request, suppliers })` response shape. A future WhatsApp or Telegram adapter can implement the same input/output boundary behind an explicit opt-in integration, but this demo must keep using the offline simulator by default. Never put real phone numbers or credentials in these fixtures.

## Verify

From the project root, run:

```sh
node --test messaging/simulator.test.js
```
