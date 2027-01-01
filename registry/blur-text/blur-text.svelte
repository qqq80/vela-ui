<script>
  import './blur-text.css';

  let { text = '', variant = 'default' } = $props();
</script>

<span class="v-btext" data-variant={variant} aria-label={text}>
  <span class="v-btext__chars" aria-hidden="true">
    {#each [...text] as char, i (i)}
      <span class="v-btext__char" style="--i: {i}">{char === ' ' ? '\u00A0' : char}</span>
    {/each}
  </span>
</span>
