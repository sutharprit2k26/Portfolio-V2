import { useRef } from 'react';
import Portrait from './Portrait.jsx';
import { links } from '../data.js';

export default function Hero({ reduced }) {
  const tilt = useRef(null);

  return (
    <div className="hero-wrap">
      <div className="rays" aria-hidden="true"><span /><span /><span /></div>
      <header className="site-header container">
        <a href="#top" className="brand">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="#C7CEFF" aria-hidden="true"><path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" /></svg>
          Pritesh Kumar
        </a>
        <nav aria-label="Sections" className="nav">
          <a href="#work">Work</a>
          <a href="#experience">Experience</a>
          <a href="#skills">Skills</a>
          <a href="#contact">Contact</a>
          <a href={links.cvDownload} className="btn glass btn-ghost btn-sm">Download CV</a>
        </nav>
      </header>

      <section
        id="top"
        className="hero container"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          tilt.current = { x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 };
        }}
        onPointerLeave={() => { tilt.current = null; }}
      >
        <div className="hero-text">
          <p className="tag rise"><span className="tag-dot" />[ HI, I'M PRITESH ]</p>
          <h1 className="hero-title">
            <span><span style={{ animationDelay: '.05s' }}>I build AI that</span></span>
            <span><span style={{ animationDelay: '.15s' }}>reads the docs</span></span>
            <span><span style={{ animationDelay: '.25s' }}>so you don’t.</span></span>
          </h1>
          <p className="hero-lede rise" style={{ animationDelay: '.4s' }}>
            Software Engineer at Metacube. I turn documents into answers: embeddings, semantic and keyword retrieval, LLMs on top, and FastAPI services to run it all.
          </p>
          <div className="actions rise" style={{ animationDelay: '.5s' }}>
            <a href={`mailto:${links.email}`} className="btn btn-primary">
              <svg className="btn-glyph" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M3.5 7l8.5 6 8.5-6" /></svg>
              Email me
            </a>
            <a href={links.cvView} className="btn glass btn-ghost">Read my CV</a>
          </div>
          <div className="hero-links rise" style={{ animationDelay: '.6s' }}>
            <a href={links.github}>GitHub</a>
            <a href={links.linkedin}>LinkedIn</a>
          </div>
        </div>
        <Portrait tiltRef={tilt} reduced={reduced} />
      </section>
    </div>
  );
}
