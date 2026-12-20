import { useEffect, useRef, useState } from 'react';
import { qa } from '../data.js';

// Scripted chat: answers stream in from pre-written text on this page, with sources.
export default function AskChat({ reduced }) {
  const [q, setQ] = useState(null);
  const [phase, setPhase] = useState('idle');
  const [n, setN] = useState(0);
  const timers = useRef([]);

  const clear = () => { timers.current.forEach((id) => { clearTimeout(id); clearInterval(id); }); timers.current = []; };
  useEffect(() => clear, []);

  const ask = (i) => {
    clear();
    const full = qa[i].a.length;
    setQ(i);
    if (reduced) { setN(full); setPhase('done'); return; }
    setN(0); setPhase('thinking');
    const t1 = setTimeout(() => {
      setPhase('stream');
      let count = 0;
      const t2 = setInterval(() => {
        count = Math.min(full, count + 3);
        setN(count);
        if (count >= full) { clearInterval(t2); setPhase('done'); }
      }, 22);
      timers.current.push(t2);
    }, 700);
    timers.current.push(t1);
  };

  const cur = q === null ? null : qa[q];

  return (
    <section id="ask" aria-label="Ask about my work" className="container ask">
      <div className="ask-intro">
        <p className="label">[ ASK ]</p>
        <h2 className="section-title">Ask about my work</h2>
        <p className="muted lead">A small chat that answers from this page, the way a RAG app answers from its documents, sources included.</p>
      </div>
      <div className="chat">
        <div className="chat-head">
          <img src="/images/avatar.jpg" alt="" />
          <div><p className="chat-name">Ask about my work</p><p className="chat-sub">Answers come from this page</p></div>
        </div>
        <div className="chat-body" aria-live="polite">
          <p className="bubble bot">Hi, I'm Pritesh. Pick a question below and I'll answer from my work.</p>
          {cur && <p className="bubble me rise-fast">{cur.q}</p>}
          {phase === 'thinking' && (
            <p className="bubble bot dots" aria-label="Thinking"><span /><span /><span /></p>
          )}
          {cur && phase !== 'thinking' && (
            <div className="bubble bot">
              <p>{cur.a.slice(0, n)}{phase === 'stream' && <span className="caret" aria-hidden="true" />}</p>
              {phase === 'done' && (
                <div className="sources rise-fast">
                  <span>Sources</span>
                  {cur.sources.map((s) => <a key={s.label} href={s.href}>{s.label}</a>)}
                </div>
              )}
            </div>
          )}
        </div>
        <div className="chat-chips" role="group" aria-label="Suggested questions">
          {qa.map((x, i) => (
            <button key={x.q} type="button" className="chip" aria-pressed={q === i} onClick={() => ask(i)}>{x.q}</button>
          ))}
        </div>
      </div>
    </section>
  );
}
