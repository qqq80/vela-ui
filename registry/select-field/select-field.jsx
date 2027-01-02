import { useEffect, useId, useRef, useState } from 'react';
import './select-field.css';

export default function SelectField({
  label = '选择一项',
  options = [],
  defaultValue = '',
  disabled = false,
  onChange,
}) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(defaultValue);
  const [active, setActive] = useState(0);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const id = useId();
  const selected = options.find((option) => option.value === value) || null;

  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);

  function openList() {
    const index = options.findIndex((option) => option.value === value);
    setActive(index >= 0 ? index : 0);
    setOpen(true);
  }

  function commit(index) {
    const option = options[index];
    if (!option) return;
    setValue(option.value);
    setOpen(false);
    onChange?.(option.value);
    buttonRef.current?.focus();
  }

  function onKeyDown(event) {
    const { key } = event;
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault();
      if (!open) return openList();
      const step = key === 'ArrowDown' ? 1 : -1;
      setActive((index) => Math.min(options.length - 1, Math.max(0, index + step)));
    } else if (key === 'Home' || key === 'End') {
      if (!open) return;
      event.preventDefault();
      setActive(key === 'Home' ? 0 : options.length - 1);
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      if (open) commit(active);
      else openList();
    } else if (key === 'Escape') {
      if (!open) return;
      event.preventDefault();
      setOpen(false);
    } else if (key.length === 1 && /\S/.test(key)) {
      const char = key.toLowerCase();
      const start = open ? active + 1 : 0;
      const hit = options.findIndex((option, offset) => {
        const index = (start + offset) % options.length;
        return String(options[index].label).toLowerCase().startsWith(char);
      });
      if (hit === -1) return;
      const index = (start + hit) % options.length;
      if (open) setActive(index);
      else commit(index);
    }
  }

  return (
    <div
      className="v-select"
      ref={rootRef}
      data-open={open ? 'true' : 'false'}
      data-filled={selected ? 'true' : 'false'}
      data-disabled={disabled ? 'true' : 'false'}
    >
      <button
        ref={buttonRef}
        className="v-select__control"
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={`${id}-label`}
        aria-activedescendant={open ? `${id}-opt-${active}` : undefined}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
      >
        <span className="v-select__value">{selected ? selected.label : ''}</span>
        <span className="v-select__label" id={`${id}-label`}>
          {label}
        </span>
        <svg className="v-select__chevron" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <ul className="v-select__list" id={`${id}-list`} role="listbox" aria-labelledby={`${id}-label`} hidden={!open}>
        {options.map((option, index) => (
          <li
            key={option.value}
            id={`${id}-opt-${index}`}
            className="v-select__opt"
            role="option"
            aria-selected={option.value === value}
            data-active={index === active ? 'true' : 'false'}
            onPointerMove={() => setActive(index)}
            onClick={() => commit(index)}
          >
            <span>{option.label}</span>
            <svg className="v-select__check" viewBox="0 0 24 24" aria-hidden="true">
              <path d="m5 12 5 5 9-10" />
            </svg>
          </li>
        ))}
      </ul>
    </div>
  );
}
