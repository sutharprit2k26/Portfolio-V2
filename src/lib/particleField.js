// Turns a colour grid into particles that scatter on hover and spring back home.
const FIELD_B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

// Builds particles from a colour grid: 2 chars per cell (12-bit colour, base64), '..' for empty cells.
export function buildField(data, cols, rows, w, h) {
  const cell = w / cols, pts = [], mask = new Uint8Array(cols * rows);
  const cx = w / 2, cy = h * 0.42, maxD = 0.62 * Math.max(w, h);
  for (let i = 0; i < cols * rows; i++) {
    const a = data[2 * i];
    if (a === '.' || a === undefined) continue;
    const v = (FIELD_B64.indexOf(a) << 6) | FIELD_B64.indexOf(data[2 * i + 1]);
    const r = ((v >> 8) & 15) * 17, g = ((v >> 4) & 15) * 17, b = (v & 15) * 17;
    const hx = ((i % cols) + 0.5) * cell, hy = (Math.floor(i / cols) + 0.5) * cell;
    const core = 1 - Math.min(1, Math.hypot(hx - cx, hy - cy) / maxD);
    pts.push({ hx, hy, x: hx, y: hy, vx: 0, vy: 0, s: 0.65 + 1.25 * Math.pow(core, 1.6), col: 'rgb(' + r + ',' + g + ',' + b + ')' });
    mask[i] = 1;
  }
  return { pts, mask, cell, cols, rows, w, mix: 0, wasOn: false };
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

// Advances and draws the field. on: hovering. m: pointer {x, y} or null. Returns how visible the particles are (0..1).
export function stepField(F, ctx, on, m) {
  if (on && !F.wasOn) {
    for (const p of F.pts) {
      const dx = p.x - (m ? m.x : p.x), dy = p.y - (m ? m.y : p.y), d = Math.hypot(dx, dy) || 1, f = Math.max(0, 1 - d / 260) * 7;
      p.vx += (dx / d) * f + (Math.random() - 0.5) * 2.2;
      p.vy += (dy / d) * f + (Math.random() - 0.5) * 2.2;
    }
  }
  F.wasOn = on;
  if (!on && F.mix <= 0) return 0;
  const k = on ? 0.014 : 0.09, damp = on ? 0.9 : 0.76;
  let disp = 0;
  for (const p of F.pts) {
    if (on) {
      p.vx += (Math.random() - 0.5) * 0.35; p.vy += (Math.random() - 0.5) * 0.35;
      if (m) {
        const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy);
        if (d < 75 && d > 0.1) { const f = (1 - d / 75) * 2.6; p.vx += (dx / d) * f; p.vy += (dy / d) * f; }
      }
    }
    p.vx += (p.hx - p.x) * k; p.vy += (p.hy - p.y) * k;
    p.vx *= damp; p.vy *= damp;
    p.x += p.vx; p.y += p.vy;
    disp += Math.abs(p.x - p.hx) + Math.abs(p.y - p.hy);
  }
  disp /= F.pts.length;
  if (on) F.mix = Math.min(1, F.mix + 0.12);
  else if (disp < 0.35) F.mix = Math.max(0, F.mix - 0.08);
  if (F.mix > 0) {
    ctx.globalAlpha = F.mix;
    for (const p of F.pts) { ctx.fillStyle = p.col; ctx.fillRect(p.x - p.s, p.y - p.s, p.s * 2, p.s * 2); }
    ctx.globalAlpha = 1;
  }
  return F.mix;
}
