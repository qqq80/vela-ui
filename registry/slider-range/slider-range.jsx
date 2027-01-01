import { useId, useState } from 'react';
import './slider-range.css';

export default function SliderRange({
  label = '',
  min = 0,
  max = 100,
  step = 1,
  defaultValue = 50,
  suffix = '',
  disabled = false,
  onChange,
}) {
  const id = useId();
  const [value, setValue] = useState(defaultValue);
  const span = max - min;
  const pct = span > 0 ? Math.min(100, Math.max(0, ((value - min) / span) * 100)) : 0;

  return (
    <div className="v-range" data-disabled={disabled ? 'true' : 'false'}>
      <div className="v-range__head">
        <label className="v-range__label" htmlFor={id}>
          {label}
        </label>
        <output className="v-range__value" htmlFor={id}>
          {value}
          {suffix}
        </output>
      </div>
      <input
        id={id}
        className="v-range__input"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        style={{ '--fill': `${pct}%` }}
        onChange={(event) => {
          const next = Number(event.target.value);
          setValue(next);
          onChange?.(next);
        }}
      />
    </div>
  );
}
