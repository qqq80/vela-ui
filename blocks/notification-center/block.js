// Vela UI · block: notification-center
// Progressive enhancement only — markup and styles stay usable without this script.
(function () {
  function tokenMs(name, fallback) {
    var raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    var n = parseFloat(raw);
    if (!isFinite(n)) return fallback;
    return raw.slice(-2) === 'ms' ? n : n * 1000;
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-block="notification-center"]'), function (root) {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var toasts = root.querySelector('[data-nc-toasts]');
    var count = root.querySelector('[data-nc-count]');
    var items = Array.prototype.slice.call(root.querySelectorAll('[data-nc-item]'));

    function push(title, desc, variant) {
      if (!toasts) return;
      while (toasts.children.length >= 3) toasts.firstElementChild.remove();
      var node = document.createElement('div');
      node.className = 'v-toast' + (reduce.matches ? '' : ' is-entering');
      node.dataset.variant = variant || 'success';
      node.setAttribute('role', variant === 'error' ? 'alert' : 'status');
      node.innerHTML =
        '<span class="v-toast__dot" aria-hidden="true"></span>' +
        '<div class="v-toast__text"><p class="v-toast__title"></p><p class="v-toast__desc"></p></div>' +
        '<button class="v-toast__close" type="button" aria-label="关闭通知">×</button>' +
        '<span class="v-toast__timer" aria-hidden="true"></span>';
      node.querySelector('.v-toast__title').textContent = title;
      node.querySelector('.v-toast__desc').textContent = desc;
      toasts.appendChild(node);
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { node.classList.remove('is-entering'); });
      });
      function dismiss() {
        if (node.classList.contains('is-leaving')) return;
        node.classList.add('is-leaving');
        setTimeout(function () { node.remove(); }, reduce.matches ? 0 : tokenMs('--v-dur-2', 220) + 16);
      }
      node.querySelector('.v-toast__close').addEventListener('click', dismiss);
      setTimeout(dismiss, tokenMs('--v-dur-4', 620) * 6);
    }

    /* counts: total / unread / visible, written into the live lead text. */
    function paintCount() {
      if (!count) return;
      var total = items.length;
      var unread = items.filter(function (it) { return it.dataset.read === 'false'; }).length;
      var visible = items.filter(function (it) { return !it.hidden; }).length;
      count.textContent = '显示 ' + visible + ' / 共 ' + total + ' 条通知，' + unread + ' 条未读';
    }

    /* popover: open the filter, close on Esc / outside click, focus returns. */
    var pop = root.querySelector('.v-pop');
    if (pop) {
      var trigger = pop.querySelector('.v-pop__trigger');
      var panel = pop.querySelector('.v-pop__panel');
      trigger.addEventListener('click', function () {
        var next = !pop.classList.contains('is-open');
        pop.classList.toggle('is-open', next);
        trigger.setAttribute('aria-expanded', String(next));
        if (next) panel.focus();
      });
      panel.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          pop.classList.remove('is-open');
          trigger.setAttribute('aria-expanded', 'false');
          trigger.focus();
        }
      });
      document.addEventListener('pointerdown', function (e) {
        if (!pop.contains(e.target) && pop.classList.contains('is-open')) {
          pop.classList.remove('is-open');
          trigger.setAttribute('aria-expanded', 'false');
        }
      });

      /* check-draw filter: show/hide list items live. */
      var boxes = Array.prototype.slice.call(pop.querySelectorAll('[data-nc-cat]'));
      boxes.forEach(function (box) {
        box.addEventListener('change', function () {
          var cat = box.dataset.ncCat;
          items.forEach(function (it) {
            if (it.dataset.cat === cat) it.hidden = !box.checked;
            var li = it.parentElement;
            if (li && li.tagName === 'LI') li.hidden = it.hidden;
          });
          paintCount();
        });
      });
    }

    /* banner: dismiss collapses height + opacity, then aria-hidden. */
    var banner = root.querySelector('.v-banner');
    if (banner) {
      banner.addEventListener('click', function (e) {
        if (e.target.closest('[data-nc-dismiss]')) {
          banner.dataset.open = 'false';
          banner.setAttribute('aria-hidden', 'true');
        }
      });
    }

    /* per-item mark as read. */
    items.forEach(function (item) {
      var mark = item.querySelector('.vb-notification-center__mark');
      if (!mark) return;
      mark.addEventListener('click', function () {
        item.dataset.read = 'true';
        mark.hidden = true;
        paintCount();
      });
    });

    /* mark all as read + toast. */
    if (root.querySelector('[data-nc-readall]')) {
      root.querySelector('[data-nc-readall]').addEventListener('click', function () {
        items.forEach(function (item) {
          item.dataset.read = 'true';
          var mark = item.querySelector('.vb-notification-center__mark');
          if (mark) mark.hidden = true;
        });
        paintCount();
        push('全部已读', '5 条通知已标记为已读', 'success');
      });
    }

    /* send a test notification through the toast stack. */
    if (root.querySelector('[data-nc-test]')) {
      root.querySelector('[data-nc-test]').addEventListener('click', function () {
        push('测试通知', '如果你能看到这条通知，说明推送链路正常', 'info');
      });
    }

    paintCount();
  });
})();
