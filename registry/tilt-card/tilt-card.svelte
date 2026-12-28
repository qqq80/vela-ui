<script>
  import './tilt-card.css';

  let { eyebrow = '', title = '', children } = $props();

  let root;
  let inner;

  function reset() {
    if (!root || !inner) return;
    root.classList.remove('is-active');
    inner.style.setProperty('--rx', '0deg');
    inner.style.setProperty('--ry', '0deg');
  }

  function onMove(event) {
    if (!root || !inner) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = inner.getBoundingClientRect();
    const nx = (event.clientX - box.left) / box.width - 0.5;
    const ny = (event.clientY - box.top) / box.height - 0.5;
    root.classList.add('is-active');
    inner.style.setProperty('--ry', `${(nx * 16).toFixed(2)}deg`);
    inner.style.setProperty('--rx', `${(-ny * 12).toFixed(2)}deg`);
    inner.style.setProperty('--gx', `${event.clientX - box.left}px`);
    inner.style.setProperty('--gy', `${event.clientY - box.top}px`);
  }
</script>

<div class="v-tilt" role="group" bind:this={root} onpointermove={onMove} onpointerleave={reset}>
  <div class="v-tilt__inner" bind:this={inner}>
    <span class="v-tilt__glare" aria-hidden="true"></span>
    <div class="v-tilt__content">
      {#if eyebrow}<p class="v-tilt__eyebrow">{eyebrow}</p>{/if}
      <h3 class="v-tilt__title">{title}</h3>
      <p class="v-tilt__text">{@render children?.()}</p>
    </div>
  </div>
</div>
