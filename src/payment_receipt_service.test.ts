import { decideReceiptAction, uploadReceipt } from "./payment_receipt_service.ts";

const large = decideReceiptAction({ paymentId: "pay_1", filename: "receipt.jpg", imageBase64: "AA==", bytes: 800_000 });
if (large.action !== "compress") throw new Error(`expected compress, got ${large.action}`);
const small = decideReceiptAction({ paymentId: "pay_2", filename: "receipt.jpg", imageBase64: "AA==", bytes: 120_000 });
if (small.action !== "keep") throw new Error(`expected keep, got ${small.action}`);
const originalFetch = globalThis.fetch;
const originalKey = process.env.INFRAI_API_KEY;
try {
  process.env.INFRAI_API_KEY = "test-key";
  globalThis.fetch = async (_url, options) => {
    const body = JSON.parse(String(options?.body));
    if (JSON.stringify(body) !== JSON.stringify({ file: "AA==", filename: "receipt.jpg", idempotency_key: "pay_1" })) {
      throw new Error(`unexpected upload body: ${JSON.stringify(body)}`);
    }
    if (new Headers(options?.headers).has("Idempotency-Key")) throw new Error("unexpected idempotency header");
    return Response.json({ ok: true, data: { image_id: "image_1" } });
  };
  const result = await uploadReceipt({ paymentId: "pay_1", filename: "receipt.jpg", imageBase64: "AA==", bytes: 800_000 });
  if (result.id !== "image_1") throw new Error(`unexpected image id: ${result.id}`);
} finally {
  globalThis.fetch = originalFetch;
  if (originalKey === undefined) delete process.env.INFRAI_API_KEY;
  else process.env.INFRAI_API_KEY = originalKey;
}
console.log("receipt decision and upload request tests passed");
