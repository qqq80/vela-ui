<script>
  import './tooltip.css';

  let { content = '', side = 'top', label = '悬停查看', open = false } = $props();

  const uid = `v-tip-${Math.random().toString(36).slice(2, 8)}`;
</script>

<span class={`v-tip${open ? ' is-open' : ''}`} data-side={side}>
  <button class="v-tip__trigger" type="button" aria-describedby={uid}>{label}</button>
  <span class="v-tip__panel" role="tooltip" id={uid}>{content}</span>
</span>
