<script>
  import './timeline-rail.css';

  let { items = [] } = $props();
</script>

<ol class="v-timeline">
  {#each items as item, index (index)}
    <li class="v-timeline__item" data-active={item.current ? 'true' : undefined}>
      <span class="v-timeline__dot" aria-hidden="true"></span>
      <div class="v-timeline__body">
        {#if item.time}
          <time class="v-timeline__time">{item.time}</time>
        {/if}
        <p class="v-timeline__title">{item.title}</p>
        {#if item.description}
          <p class="v-timeline__desc">{item.description}</p>
        {/if}
      </div>
    </li>
  {/each}
</ol>
