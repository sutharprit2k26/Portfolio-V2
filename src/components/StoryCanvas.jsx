import { useCallback, useEffect, useRef } from 'react';
import { fitCanvas, useAnimationLoop } from '../lib/canvas.js';
import { drawStory } from '../lib/story.js';

// Full-viewport canvas that stays pinned behind the page while the beads morph with scroll.
export default function StoryCanvas({ reduced }) {
  const ref = useRef(null);

  const draw = useCallback((t, still) => {
    const cv = ref.current;
    if (!cv || !cv.clientWidth) return;
    const { ctx, w, h } = fitCanvas(cv);
    drawStory(ctx, w, h, t, still, cv.getBoundingClientRect());
  }, []);

  useAnimationLoop(draw, reduced);

  // With reduced motion there is no loop, so redraw on scroll (the morph follows the user's own scrolling).
  useEffect(() => {
    if (!reduced) return undefined;
    const on = () => draw(performance.now(), true);
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); };
  }, [reduced, draw]);

  return (
    <div className="story" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}
