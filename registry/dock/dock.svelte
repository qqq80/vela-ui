<script>
  import './dock.css';

  let { items = [], magnify = true, variant = 'default', label = '程序坞', onselect } = $props();
</script>

<div class="v-dock" role="toolbar" aria-label={label} data-magnify={magnify} data-variant={variant}>
  {#each items as item, i (`${item.label}-${i}`)}
    <button type="button" class="v-dock__item" aria-label={item.label} onclick={() => onselect?.(item, i)}>
      <span class="v-dock__glyph" aria-hidden="true">{item.icon}</span>
      <span class="v-dock__tip" aria-hidden="true">{item.label}</span>
    </button>
  {/each}
</div>
