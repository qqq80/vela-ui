import './spinner.css';

export default function Spinner({ size = 'md', tone = 'accent', label = '加载中' }) {
  return (
    <span className="v-spinner" data-size={size} data-tone={tone} role="status" aria-live="polite">
      <svg className="v-spinner__ring" viewBox="0 0 24 24" aria-hidden="true">
        <circle className="v-spinner__track" cx="12" cy="12" r="9" />
        <circle className="v-spinner__arc" cx="12" cy="12" r="9" />
      </svg>
      <span className="v-spinner__label">{label}</span>
    </span>
  );
}
