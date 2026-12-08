import type P5 from "p5";
import type { Language } from "../content";
import { TIMELINE_END, plateAnchor, v3Copy } from "./copy";

/**
 * The v3 generative plates, printed in two inks on graphite. Red is kept for my own contribution
 * (my workflows, my reports, my features, my time at work); everything around it (the market, legacy code,
 * other modules, other people, the visitor's own clicks) prints in grey or paper white.
 * Each sketch reads its size from its host and is paused by <Sketch> when off screen.
 */
export interface SketchEnv {
  reduce: boolean;
  lang: Language;
  sans: string;
  mono: string;
}
type Sketch = (p: P5, host: HTMLElement, env: SketchEnv) => void;

const INK = { bg: "#0e0e10", plate: "#131315", paper: "#ececec", grey: "#b9bdc6", red: "#ff3b30", muted: "#9c9ea4" };
const dpr = () => Math.min(2, window.devicePixelRatio || 1);
const ctx = (p: P5) => p.drawingContext as CanvasRenderingContext2D;
const inside = (p: P5) => p.mouseX > 0 && p.mouseY > 0 && p.mouseX < p.width && p.mouseY < p.height;

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const easeOut = (u: number) => 1 - Math.pow(1 - clamp(u), 3);
/** Touch-first devices read "Tap" where pointers read "Click". */
const touchFirst = () => window.matchMedia("(hover: none)").matches;

/** Paper grain, a little larger than the plate so it can shift every frame and feel printed, not pasted on. */
function grainFor(p: P5, w: number, h: number, amount = 8) {
  const g = p.createGraphics(w + 64, h + 64);
  g.pixelDensity(1);
  g.noStroke();
  for (let i = 0; i < ((w + 64) * (h + 64)) / 70; i++) {
    g.fill(255, p.random(0.3, 1) * amount);
    g.rect(p.random(w + 64), p.random(h + 64), 1, 1);
  }
  return g;
}

function drawGrain(p: P5, g: P5.Graphics, env: SketchEnv) {
  const f = env.reduce ? 0 : p.frameCount;
  p.image(g, -((f * 37) % 64), -((f * 53) % 64));
}

/** Frame timing per sketch: the ink spread switches itself off on machines that cannot keep up. */
const budget = new WeakMap<P5, { sum: number; n: number; off: boolean }>();

/** Ink spread: a soft, screened copy of the frame laid over itself, like ink soaking into the paper. */
function bleed(p: P5, amount = 0.2, radius = 1.6) {
  const g = ctx(p);
  if (!("filter" in g)) return;
  const b = budget.get(p) ?? { sum: 0, n: 0, off: false };
  budget.set(p, b);
  if (b.off) return;
  // Skip the first frames (and the long gap after a pause), then judge the average of the next 90.
  if (p.frameCount > 10 && p.deltaTime < 200 && b.n < 90) {
    b.sum += p.deltaTime;
    if (++b.n === 90 && b.sum / b.n > 24) b.off = true;
  }
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.filter = `blur(${radius * p.pixelDensity()}px)`;
  g.globalCompositeOperation = "screen";
  g.globalAlpha = amount;
  g.drawImage(g.canvas, 0, 0);
  g.restore();
}

/**
 * Prints a plate the first time it scrolls into view: a grey pass rolls across the paper, then the two-ink
 * pass follows off register and settles into place. Until then the plate is blank paper.
 * Returns a function to call at the very end of draw().
 */
function press(p: P5, host: HTMLElement, env: SketchEnv, paper: string) {
  let start = env.reduce ? -1 : 0;
  let buf: HTMLCanvasElement | null = null;
  const duration = 1700;
  return () => {
    if (start < 0) return;
    const g = ctx(p), c = g.canvas, w = c.width, h = c.height, d = p.pixelDensity();
    if (start === 0) {
      const r = host.getBoundingClientRect();
      if (r.top < innerHeight * 0.8 && r.bottom > innerHeight * 0.1) {
        start = performance.now();
        // The ink thread (InkThread.tsx) feeds the plate as it prints.
        window.dispatchEvent(new CustomEvent("v3:print", { detail: r }));
      } else {
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.fillStyle = paper;
        g.fillRect(0, 0, w, h);
        g.restore();
        return;
      }
    }
    const t = (performance.now() - start) / duration;
    if (t >= 1) {
      start = -1;
      return;
    }
    if (!buf || buf.width !== w || buf.height !== h) {
      buf = document.createElement("canvas");
      buf.width = w;
      buf.height = h;
    }
    const b = buf.getContext("2d")!;
    b.clearRect(0, 0, w, h);
    b.drawImage(c, 0, 0);
    const grey = easeOut(t / 0.5), inks = easeOut((t - 0.28) / 0.72);
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = paper;
    g.fillRect(0, 0, w, h);
    g.save();
    g.beginPath();
    g.rect(0, 0, w * grey, h);
    g.clip();
    if ("filter" in g) g.filter = "grayscale(1) brightness(1.1)";
    g.globalAlpha = 0.9;
    g.drawImage(buf, 0, 0);
    g.restore();
    if (inks > 0) {
      const off = (1 - inks) * 12 * d;
      g.save();
      g.beginPath();
      g.rect(0, 0, w * inks, h);
      g.clip();
      g.globalAlpha = Math.min(1, inks * 1.5);
      g.drawImage(buf, off, off * 0.5);
      g.restore();
    }
    // The two rollers: grey for the first pass, paper white for the ink pass.
    g.fillStyle = `rgba(185,189,198,${0.45 * (1 - grey)})`;
    g.fillRect(w * grey - d, 0, d, h);
    if (inks > 0) {
      g.fillStyle = `rgba(236,236,236,${0.8 * (1 - inks)})`;
      g.fillRect(w * inks - d, 0, d, h);
    }
    g.restore();
  };
}

/** The small instruction printed in a plate's corner; hidden when motion is reduced (the plate is still). */
function hint(p: P5, env: SketchEnv, s: string, x: number, y: number, align: "left" | "center" | "right" = "right") {
  if (env.reduce) return;
  p.noStroke();
  p.fill(236, 236, 236, 170);
  const w = (p.textFont(env.sans), p.textSize(13), p.textWidth(s));
  const dotX = align === "right" ? x - w - 10 : align === "center" ? x - w / 2 - 10 : x;
  p.circle(dotX, y - 4.5, 5);
  label(p, env, s, align === "left" ? x + 10 : x, y, align);
}

function label(p: P5, env: SketchEnv, s: string, x: number, y: number, align: "left" | "center" | "right" = "left") {
  p.noStroke();
  p.fill(INK.muted);
  p.textFont(env.sans);
  p.textSize(13);
  p.textAlign(align === "left" ? p.LEFT : align === "right" ? p.RIGHT : p.CENTER, p.BASELINE);
  p.text(s, x, y);
}

/** A still (reduced-motion) sketch redraws when V3Links changes what its text points at. */
function redrawOn(p: P5, el: HTMLElement | null, env: SketchEnv) {
  if (!el || !env.reduce) return;
  const ac = new AbortController(), remove = p.remove.bind(p);
  el.addEventListener("v3:focus", () => p.redraw(), { signal: ac.signal });
  p.remove = () => {
    ac.abort();
    remove();
  };
}

type Focus = { key: string; label: string; u: number };

/**
 * The part of the plate its text points at: V3Links sets data-focus on the plate when a proof point or
 * chip is hovered, focused or pinned. Eased in and out; a still (reduced-motion) plate redraws on change.
 */
function focusOf(p: P5, host: HTMLElement, env: SketchEnv) {
  const plate = host.closest<HTMLElement>("[data-plate]");
  const st: Focus = { key: "", label: "", u: 0 };
  redrawOn(p, plate, env);
  return () => {
    const k = plate?.dataset.focus ?? "";
    if (k) {
      st.key = k;
      st.label = plate!.dataset.focusLabel ?? "";
    }
    st.u = env.reduce ? (k ? 1 : 0) : st.u + ((k ? 1 : 0) - st.u) * 0.16;
    if (!k && st.u < 0.01) st.key = "";
    return st;
  };
}

/** How much a key is in focus (0..1). */
const focusW = (f: Focus, ...keys: string[]) => (keys.includes(f.key) ? f.u : 0);

/** Red crop marks close in around the part of the plate the text points at, labelled with that text. */
function callout(p: P5, env: SketchEnv, f: Focus, keys: string[], rects: [number, number, number, number][]) {
  const u = focusW(f, ...keys);
  if (u < 0.02 || !rects.length) return;
  const m = (1 - easeOut(u)) * 10, a = 255 * u;
  p.push();
  p.noFill();
  p.stroke(255, 59, 48, a);
  p.strokeWeight(1.5);
  for (const [x, y, w, h] of rects) {
    const x0 = x - m, y0 = y - m, x1 = x + w + m, y1 = y + h + m, L = Math.min(12, w / 3, h / 3);
    p.line(x0, y0, x0 + L, y0); p.line(x0, y0, x0, y0 + L);
    p.line(x1, y0, x1 - L, y0); p.line(x1, y0, x1, y0 + L);
    p.line(x0, y1, x0 + L, y1); p.line(x0, y1, x0, y1 - L);
    p.line(x1, y1, x1 - L, y1); p.line(x1, y1, x1, y1 - L);
  }
  const [x, y, , h] = rects[0];
  p.textFont(env.mono);
  p.textSize(11);
  const tw = p.textWidth(f.label), lx = clamp(x, 8, p.width - tw - 16), ly = y - 12 > 14 ? y - 12 : Math.min(p.height - 8, y + h + 20);
  p.noStroke();
  p.fill(19, 19, 21, 255 * u);
  p.rect(lx - 6, ly - 13, tw + 12, 19);
  p.fill(236, 236, 236, a);
  p.textAlign(p.LEFT, p.BASELINE);
  p.text(f.label, lx, ly);
  p.pop();
}

function setup(p: P5, host: HTMLElement, env: SketchEnv) {
  const w = host.clientWidth, h = host.clientHeight;
  p.createCanvas(w, h);
  p.pixelDensity(dpr());
  if (env.reduce) p.noLoop();
  return { W: w, H: h };
}

/*
 * HERO: the name in two ink passes (grey, then red) over a printed candle tape.
 * Scrolling away pours the name into the tape, so it becomes market data; scrolling back rebuilds it.
 * Fast scrolling pulls the red pass off register.
 */
const hero: Sketch = (p, host, env) => {
  type Dot = { x: number; y: number; tx: number; ty: number; vx: number; vy: number; red: boolean; delay: number; u: number; j: number; a?: number; stray?: boolean };
  let W = 0, H = 0, dot = 4, cw = 9, t = 0, price = 0, nameBottom = 0, lastY = 0, vel = 0;
  let pts: Dot[] = [];
  const candles: { o: number; c: number; h: number; l: number }[] = [];
  let grain: P5.Graphics, nameTop = 0, nameH = 0, tape = { y: 0, h: 0 };
  const section = host.closest("section") as HTMLElement;

  const next = () => {
    const o = price, c = o * 0.96 + (p.noise(t * 0.05) - 0.5) * 3 + p.randomGaussian() * 0.9;
    candles.push({ o, c, h: Math.max(o, c) + Math.abs(p.randomGaussian()) * 0.6, l: Math.min(o, c) - Math.abs(p.randomGaussian()) * 0.6 });
    price = c;
    t++;
  };

  p.setup = () => {
    ({ W, H } = setup(p, host, env));
    const box = host.getBoundingClientRect();
    const tapeEl = section.querySelector<HTMLElement>("[data-slot=tape]")!.getBoundingClientRect();
    tape = { y: tapeEl.top - box.top, h: tapeEl.height };
    // Print the name exactly where the HTML heading sits, so the particles replace it in place.
    const off = document.createElement("canvas");
    off.width = W;
    off.height = H;
    const g = off.getContext("2d")!;
    g.fillStyle = "#000";
    let size = 0;
    nameTop = Infinity;
    nameBottom = 0;
    for (const line of section.querySelectorAll<HTMLElement>("[data-name-line]")) {
      const r = line.getBoundingClientRect(), cs = getComputedStyle(line);
      size = parseFloat(cs.fontSize);
      g.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      g.textBaseline = "alphabetic";
      if ("letterSpacing" in g) (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
      const m = g.measureText(line.textContent ?? "");
      const asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent;
      const lh = parseFloat(cs.lineHeight) || size;
      const baseline = r.top - box.top + (lh - (asc + desc)) / 2 + asc;
      g.fillText(line.textContent ?? "", r.left - box.left, baseline);
      nameTop = Math.min(nameTop, r.top - box.top);
      nameBottom = Math.max(nameBottom, r.bottom - box.top);
    }
    nameH = nameBottom - nameTop;
    dot = Math.max(2.4, Math.min(5, size / 42));
    const data = g.getImageData(0, 0, W, H).data, step = Math.max(3, Math.round(size / 36)), cand: [number, number][] = [];
    for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (data[(y * W + x) * 4 + 3] > 128) cand.push([x, y]);
    p.shuffle(cand, true);
    pts = cand.slice(0, W < 640 ? 1500 : 3400).map(([x, y], i) => {
      const red = i % 2 === 0, tx = x + (red ? 2.5 : 0), ty = y + (red ? 1.5 : 0);
      const u = p.random(), j = p.random(-3, 3);
      return env.reduce
        ? { x: tx, y: ty, tx, ty, vx: 0, vy: 0, red, delay: 0, u, j }
        : { x: tx - 14, y: ty + p.random(-4, 4), tx, ty, vx: 0, vy: 0, red, delay: (tx / W) * 55 + (red ? 40 : 0), u, j };
    });
    const skyTop = Math.max(0, nameTop - nameH * 1.6);
    for (let i = 0; i < (W < 640 ? 50 : 120); i++) {
      const x = p.random(W), y = p.random(skyTop, nameTop + nameH * 0.6);
      pts.push({ x, y, tx: x, ty: y, vx: 0, vy: 0, red: i % 2 === 0, delay: 0, u: p.random(), j: p.random(-3, 3), stray: true });
    }
    grain = grainFor(p, W, H, 10);
    cw = W < 640 ? 7 : 9;
    for (let i = 0; i < Math.ceil(W / cw) + 2; i++) next();
    lastY = window.scrollY;
    section.dataset.live = "true";
  };

  p.draw = () => {
    p.background(INK.bg);
    const fr = p.frameCount, step = 8, f = env.reduce ? 0 : (fr % step) / step;
    if (!env.reduce && fr % step === 0) {
      next();
      candles.shift();
    }
    const top = tape.y + 18, bot = tape.y + tape.h - 14;
    let lo = Infinity, hi = -Infinity;
    for (const k of candles) { lo = Math.min(lo, k.l); hi = Math.max(hi, k.h); }
    const y = (v: number) => p.map(v, lo, hi, bot, top), x0 = -f * cw;
    p.stroke(236, 236, 236, 26);
    p.strokeWeight(1);
    p.line(0, tape.y, W, tape.y);
    p.blendMode(p.SCREEN);
    candles.forEach((k, i) => {
      const x = x0 + i * cw, c = p.color(k.c >= k.o ? INK.grey : "#6c6f77");
      c.setAlpha(170);
      p.stroke(c);
      p.line(x + cw / 2, y(k.h), x + cw / 2, y(k.l));
      p.noStroke();
      p.fill(c);
      p.rect(x + 1.5, y(Math.max(k.o, k.c)), cw - 3, Math.max(1, Math.abs(y(k.o) - y(k.c))));
    });
    p.noFill();
    p.stroke(236, 236, 236, 170);
    p.strokeWeight(1.5);
    p.beginShape();
    candles.forEach((k, i) => p.vertex(x0 + i * cw + cw / 2, y(k.c)));
    p.endShape();

    // How far the page has scrolled past the name (0..1), and how fast it is moving.
    const sy = window.scrollY, pour = env.reduce ? 0 : clamp(sy / Math.max(1, nameBottom * 0.95));
    vel = vel * 0.85 + (sy - lastY) * 0.15;
    lastY = sy;
    const close = (x: number) => y(candles[Math.max(0, Math.min(candles.length - 1, Math.floor((x - x0) / cw)))].c);
    const breath = (0.08 + 1.2 * Math.pow(Math.max(0, Math.sin(fr * 0.011)), 10)) * (1 - pour), reach = W < 640 ? 70 : 100;
    if (!env.reduce) {
      for (const q of pts) {
        if (fr < q.delay) continue;
        if (q.stray) {
          const n = p.noise(q.tx * 0.002, q.ty * 0.002, fr * 0.002) * 12;
          q.tx += Math.cos(n) * 0.25;
          q.ty += Math.sin(n) * 0.25;
          if (q.tx < 0) q.tx += W;
          if (q.tx > W) q.tx -= W;
          if (q.ty < nameTop - nameH * 1.6) q.ty += nameH * 2;
          if (q.ty > nameTop + nameH * 0.6) q.ty -= nameH * 2;
        }
        // Each dot leaves for the close line at its own moment, so the name pours rather than drops.
        const fall = easeOut(pour * 1.6 - q.u * 0.6), ty = fall > 0 ? q.ty + (close(q.tx) + q.j - q.ty) * fall : q.ty;
        const spring = 0.03 + 0.05 * fall;
        let fx = (q.tx - q.x) * spring, fy = (ty - q.y) * spring;
        // Ink thins out mid-fall (where the intro text sits) and comes back once it lands on the line.
        const span = close(q.tx) + q.j - q.ty;
        q.a = pour > 0 && span > 1 ? 1 - 0.92 * Math.sin(Math.PI * clamp((q.y - q.ty) / span)) : 1;
        const a = p.noise(q.x * 0.004, q.y * 0.004, fr * 0.004) * p.TWO_PI * 2;
        fx += Math.cos(a) * breath;
        fy += Math.sin(a) * breath;
        const dx = q.x - p.mouseX, dy = q.y - p.mouseY, d = Math.hypot(dx, dy);
        if (d < reach && d > 0) {
          const k = (1 - d / reach) * 3.2;
          fx += (dx / d) * k;
          fy += (dy / d) * k;
        }
        q.vx = (q.vx + fx) * 0.84;
        q.vy = (q.vy + fy) * 0.84;
        q.x += q.vx;
        q.y += q.vy;
      }
    }
    p.noStroke();
    const pull = clamp(vel * 0.35, -9, 9);
    const ox = env.reduce ? 1.5 : 2.5 * Math.sin(fr * 0.01) + pull * 0.4, oy = env.reduce ? 1 : 1.5 * Math.cos(fr * 0.013) + pull;
    const fading = pour > 0;
    p.fill(INK.grey);
    for (const q of pts) {
      if (q.red || fr < q.delay) continue;
      if (fading) p.fill(185, 189, 198, 255 * (q.a ?? 1));
      p.circle(q.x, q.y, q.stray ? dot * 0.55 : dot);
    }
    p.fill(INK.red);
    for (const q of pts) {
      if (!q.red || fr < q.delay) continue;
      if (fading) p.fill(255, 59, 48, 255 * (q.a ?? 1));
      p.circle(q.x + ox, q.y + oy, q.stray ? dot * 0.55 : dot);
    }
    p.blendMode(p.BLEND);
    bleed(p, 0.22, 1.8);
    drawGrain(p, grain, env);
    if (p.mouseY > top && p.mouseY < bot && inside(p)) {
      p.stroke(236, 236, 236, 110);
      p.strokeWeight(1);
      ctx(p).setLineDash([3, 4]);
      p.line(p.mouseX, top, p.mouseX, bot);
      p.line(0, p.mouseY, W, p.mouseY);
      ctx(p).setLineDash([]);
    }
  };
};

/*
 * MANAR: the market in grey, an order book in dots (asks above the mid, bids below).
 * My part in red: a PL/SQL pass reads the book row by row and prints a report beside it, one line per row;
 * when the page is full it tears off and a new one starts. A click places a paper-white order that the book fills.
 */
const orderBook: Sketch = (p, host, env) => {
  type Order = { side: number; d: number; k: number; age: number; rest: number };
  type Line = { v: number; row: number };
  let W = 0, H = 0, rows = 0, gap = 7, midRow = 0, grain: P5.Graphics, bookW = 0, rx = 0, rw = 0, scan = 0, tear = -1;
  let trades: { side: number; x: number; life: number }[] = [], orders: Order[] = [], fills: { x: number; y: number; r: number }[] = [];
  let lines: Line[] = [];
  const depth: number[] = [];
  const top = 30;
  const t = env.lang === "fr" ? { asks: "Offres", bids: "Demandes", report: "Rapport" } : { asks: "Asks", bids: "Bids", report: "Report" };
  const tap = touchFirst();
  const how = env.lang === "fr" ? `${tap ? "Touchez" : "Cliquez"} pour passer un ordre` : `${tap ? "Tap" : "Click"} to place an order`;
  const finish = press(p, host, env, INK.plate);
  const focus = focusOf(p, host, env);
  p.setup = () => {
    ({ W, H } = setup(p, host, env));
    gap = W < 500 ? 6 : 7;
    rows = Math.floor((H - 64) / gap);
    bookW = W * (W < 500 ? 0.6 : 0.64);
    rx = bookW + (W < 500 ? 10 : 22);
    rw = W - 16 - rx;
    grain = grainFor(p, W, H);
    p.rectMode(p.CENTER);
    if (env.reduce) scan = Math.floor(rows * 0.62);
  };
  p.mousePressed = () => {
    if (env.reduce || !inside(p) || p.mouseX > bookW) return;
    const r = Math.round((p.mouseY - top) / gap);
    if (r <= 0 || r >= rows || r === midRow) return;
    const side = r < midRow ? 1 : -1;
    orders.push({ side, d: Math.abs(r - midRow), k: Math.max(0, Math.round((Math.abs(p.mouseX - bookW / 2) - 12) / gap)), age: 0, rest: 50 + p.random(40) });
    if (orders.length > 12) orders.shift();
  };
  p.draw = () => {
    p.background(INK.plate);
    const f = focus(), sql = focusW(f, "sql");
    const time = p.frameCount * 0.005, mid = bookW / 2, max = Math.floor((bookW / 2 - 16) / gap);
    midRow = Math.round(rows / 2 + (p.noise(99, time * 0.5) - 0.5) * rows * 0.16);
    const hoverRow = inside(p) && p.mouseX < bookW ? Math.round((p.mouseY - top) / gap) : -99;
    const book = 1 - 0.45 * focusW(f, "report") + 0.25 * focusW(f, "book");
    p.noStroke();
    for (let r = 0; r < rows; r++) {
      if (r === midRow) { depth[r] = 0; continue; }
      const side = r < midRow ? 1 : -1, d = Math.abs(r - midRow), half = side > 0 ? midRow : rows - midRow;
      const dep = Math.pow(d / half, 0.75) * (0.82 + 0.36 * p.noise(r * 0.15, time, side > 0 ? 3 : 9));
      const len = Math.max(1, Math.floor(max * Math.min(1, dep))), y = top + r * gap, hot = Math.abs(r - hoverRow) < 1;
      const read = tear < 0 && Math.abs(r - scan) < 0.5;
      depth[r] = len / max;
      for (let k = 0; k < len; k++) {
        const x = mid + side * (12 + k * gap), best = d === 1 && k < 3;
        const level = p.noise(r * 0.4, k * 0.25, time * 2), a = (90 + 165 * level) * (1 - k / (max * 1.25)) * book;
        if (read) p.fill(255, 59, 48, 120 + 120 * level);
        else if (best || hot) p.fill(236, 236, 236, best ? 235 : 110 + a * 0.5);
        else p.fill(185, 189, 198, a);
        const s = gap * (0.35 + 0.3 * level);
        p.rect(x, y, s, s);
      }
    }
    const midY = top + midRow * gap;
    p.stroke(185, 189, 198, 80);
    p.strokeWeight(1);
    p.line(14, midY, bookW - 6, midY);
    p.line(mid, top - 8, mid, top + rows * gap);
    if (!env.reduce && p.random() < 0.07) trades.push({ side: p.random() < 0.5 ? -1 : 1, x: p.random(bookW * 0.1, bookW * 0.4), life: 1 });
    p.noStroke();
    for (const tr of trades) {
      tr.x *= 0.9;
      tr.life -= 0.025;
      p.fill(185, 189, 198, 230 * tr.life);
      p.circle(mid + tr.side * (12 + tr.x), midY, 5);
    }
    trades = trades.filter(tr => tr.life > 0);
    // The visitor's resting orders ride with the book; after a while a trade leaves the mid and fills them.
    for (const o of orders) {
      o.age++;
      const ox = mid + o.side * (12 + o.k * gap), oy = midY - o.side * o.d * gap;
      const u = clamp((o.age - o.rest) / 24);
      p.noFill();
      p.stroke(236, 236, 236, 230 * (1 - u * 0.6));
      p.strokeWeight(1.4);
      p.rect(ox, oy, gap * 1.7, gap * 1.7);
      p.line(mid, oy, ox - o.side * gap, oy);
      p.noStroke();
      p.fill(INK.paper);
      p.rect(ox, oy, gap * 0.8, gap * 0.8);
      if (u > 0) p.circle(p.lerp(mid, ox, easeOut(u)), p.lerp(midY, oy, easeOut(u)), 5);
      if (u >= 1) fills.push({ x: ox, y: oy, r: 0 });
    }
    orders = orders.filter(o => o.age < o.rest + 24);
    p.noFill();
    for (const fl of fills) {
      fl.r += 1.4;
      p.stroke(236, 236, 236, 230 * (1 - fl.r / 30));
      p.strokeWeight(1.5);
      p.circle(fl.x, fl.y, fl.r * 2);
    }
    fills = fills.filter(fl => fl.r < 30);
    p.noStroke();
    p.fill(INK.paper);
    p.circle(mid, midY, 6);

    // The PL/SQL pass: reads one row at a time and prints it as a line of the report.
    if (env.reduce) {
      if (!lines.length) for (let r = 0; r < scan; r++) if (r !== midRow) lines.push({ v: depth[r], row: r });
    } else if (tear < 0) {
      const before = Math.floor(scan);
      scan += 0.13 + 0.25 * sql;
      if (Math.floor(scan) !== before && before !== midRow && before < rows) lines.push({ v: depth[before], row: before });
      if (scan >= rows) tear = 0;
    }
    const sy = top + scan * gap;
    if (tear < 0) {
      p.fill(255, 59, 48, 16 + 20 * sql);
      p.rect(bookW / 2 + 2, sy, bookW - 8, gap * (2 + 2 * sql));
      p.stroke(255, 59, 48, 220);
      p.strokeWeight(1.2 + sql);
      p.line(8, sy, bookW - 4, sy);
      p.line(bookW - 4, sy, rx, top + Math.floor(scan) * gap);
      p.noStroke();
      p.fill(255, 59, 48, 230);
      p.textFont(env.mono);
      p.textSize(10);
      p.textAlign(p.LEFT, p.BASELINE);
      p.text("PL/SQL", 10, sy - 5);
    }
    // The report: a sheet beside the book, one red line per row read; it tears off when it is full.
    let lift = 0, alpha = 1;
    if (tear >= 0) {
      tear += 1 / 45;
      lift = -Math.pow(tear, 2) * H * 0.35;
      alpha = 1 - tear;
      if (tear >= 1) {
        tear = -1;
        scan = 0;
        lines = [];
      }
    }
    const ry = 6, rh = rows * gap + 30, rep = 1 + 0.4 * focusW(f, "report");
    p.push();
    p.translate(0, lift);
    p.rectMode(p.CORNER);
    p.fill(27, 27, 30, 255 * alpha);
    p.stroke(236, 236, 236, 34 * alpha * rep);
    p.strokeWeight(1);
    p.beginShape();
    p.vertex(rx, ry);
    p.vertex(rx + rw, ry);
    p.vertex(rx + rw, ry + rh);
    for (let x = rx + rw, i = 0; x >= rx; x -= 5, i++) p.vertex(x, ry + rh - (i % 2 ? 3 : 0));
    p.endShape(p.CLOSE);
    p.noStroke();
    p.fill(156, 158, 164, 255 * alpha);
    p.textFont(env.mono);
    p.textSize(10);
    p.textAlign(p.LEFT, p.BASELINE);
    p.text(t.report, rx + 8, ry + 15);
    p.fill(236, 236, 236, 30 * alpha);
    p.rect(rx + 8, ry + 20, rw - 16, 1);
    for (const ln of lines) {
      const y = top + ln.row * gap, n = Math.max(1, Math.floor((ln.v * (rw - 18)) / 4));
      p.fill(255, 59, 48, Math.min(255, 200 * alpha * rep));
      for (let i = 0; i < n; i++) p.circle(rx + 10 + i * 4, y, 2.1);
    }
    p.pop();

    label(p, env, t.asks, bookW - 8, top + 10, "right");
    label(p, env, t.bids, 16, H - 14);
    hint(p, env, how, W - 16, H - 14);
    callout(p, env, f, ["sql"], [[4, sy - gap * 2, bookW - 4, gap * 4]]);
    callout(p, env, f, ["book"], [[8, top - 10, bookW - 12, rows * gap + 6]]);
    callout(p, env, f, ["report"], [[rx, ry + lift, rw, rh]]);
    bleed(p);
    drawGrain(p, grain, env);
    finish();
  };
};

/*
 * MAALOUMATI: the employee portal's Java EE code tangles on the left; its other modules run in grey.
 * My two workflows, in red, leave the tangle with their recovered rules and run end to end:
 * through Spring Boot and React, then down to the Oracle database the whole portal shares.
 * Hovering (or tapping) a lane follows it.
 */
const migration: Sketch = (p, host, env) => {
  type Strand = { x: number; y: number; h: [number, number][]; max: number; life: number; o: number };
  type Item = { x: number; y: number; lane: number; passed: boolean; len: number; api?: boolean; ui?: boolean };
  let W = 0, H = 0, gate = 0, dbTop = 0, rad = 0, end = 0, sx = 0, ux = 0, grain: P5.Graphics, c = { x: 0, y: 0 };
  let lanes: number[] = [], moving: Item[] = [], writes: { x: number; y: number }[] = [];
  const legacy: Strand[] = [], seen = [0, 0], dbHit = new Map<number, number>();
  const mine = (l: number) => l < 2;
  let picked = -1;
  const tap = touchFirst();
  const how = env.lang === "fr"
    ? `${tap ? "Touchez" : "Survolez"} une voie pour la suivre`
    : `${tap ? "Tap" : "Hover"} a lane to follow it`;
  const finish = press(p, host, env, INK.plate);
  const focus = focusOf(p, host, env);
  const laneAt = (y: number) => {
    let best = -1, bd = 14;
    lanes.forEach((ly, i) => { if (Math.abs(ly - y) < bd) { bd = Math.abs(ly - y); best = i; } });
    return best;
  };
  const t = env.lang === "fr"
    ? { legacy: "Java EE", flows: ["Heures supplémentaires", "Indemnités de déplacement"], other: "Autres modules du portail", db: "Oracle, partagée par tout le portail" }
    : { legacy: "Java EE", flows: ["Overtime", "Travel allowances"], other: "Other portal modules", db: "Oracle, shared by the whole portal" };
  /** Where a workflow drops to the database: one red connector per lane, at the end of the line. */
  const drop = (l: number) => end - l * 12;
  const reborn = (q: Strand) => {
    const a = p.random(p.TWO_PI), r = rad * Math.sqrt(p.random());
    q.x = c.x + Math.cos(a) * r;
    q.y = c.y + Math.sin(a) * r;
    q.h = Array.from({ length: 12 }, () => [q.x, q.y] as [number, number]);
    q.max = p.random(60, 170);
    q.life = 0;
    q.o = p.random(100);
  };
  p.setup = () => {
    ({ W, H } = setup(p, host, env));
    grain = grainFor(p, W, H);
    gate = W * 0.42;
    end = W - 24;
    sx = gate + (end - gate) * 0.36;
    ux = gate + (end - gate) * 0.7;
    dbTop = H * 0.78;
    c = { x: W * 0.2, y: H * 0.42 };
    rad = Math.min(W * 0.16, H * 0.27);
    lanes = [0.2, 0.32, 0.45, 0.53, 0.61, 0.69].map(v => H * v);
    for (let i = 0; i < (W < 500 ? 130 : 210); i++) {
      const q = {} as Strand;
      reborn(q);
      q.life = p.random(q.max);
      legacy.push(q);
    }
    if (env.reduce) {
      for (let i = 0; i < 110; i++) {
        const lane = Math.floor(p.random(lanes.length));
        moving.push({ x: p.random(gate, (mine(lane) ? drop(lane) : W - 20) - 4), y: lanes[lane], lane, passed: true, len: p.random(4, 14) });
      }
    }
  };
  p.mousePressed = () => {
    if (env.reduce || !inside(p) || !tap) return;
    const l = laneAt(p.mouseY);
    picked = l === picked ? -1 : l;
  };
  p.draw = () => {
    p.background(INK.plate);
    const fr = p.frameCount, f = focus();
    const hov = env.reduce ? -1 : tap ? picked : inside(p) && p.mouseX > gate * 0.6 ? laneAt(p.mouseY) : -1;
    const both = focusW(f, "workflows", "tests");
    // How much each lane steps back while another is followed.
    const dim = (l: number) => (hov >= 0 ? (l === hov ? 1 : 0.3) : 1 - (mine(l) ? 0 : 0.7 * both));
    p.strokeWeight(1);
    lanes.forEach((y, i) => {
      if (mine(i)) p.stroke(255, 59, 48, 70 + 90 * Math.max(both, i === hov ? 1 : 0));
      else p.stroke(185, 189, 198, i === hov ? 90 : 22 * dim(i));
      p.line(gate, y, mine(i) ? drop(i) : W - 16, y);
    });
    // Each workflow's rules, traced back into the tangle they were recovered from.
    p.noFill();
    ctx(p).setLineDash([3, 4]);
    lanes.forEach((y, i) => {
      if (!mine(i) && i !== hov) return;
      if (mine(i)) p.stroke(255, 59, 48, 45 + 100 * Math.max(both, i === hov ? 1 : 0));
      else p.stroke(236, 236, 236, 110);
      p.bezier(c.x, c.y, c.x + rad * 1.2, c.y, gate - 50, y, gate, y);
    });
    ctx(p).setLineDash([]);
    for (const q of legacy) {
      if (!env.reduce) {
        if (++q.life > q.max) reborn(q);
        const a = p.noise(q.x * 0.015 + q.o, q.y * 0.015, fr * 0.008) * p.TWO_PI * 4, d = Math.hypot(q.x - c.x, q.y - c.y);
        q.x += Math.cos(a) * 1.6;
        q.y += Math.sin(a) * 1.6;
        if (d > rad) { q.x += (c.x - q.x) * 0.06; q.y += (c.y - q.y) * 0.06; }
        q.h.push([q.x, q.y]);
        q.h.shift();
      }
      p.stroke(185, 189, 198, 150 * Math.sin(Math.PI * Math.min(1, q.life / q.max)));
      p.beginShape();
      for (const [x, y] of q.h) p.vertex(x, y);
      p.endShape();
    }
    if (!env.reduce && fr % 2 === 0) {
      const s = p.random(legacy) as Strand, r = p.random();
      const lane = hov >= 0 && r < 0.5 ? hov : r < 0.32 + 0.3 * both ? Math.floor(p.random(2)) : 2 + Math.floor(p.random(lanes.length - 2));
      moving.push({ x: s.x, y: s.y, lane, passed: false, len: p.random(4, 14) });
    }
    p.noStroke();
    for (const m of moving) {
      const red = mine(m.lane), k = dim(m.lane), hot = m.lane === hov;
      if (!env.reduce) {
        if (!m.passed) {
          m.x += (gate - m.x) * 0.05 + 0.7;
          m.y += (lanes[m.lane] - m.y) * 0.07;
          if (m.x >= gate - 1) m.passed = true;
        } else {
          m.x += red ? 1.6 : 1.25;
          m.y += (lanes[m.lane] - m.y) * 0.25;
          if (red && !m.api && m.x >= sx) { m.api = true; seen[m.lane] = 1; }
          if (red && !m.ui && m.x >= ux) m.ui = true;
          if (red && m.x >= drop(m.lane)) writes.push({ x: drop(m.lane), y: lanes[m.lane] });
        }
      }
      if (m.passed) {
        if (red) p.fill(255, 59, 48, 255 * k);
        else p.fill(236, 236, 236, (hot ? 255 : 200) * k);
        p.rect(m.x - m.len / 2, m.y - (hot ? 1.5 : 1), m.len, hot ? 3 : 2);
      } else {
        if (red) p.fill(255, 59, 48, 215 * k);
        else p.fill(236, 236, 236, 140 * k);
        p.circle(m.x, m.y, hot ? 3.2 : 2.4);
      }
    }
    moving = moving.filter(m => m.x < (mine(m.lane) ? drop(m.lane) : W - 18));
    // Spring Boot and React stations on my lanes; the API station checks in each request it receives.
    for (const l of [0, 1]) {
      seen[l] *= 0.9;
      for (const x of [sx, ux]) {
        p.stroke(255, 59, 48, 140 + 115 * (x === sx ? seen[l] : 0));
        p.strokeWeight(1.4);
        p.line(x, lanes[l] - 5, x, lanes[l] + 5);
      }
      if (focusW(f, "tests") > 0.02) {
        p.noFill();
        p.stroke(236, 236, 236, 255 * focusW(f, "tests") * (0.35 + 0.65 * seen[l]));
        p.rect(sx - 6, lanes[l] - 6, 12, 12);
      }
    }
    // Each finished request drops down its connector and is written to the shared database.
    p.stroke(255, 59, 48, 120);
    p.strokeWeight(1);
    ctx(p).setLineDash([2, 4]);
    for (const l of [0, 1]) p.line(drop(l), lanes[l], drop(l), dbTop + 4);
    ctx(p).setLineDash([]);
    p.noStroke();
    for (const w of writes) {
      if (!env.reduce) w.y += 3.2;
      p.fill(INK.red);
      p.circle(w.x, w.y, 3.6);
      if (w.y >= dbTop + 8) dbHit.set(Math.round(w.x), 1);
    }
    writes = writes.filter(w => w.y < dbTop + 8);
    p.stroke(185, 189, 198, 90);
    ctx(p).setLineDash([2, 5]);
    p.line(gate, H * 0.12, gate, dbTop - 12);
    ctx(p).setLineDash([]);
    p.noStroke();
    const ora = focusW(f, "oracle");
    for (let row = 0; row < 4; row++) {
      for (let x = 18; x < W - 14; x += 9) {
        const tw = env.reduce ? 0.5 : p.noise(x * 0.05, row, fr * 0.01);
        let hit = 0;
        for (const [hx, v] of dbHit) if (Math.abs(hx - x - 2) < 7) hit = Math.max(hit, v);
        if (hit > 0.05) p.fill(255, 59, 48, 80 + 175 * hit);
        else p.fill(185, 189, 198, (55 + tw * 95) * (1 + 0.5 * ora));
        p.rect(x, dbTop + 10 + row * 9, 5, 5);
      }
    }
    for (const [hx, v] of dbHit) {
      if (v < 0.05) dbHit.delete(hx);
      else dbHit.set(hx, v * 0.96);
    }
    p.stroke(185, 189, 198, 36);
    p.strokeWeight(1);
    for (const x of [c.x, W * 0.58, W * 0.78]) p.line(x, x === c.x ? c.y + rad + 8 : lanes[lanes.length - 1] + 10, x, dbTop + 4);
    label(p, env, t.legacy, c.x, H * 0.09, "center");
    label(p, env, "Spring Boot", sx, H * 0.09, "center");
    label(p, env, "React", ux, H * 0.09, "center");
    t.flows.forEach((s, i) => {
      p.noStroke();
      p.fill(255, 59, 48, 235);
      p.textFont(env.sans);
      p.textSize(13);
      p.textAlign(p.LEFT, p.BASELINE);
      p.text(s, gate + 10, lanes[i] - 9);
    });
    label(p, env, t.other, gate + 10, lanes[2] - 9);
    label(p, env, t.db, 18, H - 14);
    if (W > 420) hint(p, env, how, W - 16, H - 14);
    else hint(p, env, how, W - 16, dbTop - 8);
    const laneBox = (l: number): [number, number, number, number] => [gate + 4, lanes[l] - 22, drop(l) - gate - 4, 28];
    callout(p, env, f, ["workflows"], [laneBox(0), laneBox(1)]);
    callout(p, env, f, ["tests"], [[sx - 12, lanes[0] - 12, 24, lanes[1] - lanes[0] + 24]]);
    callout(p, env, f, ["api"], [[sx - 40, H * 0.09 - 16, 80, lanes[1] - H * 0.09 + 26]]);
    callout(p, env, f, ["ui"], [[ux - 34, H * 0.09 - 16, 68, lanes[1] - H * 0.09 + 26]]);
    callout(p, env, f, ["oracle"], [[14, dbTop + 6, W - 28, 40]]);
    callout(p, env, f, ["auth"], [[gate - 10, H * 0.12, 20, dbTop - 12 - H * 0.12]]);
    bleed(p);
    drawGrain(p, grain, env);
    finish();
  };
};

/*
 * AIRPORT BADGES: badge holders orbit their access zones in paper white; the temporary passes I built
 * print in red and drift out when their time runs out. A click issues a temporary pass on the nearest ring.
 */
const access: Sketch = (p, host, env) => {
  type Badge = { k: number; rr: number; a: number; w: number; temp: boolean; life: number };
  let W = 0, H = 0, cx = 0, cy = 0, R = 0, grain: P5.Graphics;
  const badges: Badge[] = [];
  const sq = 0.6;
  const ringR = (k: number) => R * [0.2, 0.42, 0.66, 0.92][k];
  const spawn = (k = 3): Badge => ({ k, rr: ringR(k), a: p.random(p.TWO_PI), w: p.random(0.002, 0.005) * (4 - k * 0.6) * (p.random() < 0.5 ? 1 : -1), temp: p.random() < 0.22, life: p.random(300, 800) });
  const names = env.lang === "fr" ? ["Côté piste", "Zone réservée", "Côté ville", "Public"] : ["Airside", "Restricted", "Landside", "Public"];
  const note = env.lang === "fr" ? "Rouge : accès temporaires" : "Red: temporary passes";
  const tap = touchFirst();
  const how = env.lang === "fr" ? `${tap ? "Touchez" : "Cliquez"} pour émettre un accès` : `${tap ? "Tap" : "Click"} to issue a pass`;
  const finish = press(p, host, env, INK.plate);
  const focus = focusOf(p, host, env);
  let issued: { x: number; y: number; r: number }[] = [];
  p.setup = () => {
    ({ W, H } = setup(p, host, env));
    grain = grainFor(p, W, H);
    cx = W * 0.54;
    cy = H * 0.5;
    R = Math.min(W * 0.44, (H * 0.44) / sq);
    for (let i = 0; i < (W < 500 ? 90 : 150); i++) badges.push(spawn(Math.floor(p.random(4))));
  };
  p.mousePressed = () => {
    if (env.reduce || !inside(p)) return;
    const dx = p.mouseX - cx, dy = (p.mouseY - cy) / sq, dist = Math.hypot(dx, dy);
    let k = 0;
    for (let i = 1; i < 4; i++) if (Math.abs(ringR(i) - dist) < Math.abs(ringR(k) - dist)) k = i;
    const a = Math.atan2(dy, dx);
    // Newest pass on top; the oldest issued ones make room so the plate never crowds.
    badges.push({ k, rr: dist, a, w: 0.004 * (4 - k * 0.6) * (p.random() < 0.5 ? 1 : -1), temp: true, life: 320 });
    if (badges.length > 190) badges.splice(badges.findIndex(b => b.temp), 1);
    issued.push({ x: cx + Math.cos(a) * ringR(k), y: cy + Math.sin(a) * ringR(k) * sq, r: 0 });
  };
  p.draw = () => {
    p.background(INK.plate);
    const f = focus(), roles = focusW(f, "roles");
    p.push();
    p.translate(W * 0.5, H * 0.5);
    p.rotate(-0.32);
    p.stroke(185, 189, 198, 34);
    p.strokeWeight(1);
    p.line(-W, -26, W, -26);
    p.line(-W, 26, W, 26);
    ctx(p).setLineDash([14, 12]);
    p.line(-W, 0, W, 0);
    ctx(p).setLineDash([]);
    p.pop();
    p.noFill();
    for (let k = 0; k < 4; k++) {
      // Each ring is a Keycloak role's zone; they print in red when the roles are pointed at.
      p.stroke(185, 189, 198, 70 - k * 10);
      p.ellipse(cx, cy, ringR(k) * 2, ringR(k) * 2 * sq);
      if (roles > 0.02) {
        p.stroke(255, 59, 48, (170 - k * 25) * roles);
        p.ellipse(cx, cy, ringR(k) * 2, ringR(k) * 2 * sq);
      }
    }
    const slow = inside(p) ? Math.min(1, Math.hypot(p.mouseX - cx, (p.mouseY - cy) / sq) / (R * 0.5)) : 1;
    p.noStroke();
    for (const b of badges) {
      if (!env.reduce) {
        b.a += b.w * (0.25 + 0.75 * slow);
        b.rr += (ringR(b.k) - b.rr) * 0.03;
        if (b.temp) {
          b.life -= 1;
          if (b.life < 0) {
            b.k = Math.min(3, b.k + 1);
            if (b.rr > ringR(3) * 0.98 && b.k === 3) Object.assign(b, spawn());
            else b.life = 120;
          }
        } else if (p.random() < 0.0016 && b.k > 0) b.k -= 1;
        if (!b.temp && b.k === 0 && p.random() < 0.002) Object.assign(b, spawn());
      }
      const col = b.temp ? [255, 59, 48] : [236, 236, 236], fade = b.temp ? Math.min(1, Math.max(0.15, b.life / 200)) : 0.9;
      for (let s = 0; s < 8; s++) {
        const a = b.a - s * b.w * 6;
        p.fill(col[0], col[1], col[2], 255 * fade * (1 - s / 8) * 0.7);
        p.circle(cx + Math.cos(a) * b.rr, cy + Math.sin(a) * b.rr * sq, s ? 2 : 4);
      }
    }
    const pulse = env.reduce ? 1 : 0.6 + 0.4 * Math.sin(p.frameCount * 0.05);
    p.fill(185, 189, 198, 45 * pulse);
    p.circle(cx, cy, 30);
    p.fill(INK.paper);
    p.circle(cx, cy, 6);
    names.forEach((s, k) => { const y = cy - ringR(k) * sq - 6; if (y > 16) label(p, env, s, cx, y, "center"); });
    p.noFill();
    for (const s of issued) {
      s.r += 1.2;
      p.stroke(236, 236, 236, 230 * (1 - s.r / 34));
      p.strokeWeight(1.5);
      p.ellipse(s.x, s.y, s.r * 2, s.r * 2 * sq);
    }
    issued = issued.filter(s => s.r < 34);
    label(p, env, note, 18, H - 16);
    if (W > 420) hint(p, env, how, W - 16, H - 16);
    else hint(p, env, how, W - 16, 22);
    const rings: [number, number, number, number] = [cx - R, cy - R * sq, R * 2, R * 2 * sq];
    callout(p, env, f, ["roles", "ui", "data"], [rings]);
    callout(p, env, f, ["api"], [[cx - 22, cy - 18, 44, 36]]);
    bleed(p);
    drawGrain(p, grain, env);
    finish();
  };
};

/*
 * CLIENT PORTAL: clients' requests pass the red token check I built, then move from submitted to in review
 * to done. A click submits a (paper white) request from that spot; it goes through the same check and queue.
 */
const lifecycle: Sketch = (p, host, env) => {
  type Req = { x: number; y: number; st?: number; sp?: number; done?: boolean; mine?: boolean };
  let W = 0, H = 0, gateX = 0, gy = 0, base = 0, sp = 11, flash = 0, grain: P5.Graphics;
  let colX: number[] = [], flow: Req[] = [];
  const cols: Req[][] = [[], [], []], cloud: { ox: number; oy: number; ph: number }[] = [];
  const per = 4;
  const t = env.lang === "fr"
    ? { cols: ["Soumise", "En revue", "Traitée"], clients: "Clients" }
    : { cols: ["Submitted", "In review", "Done"], clients: "Clients" };
  const tap = touchFirst();
  const how = env.lang === "fr" ? `${tap ? "Touchez" : "Cliquez"} pour soumettre une demande` : `${tap ? "Tap" : "Click"} to submit a request`;
  const finish = press(p, host, env, INK.plate);
  const focus = focusOf(p, host, env);
  let sent: { x: number; y: number; r: number }[] = [];
  const slot = (k: number, i: number) => ({ x: colX[k] + ((i % per) - (per - 1) / 2) * sp, y: base - Math.floor(i / per) * sp });
  p.setup = () => {
    ({ W, H } = setup(p, host, env));
    grain = grainFor(p, W, H);
    gateX = W * 0.3;
    colX = [W * 0.5, W * 0.69, W * 0.87];
    gy = H * 0.42;
    base = H * 0.8;
    sp = W < 500 ? 8 : 11;
    [22, 14, 34].forEach((n, k) => { for (let i = 0; i < n; i++) cols[k].push({ x: colX[k], y: base }); });
    for (let i = 0; i < 110; i++) {
      const a = p.random(p.TWO_PI), r = Math.min(W * 0.1, H * 0.22) * Math.sqrt(p.random());
      cloud.push({ ox: W * 0.12 + Math.cos(a) * r, oy: gy + Math.sin(a) * r * 1.3, ph: p.random(10) });
    }
  };
  p.mousePressed = () => {
    if (env.reduce || !inside(p)) return;
    flow.push({ x: p.mouseX, y: p.mouseY, st: 0, sp: 1.4, mine: true });
    sent.push({ x: p.mouseX, y: p.mouseY, r: 0 });
  };
  p.draw = () => {
    p.background(INK.plate);
    const fr = p.frameCount, f = focus(), jwt = focusW(f, "jwt");
    if (!env.reduce) {
      if (fr % 20 === 0) { const c = p.random(cloud) as (typeof cloud)[number]; flow.push({ x: c.ox, y: c.oy, st: 0, sp: p.random(0.8, 1.3) }); }
      if (fr % 44 === 0 && cols[0].length > 6) cols[1].push(cols[0].shift()!);
      if (fr % 36 === 0 && cols[1].length > 6) cols[2].push(cols[1].shift()!);
      if (cols[2].length > 48) cols[2].shift();
    }
    p.noFill();
    p.stroke(185, 189, 198, 30);
    p.strokeWeight(1);
    p.bezier(W * 0.2, gy, W * 0.25, gy, W * 0.25, gy, gateX - 18, gy);
    p.bezier(gateX + 18, gy, W * 0.4, gy, colX[0] - 20, base - 60, colX[0], base - 70);
    for (let k = 0; k < 2; k++) p.bezier(colX[k] + 18, base - 90, colX[k] + 30, base - 130, colX[k + 1] - 30, base - 130, colX[k + 1] - 18, base - 90);
    p.noStroke();
    for (const c of cloud) {
      const x = c.ox + (env.reduce ? 0 : Math.sin(fr * 0.01 + c.ph) * 4), y = c.oy + (env.reduce ? 0 : Math.cos(fr * 0.013 + c.ph) * 3);
      p.fill(185, 189, 198, 110);
      p.circle(x, y, 2.6);
    }
    for (const q of flow) {
      if (q.st === 0) {
        // Every request, wherever it starts, goes through the token check first.
        q.x += (gateX - q.x) * 0.035 * (q.sp ?? 1) + Math.sign(gateX - q.x) * 0.5;
        q.y += (gy - q.y) * 0.06 * (q.sp ?? 1);
        if (Math.abs(q.x - gateX) < 3 && Math.abs(q.y - gy) < 8) { q.st = 1; flash = 1; }
      } else {
        const s = slot(0, cols[0].length);
        q.x += (s.x - q.x) * 0.07;
        q.y += (s.y - q.y) * 0.07;
        if (Math.hypot(s.x - q.x, s.y - q.y) < 2) { cols[0].push(q); q.done = true; }
      }
      p.noStroke();
      p.fill(q.st && !q.mine ? INK.red : INK.paper);
      p.circle(q.x, q.y, q.mine ? 7 : 5);
      if (q.mine) {
        p.noFill();
        p.stroke(236, 236, 236, 170);
        p.strokeWeight(1);
        p.circle(q.x, q.y, 14);
      }
    }
    p.noStroke();
    flow = flow.filter(f => !f.done);
    const size = sp * 0.62;
    cols.forEach((col, k) => col.forEach((q, i) => {
      const s = slot(k, i);
      if (env.reduce) { q.x = s.x; q.y = s.y; } else { q.x += (s.x - q.x) * 0.12; q.y += (s.y - q.y) * 0.12; }
      if (k === 1) p.fill(236, 236, 236, 235);
      else if (k === 2) p.fill(185, 189, 198, 70 + 150 * (i / col.length));
      else p.fill(185, 189, 198, 210);
      p.rect(q.x - size / 2, q.y - size / 2, size, size, 1);
    }));
    flash *= 0.92;
    p.noFill();
    p.stroke(255, 59, 48, 110 + 145 * Math.max(flash, jwt));
    p.strokeWeight(1.5 + Math.max(flash, jwt * 0.6) * 2);
    p.circle(gateX, gy, 36 + flash * 12);
    p.stroke(236, 236, 236, 30);
    p.strokeWeight(1);
    p.line(colX[0] - 34, base + 10, colX[2] + 34, base + 10);
    label(p, env, "JWT", gateX, gy + 40, "center");
    t.cols.forEach((s, k) => label(p, env, s, colX[k], base + 30, "center"));
    label(p, env, t.clients, W * 0.12, H * 0.12, "center");
    p.noFill();
    for (const s of sent) {
      s.r += 1.3;
      p.stroke(236, 236, 236, 230 * (1 - s.r / 26));
      p.strokeWeight(1.5);
      p.circle(s.x, s.y, s.r * 2);
    }
    sent = sent.filter(s => s.r < 26);
    hint(p, env, how, W - 16, H * 0.12);
    const cr = Math.min(W * 0.1, H * 0.22) + 6, queue: [number, number, number, number] = [colX[0] - 36, base - 100, colX[2] - colX[0] + 72, 116];
    callout(p, env, f, ["spaces"], [[W * 0.12 - cr, gy - cr * 1.3, cr * 2, cr * 2.6], queue]);
    callout(p, env, f, ["ui"], [[W * 0.12 - cr, gy - cr * 1.3, cr * 2, cr * 2.6]]);
    callout(p, env, f, ["jwt"], [[gateX - 28, gy - 28, 56, 56]]);
    callout(p, env, f, ["api"], [[gateX + 20, gy - 24, colX[0] - gateX - 10, base - gy - 50]]);
    callout(p, env, f, ["data"], [queue]);
    bleed(p);
    drawGrain(p, grain, env);
    finish();
  };
};

/*
 * EXPERIENCE: a seismograph of my work at true time scale, red while I was at work and grey in between.
 * A pen writes it as the section scrolls into view (and backs up if you scroll back). Pointing at a stretch
 * lights its role in the list below, and the reverse; a click opens that role's plate.
 */
const seismograph: Sketch = (p, host, env) => {
  let W = 0, H = 0, grain: P5.Graphics, pen = env.reduce ? 1 : 0, hovered = -1, cursor = "";
  const { roles, experience, plates } = v3Copy[env.lang];
  const section = host.closest<HTMLElement>("section");
  const L = 8;
  let Rr = 0;
  const mAt = (x: number) => p.map(x, L, Rr, 0, TIMELINE_END);
  const roleAt = (m: number) => roles.findIndex(r => m >= r.start && m <= r.end);
  const amp = (m: number) => {
    let a = 0.04;
    for (const r of roles) {
      if (m < r.start || m > r.end) continue;
      const u = (m - r.start) / (r.end - r.start);
      a = Math.max(a, 0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.05)));
      if (r.current) a = Math.max(a, 0.7);
    }
    return a;
  };
  /** Lights the role row under the pointer (V3Links does the reverse, from the row to here). */
  const lightRow = (i: number) => {
    if (i === hovered) return;
    hovered = i;
    section?.querySelectorAll<HTMLElement>("[data-role]").forEach(li => li.classList.toggle("v3-lit", Number(li.dataset.role) === i));
  };
  redrawOn(p, section, env);
  p.setup = () => {
    ({ W, H } = setup(p, host, env));
    Rr = W - 8;
    grain = grainFor(p, W, H, 6);
  };
  p.mouseMoved = () => {
    if (env.reduce) p.redraw();
  };
  p.mouseClicked = () => {
    if (!inside(p)) return;
    const i = roleAt(mAt(p.mouseX));
    if (i < 0) return;
    const plate = plates.find(pl => pl.id === roles[i].plate);
    if (plate) document.getElementById(plateAnchor(plate))?.scrollIntoView({ behavior: env.reduce ? "auto" : "smooth", block: "start" });
  };
  p.draw = () => {
    p.background(INK.bg);
    const time = p.frameCount * 0.02, base = H * 0.55, X = (m: number) => p.map(m, 0, TIMELINE_END, L, Rr);
    if (!env.reduce) {
      const r = host.getBoundingClientRect();
      pen += (clamp((innerHeight * 0.92 - r.top) / (innerHeight * 0.6)) - pen) * 0.08;
      if (pen > 0.998) pen = 1;
    }
    const over = inside(p) ? roleAt(mAt(p.mouseX)) : -1;
    if (inside(p) || hovered >= 0) lightRow(over);
    const want = over >= 0 ? "pointer" : "default";
    if (want !== cursor) p.cursor((cursor = want));
    const lit = over >= 0 ? over : section?.dataset.role !== undefined ? Number(section.dataset.role) : -1;
    const penX = L + pen * (Rr - L);
    const wave = (x: number) => {
      const n = (p.noise(x * 0.06, time) - 0.5) * 2 + (p.noise(x * 0.3, time * 2) - 0.5) * 0.8;
      return base + n * amp(mAt(x)) * H * 0.42;
    };
    p.stroke(236, 236, 236, 28);
    p.strokeWeight(1);
    p.line(L, base, Rr, base);
    for (let m = 0; m <= TIMELINE_END; m++) {
      const x = X(m), year = m % 12 === 0;
      p.stroke(236, 236, 236, 28);
      p.line(x, H - 30, x, H - (year ? 42 : 36));
      if (year) label(p, env, String(2025 + m / 12), x + 4, H - 12);
    }
    // One run per stretch: red while at work (the lit role stronger), grey between roles.
    p.noFill();
    let run = -2, last: [number, number] | null = null;
    const style = (i: number) => {
      if (i < 0) {
        p.stroke(185, 189, 198, 150);
        p.strokeWeight(1);
      } else {
        p.stroke(255, 59, 48, lit >= 0 && i !== lit ? 120 : 255);
        p.strokeWeight(i === lit ? 2.4 : 1.5);
      }
    };
    for (let x = L; x <= Math.min(Rr, penX); x += 1.5) {
      const i = roleAt(mAt(x)), y = wave(x);
      if (i !== run) {
        if (run !== -2) p.endShape();
        style(i);
        p.beginShape();
        if (last) p.vertex(last[0], last[1]);
        run = i;
      }
      p.vertex(x, y);
      last = [x, y];
    }
    if (run !== -2) p.endShape();
    // Each company is named once the pen reaches it.
    roles.forEach((r, i) => {
      if (penX < X(r.start)) return;
      const x = X((r.start + Math.min(r.end, TIMELINE_END)) / 2);
      if (i === lit) {
        p.noStroke();
        p.fill(INK.paper);
        p.textFont(env.sans);
        p.textSize(13);
        p.textAlign(p.CENTER, p.BASELINE);
        p.text(r.short, x, H * 0.1);
      } else label(p, env, r.short, x, H * 0.1, "center");
    });
    if (pen < 1) {
      const py = wave(penX), red = roleAt(mAt(penX)) >= 0;
      p.stroke(236, 236, 236, 60);
      p.strokeWeight(1);
      p.line(penX, H * 0.14, penX, H - 30);
      p.noStroke();
      p.fill(red ? INK.red : INK.paper);
      p.circle(penX, py, 6);
      p.fill(red ? "rgba(255,59,48,.27)" : "rgba(236,236,236,.2)");
      p.circle(penX, py, 14);
    } else if (env.reduce || Math.floor(p.frameCount / 30) % 2) {
      p.noStroke();
      p.fill(INK.red);
      p.circle(Rr - 2, base, 7);
    }
    if (inside(p)) {
      const m = Math.floor(mAt(p.mouseX));
      if (m >= 0 && m < TIMELINE_END) {
        p.stroke(236, 236, 236, 90);
        p.strokeWeight(1);
        p.line(p.mouseX, H * 0.16, p.mouseX, H - 30);
        label(p, env, `${experience.months[m % 12]} ${2025 + Math.floor(m / 12)}`, Math.min(p.mouseX + 6, W - 80), H * 0.2);
      }
    }
    drawGrain(p, grain, env);
  };
};

/*
 * STACK: projects and tools as a live schema. My projects are outlined in red; the focused one (pointed at,
 * or the next in turn) lights its tools here and its column in the table. A row of the table lights its tools
 * here, and a tool here lights its rows. A click on a project opens its plate.
 */
const schema: Sketch = (p, host, env) => {
  type Node = { l: string; u: number; v: number; proj: number; i: number; x: number; y: number; w: number; h: number };
  let W = 0, H = 0, auto = 0, focused = -1, tool = "", cursor = "", grain: P5.Graphics, nodes: Node[] = [];
  const N: [string, number, number, number][] = [
    ["Perenity · Manar", 0.22, 0.1, 0], ["PL/SQL", 0.66, 0.06, -1], ["Oracle", 0.8, 0.24, -1], ["Maaloumati", 0.42, 0.36, 1],
    ["Spring Boot", 0.84, 0.5, -1], ["React", 0.14, 0.5, -1], ["JUnit", 0.74, 0.9, -1], ["Airport badges", 0.54, 0.66, 2],
    ["Keycloak", 0.86, 0.7, -1], ["PostgreSQL", 0.2, 0.76, -1], ["Client portal", 0.4, 0.92, 3], ["TypeScript", 0.14, 0.3, -1], ["JWT", 0.1, 0.94, -1],
  ];
  const E = [[0, 1], [0, 2], [1, 2], [3, 2], [3, 4], [3, 5], [3, 6], [3, 8], [7, 4], [7, 5], [7, 8], [7, 9], [7, 6], [10, 9], [10, 5], [10, 4], [10, 12], [5, 11]];
  /** The schema's tools on each row of the ledger (in copy.ts order). */
  const rowTools = [["Spring Boot"], ["React", "TypeScript"], ["Oracle", "PL/SQL"], ["PostgreSQL"], ["Keycloak"], ["JWT"], ["JUnit"], []];
  const flow = E.flatMap((_, k) => [0, 0.5].map(o => ({ e: k, t: (o + k * 0.13) % 1, sp: 0.003 + (k % 3) * 0.0015 })));
  const section = host.closest<HTMLElement>("section");
  const { plates } = v3Copy[env.lang];
  const finish = press(p, host, env, INK.plate);
  const focus = (i: number) => {
    if (i === focused) return;
    focused = i;
    section?.querySelectorAll<HTMLElement>("[data-col]").forEach(c => c.classList.toggle("v3-hl", Number(c.dataset.col) === i));
  };
  const lightRows = (l: string) => {
    if (l === tool) return;
    tool = l;
    section?.querySelectorAll<HTMLElement>("[data-row]").forEach(tr => tr.classList.toggle("v3-lit", !!l && rowTools[Number(tr.dataset.row)].includes(l)));
  };
  const under = () => nodes.find(n => Math.abs(p.mouseX - n.x) < n.w / 2 && Math.abs(p.mouseY - n.y) < n.h / 2);
  redrawOn(p, section, env);
  p.setup = () => {
    ({ W, H } = setup(p, host, env));
    grain = grainFor(p, W, H, 6);
    nodes = N.map(([l, u, v, proj], i) => ({ l, u, v, proj, i, x: 0, y: 0, w: 0, h: 0 }));
  };
  p.mouseMoved = () => {
    if (env.reduce) p.redraw();
  };
  p.mouseClicked = () => {
    const n = inside(p) ? under() : undefined;
    if (n && n.proj >= 0) document.getElementById(plateAnchor(plates[n.proj]))?.scrollIntoView({ behavior: env.reduce ? "auto" : "smooth", block: "start" });
  };
  p.draw = () => {
    p.background(INK.plate);
    p.stroke(236, 236, 236, 10);
    p.strokeWeight(1);
    for (let x = 12; x < W; x += 24) p.line(x, 0, x, H);
    for (let y = 12; y < H; y += 24) p.line(0, y, W, y);
    const pad = W < 420 ? 56 : 70;
    p.textFont(env.mono);
    p.textSize(W < 420 ? 10 : 11);
    for (const n of nodes) {
      n.x = pad + n.u * (W - pad * 2) + p.noise(n.i, p.frameCount * 0.004) * 8 - 4;
      n.y = 30 + n.v * (H - 70) + p.noise(n.i + 9, p.frameCount * 0.004) * 8 - 4;
      n.w = p.textWidth(n.l) + 18;
      n.h = n.proj >= 0 ? 26 : 22;
    }
    const hover = inside(p) ? under() : undefined;
    if (inside(p) || tool) lightRows(hover && hover.proj < 0 ? hover.l : "");
    const want = hover && hover.proj >= 0 ? "pointer" : "default";
    if (want !== cursor) p.cursor((cursor = want));
    if (!env.reduce && p.frameCount % 200 === 0) auto = (auto + 1) % 4;
    const fp = hover && hover.proj >= 0 ? hover.proj : auto, f = nodes.find(n => n.proj === fp)!;
    focus(fp);
    const row = section?.dataset.row !== undefined ? rowTools[Number(section.dataset.row)] : [];
    const picked = new Set(nodes.filter(n => row.includes(n.l) || (hover && hover.proj < 0 && n === hover)).map(n => n.i));
    const on = (e: number[]) => e[0] === f.i || e[1] === f.i, lit = new Set([f.i]);
    const near = (e: number[]) => picked.has(e[0]) || picked.has(e[1]);
    E.forEach(e => { if (on(e)) { lit.add(e[0]); lit.add(e[1]); } });
    E.forEach(e => {
      const a = nodes[e[0]], b = nodes[e[1]];
      p.stroke(on(e) ? "rgba(236,236,236,.85)" : near(e) ? "rgba(236,236,236,.55)" : "rgba(185,189,198,.25)");
      p.strokeWeight(on(e) ? 1.6 : 1);
      p.line(a.x, a.y, b.x, b.y);
    });
    p.noStroke();
    for (const fl of flow) {
      const e = E[fl.e], a = nodes[e[0]], b = nodes[e[1]];
      if (!env.reduce) fl.t = (fl.t + fl.sp) % 1;
      p.fill(on(e) ? INK.paper : INK.grey);
      p.circle(p.lerp(a.x, b.x, fl.t), p.lerp(a.y, b.y, fl.t), on(e) ? 5 : 3);
    }
    p.textAlign(p.CENTER, p.CENTER);
    for (const n of nodes) {
      const l = lit.has(n.i), isF = n === f, pick = picked.has(n.i);
      if (n.proj >= 0) {
        p.stroke(INK.red);
        p.strokeWeight(isF ? 2 : 1.2);
        p.fill(isF ? INK.paper : INK.plate);
      } else {
        p.stroke(pick ? INK.paper : l ? "rgba(236,236,236,.75)" : "rgba(236,236,236,.3)");
        p.strokeWeight(pick ? 1.6 : 1);
        p.fill(pick ? "#2a2a2e" : INK.plate);
      }
      p.rect(n.x - n.w / 2, n.y - n.h / 2, n.w, n.h, 3);
      p.noStroke();
      p.fill(n.proj >= 0 && isF ? INK.bg : l || pick || n.proj >= 0 ? INK.paper : "rgba(236,236,236,.7)");
      p.text(n.l, n.x, n.y + 1);
    }
    bleed(p, 0.16);
    drawGrain(p, grain, env);
    finish();
  };
};

/* CONTACT: a halftone sea that swells and ripples where the cursor passes, clear of the text. */
const sea: Sketch = (p, host, env) => {
  let W = 0, H = 0, ripples: { x: number; y: number; r: number }[] = [], last = { x: -999, y: -999 };
  p.setup = () => {
    ({ W, H } = setup(p, host, env));
    p.noStroke();
  };
  p.draw = () => {
    p.background(INK.bg);
    const time = p.frameCount * 0.008, g = W < 640 ? 13 : 15, start = W < 900 ? W * 0.25 : W * 0.5;
    if (inside(p) && Math.hypot(p.mouseX - last.x, p.mouseY - last.y) > 40) {
      ripples.push({ x: p.mouseX, y: p.mouseY, r: 0 });
      last = { x: p.mouseX, y: p.mouseY };
    }
    ripples.forEach(r => (r.r += 3));
    ripples = ripples.filter(r => r.r < 260);
    p.noStroke();
    for (let y = g / 2; y < H; y += g) {
      for (let x = g / 2; x < W; x += g) {
        const fade = p.constrain((x - start) / (W * 0.28), 0, 1) * (W < 900 ? 0.45 : 1);
        if (fade <= 0) continue;
        const s = p.noise(x * 0.006, y * 0.006 - time, time * 0.5) ** 2 * 1.9;
        let hot = 0;
        for (const r of ripples) { const d = Math.abs(Math.hypot(x - r.x, y - r.y) - r.r); if (d < 14) hot = Math.max(hot, (1 - d / 14) * (1 - r.r / 260)); }
        const size = Math.min(g * 0.95, g * (s * fade + hot * 0.7));
        if (size < 0.6) continue;
        if (hot > 0.2) p.fill(236, 236, 236, 190 * hot + 40);
        else p.fill(185, 189, 198, 70 + 120 * fade * s);
        p.circle(x, y, size);
      }
    }
  };
};

export const sketches = { hero, orderBook, migration, access, lifecycle, seismograph, schema, sea } satisfies Record<string, Sketch>;
export type SketchName = keyof typeof sketches;
