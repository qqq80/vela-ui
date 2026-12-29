<script>
  import { untrack } from 'svelte';
  import './banner.css';

  let { variant = 'info', label = '通知', dismissible = true, defaultOpen = true, ondismiss, children } = $props();

  let open = $state(untrack(() => defaultOpen));

  function dismiss() {
    open = false;
    ondismiss?.();
  }
</script>

<div
  class="v-banner"
  role="region"
  aria-label={label}
  data-variant={variant}
  data-open={open}
  aria-hidden={!open}
>
  <div class="v-banner__clip">
    <div class="v-banner__inner">
      <span class="v-banner__dot" aria-hidden="true"></span>
      <p class="v-banner__text">{@render children?.()}</p>
      {#if dismissible}
        <button class="v-banner__close" type="button" aria-label="关闭通知" onclick={dismiss}>
          <svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" /></svg>
        </button>
      {/if}
    </div>
  </div>
</div>
