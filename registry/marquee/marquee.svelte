<script>
  import './marquee.css';

  let { items = [], variant = 'default' } = $props();
</script>

<div class="v-marquee" data-variant={variant}>
  <div class="v-marquee__track">
    <div class="v-marquee__group">
      {#each items as item}
        <span class="v-marquee__item">{item}</span>
      {/each}
    </div>
    <div class="v-marquee__group" aria-hidden="true">
      {#each items as item}
        <span class="v-marquee__item">{item}</span>
      {/each}
    </div>
  </div>
</div>
