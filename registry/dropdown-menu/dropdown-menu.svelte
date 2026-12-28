<script>
  import { untrack } from 'svelte';
  import './dropdown-menu.css';

  let { label = '更多操作', items = [], defaultOpen = false, onselect } = $props();

  const uid = `v-menu-${Math.random().toString(36).slice(2, 8)}`;
  let open = $state(untrack(() => defaultOpen));
  let root;
  let trigger;

  $effect(() => {
    if (!open) return;
    const onDoc = (event) => {
      if (root && !root.contains(event.target)) open = false;
    };
    document.addEventListener('pointerdown', onDoc);
    return () => document.removeEventListener('pointerdown', onDoc);
  });

  function focusItem(dir) {
    const nodes = Array.from(root.querySelectorAll('.v-menu__item'));
    const current = nodes.indexOf(document.activeElement);
    const next = dir === 'first' ? 0 : dir === 'last' ? nodes.length - 1 : (current + dir + nodes.length) % nodes.length;
    nodes[next]?.focus();
  }

  function onKey(event) {
    if (event.key === 'Escape') {
      open = false;
      trigger?.focus();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (open) focusItem(1);
      else open = true;
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      focusItem(-1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusItem('first');
    } else if (event.key === 'End') {
      event.preventDefault();
      focusItem('last');
    }
  }

  function select(item) {
    open = false;
    onselect?.(item);
    trigger?.focus();
  }
</script>

<div class={`v-menu${open ? ' is-open' : ''}`} bind:this={root}>
  <button
    class="v-menu__trigger"
    type="button"
    bind:this={trigger}
    aria-haspopup="menu"
    aria-expanded={open}
    aria-controls={uid}
    onclick={() => (open = !open)}
    onkeydown={onKey}
  >
    {label}
    <svg class="v-menu__chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" /></svg>
  </button>
  <div class="v-menu__list" role="menu" id={uid} aria-label={label} tabindex="-1" onkeydown={onKey}>
    {#each items as item}
      <button
        class={`v-menu__item${item.danger ? ' v-menu__item--danger' : ''}`}
        type="button"
        role="menuitem"
        onclick={() => select(item)}
      >
        <span>{item.label}</span>
        {#if item.hint}<span class="v-menu__hint">{item.hint}</span>{/if}
      </button>
    {/each}
  </div>
</div>
