import { useRef, useState } from 'react';
import './file-drop.css';

export default function FileDrop({
  label = '拖拽文件到这里，或点击选择',
  multiple = true,
  variant = 'default',
  onSelect,
}) {
  const [over, setOver] = useState(false);
  const [files, setFiles] = useState([]);
  const inputRef = useRef(null);

  const addFiles = (list) => {
    const names = [...list].map((file) => ({ name: file.name, size: file.size }));
    setFiles(names);
    onSelect?.(names);
  };

  const humanSize = (size) => (size > 1024 * 1024 ? `${(size / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(size / 1024))} KB`);

  return (
    <div
      role="group"
      className="v-fdrop"
      data-over={over}
      data-variant={variant}
      onDragOver={(event) => {
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setOver(false);
        if (event.dataTransfer.files.length) addFiles(event.dataTransfer.files);
      }}
    >
      <label className="v-fdrop__zone">
        <input
          ref={inputRef}
          className="v-fdrop__input"
          type="file"
          multiple={multiple}
          aria-label={label}
          onChange={(event) => event.target.files.length && addFiles(event.target.files)}
        />
        <svg className="v-fdrop__icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 16V4m0 0 4 4m-4-4L8 8" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
        <span className="v-fdrop__text">{label}</span>
      </label>
      {files.length ? (
        <ul className="v-fdrop__list" aria-label="已选文件">
          {files.map((file, i) => (
            <li key={`${file.name}-${i}`} className="v-fdrop__file">
              <span className="v-fdrop__name">{file.name}</span>
              <span className="v-fdrop__size">{humanSize(file.size)}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
