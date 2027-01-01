import './stepper-flow.css';

export default function StepperFlow({ steps = [], current = 0, orientation = 'horizontal', label = '步骤' }) {
  const items = steps.map((step) => (typeof step === 'string' ? { label: step } : step));
  return (
    <ol className="v-stepper" data-orientation={orientation} aria-label={label}>
      {items.map((step, i) => {
        const state = i < current ? 'done' : i === current ? 'active' : 'upcoming';
        return (
          <li
            className="v-stepper__item"
            key={`${step.label}-${i}`}
            data-state={state}
            aria-current={state === 'active' ? 'step' : undefined}
          >
            <span className="v-stepper__dot" aria-hidden="true">
              {state === 'done' ? (
                <svg viewBox="0 0 16 16"><path d="M3.2 8.4l3.1 3.1 6.5-7" /></svg>
              ) : (
                i + 1
              )}
            </span>
            <div className="v-stepper__body">
              <span className="v-stepper__label">{step.label}</span>
              {step.description ? <span className="v-stepper__desc">{step.description}</span> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
