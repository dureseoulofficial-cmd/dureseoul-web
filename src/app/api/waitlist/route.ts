import { NextResponse } from "next/server";

// 홈 대기 명단. 서버에서 service_role로 web_waitlist에 넣는다(anon 권한 없음).
// 예전엔 지워진 옛 Supabase 프로젝트로 보내서 모든 신청이 500으로 실패했다.
export async function POST(request: Request) {
  const { email } = await request.json().catch(() => ({}));
  const clean = typeof email === "string" ? email.trim().toLowerCase() : "";
  if (!clean.includes("@") || clean.length > 254)
    return NextResponse.json({ error: "유효한 이메일 주소를 입력해주세요." }, { status: 400 });

  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return NextResponse.json({ error: "데이터베이스 설정 오류" }, { status: 500 });
  try {
    const r = await fetch(`${url}/rest/v1/web_waitlist`, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ email: clean }),
    });
    if (r.status === 409) return NextResponse.json({ error: "이미 등록된 이메일입니다." }, { status: 400 });
    if (!r.ok) {
      console.error("web_waitlist 저장 실패", r.status, await r.text());
      return NextResponse.json({ error: "데이터베이스 저장 중 오류가 발생했습니다." }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("web_waitlist 저장 실패", e);
    return NextResponse.json({ error: "데이터베이스 저장 중 오류가 발생했습니다." }, { status: 500 });
  }
}
