import { useEffect, useState } from 'react';
import './typewriter.css';

export default function Typewriter({ text = '', speed = 60, size = 'default', onDone }) {
  const [shown, setShown] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(text);
      setDone(true);
      onDone?.();
      return;
    }
    let index = 0;
    setShown('');
    setDone(false);
    const timer = setInterval(() => {
      index += 1;
      setShown(text.slice(0, index));
      if (index >= text.length) {
        clearInterval(timer);
        setDone(true);
        onDone?.();
      }
    }, speed);
    return () => clearInterval(timer);
  }, [text, speed]);

  return (
    <p className="v-type" role="text" aria-label={text} data-size={size} data-done={done}>
      <span className="v-type__text" aria-hidden="true">
        {shown}
      </span>
      <span className="v-type__caret" aria-hidden="true" />
    </p>
  );
}
