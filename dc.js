/* Nooré page runtime: renders each page's template with its Component logic. */
(function () {
  'use strict';
  const cache = new Map();
  function compile(expr) {
    if (!cache.has(expr)) cache.set(expr, new Function('__s', 'with (__s) { return (' + expr + '); }'));
    return cache.get(expr);
  }
  const HOLE = /\{\{\s*([\s\S]+?)\s*\}\}/g;
  const ONE = /^\s*\{\{\s*([\s\S]+?)\s*\}\}\s*$/;
  function val(expr, scope) {
    try { return compile(expr)(scope); } catch (e) { console.warn('Nooré template:', expr, e); return ''; }
  }
  function interp(str, scope) {
    return str.replace(HOLE, (_, e) => { const v = val(e, scope); return v == null || v === false ? '' : String(v); });
  }
  const EVENTS = { onclick: 'click', onmouseenter: 'mouseenter', onfocus: 'focus', onchange: 'change', oninput: 'input' };

  function renderChildren(src, out, scope) {
    for (const n of src.childNodes) renderNode(n, out, scope);
  }
  function renderNode(n, out, scope) {
    if (n.nodeType === 3) { out.appendChild(document.createTextNode(n.nodeValue.includes('{{') ? interp(n.nodeValue, scope) : n.nodeValue)); return; }
    if (n.nodeType !== 1) return;
    const tag = n.tagName.toLowerCase();
    if (tag === 'sc-if') {
      const m = (n.getAttribute('value') || '').match(ONE);
      if (m && val(m[1], scope)) renderChildren(n, out, scope);
      return;
    }
    if (tag === 'sc-for') {
      const m = (n.getAttribute('list') || '').match(ONE);
      const list = m ? val(m[1], scope) : [];
      const as = n.getAttribute('as') || 'item';
      (list || []).forEach((item, index) => {
        const s = Object.create(scope); s[as] = item; s.$index = index;
        renderChildren(n, out, s);
      });
      return;
    }
    const el = n.namespaceURI === 'http://www.w3.org/2000/svg' ? document.createElementNS(n.namespaceURI, n.tagName) : document.createElement(tag);
    el._h = {};
    for (const a of n.attributes) {
      const name = a.name.toLowerCase();
      if (name.startsWith('hint-') || name === 'data-picture-slot') continue;
      if (EVENTS[name]) { const m = a.value.match(ONE); if (m) { const fn = val(m[1], scope); if (typeof fn === 'function') el._h[EVENTS[name]] = fn; } continue; }
      el.setAttribute(a.name, a.value.includes('{{') ? interp(a.value, scope) : a.value);
    }
    for (const ev of Object.keys(el._h)) el.addEventListener(ev, (e) => el._h[ev] && el._h[ev](e));
    renderChildren(tag === 'template' ? n.content : n, el, scope);
    out.appendChild(el);
  }

  function morph(a, b) {
    if (a.nodeType === 3) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
    const keepOpen = a.tagName === 'DETAILS';
    for (const at of Array.from(a.attributes)) if (!b.hasAttribute(at.name) && !(keepOpen && at.name === 'open')) a.removeAttribute(at.name);
    for (const at of Array.from(b.attributes)) if (!(keepOpen && at.name === 'open') && a.getAttribute(at.name) !== at.value) a.setAttribute(at.name, at.value);
    if (b._h) {
      const old = a._h || {};
      for (const ev of Object.keys(b._h)) if (!old[ev]) a.addEventListener(ev, (e) => a._h[ev] && a._h[ev](e));
      a._h = b._h;
    }
    morphChildren(a, b);
  }
  function same(x, y) { return x.nodeType === y.nodeType && (x.nodeType !== 1 || x.tagName === y.tagName); }
  function morphChildren(a, b) {
    const an = Array.from(a.childNodes), bn = Array.from(b.childNodes);
    for (let i = 0; i < bn.length; i++) {
      if (i >= an.length) a.appendChild(bn[i]);
      else if (same(an[i], bn[i])) morph(an[i], bn[i]);
      else a.replaceChild(bn[i], an[i]);
    }
    for (let i = bn.length; i < an.length; i++) a.removeChild(an[i]);
  }

  window.DCLogic = class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {}; }
    setState(patch) {
      Object.assign(this.state, typeof patch === 'function' ? patch(this.state) : patch);
      if (this.__render) this.__render();
    }
  };

  window.NooreMount = function (Component, props) {
    const tpl = document.getElementById('dc');
    const root = document.getElementById('app');
    const c = new Component(props || {});
    let first = true;
    c.__render = () => {
      const frag = document.createElement('div');
      renderChildren(tpl.content, frag, c.renderVals() || {});
      if (first) { while (frag.firstChild) root.appendChild(frag.firstChild); first = false; }
      else morphChildren(root, frag);
    };
    c.__render();
    if (c.componentDidMount) c.componentDidMount();
    if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  };
})();
