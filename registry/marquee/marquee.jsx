import './marquee.css';

function MarqueeGroup({ items, hidden = false }) {
  return (
    <div className="v-marquee__group" aria-hidden={hidden ? 'true' : undefined}>
      {items.map((item) => (
        <span className="v-marquee__item" key={item}>
          {item}
        </span>
      ))}
    </div>
  );
}

export default function Marquee({ items = [], variant = 'default' }) {
  return (
    <div className="v-marquee" data-variant={variant}>
      <div className="v-marquee__track">
        <MarqueeGroup items={items} />
        <MarqueeGroup items={items} hidden />
      </div>
    </div>
  );
}
