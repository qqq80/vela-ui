<script>
  import './avatar-stack.css';

  let { items = [], max = 4, size = 'default', label = '成员' } = $props();
  let people = $derived(items.map((item) => (typeof item === 'string' ? { name: item } : item)));
  let shown = $derived(people.slice(0, Math.max(1, max)));
  let rest = $derived(people.length - shown.length);
</script>

<ul class="v-avatars" data-size={size} aria-label={label}>
  {#each shown as person, index (index)}
    <li class="v-avatars__item">
      {#if person.src}
        <img class="v-avatars__img" src={person.src} alt={person.name || ''} />
      {:else}
        <span class="v-avatars__initials" role="img" aria-label={person.name || ''}>
          {(person.name || '?').trim().slice(0, 2)}
        </span>
      {/if}
      {#if person.status}
        <span class="v-avatars__status" data-status={person.status} aria-hidden="true"></span>
      {/if}
    </li>
  {/each}
  {#if rest > 0}
    <li class="v-avatars__item">
      <span class="v-avatars__more" aria-label={`还有 ${rest} 位成员`}>+{rest}</span>
    </li>
  {/if}
</ul>
