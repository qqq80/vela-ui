import './animated-list.css';

export default function AnimatedList({ items = [], label = '动态消息', variant = 'default' }) {
  return (
    <ul className="v-alist" data-variant={variant} aria-label={label}>
      {items.map((item, i) => (
        <li key={`${item.name}-${i}`} className="v-alist__item" style={{ '--i': i }}>
          <span className="v-alist__dot" aria-hidden="true">{(item.name || '·').slice(0, 1)}</span>
          <div className="v-alist__body">
            <span className="v-alist__name">{item.name}</span>
            <p className="v-alist__msg">{item.message}</p>
          </div>
          {item.time ? <span className="v-alist__time">{item.time}</span> : null}
        </li>
      ))}
    </ul>
  );
}
