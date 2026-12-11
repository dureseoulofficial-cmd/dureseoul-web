"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import * as PortOne from "@portone/browser-sdk/v2";
import BusinessInfo from "@/components/BusinessInfo";
import { fontVars } from "@/components/form";
import type { DureClass } from "@/data/classes";
import type { Lang } from "@/lib/lang";
import { MAX_QTY } from "@/lib/payments";

const STORE_ID = process.env.NEXT_PUBLIC_PORTONE_STORE_ID ?? "";
const CHANNEL_KEY = process.env.NEXT_PUBLIC_PORTONE_CHANNEL_KEY ?? "";

const copy = {
  ko: {
    back: "← 클래스 목록",
    when: "일시", length: "진행", where: "장소", language: "언어", price: "참가비", seats: "정원", includes: "포함",
    minutes: (n: number) => `${n / 60}시간`,
    won: (n: number) => `${n.toLocaleString("ko-KR")}원`,
    perPerson: "1인",
    seatsUnit: (n: number) => `최대 ${n}명`,
    about: "어떤 수업인가요",
    service: "서비스 제공",
    serviceBody: (d: string) => `결제한 클래스는 ${d}에 현장에서 제공돼요. 배송되는 상품은 없어요. 정확한 주소와 준비물은 결제 후 이메일로 보내 드려요.`,
    refund: "취소·환불",
    refundRows: [
      "결제 후 24시간 안(클래스 시작 전): 전액 환불",
      "클래스 3일 전까지: 전액 환불",
      "클래스 1~2일 전: 70% 환불",
      "클래스 당일 또는 시작 후: 환불되지 않아요",
      "호스트 사정이나 인원 미달로 클래스가 열리지 않으면 전액 환불",
    ],
    refundMore: "자세한 기준",
    book: "예약하고 결제하기",
    name: "이름", email: "이메일", phone: "휴대폰",
    qty: "인원",
    total: "결제 금액",
    pay: (n: string) => `${n} 카드 결제`,
    paying: "결제 중",
    agree: "취소·환불 기준을 확인했어요",
    closed: "예약이 마감됐어요",
    notReady: "결제 준비 중이에요. 잠시 뒤 다시 시도해 주세요.",
    okTitle: "예약됐어요",
    okBody: "확인 메일로 주소와 준비물을 보내 드릴게요. 문의는 아래 이메일로 주세요.",
    fail: "결제가 끝나지 않았어요",
    cancelled: "결제창이 닫혔어요",
  },
  en: {
    back: "← All classes",
    when: "When", length: "Length", where: "Where", language: "Language", price: "Price", seats: "Seats", includes: "Includes",
    minutes: (n: number) => `${n / 60} hours`,
    won: (n: number) => `₩${n.toLocaleString("en-US")}`,
    perPerson: "per person",
    seatsUnit: (n: number) => `Up to ${n}`,
    about: "About this class",
    service: "What you get",
    serviceBody: (d: string) => `The class takes place in person on ${d}. Nothing is shipped. We email the exact address and what to bring after you book.`,
    refund: "Cancellation and refunds",
    refundRows: [
      "Within 24 hours of payment (before the class starts): full refund",
      "Up to 3 days before the class: full refund",
      "1–2 days before: 70% refund",
      "On the day or after it starts: no refund",
      "If the host cancels or not enough people sign up: full refund",
    ],
    refundMore: "Full policy",
    book: "Book and pay",
    name: "Name", email: "Email", phone: "Phone",
    qty: "People",
    total: "Total",
    pay: (n: string) => `Pay ${n} by card`,
    paying: "Processing",
    agree: "I've read the cancellation policy",
    closed: "Booking is closed",
    notReady: "Payments aren't ready yet. Please try again shortly.",
    okTitle: "You're booked",
    okBody: "We'll email you the address and what to bring. Questions? Use the email below.",
    fail: "The payment didn't go through",
    cancelled: "The payment window was closed",
  },
} as const;

type Result = { ok: true } | { ok: false; error: string } | null;

export default function ClassDetailClient({ c, lang }: { c: DureClass; lang: Lang }) {
  const t = copy[lang];
  const price = c.price ?? 0;
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [qty, setQty] = useState(1);
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result>(null);
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => setNow(Date.now()), []);
  const closed = now !== null && c.start ? now >= new Date(c.start).getTime() : false;

  async function verify(paymentId: string) {
    const res = await fetch("/api/payments/verify", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ paymentId }),
    });
    const j = await res.json().catch(() => ({ ok: false }));
    setResult(j.ok ? { ok: true } : { ok: false, error: j.error ?? j.status ?? t.fail });
  }

  // 모바일은 결제창에서 이 페이지로 돌아오며 ?paymentId=&code= 가 붙는다.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const id = q.get("paymentId");
    if (!id) return;
    if (q.get("code")) setResult({ ok: false, error: q.get("message") ?? t.fail });
    else void verify(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function pay() {
    setBusy(true); setResult(null);
    const paymentId = `pay-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    try {
      const r = await PortOne.requestPayment({
        storeId: STORE_ID,
        channelKey: CHANNEL_KEY,
        paymentId,
        orderName: `${c.title.ko} ${qty}명`,
        totalAmount: price * qty,
        currency: "KRW",
        payMethod: "CARD",
        customer: { fullName: form.name, email: form.email, phoneNumber: form.phone },
        customData: { productId: c.id, qty },
        redirectUrl: `${window.location.origin}/classes/${lang}/${c.id}`,
      });
      if (!r) setResult({ ok: false, error: t.cancelled });
      else if (r.code) setResult({ ok: false, error: r.message ?? t.fail });
      else await verify(r.paymentId);
    } catch (e) {
      setResult({ ok: false, error: String(e) });
    } finally {
      setBusy(false);
    }
  }

  const ready = Boolean(STORE_ID && CHANNEL_KEY);
  const filled = form.name.trim() && /\S+@\S+\.\S+/.test(form.email) && form.phone.replace(/\D/g, "").length >= 9 && agree;
  const row = (label: string, value: string) => (
    <div className="flex gap-3 py-2.5 border-t border-[#0A0B0E]/10 text-[15px]">
      <dt className="w-16 shrink-0 [font-family:var(--f-mono)] text-[12px] leading-[1.9] text-[#0A0B0E]/55">{label}</dt>
      <dd className="min-w-0 break-keep">{value}</dd>
    </div>
  );
  const input = "h-12 rounded-[6px] border border-[#0A0B0E]/20 bg-white px-3 text-[16px]";

  return (
    <main className={`${fontVars} min-h-screen bg-[#F1ECE2] text-[#0A0B0E] [font-family:var(--f-kr),system-ui,sans-serif]`}>
      <div className="mx-auto max-w-2xl px-4 sm:px-6 pb-16">
        <header className="py-5">
          <Link href={`/classes?lang=${lang}`} className="inline-flex items-center min-h-[44px] text-[14px] text-[#0A0B0E]/70 hover:text-[#0A0B0E]">{t.back}</Link>
        </header>

        <section className="border-t border-[#0A0B0E]/15 pt-6">
          <p className="text-[14px] text-[#0A0B0E]/70">
            <span className="font-bold text-[#0A0B0E]">{c.host[lang]}</span>
            <span className="mx-1.5 text-[#0A0B0E]/30">·</span>{c.origin[lang]}
          </p>
          <h1 className="mt-2 text-[28px] sm:text-[38px] font-bold leading-[1.2] tracking-[-0.02em] break-keep">{c.title[lang]}</h1>
          <dl className="mt-6">
            {row(t.when, c.date[lang])}
            {c.minutes ? row(t.length, t.minutes(c.minutes)) : null}
            {row(t.where, c.place[lang])}
            {row(t.language, c.language[lang])}
            {row(t.price, `${t.perPerson} ${t.won(price)}`)}
            {c.capacity ? row(t.seats, t.seatsUnit(c.capacity)) : null}
            {c.includes ? row(t.includes, c.includes[lang]) : null}
          </dl>
        </section>

        {c.summary && (
          <section className="mt-8">
            <h2 className="text-[18px] font-bold">{t.about}</h2>
            <p className="mt-2 text-[15px] leading-[1.75] text-[#0A0B0E]/80 break-keep">{c.summary[lang]}</p>
          </section>
        )}

        <section className="mt-8">
          <h2 className="text-[18px] font-bold">{t.service}</h2>
          <p className="mt-2 text-[15px] leading-[1.75] text-[#0A0B0E]/80 break-keep">{t.serviceBody(c.date[lang])}</p>
        </section>

        <section className="mt-8">
          <h2 className="text-[18px] font-bold">{t.refund}</h2>
          <ul className="mt-2 list-disc pl-5 text-[15px] leading-[1.75] text-[#0A0B0E]/80 break-keep">
            {t.refundRows.map((r) => <li key={r}>{r}</li>)}
          </ul>
          <Link href="/refund" className="mt-2 inline-block text-[14px] underline underline-offset-4">{t.refundMore}</Link>
        </section>

        <section className="mt-10 rounded-[6px] bg-[#FBF8F2] border border-[#0A0B0E]/12 p-4 sm:p-6">
          <h2 className="text-[20px] font-bold">{closed ? t.closed : t.book}</h2>
          {result?.ok ? (
            <div className="mt-4">
              <p className="text-[18px] font-bold">{t.okTitle}</p>
              <p className="mt-2 text-[15px] text-[#0A0B0E]/75 break-keep">{t.okBody}</p>
            </div>
          ) : !closed && (
            <div className="mt-4 flex flex-col gap-3">
              {([["name", t.name, "text", "name"], ["email", t.email, "email", "email"], ["phone", t.phone, "tel", "tel"]] as const).map(([k, label, type, ac]) => (
                <label key={k} className="flex flex-col gap-1 text-[14px]">
                  {label}
                  <input type={type} autoComplete={ac} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className={input} />
                </label>
              ))}
              <label className="flex flex-col gap-1 text-[14px]">
                {t.qty}
                <select value={qty} onChange={(e) => setQty(Number(e.target.value))} className={input}>
                  {Array.from({ length: Math.min(MAX_QTY, c.capacity ?? MAX_QTY) }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
              <label className="flex items-center gap-2 text-[14px] min-h-[44px]">
                <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="h-5 w-5" />
                {t.agree}
              </label>
              <p className="flex justify-between text-[16px] pt-2 border-t border-[#0A0B0E]/10">
                <span>{t.total}</span><span className="font-bold">{t.won(price * qty)}</span>
              </p>
              {!ready && <p className="text-[14px] text-[#E8542E]">{t.notReady}</p>}
              <button type="button" onClick={pay} disabled={!ready || !filled || busy}
                className="min-h-[52px] rounded-[6px] bg-[#E8542E] text-white font-bold text-[16px] disabled:opacity-40">
                {busy ? t.paying : t.pay(t.won(price * qty))}
              </button>
              {result && !result.ok && <p className="text-[14px] text-[#E8542E] break-keep">{t.fail}: {result.error}</p>}
            </div>
          )}
        </section>

        <footer className="mt-14 pt-6 border-t border-[#0A0B0E]/15 text-[#0A0B0E]/60">
          <BusinessInfo />
        </footer>
      </div>
    </main>
  );
}
