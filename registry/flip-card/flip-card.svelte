<script>
  import './flip-card.css';

  let { eyebrow = '', title = '', backTitle = '背面', back = '', flipped = false, children } = $props();
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<article class="v-flip" tabindex="0" data-flipped={flipped ? 'true' : 'false'}>
  <div class="v-flip__inner">
    <div class="v-flip__face v-flip__face--front">
      {#if eyebrow}<p class="v-flip__eyebrow">{eyebrow}</p>{/if}
      <h3 class="v-flip__title">{title}</h3>
      <p class="v-flip__text">{@render children?.()}</p>
    </div>
    <div class="v-flip__face v-flip__face--back">
      <p class="v-flip__eyebrow">背面</p>
      <h3 class="v-flip__title">{backTitle}</h3>
      <p class="v-flip__text">{back}</p>
    </div>
  </div>
</article>
