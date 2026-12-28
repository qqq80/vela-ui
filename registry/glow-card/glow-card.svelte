<script>
  import './glow-card.css';

  let { eyebrow = '', title = '', children } = $props();

  let card;

  function move(event) {
    if (!card || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${event.clientX - box.left}px`);
    card.style.setProperty('--my', `${event.clientY - box.top}px`);
  }

  function reset() {
    if (!card) return;
    card.style.setProperty('--mx', '50%');
    card.style.setProperty('--my', '0%');
  }
</script>

<article class="v-glow" bind:this={card} onpointermove={move} onpointerleave={reset}>
  <div class="v-glow__inner">
    {#if eyebrow}<p class="v-glow__eyebrow">{eyebrow}</p>{/if}
    {#if title}<h3 class="v-glow__title">{title}</h3>{/if}
    <p class="v-glow__text">{@render children?.()}</p>
  </div>
</article>
