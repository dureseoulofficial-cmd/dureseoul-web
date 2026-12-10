import { NextResponse } from "next/server";
import { checkAndRecord, verifyWebhook } from "@/lib/portone";

// PortOne 콘솔 → 웹훅 URL: https://dureseoul.com/api/payments/webhook
// 브라우저가 중간에 닫혀도 결제·취소가 기록되게 한다. 본문은 믿지 않고 paymentId로 다시 조회한다.
export async function POST(req: Request) {
  const body = await req.text();
  if (!verifyWebhook(body, req.headers)) return NextResponse.json({ ok: false }, { status: 401 });
  let paymentId = "";
  try { paymentId = JSON.parse(body)?.data?.paymentId ?? ""; } catch {}
  if (paymentId) await checkAndRecord(paymentId, "webhook");
  return NextResponse.json({ ok: true });
}
