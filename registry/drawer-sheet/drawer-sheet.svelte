<script>
  import { untrack } from 'svelte';
  import './drawer-sheet.css';

  let {
    open = false,
    title = '筛选',
    side = 'right',
    cancelLabel = '重置',
    confirmLabel = '应用筛选',
    onclose,
    onconfirm,
    children,
  } = $props();

  let mounted = $state(untrack(() => open));
  let visible = $state(false);
  let panel = $state();
  let timer;

  function onKey(event) {
    if (event.key === 'Escape') onclose?.();
  }

  $effect(() => {
    const isOpen = open;
    clearTimeout(timer);
    document.removeEventListener('keydown', onKey);
    if (isOpen) {
      mounted = true;
      requestAnimationFrame(() => (visible = true));
      document.addEventListener('keydown', onKey);
      requestAnimationFrame(() => panel?.querySelector('button')?.focus());
    } else {
      visible = false;
      timer = setTimeout(() => (mounted = false), 420);
    }
    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', onKey);
    };
  });

  function confirm() {
    onconfirm?.();
    onclose?.();
  }
</script>

{#if mounted}
  <div class={`v-drawer${visible ? ' is-open' : ''}`} data-side={side}>
    <div class="v-drawer__scrim" role="presentation" onclick={() => onclose?.()}></div>
    <div class="v-drawer__panel" role="dialog" aria-modal="true" aria-label={title} bind:this={panel}>
      <header class="v-drawer__head">
        <h2 class="v-drawer__title">{title}</h2>
        <button class="v-drawer__close" type="button" aria-label="关闭抽屉" onclick={() => onclose?.()}>
          <svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" /></svg>
        </button>
      </header>
      <div class="v-drawer__body">{@render children?.()}</div>
      <footer class="v-drawer__foot">
        <button class="v-drawer__btn" type="button" onclick={() => onclose?.()}>{cancelLabel}</button>
        <button class="v-drawer__btn v-drawer__btn--accent" type="button" onclick={confirm}>{confirmLabel}</button>
      </footer>
    </div>
  </div>
{/if}
