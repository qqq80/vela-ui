import { useEffect, useState } from 'react';
import './like-button.css';

export default function LikeButton({ count = 0, label = '喜欢', defaultLiked = false, liked, onChange }) {
  const [inner, setInner] = useState(defaultLiked);
  const [total, setTotal] = useState(count + (defaultLiked ? 1 : 0));
  const on = liked === undefined ? inner : liked;

  useEffect(() => {
    setTotal(count + (defaultLiked ? 1 : 0));
  }, [count, defaultLiked]);

  function toggle() {
    const next = !on;
    const nextTotal = total + (next ? 1 : -1);
    if (liked === undefined) setInner(next);
    setTotal(nextTotal);
    onChange?.(next, nextTotal);
  }

  return (
    <button className="v-like" type="button" aria-pressed={on} data-liked={on} onClick={toggle}>
      <span className="v-like__icon" aria-hidden="true">
        <svg viewBox="0 0 18 18">
          <path d="M9 15.2 2.9 9.1a3.7 3.7 0 0 1 5.2-5.2L9 4.8l.9-.9a3.7 3.7 0 0 1 5.2 5.2z" />
        </svg>
      </span>
      <span className="v-like__label">{label}</span>
      <span className="v-like__count">{total}</span>
    </button>
  );
}
