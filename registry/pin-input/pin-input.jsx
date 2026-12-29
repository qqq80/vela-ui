import { useRef, useState } from 'react';
import './pin-input.css';

export default function PinInput({ length = 4, defaultValue = '', label = '验证码', onComplete }) {
  const [digits, setDigits] = useState(() => Array.from({ length }, (_, i) => String(defaultValue)[i] || ''));
  const refs = useRef([]);
  const complete = digits.every(Boolean);

  function commit(next, focusIndex) {
    setDigits(next);
    if (focusIndex !== undefined) refs.current[focusIndex]?.focus();
    if (next.every(Boolean)) onComplete?.(next.join(''));
  }

  function handleChange(i, raw) {
    const clean = raw.replace(/\D/g, '');
    if (clean.length > 1) {
      const next = digits.slice();
      clean.slice(0, length - i).split('').forEach((ch, k) => (next[i + k] = ch));
      commit(next, Math.min(i + clean.length, length - 1));
      return;
    }
    const next = digits.slice();
    next[i] = clean;
    commit(next, clean && i < length - 1 ? i + 1 : undefined);
  }

  function handleKey(i, event) {
    if (event.key === 'Backspace' && !digits[i] && i > 0) refs.current[i - 1]?.focus();
    else if (event.key === 'ArrowLeft' && i > 0) refs.current[i - 1]?.focus();
    else if (event.key === 'ArrowRight' && i < length - 1) refs.current[i + 1]?.focus();
  }

  function handlePaste(i, event) {
    const text = (event.clipboardData?.getData('text') || '').replace(/\D/g, '').slice(0, length - i);
    if (!text) return;
    event.preventDefault();
    const next = digits.slice();
    text.split('').forEach((ch, k) => (next[i + k] = ch));
    commit(next, Math.min(i + text.length, length - 1));
  }

  return (
    <div className="v-pin" role="group" aria-label={`${label}，${length} 位`} data-complete={complete}>
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(node) => (refs.current[i] = node)}
          className="v-pin__cell"
          type="text"
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          maxLength={1}
          placeholder=" "
          aria-label={`第 ${i + 1} 位`}
          value={digit}
          onChange={(event) => handleChange(i, event.target.value)}
          onKeyDown={(event) => handleKey(i, event)}
          onPaste={(event) => handlePaste(i, event)}
          onFocus={(event) => event.target.select()}
        />
      ))}
    </div>
  );
}
