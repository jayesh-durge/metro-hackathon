# How to test PartsSOS request intake

These eight manual tests cover 15 sample requests. Use the dashboard to submit each request and the API results page to see everything the parser extracted.

## Setup

Open the [dashboard](http://localhost:4174/) and [API results](http://localhost:4174/api/requests) in separate tabs. If the server is offline, run these commands in PowerShell and leave the terminal open.

```powershell
Set-Location 'D:\metroHack\metro-hackathon'
$env:PORT = '4174'
npm start
```

## How to run each test

1. Paste one sample into **What do you need?** on the dashboard.
2. Click **Ping nearby suppliers**. Supplier replies are simulated.
3. Refresh the API results tab. The newest request appears first. Check its `message` to confirm you have the right one.
4. Compare the listed fields with the expected values. Enable **Pretty-print** if your browser offers it. A value of `null` means the parser has no value for that field.
5. For tests with multiple rows, submit each row separately. Mark the test as passed only when every listed value matches.

## 1. Hinglish request

```text
Bhai urgently 4 SKF 6205-2RS bearings chahiye, production line 2 band hai, 2 ghante ke andar arrange karna hai.
```

| Field | Expected value |
| --- | --- |
| `partName` | `bearing` |
| `brand` | `SKF` |
| `quantity` | `4` |
| `partNumber` | `6205-2RS` |
| `urgency` | `urgent` |
| `deadlineMinutes` | `120` |
| `confidence` | `0.9` |
| `needsClarification` | `false` |

## 2. Technical specifications

```text
Need Omron 24V proximity sensor model E2E-X5ME1
```

| Field | Expected value |
| --- | --- |
| `brand` | `OMRON` |
| `partName` | `proximity sensor` |
| `voltage` | `24V` |
| `partNumber` | `E2E-X5ME1` |

## 3. Part-number normalization

Check `normalizedPart`. The first three inputs describe the same bearing. The fourth has a different suffix that must stay distinct.

| Input | Expected `normalizedPart` |
| --- | --- |
| `SKF 6205-2RS bearing` | `6205-2RS` |
| `skf6205 2rs` | `6205-2RS` |
| `62052RS bearing` | `6205-2RS` |
| `SKF 6205-ZZ bearing` | `6205-ZZ` |

## 4. Urgency and deadlines

| Input | Expected `urgency` | Expected `deadlineMinutes` |
| --- | --- | --- |
| `Need bearing within 2 hours` | `urgent` | `120` |
| `Sensor required in 30 minutes` | `urgent` | `30` |
| `Need belt next week` | `normal` | `null` |
| `Machine stopped, need motor` | `urgent` | `null` |
| `Bearing 2 ghante ke andar` | `urgent` | `120` |

For the third request, `requestedDeadline` should still say `next week`.

## 5. Missing specifications

```text
Bearing chahiye urgent
```

The dashboard does not yet display follow-up questions. Check these fields on the API results page.

| Field | Expected value |
| --- | --- |
| `partName` | `bearing` |
| `partNumber` | `null` |
| `urgency` | `urgent` |
| `confidence` | `0.35` |
| `needsClarification` | `true` |
| `clarificationQuestion` | What is the exact model number or full specification of the bearing? |

## 6. Conflicting part numbers

```text
Need 6205 or 6206 bearing
```

The parser should ask which model is needed and leave the part number empty.

| Field | Expected value |
| --- | --- |
| `ambiguous` | `true` |
| `partNumber` | `null` |
| `needsClarification` | `true` |
| `clarificationQuestion` | Which single part and model do you need? |

## 7. Voice transcript

Paste this text to test how the parser reads spoken digits. This check does not use a microphone.

```text
Voice transcript: six two zero five dash two R S bearing
```

Expected `normalizedPart` is `6205-2RS`.

## 8. Photo caption

Paste all three lines together as one request. This tests text already extracted from a photo. Image upload and recognition are outside this check.

```text
Photo caption: SKF
6205-ZZ
bearing
```

| Field | Expected value |
| --- | --- |
| `brand` | `SKF` |
| `normalizedPart` | `6205-ZZ` |
