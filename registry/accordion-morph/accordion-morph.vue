<script setup>
import { ref } from 'vue';
import './accordion-morph.css';

const props = defineProps({
  items: { type: Array, default: () => [] },
  defaultOpen: { type: Number, default: 0 },
});
const uid = `v-acc-${Math.random().toString(36).slice(2, 8)}`;
const open = ref(props.defaultOpen);

function toggle(index) {
  open.value = open.value === index ? -1 : index;
}
</script>

<template>
  <div class="v-accordion">
    <div
      v-for="(item, index) in items"
      :key="item.title"
      class="v-accordion__item"
      :class="{ 'is-open': open === index }"
    >
      <button
        class="v-accordion__trigger"
        type="button"
        :id="`${uid}-${index}-trigger`"
        :aria-expanded="open === index"
        :aria-controls="`${uid}-${index}-panel`"
        @click="toggle(index)"
      >
        {{ item.title }}
        <svg class="v-accordion__icon" viewBox="0 0 18 18" aria-hidden="true">
          <path d="M4 7 L9 12 L14 7" />
        </svg>
      </button>
      <div
        class="v-accordion__panel"
        :id="`${uid}-${index}-panel`"
        role="region"
        :aria-labelledby="`${uid}-${index}-trigger`"
      >
        <div class="v-accordion__inner">
          <p class="v-accordion__content">{{ item.content }}</p>
        </div>
      </div>
    </div>
  </div>
</template>
