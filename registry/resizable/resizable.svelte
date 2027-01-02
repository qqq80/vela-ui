<script>
  import { untrack } from 'svelte';
  import './resizable.css';

  let {
    startLabel = '文件',
    startHint = '',
    endLabel = '预览',
    endHint = '',
    direction = 'horizontal',
    defaultSize = 50,
    min = 24,
    max = 76,
    onresize,
  } = $props();

  let size = $state(untrack(() => defaultSize));
  let dragging = $state(false);
  let drag = null;

  function apply(next) {
    const clamped = Math.round(Math.min(max, Math.max(min, next)));
    size = clamped;
    onresize?.(clamped);
  }

  function onPointerDown(event) {
    const rect = event.currentTarget.parentElement.getBoundingClientRect();
    const length = direction === 'vertical' ? rect.height : rect.width;
    const start = direction === 'vertical' ? event.clientY : event.clientX;
    drag = { start, size, length };
    event.currentTarget.setPointerCapture(event.pointerId);
    dragging = true;
  }

  function onPointerMove(event) {
    if (!drag) return;
    const position = direction === 'vertical' ? event.clientY : event.clientX;
    apply(drag.size + ((position - drag.start) / drag.length) * 100);
  }

  function endDrag(event) {
    if (!drag) return;
    drag = null;
    dragging = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function onKeydown(event) {
    const step = 2;
    const back = direction === 'vertical' ? 'ArrowUp' : 'ArrowLeft';
    const forward = direction === 'vertical' ? 'ArrowDown' : 'ArrowRight';
    if (event.key === back) {
      event.preventDefault();
      apply(size - step);
    } else if (event.key === forward) {
      event.preventDefault();
      apply(size + step);
    } else if (event.key === 'Home') {
      event.preventDefault();
      apply(min);
    } else if (event.key === 'End') {
      event.preventDefault();
      apply(max);
    }
  }
</script>

<div class="v-resize" data-direction={direction}>
  <div class="v-resize__pane" style={`flex-basis: ${size}%`}>
    <span class="v-resize__title">{startLabel}</span>
    {#if startHint}
      <span class="v-resize__hint">{startHint}</span>
    {/if}
  </div>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex (separator is a keyboard-operable splitter) -->
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions (separator is a keyboard-operable splitter) -->
  <div
    class="v-resize__handle"
    role="separator"
    aria-orientation={direction === 'vertical' ? 'horizontal' : 'vertical'}
    aria-valuenow={size}
    aria-valuemin={min}
    aria-valuemax={max}
    aria-label="调整面板大小"
    tabindex="0"
    data-dragging={dragging ? 'true' : 'false'}
    onpointerdown={onPointerDown}
    onpointermove={onPointerMove}
    onpointerup={endDrag}
    onpointercancel={endDrag}
    onkeydown={onKeydown}
  >
    <span class="v-resize__grip" aria-hidden="true"></span>
  </div>
  <div class="v-resize__pane v-resize__pane--end">
    <span class="v-resize__title">{endLabel}</span>
    {#if endHint}
      <span class="v-resize__hint">{endHint}</span>
    {/if}
  </div>
</div>
