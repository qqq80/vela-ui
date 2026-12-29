<script>
  import './split-text.css';

  let { text = '', by = 'char', as = 'span', className = '' } = $props();

  let units = $derived(by === 'word' ? text.split(/\s+/).filter(Boolean) : Array.from(text.replace(/ /g, '\u00A0')));
</script>

<svelte:element this={as} class={`v-split ${className}`.trim()} data-by={by}>
  <span class="v-split__sr">{text}</span>
  {#each units as unit, i (`${unit}-${i}`)}
    <span class="v-split__unit" style={`--i: ${i}`} aria-hidden="true">{unit}</span>
  {/each}
</svelte:element>
