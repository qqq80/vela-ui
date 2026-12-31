<script>
  import { initScrollStack } from './scroll-stack.js';
  import './scroll-stack.css';

  let {
    items = [],
    label = '堆叠滚动卡片',
    itemDistance = 100,
    itemStackDistance = 24,
    stackPosition = '15%',
    itemScale = 0.05,
    baseScale = 0.8,
    dimAmount = 0.2,
    blurAmount = 0,
    tiltAmount = 0,
    rotationAmount = 0,
    holdDistance = 200,
    smoothScroll = true,
    snap = false,
    windowScroll = false,
  } = $props();

  let root = $state(null);

  $effect(() => {
    const handle = initScrollStack(root, {
      items,
      label,
      itemDistance,
      itemStackDistance,
      stackPosition,
      itemScale,
      baseScale,
      dimAmount,
      blurAmount,
      tiltAmount,
      rotationAmount,
      holdDistance,
      smoothScroll,
      snap,
      windowScroll,
    });
    return () => handle.destroy();
  });
</script>

<section bind:this={root} class="v-scroll" aria-label={label}></section>
