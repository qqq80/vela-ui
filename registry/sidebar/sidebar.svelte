<script>
  import { untrack } from 'svelte';
  import './sidebar.css';

  let {
    title = 'Vela 控制台',
    sections = [],
    defaultCollapsed = false,
    ontoggle,
  } = $props();

  const uid = Math.random().toString(36).slice(2, 7);
  let collapsed = $state(untrack(() => defaultCollapsed));
  let mark = $derived(String(title).trim().slice(0, 1).toUpperCase());

  function toggle() {
    collapsed = !collapsed;
    ontoggle?.(collapsed);
  }
</script>

<aside class="v-sidebar" aria-label={title} data-collapsed={collapsed ? 'true' : 'false'}>
  <div class="v-sidebar__head">
    <span class="v-sidebar__brand">
      <span class="v-sidebar__mark" aria-hidden="true">{mark}</span>
      <span class="v-sidebar__title-text">{title}</span>
    </span>
    <button
      class="v-sidebar__collapse"
      type="button"
      aria-label={collapsed ? '展开侧栏' : '收起侧栏'}
      aria-expanded={!collapsed}
      aria-controls={`${uid}-nav`}
      onclick={toggle}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
    </button>
  </div>
  <nav class="v-sidebar__nav" id={`${uid}-nav`} aria-label="侧边导航">
    {#each sections as section (section.title)}
      <div class="v-sidebar__group">
        <span class="v-sidebar__title">{section.title}</span>
        {#each section.items as item (item.label)}
          <a
            class="v-sidebar__item"
            href={item.href || '#main'}
            aria-current={item.active ? 'page' : undefined}
            onclick={(event) => {
              event.preventDefault();
              item.onClick?.();
            }}
          >
            <span class="v-sidebar__dot" aria-hidden="true"></span>
            <span class="v-sidebar__label">{item.label}</span>
            {#if item.badge != null}
              <span class="v-sidebar__badge">{item.badge}</span>
            {/if}
          </a>
        {/each}
      </div>
    {/each}
  </nav>
</aside>
