<script>
  import { untrack } from 'svelte';
  import './drawer-sheet.css';

  function tokenMs(name, fallback) {
    const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    const n = parseFloat(raw);
    if (!Number.isFinite(n)) return fallback;
    return raw.endsWith('ms') ? n : n * 1000;
  }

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
    else if (event.key === 'Tab') {
      const items = panel?.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (!items?.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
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
      const exit = Math.max(tokenMs('--v-dur-3', 380), tokenMs('--v-dur-2', 220)) + 16;
      timer = setTimeout(() => (mounted = false), exit);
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
