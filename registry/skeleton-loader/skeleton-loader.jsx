import './skeleton-loader.css';

export default function SkeletonLoader({ lines = 3, avatar = false, animated = true, label = '加载中' }) {
  return (
    <div
      className="v-skel"
      role="status"
      aria-busy="true"
      aria-label={label}
      data-animated={animated ? 'true' : 'false'}
    >
      {avatar ? <span className="v-skel__avatar" aria-hidden="true" /> : null}
      <span className="v-skel__lines" aria-hidden="true">
        {Array.from({ length: lines }, (_, i) => (
          <span className="v-skel__line" key={i} />
        ))}
      </span>
    </div>
  );
}
