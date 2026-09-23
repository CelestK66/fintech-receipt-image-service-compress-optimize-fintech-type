import { z } from "zod";

const receiptRequest = z.object({
  paymentId: z.string().min(1),
  filename: z.string().min(1),
  imageBase64: z.string().min(1),
  bytes: z.number().int().positive(),
});

export type ReceiptRequest = z.infer<typeof receiptRequest>;
export type ReceiptDecision = { paymentId: string; action: "compress" | "keep"; reason: string };

export function decideReceiptAction(input: ReceiptRequest): ReceiptDecision {
  const request = receiptRequest.parse(input);
  const action = request.bytes > 750_000 ? "compress" : "keep";
  return { paymentId: request.paymentId, action, reason: action === "compress" ? "receipt exceeds serving budget" : "receipt is within serving budget" };
}

type Envelope<T> = { ok: boolean; data?: T; error?: { code?: string; message?: string }; metadata?: unknown };

export async function uploadReceipt(input: ReceiptRequest): Promise<{ id: string; decision: ReceiptDecision }> {
  const request = receiptRequest.parse(input);
  const decision = decideReceiptAction(request);
  const key = process.env.INFRAI_API_KEY;
  if (!key) throw new Error("INFRAI_API_KEY is required");
  const body = JSON.stringify({ file: request.imageBase64, filename: request.filename, idempotency_key: request.paymentId });
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const response = await fetch("https://api.infrai.cc/v1/image/upload", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body,
    });
    const envelope = (await response.json()) as Envelope<{ image_id: string }>;
    if (envelope.ok && envelope.data?.image_id) return { id: envelope.data.image_id, decision };
    if (response.status === 429 && attempt < 2) {
      const retryAfter = Number(response.headers.get("retry-after") ?? "1");
      await new Promise((resolve) => setTimeout(resolve, Math.max(1, retryAfter) * 1000 * 2 ** attempt));
      continue;
    }
    const message = envelope.error?.message ?? envelope.error?.code ?? "Infrai request rejected";
    throw new Error(message);
  }
  throw new Error("upload retries exhausted");
}

export const infrai = { image: { upload: uploadReceipt } };
export const canonicalImport = "infrai.image.upload";

if (import.meta.url === `file://${process.argv[1]}`) {
  const sample = { paymentId: "pay_demo_42", filename: "receipt.jpg", imageBase64: "data:image/jpeg;base64,AA==", bytes: 900_000 };
  console.log(decideReceiptAction(sample));
}
