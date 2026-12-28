import { useRef } from 'react';
import './magnetic-button.css';

export default function MagneticButton({ children = '开始使用', variant = 'solid', pull = 10, onClick }) {
  const rootRef = useRef(null);

  function move(event) {
    const root = rootRef.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const button = root.querySelector('.v-magnet__btn');
    const box = root.getBoundingClientRect();
    const dx = (event.clientX - (box.left + box.width / 2)) / (box.width / 2);
    const dy = (event.clientY - (box.top + box.height / 2)) / (box.height / 2);
    root.classList.add('is-active');
    button.style.setProperty('--mx', `${(dx * pull).toFixed(1)}px`);
    button.style.setProperty('--my', `${(dy * pull).toFixed(1)}px`);
  }

  function reset() {
    const root = rootRef.current;
    if (!root) return;
    root.classList.remove('is-active');
    const button = root.querySelector('.v-magnet__btn');
    button.style.setProperty('--mx', '0px');
    button.style.setProperty('--my', '0px');
  }

  return (
    <span className="v-magnet" ref={rootRef} onPointerMove={move} onPointerLeave={reset}>
      <button className="v-magnet__btn" type="button" data-variant={variant} onClick={onClick}>
        {children}
      </button>
    </span>
  );
}
