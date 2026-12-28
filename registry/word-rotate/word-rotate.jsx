import './word-rotate.css';

export default function WordRotate({ words = [], size = 'default' }) {
  const list = words.length ? [...words, words[0]] : [];
  return (
    <span
      className="v-rotate"
      role="text"
      aria-label={words.join('、')}
      data-size={size}
      style={{ '--v-rotate-n': words.length || 1 }}
    >
      <span className="v-rotate__list" aria-hidden="true">
        {list.map((word, index) => (
          <span className="v-rotate__word" key={`${word}-${index}`}>
            {word}
          </span>
        ))}
      </span>
    </span>
  );
}
