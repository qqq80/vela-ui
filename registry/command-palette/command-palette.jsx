import { useEffect, useId, useRef, useState } from 'react';
import './command-palette.css';

export default function CommandPalette({
  open = false,
  items = [],
  placeholder = '搜索命令或页面',
  emptyText = '没有匹配的命令',
  onClose,
  onSelect,
}) {
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const id = useId();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setQuery('');
      setActive(0);
      dialog.showModal();
      inputRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const keyword = query.trim().toLowerCase();
  const filtered = keyword
    ? items.filter((item) =>
        `${item.label} ${item.group || ''} ${item.keywords || ''}`.toLowerCase().includes(keyword))
    : items;
  const rows = [];
  let lastGroup = null;
  filtered.forEach((item, index) => {
    if (item.group && item.group !== lastGroup) {
      rows.push({ type: 'group', key: `g-${item.group}`, label: item.group });
    }
    lastGroup = item.group || lastGroup;
    rows.push({ type: 'item', key: item.id, item, index });
  });
  const activeItem = filtered[active];

  function choose(item) {
    onSelect?.(item);
    onClose?.();
  }

  function move(step) {
    if (!filtered.length) return;
    setActive((index) => (index + step + filtered.length) % filtered.length);
  }

  function onKeyDown(event) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      move(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      move(-1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (activeItem) choose(activeItem);
    } else if (event.key === 'Home') {
      event.preventDefault();
      setActive(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setActive(filtered.length - 1);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="v-cmd"
      aria-label="命令面板"
      onCancel={(event) => {
        event.preventDefault();
        onClose?.();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose?.();
      }}
    >
      <div className="v-cmd__panel">
        <div className="v-cmd__search">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            ref={inputRef}
            className="v-cmd__input"
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={`${id}-list`}
            aria-autocomplete="list"
            aria-activedescendant={activeItem ? `${id}-opt-${active}` : undefined}
            placeholder={placeholder}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
          />
          <kbd className="v-cmd__kbd">Esc</kbd>
        </div>
        <ul className="v-cmd__list" id={`${id}-list`} role="listbox" aria-label="命令列表">
          {rows.map((row) =>
            row.type === 'group' ? (
              <li key={row.key} className="v-cmd__group" role="presentation">
                {row.label}
              </li>
            ) : (
              <li
                key={row.key}
                id={`${id}-opt-${row.index}`}
                className="v-cmd__item"
                role="option"
                aria-selected={row.index === active}
                data-active={row.index === active ? 'true' : 'false'}
                onPointerMove={() => setActive(row.index)}
                onClick={() => choose(row.item)}
              >
                <span className="v-cmd__icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m5 7 5 5-5 5M13 17h6" />
                  </svg>
                </span>
                <span className="v-cmd__text">
                  <span className="v-cmd__label">{row.item.label}</span>
                  {row.item.hint ? <span className="v-cmd__hint">{row.item.hint}</span> : null}
                </span>
                {row.item.shortcut ? <kbd className="v-cmd__kbd">{row.item.shortcut}</kbd> : null}
              </li>
            ),
          )}
          {filtered.length === 0 ? (
            <li className="v-cmd__empty" role="presentation">
              {emptyText}
            </li>
          ) : null}
        </ul>
        <div className="v-cmd__foot">
          <span>
            <kbd className="v-cmd__kbd">↑</kbd>
            <kbd className="v-cmd__kbd">↓</kbd> 选择
          </span>
          <span>
            <kbd className="v-cmd__kbd">↵</kbd> 执行
          </span>
          <span>
            <kbd className="v-cmd__kbd">Esc</kbd> 关闭
          </span>
        </div>
      </div>
    </dialog>
  );
}
