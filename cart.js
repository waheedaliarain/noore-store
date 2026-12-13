/* Nooré bag, saved in this browser only. Format: [["P7", 1], ["P1", 2]] */
(function () {
  'use strict';
  const KEY = 'noore-bag';
  const IDS = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9', 'P10'];
  function read() {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(v) ? v.filter((r) => Array.isArray(r) && IDS.includes(r[0]) && r[1] > 0) : [];
    } catch (e) { return []; }
  }
  function write(bag) {
    try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch (e) { /* storage unavailable */ }
  }
  window.NooreCart = {
    get: read,
    set: write,
    count: () => read().reduce((a, r) => a + r[1], 0),
    add(pid, qty) {
      const bag = read();
      const row = bag.find((r) => r[0] === pid);
      if (row) row[1] = Math.min(row[1] + (qty || 1), 10); else bag.push([pid, Math.min(qty || 1, 10)]);
      write(bag);
    },
    clear: () => write([])
  };

  /* Checkout form check: every visible field must be filled, except ones marked optional. */
  window.NooreValidate = function () {
    const main = document.querySelector('main');
    const fields = Array.from(main.querySelectorAll('input, select, textarea')).filter((f) => {
      const label = f.closest('label');
      return f.offsetParent !== null && !(label && /optional/i.test(label.textContent));
    });
    let first = null;
    fields.forEach((f) => {
      let ok = f.value.trim() !== '';
      if (ok && f.type === 'email') ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim());
      if (ok && f.type === 'tel') ok = f.value.replace(/\D/g, '').length >= 10;
      f.style.borderColor = ok ? '' : '#B0304F';
      f.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (!ok && !first) first = f;
    });
    let msg = document.getElementById('form-error');
    if (first) {
      if (!msg) {
        msg = document.createElement('p');
        msg.id = 'form-error';
        msg.setAttribute('role', 'alert');
        msg.style.cssText = 'margin:0;font-size:15px;color:#B0304F;text-align:center';
        const btn = main.querySelector('button[data-place]') || main.querySelector('button');
        btn.parentNode.insertBefore(msg, btn);
      }
      msg.textContent = 'Please fill in the fields marked in red.';
      first.focus();
      return false;
    }
    if (msg) msg.remove();
    return true;
  };
})();
