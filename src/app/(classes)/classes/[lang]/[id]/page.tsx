import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { classes } from "@/data/classes";
import type { Lang } from "@/lib/lang";
import ClassDetailClient from "./ClassDetailClient";

export const dynamicParams = false;
export function generateStaticParams() {
  return classes.filter((c) => c.start).map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; id: string }> }): Promise<Metadata> {
  const { lang, id } = await params;
  const c = classes.find((x) => x.id === id);
  if (!c) return {};
  const l = lang as Lang;
  return {
    title: `${c.title[l]} | ${l === "ko" ? "두레서울" : "Dureseoul"}`,
    description: c.summary?.[l],
    alternates: { canonical: `https://www.dureseoul.com/classes/${lang}/${id}` },
  };
}

export default async function ClassPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { lang, id } = await params;
  const c = classes.find((x) => x.id === id && x.start);
  if (!c) notFound();
  return <ClassDetailClient c={c} lang={lang as Lang} />;
}
