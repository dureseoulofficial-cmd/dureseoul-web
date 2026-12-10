"use client";

import { useEffect, useState } from "react";
import * as PortOne from "@portone/browser-sdk/v2";
import BusinessInfo from "@/components/BusinessInfo";
import { PRODUCTS } from "@/lib/payments";

const STORE_ID = process.env.NEXT_PUBLIC_PORTONE_STORE_ID ?? "";
const CHANNEL_KEY = process.env.NEXT_PUBLIC_PORTONE_CHANNEL_KEY ?? "";
const PRODUCT_ID = "test-1000";

type Result = { ok: boolean; [k: string]: unknown } | null;

export default function PayTestClient() {
  const product = PRODUCTS[PRODUCT_ID];
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [method, setMethod] = useState<"CARD" | "KAKAOPAY" | "NAVERPAY" | "TOSSPAY">("CARD");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result>(null);

  async function verify(paymentId: string) {
    const res = await fetch("/api/payments/verify", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ paymentId }),
    });
    setResult(await res.json().catch(() => ({ ok: false, error: "응답 오류" })));
  }

  // 모바일은 결제창에서 이 페이지로 돌아오며 ?paymentId=&code= 가 붙는다.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const id = q.get("paymentId");
    if (!id) return;
    if (q.get("code")) setResult({ ok: false, error: q.get("message") ?? q.get("code") });
    else void verify(id);
  }, []);

  async function pay() {
    setBusy(true); setResult(null);
    const paymentId = `pay-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    try {
      const r = await PortOne.requestPayment({
        storeId: STORE_ID,
        channelKey: CHANNEL_KEY,
        paymentId,
        orderName: product.name,
        totalAmount: product.amount,
        currency: "KRW",
        // 이니시스 V2는 간편결제일 때 어떤 페이인지 꼭 지정해야 결제창이 뜸
        ...(method === "CARD"
          ? { payMethod: "CARD" as const }
          : { payMethod: "EASY_PAY" as const, easyPay: { easyPayProvider: method } }),
        customer: { fullName: form.name, email: form.email, phoneNumber: form.phone },
        customData: { productId: PRODUCT_ID },
        redirectUrl: `${window.location.origin}/pay-test`,
      });
      if (!r) setResult({ ok: false, error: "결제창이 닫혔어요" });
      else if (r.code) setResult({ ok: false, error: r.message ?? r.code });
      else await verify(r.paymentId);
    } catch (e) {
      setResult({ ok: false, error: String(e) });
    } finally {
      setBusy(false);
    }
  }

  const ready = STORE_ID && CHANNEL_KEY;
  const filled = form.name && /\S+@\S+/.test(form.email) && form.phone.replace(/\D/g, "").length >= 10;

  return (
    <main className="min-h-screen bg-[#F1ECE2] text-[#0A0B0E] px-5 py-16">
      <div className="max-w-md mx-auto">
        <h1 className="text-3xl font-bold">결제 테스트</h1>
        <p className="mt-2 text-[15px] text-[#0A0B0E]/65 break-keep">
          PortOne 테스트 채널로 {product.amount.toLocaleString()}원을 결제하고, 서버에서 금액을 다시 확인해요. 테스트 채널에서는 실제로 돈이 빠져나가지 않아요.
        </p>

        {!ready && (
          <p className="mt-6 rounded-lg bg-[#E8542E]/10 p-4 text-[14px] break-keep">
            아직 키가 없어요. <code>NEXT_PUBLIC_PORTONE_STORE_ID</code>, <code>NEXT_PUBLIC_PORTONE_CHANNEL_KEY</code>, <code>PORTONE_API_SECRET</code>을 넣어 주세요.
          </p>
        )}

        <div className="mt-8 flex flex-col gap-3">
          {([["name", "이름", "text"], ["email", "이메일", "email"], ["phone", "휴대폰 번호", "tel"]] as const).map(([k, label, type]) => (
            <label key={k} className="flex flex-col gap-1 text-[14px]">
              {label}
              <input type={type} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                className="h-12 rounded-lg border border-[#0A0B0E]/20 bg-white px-3 text-[16px]" />
            </label>
          ))}
          <div className="flex gap-2 mt-2">
            {([["CARD", "카드"], ["KAKAOPAY", "카카오페이"], ["NAVERPAY", "네이버페이"], ["TOSSPAY", "토스페이"]] as const).map(([m, label]) => (
              <button key={m} type="button" onClick={() => setMethod(m)}
                className={`h-11 flex-1 rounded-lg border text-[14px] ${method === m ? "border-[#0A0B0E] bg-[#0A0B0E] text-[#F1ECE2]" : "border-[#0A0B0E]/20"}`}>
                {label}
              </button>
            ))}
          </div>
          <button type="button" onClick={pay} disabled={!ready || !filled || busy}
            className="mt-2 h-12 rounded-lg bg-[#E8542E] text-white text-[16px] font-bold disabled:opacity-40">
            {busy ? "결제 중" : `${product.amount.toLocaleString()}원 결제하기`}
          </button>
        </div>

        {result && (
          <pre className={`mt-6 whitespace-pre-wrap rounded-lg p-4 text-[13px] ${result.ok ? "bg-green-100" : "bg-red-100"}`}>
            {JSON.stringify(result, null, 2)}
          </pre>
        )}

        <footer className="mt-16 pt-6 border-t border-[#0A0B0E]/15 text-[#0A0B0E]/60">
          <BusinessInfo />
        </footer>
      </div>
    </main>
  );
}
