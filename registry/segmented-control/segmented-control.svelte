<script>
  import { tick, untrack } from 'svelte';
  import './segmented-control.css';

  let { options = [], value = undefined, defaultValue = undefined, label = '选项', size = 'default', onchange } = $props();

  let items = $derived(options.map((o) => (typeof o === 'string' ? { label: o, value: o } : o)));
  let inner = $state(untrack(() => defaultValue ?? options.map((o) => (typeof o === 'string' ? o : o.value))[0]));
  let current = $derived(value === undefined ? inner : value);
  let index = $derived(Math.max(0, items.findIndex((item) => item.value === current)));
  let pill = $state();
  let btns = $state([]);

  function place() {
    const active = btns[index];
    if (!active || !pill) return;
    pill.style.setProperty('--x', `${active.offsetLeft}px`);
    pill.style.setProperty('--w', `${active.offsetWidth}px`);
  }

  function select(i, focus) {
    const item = items[i];
    if (!item) return;
    if (value === undefined) inner = item.value;
    onchange?.(item.value);
    if (focus) tick().then(() => btns[i]?.focus());
  }

  function onKeydown(event) {
    const n = items.length;
    if (!n) return;
    let next = index;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % n;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + n) % n;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = n - 1;
    else return;
    event.preventDefault();
    select(next, true);
  }

  $effect(() => {
    index;
    items.length;
    tick().then(place);
  });

  $effect(() => {
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  });
</script>

<div class="v-seg" data-size={size}>
  <div class="v-seg__list" role="radiogroup" aria-label={label} tabindex="-1" onkeydown={onKeydown}>
    <span class="v-seg__pill" aria-hidden="true" bind:this={pill}></span>
    {#each items as item, i (item.value ?? item.label)}
      <button
        bind:this={btns[i]}
        class="v-seg__btn"
        type="button"
        role="radio"
        aria-checked={i === index}
        tabindex={i === index ? 0 : -1}
        onclick={() => select(i)}
      >
        {item.label}
      </button>
    {/each}
  </div>
</div>
