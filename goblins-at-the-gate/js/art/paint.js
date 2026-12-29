/* Drawing toolkit: a grim comic, inked with a black brush.
   A piece gets an ink outline and three steps of light: worn colour, half shadow, and a deep shadow that runs into the ink at lower right, with one thin light edge at upper left.
   Finished figures are lit once more as a whole (darkness from below, a cold edge from the moon, dirt), get a thicker outline around the silhouette and are then cached as sprites. */
(function () {
  'use strict';
  const { TAU, clamp } = LS.util;
  const INK = '#0f0b10', MOON = '#a9c4d8';

  /* Browsers from before 2022 or so cannot draw rounded boxes; a plain set of four arcs does the same. */
  for (const C of [window.Path2D, window.CanvasRenderingContext2D]) if (C && !C.prototype.roundRect) C.prototype.roundRect = function (x, y, w, h, r) {
    const q = Math.min(Array.isArray(r) ? r[0] : r || 0, Math.abs(w) / 2, Math.abs(h) / 2);
    this.moveTo(x + q, y); this.arcTo(x + w, y, x + w, y + h, q); this.arcTo(x + w, y + h, x, y + h, q); this.arcTo(x, y + h, x, y, q); this.arcTo(x, y, x + w, y, q); this.closePath();
  };

  const rgbCache = new Map();
  function rgb(col) {
    if (Array.isArray(col)) return col;
    let v = rgbCache.get(col);
    if (!v) {
      const h = col.replace('#', ''), f = h.length === 3 ? h.split('').map(x => x + x).join('') : h;
      v = [parseInt(f.slice(0, 2), 16), parseInt(f.slice(2, 4), 16), parseInt(f.slice(4, 6), 16)];
      rgbCache.set(col, v);
    }
    return v;
  }
  const css = (c, a) => a === undefined ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const toHex = c => '#' + c.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  const blend = (a, b, t) => { a = rgb(a); b = rgb(b); return toHex([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]); };
  const alpha = (col, a) => css(rgb(col), a);
  /* Shadows turn cold; lights lean towards a torch */
  const shades = new Map();
  function dark(col, t = .3) {
    const key = col + t; let v = shades.get(key); if (v) return v;
    const c = rgb(col), k = 1 - t, r = c[0] * k, g = c[1] * k, b = c[2] * k, l = r * .3 + g * .59 + b * .11, s = 1 + t * .5;
    v = toHex([l + (r - l) * s + t * 3, l + (g - l) * s - t * 3, l + (b - l) * s + t * 17]); shades.set(key, v); return v;
  }
  const light = (col, t = .3) => blend(col, '#f6e8c8', t);
  /* Nothing here is new and nothing is clean: every colour that is painted loses some of its brightness first. What glows does not (dot, halo). */
  const worn = new Map(), plain = col => typeof col !== 'string' || col[0] !== '#'; // glass, gradients and patterns are left as they are
  function wear(col) {
    if (plain(col)) return col; let v = worn.get(col); if (v) return v; const c = rgb(col), l = c[0] * .3 + c[1] * .59 + c[2] * .11, k = l < 44 ? 1 : .9;
    v = toHex([(l + (c[0] - l) * .8) * k, (l + (c[1] - l) * .8) * k - 2, (l + (c[2] - l) * .8) * k + (l < 90 ? 3 : -3)]); worn.set(col, v); return v;
  }
  /* The last shadow before the ink */
  const deeps = new Map();
  function deep(col, t = .3) { const key = col + t; let v = deeps.get(key); if (!v) { v = blend(dark(col, Math.min(.8, t * 1.5 + .16)), INK, .3); deeps.set(key, v); } return v; }

  const pathCache = new Map();
  function P(d) {
    if (typeof d !== 'string') return d;
    let p = pathCache.get(d);
    if (!p) { p = new Path2D(d); pathCache.set(d, p); }
    return p;
  }
  const oval = (x, y, rx, ry = rx, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, TAU); return p; };
  const box = (x, y, w, h, r = 0) => { const p = new Path2D(); if (r) p.roundRect(x, y, w, h, r); else p.rect(x, y, w, h); return p; };
  const poly = pts => { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); return p; };

  /* One inked piece. ow: outline width, s: shadow, l: light, dx/dy: how far the shadow reaches in, w: light edge, in: more paint inside, raw: this colour glows and is not worn */
  function piece(c, d, col, o = {}) {
    const glass = plain(col), p = P(d), ow = o.ow ?? 4.2, s = glass ? 0 : o.s ?? .27, l = glass ? 0 : o.l ?? .42, dx = o.dx ?? 3.6, dy = o.dy ?? 3, w = (o.w ?? 2.2) * .74, base = o.raw ? col : wear(col);
    c.save();
    if (ow) { c.strokeStyle = o.ink || INK; c.lineWidth = ow * .9; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(p); }
    if (s) {
      c.fillStyle = deep(base, s); c.fill(p); c.clip(p);
      c.translate(-dx * .82, -dy * .82); c.fillStyle = dark(base, s * 1.2); c.fill(p); c.translate(-dx * .9, -dy * .9); c.fillStyle = base; c.fill(p); c.translate(dx * 1.72, dy * 1.72);
    } else { c.fillStyle = base; c.fill(p); c.clip(p); }
    if (l) { c.translate(w * .5, w * .5); c.strokeStyle = light(base, l * .72); c.lineWidth = w; c.stroke(p); c.translate(-w * .5, -w * .5); }
    if (o.in) o.in(c);
    c.restore();
  }
  const fill = (c, d, col, raw) => { c.fillStyle = raw ? col : wear(col); c.fill(P(d)); };
  function line(c, d, col = INK, w = 2, cap = 'round', raw) { c.strokeStyle = raw ? col : wear(col); c.lineWidth = w; c.lineCap = cap; c.lineJoin = 'round'; c.stroke(P(d)); }
  const disc = (c, x, y, rx, ry, col, o) => piece(c, oval(x, y, rx, ry ?? rx, o && o.rot), col, o);
  const dot = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const slab = (c, x, y, w, h, col, r = 2, o) => piece(c, box(x, y, w, h, r), col, o);

  /* An inked stroke with body: spear shafts, ropes, horns, limbs. d is a path or string. */
  function tube(c, d, col, w = 4, o = {}) {
    const p = P(d), ow = o.ow ?? 4.2, base = o.raw ? col : wear(col), s = o.s ?? .27; c.save(); c.lineCap = o.cap || 'round'; c.lineJoin = 'round';
    if (ow) { c.strokeStyle = o.ink || INK; c.lineWidth = w + ow * .9; c.stroke(p); }
    if (plain(base)) { c.strokeStyle = base; c.lineWidth = w; c.stroke(p); c.restore(); return; }
    c.strokeStyle = deep(base, s); c.lineWidth = w; c.stroke(p);
    c.translate(-w * .1, -w * .1); c.strokeStyle = dark(base, s); c.lineWidth = w * .8; c.stroke(p);
    c.translate(-w * .1, -w * .1); c.strokeStyle = base; c.lineWidth = w * .54; c.stroke(p);
    if (o.l !== 0) { c.translate(-w * .1, -w * .09); c.strokeStyle = light(base, (o.l ?? .36) * .8); c.lineWidth = w * .16; c.stroke(p); }
    c.restore();
  }
  const rod = (c, x0, y0, x1, y1, col, w = 4, o) => { const p = new Path2D(); p.moveTo(x0, y0); p.lineTo(x1, y1); tube(c, p, col, w, o); };

  /* Draw inside a turned local frame */
  function at(c, x, y, ang, fn, s) { c.save(); c.translate(x, y); if (ang) c.rotate(ang); if (s) c.scale(s, s); fn(c); c.restore(); }

  function halo(c, x, y, r, col, a = .8) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, alpha(col, a)); g.addColorStop(.45, alpha(col, a * .4)); g.addColorStop(1, alpha(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }

  function canvas(w, h) { const k = document.createElement('canvas'); k.width = Math.max(1, Math.ceil(w)); k.height = Math.max(1, Math.ceil(h)); return k; }
  /* Hands the memory of a picture back at once: phones give a page only so much of it, and browsers take their time to clean up by themselves */
  function free(k) { if (k) k.width = k.height = 0; }
  /* Pictures in stock, each { img, … }. Knows how much room they take; when it is more than allowed, the ones nobody has asked for go first. */
  class Shelf extends Map {
    constructor(most) { super(); this.most = most; this.bytes = 0; this.now = 0; this.bin = []; }
    get(k) { const s = super.get(k); if (s) s.used = this.now; return s; }
    set(k, s) { this.delete(k); s.used = this.now; s.bytes = 0; this.grow(s, s.img); return super.set(k, s); }
    grow(s, img) { const n = img.width * img.height * 4; s.bytes = (s.bytes || 0) + n; this.bytes += n; }
    /* Somebody may still be falling over in this picture: it is emptied a little later */
    delete(k) { const s = super.get(k); if (!s) return false; this.bytes -= s.bytes; s.used = this.now; this.bin.push(s); return super.delete(k); }
    empty(s) { free(s.img); for (const c in s.tint) free(s.tint[c]); }
    clear() { for (const s of [...this.values(), ...this.bin]) this.empty(s); this.bin = []; super.clear(); this.bytes = 0; }
    /* t: seconds, counted anywhere. Call it now and then. */
    tidy(t) {
      this.now = t; while (this.bin.length && t - this.bin[0].used > 4) this.empty(this.bin.shift()); if (this.bytes < this.most) return; const idle = this.bytes > this.most * 1.25 ? 3 : 10;
      for (const [k] of [...this].filter(q => t - q[1].used > idle).sort((a, b) => a[1].used - b[1].used)) { if (this.bytes < this.most * .85) break; this.delete(k); }
    }
  }
  function tint(src, col) {
    const k = canvas(src.width, src.height), c = k.getContext('2d');
    c.drawImage(src, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, k.width, k.height); return k;
  }

  /* ---- The light a finished picture stands in ----
     sky: colour of the cold edge at upper left; a: how strong; low: how dark it gets towards the ground. A battlefield may change it (lava, ice, poison). */
  const LIGHT = { sky: MOON, a: .62, low: .4 };
  /* Dirt: one tile of dark and pale specks and scratches, the same for everybody */
  let grit = null;
  function dirt() {
    if (grit) return grit; const n = 160, c = (grit = canvas(n, n)).getContext('2d'); let q = 7; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 2600; i++) { const v = r(); c.fillStyle = v < .62 ? `rgba(8,5,10,${.05 + r() * .2})` : `rgba(236,224,200,${.03 + r() * .1})`; const s = r() < .9 ? 1 : 2; c.fillRect(r() * n | 0, r() * n | 0, s, s); }
    c.lineWidth = 1; for (let i = 0; i < 46; i++) { const x = r() * n, y = r() * n, a = -.9 + r() * .5, l = 3 + r() * 9; c.strokeStyle = r() < .7 ? `rgba(8,5,10,${.1 + r() * .16})` : `rgba(236,224,200,${.06 + r() * .08})`; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
    return grit;
  }
  /* One sheet for the steps in between, as large as the largest picture so far */
  let bench = null;
  function edge(rc, raw, col, dx, dy, a) {
    const w = raw.width, h = raw.height; if (!bench) bench = canvas(w, h); else if (bench.width < w || bench.height < h) { bench.width = Math.max(bench.width, w); bench.height = Math.max(bench.height, h); }
    const c = bench.getContext('2d'); c.globalCompositeOperation = 'copy'; c.drawImage(raw, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-out'; c.drawImage(raw, dx, dy); c.globalCompositeOperation = 'source-over';
    rc.globalAlpha = a; rc.drawImage(bench, 0, 0, w, h, 0, 0, w, h); rc.globalAlpha = 1;
  }
  function relight(raw, rc, px, o) {
    const w = raw.width, h = raw.height, e = Math.max(1, px * 1.9), L = LIGHT; rc.save(); rc.setTransform(1, 0, 0, 1, 0, 0);
    edge(rc, raw, INK, -e * 1.9, -e * 1.3, .3); edge(rc, raw, INK, -e * .9, -e * .7, .3); edge(rc, raw, o.sky || L.sky, e * .72, e * .62, o.glint ?? L.a);
    rc.globalCompositeOperation = 'source-atop'; const g = rc.createLinearGradient(0, h * .3, 0, h); g.addColorStop(0, alpha(INK, 0)); g.addColorStop(1, alpha(INK, o.low ?? L.low)); rc.fillStyle = g; rc.fillRect(0, 0, w, h);
    rc.fillStyle = rc.createPattern(dirt(), 'repeat'); rc.globalAlpha = o.dirt ?? .8; rc.fillRect(0, 0, w, h); rc.restore();
  }

  /* Turn a drawing into an outlined sprite.
     box: {x,y,w,h} in drawing units around the origin; unit: board px per drawing unit; res: device px per board px.
     o.over: painted on top without an outline (glows, swooshes). o.flat: leave the light alone. Returns {img, ox, oy, w, h}; the last four in board px. */
  function cutout(box, unit, res, draw, o = {}) {
    const rim = o.rim ?? 1, pad = Math.ceil((rim + 1.5) * res) / res, w = box.w * unit + pad * 2, h = box.h * unit + pad * 2;
    const raw = canvas(w * res, h * res), rc = raw.getContext('2d'), place = c => { c.scale(res, res); c.translate(pad - box.x * unit, pad - box.y * unit); c.scale(unit, unit); };
    rc.save(); place(rc); draw(rc); rc.restore(); if (!o.flat) relight(raw, rc, unit * res, o);
    let out = raw;
    if (rim) {
      out = canvas(raw.width, raw.height); const oc = out.getContext('2d'), back = tint(raw, o.rimCol || INK), n = rim * res > 1.6 ? 12 : 8;
      for (let i = 0; i < n; i++) oc.drawImage(back, Math.cos(i / n * TAU) * rim * res, Math.sin(i / n * TAU) * rim * res);
      oc.drawImage(raw, 0, 0); free(back); free(raw);
    }
    if (o.over) { const oc = out.getContext('2d'); oc.save(); place(oc); o.over(oc); oc.restore(); }
    return { img: out, ox: pad - box.x * unit, oy: pad - box.y * unit, w: out.width / res, h: out.height / res };
  }

  LS.paint = { INK, MOON, LIGHT, rgb, css, blend, dark, light, wear, deep, alpha, P, oval, box, poly, piece, fill, line, disc, dot, slab, tube, rod, at, halo, canvas, free, Shelf, tint, cutout };
})();
