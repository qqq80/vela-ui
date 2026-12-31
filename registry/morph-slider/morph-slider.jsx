import { useEffect, useRef } from 'react';
import { initMorphSlider } from './morph-slider.js';
import './morph-slider.css';

export default function MorphSlider({ items = [], className = '', ...options }) {
  const rootRef = useRef(null);
  const key = JSON.stringify([items, options]);

  useEffect(() => {
    const handle = initMorphSlider(rootRef.current, { items, ...options });
    return () => handle.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return <div ref={rootRef} className={`v-morph${className ? ` ${className}` : ''}`} />;
}
