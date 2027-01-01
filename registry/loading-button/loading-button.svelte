<script>
  import './loading-button.css';

  let {
    children,
    onclick,
    variant = 'solid',
    loading = false,
    success = false,
    loadingText = '处理中…',
    successText = '已完成',
    disabled = false,
  } = $props();

  let state = $derived(loading ? 'loading' : success ? 'success' : 'idle');
  let label = $derived(state === 'loading' ? loadingText : state === 'success' ? successText : '');
</script>

<button
  type="button"
  class="v-loadbtn"
  data-variant={variant}
  data-state={state}
  disabled={disabled || loading}
  aria-busy={loading}
  onclick={(event) => onclick?.(event)}
>
  <span class="v-loadbtn__spinner" aria-hidden="true"></span>
  <span class="v-loadbtn__icon" aria-hidden="true">
    <svg viewBox="0 0 16 16"><path d="M3 8.4l3.4 3.4L13.2 4.6" /></svg>
  </span>
  <span class="v-loadbtn__label" aria-live="polite">
    {#if state === 'idle'}
      {@render children?.()}
    {:else}
      {label}
    {/if}
  </span>
</button>
