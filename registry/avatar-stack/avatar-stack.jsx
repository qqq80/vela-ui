import './avatar-stack.css';

function normalize(item) {
  return typeof item === 'string' ? { name: item } : item;
}

export default function AvatarStack({ items = [], max = 4, size = 'default', label = '成员' }) {
  const people = items.map(normalize);
  const limit = Math.max(1, max);
  const shown = people.slice(0, limit);
  const rest = people.length - shown.length;

  return (
    <ul className="v-avatars" data-size={size} aria-label={label}>
      {shown.map((person, index) => (
        <li className="v-avatars__item" key={`${person.name || 'member'}-${index}`}>
          {person.src ? (
            <img className="v-avatars__img" src={person.src} alt={person.name || ''} />
          ) : (
            <span className="v-avatars__initials" role="img" aria-label={person.name || ''}>
              {(person.name || '?').trim().slice(0, 2)}
            </span>
          )}
          {person.status ? (
            <span className="v-avatars__status" data-status={person.status} aria-hidden="true" />
          ) : null}
        </li>
      ))}
      {rest > 0 ? (
        <li className="v-avatars__item">
          <span className="v-avatars__more" aria-label={`还有 ${rest} 位成员`}>+{rest}</span>
        </li>
      ) : null}
    </ul>
  );
}
