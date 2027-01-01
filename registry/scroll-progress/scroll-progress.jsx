import { useEffect, useRef, useState } from 'react';
import './scroll-progress.css';

export default function ScrollProgress({ variant = 'default' }) {
  const [pct, setPct] = useState(0);
  const ticking = useRef(false);

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setPct(max > 0 ? Math.min(100, Math.round((window.scrollY / max) * 100)) : 0);
      ticking.current = false;
    };
    const onScroll = () => {
      if (!ticking.current) {
        ticking.current = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div className="v-sprog" data-variant={variant} role="progressbar" aria-label="页面阅读进度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
      <div className="v-sprog__bar" style={{ transform: `scaleX(${pct / 100})` }} />
    </div>
  );
}
