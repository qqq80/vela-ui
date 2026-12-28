<script>
  import './spotlight-card.css';

  let { eyebrow = '', title = '', linkLabel = '', linkHref = '#', children } = $props();

  let root;

  function onMove(event) {
    if (!root) return;
    const box = root.getBoundingClientRect();
    root.style.setProperty('--mx', `${event.clientX - box.left}px`);
    root.style.setProperty('--my', `${event.clientY - box.top}px`);
  }
</script>

<article class="v-spot" bind:this={root} onpointermove={onMove}>
  {#if eyebrow}<p class="v-spot__eyebrow">{eyebrow}</p>{/if}
  <h3 class="v-spot__title">{title}</h3>
  <p class="v-spot__text">{@render children?.()}</p>
  {#if linkLabel}<a class="v-spot__link" href={linkHref}>{linkLabel} →</a>{/if}
</article>
