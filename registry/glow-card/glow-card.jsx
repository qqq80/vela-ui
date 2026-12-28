import { useRef } from 'react';
import './glow-card.css';

export default function GlowCard({ eyebrow, title, children }) {
  const cardRef = useRef(null);

  function move(event) {
    const card = cardRef.current;
    if (!card || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${event.clientX - box.left}px`);
    card.style.setProperty('--my', `${event.clientY - box.top}px`);
  }

  function reset() {
    const card = cardRef.current;
    if (!card) return;
    card.style.setProperty('--mx', '50%');
    card.style.setProperty('--my', '0%');
  }

  return (
    <article className="v-glow" ref={cardRef} onPointerMove={move} onPointerLeave={reset}>
      <div className="v-glow__inner">
        {eyebrow ? <p className="v-glow__eyebrow">{eyebrow}</p> : null}
        {title ? <h3 className="v-glow__title">{title}</h3> : null}
        <p className="v-glow__text">{children}</p>
      </div>
    </article>
  );
}
