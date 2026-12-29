import './highlight-marker.css';

export default function HighlightMarker({ tone = 'accent', children }) {
  return (
    <mark className="v-mark" data-tone={tone}>
      {children}
    </mark>
  );
}
