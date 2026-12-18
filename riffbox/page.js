/* RiffBox tutorial. The markers, the note names, the neck and the voice are ported from RiffBox.
   One neck belongs to the visitor. Every step draws it and every step may change it. */
(function () {
  'use strict';

  /* ---------- the note system, from the app ---------- */
  var FILL = ['#000000', '#004000', '#563B02', '#004E55', '#714b00', '#545454', '#CF00D2', '#767676', '#0265B3', '#b24300', '#7265D7', '#d05759'];
  var COLOR = ['black', 'dark green', 'brown', 'dark teal', 'ochre', 'dark gray', 'magenta', 'gray', 'blue', 'orange', 'violet', 'coral red'];
  var SHAPE = ['circle', 'up', 'down', 'up', 'down', 'square', 'diamond', 'rdiamond', 'up', 'down', 'up', 'down'];
  var SHAPE_WORD = { circle: 'circle with a copper ring', up: 'triangle pointing up', down: 'triangle pointing down', square: 'square', diamond: 'diamond with sharp corners', rdiamond: 'diamond with soft corners' };
  var FAMILY = { circle: 'the root', up: 'a minor interval', down: 'a major interval', square: 'the 4th', diamond: 'the dim 5', rdiamond: 'the 5th' };
  var IV = ['root', 'min 2', 'maj 2', 'min 3', 'maj 3', '4th', 'dim 5', '5th', 'min 6', 'maj 6', 'min 7', 'maj 7'];
  var SHAPE_H = { circle: 1, square: 0.95, up: 1.07, down: 1.07, diamond: 1.3, rdiamond: 1.3 };
  var NUDGE = { circle: 0, square: 0, diamond: 0, rdiamond: 0, up: 0.12, down: -0.12 };
  var CAP = 0.32, DOT_R = 0.197, DOT_GAP = 0.20, DOT_EXT = DOT_GAP + 2 * DOT_R;
  var OFF = '#8a8274', OFF_INK = '#fbf8f1', RING = '#c2703c', EDGE = 'rgba(0,0,0,.20)';
  var GLYPH = {
    A: 'M -255 1000 L -481 1000 L -136 0 L 136 0 L 481 1000 L 255 1000 L 4 229 L -4 229 L -255 1000 Z M -269 607 L 266 607 L 266 772 L -269 772 L -269 607 Z',
    B: 'M -386 1000 L -386 0 L 15 0 C 88 0 150 11 199 33 C 248 55 285 85 310 124 C 334 162 347 206 347 256 C 347 295 339 330 323 359 C 308 389 286 413 259 432 C 232 450 201 463 166 471 L 166 481 C 204 483 240 493 273 513 C 306 533 334 561 354 597 C 375 632 386 674 386 724 C 386 777 373 824 346 866 C 320 907 282 940 230 964 C 179 988 116 1000 42 1000 L -386 1000 Z M -174 827 L -2 827 C 57 827 100 816 127 793 C 154 771 167 740 167 703 C 167 675 161 651 147 629 C 134 608 115 592 90 580 C 66 568 37 562 3 562 L -174 562 L -174 827 Z M -174 418 L -18 418 C 11 418 37 413 60 403 C 82 393 100 378 113 359 C 127 340 133 318 133 292 C 133 255 120 226 95 204 C 69 182 33 171 -14 171 L -174 171 L -174 418 Z',
    C: 'M 450 350 L 236 350 C 232 322 224 298 212 276 C 200 255 185 236 166 221 C 147 205 125 194 100 186 C 76 177 49 173 21 173 C -31 173 -76 186 -115 212 C -153 237 -183 274 -204 323 C -225 372 -236 431 -236 500 C -236 571 -225 631 -204 680 C -182 728 -152 765 -114 790 C -76 814 -31 827 19 827 C 48 827 74 823 98 815 C 122 808 144 797 163 783 C 182 768 197 750 210 729 C 222 709 231 685 236 658 L 450 659 C 444 705 431 749 408 792 C 387 834 357 872 320 906 C 283 939 239 965 188 985 C 137 1004 80 1014 16 1014 C -73 1014 -153 993 -223 953 C -293 913 -349 854 -389 778 C -430 701 -450 609 -450 500 C -450 391 -429 298 -388 222 C -347 145 -292 87 -221 47 C -151 7 -72 -14 16 -14 C 74 -14 128 -6 177 11 C 227 27 271 51 309 82 C 348 113 379 151 403 196 C 427 241 443 292 450 350 Z',
    D: 'M -67 1000 L -422 1000 L -422 0 L -64 0 C 36 0 123 20 195 60 C 268 100 324 157 363 231 C 402 306 422 395 422 499 C 422 603 402 693 363 768 C 324 842 268 900 194 940 C 121 980 34 1000 -67 1000 Z M -210 819 L -76 819 C -14 819 39 808 82 786 C 125 763 157 729 178 682 C 200 634 211 574 211 499 C 211 425 200 365 178 318 C 157 271 125 236 82 214 C 39 192 -13 181 -76 181 L -210 181 L -210 819 Z',
    E: 'M -338 1000 L -338 0 L 336 0 L 336 174 L -126 174 L -126 413 L 301 413 L 301 587 L -126 587 L -126 826 L 338 826 L 338 1000 L -338 1000 Z',
    F: 'M -331 1000 L -331 0 L 331 0 L 331 174 L -120 174 L -120 413 L 287 413 L 287 587 L -120 587 L -120 1000 L -331 1000 Z',
    G: 'M 228 323 C 221 299 212 278 199 260 C 187 242 172 226 154 213 C 136 200 116 190 94 184 C 71 177 46 173 19 173 C -32 173 -77 186 -116 211 C -154 237 -184 274 -206 322 C -227 370 -238 429 -238 499 C -238 569 -227 628 -206 677 C -185 726 -155 763 -116 789 C -78 814 -32 827 21 827 C 69 827 109 818 143 801 C 177 784 204 760 221 729 C 240 697 249 660 249 618 L 292 624 L 34 624 L 34 465 L 452 465 L 452 591 C 452 679 434 754 397 817 C 360 880 309 929 243 963 C 178 997 104 1014 20 1014 C -74 1014 -156 993 -227 952 C -298 910 -354 851 -393 774 C -433 698 -452 606 -452 501 C -452 420 -441 348 -417 284 C -393 220 -360 166 -318 122 C -275 78 -225 44 -169 21 C -112 -2 -51 -14 15 -14 C 72 -14 125 -5 174 11 C 222 28 266 51 303 81 C 342 111 373 146 397 188 C 421 229 436 274 443 323 L 228 323 Z'
  };
  var SCALES = [
    ['Major scales', 'major', [['Major (Ionian)', [0, 2, 4, 5, 7, 9, 11]], ['Major Pentatonic', [0, 2, 4, 7, 9]], ['Major Blues', [0, 2, 3, 4, 7, 9]],
      ['Lydian', [0, 2, 4, 6, 7, 9, 11]], ['Mixolydian', [0, 2, 4, 5, 7, 9, 10]], ['Harmonic Major', [0, 2, 4, 5, 7, 8, 11]]]],
    ['Minor scales', 'minor', [['Natural Minor (Aeolian)', [0, 2, 3, 5, 7, 8, 10]], ['Minor Pentatonic', [0, 3, 5, 7, 10]], ['Blues', [0, 3, 5, 6, 7, 10]],
      ['Dorian', [0, 2, 3, 5, 7, 9, 10]], ['Phrygian', [0, 1, 3, 5, 7, 8, 10]], ['Locrian', [0, 1, 3, 5, 6, 8, 10]],
      ['Harmonic Minor', [0, 2, 3, 5, 7, 8, 11]], ['Melodic Minor', [0, 2, 3, 5, 7, 9, 11]]]]
  ];
  var SHARPS = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  var FLATS = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  var NAT = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, LETTERS = 'CDEFGAB';
  var TUNING = [40, 45, 50, 55, 59, 64], STRING = ['low E string', 'A string', 'D string', 'G string', 'B string', 'high E string'];
  var WIRE = [3, 2, 1.5, 1.5, 1, 1], MARKED = [3, 5, 7, 9, 12, 15, 17, 19, 21];

  function mod(n) { return ((n % 12) + 12) % 12; }
  function setOf(name) {
    var hit; SCALES.forEach(function (g) { g[2].forEach(function (s) { if (s[0] === name) hit = { name: name, qual: g[1], iv: s[1] }; }); });
    return hit;
  }
  /* Spelling: walk the parent scale letter by letter, then name any other note the way its interval reads. */
  function nameIn(letter, acc, set, pc) {
    var r = mod(NAT[letter] + (acc === '♯' ? 1 : acc === '♭' ? -1 : 0)), start = LETTERS.indexOf(letter), map = {};
    (set.qual === 'minor' ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11]).forEach(function (step, i) {
      var L = LETTERS[(start + i) % 7], at = mod(r + step), a = { 0: '', 1: '♯', 2: '♯♯', 11: '♭', 10: '♭♭' }[mod(at - NAT[L])];
      if (a !== undefined && map[at] === undefined) map[at] = L + a;
    });
    pc = mod(pc);
    if (map[pc]) return map[pc];
    var iv = mod(pc - r);
    if (set.iv.indexOf(iv) !== -1) {
      if (iv === 6) return (set.iv.indexOf(7) !== -1 && set.iv.indexOf(5) === -1 ? SHARPS : FLATS)[pc];
      if ([1, 3, 8, 10].indexOf(iv) !== -1) return FLATS[pc];
    }
    var flat = acc === '♭' || (acc !== '♯' && (set.qual === 'minor' ? 'DGCF'.indexOf(letter) !== -1 : letter === 'F'));
    return (flat ? FLATS : SHARPS)[pc];
  }
  /* The key takes the spelling its scale reads best in. */
  function keyFor(pc, set) {
    if (SHARPS[pc].length === 1) return [SHARPS[pc], ''];
    function marks(p) { return set.iv.reduce(function (n, iv) { return n + nameIn(p[0], p[1], set, pc + iv).length - 1; }, 0); }
    var s = SHARPS[pc].split(''), f = FLATS[pc].split(''), a = marks(s), b = marks(f);
    return a !== b ? (a < b ? s : f) : set.qual === 'minor' ? f : s;
  }
  function spoken(n) { return n.replace(/♯/g, ' sharp').replace(/♭/g, ' flat'); }

  /* ---------- drawing ---------- */
  function f2(v) { return (+v).toFixed(2); }
  function tag(n, a, inner) { var o = '<' + n; for (var k in a) if (a[k] != null) o += ' ' + k + '="' + a[k] + '"'; return o + (inner == null ? '/>' : '>' + inner + '</' + n + '>'); }
  function outline(shape, x, y, r, a) {
    function poly(p) { a.points = p.map(f2).join(' '); a['stroke-linejoin'] = 'miter'; a['stroke-miterlimit'] = 8; return tag('polygon', a); }
    if (shape === 'up') return poly([x, y - r * 1.07, x + r * 1.24, y + r * 1.07, x - r * 1.24, y + r * 1.07]);
    if (shape === 'down') return poly([x, y + r * 1.07, x + r * 1.24, y - r * 1.07, x - r * 1.24, y - r * 1.07]);
    if (shape === 'diamond') return poly([x, y - r * 1.3, x + r * 1.3, y, x, y + r * 1.3, x - r * 1.3, y]);
    if (shape === 'circle') { a.cx = f2(x); a.cy = f2(y); a.r = f2(r); return tag('circle', a); }
    var side = shape === 'square' ? r * 1.9 : r * 2.6 / Math.SQRT2;
    a.x = f2(x - side / 2); a.y = f2(y - side / 2); a.width = a.height = f2(side); a.rx = f2(shape === 'square' ? r * 0.46 : side * 0.2);
    if (shape === 'rdiamond') a.transform = 'rotate(45 ' + f2(x) + ' ' + f2(y) + ')';
    return tag('rect', a);
  }
  /* label: 'A♯'. out: switched on, but outside the chosen scale. */
  function marker(x, y, r, iv, label, out) {
    var shape = out ? 'circle' : SHAPE[iv], ink = out ? OFF_INK : '#ffffff', root = iv === 0 && !out;
    var s = outline(shape, x, y, r, { fill: out ? OFF : FILL[iv], stroke: root ? RING : EDGE, 'stroke-width': root ? f2(Math.max(2.2, r * 0.13)) : 1 });
    var h = 2 * SHAPE_H[shape] * r, cap = h * CAP, acc = label.charAt(1);
    var top = y - cap / 2 + NUDGE[shape] * h + (acc === '♯' ? cap * DOT_EXT / 2 : acc === '♭' ? -cap * DOT_EXT / 2 : 0);
    s += tag('path', { d: GLYPH[label.charAt(0)], fill: ink, transform: 'translate(' + f2(x) + ',' + f2(top) + ') scale(' + (cap / 1000).toFixed(5) + ')' });
    if (acc) { var d = cap * DOT_R, g = cap * DOT_GAP; s += tag('circle', { cx: f2(x), cy: f2(acc === '♯' ? top - g - d : top + cap + g + d), r: f2(d), fill: ink }); }
    return s;
  }
  /* A hidden note: dashed, in its own shape if it belongs to the scale, a gray circle if it does not. */
  function socket(x, y, r, iv, label, member) {
    var shape = member ? SHAPE[iv] : 'circle';
    var s = outline(shape, x, y, r, { fill: member ? 'rgba(251,248,241,.9)' : 'rgba(138,130,116,.16)', stroke: member ? '#857b6c' : OFF, 'stroke-width': 1.3, 'stroke-dasharray': '3.2 2.4' });
    if (!label) return s;
    var h = 2 * SHAPE_H[shape] * r, cap = h * CAP, acc = label.charAt(1), ink = '#5f584c';
    var top = y - cap / 2 + NUDGE[shape] * h + (acc === '♯' ? cap * DOT_EXT / 2 : acc === '♭' ? -cap * DOT_EXT / 2 : 0);
    s += tag('path', { d: GLYPH[label.charAt(0)], fill: ink, transform: 'translate(' + f2(x) + ',' + f2(top) + ') scale(' + (cap / 1000).toFixed(5) + ')' });
    if (acc) { var d = cap * DOT_R, g = cap * DOT_GAP; s += tag('circle', { cx: f2(x), cy: f2(acc === '♯' ? top - g - d : top + cap + g + d), r: f2(d), fill: ink }); }
    return s;
  }
  function icon(inner) { return '<svg class="rb-mark" viewBox="0 0 60 60" aria-hidden="true">' + inner + '</svg>'; }

  /* ---------- the voice, from the app ---------- */
  var ac = null, bus = null, soundOn = true;
  function audio() {
    if (!ac) {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* older phones follow the ringer switch */ }
      ac = new AC();
      bus = ac.createGain(); bus.gain.value = 0.85;
      var lim = ac.createDynamicsCompressor();
      lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.003; lim.release.value = 0.12;
      bus.connect(lim); lim.connect(ac.destination);
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tone(midi, length) {
    if (!soundOn || !audio()) return;
    var t = ac.currentTime, end = t + (length || 1.3), gain = ac.createGain(), hz = 440 * Math.pow(2, (midi - 69) / 12);
    gain.gain.setValueAtTime(0.0001, t); gain.gain.exponentialRampToValueAtTime(0.34, t + 0.014);
    gain.gain.setValueAtTime(0.34, end); gain.gain.exponentialRampToValueAtTime(0.0001, end + 0.035);
    gain.connect(bus);
    [[1, 'triangle', 1], [2, 'sine', 0.32], [3, 'sine', 0.14]].forEach(function (h) {
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = h[1]; o.frequency.value = hz * h[0]; g.gain.value = h[2] / 1.46;
      o.connect(g); g.connect(gain); o.start(t); o.stop(end + 0.055);
    });
  }

  /* ---------- the visitor's neck ---------- */
  var T = window.Tutorial, $ = function (id) { return document.getElementById(id); };
  var me = T.get('neck', null);
  if (!me || !setOf(me.scale) || !Array.isArray(me.add) || !Array.isArray(me.hid)) me = { key: 9, scale: 'Major (Ionian)', add: [], hid: [] };
  var frets = T.get('frets', 15) === 22 ? 22 : 15, found = T.get('found', []), shapes = T.get('shapes', []), path = T.isDone('go') ? 7 : 0, pick = 0;
  var PATH = ['0:0', '0:3', '1:0', '1:1', '1:2', '2:0', '2:2'];

  function view() {
    var set = setOf(me.scale), k = keyFor(me.key, set);
    return { set: set, key: k.join(''), title: k.join('') + ' ' + set.name,
      name: function (pc) { return nameIn(k[0], k[1], set, pc); },
      member: function (iv) { return set.iv.indexOf(iv) !== -1; },
      on: function (iv) { return set.iv.indexOf(iv) !== -1 ? me.hid.indexOf(iv) === -1 : me.add.indexOf(iv) !== -1; },
      edited: me.add.length + me.hid.length > 0 };
  }
  function is(key, scale) { return me.key === key && me.scale === scale; }
  function hasDim5() { return view().on(6); }
  function ready(step) {
    if (step === 'roots') return me.key === 4;
    if (step === 'add') return is(4, 'Minor Pentatonic') || (is(4, 'Blues') && T.isDone('add'));
    if (step === 'blues') return (is(4, 'Blues') && T.isDone('blues')) || (is(4, 'Minor Pentatonic') && hasDim5());
    return is(4, 'Blues');
  }

  /* One neck, upright, nut at the top, low E on the left. from and to are frets. */
  function neckSVG(o) {
    var v = view(), W = 352, left = 34, gap = 56, padR = 38, first = o.from, x = function (s) { return left + s * gap; };
    var rows = [], y = 26, f; W = left + 5 * gap + padR;
    for (f = first; f <= o.to; f++) { var h = f === 0 ? 54 : f <= 4 ? 52 * Math.pow(2, (4 - f) / 12) : 52; rows[f] = [y, y + h]; y += h; }
    /* side: the same neck turned a quarter, nut at the left and low E at the bottom */
    var side = o.side, H = y + 4, nut = first === 0 ? rows[0][1] : rows[first][0], bl = left - 14, bw = 5 * gap + 28, s = '';
    function at(px, py) { return side ? [py, 338 - px] : [px, py]; }
    function rect(rx, ry, w, h) { return side ? [ry, 338 - rx - w, h, w] : [rx, ry, w, h]; }
    function box(r, a) { a.x = f2(r[0]); a.y = f2(r[1]); a.width = f2(r[2]); a.height = f2(r[3]); return a; }
    function line(x1, y1, x2, y2, a) { var p = at(x1, y1), q = at(x2, y2); a.x1 = f2(p[0]); a.y1 = f2(p[1]); a.x2 = f2(q[0]); a.y2 = f2(q[1]); return tag('line', a); }
    var board = rect(bl, nut, bw, y - nut);
    s += tag('rect', box(board, { fill: '#fbf8f1' }));
    if (o.grain) s += tag('svg', box(board, { viewBox: side ? '0 0 562 222' : '0 0 222 562', preserveAspectRatio: 'xMidYMid slice' }), '<image href="assets/maple-grain.webp" width="222" height="562" opacity=".2"' + (side ? ' transform="translate(0 222) rotate(-90)"' : '') + '/>');
    for (f = Math.max(1, first); f <= o.to; f++) {
      var t = rows[f][0], b = rows[f][1], mid = (t + b) / 2, mark = MARKED.indexOf(f) !== -1;
      if (mark) (f === 12 ? [-46, 46] : [0]).forEach(function (off) {
        var w = f === 12 ? 34 : 80, c = left + 2.5 * gap + off;
        s += tag('polygon', { fill: '#e5ddcd', points: [[c - w * 0.88, mid - 8], [c + w * 0.88, mid - 8], [c + w, mid + 8], [c - w, mid + 8]].map(function (p) { return at(p[0], p[1]).map(f2).join(' '); }).join(' ') });
      });
      s += line(bl, b, bl + bw, b, { stroke: mark ? '#8f836a' : '#cfc7b6' });
      if (mark) s += tag('text', { x: side ? f2(mid) : -2, y: side ? 337 : f2(b - 2), 'text-anchor': side ? 'middle' : null, 'class': 'rb-fret', fill: '#5f584c', 'font-size': side ? 14 : 16 }, f);
    }
    if (first === 0) s += tag('rect', box(rect(bl, nut - 8, bw, 8), { rx: 3, fill: '#6f6857' }));
    ['E', 'A', 'D', 'G', 'B', 'e'].forEach(function (n, i) {
      s += line(x(i), nut, x(i), y, { stroke: '#bdb4a2', 'stroke-width': WIRE[i] });
      s += tag('text', { x: side ? 8 : x(i), y: side ? 343 - x(i) : 13, 'text-anchor': 'middle', 'class': 'rb-fret', fill: '#5f584c', 'font-size': side ? 14 : 16 }, n);
    });
    s += notes(v, o, function (st, fr) { return at(x(st), (rows[fr][0] + rows[fr][1]) / 2 - (fr === 0 ? 4 : 0)); }, 15.2, function (st, fr) { return rect(x(st) - gap / 2, rows[fr][0], gap, rows[fr][1] - rows[fr][0]); });
    return side ? { W: H, H: 342, inner: s } : { W: W, H: H, inner: s };
  }
  function notes(v, o, at, r, cell) {
    var s = '', n = 0;
    for (var f = o.from; f <= o.to; f++) for (var st = 0; st < 6; st++) {
      var midi = TUNING[st] + f, iv = mod(midi - me.key); if (!v.on(iv)) continue;
      var k = st + ':' + f, p = at(st, f), c = cell(st, f), out = !v.member(iv), name = v.name(midi), label = spoken(name) + ', ' + (out ? 'added, ' : '') + IV[iv] + ', ' + STRING[st] + ', ' + (f ? 'fret ' + f : 'open');
      var deco = '', order = o.path ? PATH.indexOf(k) : -1;
      if (o.found && iv === 0) { var got = found.indexOf(k) !== -1; if (got) { deco = tag('circle', { cx: f2(p[0]), cy: f2(p[1]), r: f2(r + 5), fill: 'none', stroke: '#24211c', 'stroke-width': 3 }); label += ', found'; } }
      if (order !== -1) { var next = order === path; deco = tag('circle', { cx: f2(p[0]), cy: f2(p[1]), r: f2(r + 6), fill: 'none', stroke: '#24211c', 'stroke-width': next ? 3.5 : 1.5, 'stroke-dasharray': order < path || next ? null : '3 3', 'class': next ? 'rb-next' : null }); label += next ? ', play this next' : order < path ? ', played' : ', number ' + (order + 1) + ' of 7'; }
      s += '<g role="button" tabindex="' + (n++ ? -1 : 0) + '" class="rb-n" data-k="' + k + '" data-iv="' + iv + '" data-midi="' + midi + '" data-out="' + (out ? 1 : 0) + '" aria-label="' + label + '"><rect class="rb-hit" x="' + f2(c[0]) + '" y="' + f2(c[1]) + '" width="' + f2(c[2]) + '" height="' + f2(c[3]) + '" fill="transparent"/>' + deco + '<g class="rb-ink">' + marker(p[0], p[1], r, iv, name, out) + '</g></g>';
    }
    return s;
  }

  /* ---------- necks on the page ---------- */
  var NECKS = [
    { id: 'neck-play', step: 'play', from: 0, to: 5 },
    { id: 'neck-set', step: 'set', from: 0, to: 12, short: 5 },
    { id: 'neck-roots', step: 'roots', from: 0, to: 12, found: true },
    { id: 'neck-add', step: 'add', from: 0, to: 12, short: 5 },
    { id: 'neck-blues', step: 'blues', from: 0, to: 12, short: 5 },
    { id: 'neck-go', step: 'go', from: 0, to: 15, path: true }
  ];
  /* A phone shows five frets under the controls. A wide screen lays the finished neck on its side. */
  var narrow = matchMedia('(max-width:899px)'), wide = matchMedia('(min-width:1200px)');
  function keepFocus(host, draw) {
    var a = document.activeElement, k = a && host.contains(a) && a.dataset.k;
    draw();
    if (k) { var n = host.querySelector('[data-k="' + k + '"]') || host.querySelector('.rb-n'); if (n) rove(host, n, true); }
  }
  function rove(host, n, focus) {
    host.querySelectorAll('.rb-n[tabindex="0"]').forEach(function (m) { m.setAttribute('tabindex', -1); });
    n.setAttribute('tabindex', 0); if (focus) n.focus({ preventScroll: true });
  }
  function drawNeck(n) {
    var host = $(n.id), v = view(), name = spoken(v.title) + (v.edited ? ', notes edited' : '');
    if (n.id === 'neck-go') n.to = frets;
    var line = n.path && ready('go'), side = !!n.path && wide.matches, to = n.short && narrow.matches && !n.whole ? n.short : n.to;
    host.dataset.side = side ? 1 : '';
    if (n.path) $('go-again').hidden = !line || path < 7;
    keepFocus(host, function () {
      var d = neckSVG({ from: n.from, to: to, grain: true, found: n.found, path: line, side: side });
      host.innerHTML = '<p class="rb-title"><b>' + v.title + '</b>' + (v.edited ? '<span class="rb-edited">EDITED</span>' : '') + '</p>' +
        '<svg class="rb-neck" viewBox="0 0 ' + f2(d.W) + ' ' + f2(d.H) + '" role="group" aria-label="Guitar neck, ' + name + '. Use the arrow keys to move and Enter to play.">' + d.inner + '</svg>';
    });
  }
  /* The page is the same neck: each section opens on its own fret. */
  function drawBand(el) {
    var f = +el.dataset.fret, v = view(), W = el.clientWidth, H = el.clientHeight; if (W < 200) return;
    var span = Math.min(W, 1200 + 48), gap = (span - (W < 768 ? 56 : 48)) / 6, l = (W - 5 * gap) / 2 + (W < 768 ? 12 : 0), s = '', mid = H / 2, mark = MARKED.indexOf(f) !== -1;
    if (f === 1) { s += tag('rect', { x: 0, y: 0, width: W, height: 10, fill: '#6f6857' }); mid += 5; }
    if (mark) { var w = Math.min(330, W * 0.27); s += tag('polygon', { fill: '#e5ddcd', points: [W / 2 - w * 0.88, mid - H * 0.15, W / 2 + w * 0.88, mid - H * 0.15, W / 2 + w, mid + H * 0.15, W / 2 - w, mid + H * 0.15].map(f2).join(' ') }); }
    for (var i = 0; i < 6; i++) s += tag('line', { x1: f2(l + i * gap), x2: f2(l + i * gap), y1: 0, y2: H, stroke: '#bdb4a2', 'stroke-width': WIRE[i] * (W < 768 ? 1 : 1.6) });
    s += tag('line', { x1: 0, x2: W, y1: H - 2, y2: H - 2, stroke: mark ? '#8f836a' : '#cfc7b6', 'stroke-width': 4 });
    s += tag('text', { x: W < 768 ? 6 : 16, y: H - 11, 'class': 'rb-fret', fill: '#5f584c', 'font-size': W < 768 ? 13 : 16 }, (W < 768 ? '' : 'Fret ') + f);
    s += notes(v, { from: f, to: f }, function (st) { return [l + st * gap, mid]; }, Math.min(gap * 0.36, H * 0.29), function (st) { var c = Math.min(gap, H); return [l + st * gap - c / 2, mid - c / 2, c, Math.min(c, H)]; });
    keepFocus(el, function () { el.innerHTML = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="group" aria-label="Fret ' + f + ' of your neck, ' + spoken(v.title) + '">' + s + '</svg>'; });
  }

  /* ---------- the headstock menu ---------- */
  function barName() { return view().title.replace(/[()]/g, ''); }
  function openBar(on) { $('set-panel').hidden = !on; $('set-bar').setAttribute('aria-expanded', String(on)); }
  $('set-bar').addEventListener('click', function () {
    var on = $('set-panel').hidden; openBar(on);
    T.say('set', !on || T.isDone('set') ? setLine() : is(4, 'Minor Pentatonic') ? setLine() + ' Change it, then set it back yourself.' : 'The menu is open. ' + setLine());
  });
  function drawMenus() {
    var v = view();
    document.querySelectorAll('[data-bar]').forEach(function (b) { b.innerHTML = '<b>' + v.title.replace(/\((.*)\)/, '<small>$1</small>') + '</b>' + (v.edited ? '<span class="rb-edited">EDITED</span>' : '') + (b.id ? '<i aria-hidden="true"></i>' : ''); });
    if ($('set-panel').hidden) $('set-name').textContent = barName();
    document.querySelectorAll('[data-scale]').forEach(function (s) { s.value = me.scale; });
    document.querySelectorAll('[data-status]').forEach(function (s) {
      function list(a) { return a.map(function (iv) { return v.name(me.key + iv); }).join(', '); }
      var t = [me.add.length ? list(me.add) + ' added' : '', me.hid.length ? list(me.hid) + ' hidden' : ''].filter(Boolean).join(', ');
      s.textContent = t || 'All ' + v.set.iv.length + ' notes of the scale';
    });
    document.querySelectorAll('[data-reset-notes]').forEach(function (b) { b.disabled = !v.edited; });
    document.querySelectorAll('[data-keys] button').forEach(function (b) {
      var pc = +b.dataset.pc, n = keyFor(pc, v.set).join(''); b.textContent = n; b.setAttribute('aria-label', spoken(n)); b.setAttribute('aria-pressed', String(pc === me.key));
    });
    document.querySelectorAll('[data-notes] button').forEach(function (b) {
      var iv = +b.dataset.iv, on = v.on(iv), mem = v.member(iv), n = v.name(me.key + iv);
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label', spoken(n) + ', ' + IV[iv] + (mem ? '' : ', outside the scale'));
      b.innerHTML = icon(on ? marker(30, 30, 19, iv, n, !mem) : socket(30, 30, 19, iv, n, mem)) + '<span>' + IV[iv] + '</span>';
    });
  }
  document.querySelectorAll('[data-scale]').forEach(function (s) {
    s.innerHTML = SCALES.map(function (g) { return '<optgroup label="' + g[0] + '">' + g[2].map(function (x) { return '<option>' + x[0] + '</option>'; }).join('') + '</optgroup>'; }).join('');
    s.addEventListener('change', function () { setScale(s.value, s.id === 'scale-blues'); });
  });
  document.querySelectorAll('[data-keys]').forEach(function (k) {
    for (var i = 0; i < 12; i++) { var b = document.createElement('button'); b.type = 'button'; b.dataset.pc = i; k.appendChild(b); }
    k.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { me.key = +b.dataset.pc; tone(52 + mod(me.key - 4)); changed(); checkSet(); } });
  });
  document.querySelectorAll('[data-notes]').forEach(function (k) {
    for (var i = 0; i < 12; i++) { var b = document.createElement('button'); b.type = 'button'; b.dataset.iv = i; k.appendChild(b); }
    k.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) toggle(+b.dataset.iv); });
  });
  document.querySelectorAll('[data-reset-notes]').forEach(function (b) { b.addEventListener('click', function () { me.add = []; me.hid = []; changed(); T.say('add', 'The scale is back to its own notes.' + (T.isDone('add') ? '' : ' Press dim 5 next.')); }); });

  function setScale(name, blues) {
    var set = setOf(name);
    me.scale = name;
    /* edits are kept as intervals, so they travel until the new scale makes them its own */
    me.add = me.add.filter(function (iv) { return set.iv.indexOf(iv) === -1; });
    me.hid = me.hid.filter(function (iv) { return set.iv.indexOf(iv) !== -1; });
    changed();
    if (!blues) { checkSet(); return; }
    if (is(4, 'Blues')) T.done('blues', BUILT);
    else T.say('blues', 'Your neck shows ' + view().title + '. ' + (name === 'Blues' ? 'Press E under KEY in step 3.' : 'Choose Blues, in the Minor scales group.'));
  }
  var BUILT = 'You built E Blues. Your gray note has a name now: B♭.';
  function setLine() {
    var v = view(), now = 'Your neck shows ' + v.title + (v.edited ? ', edited' : '') + '.';
    if (is(4, 'Minor Pentatonic')) return T.isDone('set') && !v.edited ? 'This is E Minor Pentatonic. Seven notes became five, and the copper ring moved to E.' : now;
    if (is(4, 'Blues') && T.isDone('set')) return 'Your neck shows E Blues now, which is E Minor Pentatonic plus one note.';
    return now + (me.scale !== 'Minor Pentatonic' ? ' Next, choose Minor Pentatonic.' : ' Next, press E under KEY.');
  }
  function checkSet() { if (is(4, 'Minor Pentatonic')) T.done('set', ''); T.say('set', setLine()); }
  function addLine() {
    if (is(4, 'Blues')) return 'You added the dim 5 here. Choosing Blues in step 6 gave it its own marker.';
    if (is(4, 'Minor Pentatonic') && hasDim5()) return 'Your scale has six notes now. The gray circle is A♯, the dim 5, and the bar says EDITED.';
    return 'You added the dim 5 here. Your neck shows ' + view().title + ' now.';
  }
  /* A finished step never contradicts the neck beside it. */
  function settle() {
    if (T.isDone('set') || line3.textContent) T.say('set', setLine());
    if (T.isDone('add')) T.say('add', addLine());
    if (T.isDone('blues')) T.say('blues', is(4, 'Blues') ? BUILT : 'You built E Blues here. Your neck shows ' + view().title + ' now.');
  }
  var line3 = document.querySelector('#set .tut-result');
  function toggle(iv) {
    var v = view(), list = v.member(iv) ? me.hid : me.add, at = list.indexOf(iv), name = v.name(me.key + iv), member = v.member(iv);
    if (at === -1) list.push(iv); else list.splice(at, 1);
    var on = view().on(iv);
    if (on) tone(52 + mod(me.key + iv - 4));
    changed();
    if (on && iv === 6 && is(4, 'Minor Pentatonic')) T.say('add', 'You added ' + name + ', the dim 5. It shows as a gray circle. Now play the scale again.');
    else T.say('add', name + ' is ' + (on ? 'on' : 'hidden') + '. ' + (member ? 'It is the ' + IV[iv] + ' of the scale.' : 'It is the ' + IV[iv] + ', which is outside the scale.') + (hasDim5() ? '' : ' Press dim 5 next.'));
  }

  /* ---------- playing ---------- */
  function flash(n) { if (!n) return; n.classList.remove('is-hit'); void n.getBoundingClientRect(); n.classList.add('is-hit'); setTimeout(function () { n.classList.remove('is-hit'); }, 500); }
  function press(host, n) {
    var k = n.dataset.k, p = k.split(':'), iv = +n.dataset.iv, v = view(), name = v.name(+n.dataset.midi), step = host.dataset.step;
    tone(+n.dataset.midi); rove(host, n, false);
    var where = STRING[p[0]] + ', ' + (p[1] === '0' ? 'open' : 'fret ' + p[1]), line = name + ', the ' + IV[iv] + ', on the ' + where + '.';
    if (step === 'play') T.done('play', 'You played ' + line);
    if (step === 'roots') {
      if (!ready('roots')) T.say('roots', 'You played ' + line);
      else if (iv !== 0) T.say('roots', 'That is ' + name + ', the ' + IV[iv] + '. Look for the black circles with a copper ring.');
      else {
        if (found.indexOf(k) === -1) { found.push(k); T.set('found', found); }
        if (found.length === 8) T.done('roots', 'You found all eight. Each one can start or end a line in E.');
        else T.say('roots', found.length + ' of 8 found. That one is on the ' + where + '.');
        /* answer first: the answer bar looks for the pressed marker, and drawing replaces it */
        drawNeck(NECKS[2]); drawTally();
      }
    }
    if (step === 'go' && ready('go')) {
      var at = PATH.indexOf(k);
      if (at === path) {
        path++; if (path === 7) T.done('go', 'That is one octave of E Blues, and you built it.'); else T.say('go', path + ' of 7. ' + line);
        drawNeck(NECKS[5]);
      } else T.say('go', 'You played ' + line + (path < 7 ? ' The next note in the line has the thick ring.' : ''));
    } else if (step === 'go') T.say('go', 'You played ' + line);
    if (step === 'set') T.say('set', 'You played ' + line + ' Your neck shows ' + v.title + '.');
    if (step === 'add' || step === 'blues') T.say(step, 'You played ' + line);
    flash(host.querySelector('[data-k="' + k + '"]'));
  }
  function wire(host) {
    host.addEventListener('click', function (e) { var n = e.target.closest('.rb-n'); if (n) press(host, n); });
    host.addEventListener('keydown', function (e) {
      var n = e.target.closest('.rb-n'); if (!n) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(host, n); return; }
      var dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!dir) return;
      if (host.dataset.side) dir = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [1, 0], ArrowDown: [-1, 0] }[e.key];
      e.preventDefault();
      var p = n.dataset.k.split(':').map(Number), best = null, score = 1e9;
      host.querySelectorAll('.rb-n').forEach(function (m) {
        var q = m.dataset.k.split(':').map(Number), a = dir[0] ? (q[0] - p[0]) * dir[0] : (q[1] - p[1]) * dir[1], b = Math.abs(dir[0] ? q[1] - p[1] : q[0] - p[0]);
        if (a <= 0) return; var d = dir[0] ? a * 100 + b : a + b * 100; if (d < score) { score = d; best = m; }
      });
      if (best) { rove(host, best, true); best.scrollIntoView({ block: 'nearest' }); }
    });
  }

  /* Plays the scale up from the low E string and lights each marker on that step's neck. */
  var timers = [];
  function run(btn, host, list, after) {
    timers.forEach(clearTimeout); timers = [];
    list.forEach(function (m, i) { timers.push(setTimeout(function () { tone(m.midi, 0.36); flash(m.el()); if (i === list.length - 1 && after) after(); }, i * 420)); });
  }
  function played(step) {
    if (step === 'add') {
      if (is(4, 'Minor Pentatonic') && hasDim5()) T.done('add', addLine());
      else if (T.isDone('add')) T.say('add', addLine());
      else T.say('add', 'That is ' + view().title + '. Now press dim 5 in NOTES.');
    } else T.say('blues', is(4, 'Blues') ? T.isDone('blues') ? BUILT : 'That is E Blues.' : 'That is ' + view().title + ', with your gray note. Now choose Blues in SCALE.');
  }
  function scaleRun(host) {
    var v = view(), low = 40 + mod(me.key - 4), out = [], where = [];
    for (var i = 0; i <= 12; i++) if (v.on(mod(i))) out.push(low + i);
    out.forEach(function (midi) { for (var st = 5; st >= 0; st--) { var f = midi - TUNING[st]; if (f >= 0 && f <= 12) { where.push(st + ':' + f); break; } } });
    return out.map(function (midi, i) { return { midi: midi, el: function () { return host.querySelector('[data-k="' + where[i] + '"]'); } }; });
  }
  document.querySelectorAll('[data-run]').forEach(function (b) {
    b.addEventListener('click', function () { audio(); var host = $(b.dataset.run); run(b, host, scaleRun(host)); played(host.dataset.step); });
  });

  /* ---------- opening: five notes and a space ---------- */
  var LINE = [[0, 'E', 52], [3, 'G', 55], [5, 'A', 57], [6, 'B♭', 58], [7, 'B', 59], [10, 'D', 62]];
  function drawOpen() {
    var gray = T.isDone('add'), full = T.isDone('blues');
    [$('open-line'), $('close-line')].forEach(function (host) {
      var keep = host.contains(document.activeElement) ? document.activeElement.dataset.line : null;
      host.innerHTML = LINE.map(function (n, i) {
        var mine = n[0] === 6, empty = mine && !gray && !full, name = mine && !full ? 'A♯' : n[1];
        return '<button type="button" data-line="' + i + '"' + (mine ? ' class="rb-mine"' : '') + ' aria-label="' + (empty ? 'Empty space for the dim 5' : 'Play ' + spoken(name) + ', ' + IV[n[0]]) + '">' + icon(empty ? socket(30, 30, 20, 6, '', false) : marker(30, 30, 20, n[0], name, mine && !full)) + '<span>' + (empty ? 'yours' : IV[n[0]]) + '</span></button>';
      }).join('');
      if (keep != null) host.children[keep].focus({ preventScroll: true });
    });
    $('open-run').textContent = $('close-run').textContent = gray || full ? 'Play all six notes' : 'Play the five notes';
    $('open-say').textContent = full ? 'Your line is complete. This is E Blues.' : gray ? 'Your note is in. Choose Blues in step 6 and RiffBox will name the scale.' : 'Press a marker to hear it. The empty space is for the note you will add.';
    $('close-say').innerHTML = full ? 'Your line is complete. This is E Blues.' : gray ? 'Your note is in. It gets its name in <a href="#blues">step 6, Choose Blues</a>.' : 'One space is still empty. Fill it in <a href="#add">step 5, Add one note</a>.';
  }
  [['open-line', 'open-run', 'open-say'], ['close-line', 'close-run', 'close-say']].forEach(function (p) {
    $(p[0]).addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var n = LINE[b.dataset.line];
      if (n[0] === 6 && !T.isDone('add') && !T.isDone('blues')) { if (p[0] === 'open-line') $('open-say').textContent = 'You will fill this space with the dim 5 in step 5.'; flash(b); return; }
      tone(n[2]); flash(b);
    });
    $(p[1]).addEventListener('click', function () {
      audio(); var all = T.isDone('add') || T.isDone('blues');
      run(this, null, LINE.map(function (n, i) { return { iv: n[0], midi: n[2], el: function () { return $(p[0]).children[i]; } }; }).filter(function (n) { return all || n.iv !== 6; }));
    });
  });

  /* ---------- reading a marker ---------- */
  var E_NAMES = ['E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B', 'C', 'C♯', 'D', 'D♯'];
  function drawRead() {
    var n = E_NAMES[pick], acc = n.charAt(1), sh = SHAPE[pick];
    $('read-big').innerHTML = icon(marker(30, 30, 21, pick, n, false));
    $('read-words').innerHTML = '<dt>Letter</dt><dd>' + spoken(n) + (acc ? ', because the dot is ' + (acc === '♯' ? 'above' : 'below') : ', with no dot') + '</dd><dt>Shape</dt><dd>' + SHAPE_WORD[sh] + ', for ' + FAMILY[sh] + '</dd><dt>Color</dt><dd>' + COLOR[pick] + ', for the ' + IV[pick] + '</dd>';
    document.querySelectorAll('#read-set button').forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === pick)); });
  }
  E_NAMES.forEach(function (n, i) {
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', spoken(n) + ', ' + IV[i]);
    b.innerHTML = icon(marker(30, 30, 19, i, n, false)) + '<span>' + IV[i] + '</span>';
    b.addEventListener('click', function () {
      pick = i; tone(52 + i); drawRead(); flash(b);
      if (shapes.indexOf(SHAPE[i]) === -1) { shapes.push(SHAPE[i]); T.set('shapes', shapes); }
      if (shapes.length === 6) T.done('read', 'You have read all six shapes. This one is ' + n + ', the ' + IV[i] + '.');
      else T.say('read', shapes.length + ' of 6 shapes read. This one is ' + n + ', the ' + IV[i] + '.');
    });
    $('read-set').appendChild(b);
  });

  /* One space for each E, filled as the visitor finds it. */
  function drawTally() {
    $('roots-tally').innerHTML = [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return icon(i < found.length ? marker(30, 30, 22, 0, 'E', false) : socket(30, 30, 22, 0, '', false)); }).join('');
    $('roots-tally').setAttribute('aria-label', found.length + ' of 8 found');
  }
  /* Both names appear only after Blues is chosen. */
  function drawPair() {
    $('pair').hidden = !T.isDone('blues');
    $('pair-a').innerHTML = icon(marker(30, 30, 19, 6, 'A♯', true)) + '<span>In Minor Pentatonic</span>';
    $('pair-b').innerHTML = icon(marker(30, 30, 19, 6, 'B♭', false)) + '<span>In Blues</span>';
    $('pair-b').setAttribute('aria-label', 'Play B flat, as Blues shows it');
  }
  ['pair-a', 'pair-b'].forEach(function (id) { $(id).addEventListener('click', function () { tone(46); flash(this); }); });

  /* ---------- step setup, frets, sound, picture ---------- */
  function drawNeeds() { document.querySelectorAll('[data-need]').forEach(function (p) { p.hidden = ready(p.dataset.need); }); }
  document.querySelectorAll('[data-need] button').forEach(function (b) {
    b.addEventListener('click', function () {
      var step = b.parentNode.dataset.need;
      me = { key: 4, scale: step === 'go' ? 'Blues' : 'Minor Pentatonic', add: step === 'blues' ? [6] : [], hid: [] };
      changed(); var n = $('neck-' + step).querySelector('.rb-n'); if (n) n.focus({ preventScroll: true });
      T.say(step, 'Your neck now shows ' + view().title + (step === 'blues' ? ' with the dim 5 added.' : '.'));
    });
  });
  document.querySelectorAll('[data-frets]').forEach(function (b) { b.addEventListener('click', function () { frets = +b.dataset.frets; T.set('frets', frets); drawFrets(); drawNeck(NECKS[5]); }); });
  function drawFrets() { document.querySelectorAll('[data-frets]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.frets === frets)); }); }
  $('go-again').addEventListener('click', function () { path = 0; this.hidden = true; drawNeck(NECKS[5]); T.say('go', 'Start again from the open low E string.'); var n = $('neck-go').querySelector('[data-k="0:0"]'); if (n) rove($('neck-go'), n, true); });
  document.querySelectorAll('[data-sound]').forEach(function (b) { b.addEventListener('click', function () { soundOn = !soundOn; drawSound(); }); });
  function drawSound() { document.querySelectorAll('[data-sound]').forEach(function (b) { b.setAttribute('aria-pressed', String(soundOn)); b.textContent = soundOn ? 'Sound is on' : 'Sound is off'; }); }

  $('go-save').addEventListener('click', function () {
    var keepPath = path, d, v = view(); path = -1; d = neckSVG({ from: 0, to: frets }); path = keepPath;
    var W = d.W + 48, H = d.H + 96;
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W * 3 + '" height="' + H * 3 + '" viewBox="0 0 ' + W + ' ' + H + '"><rect width="100%" height="100%" fill="#fffdf8"/><text x="' + W / 2 + '" y="44" text-anchor="middle" font-family="Georgia,serif" font-size="30" font-weight="700" fill="#24211c">' + v.title + '</text><g transform="translate(24,64)" font-family="Menlo,Consolas,monospace">' + d.inner + '</g><text x="' + W / 2 + '" y="' + (H - 12) + '" text-anchor="middle" font-family="Georgia,serif" font-size="13" fill="#5f584c">riffbox.puddnsnacks.com</text></svg>';
    var img = new Image(), file = 'riffbox-' + spoken(v.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '') + '.png';
    img.onload = function () {
      var c = document.createElement('canvas'); c.width = img.width; c.height = img.height; c.getContext('2d').drawImage(img, 0, 0);
      c.toBlob(function (blob) { if (!blob) { img.onerror(); return; } var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); $('go-saved').textContent = 'Saved as ' + file + '.'; }, 'image/png');
    };
    img.onerror = function () { $('go-saved').textContent = 'The picture could not be made in this browser. A screenshot of the neck works too.'; };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });

  /* ---------- together ---------- */
  function changed() {
    T.set('neck', me);
    drawMenus(); drawNeeds(); NECKS.forEach(drawNeck); bands.forEach(drawBand); settle();
    if (calm) document.body.classList.add('rb-turn'), clearTimeout(changed.t), changed.t = setTimeout(function () { document.body.classList.remove('rb-turn'); }, 700);
  }
  var bands = Array.prototype.slice.call(document.querySelectorAll('.rb-band')), calm = false, width = 0;
  NECKS.forEach(function (n) { var h = $(n.id); h.dataset.step = n.step; wire(h); });
  bands.forEach(wire);
  document.querySelectorAll('[data-more]').forEach(function (b) {
    b.addEventListener('click', function () {
      var n = NECKS.filter(function (x) { return x.id === b.dataset.more; })[0]; n.whole = !n.whole;
      b.setAttribute('aria-expanded', String(n.whole)); b.textContent = n.whole ? 'Show five frets' : 'Show the whole neck';
      drawNeck(n); if (!n.whole) b.scrollIntoView({ block: 'nearest' });
    });
  });
  [narrow, wide].forEach(function (m) { var f = function () { NECKS.forEach(drawNeck); }; if (m.addEventListener) m.addEventListener('change', f); else m.addListener(f); });
  document.addEventListener('tut:done', function () { drawOpen(); drawPair(); drawNeeds(); });
  window.addEventListener('resize', function () { if (width !== innerWidth) { width = innerWidth; bands.forEach(drawBand); } });
  width = innerWidth; changed(); calm = true; openBar(T.isDone('set')); drawMenus(); drawOpen(); drawRead(); drawPair(); drawTally(); drawFrets(); drawSound();
})();
