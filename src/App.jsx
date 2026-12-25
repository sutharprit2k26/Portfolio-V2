import StoryCanvas from './components/StoryCanvas.jsx';
import Hero from './components/Hero.jsx';
import Focus from './components/Focus.jsx';
import AskChat from './components/AskChat.jsx';
import Work from './components/Work.jsx';
import Experience from './components/Experience.jsx';
import SkillsMap from './components/SkillsMap.jsx';
import { links } from './data.js';
import { useReducedMotion } from './lib/canvas.js';

export default function App() {
  const reduced = useReducedMotion();
  return (
    <div className="page">
      <StoryCanvas reduced={reduced} />
      <Hero reduced={reduced} />
      <Focus />
      <AskChat reduced={reduced} />
      <Work reduced={reduced} />
      <Experience />
      <SkillsMap reduced={reduced} />

      <footer id="contact" className="footer">
        <div className="container footer-top">
          <div>
            <h2>Building something with LLMs or search?</h2>
            <p className="footer-lede">I'm happy to talk about RAG, retrieval, or Python backends.</p>
            <a href={`mailto:${links.email}`} className="btn btn-primary">
              <svg className="btn-glyph" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M3.5 7l8.5 6 8.5-6" /></svg>
              {links.email}
            </a>
          </div>
          <nav aria-label="Profiles">
            <a href={links.github}>GitHub</a>
            <a href={links.linkedin}>LinkedIn</a>
          </nav>
        </div>
        <p className="wordmark" aria-hidden="true">Pritesh</p>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} Pritesh Kumar Suthar</span>
          <span>Python, AI and search</span>
        </div>
      </footer>
    </div>
  );
}
