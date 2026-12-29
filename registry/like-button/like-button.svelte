<script>
  import { untrack } from 'svelte';
  import './like-button.css';

  let { count = 0, label = '喜欢', defaultLiked = false, liked = undefined, onchange } = $props();

  let inner = $state(untrack(() => defaultLiked));
  let total = $state(untrack(() => count + (defaultLiked ? 1 : 0)));
  let on = $derived(liked === undefined ? inner : liked);

  $effect(() => {
    count;
    defaultLiked;
    total = count + (defaultLiked ? 1 : 0);
  });

  function toggle() {
    const next = !on;
    const nextTotal = total + (next ? 1 : -1);
    if (liked === undefined) inner = next;
    total = nextTotal;
    onchange?.(next, nextTotal);
  }
</script>

<button class="v-like" type="button" aria-pressed={on} data-liked={on} onclick={toggle}>
  <span class="v-like__icon" aria-hidden="true">
    <svg viewBox="0 0 18 18">
      <path d="M9 15.2 2.9 9.1a3.7 3.7 0 0 1 5.2-5.2L9 4.8l.9-.9a3.7 3.7 0 0 1 5.2 5.2z" />
    </svg>
  </span>
  <span class="v-like__label">{label}</span>
  <span class="v-like__count">{total}</span>
</button>
