import { useRef, useState } from 'react';
import './resizable.css';

export default function Resizable({
  startLabel = '文件',
  startHint = '',
  endLabel = '预览',
  endHint = '',
  direction = 'horizontal',
  defaultSize = 50,
  min = 24,
  max = 76,
  onResize,
}) {
  const [size, setSize] = useState(defaultSize);
  const [dragging, setDragging] = useState(false);
  const drag = useRef(null);

  function apply(next) {
    const clamped = Math.round(Math.min(max, Math.max(min, next)));
    setSize(clamped);
    onResize?.(clamped);
  }

  function onPointerDown(event) {
    const rect = event.currentTarget.parentElement.getBoundingClientRect();
    const length = direction === 'vertical' ? rect.height : rect.width;
    const start = direction === 'vertical' ? event.clientY : event.clientX;
    drag.current = { start, size, length };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  }

  function onPointerMove(event) {
    if (!drag.current) return;
    const { start, size: origin, length } = drag.current;
    const position = direction === 'vertical' ? event.clientY : event.clientX;
    apply(origin + ((position - start) / length) * 100);
  }

  function endDrag(event) {
    if (!drag.current) return;
    drag.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function onKeyDown(event) {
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

  return (
    <div className="v-resize" data-direction={direction}>
      <div className="v-resize__pane" style={{ flexBasis: `${size}%` }}>
        <span className="v-resize__title">{startLabel}</span>
        {startHint ? <span className="v-resize__hint">{startHint}</span> : null}
      </div>
      <div
        className="v-resize__handle"
        role="separator"
        aria-orientation={direction === 'vertical' ? 'horizontal' : 'vertical'}
        aria-valuenow={size}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-label="调整面板大小"
        tabIndex={0}
        data-dragging={dragging ? 'true' : 'false'}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
      >
        <span className="v-resize__grip" aria-hidden="true" />
      </div>
      <div className="v-resize__pane v-resize__pane--end">
        <span className="v-resize__title">{endLabel}</span>
        {endHint ? <span className="v-resize__hint">{endHint}</span> : null}
      </div>
    </div>
  );
}
