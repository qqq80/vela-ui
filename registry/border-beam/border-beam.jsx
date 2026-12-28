import './border-beam.css';

export default function BorderBeam({ eyebrow, title, children }) {
  return (
    <article className="v-beam">
      <div className="v-beam__inner">
        {eyebrow ? <p className="v-beam__eyebrow">{eyebrow}</p> : null}
        {title ? <h3 className="v-beam__title">{title}</h3> : null}
        <p className="v-beam__text">{children}</p>
      </div>
    </article>
  );
}
