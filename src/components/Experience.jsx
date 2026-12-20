import { useState } from 'react';
import { experience } from '../data.js';

// Big clickable years; the chosen one shows its role below.
export default function Experience() {
  const [sel, setSel] = useState(0);
  const x = experience[sel];
  return (
    <section id="experience" className="container section">
      <div className="glass exp-card">
        <p className="label">[ EXPERIENCE ]</p>
        <h2 className="section-title">My years at Metacube</h2>
        <div className="years" role="group" aria-label="Choose a year">
          {experience.map((e, i) => (
            <button key={e.year} type="button" aria-pressed={i === sel} onClick={() => setSel(i)}>{e.year}</button>
          ))}
        </div>
        <div className="exp-rule" />
        <div className="exp-detail" key={x.year} aria-live="polite">
          <p className="exp-dates">{x.dates}</p>
          <div>
            <h3>{x.role}</h3>
            <p>{x.text}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
