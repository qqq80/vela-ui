<script setup>
import { ref } from 'vue';
import './resizable.css';

const props = defineProps({
  startLabel: { type: String, default: '文件' },
  startHint: { type: String, default: '' },
  endLabel: { type: String, default: '预览' },
  endHint: { type: String, default: '' },
  direction: { type: String, default: 'horizontal' },
  defaultSize: { type: Number, default: 50 },
  min: { type: Number, default: 24 },
  max: { type: Number, default: 76 },
});
const emit = defineEmits(['resize']);

const size = ref(props.defaultSize);
const dragging = ref(false);
let drag = null;

function apply(next) {
  const clamped = Math.round(Math.min(props.max, Math.max(props.min, next)));
  size.value = clamped;
  emit('resize', clamped);
}

function onPointerDown(event) {
  const rect = event.currentTarget.parentElement.getBoundingClientRect();
  const length = props.direction === 'vertical' ? rect.height : rect.width;
  const start = props.direction === 'vertical' ? event.clientY : event.clientX;
  drag = { start, size: size.value, length };
  event.currentTarget.setPointerCapture(event.pointerId);
  dragging.value = true;
}

function onPointerMove(event) {
  if (!drag) return;
  const position = props.direction === 'vertical' ? event.clientY : event.clientX;
  apply(drag.size + ((position - drag.start) / drag.length) * 100);
}

function endDrag(event) {
  if (!drag) return;
  drag = null;
  dragging.value = false;
  if (event.currentTarget.hasPointerCapture(event.pointerId)) {
    event.currentTarget.releasePointerCapture(event.pointerId);
  }
}

function onKeydown(event) {
  const step = 2;
  const back = props.direction === 'vertical' ? 'ArrowUp' : 'ArrowLeft';
  const forward = props.direction === 'vertical' ? 'ArrowDown' : 'ArrowRight';
  if (event.key === back) {
    event.preventDefault();
    apply(size.value - step);
  } else if (event.key === forward) {
    event.preventDefault();
    apply(size.value + step);
  } else if (event.key === 'Home') {
    event.preventDefault();
    apply(props.min);
  } else if (event.key === 'End') {
    event.preventDefault();
    apply(props.max);
  }
}
</script>

<template>
  <div class="v-resize" :data-direction="direction">
    <div class="v-resize__pane" :style="{ flexBasis: size + '%' }">
      <span class="v-resize__title">{{ startLabel }}</span>
      <span v-if="startHint" class="v-resize__hint">{{ startHint }}</span>
    </div>
    <div
      class="v-resize__handle"
      role="separator"
      :aria-orientation="direction === 'vertical' ? 'horizontal' : 'vertical'"
      :aria-valuenow="size"
      :aria-valuemin="min"
      :aria-valuemax="max"
      aria-label="调整面板大小"
      tabindex="0"
      :data-dragging="dragging ? 'true' : 'false'"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="endDrag"
      @pointercancel="endDrag"
      @keydown="onKeydown"
    >
      <span class="v-resize__grip" aria-hidden="true"></span>
    </div>
    <div class="v-resize__pane v-resize__pane--end">
      <span class="v-resize__title">{{ endLabel }}</span>
      <span v-if="endHint" class="v-resize__hint">{{ endHint }}</span>
    </div>
  </div>
</template>
