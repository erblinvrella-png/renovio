/* What heroes are made of: hard faces, cloth and hair that trail behind the body, bright plate and broad blades.
   A hero has three looks: 0 for a beginner, 1 for a veteran, 2 for a legend. t picks one of them. */
(function () {
  'use strict';
  const { TAU, lerp, clamp } = LS.util, A = LS.paint, G = LS.grim, { mug } = G, { loose } = LS.rig, { INK, piece, fill, line, disc, dot, slab, tube, rod, dark, light, at } = A, sin = Math.sin, cos = Math.cos;
  const T = (t, ...v) => v[Math.min(t, v.length - 1)];
  const GOLD = '#c99a3a', STEEL = '#a9b4bf', IRON = '#737c88', LEATHER = '#4a3121', SKIN = { fair: '#e2b591', rosy: '#d69c78', tan: '#bf8a5e', brown: '#8f5c3a', deep: '#6d4128' };

  /* A wave that runs down cloth and hair, from the shoulder (v = 0) to the tip (v = 1). There is always some wind on a battlefield. */
  const wave = (p, v) => p.calm ? 0 : (sin(p.w - v * 2.9) + sin(p.w * 2 - v * 4.4) * .2) * (.2 + p.wa * .9) + p.lag * v * 8;
  /* How far the wind of the movement blows it back */
  const wind = p => .2 + p.wind * .8 + Math.abs(p.lag) * .8;
  /* A soft line through points */
  const flow = (d, pts, start = true) => { if (start) d.moveTo(pts[0][0], pts[0][1]); else d.lineTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) d.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); const q = pts[pts.length - 1]; d.lineTo(q[0], q[1]); return d; };
  const odd = i => { const v = sin(i * 91.7 + 13.1) * 4371.3; return v - Math.floor(v); };

  /* A cape from the shoulders. o: x, y, len, w0, w1 (half widths), back, amp, fly, lift, lining, trim, hem (nothing: a clean edge; leaf, rag, feather), mark(c) */
  function cape(c, p, col, o = {}) {
    const len = (o.len ?? 52) - 3, amp = (o.amp ?? 5) * 1.25, fly = (o.fly ?? 17) * 1.15, up = o.lift ?? 9, y = o.y ?? -61;
    loose(c, 'cape' + col + Object.entries(o), p, { n: 6, y0: y, y1: y + len - up * .25, bend: (p, v) => (.5 - wind(p)) * fly * v * v + wave(p, v) * amp * v, rise: (p, v) => (.5 - wind(p)) * up * v * v }, g => mantle(g, col, o, .5, () => 0), g => mantle(g, col, o, wind(p), v => wave(p, v)));
  }
  function mantle(c, col, o, W, wave) {
    const x = o.x ?? -5, y = o.y ?? -61, len = (o.len ?? 52) - 3, w0 = o.w0 ?? 9, w1 = (o.w1 ?? 17) * 1.04, back = o.back ?? 13, amp = (o.amp ?? 5) * 1.25, fly = (o.fly ?? 17) * 1.15, up = o.lift ?? 9, n = 8, L = [], R = [];
    for (let i = 0; i <= n; i++) { const v = i / n, cx = x - back * v - W * fly * v * v + wave(v) * amp * v, cy = y + len * v - W * up * v * v, w = lerp(w0, w1, Math.pow(v, .75)) * (1 + wave(v + .4) * .07 * v), a = (back + W * fly * 2 * v) / len * .7; L.push([cx - w * cos(a), cy - w * sin(a) * .5]); R.push([cx + w * cos(a), cy + w * sin(a) * .5]); }
    const hem = (d, l, r, k) => { const kind = o.hem; if (!kind) { d.quadraticCurveTo((l[0] + r[0]) / 2, (l[1] + r[1]) / 2 + 5 * k, r[0], r[1]); return; } const m = kind === 'leaf' ? 5 : 6, dip = kind === 'leaf' ? 8 : kind === 'feather' ? 7 : 11; for (let i = 0; i < m; i++) { const a = i / m, b = (i + 1) / m, xa = lerp(l[0], r[0], a), xb = lerp(l[0], r[0], b), yb = lerp(l[1], r[1], b), xm = lerp(xa, xb, kind === 'rag' ? .3 + odd(i + 3) * .4 : .5), ym = (lerp(l[1], r[1], a) + yb) / 2, q = dip * k * (kind === 'rag' ? .35 + odd(i + 7) * .95 : 1); if (kind === 'feather') d.quadraticCurveTo(xm, ym + q * 1.5, xb, yb); else { d.lineTo(xm - 1, ym + q); d.lineTo(xb, yb - (i < m - 1 ? (kind === 'rag' ? 2 + odd(i) * 5 : 2.4) : 0)); } } };
    const shape = (dx, k) => { const d = flow(new Path2D(), L); hem(d, L[n], [R[n][0] + dx, R[n][1]], k); flow(d, R.map(q => [q[0] + dx, q[1]]).reverse(), false); d.closePath(); return d; };
    piece(c, shape(7, .7), o.lining || dark(col, .5), { dx: 2, dy: 0, s: .22, l: 0 });
    piece(c, shape(0, 1), col, { dx: 7, dy: 3, w: 2.4, in: g => {
      for (const [u, v0, w] of [[.24, .16, 3], [.44, .3, 2.2], [.62, .22, 3.4], [.82, .4, 2.4]]) { const pts = []; for (let i = Math.round(v0 * n); i <= n; i++) pts.push([lerp(L[i][0], R[i][0], u + wave(i / n) * .06), lerp(L[i][1], R[i][1], u)]); line(g, flow(new Path2D(), [...pts, [pts[pts.length - 1][0], pts[pts.length - 1][1] + 10]]), dark(col, .42), w); line(g, flow(new Path2D(), pts.map(([a, b]) => [a - 2.4, b])), light(col, .16), 1.2); }
      if (o.trim) { const d = new Path2D(); d.moveTo(L[n][0] - 3, L[n][1] - 6.4); d.quadraticCurveTo((L[n][0] + R[n][0]) / 2, (L[n][1] + R[n][1]) / 2 - 3.6, R[n][0] + 3, R[n][1] - 6.4); line(g, d, dark(o.trim, .5), 4.8, 'butt'); line(g, d, o.trim, 2.4, 'butt'); }
      if (o.mark) { const i = 4; g.save(); g.translate((L[i][0] + R[i][0]) / 2, (L[i][1] + R[i][1]) / 2); g.rotate(.18); o.mark(g); g.restore(); } } });
  }

  /* The middle line of anything thin that trails: hair, ribbons, braids. a: direction (0 = straight down, minus = to the back) */
  function chain(p, x, y, L, o = {}) { const n = o.n ?? 8; if (p.straight) return Array.from({ length: n + 1 }, (_, i) => [x, y + L * i / n, 0]); const a0 = o.a ?? -.45, curl = o.curl ?? -.25, amp = (o.amp ?? 1) * .42, W = wind(p) * (o.fly ?? .55), out = [[x, y, a0]]; for (let i = 1; i <= n; i++) { const v = i / n, q = wave(p, v + (o.ph || 0)) * amp * (.3 + v), a = a0 + curl * v - W * v + q / Math.sqrt(1 + q * q * .6); /* however hard it is thrown about, it never rolls up */ x += sin(a) * L / n; y += cos(a) * L / n; out.push([x, y, a]); } return out; }
  /* Something painted along such a line by paint(c, p, x, y, r). For a puppet it is painted once, hanging straight down, and then laid along the line. r: how far it is turned when it hangs in a light wind; the light falls on it accordingly */
  const STRAIGHT = { straight: true, w: 0, wa: 0, wind: .375, lag: 0, sway: 0 }, still = (L, o) => { const q = chain({ ...STRAIGHT, straight: false, calm: true }, 0, 0, L, o), e = q[q.length - 1]; return Math.atan2(e[0], e[1]); };
  function trail(c, p, kind, x, y, L, w, col, o, paint) {
    if (!c.doll && !c.cut) return paint(c, p, x, y, 0); const r = still(L, o);
    loose(c, kind + [L, w, col, Object.entries(o)], p, { n: o.cuts || clamp(Math.round(L / 7), 3, 6), y0: 0, y1: L, line: q => chain(q, x, y, L, o) }, g => paint(g, STRAIGHT, 0, 0, r));
  }
  /* A tapering lock of hair */
  function lock(c, p, x, y, L, w, col, o = {}) { trail(c, p, 'lock', x, y, L, w, col, o, (g, p, x, y, a) => strand(g, p, x, y, L, w, col, o, a)); }
  function strand(c, p, x, y, L, w, col, o, turned) { const q = chain(p, x, y, L, o), n = q.length - 1, l = [], r = []; q.forEach(([x, y, a], i) => { const k = w * (o.even ? 1 : Math.pow(1 - i / n, .62)) * (i ? 1 : .8); l.push([x - cos(a) * k, y + sin(a) * k]); r.push([x + cos(a) * k, y - sin(a) * k]); }); const d = flow(new Path2D(), l); if (o.fork) { const [ex, ey, ea] = q[n]; d.lineTo(l[n][0] + sin(ea) * 7, l[n][1] + cos(ea) * 7); d.lineTo(ex, ey); d.lineTo(r[n][0] + sin(ea) * 7, r[n][1] + cos(ea) * 7); } flow(d, r.reverse(), false); d.closePath(); piece(c, d, col, { ow: o.ow ?? 3.6, dx: w * .5 * cos(turned) - 1.4 * sin(turned), dy: w * .5 * sin(turned) + 1.4 * cos(turned), w: 1.4 }); if (o.line !== 0) line(c, flow(new Path2D(), q.slice(1, -1)), dark(col, .4), 1.6); }
  function braid(c, p, x, y, L, w, col, o = {}) { trail(c, p, 'braid', x, y, L, w, col, o, (g, p, x, y) => plait(g, p, x, y, L, w, col, o)); }
  function plait(c, p, x, y, L, w, col, o) { const n = Math.max(3, Math.round(L / (w * 1.32))), q = chain(p, x, y, L, { n, ...o }); q.forEach(([x, y, a], i) => { if (i < q.length - 1) { const r = w * (1 - i / n * .42); at(c, x, y, -a, g => piece(g, i % 2 ? `M${-r} ${-r * .5} C${-r * .3} ${-r * 1.2} ${r * .8} ${-r} ${r * 1.02} ${-r * .1} C${r} ${r * .8} ${r * .2} ${r * 1.1} ${-r * .3} ${r * .7} C${-r * .9} ${r * .4} ${-r * 1.1} 0 ${-r} ${-r * .5} Z` : `M${r} ${-r * .5} C${r * .3} ${-r * 1.2} ${-r * .8} ${-r} ${-r * 1.02} ${-r * .1} C${-r} ${r * .8} ${-r * .2} ${r * 1.1} ${r * .3} ${r * .7} C${r * .9} ${r * .4} ${r * 1.1} 0 ${r} ${-r * .5} Z`, col, { ow: 2.8, dx: 1.6, dy: 1.8, w: 1.1 })); } }); const [ex, ey, ea] = q[q.length - 1], e = w * .72; at(c, ex, ey, -ea, g => { piece(g, `M${-e} -1 C${-e * 1.5} 6 ${-e * .4} 10 0 14 C${e * .4} 10 ${e * 1.5} 6 ${e} -1 Z`, col, { ow: 3, dx: 1.4, dy: 1 }); slab(g, -e * 1.1, -4, e * 2.2, 5, o.tie || GOLD, 1.4, { ow: 2.8, dx: 1, dy: 1 }); }); }

  /* Shoulder plate around the joint, polished and riveted. o.lames: strips below it, o.trim, o.gem, o.wing, o.spike */
  function plate(c, s, col, o = {}) {
    c.save(); c.scale(s, s); for (let i = o.lames || 0; i > 0; i--) piece(c, `M-11.6 ${2 + i * 4} L-9 ${8.6 + i * 4.4} L-1 ${10.4 + i * 4.4} L7 ${8.4 + i * 4.4} L9.6 ${2 + i * 4} L10 ${i * 3} L-12 ${i * 3} Z`, dark(col, .14), { ow: 3.4, dx: 2.4, dy: 2.4 });
    if (o.spike !== undefined ? o.spike : s > 1.05) for (const [x, y, r, l] of s > 1.15 ? [[-9, -6, -.8, 9], [-2, -11, -.2, 12], [6.4, -9, .5, 9]] : [[-6, -9, -.5, 9], [4, -11, .3, 9]]) at(c, x, y, r, g => piece(g, `M-4.8 3 Q-2.4 ${-l * .4} -.4 ${-l} Q2.4 ${-l * .4} 4.8 3 Z`, typeof o.spike === 'string' ? o.spike : dark(col, .1), { ow: 3, dx: 2, dy: 0 }));
    piece(c, 'M-13.4 6 C-16 -6 -8 -12.6 1 -12.6 C10 -12.6 14.6 -5 12.4 6 C5 10 -6 10 -13.4 6 Z', col, { ow: 3.8, dx: 5, dy: 4.6, in: g => line(g, 'M-9.6 -3.4 C-7.4 -7.6 -3 -9.4 1 -9.4', light(col, .6), 2.2) });
    if (o.trim) { line(c, 'M-13 4.6 C-6 8.8 5 8.8 12 4.6', INK, 6, 'butt'); line(c, 'M-13 4.6 C-6 8.8 5 8.8 12 4.6', o.trim, 3.4, 'butt'); } for (const [x, y] of [[-9.6, 2], [8.8, 2]]) disc(c, x, y, 1.5, 1.5, light(col, .3), { ow: 1.4, s: 0, l: 0 });
    if (o.gem) disc(c, -.6, -3, 3.4, 3.4, o.gem, { ow: 2.8, dx: 1.2, dy: 1.2, l: .6 }); if (o.wing) for (let i = 0; i < 3; i++) at(c, -6 + i * 1.6, -7 + i * 2, -1.15 - i * .26, g => piece(g, `M-3 0 L-4 -9 L-1.6 ${-17 + i * 2.4} L1 ${-23 + i * 3} L3.6 -12 L3 0 Z`, o.wing, { ow: 3, dx: 1.6, dy: 1 })); c.restore();
  }
  /* Tall boots with straps, and armoured ones */
  const boots = (col, cuff) => (g, b, far) => { const q = far ? dark(col, .24) : col; piece(g, 'M-6 -13 L5.2 -13 L5.6 -4.6 C11 -4.6 14 -1.6 14.6 2 L14.4 4.8 L-6.6 4.8 Z', q, { dx: 3, dy: 2.2, w: 1.4 }); for (const y of [-8.4, -4.2]) line(g, `M-6.6 ${y} L6 ${y - .4}`, dark(q, .5), 1.7, 'butt'); if (cuff) piece(g, 'M-7.6 -15.6 L6.8 -15.6 L6 -9.6 L-7 -10.4 Z', far ? dark(cuff, .24) : cuff, { ow: 3, dx: 1.6, dy: 1.6, w: 1.1 }); line(g, 'M-6 3.2 L14 3.2', dark(q, .6), 2, 'butt'); };
  const sabaton = (col, trim) => (g, b, far) => { const q = far ? dark(col, .24) : col; piece(g, 'M-6 -12 L5.2 -12 L6 -5 L16.6 3.2 L15 4.8 L-6.4 4.8 Z', q, { dx: 3.4, dy: 2.4, w: 1.4, in: h => { line(h, 'M3 -7 L8 4.4 M7 -5 L12 4.4 M-7 -3 L4 -3', dark(q, .46), 1.6); } }); if (trim) piece(g, 'M-7.6 -15 L-1 -18.4 L6.6 -15 L6 -9.6 L-7 -10 Z', far ? dark(trim, .24) : trim, { ow: 3, dx: 1.6, dy: 1.6, w: 1.1 }); };
  /* A broad blade with a guard. o: len, w, steel, guard, grip, gem, rune, wings */
  function blade(c, o = {}) {
    const L = o.len ?? 40, w = o.w ?? 4.4, st = o.steel || STEEL, gd = o.guard || GOLD, gr = o.grip || '#33211a'; rod(c, 0, 10, 0, -3, gr, 3.8, { ow: 3.6 }); line(c, 'M-2 7 L2 5.4 M-2 4 L2 2.4 M-2 1 L2 -.6', dark(gr, .5), 1.2); piece(c, 'M-3.4 11 L0 9 L3.4 11 L2.6 15 L0 17 L-2.6 15 Z', gd, { ow: 3, dx: 1.4, dy: 1.4, w: 1 });
    piece(c, `M${-w * 1.05} -6 L${-w * 1.2} ${-L + 1} L0 ${-L - 12} L${w * 1.2} ${-L + 1} L${w * 1.05} -6 Z`, st, { ow: 3.8, dx: w * 1.1, dy: 0, s: .34, w: 1.4 }); line(c, `M0 -8 L0 ${-L + 4}`, o.rune || dark(st, .34), o.rune ? 3 : 2, undefined, !!o.rune);
    if (o.wings) for (const m of [1, -1]) { c.save(); c.scale(m, 1); piece(c, 'M1 -5.6 L8 -8 L17 -17 L15.6 -6 L9 1 L2 0 Z', gd, { ow: 3.2, dx: 1.8, dy: 1.8 }); c.restore(); } else piece(c, 'M-11.6 -8.6 L-8 -5.4 L8 -5.4 L11.6 -8.6 L10.6 -2.6 L3 -1.4 L-3 -1.4 L-10.6 -2.6 Z', gd, { ow: 3.2, dx: 1.4, dy: 1.8 }); if (o.gem) disc(c, 0, -4, 2.8, 2.8, o.gem, { ow: 2.4, dx: 1, dy: 1, l: .8 });
  }
  /* Light along a blade, for the layer without outlines. a: the hand, as the rig hands it over */
  function shine(c, a, from, to, col, w = 9, k = 1) { const x = sin(a[6]), y = cos(a[6]), d = `M${a[4] + x * from} ${a[5] + y * from} L${a[4] + x * to} ${a[5] + y * to}`; for (const [m, q] of [[2.6, .1], [1.8, .14], [1, .2]]) { c.globalAlpha = q * k; line(c, d, col, w * m, undefined, true); } c.globalAlpha = 1; }
  const leafD = 'M0 -9 C-3 -8 -3 -5 -6 -5 C-5 -2 -7 0 -8.4 1 C-5 2 -5 5 -5.4 7.4 C-3 6 -1.4 7 0 9.4 C1.4 7 3 6 5.4 7.4 C5 5 5 2 8.4 1 C7 0 5 -2 6 -5 C3 -5 3 -8 0 -9 Z';
  const oak = (c, x, y, s, col = '#4f6a30', vein = '#8f9c58', r = 0) => at(c, x, y, r, g => { piece(g, leafD, col, { ow: 2.6, dx: 1.8, dy: 1.8 }); line(g, 'M0 -6 L0 11 M0 0 L-3.6 -2 M0 0 L3.6 -2 M0 4 L-2.6 2.6 M0 4 L2.6 2.6', vein, 1.2); }, s);
  const star = (c, x, y, s, col, r = 0) => at(c, x, y, r, g => fill(g, 'M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2 Z', col), s);
  /* A flame. ph: every one burns in a beat of its own */
  const fire = (c, p, x, y, s, ph = 0, col = '#ff7d1e', hot = '#ffdc84', o = {}) => at(c, x, y, o.r || 0, g => G.blaze(g, p, 0, 2, 32, { cols: [dark(col, .3), col, hot], ph }), s);
  /* A stone in gold: what a legend wears on chest, belt and weapon. o.eye: its colour */
  const jewel = (c, x, y, s = 1, r = 0, o = {}) => at(c, x, y, r, g => { disc(g, 1, -2, 7.6, 7.6, GOLD, { ow: 3.4, dx: 2, dy: 2, w: 1.3 }); disc(g, 1, -2, 4.2, 4.2, o.eye || '#ff9a2c', { ow: 2, dx: 1.4, dy: 1.4, l: .8, w: 1.2 }); }, s);
  const neck = (c, skin, x = 0) => piece(c, `M${x - 5} -69 L${x + 5.4} -69 L${x + 7} -58 L${x - 7} -58 Z`, dark(skin, .2), { ow: 3, dx: 2.6, dy: 0 });
  const strap = (c, d, col = LEATHER, w = 4) => { tube(c, d, col, w, { ow: 3 }); };
  const buckle = (c, y, w, col = LEATHER, o = {}) => { slab(c, -w, y, w * 2 + 1, 6, col, 1.4, { ow: 3, dx: 1, dy: 1.8, w: 1.1 }); for (const x of [-w + 3, w - 3]) dot(c, x, y + 3, 1, light(o.metal || GOLD, .1)); slab(c, (o.x ?? 1.6) - 4.4, y - 1.4, 8.8, 8.8, o.metal || GOLD, 1, { ow: 2.8, dx: 1.8, dy: 1.8, w: 1.1 }); if (o.gem) disc(c, o.x ?? 1.6, y + 3, 2.2, 2.2, o.gem, { ow: 0, l: .6, dx: .6, dy: .6, w: .8 }); };

  /* The body most heroes share: broad shoulders, big hands, a cape's length above the ground */
  const BODY = { unit: .56, box: { x: -104, y: -150, w: 224, h: 176 }, step: 42, stride: 20, lift: 13, bounce: 5.2, swag: 1.15, nerve: .9, hip: 30, lg: 13, hs: .78, sh: 57, sw: 12.8, al: [14.8, 14.2], aw: 8.8, lw: 9.8, gap: 7.4, hx: 3, hh: 79, hand: 4.6, hw: 5 };
  LS.heroKit = { T, GOLD, STEEL, IRON, LEATHER, SKIN, wave, wind, flow, cape, chain, trail, lock, braid, mug, plate, boots, sabaton, blade, oak, star, fire, jewel, neck, strap, buckle, shine, leafD, BODY };
})();
