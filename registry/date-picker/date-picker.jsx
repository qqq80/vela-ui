import { useEffect, useId, useRef, useState } from 'react';
import './date-picker.css';

const pad = (n) => String(n).padStart(2, '0');
const format = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
const TODAY = new Date();
const WEEK = ['一', '二', '三', '四', '五', '六', '日'];

function parse(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || '').trim());
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]) - 1;
  const d = Number(match[3]);
  const date = new Date(y, m, d);
  if (date.getFullYear() !== y || date.getMonth() !== m || date.getDate() !== d) return null;
  return { y, m, d };
}

export default function DatePicker({
  label = '选择日期',
  defaultValue = '',
  min = '',
  max = '',
  disabled = false,
  onChange,
}) {
  const id = useId();
  const rootRef = useRef(null);
  const inputRef = useRef(null);
  const initial = parse(defaultValue);
  const [value, setValue] = useState(initial ? format(initial.y, initial.m, initial.d) : '');
  const [text, setText] = useState(initial ? format(initial.y, initial.m, initial.d) : '');
  const [open, setOpen] = useState(false);
  const [view, setView] = useState({
    y: initial ? initial.y : TODAY.getFullYear(),
    m: initial ? initial.m : TODAY.getMonth(),
  });

  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
        setText(value);
      }
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open, value]);

  function allowed(dateStr) {
    if (min && dateStr < min) return false;
    if (max && dateStr > max) return false;
    return true;
  }

  function commit(raw) {
    const parsed = parse(raw);
    if (!parsed) {
      setText(value);
      return;
    }
    const next = format(parsed.y, parsed.m, parsed.d);
    if (!allowed(next)) {
      setText(value);
      return;
    }
    setValue(next);
    setText(next);
    onChange?.(next);
  }

  function openPanel() {
    if (disabled) return;
    const current = parse(value);
    setView({
      y: current ? current.y : TODAY.getFullYear(),
      m: current ? current.m : TODAY.getMonth(),
    });
    setOpen(true);
  }

  function shift(delta) {
    setView((current) => {
      const next = new Date(current.y, current.m + delta, 1);
      return { y: next.getFullYear(), m: next.getMonth() };
    });
  }

  function pick(day) {
    const next = format(view.y, view.m, day);
    setValue(next);
    setText(next);
    setOpen(false);
    onChange?.(next);
    inputRef.current?.focus();
  }

  function onKeyDown(event) {
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      setOpen(false);
      setText(value);
    } else if (event.key === 'ArrowDown' && !open) {
      event.preventDefault();
      openPanel();
    } else if (event.key === 'Enter' && event.target === inputRef.current) {
      event.preventDefault();
      commit(text);
    }
  }

  const leading = (new Date(view.y, view.m, 1).getDay() + 6) % 7;
  const total = new Date(view.y, view.m + 1, 0).getDate();
  const todayStr = format(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate());

  return (
    <div
      ref={rootRef}
      className="v-date"
      role="group"
      data-open={open ? 'true' : 'false'}
      data-disabled={disabled ? 'true' : 'false'}
      onKeyDown={onKeyDown}
    >
      <div className="v-date__field">
        <input
          ref={inputRef}
          className="v-date__input"
          id={`${id}-input`}
          type="text"
          role="combobox"
          inputMode="numeric"
          placeholder=" "
          value={text}
          disabled={disabled}
          autoComplete="off"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onChange={(event) => setText(event.target.value)}
          onClick={() => {
            if (!open) openPanel();
          }}
          onBlur={() => {
            if (text !== value) commit(text);
          }}
        />
        <span className="v-date__label" id={`${id}-label`}>{label}</span>
        <button
          className="v-date__toggle"
          type="button"
          aria-label={open ? '收起日历' : '打开日历'}
          aria-controls={`${id}-panel`}
          disabled={disabled}
          onClick={() => (open ? setOpen(false) : openPanel())}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3" y="4" width="18" height="17" rx="3" />
            <path d="M8 2v4M16 2v4M3 9h18" />
          </svg>
        </button>
      </div>
      <div
        className="v-date__panel"
        id={`${id}-panel`}
        role="dialog"
        aria-label={`${label}日历`}
        aria-labelledby={`${id}-label`}
        hidden={!open}
      >
        <div className="v-date__head">
          <button className="v-date__nav" type="button" aria-label="上个月" onClick={() => shift(-1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
          </button>
          <span className="v-date__month">{view.y} 年 {view.m + 1} 月</span>
          <button className="v-date__nav" type="button" aria-label="下个月" onClick={() => shift(1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
          </button>
        </div>
        <div className="v-date__grid" role="grid" aria-label={`${view.y} 年 ${view.m + 1} 月`}>
          {WEEK.map((day) => (
            <span key={day} className="v-date__week" aria-hidden="true">{day}</span>
          ))}
          {Array.from({ length: leading }, (_, index) => (
            <span key={`blank-${index}`} aria-hidden="true" />
          ))}
          {Array.from({ length: total }, (_, index) => {
            const day = index + 1;
            const dateStr = format(view.y, view.m, day);
            return (
              <button
                key={dateStr}
                className="v-date__day"
                type="button"
                aria-label={`${view.y}年${view.m + 1}月${day}日`}
                aria-pressed={dateStr === value}
                aria-current={dateStr === todayStr ? 'date' : undefined}
                disabled={!allowed(dateStr)}
                onClick={() => pick(day)}
              >
                {day}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
