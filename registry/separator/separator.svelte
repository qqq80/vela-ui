<script>
  import './separator.css';

  let { orientation = 'horizontal', label = '' } = $props();
</script>

<div
  class="v-sep"
  role="separator"
  aria-orientation={orientation}
  data-orientation={orientation}
  data-label={label ? 'true' : 'false'}
>
  {#if label}
    <span class="v-sep__label">{label}</span>
  {/if}
</div>
