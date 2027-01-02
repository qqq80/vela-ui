import { useId, useState } from 'react';
import './navbar.css';

export default function Navbar({
  brand = 'Vela',
  links = [],
  actionLabel = '',
  sticky = false,
  disabled = false,
  onAction,
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const mark = String(brand).trim().slice(0, 1).toUpperCase();

  return (
    <header
      className="v-navbar"
      data-sticky={sticky ? 'true' : 'false'}
      data-open={open ? 'true' : 'false'}
      data-disabled={disabled ? 'true' : 'false'}
    >
      <a className="v-navbar__brand" href="#top" aria-label={`${brand} 首页`} onClick={(event) => event.preventDefault()}>
        <span className="v-navbar__mark" aria-hidden="true">{mark}</span>
        {brand}
      </a>
      <nav className="v-navbar__nav" aria-label="主导航">
        <ul className="v-navbar__links">
          {links.map((link) => (
            <li key={link.label}>
              <a
                className="v-navbar__link"
                href={link.href || '#main'}
                aria-current={link.active ? 'page' : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  link.onClick?.();
                }}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="v-navbar__right">
        {actionLabel ? (
          <button className="v-navbar__action" type="button" disabled={disabled} onClick={onAction}>
            {actionLabel}
          </button>
        ) : null}
        <button
          className="v-navbar__toggle"
          type="button"
          aria-label={open ? '关闭菜单' : '打开菜单'}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          disabled={disabled}
          onClick={() => setOpen(!open)}
        >
          {open ? (
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          )}
        </button>
      </div>
      <nav className="v-navbar__panel" id={`${id}-panel`} aria-label="移动导航" hidden={!open}>
        {links.map((link) => (
          <a
            key={link.label}
            className="v-navbar__link"
            href={link.href || '#main'}
            aria-current={link.active ? 'page' : undefined}
            onClick={(event) => {
              event.preventDefault();
              setOpen(false);
              link.onClick?.();
            }}
          >
            {link.label}
          </a>
        ))}
        {actionLabel ? (
          <button className="v-navbar__action" type="button" disabled={disabled} onClick={onAction}>
            {actionLabel}
          </button>
        ) : null}
      </nav>
    </header>
  );
}
