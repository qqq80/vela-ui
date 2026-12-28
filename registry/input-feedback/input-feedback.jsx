import { useRef, useState } from 'react';
import './input-feedback.css';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function InputFeedback({ placeholder = 'you@example.com', onSubmit }) {
  const [value, setValue] = useState('');
  const [state, setState] = useState('idle');
  const [message, setMessage] = useState('输入邮箱后点击「检查」');
  const [shaking, setShaking] = useState(false);
  const boxRef = useRef(null);

  function check(event) {
    event.preventDefault();
    setShaking(false);
    if (EMAIL.test(value.trim())) {
      setState('success');
      setMessage('看起来不错，可以继续');
      onSubmit?.(value);
    } else {
      setState('error');
      setMessage(value.trim() ? '邮箱格式不太对，检查一下 @ 和域名' : '请先填写邮箱地址');
      requestAnimationFrame(() => {
        setShaking(true);
        boxRef.current?.getBoundingClientRect();
      });
    }
  }

  return (
    <form className="v-field" data-state={state} onSubmit={check} noValidate>
      <div className={`v-field__box${shaking ? ' is-shaking' : ''}`} ref={boxRef}>
        <input
          className="v-field__input"
          type="email"
          value={value}
          placeholder={placeholder}
          aria-describedby="v-field-hint"
          onChange={(event) => {
            setValue(event.target.value);
            setState('idle');
            setMessage('输入邮箱后点击「检查」');
          }}
        />
        <span className="v-field__mark" aria-hidden="true">
          <svg viewBox="0 0 12 12">
            <path d="M2 6.2 L4.8 9 L10 3" />
          </svg>
        </span>
        <button className="v-field__submit" type="submit">
          检查
        </button>
      </div>
      <p className="v-field__hint" id="v-field-hint" role="status" aria-live="polite">
        {message}
      </p>
    </form>
  );
}
