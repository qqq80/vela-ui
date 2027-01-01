<script>
  import { untrack } from 'svelte';
  import './pagination-bar.css';

  let { total = 8, value = undefined, defaultValue = 1, label = '分页', onchange } = $props();
  let inner = $state(untrack(() => defaultValue));

  function pageItems(count, current) {
    if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
    const set = new Set([1, count]);
    if (current <= 3) [2, 3, 4].forEach((n) => set.add(n));
    else if (current >= count - 2) [count - 3, count - 2, count - 1].forEach((n) => set.add(n));
    else [current - 1, current, current + 1].forEach((n) => set.add(n));
    const sorted = [...set].sort((a, b) => a - b);
    const out = [];
    sorted.forEach((n, i) => {
      if (i > 0 && n - sorted[i - 1] > 1) out.push('…');
      out.push(n);
    });
    return out;
  }

  let safeTotal = $derived(Math.max(1, total));
  let current = $derived(Math.min(Math.max(1, value ?? inner), safeTotal));
  let items = $derived(pageItems(safeTotal, current));

  function go(next) {
    if (next < 1 || next > safeTotal || next === current) return;
    if (value === undefined) inner = next;
    onchange?.(next);
  }
</script>

<nav class="v-pager" aria-label={label}>
  <button
    type="button"
    class="v-pager__btn v-pager__arrow"
    aria-label="上一页"
    disabled={current <= 1}
    onclick={() => go(current - 1)}
  >
    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
  </button>
  {#each items as item, i (i)}
    {#if item === '…'}
      <span class="v-pager__gap" aria-hidden="true">…</span>
    {:else}
      <button
        type="button"
        class="v-pager__btn"
        aria-label={`第 ${item} 页`}
        aria-current={item === current ? 'page' : undefined}
        onclick={() => go(item)}
      >
        {item}
      </button>
    {/if}
  {/each}
  <button
    type="button"
    class="v-pager__btn v-pager__arrow"
    aria-label="下一页"
    disabled={current >= safeTotal}
    onclick={() => go(current + 1)}
  >
    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" /></svg>
  </button>
</nav>
