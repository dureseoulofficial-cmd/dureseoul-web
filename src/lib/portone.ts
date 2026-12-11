import { createHmac, timingSafeEqual } from "node:crypto";
import { MAX_QTY, PRODUCTS } from "@/lib/payments";

// 서버 전용. PortOne V2 결제를 다시 조회해 가격표와 대조하고 web_payments에 기록한다.
type Check =
  | { ok: true; paymentId: string; product: string; amount: number; method: string | null; paidAt: string | null; test: boolean }
  | { ok: false; status?: string; error?: string; httpStatus: number };

export async function checkAndRecord(paymentId: string, source: "verify" | "webhook" | "cancel"): Promise<Check> {
  const secret = process.env.PORTONE_API_SECRET;
  if (!secret) return { ok: false, error: "PORTONE_API_SECRET 없음", httpStatus: 500 };
  if (!/^[\w-]{6,64}$/.test(paymentId)) return { ok: false, error: "paymentId 형식 오류", httpStatus: 400 };

  const res = await fetch(`${process.env.PORTONE_API_BASE ?? "https://api.portone.io"}/payments/${encodeURIComponent(paymentId)}`, {
    headers: { Authorization: `PortOne ${secret}` }, cache: "no-store",
  });
  if (!res.ok) return { ok: false, error: `조회 실패 ${res.status}`, httpStatus: 502 };
  const p = await res.json();

  let productId = "", qty = 1;
  try { const cd = JSON.parse(p.customData ?? "{}"); productId = cd.productId ?? ""; qty = Number(cd.qty ?? 1); } catch {}
  const product = PRODUCTS[productId];
  if (!product) return { ok: false, error: "알 수 없는 상품", httpStatus: 400 };
  if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) qty = -1; // 이상한 인원이면 금액 대조에서 걸리게

  const amountOk = qty > 0 && p.amount?.total === product.amount * qty && p.currency === "KRW";
  // 금액이 틀리면 PAID여도 기록은 남기되 상태를 AMOUNT_MISMATCH로 둔다(취소 대상).
  const status = p.status === "PAID" && !amountOk ? "AMOUNT_MISMATCH" : String(p.status);
  await record({
    payment_id: paymentId, product_id: productId, amount: p.amount?.total ?? 0, currency: p.currency ?? "KRW",
    status, method: p.method?.type ?? null, is_test: p.channel?.type === "TEST",
    paid_at: p.paidAt ?? null, cancelled_at: p.cancelledAt ?? null, source, raw: p, updated_at: new Date().toISOString(),
  });

  if (status === "AMOUNT_MISMATCH")
    return { ok: false, error: "금액 불일치", httpStatus: 409 };
  if (status !== "PAID") return { ok: false, status, httpStatus: 200 };
  return { ok: true, paymentId, product: product.name, amount: p.amount.total, method: p.method?.type ?? null, paidAt: p.paidAt ?? null, test: p.channel?.type === "TEST" };
}

async function record(row: Record<string, unknown>) {
  // 기록 실패가 결제 확인을 막지 않게 한다(웹훅이 다시 기록함).
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) { console.warn("web_payments 기록 생략: SUPABASE_SERVICE_ROLE_KEY 없음"); return; }
  try {
    const r = await fetch(`${url}/rest/v1/web_payments?on_conflict=payment_id`, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify(row),
    });
    if (!r.ok) console.error("web_payments 기록 실패", r.status, await r.text());
  } catch (e) {
    console.error("web_payments 기록 실패", e);
  }
}

// PortOne V2 웹훅 서명 확인 (Standard Webhooks: HMAC-SHA256, "whsec_" 비밀키).
export function verifyWebhook(body: string, h: Headers): boolean {
  const secret = process.env.PORTONE_WEBHOOK_SECRET;
  const id = h.get("webhook-id"), ts = h.get("webhook-timestamp"), sig = h.get("webhook-signature");
  if (!secret || !id || !ts || !sig) return false;
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false;
  const key = Buffer.from(secret.replace(/^whsec_/, ""), "base64");
  const expected = createHmac("sha256", key).update(`${id}.${ts}.${body}`).digest();
  return sig.split(" ").some((part) => {
    const [ver, val] = part.split(",");
    if (ver !== "v1" || !val) return false;
    const got = Buffer.from(val, "base64");
    return got.length === expected.length && timingSafeEqual(got, expected);
  });
}

// 관리자용 취소. amount를 빼면 전액 취소. 끝나면 다시 조회해 web_payments를 갱신한다.
export async function cancelPayment(paymentId: string, reason: string, amount?: number) {
  const secret = process.env.PORTONE_API_SECRET;
  if (!secret) return { ok: false, error: "PORTONE_API_SECRET 없음", httpStatus: 500 };
  if (!/^[\w-]{6,64}$/.test(paymentId)) return { ok: false, error: "paymentId 형식 오류", httpStatus: 400 };
  if (amount !== undefined && (!Number.isInteger(amount) || amount <= 0)) return { ok: false, error: "amount 오류", httpStatus: 400 };
  const res = await fetch(`${process.env.PORTONE_API_BASE ?? "https://api.portone.io"}/payments/${encodeURIComponent(paymentId)}/cancel`, {
    method: "POST",
    headers: { Authorization: `PortOne ${secret}`, "Content-Type": "application/json" },
    body: JSON.stringify({ reason, ...(amount ? { amount } : {}) }),
  });
  const body = await res.json().catch(() => ({}));
  await checkAndRecord(paymentId, "cancel");
  if (!res.ok) return { ok: false, error: [body.type, body.pgCode, body.pgMessage ?? body.message].filter(Boolean).join(" · ") || `취소 실패 ${res.status}`, httpStatus: res.status };
  const c = body.cancellation ?? {};
  return { ok: true, paymentId, status: c.status, cancelled: c.totalAmount, cancelledAt: c.cancelledAt ?? null, httpStatus: 200 };
}
