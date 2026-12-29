import './split-text.css';

export default function SplitText({ text = '', by = 'char', as: Tag = 'span', className = '' }) {
  const units = by === 'word' ? text.split(/\s+/).filter(Boolean) : Array.from(text.replace(/ /g, '\u00A0'));
  return (
    <Tag className={`v-split ${className}`.trim()} data-by={by}>
      <span className="v-split__sr">{text}</span>
      {units.map((unit, i) => (
        <span key={`${unit}-${i}`} className="v-split__unit" style={{ '--i': i }} aria-hidden="true">
          {unit}
        </span>
      ))}
    </Tag>
  );
}
