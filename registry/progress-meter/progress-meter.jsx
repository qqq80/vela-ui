import './progress-meter.css';

export default function ProgressMeter({
  value = 0,
  max = 100,
  label = '进度',
  variant = 'bar',
  showValue = true,
}) {
  const safeMax = max > 0 ? max : 100;
  const pct = Math.min(100, Math.max(0, (value / safeMax) * 100));
  const display = Math.round(pct);
  return (
    <div
      className="v-progress"
      data-variant={variant}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={value}
      aria-label={label}
      style={{ '--value': display }}
    >
      {variant === 'ring' ? (
        <>
          <svg className="v-progress__svg" viewBox="0 0 48 48" aria-hidden="true">
            <circle className="v-progress__track" cx="24" cy="24" r="20" pathLength="100" />
            <circle className="v-progress__fill" cx="24" cy="24" r="20" pathLength="100" />
          </svg>
          {showValue ? <span className="v-progress__num" aria-hidden="true">{display}%</span> : null}
        </>
      ) : (
        <>
          <span className="v-progress__bar" aria-hidden="true">
            <span className="v-progress__bar-fill" style={{ width: `${display}%` }} />
          </span>
          {showValue ? <span className="v-progress__num" aria-hidden="true">{display}%</span> : null}
        </>
      )}
    </div>
  );
}
