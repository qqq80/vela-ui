import { useState } from 'react';
import './pagination-bar.css';

function pageItems(total, current) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set([1, total]);
  if (current <= 3) [2, 3, 4].forEach((n) => set.add(n));
  else if (current >= total - 2) [total - 3, total - 2, total - 1].forEach((n) => set.add(n));
  else [current - 1, current, current + 1].forEach((n) => set.add(n));
  const sorted = [...set].sort((a, b) => a - b);
  const out = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) out.push('…');
    out.push(n);
  });
  return out;
}

export default function PaginationBar({ total = 8, value, defaultValue = 1, label = '分页', onChange }) {
  const [inner, setInner] = useState(defaultValue);
  const safeTotal = Math.max(1, total);
  const current = Math.min(Math.max(1, value ?? inner), safeTotal);
  const items = pageItems(safeTotal, current);

  function go(next) {
    if (next < 1 || next > safeTotal || next === current) return;
    if (value === undefined) setInner(next);
    onChange?.(next);
  }

  return (
    <nav className="v-pager" aria-label={label}>
      <button
        type="button"
        className="v-pager__btn v-pager__arrow"
        aria-label="上一页"
        disabled={current <= 1}
        onClick={() => go(current - 1)}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
      </button>
      {items.map((item, i) =>
        item === '…' ? (
          <span key={`gap-${i}`} className="v-pager__gap" aria-hidden="true">…</span>
        ) : (
          <button
            key={item}
            type="button"
            className="v-pager__btn"
            aria-label={`第 ${item} 页`}
            aria-current={item === current ? 'page' : undefined}
            onClick={() => go(item)}
          >
            {item}
          </button>
        ),
      )}
      <button
        type="button"
        className="v-pager__btn v-pager__arrow"
        aria-label="下一页"
        disabled={current >= safeTotal}
        onClick={() => go(current + 1)}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" /></svg>
      </button>
    </nav>
  );
}
