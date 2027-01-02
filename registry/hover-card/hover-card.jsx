import { useId } from 'react';
import './hover-card.css';

export default function HoverCard({
  label = '悬停查看',
  title = '发布窗口',
  description = '',
  meta = '',
  placement = 'top',
  open = false,
}) {
  const id = useId();
  return (
    <span
      className="v-hovercard"
      data-placement={placement}
      data-open={open ? 'true' : 'false'}
    >
      <button className="v-hovercard__trigger" type="button" aria-describedby={`${id}-card`}>
        {label}
      </button>
      <span className="v-hovercard__card" id={`${id}-card`} role="tooltip">
        <span className="v-hovercard__title">{title}</span>
        {description ? <span className="v-hovercard__desc">{description}</span> : null}
        {meta ? <span className="v-hovercard__meta">{meta}</span> : null}
      </span>
    </span>
  );
}
