<script>
  import './text-reveal.css';

  let { lines = [], as = 'h2', className = '' } = $props();

  let run = $state(false);
  let el = $state();

  $effect(() => {
    const node = el;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      run = true;
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          run = true;
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  });
</script>

<svelte:element this={as} bind:this={el} class={`v-reveal${run ? ' is-run' : ''} ${className}`.trim()}>
  {#each lines as line, index}
    <span class="v-reveal__unit">
      <span class="v-reveal__inner" style={`--i: ${index}`}>{line}</span>
    </span>
  {/each}
</svelte:element>
