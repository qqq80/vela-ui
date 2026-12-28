<script>
  import './aurora-bg.css';

  let { variant = 'default', className = '', children } = $props();
</script>

<section class={`v-aurora ${className}`.trim()} data-variant={variant}>
  <div class="v-aurora__field" aria-hidden="true">
    <span class="v-aurora__blob v-aurora__blob--a"></span>
    <span class="v-aurora__blob v-aurora__blob--b"></span>
    <span class="v-aurora__blob v-aurora__blob--c"></span>
  </div>
  <div class="v-aurora__content">{@render children?.()}</div>
</section>
