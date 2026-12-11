"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import BusinessInfo from "@/components/BusinessInfo";
import { classes, type DureClass } from "@/data/classes";
import { Choices, EMAIL, Field, fontVars, inputCls } from "@/components/form";
import { alreadyHeld, getSrc, insertRow, isQa, markHeld, track } from "@/lib/track";
import type { Lang } from "@/lib/lang";

type Expect = "language" | "food_culture" | "friends" | "other";

const copy = {
  ko: {
    home: "두레서울",
    hostNav: "호스트 지원",
    title: "1월 클래스",
    emptyTitle: "첫 클래스를 준비하고 있어요",
    emptyLead: "두레서울은 서울에 사는 외국인이 자기 클래스를 여는 곳이에요. 지금은 첫 호스트를 찾고 있고, 첫 클래스는 1월에 열려요.",
    emptyCta: "호스트로 지원하기",
    lead: "서울 토박이 부부 Hoon & Cori가 송파에서 여는 소규모 요리 클래스예요. 날짜를 고르고 바로 카드로 결제할 수 있어요.",
    caption: (n: number) => `클래스 ${n}개 · 카드 결제`,
    placeholder: "예시",
    noPhoto: "사진 준비 중",
    when: "일시",
    where: "장소",
    language: "언어",
    price: "참가비",
    seats: "정원",
    seatsUnit: (n: number) => `최대 ${n}명`,
    won: (n: number) => `${n.toLocaleString("ko-KR")}원`,
    tbd: "미정",
    reserve: "자세히 보고 예약",
    sheetTitle: "자리 맡아두기",
    name: "이름",
    contact: "연락받을 곳",
    phone: "휴대폰",
    email: "이메일",
    phonePh: "010-1234-5678",
    emailPh: "name@example.com",
    contactHint: "확정 연락은 여기로 드려요.",
    party: "인원",
    partyUnit: (n: number) => `${n}명`,
    expect: "가장 기대되는 건? (선택)",
    expectOpts: [
      { id: "language", label: "외국어로 대화하기" },
      { id: "food_culture", label: "그 나라 음식·문화" },
      { id: "friends", label: "새로운 사람 만나기" },
      { id: "other", label: "기타" },
    ],
    heard: "어떻게 알고 오셨어요? (선택)",
    heardHint: "예: 친구, 인스타그램, 숙소",
    code: "할인 코드 (있으면)",
    errCode: "코드는 영문·숫자로만 적어 주세요.",
    privacy: "연락처는 이 클래스 안내에만 쓰고, 신청 기간이 끝나면 3개월 안에 지워요.",
    privacyLink: "개인정보처리방침",
    submit: "자리 맡아두기",
    sending: "보내는 중",
    close: "닫기",
    doneTitle: "자리 맡아뒀어요",
    doneLine: "확정·결제 안내는 개별 연락드려요.",
    errName: "이름을 적어 주세요.",
    errPhone: "휴대폰 번호를 확인해 주세요.",
    errEmail: "이메일 주소를 확인해 주세요.",
    errSave: "저장하지 못했어요. 잠시 뒤 다시 눌러 주세요.",
    errRate: "지금은 저장이 안 돼요. 1분 뒤 다시 눌러 주세요.",
    hostLink: "호스트 지원하기",
    footer: "주식회사 두레서울",
  },
  en: {
    home: "Dureseoul",
    hostNav: "Host",
    title: "January classes",
    emptyTitle: "Our first classes are on the way",
    emptyLead: "Dureseoul is where people from abroad who live in Seoul run their own classes. We're looking for our first hosts now, and the first classes open in January.",
    emptyCta: "Apply to host",
    lead: "Small cooking classes run by Hoon & Cori, a Seoul-born couple, in Songpa. Pick a date and pay by card right away.",
    caption: (n: number) => `${n} classes · pay by card`,
    placeholder: "Sample",
    noPhoto: "Photo coming",
    when: "When",
    where: "Where",
    language: "Language",
    price: "Price",
    seats: "Spots",
    seatsUnit: (n: number) => `Up to ${n}`,
    won: (n: number) => `₩${n.toLocaleString("en-US")}`,
    tbd: "TBA",
    reserve: "Details and booking",
    sheetTitle: "Hold a spot",
    name: "Name",
    contact: "How to reach you",
    phone: "Phone",
    email: "Email",
    phonePh: "+82 10 1234 5678",
    emailPh: "name@example.com",
    contactHint: "We'll confirm your spot here.",
    party: "People",
    partyUnit: (n: number) => `${n}`,
    expect: "What are you most looking forward to? (optional)",
    expectOpts: [
      { id: "language", label: "Speaking the language" },
      { id: "food_culture", label: "The food and culture" },
      { id: "friends", label: "Meeting new people" },
      { id: "other", label: "Something else" },
    ],
    heard: "How did you find us? (optional)",
    heardHint: "e.g. a friend, Instagram, your guesthouse",
    code: "Discount code (if you have one)",
    errCode: "Codes are letters and numbers only.",
    privacy: "We only use your contact for this class and delete it within 3 months after sign-ups close.",
    privacyLink: "Privacy policy",
    submit: "Hold my spot",
    sending: "Sending",
    close: "Close",
    doneTitle: "Your spot is held",
    doneLine: "We'll contact you directly to confirm and arrange payment.",
    errName: "Please enter your name.",
    errPhone: "Please check your phone number.",
    errEmail: "Please check your email address.",
    errSave: "That didn't save. Please try again in a moment.",
    errRate: "We can't save right now. Please try again in a minute.",
    hostLink: "Apply to host",
    footer: "Dureseoul Inc.",
  },
} as const;

const PHONE = /^\+?[0-9]{9,15}$/;

function normalizeContact(v: string) {
  const t = v.trim();
  return t.includes("@") ? t.toLowerCase() : t.replace(/[\s().-]/g, "");
}

// lang 은 서버가 정한다 (src/proxy.ts: ?lang= 또는 브라우저 언어)
export default function ClassesClient({ lang }: { lang: Lang }) {
  const [selectedClass, setSelectedClass] = useState<DureClass | null>(null);
  const t = copy[lang];
  const hostHref = `/host?lang=${lang}`;

  // 예전 호스트 광고 링크(#host)는 /host 로 보낸다. utm 은 그대로 넘긴다.
  useEffect(() => {
    if (window.location.hash === "#host") window.location.replace(hostHref + window.location.search.replace(/^\?/, "&"));
  }, [hostHref]);

  return (
    <main
      className={`${fontVars} min-h-screen bg-[#F1ECE2] text-[#0A0B0E] [font-family:var(--f-kr),system-ui,sans-serif]`}
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 pb-16">
        <header className="flex items-center justify-between py-5">
          <Link href="/" className={`${lang === "ko" ? "font-bold" : "[font-family:var(--f-disp)]"} text-[18px] tracking-tight`}>
            {t.home}
          </Link>
          <a href={hostHref} className="min-h-[44px] inline-flex items-center px-1 text-[14px] text-[#0A0B0E]/70 hover:text-[#0A0B0E] underline underline-offset-4 decoration-[#0A0B0E]/25">
            {t.hostNav}
          </a>
        </header>

        {classes.length === 0 ? (
        <section className="pt-4 pb-8 sm:pt-10 sm:pb-12 border-t border-[#0A0B0E]/15">
          <h1 className="text-[30px] sm:text-[44px] font-bold leading-[1.15] tracking-[-0.02em] break-keep">{t.emptyTitle}</h1>
          <p className="mt-4 text-[15px] sm:text-[17px] leading-[1.7] text-[#0A0B0E]/70 break-keep max-w-[34em]">{t.emptyLead}</p>
          <a href={hostHref} className="mt-6 inline-flex items-center min-h-[48px] px-5 rounded-[6px] bg-[#E8542E] text-white font-bold text-[15px] hover:bg-[#d84a25] transition-colors">
            {t.emptyCta}
          </a>
        </section>
        ) : (<>
        <section className="pt-4 pb-8 sm:pt-10 sm:pb-12 border-t border-[#0A0B0E]/15">
          <h1 className="text-[30px] sm:text-[44px] font-bold leading-[1.15] tracking-[-0.02em] break-keep">{t.title}</h1>
          <p className="mt-4 text-[15px] sm:text-[17px] leading-[1.7] text-[#0A0B0E]/70 break-keep max-w-[34em]">{t.lead}</p>
          <p className="mt-3 [font-family:var(--f-mono)] text-[12px] text-[#0A0B0E]/55">{t.caption(classes.length)}</p>
        </section>

        <ul className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {classes.map((c) => (
            <ClassCard key={c.id} c={c} lang={lang} onReserve={() => {
              track("reserve_click", { classId: c.id, lang });
              setSelectedClass(c);
            }} />
          ))}
        </ul>
        </>)}

        <footer className="mt-14 pt-6 border-t border-[#0A0B0E]/15 flex flex-col gap-4 text-[13px] text-[#0A0B0E]/60">
          <a href={hostHref} className="self-start inline-flex items-center underline underline-offset-4 decoration-[#0A0B0E]/30 hover:text-[#0A0B0E] min-h-[44px]">
            {t.hostLink}
          </a>
          <BusinessInfo />
        </footer>
      </div>

      {selectedClass && <ReserveSheet c={selectedClass} lang={lang} onClose={() => setSelectedClass(null)} />}
    </main>
  );
}

function ClassCard({ c, lang, onReserve }: { c: DureClass; lang: Lang; onReserve: () => void }) {
  const t = copy[lang];
  const ref = useRef<HTMLLIElement>(null);

  // 카드가 화면에 절반 이상 보이면 class_view 한 번
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          track("class_view", { classId: c.id, lang });
          io.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c.id]);

  const row = (label: string, value: string) => (
    <div className="flex gap-3 py-2 border-t border-[#0A0B0E]/10 text-[14px]">
      <dt className="w-12 shrink-0 [font-family:var(--f-mono)] text-[12px] leading-[1.9] text-[#0A0B0E]/55">{label}</dt>
      <dd className="min-w-0 break-keep">{value}</dd>
    </div>
  );

  return (
    <li ref={ref} className="bg-[#FBF8F2] border border-[#0A0B0E]/12 rounded-[6px] overflow-hidden flex flex-col">
      <div className="relative aspect-[4/3] bg-[#E6E0D3]">
        {c.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={c.photo} alt={c.host[lang]} className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="absolute inset-3 border border-dashed border-[#0A0B0E]/25 rounded-[4px] grid place-items-center [font-family:var(--f-mono)] text-[12px] text-[#0A0B0E]/45">
            {t.noPhoto}
          </div>
        )}
        {c.placeholder && (
          <span className="absolute left-3 top-3 bg-[#0A0B0E] text-[#F1ECE2] [font-family:var(--f-mono)] text-[11px] px-2 py-[3px] rounded-[3px]">
            {t.placeholder}
          </span>
        )}
      </div>
      <div className="p-4 sm:p-5 flex flex-col flex-1">
        <p className="text-[14px] text-[#0A0B0E]/70">
          <span className="font-bold text-[#0A0B0E]">{c.host[lang]}</span>
          <span className="mx-1.5 text-[#0A0B0E]/30">·</span>
          {c.origin[lang]}
        </p>
        <h2 className="mt-2 text-[19px] font-bold leading-[1.35] tracking-[-0.01em] break-keep">{c.title[lang]}</h2>
        <dl className="mt-4 mb-5">
          {row(t.when, c.date[lang])}
          {row(t.where, c.place[lang])}
          {row(t.language, c.language[lang])}
          {row(t.price, c.price != null ? t.won(c.price) : t.tbd)}
          {row(t.seats, c.capacity != null ? t.seatsUnit(c.capacity) : t.tbd)}
        </dl>
        {c.start ? (
          <Link
            href={`/classes/${lang}/${c.id}`}
            onClick={() => track("reserve_click", { classId: c.id, lang })}
            className="mt-auto min-h-[48px] grid place-items-center rounded-[6px] bg-[#E8542E] text-white font-bold text-[15px] active:translate-y-px hover:bg-[#d84a25] transition-colors"
          >
            {t.reserve}
          </Link>
        ) : (
          <button
            type="button"
            onClick={onReserve}
            className="mt-auto min-h-[48px] rounded-[6px] bg-[#E8542E] text-white font-bold text-[15px] active:translate-y-px hover:bg-[#d84a25] transition-colors"
          >
            {t.reserve}
          </button>
        )}
      </div>
    </li>
  );
}

function ReserveSheet({ c, lang, onClose }: { c: DureClass; lang: Lang; onClose: () => void }) {
  const t = copy[lang];
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [mode, setMode] = useState<"phone" | "email">(lang === "ko" ? "phone" : "email");
  const [party, setParty] = useState(1);
  const [heard, setHeard] = useState("");
  const [expect, setExpect] = useState<Expect | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  // 광고 링크에 ?code= 가 붙어 오면 미리 채운다
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("code");
    if (q) setCode(q.toUpperCase().slice(0, 20));
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const n = name.trim();
    const ct = normalizeContact(contact);
    if (!n) return setErr(t.errName);
    if (mode === "phone" && !PHONE.test(ct)) return setErr(t.errPhone);
    if (mode === "email" && (ct.length > 80 || !EMAIL.test(ct))) return setErr(t.errEmail);
    const pc = code.trim().toUpperCase();
    if (pc && !/^[A-Z0-9-]{2,20}$/.test(pc)) return setErr(t.errCode);
    setErr("");
    setBusy(true);
    const heldBefore = alreadyHeld(c.id);
    const src = getSrc();
    const res = await insertRow("class_waitlist", {
      class_id: c.id,
      name: n.slice(0, 40),
      contact: ct,
      party_size: party,
      heard_from: heard.trim().slice(0, 100) || null,
      expect,
      ...(pc ? { promo_code: pc } : {}),
      ...(src ? { src } : {}),
      ...(isQa() ? { qa: true } : {}),
      lang,
    });
    setBusy(false);
    if (!res.ok) return setErr(res.rateLimited ? t.errRate : t.errSave);
    // 같은 브라우저에서 같은 클래스를 다시 맡으면 DB가 무시하므로 이벤트도 한 번만 센다
    if (!heldBefore) track("reserve_submit", { classId: c.id, lang });
    markHeld(c.id);
    setDone(true);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
      <button type="button" aria-label={t.close} onClick={onClose} className="absolute inset-0 bg-[#0A0B0E]/45" />
      <div className="relative w-full sm:max-w-md max-h-[92vh] overflow-y-auto bg-[#F1ECE2] rounded-t-[12px] sm:rounded-[10px] px-4 sm:px-6 pt-5 pb-[max(20px,env(safe-area-inset-bottom))]">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 id="sheet-title" className="text-[20px] font-bold">{done ? t.doneTitle : t.sheetTitle}</h2>
            <p className="mt-1 text-[14px] text-[#0A0B0E]/65 break-keep">{c.title[lang]} · {c.date[lang]}</p>
          </div>
          <button type="button" onClick={onClose} className="shrink-0 min-h-[44px] px-2 [font-family:var(--f-mono)] text-[12px] text-[#0A0B0E]/60 underline underline-offset-2">
            {t.close}
          </button>
        </div>

        {done ? (
          <p className="mt-6 mb-4 text-[16px] leading-[1.7]">{t.doneLine}</p>
        ) : (
          <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
            <Field label={t.name}>
              <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} maxLength={40} autoComplete="name" required />
            </Field>
            <fieldset>
              <legend className="block text-[13px] font-medium mb-1.5">{t.contact}</legend>
              <div className="grid grid-cols-2 gap-2 mb-2">
                {(["phone", "email"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setMode(m);
                      setContact("");
                      setErr("");
                    }}
                    aria-pressed={mode === m}
                    className={`min-h-[40px] rounded-[6px] border text-[14px] ${mode === m ? "bg-[#0A0B0E] text-[#F1ECE2] border-[#0A0B0E]" : "bg-white border-[#0A0B0E]/20"}`}
                  >
                    {t[m]}
                  </button>
                ))}
              </div>
              <input
                key={mode}
                className={inputCls}
                aria-label={t[mode]}
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                maxLength={80}
                type={mode === "phone" ? "tel" : "email"}
                inputMode={mode === "phone" ? "tel" : "email"}
                autoComplete={mode === "phone" ? "tel" : "email"}
                placeholder={mode === "phone" ? t.phonePh : t.emailPh}
                autoCapitalize="none"
                spellCheck={false}
                required
              />
              <span className="block mt-1 text-[12px] text-[#0A0B0E]/50">{t.contactHint}</span>
            </fieldset>
            <fieldset>
              <legend className="block text-[13px] font-medium mb-1.5">{t.party}</legend>
              <div className="grid grid-cols-2 gap-2">
                {[1, 2].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setParty(n)}
                    aria-pressed={party === n}
                    className={`min-h-[48px] rounded-[6px] border text-[15px] font-medium ${party === n ? "bg-[#0A0B0E] text-[#F1ECE2] border-[#0A0B0E]" : "bg-white border-[#0A0B0E]/20"}`}
                  >
                    {t.partyUnit(n)}
                  </button>
                ))}
              </div>
            </fieldset>
            <Choices legend={t.expect} options={t.expectOpts} value={expect ? [expect] : []} onChange={(v) => setExpect((cur) => (cur === v ? null : (v as Expect)))} />
            <Field label={t.heard}>
              <input className={inputCls} value={heard} onChange={(e) => setHeard(e.target.value)} maxLength={100} placeholder={t.heardHint} />
            </Field>
            <Field label={t.code}>
              <input className={inputCls} value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={20} autoCapitalize="characters" autoComplete="off" spellCheck={false} />
            </Field>
            <p className="text-[12px] leading-[1.6] text-[#0A0B0E]/55 break-keep">
              {t.privacy}{" "}
              <Link href="/privacy#class-waitlist" className="underline underline-offset-2">{t.privacyLink}</Link>
            </p>
            {err && <p role="alert" className="text-[13px] text-[#B83A1A]">{err}</p>}
            <button type="submit" disabled={busy} className="w-full min-h-[52px] rounded-[6px] bg-[#E8542E] text-white font-bold text-[16px] disabled:opacity-60">
              {busy ? t.sending : t.submit}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
