import { useEffect, useState } from 'react';

// Sizes a canvas to its CSS box at device pixel ratio and returns a cleared 2D context.
export function fitCanvas(cv) {
  const w = cv.clientWidth, h = cv.clientHeight, d = window.devicePixelRatio || 1;
  if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) {
    cv.width = Math.round(w * d);
    cv.height = Math.round(h * d);
  }
  const ctx = cv.getContext('2d');
  ctx.setTransform(d, 0, 0, d, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return { ctx, w, h };
}

// Pointer position relative to an element, in its CSS pixels.
export function localPoint(e, el) {
  const r = el.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}

export function useReducedMotion() {
  const query = '(prefers-reduced-motion: reduce)';
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setReduced(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}

// Runs draw(t, still) every frame, or once when motion is reduced.
// With watchRef, the loop only runs while that element is on (or near) the screen.
export function useAnimationLoop(draw, reduced, watchRef) {
  useEffect(() => {
    if (reduced) {
      const id = setTimeout(() => draw(performance.now(), true), 50);
      return () => clearTimeout(id);
    }
    let raf = 0, visible = true, io = null;
    const loop = (t) => {
      draw(t, false);
      raf = visible ? requestAnimationFrame(loop) : 0;
    };
    const start = () => { if (!raf) raf = requestAnimationFrame(loop); };
    const el = watchRef && watchRef.current;
    if (el && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start(); }, { rootMargin: '150px 0px' });
      io.observe(el);
    } else start();
    return () => { cancelAnimationFrame(raf); raf = 0; if (io) io.disconnect(); };
  }, [draw, reduced, watchRef]);
}
