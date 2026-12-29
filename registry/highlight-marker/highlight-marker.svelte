<script>
  import './highlight-marker.css';

  let { tone = 'accent', children } = $props();
</script>

<mark class="v-mark" data-tone={tone}>{@render children?.()}</mark>
