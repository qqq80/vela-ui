import { useState } from 'react';
import './accordion-morph.css';

export default function AccordionMorph({ items = [], defaultOpen = 0 }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="v-accordion">
      {items.map((item, index) => {
        const isOpen = open === index;
        const id = `v-acc-${index}`;
        return (
          <div key={item.title} className={`v-accordion__item${isOpen ? ' is-open' : ''}`}>
            <button
              className="v-accordion__trigger"
              type="button"
              id={`${id}-trigger`}
              aria-expanded={isOpen}
              aria-controls={`${id}-panel`}
              onClick={() => setOpen(isOpen ? -1 : index)}
            >
              {item.title}
              <svg className="v-accordion__icon" viewBox="0 0 18 18" aria-hidden="true">
                <path d="M4 7 L9 12 L14 7" />
              </svg>
            </button>
            <div
              className="v-accordion__panel"
              id={`${id}-panel`}
              role="region"
              aria-labelledby={`${id}-trigger`}
            >
              <div className="v-accordion__inner">
                <p className="v-accordion__content">{item.content}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
