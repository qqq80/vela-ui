/* Vela UI docs runtime — no dependencies, works from file:// too. */
(function () {
  var ROOT = window.VELA_ROOT || './';
  var INDEX = window.VELA_INDEX || [];
  var params = new URLSearchParams(location.search);

  function store(key, value) {
    try {
      if (value === undefined) return localStorage.getItem(key);
      localStorage.setItem(key, value);
    } catch (error) {
      /* storage may be blocked under file:// — ignore */
    }
    return null;
  }

  /* ------------------------------------------------------------- theme */

  var theme = params.get('theme') || store('vela-theme') || 'dark';

  function refreshFrames(bust) {
    document.querySelectorAll('iframe[data-demo]').forEach(function (frame) {
      var slug = frame.getAttribute('data-demo');
      var motion = frame.getAttribute('data-motion') || '';
      var url =
        ROOT + 'demos/' + slug + '.html?theme=' + theme + (motion ? '&motion=' + motion : '') + (bust ? '&t=' + Date.now() : '');
      if (frame.getAttribute('src') !== url) frame.setAttribute('src', url);
    });
  }

  function applyTheme(next) {
    theme = next === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    store('vela-theme', theme);
    document.querySelectorAll('[data-theme-toggle]').forEach(function (button) {
      button.setAttribute('aria-label', theme === 'dark' ? '切换到浅色主题' : '切换到深色主题');
      button.setAttribute('title', theme === 'dark' ? '切换到浅色主题' : '切换到深色主题');
    });
    refreshFrames(false);
  }

  applyTheme(theme);

  document.addEventListener('click', function (event) {
    var toggle = event.target.closest && event.target.closest('[data-theme-toggle]');
    if (toggle) applyTheme(theme === 'dark' ? 'light' : 'dark');
  });

  /* -------------------------------------------------------- copy buttons */

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand('copy');
        resolve();
      } catch (error) {
        reject(error);
      }
      area.remove();
    });
  }

  document.addEventListener('click', function (event) {
    var button = event.target.closest && event.target.closest('[data-copy], [data-copy-target], [data-copy]');
    if (!button) return;
    var text = button.getAttribute('data-copy');
    if (!text) {
      var targetId = button.getAttribute('data-copy-target');
      var node = targetId && document.getElementById(targetId);
      text = node ? node.textContent : '';
    }
    if (!text) return;
    var original = button.textContent;
    copyText(text).then(
      function () {
        button.textContent = '已复制 ✓';
        setTimeout(function () {
          button.textContent = original;
        }, 1400);
      },
      function () {
        button.textContent = '复制失败';
        setTimeout(function () {
          button.textContent = original;
        }, 1400);
      },
    );
  });

  /* --------------------------------------------------------- code tabs */

  document.querySelectorAll('[data-codetabs]').forEach(function (root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[data-tab]'));
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var key = tab.getAttribute('data-tab');
        tabs.forEach(function (other) {
          var on = other === tab;
          other.classList.toggle('is-active', on);
          other.setAttribute('aria-selected', String(on));
        });
        root.querySelectorAll('[data-pane]').forEach(function (pane) {
          pane.hidden = pane.getAttribute('data-pane') !== key;
        });
      });
    });
  });

  /* ------------------------------------------------------ preview toolbar */

  document.querySelectorAll('[data-replay]').forEach(function (button) {
    button.addEventListener('click', function () {
      refreshFrames(true);
    });
  });

  document.querySelectorAll('[data-motion-toggle]').forEach(function (button) {
    button.addEventListener('click', function () {
      var frame = document.getElementById('preview-frame');
      if (!frame) return;
      var next = button.getAttribute('aria-pressed') === 'true' ? '' : 'reduce';
      if (next) frame.setAttribute('data-motion', 'reduce');
      else frame.removeAttribute('data-motion');
      button.setAttribute('aria-pressed', String(Boolean(next)));
      refreshFrames(true);
    });
  });

  /* --------------------------------------------------- grid filters (home) */

  var grid = document.getElementById('grid');
  if (grid) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.card'));
    var filterButtons = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
    var searchInput = document.getElementById('grid-search');
    var empty = document.getElementById('grid-empty');
    var current = 'all';

    function applyFilters() {
      var query = (searchInput && searchInput.value ? searchInput.value : '').trim().toLowerCase();
      var visible = 0;
      cards.forEach(function (card) {
        var matchCat = current === 'all' || card.getAttribute('data-category') === current;
        var matchQuery = !query || (card.getAttribute('data-search') || '').indexOf(query) !== -1;
        var show = matchCat && matchQuery;
        card.style.display = show ? '' : 'none';
        if (show) visible += 1;
      });
      if (empty) empty.hidden = visible !== 0;
    }

    filterButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        current = button.getAttribute('data-filter');
        filterButtons.forEach(function (other) {
          var on = other === button;
          other.classList.toggle('is-active', on);
          other.setAttribute('aria-pressed', String(on));
        });
        applyFilters();
      });
    });

    if (searchInput) searchInput.addEventListener('input', applyFilters);
  }

  /* ---------------------------------------------------------- command k */

  var cmdk = document.getElementById('cmdk');
  var cmdkInput = document.getElementById('cmdk-input');
  var cmdkList = document.getElementById('cmdk-list');
  var activeIndex = 0;

  function results(query) {
    var q = query.trim().toLowerCase();
    if (!q) return INDEX;
    return INDEX.filter(function (item) {
      return [item.slug, item.title, item.zh, item.desc, item.catZh || '', (item.tags || []).join(' ')]
        .join(' ')
        .toLowerCase()
        .indexOf(q) !== -1;
    });
  }

  function renderCmdk() {
    if (!cmdkList) return;
    var list = results(cmdkInput ? cmdkInput.value : '');
    if (activeIndex >= list.length) activeIndex = Math.max(0, list.length - 1);
    cmdkList.innerHTML = '';
    if (!list.length) {
      var none = document.createElement('li');
      none.className = 'cmdk__item';
      none.textContent = '没有匹配的组件';
      cmdkList.appendChild(none);
      return;
    }
    list.forEach(function (item, index) {
      var li = document.createElement('li');
      li.className = 'cmdk__item' + (index === activeIndex ? ' is-active' : '');
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', String(index === activeIndex));
      li.innerHTML =
        '<div><span class="cmdk__item-title"></span><span class="cmdk__item-desc"></span></div>' +
        '<span class="chip">' + (item.catZh || '') + '</span>';
      var title = li.querySelector('.cmdk__item-title');
      title.textContent = item.title;
      var em = document.createElement('em');
      em.textContent = item.zh;
      title.appendChild(em);
      li.querySelector('.cmdk__item-desc').textContent = item.desc;
      li.addEventListener('mousemove', function () {
        if (activeIndex !== index) {
          activeIndex = index;
          renderCmdk();
        }
      });
      li.addEventListener('click', function () {
        go(item.slug);
      });
      cmdkList.appendChild(li);
    });
  }

  function go(slug) {
    location.href = ROOT + 'components/' + slug + '.html';
  }

  function openCmdk() {
    if (!cmdk) return;
    cmdk.hidden = false;
    activeIndex = 0;
    if (cmdkInput) {
      cmdkInput.value = '';
      cmdkInput.focus();
    }
    renderCmdk();
  }

  function closeCmdk() {
    if (cmdk) cmdk.hidden = true;
  }

  document.querySelectorAll('[data-cmdk]').forEach(function (button) {
    button.addEventListener('click', openCmdk);
  });

  if (cmdk) {
    cmdk.addEventListener('click', function (event) {
      if (event.target.hasAttribute('data-cmdk-close')) closeCmdk();
    });
  }

  if (cmdkInput) {
    cmdkInput.addEventListener('input', function () {
      activeIndex = 0;
      renderCmdk();
    });
  }

  document.addEventListener('keydown', function (event) {
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement && document.activeElement.tagName);
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (cmdk && cmdk.hidden) openCmdk();
      else closeCmdk();
      return;
    }
    if (event.key === '/' && !typing && cmdk && cmdk.hidden) {
      event.preventDefault();
      openCmdk();
      return;
    }
    if (!cmdk || cmdk.hidden) return;
    var list = results(cmdkInput ? cmdkInput.value : '');
    if (event.key === 'Escape') {
      event.preventDefault();
      closeCmdk();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      activeIndex = Math.min(list.length - 1, activeIndex + 1);
      renderCmdk();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      activeIndex = Math.max(0, activeIndex - 1);
      renderCmdk();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (list[activeIndex]) go(list[activeIndex].slug);
    }
  });

  /* ------------------------------------------------------------ playground */

  var durInput = document.getElementById('pg-dur');
  if (durInput) {
    var stagInput = document.getElementById('pg-stagger');
    var easeInput = document.getElementById('pg-ease');
    var accentInput = document.getElementById('pg-accent');
    var colorSelect = document.getElementById('pg-color-preset');
    var accentSelect = document.getElementById('pg-accent-preset');
    var motionSelect = document.getElementById('pg-motion-preset');
    var durOut = document.getElementById('pg-dur-out');
    var stagOut = document.getElementById('pg-stagger-out');
    var accentOut = document.getElementById('pg-accent-out');
    var pgFrames = Array.prototype.slice.call(document.querySelectorAll('.pg-grid iframe'));
    var presets = window.VELA_PRESETS || { default: { color: 'electrolime', accent: 'theme', motion: 'signature' }, color: [], accent: [], motion: [] };

    function findPreset(list, id) {
      for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
      return list[0] || null;
    }
    function activePreset(kind) {
      var select = kind === 'color' ? colorSelect : kind === 'accent' ? accentSelect : motionSelect;
      return findPreset(presets[kind] || [], select ? select.value : presets.default[kind]);
    }

    function currentVars() {
      var cp = activePreset('color');
      var ap = activePreset('accent');
      var mp = activePreset('motion');
      var vars = {};
      if (cp && cp.vars && cp.vars.dark) {
        Object.keys(cp.vars.dark).forEach(function (k) { vars['--v-' + k] = cp.vars.dark[k]; });
      }
      // Accent presets override only accent / accent-ink / accent-2; "theme" carries an empty overlay.
      if (ap && ap.vars && ap.vars.dark) {
        Object.keys(ap.vars.dark).forEach(function (k) { vars['--v-' + k] = ap.vars.dark[k]; });
      }
      if (mp && mp.vars) {
        Object.keys(mp.vars).forEach(function (k) { vars['--v-' + k] = mp.vars[k]; });
      }
      var base = Number(durInput.value);
      var base4 = mp && mp.vars ? parseFloat(mp.vars['dur-4']) : 620;
      [1, 2, 3].forEach(function (n) {
        var ratio = mp && mp.vars ? parseFloat(mp.vars['dur-' + n]) / base4 : [0, 120, 220, 380][n] / 620;
        vars['--v-dur-' + n] = Math.round(base * ratio) + 'ms';
      });
      vars['--v-dur-4'] = base + 'ms';
      vars['--v-stagger'] = Number(stagInput.value) + 'ms';
      vars['--v-ease-out'] = easeInput.value;
      vars['--v-accent'] = accentInput.value;
      return vars;
    }

    function sendVars() {
      var vars = currentVars();
      Object.keys(vars).forEach(function (k) {
        document.documentElement.style.setProperty(k, vars[k]);
      });
      pgFrames.forEach(function (frame) {
        if (frame.contentWindow) frame.contentWindow.postMessage({ type: 'vela:vars', vars: vars }, '*');
      });
    }

    function syncOutputs() {
      durOut.textContent = Number(durInput.value) + 'ms';
      stagOut.textContent = Number(stagInput.value) + 'ms';
      accentOut.textContent = accentInput.value;
    }

    [durInput, stagInput].forEach(function (input) {
      input.addEventListener('input', function () {
        syncOutputs();
        sendVars();
      });
    });
    easeInput.addEventListener('change', sendVars);
    accentInput.addEventListener('input', function () {
      syncOutputs();
      sendVars();
    });

    function applyPreset() {
      var cp = activePreset('color');
      var ap = activePreset('accent');
      var mp = activePreset('motion');
      if (mp && mp.vars) {
        durInput.value = parseInt(mp.vars['dur-4'], 10) || 620;
        stagInput.value = parseInt(mp.vars.stagger, 10) || 0;
        if (mp.vars['ease-out']) easeInput.value = mp.vars['ease-out'];
      }
      var explicitAccent = ap && ap.vars && ap.vars.dark && ap.vars.dark.accent;
      if (explicitAccent) accentInput.value = ap.vars.dark.accent;
      else if (cp && cp.vars && cp.vars.dark && cp.vars.dark.accent) accentInput.value = cp.vars.dark.accent;
      syncOutputs();
      sendVars();
    }
    if (colorSelect) colorSelect.addEventListener('change', applyPreset);
    if (accentSelect) accentSelect.addEventListener('change', applyPreset);
    if (motionSelect) motionSelect.addEventListener('change', applyPreset);

    pgFrames.forEach(function (frame) {
      frame.addEventListener('load', sendVars);
    });

    var replayBtn = document.getElementById('pg-replay');
    if (replayBtn) {
      replayBtn.addEventListener('click', function () {
        refreshFrames(true);
      });
    }

    var resetBtn = document.getElementById('pg-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (colorSelect) colorSelect.value = presets.default.color;
        if (accentSelect) accentSelect.value = presets.default.accent;
        if (motionSelect) motionSelect.value = presets.default.motion;
        applyPreset();
      });
    }

    syncOutputs();
  }

  /* ----------------------------------------------------------- iframe sync */

  document.querySelectorAll('iframe[data-demo]').forEach(function (frame) {
    frame.addEventListener('load', function () {
      if (frame.closest('.pg-grid')) return;
      frame.setAttribute('data-loaded', 'true');
    });
  });

  refreshFrames(false);
  window.addEventListener('pageshow', function () {
    refreshFrames(false);
  });
})();
