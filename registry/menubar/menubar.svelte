<script>
  import './menubar.css';

  let {
    menus = [],
    label = '应用菜单',
    onselect,
  } = $props();

  const uid = Math.random().toString(36).slice(2, 7);
  let rootEl = $state(null);
  let open = $state(null);
  let active = $state(0);

  $effect(() => {
    if (open === null) return undefined;
    const root = rootEl;
    root?.querySelectorAll('.v-menubar__list')[open]?.focus();
    const close = (event) => {
      if (root && !root.contains(event.target)) open = null;
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  });

  function focusTrigger(index) {
    rootEl?.querySelectorAll('.v-menubar__trigger')[index]?.focus();
  }

  function focusMenu(index) {
    rootEl?.querySelectorAll('.v-menubar__list')[index]?.focus();
  }

  function openMenu(index) {
    active = 0;
    open = index;
  }

  function closeMenu(index) {
    open = null;
    focusTrigger(index);
  }

  function choose(menuIndex, item) {
    open = null;
    onselect?.(item, menus[menuIndex]);
    focusTrigger(menuIndex);
  }

  function onTriggerKey(event, index) {
    const key = event.key;
    if (key === 'ArrowDown' || key === 'Enter' || key === ' ') {
      event.preventDefault();
      if (open === index) focusMenu(index);
      else openMenu(index);
    } else if (key === 'ArrowRight' || key === 'ArrowLeft') {
      event.preventDefault();
      const dir = key === 'ArrowRight' ? 1 : -1;
      const next = (index + dir + menus.length) % menus.length;
      if (open !== null) openMenu(next);
      else focusTrigger(next);
    } else if (key === 'Escape' && open === index) {
      event.preventDefault();
      open = null;
    }
  }

  function onMenuKey(event, menuIndex) {
    const key = event.key;
    const items = menus[menuIndex]?.items || [];
    if (key === 'ArrowDown') {
      event.preventDefault();
      active = (active + 1) % items.length;
    } else if (key === 'ArrowUp') {
      event.preventDefault();
      active = (active - 1 + items.length) % items.length;
    } else if (key === 'Home') {
      event.preventDefault();
      active = 0;
    } else if (key === 'End') {
      event.preventDefault();
      active = items.length - 1;
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      const item = items[active];
      if (item) choose(menuIndex, item);
    } else if (key === 'Escape') {
      event.preventDefault();
      closeMenu(menuIndex);
    } else if (key === 'Tab') {
      open = null;
    } else if (key === 'ArrowRight' || key === 'ArrowLeft') {
      event.preventDefault();
      const dir = key === 'ArrowRight' ? 1 : -1;
      openMenu((menuIndex + dir + menus.length) % menus.length);
    }
  }
</script>

<div bind:this={rootEl} class="v-menubar" role="menubar" aria-label={label}>
  {#each menus as menu, index (menu.label)}
    <div class="v-menubar__menu">
      <button
        class="v-menubar__trigger"
        type="button"
        role="menuitem"
        id={`${uid}-trigger-${index}`}
        aria-haspopup="menu"
        aria-expanded={open === index ? 'true' : 'false'}
        aria-controls={`${uid}-list-${index}`}
        onclick={() => (open === index ? (open = null) : openMenu(index))}
        onkeydown={(event) => onTriggerKey(event, index)}
      >
        {menu.label}
      </button>
      <div
        class="v-menubar__list"
        id={`${uid}-list-${index}`}
        role="menu"
        aria-labelledby={`${uid}-trigger-${index}`}
        aria-activedescendant={open === index && menu.items[active] ? `${uid}-item-${index}-${active}` : undefined}
        tabindex="-1"
        hidden={open !== index}
        onkeydown={(event) => onMenuKey(event, index)}
      >
        {#each menu.items as item, itemIndex (item.label)}
          <button
            class="v-menubar__item"
            id={`${uid}-item-${index}-${itemIndex}`}
            type="button"
            role="menuitem"
            tabindex="-1"
            data-active={itemIndex === active ? 'true' : 'false'}
            onpointermove={() => (active = itemIndex)}
            onclick={() => choose(index, item)}
          >
            <span>{item.label}</span>
            {#if item.shortcut}
              <span class="v-menubar__key">{item.shortcut}</span>
            {/if}
          </button>
        {/each}
      </div>
    </div>
  {/each}
</div>
