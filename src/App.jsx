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
              <span className="btn-icon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg></span>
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
