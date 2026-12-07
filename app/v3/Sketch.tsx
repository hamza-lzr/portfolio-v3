"use client";

import { useEffect, useRef } from "react";
import type { Language } from "../content";
import type { SketchName } from "./sketches";

/**
 * Mounts one p5 sketch (instance mode) in a box that fills its positioned parent.
 * p5 loads on demand, the sketch pauses off screen, and it is rebuilt when its box changes size.
 */
export function Sketch({ name, lang, className = "v3-host" }: { name: SketchName; lang: Language; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    let instance: import("p5") | null = null;
    let cancelled = false;
    let visible = false;
    let size = { w: 0, h: 0 };
    let timer = 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const start = async () => {
      const [{ default: P5 }, { sketches }] = await Promise.all([import("p5"), import("./sketches"), document.fonts.ready]);
      if (cancelled) return;
      instance?.remove();
      size = { w: host.clientWidth, h: host.clientHeight };
      if (!size.w || !size.h) return;
      const css = getComputedStyle(document.documentElement);
      const env = {
        reduce,
        lang,
        sans: css.getPropertyValue("--v3-sans").trim() || "sans-serif",
        mono: css.getPropertyValue("--font-mono").trim() || "monospace",
      };
      instance = new P5(p => sketches[name](p, host, env), host);
      if (!visible && !reduce) instance.noLoop();
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (!instance || reduce) return;
        if (visible) instance.loop();
        else instance.noLoop();
      },
      { rootMargin: "120px" },
    );
    const ro = new ResizeObserver(() => {
      const w = host.clientWidth, h = host.clientHeight;
      if (Math.abs(w - size.w) < 8 && Math.abs(h - size.h) < 40) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(start, 200);
    });

    io.observe(host);
    ro.observe(host);
    start();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      io.disconnect();
      ro.disconnect();
      instance?.remove();
    };
  }, [name, lang]);

  return <div ref={ref} className={className} aria-hidden="true" />;
}
