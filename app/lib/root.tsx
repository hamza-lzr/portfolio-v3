import React from "react";
import localFont from "next/font/local";
import { GeistMono } from "geist/font/mono";
import "../globals.css";
import "../v3/v3.css";

// v3 display and text face: Archivo, with its width axis (62–125%) for the wide headings.
const archivo = localFont({
  src: "../fonts/Archivo-wdth-latin.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--font-archivo",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
});

/** The <html> shell shared by the English and French root layouts. */
export function RootShell({ lang, children }: { lang: "en" | "fr"; children: React.ReactNode }) {
  return (
    <html lang={lang} className={`${archivo.variable} ${GeistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
