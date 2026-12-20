import { useRef } from 'react';
import NetworkCanvas from './NetworkCanvas.jsx';
import Portrait from './Portrait.jsx';
import { links } from '../data.js';
import { localPoint } from '../lib/canvas.js';

export default function Hero({ reduced }) {
  const wrapRef = useRef(null);
  const mouse = useRef(null);
  const tilt = useRef(null);

  return (
    <div
      ref={wrapRef}
      className="hero-wrap"
      onPointerMove={(e) => { mouse.current = localPoint(e, wrapRef.current); }}
      onPointerLeave={() => { mouse.current = null; }}
    >
      <NetworkCanvas mouseRef={mouse} reduced={reduced} />
      <header className="site-header container">
        <a href="#top" className="brand">Pritesh Kumar</a>
        <nav aria-label="Sections" className="nav">
          <a href="#work">Work</a>
          <a href="#experience">Experience</a>
          <a href="#skills">Skills</a>
          <a href="#contact">Contact</a>
          <a href={links.cvDownload} className="btn btn-dark btn-sm">Download CV</a>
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
          <p className="status rise"><span className="status-dot" />Hi, I'm Pritesh. Software Engineer at Metacube</p>
          <h1 className="hero-title">
            <span><span style={{ animationDelay: '.05s' }}>AI engineer building</span></span>
            <span><span style={{ animationDelay: '.15s' }}>RAG apps and search</span></span>
            <span><span style={{ animationDelay: '.25s' }}>in Python.</span></span>
          </h1>
          <p className="hero-lede rise" style={{ animationDelay: '.4s' }}>
            I turn documents into answers: embeddings, semantic and keyword retrieval, LLMs on top, and FastAPI services to run it all.
          </p>
          <div className="actions rise" style={{ animationDelay: '.5s' }}>
            <a href={`mailto:${links.email}`} className="btn btn-dark">Email me</a>
            <a href={links.github} className="btn btn-light">GitHub</a>
            <a href={links.linkedin} className="btn btn-light">LinkedIn</a>
          </div>
        </div>
        <Portrait tiltRef={tilt} reduced={reduced} />
      </section>
    </div>
  );
}
