/* Five Word Fortune tutorial. The reading comes from the app's own generator, run here with a fixed practice date.
   Four readings are ready made. The word bank loads only when a visitor brings a grid of their own. Nothing is sent anywhere. */
(function () {
  'use strict';
  var T = window.Tutorial, R = window.FWF_READINGS;
  var NOW = new Date(2026, 11, 17, 8, 12), PUZZLE = '2,007';
  var FIRST = 'XYXYY,XXGYY,GGGXY,GGXGG,GGXGG,GGGGG';
  var SQ = { X: '⬛', Y: '🟨', G: '🟩' }, NAME = { X: 'gray', Y: 'yellow', G: 'green', E: 'unused' }, NEXT = { X: 'Y', Y: 'G', G: 'X' };
  var $ = function (id) { return document.getElementById(id); };
  var all = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function some(n, one, many) { return n + ' ' + (n === 1 ? one : many || one + 's'); }

  /* ---- saved work ---- */
  var key = T.get('grid', FIRST); if (!/^([XYG]{5},){0,5}GGGGG$/.test(key)) key = FIRST;
  var rows = key.split(',');
  var beat = 0, clip = T.get('clip', ''), copiedFive = '';
  var readKey = T.get('read', ''), sentKey = T.get('sent', ''), opened = T.get('opened', { key: '', list: [] }), mine = T.get('mine', '');
  var made = T.get('made', {}), busy = '', failed = '';

  function resultText(r) { return 'Wordle ' + PUZZLE + ' ' + r.length + '/6\n\n' + r.map(function (x) { return x.split('').map(function (c) { return SQ[c]; }).join(''); }).join('\n'); }
  function reading() { return readKey === key ? R[key] || made[key] || null : null; } // no words before step 3 has read this grid
  function isCopied() { return clip === resultText(rows); }
  function keep(text) { // the visitor's own clipboard, only after a press
    try { return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return false; }); } catch (e) { return Promise.resolve(false); }
  }

  /* ---- drawing ---- */
  function describe(r) { return 'Practice grid, solved in ' + r.length + '. ' + r.map(function (x, i) { return 'Row ' + (i + 1) + ': ' + x.split('').map(function (c) { return NAME[c]; }).join(', ') + '.'; }).join(' '); }
  function drawGrid(box, r, six) {
    box.textContent = ''; box.setAttribute('role', 'img'); box.setAttribute('aria-label', describe(r));
    for (var i = 0; i < (six ? 6 : r.length); i++) for (var c = 0; c < 5; c++) {
      var s = el('span', 'sq'); s.dataset.k = r[i] ? r[i][c] : 'E'; s.dataset.at = i + '-' + c; s.style.setProperty('--page-i', i * 5 + c); box.appendChild(s);
    }
  }
  function drawWords(box, words) { // five blank lines until there are words
    box.textContent = '';
    (words || ['', '', '', '', '']).forEach(function (w) { var s = el('span', w ? '' : 'is-blank'), d = el('i', '', '·'); d.setAttribute('aria-hidden', 'true'); s.appendChild(d); s.appendChild(document.createTextNode(w)); box.appendChild(s); });
    if (!words) box.appendChild(el('span', 'pds-vh', 'Five blank lines, waiting for your grid to be read.'));
  }

  /* ---- counting, as the app does it ---- */
  function measure(r) {
    var m = { y: [], g: [], x: [], un: [], greens: [], stalled: [], solve: r.length, blank: 0 };
    r.forEach(function (row, i) {
      var n = 0;
      row.split('').forEach(function (k, c) {
        if (k === 'G') n++;
        if (k === 'X') m.x.push([i, c]);
        if (i < r.length - 1) { if (k === 'Y') m.y.push([i, c]); if (k === 'G') m.g.push([i, c]); }
      });
      m.greens.push(n); if (row === 'XXXXX') m.blank++;
    });
    for (var i = r.length; i < 6; i++) for (var c = 0; c < 5; c++) m.un.push([i, c]);
    for (var j = 1; j < r.length - 1; j++) if (m.greens[j] === m.greens[j - 1]) m.stalled.push(j);
    return m;
  }
  function rowCells(list) { var o = []; list.forEach(function (i) { for (var c = 0; c < 5; c++) o.push([i, c]); }); return o; }
  function greenCells(r) { var o = []; r.forEach(function (x, i) { x.split('').forEach(function (k, c) { if (k === 'G') o.push([i, c]); }); }); return o; }
  function solveLine(m) { return ['First try. Rare air.', 'Solved in 2. Sharp.', 'Solved in 3. Steady hands.', 'Solved in 4. Right on par.', 'Solved in 5. You worked for it.', 'Solved in 6. A close finish.'][m.solve - 1]; }
  function balanceLine(m) {
    var y = m.y.length, g = m.g.length; if (!y && !g) return 'No colors before the solve. Straight in.';
    var s = g / (y + g); return s > 0.6 ? 'Mostly green. You lean on what you know.' : s < 0.4 ? 'Mostly yellow. You follow fresh leads.' : 'An even mix of hunches and sure things.';
  }
  function missLine(m) {
    var a = m.x.length, u = m.un.length; if (!u) return 'Every space used.'; if (m.blank >= 2) return 'Nothing, nothing, then all at once.';
    return u > a ? 'More room left than letters missed.' : a > u ? 'You spent your guesses to find it.' : 'An even trade.';
  }
  function patterns(r, m) {
    var out = [], pre = r.slice(0, -1), g = m.greens, solve = r.length;
    var yel = pre.map(function (x) { return x.split('Y').length - 1; });
    var fours = pre.map(function (x, i) { return g[i] === 4 ? i : -1; }).filter(function (i) { return i >= 0; });
    if (fours.length >= 2) out.push({ k: 'One open', n: some(fours.length, 'row') + ' one off', c: 'Four green, one open, ' + fours.length + ' rows. Every option sounded right.', lit: rowCells(fours) });
    var an = pre.map(function (x, i) { return yel[i] >= 4 && g[i] === 0 ? i : -1; }).filter(function (i) { return i >= 0; });
    if (an.length) out.push({ k: yel[an[0]] === 5 ? 'All letters, wrong spots' : 'Four letters, wrong spots', n: yel[an[0]] + ' yellows in one row', c: yel[an[0]] === 5 ? 'All the right letters, all in the wrong spots.' : 'Four right letters, all in the wrong spots.', lit: rowCells([an[0]]) });
    var same = [], times = 0;
    for (var i = 1; i < pre.length; i++) for (var c = 0; c < 5; c++) if (pre[i][c] === 'Y' && pre[i - 1][c] === 'Y') { times++; same.push([i - 1, c], [i, c]); }
    if (times) out.push({ k: 'Same spot', n: some(times, 'repeat'), c: times === 1 ? 'Same yellow spot, two rows running. A detail missed twice.' : 'Same yellow spot, two rows running, ' + times + ' times.', lit: same });
    var z = 0; while (z < pre.length && g[z] === 0) z++;
    if (z >= 2 && solve - z <= 2) out.push({ k: 'Nothing, then all at once', n: some(z, 'row') + ' of nothing', c: z + ' rows with no green, then solved in ' + (solve - z) + '. A strong finish.', lit: rowCells(r.map(function (_, i) { return i; })) });
    if (pre.length && g[0] >= 3 && solve >= 5) out.push({ k: 'Good start, slow finish', n: g[0] + ' green on guess one', c: g[0] + ' green on the first guess, then ' + (solve - 1) + ' rows to close it out.', lit: rowCells([0]) });
    var up = solve >= 4; for (var j = 1; j < solve; j++) if (g[j] <= g[j - 1]) up = false;
    if (up) out.push({ k: 'Steady climb', n: solve + ' rows, all climbing', c: 'More green every row. A steady climb to the top.', lit: greenCells(r) });
    return out.slice(0, 2);
  }
  function beats(r) {
    var m = measure(r), st = m.stalled;
    return [
      { k: 'Solve row', n: 'Row ' + m.solve + ' of 6', c: solveLine(m), lit: rowCells([m.solve - 1]) },
      { k: 'Yellow to green', n: m.y.length + ' yellow, ' + m.g.length + ' green', c: balanceLine(m), lit: m.y.concat(m.g) },
      { k: 'Incorrect to unused', n: m.x.length + ' incorrect, ' + m.un.length + ' unused', c: missLine(m), lit: m.x.concat(m.un) },
      { k: 'Focus', n: some(st.length, 'stalled row'), c: st.length ? 'Stalled progress: no new green. Measuring focus.' : 'A new green every row. Measuring focus.', lit: st.length ? rowCells(st) : greenCells(r) }
    ].concat(patterns(r, m).map(function (p) { p.k = 'Pattern · ' + p.k; return p; }));
  }

  /* ---- step 1: paint ---- */
  var paint = $('paint-grid'), cells = [];
  for (var i = 0; i < 30; i++) (function (i) {
    var b = el('button', 'fwf-cell'), s = el('span', 'sq'); b.type = 'button'; b.appendChild(s); paint.appendChild(b); cells.push(b);
    b.addEventListener('click', function () { press(Math.floor(i / 5), i % 5); });
  })(i);
  function press(r, c) {
    if (r === rows.length - 1) return T.say('paint', 'The last row stays green. That guess solved the game.');
    if (r >= rows.length) return T.say('paint', 'That row was never used. Press “Add a guess” to use it.');
    var line = rows[r].split(''); line[c] = NEXT[line[c]]; var next = rows.slice(); next[r] = line.join('');
    if (next[r] === 'GGGGG') { change(next.slice(0, r + 1), 'Five green in row ' + (r + 1) + ', so the game ends there.', true); return; }
    var odd = next[r].split('G').length === 5 && next[r].indexOf('Y') >= 0;
    change(next, 'Row ' + (r + 1) + ', square ' + (c + 1) + ' is now ' + NAME[line[c]] + '. ' + (odd ? 'A real game cannot give four green and one yellow, but the practice will read it.' : balanceLine(measure(next))), true);
  }
  /* Painting a square finishes step 1. Everything else only changes the grid. */
  function change(next, message, painted) {
    rows = next; key = rows.join(','); T.set('grid', key); beat = 0; failed = ''; draw(); stale();
    if (message) (painted ? T.done : T.say)('paint', message);
  }
  /* Answers about an older grid are taken back. */
  function stale() {
    if (clip) T.say('copy', isCopied() ? 'Copied. Your grid is text now, ready to paste.' : 'Your grid changed. Copy it again.');
    if (readKey !== key) ['paste', 'read', 'words'].forEach(function (id) { T.say(id, ''); });
    if (sentKey !== key) T.say('share', '');
  }
  $('row-add').addEventListener('click', function () { if (rows.length < 6) change(rows.slice(0, -1).concat('XXXXX', 'GGGGG'), 'One more guess. The game is now solved in ' + (rows.length + 1) + '.'); if (this.disabled) $('row-cut').focus(); });
  $('row-cut').addEventListener('click', function () { if (rows.length > 1) change(rows.slice(0, -2).concat('GGGGG'), 'One guess fewer. The game is now solved in ' + (rows.length - 1) + '.'); if (this.disabled) $('row-add').focus(); });
  $('row-blank').addEventListener('click', function () { change(rows.map(function (x, i) { return i === rows.length - 1 ? x : 'XXXXX'; }), 'All gray above the last row. Press a square to color it.'); });
  all('[data-game]').forEach(function (b) { b.addEventListener('click', function () { change(b.dataset.game.split(','), 'You are using the game solved in ' + b.dataset.game.split(',').length + '.'); }); });

  function drawPaint() {
    cells.forEach(function (b, i) {
      var r = Math.floor(i / 5), c = i % 5, k = rows[r] ? rows[r][c] : 'E';
      b.firstChild.dataset.k = k; b.setAttribute('aria-label', 'Row ' + (r + 1) + ', square ' + (c + 1) + ', ' + NAME[k]);
    });
    var m = measure(rows), before = rows.slice(0, -1).join('').split('');
    $('n-g').textContent = m.g.length; $('n-y').textContent = m.y.length; $('n-x').textContent = before.filter(function (k) { return k === 'X'; }).length;
    $('row-add').disabled = rows.length === 6; $('row-cut').disabled = rows.length === 1;
    all('[data-game]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.game === key)); });
  }

  /* ---- step 2: copy ---- */
  $('share-open').addEventListener('click', function () { var on = $('share-sheet').hidden; $('share-sheet').hidden = !on; $('share-wait').hidden = on; this.setAttribute('aria-expanded', String(on)); if (on) T.say('copy', 'This is the text Wordle makes. Now press Copy.'); });
  $('share-copy').addEventListener('click', function () {
    clip = resultText(rows); T.set('clip', clip); $('share-copy').textContent = 'Copied';
    keep(clip).then(function (ok) { T.done('copy', ok ? 'Copied. Your grid is text now, ready to paste.' : 'Copied for this practice. Your browser kept it off your own clipboard.'); });
  });

  /* ---- step 3: paste, checked by the app's own rules ---- */
  /* The app's generator and its word data load as plain scripts, only when needed, so the page also works from a folder. */
  var files = {};
  function script(name) {
    if (!files[name]) files[name] = new Promise(function (yes, no) {
      var s = el('script'); s.src = 'assets/app/' + name + '.js'; s.onload = yes; s.onerror = function () { delete files[name]; s.remove(); no(new Error(name)); }; document.head.appendChild(s);
    });
    return files[name];
  }
  function engine() { return script('generator').then(function () { return window.FWF_GEN; }); }
  function bank() {
    return Promise.all([engine(), script('words-core'), script('words-december')]).then(function () {
      var c = window.FWF_CORE, d = window.FWF_DAYS;
      window.FWF_GEN.__init({ pools: c.pools, media: c.media, motifs: c.motifs, themes: d.themes, born: d.born, picks: d.picks }); return window.FWF_GEN;
    });
  }
  var SHAPE = ['bad-row', 'no-rows', 'too-many-rows', 'failed-shape', 'score-mismatch', 'not-solved-last-row', 'solved-early'];
  function refuse(title, body, mine) { msg(title, body, false); T.say('paste', mine ? title : 'The app answered: “' + title + '”'); } // mine: words of this practice, not the app's
  function msg(title, body, good) { var m = $('paste-msg'); m.textContent = ''; m.classList.toggle('is-good', !!good); m.appendChild(el('b', '', title)); m.appendChild(document.createTextNode(body)); return m; }
  function fit() { var b = $('paste-box'); b.style.height = 'auto'; b.style.height = b.scrollHeight + 4 + 'px'; }
  function check(text) {
    return engine().then(function (g) { return g.validate(text, NOW); }, function () { return text.trim() === resultText(rows) ? { outcome: 'READ', rows: rows } : null; }).then(function (v) {
      if (!v) return refuse('The checker did not load.', 'Reload the page and try again. Your own grid still works here.', true);
      if (v.outcome === 'EMPTY') return refuse('Nothing to paste yet.', 'In Wordle, tap Share, then Copy, and come back here.');
      if (v.outcome === 'OLD' || v.reason === 'future') return refuse("That's the grid for puzzle " + Number(v.puzzle).toLocaleString('en-US') + '.', "Fortunes are for today's puzzle. Solve today's Wordle and come back.");
      if (v.outcome === 'FAILED') return refuse('This practice needs a solved game.', 'The app takes a missed game too, but the steps here follow a solved one.', true);
      if (v.outcome !== 'READ') return SHAPE.indexOf(v.reason) >= 0 ? refuse("That grid doesn't add up.", "Copy it again with Wordle's Share button.") : refuse("That doesn't look like a Wordle grid.", "Copy your result with Wordle's Share button and try again.");
      var got = v.rows.join(',');
      if (got !== key && text.trim() === clip) {
        refuse('That is the grid you copied before your last change.', 'Your new one has not been copied yet.', true);
        var b = el('button', 'fwf-btn', 'Use my new grid'); b.type = 'button';
        b.addEventListener('click', function () { clip = resultText(rows); T.set('clip', clip); $('share-copy').textContent = 'Copied'; $('paste-box').value = clip; fit(); $('paste-go').focus(); stale(); check(clip); });
        $('paste-msg').appendChild(b); return;
      }
      if (got !== key) change(v.rows.slice(), '');
      accept();
      msg('Got it', 'Your grid is in. Solved in ' + rows.length + '.', true);
      T.done('paste', 'The app accepted your grid, solved in ' + rows.length + '.');
    });
  }
  function accept() { readKey = key; T.set('read', key); failed = ''; if (!reading()) load(); else drawReading(); }
  /* Nobody is stuck: steps 5 and 6 can borrow the sample grid, and the visitor's own grid is kept. */
  all('[data-sample]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (key !== FIRST) { mine = key; T.set('mine', mine); change(FIRST.split(','), ''); }
      accept(); T.say(b.dataset.sample, 'This is the sample grid, solved in 6.' + (mine ? ' Your own grid is saved.' : ''));
      (b.dataset.sample === 'words' ? $('words-list').querySelector('button') : $('five-share')).focus({ preventScroll: true });
    });
  });
  $('mine-go').addEventListener('click', function () { var k = mine; mine = ''; T.set('mine', ''); change(k.split(','), ''); if (reading()) $('words-list').querySelector('button').focus(); else { T.say('words', 'Your own grid is back. Read it in step 3.'); $('words-to').focus(); } });
  $('paste-go').addEventListener('click', function () { $('paste-box').value = clip; fit(); check(clip); });
  $('paste-read').addEventListener('click', function () { check($('paste-box').value); });
  $('paste-box').addEventListener('input', fit);
  all('[data-wrong]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = resultText(rows);
      $('paste-box').value = b.dataset.wrong === 'old' ? t.replace(PUZZLE, '2,006') : b.dataset.wrong === 'text' ? 'Did you get it today?' : t.split('\n').slice(0, -1).join('\n');
      fit(); check($('paste-box').value);
    });
  });

  /* ---- step 4: beats ---- */
  function drawBeat() {
    var list = beats(rows), b = list[beat], box = $('read-grid');
    if (box.dataset.key !== key) { drawGrid(box, rows, true); box.dataset.key = key; }
    box.classList.add('is-reading');
    var lit = {}; b.lit.forEach(function (p) { lit[p.join('-')] = 1; });
    all('.sq', box).forEach(function (s) { s.classList.toggle('is-lit', !!lit[s.dataset.at]); });
    $('beat-k').textContent = b.k; $('beat-n').textContent = b.n; $('beat-c').textContent = b.c;
    $('beat-at').textContent = 'Beat ' + (beat + 1) + ' of ' + list.length + (beat === list.length - 1 ? ', the last one' : '');
    $('beat-back').disabled = beat === 0; $('beat-next').textContent = beat === list.length - 1 ? 'Start again' : 'Next beat';
  }
  $('beat-next').addEventListener('click', function () {
    var n = beats(rows).length; beat = (beat + 1) % n; drawBeat();
    if (beat === n - 1) T.done('read', 'That was all ' + n + ' beats. Every number came from your squares.');
  });
  $('beat-back').addEventListener('click', function () { if (beat) beat--; drawBeat(); if (this.disabled) $('beat-next').focus(); });

  /* ---- step 5: words ---- */
  var LABELS = ['Action', 'Concentration', 'Observation', 'Communication', 'Reflection'], shown = null;
  function load() {
    var want = key; if (busy === want) return; busy = want; failed = ''; drawReading();
    bank().then(function (g) {
      var r = g.build(resultText(want.split(',')), NOW);
      made = {}; made[want] = { words: r.words, share: r.share, paragraph: r.paragraph, lucky: r.lucky, items: r.items.map(function (it) { return { label: it.label, handle: it.handle, text: it.text }; }) };
      T.set('made', made); // one reading is kept, so a reload does not need the word data again
    }).catch(function () { failed = want; }).then(function () {
      var held = document.activeElement === $('words-go') || document.activeElement === document.body; busy = '';
      if (want !== key) { if (readKey === key && !reading()) load(); return; }
      var back = retry && held; retry = false; drawReading();
      if (back) (reading() ? $('words-list').querySelector('button') : $('words-go')).focus({ preventScroll: true });
    });
  }
  var retry = false;
  $('words-go').addEventListener('click', function () { retry = true; load(); });
  function count() { return opened.key === key ? opened.list.length : 0; }
  function drawCount() {
    $('words-eye').textContent = 'Practice reading · solved in ' + rows.length + (reading() ? ' · ' + count() + ' of 5 opened' : '');
    all('.fwf-word', $('words-list')).forEach(function (b, i) { b.classList.toggle('is-read', count() > 0 && opened.list.indexOf(i) >= 0); });
  }
  function drawReading() {
    var r = reading(), list = $('words-list'), wait = readKey === key && !r;
    $('words-wait').hidden = !!r; $('words-more').hidden = !r; $('words-mine').hidden = !(r && mine && mine !== key);
    $('words-go').hidden = !(wait && failed === key); $('words-to').hidden = wait; all('[data-sample]').forEach(function (b) { b.hidden = wait && failed !== key; });
    $('words-wait-t').textContent = r ? '' : !wait ? 'Paste a grid in step 3 to read it.' : failed === key ? 'The word list did not load.' : 'Choosing your five words.';
    drawWords($('hero-words'), r && r.words); drawWords($('keep-words'), r && r.words); drawGrid($('keep-grid'), rows);
    $('keep-l').textContent = r ? 'Yours to keep · practice reading' : 'Your words land here after step 3'; $('keep-copy').hidden = !r; $('keep-said').textContent = '';
    if (shown !== (r ? key : '')) {
      shown = r ? key : ''; list.textContent = '';
      if (!r) LABELS.forEach(function (x) { var p = el('p', 'fwf-word is-blank'); p.appendChild(el('b')); p.appendChild(el('span', '', x)); list.appendChild(p); });
      else {
        r.items.forEach(function (it, i) {
          var b = el('button', 'fwf-word'), p = el('p', 'fwf-advice', it.text); b.type = 'button';
          b.appendChild(el('b', '', it.handle.toLowerCase())); b.appendChild(el('span', '', it.label));
          p.id = 'advice-' + i; p.hidden = true; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', p.id);
          b.addEventListener('click', function () {
            var on = p.hidden; all('.fwf-advice', list).forEach(function (x) { x.hidden = true; }); all('.fwf-word', list).forEach(function (x) { x.setAttribute('aria-expanded', 'false'); });
            p.hidden = !on; b.setAttribute('aria-expanded', String(on)); if (!on) return;
            if (opened.key !== key) opened = { key: key, list: [] };
            if (opened.list.indexOf(i) < 0) opened.list.push(i);
            T.set('opened', opened); drawCount(); var n = count();
            if (n === 5) T.done('words', 'All five are open. Each one gave you its own advice.'); else T.say('words', cap(it.handle) + ' opened your ' + it.label.toLowerCase() + ' advice. ' + n + ' of 5 opened.');
          });
          list.appendChild(b); list.appendChild(p);
        });
        $('words-para').textContent = r.paragraph; $('words-lucky').textContent = r.lucky.join(', ');
      }
    }
    drawCount(); drawChat();
  }

  /* ---- step 6: share ---- */
  function bubble(me, node) { var li = el('li', me ? 'is-me' : ''); li.appendChild(el('small', '', me ? 'You' : 'A friend')); li.appendChild(node); return li; }
  function drawChat(fresh) {
    var list = $('chat-list'), r = reading(), sent = r && sentKey === key, ready = sent || (r && copiedFive === key); list.textContent = '';
    list.appendChild(bubble(true, el('pre', '', resultText(rows))));
    list.appendChild(bubble(false, el('span', '', 'Nice. Solved in ' + rows.length + '.')));
    var d = el('div'), w = el('p', 'fwf-words'); drawWords(w, sent && r.words); d.appendChild(w); if (sent) d.appendChild(el('span', '', 'fivewordfortune.com'));
    var a = bubble(true, d); list.appendChild(a); if (!sent) a.className += ' is-waiting';
    if (sent) {
      var q = bubble(false, el('span', '', 'Wait, what did “' + r.words[4] + '” say?')); list.appendChild(q);
      if (fresh) { a.className += ' is-new'; q.className = 'is-new'; }
    }
    $('chat-go').hidden = !r; $('chat-wait').hidden = !!r; $('chat-wait').querySelector('p').textContent = readKey === key && !r && failed !== key ? 'Choosing your five words.' : 'Your words go here once your grid is read.';
    $('five-share').textContent = ready ? 'Copied' : 'Share my five words'; $('five-send').disabled = !ready;
  }
  $('five-share').addEventListener('click', function () {
    var r = reading(); if (!r) return;
    keep(r.share); copiedFive = key; drawChat(); T.say('share', 'Copied. Now send them to the pretend chat.');
  });
  $('five-send').addEventListener('click', function () {
    var r = reading(); if (!r) return;
    sentKey = key; T.set('sent', key); drawChat(true);
    T.done('share', 'Sent. Your friend asks about “' + r.words[4] + '.” The grid alone only says how you played.');
  });
  $('keep-copy').addEventListener('click', function () {
    var r = reading(); if (!r) return;
    keep(resultText(rows) + '\n\n' + r.share + '\n(practice reading)').then(function (ok) { $('keep-said').textContent = ok ? 'Copied, grid and words together.' : 'Your browser blocked copying. Select the words and copy them by hand.'; });
  });

  /* ---- everything that shows the grid ---- */
  function draw() {
    drawGrid($('hero-grid'), rows); drawGrid($('copy-grid'), rows);
    all('.fwf-band').forEach(function (b) {
      var line = rows[+b.dataset.row] || 'EEEEE';
      if (!b.children.length) for (var i = 0; i < 5; i++) b.appendChild(el('span', 'sq'));
      line.split('').forEach(function (k, i) { b.children[i].dataset.k = k; });
    });
    drawPaint();
    $('share-text').textContent = resultText(rows); $('share-copy').textContent = isCopied() ? 'Copied' : 'Copy';
    $('paste-msg').textContent = '';
    drawBeat(); drawReading();
  }
  draw(); stale();
  if (readKey === key && !reading()) load();
})();
