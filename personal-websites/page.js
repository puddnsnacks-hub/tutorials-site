/* Make one for a friend. The practice site runs on one list of events, the way the real trip sites do:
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
    'Larkspur Falls': { x: 190, y: 172, hall: 'Grange Hall' },
    'Millrace': { x: 470, y: 122, hall: 'The Mill Loft' },
    'Hollow Hill': { x: 402, y: 330, hall: 'The Orchard Barn' }
  };
  var CATS = { eat: 'Eat', bake: 'Bake', see: 'See' };
  var BADGES = {
    verified: ['Verified', '<path d="M5 12.5l4.5 4.5L19 7.5"/>'],
    corrected: ['Verified, corrected', '<path d="M4 20l1-4.5L15.5 5 19 8.5 8.5 19z"/>'],
    expected: ['Date expected', '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>'],
    unverified: ['Unverified', '<path d="M8.5 9a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.2-1.5 2.3M12 18.5v.1"/>']
  };
  var SITE = 'larkspurfallspie.example';
  var WHAT = 'Two hours of cold butter and your own rolling pin.';
  var LIST = [
    { id: 'slice', name: 'The Opening Slice', cat: 'eat', status: 'verified', day: '2027-05-14', from: 10, to: 11, city: 'Larkspur Falls', venue: 'Town Green', url: SITE + '/slice', summary: 'One giant pie, cut for the whole town.', why: 'Your first taste, and it is free.', note: '' },
    { id: 'crust', name: 'Cold Butter Crust Class', cat: 'bake', day: '2027-05-14', from: 14, to: 16, url: SITE + '/crust', note: '', mine: true },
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
  var BAD = ['roads', 'where', 'trips', 'when'], GOOD = ['when', 'trips', 'where', 'roads'];

  /* Saved work is read through here, so a value this lesson does not know falls back instead of breaking a step. */
  var WORDS = { name: 14, why: 90 }, FLAGS = ['opened', 'moved'];
  var SETS = { got: ['what', 'why', 'when', 'where', 'src'], seen: ['when', 'where', 'trips'], jobs: ['search', 'set', 'mark', 'map'], favs: LIST.map(function (e) { return e.id; }), cut: ['name', 'stay', 'code', 'book', 'away', 'tel'] };
  T.get = function (k, or) {
    var v = Shell.get(k, or);
    if (k in WORDS) return typeof v === 'string' ? v.slice(0, WORDS[k]) : or;
    if (k in SETS) return Array.isArray(v) ? SETS[k].filter(function (x) { return v.indexOf(x) >= 0; }) : or;
    if (FLAGS.indexOf(k) >= 0) return v === true;
    if (k === 'badge') return Object.keys(BADGES).indexOf(v) >= 0 ? v : or;
    if (k === 'sit') return ['any', 'baker', 'pie'].indexOf(v) >= 0 ? v : or;
    if (k === 'order') return Array.isArray(v) && v.length === 4 && BAD.every(function (c) { return v.indexOf(c) >= 0; }) ? v : or;
    if (k === 'mine') { var m = {}; if (v && typeof v === 'object') Object.keys(v).forEach(function (i) { if (/^[0-7]$/.test(i) && typeof v[i] === 'string') m[i] = v[i].slice(0, 160); }); return m; }
    return v;
  };

  var friend = function () { return T.get('name', '') || 'June'; };
  var badge = function () { return T.get('badge', 'unverified'); };   /* a flyer alone proves nothing */
  function classTown() { return badge() === 'corrected' ? 'Millrace' : 'Larkspur Falls'; }
  function events(trial) {
    return LIST.map(function (e) {
      if (!e.mine) return e;
      var c = trial || classTown();
      return Object.assign({}, e, {
        status: badge(), city: c, venue: TOWNS[c].hall, summary: WHAT, why: T.get('why', '') || 'Not written yet.',
        note: badge() === 'corrected' ? 'The flyer said Grange Hall. The event site says the class moved.' : !T.get('opened', false) ? 'This comes from a flyer. Nobody has checked it yet.' : badge() === 'verified' ? '' : 'The flyer and the event site disagree about the town.'
      });
    });
  }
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
  function mapHTML(list, o) {
    o = o || {};
    return '<div class="pw-map">' + land(o.route) + Object.keys(TOWNS).map(function (t) {
      var here = list.filter(function (e) { return e.city === t; }), mine = here.some(function (e) { return e.mine; });
      return '<button type="button" class="pw-pin" data-k="pin-' + t + '" data-pin="' + t + '" style="' + spot(t) + '" aria-pressed="' + (o.town === t) + '"' + (mine && o.mark ? ' data-mine' : '') +
        ' aria-label="' + t + ', ' + here.length + (here.length === 1 ? ' event' : ' events') + '"><b>' + PIE + '</b><span>' + t + ' (' + here.length + ')</span></button>';
    }).join('') + '</div>';
  }
  function rows(list, mark) {
    return '<ol class="pw-rows">' + list.map(function (e) {
      return '<li' + (mark && e.mine ? ' class="is-mine"' : '') + '><span class="pw-rows__t">' + DAYS[e.day][0] + '<br>' + hour(e.from) + '</span><span><b>' + esc(e.name) + '</b>' + (mark && e.mine ? ' <em>your card</em>' : '') + '<br>' + esc(e.venue) + ', ' + esc(e.city) + '</span></li>';
    }).join('') + '</ol>';
  }
  function tripsHTML(list, mark) {
    return trips(list).map(function (t) {
      var a = t.stops[0], b = t.stops[1], soft = t.stops.filter(function (e) { return e.status === 'expected' || e.status === 'unverified'; }).length;
      var stop = function (e, n) { return '<li' + (mark && e.mine ? ' class="is-mine"' : '') + '><i aria-hidden="true">' + n + '</i><span><b>' + esc(e.name) + '</b>' + (mark && e.mine ? ' <em>your card</em>' : '') + '<br>' + hours(e) + ', ' + esc(e.city) + '</span></li>'; };
      return '<div class="pw-trip"><h4>' + DAYS[t.day][1] + '</h4><ol>' + stop(a, 1) + '</ol><p class="pw-leg">' + (t.leg.miles ? t.leg.min + ' minute drive, ' + t.leg.miles + ' miles' : 'Same town. Stay put.') + '</p><ol>' + stop(b, 2) + '</ol>' +
        (soft ? '<p class="pw-soft">' + (soft === 1 ? 'One stop is not' : 'Neither stop is') + ' confirmed yet.</p>' : '') + '</div>';
    }).join('');
  }
  var CLOSED = '<p class="pw-road">Mill Lane is closed Saturday from 8 to 11 a.m. for the pie parade. Park behind the fairground.</p>';

  /* ---------- the small site ---------- */
  function title() { return friend() + '’s three days of pie'; }
  function head(h, sub) { return '<div class="js-hero"><p class="js-hero__t">' + esc(h) + '</p><p>' + esc(sub) + '</p></div>'; }
  var sites = [], uid = 0;
  function redrawAll(except) { sites.forEach(function (s) { if (s !== except) s.draw(); }); }

  function Site(el, on) {
    var me = this, id = 'js' + (++uid), st = { open: null, day: '2027-05-14', q: '', cats: [], fav: false, card: null, town: null, panel: false };
    on = on || function () {};
    el.innerHTML = '<div class="js"><div class="js-bar"></div><div class="js-panel" id="' + id + '-panel" hidden>' +
      '<label for="' + id + '-q">Search events and towns</label><input id="' + id + '-q" type="search" autocomplete="off" maxlength="30">' +
      '<div class="js-cats" role="group" aria-label="Category"></div><div class="js-acts"></div></div><div class="js-body"></div></div>';
    var bar = $('.js-bar', el), panel = $('.js-panel', el), q = $('input', el), cats = $('.js-cats', el), acts = $('.js-acts', el), body = $('.js-body', el);
    var favs = function () { return T.get('favs', []); };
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
      var list = events(), n = list.filter(hit).length, order = T.get('order', GOOD);
      if (st.open === null) st.open = order[0];
      keep(bar, '<button type="button" class="js-mark" data-k="mark" data-mark aria-pressed="' + st.fav + '" aria-label="' + esc(friend()) + ': ' + (st.fav ? 'showing favorites only' : 'show favorites only') + '">' + (st.fav ? '★ ' : '') + esc(friend()) + '</button>' +
        '<button type="button" class="js-glass" data-k="glass" data-glass aria-expanded="' + st.panel + '" aria-controls="' + id + '-panel" aria-label="Search and filter">' + svg('<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5"/>') + '</button>');
      panel.hidden = !st.panel;
      keep(cats, Object.keys(CATS).map(function (c) { return '<button type="button" data-k="c' + c + '" data-cat="' + c + '" aria-pressed="' + (st.cats.indexOf(c) >= 0) + '">' + CATS[c] + '</button>'; }).join(''));
      keep(acts, '<button type="button" class="js-b" data-k="show" data-show>Show ' + n + (n === 1 ? ' event' : ' events') + '</button><button type="button" class="js-b js-b--q" data-k="clear" data-clear>Clear all</button>');
      keep(body, head(title(), 'Larkspur Falls Pie Festival, May 14 to 16') + order.map(function (c, i) {
        var open = st.open === c;
        return '<section class="js-ch" data-c="' + i + '"><h4><button type="button" data-k="' + id + 'ch' + c + '" data-ch="' + c + '" aria-expanded="' + open + '"><span><b>' + CHAPTERS[c][0] + '</b><small>' + CHAPTERS[c][1] + '</small></span><i aria-hidden="true"></i></button></h4>' + (open ? '<div class="js-in">' + content(c, list) + '</div>' : '') + '</section>';
      }).join(''));
    };
    q.addEventListener('input', function () { st.q = q.value; st.open = 'when'; me.draw(); on('search', { q: st.q, hits: events().filter(hit) }); });
    q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); acts.querySelector('[data-show]').click(); } });
    panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') { st.panel = false; me.draw(); $('[data-glass]', bar).focus({ preventScroll: true }); } });
    el.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      var d = b.dataset;
      if ('glass' in d) { st.panel = !st.panel; me.draw(); if (st.panel) q.focus({ preventScroll: true }); return; }
      if ('mark' in d) { st.fav = !st.fav; st.open = 'when'; me.draw(); on('mark', { on: st.fav }); return; }
      if (d.cat) { var i = st.cats.indexOf(d.cat); if (i < 0) st.cats.push(d.cat); else st.cats.splice(i, 1); st.open = 'when'; me.draw(); return; }
      if ('show' in d) { st.panel = false; st.open = 'when'; me.draw(); var f = $('.js-in [data-open]', el) || $('[data-glass]', bar); f.focus({ preventScroll: true }); show(f); return; }
      if ('clear' in d) { st.q = q.value = ''; st.cats = []; st.fav = false; st.panel = false; me.draw(); $('[data-glass]', bar).focus({ preventScroll: true }); return; }
      if (d.ch) { st.open = st.open === d.ch ? '' : d.ch; me.draw(); return; }
      if (d.day) { st.day = d.day; st.card = null; me.draw(); return; }
      if (d.open) { st.card = st.card === d.open ? null : d.open; me.draw(); on('open', { id: d.open }); return; }
      if (d.set) { var v = favs().slice(), j = v.indexOf(d.set); if (j < 0) v.push(d.set); else v.splice(j, 1); T.set('favs', v); me.draw(); redrawAll(me); on('set', { id: d.set, on: j < 0 }); return; }
      if (d.pin) { st.town = st.town === d.pin ? null : d.pin; me.draw(); return; }
      if (d.map) {
        var e = events().filter(function (x) { return x.id === d.map; })[0]; on('map', { id: d.map, town: e.city }); st.open = 'where'; st.town = e.city; me.draw();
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

  /* ---------- 1. one person ---------- */
  var who = $('#who');
  who.value = T.get('name', '');
  function one(touched) {
    var s = T.get('sit', ''), n = T.get('name', ''), p = n || 'Someone';
    $$('#sits button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === s); });
    var v = { '': [p + '’s trip', 'Dates, places and things to do'], any: ['Fun things to do', 'Something for everyone, all summer long'], baker: ['Hello, bakers', 'Classes, tools and festivals for people who bake'], pie: [p + '’s three days of pie', 'Larkspur Falls Pie Festival, May 14 to 16'] }[s];
    $('#p1').innerHTML = '<div class="js js--top">' + head(v[0], v[1]) + '<p class="js-fit" data-fit="' + (s === 'pie' && n ? 'yes' : 'no') + '">' + (s === 'pie' && n ? 'Only ' + esc(n) + ' would open this.' : s === 'baker' ? 'Any baker would open this.' : s === 'pie' ? 'It needs a name.' : 'Anybody would open this.') + '</p><div class="js-slots" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div>';
    if (!touched) return;
    if (s === 'pie' && n) T.done('person', 'The title names ' + n + ', the festival and the three days. The rest of the site follows from that line.');
    else T.say('person', s === 'pie' ? 'That is one situation. Now type her name.' : s ? 'That fits a crowd. Find the line that only fits June.' : 'Good. Now say who ' + (n || 'she') + ' is.');
  }
  who.addEventListener('input', function () { T.set('name', who.value.trim()); one(true); refresh(); });
  $('#sits').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { T.set('sit', b.dataset.v); one(true); finish(); } });

  /* ---------- 2. the order ---------- */
  var ol = $('#order-list');
  function order() { return T.get('order', BAD); }
  function two() {
    var o = order(), first = { when: rows(events().slice(0, 2)), trips: tripsHTML(events().slice(0, 2)), where: '<div class="pw-noclick" inert>' + mapHTML(events()) + '</div>', roads: CLOSED }[o[0]];
    $('#p2').innerHTML = '<div class="js">' + head(title(), 'Friday, 9 a.m.') + o.map(function (c, i) { return '<div class="js-ch js-ch--still" data-c="' + i + '"><div class="js-lab"><span><b>' + CHAPTERS[c][0] + '</b><small>' + CHAPTERS[c][1] + '</small></span></div>' + (i ? '' : '<div class="js-in">' + first + '</div>') + '</div>'; }).join('') + '</div>';
  }
  function listOrder() {
    var o = order();
    keep(ol, o.map(function (c, i) {
      return '<li data-c="' + c + '"><span class="pw-grip" aria-hidden="true">' + svg('<path d="M9 6v.1M15 6v.1M9 12v.1M15 12v.1M9 18v.1M15 18v.1"/>') + '</span><span class="pw-order__n">' + CHAPTERS[c][0] + '</span>' +
        '<button type="button" data-k="u' + c + '" data-up aria-label="Move up: ' + CHAPTERS[c][0] + '"' + (i ? '' : ' aria-disabled="true"') + '>' + svg('<path d="M6 15l6-6 6 6"/>') + '</button>' +
        '<button type="button" data-k="d' + c + '" data-down aria-label="Move down: ' + CHAPTERS[c][0] + '"' + (i < o.length - 1 ? '' : ' aria-disabled="true"') + '>' + svg('<path d="M6 9l6 6 6-6"/>') + '</button></li>';
    }).join(''));
  }
  function saveOrder(o) {
    T.set('order', o); ordered(); listOrder(); two(); refresh();
  }
  function ordered() {
    var o = order();
    if (o[0] === 'when') T.done('order', 'The first thing she sees is the Opening Slice, at 10 this morning. ' + (o[3] === 'roads' ? 'The road closures wait at the bottom.' : 'The rest can wait its turn.'));
    else T.say('order', { roads: 'The first thing she sees is a closed street, and that is tomorrow.', where: 'The first thing she sees is a map, before she knows what is on.', trips: 'The first thing she sees is a plan for the whole day. She still needs to know what is on.' }[o[0]]);
  }
  ol.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || b.getAttribute('aria-disabled')) return;
    var o = order().slice(), i = o.indexOf(b.closest('li').dataset.c), j = i + ('up' in b.dataset ? -1 : 1), x = o[i]; o[i] = o[j]; o[j] = x; saveOrder(o);
  });
  ol.addEventListener('pointerdown', function (e) {
    if (!e.target.closest('.pw-grip')) return;
    e.preventDefault(); var li = e.target.closest('li'); li.classList.add('is-drag');
    function move(ev) {
      var up = li.previousElementSibling, dn = li.nextElementSibling, r;
      if (up && (r = up.getBoundingClientRect()) && ev.clientY < r.top + r.height / 2) ol.insertBefore(up, li.nextSibling);
      else if (dn && (r = dn.getBoundingClientRect()) && ev.clientY > r.top + r.height / 2) ol.insertBefore(dn, li);
    }
    function end() {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end);
      li.classList.remove('is-drag');
      setTimeout(function () { saveOrder($$('li', ol).map(function (x) { return x.dataset.c; })); });   /* after the click that ends the drag */
    }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  });

  /* ---------- 3. the card ---------- */
  var FLY = [['x1', 'Fun for the whole family!'], ['what', 'Learn a crust that shatters. Two hours of cold butter and your own rolling pin.'], ['when', 'Friday, May 14, 2 to 4 p.m.'], ['where', 'Grange Hall, Larkspur Falls'], ['x2', 'You will never forget it!'], ['src', SITE + '/crust']];
  var SLOT = { what: ['What it is', WHAT], when: ['When', 'Friday, May 14, 2 to 4 p.m.'], where: ['Where', 'Grange Hall, Larkspur Falls'], src: ['Event site', SITE + '/crust'], why: ['Why go', ''] };
  var leave = [];
  function three() {
    var got = T.get('got', []);
    keep($('#flyer'), '<p class="pw-flyer__t">Cold Butter Crust Class</p>' + FLY.map(function (f) {
      var used = got.indexOf(f[0]) >= 0, no = leave.indexOf(f[0]) >= 0;
      return '<button type="button" data-k="f' + f[0] + '" data-f="' + f[0] + '"' + (no ? ' data-no' : '') + ' aria-pressed="' + used + '">' + esc(f[1]) + (used ? '<span class="pw-tick">On the card</span>' : no ? '<span class="pw-tick">Leave it on the flyer</span>' : '') + '</button>';
    }).join(''));
    $('#draft').innerHTML = '<div class="pw-draft"><p class="pw-draft__t">Cold Butter Crust Class</p><dl>' + ['what', 'why', 'when', 'where', 'src'].map(function (k) {
      var on = got.indexOf(k) >= 0;
      return '<div' + (on ? ' class="is-on"' : '') + '><dt>' + SLOT[k][0] + '</dt><dd>' + (on ? (k === 'why' ? esc(T.get('why', '')) : esc(SLOT[k][1]).replace('/', '<wbr>/')) : 'Empty') + '</dd></div>';
    }).join('') + '</dl></div>';
  }
  function add(k) {
    var got = T.get('got', []).slice(); if (got.indexOf(k) < 0) got.push(k); T.set('got', got); three(); refresh();
    var left = ['what', 'when', 'where', 'src', 'why'].filter(function (x) { return got.indexOf(x) < 0; });
    if (!left.length) T.done('card', 'The card is finished. It says what, why, when and where, and it says who told you.');
    else T.say('card', 'The “' + SLOT[k][0] + '” line is filled. Still empty: ' + left.map(function (x) { return SLOT[x][0].toLowerCase(); }).join(', ') + '.');
  }
  $('#flyer').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.f[0] === 'x') { if (leave.indexOf(b.dataset.f) < 0) leave.push(b.dataset.f); three(); T.say('card', '“' + (b.dataset.f === 'x1' ? FLY[0][1] : FLY[4][1]) + '” June cannot plan a day around that. Leave it on the flyer.'); }
    else add(b.dataset.f);
  });
  $('#why').value = T.get('why', '');
  $('#why-form').addEventListener('submit', function (e) {
    e.preventDefault(); var v = $('#why').value.trim();
    if (!v) { T.say('card', 'Write one line first. Say what June gets out of it.'); $('#why').focus(); return; }
    T.set('why', v); add('why');
  });

  /* ---------- 4. the badge ---------- */
  var VERDICT = {
    verified: 'June drives to Grange Hall and the door is locked. The class moved, and her card said it was sure.',
    corrected: 'The card now says Millrace, and June walks in on time. The badge says the first version was wrong and got fixed.',
    expected: 'Nobody doubts the date. The town is the problem, so this badge sends her to ask the wrong question.',
    unverified: 'That is honest, and June calls first. The organizer already answered, so you can do better.'
  };
  function four() {
    var b = T.get('badge', '');
    keep($('#docs'), '<div class="pw-doc"><p class="pw-doc__k">The flyer, printed in March</p><p class="pw-doc__v">Grange Hall, Larkspur Falls</p></div>' +
      (T.get('opened', false) ? '<div class="pw-doc pw-doc--site" id="doc-site" tabindex="-1"><p class="pw-doc__k">The event site, updated May 3</p><p class="pw-doc__v">We moved! The Mill Loft, Millrace</p></div>' :
        '<button type="button" class="pw-doc pw-doc--shut" id="open-site" data-k="open-site"><span class="pw-doc__k">' + SITE + '</span><span class="pw-btn">Open the event site</span></button>'));
    keep($('#badges'), Object.keys(BADGES).map(function (k) { return '<button type="button" class="pw-badge" data-k="b' + k + '" data-s="' + k + '" aria-pressed="' + (b === k) + '">' + svg(BADGES[k][1]) + BADGES[k][0] + '</button>'; }).join(''));
    var town = b === 'corrected' ? 'Millrace' : 'Larkspur Falls';
    $('#checked').innerHTML = '<div class="pw-draft pw-draft--s" data-s="' + (b || 'none') + '"><p class="pw-draft__t">Cold Butter Crust Class</p><p>Friday, May 14, 2 to 4 p.m.<br>' + (b === 'corrected' ? 'The Mill Loft, ' : 'Grange Hall, ') + '<b>' + town + '</b></p>' + (b ? badgeHTML(b) : '<span class="pw-badge" data-s="none">No badge yet</span>') + '</div>';
    var where = { verified: ['Larkspur Falls', 'Locked door'], corrected: ['Millrace', 'In class'], expected: ['Larkspur Falls', 'Asking the date'], unverified: ['Larkspur Falls', 'Calling first'] }[b];
    $('#drive').innerHTML = '<div class="pw-map pw-map--drive" data-s="' + (b || 'none') + '">' + land(b === 'corrected' ? road('Larkspur Falls', 'Millrace') : '') +
      ['Larkspur Falls', 'Millrace'].map(function (t) { return '<span class="pw-place" style="' + spot(t) + '">' + t + '</span>'; }).join('') +
      (where ? '<span class="pw-june" style="' + spot(where[0]) + '"><b>June</b> ' + where[1] + '</span>' : '') + '</div>';
  }
  function judged() { var b = T.get('badge', ''); if (b === 'corrected') T.done('check', VERDICT.corrected); else if (b) T.say('check', VERDICT[b] + ' Try another badge.'); }
  $('#docs').addEventListener('click', function (e) {
    if (!e.target.closest('#open-site')) return;
    T.say('check', 'The flyer and the event site name two different towns. Now pick a badge.');
    T.set('opened', true); four(); refresh(); $('#doc-site').focus({ preventScroll: true });
  });
  $('#badges').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (!T.get('opened', false)) { T.say('check', b.dataset.s === 'unverified' ? 'True so far, because you have only read the flyer. Open the event site and you can do better.' : 'You have only read the flyer. Open the event site first, then pick a badge.'); return; }
    T.set('badge', b.dataset.s); trial = ''; four(); refresh(); judged();
  });

  /* ---------- 5. three views ---------- */
  /* The trial move lives here only, so the finished site and the brief keep the checked town. */
  var view = 'when', vtown = null, trial = '', VIEWS = { when: 'When', where: 'Where', trips: 'Trips' };
  function five() {
    var l = events(trial), t = trial || classTown(), p = $('#vpanel');
    $$('#vtabs [role=tab]').forEach(function (b) { var on = b.dataset.v === view; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    p.setAttribute('aria-labelledby', 'vt-' + view); p.dataset.v = view;
    $('#move').textContent = trial ? 'Move it back to ' + classTown() : 'Try a move to Hollow Hill';
    keep(p, view === 'when' ? rows(l, true) : view === 'trips' ? tripsHTML(l, true) :
      mapHTML(l, { mark: true, town: vtown || t, route: road('Larkspur Falls', t) }) + '<div><h3 class="pw-view__t">' + (vtown || t) + '</h3>' + rows(l.filter(function (e) { return e.city === (vtown || t); }), true) + '</div>');
  }
  function saw(v) { var seen = T.get('seen', []).slice(); if (seen.indexOf(v) < 0) { seen.push(v); T.set('seen', seen); } }
  function look(v, focus) {
    saw(view); saw(v); view = v; vtown = null; five(); if (focus) $('#vt-' + v).focus({ preventScroll: true });
    told();
  }
  function told(back) {
    var t = trial || classTown(), seen = T.get('seen', []), l = trips(events(trial))[0];
    var now = { when: 'Your card is second on Friday, in ' + t + '.', where: 'Your card is on the ' + t + ' pin.', trips: l && l.leg.miles ? 'The drive to your card is ' + l.leg.min + ' minutes.' : 'Your card is in the same town, so there is no drive.' }[view];
    var next = Object.keys(VIEWS).filter(function (v) { return seen.indexOf(v) < 0; })[0];
    if (next) T.say('views', now + ' Now open ' + VIEWS[next] + '.');
    else if (trial) T.say('views', now + ' Every view knows. Now move it back.');
    else if (!T.get('moved', false)) T.say('views', now + ' Now try the move.');
    else if (back || !T.isDone('views')) T.done('views', 'You changed it once and every view knew. It is back in ' + t + ', where the ' + (t === 'Millrace' ? 'event site says it is.' : 'flyer says it is. Step 4 checks that.'));
    else T.say('views', now);
  }
  $('#vtabs').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) look(b.dataset.v); });
  $('#vtabs').addEventListener('keydown', function (e) {
    var v = ['when', 'where', 'trips'], i = v.indexOf(view), j = { ArrowRight: (i + 1) % 3, ArrowLeft: (i + 2) % 3, Home: 0, End: 2 }[e.key];
    if (j !== undefined) { e.preventDefault(); look(v[j], true); }
  });
  $('#vpanel').addEventListener('click', function (e) { var b = e.target.closest('[data-pin]'); if (b) { vtown = b.dataset.pin; five(); } });
  $('#move').addEventListener('click', function () {
    var back = !!trial; trial = back ? '' : 'Hollow Hill'; T.set('moved', true); saw(view); vtown = null; five(); told(back);
  });

  /* ---------- 6. use it ---------- */
  var JOBS = [['search', 'Press the magnifier, <b>Search and filter</b>, and type <b>crust</b>.'], ['set', 'Press <b>SET</b> on the card to save it.'], ['mark', 'Press the <b class="pw-nm"></b> mark to see only saved cards.'], ['map', 'Open the card and press <b>Show on map</b>.']];
  function six() {
    var d = T.get('jobs', []);
    $('#tasks').innerHTML = JOBS.map(function (j) { var on = d.indexOf(j[0]) >= 0; return '<li' + (on ? ' class="is-on"' : '') + '><i aria-hidden="true">' + (on ? '✓' : '') + '</i><span>' + j[1] + (on ? '<span class="pds-vh"> Done.</span>' : '') + '</span></li>'; }).join('');
    $$('.pw-nm').forEach(function (n) { n.textContent = friend(); });
  }
  function job(k, words) {
    var d = T.get('jobs', []).slice(); if (d.indexOf(k) < 0) d.push(k); T.set('jobs', d); six();
    if (d.length === JOBS.length) T.done('use', words + ' She found it, saved it and knows where to drive.'); else T.say('use', words);
  }
  var p6 = new Site($('#p6'), function (what, d) {
    if (what === 'search' && norm(d.q).indexOf('crust') >= 0 && d.hits.some(function (e) { return e.id === 'crust'; })) job('search', 'There is your card.');
    if (what === 'set' && d.id === 'crust' && d.on) job('set', 'Saved. The star stays on it in this browser.');
    if (what === 'set' && d.id !== 'crust' && d.on) T.say('use', 'Saved. June still wants the crust class too.');
    if (what === 'mark' && d.on) { if (T.get('favs', []).length) job('mark', 'Only her saved cards are left.'); else T.say('use', 'Nothing is saved yet. Press Show every event, then press SET on a card.'); }
    if (what === 'map' && d.id === 'crust') job('map', 'The class is in ' + d.town + ', and the pin is lit.');
  });

  /* ---------- 7. the postcard ---------- */
  var SECRETS = {
    name: [function () { return friend() + ' Pennywhistle'; }, friend, 'Her first and last name'],
    stay: ['Fern Street Cottages, 12 Fern Street, unit 4', 'the place we talked about', 'Where she sleeps, down to the unit'],
    code: ['2580', 'in your texts', 'The code that opens the door'],
    book: ['LF-20418', 'in your email', 'The number that can cancel her booking'],
    away: ['I will water your plants while you are away, May 13 to 17.', '', 'The days her house is empty'],
    tel: [' at 555-0142', '', 'Her phone number']
  };
  var SAFE = {
    town: ['in Larkspur Falls', 'The town is on every poster. June needs it and a stranger already has it.'],
    show: ['Saturday at 1 p.m.', 'The bake-off is public. Leave the time on, because June needs it.'],
    site: [SITE, 'That is the festival’s own address. Keep the source on the site.']
  };
  var val = function (v) { return typeof v === 'function' ? v() : v; }, sent = false;
  function cut() { return T.get('cut', []); }
  function bit(k) {
    var s = SECRETS[k];
    if (!s) return '<button type="button" class="pw-w" data-k="w' + k + '" data-safe="' + k + '">' + SAFE[k][0] + '</button>';
    if (cut().indexOf(k) >= 0) return val(s[1]) ? '<ins>' + esc(val(s[1])) + '</ins>' : '';
    var v = val(s[0]);
    return (v[0] === ' ' ? ' ' : '') + '<button type="button" class="pw-w" data-k="w' + k + '" data-cut="' + k + '">' + esc(v.trim()) + '</button>';
  }
  function seven() {
    var c = cut(), n = Object.keys(SECRETS).length, all = c.length === n;
    keep($('#postcard'), '<div class="pw-pc" data-all="' + all + '"><div class="pw-pc__msg"><p>Hi, ' + esc(friend()) + '!</p>' +
      '<p>You are staying at ' + bit('stay') + ' ' + bit('town') + '. The door code is ' + bit('code') + '. The booking number is ' + bit('book') + '.</p>' +
      '<p>The bake-off is ' + bit('show') + ' The desk will call you' + bit('tel') + '.</p><p>' + bit('away') + ' Have a slice for me.</p></div>' +
      '<div class="pw-pc__to"><div class="pw-stamp pw-stamp--big" aria-hidden="true">' + greeting().replace(/g-clip/g, 'g-clip7') + '</div><p class="pw-pc__mark">' + (all ? 'Safe to send' : 'Not safe yet') + '</p>' +
      '<p class="pw-pc__line">Made for ' + bit('name') + '</p><p class="pw-pc__line">Source: ' + bit('site') + '</p></div></div>');
    $('#stranger').innerHTML = Object.keys(SECRETS).map(function (k) { var off = c.indexOf(k) >= 0; return '<li' + (off ? ' class="is-off"' : '') + '><span>' + SECRETS[k][2] + '</span>' + (off ? ' <b>Gone</b>' : '') + '</li>'; }).join('') + '<li class="is-ok"><span>Somebody named ' + esc(friend()) + ' is going to a pie festival</span></li>';
    var left = n - c.length;
    $('#count').textContent = left ? 'A stranger knows ' + left + (left === 1 ? ' private thing' : ' private things') : 'A stranger knows nothing private';
    var sentNow = T.isDone('private');
    $('#send').hidden = !all || sentNow; $('#again').hidden = !c.length;
  }
  $('#postcard').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.safe) { b.classList.add('is-safe'); T.say('private', SAFE[b.dataset.safe][1]); return; }
    var c = cut().slice(); c.push(b.dataset.cut); T.set('cut', c);
    var left = Object.keys(SECRETS).length - c.length, words = { 5: 'Five', 4: 'Four', 3: 'Three', 2: 'Two' };
    T.say('private', left ? 'Gone: ' + SECRETS[b.dataset.cut][2].toLowerCase() + '. ' + (left === 1 ? 'One more to find.' : words[left] + ' more to find.') : 'All a stranger knows now is that somebody named ' + friend() + ' is going to a pie festival.');
    seven(); var next = $('#postcard [data-cut]') || $('#send'); if (!next.hidden) next.focus({ preventScroll: true });
  });
  $('#send').addEventListener('click', function () {
    T.done('private', 'Practice sent, and nothing left this page. On a real one, text her the link and the door code separately.'); seven(); refresh();
    $('#again').focus({ preventScroll: true });
  });
  $('#again').addEventListener('click', function () { T.set('cut', []); seven(); T.say('private', 'The postcard is full again. Find all six.'); var n = $('#postcard [data-cut]'); if (n) n.focus({ preventScroll: true }); });

  /* ---------- the finish ---------- */
  var pf = new Site($('#pf'));
  $('#gift').innerHTML = greeting().replace(/g-clip/g, 'g-clipg');
  var STEPS = ['person', 'order', 'card', 'check', 'views', 'use', 'private'];
  function ok(id) { return T.isDone(id) && (id !== 'person' || (T.get('sit', '') === 'pie' && !!T.get('name', ''))) && (id !== 'order' || order()[0] === 'when') && (id !== 'check' || badge() === 'corrected'); }
  function brief() {                             /* heading, what the visitor made, the step that makes it true */
    var o = T.get('order', BAD), crust = events()[1];
    return [
      ['One person, one situation', friend() + ', a pie baker with three days at her first pie festival', 'person'],
      ['What comes first', CHAPTERS[o[0]][0] + ', then ' + o.slice(1).map(function (c) { return CHAPTERS[c][0].replace(/^The /, 'the ').replace(/^Two /, 'two ').replace(/^Road /, 'road '); }).join(', '), 'order'],
      ['One card per event, in one list', 'What it is, why go, when, where, event site, badge', 'card'],
      ['The first card', crust.name + ', ' + crust.venue + ', ' + crust.city + '. ' + crust.why, 'card'],
      ['Checked against the organizer', BADGES[crust.status][0], 'check'],
      ['Views drawn from that list', 'When, where and trips', 'views'],
      ['Tried on a phone, with one hand', 'Find it, save it, show it on the map', 'use'],
      ['Left off the site, sent by text', 'Full name, address and unit, door code, booking number, dates away, phone number', 'private']
    ];
  }
  function finish() {
    var left = STEPS.filter(function (s) { return !ok(s); }), mine = T.get('mine', {});
    $('#fin-h').textContent = friend() + (left.length ? '’s site so far' : '’s site is ready.');
    $('#fin-open').hidden = !left.length;
    $('#fin-open').textContent = left.length === 1 ? 'One step is still open. The brief shows which one.' : left.length + ' steps are still open. The brief shows which ones.';
    keep($('#brief'), '<p class="pw-brief__t">A site for one friend</p><dl>' + brief().map(function (b, i) {
      var n = STEPS.indexOf(b[2]) + 1;
      return '<div><dt>' + esc(b[0]) + '</dt><dd>' + (ok(b[2]) ? esc(b[1]) : '<span class="pw-todo">Not done yet.</span> <a href="#' + b[2] + '" data-k="go' + i + '">Go to step ' + n + '</a>') + '</dd>' +
        '<dd class="pw-mine"><label for="mine' + i + '">Mine<span class="pds-vh">: ' + esc(b[0]) + '</span></label><input id="mine' + i + '" data-k="mine' + i + '" data-i="' + i + '" type="text" maxlength="160" autocomplete="off" value="' + esc(mine[i] || '') + '"></dd></div>';
    }).join('') + '</dl>');
  }
  $('#brief').addEventListener('input', function (e) { var m = Object.assign({}, T.get('mine', {})); m[e.target.dataset.i] = e.target.value; T.set('mine', m); });
  document.addEventListener('tut:done', finish);
  $('#copy').addEventListener('click', function () {
    var text = 'A site for one friend\n\n' + brief().map(function (b, i) { return (i + 1) + '. ' + b[0] + '\n   ' + friend() + '’s: ' + (ok(b[2]) ? b[1] : 'Not done yet') + '\n   Mine: ' + (T.get('mine', {})[i] || ''); }).join('\n\n') + '\n';
    function said() { $('#copied').textContent = 'Copied. Paste it anywhere you plan.'; }
    function old() {
      var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select();
      var good = false; try { good = document.execCommand('copy'); } catch (e) { /* refused */ } t.remove(); $('#copy').focus({ preventScroll: true });
      if (good) said(); else $('#copied').textContent = 'This browser would not copy. Select the brief and copy it by hand.';
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(said, old); else old();
  });

  function refresh() { two(); redrawAll(); six(); seven(); finish(); five(); }
  one(!!T.get('sit', '')); listOrder(); three(); four(); refresh();
  if (T.isDone('order')) ordered();
  if (T.get('badge', '')) judged();
})();
