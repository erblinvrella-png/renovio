/* Coats of paint. The shapes of a figure, its joints and its outline come from the code; what its metal, cloth, skin and wood look like comes from painted sheets (js/art/coats/).
   The sheets were made once, with an open picture model that painted over the code's own drawings. The Stock (js/art/puppet.js) asks here whether there is paint for a part, and lays it over the part before it is put away.
   A figure whose sheet is not there, or not there yet, is simply shown the way the code draws it; when the sheet comes, its parts are painted once more. */
(function () {
  'use strict';
  const { PI, cos, sin, min, max, abs } = Math, names = new WeakMap(), cells = new Map(), sheets = new Map(), asked = new Map(), wanted = new Set(), HALVES = 4;
  const SETS = ['heroArt', 'foeArt', 'troopArt', 'folk']; let named = false;
  /* Every drawing object is called after the figure it belongs to */
  const nameAll = () => { named = true; for (const s of SETS) for (const [id, a] of Object.entries(LS[s] || {})) for (const q of [a, a.root]) if (q && !names.has(q)) names.set(q, s + '.' + id); for (const q of [LS.sitter, LS.sitter && LS.sitter.root]) if (q) names.set(q, 'sitter'); };
  const name = S => { if (!named) nameAll(); return names.get(S) || S.tag || '?'; };

  class Sheet {
    constructor(o, img) { this.o = o; this.half = [img]; this.k = img.width / o.w; }
    /* The sheet at half its size, a quarter, an eighth: a small figure is painted from a small sheet, that is faster and looks cleaner */
    at(i) { let c = this.half[i]; if (!c) { const b = this.at(i - 1); c = this.half[i] = LS.paint.canvas(max(1, b.width >> 1), max(1, b.height >> 1)); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0, c.width, c.height); } return c; }
  }
  const coat = LS.coat = {
    on: true, book: {}, version: 0, busy: 0,
    /* Called by every file in js/art/coats/. o: where everything lies, url: the picture */
    add(o, url) {
      const img = new Image(), done = asked.get(o.name), fin = ok => { if (ok) { const s = new Sheet(o, img); sheets.set(o.name, s); for (const q of o.cells) cells.set(q.key, { ...q, s }); for (const [far, [key, dim]] of Object.entries(o.same)) { const q = cells.get(key); if (q) cells.set(far, { ...q, dim }); } s.at(1); coat.version++; } if (done && done.ok) done.ok(ok); };
      img.src = url; (img.decode ? img.decode() : new Promise((ok, no) => { img.onload = ok; img.onerror = no; })).then(() => fin(true), () => fin(false));
    },
    /* The sheets some figures need: a promise that is kept when they are there, or have failed to come. who: 'heroArt.maren2' … */
    need(who) { return Promise.all([...new Set(who.flatMap(q => coat.book[q] || []))].map(n => { let a = asked.get(n); if (!a) { a = { from: performance.now() }; coat.busy++; a.p = new Promise(ok => { a.ok = v => { if (a.ok) { a.ok = null; coat.busy--; ok(v); } }; }); asked.set(n, a); const t = document.createElement('script'); t.src = 'js/art/coats/' + n + '.js'; t.onerror = () => a.ok && a.ok(false); document.head.append(t); } return a.p; })); },
    /* Everything that has been asked for so far is there, or has failed to come */
    idle() { return Promise.all([...asked.values()].map(a => a.p)); },
    has(who) { return (coat.book[who] || []).every(n => sheets.has(n)); },
    /* Whether the paint of this figure is on its way and worth waiting for */
    pending(S) { const l = coat.on && coat.book[name(S)]; if (!l) return false; coat.need([name(S)]); return l.some(n => { const a = asked.get(n); return a.ok && performance.now() - a.from < 2500; }); },
    /* The paint for a part: one cell for every picture it consists of, or nothing */
    of(S, id) { if (!coat.on) return null; const who = name(S), a = cells.get(who + '/' + id); if (!a) { if (coat.book[who] && !wanted.has(who)) { wanted.add(who); coat.need([who]); } return null; } const key = who + '/' + id; const out = [a]; for (let i = 1, q; (q = cells.get(key + '#' + i)); i++) out.push(q); return out; },
    cells, sheets, name
  };

  /* Lays paint over what stands on the canvas c. q: pixels per drawing unit, tx, ty: where 0, 0 is. how: for limbs, which way they run. box: what the part fills now (x0, y0, x1, y1), when it may have changed its shape */
  coat.lay = (c, q, tx, ty, e, how, box) => {
    const k0 = e.k * e.s.k; let i = 0; while (i < HALVES && k0 / (2 << i) >= q * .96) i++; const img = e.s.at(i), k = k0 / (1 << i), m = e.s.k / (1 << i), X = e.x * m, Y = e.y * m;
    const put = (y0, y1) => { const a = max(y0, e.oy), b = min(y1, e.oy + e.H); if (b > a) c.drawImage(img, X, Y + (a - e.oy) * k, e.W * k, (b - a) * k, e.ox, a, e.W, b - a); };
    c.save(); c.setTransform(q, 0, 0, q, tx, ty); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 1; c.imageSmoothingQuality = 'medium';
    if (!how) { if (box) { const sx = (box[2] - box[0]) / e.W, sy = (box[3] - box[1]) / e.H; if (abs(sx - 1) > .05 || abs(sy - 1) > .05 || abs(box[0] - e.ox) > e.W * .05 || abs(box[1] - e.oy) > e.H * .05) { c.translate(box[0], box[1]); c.scale(sx, sy); c.translate(-e.ox, -e.oy); } } put(-1e4, 1e4); }
    else if (how.length === 2) { c.rotate(how[0] - PI / 2); c.scale(1, how[1] / e.g); put(-1e4, 1e4); }
    else { const [a, b, g, h] = how, r = e.lw * .62; c.save(); c.rotate(a - PI / 2); c.scale(1, g / e.g); put(-1e4, e.g + r); c.restore(); c.translate(cos(a) * g, sin(a) * g); c.rotate(b - PI / 2); c.scale(1, h / e.h); c.translate(0, -e.g); put(e.g, 1e4); }
    if (e.dim > 0) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = min(.5, e.dim * 1.05); c.fillStyle = '#120a1c'; c.fillRect(0, 0, c.canvas.width, c.canvas.height); } c.restore();
  };
})();
