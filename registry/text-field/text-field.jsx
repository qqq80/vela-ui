import { useId } from 'react';
import './text-field.css';

export default function TextField({
  label = '',
  type = 'text',
  defaultValue = '',
  error = '',
  hint = '',
  disabled = false,
  variant = 'default',
  onChange,
}) {
  const id = useId();
  const message = error || hint;
  return (
    <label
      className="v-field"
      data-variant={variant}
      data-invalid={error ? 'true' : 'false'}
      data-disabled={disabled ? 'true' : 'false'}
    >
      <span className="v-field__control">
        <input
          className="v-field__input"
          type={type}
          placeholder=" "
          defaultValue={defaultValue}
          disabled={disabled}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={message ? id : undefined}
          onChange={(event) => onChange?.(event.target.value)}
        />
        <span className="v-field__label">{label}</span>
      </span>
      {message ? (
        <span className="v-field__msg" id={id} role={error ? 'alert' : undefined}>
          {message}
        </span>
      ) : null}
    </label>
  );
}
