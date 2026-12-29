<script>
  import { untrack } from 'svelte';
  import './rating-stars.css';

  const PATH = 'M12 2.8 14.9 8.7 21.4 9.6 16.7 14.2 17.8 20.7 12 17.6 6.2 20.7 7.3 14.2 2.6 9.6 9.1 8.7z';
  let { value = undefined, defaultValue = 0, max = 5, label = '评分', onchange } = $props();

  let inner = $state(untrack(() => defaultValue));
  let hover = $state(0);
  let stars = $state([]);
  let current = $derived(value === undefined ? inner : value);
  let shown = $derived(hover || current);

  function choose(n) {
    if (value === undefined) inner = n;
    onchange?.(n);
  }

  function onKey(event) {
    let next = current;
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = Math.min(max, current + 1);
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = Math.max(1, current ? current - 1 : max);
    else if (event.key === 'Home') next = 1;
    else if (event.key === 'End') next = max;
    else return;
    event.preventDefault();
    choose(next);
    stars[next - 1]?.focus();
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="v-stars" onpointerleave={() => (hover = 0)}>
  <div class="v-stars__list" role="radiogroup" aria-label={label}>
    {#each Array.from({ length: max }, (_, i) => i) as i}
      <button
        bind:this={stars[i]}
        type="button"
        role="radio"
        aria-checked={i === current - 1}
        aria-label={`${i + 1} 星`}
        class="v-stars__star"
        data-on={i < current}
        data-preview={i < shown}
        tabindex={current ? (i === current - 1 ? 0 : -1) : i === 0 ? 0 : -1}
        onclick={() => choose(i + 1)}
        onkeydown={onKey}
        onpointerenter={() => (hover = i + 1)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={PATH} /></svg>
      </button>
    {/each}
  </div>
  <span class="v-stars__value">{current ? `${current} / ${max}` : '未评分'}</span>
</div>
