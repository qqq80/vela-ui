<script>
  import { untrack } from 'svelte';
  import './date-picker.css';

  let {
    label = '选择日期',
    defaultValue = '',
    min = '',
    max = '',
    disabled = false,
    onchange,
  } = $props();

  const pad = (n) => String(n).padStart(2, '0');
  const format = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
  const TODAY = untrack(() => new Date());
  const WEEK = ['一', '二', '三', '四', '五', '六', '日'];

  function parse(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || '').trim());
    if (!match) return null;
    const y = Number(match[1]);
    const m = Number(match[2]) - 1;
    const d = Number(match[3]);
    const date = new Date(y, m, d);
    if (date.getFullYear() !== y || date.getMonth() !== m || date.getDate() !== d) return null;
    return { y, m, d };
  }

  const uid = Math.random().toString(36).slice(2, 7);
  const initial = untrack(() => parse(defaultValue));
  let value = $state(initial ? format(initial.y, initial.m, initial.d) : '');
  let text = $state(initial ? format(initial.y, initial.m, initial.d) : '');
  let open = $state(false);
  let view = $state({
    y: initial ? initial.y : TODAY.getFullYear(),
    m: initial ? initial.m : TODAY.getMonth(),
  });
  let rootEl = $state(null);
  let inputEl = $state(null);

  function allowed(dateStr) {
    if (min && dateStr < min) return false;
    if (max && dateStr > max) return false;
    return true;
  }

  function commit(raw) {
    const parsed = parse(raw);
    if (!parsed) {
      text = value;
      return;
    }
    const next = format(parsed.y, parsed.m, parsed.d);
    if (!allowed(next)) {
      text = value;
      return;
    }
    value = next;
    text = next;
    onchange?.(next);
  }

  function openPanel() {
    if (disabled) return;
    const current = parse(value);
    view = {
      y: current ? current.y : TODAY.getFullYear(),
      m: current ? current.m : TODAY.getMonth(),
    };
    open = true;
  }

  function shift(delta) {
    const next = new Date(view.y, view.m + delta, 1);
    view = { y: next.getFullYear(), m: next.getMonth() };
  }

  function pick(day) {
    const next = format(view.y, view.m, day);
    value = next;
    text = next;
    open = false;
    onchange?.(next);
    inputEl?.focus();
  }

  function onBlur() {
    if (text !== value) commit(text);
  }

  function onKeydown(event) {
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      open = false;
      text = value;
    } else if (event.key === 'ArrowDown' && !open) {
      event.preventDefault();
      openPanel();
    } else if (event.key === 'Enter' && event.target === inputEl) {
      event.preventDefault();
      commit(text);
    }
  }

  $effect(() => {
    if (!open) return undefined;
    const close = (event) => {
      if (rootEl && !rootEl.contains(event.target)) {
        open = false;
        text = value;
      }
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  });

  let leading = $derived((new Date(view.y, view.m, 1).getDay() + 6) % 7);
  let total = $derived(new Date(view.y, view.m + 1, 0).getDate());
  let todayStr = $derived(format(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate()));
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions (keydown is delegated from the combobox input) -->
<div
  bind:this={rootEl}
  class="v-date"
  role="group"
  data-open={open ? 'true' : 'false'}
  data-disabled={disabled ? 'true' : 'false'}
  onkeydown={onKeydown}
>
  <div class="v-date__field">
    <input
      bind:this={inputEl}
      class="v-date__input"
      id={`${uid}-input`}
      type="text"
      role="combobox"
      inputmode="numeric"
      placeholder=" "
      value={text}
      {disabled}
      autocomplete="off"
      aria-haspopup="dialog"
      aria-expanded={open ? 'true' : 'false'}
      aria-controls={`${uid}-panel`}
      oninput={(event) => (text = event.target.value)}
      onclick={() => {
        if (!open) openPanel();
      }}
      onblur={onBlur}
    />
    <span class="v-date__label" id={`${uid}-label`}>{label}</span>
    <button
      class="v-date__toggle"
      type="button"
      aria-label={open ? '收起日历' : '打开日历'}
      aria-controls={`${uid}-panel`}
      {disabled}
      onclick={() => (open ? (open = false) : openPanel())}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="4" width="18" height="17" rx="3" />
        <path d="M8 2v4M16 2v4M3 9h18" />
      </svg>
    </button>
  </div>
  <div
    class="v-date__panel"
    id={`${uid}-panel`}
    role="dialog"
    aria-label={`${label}日历`}
    aria-labelledby={`${uid}-label`}
    hidden={!open}
  >
    <div class="v-date__head">
      <button class="v-date__nav" type="button" aria-label="上个月" onclick={() => shift(-1)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
      </button>
      <span class="v-date__month">{view.y} 年 {view.m + 1} 月</span>
      <button class="v-date__nav" type="button" aria-label="下个月" onclick={() => shift(1)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
      </button>
    </div>
    <div class="v-date__grid" role="grid" aria-label={`${view.y} 年 ${view.m + 1} 月`}>
      {#each WEEK as day (day)}
        <span class="v-date__week" aria-hidden="true">{day}</span>
      {/each}
      {#each Array(leading) as _, index}
        <span aria-hidden="true"></span>
      {/each}
      {#each Array(total) as _, index}
        <button
          class="v-date__day"
          type="button"
          aria-label={`${view.y}年${view.m + 1}月${index + 1}日`}
          aria-pressed={format(view.y, view.m, index + 1) === value ? 'true' : 'false'}
          aria-current={format(view.y, view.m, index + 1) === todayStr ? 'date' : undefined}
          disabled={!allowed(format(view.y, view.m, index + 1))}
          onclick={() => pick(index + 1)}
        >
          {index + 1}
        </button>
      {/each}
    </div>
  </div>
</div>
