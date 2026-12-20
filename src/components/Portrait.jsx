import { useCallback, useEffect, useRef } from 'react';
import { fitCanvas, localPoint, useAnimationLoop } from '../lib/canvas.js';
import { buildField, hitField, stepField } from '../lib/particleField.js';
import { AVATAR_COLS, AVATAR_GRID, AVATAR_ROWS } from '../lib/avatarParticles.js';
import { storyLink } from '../lib/story.js';

// 3D avatar in the light rays: a wireframe panel and halo behind, glass cards beside.
// Hovering dissolves it into particles; scrolling away hands it over to the scroll story.
export default function Portrait({ tiltRef, reduced }) {
  const figRef = useRef(null);
  const boxRef = useRef(null);
  const imgRef = useRef(null);
  const hintRef = useRef(null);
  const cvRef = useRef(null);
  const par = useRef({ x: 0, y: 0 });
  const av = useRef({ field: null, on: false, m: null, dirty: false });

  useEffect(() => {
    storyLink.avBox = boxRef.current;
    storyLink.avImg = imgRef.current;
    storyLink.avHint = hintRef.current;
    return () => { storyLink.avBox = null; storyLink.avImg = null; storyLink.avHint = null; };
  }, []);

  const draw = useCallback((t, still) => {
    const tgt = tiltRef.current || { x: 0, y: 0 }, p = par.current;
    if (!still) { p.x += (tgt.x - p.x) * 0.06; p.y += (tgt.y - p.y) * 0.06; }
    if (figRef.current) figRef.current.style.transform = `translate(${(p.x * 16).toFixed(1)}px, ${(p.y * 10).toFixed(1)}px)`;

    const cv = cvRef.current, A = av.current;
    if (!cv || !cv.clientWidth || still) return;
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!A.field || Math.abs(A.field.w - w) > 2) A.field = buildField(AVATAR_GRID, AVATAR_COLS, AVATAR_ROWS, w, h);
    if (A.on || A.field.mix > 0 || A.dirty) {
      const { ctx } = fitCanvas(cv);
      const mix = stepField(A.field, ctx, A.on, A.m);
      A.dirty = mix > 0;
      storyLink.hoverMix = mix;
    }
  }, [tiltRef]);

  useAnimationLoop(draw, reduced);

  const onMove = (e) => {
    if (reduced || !cvRef.current) return;
    const A = av.current, pt = localPoint(e, e.currentTarget), k = cvRef.current.clientWidth / (e.currentTarget.getBoundingClientRect().width || 1);
    A.m = { x: pt.x * k, y: pt.y * k };
    if (A.field) A.on = A.on || hitField(A.field, A.m.x, A.m.y);
  };
  const onLeave = () => { av.current.on = false; av.current.m = null; };

  return (
    <div className="figure-stage">
      <div className="figure-grid" aria-hidden="true" />
      <div className="figure-halo" aria-hidden="true" />
      <div ref={figRef} className="figure-layer">
        <div ref={boxRef} className="figure-avatar" onPointerMove={onMove} onPointerLeave={onLeave}>
          <img ref={imgRef} src="/images/avatar-cutout.webp" alt="3D avatar of Pritesh Kumar" className="figure-img" />
          <canvas ref={cvRef} className="avatar-canvas" aria-hidden="true" />
          {!reduced && <span ref={hintRef} className="hover-hint" aria-hidden="true"><span>+</span>HOVER ME</span>}
        </div>
      </div>
      <div className="glass stat stat-a">
        <p className="stat-label">Writing Python since</p>
        <p className="stat-value">2021</p>
      </div>
      <div className="glass stat stat-b">
        <p className="stat-label">Right now</p>
        <p className="stat-strong">RAG and search</p>
        <p className="stat-sub">at Metacube</p>
      </div>
    </div>
  );
}
