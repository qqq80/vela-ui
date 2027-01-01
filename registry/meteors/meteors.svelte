<script>
  import './meteors.css';

  let { count = 6 } = $props();
</script>

<div class="v-meteor" aria-hidden="true">
  {#each Array(count) as _, i (i)}
    <span class="v-meteor__star" style="--i: {i}"></span>
  {/each}
</div>
