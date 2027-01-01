<script setup>
import { computed } from 'vue';
import './stepper-flow.css';

const props = defineProps({
  steps: { type: Array, default: () => [] },
  current: { type: Number, default: 0 },
  orientation: { type: String, default: 'horizontal' },
  label: { type: String, default: '步骤' },
});

const items = computed(() => props.steps.map((step) => (typeof step === 'string' ? { label: step } : step)));

function stateOf(index) {
  if (index < props.current) return 'done';
  return index === props.current ? 'active' : 'upcoming';
}
</script>

<template>
  <ol class="v-stepper" :data-orientation="orientation" :aria-label="label">
    <li
      v-for="(step, i) in items"
      :key="`${step.label}-${i}`"
      class="v-stepper__item"
      :data-state="stateOf(i)"
      :aria-current="stateOf(i) === 'active' ? 'step' : undefined"
    >
      <span class="v-stepper__dot" aria-hidden="true">
        <svg v-if="stateOf(i) === 'done'" viewBox="0 0 16 16">
          <path d="M3.2 8.4l3.1 3.1 6.5-7" />
        </svg>
        <template v-else>{{ i + 1 }}</template>
      </span>
      <div class="v-stepper__body">
        <span class="v-stepper__label">{{ step.label }}</span>
        <span v-if="step.description" class="v-stepper__desc">{{ step.description }}</span>
      </div>
    </li>
  </ol>
</template>
