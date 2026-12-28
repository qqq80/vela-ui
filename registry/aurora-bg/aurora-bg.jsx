import './aurora-bg.css';

export default function AuroraBackground({ variant = 'default', children, className = '' }) {
  return (
    <section className={`v-aurora ${className}`.trim()} data-variant={variant}>
      <div className="v-aurora__field" aria-hidden="true">
        <span className="v-aurora__blob v-aurora__blob--a" />
        <span className="v-aurora__blob v-aurora__blob--b" />
        <span className="v-aurora__blob v-aurora__blob--c" />
      </div>
      <div className="v-aurora__content">{children}</div>
    </section>
  );
}
