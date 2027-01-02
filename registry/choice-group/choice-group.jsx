import { useId, useState } from 'react';
import './choice-group.css';

export default function ChoiceGroup({
  legend = '选择一项',
  type = 'radio',
  name,
  options = [],
  defaultValue,
  disabled = false,
  onChange,
}) {
  const id = useId();
  const groupName = name || `${id}-group`;
  const [value, setValue] = useState(() => {
    if (type === 'checkbox') return Array.isArray(defaultValue) ? defaultValue : [];
    return defaultValue ?? options[0]?.value ?? '';
  });

  function toggle(option, checked) {
    if (type === 'checkbox') {
      const next = checked
        ? [...value, option.value]
        : value.filter((item) => item !== option.value);
      setValue(next);
      onChange?.(next);
    } else {
      setValue(option.value);
      onChange?.(option.value);
    }
  }

  return (
    <fieldset className="v-choice" data-type={type} data-disabled={disabled ? 'true' : 'false'}>
      <legend className="v-choice__legend">{legend}</legend>
      {options.map((option) => {
        const off = disabled || Boolean(option.disabled);
        const checked = type === 'checkbox' ? value.includes(option.value) : value === option.value;
        return (
          <label key={option.value} className="v-choice__item" data-disabled={off ? 'true' : 'false'}>
            <input
              className="v-choice__input"
              type={type}
              name={groupName}
              value={option.value}
              checked={checked}
              disabled={off}
              onChange={(event) => toggle(option, event.target.checked)}
            />
            <span className="v-choice__mark" aria-hidden="true">
              <svg className="v-choice__check" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m5 13 4.5 4.5L19 6.5" />
              </svg>
            </span>
            <span className="v-choice__text">
              <span className="v-choice__label">{option.label}</span>
              {option.hint ? <span className="v-choice__hint">{option.hint}</span> : null}
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}
