import './meteors.css';

export default function Meteors({ count = 6 }) {
  return (
    <div className="v-meteor" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="v-meteor__star" style={{ '--i': i }} />
      ))}
    </div>
  );
}
