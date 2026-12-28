import './shimmer-text.css';

export default function ShimmerText({ children, variant = 'default', as: Tag = 'h2', className = '' }) {
  return (
    <Tag className={`v-shimmer ${className}`.trim()} data-variant={variant}>
      {children}
    </Tag>
  );
}
