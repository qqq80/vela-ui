import './bento-grid.css';

export default function BentoGrid({ items = [], variant = 'default' }) {
  return (
    <div className="v-bento" data-variant={variant}>
      {items.map((item, i) => (
        <div key={i} className="v-bento__cell" data-span={item.span || ''}>
          {item.eyebrow ? <span className="v-bento__eyebrow">{item.eyebrow}</span> : null}
          <h3 className="v-bento__title">{item.title}</h3>
          {item.text ? <p className="v-bento__text">{item.text}</p> : null}
        </div>
      ))}
    </div>
  );
}
