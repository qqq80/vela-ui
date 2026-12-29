import { useState } from 'react';
import './stack-cards.css';

export default function StackCards({
  items = [],
  defaultOpen = false,
  expandLabel = '展开卡片',
  collapseLabel = '收起卡片',
  onOpenChange,
}) {
  const [open, setOpen] = useState(defaultOpen);
  const n = items.length;

  function toggle() {
    const next = !open;
    setOpen(next);
    onOpenChange?.(next);
  }

  return (
    <div className={`v-stack${open ? ' is-open' : ''}`} data-open={open}>
      <div className="v-stack__deck">
        {items.map((item, i) => (
          <article key={i} className="v-stack__card" style={{ '--i': i, '--o': i - (n - 1) / 2 }}>
            {item.eyebrow ? <p className="v-stack__eyebrow">{item.eyebrow}</p> : null}
            <h3 className="v-stack__title">{item.title}</h3>
            <p className="v-stack__text">{item.text}</p>
          </article>
        ))}
      </div>
      <button className="v-stack__toggle" type="button" aria-expanded={open} onClick={toggle}>
        {open ? collapseLabel : expandLabel}
      </button>
    </div>
  );
}
