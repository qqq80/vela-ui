<script>
  import './border-beam.css';

  let { eyebrow = '', title = '', children } = $props();
</script>

<article class="v-beam">
  <div class="v-beam__inner">
    {#if eyebrow}<p class="v-beam__eyebrow">{eyebrow}</p>{/if}
    {#if title}<h3 class="v-beam__title">{title}</h3>{/if}
    <p class="v-beam__text">{@render children?.()}</p>
  </div>
</article>
