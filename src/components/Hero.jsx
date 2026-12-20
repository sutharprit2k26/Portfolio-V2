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
            <span><span style={{ animationDelay: '.05s' }}>AI engineer building</span></span>
            <span><span style={{ animationDelay: '.15s' }}>RAG apps and search</span></span>
            <span><span style={{ animationDelay: '.25s' }}>in Python.</span></span>
          </h1>
          <p className="hero-lede rise" style={{ animationDelay: '.4s' }}>
            Software Engineer at Metacube. I turn documents into answers: embeddings, semantic and keyword retrieval, LLMs on top, and FastAPI services to run it all.
          </p>
          <div className="actions rise" style={{ animationDelay: '.5s' }}>
            <a href={`mailto:${links.email}`} className="btn btn-primary">
              <span className="btn-icon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg></span>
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
