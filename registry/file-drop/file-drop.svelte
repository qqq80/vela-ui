<script>
  import './file-drop.css';

  let { label = '拖拽文件到这里，或点击选择', multiple = true, variant = 'default', onselect } = $props();
  let over = $state(false);
  let files = $state([]);

  function addFiles(list) {
    files = [...list].map((file) => ({ name: file.name, size: file.size }));
    onselect?.(files);
  }

  function humanSize(size) {
    return size > 1024 * 1024 ? `${(size / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(size / 1024))} KB`;
  }
</script>

<div
  role="group"
  class="v-fdrop"
  data-over={over}
  data-variant={variant}
  ondragover={(event) => {
    event.preventDefault();
    over = true;
  }}
  ondragleave={() => (over = false)}
  ondrop={(event) => {
    event.preventDefault();
    over = false;
    if (event.dataTransfer.files.length) addFiles(event.dataTransfer.files);
  }}
>
  <label class="v-fdrop__zone">
    <input
      class="v-fdrop__input"
      type="file"
      {multiple}
      aria-label={label}
      onchange={(event) => event.target.files.length && addFiles(event.target.files)}
    />
    <svg class="v-fdrop__icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 16V4m0 0 4 4m-4-4L8 8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
    </svg>
    <span class="v-fdrop__text">{label}</span>
  </label>
  {#if files.length}
    <ul class="v-fdrop__list" aria-label="已选文件">
      {#each files as file, i (`${file.name}-${i}`)}
        <li class="v-fdrop__file">
          <span class="v-fdrop__name">{file.name}</span>
          <span class="v-fdrop__size">{humanSize(file.size)}</span>
        </li>
      {/each}
    </ul>
  {/if}
</div>
