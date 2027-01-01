import './shimmer-button.css';

export default function ShimmerButton({ size = 'default', spark = true, children, onClick }) {
  return (
    <button type="button" className="v-shbtn" data-size={size} onClick={onClick}>
      <span className="v-shbtn__label">
        {spark ? <svg className="v-shbtn__spark" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5 9.6 6 14 8l-4.4 2L8 14.5 6.4 10 2 8l4.4-2L8 1.5Z" fill="currentColor" /></svg> : null}
        {children}
      </span>
    </button>
  );
}
