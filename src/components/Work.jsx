import { useCallback, useEffect, useRef, useState } from 'react';
import { pipeline, projects } from '../data.js';
import { fitCanvas, useAnimationLoop } from '../lib/canvas.js';
import { drawRagScene } from '../lib/ragScenes.js';

const STEP_MS = 2800;

function RagFeature({ reduced }) {
  const [step, setStep] = useState(-1);
  const [running, setRunning] = useState(false);
  const timer = useRef(null);
  const sceneRef = useRef(null);
  const screenRef = useRef(null);
  const pipeRef = useRef(null);
  const boxRef = useRef(null);
  const live = useRef({ step: -1, running: false, parts: null, scenes: {}, cur: undefined, prev: -1, t: 0, prevT: 0 });
  live.current.step = step;
  live.current.running = running;

  useEffect(() => () => clearInterval(timer.current), []);

  const run = () => {
    clearInterval(timer.current);
    if (reduced) { setStep(pipeline.length - 1); setRunning(false); return; }
    let s = 0;
    setStep(0); setRunning(true);
    timer.current = setInterval(() => {
      s += 1;
      if (s >= pipeline.length) { clearInterval(timer.current); setRunning(false); } else setStep(s);
    }, STEP_MS);
  };
  const pick = (i) => { clearInterval(timer.current); setRunning(false); setStep(i); };

  const draw = useCallback((t, still) => {
    const L = live.current;
    // Scene behind the monitor box
    const cv = sceneRef.current, scr = screenRef.current;
    if (cv && scr && cv.clientWidth) {
      const { ctx } = fitCanvas(cv);
      if (L.cur !== L.step) { L.prev = L.cur === undefined ? -1 : L.cur; L.prevT = L.t || t; L.cur = L.step; L.t = t; }
      const cr = cv.getBoundingClientRect(), sr = scr.getBoundingClientRect(), k = cv.clientWidth / (cr.width || 1);
      const R = { x: (sr.left - cr.left) * k, y: (sr.top - cr.top) * k, w: scr.clientWidth, h: scr.clientHeight };
      const fade = still ? 1 : Math.min(1, (t - L.t) / 600);
      ctx.save();
      ctx.beginPath();
      const r = 16;
      ctx.moveTo(R.x + r, R.y); ctx.arcTo(R.x + R.w, R.y, R.x + R.w, R.y + R.h, r); ctx.arcTo(R.x + R.w, R.y + R.h, R.x, R.y + R.h, r);
      ctx.arcTo(R.x, R.y + R.h, R.x, R.y, r); ctx.arcTo(R.x, R.y, R.x + R.w, R.y, r);
      ctx.clip();
      if (fade < 1 && L.prev !== L.step) { ctx.globalAlpha = 1 - fade; drawRagScene(L.scenes, ctx, R, t, L.prev, t - L.prevT, still); }
      ctx.globalAlpha = fade;
      drawRagScene(L.scenes, ctx, R, t, L.step, still ? 99999 : t - L.t, still);
      ctx.globalAlpha = 1;
      ctx.restore();
    }
    // Particles on the step line
    const pc = pipeRef.current;
    if (pc && pc.clientWidth) {
      const { ctx, w, h } = fitCanvas(pc);
      const prog = L.step < 0 ? 0 : L.step / (pipeline.length - 1);
      if (!L.parts) L.parts = Array.from({ length: 34 }, () => ({ u: Math.random(), sp: 0.0011 + Math.random() * 0.0016, off: Math.random() * 6 }));
      const mult = L.running ? 3.4 : 1;
      for (const p of L.parts) {
        if (!still) { p.u += p.sp * mult; if (p.u > 1) p.u -= 1; }
        const x = p.u * w, y = h / 2 + Math.sin(p.u * 14 + p.off) * 5, lit = p.u <= prog + 0.001;
        ctx.fillStyle = lit ? '#9DAAFF' : 'rgba(237,235,230,0.3)';
        ctx.shadowColor = 'rgba(157,170,255,0.8)'; ctx.shadowBlur = lit ? 8 : 0;
        ctx.beginPath(); ctx.arc(x, y, lit ? 2.6 : 2, 0, 7); ctx.fill();
      }
      ctx.shadowBlur = 0;
    }
  }, []);
  useAnimationLoop(draw, reduced, boxRef);
  useEffect(() => { if (reduced) draw(performance.now(), true); }, [step, reduced, draw]);

  const shown = step < 0
    ? { label: 'Ready', text: 'Press Run to send a question through the pipeline, or click any step to see it.' }
    : pipeline[step];

  return (
    <article ref={boxRef} className="rag">
      <canvas ref={sceneRef} className="rag-canvas" aria-hidden="true" />
      <div className="rag-inner">
        <div className="rag-top">
          <div className="rag-text">
            <div className="feature-head">
              <h3>RAG application</h3>
              <p>At Metacube</p>
            </div>
            <p className="rag-desc">A retrieval-augmented generation system that answers questions from a document set, served by a FastAPI backend with a Gradio interface. Press Run and watch a question travel through it.</p>
            <p className="rag-stack">Python, FastAPI, LangChain, Sentence Transformers, Redis, Gradio</p>
            <div className="rag-panel">
              <button type="button" className="btn btn-run" onClick={run}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4l14 8-14 8z" /></svg>
                {running ? 'Running' : step >= pipeline.length - 1 ? 'Run again' : 'Run'}
              </button>
              <p aria-live="polite"><strong>{shown.label}.</strong> {shown.text}</p>
            </div>
          </div>
          <div ref={screenRef} className="rag-screen" aria-hidden="true" />
        </div>
        <div className="pipe">
          <div className="pipe-line" aria-hidden="true"><div style={{ width: `${step < 0 ? 0 : step * 25}%` }} /></div>
          <canvas ref={pipeRef} className="pipe-canvas" aria-hidden="true" />
          <div className="pipe-steps">
            {pipeline.map((p, i) => (
              <button key={p.label} type="button" onClick={() => pick(i)} aria-pressed={i === step}
                className={`pipe-step${i <= step ? ' on' : ''}${i === step ? ' now' : ''}${i === step && running ? ' pulsing' : ''}`}>
                <span className="pipe-dot">{i + 1}</span>
                <span className="pipe-label"><span className="pipe-long">{p.label}</span><span className="pipe-short" aria-hidden="true">{p.short || p.label}</span></span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function Work({ reduced }) {
  return (
    <section id="work" className="container section work">
      <p className="label">[ SELECTED WORK ]</p>
      <h2 className="section-title">Things I've built</h2>
      <RagFeature reduced={reduced} />
      <ul className="rows">
        {projects.map((p) => (
          <li key={p.name} className="row">
            <h3>{p.name}</h3>
            <p>{p.text}</p>
            <a href={p.href}>View code</a>
          </li>
        ))}
      </ul>
    </section>
  );
}
