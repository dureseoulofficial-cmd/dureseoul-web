import { NextResponse } from "next/server";
import { PRODUCTS } from "@/lib/payments";

// 결제 완료 확인: PortOne에서 결제를 다시 조회해 상태·금액을 서버 가격표와 대조한다.
export async function POST(req: Request) {
  const secret = process.env.PORTONE_API_SECRET;
  if (!secret) return NextResponse.json({ ok: false, error: "PORTONE_API_SECRET 없음" }, { status: 500 });

  const { paymentId } = await req.json().catch(() => ({}));
  if (typeof paymentId !== "string" || !/^[\w-]{6,64}$/.test(paymentId))
    return NextResponse.json({ ok: false, error: "paymentId 형식 오류" }, { status: 400 });

  const res = await fetch(`https://api.portone.io/payments/${encodeURIComponent(paymentId)}`, {
    headers: { Authorization: `PortOne ${secret}` },
    cache: "no-store",
  });
  if (!res.ok) return NextResponse.json({ ok: false, error: `조회 실패 ${res.status}` }, { status: 502 });
  const p = await res.json();

  let productId = "";
  try { productId = JSON.parse(p.customData ?? "{}").productId ?? ""; } catch {}
  const product = PRODUCTS[productId];
  if (!product) return NextResponse.json({ ok: false, error: "알 수 없는 상품" }, { status: 400 });

  if (p.status !== "PAID") return NextResponse.json({ ok: false, status: p.status });
  if (p.amount?.total !== product.amount || p.currency !== "KRW")
    return NextResponse.json({ ok: false, error: "금액 불일치", paid: p.amount?.total, expected: product.amount }, { status: 409 });

  return NextResponse.json({
    ok: true, paymentId, product: product.name, amount: p.amount.total,
    method: p.method?.type ?? null, paidAt: p.paidAt ?? null, test: p.channel?.type === "TEST",
  });
}
