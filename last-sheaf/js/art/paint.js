/* Painting toolkit: everything on the board is a painted paper cut-out.
   A piece gets a base colour, a shadow side at lower right and a light edge at upper left.
   Finished cut-outs get a cream paper rim, then are cached as sprites. */
(function () {
  'use strict';
  const { TAU, clamp } = LS.util;

  const SHADE = [58, 24, 62];      // shadows lean towards plum
  const GLOW = [255, 241, 201];    // light leans towards warm paper
  const RIM = '#fff3d8';

  const rgbCache = new Map();
  function rgb(col) {
    if (Array.isArray(col)) return col;
    let v = rgbCache.get(col);
    if (!v) {
      const h = col.replace('#', '');
      const f = h.length === 3 ? h.split('').map(x => x + x).join('') : h;
      v = [parseInt(f.slice(0, 2), 16), parseInt(f.slice(2, 4), 16), parseInt(f.slice(4, 6), 16)];
      rgbCache.set(col, v);
    }
    return v;
  }
  const css = (c, a) => a === undefined ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const mixA = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const mix = (a, b, t) => css(mixA(rgb(a), rgb(b), t));
  const toHex = c => '#' + c.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  const blend = (a, b, t) => toHex(mixA(rgb(a), rgb(b), t));
  const dark = (col, t = .3) => toHex(mixA(rgb(col), SHADE, t));
  const light = (col, t = .3) => toHex(mixA(rgb(col), GLOW, t));
  const alpha = (col, a) => css(rgb(col), a);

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

  /* One painted piece. o: s shadow strength, l light strength, dx/dy shadow offset, w light edge width */
  function piece(c, d, col, o = {}) {
    const p = P(d), s = o.s ?? .3, l = o.l ?? .4, dx = o.dx ?? 3.4, dy = o.dy ?? 2.6, w = o.w ?? 2;
    c.save();
    c.fillStyle = dark(col, s);
    c.fill(p);
    c.clip(p);
    c.translate(-dx, -dy);
    c.fillStyle = col;
    c.fill(p);
    if (l) {
      c.translate(dx + w * .45, dy + w * .45);
      c.strokeStyle = light(col, l);
      c.lineWidth = w;
      c.stroke(p);
      c.translate(-w * .45, -w * .45);
    } else c.translate(dx, dy);
    if (o.in) o.in(c);
    c.restore();
  }
  const fill = (c, d, col) => { c.fillStyle = col; c.fill(P(d)); };
  function line(c, d, col, w = 2, cap = 'round') {
    c.strokeStyle = col; c.lineWidth = w; c.lineCap = cap; c.lineJoin = 'round'; c.stroke(P(d));
  }
  const disc = (c, x, y, rx, ry, col, o) => piece(c, oval(x, y, rx, ry ?? rx, o && o.rot), col, o);
  const dot = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const slab = (c, x, y, w, h, col, r = 2, o) => piece(c, box(x, y, w, h, r), col, o);

  /* Draw inside a rotated local frame. Angle 0 hangs straight down, positive swings forward (right). */
  function at(c, x, y, ang, fn) { c.save(); c.translate(x, y); if (ang) c.rotate(-ang); fn(c); c.restore(); }

  /* A jointed limb: upper part, lower part, then whatever is held. Returns nothing; draws towards +y. */
  function limb(c, x, y, a1, a2, l1, l2, w1, w2, colA, colB, end) {
    at(c, x, y, a1, () => {
      at(c, 0, l1, a2, () => {
        piece(c, box(-w2 / 2, -w2 / 2, w2, l2 + w2, w2 / 2), colB, { dx: 2, dy: 1.4, w: 1.4 });
        if (end) { c.translate(0, l2 + w2 * .1); end(c); }
      });
      piece(c, box(-w1 / 2, -w1 / 2, w1, l1 + w1, w1 / 2), colA, { dx: 2, dy: 1.4, w: 1.4 });
    });
  }

  /* Loose dry-brush strokes inside the current clip, for texture on big shapes */
  function hatch(c, r, x, y, w, h, col, n, len, ang, lw = 1.2, jitter = .25) {
    c.save(); c.strokeStyle = col; c.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const px = x + r() * w, py = y + r() * h, a = ang + (r() - .5) * jitter * 2, L = len * (.5 + r());
      c.lineWidth = lw * (.5 + r());
      c.beginPath(); c.moveTo(px, py);
      c.quadraticCurveTo(px + Math.cos(a) * L * .5 + (r() - .5) * 2, py + Math.sin(a) * L * .5 + (r() - .5) * 2, px + Math.cos(a) * L, py + Math.sin(a) * L);
      c.stroke();
    }
    c.restore();
  }

  function canvas(w, h) {
    const k = document.createElement('canvas');
    k.width = Math.max(1, Math.ceil(w)); k.height = Math.max(1, Math.ceil(h));
    return k;
  }
  function tint(src, col) {
    const k = canvas(src.width, src.height), c = k.getContext('2d');
    c.drawImage(src, 0, 0);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = col; c.fillRect(0, 0, k.width, k.height);
    return k;
  }

  /* Turn a drawing into a paper cut-out sprite.
     box: {x,y,w,h} in drawing units around the origin; unit: board px per drawing unit; res: device px per board px.
     Returns {img, sh, ox, oy, w, h} where w/h/ox/oy are board px. */
  function cutout(box, unit, res, draw, o = {}) {
    const rim = o.rim ?? 1.7, pad = Math.ceil((rim + 1.5) * res) / res;
    const w = box.w * unit + pad * 2, h = box.h * unit + pad * 2;
    const raw = canvas(w * res, h * res), rc = raw.getContext('2d');
    rc.scale(res, res); rc.translate(pad - box.x * unit, pad - box.y * unit); rc.scale(unit, unit);
    draw(rc);
    const out = canvas(raw.width, raw.height), oc = out.getContext('2d');
    if (rim) {
      const back = tint(raw, o.rimCol || RIM), under = tint(raw, '#5b2f3d');
      const ring = (img, r, n) => { for (let i = 0; i < n; i++) oc.drawImage(img, Math.cos(i / n * TAU) * r * res, Math.sin(i / n * TAU) * r * res); };
      oc.globalAlpha = .55; ring(under, rim + .75, 12); oc.globalAlpha = 1;
      ring(back, rim, 14);
      if (rim * res > 3) ring(back, rim * .5, 8);
    }
    oc.drawImage(raw, 0, 0);
    let sh = null;
    if (o.shadow !== false) {
      const q = .5; sh = canvas(raw.width * q, raw.height * q);
      const sc = sh.getContext('2d'); sc.drawImage(raw, 0, 0, sh.width, sh.height);
      sc.globalCompositeOperation = 'source-in'; sc.fillStyle = '#2e1236'; sc.fillRect(0, 0, sh.width, sh.height);
    }
    return { img: out, sh, ox: pad - box.x * unit, oy: pad - box.y * unit, w: raw.width / res, h: raw.height / res };
  }

  LS.paint = { RIM, rgb, css, mix, blend, dark, light, alpha, P, oval, box, poly, piece, fill, line, disc, dot, slab, at, limb, hatch, canvas, tint, cutout };
})();
