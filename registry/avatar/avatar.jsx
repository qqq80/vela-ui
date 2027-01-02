import { useState } from 'react';
import './avatar.css';

function initials(name) {
  const text = String(name || '').trim();
  if (!text) return '?';
  if (/[\u4e00-\u9fff]/.test(text)) return text.slice(0, 1);
  const parts = text.split(/\s+/).filter(Boolean);
  return (parts.length > 1 ? parts[0][0] + parts[1][0] : parts[0].slice(0, 2)).toUpperCase();
}

export default function Avatar({
  src = '',
  alt = '',
  name = '',
  size = 'md',
  shape = 'circle',
  status = '',
}) {
  const [failedSrc, setFailedSrc] = useState('');

  const label = alt || name || '头像';
  const showImage = Boolean(src) && failedSrc !== src;

  return (
    <span
      className="v-avatar"
      role="img"
      aria-label={label}
      data-size={size}
      data-shape={shape}
      data-status={status || 'none'}
    >
      {showImage ? (
        <img
          className="v-avatar__img"
          src={src}
          alt=""
          aria-hidden="true"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <span className="v-avatar__initials" aria-hidden="true">
          {initials(name || alt)}
        </span>
      )}
      {status ? <span className="v-avatar__status" aria-hidden="true" /> : null}
    </span>
  );
}
