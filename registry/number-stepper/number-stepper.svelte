<script>
  import { untrack } from 'svelte';
  import './number-stepper.css';

  let {
    label = '数量',
    min = 0,
    max = 99,
    step = 1,
    defaultValue = 1,
    disabled = false,
    onchange,
  } = $props();
  const clamp = (input) => Math.min(max, Math.max(min, input));
  let value = $state(untrack(() => clamp(defaultValue)));
  let inputEl = $state(null);

  function bump(dir) {
    if (!inputEl) return;
    inputEl.classList.remove('is-bump', 'is-bump-down');
    void inputEl.offsetWidth;
    inputEl.classList.add(dir > 0 ? 'is-bump' : 'is-bump-down');
  }

  function apply(next) {
    if (!Number.isFinite(next)) return;
    const clamped = clamp(next);
    if (inputEl) inputEl.value = String(clamped);
    if (clamped === value) return;
    bump(clamped - value);
    value = clamped;
    onchange?.(clamped);
  }

  function commit() {
    const raw = inputEl ? inputEl.value.trim() : '';
    const parsed = raw === '' ? value : Number(raw);
    apply(Number.isFinite(parsed) ? parsed : value);
  }

  function onKeydown(event) {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown'].includes(event.key)) {
      event.preventDefault();
      const sign = event.key === 'ArrowUp' || event.key === 'PageUp' ? 1 : -1;
      const amount = event.key === 'PageUp' || event.key === 'PageDown' ? step * 10 : step;
      apply(value + sign * amount);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      commit();
      event.currentTarget.select();
    }
  }
</script>

<div class="v-numstep" role="group" aria-label={label} data-disabled={disabled ? 'true' : 'false'}>
  <button
    class="v-numstep__btn"
    type="button"
    aria-label={`减少${label}`}
    disabled={disabled || value <= min}
    onclick={() => apply(value - step)}
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12h14" />
    </svg>
  </button>
  <input
    bind:this={inputEl}
    class="v-numstep__input"
    type="text"
    inputmode="numeric"
    role="spinbutton"
    aria-label={label}
    aria-valuemin={min}
    aria-valuemax={max}
    aria-valuenow={value}
    value={value}
    {disabled}
    onfocus={(event) => event.target.select()}
    onblur={commit}
    onkeydown={onKeydown}
  />
  <button
    class="v-numstep__btn"
    type="button"
    aria-label={`增加${label}`}
    disabled={disabled || value >= max}
    onclick={() => apply(value + step)}
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12h14M12 5v14" />
    </svg>
  </button>
</div>
