import { useEffect, useRef } from 'react';
import { initScrollStack } from './scroll-stack.js';
import './scroll-stack.css';

export default function ScrollStack({ items = [], className = '', ...options }) {
  const rootRef = useRef(null);
  const key = JSON.stringify([items, options]);

  useEffect(() => {
    const handle = initScrollStack(rootRef.current, { items, ...options });
    return () => handle.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return <section ref={rootRef} className={`v-scroll${className ? ` ${className}` : ''}`} aria-label={options.label || '堆叠滚动卡片'} />;
}
