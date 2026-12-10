import BusinessInfo from "@/components/BusinessInfo";

// 약관·환불정책 공통 틀. sections: [제목, 문단 또는 목록][]
export type LegalSection = [string, (string | string[])[]];

export default function LegalPage({ title, updated, intro, sections }: {
  title: string; updated: string; intro?: string; sections: LegalSection[];
}) {
  return (
    <main className="min-h-screen bg-bg text-fg px-6 py-24 md:px-24 selection:bg-fg selection:text-bg">
      <div className="max-w-3xl mx-auto">
        <header className="space-y-3 mb-12">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight break-keep">{title}</h1>
          <p className="text-muted">시행일 {updated}</p>
          {intro && <p className="text-muted leading-relaxed break-keep">{intro}</p>}
        </header>
        <div className="space-y-10 text-[16px] leading-relaxed text-muted">
          {sections.map(([h, body]) => (
            <section key={h} className="space-y-3">
              <h2 className="text-xl font-bold text-fg break-keep">{h}</h2>
              {body.map((b, i) => Array.isArray(b)
                ? <ul key={i} className="list-disc pl-5 space-y-1.5">{b.map((li) => <li key={li} className="break-keep">{li}</li>)}</ul>
                : <p key={i} className="break-keep">{b}</p>)}
            </section>
          ))}
        </div>
        <footer className="mt-20 pt-6 border-t border-border text-muted">
          <BusinessInfo />
        </footer>
      </div>
    </main>
  );
}
