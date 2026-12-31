import { useRef } from 'react';
import './text-scramble.css';

const GLYPHS = '!<>-_\\/[]{}=+*^?#';

function tokenMs(name, fallback) {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const n = parseFloat(raw);
  if (!Number.isFinite(n)) return fallback;
  return raw.endsWith('ms') ? n : n * 1000;
}

export default function TextScramble({ text = '', size = 'default', duration = null }) {
  const rootRef = useRef(null);
  const outRef = useRef(null);
  const busy = useRef(false);

  function run() {
    const root = rootRef.current;
    const out = outRef.current;
    if (!root || !out || busy.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    busy.current = true;
    root.classList.add('is-scrambling');
    const chars = Array.from(text);
    const total = duration ?? tokenMs('--v-dur-4', 620);
    const start = performance.now();

    function tick(now) {
      const t = now - start;
      let frame = '';
      for (let i = 0; i < chars.length; i += 1) {
        const revealAt = (i / chars.length) * total;
        frame += t >= revealAt ? chars[i] : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      out.textContent = frame;
      if (t < total) {
        requestAnimationFrame(tick);
      } else {
        out.textContent = text;
        root.classList.remove('is-scrambling');
        busy.current = false;
      }
    }
    requestAnimationFrame(tick);
  }

  return (
    <span
      className="v-scramble"
      ref={rootRef}
      role="text"
      tabIndex={0}
      aria-label={text}
      data-size={size}
      onPointerEnter={run}
      onFocus={run}
    >
      <span className="v-scramble__inner" ref={outRef} aria-hidden="true">
        {text}
      </span>
    </span>
  );
}
