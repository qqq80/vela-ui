// Vela UI · block: settings-panel — progressive enhancement.
(function () {
  function tokenMs(n, f) {
    var r = getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    var v = parseFloat(r);
    return isFinite(v) ? (r.slice(-2) === 'ms' ? v : v * 1000) : f;
  }
  var root = document.querySelector('[data-block="settings-panel"]');
  if (!root) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var toasts = root.querySelector('[data-sp-toasts]');

  function push(title, desc, variant) {
    if (!toasts) return;
    while (toasts.children.length >= 3) toasts.firstElementChild.remove();
    var node = document.createElement('div');
    node.className = 'v-toast';
    node.dataset.variant = variant;
    node.setAttribute('role', variant === 'error' ? 'alert' : 'status');
    node.innerHTML = '<span class="v-toast__dot"></span><div class="v-toast__text"><p class="v-toast__title"></p><p class="v-toast__desc"></p></div><button class="v-toast__close">×</button>';
    node.querySelector('.v-toast__title').textContent = title;
    node.querySelector('.v-toast__desc').textContent = desc;
    toasts.appendChild(node);
    setTimeout(function () { drop(node); }, tokenMs('--v-dur-4', 620) * 6);
  }
  function drop(node) {
    if (node.classList.contains('is-leaving')) return;
    node.classList.add('is-leaving');
    setTimeout(function () { node.remove(); }, reduce.matches ? 0 : tokenMs('--v-dur-2', 220) + 16);
  }
  if (toasts) toasts.addEventListener('click', function (e) {
    var b = e.target.closest('.v-toast__close');
    if (b) drop(b.parentElement);
  });

  function pilof(btns, pill, apply) {
    var idx = 0;
    var attr = btns[0].getAttribute('role') === 'tab' ? 'aria-selected' : 'aria-checked';
    function place() {
      pill.style.setProperty('--x', btns[idx].offsetLeft + 'px');
      pill.style.setProperty('--w', btns[idx].offsetWidth + 'px');
    }
    function select(i, focus) {
      idx = i;
      btns.forEach(function (b, k) {
        b.setAttribute(attr, String(k === i));
        b.tabIndex = k === i ? 0 : -1;
      });
      place();
      if (apply) apply(i);
      if (focus) btns[i].focus();
    }
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { select(i, false); });
      b.addEventListener('keydown', function (e) {
        var m = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        var n = m ? (idx + m + btns.length) % btns.length : e.key === 'Home' ? 0 : e.key === 'End' ? btns.length - 1 : null;
        if (n !== null) { e.preventDefault(); select(n, true); }
      });
    });
    return { select: select, place: place };
  }

  var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
  if (tabs.length) {
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
    pilof(tabs, root.querySelector('.v-tabs__pill'), function (i) {
      panels.forEach(function (p, k) { p.hidden = k !== i; p.classList.toggle('is-active', k === i); });
    }).select(0, false);
  }
  var segs = Array.prototype.slice.call(root.querySelectorAll('.v-seg__btn'));
  if (segs.length) pilof(segs, root.querySelector('.v-seg__pill'), null).select(0, false);

  var form = root.querySelector('[data-sp-email]');
  if (form) {
    var box = form.querySelector('.v-field__box');
    var input = form.querySelector('.v-field__input');
    var hint = form.querySelector('.v-field__hint');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = input.value.trim();
      box.classList.remove('is-shaking');
      if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
        form.dataset.state = 'success';
        hint.textContent = '邮箱可用：' + v;
      } else {
        form.dataset.state = 'error';
        hint.textContent = v ? '格式不太对，检查 @ 与域名' : '请先填写备份邮箱';
        void box.offsetWidth;
        box.classList.add('is-shaking');
      }
    });
  }

  var modal = root.querySelector('[data-sp-modal]');
  var danger = root.querySelector('[data-sp-danger]');
  if (modal && danger) {
    function closeModal() {
      modal.classList.remove('is-open');
      document.removeEventListener('keydown', onKey);
      setTimeout(function () { modal.hidden = true; }, tokenMs('--v-dur-3', 380) + 16);
      danger.focus();
    }
    function onKey(e) { if (e.key === 'Escape') closeModal(); }
    danger.addEventListener('click', function () {
      modal.hidden = false;
      requestAnimationFrame(function () { modal.classList.add('is-open'); });
      var f = modal.querySelector('button');
      if (f) f.focus();
      document.addEventListener('keydown', onKey);
    });
    modal.addEventListener('click', function (e) { if (e.target.hasAttribute('data-sp-close')) closeModal(); });
    var c = modal.querySelector('[data-sp-confirm]');
    if (c) c.addEventListener('click', function () { closeModal(); push('本地数据已清空', '演示状态已重置', 'error'); });
  }

  var save = root.querySelector('[data-sp-save]');
  if (save) save.addEventListener('click', function () { push('设置已保存', '改动已写入本地状态', 'success'); });
})();
