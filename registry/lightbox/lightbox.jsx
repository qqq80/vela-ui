import { useEffect, useRef, useState } from 'react';
import './lightbox.css';

export default function Lightbox({ src = '', thumb, alt = '预览图片', caption = '', label = '放大查看' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <figure className="v-lb">
      <button
        className="v-lb__thumb"
        type="button"
        aria-label={`${label}：${alt}`}
        onClick={() => setOpen(true)}
      >
        <img src={thumb || src} alt={alt} />
      </button>
      {caption ? <figcaption className="v-lb__cap">{caption}</figcaption> : null}
      <dialog
        className="v-lb__dialog"
        ref={ref}
        aria-label={alt}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === ref.current) setOpen(false);
        }}
      >
        <button className="v-lb__close" type="button" aria-label="关闭预览" onClick={() => setOpen(false)}>
          <svg viewBox="0 0 14 14" aria-hidden="true">
            <path d="M2 2l10 10M12 2L2 12" />
          </svg>
        </button>
        <img className="v-lb__full" src={src} alt={alt} />
        {caption ? <p className="v-lb__dialogcap">{caption}</p> : null}
      </dialog>
    </figure>
  );
}
