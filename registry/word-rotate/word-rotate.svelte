<script>
  import './word-rotate.css';

  let { words = [], size = 'default' } = $props();

  let list = $derived(words.length ? [...words, words[0]] : []);
</script>

<!-- svelte-ignore a11y_unknown_role -->
<span
  class="v-rotate"
  role="text"
  aria-label={words.join('、')}
  data-size={size}
  style={`--v-rotate-n: ${words.length || 1}`}
>
  <span class="v-rotate__list" aria-hidden="true">
    {#each list as word, index}
      <span class="v-rotate__word" key={`${word}-${index}`}>{word}</span>
    {/each}
  </span>
</span>
