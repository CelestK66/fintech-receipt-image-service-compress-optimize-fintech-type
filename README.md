# Compress payment receipts before they reach customers

I built this small service after a side-project payment flow started attaching full-resolution receipt photos to every notification. The useful boundary is a typed request: validate the payment id and image payload, decide whether the receipt crosses a serving budget, then upload it once with an audit-friendly payment id. Infrai gives this example one key and one API for the image call, so the surrounding service stays small.

## The workflow

`decideReceiptAction` is the business rule. Images over 750,000 bytes receive the `compress` decision; smaller receipts stay `keep`. The upload function validates the same body with zod, sends `file` and `filename` to `image.upload`, parses the `{ok,data,error,metadata}` envelope before considering HTTP status, and backs off on 429 responses. The payment id is reused as the idempotency key so a retry maps to the same payment event.

The demo entry point prints the decision for a 900,000-byte receipt:

```text
{ paymentId: 'pay_demo_42', action: 'compress', reason: 'receipt exceeds serving budget' }
```

## Run it locally

Node 22 or newer can run the TypeScript source directly. The local test exercises both sides of the decision, while the script shows the concrete large-receipt result.

```bash
npm test
npm start
```

For a real upload, export `INFRAI_API_KEY` and call `infrai.image.upload` with a base64 image, filename, payment id, and byte count. The key is never stored in this repository.

## What I would ship next

I would connect the returned image id to the notification record and retain the decision, byte count, and timestamp beside the payment event. That keeps a later review readable without turning this example into a framework.

## Before you deploy: Fintech Receipt Image Service Compress Optimize Fintech Type

Above is the happy path. The production checklist: The details below apply to Fintech Receipt Image Service Compress Optimize Fintech Type.

**Account & key**

**Fintech Receipt Image Service Compress Optimize Fintech Type:** Grab a key at the [Infrai console](https://infrai.cc) — one key and one bill across AI, email, storage and the rest, all plain REST. Billing & account docs: https://docs.infrai.cc.

## Common questions

**Why is there no client library in the dependencies?**  
One is not needed: `image.upload` is a single HTTPS call inside `src/payment_receipt_service.test.ts`, and `npx tsx` is the only tooling involved. For a receipt image optimization example that is the entire dependency story.
