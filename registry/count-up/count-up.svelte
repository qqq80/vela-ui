<script>
  import { untrack } from 'svelte';
  import './count-up.css';

  let { value = 0, from = 0, prefix = '', suffix = '' } = $props();

  let root = $state();
  let display = $state(untrack(() => from));
  let done = $state(false);

  $effect(() => {
    const target = value;
    const start = from;
    const el = root;
    if (!el) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      display = target;
      done = true;
      return undefined;
    }
    const raw = getComputedStyle(el).getPropertyValue('--v-dur-3').trim();
    const duration = Math.max((parseFloat(raw) || 380) * 2, 1);
    let raf = 0;
    const t0 = performance.now();
    done = false;
    display = start;
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - t0) / duration));
      const eased = 1 - (1 - t) ** 3;
      display = Math.round(start + (target - start) * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
      else done = true;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  });
</script>

<span class="v-count" bind:this={root} data-done={done}>
  {#if prefix}<span class="v-count__prefix">{prefix}</span>{/if}
  <span class="v-count__value">{display}</span>
  {#if suffix}<span class="v-count__suffix">{suffix}</span>{/if}
</span>
