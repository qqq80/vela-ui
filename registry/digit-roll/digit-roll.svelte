<script>
  import { untrack } from 'svelte';
  import './digit-roll.css';

  function tokenMs(name, fallback) {
    const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    const n = parseFloat(raw);
    if (!Number.isFinite(n)) return fallback;
    return raw.endsWith('ms') ? n : n * 1000;
  }

  let { value = 0, unit = '', duration = 1 } = $props();

  let display = $state(0);
  let target = $derived(Math.round(Number(value) || 0));
  let digits = $derived(String(display).split(''));

  $effect(() => {
    const to = target;
    const from = untrack(() => display);
    const delta = to - from;
    if (!delta) return;
    let frame = 0;
    const start = performance.now();
    const total = tokenMs('--v-dur-4', 620) * duration;
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / total));
      display = Math.round(from + delta * (1 - Math.pow(1 - t, 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  });
</script>

<span class="v-digits" aria-label={`${target}${unit ? ` ${unit}` : ''}`}>
  {#each digits as digit, index (index)}
    <span class="v-digits__col" aria-hidden="true">
      <span class="v-digits__strip" style={`--d: ${digit}`}>
        {#each Array(10) as _, d}
          <span>{d}</span>
        {/each}
      </span>
    </span>
  {/each}
  {#if unit}<span class="v-digits__unit">{unit}</span>{/if}
</span>
