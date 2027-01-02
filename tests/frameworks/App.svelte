<script>
  import ShimmerButton from '../../registry/shimmer-button/shimmer-button.svelte';
  import Dock from '../../registry/dock/dock.svelte';
  import FileDrop from '../../registry/file-drop/file-drop.svelte';
  import ScrollProgress from '../../registry/scroll-progress/scroll-progress.svelte';
  import BlurText from '../../registry/blur-text/blur-text.svelte';
  import AnimatedList from '../../registry/animated-list/animated-list.svelte';
  import BentoGrid from '../../registry/bento-grid/bento-grid.svelte';
  import SheetBottom from '../../registry/sheet-bottom/sheet-bottom.svelte';
  import OrbitingCircles from '../../registry/orbiting-circles/orbiting-circles.svelte';
  import Meteors from '../../registry/meteors/meteors.svelte';
  import TextField from '../../registry/text-field/text-field.svelte';
  import SliderRange from '../../registry/slider-range/slider-range.svelte';
  import PaginationBar from '../../registry/pagination-bar/pagination-bar.svelte';
  import BreadcrumbTrail from '../../registry/breadcrumb-trail/breadcrumb-trail.svelte';
  import StepperFlow from '../../registry/stepper-flow/stepper-flow.svelte';
  import SkeletonLoader from '../../registry/skeleton-loader/skeleton-loader.svelte';
  import ProgressMeter from '../../registry/progress-meter/progress-meter.svelte';
  import AvatarStack from '../../registry/avatar-stack/avatar-stack.svelte';
  import TimelineRail from '../../registry/timeline-rail/timeline-rail.svelte';
  import LoadingButton from '../../registry/loading-button/loading-button.svelte';
  import ToggleSwitch from '../../registry/toggle-switch/toggle-switch.svelte';
  import CheckDraw from '../../registry/check-draw/check-draw.svelte';
  import InputFeedback from '../../registry/input-feedback/input-feedback.svelte';
  import TabsSlide from '../../registry/tabs-slide/tabs-slide.svelte';
  import TextReveal from '../../registry/text-reveal/text-reveal.svelte';
  import ShimmerText from '../../registry/shimmer-text/shimmer-text.svelte';
  import DigitRoll from '../../registry/digit-roll/digit-roll.svelte';
  import ModalScale from '../../registry/modal-scale/modal-scale.svelte';
  import ToastStack from '../../registry/toast-stack/toast-stack.svelte';
  import AccordionMorph from '../../registry/accordion-morph/accordion-morph.svelte';
  import AuroraBackground from '../../registry/aurora-bg/aurora-bg.svelte';
  import SpotlightCard from '../../registry/spotlight-card/spotlight-card.svelte';
  import TiltCard from '../../registry/tilt-card/tilt-card.svelte';
  import ThemeToggle from '../../registry/theme-toggle/theme-toggle.svelte';
  import RippleButton from '../../registry/ripple-button/ripple-button.svelte';
  import MagneticButton from '../../registry/magnetic-button/magnetic-button.svelte';
  import CopyButton from '../../registry/copy-button/copy-button.svelte';
  import Typewriter from '../../registry/typewriter/typewriter.svelte';
  import TextScramble from '../../registry/text-scramble/text-scramble.svelte';
  import WordRotate from '../../registry/word-rotate/word-rotate.svelte';
  import Marquee from '../../registry/marquee/marquee.svelte';
  import Tooltip from '../../registry/tooltip/tooltip.svelte';
  import DropdownMenu from '../../registry/dropdown-menu/dropdown-menu.svelte';
  import DrawerSheet from '../../registry/drawer-sheet/drawer-sheet.svelte';
  import GlowCard from '../../registry/glow-card/glow-card.svelte';
  import BorderBeam from '../../registry/border-beam/border-beam.svelte';
  import FlipCard from '../../registry/flip-card/flip-card.svelte';
  import LikeButton from '../../registry/like-button/like-button.svelte';
  import RatingStars from '../../registry/rating-stars/rating-stars.svelte';
  import SegmentedControl from '../../registry/segmented-control/segmented-control.svelte';
  import PinInput from '../../registry/pin-input/pin-input.svelte';
  import GradientText from '../../registry/gradient-text/gradient-text.svelte';
  import CountUp from '../../registry/count-up/count-up.svelte';
  import SplitText from '../../registry/split-text/split-text.svelte';
  import HighlightMarker from '../../registry/highlight-marker/highlight-marker.svelte';
  import Popover from '../../registry/popover/popover.svelte';
  import ContextMenu from '../../registry/context-menu/context-menu.svelte';
  import Lightbox from '../../registry/lightbox/lightbox.svelte';
  import Banner from '../../registry/banner/banner.svelte';
  import EmptyState from '../../registry/empty-state/empty-state.svelte';
  import NumberStepper from '../../registry/number-stepper/number-stepper.svelte';
  import GlassCard from '../../registry/glass-card/glass-card.svelte';
  import StackCards from '../../registry/stack-cards/stack-cards.svelte';
import TiltGallery from '../../registry/tilt-gallery/tilt-gallery.svelte';
import ScrollStack from '../../registry/scroll-stack/scroll-stack.svelte';
import DepthCarousel from '../../registry/depth-carousel/depth-carousel.svelte';
import FlyingPosters from '../../registry/flying-posters/flying-posters.svelte';
import MorphSlider from '../../registry/morph-slider/morph-slider.svelte';
import CircularGallery from '../../registry/circular-gallery/circular-gallery.svelte';
import SelectField from '../../registry/select-field/select-field.svelte';
import ChoiceGroup from '../../registry/choice-group/choice-group.svelte';
import TextareaField from '../../registry/textarea-field/textarea-field.svelte';
import ConfirmDialog from '../../registry/confirm-dialog/confirm-dialog.svelte';
import Badge from '../../registry/badge/badge.svelte';
import DataTable from '../../registry/data-table/data-table.svelte';
import DatePicker from '../../registry/date-picker/date-picker.svelte';
import CommandPalette from '../../registry/command-palette/command-palette.svelte';
import Navbar from '../../registry/navbar/navbar.svelte';
import Sidebar from '../../registry/sidebar/sidebar.svelte';
import Spinner from '../../registry/spinner/spinner.svelte';
import Avatar from '../../registry/avatar/avatar.svelte';
import HoverCard from '../../registry/hover-card/hover-card.svelte';
import Separator from '../../registry/separator/separator.svelte';
import ScrollArea from '../../registry/scroll-area/scroll-area.svelte';
import FormField from '../../registry/form-field/form-field.svelte';
import Menubar from '../../registry/menubar/menubar.svelte';
import Tree from '../../registry/tree/tree.svelte';
import Resizable from '../../registry/resizable/resizable.svelte';

  const regionOptions = [
    { value: 'hz', label: '杭州' },
    { value: 'sh', label: '上海' },
    { value: 'sg', label: '新加坡' },
  ];
  const billingOptions = [
    { value: 'monthly', label: '按月付费' },
    { value: 'yearly', label: '按年付费' },
  ];
  const notifyOptions = [
    { value: 'email', label: '邮件摘要' },
    { value: 'inbox', label: '站内信' },
  ];
  const tableColumns = [
    { key: 'name', label: '服务', sortable: true },
    { key: 'env', label: '环境' },
    { key: 'latency', label: '延迟', sortable: true, align: 'right' },
  ];
  const tableRows = [
    { id: 'gw', name: '网关服务', env: '生产', latency: 18 },
    { id: 'bill', name: '计费服务', env: '生产', latency: 42 },
    { id: 'search', name: '搜索索引', env: '预发', latency: 31 },
  ];
  const commandItems = [
    { id: 'dash', group: '导航', label: '打开仪表盘', hint: '查看流量', keywords: 'dashboard' },
    { id: 'new', group: '操作', label: '新建项目', hint: '从模板开始', keywords: 'create' },
    { id: 'deploy', group: '操作', label: '部署到生产', hint: '发布当前版本', keywords: 'release deploy' },
    { id: 'theme', group: '设置', label: '切换主题', hint: '深色 / 浅色', keywords: 'theme' },
  ];
  const navLinks = [
    { label: '概览', href: '#overview', active: true },
    { label: '组件', href: '#components' },
    { label: '模板', href: '#templates' },
  ];
  const sideSections = [
    { title: '工作台', items: [{ label: '概览', href: '#overview', active: true }, { label: '部署记录', href: '#deploys', badge: 3 }] },
    { title: '设置', items: [{ label: '账单与配额', href: '#billing' }] },
  ];
  const scrollItems = ['构建开始', '拉取镜像', '重建静态资源', '上传 CDN 产物', '预热边缘节点', '健康检查通过', '切换流量', '清理缓存', '部署完成', '收到新的发布请求'];
  const barMenus = [
    { label: '文件', items: [{ label: '新建项目', shortcut: '⌘N' }, { label: '打开最近', shortcut: '⌘O' }] },
    { label: '编辑', items: [{ label: '复制链接', shortcut: '⌘C' }, { label: '重命名', shortcut: 'F2' }] },
    { label: '视图', items: [{ label: '切换侧栏', shortcut: '⌘B' }] },
  ];
  const treeItems = [
    { id: 'src', label: 'src', children: [
      { id: 'components', label: 'components', children: [
        { id: 'button', label: 'button.jsx' },
        { id: 'select', label: 'select-field.jsx' },
      ] },
      { id: 'styles', label: 'styles', children: [{ id: 'tokens', label: 'tokens.css' }] },
    ] },
    { id: 'package', label: 'package.json' },
  ];
  let checked = $state(false);
  let cmdOpen = $state(false);
  let cmdPicked = $state('');
  let navAction = $state(0);
  let confirmOpen = $state(false);
  let modal = $state(false);
  let count = $state(12);
  let toasts = $state();
  let theme = $state(false);
  let drawer = $state(false);
  let liked = $state(false);
  let rating = $state(3);
  let seg = $state('列表');
  let pinCode = $state('');
  let dismissed = $state(false);
  const thumbSrc =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='30'%3E%3Crect width='40' height='30' fill='%238b7bff'/%3E%3C/svg%3E";
const motionItems = [
  { src: thumbSrc, title: '一' },
  { src: thumbSrc, title: '二' },
  { src: thumbSrc, title: '三' },
];
const railItems = [
  { image: thumbSrc, alt: '图一' },
  { image: thumbSrc, alt: '图二' },
  { image: thumbSrc, alt: '图三' },
];
const posterItems = [
  { image: thumbSrc, alt: '海报一' },
  { image: thumbSrc, alt: '海报二' },
  { image: thumbSrc, alt: '海报三' },
];
const morphItems = [
  { image: thumbSrc, caption: '一', alt: '图一' },
  { image: thumbSrc, caption: '二', alt: '图二' },
  { image: thumbSrc, caption: '三', alt: '图三' },
];
const arcItems = [
  { image: thumbSrc, text: '一', description: '说明一', alt: '图一' },
  { image: thumbSrc, text: '二', description: '说明二', alt: '图二' },
  { image: thumbSrc, text: '三', description: '说明三', alt: '图三' },
];
const deckItems = ['<p>一</p>', '<p>二</p>', '<p>三</p>'];
  const stackItems = [
    { eyebrow: '01', title: '采集', text: '复制源码' },
    { eyebrow: '02', title: '编排', text: '只认令牌' },
  ];

  const tabs = [
    { label: '概览', content: '第一页' },
    { label: '价格', content: '第二页' },
  ];
  const items = [
    { title: '问题一', content: '回答一' },
    { title: '问题二', content: '回答二' },
  ];
  const menuItems = [
    { label: '重命名', hint: 'F2' },
    { label: '删除', danger: true },
  ];

  function pushToast() {
    toasts?.push({ variant: 'success', title: '已保存', description: 'Svelte 5 smoke' });
  }
</script>

<main>
  <section data-test="toggle">
    <ToggleSwitch label="开关" {checked} onchange={(next) => (checked = next)} />
  </section>
  <section data-test="check"><CheckDraw label="勾选" /></section>
  <section data-test="tabs"><TabsSlide {tabs} /></section>
  <section data-test="accordion"><AccordionMorph {items} /></section>
  <section data-test="input"><InputFeedback /></section>
  <section data-test="digit"><DigitRoll value={count} unit="天" /></section>
  <section data-test="modal">
    <button type="button" data-open onclick={() => (modal = true)}>open</button>
    <ModalScale open={modal} title="标题" onclose={() => (modal = false)}><p>弹窗内容</p></ModalScale>
  </section>
  <section data-test="toast">
    <button type="button" data-toast onclick={pushToast}>toast</button>
    <ToastStack bind:this={toasts} />
  </section>
  <section data-test="spot">
    <SpotlightCard eyebrow="eyebrow" title="Spotlight" linkLabel="查看">卡片正文</SpotlightCard>
  </section>
  <section data-test="tilt"><TiltCard eyebrow="eyebrow" title="Tilt">卡片正文</TiltCard></section>
  <section data-test="text"><TextReveal lines={['第一行', '第二行']} /></section>
  <section data-test="shimmer"><ShimmerText>微光标题</ShimmerText></section>
  <section data-test="aurora"><AuroraBackground><p>极光背景</p></AuroraBackground></section>
  <section data-test="theme"><ThemeToggle checked={theme} label="深色" onchange={(next) => (theme = next)} /></section>
  <section data-test="ripple"><RippleButton>落盘</RippleButton></section>
  <section data-test="magnet"><MagneticButton>磁吸</MagneticButton></section>
  <section data-test="copy"><CopyButton value="vela-ui" /></section>
  <section data-test="type"><Typewriter text="令牌" speed={40} /></section>
  <section data-test="scramble"><TextScramble text="解码" /></section>
  <section data-test="rotate"><WordRotate words={['发布', '迭代']} /></section>
  <section data-test="marquee"><Marquee items={['甲', '乙']} /></section>
  <section data-test="tip"><Tooltip content="提示" label="触发" /></section>
  <section data-test="menu"><DropdownMenu items={menuItems} label="菜单" /></section>
  <section data-test="drawer">
    <button type="button" data-open onclick={() => (drawer = true)}>drawer</button>
    <DrawerSheet open={drawer} title="抽屉" onclose={() => (drawer = false)}><p>抽屉内容</p></DrawerSheet>
  </section>
  <section data-test="glow"><GlowCard eyebrow="eyebrow" title="Glow">卡片正文</GlowCard></section>
  <section data-test="beam"><BorderBeam eyebrow="eyebrow" title="Beam">卡片正文</BorderBeam></section>
  <section data-test="flip"><FlipCard eyebrow="eyebrow" title="Flip" backTitle="背面" back="说明">卡片正文</FlipCard></section>
  <section data-test="like"><LikeButton count={10} label="喜欢" liked={liked} onchange={(next) => (liked = next)} /></section>
  <section data-test="stars"><RatingStars value={rating} defaultValue={3} label="评分" onchange={(n) => (rating = n)} /></section>
  <section data-test="seg"><SegmentedControl options={['列表', '网格']} value={seg} label="视图" onchange={(v) => (seg = v)} /></section>
  <section data-test="pin"><PinInput length={4} label="验证码" oncomplete={(code) => (pinCode = code)} /></section>
  <section data-test="grad"><GradientText as="h2">渐变标题</GradientText></section>
  <section data-test="count"><CountUp value={42} suffix="天" /></section>
  <section data-test="split"><SplitText text="令牌" by="char" /></section>
  <section data-test="mark"><HighlightMarker tone="accent2">高亮</HighlightMarker></section>
  <section data-test="pop"><Popover label="面板"><p>面板内容</p></Popover></section>
  <section data-test="ctx"><ContextMenu items={menuItems} label="右键菜单"><span>区域</span></ContextMenu></section>
  <section data-test="lb"><Lightbox src={thumbSrc} alt="预览图" caption="示例" /></section>
  <section data-test="banner"><Banner variant="success" ondismiss={() => (dismissed = true)}>已发布</Banner></section>
  <section data-test="empty"><EmptyState title="还没有项目" description="新建一个项目，它会出现在这里。" action="新建项目" onaction={() => {}} /></section>
  <section data-test="glass"><GlassCard eyebrow="eyebrow" title="Glass">卡片正文</GlassCard></section>
  <section data-test="stack"><StackCards items={stackItems} /></section>
  <section data-test="gallery"><TiltGallery items={motionItems} title="相册" /></section>
  <section data-test="deck"><ScrollStack items={deckItems} /></section>
  <section data-test="rail"><DepthCarousel items={railItems} /></section>
  <section data-test="posters"><FlyingPosters items={posterItems} /></section>
  <section data-test="morph"><MorphSlider items={morphItems} /></section>
  <section data-test="arc"><CircularGallery items={arcItems} /></section>

  <section data-test="field"><TextField label="姓名" defaultValue="林知夏" hint="支持中文" /></section>
  <section data-test="numstep"><NumberStepper label="数量" min={0} max={5} defaultValue={3} onchange={() => {}} /></section>
  <section data-test="range"><SliderRange label="音量" defaultValue={64} /></section>
  <section data-test="pager"><PaginationBar total={8} defaultValue={1} /></section>
  <section data-test="crumbs"><BreadcrumbTrail items={[{ label: '首页', href: '#' }, { label: '组件', href: '#' }, { label: '导航' }]} /></section>
  <section data-test="stepper"><StepperFlow steps={[{ label: '选择套餐' }, { label: '填写资料' }, { label: '确认支付' }]} current={1} /></section>
  <section data-test="skel"><SkeletonLoader lines={3} avatar /></section>
  <section data-test="progress"><ProgressMeter value={60} label="进度" /></section>
  <section data-test="avatars"><AvatarStack items={['林知夏', '周予安', '陈默', '苏禾', '林一']} max={4} /></section>
  <section data-test="timeline"><TimelineRail items={[{ time: '09:12', title: '提交' }, { time: '10:40', title: '评审', current: true }]} /></section>
  <section data-test="loadbtn"><LoadingButton>提交</LoadingButton></section>

  <section data-test="shbtn"><ShimmerButton>立即体验</ShimmerButton></section>
  <section data-test="dock"><Dock items={[{ label: '主页', icon: '⌂' }, { label: '组件', icon: '▦' }, { label: '设置', icon: '⚙' }]} /></section>
  <section data-test="fdrop"><FileDrop /></section>
  <section data-test="sprog"><ScrollProgress /></section>
  <section data-test="btext"><BlurText text="雾化入场" /></section>
  <section data-test="alist"><AnimatedList items={[{ name: '林知夏', message: '基线全绿', time: '刚刚' }, { name: '周予安', message: '收到', time: '2 分钟前' }]} /></section>
  <section data-test="bento"><BentoGrid items={[{ title: '布局', text: '跨度变体', span: 'wide' }, { title: 'MIT' }]} /></section>
  <section data-test="sheet"><SheetBottom open={false} title="发布设置">正文内容</SheetBottom></section>
  <section data-test="orbit"><OrbitingCircles items={[{ label: 'r', icon: 'R' }, { label: 'v', icon: 'V' }]}>中心</OrbitingCircles></section>
  <section data-test="meteor"><Meteors count={3} /></section>
  <section data-test="select"><SelectField label="部署区域" options={regionOptions} defaultValue="hz" onchange={() => {}} /></section>
  <section data-test="choice">
    <ChoiceGroup legend="计费周期" name="billing" type="radio" options={billingOptions} defaultValue="monthly" onchange={() => {}} />
    <ChoiceGroup legend="通知渠道" name="notify" type="checkbox" options={notifyOptions} defaultValue={['email']} onchange={() => {}} />
  </section>
  <section data-test="textarea"><TextareaField label="发布说明" defaultValue="初始版本" maxLength={40} hint="支持 Markdown" onchange={() => {}} /></section>
  <section data-test="confirm">
    <button type="button" data-test="confirm-open" onclick={() => (confirmOpen = true)}>打开确认框</button>
    <ConfirmDialog open={confirmOpen} title="删除项目" description="删除后无法恢复。" danger onconfirm={() => (confirmOpen = false)} oncancel={() => (confirmOpen = false)} />
  </section>
  <section data-test="badge"><Badge tone="success" dot>已通过</Badge></section>
  <section data-test="table"><DataTable columns={tableColumns} rows={tableRows} selectable onsort={() => {}} onselect={() => {}} /></section>
  <section data-test="date"><DatePicker label="发布日期" defaultValue="2027-01-15" onchange={() => {}} /></section>
  <section data-test="command">
    <button type="button" data-test="cmd-open" onclick={() => (cmdOpen = true)}>打开命令面板</button>
    <output data-test="cmd-picked">{cmdPicked}</output>
    <CommandPalette open={cmdOpen} items={commandItems} onclose={() => (cmdOpen = false)} onselect={(item) => (cmdPicked = item.label)} />
  </section>
  <section data-test="navbar"><Navbar brand="Vela" links={navLinks} actionLabel="开始使用" onaction={() => (navAction += 1)} /><output data-test="nav-action">{navAction}</output></section>
  <section data-test="sidebar"><Sidebar title="Vela 控制台" sections={sideSections} ontoggle={() => {}} /></section>
  <section data-test="spinner"><Spinner size="sm" /><Spinner size="lg" label="正在部署" /></section>
  <section data-test="avatar">
    <Avatar name="林晓" size="md" status="online" />
    <Avatar src={thumbSrc} alt="图片头像" size="lg" />
    <Avatar src="data:image/png;base64,AAAA" name="断图" size="sm" />
  </section>
  <section data-test="hover"><HoverCard label="发布策略" title="发布窗口" description="每周二、周四 14:00–16:00 可发布。" meta="更新于 2 小时前" /></section>
  <section data-test="sep"><Separator label="或" /><Separator /><Separator orientation="vertical" /></section>
  <section data-test="scroll"><ScrollArea items={scrollItems} label="日志列表" /></section>
  <section data-test="field2">
    <FormField label="项目名称" hint="用于子域名" required onchange={() => {}} />
    <FormField label="仓库地址" error="请填写合法地址" defaultValue="git@code.vela.dev" />
  </section>
  <section data-test="menubar"><Menubar menus={barMenus} onselect={() => {}} /></section>
  <section data-test="tree"><Tree items={treeItems} defaultExpanded={['src']} defaultSelected="src" onselect={() => {}} /></section>
  <section data-test="resize"><Resizable startLabel="文件" startHint="src/components" endLabel="预览" endHint="number-stepper.jsx" defaultSize={50} min={20} max={80} onresize={() => {}} /></section>
</main>
