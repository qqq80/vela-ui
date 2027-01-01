import './breadcrumb-trail.css';

export default function BreadcrumbTrail({ items = [], label = '面包屑' }) {
  return (
    <nav className="v-crumbs" aria-label={label}>
      <ol className="v-crumbs__list">
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li className="v-crumbs__item" key={`${item.label}-${index}`}>
              {last ? (
                <span className="v-crumbs__current" aria-current="page">{item.label}</span>
              ) : (
                <>
                  <a className="v-crumbs__link" href={item.href || '#'}>{item.label}</a>
                  <span className="v-crumbs__sep" aria-hidden="true">
                    <svg viewBox="0 0 12 12"><path d="M4 2.5 7.5 6 4 9.5" /></svg>
                  </span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
