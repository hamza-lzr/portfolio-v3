"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowDown, X } from "lucide-react";
import type { Language } from "../content";
import { rememberLanguage } from "../lib/language";
import { homePath } from "../lib/paths";
import { cvFiles } from "../ui";
import { sectionIds, v3Copy, type SectionId } from "./copy";

/** A printer's registration mark: grey and red copies that slide into register on hover. */
function RegistrationMark() {
  const mark = (
    <>
      <circle cx="9" cy="9" r="5" />
      <path d="M9 1.5v15M1.5 9h15" />
    </>
  );
  return (
    <svg className="v3-mark" viewBox="0 0 18 18" width="18" height="18" aria-hidden="true">
      <g className="v3-mark-grey">{mark}</g>
      <g className="v3-mark-red">{mark}</g>
    </svg>
  );
}

/**
 * The v3 header: a sticky graphite bar with a red ink line that fills as the page scrolls.
 * On the homepage it marks the section in view; on phones the sections open in a full-screen sheet.
 * `anchorBase` is "" on the homepage and the homepage path elsewhere, so section links lead back to it.
 */
export function V3Header({ lang, anchorBase, altHref }: { lang: Language; anchorBase: string; altHref: string }) {
  const t = v3Copy[lang].header;
  const cv = v3Copy[lang].contact;
  const other: Language = lang === "fr" ? "en" : "fr";
  const [active, setActive] = useState<SectionId | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const inkRef = useRef<HTMLSpanElement>(null);
  const sheetRef = useRef<HTMLDialogElement>(null);

  // Scroll-spy, homepage only: the section crossing the middle of the viewport is the current one.
  useEffect(() => {
    if (anchorBase) return;
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver(
      entries => {
        for (const e of entries) seen.set(e.target.id, e.isIntersecting);
        setActive(sectionIds.find(id => seen.get(id)) ?? null);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [anchorBase]);

  // The red ink dot sits under the current link and glides to the next one.
  useEffect(() => {
    const list = listRef.current, ink = inkRef.current;
    if (!list || !ink) return;
    const place = () => {
      const link = active ? list.querySelector<HTMLElement>(`[data-section="${active}"]`) : null;
      if (!link) {
        ink.style.opacity = "0";
        return;
      }
      ink.style.transform = `translateX(${link.offsetLeft + link.offsetWidth / 2 - 2.5}px)`;
      ink.style.opacity = "1";
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(list);
    return () => ro.disconnect();
  }, [active]);

  // The sheet is for narrow screens only: close it if the window grows past the breakpoint.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 901px)");
    const onChange = () => wide.matches && sheetRef.current?.close();
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, []);

  const closeSheet = () => sheetRef.current?.close();
  const href = (id: SectionId) => `${anchorBase}#${id}`;
  const brand = (
    <a className="v3-brand" href={homePath(lang)} aria-label={t.home}>
      <RegistrationMark />
      <span aria-hidden="true">Hamza Lazaar</span>
    </a>
  );
  const langLink = (
    <a className="v3-lang" href={altHref} hrefLang={other} lang={other} onClick={() => rememberLanguage(other)}>
      <span aria-hidden="true">{t.langShort}</span>
      <span className="v3-sr">{t.langLabel}</span>
    </a>
  );

  return (
    <>
      <a className="v3-skip" href="#content">{t.skip}</a>
      <header className="v3-head">
        <div className="v3-head-in">
          {brand}
          <nav className="v3-head-nav" aria-label="Sections">
            <ul ref={listRef}>
              {sectionIds.map(id => (
                <li key={id}>
                  <a href={href(id)} data-section={id} aria-current={active === id ? "location" : undefined}>
                    {t.sections[id]}
                  </a>
                </li>
              ))}
            </ul>
            <span className="v3-ink" ref={inkRef} aria-hidden="true" />
          </nav>
          <div className="v3-head-actions">
            {langLink}
            <a className="v3-head-cv" href={cvFiles[lang].java} download title={t.cvLabel}>
              {t.cv}
              <ArrowDown size={14} aria-hidden="true" />
              <span className="v3-sr">{t.cvLabel}</span>
            </a>
            <button
              type="button"
              className="v3-menu-btn"
              aria-haspopup="dialog"
              onClick={() => sheetRef.current?.showModal()}
            >
              <span className="v3-menu-icon" aria-hidden="true">
                <i />
                <i />
              </span>
              {t.menu}
            </button>
          </div>
        </div>
      </header>

      <dialog className="v3-sheet" ref={sheetRef} aria-label={t.menu} onClick={e => e.target === e.currentTarget && closeSheet()}>
        <div className="v3-sheet-top">
          {brand}
          <button type="button" className="v3-menu-btn" onClick={closeSheet}>
            <X size={16} aria-hidden="true" />
            {t.close}
          </button>
        </div>
        <nav aria-label="Sections">
          <ol className="v3-sheet-list">
            {sectionIds.map((id, i) => (
              <li key={id} style={{ "--i": i } as CSSProperties}>
                <a href={href(id)} onClick={closeSheet} aria-current={active === id ? "location" : undefined}>
                  <span className="v3-sheet-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                  {t.sections[id]}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="v3-sheet-foot">
          <a className="v3-cv" href={cvFiles[lang].java} download>
            <span>
              {cv.cvJava}
              <small>{cv.cvFormat}</small>
            </span>
            <ArrowDown size={18} aria-hidden="true" />
          </a>
          <a className="v3-cv" href={cvFiles[lang].consulting} download>
            <span>
              {cv.cvConsulting}
              <small>{cv.cvFormat}</small>
            </span>
            <ArrowDown size={18} aria-hidden="true" />
          </a>
          {langLink}
        </div>
      </dialog>
    </>
  );
}
