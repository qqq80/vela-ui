import './glass-card.css';

export default function GlassCard({ eyebrow, title, children }) {
  return (
    <article className="v-glass">
      <div className="v-glass__inner">
        {eyebrow ? <p className="v-glass__eyebrow">{eyebrow}</p> : null}
        {title ? <h3 className="v-glass__title">{title}</h3> : null}
        <p className="v-glass__text">{children}</p>
      </div>
    </article>
  );
}
