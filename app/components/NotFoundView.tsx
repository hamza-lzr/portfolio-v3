import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { contentEn } from "../content";
import { CommandPalette } from "./CommandPalette";
import { V3Footer } from "../v3/V3Footer";
import { HeroArt } from "./HeroArt";
import { Horizon } from "./Horizon";
import { V3Header } from "../v3/V3Header";

/**
 * Shown for any unknown URL. The language is unknown here, so the message is bilingual
 * and both homepages are one click away; the command menu helps find the intended page.
 */
export function NotFoundView() {
  return (
    <div id="top">
      <V3Header lang="en" anchorBase="/" altHref="/fr" />
      <main id="content" tabIndex={-1}>
        <section className="lost" aria-labelledby="lost-title">
          <HeroArt compact />
          <div className="shell lost-inner">
            <p className="lost-code">404</p>
            <h1 id="lost-title">This page drifted off the map.</h1>
            <p className="lost-text">The link may be old or mistyped. Search for what you were looking for, or head home.</p>
            <p className="lost-text" lang="fr">Cette page est introuvable. Utilisez la recherche ou revenez à l’accueil.</p>
            <div className="lost-actions">
              <Link className="btn btn-primary" href="/">
                <ArrowLeft size={15} aria-hidden="true" />
                Home
              </Link>
              <Link className="btn btn-ghost" href="/fr" hrefLang="fr" lang="fr">
                Accueil
              </Link>
            </div>
            <div className="hero-palette">
              <Horizon />
              <CommandPalette lang="en" anchorBase="/" altHref="/fr" variant="inline" />
            </div>
          </div>
        </section>
      </main>
      <V3Footer lang="en" content={contentEn} />
    </div>
  );
}
