import { useEffect, useRef } from 'react';
import { initCircularGallery } from './circular-gallery.js';
import './circular-gallery.css';

export default function CircularGallery({ items = [], className = '', ...options }) {
  const rootRef = useRef(null);
  const key = JSON.stringify([items, options]);

  useEffect(() => {
    const handle = initCircularGallery(rootRef.current, { items, ...options });
    return () => handle.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return <div ref={rootRef} className={`v-arc${className ? ` ${className}` : ''}`} />;
}
