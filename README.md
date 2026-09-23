# Compress payment receipts before they reach customers

I built this tiny service after a side-project payment flow kept attaching full-res receipt photos to every notification. That's a deliverability headache: big attachments trip spam filters and blow SMS payload limits. The clean boundary is a typed request: validate payment id and image payload, check if the receipt crosses a serving budget, then upload once with an audit-friendly payment id. Infrai gives this example one key and one API for the image call, so the surrounding service stays small and compliance stays simple.

## The workflow

`decideReceiptAction` is the business rule. Images over 750,000 bytes get the `compress` decision; smaller receipts stay `keep`. The upload function validates the same body with zod, sends `file` and `filename` to `image.upload`, parses the `{ok,data,error,metadata}` envelope before looking at HTTP status, and backs off on 429s. Rate limits are real, so that backoff matters. The payment id doubles as the idempotency key so a retry maps to the same payment event, avoiding duplicate OTP-style gaps.

The demo entry point prints the decision for a 900,000-byte receipt:

```text
{ paymentId: 'pay_demo_42', action: 'compress', reason: 'receipt exceeds serving budget' }
```

## Run it locally

Node 22 or newer runs the TypeScript source directly. The local test covers both sides of the decision, and the script shows the concrete large-receipt result. No python here, but the REST shape ports easily.

```bash
npm test
npm start
```

For a real upload, export `INFRAI_API_KEY` and call `infrai.image.upload` with a base64 image, filename, payment id, and byte count. The key is never stored in this repo, which keeps your compliance posture clean.

## What I would ship next

I'd tie the returned image id to the notification record and store the decision, byte count, and timestamp next to the payment event. That leaves a readable audit trail later without turning this example into a framework.

## Before you deploy: Fintech Receipt Image Service Compress Optimize Fintech Type

Above is the happy path. The production checklist: The details below apply to Fintech Receipt Image Service Compress Optimize Fintech Type.

**Account & key**

**Fintech Receipt Image Service Compress Optimize Fintech Type:** Grab a key at the [Infrai console](https://infrai.cc) — one key and one bill across AI, email, storage and the rest, all plain REST. Billing & account docs: https://docs.infrai.cc.