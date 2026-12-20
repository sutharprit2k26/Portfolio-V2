import { useCallback, useRef } from 'react';
import { fitCanvas, localPoint, useAnimationLoop } from '../lib/canvas.js';
import { buildField, hitField, stepField } from '../lib/particleField.js';
import { AVATAR_COLS, AVATAR_GRID, AVATAR_ROWS } from '../lib/avatarParticles.js';

const RINGS = [
  { rx: 290, ry: 74, tilt: -0.2, sp: 0.00028, words: ['RAG', 'LangChain', 'Embeddings'] },
  { rx: 235, ry: 56, tilt: 0.24, sp: -0.0004, dots: 7 },
  { rx: 330, ry: 96, tilt: 0.05, sp: 0.0002, words: ['LLMs', 'FastAPI', 'Vector search'] },
];
const DARK_WORDS = new Set(['RAG', 'LLMs']);

function pill(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// 3D avatar standing in front of a golden disc, with tilted orbit rings whose labels pass behind and in front of it.
// tiltRef holds the pointer position over the hero, from -0.5 to 0.5 on each axis.
export default function Portrait({ tiltRef, reduced }) {
  const backRef = useRef(null);
  const frontRef = useRef(null);
  const figRef = useRef(null);
  const discRef = useRef(null);
  const st = useRef({ t0: null, par: { x: 0, y: 0 } });
  const avRef = useRef(null);
  const imgRef = useRef(null);
  const hintRef = useRef(null);
  const av = useRef({ field: null, on: false, m: null, dirty: false });

  const draw = useCallback((t, still) => {
    const B = backRef.current, F = frontRef.current;
    if (!B || !F || !B.clientWidth) return;
    const bk = fitCanvas(B), fr = fitCanvas(F), w = bk.w, h = bk.h;
    const s = st.current;
    if (s.t0 == null) s.t0 = t;
    const intro = still ? 1 : Math.min(1, Math.max(0, (t - s.t0 - 500) / 1200));
    const tgt = tiltRef.current || { x: 0, y: 0 }, par = s.par;
    if (!still) { par.x += (tgt.x - par.x) * 0.06; par.y += (tgt.y - par.y) * 0.06; }
    if (figRef.current) figRef.current.style.transform = `translate(${(par.x * 18).toFixed(1)}px, ${(par.y * 10).toFixed(1)}px)`;
    if (discRef.current) discRef.current.style.transform = `translate(${(par.x * -12).toFixed(1)}px, ${(par.y * -8).toFixed(1)}px)`;

    const cx = w / 2 + par.x * 26, cy = h - 360 + par.y * 14;
    const pt = (r, th) => {
      const x0 = r.rx * Math.cos(th), y0 = r.ry * (1 + par.y * 0.5) * Math.sin(th);
      const c = Math.cos(r.tilt + par.x * 0.12), sn = Math.sin(r.tilt + par.x * 0.12);
      return { x: cx + x0 * c - y0 * sn, y: cy + x0 * sn + y0 * c, front: Math.sin(th) > 0, depth: Math.sin(th) };
    };
    const items = [];
    RINGS.forEach((r, ri) => {
      for (const side of [false, true]) {
        const ctx = side ? fr.ctx : bk.ctx;
        ctx.strokeStyle = `rgba(43,33,24,${(side ? 0.32 : 0.16) * intro})`;
        ctx.lineWidth = side ? 1.4 : 1;
        ctx.beginPath();
        let on = false;
        for (let i = 0; i <= 120; i++) {
          const p = pt(r, (i / 120) * Math.PI * 2);
          if (p.front === side) { if (!on) { ctx.moveTo(p.x, p.y); on = true; } else ctx.lineTo(p.x, p.y); } else on = false;
        }
        ctx.stroke();
      }
      const base = (still ? 0 : (t - s.t0) * r.sp) + ri * 1.3;
      if (r.words) r.words.forEach((word, k) => items.push({ p: pt(r, base + (k / r.words.length) * Math.PI * 2), word }));
      if (r.dots) for (let k = 0; k < r.dots; k++) items.push({ p: pt(r, base + (k / r.dots) * Math.PI * 2) });
    });
    items.sort((a, b) => a.p.depth - b.p.depth);
    for (const it of items) {
      const ctx = it.p.front ? fr.ctx : bk.ctx, sc = 0.82 + (0.25 * (it.p.depth + 1)) / 2, al = (it.p.front ? 1 : 0.55) * intro;
      ctx.globalAlpha = al;
      if (it.word) {
        const dark = DARK_WORDS.has(it.word);
        ctx.font = `600 ${(13 * sc).toFixed(1)}px Geist, system-ui, sans-serif`;
        const tw = ctx.measureText(it.word).width, pw = tw + 22 * sc, ph = 30 * sc, x = it.p.x - pw / 2, y = it.p.y - ph / 2;
        ctx.shadowColor = 'rgba(60,35,10,0.25)'; ctx.shadowBlur = it.p.front ? 14 : 0; ctx.shadowOffsetY = 6;
        ctx.fillStyle = dark ? '#2B2118' : '#FFFCF7';
        pill(ctx, x, y, pw, ph, 10 * sc); ctx.fill();
        ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
        if (!dark) { ctx.strokeStyle = '#E2D6C4'; ctx.lineWidth = 1; ctx.stroke(); }
        ctx.fillStyle = dark ? '#F5EFE6' : '#2B2118';
        ctx.fillText(it.word, x + 11 * sc, y + ph / 2 + 4.5 * sc);
      } else {
        ctx.fillStyle = '#E39B1B'; ctx.shadowColor = 'rgba(227,155,27,0.8)'; ctx.shadowBlur = it.p.front ? 10 : 0;
        ctx.beginPath(); ctx.arc(it.p.x, it.p.y, 3.2 * sc, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      }
      ctx.globalAlpha = 1;
    }

    // Avatar dissolves into particles while hovered
    const ac = avRef.current, A = av.current;
    if (ac && ac.clientWidth && !still) {
      const aw = ac.clientWidth, ah = ac.clientHeight;
      if (!A.field || Math.abs(A.field.w - aw) > 2) A.field = buildField(AVATAR_GRID, AVATAR_COLS, AVATAR_ROWS, aw, ah);
      if (A.on || A.field.mix > 0 || A.dirty) {
        const { ctx } = fitCanvas(ac);
        const mix = stepField(A.field, ctx, A.on, A.m);
        A.dirty = mix > 0;
        if (imgRef.current) imgRef.current.style.opacity = String(1 - mix);
        if (hintRef.current) hintRef.current.style.opacity = String(1 - mix);
      }
    }
  }, [tiltRef]);

  const onAvatarMove = (e) => {
    if (reduced || !avRef.current) return;
    const A = av.current, p = localPoint(e, e.currentTarget), k = avRef.current.clientWidth / (e.currentTarget.getBoundingClientRect().width || 1);
    A.m = { x: p.x * k, y: p.y * k };
    if (A.field) A.on = A.on || hitField(A.field, A.m.x, A.m.y);
  };
  const onAvatarLeave = () => { av.current.on = false; av.current.m = null; };

  useAnimationLoop(draw, reduced);

  return (
    <div className="figure-stage">
      <canvas ref={backRef} className="orbit-canvas" aria-hidden="true" />
      <div ref={discRef} className="figure-layer disc-layer" aria-hidden="true"><div className="disc" /></div>
      <div ref={figRef} className="figure-layer">
        <div className="figure-avatar" onPointerMove={onAvatarMove} onPointerLeave={onAvatarLeave}>
          <img ref={imgRef} src="/images/avatar-cutout.webp" alt="3D avatar of Pritesh Kumar" className="figure-img" />
          <canvas ref={avRef} className="avatar-canvas" aria-hidden="true" />
          {!reduced && <span ref={hintRef} className="hover-hint" aria-hidden="true"><span />Hover over me</span>}
        </div>
      </div>
      <canvas ref={frontRef} className="orbit-canvas front" aria-hidden="true" />
    </div>
  );
}
