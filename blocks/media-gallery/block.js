// Vela UI · block: media-gallery
// Progressive enhancement only — markup and styles stay usable without this script.
(function () {
  Array.prototype.forEach.call(document.querySelectorAll('[data-block="media-gallery"]'), function (root) {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var status = root.querySelector('[data-mg-status]');

    /* lightbox: native <dialog> keeps focus trapped; Esc / backdrop / button close. */
    root.querySelectorAll('[data-mg-open]').forEach(function (btn) {
      var dialog = document.getElementById(btn.getAttribute('data-mg-open'));
      if (!dialog) return;
      btn.addEventListener('click', function () { dialog.showModal(); });
      dialog.addEventListener('click', function (e) {
        if (e.target === dialog) dialog.close();
      });
      dialog.querySelectorAll('.v-lb__close').forEach(function (close) {
        close.addEventListener('click', function () { dialog.close(); });
      });
    });

    /* tilt-card: pointer perspective, disabled under reduced motion. */
    root.querySelectorAll('.v-tilt').forEach(function (tilt) {
      var inner = tilt.querySelector('.v-tilt__inner');
      function reset() {
        tilt.classList.remove('is-active');
        inner.style.setProperty('--rx', '0deg');
        inner.style.setProperty('--ry', '0deg');
      }
      tilt.addEventListener('pointermove', function (e) {
        if (reduce.matches) return;
        var box = inner.getBoundingClientRect();
        var nx = (e.clientX - box.left) / box.width - 0.5;
        var ny = (e.clientY - box.top) / box.height - 0.5;
        tilt.classList.add('is-active');
        inner.style.setProperty('--ry', (nx * 16).toFixed(2) + 'deg');
        inner.style.setProperty('--rx', (-ny * 12).toFixed(2) + 'deg');
        inner.style.setProperty('--gx', e.clientX - box.left + 'px');
        inner.style.setProperty('--gy', e.clientY - box.top + 'px');
      });
      tilt.addEventListener('pointerleave', reset);
    });

    /* stack-cards: fan out the deck on toggle. */
    var stack = root.querySelector('.v-stack');
    if (stack) {
      var toggle = stack.querySelector('.v-stack__toggle');
      toggle.addEventListener('click', function () {
        var next = stack.dataset.open !== 'true';
        stack.dataset.open = String(next);
        toggle.setAttribute('aria-expanded', String(next));
        toggle.textContent = next ? '收起合辑' : '展开合辑';
      });
    }

    /* copy-button: clipboard + drawn check, auto fallback. */
    function tokenMs(name, fallback) {
      var raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
      var n = parseFloat(raw);
      if (!isFinite(n)) return fallback;
      return raw.slice(-2) === 'ms' ? n : n * 1000;
    }
    root.querySelectorAll('.v-copy').forEach(function (btn) {
      var label = btn.querySelector('.v-copy__label');
      var live = btn.querySelector('.v-copy__live');
      var timer;
      btn.addEventListener('click', function () {
        var text = btn.dataset.value || '';
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).catch(function () {});
        }
        btn.dataset.copied = 'true';
        label.textContent = '已复制';
        live.textContent = '已复制 ' + text;
        clearTimeout(timer);
        timer = setTimeout(function () {
          btn.dataset.copied = 'false';
          label.textContent = '复制安装命令';
          live.textContent = '';
        }, tokenMs('--v-dur-4', 620) * 3);
      });
    });

    /* context-menu: right-click / menu key, arrows navigate, Esc closes. */
    var stage = root.querySelector('.v-ctx');
    if (stage) {
      var menu = stage.querySelector('.v-ctx__menu');
      var ctxItems = Array.prototype.slice.call(stage.querySelectorAll('.v-ctx__item'));
      function openAt(x, y) {
        var maxX = Math.max(0, stage.clientWidth - menu.offsetWidth);
        var maxY = Math.max(0, stage.clientHeight - menu.offsetHeight);
        stage.style.setProperty('--cx', Math.max(0, Math.min(x, maxX)) + 'px');
        stage.style.setProperty('--cy', Math.max(0, Math.min(y, maxY)) + 'px');
        stage.classList.add('is-open');
        ctxItems[0].focus();
      }
      function closeCtx() { stage.classList.remove('is-open'); }
      stage.addEventListener('contextmenu', function (e) {
        e.preventDefault();
        var rect = stage.getBoundingClientRect();
        openAt(e.clientX - rect.left, e.clientY - rect.top);
      });
      stage.addEventListener('keydown', function (e) {
        var open = stage.classList.contains('is-open');
        if (!open) {
          if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
            e.preventDefault();
            openAt((stage.clientWidth - menu.offsetWidth) / 2, (stage.clientHeight - menu.offsetHeight) / 2);
          }
          return;
        }
        var i = ctxItems.indexOf(document.activeElement);
        if (e.key === 'Escape') { closeCtx(); stage.focus(); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); ctxItems[(i + 1 + ctxItems.length) % ctxItems.length].focus(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); ctxItems[(i - 1 + ctxItems.length) % ctxItems.length].focus(); }
        else if (e.key === 'Home') { e.preventDefault(); ctxItems[0].focus(); }
        else if (e.key === 'End') { e.preventDefault(); ctxItems[ctxItems.length - 1].focus(); }
        else if (e.key === 'Tab') closeCtx();
      });
      document.addEventListener('pointerdown', function (e) {
        if (!stage.contains(e.target)) closeCtx();
      });
      ctxItems.forEach(function (item) {
        item.addEventListener('click', function () {
          if (status) status.textContent = '已选择：' + item.dataset.label;
          closeCtx();
          stage.focus();
        });
      });
    }
  });
})();
