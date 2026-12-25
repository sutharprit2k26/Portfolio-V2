// Scroll story: ~4,200 glowing beads behind the page that change shape per section.
// 0 avatar (hero) · 1 helix (focus, ask) · 2 sphere (work) · 3 curtain (experience) · 4 dust (skills) · 5 terrain (contact)
import { AVATAR_COLS, AVATAR_GRID, AVATAR_ROWS } from './avatarParticles.js';

// Shared with the hero: where the avatar sits, and how far it has dissolved on hover.
export const storyLink = { avBox: null };

const SECTIONS = [['top', 0], ['focus', 1], ['ask', 1], ['work', 2], ['experience', 3], ['skills', 4], ['contact', 5]];
const N = 4200;
const TINTS = ['rgba(230,222,255,', 'rgba(190,176,255,', 'rgba(157,170,255,'];

const rnd = (n) => { const x = Math.sin(n * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };

let cache = null;
function points() {
  if (cache) return cache;
  const cells = [];
  for (let i = 0; i < AVATAR_COLS * AVATAR_ROWS; i++) {
    if (AVATAR_GRID[2 * i] !== '.') cells.push([((i % AVATAR_COLS) + 0.5) / AVATAR_COLS, (Math.floor(i / AVATAR_COLS) + 0.5) / AVATAR_ROWS]);
  }
  const pts = [];
  for (let i = 0; i < N; i++) {
    const c = cells[Math.floor((i * cells.length) / N)];
    pts.push({ ax: c[0], ay: c[1], r1: rnd(i), r2: rnd(i + 3e3), r3: rnd(i + 7e3), big: rnd(i + 9e3) < 0.05, tint: Math.floor(rnd(i + 5e3) * 3) });
  }
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 48;
  const sx = sprite.getContext('2d'), g = sx.createRadialGradient(24, 24, 0, 24, 24, 24);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(214,200,255,0.55)'); g.addColorStop(1, 'rgba(157,140,255,0)');
  sx.fillStyle = g; sx.fillRect(0, 0, 48, 48);
  cache = { pts, sprite };
  return cache;
}

// A float from 0 (hero) to 5 (contact), from where each section sits around the middle of the viewport.
export function storyStage() {
  const vh = window.innerHeight;
  if (!vh) return 0;
  const mid = vh / 2, marks = [];
  for (const [id, s] of SECTIONS) {
    const el = document.getElementById(id);
    if (!el) continue;
    const r = el.getBoundingClientRect();
    marks.push({ c: r.top + Math.min(r.height, vh) / 2, s });
  }
  if (!marks.length) return 0;
  // On tall screens the hero's centre sits above the middle of the viewport at the top of the page,
  // which would start the story before any scrolling. Pin the first mark so the story waits for a scroll.
  marks[0].c = Math.max(marks[0].c + window.scrollY, mid) - window.scrollY;
  if (mid <= marks[0].c) return marks[0].s;
  for (let i = 0; i < marks.length - 1; i++) {
    const a = marks[i], b = marks[i + 1];
    if (mid >= a.c && mid <= b.c) return a.s + (b.s - a.s) * ((mid - a.c) / Math.max(1, b.c - a.c));
  }
  return marks[marks.length - 1].s;
}

function shape(s, p, i, w, h, t, box) {
  if (s === 0) return { x: box.x + p.ax * box.w, y: box.y + p.ay * box.h, a: 1 };
  if (s === 1) {
    const ph = p.r1 * Math.PI * 9 + t * 0.0008 + (i % 2) * Math.PI, z = Math.cos(ph);
    return { x: w * (0.06 + 0.88 * p.r1), y: h * 0.52 + Math.sin(ph) * h * 0.17 + (p.r2 - 0.5) * 10, a: 0.35 + (0.35 * (z + 1)) / 2 };
  }
  if (s === 2) {
    const k = i + 0.5, phi = Math.acos(1 - (2 * k) / N), th = Math.PI * (1 + Math.sqrt(5)) * k + t * 0.00025;
    const R = Math.min(w, h) * 0.3, z = Math.sin(th) * Math.sin(phi);
    return { x: w * 0.8 + Math.cos(th) * Math.sin(phi) * R, y: h * 0.5 + Math.cos(phi) * R, a: 0.25 + (0.6 * (z + 1)) / 2 };
  }
  if (s === 3) {
    const row = i % 9, x = w * (-0.05 + 1.1 * p.r1);
    return { x, y: h * 0.5 + Math.sin(x * 0.006 + t * 0.0009 + row * 0.45) * h * 0.14 + (row - 4) * 16 + Math.sin(x * 0.02 + row) * 6, a: 0.55 };
  }
  if (s === 4) {
    return { x: (p.r1 * w + t * 0.01 * (p.r3 - 0.5) * 6 + w) % w, y: (p.r2 * h + t * 0.006 * (p.r3 + 0.2)) % h, a: 0.3 };
  }
  const gx = i % 105, gz = Math.floor(i / 105) % 40, d = gz / 40, sc = 0.35 + d * 0.65;
  return {
    x: w / 2 + (gx / 104 - 0.5) * w * 1.3 * sc,
    y: h * 0.6 + d * h * 0.38 + Math.sin(gx * 0.22 + t * 0.0011) * Math.cos(gz * 0.35 + t * 0.0007) * 18 * sc,
    a: 0.2 + 0.7 * d,
  };
}

export function drawStory(ctx, w, h, t, still, cvRect) {
  const { pts, sprite } = points();
  const f = storyStage();
  const sA = Math.floor(f), sB = Math.min(5, sA + 1), k = f - sA, e = k * k * (3 - 2 * k);
  const T = still ? 0 : t;
  let box = { x: w * 0.6, y: h * 0.2, w: w * 0.3, h: h * 0.6 };
  if (storyLink.avBox) {
    const r = storyLink.avBox.getBoundingClientRect();
    box = { x: r.left - cvRect.left, y: r.top - cvRect.top, w: r.width, h: r.height };
  }
  // The picture itself always stays visible; the beads only appear once they leave it.
  if (f < 0.02) return;

  ctx.globalCompositeOperation = 'lighter';
  const swirl = Math.sin(Math.PI * k);
  for (let i = 0; i < N; i++) {
    const p = pts[i];
    const A = shape(sA, p, i, w, h, T, box), B = sB === sA ? A : shape(sB, p, i, w, h, T, box);
    const ang = p.r3 * Math.PI * 2 + T * 0.0004;
    let x = A.x + (B.x - A.x) * e + Math.cos(ang) * swirl * 90 * p.r2;
    let y = A.y + (B.y - A.y) * e + Math.sin(ang) * swirl * 60 * p.r1;
    if (!still) { x += Math.sin(T * 0.0013 + i) * 1.2; y += Math.cos(T * 0.0011 + i * 1.3) * 1.2; }
    let a = A.a + (B.a - A.a) * e;
    if (sA === 0) a *= e * e; // invisible over the picture, fading in as they stream away from it
    if (p.big) { ctx.globalAlpha = a * 0.85; ctx.drawImage(sprite, x - 6, y - 6, 12, 12); }
    else { ctx.globalAlpha = 1; ctx.fillStyle = TINTS[p.tint] + a.toFixed(3) + ')'; ctx.fillRect(x - 0.8, y - 0.8, 1.6, 1.6); }
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}
