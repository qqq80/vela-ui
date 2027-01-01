<script>
  import './breadcrumb-trail.css';

  let { items = [], label = '面包屑' } = $props();
</script>

<nav class="v-crumbs" aria-label={label}>
  <ol class="v-crumbs__list">
    {#each items as item, index (index)}
      <li class="v-crumbs__item">
        {#if index === items.length - 1}
          <span class="v-crumbs__current" aria-current="page">{item.label}</span>
        {:else}
          <a class="v-crumbs__link" href={item.href || '#'}>{item.label}</a>
          <span class="v-crumbs__sep" aria-hidden="true">
            <svg viewBox="0 0 12 12"><path d="M4 2.5 7.5 6 4 9.5" /></svg>
          </span>
        {/if}
      </li>
    {/each}
  </ol>
</nav>
