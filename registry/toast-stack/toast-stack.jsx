import { useCallback, useEffect, useRef, useState } from 'react';
import './toast-stack.css';

let seed = 0;

function Toast({ item, onClose }) {
  const [entering, setEntering] = useState(true);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setEntering(false));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div
      className={`v-toast${entering ? ' is-entering' : ''}${item.leaving ? ' is-leaving' : ''}`}
      data-variant={item.variant}
      role={item.variant === 'error' ? 'alert' : 'status'}
    >
      <span className="v-toast__dot" aria-hidden="true" />
      <div className="v-toast__text">
        <p className="v-toast__title">{item.title}</p>
        {item.description ? <p className="v-toast__desc">{item.description}</p> : null}
      </div>
      <button className="v-toast__close" type="button" aria-label="关闭通知" onClick={() => onClose(item.id)}>
        ×
      </button>
      <span className="v-toast__timer" aria-hidden="true" />
    </div>
  );
}

export default function ToastStack({ max = 3, duration = 3720, renderTrigger }) {
  const [items, setItems] = useState([]);
  const timers = useRef(new Map());

  const remove = useCallback((id) => {
    setItems((list) => list.map((item) => (item.id === id ? { ...item, leaving: true } : item)));
    const timer = setTimeout(() => {
      setItems((list) => list.filter((item) => item.id !== id));
      timers.current.delete(id);
    }, 240);
    timers.current.set(`x-${id}`, timer);
  }, []);

  const push = useCallback(
    ({ variant = 'info', title, description }) => {
      const id = ++seed;
      setItems((list) => [...list.slice(-(max - 1)), { id, variant, title, description }]);
      timers.current.set(
        id,
        setTimeout(() => remove(id), duration),
      );
    },
    [max, duration, remove],
  );

  useEffect(
    () => () => {
      timers.current.forEach((timer) => clearTimeout(timer));
    },
    [],
  );

  return (
    <>
      {renderTrigger?.(push)}
      <div className="v-toasts" role="region" aria-label="通知" aria-live="polite">
        {items.map((item) => (
          <Toast key={item.id} item={item} onClose={remove} />
        ))}
      </div>
    </>
  );
}
