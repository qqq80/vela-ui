<script>
  import { initCircularGallery } from './circular-gallery.js';
  import './circular-gallery.css';

  let {
    items = [],
    bend = 3,
    textColor = 'var(--v-text)',
    borderRadius = 0.05,
    font = 'bold 30px ui-sans-serif, system-ui, sans-serif',
    scrollSpeed = 2,
    scrollEase = 0.05,
    itemSize = 1,
    itemAspect = 0.78,
    gap = 0.26,
    wave = 1,
    fadeEdges = 0.12,
    shadow = 0.25,
    grayscale = false,
    showTitles = true,
    snap = true,
    autoScroll = 0,
    openOnClick = true,
    intro = true,
    dpr = 0,
    label = '圆环画廊',
    closeLabel = '关闭',
    onItemClick = null,
    onActiveChange = null,
  } = $props();

  let root = $state(null);

  $effect(() => {
    const handle = initCircularGallery(root, {
      items,
      bend,
      textColor,
      borderRadius,
      font,
      scrollSpeed,
      scrollEase,
      itemSize,
      itemAspect,
      gap,
      wave,
      fadeEdges,
      shadow,
      grayscale,
      showTitles,
      snap,
      autoScroll,
      openOnClick,
      intro,
      dpr,
      label,
      closeLabel,
      onItemClick,
      onActiveChange,
    });
    return () => handle.destroy();
  });
</script>

<div bind:this={root} class="v-arc"></div>
