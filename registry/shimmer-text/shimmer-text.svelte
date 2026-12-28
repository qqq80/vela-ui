<script>
  import './shimmer-text.css';

  let { variant = 'default', as = 'h2', className = '', children } = $props();
</script>

<svelte:element this={as} class={`v-shimmer ${className}`.trim()} data-variant={variant}>
  {@render children?.()}
</svelte:element>
