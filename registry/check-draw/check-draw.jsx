import { useId, useState } from 'react';
import './check-draw.css';

export default function CheckDraw({ label, defaultChecked = false, size = 'default', onChange }) {
  const id = useId();
  const [checked, setChecked] = useState(defaultChecked);

  return (
    <label className="v-check" htmlFor={id} data-size={size}>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => {
          setChecked(event.target.checked);
          onChange?.(event.target.checked);
        }}
      />
      <span className="v-check__box">
        <svg viewBox="0 0 14 14" aria-hidden="true">
          <path d="M2.2 7.4 L5.6 10.8 L11.8 3.4" />
        </svg>
      </span>
      <span className="v-check__label">{label}</span>
    </label>
  );
}
