<script>
  import { initTiltGallery } from './tilt-gallery.js';
  import './tilt-gallery.css';

  let { items = [], title = '相册', meta = undefined, labels = undefined, start = 0 } = $props();

  let root = $state(null);

  $effect(() => {
    const handle = initTiltGallery(root, { items, title, meta, labels, start });
    return () => handle.destroy();
  });
</script>

<section bind:this={root} class="v-gallery" aria-label={title}></section>
