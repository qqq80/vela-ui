<script>
  import { untrack } from 'svelte';
  import './stack-cards.css';

  let { items = [], defaultOpen = false, expandLabel = '展开卡片', collapseLabel = '收起卡片', onopenchange } = $props();

  let open = $state(untrack(() => defaultOpen));

  function toggle() {
    open = !open;
    onopenchange?.(open);
  }
</script>

<div class={`v-stack${open ? ' is-open' : ''}`} data-open={open}>
  <div class="v-stack__deck">
    {#each items as item, i}
      <article class="v-stack__card" style={`--i: ${i}; --o: ${i - (items.length - 1) / 2}`}>
        {#if item.eyebrow}<p class="v-stack__eyebrow">{item.eyebrow}</p>{/if}
        <h3 class="v-stack__title">{item.title}</h3>
        <p class="v-stack__text">{item.text}</p>
      </article>
    {/each}
  </div>
  <button class="v-stack__toggle" type="button" aria-expanded={open} onclick={toggle}>
    {open ? collapseLabel : expandLabel}
  </button>
</div>
