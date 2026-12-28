import { useId, useState } from 'react';
import './toggle-switch.css';

export default function ToggleSwitch({
  label = '开启',
  defaultChecked = false,
  checked,
  disabled = false,
  size = 'default',
  onChange,
}) {
  const id = useId();
  const [inner, setInner] = useState(defaultChecked);
  const on = checked ?? inner;

  return (
    <label className={`v-toggle`} htmlFor={id} data-size={size}>
      <input
        id={id}
        type="checkbox"
        role="switch"
        checked={on}
        disabled={disabled}
        onChange={(event) => {
          setInner(event.target.checked);
          onChange?.(event.target.checked);
        }}
      />
      <span className="v-toggle__track">
        <span className="v-toggle__knob" />
      </span>
      {label ? <span className="v-toggle__label">{label}</span> : null}
    </label>
  );
}
