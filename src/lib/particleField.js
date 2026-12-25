// Turns a colour grid into particles that scatter on hover and spring back home.
const FIELD_B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

// Builds the hover dots from the avatar's colour grid: every second cell, so the dots are small with gaps between them.
export function buildField(data, cols, rows, w, h, stride = 2) {
  const cell = w / cols, pts = [], mask = new Uint8Array(cols * rows);
  for (let i = 0; i < cols * rows; i++) {
    const a = data[2 * i];
    if (a === '.' || a === undefined) continue;
    mask[i] = 1;
    const c = i % cols, r = Math.floor(i / cols);
    if (c % stride || r % stride) continue;
    const v = (FIELD_B64.indexOf(a) << 6) | FIELD_B64.indexOf(data[2 * i + 1]);
    const lift = (n) => Math.min(255, Math.round(n * 17 * 1.18 + 10));
    pts.push({ hx: (c + 0.5) * cell, hy: (r + 0.5) * cell, col: c, r: lift((v >> 8) & 15), g: lift((v >> 4) & 15), b: lift(v & 15) });
  }
  return { pts, mask, cell, cols, rows, w, h, mix: 0, px: w / 2, py: h / 2, last: 0 };
}

// True when (x, y) is on or next to a filled cell of the figure.
export function hitField(F, x, y) {
  const c = Math.floor(x / F.cell), r = Math.floor(y / F.cell);
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const cc = c + dx, rr = r + dy;
    if (cc >= 0 && rr >= 0 && cc < F.cols && rr < F.rows && F.mask[rr * F.cols + cc]) return true;
  }
  return false;
}

// Hover effect after "Keep Everything Connected" (Lalit, Dribbble): the picture becomes small faded dots in its own colours;
// in the columns near the pointer, dots slide toward it, brighten, and leave thin streaks back to where they belong.
// Nothing leaves the picture, so there is never a hole. Every value eases, so it reverses at any moment.
// Returns how far the dots have replaced the picture (0..1).
export function stepField(F, ctx, on, m) {
  const now = performance.now(), dt = Math.min(0.05, F.last ? (now - F.last) / 1000 : 0.016);
  F.last = now;
  const ease = (rate) => 1 - Math.exp(-dt * rate);
  F.mix += ((on ? 1 : 0) - F.mix) * ease(on ? 7 : 5);
  if (!on && F.mix < 0.004) { F.mix = 0; return 0; }
  if (m) { F.px += (m.x - F.px) * ease(10); F.py += (m.y - F.py) * ease(10); }
  const show = Math.min(1, F.mix / 0.6), t = now / 1000, sx = 2 * 34 * 34, sy = 2 * 78 * 78;
  ctx.lineWidth = 1.2;
  for (const p of F.pts) {
    const dx = p.hx - F.px, dyc = p.hy - F.py;
    const f = Math.exp(-(dx * dx) / sx - (dyc * dyc) / sy) * F.mix;
    if (f < 0.03) {
      ctx.fillStyle = `rgba(${p.r},${p.g},${p.b},${(0.78 * show).toFixed(3)})`;
      ctx.fillRect(p.hx - 1.1, p.hy - 1.1, 2.2, 2.2);
      continue;
    }
    const dy = -dyc * 0.62 * f + Math.sin(t * 3.8 + p.col * 1.7) * 5 * f, y = p.hy + dy;
    ctx.strokeStyle = `rgba(${p.r},${p.g},${p.b},${(0.25 + 0.55 * f).toFixed(3)})`;
    ctx.beginPath(); ctx.moveTo(p.hx, p.hy); ctx.lineTo(p.hx, y); ctx.stroke();
    const k = 0.85 * f, r = Math.round(p.r + (255 - p.r) * k), g = Math.round(p.g + (255 - p.g) * k), b = Math.round(p.b + (255 - p.b) * k);
    ctx.fillStyle = `rgba(${r},${g},${b},${(0.78 + 0.22 * f).toFixed(3)})`;
    const rad = 1.1 + 1.4 * f;
    ctx.beginPath(); ctx.arc(p.hx, y, rad, 0, 6.2832); ctx.fill();
  }
  return show;
}
