<script>
  import './navbar.css';

  let {
    brand = 'Vela',
    links = [],
    actionLabel = '',
    sticky = false,
    disabled = false,
    onaction,
  } = $props();

  const uid = Math.random().toString(36).slice(2, 7);
  let open = $state(false);
  let mark = $derived(String(brand).trim().slice(0, 1).toUpperCase());
</script>

<header
  class="v-navbar"
  data-sticky={sticky ? 'true' : 'false'}
  data-open={open ? 'true' : 'false'}
  data-disabled={disabled ? 'true' : 'false'}
>
  <a class="v-navbar__brand" href="#top" aria-label={`${brand} 首页`} onclick={(event) => event.preventDefault()}>
    <span class="v-navbar__mark" aria-hidden="true">{mark}</span>
    {brand}
  </a>
  <nav class="v-navbar__nav" aria-label="主导航">
    <ul class="v-navbar__links">
      {#each links as link (link.label)}
        <li>
          <a
            class="v-navbar__link"
            href={link.href || '#main'}
            aria-current={link.active ? 'page' : undefined}
            onclick={(event) => {
              event.preventDefault();
              link.onClick?.();
            }}
          >
            {link.label}
          </a>
        </li>
      {/each}
    </ul>
  </nav>
  <div class="v-navbar__right">
    {#if actionLabel}
      <button class="v-navbar__action" type="button" {disabled} onclick={() => onaction?.()}>
        {actionLabel}
      </button>
    {/if}
    <button
      class="v-navbar__toggle"
      type="button"
      aria-label={open ? '关闭菜单' : '打开菜单'}
      aria-expanded={open}
      aria-controls={`${uid}-panel`}
      {disabled}
      onclick={() => (open = !open)}
    >
      {#if open}
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
      {:else}
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
      {/if}
    </button>
  </div>
  <nav class="v-navbar__panel" id={`${uid}-panel`} aria-label="移动导航" hidden={!open}>
    {#each links as link (link.label)}
      <a
        class="v-navbar__link"
        href={link.href || '#main'}
        aria-current={link.active ? 'page' : undefined}
        onclick={(event) => {
          event.preventDefault();
          open = false;
          link.onClick?.();
        }}
      >
        {link.label}
      </a>
    {/each}
    {#if actionLabel}
      <button class="v-navbar__action" type="button" {disabled} onclick={() => onaction?.()}>
        {actionLabel}
      </button>
    {/if}
  </nav>
</header>
