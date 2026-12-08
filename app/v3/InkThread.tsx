"use client";

import { useEffect, useRef } from "react";

/**
 * The ink thread: a thin stream of grey dots running down the left margin of the page. When a plate
 * prints (the `v3:print` event from sketches.ts) the thread feeds it a spurt of ink, and at the contact
 * section its dots gather into a red signature. Wide screens only, and never under reduced motion.
 */
export function InkThread({ name }: { name: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const wide = window.matchMedia("(min-width: 1100px) and (hover: hover)");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const g = canvas.getContext("2d");
    if (!g) return;

    type Dot = { x: number; y: number; vx: number; vy: number; r: number; a: number; mode: 0 | 1 | 2; tx?: number; ty?: number; k?: number };
    let dots: Dot[] = [], raf = 0, W = 0, H = 0, d = 1, margin = 0, sign: [number, number][] = [], signed = false, frame = 0;
    const content = () => document.querySelector<HTMLElement>("#projects .v3-in");
    const contact = () => document.getElementById("contact");

    const size = () => {
      d = Math.min(2, window.devicePixelRatio || 1);
      W = innerWidth;
      H = innerHeight;
      canvas.width = W * d;
      canvas.height = H * d;
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      margin = content()?.getBoundingClientRect().left ?? 0;
    };

    /** Points of the name, slanted like a signature, relative to the contact section's bottom right. */
    const signature = () => {
      const font = getComputedStyle(document.documentElement).getPropertyValue("--v3-sans").trim() || "sans-serif";
      const s = 84, off = document.createElement("canvas");
      off.width = s * 9;
      off.height = s * 2;
      const o = off.getContext("2d")!;
      o.setTransform(1, 0, -0.28, 1, s * 0.5, 0);
      o.font = `600 ${s}px ${font}`;
      o.fillText(name, 0, s * 1.1);
      const w = Math.min(off.width, o.measureText(name).width + s);
      // A swash under the name, the way a pen leaves the page.
      o.setTransform(1, 0, 0, 1, 0, 0);
      o.lineWidth = 4;
      o.beginPath();
      for (let x = s * 0.4; x < w; x += 4) o.lineTo(x, s * 1.4 + Math.sin((x / w) * Math.PI * 2.2) * 8 - (x / w) * 14);
      o.stroke();
      const px = o.getImageData(0, 0, off.width, off.height).data, pts: [number, number][] = [];
      for (let y = 0; y < off.height; y += 4) for (let x = 0; x < off.width; x += 4) if (px[(y * off.width + x) * 4 + 3] > 140) pts.push([x - w, y - off.height]);
      return pts;
    };

    const spawn = (y = -6): Dot => ({ x: margin / 2 + (Math.random() - 0.5) * 3, y, vx: 0, vy: 0.5 + Math.random() * 0.9, r: 1 + Math.random() * 1.1, a: 0.25 + Math.random() * 0.4, mode: 0 });

    const feed = (e: Event) => {
      const r = (e as CustomEvent<DOMRect>).detail;
      if (!r || margin < 48) return;
      const y = r.top + r.height * 0.5;
      for (let i = 0; i < 34; i++) dots.push({ x: margin / 2, y: y + (Math.random() - 0.5) * 60, vx: 0, vy: 0, r: 1.3, a: 0.7, mode: 1, tx: r.left + 4, ty: y + (Math.random() - 0.5) * r.height * 0.6, k: 0.02 + Math.random() * 0.03 });
    };

    const draw = () => {
      raf = requestAnimationFrame(draw);
      frame++;
      g.setTransform(d, 0, 0, d, 0, 0);
      g.clearRect(0, 0, W, H);
      if (margin >= 48 && frame % 3 === 0 && dots.length < 260) dots.push(spawn());
      const c = contact()?.getBoundingClientRect();
      if (c && !signed && c.top < H * 0.6 && margin >= 48) {
        signed = true;
        sign = signature();
        for (let i = 0; i < sign.length; i += 1) {
          const [sx, sy] = sign[i];
          dots.push({ x: margin / 2, y: H * (0.2 + Math.random() * 0.6), vx: 0, vy: 0, r: 1.6, a: 0, mode: 2, tx: sx, ty: sy, k: 0.03 + Math.random() * 0.04 });
        }
      }
      const ax = c ? c.right - 72 : 0, ay = c ? c.bottom - 64 : 0;
      for (const q of dots) {
        if (q.mode === 0) {
          q.y += q.vy;
          q.x += Math.sin((q.y + frame) * 0.02) * 0.15;
          g.fillStyle = `rgba(185,189,198,${q.a})`;
        } else if (q.mode === 1) {
          q.x += (q.tx! - q.x) * q.k!;
          q.y += (q.ty! - q.y) * q.k!;
          if (Math.abs(q.tx! - q.x) < 2) q.a -= 0.08;
          g.fillStyle = `rgba(185,189,198,${Math.max(0, q.a)})`;
        } else {
          const tx = ax + q.tx!, ty = ay + q.ty!;
          q.x += (tx - q.x) * q.k!;
          q.y += (ty - q.y) * q.k!;
          q.a = Math.min(0.95, q.a + 0.02);
          g.fillStyle = `rgba(255,59,48,${q.a})`;
        }
        if (q.y < -8 || q.y > H + 8) continue;
        g.beginPath();
        g.arc(q.x, q.y, q.r, 0, Math.PI * 2);
        g.fill();
      }
      dots = dots.filter(q => (q.mode === 0 ? q.y < H + 6 : q.mode === 1 ? q.a > 0 : true));
    };

    const run = () => {
      cancelAnimationFrame(raf);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, canvas.width, canvas.height);
      if (!wide.matches || still.matches) {
        canvas.hidden = true;
        return;
      }
      canvas.hidden = false;
      size();
      dots = [];
      for (let y = 0; y < H; y += 9) dots.push(spawn(y));
      signed = false;
      raf = requestAnimationFrame(draw);
    };

    const ac = new AbortController();
    window.addEventListener("v3:print", feed, { signal: ac.signal });
    window.addEventListener("resize", () => { if (wide.matches) size(); else run(); }, { signal: ac.signal });
    wide.addEventListener("change", run, { signal: ac.signal });
    still.addEventListener("change", run, { signal: ac.signal });
    document.fonts.ready.then(run);
    return () => {
      ac.abort();
      cancelAnimationFrame(raf);
    };
  }, [name]);

  return <canvas ref={ref} className="v3-thread" aria-hidden="true" hidden />;
}
