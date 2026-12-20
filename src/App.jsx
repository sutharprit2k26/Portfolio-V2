import Hero from './components/Hero.jsx';
import Focus from './components/Focus.jsx';
import AskChat from './components/AskChat.jsx';
import Work from './components/Work.jsx';
import SkillsMap from './components/SkillsMap.jsx';
import { experience, links } from './data.js';
import { useReducedMotion } from './lib/canvas.js';

export default function App() {
  const reduced = useReducedMotion();
  return (
    <>
      <Hero reduced={reduced} />
      <Focus />
      <AskChat reduced={reduced} />
      <Work reduced={reduced} />

      <section id="experience" className="container section">
        <h2 className="section-title">Experience</h2>
        <ol className="rows">
          {experience.map((x) => (
            <li key={x.role} className="row exp">
              <p className="muted">{x.dates}</p>
              <div>
                <h3>{x.role}</h3>
                <p>{x.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <SkillsMap reduced={reduced} />

      <footer id="contact" className="footer">
        <div className="container">
          <h2>Building something with LLMs or search?</h2>
          <p className="footer-lede">I'm happy to talk about RAG, retrieval, or Python backends.</p>
          <a href={`mailto:${links.email}`} className="btn btn-gold">{links.email}</a>
          <div className="footer-bottom">
            <nav aria-label="Profiles">
              <a href={links.github}>GitHub</a>
              <a href={links.linkedin}>LinkedIn</a>
            </nav>
            <p>© {new Date().getFullYear()} Pritesh Kumar Suthar</p>
          </div>
        </div>
      </footer>
    </>
  );
}
