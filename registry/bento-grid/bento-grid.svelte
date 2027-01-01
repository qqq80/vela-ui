<script>
  import './bento-grid.css';

  let { items = [], variant = 'default' } = $props();
</script>

<div class="v-bento" data-variant={variant}>
  {#each items as item, i (i)}
    <div class="v-bento__cell" data-span={item.span || ''}>
      {#if item.eyebrow}
        <span class="v-bento__eyebrow">{item.eyebrow}</span>
      {/if}
      <h3 class="v-bento__title">{item.title}</h3>
      {#if item.text}
        <p class="v-bento__text">{item.text}</p>
      {/if}
    </div>
  {/each}
</div>
