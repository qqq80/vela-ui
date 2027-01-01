import { useRef } from 'react';
import './tilt-card.css';

export default function TiltCard({ eyebrow, title, children }) {
  const rootRef = useRef(null);
  const innerRef = useRef(null);

  function reset() {
    const root = rootRef.current;
    const inner = innerRef.current;
    if (!root || !inner) return;
    root.classList.remove('is-active');
    inner.style.setProperty('--rx', '0deg');
    inner.style.setProperty('--ry', '0deg');
  }

  function onPointerMove(event) {
    const root = rootRef.current;
    const inner = innerRef.current;
    if (!root || !inner) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = inner.getBoundingClientRect();
    const nx = (event.clientX - box.left) / box.width - 0.5;
    const ny = (event.clientY - box.top) / box.height - 0.5;
    root.classList.add('is-active');
    inner.style.setProperty('--ry', `${(nx * 16).toFixed(2)}deg`);
    inner.style.setProperty('--rx', `${(-ny * 12).toFixed(2)}deg`);
    inner.style.setProperty('--gx', `${event.clientX - box.left}px`);
    inner.style.setProperty('--gy', `${event.clientY - box.top}px`);
  }

  return (
    <div className="v-tilt" role="group" ref={rootRef} onPointerMove={onPointerMove} onPointerLeave={reset}>
      <div className="v-tilt__inner" ref={innerRef}>
        <span className="v-tilt__glare" aria-hidden="true" />
        <div className="v-tilt__content">
          {eyebrow ? <p className="v-tilt__eyebrow">{eyebrow}</p> : null}
          <h3 className="v-tilt__title">{title}</h3>
          <p className="v-tilt__text">{children}</p>
        </div>
      </div>
    </div>
  );
}
