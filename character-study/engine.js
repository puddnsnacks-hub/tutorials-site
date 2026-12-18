/* The set, its roles and its export, ported from Character Study so the practice gives the same CSS the app gives. */
(function (root) {
  'use strict';
  var ROLES = ['eyebrow', 'display', 'heading', 'body', 'link', 'ui', 'button', 'buttonSmall', 'buttonLarge', 'forms', 'caption', 'code', 'legal', 'label', 'pullQuote', 'notes', 'documentation'];
  var SEEDS = {
    eyebrow: { label: 'Eyebrow', from: 'label', size: 13, weight: 600, line: 1.4, tracking: 0.08, textCase: 'uppercase' },
    display: { label: 'Display', from: null, size: 56, weight: 800, line: 1.05, tracking: -0.01 },
    heading: { label: 'Heading', from: 'display', size: 32, weight: 700, line: 1.2, tracking: -0.005 },
    body: { label: 'Body', from: null, size: 17, weight: 400, line: 1.55, tracking: 0, max: 70 },
    link: { label: 'Text link', from: 'body', size: 17, weight: 400, line: 1.55, tracking: 0, deco: 'underline', color: 'accent' },
    ui: { label: 'UI', from: 'body', size: 15, weight: 600, line: 1.2, tracking: 0 },
    button: { label: 'Button label', from: 'ui', size: 15, weight: 600, line: 1.2, tracking: 0, pad: [10, 16], radius: 4 },
    buttonSmall: { label: 'Small button label', from: 'ui', size: 13, weight: 600, line: 1.2, tracking: 0, pad: [6, 12], radius: 4 },
    buttonLarge: { label: 'Large button label', from: 'ui', size: 17, weight: 600, line: 1.2, tracking: 0, pad: [14, 24], radius: 4 },
    forms: { label: 'Forms', from: 'ui', size: 15, weight: 400, line: 1.4, tracking: 0, numerals: 'tabular' },
    caption: { label: 'Caption', from: 'body', size: 13, weight: 400, line: 1.45, tracking: 0 },
    code: { label: 'Code', from: null, size: 14, weight: 400, line: 1.5, tracking: 0, numerals: 'tabular' },
    legal: { label: 'Legal', from: 'caption', size: 12, weight: 400, line: 1.5, tracking: 0 },
    label: { label: 'Label', from: 'ui', size: 12, weight: 500, line: 1.3, tracking: 0.04 },
    pullQuote: { label: 'Pull quote', from: 'display', size: 28, weight: 400, line: 1.3, tracking: 0, italic: true },
    notes: { label: 'Notes', from: 'body', size: 15, weight: 400, line: 1.5, tracking: 0 },
    documentation: { label: 'Documentation', from: 'body', size: 16, weight: 400, line: 1.65, tracking: 0, max: 72 }
  };
  var BLANK = { display: 'Inter', body: 'Inter', code: 'JetBrains Mono' };
  var THEME = {
    light: { page: '#ffffff', surface: '#f4f4f4', text: '#141414', quiet: '#5c5c5c', accent: '#141414', buttonFill: '#262626', buttonLabel: '#ffffff' },
    dark: { page: '#121212', surface: '#1e1e1e', text: '#f2f2f2', quiet: '#a8a8a8', accent: '#f2f2f2', buttonFill: '#e8e8e8', buttonLabel: '#121212' }
  };
  var GENERIC = { SERIF: 'serif', SANS_SERIF: 'sans-serif', DISPLAY: 'sans-serif', HANDWRITING: 'cursive', MONOSPACE: 'monospace' };
  var MAX = 8;
  var lookup = {};

  function seed(role) {
    var s = SEEDS[role], p = s.from ? SEEDS[s.from] : null, pad = s.pad || [0, 0], inh = !!p;
    var links = { family: inh, weight: inh && p.weight === s.weight, italic: inh && s.italic === undefined, axes: inh };
    var font = {};
    if (!links.weight) font.weight = s.weight;
    if (!links.italic) font.italic = s.italic || false;
    if (!links.axes) font.axes = {};
    if (!links.family && BLANK[role]) font.family = BLANK[role];
    return {
      inheritsFrom: s.from, links: links, font: font, size: { unit: 'px', value: s.size }, lineHeight: s.line, tracking: s.tracking,
      wordSpacing: 0, paragraphSpacing: 0, textCase: s.textCase || 'none', textDecoration: s.deco || 'none', numerals: s.numerals || 'default',
      smallCaps: false, stylisticSets: [], ligatures: 'normal', slashedZero: false, maxLineLength: s.max || null, align: 'start', color: s.color || 'text',
      paddingTop: pad[0], paddingRight: pad[1], paddingBottom: pad[0], paddingLeft: pad[1], radius: s.radius || 0,
      locks: {}, groupLocks: {}, sampleText: null, note: '', candidates: [], phone: {}
    };
  }
  function uid() {
    if (root.crypto && root.crypto.randomUUID) return root.crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, function () { return Math.floor(Math.random() * 16).toString(16); });
  }
  function blank(name) {
    var now = new Date().toISOString(), settings = {};
    ROLES.forEach(function (r) { settings[r] = seed(r); });
    return {
      id: uid(), name: name || 'Untitled set', notes: '', createdAt: now, updatedAt: now, roles: ROLES.slice(), settings: settings, rules: {},
      content: { global: null }, theme: { light: Object.assign({}, THEME.light), dark: Object.assign({}, THEME.dark), scheme: 'light' },
      scale: { enabled: false, base: 16, ratio: 1.25 }, phoneScale: 60
    };
  }
  /* Where a role's family comes from: itself, or the nearest parent with its own. */
  function source(set, role, attr) {
    var s = set.settings[role];
    return s.links[attr] && s.inheritsFrom ? source(set, s.inheritsFrom, attr) : role;
  }
  function own(set, role, attr) {
    var s = set.settings[source(set, role, attr)].font[attr];
    return s === undefined ? { family: '', weight: 400, italic: false }[attr] : s;
  }
  function family(set, role) { return own(set, role, 'family'); }
  /* The weight a font can give: inside its axis, or the nearest it lists, the lighter one on a tie. */
  function plan(record, weight, italic) {
    var axis = record.axes.filter(function (a) { return a.tag === 'wght'; })[0], w;
    if (axis) w = Math.min(axis.max, Math.max(axis.min, weight));
    else w = (record.weights && record.weights.length ? record.weights : [400]).reduce(function (best, x) {
      var d = Math.abs(x - weight), b = Math.abs(best - weight);
      return d < b || (d === b && x < best) ? x : best;
    });
    return { weight: w, italic: (italic && record.hasItalic) || record.hasUpright === false };
  }
  function phoneSize(size, body, scale) { return size <= body ? size : Math.round(body + (size - body) * scale / 100); }
  function face(set, role) {
    var rec = lookup[family(set, role)], s = set.settings[role], want = own(set, role, 'weight'), it = own(set, role, 'italic');
    var p = rec ? plan(rec, want, it) : { weight: want, italic: it };
    return { role: role, rec: rec, family: family(set, role), want: want, weight: p.weight, italic: p.italic, size: s.size.value, phone: phoneSize(s.size.value, set.settings.body.size.value, set.phoneScale), s: s };
  }
  /* Eight families reserve their names, so this page serves its cut-down copies under practice names. Exports always use the real name. */
  var SERVED = { 'Erica One': 'Practice Poster', 'IBM Plex Mono': 'Practice Mono', 'IBM Plex Sans': 'Practice Sans', 'IBM Plex Serif': 'Practice Serif', 'Italiana': 'Practice Hairline', 'Libre Baskerville': 'Practice Book', 'Lora': 'Practice Brush', 'Macondo': 'Practice Fable' };
  function shown(name) { return SERVED[name] || name; }
  function slug(role) { return role.replace(/[A-Z]/g, function (c) { return '-' + c.toLowerCase(); }); }
  function fontsUrl(faces) {
    var by = {};
    faces.forEach(function (f) { if (f.rec) (by[f.family] = by[f.family] || []).push(f); });
    var names = Object.keys(by).sort(function (a, b) { return a < b ? -1 : a > b ? 1 : 0; });
    if (!names.length) return null;
    return 'https://fonts.googleapis.com/css2?' + names.map(function (n) {
      var list = by[n], rec = list[0].rec;
      var useW = rec.axes.some(function (a) { return a.tag === 'wght'; }) || (rec.weights || []).length > 1 || list.some(function (f) { return f.weight !== 400; });
      var useI = list.some(function (f) { return f.italic; }), name = n.replace(/ +/g, '+'), tags = [];
      if (useI) tags.push('ital');
      if (useW) tags.push('wght');
      if (!tags.length) return 'family=' + name;
      var rows = list.map(function (f) { return (useI ? [f.italic ? 1 : 0] : []).concat(useW ? [f.weight] : []); });
      rows.sort(function (a, b) { return a[0] - b[0] || (a[1] || 0) - (b[1] || 0); });
      rows = rows.map(function (r) { return r.join(','); });
      return 'family=' + name + ':' + tags.join(',') + '@' + rows.filter(function (r, i) { return rows.indexOf(r) === i; }).join(';');
    }).concat('display=swap').join('&');
  }
  function em(v) { return v === 0 ? '0' : v + 'em'; }
  /* scope is only for showing a set on the practice page. Without it, this is the file the visitor downloads. */
  function css(set, scope) {
    var faces = set.roles.map(function (r) { return face(set, r); }), url = fontsUrl(faces), pal = set.theme[set.theme.scheme];
    var props = [], phone = [], classes = [], raw = [];
    faces.forEach(function (f) {
      var n = slug(f.role), v = function (x) { return '--type-' + n + '-' + x; }, s = f.s;
      var g = f.rec && GENERIC[f.rec.category];
      var c = [['family', '"' + (scope ? shown(f.family) : f.family) + '"' + (g ? ', ' + g : '')], ['weight', f.weight], ['size', f.size + 'px'], ['line-height', s.lineHeight], ['tracking', em(s.tracking)], ['variation', 'normal'], ['features', 'normal']];
      props.push('  /* ' + f.role + ' */');
      c.forEach(function (x) { props.push('  ' + v(x[0]) + ': ' + x[1] + ';'); });
      if (f.phone !== f.size) { phone.push('    /* ' + f.role + ' */', '    ' + v('size') + ': ' + f.phone + 'px;'); raw.push(v('size') + ': ' + f.phone + 'px;'); }
      var r = ['font-family: var(' + v('family') + ')', 'font-weight: var(' + v('weight') + ')'];
      if (f.italic) r.push('font-style: italic');
      r.push('font-size: var(' + v('size') + ')', 'line-height: var(' + v('line-height') + ')', 'letter-spacing: var(' + v('tracking') + ')', 'font-variation-settings: var(' + v('variation') + ')', 'font-feature-settings: var(' + v('features') + ')');
      if (s.textCase !== 'none') r.push('text-transform: ' + s.textCase);
      if (s.textDecoration !== 'none') r.push('text-decoration-line: ' + s.textDecoration);
      if (s.numerals === 'tabular') r.push('font-variant-numeric: tabular-nums');
      if (s.maxLineLength !== null) r.push('max-width: ' + s.maxLineLength + 'ch');
      if (/^button/.test(f.role)) {
        r.push('color: ' + pal.buttonLabel, 'background-color: ' + pal.buttonFill, 'padding-top: ' + s.paddingTop + 'px', 'padding-right: ' + s.paddingRight + 'px', 'padding-bottom: ' + s.paddingBottom + 'px', 'padding-left: ' + s.paddingLeft + 'px', 'border-radius: ' + s.radius + 'px');
      } else r.push('color: ' + pal[s.color]);
      classes.push((scope ? scope + ' ' : '') + '.type-' + n + ' {\n' + r.map(function (x) { return '  ' + x + ';'; }).join('\n') + '\n}');
    });
    if (scope) {
      return scope + ' {\n' + props.join('\n') + '\n}\n' + (raw.length ? '@media (max-width: 899.98px) {' + scope + ':not(.is-desktop) {' + raw.join('') + '}}\n' + scope + '.is-phone {' + raw.join('') + '}\n' : '') + classes.join('\n');
    }
    return ['/* ' + (set.name || 'Untitled set').replace(/\*\//g, '* /') + ': type system from Character Study. */'].concat(url ? ['@import url("' + url + '");'] : [], ['', ':root {'], props, ['}'],
      phone.length ? ['', '@media (max-width: 899.98px) {', '  :root {'].concat(phone, ['  }', '}']) : [], ['', classes.join('\n\n'), '']).join('\n');
  }
  function json(set, now) {
    return JSON.stringify({ format: 'characterstudy-set', version: 3, app: 'Character Study', exportedAt: now || new Date().toISOString(), set: set }, null, 2) + '\n';
  }
  function setFont(set, role, fam) {
    var s = set.settings[role], had = s.candidates.some(function (c) { return c.family === fam; });
    if (!had) {
      if (s.candidates.length >= MAX) return 'full';
      s.candidates.push({ family: fam, addedAt: new Date().toISOString(), verdict: null, reason: '', note: '', offsets: { sizePct: 0, trackingEm: 0, weight: null } });
    }
    s.links.family = false; s.font.family = fam; set.updatedAt = new Date().toISOString();
    return had ? 'picked' : 'added';
  }
  /* Saved work is read field by field onto a fresh set, so a damaged save can never break the page. */
  function load(raw) {
    var out = blank(), obj = function (x) { return !!x && typeof x === 'object'; };
    if (!obj(raw) || !obj(raw.settings)) return null;
    ['id', 'createdAt', 'updatedAt'].forEach(function (k) { if (typeof raw[k] === 'string' && raw[k]) out[k] = raw[k]; });
    if (typeof raw.name === 'string') out.name = raw.name.slice(0, 40);
    ['display', 'body', 'ui'].forEach(function (r) {
      var a = raw.settings[r], b = out.settings[r], got = {}; if (!obj(a)) return;
      (Array.isArray(a.candidates) ? a.candidates : []).forEach(function (c) {
        if (!obj(c) || typeof c.family !== 'string' || !lookup[c.family] || got[c.family] || b.candidates.length >= MAX) return; got[c.family] = true;
        b.candidates.push({ family: c.family, addedAt: typeof c.addedAt === 'string' ? c.addedAt : out.updatedAt, verdict: ['keep', 'maybe', 'no'].indexOf(c.verdict) < 0 ? null : c.verdict, reason: typeof c.reason === 'string' ? c.reason.slice(0, 80) : '', note: '', offsets: { sizePct: 0, trackingEm: 0, weight: null } });
      });
      var f = obj(a.font) && a.font.family; if (got[f]) { b.font.family = f; b.links.family = false; } else if (b.candidates.length) { b.font.family = b.candidates[0].family; b.links.family = false; }
    });
    var d = raw.settings.display, v = obj(d) && obj(d.size) ? d.size.value : 0;
    if (typeof v === 'number' && v >= 40 && v <= 96) out.settings.display.size.value = Math.round(v);
    if (obj(d) && obj(d.locks) && d.locks.size === 'locked') out.settings.display.locks.size = 'locked';
    return out;
  }
  root.CSEngine = { shown: shown, load: load, ROLES: ROLES, SEEDS: SEEDS, MAX: MAX, use: function (list) { list.forEach(function (r) { lookup[r.family] = r; }); }, record: function (f) { return lookup[f]; }, blank: blank, family: family, source: source, face: face, plan: plan, css: css, json: json, setFont: setFont };
})(typeof window === 'undefined' ? globalThis : window);
