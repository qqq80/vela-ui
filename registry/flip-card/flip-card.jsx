import './flip-card.css';

export default function FlipCard({ eyebrow = '', title = '', backTitle = '背面', back = '', flipped = false, children }) {
  return (
    <article className="v-flip" tabIndex={0} data-flipped={flipped ? 'true' : 'false'}>
      <div className="v-flip__inner">
        <div className="v-flip__face v-flip__face--front">
          {eyebrow ? <p className="v-flip__eyebrow">{eyebrow}</p> : null}
          <h3 className="v-flip__title">{title}</h3>
          <p className="v-flip__text">{children}</p>
        </div>
        <div className="v-flip__face v-flip__face--back">
          <p className="v-flip__eyebrow">背面</p>
          <h3 className="v-flip__title">{backTitle}</h3>
          <p className="v-flip__text">{back}</p>
        </div>
      </div>
    </article>
  );
}
