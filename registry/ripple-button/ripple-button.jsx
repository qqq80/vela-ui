import { useRef } from 'react';
import './ripple-button.css';

export default function RippleButton({ children = '保存更改', variant = 'solid', disabled = false, onClick }) {
  const ref = useRef(null);

  function press(event) {
    const button = ref.current;
    if (button && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const rect = button.getBoundingClientRect();
      const wave = document.createElement('span');
      wave.className = 'v-ripple__wave';
      wave.setAttribute('aria-hidden', 'true');
      wave.style.setProperty('--x', `${event.detail === 0 ? rect.width / 2 : event.clientX - rect.left}px`);
      wave.style.setProperty('--y', `${event.detail === 0 ? rect.height / 2 : event.clientY - rect.top}px`);
      button.appendChild(wave);
      wave.addEventListener('animationend', () => wave.remove());
    }
    onClick?.(event);
  }

  return (
    <button ref={ref} className="v-ripple" type="button" data-variant={variant} disabled={disabled} onClick={press}>
      {children}
    </button>
  );
}
