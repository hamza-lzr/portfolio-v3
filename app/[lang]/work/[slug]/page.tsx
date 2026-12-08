import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Language } from "../../../content";
import { studies, studySlugs, type StudySlug } from "../../../work-content";
import { ogImage } from "../../../lib/og";
import { V3Study } from "../../../v3/V3Study";

type Params = { lang: string; slug: string };
const languages: Language[] = ["en", "fr"];

function resolve({ lang, slug }: Params) {
  if (!languages.includes(lang as Language) || !studySlugs.includes(slug as StudySlug)) notFound();
  return { lang: lang as Language, slug: slug as StudySlug, study: studies[lang as Language][slug as StudySlug] };
}

export function generateStaticParams() {
  return languages.flatMap(lang => studySlugs.map(slug => ({ lang, slug })));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { study, slug, lang } = resolve(await params);
  const title = `${study.title} — Hamza Lazaar`;
  return {
    title,
    description: study.lead,
    alternates: { canonical: `/${lang}/work/${slug}`, languages: { en: `/en/work/${slug}`, fr: `/fr/work/${slug}` } },
    openGraph: {
      title,
      description: study.lead,
      url: `/${lang}/work/${slug}`,
      locale: lang === "fr" ? "fr_FR" : "en_US",
      siteName: "Hamza Lazaar",
      type: "article",
      images: [ogImage],
    },
    twitter: { card: "summary_large_image", title, description: study.lead, images: [ogImage.url] },
  };
}

export default async function WorkPage({ params }: { params: Promise<Params> }) {
  const { lang, slug } = resolve(await params);
  return <V3Study lang={lang} slug={slug} />;
}
