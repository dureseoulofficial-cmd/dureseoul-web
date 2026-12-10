import { NextResponse } from "next/server";
import { checkAndRecord } from "@/lib/portone";

// 결제창이 끝난 뒤 브라우저가 부른다. 금액·상태는 서버가 PortOne에 다시 물어본다.
export async function POST(req: Request) {
  const { paymentId } = await req.json().catch(() => ({}));
  if (typeof paymentId !== "string") return NextResponse.json({ ok: false, error: "paymentId 없음" }, { status: 400 });
  const r = await checkAndRecord(paymentId, "verify");
  const { httpStatus, ...body } = r as typeof r & { httpStatus?: number };
  return NextResponse.json(body, { status: r.ok ? 200 : httpStatus ?? 400 });
}
