<script>
  import './hover-card.css';

  let {
    label = '悬停查看',
    title = '发布窗口',
    description = '',
    meta = '',
    placement = 'top',
    open = false,
  } = $props();

  const uid = Math.random().toString(36).slice(2, 7);
</script>

<span class="v-hovercard" data-placement={placement} data-open={open ? 'true' : 'false'}>
  <button class="v-hovercard__trigger" type="button" aria-describedby={`${uid}-card`}>
    {label}
  </button>
  <span class="v-hovercard__card" id={`${uid}-card`} role="tooltip">
    <span class="v-hovercard__title">{title}</span>
    {#if description}
      <span class="v-hovercard__desc">{description}</span>
    {/if}
    {#if meta}
      <span class="v-hovercard__meta">{meta}</span>
    {/if}
  </span>
</span>
