<script>
  import { initDepthCarousel } from './depth-carousel.js';
  import './depth-carousel.css';

  let {
    items = [],
    cardWidth = 300,
    cardHeight = 380,
    radius = 18,
    tint = 'var(--v-bg)',
    depth = 220,
    spread = 90,
    tilt = 22,
    tiltDirection = 'right',
    perspective = 1400,
    visibleCards = 4,
    falloff = 0.2,
    blur = 6,
    duration = 0,
    ease = 'power3.out',
    autoplay = false,
    autoplayDelay = 3200,
    loop = true,
    showControls = true,
    showIndicators = true,
    label = '深度轮播',
    slidesLabel = '选择卡片',
    prevLabel = '上一张',
    nextLabel = '下一张',
    onChange = null,
  } = $props();

  let root = $state(null);

  $effect(() => {
    const handle = initDepthCarousel(root, {
      items,
      cardWidth,
      cardHeight,
      radius,
      tint,
      depth,
      spread,
      tilt,
      tiltDirection,
      perspective,
      visibleCards,
      falloff,
      blur,
      duration,
      ease,
      autoplay,
      autoplayDelay,
      loop,
      showControls,
      showIndicators,
      label,
      slidesLabel,
      prevLabel,
      nextLabel,
      onChange,
    });
    return () => handle.destroy();
  });
</script>

<section bind:this={root} class="v-depth" aria-label={label}></section>
