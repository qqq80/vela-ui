import './separator.css';

export default function Separator({ orientation = 'horizontal', label = '' }) {
  return (
    <div
      className="v-sep"
      role="separator"
      aria-orientation={orientation}
      data-orientation={orientation}
      data-label={label ? 'true' : 'false'}
    >
      {label ? <span className="v-sep__label">{label}</span> : null}
    </div>
  );
}
