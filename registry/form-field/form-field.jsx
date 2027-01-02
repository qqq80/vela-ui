import { useId, useState } from 'react';
import './form-field.css';

export default function FormField({
  label = '字段名称',
  hint = '',
  error = '',
  required = false,
  type = 'text',
  placeholder = '请输入',
  defaultValue = '',
  disabled = false,
  onChange,
}) {
  const id = useId();
  const [value, setValue] = useState(defaultValue);
  const message = error || hint;

  return (
    <label
      className="v-field"
      data-invalid={error ? 'true' : 'false'}
      data-disabled={disabled ? 'true' : 'false'}
      data-required={required ? 'true' : 'false'}
    >
      <span className="v-field__head">
        <span className="v-field__label">{label}</span>
        {required ? <span className="v-field__req" aria-hidden="true">必填</span> : null}
      </span>
      <input
        className="v-field__input"
        id={`${id}-input`}
        type={type}
        placeholder={placeholder}
        value={value}
        required={required}
        disabled={disabled}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={message ? `${id}-msg` : undefined}
        onChange={(event) => {
          setValue(event.target.value);
          onChange?.(event.target.value);
        }}
      />
      {message ? (
        <span className="v-field__foot">
          <span
            className="v-field__msg"
            id={`${id}-msg`}
            aria-live={error ? 'assertive' : 'polite'}
          >
            {message}
          </span>
        </span>
      ) : null}
    </label>
  );
}
