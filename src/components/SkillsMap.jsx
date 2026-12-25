import { useCallback, useEffect, useRef, useState } from 'react';
import { skillGroups, skills } from '../data.js';
import { fitCanvas, localPoint, useAnimationLoop } from '../lib/canvas.js';

const COLORS = Object.fromEntries(skillGroups.filter((g) => g.rgb).map((g) => [g.id, g.rgb]));

// Skills laid out like an embedding map. The cursor acts as a query and links to the five nearest skills.
export default function SkillsMap({ reduced }) {
  const [group, setGroup] = useState('all');
  const cvRef = useRef(null);
  const query = useRef(null);
  const groupRef = useRef(group);
  groupRef.current = group;

  const draw = useCallback((t, still) => {
    const cv = cvRef.current;
    if (!cv || !cv.clientWidth) return;
    const { ctx, w, h } = fitCanvas(cv);
    const g = groupRef.current;
    // On narrow screens the map turns on its side (taller than wide) so every label fits without scrolling.
    const narrow = w < 600, labelW = narrow ? 140 : 200;
    const ps = skills.map((p, i) => {
      const u = narrow ? p.y : p.x, v = narrow ? p.x : p.y;
      return {
        ...p, on: g === 'all' || g === p.group,
        px: (narrow ? 16 : 28) + (u / 100) * (w - labelW) + (still ? 0 : Math.sin(t / 1500 + i) * 3),
        py: 30 + (v / 100) * (h - 60) + (still ? 0 : Math.cos(t / 1800 + i * 1.3) * 3),
      };
    });
    if (narrow) {
      // Push apart labels that would overlap: a few passes of moving the lower one down a little.
      ctx.font = '500 12px Geist, system-ui, sans-serif';
      for (const p of ps) p.lw = ctx.measureText(p.name).width + 18;
      for (let pass = 0; pass < 6; pass++) {
        ps.sort((a, b) => a.py - b.py);
        for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
          const a = ps[i], b = ps[j], dy = b.py - a.py;
          if (dy >= 17) break;
          const overlapX = a.px < b.px ? a.px + a.lw > b.px : b.px + b.lw > a.px;
          if (overlapX) { const push = (17 - dy) / 2; a.py -= push; b.py += push; }
        }
      }
      for (const p of ps) p.py = Math.max(14, Math.min(h - 14, p.py));
    }
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    for (let x = 11; x < w; x += 22) for (let y = 11; y < h; y += 22) ctx.fillRect(x, y, 1.2, 1.2);
    for (const k of Object.keys(COLORS)) {
      const mine = ps.filter((p) => p.group === k);
      const cx = mine.reduce((a, p) => a + p.px, 0) / mine.length, cy = mine.reduce((a, p) => a + p.py, 0) / mine.length;
      const c = COLORS[k], on = g === 'all' || g === k;
      const gr = ctx.createRadialGradient(cx + 40, cy, 0, cx + 40, cy, 200);
      gr.addColorStop(0, `rgba(${c.join(',')},${on ? 0.12 : 0.03})`);
      gr.addColorStop(1, `rgba(${c.join(',')},0)`);
      ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
    }
    let q = query.current;
    if (!q && !still) q = { x: w * (0.5 + 0.4 * Math.sin(t / 3400)), y: h * (0.5 + 0.34 * Math.sin(t / 2300 + 1)) };
    let near = [];
    if (q) {
      near = ps.filter((p) => p.on).map((p) => ({ p, d: Math.hypot(p.px - q.x, p.py - q.y) })).sort((a, b) => a.d - b.d).slice(0, 5);
      near.forEach((nb, k) => {
        ctx.strokeStyle = `rgba(157,170,255,${0.95 - k * 0.15})`; ctx.lineWidth = 2 - k * 0.25;
        ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(nb.p.px, nb.p.py); ctx.stroke();
      });
    }
    const hits = new Set(near.map((nb) => nb.p));
    for (const p of ps) {
      const c = COLORS[p.group], hit = hits.has(p);
      if (hit) { ctx.fillStyle = `rgba(${c.join(',')},0.22)`; ctx.beginPath(); ctx.arc(p.px, p.py, 13, 0, 7); ctx.fill(); }
      ctx.fillStyle = `rgba(${c.join(',')},${p.on ? 1 : 0.15})`;
      ctx.beginPath(); ctx.arc(p.px, p.py, hit ? 7 : 5, 0, 7); ctx.fill();
      ctx.font = `${hit ? '600' : '500'} ${narrow ? 12 : hit ? 14 : 13}px Geist, system-ui, sans-serif`;
      ctx.fillStyle = `rgba(237,235,230,${p.on ? (hit ? 1 : 0.8) : 0.2})`;
      ctx.fillText(p.name, p.px + 13, p.py + 4.5);
    }
    if (q) {
      const r = 12 + (still ? 0 : (Math.sin(t / 300) + 1) * 3);
      ctx.strokeStyle = 'rgba(237,235,230,0.4)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, 7); ctx.stroke();
      ctx.fillStyle = '#EDEBE6'; ctx.beginPath(); ctx.arc(q.x, q.y, 6, 0, 7); ctx.fill();
      ctx.font = '600 12px Geist, system-ui, sans-serif';
      const ql = query.current ? 'Your query' : 'Query', qw = ctx.measureText(ql).width;
      ctx.fillText(ql, q.x + 18 + qw > w - 8 ? q.x - 18 - qw : q.x + 18, q.y - 12);
    }
  }, []);

  useAnimationLoop(draw, reduced, cvRef);
  useEffect(() => { if (reduced) draw(performance.now(), true); }, [group, reduced, draw]);

  const move = (e) => { query.current = localPoint(e, cvRef.current); if (reduced) draw(performance.now(), true); };
  const leave = () => { query.current = null; if (reduced) draw(performance.now(), true); };

  return (
    <section id="skills" className="container section skills">
      <div className="skills-head">
        <div>
          <p className="label">[ SKILLS ]</p>
          <h2 className="section-title">An embedding map of my tools</h2>
          <p className="muted">Tools I use together sit close together. Your cursor is the search query.</p>
        </div>
        <div className="filters" role="group" aria-label="Filter skills">
          {skillGroups.map((g) => (
            <button key={g.id} type="button" className="chip" aria-pressed={group === g.id} onClick={() => setGroup(g.id)}>
              <span className="swatch" style={{ background: g.color }} />{g.label}
            </button>
          ))}
        </div>
      </div>
      <div className="map-box">
        <canvas ref={cvRef} onPointerMove={move} onPointerLeave={leave} role="img"
          aria-label="Skills map in three clusters: AI and search, backend and data, interfaces and tools. The cursor acts as a search query and connects to the five nearest skills." />
      </div>
      <p className="hint">Move your cursor over the map. It acts as a search query and lights up the five nearest skills, the same way a vector store finds nearest neighbours.</p>
      <ul className="sr-only">{skills.map((s) => <li key={s.name}>{s.name}</li>)}</ul>
    </section>
  );
}
