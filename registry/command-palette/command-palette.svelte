<script>
  import './command-palette.css';

  let {
    open = false,
    items = [],
    placeholder = '搜索命令或页面',
    emptyText = '没有匹配的命令',
    onclose,
    onselect,
  } = $props();

  const uid = Math.random().toString(36).slice(2, 7);
  let dialogEl = $state(null);
  let inputEl = $state(null);
  let query = $state('');
  let active = $state(0);

  let filtered = $derived.by(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return items;
    return items.filter((item) =>
      `${item.label} ${item.group || ''} ${item.keywords || ''}`.toLowerCase().includes(keyword));
  });

  let rows = $derived.by(() => {
    const out = [];
    let lastGroup = null;
    filtered.forEach((item, index) => {
      if (item.group && item.group !== lastGroup) {
        out.push({ type: 'group', key: `g-${item.group}`, label: item.group });
      }
      lastGroup = item.group || lastGroup;
      out.push({ type: 'item', key: item.id, item, index });
    });
    return out;
  });

  let activeItem = $derived(filtered[active]);

  $effect(() => {
    const dialog = dialogEl;
    if (!dialog) return;
    if (open && !dialog.open) {
      query = '';
      active = 0;
      dialog.showModal();
      inputEl?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  });

  function move(step) {
    const total = filtered.length;
    if (!total) return;
    active = (active + step + total) % total;
  }

  function choose(item) {
    onselect?.(item);
    onclose?.();
  }

  function onKeydown(event) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      move(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      move(-1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (activeItem) choose(activeItem);
    } else if (event.key === 'Home') {
      event.preventDefault();
      active = 0;
    } else if (event.key === 'End') {
      event.preventDefault();
      active = filtered.length - 1;
    }
  }
</script>

<dialog
  bind:this={dialogEl}
  class="v-cmd"
  aria-label="命令面板"
  oncancel={(event) => {
    event.preventDefault();
    onclose?.();
  }}
  onclick={(event) => {
    if (event.target === dialogEl) onclose?.();
  }}
>
  <div class="v-cmd__panel">
    <div class="v-cmd__search">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
      <input
        bind:this={inputEl}
        class="v-cmd__input"
        type="text"
        role="combobox"
        aria-expanded="true"
        aria-controls={`${uid}-list`}
        aria-autocomplete="list"
        aria-activedescendant={activeItem ? `${uid}-opt-${active}` : undefined}
        {placeholder}
        value={query}
        oninput={(event) => {
          query = event.target.value;
          active = 0;
        }}
        onkeydown={onKeydown}
      />
      <kbd class="v-cmd__kbd">Esc</kbd>
    </div>
    <ul class="v-cmd__list" id={`${uid}-list`} role="listbox" aria-label="命令列表">
      {#each rows as row (row.key)}
        {#if row.type === 'group'}
          <li class="v-cmd__group" role="presentation">{row.label}</li>
        {:else}
          <!-- svelte-ignore a11y_click_events_have_key_events (keyboard is handled on the combobox input, per ARIA listbox pattern) -->
          <li
            id={`${uid}-opt-${row.index}`}
            class="v-cmd__item"
            role="option"
            aria-selected={row.index === active ? 'true' : 'false'}
            data-active={row.index === active ? 'true' : 'false'}
            onpointermove={() => (active = row.index)}
            onclick={() => choose(row.item)}
          >
            <span class="v-cmd__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m5 7 5 5-5 5M13 17h6" />
              </svg>
            </span>
            <span class="v-cmd__text">
              <span class="v-cmd__label">{row.item.label}</span>
              {#if row.item.hint}
                <span class="v-cmd__hint">{row.item.hint}</span>
              {/if}
            </span>
            {#if row.item.shortcut}
              <kbd class="v-cmd__kbd">{row.item.shortcut}</kbd>
            {/if}
          </li>
        {/if}
      {/each}
      {#if filtered.length === 0}
        <li class="v-cmd__empty" role="presentation">{emptyText}</li>
      {/if}
    </ul>
    <div class="v-cmd__foot">
      <span><kbd class="v-cmd__kbd">↑</kbd><kbd class="v-cmd__kbd">↓</kbd> 选择</span>
      <span><kbd class="v-cmd__kbd">↵</kbd> 执行</span>
      <span><kbd class="v-cmd__kbd">Esc</kbd> 关闭</span>
    </div>
  </div>
</dialog>
