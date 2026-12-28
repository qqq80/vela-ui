import { useId } from 'react';
import './tooltip.css';

export default function Tooltip({ content = '', side = 'top', label = '悬停查看', open = false }) {
  const id = useId();
  return (
    <span className={`v-tip${open ? ' is-open' : ''}`} data-side={side}>
      <button className="v-tip__trigger" type="button" aria-describedby={id}>
        {label}
      </button>
      <span className="v-tip__panel" role="tooltip" id={id}>
        {content}
      </span>
    </span>
  );
}
