<script>
  import './animated-list.css';

  let { items = [], label = '动态消息', variant = 'default' } = $props();
</script>

<ul class="v-alist" data-variant={variant} aria-label={label}>
  {#each items as item, i (`${item.name}-${i}`)}
    <li class="v-alist__item" style="--i: {i}">
      <span class="v-alist__dot" aria-hidden="true">{(item.name || '·').slice(0, 1)}</span>
      <div class="v-alist__body">
        <span class="v-alist__name">{item.name}</span>
        <p class="v-alist__msg">{item.message}</p>
      </div>
      {#if item.time}
        <span class="v-alist__time">{item.time}</span>
      {/if}
    </li>
  {/each}
</ul>
