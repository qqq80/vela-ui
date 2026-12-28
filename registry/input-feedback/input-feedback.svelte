<script>
  import { tick } from 'svelte';
  import './input-feedback.css';

  let { placeholder = 'you@example.com', onsubmit } = $props();

  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const uid = `v-field-${Math.random().toString(36).slice(2, 8)}`;

  let value = $state('');
  let state = $state('idle');
  let message = $state('输入邮箱后点击「检查」');
  let shaking = $state(false);

  async function check(event) {
    event.preventDefault();
    shaking = false;
    const trimmed = value.trim();
    if (EMAIL.test(trimmed)) {
      state = 'success';
      message = '看起来不错，可以继续';
      onsubmit?.(trimmed);
      return;
    }
    state = 'error';
    message = trimmed ? '邮箱格式不太对，检查一下 @ 和域名' : '请先填写邮箱地址';
    await tick();
    requestAnimationFrame(() => {
      shaking = true;
    });
  }

  function onInput() {
    state = 'idle';
    message = '输入邮箱后点击「检查」';
  }
</script>

<form class="v-field" data-state={state} novalidate onsubmit={check}>
  <div class={`v-field__box${shaking ? ' is-shaking' : ''}`}>
    <input
      class="v-field__input"
      type="email"
      bind:value
      {placeholder}
      aria-describedby={uid}
      oninput={onInput}
    />
    <span class="v-field__mark" aria-hidden="true">
      <svg viewBox="0 0 12 12"><path d="M2 6.2 L4.8 9 L10 3" /></svg>
    </span>
    <button class="v-field__submit" type="submit">检查</button>
  </div>
  <p id={uid} class="v-field__hint" role="status" aria-live="polite">{message}</p>
</form>
