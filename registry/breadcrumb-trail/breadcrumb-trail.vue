<script setup>
import './breadcrumb-trail.css';

defineProps({
  items: { type: Array, default: () => [] },
  label: { type: String, default: '面包屑' },
});
</script>

<template>
  <nav class="v-crumbs" :aria-label="label">
    <ol class="v-crumbs__list">
      <li v-for="(item, index) in items" :key="`${item.label}-${index}`" class="v-crumbs__item">
        <template v-if="index === items.length - 1">
          <span class="v-crumbs__current" aria-current="page">{{ item.label }}</span>
        </template>
        <template v-else>
          <a class="v-crumbs__link" :href="item.href || '#'">{{ item.label }}</a>
          <span class="v-crumbs__sep" aria-hidden="true">
            <svg viewBox="0 0 12 12"><path d="M4 2.5 7.5 6 4 9.5" /></svg>
          </span>
        </template>
      </li>
    </ol>
  </nav>
</template>
