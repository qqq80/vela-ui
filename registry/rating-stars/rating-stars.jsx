import { useRef, useState } from 'react';
import './rating-stars.css';

const PATH = 'M12 2.8 14.9 8.7 21.4 9.6 16.7 14.2 17.8 20.7 12 17.6 6.2 20.7 7.3 14.2 2.6 9.6 9.1 8.7z';

export default function RatingStars({ value, defaultValue = 0, max = 5, label = '评分', onChange }) {
  const [inner, setInner] = useState(defaultValue);
  const [hover, setHover] = useState(0);
  const refs = useRef([]);
  const current = value ?? inner;
  const shown = hover || current;

  function choose(n) {
    if (value === undefined) setInner(n);
    onChange?.(n);
  }

  function onKeyDown(index, event) {
    let next = current;
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = Math.min(max, current + 1);
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = Math.max(1, current ? current - 1 : max);
    else if (event.key === 'Home') next = 1;
    else if (event.key === 'End') next = max;
    else return;
    event.preventDefault();
    choose(next);
    refs.current[next - 1]?.focus();
  }

  return (
    <div className="v-stars">
      <div className="v-stars__list" role="radiogroup" aria-label={label}>
        {Array.from({ length: max }, (_, i) => (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={i === current - 1}
            aria-label={`${i + 1} 星`}
            ref={(node) => (refs.current[i] = node)}
            className="v-stars__star"
            data-on={i < current}
            data-preview={i < shown}
            tabIndex={current ? (i === current - 1 ? 0 : -1) : i === 0 ? 0 : -1}
            onClick={() => choose(i + 1)}
            onKeyDown={(event) => onKeyDown(i, event)}
            onPointerEnter={() => setHover(i + 1)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={PATH} />
            </svg>
          </button>
        ))}
      </div>
      <span className="v-stars__value">{current ? `${current} / ${max}` : '未评分'}</span>
    </div>
  );
}
