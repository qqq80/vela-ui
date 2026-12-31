<script>
  import { tick, untrack } from 'svelte';
  import './modal-scale.css';

  function tokenMs(name, fallback) {
    const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    const n = parseFloat(raw);
    if (!Number.isFinite(n)) return fallback;
    return raw.endsWith('ms') ? n : n * 1000;
  }

  let {
    open = false,
    title = '',
    confirmLabel = '确认',
    cancelLabel = '取消',
    onclose,
    children,
  } = $props();

  let mounted = $state(untrack(() => open));
  let visible = $state(false);
  let panel = $state();
  let lastFocused = null;
  let timer;

  function close() {
    onclose?.();
  }

  function onKey(event) {
    if (!open) return;
    if (event.key === 'Escape') {
      close();
      return;
    }
    if (event.key === 'Tab') {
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
    if (isOpen) {
      lastFocused = document.activeElement;
      mounted = true;
      requestAnimationFrame(() => {
        visible = true;
        tick().then(() => panel?.querySelector('button')?.focus());
      });
      document.body.style.overflow = 'hidden';
    } else {
      visible = false;
      const exit = Math.max(tokenMs('--v-dur-3', 380), tokenMs('--v-dur-2', 220)) + 16;
      timer = setTimeout(() => {
        mounted = false;
      }, exit);
      document.body.style.overflow = '';
      if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    }
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = '';
    };
  });
</script>

<svelte:window onkeydown={onKey} />

{#if mounted}
  <div
    class={`v-modal${visible ? ' is-open' : ''}`}
    role="dialog"
    aria-modal="true"
    aria-label={title}
  >
    <div class="v-modal__scrim" role="presentation" onclick={close}></div>
    <div class="v-modal__panel" bind:this={panel}>
      {#if title}<h3 class="v-modal__title">{title}</h3>{/if}
      <div class="v-modal__body">{@render children?.()}</div>
      <div class="v-modal__actions">
        <button class="v-modal__btn" type="button" onclick={close}>{cancelLabel}</button>
        <button class="v-modal__btn v-modal__btn--accent" type="button" onclick={close}>
          {confirmLabel}
        </button>
      </div>
    </div>
  </div>
{/if}
