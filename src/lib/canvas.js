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

// Runs draw(t, still) every frame, or once (and on demand via the returned redraw) when motion is reduced.
export function useAnimationLoop(draw, reduced) {
  useEffect(() => {
    let raf;
    if (reduced) {
      const id = setTimeout(() => draw(performance.now(), true), 50);
      return () => clearTimeout(id);
    }
    const loop = (t) => {
      draw(t, false);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [draw, reduced]);
}
