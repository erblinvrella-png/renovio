/* Figures as puppets. Every part of a body (head, chest, hand, sword …) is painted once and kept. On every picture of the screen the skeleton says anew where each part is,
   so a figure moves as finely as the screen can show it, one movement flows into the next, and all that takes less memory than a flip-book.
   The drawings know nothing about it: js/art/rig.js hands every part to part(), bent(), strut() and loose(). On a canvas they are painted straight away, on a Pen they are taken from the Stock. */
(function () {
  'use strict';
  const { TAU, clamp } = LS.util, A = LS.paint, { INK, canvas, free } = A, { sin, cos, round, max, min, ceil, floor, hypot, atan2, PI } = Math;
  const PEEK = 192, GAP = 2, DESK = { raw: canvas(1, 1), ink: canvas(1, 1), peek: canvas(PEEK, PEEK), calm: canvas(1, 1), mixes: [], turn: 0 }, CALM = { blink: false, ko: false, open: 0 }; DESK.calm.getContext('2d', { willReadFrequently: true }); DESK.pc = DESK.peek.getContext('2d', { willReadFrequently: true });      // size of the small picture a part is measured with; empty pixels between two parts; the few pictures everybody paints on before a part goes to its sheet
  /* How finely the numbers are told apart that a part depends on. Everything not named here: one tenth. */
  const STEP = { k: 1 / 32, open: .17, sway: .17, lag: .1, wind: .25, wa: .25, s: .17, c: .17, nod: 1, y: 1.5, tilt: .1, lean: .1, fx: .12, draw: .08, aim: .34, up: .12, gone: .5, flap: .08, tip: .08, tail: .12, reach: 1.5, jump: 3, pitch: .1, sx: .1, sy: .1, b: .04, t: .08 }, WAVES = 24, WAVE = TAU / WAVES;
  const near = (f, v) => { if (typeof v === 'number') { if (f === 'w') return ((round(v / WAVE) % WAVES + WAVES) % WAVES) * WAVE; if (f === 'fl') return ((round(v * 16) % 16 + 16) % 16) / 16; /* the beat of a fire: 16 pictures, then it starts again */ const q = STEP[f] || .1; return round(v / q) * q; } return Array.isArray(v) ? v.map(q => round(q * 10) / 10) : v; };
  const of = (v, p) => typeof v === 'function' ? v(p) : v || 0;
  const name = v => Array.isArray(v) ? v.join() : v, NONE = { none: true }, leaf = () => ({ f: null, m: null, s: null });

  /* ---- All the finished parts, on a few large sheets ---- */
  class Stock {
    /* res: how finely, most: how many sheets may be kept, page: how large a sheet is. patient: a part for which there is no time yet, and nothing like it, is simply left out, and short says so */
    constructor(res = 1, most = 48, page = 1024) { this.res = res; this.most = most; this.page = page; this.sheets = []; this.sizes = {}; this.now = 0; this.made = 0; this.ms = 0; this.spent = 0; this.budget = Infinity; this.patient = this.short = false; }
    clear() { for (const s of this.sheets) this.drop(s); this.sheets = []; this.sizes = {}; }
    drop(s) { s.gone = true; free(s.img); }
    /* From now on everything is meant for figures of this size: board px per drawing unit. Returns the drawer for what belongs to nobody in particular. */
    use(unit) { const k = this.sizes[unit] || (this.sizes[unit] = { trees: new Map(), bits: { tag: '*' } }); this.unit = unit; this.trees = k.trees; return k.bits; }
    get bytes() { return this.sheets.reduce((n, s) => n + s.img.width * s.img.height * 4, 0); }
    /* Room for w × h pixels. Rows from top to bottom; what is too large gets a sheet of its own. */
    room(w, h) {
      const PAGE = this.page; if (w > PAGE * .6 || h > PAGE * .6) return { s: this.sheet(w, h), x: 0, y: 0 };
      for (const s of this.sheets) { if (s.own) continue; for (const r of s.rows) if (r.h >= h && r.h <= h * 1.4 + 6 && r.x + w <= PAGE) { const x = r.x; r.x += w + GAP; return { s, x, y: r.y }; } if (s.y + h <= PAGE) { const r = { y: s.y, h, x: w + GAP }; s.rows.push(r); s.y += h + GAP; return { s, x: 0, y: r.y }; } }
      const s = this.sheet(PAGE, PAGE); s.own = false; s.rows.push({ y: 0, h, x: w + GAP }); s.y = h + GAP; return { s, x: 0, y: 0 };
    }
    sheet(w, h) { const img = canvas(w, h), s = { img, c: img.getContext('2d'), rows: [], y: 0, own: true, used: this.now }; this.sheets.push(s); return s; }
    /* Call it once for every picture of the screen. t: seconds, budget: how many milliseconds may go into new parts right now; what is more has to wait, and the most similar part steps in.
       Sheets nobody has looked at for a while make room when there are too many. */
    begin(t, budget = Infinity) { this.now = t; this.spent = 0; this.budget = budget; if (this.sheets.length <= this.most) return; for (const s of [...this.sheets].sort((a, b) => a.used - b.used)) { if (this.sheets.length <= this.most * .8 || t - s.used < 6) break; this.drop(s); this.sheets.splice(this.sheets.indexOf(s), 1); } }

    /* A part may look different when the numbers of the pose change: a mouth opens, hair sways. Which numbers matter is found out by watching which ones the drawing asks for;
       every set of answers gets its own picture. u: how large the part is drawn, in steps of a quarter. base, how: for limbs, what they are called and which way they run (js/art/coat.js). */
    find(S, id, p, u, fn, base = id, how = null) {
      let own = this.trees.get(S); if (!own) this.trees.set(S, own = {}); const key = u ? id + '/' + u : id, root = own[key] || (own[key] = leaf()), C = LS.coat, v = C ? C.version : 0; let n = root, q = n;
      while (n.f) { q = n.m.get(name(near(n.f, p[n.f]))); if (!q) break; n = q; }
      if (q && q.s && this.there(q.s)) { if (q.v === v) return q.s; if (!C.of(S, base) === !q.coat) { q.v = v; return q.s; } if (this.spent > this.budget) return q.s; } // its paint has come in the meantime: once more, as soon as there is time
      if (this.spent > this.budget) { const s = this.like(n, p); if (s) return s; if (this.patient) { this.short = true; return NONE; } }
      const known = new Set(), t0 = performance.now(); let z = root; while (z !== n) { known.add(z.f); z = z.m.get(name(near(z.f, p[z.f]))); } if (!q) { known.add(n.f); const v = name(near(n.f, p[n.f])); n.m.set(v, q = leaf()); } n = q;
      const asked = [], seen = new Map(), spy = new Proxy(p, { get(t, f) { if (typeof f !== 'string') return t[f]; if (!seen.has(f)) { const v = near(f, t[f]); seen.set(f, v); asked.push([f, v]); } return seen.get(f); }, set(t, f, v) { seen.set(f, v); return true; } });
      const paint = C && C.of(S, base), calm = paint && !how && (() => seen.get('blink') || seen.get('ko') || seen.get('open') > .3 ? c => fn(c, new Proxy(spy, { get: (t, f) => f in CALM ? CALM[f] : t[f], set: () => true })) : null);
      const s = this.bake(u, c => fn(c, spy), paint, how, /^(face|head|skull)/.test(base), calm); if (!n.s) for (const [f, v] of asked) if (!known.has(f)) { n.f = f; n.m = new Map(); const q = leaf(); n.m.set(name(v), q); n = q; } n.s = s; n.v = v; n.coat = !!paint; const ms = performance.now() - t0; this.ms += ms; this.spent += ms; this.made++; return s;
    }
    /* The picture that comes closest among the ones there are */
    like(n, p) { while (n.f) { const v = p[n.f]; let best = null, far = 1e9; for (const [k, q] of n.m) { const d = typeof k === 'number' && typeof v === 'number' ? Math.abs(k - v) : k === v ? 0 : 5; if (d < far) { far = d; best = q; } } if (!best) return null; n = best; } return n.s && this.there(n.s) ? n.s : null; }
    there(s) { if (s.none) return true; if (s.many) { for (const q of s.many) if (q.sheet && !this.there(q)) return false; return true; } if (s.sheet.gone || s.under.gone) return false; s.sheet.used = s.under.used = this.now; return true; }
    /* Paint one part, and its outline on its own. u: quarter steps of size around the unit (Pen.begin). What hangs loose from it (see loose() in rig.js) is left out and noted down:
       the part then is several pictures, one on top of the other, with the loose things between them. */
    bake(u, draw, coat = null, how = null, stiff = false, calm = null) {
      const c = DESK.pc, half = PEEK / 2, boxes = [], hang = []; let k = .5;
      const look = () => { const d = new Uint32Array(c.getImageData(0, 0, PEEK, PEEK).data.buffer); let x0 = PEEK, x1 = -1, y0 = PEEK, y1 = -1; for (let y = 0, i = 0; y < PEEK; y++) for (let x = 0; x < PEEK; x++, i++) if (d[i]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; } boxes.push(x1 < 0 ? null : [x0, y0, x1, y1]); };
      for (;;) { // what reaches the edge of the small picture is measured once more from further away
        boxes.length = hang.length = 0; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, PEEK, PEEK); c.setTransform(k, 0, 0, k, half, half); c.cut = (id, o, fn) => { const m = c.getTransform(); look(); hang.push({ id, o, fn, m: [m.a / k, m.b / k, m.c / k, m.d / k, (m.e - half) / k, (m.f - half) / k] }); wipe(c, PEEK, PEEK); }; c.save(); draw(c); c.restore(); c.cut = null; look();
        if (k > .1 && boxes.some(b => b && (!b[0] || !b[1] || b[2] === PEEK - 1 || b[3] === PEEK - 1))) k *= .5; else break;
      }
      const seen = boxes.filter(Boolean); if (!seen.length && !hang.length) return NONE;
      const q = this.unit * Math.pow(1.25, u) * this.res, rim = A.RIM * this.res, pad = ceil(rim + 1.5), un = v => (v - half) / k, out = []; let i = 0;
      if (seen.length) {
        const X0 = un(min(...seen.map(b => b[0])) - 1), Y0 = un(min(...seen.map(b => b[1])) - 1), X1 = un(max(...seen.map(b => b[2])) + 2), Y1 = un(max(...seen.map(b => b[3])) + 2), W = ceil((X1 - X0) * q) + pad * 2 + 1, H = ceil((Y1 - Y0) * q) + pad * 2 + 1, tx = pad - X0 * q, ty = pad - Y0 * q, raw = this.fresh(DESK.raw, W, H), n = rim > 1.6 ? 12 : 8, same = calm && calm(), plain = same ? this.plain(same, W, H, q, tx, ty) : null; let nth = 0;
        const keep = () => {
          const z = boxes[i], h = hang[i++]; if (z) {
            const paint = coat && coat[nth], was = plain && plain[i - 1]; nth++; if (paint) { const now = was && raw.getImageData(0, 0, W, H); LS.coat.lay(raw, q, tx, ty, paint, how, stiff || how ? null : [un(z[0]) - rim / q - 1.5 / q, un(z[1]) - rim / q - 1.5 / q, un(z[2] + 1) + rim / q + 1.5 / q, un(z[3] + 1) + rim / q + 1.5 / q]); if (now) this.mimic(raw, now, was); }
            const ux = un(z[0] - 1), uy = un(z[1] - 1), sx = floor(ux * q + tx) - pad, sy = floor(uy * q + ty) - pad, w = min(W - sx, ceil((un(z[2] + 2) - ux) * q) + pad * 2 + 1), h = min(H - sy, ceil((un(z[3] + 2) - uy) * q) + pad * 2 + 1), ink = this.fresh(DESK.ink, w, h); ink.drawImage(raw.canvas, sx, sy, w, h, 0, 0, w, h); ink.globalCompositeOperation = 'source-in'; ink.fillStyle = INK; ink.fillRect(0, 0, w, h);
            const a = this.room(w, h), b = this.room(w, h); a.s.c.drawImage(raw.canvas, sx, sy, w, h, a.x, a.y, w, h); for (let j = 0; j < n; j++) b.s.c.drawImage(ink.canvas, 0, 0, w, h, b.x + cos(j / n * TAU) * rim, b.y + sin(j / n * TAU) * rim, w, h); a.s.used = b.s.used = this.now;
            out.push({ sheet: a.s, x: a.x, y: a.y, under: b.s, rx: b.x, ry: b.y, w, h, ox: (sx - tx) / q, oy: (sy - ty) / q, W: w / q, H: h / q });
          } if (h) out.push(h);
        };
        raw.save(); raw.setTransform(q, 0, 0, q, tx, ty); raw.cut = () => { keep(); wipe(raw, raw.canvas.width, raw.canvas.height); }; draw(raw); raw.cut = null; raw.restore(); keep();
      } else out.push(...hang);
      return out.length === 1 && out[0].sheet ? out[0] : { many: out };
    }
    /* The pieces of a part with a calm face, as plain pixels */
    plain(draw, W, H, q, tx, ty) { const c = this.fresh(DESK.calm, W, H), out = [], take = () => out.push(c.getImageData(0, 0, W, H)); c.setTransform(q, 0, 0, q, tx, ty); c.cut = () => { take(); wipe(c, W, H); }; c.save(); draw(c); c.restore(); c.cut = null; take(); return out; }
    /* The sheets show calm faces. Who blinks, shouts or falls gets the closed eyes and the open mouth from the code: whatever looks different from the calm face is laid over the paint. */
    mimic(c, now, was) { const a = now.data, b = was.data; for (let i = 0; i < a.length; i += 4) { const d = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) + Math.abs(a[i + 3] - b[i + 3]); a[i + 3] = d > 24 ? a[i + 3] * min(1, d / 90) : 0; } const g = this.fresh(DESK.calm, now.width, now.height); g.putImageData(now, 0, 0); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 1; c.drawImage(g.canvas, 0, 0, now.width, now.height, 0, 0, now.width, now.height); c.restore(); }
    fresh(k, w, h) { if (k.width < w || k.height < h) { k.width = max(k.width, w); k.height = max(k.height, h); } const c = k.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, w, h); return c; }
    /* One of a few spare pictures in which a figure is put together before it is coloured or made transparent */
    mix(w, h) { const i = DESK.turn++ % 4; return this.fresh(DESK.mixes[i] || (DESK.mixes[i] = canvas(1, 1)), w, h); }
  }
  /* A colour over everything that has been painted so far. o: tint and ta (how strong), flash (white) */
  const colour = (c, w, h, o) => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; if (o.tint) { c.globalAlpha = o.ta ?? .5; c.fillStyle = o.tint; c.fillRect(0, 0, w, h); } if (o.flash > .04) { c.globalAlpha = min(.8, o.flash); c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; };
  const wipe = (c, w, h) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.restore(); };
  /* A picture in n stripes across, from y0 to y1, each a hair longer than it is (where they turn against each other: a good deal longer), so that nothing shines through where two of them meet */
  function stripes(s, o) {
    const q = s.h / s.H, out = [], over = o.line ? clamp(round(s.w * .22), 1, max(1, floor((o.y1 - o.y0) * q / o.n / 2))) : 1; let r = 0; for (let i = 1; i <= o.n; i++) { const e = i === o.n ? s.h : clamp(round((o.y0 + (o.y1 - o.y0) * i / o.n - s.oy) * q), r, s.h); if (e > r) { const h = min(s.h, e + over) - r; out.push({ sheet: s.sheet, x: s.x, y: s.y + r, under: s.under, rx: s.rx, ry: s.ry + r, w: s.w, h, ox: s.ox, oy: s.oy + r / q, W: s.W, H: h / q, a: s.oy + r / q, z: i === o.n ? o.y1 : s.oy + e / q }); } r = e; } return out;
  }

  /* ---- The pen a skeleton is drawn with when it is a puppet: it moves like a canvas, and remembers which part lies where ---- */
  class Pen {
    constructor(stock) { this.doll = true; this.stock = stock; this.list = []; this.m = []; this.n = 0; this.keep = []; this.a = this.d = 1; this.b = this.c = this.e = this.f = 0; }
    /* unit: board px per drawing unit */
    begin(unit) { this.n = 0; this.keep.length = 0; this.a = this.d = unit; this.b = this.c = this.e = this.f = 0; this.unit = unit; this.bits = this.stock.use(unit); return this; }
    /* Whether all its parts are still there. They stay for as long as somebody asks for them. */
    fit() { const t = this.stock.now, { list, n } = this; for (let i = 0; i < n; i++) { const a = list[i].sheet, b = list[i].under; if (a.gone || b.gone) return false; a.used = b.used = t; } return true; }
    save() { this.keep.push(this.a, this.b, this.c, this.d, this.e, this.f); }
    restore() { const k = this.keep, i = k.length - 6; this.a = k[i]; this.b = k[i + 1]; this.c = k[i + 2]; this.d = k[i + 3]; this.e = k[i + 4]; this.f = k[i + 5]; k.length = i; }
    translate(x, y) { this.e += this.a * x + this.c * y; this.f += this.b * x + this.d * y; }
    rotate(r) { const s = sin(r), c = cos(r), a = this.a, b = this.b; this.a = a * c + this.c * s; this.b = b * c + this.d * s; this.c = this.c * c - a * s; this.d = this.d * c - b * s; }
    scale(x, y = x) { this.a *= x; this.b *= x; this.c *= y; this.d *= y; }
    transform(a, b, c, d, e, f) { const q = this.a, r = this.b, s = this.c, t = this.d; this.e += q * e + s * f; this.f += r * e + t * f; this.a = q * a + s * b; this.b = r * a + t * b; this.c = q * c + s * d; this.d = r * c + t * d; }
    /* How large things are drawn just now, in quarter steps around the unit. Who turns gets narrow, not small: the larger side counts. */
    size() { const k = max(this.a * this.a + this.b * this.b, this.c * this.c + this.d * this.d) / (this.unit * this.unit); return k > .72 && k < 1.7 ? 0 : clamp(round(Math.log(k) / .4463), -8, 4); }
    add(s, a, b, c, d, e, f) { const i = this.n++, m = this.m, j = i * 6; this.list[i] = s; m[j] = a; m[j + 1] = b; m[j + 2] = c; m[j + 3] = d; m[j + 4] = e; m[j + 5] = f; }
    put(s, p) {
      if (s.none) return; if (!s.many) return this.add(s, this.a, this.b, this.c, this.d, this.e, this.f);
      for (const q of s.many) if (q.sheet) this.put(q); else { this.save(); this.transform(q.m[0], q.m[1], q.m[2], q.m[3], q.m[4], q.m[5]); this.loose(q.id, p, q.o, q.fn); this.restore(); }
    }
    part(S, id, p, fn) { this.put(this.stock.find(S || this.bits, id, p, this.size(), fn), p); }
    /* Something that hangs loose and is told how to hang by the pose: o.turn(p): an angle around o.x, o.y (numbers, or told by the pose as well). o.bend(p, v): how far it is pushed aside between its fixed end (v = 0, at height o.y0) and its loose one (v = 1, at o.y1), o.rise(p, v): how far up.
       It is one picture, bent in o.n stripes, and keeps its length. For what is long and thin there is o.line(p): the points it runs along; fn paints it hanging straight down from 0, 0 to o.y1. o.up: upright, however the rest is held, o.see(p): what fn gets to see of the pose, o.grow(p): how large it is, as one number or as width and height. */
    loose(id, p, o, fn) {
      const s = this.stock.find(this.bits, id, o.see ? o.see(p) : p, this.size(), fn); if (s.none) return; this.save(); if (o.turn) { this.translate(of(o.x, p), of(o.y, p)); if (o.up) this.rotate(-atan2(this.b, this.a)); this.rotate(o.turn(p)); if (o.grow) { const k = o.grow(p); if (k.length) this.scale(k[0], k[1]); else this.scale(k); } }
      if (!o.n || s.many) this.put(s, p); else if (o.line) this.along(s, o.line(p), o); else {
        const L = o.y1 - o.y0, { a, b, c, d, e, f } = this; let X = o.bend(p, 0), Y = o.rise ? o.rise(p, 0) : 0, was = X; for (const q of s.stripes || (s.stripes = stripes(s, o))) { const v = (q.z - o.y0) / L, h = max(.01, q.z - q.a), U = o.bend(p, v); let k = (U - was) / h, l = 1; if (o.rise) l += (o.rise(p, v) - Y) / h; else { l = 1 / Math.sqrt(1 + k * k); k *= l; } const x = X - k * q.a, y = q.a + Y - l * q.a; this.add(q, a, b, a * k + c * l, b * k + d * l, a * x + c * y + e, b * x + d * y + f); X += k * h; Y += (l - 1) * h; was = U; }
      } this.restore();
    }
    /* A picture that hangs straight down from 0, 0, laid along a line of points: every stripe turns to where the line runs */
    along(s, pts, o) {
      const { a, b, c, d, e, f } = this, L = o.y1, n = pts.length - 1; let X = pts[0][0], Y = pts[0][1], from = 0;
      for (const q of s.stripes || (s.stripes = stripes(s, o))) {
        const t = min(1, q.z / L) * n, i = min(n - 1, floor(t)), A = pts[i], B = pts[i + 1], U = A[0] + (B[0] - A[0]) * (t - i), V = A[1] + (B[1] - A[1]) * (t - i), h = max(.01, q.z - from), x = (U - X) / h, y = (V - Y) / h, l = hypot(x, y) || 1, g = y / l, k = -x / l, E = X - x * from, F = Y - y * from;
        this.add(q, a * g + c * k, b * g + d * k, a * x + c * y, b * x + d * y, a * E + c * F + e, b * E + d * F + f); X = U; Y = V; from = q.z;
      }
    }
    /* Three points: where a limb begins, where it bends, where it ends. Kept for some bends and some directions (the light always falls from the same side), and turned the last bit. */
    bent(S, id, w, q, fn) {
      const x0 = q[0], y0 = q[1], ax = q[2] - x0, ay = q[3] - y0, bx = q[4] - q[2], by = q[5] - q[3], r = atan2(ay, ax), l = hypot(ax, ay), L = hypot(bx, by), big = w * this.unit, fine = clamp(1.4 / max(6, L * this.unit), .05, .16), side = TAU / clamp(round(big * 1.6), 6, 20);
      let t = atan2(by, bx) - r; if (t > PI) t -= TAU; else if (t < -PI) t += TAU; const i = round(r / side), j = round(t / fine), g = S ? round(l * 2) / 2 : round(l), h = S ? round(L) : round(L / 1.5) * 1.5, a = i * side, b = a + j * fine;
      this.save(); this.translate(x0, y0); this.rotate(r - a); this.put(this.stock.find(S || this.bits, id + i + '.' + j + '.' + g + '.' + h, q, this.size(), c => fn(c, [0, 0, cos(a) * g, sin(a) * g, cos(a) * g + cos(b) * h, sin(a) * g + sin(b) * h]), id, [a, b, g, h]), q); this.restore();
    }
    /* Two points: something straight that may also get longer and shorter. Kept for some lengths and directions, and stretched and turned the last bit. */
    strut(S, id, w, q, fn) {
      const dx = q[2] - q[0], dy = q[3] - q[1], r = atan2(dy, dx), L = max(1, hypot(dx, dy)), n = round(Math.log(L / 10) / .2), H = 10 * Math.exp(n * .2), side = TAU / clamp(round(w * this.unit * 1.6), 6, 20), i = round(r / side), a = i * side;
      this.save(); this.translate(q[0], q[1]); this.rotate(r); this.scale(L / H, 1); this.rotate(-a); this.put(this.stock.find(S || this.bits, id + i + '.' + n, q, this.size(), c => fn(c, [0, 0, cos(a) * H, sin(a) * H]), id, [a, H]), q); this.restore();
    }

    /* Onto a canvas. M: where the figure stands (a to f, straight to pixels). First everybody's outline, then the parts on top: so there is one line around the whole figure and a thin one between its parts.
       o: tint and ta (a colour over it, how strong), flash (white), a (how solid it is) */
    lay(c, M, o) { if (o && (o.tint || o.flash > .04 || o.a < .99) || c.globalAlpha < .99) return this.soft(c, M, o || NONE); this.run(c, M, 1); this.run(c, M, 0); }
    run(c, M, side) {
      const { list, m, n } = this, A0 = M[0], B0 = M[1], C0 = M[2], D0 = M[3], E0 = M[4], F0 = M[5], fine = c.imageSmoothingQuality; c.beginPath(); c.imageSmoothingQuality = 'low'; // the path that was drawn last is turned along with every change of the axes; and the parts are painted about as large as they are shown, so the quick way of scaling them is as good as the slow one
      for (let i = 0; i < n; i++) { const s = list[i], j = i * 6, a = m[j], b = m[j + 1], p = m[j + 2], d = m[j + 3], e = m[j + 4], f = m[j + 5]; c.setTransform(A0 * a + C0 * b, B0 * a + D0 * b, A0 * p + C0 * d, B0 * p + D0 * d, A0 * e + C0 * f + E0, B0 * e + D0 * f + F0); if (side) c.drawImage(s.under.img, s.rx, s.ry, s.w, s.h, s.ox, s.oy, s.W, s.H); else c.drawImage(s.sheet.img, s.x, s.y, s.w, s.h, s.ox, s.oy, s.W, s.H); } c.imageSmoothingQuality = fine;
    }
    /* The same, but everything in a small picture of its own first */
    soft(c, M, o) {
      const b = this.reach(M); if (!b) return; const W = c.canvas.width, H = c.canvas.height, x0 = max(-40, floor(b[0]) - 1), y0 = max(-40, floor(b[1]) - 1), x1 = min(W + 40, ceil(b[2]) + 1), y1 = min(H + 40, ceil(b[3]) + 1), w = x1 - x0, h = y1 - y0; if (w <= 0 || h <= 0) return;
      const q = this.stock.mix(w, h), N = [M[0], M[1], M[2], M[3], M[4] - x0, M[5] - y0]; this.run(q, N, 1); this.run(q, N, 0); colour(q, w, h, o);
      const g = c.globalAlpha; c.globalAlpha = g * clamp(o.a ?? 1, 0, 1); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(q.canvas, 0, 0, w, h, x0, y0, w, h); c.globalAlpha = g;
    }
    /* The box the figure fills, in the pixels of M */
    reach(M) {
      const { list, m, n } = this; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < n; i++) { const s = list[i], j = i * 6; for (let q = 0; q < 4; q++) { const x = s.ox + (q & 1 ? s.W : 0), y = s.oy + (q & 2 ? s.H : 0), X = m[j] * x + m[j + 2] * y + m[j + 4], Y = m[j + 1] * x + m[j + 3] * y + m[j + 5], U = M[0] * X + M[2] * Y + M[4], V = M[1] * X + M[3] * Y + M[5]; if (U < x0) x0 = U; if (U > x1) x1 = U; if (V < y0) y0 = V; if (V > y1) y1 = V; } }
      return x1 < x0 ? null : [x0, y0, x1, y1];
    }
  }
  for (const f of ['beginPath', 'moveTo', 'lineTo', 'arc', 'ellipse', 'rect', 'fill', 'stroke', 'clip', 'fillRect', 'strokeRect', 'drawImage', 'quadraticCurveTo', 'bezierCurveTo', 'closePath', 'createRadialGradient', 'createLinearGradient', 'fillText']) Pen.prototype[f] = function () { throw new Error('puppet: ' + f + ' outside of a part'); };

  LS.puppet = { Stock, Pen, STEP, colour };
})();
