(function () {
  'use strict';
  var E = window.CSEngine, TRAY = window.CS_TRAY, T = window.Tutorial, $ = function (id) { return document.getElementById(id); };
  var all = function (q, el) { return [].slice.call((el || document).querySelectorAll(q)); };
  E.use(TRAY);
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function label(r) { return E.SEEDS[r].label; }

  /* ---------- the set: one object, saved as the visitor works ---------- */
  var set = E.load(T.get('set', null)), named = !!set;
  if (!set) set = E.blank();
  function ff(name) { return '"' + E.shown(name) + '"'; }
  function chosen() { return ['display', 'body', 'ui'].filter(function (r) { return set.settings[r].candidates.length; }); }
  function save() { T.set('set', set); }

  /* ---------- the recipe page, one template for every place it shows ---------- */
  function page(kind) {
    var r = function (role, tag, text) { return '<' + tag + ' class="type-' + role + '">' + text + '</' + tag + '>'; };
    var top = '<div class="rp-bar">' + r('ui', 'span', '<b data-name></b>') + '<span class="rp-nav">' + r('ui', 'span', 'Recipes') + r('ui', 'span', 'Pantry') + '</span>' + r('button-small', 'span', 'Save') + '</div>' +
      '<div class="rp-top">' + r('eyebrow', 'p', 'New this week') + r('display', 'p', 'Tomato soup for a rainy Tuesday') + r('body', 'p', 'Everything roasts in one pan, then goes into one pot. The oven does most of the work while you set the table.') +
      '<p class="rp-act">' + r('button-large', 'span', 'Start cooking') + r('link', 'span', 'Read the method') + '</p></div>';
    var a = '<div class="rp-in">' + r('heading', 'p', 'Ingredients') + '<p class="rp-serve">' + r('label', 'span', 'Servings') + r('forms', 'span', '4') + '</p>' +
      '<ul>' + ['1 kg ripe tomatoes', '1 onion, quartered', '4 cloves of garlic', '2 tbsp olive oil', '½ tsp salt', '1 slice of bread per bowl'].map(function (x) { return r('body', 'li', x); }).join('') + '</ul>' + r('code', 'p', '2 tbsp = 30 ml') + '</div>';
    if (kind !== 'full') return top + '<div class="rp-cols">' + '<div class="rp-m">' + r('heading', 'p', 'Method') + r('documentation', 'p', 'Heat the oven. Spread the tomatoes, onion and garlic on a tray, pour the oil over and roast until the edges go dark.') + r('pull-quote', 'p', 'Wait for the dark edges.') + '</div></div>';
    return top + '<div class="rp-cols">' + a + '<div class="rp-m">' + r('heading', 'p', 'Method') +
      r('documentation', 'p', 'Heat the oven. Spread the tomatoes, onion and garlic on a tray, pour the oil over and roast until the edges go dark.') +
      r('documentation', 'p', 'Tip everything into a pot with a little water, simmer, then blend until smooth. Taste it before you add more salt.') +
      r('pull-quote', 'p', 'Wait for the dark edges.') + r('notes', 'p', 'Cook’s note: yesterday’s bread makes better toast.') + r('caption', 'p', 'Keeps in the fridge until Thursday.') +
      '<p class="rp-act">' + r('button', 'span', 'Print the recipe') + '</p>' + '</div></div>' + r('legal', 'p', 'A practice page. Cook it if you like.');
  }
  all('[data-page]').forEach(function (n) {
    n.classList.add('rp'); n.innerHTML = page(n.dataset.page);
    if (!n.hasAttribute('aria-hidden')) { n.setAttribute('role', 'group'); n.setAttribute('aria-label', n.classList.contains('s-live') ? 'Your recipe page, for practice' : 'The practice recipe page, before and after'); }
  });
  function sheet(id, text) { var s = $(id) || document.head.appendChild(Object.assign(document.createElement('style'), { id: id })); if (s.textContent !== text) s.textContent = text; }
  var demo = E.blank('Recipe site'); E.setFont(demo, 'display', 'Fraunces'); E.setFont(demo, 'body', 'Sarabun'); E.setFont(demo, 'ui', 'Afacad Flux');
  sheet('css-blank', E.css(E.blank('Recipe site'), '.s-blank')); sheet('css-demo', E.css(demo, '.s-demo'));
  all('.s-blank [data-name],.s-demo [data-name]').forEach(function (n) { n.textContent = 'Recipe site'; });

  /* ---------- "Show the page": the page is one press away in the early steps ---------- */
  var peeks = all('[data-peek]').map(function (box, i) {
    var b = el('button', 'cs-peek__b'); b.type = 'button'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'peek-' + i);
    var t = el('span', null, 'Show the recipe page'), f = el('p', 'cs-peek__f'), p = el('div', 's-live rp'); p.id = 'peek-' + i; p.hidden = true; p.setAttribute('role', 'group'); p.setAttribute('aria-label', 'Your recipe page, for practice');
    b.append(t); box.append(b, f, p);
    b.addEventListener('click', function () {
      var open = p.hidden; if (open && !p.firstChild) p.innerHTML = page('full');
      p.hidden = !open; b.setAttribute('aria-expanded', open); t.textContent = open ? 'Hide the recipe page' : 'Show the recipe page'; names();
    });
    return { f: f };
  });
  /* on phones a long page shows its top, and one press shows the rest */
  all('[data-crop]').forEach(function (box, i) {
    var b = el('button', 'cs-btn cs-crop__b', 'Show the whole page'); b.type = 'button'; box.id = 'crop-' + i; b.setAttribute('aria-controls', box.id); b.setAttribute('aria-expanded', 'false');
    b.addEventListener('click', function () { var o = box.classList.toggle('is-all'); b.setAttribute('aria-expanded', o); b.textContent = o ? 'Show less of the page' : 'Show the whole page'; });
    box.after(b);
  });
  function names() { all('.s-live [data-name]').forEach(function (n) { n.textContent = set.name || 'Untitled set'; }); }

  /* ---------- draw everything that depends on the set ---------- */
  var last = {};
  function fontsOf() { var o = {}; E.ROLES.forEach(function (r) { o[r] = E.family(set, r); }); return o; }
  function served(f) {
    if (!f.rec) return f.weight;
    var best = null;
    f.rec.files.forEach(function (x) {
      if (x[1] !== 'normal') return; var w = x[0].split(' ').map(Number), near = Math.min(w[1] || w[0], Math.max(w[0], f.weight));
      if (best === null || Math.abs(near - f.weight) < Math.abs(best - f.weight)) best = near;
    });
    return best;
  }
  function draw(flash) {
    sheet('css-live', E.css(set, '.s-live')); names();
    document.body.style.setProperty('--page-mine', ff(E.family(set, 'display')));
    var now = fontsOf(), changed = E.ROLES.filter(function (r) { return last[r] && last[r] !== now[r]; }); last = now;
    peeks.forEach(function (p) { p.f.textContent = ['display', 'body', 'ui'].map(function (r) { return now[r]; }).filter(function (f, i, a) { return a.indexOf(f) === i; }).join(', '); });
    drawRoles(now); drawTree(now, flash ? changed : []); drawPick(now); drawSwap(now); drawSize(); drawCode(); drawGrid(now);
    var d = E.face(set, 'display'), notes = [], seen = served(d);
    if (d.weight !== d.want) notes.push(d.family + ' has no weight ' + d.want + ', so Display renders at ' + d.weight + '.');
    if (seen !== d.weight) notes.push('This practice page carries ' + d.family + ' at ' + seen + '. Your CSS asks for ' + d.weight + '.');
    if (d.rec && E.face(set, 'pullQuote').italic && !d.rec.files.some(function (x) { return x[1] === 'italic'; })) notes.push('The pull quote stands upright on this practice page. Your CSS asks for the italic.');
    all('[data-note]').forEach(function (n) { n.textContent = notes.join(' '); });
    if (flash && changed.length) {
      all('.s-live').forEach(function (p) {
        changed.forEach(function (r) { all('.type-' + r.replace(/[A-Z]/g, function (c) { return '-' + c.toLowerCase(); }), p).forEach(function (n) { n.classList.remove('is-new'); void n.offsetWidth; n.classList.add('is-new'); }); });
      });
      clearTimeout(draw.t); draw.t = setTimeout(function () { all('.is-new').forEach(function (n) { n.classList.remove('is-new'); }); }, 1600);
    }
    return changed;
  }

  /* ---------- opening: two sets on one page ---------- */
  (function () {
    var st = $('split-stage'), r = $('split-range'), touched = false, drag = false;
    function at(v) { v = Math.max(0, Math.min(100, v)); st.style.setProperty('--x', v + '%'); r.value = v; r.setAttribute('aria-valuetext', Math.round(v) + ' percent plain, ' + Math.round(100 - v) + ' percent in three fonts'); }
    function from(e) { var b = st.getBoundingClientRect(); at((e.clientX - b.left) / b.width * 100); }
    r.addEventListener('input', function () { touched = true; at(+r.value); });
    st.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button) return; touched = drag = true; from(e); try { st.setPointerCapture(e.pointerId); } catch (x) {} });
    st.addEventListener('pointermove', function (e) { if (drag) from(e); });
    ['pointerup', 'pointercancel'].forEach(function (n) { st.addEventListener(n, function () { drag = false; }); });
    if (calm) return at(46);
    at(88); var t0 = 0;
    (function go(t) { if (touched) return; if (!t0 && t) t0 = t; var p = Math.min(1, Math.max(0, ((t || 0) - t0 - 500) / 1500)); at(88 - 52 * (1 - Math.pow(1 - p, 3))); if (p < 1 || !t) requestAnimationFrame(go); })(0);
  })();

  /* ---------- 1 name ---------- */
  var nameIn = $('set-title'), saved = $('saved'), menu = $('new-menu'), newB = $('new-set'), saveT;
  function drawRoles(now) {
    var ul = $('roles-1'); ul.hidden = !named; if (!named) return;
    if (!ul.firstChild) E.ROLES.forEach(function (r) { var li = el('li'); li.append(el('b', null, label(r)), el('span')); ul.append(li); });
    E.ROLES.forEach(function (r, i) { ul.children[i].lastChild.textContent = now[r]; });
  }
  var ask = $('blank-set'), askHtml = ask.innerHTML, armed = false;
  function disarm() { armed = false; ask.innerHTML = askHtml; }
  function ready() { nameIn.disabled = false; nameIn.value = set.name; saved.textContent = 'Saved'; }
  newB.addEventListener('click', function () { var o = menu.hidden; menu.hidden = !o; newB.setAttribute('aria-expanded', o); disarm(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { menu.hidden = true; newB.setAttribute('aria-expanded', 'false'); newB.focus(); } });
  document.addEventListener('click', function (e) { if (!menu.hidden && !e.target.closest('.cs-new')) { menu.hidden = true; newB.setAttribute('aria-expanded', 'false'); } });
  $('blank-set').addEventListener('click', function () {
    if (named && chosen().length && !armed) { armed = true; var q = 'Replace ' + (set.name || 'Untitled set') + '? Your font choices will be cleared.'; ask.textContent = q + ' Press again'; T.say('name', q + ' Press again to replace it.'); return; }
    disarm(); extra = {}; set = E.blank(); named = true; save(); menu.hidden = true; newB.setAttribute('aria-expanded', 'false'); ready(); last = {}; undo = null; draw();
    $('toast-t').textContent = ''; $('undo').hidden = true;
    nameIn.focus(); nameIn.select(); T.say('name', 'You have 17 roles and no choices made yet. Type “Recipe site” as the name.');
  });
  nameIn.addEventListener('input', function () {
    set.name = nameIn.value.trim(); saved.textContent = 'Unsaved changes'; clearTimeout(saveT); names(); drawCode();
    saveT = setTimeout(keep, 500);
  });
  function keep() { if (!saveT) return; clearTimeout(saveT); saveT = 0; save(); saved.textContent = 'Saved'; if (set.name && set.name !== 'Untitled set') T.done('name', '“' + set.name + '” is saved, and the recipe page already wears the name.'); else T.say('name', 'Type a name of your own over “Untitled set”.'); }
  nameIn.addEventListener('change', keep); window.addEventListener('pagehide', keep); document.addEventListener('tut:reset', function () { clearTimeout(saveT); saveT = 0; });
  if (named) ready();

  /* ---------- 2 filter: the real list ---------- */
  var rows = window.CS_INDEX.split(';').map(function (s) { var p = s.split('|'); return { n: p[0], c: +p[1], b: +p[2] }; });
  var HINT = { b0: 'One file that runs from light to heavy.', b1: 'The letters get narrower or wider.', b2: 'The letters change shape for large or small sizes.', b4: 'A setting of the font’s own, such as slant.', b5: 'Every number is equally wide, so columns line up.', b6: 'Capitals drawn near the height of small letters.', b7: 'Spare versions of some letters.', b8: 'A line through the zero, so it never reads as an O.' };
  var GROUPS = [['Category', [['Serif', 0], ['Sans serif', 1], ['Display', 2], ['Handwriting', 3], ['Monospace', 4]]], ['Axes', [['Weight axis', 0], ['Width axis', 1], ['Optical size axis', 2], ['Italic', 3], ['Any other axis', 4]]], ['Features', [['Tabular figures', 5], ['Small caps', 6], ['Stylistic sets', 7], ['Slashed zero', 8]]]];
  var cats = {}, bits = {}, boxes = [], cv = $('field'), cx = cv.getContext('2d');
  GROUPS.forEach(function (g, gi) {
    var f = el('fieldset'), l = el('legend', null, g[0]); f.append(l);
    g[1].forEach(function (o) {
      var lab = el('label', 'cs-check'), i = el('input'), n = el('span', 'cs-n'); i.type = 'checkbox'; i.dataset.k = (gi ? 'b' : 'c') + o[1];
      lab.append(i, el('span', null, o[0]), n); f.append(lab); i.setAttribute('aria-label', o[0]);
      var h = HINT[i.dataset.k]; if (h) { var hp = el('p', 'cs-hint', h); hp.id = 'hint-' + i.dataset.k; i.setAttribute('aria-describedby', hp.id); f.append(hp); } boxes.push({ i: i, n: n, cat: !gi, v: o[1] });
      i.addEventListener('change', function () { (gi ? bits : cats)[o[1]] = i.checked; filter(true); });
    });
    $('filters').append(f);
  });
  var fmt = function (n) { return n.toLocaleString('en-US'); };
  function pass(r, skipCat) {
    if (!skipCat && Object.keys(cats).some(function (k) { return cats[k]; }) && !cats[r.c]) return false;
    for (var k in bits) if (bits[k] && !(r.b & (1 << k))) return false; return true;
  }
  var on = [];
  function field() {
    var w = cv.clientWidth; if (!w) return; var d = Math.min(2, window.devicePixelRatio || 1), c = w < 420 ? 7 : 13, cols = Math.floor(w / c), h = Math.ceil(rows.length / cols) * c, st = getComputedStyle(cv);
    cv.width = w * d; cv.height = h * d; cv.style.height = h + 'px'; cx.setTransform(d, 0, 0, d, 0, 0); var big = on.length <= 60;
    cx.fillStyle = st.getPropertyValue('--off'); rows.forEach(function (r, i) { if (!r.on) cx.fillRect(i % cols * c + 1, Math.floor(i / cols) * c + 1, c - 3, c - 3); });
    cx.fillStyle = st.getPropertyValue('--on'); rows.forEach(function (r, i) { if (r.on) { var e = big ? 2 : 0; cx.fillRect(i % cols * c + 1 - e, Math.floor(i / cols) * c + 1 - e, c - 3 + 2 * e, c - 3 + 2 * e); } });
  }
  /* Each name is set in its own font. The practice fonts are here already; the rest come from Google Fonts, cut down to the letters in the name. */
  var asked = {}, BARS = { Linefont: 1, Wavefont: 1 };       /* these two draw bars, so their names would not be readable */
  function nameFace(li, n) {
    if (BARS[n]) return;
    if (E.record(n)) { li.style.fontFamily = ff(n); return; }
    li.style.fontFamily = '"' + n + '", Inter, sans-serif'; if (n === 'Molle') li.style.fontStyle = 'italic';
    if (asked[n]) return; asked[n] = true;
    var l = el('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=' + n.replace(/ /g, '+') + (n === 'Molle' ? ':ital@1' : '') + '&text=' + encodeURIComponent(n) + '&display=swap'; document.head.append(l);
  }
  function filter(user) {
    on = rows.filter(function (r) { return (r.on = pass(r)); });
    boxes.forEach(function (b) { var n = b.cat ? rows.filter(function (r) { return r.c === b.v && pass(r, true); }).length : on.filter(function (r) { return r.b & (1 << b.v); }).length; b.n.textContent = fmt(n); });
    $('count').textContent = fmt(on.length); $('count-of').textContent = on.length === 1 ? 'family' : 'families';
    var any = boxes.some(function (b) { return b.i.checked; }); $('clear-filters').disabled = !any; field();
    var ul = $('names'); ul.textContent = '';
    if (any && on.length && on.length <= 40) on.forEach(function (r) { var li = el('li', null, r.n); nameFace(li, r.n); ul.append(li); });
    if (!user) return;
    if (cats[0] && bits[2] && bits[7]) T.done('narrow', 'From ' + fmt(rows.length) + ' families to ' + on.length + '. Fraunces is one of them, and it goes to the letter grid next.');
    else if (!any) T.say('narrow', 'All ' + fmt(rows.length) + ' families are back.');
    else if (!on.length) T.say('narrow', 'No font passes all of that. Untick one filter, or press Clear filters.');
    else T.say('narrow', fmt(on.length) + (on.length === 1 ? ' family is' : ' families are') + ' left. ' + (!cats[0] ? 'Tick Serif next.' : !bits[2] ? 'Tick Optical size axis next.' : 'Tick Stylistic sets next.'));
  }
  $('clear-filters').addEventListener('click', function () { cats = {}; bits = {}; boxes.forEach(function (b) { b.i.checked = false; }); filter(true); boxes[0].i.focus({ preventScroll: true }); });
  filter(); if (window.ResizeObserver) new ResizeObserver(field).observe(cv.parentNode);

  /* ---------- 3 letter grid ---------- */
  var chars = T.get('chars', 'a'), role = 'display', undo = null, tiles = {}, over = $('over'), ready3 = false, caught = T.get('caught', false) === true;
  if (typeof chars !== 'string') chars = 'a';
  $('tray-n').textContent = TRAY.length;
  $('all-fonts').addEventListener('click', function () { var o = $('grid').classList.toggle('is-all'); this.setAttribute('aria-expanded', o); this.textContent = o ? 'Show fewer fonts' : 'Show all ' + TRAY.length + ' fonts'; });
  /* Young Serif draws its 3 and 5 .19 em below the line. Lora and Gloock keep all of 350 on it. */
  ['Lora', 'Young Serif', 'Gloock'].forEach(function (f) {
    var b = el('button', 'cs-tile'), g = el('span', 'cs-glyph'), a = el('span', 'cs-glyph__a', '350'), o = el('span', 'cs-glyph__o', '350'); b.type = 'button'; b.dataset.catch = f; b.setAttribute('aria-label', f);
    g.setAttribute('aria-hidden', 'true'); a.style.fontFamily = ff(f); o.style.fontFamily = ff('Fraunces'); g.append(a, o); b.append(g, el('span', 'cs-tile__n', f)); $('catch').append(b);
    b.addEventListener('click', function () {
      if (!over.checked) return T.say('compare', f + ' looks fine alone. Tick Compare with Display above the grid, then look again.');
      if (f !== 'Young Serif') return T.say('compare', f + ' stands on the same line as the outline. Try another one.');
      caught = true; T.set('caught', true); drawCatch(); check3();
    });
  });
  function drawCatch() { $('catch').classList.toggle('is-over', over.checked); all('button', $('catch')).forEach(function (b) { b.setAttribute('aria-pressed', caught && b.dataset.catch === 'Young Serif'); }); }
  var clean = function (t) { return Array.from(t.replace(/\s+/g, '')).slice(0, 4).join(''); };
  ['Rg', 'Q', 'a', 'y', '&', '1'].forEach(function (c) { var b = el('button', 'cs-btn cs-sq', c); b.type = 'button'; b.addEventListener('click', function () { chars = c; $('chars').value = c; letters(); }); $('quick').append(b); });
  ['display', 'body', 'ui'].forEach(function (r) { var b = el('button', 'cs-chip', label(r)); b.type = 'button'; b.dataset.r = r; b.addEventListener('click', function () { role = r; draw(); T.say('compare', 'The next tile you press goes to ' + label(r) + '.'); }); $('grid-roles').append(b); });
  $('chars').value = chars;
  TRAY.forEach(function (f) {
    var li = el('li'), b = el('button', 'cs-tile'), g = el('span', 'cs-glyph'), a = el('span', 'cs-glyph__a'), o = el('span', 'cs-glyph__o'); b.type = 'button'; g.setAttribute('aria-hidden', 'true');
    a.style.fontFamily = ff(f.family); g.append(a, o); b.append(g, el('span', 'cs-tile__n', f.family)); li.append(b); tiles[f.family] = { li: li, b: b, a: a, o: o };
    b.addEventListener('click', function () { give(role, f.family, 'grid'); });
  });
  function sort() {
    var k = $('sort').value, nm = function (a, b) { return a.family.toLowerCase() < b.family.toLowerCase() ? -1 : 1; }, inf = function (x) { return x == null ? Infinity : x; };
    TRAY.slice().sort(k === 'name' ? nm : k === 'date' ? function (a, b) { return a.dateAdded === b.dateAdded ? nm(a, b) : a.dateAdded < b.dateAdded ? 1 : -1; } : k === 'popularity' ? function (a, b) { return inf(a.popularityRank) - inf(b.popularityRank) || nm(a, b); } : function (a, b) { return inf(a[k]) - inf(b[k]) || nm(a, b); })
      .forEach(function (f) { $('grid').append(tiles[f.family].li); });
  }
  function letters() {
    var n = Array.from(chars).length, s = { 1: 0.62, 2: 0.48, 3: 0.36, 4: 0.28 }[n] || 0.62; $('grid').style.setProperty('--g', s);
    TRAY.forEach(function (f) { var t = tiles[f.family]; t.a.textContent = t.o.textContent = chars || ' '; }); T.set('chars', chars); check3();
  }
  function drawGrid(now) {
    var d = now[role]; $('over-l').textContent = 'Compare with ' + label(role) + ' (' + d + ')';
    all('button', $('grid-roles')).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.r === role); var n = set.settings[b.dataset.r].candidates.length; b.textContent = label(b.dataset.r) + (n ? ' ' + n : ''); });
    $('grid').classList.toggle('is-over', over.checked); drawCatch();
    TRAY.forEach(function (f) { var t = tiles[f.family]; t.o.style.fontFamily = ff(d); t.b.setAttribute('aria-pressed', f.family === d); t.b.setAttribute('aria-label', f.family + (f.family === d ? ', on ' + label(role) : ', add to ' + label(role))); });
  }
  function check3() {
    if (!ready3) return; var d = E.family(set, 'display');
    if (!set.settings.display.candidates.length) return T.say('compare', caught ? 'You caught Young Serif. Now press Display, then Fraunces, to choose the headline.' : 'Press Display, then Fraunces, to choose the headline.');
    if (!over.checked) T.say('compare', d + ' has the headline. Tick Compare with Display to lay it over the rest.');
    else if (!caught) T.say('compare', 'The outline is ' + (role === 'display' ? d : E.family(set, role)) + '. Now catch the one that sinks, under the grid.');
    else T.done('compare', 'You caught it. Young Serif’s 3 and 5 hang below the line, and only the outline shows how far.');
  }
  over.addEventListener('change', function () { draw(); check3(); });
  $('sort').addEventListener('change', sort);
  $('chars').addEventListener('input', function (e) { if (e.isComposing) return; var c = clean(e.target.value); if (c !== e.target.value) e.target.value = c; chars = c; letters(); });
  function toast(t, can) { $('toast-t').textContent = t; $('undo').hidden = !can; }
  $('undo').addEventListener('click', function () { if (!undo) return; var u = undo; undo = null; set.settings[u.role] = JSON.parse(u.was); save(); draw(true); toast(label(u.role) + ' is back to ' + E.family(set, u.role) + '.', false); $('undo-said').textContent = $('toast-t').textContent; (tiles[u.fam] ? tiles[u.fam].b : $('chars')).focus({ preventScroll: true }); });
  function give(r, fam, where) {
    var was = JSON.stringify(set.settings[r]), same = E.family(set, r) === fam && set.settings[r].candidates.length, res = E.setFont(set, r, fam);
    if (res === 'full') { var m = label(r) + ' already holds 8 fonts. Pick one of those, or start again from Blank set in step 1.'; if (where === 'grid') toast(m, false); T.say(where === 'grid' ? 'compare' : where === 'rival' ? 'weigh' : 'choose', m); return; }
    if (!same) undo = { role: r, was: was, fam: fam };
    named = true; if (nameIn.disabled) ready(); save(); var ch = draw(true), n = set.settings[r].candidates.map(function (c) { return c.family; });
    toast(label(r) + ' now uses ' + fam + ' (' + n.length + ' of 8 fonts).', !same);
    if (where === 'grid') { if (r === 'display') check3(); else T.say('compare', 'That tile went to ' + label(r) + '. Press Undo, press Display, then press it again if you meant the headline.'); }
    if (where === 'pick') {
      var left = ['display', 'body', 'ui'].filter(function (x) { return !set.settings[x].candidates.length; }), msg = ch.length ? fam + ' restyled ' + ch.length + (ch.length === 1 ? ' role.' : ' roles.') : fam + ' was already there.';
      if (left.length) T.say('choose', msg + ' ' + (left.length === 1 ? label(left[0]) + ' is' : left.map(label).join(' and ') + ' are') + ' still to come.');
      else T.done('choose', msg + ' Three choices now dress 16 of the 17 roles. Code keeps JetBrains Mono.');
    }
  }
  function build() { sort(); letters(); ready3 = true; }
  build();

  /* ---------- 4 three fonts ---------- */
  var pick = 'display', extra = {}, OPT = { display: ['Fraunces', 'Lora', 'Young Serif', 'Gloock', 'Caprasimo', 'Outfit'], body: ['Sarabun', 'Inter', 'IBM Plex Serif', 'Crimson Pro', 'Work Sans'], ui: ['Afacad Flux', 'Inter', 'Outfit', 'Instrument Sans', 'IBM Plex Sans'] };
  ['display', 'body', 'ui'].forEach(function (r) { var b = el('button', 'cs-chip', label(r)); b.type = 'button'; b.dataset.r = r; b.addEventListener('click', function () { pick = r; drawPick(fontsOf()); T.say('choose', 'Now press the font ' + label(r) + ' should use.'); }); $('pick-roles').append(b); });
  function drawPick(now) {
    all('button', $('pick-roles')).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.r === pick); var has = chosen().indexOf(b.dataset.r) >= 0; b.textContent = (has ? '✓ ' : '') + label(b.dataset.r); b.setAttribute('aria-label', label(b.dataset.r) + (has ? ', has a font' : ', no font yet')); });
    var box = $('pick-fonts'), list = OPT[pick].slice(), d = now[pick], at = box.contains(document.activeElement) && document.activeElement.dataset.f;
    if (list.indexOf(d) < 0) extra[pick] = d; if (extra[pick]) list.unshift(extra[pick]);
    var key = pick + '|' + list.join();
    if (box.dataset.key !== key) {
      box.dataset.key = key; box.textContent = '';
      list.forEach(function (f) { var b = el('button', 'cs-font'); b.type = 'button'; b.dataset.f = f; var s = el('span', null, f); s.style.fontFamily = ff(f); b.append(s, el('small')); b.addEventListener('click', function () { give(pick, f, 'pick'); }); box.append(b); });
    }
    all('button', box).forEach(function (b) { var is = b.dataset.f === d; b.setAttribute('aria-pressed', is); b.lastChild.textContent = is ? 'On ' + label(pick) : 'Add to ' + label(pick); if (at === b.dataset.f && document.activeElement !== b) b.focus({ preventScroll: true }); });
  }
  function drawTree(now, changed) {
    var ul = $('tree'); if (!ul.firstChild) {
      var put = function (r, depth) { var li = el('li'); li.dataset.r = r; li.style.setProperty('--d', depth); li.append(el('b', null, label(r)), el('span'), el('i')); ul.append(li); E.ROLES.filter(function (x) { return E.SEEDS[x].from === r; }).forEach(function (x) { put(x, depth + 1); }); };
      ['display', 'body', 'code'].forEach(function (r) { put(r, 0); });
    }
    all('li', ul).forEach(function (li) { var r = li.dataset.r, src = E.source(set, r, 'family'); li.classList.toggle('is-own', src === r); li.classList.toggle('is-changed', changed.indexOf(r) >= 0); li.children[1].textContent = now[r]; li.children[2].textContent = src === r ? 'its own' : 'from ' + label(src); });
  }

  /* ---------- 5 rivals ---------- */
  function cands() { return set.settings.display.candidates; }
  function cur() { var f = E.family(set, 'display'); return cands().filter(function (c) { return c.family === f; })[0]; }
  function drawSwap(now) {
    var c = cands(), i = c.indexOf(cur()), one = c.length < 2; $('prev').disabled = $('next').disabled = one;
    $('swap-t').textContent = c.length ? 'Display: ' + now.display + ' (' + (i + 1) + ' of ' + c.length + ')' : 'Display: ' + now.display;
    var rival = now.display === 'Lora' || c.some(function (x) { return x.family === 'Lora'; }) ? 'Fraunces' : 'Lora', add = $('add-rival'); add.hidden = !one; add.dataset.f = rival; add.textContent = 'Add ' + rival + ' to Display';
    var k = cur(); $('verdict-f').textContent = now.display; all('button', $('verdict')).forEach(function (b) { b.disabled = !k; b.setAttribute('aria-pressed', !!k && k.verdict === b.dataset.v); });
    $('reason').disabled = !k; if (document.activeElement !== $('reason')) $('reason').value = k ? k.reason : '';
    var ul = $('verdicts'); ul.textContent = ''; c.forEach(function (x) { var li = el('li'); li.append(el('b', null, x.family), el('span', 'cs-v cs-v--' + (x.verdict || 'none'), x.verdict ? { keep: 'Keep', maybe: 'Maybe', no: 'No' }[x.verdict] : 'No verdict yet')); if (x.reason) li.append(el('i', null, x.reason)); ul.append(li); });
    /* two rivals at a time, each one the same set with only Display changed */
    var two = c.length < 3 ? c : c.slice(Math.min(i - i % 2, c.length - 2)).slice(0, 2), box = $('arrows');
    [0, 1].forEach(function (n) {
      var x = two[n], card = box.children[n]; if (!card) { card = el('div', 'cs-rival'); box.append(card); }
      var fam = x ? x.family : n ? '' : now.display, live = !!fam && fam === now.display; card.classList.toggle('is-live', live); card.classList.toggle('is-none', !fam);
      if (!fam) { card.textContent = 'Your rival goes here.'; sheet('css-rival-' + n, ''); return; }
      var copy = JSON.parse(JSON.stringify(set)); copy.settings.display.font.family = fam; copy.settings.display.links.family = false; sheet('css-rival-' + n, E.css(copy, '.s-rival-' + n));
      card.innerHTML = '<p class="cs-rival__n"><b>' + esc(fam) + '</b><span>' + (live ? 'On the page' : 'Waiting') + '</span></p><div class="rp s-rival-' + n + '"><p class="type-display">Tomato soup for a rainy Tuesday</p><p class="type-pull-quote">Wait for the dark edges.</p></div>';
    });
  }
  function step(by) { var c = cands(); if (c.length < 2) { T.say('weigh', 'Display has one font. Add a rival first.'); return; } var i = Math.max(0, c.indexOf(cur())); E.setFont(set, 'display', c[(i + by + c.length) % c.length].family); undo = null; $('undo').hidden = true; save(); draw(true); check5(); }
  function check5() {
    var f = E.family(set, 'display'), k = cur(), judged = cands().filter(function (c) { return c.verdict && c.reason.trim(); });
    if (cands().length > 1 && judged.length) T.done('weigh', 'You wrote down why. ' + f + ' is on the page, so ' + f + ' is the one the CSS will carry.');
    else T.say('weigh', !k ? 'Add a font to Display first.' : !k.verdict ? f + ' is on the page. Give it a verdict.' : 'Now write the reason, in words you would say out loud.');
  }
  $('prev').addEventListener('click', function () { step(-1); }); $('next').addEventListener('click', function () { step(1); });
  [$('arrows'), $('next').parentNode].forEach(function (n) { n.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1); } }); });
  $('add-rival').addEventListener('click', function (e) {
    var f = e.currentTarget.dataset.f, d = E.family(set, 'display'); if (!cands().length) E.setFont(set, 'display', d);
    give('display', f, 'rival'); $('next').focus({ preventScroll: true }); T.say('weigh', f + ' is on the page, and ' + d + ' waits one arrow away.');
  });
  all('button', $('verdict')).forEach(function (b) { b.addEventListener('click', function () { var k = cur(); if (!k) return; k.verdict = k.verdict === b.dataset.v ? null : b.dataset.v; save(); draw(); check5(); }); });
  $('reason').addEventListener('input', function (e) { var k = cur(); if (!k) return; k.reason = e.target.value; save(); drawSwap(fontsOf()); drawCode(); });
  $('reason').addEventListener('change', check5);

  /* ---------- 6 size, lock, phone ---------- */
  var view = 'desktop', size = $('size'), seenPhone = false;
  function locked() { return set.settings.display.locks.size === 'locked'; }
  function drawSize() {
    var v = set.settings.display.size.value, f = E.face(set, 'display'); size.value = v; size.disabled = $('less').disabled = $('plus').disabled = locked(); size.parentNode.classList.toggle('is-locked', locked()); size.parentNode.tabIndex = -1; $('size-o').textContent = v + ' px'; size.setAttribute('aria-valuetext', v + ' pixels');
    all('button', $('state')).forEach(function (b) { b.setAttribute('aria-pressed', (b.dataset.s === 'locked') === locked()); });
    all('button', $('view')).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.w === view); });
    $('sizes').textContent = view === 'phone' ? 'Display shows at ' + f.phone + ' px on a phone. Body stays at 17 px.' : 'Display shows at ' + v + ' px on a desktop.';
    var p = $('lock-page'); p.classList.toggle('is-phone', view === 'phone'); p.classList.toggle('is-desktop', view !== 'phone'); fit();
  }
  function fit() { var w = $('lock-frame').clientWidth, p = $('lock-page'); if (!w) return; var z = view === 'phone' ? 1 : Math.min(1, w / 720); p.style.width = view === 'phone' ? Math.min(390, w) + 'px' : w / z + 'px'; p.style.zoom = z; }
  if (window.ResizeObserver) new ResizeObserver(fit).observe($('lock-frame'));
  function check6() {
    var v = set.settings.display.size.value, f = E.face(set, 'display');
    if (locked() && v !== 64) T.say('lock', 'Locked at ' + v + ' px. Choose Editable and try 64.');
    else if (locked() && seenPhone) T.done('lock', '64 px is locked for the desktop, and phones get ' + f.phone + ' px.');
    else if (locked()) T.say('lock', 'Locked at 64 px. The size will not move until you choose Editable. Now press Phone.');
    else T.say('lock', v === 64 ? 'Display is 64 px. Now choose Locked.' : 'Display is ' + v + ' px. Take it to 64.');
  }
  size.addEventListener('input', function () { set.settings.display.size.value = +size.value; save(); draw(); }); size.addEventListener('change', check6);
  [['less', -1], ['plus', 1]].forEach(function (x) { $(x[0]).addEventListener('click', function () { var v = set.settings.display.size; v.value = Math.max(40, Math.min(96, v.value + x[1])); save(); draw(); check6(); }); });
  size.parentNode.addEventListener('click', function (e) { if (locked() && e.target === size.parentNode) T.say('lock', 'The lock held at ' + set.settings.display.size.value + ' px. Choose Editable to change it.'); });
  all('button', $('state')).forEach(function (b) { b.addEventListener('click', function () { if (b.dataset.s) set.settings.display.locks.size = 'locked'; else delete set.settings.display.locks.size; save(); draw(); check6(); }); });
  all('button', $('view')).forEach(function (b) { b.addEventListener('click', function () { view = b.dataset.w; if (view === 'phone') seenPhone = true; drawSize(); check6(); }); });

  /* ---------- 7 export ---------- */
  var kind = 'css';
  function slugName() { return (set.name || 'Untitled set').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'set'; }
  function text() { return kind === 'css' ? E.css(set) : E.json(set); }
  function fileName() { return slugName() + (kind === 'css' ? '.css' : '.characterstudy.json'); }
  function drawCode() {
    var lines = text().replace(/\n$/, '').split('\n'); $('file').textContent = fileName();
    $('code').firstChild.innerHTML = lines.map(function (l) { return /-(family|size): /.test(l) || /^@import|^\/\*/.test(l) || /"(family|name)":/.test(l) ? '<mark>' + esc(l) + '</mark>' : esc(l); }).join('\n');
    all('button', $('fmt')).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.f === kind); });
  }
  all('button', $('fmt')).forEach(function (b) { b.addEventListener('click', function () { kind = b.dataset.f; drawCode(); $('code').scrollTop = 0; T.say('export', kind === 'css' ? 'This is the CSS. Press Copy or Download.' : 'This is the whole set as JSON. Press Download and keep the file.'); }); });
  function took(how) { if (!chosen().length) return T.say('export', how + ' This is still the blank set. Choose fonts in step 4 first.'); $('file').textContent = fileName() + ' · ' + how.split(' ')[0]; var trio = ['display', 'body', 'ui'].map(function (r) { return E.family(set, r); }); T.done('export', how + ' ' + (kind === 'css' ? 'It carries ' + trio.filter(function (f, i) { return trio.indexOf(f) === i; }).join(', ').replace(/, ([^,]*)$/, ' and $1') + '.' : 'Keep it somewhere safe. Import brings the whole set back.')); }
  function fallback(t) { var a = el('textarea'); a.value = t; a.setAttribute('readonly', ''); a.className = 'pds-vh'; document.body.append(a); a.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); $('copy').focus({ preventScroll: true }); return ok; }
  $('copy').addEventListener('click', function () {
    var t = text(), yes = function () { took(kind === 'css' ? 'Copied the CSS.' : 'Copied the JSON.'); }, no = function () { if (fallback(t)) yes(); else T.say('export', 'The browser blocked the copy. Press Download for the same file.'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(yes, no); else no();
  });
  $('download').addEventListener('click', function () {
    var a = el('a'), u = URL.createObjectURL(new Blob([text()], { type: kind === 'css' ? 'text/css' : 'application/json' })); a.href = u; a.download = fileName(); document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); took('Downloaded the ' + (kind === 'css' ? 'CSS' : 'JSON') + ' file.');
  });

  draw();
})();
