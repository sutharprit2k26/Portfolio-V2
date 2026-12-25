import { useCallback, useEffect, useRef } from 'react';
import { fitCanvas, localPoint, useAnimationLoop } from '../lib/canvas.js';
import { buildField, hitField, stepField } from '../lib/particleField.js';
import { AVATAR_COLS, AVATAR_GRID, AVATAR_ROWS } from '../lib/avatarParticles.js';
import { storyLink } from '../lib/story.js';

// 3D avatar in the light rays: a wireframe panel and halo behind, glass cards beside.
// Hovering turns it into faded dots that thread toward the pointer; scrolling away sends the story beads out from it.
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
    return () => { storyLink.avBox = null; };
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
      const show = stepField(A.field, ctx, A.on, A.m);
      A.dirty = A.field.mix > 0;
      if (imgRef.current) imgRef.current.style.opacity = String(1 - show);
      if (hintRef.current) hintRef.current.style.opacity = String(1 - show);
    }
  }, [tiltRef]);

  useAnimationLoop(draw, reduced, boxRef);

  const onMove = (e) => {
    if (reduced || !cvRef.current) return;
    const A = av.current, pt = localPoint(e, e.currentTarget), k = cvRef.current.clientWidth / (e.currentTarget.getBoundingClientRect().width || 1);
    A.m = { x: pt.x * k, y: pt.y * k };
    if (A.field) A.on = A.on || hitField(A.field, A.m.x, A.m.y);
  };
  const onLeave = () => { av.current.on = false; };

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
        <p className="stat-label">Part human, part</p>
        <p className="stat-value">AI Engineer</p>
      </div>
      <div className="glass stat stat-b">
        <p className="stat-label">Right now</p>
        <p className="stat-strong">RAG and search</p>
        <p className="stat-sub">at Metacube</p>
      </div>
    </div>
  );
}
