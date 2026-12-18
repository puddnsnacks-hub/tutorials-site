/* PDS v1.8 */
/* PDS portfolio layer: behavior. v1, 2026-12-17. One file, no dependencies, works from file://.
   Covers: header menus, folder tabs (and radio choices), tip accordions, tapered divider ranking, back to top.
   Each part looks for pds- markup and does nothing when it is absent. Load with <script src="pds/pds.js" defer></script>. */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---- header menus: one open at a time; Escape and an outside click close; the phone menu toggles ---- */
  all('.pds-gh').forEach(function (gh) {
    var btns = all('.pds-gh__btn', gh), tog = gh.querySelector('.pds-gh__toggle');
    function closeAll(except) { btns.forEach(function (b) { if (b !== except) b.setAttribute('aria-expanded', 'false'); }); }
    btns.forEach(function (b) { b.addEventListener('click', function () { var open = b.getAttribute('aria-expanded') === 'true'; closeAll(b); b.setAttribute('aria-expanded', String(!open)); }); });
    if (tog) tog.addEventListener('click', function () { var open = tog.getAttribute('aria-expanded') === 'true'; closeAll(); tog.setAttribute('aria-expanded', String(!open)); gh.classList.toggle('is-open', !open); });
    document.addEventListener('click', function (e) { if (gh.contains(e.target)) return; closeAll(); if (tog && gh.classList.contains('is-open')) { gh.classList.remove('is-open'); tog.setAttribute('aria-expanded', 'false'); } });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var b = btns.filter(function (x) { return x.getAttribute('aria-expanded') === 'true'; })[0]; closeAll(); if (b) b.focus();
      if (tog && gh.classList.contains('is-open')) { gh.classList.remove('is-open'); tog.setAttribute('aria-expanded', 'false'); tog.focus(); }
    });
  });

  /* ---- folder tabs: roving tabindex; arrows, Home and End move and select; the panel shows where the reader is ---- */
  all('.pds-tabs[role="tablist"]').forEach(function (list) {
    var tabs = all('[role="tab"]', list);
    function select(t, focus) {
      tabs.forEach(function (x) {
        var on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1;
        var p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on;
      });
      if (focus) t.focus();
      list.dispatchEvent(new CustomEvent('pds:tab', { detail: { tab: t }, bubbles: true }));
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t, false); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') n = tabs[0];
        else if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
    var first = tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || tabs[0];
    if (first) select(first, false);
  });

  /* ---- radio choices: role="radiogroup" with role="radio" buttons, same keys ---- */
  all('.pds-choices[role="radiogroup"]').forEach(function (g) {
    var rs = all('[role="radio"]', g);
    function pick(r, focus) {
      rs.forEach(function (x) { var on = x === r; x.setAttribute('aria-checked', String(on)); x.tabIndex = on ? 0 : -1; });
      if (focus) r.focus();
      g.dispatchEvent(new CustomEvent('pds:choice', { detail: { choice: r }, bubbles: true }));
    }
    rs.forEach(function (r, i) {
      r.addEventListener('click', function () { pick(r, false); });
      r.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = rs[(i + 1) % rs.length];
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = rs[(i - 1 + rs.length) % rs.length];
        if (n) { e.preventDefault(); pick(n, true); }
      });
    });
    var on = rs.filter(function (r) { return r.getAttribute('aria-checked') === 'true'; })[0] || rs[0];
    if (on) pick(on, false);
  });

  /* ---- tip accordions: one open at a time per .pds-tips; clicking an open tip closes it ---- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.pds-tip__b'); if (!b) return;
    var open = b.getAttribute('aria-expanded') === 'true', group = b.closest('.pds-tips') || b.parentNode;
    all('.pds-tip__b', group).forEach(function (x) {
      x.setAttribute('aria-expanded', 'false');
      var p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = true;
    });
    if (!open) { b.setAttribute('aria-expanded', 'true'); var p = document.getElementById(b.getAttribute('aria-controls')); if (p) p.hidden = false; }
  });

  /* ---- tapered dividers: thick side right, right, left, left, repeating; thin end 16;
          thick end 24 to 48 in steps of 4, ranked by section height; phones 16 to 32 ---- */
  var edges = all('.pds-band > .pds-edge');
  if (edges.length) {
    var order = ['R', 'R', 'L', 'L'];
    var snap = function (n) { return Math.max(16, Math.min(48, Math.round(n / 4) * 4)); };
    /* v1.8: deterministic. The sizes depend only on the settled layout: ranked by each section's height, ties broken by
       document order, recomputed after fonts, window load and images in the bands decode, and again (debounced) whenever a
       section changes size. A pass that would give the same sizes writes nothing, and nothing animates. */
    var bands = edges.map(function (e) { return e.parentElement; });
    var last = '';
    var size = function () {
      var phone = window.matchMedia('(max-width: 767px)').matches;
      var hs = bands.map(function (b) { return Math.round(b.getBoundingClientRect().height); });
      var idx = hs.map(function (h, i) { return i; }).sort(function (a, b) { return (hs[a] - hs[b]) || (a - b); });
      var rank = []; idx.forEach(function (k, r) { rank[k] = r; });
      var n = Math.max(1, hs.length - 1);
      var out = edges.map(function (e, i) {
        var thick = snap(24 + (rank[i] / n) * 24);
        if (phone) thick = snap(16 + (thick - 16) * 0.5);
        return order[i % 4] + thick;
      });
      var key = out.join(',');
      if (key === last) return;
      last = key;
      edges.forEach(function (e, i) {
        var side = out[i].charAt(0), thick = +out[i].slice(1);
        e.style.setProperty('--tL', (side === 'L' ? thick : 16) + 'px');
        e.style.setProperty('--tR', (side === 'R' ? thick : 16) + 'px');
        e.dataset.thick = out[i];
      });
    };
    var tmr; var later = function () { clearTimeout(tmr); tmr = setTimeout(size, 100); };
    size();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);
    window.addEventListener('load', size);
    window.addEventListener('resize', later);
    bands.forEach(function (b) {
      Array.prototype.forEach.call(b.querySelectorAll('img'), function (im) {
        if (!im.complete) im.addEventListener('load', later);
        if (im.decode) im.decode().then(later, function () {});
      });
    });
    if (window.ResizeObserver) { var ro = new ResizeObserver(later); bands.forEach(function (b) { ro.observe(b); }); }
  }

  /* ---- back to top: shown once the first screen is out of view; it jumps, never scrolls; focus goes to the skip link ---- */
  all('.pds-totop').forEach(function (t) {
    function show() { t.hidden = window.scrollY < window.innerHeight; }
    show(); window.addEventListener('scroll', show, { passive: true });
    t.addEventListener('click', function (e) {
      e.preventDefault();
      var h = document.documentElement, was = h.style.scrollBehavior;
      h.style.scrollBehavior = 'auto'; window.scrollTo(0, 0); h.style.scrollBehavior = was;
      var first = document.querySelector('.pds-gh__skip, .gh__skip'); if (first) first.focus({ preventScroll: true });
    });
  });
  /* ---- stepper (v1.2): one step pressed at a time, its panel shown in place; arrows move ---- */
  all('.pds-stepper').forEach(function (g) {
    var bs = all('.pds-step', g);
    function go(b, focus) {
      bs.forEach(function (x) { var on = x === b; x.setAttribute('aria-pressed', String(on)); var p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on; });
      if (focus) b.focus();
      g.dispatchEvent(new CustomEvent('pds:step', { detail: { step: b }, bubbles: true }));
    }
    bs.forEach(function (b, i) {
      b.addEventListener('click', function () { go(b, false); });
      b.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = bs[Math.min(i + 1, bs.length - 1)];
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = bs[Math.max(i - 1, 0)];
        if (n && n !== b) { e.preventDefault(); go(n, true); }
      });
    });
    var on = bs.filter(function (b) { return b.getAttribute('aria-pressed') === 'true'; })[0] || bs[0];
    if (on) go(on, false);
  });
  void reduce;
})();
