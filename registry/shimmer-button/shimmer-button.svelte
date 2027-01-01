<script>
  import './shimmer-button.css';

  let { size = 'default', spark = true, children, onclick } = $props();
</script>

<button type="button" class="v-shbtn" data-size={size} onclick={onclick}>
  <span class="v-shbtn__label">
    {#if spark}
      <svg class="v-shbtn__spark" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M8 1.5 9.6 6 14 8l-4.4 2L8 14.5 6.4 10 2 8l4.4-2L8 1.5Z" fill="currentColor" />
      </svg>
    {/if}
    {@render children?.()}
  </span>
</button>
