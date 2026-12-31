import { useEffect, useRef } from 'react';
import { initFlyingPosters } from './flying-posters.js';
import './flying-posters.css';

export default function FlyingPosters({ items = [], className = '', ...options }) {
  const rootRef = useRef(null);
  const key = JSON.stringify([items, options]);

  useEffect(() => {
    const handle = initFlyingPosters(rootRef.current, { items, ...options });
    return () => handle.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return <div ref={rootRef} className={`v-posters${className ? ` ${className}` : ''}`} />;
}
