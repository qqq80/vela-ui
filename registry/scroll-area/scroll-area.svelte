<script>
  import './scroll-area.css';

  let { items = [], label = '可滚动内容' } = $props();
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex (scrollable region is keyboard-focusable on purpose) -->
<div class="v-scroll" tabindex="0" role="region" aria-label={label}>
  <ul class="v-scroll__list">
    {#each items as item, index (index)}
      <li class="v-scroll__item">{item}</li>
    {/each}
  </ul>
</div>
