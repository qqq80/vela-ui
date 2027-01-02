import { useId, useState } from 'react';
import './sidebar.css';

export default function Sidebar({
  title = 'Vela 控制台',
  sections = [],
  defaultCollapsed = false,
  onToggle,
}) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const id = useId();
  const mark = String(title).trim().slice(0, 1).toUpperCase();

  function toggle() {
    const next = !collapsed;
    setCollapsed(next);
    onToggle?.(next);
  }

  return (
    <aside className="v-sidebar" aria-label={title} data-collapsed={collapsed ? 'true' : 'false'}>
      <div className="v-sidebar__head">
        <span className="v-sidebar__brand">
          <span className="v-sidebar__mark" aria-hidden="true">{mark}</span>
          <span className="v-sidebar__title-text">{title}</span>
        </span>
        <button
          className="v-sidebar__collapse"
          type="button"
          aria-label={collapsed ? '展开侧栏' : '收起侧栏'}
          aria-expanded={!collapsed}
          aria-controls={`${id}-nav`}
          onClick={toggle}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
        </button>
      </div>
      <nav className="v-sidebar__nav" id={`${id}-nav`} aria-label="侧边导航">
        {sections.map((section) => (
          <div key={section.title} className="v-sidebar__group">
            <span className="v-sidebar__title">{section.title}</span>
            {section.items.map((item) => (
              <a
                key={item.label}
                className="v-sidebar__item"
                href={item.href || '#main'}
                aria-current={item.active ? 'page' : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  item.onClick?.();
                }}
              >
                <span className="v-sidebar__dot" aria-hidden="true" />
                <span className="v-sidebar__label">{item.label}</span>
                {item.badge != null ? <span className="v-sidebar__badge">{item.badge}</span> : null}
              </a>
            ))}
          </div>
        ))}
      </nav>
    </aside>
  );
}
