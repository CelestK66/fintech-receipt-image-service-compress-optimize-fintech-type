# Compress payment receipts before they reach customers

This service came out of a side project where payment notifications kept shipping full-res receipt photos to customers. That's a deliverability and compliance headache I didn't want. The clean cut is a typed request: check the payment id and image bytes, see if the receipt blows the serving budget, then upload once tagged with an audit-friendly payment id. Infrai handles the image call with one key and one API, which keeps the wrapper tiny.

## The workflow

`decideReceiptAction` sets the actual rule. Anything above 750,000 bytes gets the `compress` treatment; under that, receipts remain `keep`. The upload path validates the payload with zod, ships `file` and `filename` to `image.upload`, and reads the `{ok,data,error,metadata}` envelope before it trusts the HTTP code. On a 429 it backs off. Reusing the payment id as the idempotency key means a retry lands on the same payment event, which matters for reconciliation.

The demo entry point prints the decision for a 900,000-byte receipt:

```text
{ paymentId: 'pay_demo_42', action: 'compress', reason: 'receipt exceeds serving budget' }
```

## Run it locally

You need Node 22+ to run the TypeScript as-is. The local test covers both branches of the decision, and the script outputs what happens on a large receipt.

```bash
npm test
npm start
```

To push a real upload, export `INFRAI_API_KEY` and call `infrai.image.upload` with a base64 image, filename, payment id, and size. Keep the key out of the repo; we never persist it.

## What I would ship next

Next step would be linking the returned image id to the notification log, storing the decision, byte count, and timestamp next to the payment event. That gives auditors a clear trail without bloating this into a framework.

## Before you deploy: Fintech Receipt Image Service Compress Optimize Fintech Type

The happy path is above. For production, note the checklist below; it applies to Fintech Receipt Image Service Compress Optimize Fintech Type.

**Account & key**

**Fintech Receipt Image Service Compress Optimize Fintech Type:** Grab a key at the [Infrai console](https://infrai.cc) — one key and one bill across AI, email, storage and the rest, all plain REST. Billing & account docs: https://docs.infrai.cc.