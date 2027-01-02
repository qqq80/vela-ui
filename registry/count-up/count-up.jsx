import { useEffect, useRef, useState } from 'react';
import './count-up.css';

export default function CountUp({ value = 0, from = 0, prefix = '', suffix = '' }) {
  const ref = useRef(null);
  const [display, setDisplay] = useState(from);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value);
      setDone(true);
      return undefined;
    }
    const raw = getComputedStyle(el).getPropertyValue('--v-dur-3').trim();
    const duration = Math.max((parseFloat(raw) || 380) * 2, 1);
    let raf = 0;
    const start = performance.now();
    setDone(false);
    setDisplay(from);
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      const eased = 1 - (1 - t) ** 3;
      setDisplay(Math.round(from + (value - from) * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
      else setDone(true);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, from]);

  return (
    <span className="v-count" ref={ref} data-done={done}>
      {prefix ? <span className="v-count__prefix">{prefix}</span> : null}
      <span className="v-count__value">{display}</span>
      {suffix ? <span className="v-count__suffix">{suffix}</span> : null}
    </span>
  );
}
