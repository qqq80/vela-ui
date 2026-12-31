// Vela UI · block: pricing-card
// Progressive enhancement only — markup and styles stay usable without this script.
(function () {
  var roots = document.querySelectorAll('[data-block="pricing-card"]');
  Array.prototype.forEach.call(roots, function (root) {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

    /* Billing switch: swap amount / period / note from data-monthly / data-annual. */
    var toggle = root.querySelector('[data-billing-toggle]');
    if (toggle) {
      var sync = function () {
        var mode = toggle.checked ? 'annual' : 'monthly';
        root.querySelectorAll('[data-monthly][data-annual]').forEach(function (node) {
          var next = node.getAttribute('data-' + mode);
          if (next !== null && node.textContent !== next) node.textContent = next;
        });
      };
      toggle.addEventListener('change', sync);
      sync();
    }

    /* glow-card: feed pointer coordinates into --mx / --my. */
    root.querySelectorAll('.v-glow').forEach(function (card) {
      card.addEventListener('pointermove', function (event) {
        if (reduce.matches) return;
        var box = card.getBoundingClientRect();
        card.style.setProperty('--mx', event.clientX - box.left + 'px');
        card.style.setProperty('--my', event.clientY - box.top + 'px');
      });
      card.addEventListener('pointerleave', function () {
        card.style.setProperty('--mx', '50%');
        card.style.setProperty('--my', '0%');
      });
    });

    /* ripple-button: spawn a wave at the pointer, remove it when the animation ends. */
    root.querySelectorAll('.v-ripple').forEach(function (btn) {
      btn.addEventListener('click', function (event) {
        if (reduce.matches) return;
        var rect = btn.getBoundingClientRect();
        var wave = document.createElement('span');
        wave.className = 'v-ripple__wave';
        wave.setAttribute('aria-hidden', 'true');
        wave.style.setProperty('--x', (event.detail === 0 ? rect.width / 2 : event.clientX - rect.left) + 'px');
        wave.style.setProperty('--y', (event.detail === 0 ? rect.height / 2 : event.clientY - rect.top) + 'px');
        btn.appendChild(wave);
        wave.addEventListener('animationend', function () {
          wave.remove();
        });
      });
    });
  });
})();
