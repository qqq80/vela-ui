<script setup>
import { computed, ref, useId } from 'vue';
import './slider-range.css';

const uid = useId();

const props = defineProps({
  label: { type: String, default: '' },
  min: { type: Number, default: 0 },
  max: { type: Number, default: 100 },
  step: { type: Number, default: 1 },
  defaultValue: { type: Number, default: 50 },
  suffix: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
});
const emit = defineEmits(['change']);
const inner = ref(props.defaultValue);
const pct = computed(() => {
  const span = props.max - props.min;
  return span > 0 ? Math.min(100, Math.max(0, ((inner.value - props.min) / span) * 100)) : 0;
});

function onInput(event) {
  inner.value = Number(event.target.value);
  emit('change', inner.value);
}
</script>

<template>
  <div class="v-range" :data-disabled="disabled ? 'true' : 'false'">
    <div class="v-range__head">
      <label class="v-range__label" :for="uid">{{ label }}</label>
      <output class="v-range__value" :for="uid">{{ inner }}{{ suffix }}</output>
    </div>
    <input
      :id="uid"
      class="v-range__input"
      type="range"
      :min="min"
      :max="max"
      :step="step"
      :value="inner"
      :disabled="disabled"
      :style="{ '--fill': pct + '%' }"
      @input="onInput"
    />
  </div>
</template>
