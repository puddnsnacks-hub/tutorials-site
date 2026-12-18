/* Tutorial shell behavior: step menu, done state, saved progress, tips. Load with defer after pds.js and before page.js. */
(function () {
  'use strict';
  var body = document.body, key = 'tut:' + (body.dataset.tut || location.pathname);
  var steps = Array.prototype.slice.call(document.querySelectorAll('.tut-step[id]'));
  var version = body.dataset.tutV || '1';
  var state = { v: version, done: {}, data: {}, total: steps.length }, finished = false, current = 0;

  try {
    var old = JSON.parse(localStorage.getItem(key));
    /* Work saved by an older lesson is dropped. Raise data-tut-v on the body when a saved shape changes. */
    if (old && old.v === version && old.done && old.data) { state.done = old.done; state.data = old.data; }
  } catch (e) { /* storage blocked or unreadable: progress lasts for this visit */ }
  function store() { try { localStorage.setItem(key, JSON.stringify(state)); } catch (e) { /* as above */ } }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function fire(name, detail, cancelable) { return document.dispatchEvent(new CustomEvent('tut:' + name, { detail: detail || {}, cancelable: !!cancelable })); }
  function find(id) { return steps.filter(function (s) { return s.id === id; })[0]; }
  function count() { return steps.filter(function (s) { return has(s.id); }).length; }
  function has(id) { return Object.prototype.hasOwnProperty.call(state.done, id); }

  /* ---- step menu, built from the step headings ---- */
  var slot = document.querySelector('.tut-head__menu'), btn, label, menu, links = [];
  if (slot && steps.length) {
    btn = el('button', 'tut-head__b'); btn.type = 'button'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'tut-menu');
    label = el('span'); btn.appendChild(label); btn.appendChild(el('i'));
    menu = el('nav', 'tut-menu'); menu.id = 'tut-menu'; menu.hidden = true; menu.setAttribute('aria-label', 'Steps');
    var list = el('ol');
    steps.forEach(function (s, i) {
      var li = el('li'), a = el('a'), h = s.querySelector('h2');
      a.href = '#' + s.id;
      a.appendChild(el('span', '', String(i + 1))); a.appendChild(el('span', '', h.textContent)); a.appendChild(el('span', 'tut-menu__done'));
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault(); open(false);
        try { history.pushState(null, '', a.hash); } catch (err) { /* the jump still works */ }
        s.scrollIntoView(); h.tabIndex = -1; h.focus({ preventScroll: true });
      });
      li.appendChild(a); list.appendChild(li); links.push(a);
    });
    var over = el('button', '', 'Start over'); over.type = 'button'; over.setAttribute('data-tut-reset', '');
    menu.appendChild(list); menu.appendChild(over); slot.appendChild(btn); slot.appendChild(menu);
    btn.addEventListener('click', function () { open(menu.hidden); });
    document.addEventListener('click', function (e) { if (!slot.contains(e.target)) open(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { open(false); btn.focus(); } });
    slot.addEventListener('focusout', function (e) { if (e.relatedTarget && !slot.contains(e.relatedTarget)) open(false); });
  }
  function open(on) { menu.hidden = !on; btn.setAttribute('aria-expanded', String(on)); }

  /* ---- where the visitor is ---- */
  function where() {
    var n = 0, line = window.innerHeight * 0.4;
    steps.forEach(function (s, i) { if (s.getBoundingClientRect().top <= line) n = i; });
    var root = document.documentElement;
    if (window.scrollY > 0 && window.scrollY + window.innerHeight >= root.scrollHeight - 2) n = steps.length - 1;
    if (label && label.textContent && n === current) return;
    current = n;
    if (label) label.textContent = 'Step ' + (n + 1) + ' of ' + steps.length;
    links.forEach(function (a, i) { if (i === n) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
    fire('step', { id: steps[n].id, number: n + 1 });
  }
  var waiting = false;
  function soon() { if (!waiting) { waiting = true; requestAnimationFrame(function () { waiting = false; where(); place(); }); } }

  /* ---- steps ---- */
  steps.forEach(function (s) {
    var d = el('span', 'tut-step__done', '✓ Done'); d.hidden = true;
    s.querySelector('.tut-step__h').appendChild(d);
  });
  function paint(s) {
    var on = has(s.id), a = links[steps.indexOf(s)];
    s.classList.toggle('is-done', on); s.querySelector('.tut-step__done').hidden = !on;
    if (a) a.querySelector('.tut-menu__done').textContent = on ? 'Done' : '';
  }
  function say(id, message) {
    var s = find(id), r = s && s.querySelector('.tut-result'); if (!r) return;
    if (r.textContent !== message) r.textContent = message;
    if (home === s) show(message ? r : null);
  }

  /* ---- answer bar: when a press changes a result line that is off screen, the same words show at the edge of the screen.
     Hidden from screen readers, because the line itself is already announced. ---- */
  var bar = el('p', 'tut-echo'), line = null, pressed = null, home = null;
  bar.hidden = true; bar.setAttribute('aria-hidden', 'true'); body.appendChild(bar);
  function show(r) { line = r; requestAnimationFrame(function () { requestAnimationFrame(place); }); }
  function place() {
    if (!line) { bar.hidden = true; return; }
    var head = document.querySelector('.tut-head'), top = head ? head.getBoundingClientRect().bottom : 0, low = window.innerHeight;
    var r = line.getBoundingClientRect(), s = line.closest('.tut-step').getBoundingClientRect();
    if (!line.textContent || s.bottom < top || s.top > low || (r.height && r.top >= top && r.bottom <= low)) { line = null; bar.hidden = true; return; }
    if (bar.textContent !== line.textContent) bar.textContent = line.textContent;
    bar.hidden = false; bar.classList.remove('is-top');
    /* never cover the control that was just used */
    var p = pressed && pressed.isConnected && pressed.getBoundingClientRect();
    if (p && p.height < low / 2 && p.bottom > bar.getBoundingClientRect().top && p.top < low) { bar.style.setProperty('--tut-echo-top', top + 'px'); bar.classList.add('is-top'); }
  }
  ['pointerdown', 'click', 'input', 'change', 'keydown'].forEach(function (type) {
    document.addEventListener(type, function (e) {
      if (e.target.closest) pressed = e.target.closest('button,a,input,select,textarea,summary,[tabindex]') || e.target;
      if (e.target.closest) home = e.target.closest('.tut-step'); /* noted now: the page may redraw the control */
      if (type === 'pointerdown' || type === 'click') { line = null; bar.hidden = true; }
    }, true);
  });

  var T = window.Tutorial = {
    /* Mark a step done and say what happened, in words. Safe to call again with a new message. */
    done: function (id, message) {
      var s = find(id); if (!s) { console.warn('Tutorial.done: no step "' + id + '"'); return; }
      var first = !has(id);
      state.done[id] = message || state.done[id] || ''; store(); paint(s); say(id, state.done[id]);
      var d = { id: id, message: state.done[id], first: first, count: count(), total: steps.length };
      fire('done', d);
      if (d.count === d.total && !finished) { finished = true; fire('complete', d); }
    },
    say: say,
    isDone: has,
    set: function (name, value) { state.data[name] = value; store(); },
    get: function (name, fallback) { return Object.prototype.hasOwnProperty.call(state.data, name) ? state.data[name] : fallback; },
    /* Clears progress and reloads, so every practice piece starts clean. preventDefault() on tut:reset skips the reload. */
    reset: function () {
      state.done = {}; state.data = {}; finished = false;
      try { localStorage.removeItem(key); } catch (e) { /* nothing was saved */ }
      steps.forEach(function (s) { paint(s); say(s.id, ''); });
      if (menu) open(false);
      var reload = fire('reset', {}, true);
      document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo(0, 0); document.documentElement.style.scrollBehavior = '';
      if (reload) {
        try { history.scrollRestoration = 'manual'; history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* keep the hash */ }
        location.reload();
      } else if (btn) btn.focus();
    }
  };
    /* Start over asks first: one press changes the words, a second press clears. Moving away cancels. */
  var asked = null, asking = el('span', 'pds-vh'); asking.setAttribute('role', 'status'); body.appendChild(asking);
  function calm() { if (asked) { asked.b.textContent = asked.words; asked = null; asking.textContent = ''; } }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-tut-reset]');
    if (!b) { calm(); return; }
    if (asked && asked.b === b) { calm(); T.reset(); return; }
    calm(); asked = { b: b, words: b.textContent };
    b.textContent = 'Erase my work? Press again'; asking.textContent = 'Press again to erase your work.';
  });
  document.addEventListener('focusout', function (e) { if (asked && e.target === asked.b) calm(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') calm(); });

  /* ---- tips: written open in the page, closed here; pds.js toggles them, this keeps one open on the whole page ---- */
  var tips = Array.prototype.slice.call(document.querySelectorAll('.tut-tip'));
  function shut(t) { t.querySelector('.pds-tip__b').setAttribute('aria-expanded', 'false'); t.querySelector('.pds-tip__p').hidden = true; }
  tips.forEach(function (t, i) {
    var p = t.querySelector('.pds-tip__p'); if (!p.id) p.id = 'tut-tip-' + (i + 1);
    t.querySelector('.pds-tip__b').setAttribute('aria-controls', p.id); shut(t);
  });
  document.addEventListener('click', function (e) {
    var mine = e.target.closest('.tut-tip'); if (!mine || !e.target.closest('.pds-tip__b')) return;
    tips.forEach(function (t) { if (t !== mine) shut(t); });
  });

  if (!steps.length) return;
  steps.forEach(function (s) { paint(s); if (has(s.id)) say(s.id, state.done[s.id]); });
  finished = count() === steps.length;
  where(); window.addEventListener('scroll', soon, { passive: true }); window.addEventListener('resize', soon);
})();
