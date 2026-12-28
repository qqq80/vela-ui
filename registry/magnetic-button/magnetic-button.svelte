<script>
  import './magnetic-button.css';

  let { variant = 'solid', pull = 10, onclick, children } = $props();

  function move(event) {
    const root = event.currentTarget;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const button = root.querySelector('.v-magnet__btn');
    const box = root.getBoundingClientRect();
    const dx = (event.clientX - (box.left + box.width / 2)) / (box.width / 2);
    const dy = (event.clientY - (box.top + box.height / 2)) / (box.height / 2);
    root.classList.add('is-active');
    button.style.setProperty('--mx', `${(dx * pull).toFixed(1)}px`);
    button.style.setProperty('--my', `${(dy * pull).toFixed(1)}px`);
  }

  function reset(event) {
    const root = event.currentTarget;
    root.classList.remove('is-active');
    const button = root.querySelector('.v-magnet__btn');
    button.style.setProperty('--mx', '0px');
    button.style.setProperty('--my', '0px');
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<span class="v-magnet" onpointermove={move} onpointerleave={reset}>
  <button class="v-magnet__btn" type="button" data-variant={variant} {onclick}>
    {#if children}
      {@render children()}
    {:else}
      开始使用
    {/if}
  </button>
</span>
