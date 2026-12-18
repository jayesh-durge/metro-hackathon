# PartsSOS intake

Run `node --test` from the repository root. No packages or credentials are needed.

## Offline requests

```js
const { extractPartRequest, normalizePart } = require('./ai/intake');
const result = extractPartRequest('Bhai 4 SKF 6205-2RS bearings chahiye, 2 ghante ke andar');
// result.quantity === 4, result.deadlineMinutes === 120
normalizePart('SKF 6205 2RS bearing'); // '6205-2RS'
```

The synchronous API keeps partText, normalizedPart, urgency and confidence.
It also returns partName, partNumber (including labeled models), brand, size,
voltage, quantity, requestedDeadline, deadlineMinutes, ambiguous,
needsClarification and clarificationQuestion. Unknown details can be null.
The parser handles common English and Romanized Hindi phrases, transcribed
digits and caption text. It does not read audio or image files.

Relative deadlines up to 120 minutes and shutdown or urgency phrases signal
urgency. Clock times stay as written. Confidence is a rule-based estimate,
not a calibrated probability. Check specifications before purchasing.
Review compact codes manually where suffix boundaries are uncertain.

## Stock registers

```js
const { parseInventory } = require('./ai/parsers/inventory');
const rows = parseInventory('Item,Qty,Company\n6205 brg,12,SKF');
// rows[0] includes { normalizedPart: '6205', quantity: 12, brand: 'SKF', needsReview: false }
```

Use one row per line. Supported separators include commas, tabs, semicolons
and pipes. Quoted commas and doubled quotes are supported within a line.
Use Item, Qty, Company and optionally Model headers, or headerless rows in
item, quantity, brand order. Plain text can use `SKF 6205 qty 12` or `6205 x 12`.
Each row includes the request fields, raw text, integer stock quantity
(null when missing or invalid) and needsReview. Check flagged rows before use.

## Optional provider

Server code can call `await require('./ai/providers/aiProvider').extractWithProvider(message)`.
Configure PARTS_AI_URL (full HTTPS Chat Completions endpoint), PARTS_AI_MODEL
and PARTS_AI_KEY in the server environment only. Calling this adapter with
credentials sends the message to the configured provider. The current HTTP
server uses only the offline entry point. Provider suggestions appear under
`suggestions` for review. Existing matches remain unchanged. Missing settings,
timeouts (3.5 seconds), invalid replies and network errors return the local result.
