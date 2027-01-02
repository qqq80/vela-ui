import { useEffect, useRef, useState } from 'react';
import './data-table.css';

export default function DataTable({
  columns = [],
  rows = [],
  rowKey = 'id',
  selectable = false,
  striped = false,
  emptyText = '暂无数据',
  defaultSort = null,
  onSort,
  onSelect,
}) {
  const [sort, setSort] = useState(defaultSort);
  const [selected, setSelected] = useState([]);
  const headRef = useRef(null);
  const keys = rows.map((row) => row[rowKey]);
  const allChecked = keys.length > 0 && selected.length === keys.length;
  const someChecked = selected.length > 0 && !allChecked;

  useEffect(() => {
    if (headRef.current) headRef.current.indeterminate = someChecked;
  }, [someChecked]);

  const sorted = sort && sort.key
    ? [...rows].sort((a, b) => {
        const left = a[sort.key];
        const right = b[sort.key];
        const order = typeof left === 'number' && typeof right === 'number'
          ? left - right
          : String(left).localeCompare(String(right), 'zh-CN');
        return sort.dir === 'desc' ? -order : order;
      })
    : rows;

  function toggleSort(column) {
    if (!column.sortable) return;
    const dir = sort && sort.key === column.key && sort.dir === 'asc' ? 'desc' : 'asc';
    const next = { key: column.key, dir };
    setSort(next);
    onSort?.(next);
  }

  function toggleRow(key) {
    const next = selected.includes(key)
      ? selected.filter((item) => item !== key)
      : [...selected, key];
    setSelected(next);
    onSelect?.(next);
  }

  function toggleAll() {
    const next = allChecked ? [] : keys;
    setSelected(next);
    onSelect?.(next);
  }

  return (
    <div className="v-table" data-striped={striped ? 'true' : 'false'}>
      <div className="v-table__scroll" tabIndex={0} role="region" aria-label="数据表格，可横向滚动">
        <table className="v-table__table">
          <thead>
            <tr>
              {selectable ? (
                <th className="v-table__th v-table__check" scope="col">
                  <input
                    ref={headRef}
                    className="v-table__box"
                    type="checkbox"
                    aria-label="全选当前行"
                    checked={allChecked}
                    onChange={toggleAll}
                  />
                </th>
              ) : null}
              {columns.map((column) => {
                const active = sort && sort.key === column.key;
                const ariaSort = active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined;
                return (
                  <th
                    key={column.key}
                    className="v-table__th"
                    scope="col"
                    data-align={column.align || 'left'}
                    aria-sort={ariaSort}
                  >
                    {column.sortable ? (
                      <button
                        className="v-table__sort"
                        type="button"
                        onClick={() => toggleSort(column)}
                      >
                        {column.label}
                        <svg className="v-table__arrow" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="m7 14 5-5 5 5" />
                        </svg>
                      </button>
                    ) : (
                      column.label
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {sorted.map((row) => {
              const key = row[rowKey];
              const checked = selected.includes(key);
              return (
                <tr
                  key={key}
                  className="v-table__row"
                  data-selected={checked ? 'true' : 'false'}
                >
                  {selectable ? (
                    <td className="v-table__td v-table__check">
                      <input
                        className="v-table__box"
                        type="checkbox"
                        aria-label={`选择 ${row.name || key}`}
                        checked={checked}
                        onChange={() => toggleRow(key)}
                      />
                    </td>
                  ) : null}
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className="v-table__td"
                      data-align={column.align || 'left'}
                    >
                      {row[column.key]}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
        {sorted.length === 0 ? <div className="v-table__empty">{emptyText}</div> : null}
      </div>
    </div>
  );
}
