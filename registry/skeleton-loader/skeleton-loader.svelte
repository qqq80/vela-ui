<script>
  import './skeleton-loader.css';

  let { lines = 3, avatar = false, animated = true, label = '加载中' } = $props();
</script>

<div
  class="v-skel"
  role="status"
  aria-busy="true"
  aria-label={label}
  data-animated={animated ? 'true' : 'false'}
>
  {#if avatar}
    <span class="v-skel__avatar" aria-hidden="true"></span>
  {/if}
  <span class="v-skel__lines" aria-hidden="true">
    {#each Array.from({ length: lines }) as _, i (i)}
      <span class="v-skel__line"></span>
    {/each}
  </span>
</div>
