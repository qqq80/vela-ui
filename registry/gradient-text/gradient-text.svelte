<script>
  import './gradient-text.css';

  let { as = 'span', children } = $props();
</script>

<svelte:element this={as} class="v-grad">{@render children?.()}</svelte:element>
