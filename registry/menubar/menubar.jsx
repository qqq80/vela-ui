import { useEffect, useId, useRef, useState } from 'react';
import './menubar.css';

export default function Menubar({ menus = [], label = '应用菜单', onSelect }) {
  const id = useId();
  const rootRef = useRef(null);
  const [open, setOpen] = useState(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (open === null) return undefined;
    const root = rootRef.current;
    root?.querySelectorAll('.v-menubar__list')[open]?.focus();
    const close = (event) => {
      if (root && !root.contains(event.target)) setOpen(null);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);

  function focusTrigger(index) {
    rootRef.current?.querySelectorAll('.v-menubar__trigger')[index]?.focus();
  }

  function focusMenu(index) {
    rootRef.current?.querySelectorAll('.v-menubar__list')[index]?.focus();
  }

  function openMenu(index) {
    setActive(0);
    setOpen(index);
  }

  function closeMenu(index) {
    setOpen(null);
    focusTrigger(index);
  }

  function choose(menuIndex, item) {
    setOpen(null);
    onSelect?.(item, menus[menuIndex]);
    focusTrigger(menuIndex);
  }

  function onTriggerKey(event, index) {
    const { key } = event;
    if (key === 'ArrowDown' || key === 'Enter' || key === ' ') {
      event.preventDefault();
      if (open === index) focusMenu(index);
      else openMenu(index);
    } else if (key === 'ArrowRight' || key === 'ArrowLeft') {
      event.preventDefault();
      const dir = key === 'ArrowRight' ? 1 : -1;
      const next = (index + dir + menus.length) % menus.length;
      if (open !== null) openMenu(next);
      else focusTrigger(next);
    } else if (key === 'Escape' && open === index) {
      event.preventDefault();
      setOpen(null);
    }
  }

  function onMenuKey(event, menuIndex) {
    const { key } = event;
    const items = menus[menuIndex]?.items || [];
    if (key === 'ArrowDown') {
      event.preventDefault();
      setActive((value) => (value + 1) % items.length);
    } else if (key === 'ArrowUp') {
      event.preventDefault();
      setActive((value) => (value - 1 + items.length) % items.length);
    } else if (key === 'Home') {
      event.preventDefault();
      setActive(0);
    } else if (key === 'End') {
      event.preventDefault();
      setActive(items.length - 1);
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      const item = items[active];
      if (item) choose(menuIndex, item);
    } else if (key === 'Escape') {
      event.preventDefault();
      closeMenu(menuIndex);
    } else if (key === 'Tab') {
      setOpen(null);
    } else if (key === 'ArrowRight' || key === 'ArrowLeft') {
      event.preventDefault();
      const dir = key === 'ArrowRight' ? 1 : -1;
      openMenu((menuIndex + dir + menus.length) % menus.length);
    }
  }

  return (
    <div className="v-menubar" role="menubar" aria-label={label} ref={rootRef}>
      {menus.map((menu, index) => {
        const isOpen = open === index;
        return (
          <div className="v-menubar__menu" key={menu.label}>
            <button
              className="v-menubar__trigger"
              type="button"
              role="menuitem"
              id={`${id}-trigger-${index}`}
              aria-haspopup="menu"
              aria-expanded={isOpen}
              aria-controls={`${id}-list-${index}`}
              onClick={() => (isOpen ? setOpen(null) : openMenu(index))}
              onKeyDown={(event) => onTriggerKey(event, index)}
            >
              {menu.label}
            </button>
            <div
              className="v-menubar__list"
              id={`${id}-list-${index}`}
              role="menu"
              aria-labelledby={`${id}-trigger-${index}`}
              aria-activedescendant={isOpen && menu.items[active] ? `${id}-item-${index}-${active}` : undefined}
              tabIndex={-1}
              hidden={!isOpen}
              onKeyDown={(event) => onMenuKey(event, index)}
            >
              {menu.items.map((item, itemIndex) => (
                <button
                  key={item.label}
                  className="v-menubar__item"
                  id={`${id}-item-${index}-${itemIndex}`}
                  type="button"
                  role="menuitem"
                  tabIndex={-1}
                  data-active={itemIndex === active ? 'true' : 'false'}
                  onPointerMove={() => setActive(itemIndex)}
                  onClick={() => choose(index, item)}
                >
                  <span>{item.label}</span>
                  {item.shortcut ? <span className="v-menubar__key">{item.shortcut}</span> : null}
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
