<script>
  import { untrack } from 'svelte';
  import './data-table.css';

  let {
    columns = [],
    rows = [],
    rowKey = 'id',
    selectable = false,
    striped = false,
    emptyText = '暂无数据',
    defaultSort = null,
    onsort,
    onselect,
  } = $props();

  let sort = $state(untrack(() => defaultSort));
  let selected = $state([]);
  let headEl = $state(null);

  let keys = $derived(rows.map((row) => row[rowKey]));
  let allChecked = $derived(keys.length > 0 && selected.length === keys.length);
  let someChecked = $derived(selected.length > 0 && !allChecked);
  let sorted = $derived.by(() => {
    if (!sort || !sort.key) return rows;
    const { key, dir } = sort;
    return [...rows].sort((a, b) => {
      const left = a[key];
      const right = b[key];
      const order = typeof left === 'number' && typeof right === 'number'
        ? left - right
        : String(left).localeCompare(String(right), 'zh-CN');
      return dir === 'desc' ? -order : order;
    });
  });

  $effect(() => {
    if (headEl) headEl.indeterminate = someChecked;
  });

  function toggleSort(column) {
    if (!column.sortable) return;
    const dir = sort && sort.key === column.key && sort.dir === 'asc' ? 'desc' : 'asc';
    sort = { key: column.key, dir };
    onsort?.(sort);
  }

  function toggleRow(key) {
    selected = selected.includes(key)
      ? selected.filter((item) => item !== key)
      : [...selected, key];
    onselect?.(selected);
  }

  function toggleAll() {
    selected = allChecked ? [] : [...keys];
    onselect?.(selected);
  }
</script>

<div class="v-table" data-striped={striped ? 'true' : 'false'}>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex (scroll region is keyboard-focusable on purpose) -->
  <div class="v-table__scroll" tabindex="0" role="region" aria-label="数据表格，可横向滚动">
    <table class="v-table__table">
      <thead>
        <tr>
          {#if selectable}
            <th class="v-table__th v-table__check" scope="col">
              <input
                bind:this={headEl}
                class="v-table__box"
                type="checkbox"
                aria-label="全选当前行"
                checked={allChecked}
                onchange={toggleAll}
              />
            </th>
          {/if}
          {#each columns as column (column.key)}
            <th
              class="v-table__th"
              scope="col"
              data-align={column.align || 'left'}
              aria-sort={sort && sort.key === column.key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}
            >
              {#if column.sortable}
                <button class="v-table__sort" type="button" onclick={() => toggleSort(column)}>
                  {column.label}
                  <svg class="v-table__arrow" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m7 14 5-5 5 5" />
                  </svg>
                </button>
              {:else}
                {column.label}
              {/if}
            </th>
          {/each}
        </tr>
      </thead>
      <tbody>
        {#each sorted as row (row[rowKey])}
          <tr class="v-table__row" data-selected={selected.includes(row[rowKey]) ? 'true' : 'false'}>
            {#if selectable}
              <td class="v-table__td v-table__check">
                <input
                  class="v-table__box"
                  type="checkbox"
                  aria-label={`选择 ${row.name || row[rowKey]}`}
                  checked={selected.includes(row[rowKey])}
                  onchange={() => toggleRow(row[rowKey])}
                />
              </td>
            {/if}
            {#each columns as column (column.key)}
              <td class="v-table__td" data-align={column.align || 'left'}>
                {row[column.key]}
              </td>
            {/each}
          </tr>
        {/each}
      </tbody>
    </table>
    {#if sorted.length === 0}
      <div class="v-table__empty">{emptyText}</div>
    {/if}
  </div>
</div>
