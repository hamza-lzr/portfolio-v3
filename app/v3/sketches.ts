import type P5 from "p5";
import type { Language } from "../content";
import { TIMELINE_END, v3Copy } from "./copy";

/**
 * The v3 generative plates, printed in two inks on graphite: grey leads, red marks what is current,
 * recovered or hovered. Each sketch reads its size from its host and is paused by <Sketch> when off screen.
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

function grainFor(p: P5, w: number, h: number, amount = 8) {
  const g = p.createGraphics(w, h);
  g.pixelDensity(1);
  g.noStroke();
  for (let i = 0; i < (w * h) / 70; i++) {
    g.fill(255, p.random(0.3, 1) * amount);
    g.rect(p.random(w), p.random(h), 1, 1);
  }
  return g;
}

function label(p: P5, env: SketchEnv, s: string, x: number, y: number, align: "left" | "center" | "right" = "left") {
  p.noStroke();
  p.fill(INK.muted);
  p.textFont(env.sans);
  p.textSize(13);
  p.textAlign(align === "left" ? p.LEFT : align === "right" ? p.RIGHT : p.CENTER, p.BASELINE);
  p.text(s, x, y);
}

function setup(p: P5, host: HTMLElement, env: SketchEnv) {
  const w = host.clientWidth, h = host.clientHeight;
  p.createCanvas(w, h);
  p.pixelDensity(dpr());
  if (env.reduce) p.noLoop();
  return { W: w, H: h };
}

/* HERO: the name in two ink passes (grey, then red) over a printed candle tape. */
const hero: Sketch = (p, host, env) => {
  type Dot = { x: number; y: number; tx: number; ty: number; vx: number; vy: number; red: boolean; delay: number; stray?: boolean };
  let W = 0, H = 0, dot = 4, cw = 9, t = 0, price = 0;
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
    let nameBottom = 0;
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
      return env.reduce
        ? { x: tx, y: ty, tx, ty, vx: 0, vy: 0, red, delay: 0 }
        : { x: tx - 14, y: ty + p.random(-4, 4), tx, ty, vx: 0, vy: 0, red, delay: (tx / W) * 55 + (red ? 40 : 0) };
    });
    const skyTop = Math.max(0, nameTop - nameH * 1.6);
    for (let i = 0; i < (W < 640 ? 50 : 120); i++) {
      const x = p.random(W), y = p.random(skyTop, nameTop + nameH * 0.6);
      pts.push({ x, y, tx: x, ty: y, vx: 0, vy: 0, red: i % 2 === 0, delay: 0, stray: true });
    }
    grain = grainFor(p, W, H, 10);
    cw = W < 640 ? 7 : 9;
    for (let i = 0; i < Math.ceil(W / cw) + 2; i++) next();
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
      const x = x0 + i * cw, c = p.color(k.c >= k.o ? INK.grey : INK.red);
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

    const breath = 0.08 + 1.2 * Math.pow(Math.max(0, Math.sin(fr * 0.011)), 10), reach = W < 640 ? 70 : 100;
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
        let fx = (q.tx - q.x) * 0.03, fy = (q.ty - q.y) * 0.03;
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
    const ox = env.reduce ? 1.5 : 2.5 * Math.sin(fr * 0.01), oy = env.reduce ? 1 : 1.5 * Math.cos(fr * 0.013);
    p.fill(INK.grey);
    for (const q of pts) if (!q.red && fr >= q.delay) p.circle(q.x, q.y, q.stray ? dot * 0.55 : dot);
    p.fill(INK.red);
    for (const q of pts) if (q.red && fr >= q.delay) p.circle(q.x + ox, q.y + oy, q.stray ? dot * 0.55 : dot);
    p.blendMode(p.BLEND);
    p.image(grain, 0, 0);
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

/* MANAR: an order book in dots. Asks rise to the right, bids fall to the left, best prices in red. */
const orderBook: Sketch = (p, host, env) => {
  let W = 0, H = 0, rows = 0, gap = 7, grain: P5.Graphics;
  let trades: { side: number; x: number; life: number }[] = [];
  const t = env.lang === "fr" ? { asks: "Offres", bids: "Demandes" } : { asks: "Asks", bids: "Bids" };
  p.setup = () => {
    ({ W, H } = setup(p, host, env));
    gap = W < 500 ? 6 : 7;
    rows = Math.floor((H - 64) / gap);
    grain = grainFor(p, W, H);
    p.rectMode(p.CENTER);
  };
  p.draw = () => {
    p.background(INK.plate);
    const time = p.frameCount * 0.005, mid = W / 2, top = 30, max = Math.floor((W / 2 - 22) / gap);
    const midRow = Math.round(rows / 2 + (p.noise(99, time * 0.5) - 0.5) * rows * 0.16);
    const hoverRow = inside(p) ? Math.round((p.mouseY - top) / gap) : -99;
    p.noStroke();
    for (let r = 0; r < rows; r++) {
      if (r === midRow) continue;
      const side = r < midRow ? 1 : -1, d = Math.abs(r - midRow), half = side > 0 ? midRow : rows - midRow;
      const depth = Math.pow(d / half, 0.75) * (0.82 + 0.36 * p.noise(r * 0.15, time, side > 0 ? 3 : 9));
      const len = Math.max(1, Math.floor(max * Math.min(1, depth))), y = top + r * gap, hot = Math.abs(r - hoverRow) < 1;
      for (let k = 0; k < len; k++) {
        const x = mid + side * (12 + k * gap), best = d === 1 && k < 3;
        const level = p.noise(r * 0.4, k * 0.25, time * 2), a = (90 + 165 * level) * (1 - k / (max * 1.25));
        if (best || hot) p.fill(255, 59, 48, best ? 255 : 120 + a * 0.5);
        else p.fill(185, 189, 198, a);
        const s = gap * (0.35 + 0.3 * level);
        p.rect(x, y, s, s);
      }
    }
    const midY = top + midRow * gap;
    p.stroke(255, 59, 48, 170);
    p.strokeWeight(1);
    p.line(14, midY, W - 14, midY);
    p.line(mid, top - 8, mid, top + rows * gap);
    if (!env.reduce && p.random() < 0.07) trades.push({ side: p.random() < 0.5 ? -1 : 1, x: p.random(W * 0.1, W * 0.4), life: 1 });
    p.noStroke();
    for (const tr of trades) {
      tr.x *= 0.9;
      tr.life -= 0.025;
      p.fill(255, 59, 48, 255 * tr.life);
      p.circle(mid + tr.side * (12 + tr.x), midY, 5);
    }
    trades = trades.filter(tr => tr.life > 0);
    p.fill(INK.red);
    p.circle(mid, midY, 8);
    label(p, env, t.asks, W - 16, top + 10, "right");
    label(p, env, t.bids, 16, H - 14);
    p.image(grain, 0, 0);
  };
};

/* MAALOUMATI: rules recovered from the Java EE tangle, rebuilt as ordered flows on the same Oracle base. */
const migration: Sketch = (p, host, env) => {
  type Strand = { x: number; y: number; h: [number, number][]; max: number; life: number; o: number };
  type Item = { x: number; y: number; lane: number; red: boolean; passed: boolean; len: number };
  let W = 0, H = 0, gate = 0, dbTop = 0, rad = 0, grain: P5.Graphics, c = { x: 0, y: 0 };
  let lanes: number[] = [], moving: Item[] = [];
  const legacy: Strand[] = [];
  const t = env.lang === "fr"
    ? { legacy: "Java EE", next: "Spring Boot · React", rules: "Règles retrouvées", db: "Oracle, conservée telle quelle" }
    : { legacy: "Java EE", next: "Spring Boot · React", rules: "Recovered rules", db: "Oracle, kept as is" };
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
    dbTop = H * 0.78;
    c = { x: W * 0.2, y: H * 0.42 };
    rad = Math.min(W * 0.16, H * 0.27);
    lanes = [0.16, 0.26, 0.34, 0.42, 0.5, 0.58, 0.66].map(v => H * v);
    for (let i = 0; i < (W < 500 ? 130 : 210); i++) {
      const q = {} as Strand;
      reborn(q);
      q.life = p.random(q.max);
      legacy.push(q);
    }
    if (env.reduce) {
      for (let i = 0; i < 120; i++) {
        const lane = Math.floor(p.random(lanes.length));
        moving.push({ x: p.random(gate, W - 20), y: lanes[lane], lane, red: lane === 0, passed: true, len: p.random(4, 14) });
      }
    }
  };
  p.draw = () => {
    p.background(INK.plate);
    const fr = p.frameCount;
    p.stroke(185, 189, 198, 22);
    p.strokeWeight(1);
    for (const y of lanes) p.line(gate, y, W - 16, y);
    p.noFill();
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
      const s = p.random(legacy) as Strand, lane = p.random() < 0.2 ? 0 : 1 + Math.floor(p.random(lanes.length - 1));
      moving.push({ x: s.x, y: s.y, lane, red: lane === 0, passed: false, len: p.random(4, 14) });
    }
    p.noStroke();
    for (const m of moving) {
      if (!env.reduce) {
        if (!m.passed) {
          m.x += (gate - m.x) * 0.05 + 0.7;
          m.y += (lanes[m.lane] - m.y) * 0.07;
          if (m.x >= gate - 1) m.passed = true;
        } else {
          m.x += m.lane === 0 ? 1.7 : 1.25;
          m.y += (lanes[m.lane] - m.y) * 0.25;
        }
      }
      if (m.passed) { p.fill(m.red ? INK.red : INK.paper); p.rect(m.x - m.len / 2, m.y - 1, m.len, 2); }
      else { p.fill(m.red ? "rgba(255,59,48,.85)" : "rgba(236,236,236,.6)"); p.circle(m.x, m.y, 2.4); }
    }
    moving = moving.filter(m => m.x < W - 18);
    p.stroke(255, 59, 48, 160);
    ctx(p).setLineDash([2, 5]);
    p.line(gate, H * 0.1, gate, dbTop - 12);
    ctx(p).setLineDash([]);
    p.noStroke();
    for (let row = 0; row < 4; row++) {
      for (let x = 18; x < W - 14; x += 9) {
        const tw = env.reduce ? 0.5 : p.noise(x * 0.05, row, fr * 0.01);
        p.fill(185, 189, 198, 55 + tw * 95);
        p.rect(x, dbTop + 10 + row * 9, 5, 5);
      }
    }
    p.stroke(185, 189, 198, 36);
    for (const x of [c.x, W * 0.62, W * 0.84]) p.line(x, x === c.x ? c.y + rad + 8 : lanes[6] + 10, x, dbTop + 4);
    label(p, env, t.legacy, c.x, H * 0.09, "center");
    label(p, env, t.next, W - 18, H * 0.09, "right");
    label(p, env, t.rules, gate + 10, lanes[0] - 9);
    label(p, env, t.db, 18, H - 14);
    p.image(grain, 0, 0);
  };
};

/* AIRPORT BADGES: badge holders orbit access rings; red temporary passes fade out and drift away. */
const access: Sketch = (p, host, env) => {
  type Badge = { k: number; rr: number; a: number; w: number; temp: boolean; life: number };
  let W = 0, H = 0, cx = 0, cy = 0, R = 0, grain: P5.Graphics;
  const badges: Badge[] = [];
  const sq = 0.6;
  const ringR = (k: number) => R * [0.2, 0.42, 0.66, 0.92][k];
  const spawn = (k = 3): Badge => ({ k, rr: ringR(k), a: p.random(p.TWO_PI), w: p.random(0.002, 0.005) * (4 - k * 0.6) * (p.random() < 0.5 ? 1 : -1), temp: p.random() < 0.22, life: p.random(300, 800) });
  const names = env.lang === "fr" ? ["Côté piste", "Zone réservée", "Côté ville", "Public"] : ["Airside", "Restricted", "Landside", "Public"];
  const note = env.lang === "fr" ? "Rouge : accès temporaires" : "Red: temporary passes";
  p.setup = () => {
    ({ W, H } = setup(p, host, env));
    grain = grainFor(p, W, H);
    cx = W * 0.54;
    cy = H * 0.5;
    R = Math.min(W * 0.44, (H * 0.44) / sq);
    for (let i = 0; i < (W < 500 ? 90 : 150); i++) badges.push(spawn(Math.floor(p.random(4))));
  };
  p.draw = () => {
    p.background(INK.plate);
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
      p.stroke(185, 189, 198, 70 - k * 10);
      p.ellipse(cx, cy, ringR(k) * 2, ringR(k) * 2 * sq);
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
    p.fill(255, 59, 48, 60 * pulse);
    p.circle(cx, cy, 30);
    p.fill(INK.red);
    p.circle(cx, cy, 6);
    names.forEach((s, k) => { const y = cy - ringR(k) * sq - 6; if (y > 16) label(p, env, s, cx, y, "center"); });
    label(p, env, note, 18, H - 16);
    p.image(grain, 0, 0);
  };
};

/* CLIENT PORTAL: requests pass a red token check, then move from submitted to in review to done. */
const lifecycle: Sketch = (p, host, env) => {
  type Req = { x: number; y: number; st?: number; sp?: number; done?: boolean };
  let W = 0, H = 0, gateX = 0, gy = 0, base = 0, sp = 11, flash = 0, grain: P5.Graphics;
  let colX: number[] = [], flow: Req[] = [];
  const cols: Req[][] = [[], [], []], cloud: { ox: number; oy: number; ph: number }[] = [];
  const per = 4;
  const t = env.lang === "fr"
    ? { cols: ["Soumise", "En revue", "Traitée"], clients: "Clients" }
    : { cols: ["Submitted", "In review", "Done"], clients: "Clients" };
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
  p.draw = () => {
    p.background(INK.plate);
    const fr = p.frameCount;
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
    for (const f of flow) {
      if (f.st === 0) {
        f.x += (gateX - f.x) * 0.035 * (f.sp ?? 1) + 0.5;
        f.y += (gy - f.y) * 0.06;
        if (f.x > gateX - 2) { f.st = 1; flash = 1; }
      } else {
        const s = slot(0, cols[0].length);
        f.x += (s.x - f.x) * 0.07;
        f.y += (s.y - f.y) * 0.07;
        if (Math.hypot(s.x - f.x, s.y - f.y) < 2) { cols[0].push(f); f.done = true; }
      }
      p.fill(f.st ? INK.red : INK.paper);
      p.circle(f.x, f.y, 5);
    }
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
    p.stroke(255, 59, 48, 110 + 145 * flash);
    p.strokeWeight(1.5 + flash * 2);
    p.circle(gateX, gy, 36 + flash * 12);
    p.stroke(236, 236, 236, 30);
    p.strokeWeight(1);
    p.line(colX[0] - 34, base + 10, colX[2] + 34, base + 10);
    label(p, env, "JWT", gateX, gy + 40, "center");
    t.cols.forEach((s, k) => label(p, env, s, colX[k], base + 30, "center"));
    label(p, env, t.clients, W * 0.12, H * 0.12, "center");
    p.image(grain, 0, 0);
  };
};

/* EXPERIENCE: a seismograph of the career at true time scale; the current role in red. */
const seismograph: Sketch = (p, host, env) => {
  let W = 0, H = 0, grain: P5.Graphics;
  const { roles, experience } = v3Copy[env.lang];
  const current = roles.find(r => r.current)!;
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
  p.setup = () => {
    ({ W, H } = setup(p, host, env));
    grain = grainFor(p, W, H, 6);
  };
  p.draw = () => {
    p.background(INK.bg);
    const time = p.frameCount * 0.02, L = 8, Rr = W - 8, base = H * 0.55, X = (m: number) => p.map(m, 0, TIMELINE_END, L, Rr);
    p.stroke(236, 236, 236, 28);
    p.strokeWeight(1);
    p.line(L, base, Rr, base);
    for (let m = 0; m <= TIMELINE_END; m++) {
      const x = X(m), year = m % 12 === 0;
      p.stroke(236, 236, 236, 28);
      p.line(x, H - 30, x, H - (year ? 42 : 36));
      if (year) label(p, env, String(2025 + m / 12), x + 4, H - 12);
    }
    for (const now of [false, true]) {
      p.noFill();
      p.strokeWeight(now ? 1.6 : 1);
      p.stroke(now ? INK.red : "rgba(236,236,236,.8)");
      p.beginShape();
      for (let x = L; x <= Rr; x += 1.5) {
        const m = p.map(x, L, Rr, 0, TIMELINE_END);
        if ((m >= current.start) !== now) continue;
        const n = (p.noise(x * 0.06, time) - 0.5) * 2 + (p.noise(x * 0.3, time * 2) - 0.5) * 0.8;
        p.vertex(x, base + n * amp(m) * H * 0.42);
      }
      p.endShape();
    }
    for (const r of roles) label(p, env, r.short, X((r.start + Math.min(r.end, TIMELINE_END)) / 2), H * 0.1, "center");
    if (env.reduce || Math.floor(p.frameCount / 30) % 2) { p.noStroke(); p.fill(INK.red); p.circle(Rr - 2, base, 7); }
    if (inside(p)) {
      const m = Math.floor(p.map(p.mouseX, L, Rr, 0, TIMELINE_END));
      if (m >= 0 && m < TIMELINE_END) {
        p.stroke(236, 236, 236, 90);
        p.strokeWeight(1);
        p.line(p.mouseX, H * 0.16, p.mouseX, H - 30);
        label(p, env, `${experience.months[m % 12]} ${2025 + Math.floor(m / 12)}`, Math.min(p.mouseX + 6, W - 80), H * 0.2);
      }
    }
    p.image(grain, 0, 0);
  };
};

/* STACK: projects and tools as a live schema; the focused project also lights its column in the table. */
const schema: Sketch = (p, host, env) => {
  type Node = { l: string; u: number; v: number; proj: number; i: number; x: number; y: number; w: number; h: number };
  let W = 0, H = 0, auto = 0, focused = -1, grain: P5.Graphics, nodes: Node[] = [];
  const N: [string, number, number, number][] = [
    ["Perenity · Manar", 0.22, 0.1, 0], ["PL/SQL", 0.66, 0.06, -1], ["Oracle", 0.8, 0.24, -1], ["Maaloumati", 0.42, 0.36, 1],
    ["Spring Boot", 0.84, 0.5, -1], ["React", 0.14, 0.5, -1], ["JUnit", 0.74, 0.9, -1], ["Airport badges", 0.54, 0.66, 2],
    ["Keycloak", 0.86, 0.7, -1], ["PostgreSQL", 0.2, 0.76, -1], ["Client portal", 0.4, 0.92, 3], ["TypeScript", 0.14, 0.3, -1], ["JWT", 0.1, 0.94, -1],
  ];
  const E = [[0, 1], [0, 2], [1, 2], [3, 2], [3, 4], [3, 5], [3, 6], [3, 8], [7, 4], [7, 5], [7, 8], [7, 9], [7, 6], [10, 9], [10, 5], [10, 4], [10, 12], [5, 11]];
  const flow = E.flatMap((_, k) => [0, 0.5].map(o => ({ e: k, t: (o + k * 0.13) % 1, sp: 0.003 + (k % 3) * 0.0015 })));
  const cells = () => host.closest("section")?.querySelectorAll<HTMLElement>("[data-col]") ?? [];
  const focus = (i: number) => {
    if (i === focused) return;
    focused = i;
    cells().forEach(c => c.classList.toggle("v3-hl", Number(c.dataset.col) === i));
  };
  p.setup = () => {
    ({ W, H } = setup(p, host, env));
    grain = grainFor(p, W, H, 6);
    nodes = N.map(([l, u, v, proj], i) => ({ l, u, v, proj, i, x: 0, y: 0, w: 0, h: 0 }));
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
    const hover = nodes.find(n => n.proj >= 0 && Math.abs(p.mouseX - n.x) < n.w / 2 && Math.abs(p.mouseY - n.y) < n.h / 2);
    if (!env.reduce && p.frameCount % 200 === 0) auto = (auto + 1) % 4;
    const fp = hover ? hover.proj : auto, f = nodes.find(n => n.proj === fp)!;
    focus(fp);
    const on = (e: number[]) => e[0] === f.i || e[1] === f.i, lit = new Set([f.i]);
    E.forEach(e => { if (on(e)) { lit.add(e[0]); lit.add(e[1]); } });
    E.forEach(e => {
      const a = nodes[e[0]], b = nodes[e[1]];
      p.stroke(on(e) ? INK.red : "rgba(185,189,198,.3)");
      p.strokeWeight(on(e) ? 1.6 : 1);
      p.line(a.x, a.y, b.x, b.y);
    });
    p.noStroke();
    for (const fl of flow) {
      const e = E[fl.e], a = nodes[e[0]], b = nodes[e[1]];
      if (!env.reduce) fl.t = (fl.t + fl.sp) % 1;
      p.fill(on(e) ? INK.red : INK.grey);
      p.circle(p.lerp(a.x, b.x, fl.t), p.lerp(a.y, b.y, fl.t), on(e) ? 5 : 3);
    }
    p.textAlign(p.CENTER, p.CENTER);
    for (const n of nodes) {
      const l = lit.has(n.i), isF = n === f;
      p.stroke(isF || l ? INK.red : "rgba(236,236,236,.4)");
      p.strokeWeight(1);
      p.fill(n.proj >= 0 ? (isF ? INK.red : INK.paper) : INK.plate);
      p.rect(n.x - n.w / 2, n.y - n.h / 2, n.w, n.h, 3);
      p.noStroke();
      p.fill(n.proj >= 0 ? (isF ? INK.paper : INK.bg) : l ? "#ffb3ad" : INK.paper);
      p.text(n.l, n.x, n.y + 1);
    }
    p.image(grain, 0, 0);
  };
};

/* CONTACT: a halftone sea that swells and ripples red where the cursor passes, clear of the text. */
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
        if (hot > 0.2) p.fill(255, 59, 48, 200 * hot + 40);
        else p.fill(185, 189, 198, 70 + 120 * fade * s);
        p.circle(x, y, size);
      }
    }
  };
};

export const sketches = { hero, orderBook, migration, access, lifecycle, seismograph, schema, sea } satisfies Record<string, Sketch>;
export type SketchName = keyof typeof sketches;
