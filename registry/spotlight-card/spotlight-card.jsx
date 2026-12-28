import { useRef } from 'react';
import './spotlight-card.css';

export default function SpotlightCard({ eyebrow, title, children, linkLabel, linkHref = '#' }) {
  const ref = useRef(null);

  function onPointerMove(event) {
    const node = ref.current;
    if (!node) return;
    const box = node.getBoundingClientRect();
    node.style.setProperty('--mx', `${event.clientX - box.left}px`);
    node.style.setProperty('--my', `${event.clientY - box.top}px`);
  }

  return (
    <article className="v-spot" ref={ref} onPointerMove={onPointerMove}>
      {eyebrow ? <p className="v-spot__eyebrow">{eyebrow}</p> : null}
      <h3 className="v-spot__title">{title}</h3>
      <p className="v-spot__text">{children}</p>
      {linkLabel ? (
        <a className="v-spot__link" href={linkHref}>
          {linkLabel} →
        </a>
      ) : null}
    </article>
  );
}
