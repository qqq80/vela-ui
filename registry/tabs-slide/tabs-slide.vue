<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import './tabs-slide.css';

const props = defineProps({
  tabs: { type: Array, default: () => [] },
  defaultIndex: { type: Number, default: 0 },
  size: { type: String, default: 'default' },
});
const uid = `v-tabs-${Math.random().toString(36).slice(2, 8)}`;
const index = ref(props.defaultIndex);
const pill = ref(null);
const tabEls = ref([]);

function setTabEl(el, i) {
  if (el) tabEls.value[i] = el;
}

function place() {
  const active = tabEls.value[index.value];
  const node = pill.value;
  if (!active || !node) return;
  node.style.setProperty('--x', `${active.offsetLeft}px`);
  node.style.setProperty('--w', `${active.offsetWidth}px`);
}

function select(i) {
  index.value = i;
}

function onKeydown(event) {
  const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
  if (!keys.includes(event.key) || !props.tabs.length) return;
  event.preventDefault();
  const len = props.tabs.length;
  let next = index.value;
  if (event.key === 'ArrowRight') next = (index.value + 1) % len;
  if (event.key === 'ArrowLeft') next = (index.value - 1 + len) % len;
  if (event.key === 'Home') next = 0;
  if (event.key === 'End') next = len - 1;
  select(next);
  nextTick(() => tabEls.value[next]?.focus());
}

watch(index, () => nextTick(place));
onMounted(() => {
  nextTick(place);
  window.addEventListener('resize', place);
});
onBeforeUnmount(() => window.removeEventListener('resize', place));
</script>

<template>
  <div class="v-tabs" :data-size="size">
    <div class="v-tabs__list" role="tablist" @keydown="onKeydown">
      <span class="v-tabs__pill" aria-hidden="true" ref="pill"></span>
      <button
        v-for="(tab, i) in tabs"
        :key="tab.id ?? tab.label"
        :ref="(el) => setTabEl(el, i)"
        class="v-tabs__tab"
        type="button"
        role="tab"
        :id="`${uid}-tab-${i}`"
        :aria-selected="i === index"
        :aria-controls="`${uid}-panel-${i}`"
        :tabindex="i === index ? 0 : -1"
        @click="select(i)"
      >
        {{ tab.label }}
      </button>
    </div>
    <div class="v-tabs__panels">
      <section
        v-for="(tab, i) in tabs"
        :key="tab.id ?? tab.label"
        class="v-tabs__panel"
        :class="{ 'is-active': i === index }"
        role="tabpanel"
        :id="`${uid}-panel-${i}`"
        :aria-labelledby="`${uid}-tab-${i}`"
        :hidden="i !== index"
      >
        <strong>{{ tab.label }}</strong>{{ tab.content }}
      </section>
    </div>
  </div>
</template>
