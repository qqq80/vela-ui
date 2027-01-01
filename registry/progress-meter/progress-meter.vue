<script setup>
import { computed } from 'vue';
import './progress-meter.css';

const props = defineProps({
  value: { type: Number, default: 0 },
  max: { type: Number, default: 100 },
  label: { type: String, default: '进度' },
  variant: { type: String, default: 'bar' },
  showValue: { type: Boolean, default: true },
});

const safeMax = computed(() => (props.max > 0 ? props.max : 100));
const display = computed(() => Math.round(Math.min(100, Math.max(0, (props.value / safeMax.value) * 100))));
</script>

<template>
  <div
    class="v-progress"
    :data-variant="variant"
    role="progressbar"
    :aria-valuemin="0"
    :aria-valuemax="safeMax"
    :aria-valuenow="value"
    :aria-label="label"
    :style="{ '--value': display }"
  >
    <template v-if="variant === 'ring'">
      <svg class="v-progress__svg" viewBox="0 0 48 48" aria-hidden="true">
        <circle class="v-progress__track" cx="24" cy="24" r="20" pathLength="100" />
        <circle class="v-progress__fill" cx="24" cy="24" r="20" pathLength="100" />
      </svg>
      <span v-if="showValue" class="v-progress__num" aria-hidden="true">{{ display }}%</span>
    </template>
    <template v-else>
      <span class="v-progress__bar" aria-hidden="true">
        <span class="v-progress__bar-fill" :style="{ width: display + '%' }"></span>
      </span>
      <span v-if="showValue" class="v-progress__num" aria-hidden="true">{{ display }}%</span>
    </template>
  </div>
</template>
