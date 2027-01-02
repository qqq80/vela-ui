import './badge.css';

export default function Badge({ tone = 'neutral', dot = false, children }) {
  return (
    <span className="v-badge" data-tone={tone} data-dot={dot ? 'true' : 'false'}>
      {children}
    </span>
  );
}
