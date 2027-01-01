<script>
  import { untrack } from 'svelte';
  import './sheet-bottom.css';

  let { open = false, title = '', variant = 'default', children, onclose } = $props();
  let panelRef = $state(untrack(() => null));

  $effect(() => {
    if (open) panelRef?.focus();
  });
</script>

<div class="v-sheet" data-open={open} data-variant={variant} aria-hidden={open ? undefined : 'true'}>
  <div class="v-sheet__scrim" role="presentation" onclick={() => onclose?.()}></div>
  <div
    bind:this={panelRef}
    class="v-sheet__panel"
    role="dialog"
    aria-modal="true"
    aria-label={title}
    tabindex="-1"
    onkeydown={(event) => event.key === 'Escape' && onclose?.()}
  >
    <div class="v-sheet__grip" aria-hidden="true"></div>
    <div class="v-sheet__head">
      <h2 class="v-sheet__title">{title}</h2>
      <button type="button" class="v-sheet__close" aria-label="关闭" onclick={() => onclose?.()}>
        <svg viewBox="0 0 14 14" width="12" height="12" aria-hidden="true"><path d="M2 2l10 10M12 2 2 12" stroke="currentColor" stroke-width="1.6" strokeLinecap="round" /></svg>
      </button>
    </div>
    <div class="v-sheet__body">{@render children?.()}</div>
  </div>
</div>
