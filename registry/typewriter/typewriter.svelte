<script>
  import './typewriter.css';

  let { text = '', speed = 60, size = 'default', ondone } = $props();

  let shown = $state('');
  let done = $state(false);

  $effect(() => {
    const full = text;
    const delay = speed;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      shown = full;
      done = true;
      ondone?.();
      return;
    }
    let index = 0;
    shown = '';
    done = false;
    const timer = setInterval(() => {
      index += 1;
      shown = full.slice(0, index);
      if (index >= full.length) {
        clearInterval(timer);
        done = true;
        ondone?.();
      }
    }, delay);
    return () => clearInterval(timer);
  });
</script>

<!-- svelte-ignore a11y_unknown_role -->
<p class="v-type" role="text" aria-label={text} data-size={size} data-done={done}>
  <span class="v-type__text" aria-hidden="true">{shown}</span>
  <span class="v-type__caret" aria-hidden="true"></span>
</p>
