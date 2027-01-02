<script>
  import './avatar.css';

  let {
    src = '',
    alt = '',
    name = '',
    size = 'md',
    shape = 'circle',
    status = '',
  } = $props();

  let failed = $state(false);

  $effect(() => {
    void src;
    failed = false;
  });

  function initials(value) {
    const text = String(value || '').trim();
    if (!text) return '?';
    if (/[\u4e00-\u9fff]/.test(text)) return text.slice(0, 1);
    const parts = text.split(/\s+/).filter(Boolean);
    return (parts.length > 1 ? parts[0][0] + parts[1][0] : parts[0].slice(0, 2)).toUpperCase();
  }

  let label = $derived(alt || name || '头像');
  let text = $derived(initials(name || alt));
  let showImage = $derived(Boolean(src) && !failed);
</script>

<span
  class="v-avatar"
  role="img"
  aria-label={label}
  data-size={size}
  data-shape={shape}
  data-status={status || 'none'}
>
  {#if showImage}
    <img
      class="v-avatar__img"
      {src}
      alt=""
      aria-hidden="true"
      onerror={() => (failed = true)}
    />
  {:else}
    <span class="v-avatar__initials" aria-hidden="true">{text}</span>
  {/if}
  {#if status}
    <span class="v-avatar__status" aria-hidden="true"></span>
  {/if}
</span>
