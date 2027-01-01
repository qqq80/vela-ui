import './blur-text.css';

export default function BlurText({ text = '', variant = 'default' }) {
  return (
    <span className="v-btext" data-variant={variant} aria-label={text}>
      <span className="v-btext__chars" aria-hidden="true">
        {[...text].map((char, i) => (
          <span key={i} className="v-btext__char" style={{ '--i': i }}>
            {char === ' ' ? '\u00A0' : char}
          </span>
        ))}
      </span>
    </span>
  );
}
