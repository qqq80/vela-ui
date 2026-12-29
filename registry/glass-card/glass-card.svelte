<script>
  import './glass-card.css';

  let { eyebrow = '', title = '', children } = $props();
</script>

<article class="v-glass">
  <div class="v-glass__inner">
    {#if eyebrow}<p class="v-glass__eyebrow">{eyebrow}</p>{/if}
    {#if title}<h3 class="v-glass__title">{title}</h3>{/if}
    <p class="v-glass__text">{@render children?.()}</p>
  </div>
</article>
