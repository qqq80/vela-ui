import './timeline-rail.css';

export default function TimelineRail({ items = [] }) {
  return (
    <ol className="v-timeline">
      {items.map((item, index) => (
        <li
          className="v-timeline__item"
          key={`${item.title}-${index}`}
          data-active={item.current ? 'true' : undefined}
        >
          <span className="v-timeline__dot" aria-hidden="true" />
          <div className="v-timeline__body">
            {item.time ? <time className="v-timeline__time">{item.time}</time> : null}
            <p className="v-timeline__title">{item.title}</p>
            {item.description ? <p className="v-timeline__desc">{item.description}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
