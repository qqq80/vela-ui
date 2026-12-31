<script>
  import { initMorphSlider } from './morph-slider.js';
  import './morph-slider.css';

  let {
    items = [],
    startIndex = 0,
    transition = 'melt',
    duration = 0,
    ease = 'power2.inOut',
    intensity = 0.55,
    scale = 2.4,
    aberration = 0.35,
    drift = 0.4,
    autoplay = false,
    autoplayDelay = 4,
    loop = true,
    radius = 16,
    overlayColor = '#000000',
    showCaptions = true,
    showControls = true,
    showIndicators = true,
    label = '变形滑块',
    slidesLabel = '选择幻灯片',
    prevLabel = '上一张',
    nextLabel = '下一张',
    onIndexChange = null,
  } = $props();

  let root = $state(null);
  let handle = null;

  $effect(() => {
    const instance = initMorphSlider(root, {
      items,
      startIndex,
      transition,
      duration,
      ease,
      intensity,
      scale,
      aberration,
      drift,
      autoplay,
      autoplayDelay,
      loop,
      radius,
      overlayColor,
      showCaptions,
      showControls,
      showIndicators,
      label,
      slidesLabel,
      prevLabel,
      nextLabel,
      onIndexChange,
    });
    handle = instance;
    return () => {
      handle = null;
      instance.destroy();
    };
  });

</script>

<div bind:this={root} class="v-morph"></div>
