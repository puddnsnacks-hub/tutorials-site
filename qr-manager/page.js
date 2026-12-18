/* QR Manager tutorial. The QR engine, the checker and the code rules come from the app itself (assets/qr-engine.js). */
(function () {
  'use strict';
  var Q = window.QRLesson, T = window.Tutorial;
  if (!Q || !T) return;
  var URL000 = 'https://qr.puddnsnacks.com/000', MIN = 60000, DAY = 86400000;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function pic(src, w, h, alt) { var i = el('img'); i.src = src; i.width = w; i.height = h; i.alt = alt; return i; }
  function slashed(n, text) { n.replaceChildren(); text.split('/').forEach(function (part, i, all) { n.appendChild(document.createTextNode(part + (i < all.length - 1 ? '/' : ''))); n.appendChild(el('wbr')); }); return n; }
  function bare(u) { return u.replace(/^https?:\/\//, '').replace(/\/$/, ''); }
  function when(t) { return new Date(t).toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); }
  function local(t) { var d = new Date(t), p = function (n) { return String(n).padStart(2, '0'); }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes()); }
  /* the flyer says Biscuit was last seen on 4/12, so practice starts the morning after */
  function morning() { return new Date(2026, 3, 13, 8).getTime(); }
  function matrix(style) { return Q.encode(Q.addressText(URL000, style.encoding)); }
  function svg(style) { return Q.toSvg(matrix(style), style); }
  function judge(style) { var t = Q.addressText(URL000, style.encoding); return Q.assess(Q.encode(t), style, t); }

  /* ---- the visitor's code, kept between steps and visits ---- */
  var S = T.get('work', null) || { doc: null, style: null, draft: { ink: '#e8b84a', bg: '#ffffff', encoding: 'mixed' }, printed: null, reprints: 0, clock: morning(), view: null, log: [], auto: false, restored: false, notes: {}, solved: false };
  function save() { T.set('work', S); }
  function now() { return S.view || S.clock; }
  function pass(minutes) { S.clock = now() + minutes * MIN; S.view = null; if (S.doc) S.doc = Q.applyDueChanges(S.doc, new Date(S.clock)); }
  var SKIPPED = 'Created with the practice name and link, because you skipped ahead. Press Create code to make it yours.';
  function need() {
    if (S.doc) return;
    S.doc = Q.createCode({ id: '000', name: 'Lost cat flyer: Biscuit', destination: 'https://example.com/biscuit/lost', now: new Date(S.clock) });
    S.auto = true; T.say('name', SKIPPED);
  }
  function inkStyle() { return S.printed ? S.printed.style : (S.style || Q.DEFAULT_STYLE); }
  function opens() { return S.doc ? Q.resolveDestination(Q.toRedirectRecord(S.doc), new Date(now())) : { url: 'https://example.com/biscuit/lost' }; }

  /* ---- the phone: what a scan opens, from the app's own redirect rule ---- */
  function fallback(reason) { var d = new DOMParser().parseFromString(Q.fallbackHtml(reason), 'text/html'); return { h: $('h1', d).textContent, p: $('main p', d).textContent }; }
  function screen(out) {
    var f = document.createDocumentFragment(), b = el('div', 'qr-page__body'), bar, u;
    if (out.blind) { f.appendChild(el('p', 'qr-page__bar', 'Camera')); b.className += ' qr-page__body--mid'; b.appendChild(el('p', 'qr-page__h', 'No code found.')); b.appendChild(el('p', '', 'The ink is too hard to read.')); f.appendChild(b); return f; }
    if (out.reason) {
      var w = fallback(out.reason); f.appendChild(el('p', 'qr-page__bar', 'qr.puddnsnacks.com/000'));
      b.className += ' qr-page__body--mid'; b.appendChild(pic('assets/hat.webp', 160, 160, '')); b.appendChild(el('p', 'qr-page__h', w.h)); b.appendChild(el('p', '', w.p)); f.appendChild(b); return f;
    }
    u = bare(out.url); bar = slashed(el('p', 'qr-page__bar'), u); f.appendChild(bar);
    if (/^example\.com\/biscuit\/lost$/.test(u)) {
      b.appendChild(el('p', 'qr-page__h', 'Have you seen Biscuit?')); b.appendChild(pic('assets/lost.webp', 424, 606, 'Biscuit, an orange tabby with a white chest.')); b.appendChild(el('p', '', 'Last seen near Maple Ave and 7th St.'));
    } else if (/^example\.com\/biscuit\/home$/.test(u)) {
      b.appendChild(el('p', 'qr-page__h', 'Biscuit is home.')); b.appendChild(pic('assets/home.webp', 480, 600, 'Biscuit held up in a kitchen, home again.')); b.appendChild(el('p', '', 'Thank you to everyone who looked.'));
    } else { b.className += ' qr-page__body--mid'; b.appendChild(el('p', 'qr-page__h', 'Your page opens here.')); b.appendChild(el('p', '', 'Practice shows the address and does not load it.')); }
    f.appendChild(b); return f;
  }
  function show(fig, out) {
    var s = $('[data-screen]', fig), k = JSON.stringify(out);
    if (s.dataset.k === k) return;
    var first = !s.dataset.k; s.dataset.k = k; s.replaceChildren(screen(out));
    if (!first) { s.classList.remove('is-new'); void s.offsetWidth; s.classList.add('is-new'); }
  }

  function strip(n, out) {
    var w = out.reason ? fallback(out.reason) : null, u = out.url ? bare(out.url) : '';
    $('span', n).textContent = out.blind ? 'Camera' : w ? 'qr.puddnsnacks.com/000' : u;
    $('b', n).textContent = out.blind ? 'No code found.' : w ? w.h : /^example\.com\/biscuit\/lost$/.test(u) ? 'Have you seen Biscuit?' : /^example\.com\/biscuit\/home$/.test(u) ? 'Biscuit is home.' : 'Your page opens here.';
  }
  function off() { return !!S.doc && S.doc.status !== 'active'; }

  /* ---- draw everything that shows the code ---- */
  var seen = {};
  function readable(style) { var k = style.ink + style.bg + style.encoding; if (!(k in seen)) seen[k] = judge(style).severity !== 'fail'; return seen[k]; }
  function draw() {
    var st = inkStyle(), art = svg(st), out = opens();
    if (!readable(st)) out = { blind: true };
    $$('.qr-stage').forEach(function (g) {
      $('[data-code]', g).innerHTML = art;
      $('[data-flycap]', g).textContent = S.printed ? 'Printed ' + when(S.printed.at) + ' · Reprints: ' + S.reprints : 'Not printed yet';
      var night = g.classList.contains('qr-stage--night'), t = night ? evening() : now(), h = new Date(t).getHours();
      $('[data-phonecap]', g).textContent = 'Scanned ' + when(t);
      if (night) g.classList.toggle('is-night', h >= 19 || h < 9);
      g.classList.toggle('is-retired', !!S.doc && S.doc.status === 'retired');
      show($('[data-phone]', g), out);
    });
    $$('[data-strip]').forEach(function (n) { strip(n, out); });
    $$('[data-off]').forEach(function (n) { n.hidden = !off(); if (off()) $('p', n).textContent = 'This code is ' + S.doc.status + ', so every scan gets a short note.'; });
    if (S.doc) $$('[data-name]').forEach(function (n) { n.textContent = S.doc.name; });
    drawCreate(); drawHistory(); drawSchedule(); drawStatus(); drawPrint(); drawEnd(art);
  }
  /* An error shows beside the field, marks the field, and is spoken by the step's result line. */
  function fail(form, err) {
    var p = $('.qr-err', form), m = err ? 'Error: ' + err.message : '', bad = !err ? '' : /destination|https?/i.test(m) ? '[inputmode=url]' : /date|minute/i.test(m) ? '[type=datetime-local]' : '[type=text]';
    p.hidden = !err; p.textContent = m;
    $$('input', form).forEach(function (i) { if (bad && i === $(bad, form)) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); });
    if (err) T.say(form.closest('.tut-step').id, m);
  }
  function attempt(form, fn) { try { fail(form); fn(); save(); draw(); return true; } catch (e) { fail(form, e); return false; } }

  /* ---- opening: four states of one flyer ---- */
  var hero = $('#hero-stage'), HERO = { lost: { url: 'https://example.com/biscuit/lost' }, paused: { reason: 'paused' }, retired: { reason: 'retired' } };
  show($('[data-phone]', hero), HERO.lost);
  $$('[data-hero]').forEach(function (b) { b.addEventListener('click', function () { press('[data-hero]', b); show($('[data-phone]', hero), HERO[b.dataset.hero]); }); });
  function press(group, b) { $$(group).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); }

  /* ---- 1 name ---- */
  var fc = $('#f-create'), cName = $('#c-code'), cUrl = $('#c-dest'), start = matrix(Q.DEFAULT_STYLE);
  function preview() {
    var m = matrix(Q.DEFAULT_STYLE), moved = 0; for (var i = 0; i < m.data.length; i++) if (m.data[i] !== start.data[i]) moved++;
    $('[data-moved]').textContent = moved + ' of ' + m.data.length; slashed($('[data-dest]'), bare(S.doc && !S.auto ? (opens().url || S.doc.destinations[S.doc.destinations.length - 1].url) : cUrl.value) || 'nothing yet');
  }
  cUrl.addEventListener('input', preview);
  fc.addEventListener('submit', function (e) {
    e.preventDefault(); if (S.doc && !S.auto) return;
    if (attempt(fc, function () {
      var made = Q.createCode({ id: '000', name: cName.value, destination: cUrl.value, now: new Date(S.clock) });
      /* a visitor who skipped ahead keeps the history made since, and gets their own name and first link */
      if (S.auto) { S.doc.name = made.name; S.doc.destinations[0].url = made.destinations[0].url; S.auto = false; } else S.doc = made;
    })) { $('#c-title').focus();
      T.done('name', '“' + S.doc.name + '” now has an address for good. The link behind it can change any time.');
    }
  });
  function drawCreate() {
    var mine = !!S.doc && !S.auto;
    if (mine) { cName.value = S.doc.name; cUrl.value = S.doc.destinations[0].url; }
    $('#c-title').textContent = mine ? 'Code 000' : 'New code';
    cName.readOnly = cUrl.readOnly = mine; $('button', fc).hidden = mine; preview();
  }

  /* ---- 2 style ---- */
  var verdict = $('#verdict'), timer, last = null;
  function field(k) {
    var p = $('#' + k + '-pick'), t = $('#' + k + '-hex');
    p.addEventListener('input', function () { t.value = p.value; S.draft[k] = p.value; wrong(k); studio(); });
    t.addEventListener('input', function () {
      var v = t.value.trim().toLowerCase();
      if (/^#[0-9a-f]{6}$/.test(v)) { wrong(k); S.draft[k] = v; studio(); } else wrong(k, !/^#?[0-9a-f]{0,6}$/.test(v));
    });
    t.addEventListener('change', function () { var ok = /^#[0-9a-f]{6}$/.test(t.value.trim().toLowerCase()); wrong(k, !ok); if (ok) fields(); });
  }
  function wrong(k, on) {
    var p = $('#' + k + '-err'), t = $('#' + k + '-hex'); p.hidden = !on;
    p.textContent = on ? 'Error: Use # and six digits or letters A to F, such as #005167. The code keeps ' + (S.draft[k] === 'transparent' ? 'its background' : S.draft[k]) + ' until then.' : '';
    if (on) t.setAttribute('aria-invalid', 'true'); else t.removeAttribute('aria-invalid');
  }
  function fields() { wrong('ink'); wrong('bg');
    var clear = S.draft.bg === 'transparent';
    $('#ink-pick').value = $('#ink-hex').value = S.draft.ink; $('#bg-pick').value = $('#bg-hex').value = clear ? '#ffffff' : S.draft.bg;
    $('#bg-pick').disabled = $('#bg-hex').disabled = clear; $('#s-clear').checked = clear; $('#s-compact').checked = S.draft.encoding === 'upper';
  }
  var told = false; /* stays quiet until the visitor changes something */
  function studio(quick) {
    var m = matrix(S.draft), art = svg(S.draft), sizes = $('#s-sizes');
    $('#s-big').innerHTML = art; $('#s-big').classList.toggle('is-clear', S.draft.bg === 'transparent');
    sizes.replaceChildren(); [128, 64, 32].forEach(function (n) { var d = el('span', 'qr-s' + n); d.innerHTML = art; sizes.appendChild(d); });
    $('#s-enc').textContent = 'Encodes ' + Q.addressText(URL000, S.draft.encoding) + ' · ' + m.size + '×' + m.size + ' modules · version ' + m.version + ' · prints down to about ' + Q.minPrintMm(m) + ' mm';
    last = null; clearTimeout(timer); if (quick) check(); else timer = setTimeout(check, 120);
  }
  function check() {
    last = judge(S.draft); verdict.dataset.s = last.severity; verdict.replaceChildren();
    verdict.appendChild(el('b', '', last.severity === 'ok' ? '✓ Scannable. Contrast ' + last.contrast.toFixed(1) + ':1.' : last.severity === 'warning' ? '! Warning: may be unreliable.' : '✕ Problem: unlikely to scan.'));
    last.findings.forEach(function (f) { verdict.appendChild(el('span', '', f.text)); });
    if (told) T.say('style', last.severity === 'ok' ? 'This one reads, at ' + last.contrast.toFixed(1) + ':1. Press Save style.' : last.severity === 'warning' ? 'This one may fail on some phones. Keep going until it says Scannable.' : 'The test scan cannot read this one. Try a darker ink.');
    told = true;
  }
  field('ink'); field('bg');
  $('#s-clear').addEventListener('change', function (e) { S.draft.bg = e.target.checked ? 'transparent' : '#ffffff'; fields(); studio(); });
  $('#s-compact').addEventListener('change', function (e) { S.draft.encoding = e.target.checked ? 'upper' : 'mixed'; studio(); });
  $$('[data-try]').forEach(function (b) { b.addEventListener('click', function () { var c = b.dataset.try.split(','); S.draft.ink = c[0]; S.draft.bg = c[1]; fields(); studio(true); }); });
  $('#s-save').addEventListener('click', function () {
    if (!last) { clearTimeout(timer); check(); }
    fields();
    S.style = Q.validateStyle(S.draft); save(); draw();
    var tail = S.printed ? ' The printed flyer keeps its old ink until you print it again.' : '';
    if (last.severity === 'fail') T.say('style', 'Saved, and the app lets you, but the test scan could not read it. Darken the ink.');
    else if (last.severity === 'warning') T.say('style', 'Saved with a warning. Aim for Scannable before you print.');
    else T.done('style', 'Saved. The checker read your code back at ' + last.contrast.toFixed(1) + ':1.' + tail);
  });
  (function () { var u = matrix({ encoding: 'upper' }).size, m = matrix({ encoding: 'mixed' }).size; $('[data-small]').textContent = u + '×' + u; $('[data-big]').textContent = m + '×' + m; })();

  /* ---- 3 print ---- */
  function slug() { return '000-' + ((S.doc && S.doc.name) || 'lost cat flyer').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase(); }
  function give(blob, name, from) { var a = el('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 10000); var m = 'Downloaded ' + name + '. It opens whatever 000 points to.'; if (from.closest('#finish')) $('#end-note').textContent = m; else T.say('print', m); }
  $$('[data-x]').forEach(function (b) {
    b.addEventListener('click', function () {
      var st = S.style || Q.DEFAULT_STYLE, m = matrix(st), kind = b.dataset.x, mm = Number($('#x-pdf').value);
      if (kind === 'svg') return give(new Blob([Q.toSvg(m, st)], { type: 'image/svg+xml' }), slug() + '.svg', b);
      if (kind === 'pdf') return give(new Blob([Q.toPdf(m, st, mm)], { type: 'application/pdf' }), slug() + '-' + mm + 'mm.pdf', b);
      var r = Q.toRgba(m, st, Math.max(1, Math.round(Number($('#x-png').value) / (m.size + Q.QUIET_ZONE * 2)))), c = el('canvas');
      c.width = r.width; c.height = r.height; c.getContext('2d').putImageData(new ImageData(r.data, r.width, r.height), 0, 0);
      c.toBlob(function (x) { if (x) give(x, slug() + '-' + r.width + 'px.png', b); else T.say('print', 'This browser could not draw the PNG. Try the SVG.'); }, 'image/png');
    });
  });
  $('#p-print').addEventListener('click', function () {
    need(); var st = S.style || Q.DEFAULT_STYLE; pass(40);
    if (S.printed) S.reprints++;
    S.printed = { style: JSON.parse(JSON.stringify(st)), at: S.clock }; S.log.push({ t: S.clock, text: S.reprints ? 'Printed again' : 'Printed and stapled to the pole' }); save(); draw();
    T.done('print', readable(st) ? 'On the pole. Nothing you do next will touch this ink.' : 'On the pole, but the phone finds nothing. Go back to the style, fix the ink and print it again.');
  });
  function drawPrint() { $('#p-print').textContent = S.printed ? 'Print it again' : 'Print the practice flyer'; }

  /* ---- 4 repoint and restore ---- */
  var fr = $('#f-repoint');
  function reach() { var o = opens(); return o.url ? 'The flyer did not change, and every scan now opens ' + bare(o.url) + '.' : 'The destination is saved, and scanners see it once the code is Active again.'; }
  fr.addEventListener('submit', function (e) {
    e.preventDefault(); need();
    var same = false;
    if (attempt(fr, function () { Q.validateUrl($('#r-dest').value); pass(150); var d = Q.repoint(S.doc, $('#r-dest').value, new Date(S.clock)); same = d === S.doc; S.doc = d; })) {
      if (same) { T.say('repoint', off() ? 'The code already holds that link, and it is ' + S.doc.status + '. Press Set it to Active.' : 'The code already opens that link. Change it and save again.'); return; }
      S.restored = false; save();
      if (T.isDone('repoint')) T.done('repoint', reach()); else T.say('repoint', reach() + (off() ? '' : ' Now press Restore on the old link.'));
    }
  });
  function drawHistory() {
    var list = $('#history'), doc = S.doc; list.replaceChildren();
    if (!doc) { list.appendChild(el('li', '', 'No links yet. Save one to start the list.')); return; }
    doc = Q.applyDueChanges(doc, new Date(now()));
    doc.destinations.map(function (d, i) { return [d, i]; }).reverse().forEach(function (x) {
      var d = x[0], li = el('li'), t = el('div'); t.appendChild(el('b', '', bare(d.url))); t.appendChild(el('span', '', when(d.from) + ' to ' + (d.to ? when(d.to) : 'now'))); li.appendChild(t);
      if (!d.to) li.appendChild(el('span', 'qr-now', 'Current'));
      else {
        var b = el('button', 'qr-btn', 'Restore'); b.type = 'button'; b.setAttribute('aria-label', 'Restore ' + bare(d.url));
        b.addEventListener('click', function () {
          if (!attempt(fr, function () { pass(25); S.doc = Q.revertTo(S.doc, x[1], new Date(S.clock)); })) return;
          S.restored = true; save(); (off() ? T.say : T.done)('repoint', 'Restored. ' + reach()); var first = $('#history .qr-btn'); if (first) first.focus();
        });
        li.appendChild(b);
      }
      list.appendChild(li);
    });
  }

  /* ---- 5 schedule ---- */
  var fs = $('#f-sched'), at = $('#d-at'), range = $('#d-range'), touched = false;
  /* Until something is scheduled, this step happens at eight in the evening. */
  function evening() { if (S.doc && S.doc.scheduled.length) return now(); var d = new Date(now()); if (d.getHours() < 20) d.setHours(20, 0, 0, 0); return d.getTime(); }
  function nine() { var from = evening(), d = new Date(from); if (d.getHours() >= 9) d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); if (d.getTime() - from < 12 * 60 * MIN) d.setDate(d.getDate() + 1); return d.getTime(); }
  $('#d-zone').textContent = 'Your local time (' + Intl.DateTimeFormat().resolvedOptions().timeZone + ').';
  at.addEventListener('input', function () { touched = true; });
  fs.addEventListener('submit', function (e) {
    e.preventDefault(); need();
    if (attempt(fs, function () {
      var d = new Date(at.value), t = evening();
      S.doc = Q.scheduleChange(S.doc, { id: 'p' + S.doc.scheduled.length + '-' + t, at: isNaN(d) ? '' : d.toISOString(), url: $('#d-dest').value }, new Date(t));
      S.clock = t; S.view = null; S.doc = Q.applyDueChanges(S.doc, new Date(t));
      S.end = Math.max.apply(null, S.doc.scheduled.map(function (s) { return +new Date(s.at); }));
    })) T.say('schedule', off() ? 'Scheduled, but this code is ' + S.doc.status + ', so the phone keeps the short note. Press Set it to Active.' : 'Scheduled. The phone still opens the old page. Drag the practice clock past ' + when(S.end) + '.');
  });
  range.addEventListener('input', function () {
    S.view = S.clock + Number(range.value) * 15 * MIN; save(); draw();
    if (S.view >= S.end) switched();
  });
  function switched() { var o = opens(); if (o.url) T.done('schedule', 'The switch happened on its own, and the phone opens ' + bare(o.url) + '.'); else T.say('schedule', 'The link switched on time, but this code is ' + S.doc.status + '. Press Set it to Active to see it.'); }
  function drawSchedule() {
    var list = $('#scheduled'), has = S.doc && S.doc.scheduled.length > 0, span;
    if (!touched) at.value = local(nine());
    $('#d-list').hidden = !has; $('#d-clock').hidden = !has || S.clock >= S.end; if (!has) return;
    span = Math.ceil((S.end - S.clock + 180 * MIN) / (15 * MIN)); range.max = span; range.value = Math.round((now() - S.clock) / (15 * MIN));
    $('#d-now').textContent = when(now()); range.setAttribute('aria-valuetext', when(now()));
    list.replaceChildren(); S.doc.scheduled.forEach(function (s) {
      var li = el('li'), t = el('div'), gone = +new Date(s.at) <= now(); t.appendChild(el('b', '', bare(s.url))); t.appendChild(el('span', '', (gone ? 'live since ' : 'from ') + when(s.at))); li.appendChild(t);
      if (gone) li.appendChild(el('span', 'qr-now', 'Live'));
      else { var b = el('button', 'qr-btn', 'Cancel'); b.type = 'button'; b.setAttribute('aria-label', 'Cancel the change to ' + bare(s.url)); b.addEventListener('click', function () { attempt(fs, function () { S.doc = Q.cancelScheduled(S.doc, s.id, new Date(S.clock)); if (S.doc.scheduled.length) S.end = Math.max.apply(null, S.doc.scheduled.map(function (z) { return +new Date(z.at); })); else S.view = null; }); T.say('schedule', 'Canceled. The code keeps its current link.'); at.focus(); }); li.appendChild(b); }
      list.appendChild(li);
    });
  }

  /* ---- 6 scans ---- */
  var D = window.QR_SCANS, view = { scope: 'one', field: 'scans', days: 30 }, chart = $('#chart');
  function tally(rows, key) { var m = {}; rows.forEach(function (r) { var k = key(r); m[k] = (m[k] || 0) + 1; }); return Object.keys(m).map(function (k) { return [k, m[k]]; }).sort(function (a, b) { return b[1] - a[1]; }); }
  function rows() { return D.rows.filter(function (r) { return (view.scope === 'one' ? r[0] === 4 : r[0] !== 12) && r[1] < view.days; }); }
  function bars(items, label, ends) {
    var f = el('figure', 'qr-bars'), g = el('div', 'qr-bars__g'), max = Math.max.apply(null, items.map(function (i) { return i[1]; }).concat(1)), e = el('div', 'qr-bars__x'), top = items.reduce(function (a, b) { return b[1] > a[1] ? b : a; });
    g.setAttribute('role', 'img'); g.setAttribute('aria-label', label + '. Busiest: ' + top[0] + ', ' + top[1] + ' scans.');
    items.forEach(function (i) { var b = el('span'); b.style.height = (i[1] / max * 100) + '%'; b.title = i[0] + ': ' + i[1]; g.appendChild(b); });
    ends.forEach(function (x) { e.appendChild(el('span', '', x)); });
    f.appendChild(el('figcaption', '', label + '. Busiest: ' + top[0] + ', with ' + top[1] + '.')); f.appendChild(g); f.appendChild(e); return f;
  }
  function ranked(items) { var o = el('ol', 'qr-rank'), max = items[0][1]; items.forEach(function (i) { var li = el('li'), b = el('i'); b.style.width = (i[1] / max * 100) + '%'; li.appendChild(el('span', '', i[0])); li.appendChild(el('b', '', String(i[1]))); li.appendChild(b); o.appendChild(li); }); return o; }
  function map(rs) {
    var NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), land = document.createElementNS(NS, 'path'), t = tally(rs, function (r) { return r[3]; }), max = t[0][1];
    s.setAttribute('viewBox', '40 0 900 610'); s.setAttribute('class', 'qr-map'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'Map of the United States with one circle for each city that scanned.');
    land.setAttribute('d', window.QR_MAP); land.setAttribute('class', 'qr-map__land'); s.appendChild(land);
    t.forEach(function (x) { var c = document.createElementNS(NS, 'circle'), p = D.cities[x[0]]; c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.setAttribute('r', 8 + Math.sqrt(x[1] / max) * 34); s.appendChild(c); });
    return s;
  }
  function explore() {
    var rs = rows(), f = view.field, i, list = [], by = {};
    $('#e-n').textContent = rs.length; $('#e-l').textContent = 'sample scans, ' + (view.scope === 'one' ? 'this flyer' : 'all codes') + '. ' + (view.days > 90 ? 'All sample dates' : view.days > 7 ? 'Sample month, Sep 18 to Oct 17' : 'Sample week, Oct 11 to Oct 17');
    if (view.scope === 'all' && f === 'location' && view.days === 30 && !S.listed) { S.listed = true; save(); T.say('scans', 'The list is open. Pick the city outside Texas with the most scans.'); }
    asks();
    chart.replaceChildren(); if (!rs.length) { chart.appendChild(el('p', '', 'No scans in this range.')); return; }
    if (f === 'scans') {
      var n = view.days > 90 ? Math.max.apply(null, rs.map(function (r) { return r[1]; })) + 1 : view.days, day = function (a) { return new Date(2026, 9, 17 - a).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
      rs.forEach(function (r) { by[r[1]] = (by[r[1]] || 0) + 1; }); for (i = n - 1; i >= 0; i--) list.push([day(i), by[i] || 0]);
      chart.appendChild(bars(list, 'Scans per day', [day(n - 1), day(0)]));
    } else if (f === 'time') {
      var hour = function (h) { return (h % 12 || 12) + (h < 12 ? ' am' : ' pm'); }; rs.forEach(function (r) { by[r[2]] = (by[r[2]] || 0) + 1; }); for (i = 0; i < 24; i++) list.push([hour(i), by[i] || 0]);
      chart.appendChild(bars(list, 'Scans by hour of day', ['12 am', '12 pm', '11 pm']));
    } else if (f === 'location') { var w = el('div', 'qr-loc'); w.appendChild(map(rs)); w.appendChild(ranked(tally(rs, function (r) { return D.cities[r[3]].n; }))); chart.appendChild(w); }
    else { var c = { device: [4, D.dev], os: [5, D.os], referrer: [6, D.ref] }[f]; chart.appendChild(ranked(tally(rs, function (r) { return c[1][r[c[0]]]; }))); }
  }
  function asks() {
    $$('[data-city]').forEach(function (b) { if (S.listed) b.removeAttribute('aria-disabled'); else b.setAttribute('aria-disabled', 'true'); });
    $('#ask-k').hidden = !!S.listed; if (S.solved) press('[data-city]', $('[data-city="Los Angeles"]'));
  }
  ['scope', 'field', 'days'].forEach(function (k) { $$('[data-' + k + ']').forEach(function (b) { b.addEventListener('click', function () { view[k] = k === 'days' ? Number(b.dataset.days) : b.dataset[k]; press('[data-' + k + ']', b); explore(); }); }); });
  $$('[data-city]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = tally(D.rows.filter(function (r) { return r[0] !== 12 && r[1] < 30 && !/, TX$/.test(D.cities[r[3]].n); }), function (r) { return D.cities[r[3]].n; }), mine = t.filter(function (x) { return x[0].indexOf(b.dataset.city) === 0; })[0];
      if (!S.listed) { T.say('scans', 'Press All codes, 30 days and Location first. The answers open with the city list.'); return; }
      if (mine === t[0]) { S.solved = true; save(); T.done('scans', 'Yes. ' + b.dataset.city + ' had ' + mine[1] + ' in the sample month, and ' + t[1][0].split(',')[0] + ' had ' + t[1][1] + '.'); }
      else if (S.solved) T.say('scans', b.dataset.city + ' had ' + mine[1] + '. The answer is still ' + t[0][0].split(',')[0] + ', with ' + t[0][1] + '.');
      else { T.say('scans', b.dataset.city + ' had ' + mine[1] + ', and another city had more. Read the list again.'); }
      press('[data-city]', S.solved ? $('[data-city="Los Angeles"]') : b);
    });
  });

  /* ---- 7 pause, retire, archive ---- */
  var fstat = $('#f-status');
  fstat.addEventListener('submit', function (e) {
    e.preventDefault(); need(); var v = fstat.elements.status.value; if (v === S.doc.status) { T.say('retire', 'The code is already ' + v + '. Pick another status.'); return; }
    pass(v === 'retired' ? 59 * 24 * 60 : 24 * 60); S.doc = Q.setStatus(S.doc, v, new Date(S.clock));
    S.log.push({ t: S.clock, text: v === 'active' ? 'Active again' : v === 'paused' ? 'Paused' : 'Retired' }); save(); draw();
    if (v !== 'active') S.notes[v] = true; save();
    var both = S.notes.paused && S.notes.retired;
    if (v === 'retired') (both ? T.done : T.say)('retire', both ? 'Retired. The flyer can fade in peace, and the address is never given to anyone else.' : 'Retired works too. Set it to Paused once to see the difference.');
    else if (v === 'paused') (both ? T.done : T.say)('retire', both ? 'Paused. You have seen both notes, and neither one is a dead link.' : 'Paused. The same flyer now opens a short note. Next, choose Retired and save.');
    else T.say('retire', 'Active. Scans open your link again.');
  });
  $('#a-btn').addEventListener('click', function () {
    need(); S.doc = Q.setArchived(S.doc, !S.doc.archived, new Date(now())); save(); draw();
    $('#a-note').textContent = S.doc.archived ? 'Archived. It is out of the library; scanners are unaffected.' : 'Restored to the library.';
  });
  function drawStatus() { var v = S.doc ? S.doc.status : 'active'; fstat.elements.status.value = v; $('#a-btn').textContent = S.doc && S.doc.archived ? 'Restore to library' : 'Archive code'; }

  /* steps 4 and 5 on a code that is paused or retired */
  $$('[data-off] button').forEach(function (b) {
    b.addEventListener('click', function () {
      var id = b.closest('.tut-step').id; pass(60); S.doc = Q.setStatus(S.doc, 'active', new Date(S.clock)); S.log.push({ t: S.clock, text: 'Active again' }); save(); draw();
      var due = S.doc.scheduled.length && S.clock >= S.end;
      if (id === 'schedule' && due) switched();
      else if (id === 'repoint' && S.restored) T.done('repoint', 'Active again. ' + reach());
      else T.say(id, 'Active again, and the phone opens ' + bare(opens().url) + '.');
      $('[type=submit]', b.closest('.tut-step')).focus({ preventScroll: true });
    });
  });

  /* ---- the finished flyer ---- */
  function drawEnd(art) {
    var end = $('#finish'), life = [], list = $('#life'); $('[data-code]', end).innerHTML = art; end.classList.toggle('is-retired', !!S.doc && S.doc.status === 'retired');
    if (S.doc) Q.applyDueChanges(S.doc, new Date(now())).destinations.forEach(function (d, i) { life.push({ t: +new Date(d.from), text: (i ? 'Repointed to ' : 'Created, opening ') + bare(d.url) }); });
    life = life.concat(S.log).sort(function (a, b) { return a.t - b.t; }); list.replaceChildren();
    life.forEach(function (x) { var li = el('li'); li.appendChild(el('span', '', when(x.t))); li.appendChild(el('b', '', x.text)); list.appendChild(li); });
    $('#life-none').hidden = life.length > 0; list.hidden = !life.length;
    $('[data-endh]').textContent = S.reprints ? 'One flyer, printed ' + (S.reprints + 1) + ' times' : 'One flyer, one printing';
  }

  fields(); studio(true); explore(); draw();
  if (S.auto && !T.isDone('name')) T.say('name', SKIPPED);
  if (S.style && ['ink', 'bg', 'encoding'].some(function (k) { return S.style[k] !== S.draft[k]; })) check();
})();
