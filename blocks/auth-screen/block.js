// Vela UI · block: auth-screen
// Progressive enhancement only — markup and styles stay usable without this script.
(function () {
  var roots = document.querySelectorAll('[data-block="auth-screen"]');
  Array.prototype.forEach.call(roots, function (root) {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var email = root.querySelector('[data-auth-email]');
    var pin = root.querySelector('[data-auth-pin]');
    var status = root.querySelector('[data-auth-status]');
    var submit = root.querySelector('[data-auth-submit]');
    var cells = pin ? Array.prototype.slice.call(pin.querySelectorAll('.v-pin__cell')) : [];
    var valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function code() {
      return cells.map(function (cell) { return cell.value; }).join('');
    }
    function paint() {
      var full = cells.length > 0 && cells.every(function (cell) { return cell.value; });
      pin.dataset.complete = String(full);
      if (full) status.textContent = '验证码 ' + code() + ' 已填满，点击「登录」';
      else if (/已填满/.test(status.textContent)) status.textContent = '输入 4 位验证码完成登录';
    }
    function fill(start, digits) {
      digits.split('').forEach(function (ch, k) {
        if (cells[start + k]) cells[start + k].value = ch;
      });
      cells[Math.min(start + digits.length, cells.length - 1)].focus();
      paint();
    }

    /* pin-input: per-cell digits, auto-advance, arrows, backspace and whole-code paste. */
    if (cells.length) {
      cells.forEach(function (cell, i) {
        cell.addEventListener('input', function () {
          var digits = cell.value.replace(/\D/g, '');
          if (digits.length > 1) { fill(i, digits); return; }
          cell.value = digits;
          if (digits && i < cells.length - 1) cells[i + 1].focus();
          paint();
        });
        cell.addEventListener('keydown', function (event) {
          if (event.key === 'Backspace' && !cell.value && i > 0) cells[i - 1].focus();
          else if (event.key === 'ArrowLeft' && i > 0) cells[i - 1].focus();
          else if (event.key === 'ArrowRight' && i < cells.length - 1) cells[i + 1].focus();
        });
        cell.addEventListener('focus', function () { cell.select(); });
        cell.addEventListener('paste', function (event) {
          var text = (event.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, cells.length - i);
          if (!text) return;
          event.preventDefault();
          fill(i, text);
        });
      });
    }

    /* input-feedback: validate the email, shake on error, tint + copy on success. */
    if (email) {
      var box = email.querySelector('.v-field__box');
      var input = email.querySelector('.v-field__input');
      var hint = email.querySelector('.v-field__hint');
      email.addEventListener('submit', function (event) {
        event.preventDefault();
        var value = input.value.trim();
        box.classList.remove('is-shaking');
        if (valid.test(value)) {
          email.dataset.state = 'success';
          hint.textContent = '验证码已发送至 ' + value;
          if (status) status.textContent = '输入 4 位验证码完成登录';
          if (cells[0]) cells[0].focus();
        } else {
          email.dataset.state = 'error';
          hint.textContent = value ? '邮箱格式不太对，检查 @ 与域名' : '请先填写邮箱地址';
          void box.offsetWidth;
          box.classList.add('is-shaking');
        }
      });
      input.addEventListener('input', function () {
        delete email.dataset.state;
        hint.textContent = '输入邮箱后点击「发送验证码」';
      });
    }

    /* Submit reflects whether both steps are complete. */
    if (submit) {
      submit.addEventListener('click', function () {
        if (!status) return;
        var done = cells.length > 0 && cells.every(function (cell) { return cell.value; });
        status.textContent = done ? '登录成功，正在进入工作台…' : '请先完成邮箱验证并填满 4 位验证码';
      });
    }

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
        wave.addEventListener('animationend', function () { wave.remove(); });
      });
    });
  });
})();
