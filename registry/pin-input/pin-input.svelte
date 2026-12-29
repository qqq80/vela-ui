<script>
  import { untrack } from 'svelte';
  import './pin-input.css';

  let { length = 4, defaultValue = '', label = '验证码', oncomplete } = $props();

  let digits = $state(untrack(() => Array.from({ length }, (_, i) => String(defaultValue)[i] || '')));
  let cells = $state([]);
  let complete = $derived(digits.every(Boolean));

  function commit(next, focus) {
    digits = next;
    if (focus !== undefined) cells[focus]?.focus();
    if (next.every(Boolean)) oncomplete?.(next.join(''));
  }

  function onInput(i, event) {
    const clean = event.target.value.replace(/\D/g, '');
    if (clean.length > 1) {
      const next = digits.slice();
      clean.slice(0, length - i).split('').forEach((ch, k) => (next[i + k] = ch));
      commit(next, Math.min(i + clean.length, length - 1));
      return;
    }
    const next = digits.slice();
    next[i] = clean;
    commit(next, clean && i < length - 1 ? i + 1 : undefined);
  }

  function onKey(i, event) {
    if (event.key === 'Backspace' && !digits[i] && i > 0) cells[i - 1]?.focus();
    else if (event.key === 'ArrowLeft' && i > 0) cells[i - 1]?.focus();
    else if (event.key === 'ArrowRight' && i < length - 1) cells[i + 1]?.focus();
  }

  function onPaste(i, event) {
    const text = (event.clipboardData?.getData('text') || '').replace(/\D/g, '').slice(0, length - i);
    if (!text) return;
    event.preventDefault();
    const next = digits.slice();
    text.split('').forEach((ch, k) => (next[i + k] = ch));
    commit(next, Math.min(i + text.length, length - 1));
  }
</script>

<div class="v-pin" role="group" aria-label={`${label}，${length} 位`} data-complete={complete}>
  {#each digits as digit, i}
    <input
      bind:this={cells[i]}
      class="v-pin__cell"
      type="text"
      inputmode="numeric"
      autocomplete={i === 0 ? 'one-time-code' : 'off'}
      maxlength="1"
      placeholder=" "
      aria-label={`第 ${i + 1} 位`}
      value={digit}
      oninput={(event) => onInput(i, event)}
      onkeydown={(event) => onKey(i, event)}
      onpaste={(event) => onPaste(i, event)}
      onfocus={(event) => event.target.select()}
    />
  {/each}
</div>
