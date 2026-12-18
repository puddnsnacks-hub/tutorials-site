/* RiffBox tutorial. The markers, the note names, the neck and the voice are ported from RiffBox.
   The controls work as they do in the app. One neck belongs to the visitor, and every control on the page changes it. */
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
  /* hold: ring until the returned function is called */
  function tone(midi, hold) {
    if (!soundOn || !audio()) return null;
    var t = ac.currentTime, end = t + (hold ? 30 : 1.3), made = [], gain = ac.createGain(), hz = 440 * Math.pow(2, (midi - 69) / 12);
    gain.gain.setValueAtTime(0.0001, t); gain.gain.exponentialRampToValueAtTime(0.34, t + 0.014);
    if (!hold) { gain.gain.setValueAtTime(0.34, end); gain.gain.exponentialRampToValueAtTime(0.0001, end + 0.035); }
    gain.connect(bus);
    [[1, 'triangle', 1], [2, 'sine', 0.32], [3, 'sine', 0.14]].forEach(function (h) {
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = h[1]; o.frequency.value = hz * h[0]; g.gain.value = h[2] / 1.46;
      o.connect(g); g.connect(gain); o.start(t); o.stop(end + 0.055); made.push(o);
    });
    return function () {
      var n = ac.currentTime; gain.gain.cancelScheduledValues(n); gain.gain.setTargetAtTime(0.0001, n, 0.03);
      made.forEach(function (o) { o.stop(n + 0.25); });
    };
  }

  /* ---------- the visitor's neck ---------- */
  var T = window.Tutorial, $ = function (id) { return document.getElementById(id); };
  var me = T.get('neck', null);
  if (!me || !setOf(me.scale) || !(me.key >= 0 && me.key < 12)) me = { key: 9, scale: 'Major (Ionian)', other: false };
  me.add = []; me.hid = []; /* as in the app, notes you add or hide are gone after a reload */
  var frets = T.get('frets', 15) === 22 ? 22 : 15, shapes = T.get('shapes', []), pick = 0;
  soundOn = T.get('sound', true) !== false;
  if (!Array.isArray(shapes)) shapes = [];

  function word(iv, set) { return iv === 6 && set.iv.indexOf(7) !== -1 && set.iv.indexOf(6) !== -1 && set.iv.indexOf(5) === -1 ? 'aug 4' : IV[iv]; }
  /* The other name of a black key, offered only when the scale reads without double sharps or flats. */
  function otherName(pc, set) {
    if (SHARPS[pc].length === 1) return null;
    var now = keyFor(pc, set), alt = (now[1] === '♯' ? FLATS : SHARPS)[pc].split('');
    return set.iv.some(function (iv) { return nameIn(alt[0], alt[1], set, pc + iv).length > 2; }) ? null : alt;
  }
  function view() {
    var set = setOf(me.scale), first = keyFor(me.key, set), alt = otherName(me.key, set), k = me.other && alt ? alt : first;
    return { set: set, key: k.join(''), title: k.join('') + ' ' + set.name, offer: alt ? (k === alt ? first : alt).join('') : '',
      name: function (pc) { var n = nameIn(k[0], k[1], set, pc); return n.length > 2 ? (k[1] === '♭' ? FLATS : SHARPS)[mod(pc)] : n; },
      member: function (iv) { return set.iv.indexOf(iv) !== -1; },
      on: function (iv) { return set.iv.indexOf(iv) !== -1 ? me.hid.indexOf(iv) === -1 : me.add.indexOf(iv) !== -1; },
      edited: me.add.length + me.hid.length > 0 };
  }
  function plain() { return view().title.replace(/[()]/g, ''); }

  /* One neck, upright, nut at the top, low E on the left. from and to are frets. */
  function neckSVG(o) {
    var v = view(), W = 352, left = 34, gap = 56, padR = 38, first = o.from, x = function (s) { return left + s * gap; };
    var rows = [], y = 26, f, k = o.to > 15 ? 15 / o.to : 1; W = left + 5 * gap + padR;
    for (f = first; f <= o.to; f++) { var h = (f === 0 ? 54 : f <= 4 ? 52 * Math.pow(2, (4 - f) / 12) : 52) * k; rows[f] = [y, y + h]; y += h; }
    var H = y + 4, nut = first === 0 ? rows[0][1] : rows[first][0], bl = left - 14, bw = 5 * gap + 28, s = '';
    function at(px, py) { return [px, py]; }
    function rect(rx, ry, w, h) { return [rx, ry, w, h]; }
    function box(r, a) { a.x = f2(r[0]); a.y = f2(r[1]); a.width = f2(r[2]); a.height = f2(r[3]); return a; }
    function line(x1, y1, x2, y2, a) { var p = at(x1, y1), q = at(x2, y2); a.x1 = f2(p[0]); a.y1 = f2(p[1]); a.x2 = f2(q[0]); a.y2 = f2(q[1]); return tag('line', a); }
    var board = rect(bl, nut, bw, y - nut);
    s += tag('rect', box(board, { fill: '#fbf8f1' }));
    if (o.grain) s += tag('svg', box(board, { viewBox: '0 0 222 562', preserveAspectRatio: 'xMidYMid slice' }), '<image href="assets/maple-grain.webp" width="222" height="562" opacity=".2"/>');
    for (f = Math.max(1, first); f <= o.to; f++) {
      var t = rows[f][0], b = rows[f][1], mid = (t + b) / 2, mark = MARKED.indexOf(f) !== -1;
      if (mark) (f === 12 ? [-46, 46] : [0]).forEach(function (off) {
        var w = f === 12 ? 34 : 80, c = left + 2.5 * gap + off;
        s += tag('polygon', { fill: '#e5ddcd', points: [[c - w * 0.88, mid - 8], [c + w * 0.88, mid - 8], [c + w, mid + 8], [c - w, mid + 8]].map(function (p) { return at(p[0], p[1]).map(f2).join(' '); }).join(' ') });
      });
      s += line(bl, b, bl + bw, b, { stroke: mark ? '#8f836a' : '#cfc7b6' });
      if (mark) s += tag('text', { x: -2, y: f2(b - 2), 'class': 'rb-fret', fill: '#5f584c', 'font-size': 16 }, f);
    }
    if (first === 0) s += tag('rect', box(rect(bl, nut - 8, bw, 8), { rx: 3, fill: '#6f6857' }));
    ['E', 'A', 'D', 'G', 'B', 'e'].forEach(function (n, i) {
      s += line(x(i), nut, x(i), y, { stroke: '#bdb4a2', 'stroke-width': WIRE[i] });
      s += tag('text', { x: x(i), y: 13, 'text-anchor': 'middle', 'class': 'rb-fret', fill: '#5f584c', 'font-size': 16 }, n);
    });
    s += notes(v, o, function (st, fr) { return at(x(st), (rows[fr][0] + rows[fr][1]) / 2 - (fr === 0 ? 4 : 0)); }, k < 1 ? 11.5 : 15.2, function (st, fr) { return rect(x(st) - gap / 2, rows[fr][0], gap, rows[fr][1] - rows[fr][0]); });
    return { W: W, H: H, inner: s };
  }
  function notes(v, o, at, r, cell) {
    var s = '', n = 0;
    for (var f = o.from; f <= o.to; f++) for (var st = 0; st < 6; st++) {
      var midi = TUNING[st] + f, iv = mod(midi - me.key); if (!v.on(iv)) continue;
      var k = st + ':' + f, p = at(st, f), c = cell(st, f), out = !v.member(iv), name = v.name(midi), label = spoken(name) + ', ' + (out ? 'added, ' : '') + word(iv, v.set) + ', ' + STRING[st] + ', ' + (f ? 'fret ' + f : 'open');
      s += '<g role="button" tabindex="' + (n++ ? -1 : 0) + '" class="rb-n" data-k="' + k + '" data-iv="' + iv + '" data-midi="' + midi + '" data-out="' + (out ? 1 : 0) + '" aria-label="' + label + '"><rect class="rb-hit" x="' + f2(c[0]) + '" y="' + f2(c[1]) + '" width="' + f2(c[2]) + '" height="' + f2(c[3]) + '" fill="transparent"/><g class="rb-ink">' + marker(p[0], p[1], r, iv, name, out) + '</g></g>';
    }
    return s;
  }

  /* ---------- necks on the page ---------- */
  var NECKS = [
    { id: 'n-neck', step: 'neck', from: 0, to: 5 },
    { id: 'n-menu', step: 'menu', from: 0, to: 15 },
    { id: 'n-scale', step: 'scale', from: 0, to: 12, short: 5 },
    { id: 'n-key', step: 'key', from: 0, to: 12, short: 5 },
    { id: 'n-notes', step: 'notes', from: 0, to: 12, short: 5 },
    { id: 'n-setup', step: 'setup', from: 0, to: 15 }
  ];
  /* A phone shows five frets under the controls. */
  var narrow = matchMedia('(max-width:899px)');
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
    if (n.step === 'setup') n.to = frets;
    var to = n.short && narrow.matches && !n.whole ? n.short : n.to;
    keepFocus(host, function () {
      var d = neckSVG({ from: n.from, to: to, grain: true });
      host.innerHTML = (n.step === 'neck' ? '<p class="rb-title"><b>' + flat(v.title) + '</b>' + (v.edited ? '<span class="rb-edited">EDITED</span>' : '') + '</p>' : '') +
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

  /* ---------- the app's menu. data-menu lists the parts a step shows; data-map adds a link to each part's step ---------- */
  var PARTS = { bar: ['', 'menu', 3], scale: ['SCALE', 'scale', 4], key: ['KEY', 'key', 5], notes: ['NOTES', 'notes', 6], hw: ['', 'setup', 7] };
  var KEYCAP = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], menus = Array.prototype.slice.call(document.querySelectorAll('[data-menu]'));
  function part(p, id, map) {
    var go = map && PARTS[p] ? '<a class="rb-go" href="#' + PARTS[p][1] + '">Step ' + PARTS[p][2] + '</a>' : '', L = id + p;
    if (p === 'bar') return '<div class="rb-bar" data-bar></div>';
    if (p === 'scale') return '<div class="rb-field"><div class="rb-lab"><span id="' + L + '">SCALE</span>' + go + '</div><button type="button" class="rb-trig" data-trig aria-haspopup="listbox" aria-expanded="false"></button><div class="rb-list" role="listbox" aria-labelledby="' + L + '" hidden>' +
      SCALES.map(function (g, i) { return '<div role="group" aria-labelledby="' + L + i + '"><p id="' + L + i + '">' + g[0] + '</p>' + g[2].map(function (s, r) { return '<button type="button" role="option" tabindex="-1" data-n="' + s[0] + '" data-col="' + i + '" data-row="' + r + '">' + s[0].replace(/\((.*)\)/, '<small>$1</small>') + '</button>'; }).join('') + '</div>'; }).join('') + '</div></div>';
    if (p === 'key') return '<div class="rb-field"><div class="rb-lab"><span id="' + L + '">KEY</span><button type="button" class="rb-spell" data-spell hidden></button>' + go + '</div><div class="rb-keys" role="group" aria-labelledby="' + L + '">' +
      KEYCAP.map(function (pc) { var two = SHARPS[pc].length > 1; return '<button type="button" data-pc="' + pc + '" aria-label="' + spoken(SHARPS[pc]) + (two ? ' or ' + spoken(FLATS[pc]) : '') + '"' + (two ? ' class="rb-two-names"' : '') + '><span>' + SHARPS[pc] + '</span>' + (two ? '<span>' + flat(FLATS[pc]) + '</span>' : '') + '</button>'; }).join('') + '</div></div>';
    if (p === 'notes') return '<div class="rb-field"><div class="rb-lab"><span id="' + L + '">NOTES</span><small>tap a note to show or hide it</small>' + go + '</div><div class="rb-notes" role="group" aria-labelledby="' + L + '">' +
      KEYCAP.map(function (iv) { return '<button type="button" data-iv="' + iv + '"></button>'; }).join('') + '</div></div>';
    if (p === 'status') return '<p class="rb-status"><span data-status></span><button type="button" data-reset-notes>Reset notes</button></p>';
    if (p === 'count') return '<p class="rb-status"><span data-status></span></p>';
    return '<div class="rb-hw"><button type="button" class="rb-sound" data-sound></button><div class="rb-two" role="group" aria-labelledby="' + L + '"><span class="rb-lab" id="' + L + '">FRETS</span><button type="button" data-frets="15" aria-label="Show 15 frets">15</button><button type="button" data-frets="22" aria-label="Show 22 frets">22</button></div>' + go + '</div>';
  }
  menus.forEach(function (m, i) { m.innerHTML = m.dataset.menu.split(' ').map(function (p) { return part(p, 'm' + i, m.hasAttribute('data-map')); }).join(''); });

  /* the fallback flat is wide, so it is pulled in */
  function flat(t) { return t.replace('♭', '<span class="rb-flat">♭</span>'); }
  function each(sel, fn) { document.querySelectorAll(sel).forEach(fn); }
  function drawMenus() {
    var v = view(), bar = '<b>' + flat(v.title).replace(/\((.*)\)/, '<small>$1</small>') + '</b>' + (v.edited ? '<span class="rb-edited">EDITED</span>' : '');
    each('[data-bar]', function (b) { b.innerHTML = bar + (b.id ? '<i aria-hidden="true"></i>' : b.closest('[data-map]') ? '<a class="rb-go" href="#menu">Step 3</a>' : ''); });
    each('[data-trig]', function (b) { b.innerHTML = '<b>' + me.scale.replace(/\((.*)\)/, '<small>$1</small>') + '</b><i aria-hidden="true"></i>'; b.setAttribute('aria-label', 'Scale: ' + me.scale); });
    each('.rb-list [role="option"]', function (o) { o.setAttribute('aria-selected', String(o.dataset.n === me.scale)); });
    each('[data-status]', function (s) {
      function list(a) { return a.map(function (iv) { return v.name(me.key + iv); }).join(', '); }
      s.textContent = [me.hid.length ? list(me.hid) + ' hidden' : '', me.add.length ? list(me.add) + ' added' : ''].filter(Boolean).join(' · ') || 'All ' + v.set.iv.length + ' notes of the scale';
    });
    each('[data-reset-notes]', function (b) { b.disabled = !v.edited; });
    each('.rb-keys button', function (b) { b.setAttribute('aria-pressed', String(+b.dataset.pc === me.key)); });
    each('[data-spell]', function (b) { b.hidden = !v.offer; b.textContent = 'Spell as ' + v.offer; b.setAttribute('aria-label', 'Spell the key as ' + spoken(v.offer)); });
    each('.rb-notes button', function (b) {
      var iv = +b.dataset.iv, on = v.on(iv), mem = v.member(iv), n = v.name(me.key + iv);
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label', spoken(n) + ', ' + word(iv, v.set) + (mem ? '' : ', not in the scale') + (on ? ', shown' : ', hidden'));
      b.innerHTML = icon(on ? marker(30, 30, 19, iv, n, !mem) : socket(30, 30, 19, iv, n, mem)) + '<span>' + word(iv, v.set) + '</span>';
    });
    each('[data-frets]', function (b) { b.setAttribute('aria-pressed', String(+b.dataset.frets === frets)); });
    each('[data-sound]', function (b) { b.setAttribute('aria-pressed', String(soundOn)); b.innerHTML = 'Sound <b>' + (soundOn ? 'ON' : 'OFF') + '</b>'; });
    /* leaving with your own neck */
    $('close-name').textContent = plain(); $('close-scale').textContent = me.scale; $('close-key').textContent = v.key; $('close-frets').textContent = frets;
  }

  /* ---------- using the controls ---------- */
  function stepOf(el) { var s = el.closest('.tut-step'); return s ? s.id : ''; }
  function chooseScale(name, step) {
    var was = setOf(me.scale).iv.length, set = setOf(name), same = name === me.scale, now = set.iv.length;
    me.scale = name;
    /* edits are kept as intervals, so they travel until the new scale makes them its own */
    me.add = me.add.filter(function (iv) { return set.iv.indexOf(iv) === -1; });
    me.hid = me.hid.filter(function (iv) { return set.iv.indexOf(iv) !== -1; });
    changed();
    if (step !== 'scale') return;
    if (same && !T.isDone('scale')) T.say('scale', name + ' was already chosen. Pick a different one to see the neck change.');
    else if (!same) T.done('scale', 'You chose ' + name + '. ' + (was === now ? 'It has ' + now + ' notes too, and some of them moved.' : 'The neck went from ' + was + ' notes to ' + now + '.'));
  }
  function chooseKey(pc, step) {
    var same = pc === me.key;
    me.key = pc; me.other = false; tone(52 + mod(pc - 4)); changed();
    if (step !== 'key') return;
    var v = view();
    if (same && !T.isDone('key')) T.say('key', v.key + ' was already the key. Press a different one.');
    else T.done('key', 'You chose ' + v.key + ', and RiffBox played it. The copper rings are on every ' + v.key + ' now.' + (v.offer ? ' “Spell as ' + v.offer + '” is beside KEY.' : ''));
  }
  var did = T.get('did', {}); if (!did || typeof did !== 'object') did = {};
  var TICKS = { notes: ['hide', 'add', 'reset'], setup: ['sound', 'frets'] };
  function tick(name) { if (!did[name]) { did[name] = 1; T.set('did', did); } drawTicks(); }
  function drawTicks() { each('[data-tick]', function (li) { var on = !!did[li.dataset.tick]; li.classList.toggle('is-on', on); li.querySelector('.pds-vh').textContent = on ? ', done' : ''; }); }
  function finish(step, line) {
    var left = TICKS[step].filter(function (t) { return !did[t]; })[0];
    var NEXT = { hide: ' Next, hide a note that belongs to the scale.', add: ' Next, add a dashed gray one.', reset: ' Next, press Reset notes.', sound: ' Next, press Sound.', frets: ' Next, switch FRETS.' };
    if (left) T.say(step, line + (T.isDone(step) ? '' : NEXT[left])); else T.done(step, line);
  }
  function toggle(iv, step) {
    var v = view(), member = v.member(iv), list = member ? me.hid : me.add, at = list.indexOf(iv), name = v.name(me.key + iv);
    if (at === -1) list.push(iv); else list.splice(at, 1);
    var on = view().on(iv); if (on) tone(52 + mod(me.key + iv - 4));
    changed();
    if (step !== 'notes') return;
    if (member && !on) tick('hide'); if (!member && on) tick('add');
    finish('notes', member ? (on ? name + ' is back on the neck.' : 'You hid ' + name + ' everywhere on the neck.') : (on ? 'You added ' + name + '. It is a gray circle because the scale does not include it.' : 'You took ' + name + ' off again.'));
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-menu] button, .rb-app button'), step; if (!b) return; step = stepOf(b);
    if (b.dataset.pc) chooseKey(+b.dataset.pc, step);
    else if (b.dataset.iv) toggle(+b.dataset.iv, step);
    else if (b.hasAttribute('data-spell')) {
      me.other = !me.other; changed(); if (step === 'key') T.say('key', 'The key is written ' + view().key + ' now. Every note sounds the same, and the letters follow the new name.');
    } else if (b.hasAttribute('data-reset-notes')) {
      me.add = []; me.hid = []; changed(); if (step === 'notes') { tick('reset'); finish('notes', 'The scale has its own notes again, and EDITED is gone.'); }
    } else if (b.hasAttribute('data-sound')) {
      soundOn = !soundOn; T.set('sound', soundOn); if (soundOn) tone(52 + mod(me.key - 4)); drawMenus();
      if (step === 'setup') { tick('sound'); finish('setup', soundOn ? 'Sound is on, and you heard the root of your key.' : 'Sound is off. The neck still works, silently.'); }
    } else if (b.dataset.frets) {
      frets = +b.dataset.frets; T.set('frets', frets); drawMenus(); drawNeck(NECKS[5]);
      if (step === 'setup') { tick('frets'); finish('setup', frets === 22 ? 'You are looking at 22 frets. Everything is drawn smaller to fit.' : 'You are back to 15 frets, with larger markers.'); }
    }
  });

  /* the scale list: two columns, arrows to move, a letter to jump */
  var openList = null;
  function shutList(focus) { if (!openList) return; var t = openList.previousElementSibling; openList.hidden = true; t.setAttribute('aria-expanded', 'false'); openList = null; if (focus) t.focus({ preventScroll: true }); }
  each('[data-trig]', function (t) {
    var list = t.nextElementSibling, opts = Array.prototype.slice.call(list.querySelectorAll('[role="option"]'));
    function show() { shutList(); list.hidden = false; openList = list; t.setAttribute('aria-expanded', 'true'); (opts.filter(function (o) { return o.dataset.n === me.scale; })[0] || opts[0]).focus({ preventScroll: true }); }
    t.addEventListener('click', function () { if (openList === list) shutList(true); else show(); });
    t.addEventListener('keydown', function (e) { if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && list.hidden) { e.preventDefault(); show(); } });
    list.addEventListener('click', function (e) { var o = e.target.closest('[role="option"]'); if (!o) return; shutList(true); chooseScale(o.dataset.n, stepOf(t)); });
    list.addEventListener('keydown', function (e) {
      var i = opts.indexOf(document.activeElement), o = opts[i], go = null, j; if (i < 0) return;
      if (e.key === 'ArrowDown') go = opts[Math.min(opts.length - 1, i + 1)];
      else if (e.key === 'ArrowUp') go = opts[Math.max(0, i - 1)];
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { var other = opts.filter(function (x) { return x.dataset.col !== o.dataset.col; }); go = other[Math.min(+o.dataset.row, other.length - 1)]; }
      else if (e.key === 'Home') go = opts[0]; else if (e.key === 'End') go = opts[opts.length - 1];
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); shutList(true); return; }
      else if (e.key === 'Tab') { shutList(true); return; }
      else if (/^[a-z]$/i.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) for (j = 1; j <= opts.length; j++) { var c = opts[(i + j) % opts.length]; if (c.dataset.n.charAt(0).toLowerCase() === e.key.toLowerCase()) { go = c; break; } }
      if (go) { e.preventDefault(); go.focus({ preventScroll: true }); go.scrollIntoView({ block: 'nearest' }); }
    });
  });
  document.addEventListener('pointerdown', function (e) { if (openList && !openList.parentNode.contains(e.target)) shutList(); });

  /* the menu that slides over the neck */
  var panel = $('app-panel'), bar = $('app-bar');
  function openMenu(on) { if (!on) shutList(); panel.hidden = !on; bar.setAttribute('aria-expanded', String(on)); }
  function closeMenu(line) { openMenu(false); T.done('menu', line); }
  bar.addEventListener('click', function () {
    if (!panel.hidden) { closeMenu('You closed the menu with the bar. CLOSE, the Esc key and a tap on the neck do the same.'); return; }
    openMenu(true); T.say('menu', 'The menu is open over the neck. Now close it.');
  });
  $('app-close').addEventListener('click', function () { closeMenu('You closed the menu with CLOSE. The bar, the Esc key and a tap on the neck do the same.'); bar.focus({ preventScroll: true }); });
  bar.parentNode.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { closeMenu('You closed the menu with the Esc key.'); bar.focus({ preventScroll: true }); } });

  /* ---------- playing ---------- */
  function flash(n) { if (!n) return; n.classList.remove('is-hit'); void n.getBoundingClientRect(); n.classList.add('is-hit'); setTimeout(function () { n.classList.remove('is-hit'); }, 500); }
  function press(host, n, held) {
    var k = n.dataset.k, p = k.split(':'), iv = +n.dataset.iv, v = view(), step = host.dataset.step;
    rove(host, n, false);
    if (step === 'menu' && !panel.hidden) { closeMenu('Your tap on the neck closed the menu, and that tap played nothing. Press again to play.'); return; }
    if (!held) tone(+n.dataset.midi);
    var line = 'You played ' + v.name(+n.dataset.midi) + ', the ' + word(iv, v.set) + ', on the ' + STRING[p[0]] + ', ' + (p[1] === '0' ? 'open' : 'fret ' + p[1]) + '.' + (soundOn ? held ? ' It rang until you let go.' : '' : ' Sound is off, and step 7 turns it on.');
    if (step === 'neck') T.done('neck', line); else if (step) T.say(step, line);
    flash(host.querySelector('[data-k="' + k + '"]'));
  }
  function wire(host) {
    var wait = 0, stop = null, held = null;
    function letGo() { clearTimeout(wait); if (stop) stop(); stop = null; }
    host.addEventListener('pointerdown', function (e) {
      var n = e.target.closest('.rb-n'); letGo(); held = null; if (!n || e.button || (host.dataset.step === 'menu' && !panel.hidden)) return;
      /* a short wait, so a finger that is scrolling the page stays silent */
      wait = setTimeout(function () { held = n.dataset.k; stop = tone(+n.dataset.midi, true); n.classList.add('is-held'); }, 160);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) { host.addEventListener(t, function () { letGo(); host.querySelectorAll('.is-held').forEach(function (n) { n.classList.remove('is-held'); }); }); });
    host.addEventListener('contextmenu', function (e) { if (held) e.preventDefault(); });
    host.addEventListener('click', function (e) { var n = e.target.closest('.rb-n'); if (n) press(host, n, held === n.dataset.k); held = null; });
    host.addEventListener('keydown', function (e) {
      var n = e.target.closest('.rb-n'); if (!n) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(host, n); return; }
      var dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!dir) return;
      e.preventDefault();
      var p = n.dataset.k.split(':').map(Number), best = null, score = 1e9;
      host.querySelectorAll('.rb-n').forEach(function (m) {
        var q = m.dataset.k.split(':').map(Number), a = dir[0] ? (q[0] - p[0]) * dir[0] : (q[1] - p[1]) * dir[1], b = Math.abs(dir[0] ? q[1] - p[1] : q[0] - p[0]);
        if (a <= 0) return; var d = dir[0] ? a * 100 + b : a + b * 100; if (d < score) { score = d; best = m; }
      });
      if (best) { rove(host, best, true); best.scrollIntoView({ block: 'nearest' }); }
    });
  }

  /* ---------- reading a marker ---------- */
  function drawRead() {
    var v = view(), n = v.name(me.key + pick), acc = n.charAt(1), sh = SHAPE[pick];
    $('read-key').textContent = v.key;
    $('read-big').innerHTML = icon(marker(30, 30, 21, pick, n, false));
    $('read-words').innerHTML = '<dt>Letter</dt><dd>' + spoken(n) + (acc ? ', because the dot is ' + (acc === '♯' ? 'above' : 'below') : ', with no dot') + '</dd><dt>Shape</dt><dd>' + SHAPE_WORD[sh] + ', for ' + FAMILY[sh] + '</dd><dt>Color</dt><dd>' + COLOR[pick] + ', for the ' + IV[pick] + '</dd>';
    each('#read-set button', function (b, i) {
      var t = v.name(me.key + i); b.setAttribute('aria-pressed', String(i === pick)); b.setAttribute('aria-label', spoken(t) + ', ' + IV[i]);
      b.innerHTML = icon(marker(30, 30, 19, i, t, false)) + '<span>' + IV[i] + '</span>';
    });
  }
  KEYCAP.forEach(function (i) {
    var b = document.createElement('button'); b.type = 'button';
    b.addEventListener('click', function () {
      pick = i; tone(52 + mod(me.key - 4) + i); drawRead(); flash(b);
      if (shapes.indexOf(SHAPE[i]) === -1) { shapes.push(SHAPE[i]); T.set('shapes', shapes); }
      var line = 'This one is ' + view().name(me.key + i) + ', the ' + IV[i] + '.';
      if (shapes.length === 6) T.done('markers', 'You have read all six shapes. ' + line); else T.say('markers', shapes.length + ' of 6 shapes read. ' + line);
    });
    $('read-set').appendChild(b);
  });

  /* ---------- together ---------- */
  function changed() {
    T.set('neck', { key: me.key, scale: me.scale, other: me.other });
    drawMenus(); drawRead(); NECKS.forEach(drawNeck); bands.forEach(drawBand);
    if (calm) document.body.classList.add('rb-turn'), clearTimeout(changed.t), changed.t = setTimeout(function () { document.body.classList.remove('rb-turn'); }, 700);
  }
  var bands = Array.prototype.slice.call(document.querySelectorAll('.rb-band')), calm = false, width = 0;
  NECKS.forEach(function (n) { var h = $(n.id); h.dataset.step = n.step; wire(h); });
  bands.forEach(wire);
  each('[data-more]', function (b) {
    b.addEventListener('click', function () {
      var n = NECKS.filter(function (x) { return x.id === b.dataset.more; })[0]; n.whole = !n.whole;
      b.setAttribute('aria-expanded', String(n.whole)); b.textContent = n.whole ? 'Show five frets' : 'Show the whole neck';
      drawNeck(n); if (!n.whole) b.scrollIntoView({ block: 'nearest' });
    });
  });
  (function (f) { if (narrow.addEventListener) narrow.addEventListener('change', f); else narrow.addListener(f); })(function () { NECKS.forEach(drawNeck); });
  window.addEventListener('resize', function () { if (width !== innerWidth) { width = innerWidth; bands.forEach(drawBand); } });
  width = innerWidth; openMenu(false); changed(); drawTicks(); calm = true;
})();
