import { useEffect, useRef } from 'react';
import { initDepthCarousel } from './depth-carousel.js';
import './depth-carousel.css';

export default function DepthCarousel({ items = [], className = '', ...options }) {
  const rootRef = useRef(null);
  const key = JSON.stringify([items, options]);

  useEffect(() => {
    const handle = initDepthCarousel(rootRef.current, { items, ...options });
    return () => handle.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return <section ref={rootRef} className={`v-depth${className ? ` ${className}` : ''}`} aria-label={options.label || '深度轮播'} />;
}
