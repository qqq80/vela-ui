<script>
  import './context-menu.css';

  let { items = [], label = '右键打开菜单', onselect, children } = $props();

  const uid = `v-ctx-${Math.random().toString(36).slice(2, 8)}`;
  let open = $state(false);
  let root;
  let menu;

  function openAt(x, y) {
    if (!root || !menu) return;
    const maxX = Math.max(0, root.clientWidth - menu.offsetWidth);
    const maxY = Math.max(0, root.clientHeight - menu.offsetHeight);
    root.style.setProperty('--cx', `${Math.max(0, Math.min(x, maxX))}px`);
    root.style.setProperty('--cy', `${Math.max(0, Math.min(y, maxY))}px`);
    open = true;
    requestAnimationFrame(() => menu.querySelector('.v-ctx__item')?.focus());
  }

  function onContextMenu(event) {
    event.preventDefault();
    const rect = root.getBoundingClientRect();
    openAt(event.clientX - rect.left, event.clientY - rect.top);
  }

  function focusItem(dir) {
    const nodes = Array.from(menu.querySelectorAll('.v-ctx__item'));
    if (!nodes.length) return;
    const current = nodes.indexOf(document.activeElement);
    const next = dir === 'first' ? 0 : dir === 'last' ? nodes.length - 1 : (current + dir + nodes.length) % nodes.length;
    nodes[next]?.focus();
  }

  function onKey(event) {
    if (!open) {
      if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
        event.preventDefault();
        openAt((root.clientWidth - menu.offsetWidth) / 2, (root.clientHeight - menu.offsetHeight) / 2);
      }
      return;
    }
    if (event.key === 'Escape') {
      open = false;
      root.focus();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusItem(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      focusItem(-1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusItem('first');
    } else if (event.key === 'End') {
      event.preventDefault();
      focusItem('last');
    } else if (event.key === 'Tab') {
      open = false;
    }
  }

  function select(item) {
    open = false;
    onselect?.(item);
    root?.focus();
  }

  $effect(() => {
    if (!open) return;
    const onDoc = (event) => {
      if (root && !root.contains(event.target)) open = false;
    };
    document.addEventListener('pointerdown', onDoc);
    return () => document.removeEventListener('pointerdown', onDoc);
  });
</script>

<!-- svelte-ignore a11y_no_static_element_interactions, a11y_no_noninteractive_element_interactions, a11y_no_noninteractive_tabindex -->
<div
  class={`v-ctx${open ? ' is-open' : ''}`}
  role="group"
  aria-label={label}
  tabindex="0"
  bind:this={root}
  oncontextmenu={onContextMenu}
  onkeydown={onKey}
>
  {@render children?.()}
  <div class="v-ctx__menu" role="menu" id={uid} aria-label={label} tabindex="-1" bind:this={menu}>
    {#each items as item}
      <button
        class={`v-ctx__item${item.danger ? ' v-ctx__item--danger' : ''}`}
        type="button"
        role="menuitem"
        onclick={() => select(item)}
      >
        <span>{item.label}</span>
        {#if item.hint}<span class="v-ctx__hint">{item.hint}</span>{/if}
      </button>
    {/each}
  </div>
</div>
