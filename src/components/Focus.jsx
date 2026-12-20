import { focus, tools } from '../data.js';

const icons = {
  chat: (<><path d="M4 5h16v11H8l-4 4z" /><path d="M8 9h8M8 12h5" /></>),
  search: (<><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>),
  server: (<><rect x="3" y="4" width="18" height="6" rx="1.5" /><rect x="3" y="14" width="18" height="6" rx="1.5" /><path d="M7 7h.01M7 17h.01" /></>),
};

export default function Focus() {
  return (
    <section id="focus" aria-label="What I work on" className="focus">
      <div className="container tool-row">
        {tools.map((t) => <span key={t} className="glass tool">{t}</span>)}
      </div>
      <div className="container focus-grid">
        {focus.map((f) => (
          <div key={f.title} className="glass focus-card">
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#9DAAFF" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {icons[f.icon]}
            </svg>
            <h2>{f.title}</h2>
            <p>{f.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
