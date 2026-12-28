import { useEffect, useRef, useState } from 'react';
import './text-reveal.css';

export default function TextReveal({ lines = [], as: Tag = 'h2', className = '' }) {
  const [run, setRun] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setRun(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRun(true);
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={`v-reveal${run ? ' is-run' : ''} ${className}`.trim()}>
      {lines.map((line, index) => (
        <span className="v-reveal__unit" key={index}>
          <span className="v-reveal__inner" style={{ '--i': index }}>
            {line}
          </span>
        </span>
      ))}
    </Tag>
  );
}
