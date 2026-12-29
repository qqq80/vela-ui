import { useLayoutEffect, useRef, useState } from 'react';
import './segmented-control.css';

export default function SegmentedControl({
  options = [],
  value,
  defaultValue,
  label = '选项',
  size = 'default',
  onChange,
}) {
  const items = options.map((o) => (typeof o === 'string' ? { label: o, value: o } : o));
  const [inner, setInner] = useState(defaultValue ?? items[0]?.value);
  const current = value ?? inner;
  const index = Math.max(0, items.findIndex((item) => item.value === current));
  const pillRef = useRef(null);
  const btnRefs = useRef([]);

  const place = () => {
    const active = btnRefs.current[index];
    const pill = pillRef.current;
    if (!active || !pill) return;
    pill.style.setProperty('--x', `${active.offsetLeft}px`);
    pill.style.setProperty('--w', `${active.offsetWidth}px`);
  };

  useLayoutEffect(place, [index, items.length]);
  useLayoutEffect(() => {
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [index]);

  function select(i, focus) {
    const item = items[i];
    if (!item) return;
    if (value === undefined) setInner(item.value);
    onChange?.(item.value);
    if (focus) btnRefs.current[i]?.focus();
  }

  function onKeyDown(event) {
    const n = items.length;
    if (!n) return;
    let next = index;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % n;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + n) % n;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = n - 1;
    else return;
    event.preventDefault();
    select(next, true);
  }

  return (
    <div className="v-seg" data-size={size}>
      <div className="v-seg__list" role="radiogroup" aria-label={label}>
        <span className="v-seg__pill" aria-hidden="true" ref={pillRef} />
        {items.map((item, i) => (
          <button
            key={item.value ?? item.label}
            ref={(node) => (btnRefs.current[i] = node)}
            className="v-seg__btn"
            type="button"
            role="radio"
            aria-checked={i === index}
            tabIndex={i === index ? 0 : -1}
            onClick={() => select(i)}
            onKeyDown={onKeyDown}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
