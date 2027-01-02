<script>
  import './badge.css';

  let { tone = 'neutral', dot = false, children } = $props();
</script>

<span class="v-badge" data-tone={tone} data-dot={dot ? 'true' : 'false'}>
  {@render children?.()}
</span>
