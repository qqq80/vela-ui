<script setup>
import { computed, ref } from 'vue';
import './data-table.css';

const props = defineProps({
  columns: { type: Array, default: () => [] },
  rows: { type: Array, default: () => [] },
  rowKey: { type: String, default: 'id' },
  selectable: Boolean,
  striped: Boolean,
  emptyText: { type: String, default: '暂无数据' },
  defaultSort: { type: Object, default: null },
});
const emit = defineEmits(['sort', 'select']);

const sort = ref(props.defaultSort);
const selected = ref([]);
const keys = computed(() => props.rows.map((row) => row[props.rowKey]));
const allChecked = computed(() => keys.value.length > 0 && selected.value.length === keys.value.length);
const someChecked = computed(() => selected.value.length > 0 && !allChecked.value);

const sorted = computed(() => {
  if (!sort.value || !sort.value.key) return props.rows;
  const { key, dir } = sort.value;
  return [...props.rows].sort((a, b) => {
    const left = a[key];
    const right = b[key];
    const order = typeof left === 'number' && typeof right === 'number'
      ? left - right
      : String(left).localeCompare(String(right), 'zh-CN');
    return dir === 'desc' ? -order : order;
  });
});

function toggleSort(column) {
  if (!column.sortable) return;
  const dir = sort.value && sort.value.key === column.key && sort.value.dir === 'asc' ? 'desc' : 'asc';
  sort.value = { key: column.key, dir };
  emit('sort', sort.value);
}

function toggleRow(key) {
  selected.value = selected.value.includes(key)
    ? selected.value.filter((item) => item !== key)
    : selected.value.concat(key);
  emit('select', selected.value);
}

function toggleAll() {
  selected.value = allChecked.value ? [] : keys.value.slice();
  emit('select', selected.value);
}
</script>

<template>
  <div class="v-table" :data-striped="striped ? 'true' : 'false'">
    <div class="v-table__scroll" tabindex="0" role="region" aria-label="数据表格，可横向滚动">
      <table class="v-table__table">
        <thead>
          <tr>
            <th v-if="selectable" class="v-table__th v-table__check" scope="col">
              <input
                class="v-table__box"
                type="checkbox"
                aria-label="全选当前行"
                :checked="allChecked"
                :indeterminate="someChecked"
                @change="toggleAll"
              />
            </th>
            <th
              v-for="column in columns"
              :key="column.key"
              class="v-table__th"
              scope="col"
              :data-align="column.align || 'left'"
              :aria-sort="sort && sort.key === column.key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined"
            >
              <button v-if="column.sortable" class="v-table__sort" type="button" @click="toggleSort(column)">
                {{ column.label }}
                <svg class="v-table__arrow" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m7 14 5-5 5 5" />
                </svg>
              </button>
              <template v-else>{{ column.label }}</template>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in sorted"
            :key="row[rowKey]"
            class="v-table__row"
            :data-selected="selected.includes(row[rowKey]) ? 'true' : 'false'"
          >
            <td v-if="selectable" class="v-table__td v-table__check">
              <input
                class="v-table__box"
                type="checkbox"
                :aria-label="`选择 ${row.name || row[rowKey]}`"
                :checked="selected.includes(row[rowKey])"
                @change="toggleRow(row[rowKey])"
              />
            </td>
            <td
              v-for="column in columns"
              :key="column.key"
              class="v-table__td"
              :data-align="column.align || 'left'"
            >
              {{ row[column.key] }}
            </td>
          </tr>
        </tbody>
      </table>
      <div v-if="sorted.length === 0" class="v-table__empty">{{ emptyText }}</div>
    </div>
  </div>
</template>
