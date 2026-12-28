import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './tabs-slide.css';

export default function TabsSlide({ tabs = [], defaultIndex = 0, size = 'default' }) {
  const [index, setIndex] = useState(defaultIndex);
  const listRef = useRef(null);
  const pillRef = useRef(null);
  const tabRefs = useRef([]);

  const place = () => {
    const active = tabRefs.current[index];
    const pill = pillRef.current;
    if (!active || !pill) return;
    pill.style.setProperty('--x', `${active.offsetLeft}px`);
    pill.style.setProperty('--w', `${active.offsetWidth}px`);
  };

  useLayoutEffect(place, [index, tabs.length]);
  useEffect(() => {
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [index]);

  function onKeyDown(event) {
    const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    setIndex(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <div className="v-tabs" data-size={size}>
      <div className="v-tabs__list" role="tablist" ref={listRef} onKeyDown={onKeyDown}>
        <span className="v-tabs__pill" aria-hidden="true" ref={pillRef} />
        {tabs.map((tab, i) => (
          <button
            key={tab.id ?? tab.label}
            ref={(node) => (tabRefs.current[i] = node)}
            className="v-tabs__tab"
            role="tab"
            id={`v-tab-${i}`}
            aria-selected={i === index}
            aria-controls={`v-panel-${i}`}
            tabIndex={i === index ? 0 : -1}
            onClick={() => setIndex(i)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="v-tabs__panels">
        {tabs.map((tab, i) => (
          <section
            key={tab.id ?? tab.label}
            className={`v-tabs__panel${i === index ? ' is-active' : ''}`}
            role="tabpanel"
            id={`v-panel-${i}`}
            aria-labelledby={`v-tab-${i}`}
            hidden={i !== index}
          >
            <strong>{tab.label}</strong>
            {tab.content}
          </section>
        ))}
      </div>
    </div>
  );
}
