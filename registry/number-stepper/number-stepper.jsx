import { useRef, useState } from 'react';
import './number-stepper.css';

export default function NumberStepper({
  label = '数量',
  min = 0,
  max = 99,
  step = 1,
  defaultValue = 1,
  disabled = false,
  onChange,
}) {
  const clamp = (input) => Math.min(max, Math.max(min, input));
  const [value, setValue] = useState(() => clamp(defaultValue));
  const inputRef = useRef(null);

  function bump(dir) {
    const el = inputRef.current;
    if (!el) return;
    el.classList.remove('is-bump', 'is-bump-down');
    void el.offsetWidth;
    el.classList.add(dir > 0 ? 'is-bump' : 'is-bump-down');
  }

  function apply(next) {
    if (!Number.isFinite(next)) return;
    const clamped = clamp(next);
    if (inputRef.current) inputRef.current.value = String(clamped);
    if (clamped === value) return;
    bump(clamped - value);
    setValue(clamped);
    onChange?.(clamped);
  }

  function commit() {
    const raw = inputRef.current ? inputRef.current.value.trim() : '';
    const parsed = raw === '' ? value : Number(raw);
    apply(Number.isFinite(parsed) ? parsed : value);
  }

  function onKeyDown(event) {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown'].includes(event.key)) {
      event.preventDefault();
      const sign = event.key === 'ArrowUp' || event.key === 'PageUp' ? 1 : -1;
      const amount = event.key === 'PageUp' || event.key === 'PageDown' ? step * 10 : step;
      apply(value + sign * amount);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      commit();
      event.currentTarget.select();
    }
  }

  return (
    <div className="v-numstep" role="group" aria-label={label} data-disabled={disabled ? 'true' : 'false'}>
      <button
        className="v-numstep__btn"
        type="button"
        aria-label={`减少${label}`}
        disabled={disabled || value <= min}
        onClick={() => apply(value - step)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 12h14" />
        </svg>
      </button>
      <input
        ref={inputRef}
        className="v-numstep__input"
        type="text"
        inputMode="numeric"
        role="spinbutton"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        defaultValue={value}
        disabled={disabled}
        onFocus={(event) => event.target.select()}
        onBlur={commit}
        onKeyDown={onKeyDown}
      />
      <button
        className="v-numstep__btn"
        type="button"
        aria-label={`增加${label}`}
        disabled={disabled || value >= max}
        onClick={() => apply(value + step)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 12h14M12 5v14" />
        </svg>
      </button>
    </div>
  );
}
