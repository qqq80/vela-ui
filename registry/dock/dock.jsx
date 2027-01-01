import './dock.css';

export default function Dock({ items = [], magnify = true, variant = 'default', label = '程序坞', onselect }) {
  return (
    <div className="v-dock" role="toolbar" aria-label={label} data-magnify={magnify} data-variant={variant}>
      {items.map((item, i) => (
        <button key={`${item.label}-${i}`} type="button" className="v-dock__item" aria-label={item.label} onClick={() => onselect?.(item, i)}>
          <span className="v-dock__glyph" aria-hidden="true">{item.icon}</span>
          <span className="v-dock__tip" aria-hidden="true">{item.label}</span>
        </button>
      ))}
    </div>
  );
}
