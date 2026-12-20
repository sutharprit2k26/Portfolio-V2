import { useCallback, useRef } from 'react';
import { fitCanvas, useAnimationLoop } from '../lib/canvas.js';

// Drifting neural-network field. Nodes link when close; golden pulses travel the links;
// nodes near the cursor connect to it and are gently pulled in.
export default function NetworkCanvas({ mouseRef, reduced }) {
  const cvRef = useRef(null);
  const s = useRef({ nodes: null, w: 0, pulses: [], nextP: 0 });

  const draw = useCallback((t, still) => {
    const cv = cvRef.current;
    if (!cv || !cv.clientWidth) return;
    const { ctx, w, h } = fitCanvas(cv);
    const st = s.current;
    if (!st.nodes || Math.abs(st.w - w) > 60) {
      const n = Math.round(Math.min(90, (w * h) / 13000));
      st.nodes = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
        hot: Math.random() < 0.2,
      }));
      st.w = w; st.pulses = []; st.nextP = 0;
    }
    const m = mouseRef.current, N = st.nodes, R = 140, edges = [];
    for (const p of N) {
      if (!still) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        if (m) {
          const dx = m.x - p.x, dy = m.y - p.y, dd = Math.hypot(dx, dy);
          if (dd < 220 && dd > 40) { p.x += dx * 0.004; p.y += dy * 0.004; }
        }
      }
    }
    ctx.lineWidth = 1;
    for (let i = 0; i < N.length; i++) {
      for (let j = i + 1; j < N.length; j++) {
        const d = Math.hypot(N[i].x - N[j].x, N[i].y - N[j].y);
        if (d < R) {
          edges.push([N[i], N[j]]);
          ctx.strokeStyle = `rgba(43,33,24,${((1 - d / R) * 0.22).toFixed(3)})`;
          ctx.beginPath(); ctx.moveTo(N[i].x, N[i].y); ctx.lineTo(N[j].x, N[j].y); ctx.stroke();
        }
      }
    }
    if (m) {
      ctx.lineWidth = 1.3;
      for (const p of N) {
        const d = Math.hypot(m.x - p.x, m.y - p.y);
        if (d < 190) {
          ctx.strokeStyle = `rgba(227,155,27,${((1 - d / 190) * 0.9).toFixed(3)})`;
          ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(p.x, p.y); ctx.stroke();
        }
      }
      ctx.fillStyle = '#E39B1B'; ctx.beginPath(); ctx.arc(m.x, m.y, 4, 0, 7); ctx.fill();
    }
    if (!still && t > st.nextP && edges.length) {
      const e = edges[Math.floor(Math.random() * edges.length)];
      st.pulses.push({ a: e[0], b: e[1], t0: t });
      st.nextP = t + 140;
    }
    st.pulses = st.pulses.filter((p) => t - p.t0 < 900);
    ctx.fillStyle = '#E39B1B'; ctx.shadowColor = 'rgba(227,155,27,0.9)'; ctx.shadowBlur = 10;
    for (const p of st.pulses) {
      const k = (t - p.t0) / 900;
      ctx.beginPath(); ctx.arc(p.a.x + (p.b.x - p.a.x) * k, p.a.y + (p.b.y - p.a.y) * k, 2.6, 0, 7); ctx.fill();
    }
    ctx.shadowBlur = 0;
    for (const p of N) {
      ctx.fillStyle = p.hot ? '#E39B1B' : 'rgba(43,33,24,0.5)';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.hot ? 2.8 : 1.9, 0, 7); ctx.fill();
    }
  }, [mouseRef]);

  useAnimationLoop(draw, reduced);
  return <canvas ref={cvRef} className="network-canvas" aria-hidden="true" />;
}
