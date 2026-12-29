<script>
  import './lightbox.css';

  let { src = '', thumb = '', alt = '预览图片', caption = '', label = '放大查看' } = $props();

  let open = $state(false);
  let dialog;

  $effect(() => {
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  });

  function onBackdrop(event) {
    if (event.target === dialog) open = false;
  }
</script>

<figure class="v-lb">
  <button class="v-lb__thumb" type="button" aria-label={`${label}：${alt}`} onclick={() => (open = true)}>
    <img src={thumb || src} alt={alt} />
  </button>
  {#if caption}<figcaption class="v-lb__cap">{caption}</figcaption>{/if}
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
  <dialog class="v-lb__dialog" bind:this={dialog} aria-label={alt} onclose={() => (open = false)} onclick={onBackdrop}>
    <button class="v-lb__close" type="button" aria-label="关闭预览" onclick={() => (open = false)}>
      <svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" /></svg>
    </button>
    <img class="v-lb__full" src={src} alt={alt} />
    {#if caption}<p class="v-lb__dialogcap">{caption}</p>{/if}
  </dialog>
</figure>
