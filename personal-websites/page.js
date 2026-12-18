/* Find your way around a trip site. The practice site runs on one list of events, the way the real ones do:
   the calendar, the map, the trips, the search and the saved cards are all drawn from it. */
(function () {
  'use strict';
  var Shell = window.Tutorial, T = Object.create(Shell), $ = function (q, r) { return (r || document).querySelector(q); };
  var $$ = function (q, r) { return Array.prototype.slice.call((r || document).querySelectorAll(q)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var norm = function (s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- the list ---------- */
  var DAYS = { '2027-05-14': ['Fri', 'Friday', 14], '2027-05-15': ['Sat', 'Saturday', 15], '2027-05-16': ['Sun', 'Sunday', 16] };
  var TOWNS = {
    'Larkspur Falls': { x: 190, y: 172 },
    'Millrace': { x: 470, y: 122 },
    'Hollow Hill': { x: 402, y: 330 }
  };
  var CATS = { eat: 'Eat', bake: 'Bake', see: 'See' };
  var BADGES = {
    verified: ['Verified', '<path d="M5 12.5l4.5 4.5L19 7.5"/>'],
    corrected: ['Verified, corrected', '<path d="M4 20l1-4.5L15.5 5 19 8.5 8.5 19z"/>'],
    expected: ['Date expected', '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>'],
    unverified: ['Unverified', '<path d="M8.5 9a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.2-1.5 2.3M12 18.5v.1"/>']
  };
  var SITE = 'larkspurfallspie.example';
  var LIST = [
    { id: 'slice', name: 'The Opening Slice', cat: 'eat', status: 'verified', day: '2027-05-14', from: 10, to: 11, city: 'Larkspur Falls', venue: 'Town Green', url: SITE + '/slice', summary: 'One giant pie, cut for the whole town.', why: 'Your first taste, and it is free.', note: '' },
    { id: 'crust', name: 'Cold Butter Crust Class', cat: 'bake', status: 'corrected', day: '2027-05-14', from: 14, to: 16, city: 'Millrace', venue: 'The Mill Loft', url: SITE + '/crust', summary: 'Two hours of cold butter and your own rolling pin.', why: 'Your crust gets tough when you rush it.', note: 'The flyer said Grange Hall. The event site says the class moved.' },
    { id: 'mill', name: 'Stone Mill Tour', cat: 'see', status: 'verified', day: '2027-05-15', from: 9, to: 10, city: 'Millrace', venue: 'The Old Mill', url: SITE + '/mill', summary: 'The wheel still turns, and the flour is still warm.', why: 'You can bring a bag of it home.', note: '' },
    { id: 'ribbon', name: 'Blue Ribbon Bake-Off', cat: 'eat', status: 'corrected', day: '2027-05-15', from: 13, to: 15, city: 'Larkspur Falls', venue: 'Fairground', url: SITE + '/ribbon', summary: 'Twelve bakers, one table and a very quiet judge.', why: 'See what wins before you enter next year.', note: 'The poster said noon. The event site says 1 p.m.' },
    { id: 'orchard', name: 'Orchard Breakfast', cat: 'eat', status: 'expected', day: '2027-05-16', from: 8, to: 10, city: 'Hollow Hill', venue: 'Crabapple Orchard', url: SITE + '/orchard', summary: 'Pie for breakfast, under the trees.', why: 'You have said for years that pie is breakfast.', note: 'Times are from last year. This year’s are not posted.' },
    { id: 'auction', name: 'Last Slice Auction', cat: 'see', status: 'unverified', day: '2027-05-16', from: 15, to: 16, city: 'Larkspur Falls', venue: 'Grange Hall', url: '', summary: 'The last slice of the weekend goes to the highest bidder.', why: 'Somebody will overpay, and it could be you.', note: 'Only one poster mentions it. Call first.' }
  ];
  var CHAPTERS = {
    when: ['The pie, day by day', 'What is on and when'],
    trips: ['Two stops a day', 'Which go together, and the drive'],
    where: ['The map', 'Three towns and the roads between'],
    roads: ['Road closures', 'One street, Saturday morning']
  };
  var ORDER = ['when', 'trips', 'where', 'roads'], WHO = 'June';

  /* Saved work is read through here, so a value this lesson does not know is dropped instead of breaking a step. */
  var SETS = { seen: ['when', 'where', 'trips'], read: Object.keys(BADGES), favs: LIST.map(function (e) { return e.id; }) };
  T.get = function (k) { var v = Shell.get(k, []); return Array.isArray(v) ? SETS[k].filter(function (x) { return v.indexOf(x) >= 0; }) : []; };
  function put(k, x) { var v = T.get(k).slice(); if (v.indexOf(x) < 0) { v.push(x); T.set(k, v); } return v; }
  function named(id) { return LIST.filter(function (e) { return e.id === id; })[0]; }
  function hour(h) { return (h % 12 || 12) + (h < 12 ? ' a.m.' : ' p.m.'); }
  function hours(e) { return (e.from < 12) === (e.to < 12) ? (e.from % 12 || 12) + ' to ' + hour(e.to) : hour(e.from) + ' to ' + hour(e.to); }

  /* A leg between two stops: straight line, stretched to road miles, at a back-road pace. */
  var MILES = 0.028, ROAD = 1.22, MPH = 35;
  function leg(a, b) {
    var p = TOWNS[a.city], q = TOWNS[b.city], miles = Math.hypot(p.x - q.x, p.y - q.y) * MILES * ROAD;
    return { miles: Math.round(miles), min: Math.round(miles / MPH * 60), gap: (b.from - a.to) * 60 };
  }
  /* A trip is two stops on one day where the drive fits in the time between them. */
  function trips(list) {
    return Object.keys(DAYS).map(function (d) {
      var s = list.filter(function (e) { return e.day === d; }).sort(function (a, b) { return a.from - b.from; });
      if (s.length < 2) return null;
      var l = leg(s[0], s[1]);
      return l.gap >= l.min ? { day: d, stops: s, leg: l } : null;
    }).filter(Boolean);
  }

  /* ---------- pieces ---------- */
  function svg(body, cls) { return '<svg class="' + (cls || 'pw-i') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + body + '</svg>'; }
  function badgeHTML(s) { return '<span class="pw-badge" data-s="' + s + '">' + svg(BADGES[s][1]) + BADGES[s][0] + '</span>'; }
  function keep(el, html) {                      /* redraw, but keep each keyed control, so focus and the pressed button survive */
    var a = document.activeElement, k = a && el.contains(a) && a.getAttribute('data-k'), old = {};
    $$('[data-k]', el).forEach(function (o) { old[o.getAttribute('data-k')] = o; });
    el.innerHTML = html;
    $$('[data-k]', el).forEach(function (n) {
      var o = old[n.getAttribute('data-k')]; if (!o || o.tagName !== n.tagName) return;
      Array.prototype.slice.call(o.attributes).forEach(function (t) { if (!n.hasAttribute(t.name)) o.removeAttribute(t.name); });
      Array.prototype.slice.call(n.attributes).forEach(function (t) { o.setAttribute(t.name, t.value); });
      o.innerHTML = n.innerHTML; n.replaceWith(o);
    });
    if (k) { var n = $('[data-k="' + k + '"]', el); if (n) n.focus({ preventScroll: true }); }
  }
  function show(el) {                            /* bring a result into view only when it is off screen */
    var r = el.getBoundingClientRect();
    if (r.top < 72 || r.bottom > window.innerHeight) el.scrollIntoView({ block: r.height > window.innerHeight - 90 ? 'start' : 'nearest', behavior: still.matches ? 'auto' : 'smooth' });
  }

  var PIE = svg('<path d="M3 9c3-5 15-5 18 0L12 21z"/><path d="M4.5 11.5c4-3 11-3 15 0M12 8v5"/>');
  var ROADS = {
    'Larkspur Falls|Millrace': 'M190 172C250 120 300 176 360 150S430 118 470 122',
    'Hollow Hill|Larkspur Falls': 'M190 172C220 240 290 236 320 282S372 320 402 330',
    'Hollow Hill|Millrace': 'M470 122C520 180 430 214 452 262S430 322 402 330'
  };
  function road(a, b) { return ROADS[[a, b].sort().join('|')] || ''; }
  function land(route) {
    var tree = function (x, y, c) { return '<circle cx="' + x + '" cy="' + y + '" r="12" class="m-' + c + '"/><path d="M' + x + ' ' + (y + 11) + 'v10" class="m-trunk"/>'; };
    return '<svg class="pw-land" viewBox="0 0 640 420" aria-hidden="true" focusable="false">' +
      '<rect width="640" height="420" class="m-land"/>' +
      '<path d="M0 0H640V64C560 30 520 84 440 56S300 20 240 62 90 40 0 92Z" class="m-hill"/>' +
      '<path d="M0 0H300C250 8 230 40 170 44S60 26 0 60Z" class="m-hill2"/>' +
      '<path d="M640 300C560 280 540 350 470 372S300 372 250 420H640Z" class="m-hill"/>' +
      '<path d="M122 0C124 24 124 34 118 60 112 96 136 112 128 146S84 214 110 262 60 350 78 420" class="m-river"/>' +
      '<path d="M122 0C124 24 124 34 118 60 112 96 136 112 128 146S84 214 110 262 60 350 78 420" class="m-glint"/>' +
      '<g class="m-falls"><path d="M98 92h44v42H98z"/><path d="M106 92v42M116 92v42M126 92v42M136 92v42"/></g><path d="M88 138q16-12 32 0 16-12 32 0" class="m-foam"/>' +
      Object.keys(ROADS).map(function (k) { return '<path d="' + ROADS[k] + '" class="m-road"/><path d="' + ROADS[k] + '" class="m-dash"/>'; }).join('') +
      (route ? '<path d="' + route + '" class="m-route" pathLength="100"/>' : '') +
      '<g class="m-wheel"><circle cx="548" cy="112" r="24"/><path d="M548 88v48M524 112h48M531 95l34 34M565 95l-34 34"/></g>' +
      tree(500, 350, 'apple') + tree(532, 338, 'apple') + tree(516, 378, 'apple') + tree(560, 366, 'apple') +
      tree(262, 330, 'tree') + tree(232, 350, 'tree') + tree(44, 170, 'tree') + tree(30, 204, 'tree') + tree(330, 80, 'tree') +
      '</svg>';
  }
  function spot(t) { return 'left:' + (TOWNS[t].x / 6.4).toFixed(2) + '%;top:' + (TOWNS[t].y / 4.2).toFixed(2) + '%'; }
  function saved(e) { return T.get('favs').indexOf(e.id) >= 0; }
  function mapHTML(list, o) {
    o = o || {};
    return '<div class="pw-map">' + land(o.route) + Object.keys(TOWNS).map(function (t) {
      var here = list.filter(function (e) { return e.city === t; }), mine = here.some(saved);
      return '<button type="button" class="pw-pin" data-k="pin-' + t + '" data-pin="' + t + '" style="' + spot(t) + '" aria-pressed="' + (o.town === t) + '"' + (mine && o.mark ? ' data-mine' : '') +
        ' aria-label="' + t + ', ' + here.length + (here.length === 1 ? ' event' : ' events') + '"><b>' + PIE + '</b><span>' + t + ' (' + here.length + ')</span></button>';
    }).join('') + '</div>';
  }
  function rows(list, mark) {
    return '<ol class="pw-rows">' + list.map(function (e) {
      return '<li' + (mark && saved(e) ? ' class="is-mine"' : '') + '><span class="pw-rows__t">' + DAYS[e.day][0] + '<br>' + hour(e.from) + '</span><span><b>' + esc(e.name) + '</b>' + (mark && saved(e) ? ' <em>saved</em>' : '') + '<br>' + esc(e.venue) + ', ' + esc(e.city) + '</span></li>';
    }).join('') + '</ol>';
  }
  function tripsHTML(list, mark) {
    return trips(list).map(function (t) {
      var a = t.stops[0], b = t.stops[1], soft = t.stops.filter(function (e) { return e.status === 'expected' || e.status === 'unverified'; }).length;
      var stop = function (e, n) { return '<li' + (mark && saved(e) ? ' class="is-mine"' : '') + '><i aria-hidden="true">' + n + '</i><span><b>' + esc(e.name) + '</b>' + (mark && saved(e) ? ' <em>saved</em>' : '') + '<br>' + hours(e) + ', ' + esc(e.city) + '</span></li>'; };
      return '<div class="pw-trip"><h4>' + DAYS[t.day][1] + '</h4><ol>' + stop(a, 1) + '</ol><p class="pw-leg">' + (t.leg.miles ? t.leg.min + ' minute drive, ' + t.leg.miles + ' miles' : 'Same town. Stay put.') + '</p><ol>' + stop(b, 2) + '</ol>' +
        (soft ? '<p class="pw-soft">' + (soft === 1 ? 'One stop is not' : 'Neither stop is') + ' confirmed yet.</p>' : '') + '</div>';
    }).join('');
  }
  var CLOSED = '<p class="pw-road">Mill Lane is closed Saturday from 8 to 11 a.m. for the pie parade. Park behind the fairground.</p>';

  /* ---------- the small site ---------- */
  function head(h, sub) { return '<div class="js-hero"><p class="js-hero__t">' + esc(h) + '</p><p>' + esc(sub) + '</p></div>'; }
  var sites = [], uid = 0;
  function redrawAll(except) { sites.forEach(function (s) { if (s !== except) s.draw(); }); }

  function Site(el, start, on) {
    var me = this, id = 'js' + (++uid), st = Object.assign({ open: 'when', day: '2027-05-14', q: '', cats: [], fav: false, card: null, town: null, panel: false }, start);
    on = on || function () {};
    el.innerHTML = '<div class="js"><div class="js-bar"></div><div class="js-panel" id="' + id + '-panel" hidden>' +
      '<label for="' + id + '-q">Search events and towns</label><input id="' + id + '-q" type="search" autocomplete="off" maxlength="30">' +
      '<div class="js-cats" role="group" aria-label="Category"></div><div class="js-acts"></div></div><div class="js-body"></div></div>';
    var bar = $('.js-bar', el), panel = $('.js-panel', el), q = $('input', el), cats = $('.js-cats', el), acts = $('.js-acts', el), body = $('.js-body', el);
    var favs = function () { return T.get('favs'); };
    function hit(e) {
      if (st.fav && favs().indexOf(e.id) < 0) return false;
      if (st.cats.length && st.cats.indexOf(e.cat) < 0) return false;
      var hay = norm([e.name, e.city, e.venue, e.summary, e.why, CATS[e.cat], DAYS[e.day][1]].join(' '));
      return norm(st.q).split(/\s+/).filter(Boolean).every(function (w) { return hay.indexOf(w) >= 0; });
    }
    function filtered() { return !!(st.q.trim() || st.cats.length || st.fav); }
    function card(e) {
      var open = st.card === e.id, saved = favs().indexOf(e.id) >= 0, sec = function (h, b) { return '<dt>' + h + '</dt><dd>' + b + '</dd>'; };
      return '<article class="js-card" data-s="' + e.status + '"><div class="js-card__stub"><span>' + DAYS[e.day][0] + '</span><b>' + DAYS[e.day][2] + '</b>' +
        '<button type="button" class="js-set" data-k="' + id + 'set' + e.id + '" data-set="' + e.id + '" aria-pressed="' + saved + '" aria-label="SET: ' + (saved ? 'saved, ' : 'save ') + esc(e.name) + '">' + (saved ? '★ ' : '') + 'SET</button></div>' +
        '<div class="js-card__b"><h5><button type="button" data-k="' + id + 'open' + e.id + '" data-open="' + e.id + '" aria-expanded="' + open + '">' + esc(e.name) + '</button></h5>' +
        '<p>' + hours(e) + '<br>' + esc(e.venue) + ', ' + esc(e.city) + '</p>' + badgeHTML(e.status) +
        (open ? '<dl>' + sec('What it is', esc(e.summary)) + sec('Why go', esc(e.why)) + (e.note ? sec('Good to know', esc(e.note)) : '') + sec('Event site', e.url ? esc(e.url).replace('/', '<wbr>/') : 'None found yet') + '</dl>' +
          '<button type="button" class="js-b" data-k="' + id + 'map' + e.id + '" data-map="' + e.id + '">Show on map</button>' : '') + '</div></article>';
    }
    function content(c, list) {
      if (c === 'when') {
        var l = list.filter(hit), by = !filtered();
        if (by) l = l.filter(function (e) { return e.day === st.day; });
        return (by ? '<div class="js-days" role="group" aria-label="Day">' + Object.keys(DAYS).map(function (d) { return '<button type="button" data-k="' + id + d + '" data-day="' + d + '" aria-pressed="' + (st.day === d) + '">' + DAYS[d][1] + '</button>'; }).join('') + '</div>' : '') +
          (l.length ? l.map(card).join('') : st.fav && !favs().length ? '<p class="js-none"><b>No favorites yet.</b> Press SET on a card to save it here.</p>' : '<p class="js-none"><b>No events match.</b> Try a different word.</p>') +
          (filtered() ? '<button type="button" class="js-b" data-k="' + id + 'clr" data-clear>Show every event</button>' : '');
      }
      if (c === 'where') {
        var t = st.town;
        return mapHTML(list, { town: t }) + (t ? '<h5 class="js-town">' + t + '</h5>' + rows(list.filter(function (e) { return e.city === t; })) : '<p class="js-none">Press a town to see what is there.</p>');
      }
      return c === 'trips' ? tripsHTML(list) : CLOSED;
    }
    me.draw = function () {
      var list = LIST, n = list.filter(hit).length, order = ORDER;
      keep(bar, '<button type="button" class="js-mark" data-k="mark" data-mark aria-pressed="' + st.fav + '" aria-label="' + WHO + ': ' + (st.fav ? 'showing favorites only' : 'show favorites only') + '">' + (st.fav ? '★ ' : '') + WHO + '</button>' +
        '<button type="button" class="js-glass" data-k="glass" data-glass aria-expanded="' + st.panel + '" aria-controls="' + id + '-panel" aria-label="Search and filter">' + svg('<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5"/>') + '</button>');
      panel.hidden = !st.panel;
      keep(cats, Object.keys(CATS).map(function (c) { return '<button type="button" data-k="c' + c + '" data-cat="' + c + '" aria-pressed="' + (st.cats.indexOf(c) >= 0) + '">' + CATS[c] + '</button>'; }).join(''));
      keep(acts, '<button type="button" class="js-b" data-k="show" data-show>Show ' + n + (n === 1 ? ' event' : ' events') + '</button><button type="button" class="js-b js-b--q" data-k="clear" data-clear>Clear all</button>');
      keep(body, head(WHO + '’s three days of pie', 'Larkspur Falls Pie Festival, May 14 to 16') + order.map(function (c, i) {
        var open = st.open === c;
        return '<section class="js-ch" data-c="' + i + '"><h4><button type="button" data-k="' + id + 'ch' + c + '" data-ch="' + c + '" aria-expanded="' + open + '"><span><b>' + CHAPTERS[c][0] + '</b><small>' + CHAPTERS[c][1] + '</small></span><i aria-hidden="true"></i></button></h4>' + (open ? '<div class="js-in">' + content(c, list) + '</div>' : '') + '</section>';
      }).join(''));
    };
    q.addEventListener('input', function () { st.q = q.value; st.open = 'when'; me.draw(); on('filter', LIST.filter(hit).length); });
    q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); acts.querySelector('[data-show]').click(); } });
    panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') { st.panel = false; me.draw(); $('[data-glass]', bar).focus({ preventScroll: true }); } });
    el.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      var d = b.dataset;
      if ('glass' in d) { st.panel = !st.panel; me.draw(); if (st.panel) q.focus({ preventScroll: true }); return; }
      if ('mark' in d) { st.fav = !st.fav; st.open = 'when'; me.draw(); on('mark', { on: st.fav }); return; }
      if (d.cat) { var i = st.cats.indexOf(d.cat); if (i < 0) st.cats.push(d.cat); else st.cats.splice(i, 1); st.open = 'when'; me.draw(); on('filter', LIST.filter(hit).length); return; }
      if ('show' in d) { on('show', { n: LIST.filter(hit).length, on: filtered() }); st.panel = false; st.open = 'when'; me.draw(); var f = $('.js-in [data-open]', el) || $('[data-glass]', bar); f.focus({ preventScroll: true }); show(f); return; }
      if ('clear' in d) { on('clear'); st.q = q.value = ''; st.cats = []; st.fav = false; st.panel = false; me.draw(); $('[data-glass]', bar).focus({ preventScroll: true }); return; }
      if (d.ch) { var was = st.open; st.open = was === d.ch ? '' : d.ch; me.draw(); on('chapter', { now: st.open, was: was }); return; }
      if (d.day) { st.day = d.day; st.card = null; me.draw(); return; }
      if (d.open) { st.card = st.card === d.open ? null : d.open; me.draw(); on('open', { id: d.open, on: !!st.card }); return; }
      if (d.set) { var v = favs().slice(), j = v.indexOf(d.set); if (j < 0) v.push(d.set); else v.splice(j, 1); T.set('favs', v); me.draw(); redrawAll(me); five(); on('set', { id: d.set, on: j < 0 }); return; }
      if (d.pin) { st.town = st.town === d.pin ? null : d.pin; me.draw(); on('pin', st.town); return; }
      if (d.map) {
        var e = LIST.filter(function (x) { return x.id === d.map; })[0]; on('map', { id: d.map, town: e.city }); st.open = 'where'; st.town = e.city; me.draw();
        var p = $('[data-pin="' + e.city + '"]', body); p.focus({ preventScroll: true }); show(p.closest('.js-in'));
      }
    });
    sites.push(me); me.draw();
  }

  /* ---------- the postcard on the opening screen ---------- */
  function greeting() {
    return '<svg viewBox="0 0 600 400" aria-hidden="true" focusable="false">' +
      '<rect width="600" height="400" class="g-sky"/>' +
      '<g class="g-rays">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (i) { return '<path d="M300 190L262 -260H338Z" transform="rotate(' + i * 30 + ' 300 190)"/>'; }).join('') + '</g>' +
      '<circle cx="300" cy="196" r="128" class="g-crust"/><circle cx="300" cy="196" r="104" class="g-fill"/>' +
      '<clipPath id="g-clip"><circle cx="300" cy="196" r="104"/></clipPath><g clip-path="url(#g-clip)" class="g-lat">' + [-72, -24, 24, 72].map(function (o) { return '<path d="M' + (300 + o) + ' 80V310"/><path d="M180 ' + (196 + o) + 'H420"/>'; }).join('') + '</g>' +
      '<g class="g-crimp">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19].map(function (i) { return '<path d="M300 70v20" transform="rotate(' + i * 18 + ' 300 196)"/>'; }).join('') + '</g>' +
      '<path d="M0 250C70 190 130 236 200 226V400H0Z" class="g-hill"/><path d="M600 236C520 180 470 240 400 226V400H600Z" class="g-hill"/>' +
      '<path d="M200 226H400V330H200Z" class="g-water"/><path d="M222 226v104M248 226v104M274 226v104M300 226v104M326 226v104M352 226v104M378 226v104" class="g-fall"/>' +
      '<path d="M0 318C120 296 180 338 300 330S500 300 600 322V400H0Z" class="g-front"/><path d="M180 334q20-16 40 0 20-16 40 0 20-16 40 0 20-16 40 0 20-16 40 0 20-16 40 0" class="g-foam"/></svg>';
  }
  $('#flip-front').innerHTML = greeting() + '<span class="pw-flip__t"><small>Greetings from</small>Larkspur Falls</span>';
  $('#flip-back').innerHTML = '<span class="pw-flip__msg"><b>June’s three days of pie</b><span>Friday, learn the crust.</span><span>Saturday, watch the ribbon.</span><span>Sunday, pie for breakfast.</span></span><span class="pw-flip__side"><span class="pw-stamp" aria-hidden="true">' + svg('<circle cx="12" cy="12" r="8"/><path d="M8 5v14M12 4v16M16 5v14M5 8h14M4 12h16M5 16h14"/>') + '</span><span class="pw-lines" aria-hidden="true"></span><span>A site for one</span></span>';
  $('#flip-back').setAttribute('aria-hidden', 'true');
  $('#flip').addEventListener('click', function () {
    var on = this.getAttribute('aria-pressed') !== 'true';
    this.setAttribute('aria-pressed', on);
    $('#flip-front').setAttribute('aria-hidden', on); $('#flip-back').setAttribute('aria-hidden', !on);
  });

  /* ---------- 1. chapters ---------- */
  function ch(c) { return '“' + CHAPTERS[c][0] + '”'; }
  new Site($('#p-chapters'), {}, function (what, d) {
    if (what !== 'chapter') return;
    if (d.now) T.done('chapters', 'You opened ' + ch(d.now) + (d.was ? ', and ' + ch(d.was) + ' closed.' : '.'));
    else T.say('chapters', 'You closed ' + ch(d.was) + '. Now open another one.');
  });

  /* ---------- 2. a card ---------- */
  new Site($('#p-card'), {}, function (what, d) {
    if (what !== 'open') return;
    var e = named(d.id);
    if (d.on) T.done('card', 'The whole card for ' + e.name + ' is open.' + (e.note ? ' Good to know says something changed.' : ' Press the name again to close it.'));
    else T.say('card', 'The card is closed. Press any name to open it again.');
  });

  /* ---------- 3. badges ---------- */
  var MEANS = {
    verified: ['mill', 'June can go. The event site confirms the day, the time and the town.'],
    corrected: ['crust', 'June can go. An earlier notice was wrong, and the card has the fixed version.'],
    expected: ['orchard', 'June can save the day, then check again. This year’s times are not posted.'],
    unverified: ['auction', 'June should call first. Nobody has confirmed this one.']
  }, badge = null;
  function three() {
    var read = T.get('read');
    keep($('#badge-set'), Object.keys(BADGES).map(function (k) { return '<button type="button" class="pw-badge" data-k="b' + k + '" data-s="' + k + '" aria-pressed="' + (badge === k) + '">' + svg(BADGES[k][1]) + BADGES[k][0] + (read.indexOf(k) >= 0 ? '<span class="pds-vh">, read</span>' : '') + '</button>'; }).join(''));
    var e = badge && named(MEANS[badge][0]);
    $('#badge-card').innerHTML = e ? '<div class="pw-draft"><p class="pw-draft__t">' + esc(e.name) + '</p><p>' + DAYS[e.day][1] + ', ' + hours(e) + '<br>' + esc(e.venue) + ', ' + esc(e.city) + '</p>' + badgeHTML(badge) + (e.note ? '<p class="pw-draft__n"><b>Good to know</b> ' + esc(e.note) + '</p>' : '') + '</div>' :
      '<div class="pw-draft pw-draft--none"><p>Press a badge to see a card that carries it.</p></div>';
  }
  $('#badge-set').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    badge = b.dataset.s; var n = 4 - put('read', badge).length; three();
    if (n) T.say('badges', MEANS[badge][1] + (n === 1 ? ' One badge to go.' : '')); else T.done('badges', MEANS[badge][1]);
  });

  /* ---------- 4. search ---------- */
  function events(n) { return n + (n === 1 ? ' event' : ' events'); }
  new Site($('#p-search'), {}, function (what, d) {
    if (what === 'filter') T.say('search', d ? (d === LIST.length ? 'All six events match. Type a word or press a category.' : (d === 1 ? 'One event matches' : d + ' events match') + '. Press Show ' + events(d) + '.') : 'Nothing matches. Try crust, Millrace or Sunday.');
    if (what === 'show') { if (d.on && d.n && d.n < LIST.length) T.done('search', 'The list is down to ' + events(d.n) + '. Show every event brings back the rest.'); else T.say('search', d.n ? 'That shows everything. Open the magnifier and type a word first.' : 'Nothing matches yet. Press Clear all and try crust.'); }
    if (what === 'clear') T.say('search', 'The filter is off, and all six events are back.');
  });

  /* ---------- 5. favorites ---------- */
  new Site($('#p-save'), {}, function (what, d) {
    var n = T.get('favs').length;
    if (what === 'set') T.say('save', d.on ? 'Saved ' + named(d.id).name + '. Now press JUNE at the top.' : named(d.id).name + ' is not saved anymore.');
    if (what === 'mark') {
      if (!d.on) T.say('save', 'Every event is back. Your favorites are still saved.');
      else if (n) T.done('save', 'Only your favorites are showing: ' + events(n) + '. Press JUNE again to see everything.');
      else T.say('save', 'Nothing is saved yet. Press Show every event, then press SET on a card.');
    }
  });

  /* ---------- 6. three views ---------- */
  var view = 'when', vtown = 'Larkspur Falls', VIEWS = { when: 'When', where: 'Where', trips: 'Trips' };
  function five() {
    var p = $('#vpanel');
    $$('#vtabs [role=tab]').forEach(function (b) { var on = b.dataset.v === view; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    p.setAttribute('aria-labelledby', 'vt-' + view); p.dataset.v = view;
    keep(p, view === 'when' ? rows(LIST, true) : view === 'trips' ? tripsHTML(LIST, true) :
      mapHTML(LIST, { mark: true, town: vtown }) + '<div><h3 class="pw-view__t">' + vtown + '</h3>' + rows(LIST.filter(function (e) { return e.city === vtown; }), true) + '</div>');
  }
  function look(v, focus) {
    put('seen', view); var seen = put('seen', v); view = v; five(); if (focus) $('#vt-' + v).focus({ preventScroll: true });
    var now = { when: 'When lists all six events in order.', where: 'Where puts them on a map. Press a town to see its events.', trips: 'Trips pairs two stops in a day and adds the drive.' }[v];
    var next = Object.keys(VIEWS).filter(function (x) { return seen.indexOf(x) < 0; })[0];
    if (next) T.say('views', now + ' Now open ' + VIEWS[next] + '.'); else T.done('views', now);
  }
  $('#vtabs').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) look(b.dataset.v); });
  $('#vtabs').addEventListener('keydown', function (e) {
    var v = Object.keys(VIEWS), i = v.indexOf(view), j = { ArrowRight: (i + 1) % 3, ArrowLeft: (i + 2) % 3, Home: 0, End: 2 }[e.key];
    if (j !== undefined) { e.preventDefault(); look(v[j], true); }
  });
  $('#vpanel').addEventListener('click', function (e) { var b = e.target.closest('[data-pin]'); if (b) { vtown = b.dataset.pin; five(); T.say('views', vtown + ' has ' + events(LIST.filter(function (x) { return x.city === vtown; }).length) + '.'); } });

  /* ---------- 7. card to map ---------- */
  new Site($('#p-map'), { day: '2027-05-15', card: 'mill' }, function (what, d) {
    if (what === 'map') T.done('map', named(d.id).name + ' is in ' + d.town + '. The pin is lit, and the events there are listed below it.');
    if (what === 'pin') T.say('map', d ? d + ' has ' + events(LIST.filter(function (e) { return e.city === d; }).length) + ', listed under the map.' : 'Press a town to see what is there.');
  });

  /* ---------- the finish ---------- */
  new Site($('#pf'), { open: '' });
  $('#gift').innerHTML = greeting().replace(/g-clip/g, 'g-clipg');
  three(); five();
})();
