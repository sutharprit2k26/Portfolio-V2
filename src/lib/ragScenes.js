// Five animated scenes for the RAG pipeline, drawn on a 2D canvas.
// scene: -1 idle, 0 documents, 1 embeddings, 2 retrieve, 3 LLM, 4 answer. k = ms since the scene started.
export function drawRagScene(S, ctx, R, t, scene, k, still) {
  // Draws one RAG scene into region R ({x, y, w, h}) of ctx. k = ms since the scene started.
  const cx = R.x + R.w / 2, cy = R.y + R.h / 2, TAU = Math.PI * 2;
  const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const ease = (v) => 1 - Math.pow(1 - Math.min(1, Math.max(0, v)), 3);
  const cream = (a) => 'rgba(226,230,245,' + a.toFixed(3) + ')';
  const gold = (a) => 'rgba(157,170,255,' + a.toFixed(3) + ')';
  const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
  const T = still ? 4000 : t;

  if (scene < 0) {
    // Idle: the question waits in a search bar above a shelf of documents, with a slow scan across them.
    for (let i = 0; i < 46; i++) {
      const x = R.x + rnd(i) * R.w + Math.sin(T / 2400 + i) * 8, y = R.y + rnd(i + 99) * R.h + Math.cos(T / 2900 + i * 1.7) * 6;
      ctx.fillStyle = i % 7 === 0 ? gold(0.4) : cream(0.14); ctx.beginPath(); ctx.arc(x, y, i % 7 === 0 ? 1.8 : 1.2, 0, TAU); ctx.fill();
    }
    const small = R.w < 520, q = 'How does the RAG app answer a question?';
    // Search bar with the question typing in, holding, then clearing, on a 9 s loop.
    const bw = Math.min(R.w - 40, 460), bh = small ? 40 : 46, bx = cx - bw / 2, by = R.y + R.h * (small ? 0.16 : 0.18);
    ctx.fillStyle = 'rgba(255,252,247,0.06)'; ctx.strokeStyle = gold(0.45); ctx.lineWidth = 1; rr(bx, by, bw, bh, bh / 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = gold(0.9); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(bx + 22, by + bh / 2 - 1, 5.5, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx + 26, by + bh / 2 + 3); ctx.lineTo(bx + 30, by + bh / 2 + 7); ctx.stroke();
    const loop = still ? 5000 : T % 9000, typed = Math.min(q.length, Math.floor(Math.max(0, loop - 400) / 55));
    const fadeOut = loop > 8200 ? 1 - (loop - 8200) / 800 : 1;
    ctx.font = '500 ' + (small ? 13 : 15) + 'px Geist, system-ui, sans-serif';
    let text = q.slice(0, typed);
    while (text && ctx.measureText(text).width > bw - 60) text = text.slice(1);
    ctx.fillStyle = cream(0.92 * fadeOut); ctx.fillText(text, bx + 42, by + bh / 2 + 5);
    if (Math.floor(T / 450) % 2 === 0) { ctx.fillStyle = gold(1); ctx.fillRect(bx + 43 + ctx.measureText(text).width, by + bh / 2 - 8, 2, 16); }
    // Shelf of document cards; a scan line passes over them once the question is typed.
    const n = small ? 4 : 6, gap = small ? 12 : 16, dw = Math.min(72, (R.w - 40 - gap * (n - 1)) / n), dh = dw * 1.28;
    const sx0 = cx - (n * dw + (n - 1) * gap) / 2, sy = by + bh + (R.h - (by - R.y) - bh - dh) / 2 - 6;
    const scanT = still ? -1 : (loop - (400 + q.length * 55)) / 2600, scanX = sx0 - 30 + scanT * (n * (dw + gap) + 60);
    for (let i = 0; i < n; i++) {
      const x = sx0 + i * (dw + gap), y = sy + Math.sin(T / 1700 + i * 1.3) * 4, mid = x + dw / 2;
      const hit = scanT > 0 && scanT < 1.2 ? Math.max(0, 1 - Math.abs(scanX - mid) / 70) : 0, pick = i % 3 === 1;
      ctx.fillStyle = 'rgba(255,252,247,' + (0.06 + hit * 0.06).toFixed(3) + ')'; ctx.strokeStyle = hit > 0.1 && pick ? gold(0.5 + hit * 0.5) : cream(0.22 + hit * 0.2); ctx.lineWidth = 1;
      rr(x, y, dw, dh, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = gold(0.7); ctx.fillRect(x + 9, y + 10, dw * 0.38, 3.5);
      for (let l = 0; l < 4; l++) { ctx.fillStyle = cream(0.32); ctx.fillRect(x + 9, y + 20 + l * 8, (0.5 + rnd(i * 5 + l) * 0.35) * (dw - 18), 2.5); }
    }
    if (scanT > 0 && scanT < 1.2) {
      const g = ctx.createLinearGradient(scanX - 50, 0, scanX, 0); g.addColorStop(0, gold(0)); g.addColorStop(1, gold(0.22));
      ctx.fillStyle = g; ctx.fillRect(scanX - 50, sy - 10, 50, dh + 20); ctx.fillStyle = gold(0.9); ctx.fillRect(scanX - 1, sy - 10, 2, dh + 20);
    }
    ctx.font = '600 12px Geist, system-ui, sans-serif'; ctx.fillStyle = gold(0.85); ctx.textAlign = 'center';
    ctx.fillText('Press Run to answer it', cx, Math.min(R.y + R.h - 16, sy + dh + 32)); ctx.textAlign = 'left';
    return;
  }

  if (scene === 0) {
    // Documents: pages float up through the frame, then a laser slices them into chunks.
    const cut = ease((k - 900) / 900);
    for (let i = 0; i < 14; i++) {
      const z = 0.55 + rnd(i + 3) * 0.75, dw = 74 * z, dh = 96 * z;
      const span = R.h + dh * 2, rise = (T * (0.018 + z * 0.02) + rnd(i + 7) * span) % span;
      const x = R.x + rnd(i + 11) * (R.w - dw), y = R.y + R.h + dh - rise;
      const rot = (rnd(i + 5) - 0.5) * 0.5 + Math.sin(T / 1500 + i) * 0.05, a = Math.min(1, k / 600) * (0.35 + z * 0.55);
      ctx.save(); ctx.translate(x + dw / 2, y + dh / 2); ctx.rotate(rot);
      for (let c = 0; c < 3; c++) {
        const gap = cut * 9 * z, ox = (c - 1) * cut * 7 * z, oy = (c - 1) * gap, py = -dh / 2 + (dh / 3) * c;
        ctx.globalAlpha = a; ctx.fillStyle = 'rgba(255,252,247,0.07)'; ctx.strokeStyle = cut > 0.05 ? gold(0.55) : cream(0.4); ctx.lineWidth = 1;
        rr(-dw / 2 + ox, py + oy, dw, dh / 3 - 1, 5 * z); ctx.fill(); ctx.stroke();
        if (c === 0) { ctx.fillStyle = gold(0.8); ctx.fillRect(-dw / 2 + ox + 7 * z, py + oy + 7 * z, dw * 0.35, 4 * z); }
        for (let l = 0; l < 3; l++) {
          if (c === 0 && l === 0) continue;
          const lw = (0.45 + rnd(i * 9 + c * 3 + l) * 0.4) * dw;
          ctx.fillStyle = cream(0.45); ctx.fillRect(-dw / 2 + ox + 7 * z, py + oy + (7 + l * 9) * z, lw - 14 * z, 2.5 * z);
        }
      }
      ctx.restore(); ctx.globalAlpha = 1;
    }
    if (k > 700 && k < 2100) {
      const lx = R.x + ease((k - 700) / 1300) * R.w;
      const g = ctx.createLinearGradient(lx - 60, 0, lx, 0); g.addColorStop(0, gold(0)); g.addColorStop(1, gold(0.35));
      ctx.fillStyle = g; ctx.fillRect(lx - 60, R.y, 60, R.h);
      ctx.fillStyle = gold(1); ctx.shadowColor = gold(0.9); ctx.shadowBlur = 16; ctx.fillRect(lx - 1, R.y, 2, R.h); ctx.shadowBlur = 0;
    }
    return;
  }

  if (scene === 1) {
    // Embeddings: a starfield rushing past and a rotating double helix of vector points.
    for (let i = 0; i < 130; i++) {
      const zz = 1 - ((T * 0.00012 + rnd(i)) % 1), sx = (rnd(i + 50) - 0.5) * 2, sy = (rnd(i + 80) - 0.5) * 2;
      const p = 0.35 / (zz + 0.05), x = cx + sx * R.w * 0.25 * p, y = cy + sy * R.h * 0.25 * p;
      if (x < R.x - 40 || x > R.x + R.w + 40 || y < R.y - 40 || y > R.y + R.h + 40) continue;
      ctx.fillStyle = cream(Math.min(0.6, (1 - zz) * 0.7)); ctx.beginPath(); ctx.arc(x, y, Math.min(2.4, 0.4 + (1 - zz) * 2), 0, TAU); ctx.fill();
    }
    const N = 46, grow = ease(k / 1200), a = T * 0.0016;
    const pts = [];
    for (let i = 0; i < N; i++) {
      const x = cx + (i / (N - 1) - 0.5) * R.w * 0.86 * grow, ph = i * 0.33 + a;
      for (let s = 0; s < 2; s++) {
        const q = ph + s * Math.PI;
        pts.push({ x, y: cy + Math.sin(q) * R.h * 0.3 * grow, z: Math.cos(q), s, i });
      }
    }
    for (let i = 0; i < N; i += 2) {
      const p1 = pts[i * 2], p2 = pts[i * 2 + 1];
      ctx.strokeStyle = cream(0.12 + 0.1 * (1 - Math.abs(p1.z))); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
    }
    pts.sort((p, q) => p.z - q.z);
    for (const p of pts) {
      const d = (p.z + 1) / 2;
      ctx.fillStyle = p.s ? cream(0.35 + d * 0.6) : gold(0.35 + d * 0.65);
      if (d > 0.8) { ctx.shadowColor = gold(0.9); ctx.shadowBlur = 12; }
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.6 + d * 3, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
    }
    const vecs = ['[0.12, -0.48, 0.91, ...]', '[-0.33, 0.07, 0.64, ...]', '[0.81, 0.22, -0.15, ...]'];
    ctx.font = '500 12px Geist, system-ui, sans-serif';
    vecs.forEach((v, j) => {
      const p = pts.find((q) => q.i === 8 + j * 14 && q.s === 0); if (!p) return;
      ctx.fillStyle = cream(0.75 * ease((k - 900 - j * 300) / 600)); const vw = ctx.measureText(v).width; ctx.fillText(v, p.x + 10 + vw > R.x + R.w - 8 ? p.x - 10 - vw : p.x + 10, p.y - 10);
    });
    return;
  }

  if (scene === 2) {
    // Retrieve: a rotating vector space; the query pings outward and links to its nearest neighbours.
    if (!S.cloud) {
      S.cloud = [];
      const centers = [[-0.6, -0.2, 0.1], [0.5, 0.3, -0.2], [0.1, -0.5, 0.5], [0.2, 0.4, 0.6]];
      for (let i = 0; i < 110; i++) {
        const c = centers[i % 4], r = 0.42;
        S.cloud.push([c[0] + (rnd(i + 1) - 0.5) * r * 2, c[1] + (rnd(i + 2) - 0.5) * r * 2, c[2] + (rnd(i + 4) - 0.5) * r * 2]);
      }
      const q = [0.3, 0.15, 0.15];
      S.nn = S.cloud.map((p, i) => ({ i, d: Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) })).sort((u, v) => u.d - v.d).slice(0, 6).map((o) => o.i);
      S.query = q;
    }
    const a = T * 0.00035, ca = Math.cos(a), sa = Math.sin(a), sc = Math.min(R.w * 0.36, R.h * 0.62);
    const proj = (p) => { const x = p[0] * ca - p[2] * sa, z = p[0] * sa + p[2] * ca, s = 2.4 / (3 - z); return { x: cx + x * sc * s * 1.4, y: cy + p[1] * sc * s, z, s }; };
    const show = ease(k / 700), link = ease((k - 700) / 900), Q = proj(S.query);
    const nn = new Set(S.nn);
    S.cloud.forEach((p, i) => {
      const P = proj(p), hit = nn.has(i) && link > 0;
      ctx.fillStyle = hit ? gold(0.95) : cream((0.2 + (P.z + 1) * 0.2) * show);
      if (hit) { ctx.shadowColor = gold(0.9); ctx.shadowBlur = 14; }
      ctx.beginPath(); ctx.arc(P.x, P.y, (hit ? 3.6 : 1.8) * P.s, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
      if (hit) { ctx.strokeStyle = gold(0.8 * link); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(Q.x, Q.y); ctx.lineTo(Q.x + (P.x - Q.x) * link, Q.y + (P.y - Q.y) * link); ctx.stroke(); }
    });
    for (let r = 0; r < 3; r++) {
      const ph = ((T / 1400) + r / 3) % 1;
      ctx.strokeStyle = gold((1 - ph) * 0.6 * show); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(Q.x, Q.y, 8 + ph * 120, 0, TAU); ctx.stroke();
    }
    ctx.fillStyle = '#EEF0FF'; ctx.shadowColor = gold(1); ctx.shadowBlur = 22; ctx.beginPath(); ctx.arc(Q.x, Q.y, 7, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
    ctx.font = '600 12px Geist, system-ui, sans-serif'; ctx.fillStyle = cream(0.9 * show); ctx.fillText('query', Q.x + 12, Q.y - 12);
    return;
  }

  if (scene === 3) {
    // LLM: signals race through a layered network and tokens stream out of the last layer.
    const layers = [5, 8, 9, 8, 4], L = layers.length;
    const nodes = layers.map((n, l) => Array.from({ length: n }, (_, j) => ({ x: R.x + R.w * (0.14 + l * 0.15), y: cy + (j - (n - 1) / 2) * Math.min(30, R.h / (n + 1)) })));
    const show = ease(k / 600);
    ctx.lineWidth = 1;
    for (let l = 0; l < L - 1; l++) for (const p of nodes[l]) for (const q of nodes[l + 1]) { ctx.strokeStyle = cream(0.06 * show); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
    const act = nodes.map((ns) => ns.map(() => 0));
    for (let s = 0; s < 60; s++) {
      const period = 1400, start = rnd(s) * period, ph = (((T + start) % period) / period) * (L - 1), l = Math.floor(ph), f = ph - l;
      if (l >= L - 1) continue;
      const i = Math.floor(rnd(s + 7 + Math.floor((T + start) / period) * 13) * layers[l]), j = Math.floor(rnd(s + 9 + l * 3 + Math.floor((T + start) / period)) * layers[l + 1]);
      const p = nodes[l][i], q = nodes[l + 1][j];
      const x = p.x + (q.x - p.x) * f, y = p.y + (q.y - p.y) * f;
      ctx.strokeStyle = gold(0.25 * show); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(x, y); ctx.stroke();
      ctx.fillStyle = gold(show); ctx.shadowColor = gold(0.9); ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(x, y, 2.4, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
      act[l + 1][j] = Math.max(act[l + 1][j], f); act[l][i] = Math.max(act[l][i], 1 - f);
    }
    nodes.forEach((ns, l) => ns.forEach((p, j) => {
      const v = act[l][j];
      ctx.fillStyle = v > 0.5 ? gold(0.6 + v * 0.4) : cream(0.35 * show); if (v > 0.5) { ctx.shadowColor = gold(0.8); ctx.shadowBlur = 14; }
      ctx.beginPath(); ctx.arc(p.x, p.y, 4 + v * 2.5, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
      ctx.strokeStyle = cream(0.4 * show); ctx.lineWidth = 1; ctx.stroke();
    }));
    const words = ['The', 'app', 'finds', 'the', 'right', 'passages', 'then', 'writes', 'the', 'answer'];
    ctx.font = '600 14px Geist, system-ui, sans-serif';
    for (let w = 0; w < 6; w++) {
      const ph = ((T / 2600) + w / 6) % 1, word = words[(Math.floor(T / 2600 + w / 6) * 6 + w) % words.length];
      const out = nodes[L - 1][w % layers[L - 1]];
      const x = out.x + 20 + ph * (R.x + R.w - out.x - 80), y = out.y + Math.sin(ph * 6 + w) * 10;
      ctx.fillStyle = cream(Math.sin(ph * Math.PI) * 0.9 * show); ctx.fillText(word, x, y + 4);
    }
    return;
  }

  if (scene === 4) {
    // Answer: an answer card types itself out, cites its sources, and sparks on completion.
    const q = 'How does the RAG app answer a question?';
    const ans = 'It finds the most relevant passages with embeddings and TF-IDF, then the LLM writes an answer grounded in them.';
    const small = R.w < 560, fs = small ? 15 : 17, lh = small ? 22 : 26, cw = Math.min(560, R.w * 0.9), chh = Math.min(R.h - 24, small ? 210 : 168), x = cx - cw / 2, y = cy - chh / 2, show = ease(k / 500);
    ctx.globalAlpha = show;
    ctx.fillStyle = 'rgba(255,252,247,0.08)'; ctx.strokeStyle = gold(0.5); ctx.lineWidth = 1.2; rr(x, y + (1 - show) * 20, cw, chh, 16); ctx.fill(); ctx.stroke();
    ctx.font = '500 13px Geist, system-ui, sans-serif'; ctx.fillStyle = cream(0.6); ctx.fillText(q, x + 22, y + 32);
    const n = still ? ans.length : Math.floor(Math.max(0, k - 500) / 22), shown = ans.slice(0, n);
    ctx.font = '500 ' + fs + 'px Geist, system-ui, sans-serif'; ctx.fillStyle = cream(0.95);
    const words = shown.split(' '); let line = '', ly = y + 66;
    for (let i = 0; i < words.length; i++) {
      const test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > cw - 44 && line) { ctx.fillText(line, x + 22, ly); line = words[i]; ly += lh; } else line = test;
    }
    ctx.fillText(line, x + 22, ly);
    if (n < ans.length && Math.floor(T / 400) % 2 === 0) { const lw = ctx.measureText(line).width; ctx.fillStyle = gold(1); ctx.fillRect(x + 24 + lw, ly - 14, 2, 18); }
    const doneK = 500 + ans.length * 22;
    if (still || k > doneK) {
      const d = still ? 1 : ease((k - doneK) / 500);
      ctx.font = '600 12px Geist, system-ui, sans-serif';
      let sx = x + 22;
      ['Sources', 'passage 1', 'passage 2', 'passage 3'].forEach((s, i) => {
        const tw = ctx.measureText(s).width;
        if (i === 0) { ctx.fillStyle = cream(0.55 * d); ctx.fillText(s, sx, y + chh - 22); sx += tw + 12; return; }
        ctx.fillStyle = gold(0.16 * d); rr(sx, y + chh - 38, tw + 18, 24, 12); ctx.fill(); ctx.fillStyle = gold(d); ctx.fillText(s, sx + 9, y + chh - 22); sx += tw + 26;
      });
      if (!still) {
        const sk = k - doneK;
        for (let i = 0; i < 40; i++) {
          const ang = rnd(i) * TAU, sp = 0.08 + rnd(i + 20) * 0.22, dist = sk * sp;
          const al = Math.max(0, 1 - sk / 1600);
          if (al <= 0) break;
          ctx.fillStyle = i % 2 ? gold(al) : cream(al * 0.9);
          ctx.beginPath(); ctx.arc(x + cw - 30 + Math.cos(ang) * dist, y + 24 + Math.sin(ang) * dist + sk * sk * 0.00002, 2.2, 0, TAU); ctx.fill();
        }
      }
    }
    ctx.globalAlpha = 1;
  }
}
