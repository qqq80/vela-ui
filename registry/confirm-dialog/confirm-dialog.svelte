<script>
  import './confirm-dialog.css';

  let {
    open = false,
    title = '确认操作',
    description = '',
    confirmLabel = '确认',
    cancelLabel = '取消',
    danger = false,
    onconfirm,
    oncancel,
  } = $props();

  const uid = Math.random().toString(36).slice(2, 7);
  let dialogEl = $state(null);

  $effect(() => {
    const dialog = dialogEl;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  });
</script>

<dialog
  bind:this={dialogEl}
  class="v-confirm"
  data-tone={danger ? 'danger' : 'accent'}
  aria-labelledby={`${uid}-title`}
  aria-describedby={description ? `${uid}-desc` : undefined}
  oncancel={(event) => {
    event.preventDefault();
    oncancel?.();
  }}
  onclick={(event) => {
    if (event.target === dialogEl) oncancel?.();
  }}
>
  <div class="v-confirm__panel">
    <span class="v-confirm__icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v5" />
        <path d="M12 16.5v.01" />
      </svg>
    </span>
    <h2 class="v-confirm__title" id={`${uid}-title`}>{title}</h2>
    {#if description}
      <p class="v-confirm__desc" id={`${uid}-desc`}>{description}</p>
    {/if}
    <div class="v-confirm__actions">
      <button class="v-confirm__btn" type="button" onclick={() => oncancel?.()}>{cancelLabel}</button>
      <button class="v-confirm__btn v-confirm__btn--primary" type="button" onclick={() => onconfirm?.()}>
        {confirmLabel}
      </button>
    </div>
  </div>
</dialog>
