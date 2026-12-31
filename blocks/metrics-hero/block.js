// Vela UI · block: metrics-hero
// Progressive enhancement only — markup and styles stay usable without this script.
(function () {
  var roots = document.querySelectorAll('[data-block="metrics-hero"]');
  Array.prototype.forEach.call(roots, function (root) {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

    /* count-up: ease from 0 to the target, duration derived from --v-dur-3. */
    root.querySelectorAll('[data-metrics-count]').forEach(function (node) {
      var target = Number(node.getAttribute('data-metrics-count')) || 0;
      var value = node.querySelector('.v-count__value') || node;
      if (reduce.matches) {
        node.dataset.done = 'true';
        return;
      }
      var raw = getComputedStyle(node).getPropertyValue('--v-dur-3').trim();
      var duration = Math.max((parseFloat(raw) || 380) * 2, 1);
      var t0 = performance.now();
      node.dataset.done = 'false';
      (function tick() {
        var t = Math.min(Math.max((performance.now() - t0) / duration, 0), 1);
        value.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
        if (t < 1) {
          requestAnimationFrame(tick);
        } else {
          value.textContent = String(target);
          node.dataset.done = 'true';
        }
      })();
    });

    /* digit-roll: one odometer column per digit; JS writes --d, CSS owns the roll. */
    var host = root.querySelector('[data-metrics-digits]');
    if (!host) return;
    var count = Number(host.getAttribute('data-metrics-digits')) || 0;
    var strips = [];

    function build() {
      var text = String(count);
      host.textContent = '';
      strips = [];
      for (var i = 0; i < text.length; i++) {
        var col = document.createElement('span');
        col.className = 'v-digits__col';
        col.setAttribute('aria-hidden', 'true');
        var strip = document.createElement('span');
        strip.className = 'v-digits__strip';
        for (var d = 0; d < 10; d++) {
          var cell = document.createElement('span');
          cell.textContent = String(d);
          strip.appendChild(cell);
        }
        col.appendChild(strip);
        host.appendChild(col);
        strips.push(strip);
      }
      var unit = document.createElement('span');
      unit.className = 'v-digits__unit';
      unit.textContent = '人';
      host.appendChild(unit);
    }

    function paint() {
      var digits = String(count).split('');
      if (digits.length !== strips.length) build();
      digits.forEach(function (ch, i) { strips[i].style.setProperty('--d', ch); });
      host.setAttribute('aria-label', '实时在线 ' + count + ' 人');
    }

    build();
    if (reduce.matches) {
      paint();
    } else {
      strips.forEach(function (strip) { strip.style.setProperty('--d', '0'); });
      requestAnimationFrame(function () {
        requestAnimationFrame(paint);
      });
    }

    var bump = root.querySelector('[data-metrics-bump]');
    if (bump) {
      bump.addEventListener('click', function () {
        count += 137;
        paint();
      });
    }

    /* spotlight-card: feed pointer coordinates into --mx / --my. */
    root.querySelectorAll('.v-spot').forEach(function (card) {
      card.addEventListener('pointermove', function (event) {
        if (reduce.matches) return;
        var box = card.getBoundingClientRect();
        card.style.setProperty('--mx', event.clientX - box.left + 'px');
        card.style.setProperty('--my', event.clientY - box.top + 'px');
      });
    });
  });
})();
