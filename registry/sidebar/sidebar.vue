<script setup>
import { ref } from 'vue';
import './sidebar.css';

const props = defineProps({
  title: { type: String, default: 'Vela 控制台' },
  sections: { type: Array, default: () => [] },
  defaultCollapsed: Boolean,
});
const emit = defineEmits(['toggle']);

const uid = Math.random().toString(36).slice(2, 7);
const collapsed = ref(props.defaultCollapsed);
const mark = props.title.trim().slice(0, 1).toUpperCase();

function toggle() {
  collapsed.value = !collapsed.value;
  emit('toggle', collapsed.value);
}
</script>

<template>
  <aside class="v-sidebar" :aria-label="title" :data-collapsed="collapsed ? 'true' : 'false'">
    <div class="v-sidebar__head">
      <span class="v-sidebar__brand">
        <span class="v-sidebar__mark" aria-hidden="true">{{ mark }}</span>
        <span class="v-sidebar__title-text">{{ title }}</span>
      </span>
      <button
        class="v-sidebar__collapse"
        type="button"
        :aria-label="collapsed ? '展开侧栏' : '收起侧栏'"
        :aria-expanded="!collapsed"
        :aria-controls="`${uid}-nav`"
        @click="toggle"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
      </button>
    </div>
    <nav class="v-sidebar__nav" :id="`${uid}-nav`" aria-label="侧边导航">
      <div v-for="section in sections" :key="section.title" class="v-sidebar__group">
        <span class="v-sidebar__title">{{ section.title }}</span>
        <a
          v-for="item in section.items"
          :key="item.label"
          class="v-sidebar__item"
          :href="item.href || '#main'"
          :aria-current="item.active ? 'page' : undefined"
          @click.prevent="item.onClick && item.onClick()"
        >
          <span class="v-sidebar__dot" aria-hidden="true"></span>
          <span class="v-sidebar__label">{{ item.label }}</span>
          <span v-if="item.badge != null" class="v-sidebar__badge">{{ item.badge }}</span>
        </a>
      </div>
    </nav>
  </aside>
</template>
