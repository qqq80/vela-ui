<script>
  import { initFlyingPosters } from './flying-posters.js';
  import './flying-posters.css';

  let {
    items = [],
    planeWidth = 320,
    planeHeight = 320,
    distortion = 3,
    scrollEase = 0.01,
    cameraFov = 45,
    cameraZ = 20,
    gap = undefined,
    columns = 1,
    columnGap = 40,
    alternate = true,
    radius = 0,
    rotation = 180,
    axis = 'vertical',
    speed = 0,
    lean = 0,
    fade = 0,
    shading = 0,
    wheel = true,
    drag = true,
    pageScroll = 0,
    label = '飞行海报',
    onItemClick = null,
  } = $props();

  let root = $state(null);

  $effect(() => {
    const handle = initFlyingPosters(root, {
      items,
      planeWidth,
      planeHeight,
      distortion,
      scrollEase,
      cameraFov,
      cameraZ,
      gap,
      columns,
      columnGap,
      alternate,
      radius,
      rotation,
      axis,
      speed,
      lean,
      fade,
      shading,
      wheel,
      drag,
      pageScroll,
      label,
      onItemClick,
    });
    return () => handle.destroy();
  });
</script>

<div bind:this={root} class="v-posters"></div>
