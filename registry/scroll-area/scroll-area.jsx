import './scroll-area.css';

export default function ScrollArea({ items = [], label = '可滚动内容' }) {
  return (
    <div className="v-scroll" tabIndex={0} role="region" aria-label={label}>
      <ul className="v-scroll__list">
        {items.map((item, index) => (
          <li key={index} className="v-scroll__item">{item}</li>
        ))}
      </ul>
    </div>
  );
}
