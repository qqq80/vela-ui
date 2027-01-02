import { useEffect, useMemo, useRef, useState } from 'react';
import './digit-roll.css';

function tokenMs(name, fallback) {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const n = parseFloat(raw);
  if (!Number.isFinite(n)) return fallback;
  return raw.endsWith('ms') ? n : n * 1000;
}

export default function DigitRoll({ value = 0, unit = '', duration = 1 }) {
  const target = useMemo(() => Math.round(Number(value) || 0), [value]);
  const [display, setDisplay] = useState(0);
  const frame = useRef(0);

  useEffect(() => {
    const from = display;
    const delta = target - from;
    if (!delta) return;
    const start = performance.now();
    const total = tokenMs('--v-dur-4', 620) * duration;
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / total));
      setDisplay(Math.round(from + delta * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  const text = String(display);

  return (
    <span className="v-digits" aria-label={`${target}${unit ? ` ${unit}` : ''}`}>
      {text.split('').map((digit, i) => (
        <span className="v-digits__col" key={i} aria-hidden="true">
          <span className="v-digits__strip" style={{ '--d': digit }}>
            {Array.from({ length: 10 }, (_, d) => (
              <span key={d}>{d}</span>
            ))}
          </span>
        </span>
      ))}
      {unit ? <span className="v-digits__unit">{unit}</span> : null}
    </span>
  );
}
