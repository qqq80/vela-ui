<script>
  import './orbiting-circles.css';

  let { items = [], radius = 96, children } = $props();
</script>

<div class="v-orbit" style="--orbit-r: {radius}px; --orbit-n: {items.length || 1}">
  <div class="v-orbit__center">{@render children?.()}</div>
  {#each items as item, i (`${item.label}-${i}`)}
    <span class="v-orbit__item" style="--i: {i}" aria-hidden="true">{item.icon}</span>
  {/each}
</div>
