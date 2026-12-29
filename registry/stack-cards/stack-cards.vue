<script setup>
import { ref } from 'vue';
import './stack-cards.css';

const props = defineProps({
  items: { type: Array, default: () => [] },
  defaultOpen: { type: Boolean, default: false },
  expandLabel: { type: String, default: '展开卡片' },
  collapseLabel: { type: String, default: '收起卡片' },
});
const emit = defineEmits(['change']);
const open = ref(props.defaultOpen);

function toggle() {
  open.value = !open.value;
  emit('change', open.value);
}
</script>

<template>
  <div class="v-stack" :class="{ 'is-open': open }" :data-open="String(open)">
    <div class="v-stack__deck">
      <article
        v-for="(item, i) in items"
        :key="i"
        class="v-stack__card"
        :style="{ '--i': i, '--o': i - (items.length - 1) / 2 }"
      >
        <p v-if="item.eyebrow" class="v-stack__eyebrow">{{ item.eyebrow }}</p>
        <h3 class="v-stack__title">{{ item.title }}</h3>
        <p class="v-stack__text">{{ item.text }}</p>
      </article>
    </div>
    <button class="v-stack__toggle" type="button" :aria-expanded="open" @click="toggle">
      {{ open ? collapseLabel : expandLabel }}
    </button>
  </div>
</template>
