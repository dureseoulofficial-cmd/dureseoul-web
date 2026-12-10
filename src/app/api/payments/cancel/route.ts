import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { cancelPayment } from "@/lib/portone";

// 관리자 전용 취소·환불. 헤더 x-admin-token이 ADMIN_API_TOKEN과 같아야 한다.
// body: { paymentId, reason, amount? }  amount 없으면 전액. 금액 계산은 lib/refund.ts.
function authorized(req: Request) {
  const want = process.env.ADMIN_API_TOKEN, got = req.headers.get("x-admin-token");
  if (!want || !got || want.length !== got.length) return false;
  return timingSafeEqual(Buffer.from(want), Buffer.from(got));
}

export async function POST(req: Request) {
  if (!authorized(req)) return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  const { paymentId, reason, amount } = await req.json().catch(() => ({}));
  if (typeof paymentId !== "string" || typeof reason !== "string" || !reason.trim())
    return NextResponse.json({ ok: false, error: "paymentId·reason 필요" }, { status: 400 });
  const { httpStatus, ...r } = await cancelPayment(paymentId, reason.trim(), amount);
  return NextResponse.json(r, { status: r.ok ? 200 : httpStatus });
}
