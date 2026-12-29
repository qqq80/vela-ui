<script>
  import { untrack } from 'svelte';
  import './popover.css';

  let { label = '打开', side = 'bottom', defaultOpen = false, open = undefined, onOpenChange, children } = $props();

  const uid = `v-pop-${Math.random().toString(36).slice(2, 8)}`;
  let inner = $state(untrack(() => defaultOpen));
  let isOpen = $derived(open === undefined ? inner : open);
  let root;
  let trigger;
  let panel;

  function set(next) {
    if (open === undefined) inner = next;
    onOpenChange?.(next);
  }

  $effect(() => {
    if (!isOpen) return;
    panel?.focus();
    const onDoc = (event) => {
      if (root && !root.contains(event.target)) set(false);
    };
    document.addEventListener('pointerdown', onDoc);
    return () => document.removeEventListener('pointerdown', onDoc);
  });

  function onKey(event) {
    if (event.key === 'Escape' && isOpen) {
      set(false);
      trigger?.focus();
    }
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class={`v-pop${isOpen ? ' is-open' : ''}`} data-side={side} bind:this={root} onkeydown={onKey}>
  <button
    class="v-pop__trigger"
    type="button"
    bind:this={trigger}
    aria-haspopup="dialog"
    aria-expanded={isOpen}
    aria-controls={uid}
    onclick={() => set(!isOpen)}
  >
    {label}
    <svg class="v-pop__chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" /></svg>
  </button>
  <div class="v-pop__panel" id={uid} role="dialog" aria-label={label} tabindex="-1" bind:this={panel}>
    {@render children?.()}
  </div>
</div>
