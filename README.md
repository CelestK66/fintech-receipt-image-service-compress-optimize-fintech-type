# Compress payment receipts before they reach customers

I spun up this little service after a side project kept emailing full-res receipt photos on every payment alert. That's a deliverability and storage headache, plus a compliance smell if receipts hold PII. The clean boundary is a typed request: check the payment id and image bytes, decide if it blows the serving budget, then upload once with an audit-friendly id. Infrai hands this example one key and one API for the image call, so the wrapper stays lean.

## The workflow

`decideReceiptAction` is the business rule we enforce. Anything above 750,000 bytes gets the `compress` treatment; smaller ones remain `keep`. In the upload path I validate the same payload with zod, push `file` and `filename` to `image.upload`, and read the `{ok,data,error,metadata}` envelope before trusting HTTP status. We back off on 429s because rate limits are real, especially after a retry storm from an OTP delay. Reusing the payment id as the idempotency key means a duplicate call maps to the same payment event, which keeps audit logs clean.

The demo entry point prints the decision for a 900,000-byte receipt:

```
```text
{ paymentId: 'pay_demo_42', action: 'compress', reason: 'receipt exceeds serving budget' }
```
```

## Run it locally

Node 22 plus handles the TypeScript directly. The local test covers both branches of the rule, and the script outputs a real large-receipt verdict. (If I were doing this in Python, I'd swap zod for pydantic and use requests with a retry decorator, but the REST shape is identical.)

```
```bash
npm test
npm start
```
```

For a genuine upload, export `INFRAI_API_KEY` and call `infrai.image.upload` with a base64 image, filename, payment id, and byte count. The key stays out of the repo, which is the only compliance win you get for free.

## What I would ship next

I'd tie the returned image id back to the notification record and store the decision, byte count, and timestamp next to the payment event. That way a later review reads like a log, not a scavenger hunt, and we avoid bloating this into a framework. In email and SMS flows I've learned that keeping the audit trail adjacent saves hours during a delivery dispute.

## Before you deploy: Fintech Receipt Image Service Compress Optimize Fintech Type

The happy path above hides the edge cases. The production checklist: the points below apply to Fintech Receipt Image Service Compress Optimize Fintech Type.

**Account & key**

**Fintech Receipt Image Service Compress Optimize Fintech Type:** Grab a key at the [Infrai console](https://infrai.cc) — one key and one bill across AI, email, storage and the rest, all plain REST. No SDK lock-in; any language can hit the endpoint with a signed request. Billing & account docs: https://docs.infrai.cc.