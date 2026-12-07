import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { V3Home } from "../v3/V3Home";
import { ogImage } from "../lib/og";

const title = "Hamza Lazaar — Ingénieur logiciel | Java, React & SQL";
const description =
  "Hamza Lazaar, ingénieur logiciel à Casablanca. Java, React, Oracle SQL et logiciels des marchés financiers.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/fr", languages: { en: "/", fr: "/fr", "x-default": "/" } },
  openGraph: {
    title,
    description:
      "Projets Java et React, modernisation d’applications et expérience des applications financières et d’Oracle SQL.",
    url: "/fr",
    siteName: "Hamza Lazaar",
    locale: "fr_FR",
    alternateLocale: ["en_US"],
    type: "website",
    images: [ogImage],
  },
  twitter: { card: "summary_large_image", title, description, images: [ogImage.url] },
};

// English lives at / (and /en redirects there), so this route only serves /fr.
export function generateStaticParams() {
  return [{ lang: "fr" }];
}

export const dynamicParams = false;

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (lang !== "fr") notFound();
  return <V3Home lang="fr" />;
}
