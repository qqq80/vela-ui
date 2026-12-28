// Shared preview bridge — theme + reduced-motion wiring for every demo page.
(function () {
  var params = new URLSearchParams(location.search);
  var theme = params.get('theme');
  var motion = params.get('motion');

  function apply() {
    if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
    if (motion === 'reduce') document.documentElement.dataset.motion = 'reduce';
    if (motion === 'auto') delete document.documentElement.dataset.motion;
  }

  apply();

  window.addEventListener('message', function (event) {
    var data = event.data || {};
    if (data.type === 'vela:theme') {
      theme = data.theme;
      apply();
    }
    if (data.type === 'vela:motion') {
      motion = data.motion;
      apply();
    }
    if (data.type === 'vela:vars' && data.vars) {
      Object.keys(data.vars).forEach(function (name) {
        if (/^--v-[\w-]+$/.test(name)) document.documentElement.style.setProperty(name, String(data.vars[name]));
      });
    }
  });
})();
