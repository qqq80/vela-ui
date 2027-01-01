import './orbiting-circles.css';

export default function OrbitingCircles({ items = [], radius = 96, children }) {
  return (
    <div className="v-orbit" style={{ '--orbit-r': `${radius}px`, '--orbit-n': items.length || 1 }}>
      <div className="v-orbit__center">{children}</div>
      {items.map((item, i) => (
        <span key={`${item.label}-${i}`} className="v-orbit__item" style={{ '--i': i }} aria-hidden="true">
          {item.icon}
        </span>
      ))}
    </div>
  );
}
