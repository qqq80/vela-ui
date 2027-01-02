import { useId, useState } from 'react';
import './textarea-field.css';

export default function TextareaField({
  label = '备注',
  defaultValue = '',
  rows = 3,
  maxLength = 200,
  hint = '',
  error = '',
  disabled = false,
  onChange,
}) {
  const id = useId();
  const [length, setLength] = useState(() => String(defaultValue).length);
  const message = error || hint;

  function handleInput(event) {
    setLength(event.target.value.length);
    onChange?.(event.target.value);
  }

  return (
    <label className="v-area" data-invalid={error ? 'true' : 'false'} data-disabled={disabled ? 'true' : 'false'}>
      <span className="v-area__control">
        <textarea
          className="v-area__input"
          placeholder=" "
          rows={rows}
          maxLength={maxLength}
          defaultValue={defaultValue}
          disabled={disabled}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={message ? id : undefined}
          onInput={handleInput}
        />
        <span className="v-area__label">{label}</span>
      </span>
      <span className="v-area__foot">
        <span className="v-area__msg" id={id} role={error ? 'alert' : undefined}>
          {message}
        </span>
        {maxLength ? (
          <span className="v-area__count" data-limit={length >= maxLength ? 'true' : 'false'} aria-hidden="true">
            {length} / {maxLength}
          </span>
        ) : null}
      </span>
    </label>
  );
}
