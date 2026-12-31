import { useEffect, useRef } from 'react';
import { initTiltGallery } from './tilt-gallery.js';
import './tilt-gallery.css';

export default function TiltGallery({ items = [], title = '相册', meta, labels, start = 0, className = '' }) {
  const rootRef = useRef(null);
  const key = JSON.stringify([items, title, meta, labels, start]);

  useEffect(() => {
    const handle = initTiltGallery(rootRef.current, { items, title, meta, labels, start });
    return () => handle.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return <section ref={rootRef} className={`v-gallery${className ? ` ${className}` : ''}`} aria-label={title} />;
}
