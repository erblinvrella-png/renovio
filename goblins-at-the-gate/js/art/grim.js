/* What nightmares are made of: eyes in deep sockets, mouths full of teeth, torn cloth, fur, chains, skulls and notched iron. */
(function () {
  'use strict';
  const { TAU, lerp, clamp } = LS.util, A = LS.paint, R = LS.rig, { INK, P, piece, fill, line, disc, dot, slab, tube, rod, oval, dark, light, at, halo } = A, { wave } = R, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const IRON = '#7b8088', STEEL = '#a9b0b6', RUST = '#8a4b2a', WOOD = '#6d4a2e', HIDE = '#5d4430', BONE = '#d9ccaa', BRASS = '#b08a3e', BLOOD = '#8f1f1a', PITCH = '#211a1e', MAW = '#2a0a0c';
  /* always the same accidents: the i-th number between 0 and 1 */
  const odd = i => { const v = sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

  /* ---- Eyes: a hole, and something burning in it ----
     x, y: middle of the pair; gap: half the distance; w, h: half size of one eye; slant: how angry; col; far: size of the far one; hole: colour of the socket (false: none); slit: pupil of a beast */
  function glare(c, p, o = {}) {
    const x = o.x ?? 6, y = o.y ?? 0, g = o.gap ?? 5, w = o.w ?? 3.2, h = o.h ?? 2.2, sl = o.slant ?? 1.4, far = o.far ?? .84, col = o.col || '#ffb02a';
    for (const [ex, k, m] of [[x - g, 1, 1], [x + g, far, -1]]) at(c, ex, y, 0, q => {
      q.scale(m * k, k); const hw = w + 2.4, hh = h + 2.2;
      if (o.hole !== false) fill(q, `M${-hw} ${-sl - hh * .5} C${-w * .4} ${-hh - sl * .3} ${w * .7} ${-hh * .5 + sl * .4} ${hw} ${sl * .7} C${w * .9} ${hh + sl * .4} ${-w * .2} ${hh + .6} ${-hw * .8} ${hh * .5} C${-hw * 1.15} ${hh * .2} ${-hw * 1.1} ${-sl} ${-hw} ${-sl - hh * .5} Z`, o.hole || '#140a0c', true);
      if (p.ko || p.blink) { line(q, `M${-w} ${-sl * .4} Q0 ${h * .7} ${w} ${sl * .6}`, o.lid || '#3a2a22', 1.3); return; }
      const slit = `M${-w} ${-sl} Q${-w * .1} ${-h * .55 - sl * .1} ${w} ${sl * .75} Q${w * .1} ${h + sl * .4} ${-w * .7} ${h * .45} Z`; fill(q, slit, col, true); if (o.core !== false) fill(q, `M${-w * .5} ${-sl * .5} Q${w * .1} ${-h * .2} ${w * .72} ${sl * .6} Q${w * .05} ${h * .62} ${-w * .5} ${-sl * .5} Z`, o.core || '#fff3c4', true); if (o.slit) fill(q, oval(w * .14, h * .12, .7, h * .8), '#140a0c', true);
    });
  }
  /* The light that falls out of them, for the layer without outlines */
  const gaze = (o = {}) => (c, p) => { const x = o.x ?? 6, y = o.y ?? 0, g = o.gap ?? 5, r = o.glow ?? 7, col = o.col || '#ffb02a'; halo(c, x - g, y, r, col, o.a ?? .55); halo(c, x + g, y, r * .85, col, o.a ?? .5); };

  /* ---- A mouth. From corner to corner (x0,y0)-(x1,y1); sag: how much the lips hang; m: how wide it is open; gape: how far that is; n: teeth above; size; low: teeth below; tusk: [place 0..1, height] ---- */
  function maw(c, x0, y0, x1, y1, o = {}) {
    const m = o.m ?? 0, sag = o.sag ?? 3, h = (o.h ?? 2.6) + m * (o.gape ?? 9), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, n = o.n ?? 6, L = x1 - x0, up = t => my * 0 + (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (my + sag) + t * t * y1, lo = t => (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (my + sag + h * 2) + t * t * y1, s = o.size ?? 3, col = o.teeth || '#e2d6b4';
    const d = `M${x0} ${y0} Q${mx} ${my + sag} ${x1} ${y1} Q${mx + (o.jut ?? 0)} ${my + sag + h * 2} ${x0} ${y0} Z`; piece(c, d, MAW, { ow: o.ow ?? 2.4, s: 0, l: 0 }); c.save(); c.clip(P(d)); if (m > .35 && o.tongue !== false) fill(c, oval(mx + 1, my + sag * .7 + h * 1.02, L * .27, h * .3), '#7a2626');
    const t = (x, y, w, l, k) => fill(c, `M${x - w} ${y - .8 * k} L${x + (odd(x) - .5) * w} ${y + l * k} L${x + w} ${y - .8 * k} Z`, col);
    for (let i = 0; i < n; i++) { const u = (i + .6) / (n + .2), l = s * (.62 + odd(i + (o.seed || 1)) * .7); t(x0 + L * u, up(u) + .3, L / n * .42, l, 1); } const lown = o.low ?? n - 1; for (let i = 0; i < lown; i++) { const u = (i + .9) / (lown + .8), l = s * (.5 + odd(i + 9 + (o.seed || 1)) * .6); t(x0 + L * u, lo(u) - .2, L / n * .4, l, -1); } c.restore();
    for (const [u, l, w = 2] of o.tusk || []) piece(c, `M${x0 + L * u - w} ${lo(u) + 1} C${x0 + L * u - w * 1.3} ${lo(u) - l * .5} ${x0 + L * u - w * .6} ${lo(u) - l * .8} ${x0 + L * u + (o.curl ?? -.6)} ${lo(u) - l} C${x0 + L * u + w * .9} ${lo(u) - l * .6} ${x0 + L * u + w * 1.1} ${lo(u) - l * .2} ${x0 + L * u + w} ${lo(u) + 1} Z`, BONE, { ow: 2.4, dx: 1.2, dy: .6, w: 1 });
  }

  /* ---- Bones ---- */
  function skull(c, x, y, s = 1, r = 0, o = {}) {
    at(c, x, y, r, g => {
      piece(g, 'M-7 -1 C-8 -9 -3 -11 1 -11 C6 -11 9 -7 8.4 -1 C8.2 2 6.4 3 5.4 4.2 L5 7.6 L-3.6 7.6 L-4 4 C-5.4 3 -6.8 2 -7 -1 Z', o.col || BONE, { ow: 3, dx: 2.2, dy: 1.8, w: 1.2 }); fill(g, 'M-4.6 -3.4 C-4 -5.4 -.6 -5 -.4 -2.6 C-.4 0 -3.8 1.2 -4.6 -.8 Z M3 -3 C3.6 -5 6.8 -4.8 7 -2.6 C7 -.2 4 .8 3 -.8 Z M1.2 .6 L.2 3 L2.6 3 Z', o.hole || INK); line(g, 'M-2 5 L-2 7.6 M.6 5 L.6 7.6 M3 5 L3 7.6', INK, 1); if (o.crack) line(g, 'M2 -11 L1 -7.6 L3 -6', INK, 1); if (o.eye) { dot(g, -2.4, -1.8, 1.2, o.eye); dot(g, 5, -1.8, 1.1, o.eye); }
    }, s);
  }
  const tooth = (c, x, y, s = 1, up = 1) => piece(c, `M${x - 2.1 * s} ${y} Q${x - .8 * s} ${y - 3 * s * up} ${x + .5 * s} ${y - 6 * s * up} Q${x + 1.8 * s} ${y - 3 * s * up} ${x + 2.1 * s} ${y} Z`, '#e2d6b4', { ow: 1.8, dx: .9, dy: .3, w: .8, l: .3 });
  /* A row of teeth and finger bones on a string */
  const trophies = (c, x0, y0, x1, y1, n = 5, sag = 5) => { line(c, `M${x0} ${y0} Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + sag * 2} ${x1} ${y1}`, INK, 1.6); for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = lerp(x0, x1, t), y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * ((y0 + y1) / 2 + sag * 2) + t * t * y1; tooth(c, x, y - .6, .74 + odd(i) * .34, -1); } };
  const spike = (c, x, y, r, L = 9, w = 3, col = IRON) => at(c, x, y, r, g => piece(g, `M${-w} 1.6 L${-w * .2} ${-L} L${w} 1.6 Z`, col, { ow: 2.6, dx: w * .5, dy: 0, w: .9 }));
  const chain = (c, x0, y0, x1, y1, n = 5, col = IRON, sag = 0) => { const q = t => [lerp(x0, x1, t), lerp(y0, y1, t) + sin(t * PI) * sag]; for (let i = 0; i < n; i++) { const a = q(i / n), b = q((i + 1) / n), r = Math.atan2(b[1] - a[1], b[0] - a[0]), L = Math.hypot(b[0] - a[0], b[1] - a[1]); at(c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, r, g => { const e = oval(0, 0, L * .66, i % 2 ? L * .18 : L * .42); line(g, e, INK, 3.2); line(g, e, col, 1.5); }); } };

  /* ---- Cloth that has seen better days ----
     strips hanging from a line at height y, from x0 to x1. len, n, col, amp: how much they fly, back: how far the wind takes them */
  function rags(c, p, x0, x1, y, len, col, o = {}) {
    const n = o.n ?? 4, amp = o.amp ?? 4, W = (x1 - x0) / n, walk = p.anim === 'walk' ? 1 : p.ko ? .2 : .2 + Math.abs(p.lag || 0) * 2, bk = (o.back ?? 3) * walk;
    for (let j = 0; j < n; j++) {
      const i = o.over ? n - 1 - j : j, l = len * (.74 + odd(i + (o.seed || 3)) * .5), x = x0 + W * i, e = wave(p, 1 + i * .12) * amp - bk, m = wave(p, .5 + i * .12) * amp * .45 - bk * .4, w = W * 1.28, t = odd(i + 20 + (o.seed || 3)) * .5 + .2;
      piece(c, `M${x - W * .12} ${y} C${x + m - W * .1} ${y + l * .4} ${x + m - W * .16} ${y + l * .6} ${x + e - W * .1} ${y + l * .86} L${x + e + w * .24} ${y + l * (.8 - t * .1)} L${x + e + w * t} ${y + l} L${x + e + w * .72} ${y + l * .78} L${x + e + w * .98} ${y + l * .9} C${x + m + w} ${y + l * .5} ${x + m + w} ${y + l * .3} ${x + w * .96} ${y} Z`, i % 2 ? dark(col, .14) : col, { ow: o.ow ?? 3, dx: 1.8, dy: 1.4, w: 1.1, in: g => { if (l > 11) line(g, `M${x + w * .4} ${y + 2} Q${x + m + w * .42} ${y + l * .4} ${x + e + w * .36} ${y + l * .74}`, dark(col, .4), 1.1); } });
    }
  }
  /* A torn cloak from the shoulders. o: x, y, len, w0, w1, back, fly, amp, holes, lining */
  function shroud(c, p, col, o = {}) {
    const x = o.x ?? -4, y = o.y ?? -46, len = o.len ?? 40, w0 = o.w0 ?? 9, w1 = o.w1 ?? 15, bk = o.back ?? 9, fly = o.fly ?? 12, amp = o.amp ?? 5, W = p.anim === 'walk' ? 1 : p.ko ? .4 : .12 + Math.abs(p.lag || 0) * 1.4, n = 6, L = [], Q = [];
    for (let i = 0; i <= n; i++) { const v = i / n, cx = x - bk * v - W * fly * v * v + wave(p, v) * amp * v, cy = y + len * v - W * (o.lift ?? 5) * v * v, w = lerp(w0, w1, Math.pow(v, .8)), a = (bk + W * fly * 2 * v) / len * .7; L.push([cx - w * cos(a), cy - w * sin(a) * .5]); Q.push([cx + w * cos(a), cy + w * sin(a) * .5]); }
    const run = (d, q) => { for (let i = 1; i < q.length - 1; i++) d.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2); d.lineTo(...q[q.length - 1]); }, shape = (dx, k) => { const d = new Path2D(), l = L[n], r = Q[n]; d.moveTo(...L[0]); run(d, L); const m = o.tears ?? 5; for (let i = 0; i < m; i++) { const a = (i + .5) / m, b = (i + 1) / m; d.lineTo(lerp(l[0], r[0], a) + dx + odd(i) * 3 - 2, lerp(l[1], r[1], a) + (4 + odd(i + 5) * 9) * k); d.lineTo(lerp(l[0], r[0], b) + dx, lerp(l[1], r[1], b) - (i < m - 1 ? 3 + odd(i + 9) * 6 : 0) * k); } const e = Q.map(z => [z[0] + dx, z[1]]).reverse(); run(d, e); d.closePath(); return d; };
    if (o.lining) piece(c, shape(5, .7), o.lining, { dx: 1.6, dy: 0, s: .3, l: 0 }); piece(c, shape(0, 1), col, { dx: 5, dy: 2, w: 1.8, in: g => { for (const u of [.3, .55, .8]) { const d = new Path2D(); for (let i = 2; i <= n; i++) { const f = u + wave(p, i / n) * .05, a = [lerp(L[i][0], Q[i][0], f), lerp(L[i][1], Q[i][1], f)]; if (i === 2) d.moveTo(...a); else d.lineTo(...a); } line(g, d, dark(col, .4), 1.8); } } });
  }
  /* A collar or a mane: tufts along a line of points */
  function pelt(c, pts, L, col, o = {}) {
    const n = o.n ?? 8, path = t => { const f = t * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), k = f - i; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k), Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0])]; }, d = new Path2D(), side = o.side ?? 1, lay = o.lay ?? .5; d.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < n; i++) { const [x, y, r] = path((i + .5) / n), l = L * (.72 + odd(i + (o.seed || 2)) * .56), [bx, by, br] = path((i + 1) / n), a = r + PI / 2 * side - lay * side; d.lineTo(x + cos(a) * l, y + sin(a) * l); d.lineTo(bx + cos(br + PI / 2 * side) * L * .22, by + sin(br + PI / 2 * side) * L * .22); }
    const q = [...pts].reverse(); for (const [x, y] of q) { const b = (o.body ?? 4) * side; d.lineTo(x, y - b); } d.closePath(); piece(c, d, col, { ow: o.ow ?? 3, dx: 2, dy: 2.4, w: 1.2 });
  }
  /* Rings of mail, for the inside of a piece */
  const rings = (g, x0, y0, x1, y1, col = '#4d5259', s = 3.4) => { const d = new Path2D(); for (let y = y0, r = 0; y < y1; y += s * .82, r++) for (let x = x0 + (r % 2 ? s * .5 : 0); x < x1; x += s) { d.moveTo(x + s * .42, y); d.arc(x, y, s * .42, 0, PI); } line(g, d, dark(col, .45), 1); };
  const bolts = (c, list, col = STEEL, r = 1.5) => { for (const [x, y] of list) { dot(c, x, y, r + .9, INK); dot(c, x - .3, y - .4, r * .72, A.wear(col)); } };
  /* An old wound */
  const scar = (c, d, skin) => { line(c, d, dark(skin, .5), 2); c.save(); c.translate(.5, .7); line(c, d, light(skin, .3), .8); c.restore(); };
  const belt = (c, y, w, col = '#3c2a1e', buckle = BRASS, x = 0) => { slab(c, x - w, y, w * 2, 5, col, 1.4, { ow: 2.6, dx: 0, dy: 1.6, w: .9 }); if (buckle) slab(c, x + 1, y - 1, 6.4, 7, buckle, 1.2, { ow: 2.2, dx: 1.2, dy: 1.2, w: .9, in: g => fill(g, A.box(x + 2.8, y + .8, 2.8, 3.4), INK) }); };

  /* ---- Iron with a past ---- */
  const nick = (c, list) => { for (const [x, y, s = 1] of list) fill(c, `M${x} ${y} l${-2.6 * s} ${-1.4 * s} l${.6 * s} ${2.8 * s} Z`, INK); }, stain = (g, x, y, rx, ry, col = RUST, a = .55) => { g.save(); g.globalAlpha = a; fill(g, oval(x, y, rx, ry, .4), col); g.restore(); };
  const wrap = (c, y0, y1, w = 2.6, col = '#3a281c') => { for (let y = y0; y < y1; y += 3) line(c, `M${-w} ${y + 1.2} L${w} ${y - .6}`, col, 1.5); };
  /* a butcher's blade that has met bone */
  const cleaver = (c, o = {}) => at(c, 0, 0, 0, g => { rod(g, 0, 8, 0, -6, WOOD, 3.4, { ow: 3.2 }); wrap(g, -3, 7, 1.8); piece(g, 'M-2.6 -7 C-4 -16 -4.6 -26 -7.4 -36 L-10 -42 C-2 -42 5 -40 10 -34 L6.8 -31.6 L8.8 -26 L5.6 -23.6 L7 -17 L4 -14.6 L4.6 -7 Z', o.steel || STEEL, { ow: 3.4, dx: 2.6, dy: .4, w: 1.2, s: .34, in: q => { stain(q, 0, -13, 3.4, 6); stain(q, -3, -35, 3, 6, RUST, .4); line(q, 'M9 -34 C8 -25 6 -16 5 -8', light(STEEL, .7), 1.5); } }); slab(g, -5.6, -9.4, 11.6, 3.6, '#4a3324', 1, { ow: 2.4, dx: 1, dy: 1.2 }); }, o.s || 1);
  /* o.twin: a second edge on the other side */
  const axe = (c, o = {}) => at(c, 0, 0, 0, g => { rod(g, 0, 18, 0, -36, WOOD, 4, { ow: 3.4 }); wrap(g, -4, 14, 2); const B = 'M1 -37 L9 -43 C16 -45 22 -43 25 -38 L22.6 -33 L25.4 -29.6 L22 -25 L22.8 -19 C20 -14 17 -12 14 -11 C12 -16 7 -20 1 -21 Z', e = { ow: 3.6, dx: 2.8, dy: 1.8, w: 1.3, in: q => { stain(q, 6, -28, 6, 7); line(q, 'M20 -41 C22 -33 21 -22 16 -14', light(o.steel || IRON, .6), 1.8); } }; piece(g, B, o.steel || IRON, e); if (o.twin) { g.save(); g.scale(-1, 1); piece(g, B, o.steel || IRON, { ...e, dx: -2 }); g.restore(); } else spike(g, -2, -29, -PI / 2, 12, 4, o.steel || IRON); slab(g, -3.4, -39, 6.8, 20, '#4a3324', 1.4, { ow: 2.6, dx: 1.6, dy: 1 }); bolts(g, [[0, -35], [0, -23]]); spike(g, 0, -39, 0, 9, 2.8, o.steel || IRON); }, o.s || 1);
  /* a sword out of a grave */
  const oldSword = (c, o = {}) => { const L = o.len ?? 36, w = o.w ?? 3.2; rod(c, 0, 8, 0, -3, '#3c2a1e', 3.2, { ow: 3 }); disc(c, 0, 10, 2.6, 2.6, IRON, { ow: 2.4, dx: 1, dy: 1, w: .8 }); piece(c, `M${-w} -5 L${-w} ${-L * .4} L${-w * .5} ${-L * .44} L${-w} ${-L * .5} L${-w * .9} ${-L} L${w * .3} ${-L - 8} L${w} ${-L * .8} L${w * .4} ${-L * .76} L${w} ${-L * .7} L${w} -5 Z`, o.steel || STEEL, { ow: 3, dx: w * .9, dy: 0, w: 1, in: g => { stain(g, 0, -L * .3, w, 6); stain(g, 0, -L * .8, w, 4, RUST, .4); } }); piece(c, 'M-8 -8.6 L8 -7.4 L7.4 -3.6 L-7.4 -4.4 Z', o.guard || '#5a5048', { ow: 2.8, dx: 1, dy: 1.4, w: 1 }); };
  const spear = (c, o = {}) => { const L = o.len ?? 46; rod(c, 0, 20, 0, -L, WOOD, o.w ?? 3.6, { ow: 3.2 }); piece(c, `M-4.4 ${-L} L-5.4 ${-L - 5} L-1.6 ${-L - 6} L0 ${-L - 19} L2.6 ${-L - 6} L5.6 ${-L - 4} L4.2 ${-L} Z`, o.steel || STEEL, { ow: 3, dx: 1.8, dy: .4, w: 1 }); for (let i = 0; i < 3; i++) line(c, `M-2.4 ${-L + 4 + i * 2.4} L2.4 ${-L + 2.6 + i * 2.4}`, '#b9a98a', 1.4); };
  const mace = (c, o = {}) => at(c, 0, 0, 0, g => { rod(g, 0, 14, 0, -26, '#4a3a30', 4, { ow: 3.4 }); wrap(g, -2, 12, 2); for (const a of [0, 1.05, 2.1, 3.14, 4.2, 5.2]) at(g, 0, -33, a, q => piece(q, 'M-3 -8 L-.4 -17 L3 -8 Z', STEEL, { ow: 2.6, dx: 1.2, dy: 0, w: 1 })); disc(g, 0, -33, 9.4, 9.4, '#565b63', { dx: 3, dy: 3 }); bolts(g, [[-3.6, -36], [3.4, -36], [0, -30]]); }, o.s || 1);

  /* ---- A plate over the shoulder, on top of the arm. o.spikes, o.skull, o.trim, o.lames ---- */
  function pauldron(c, x, y, col, s = 1, o = {}) {
    at(c, x, y, o.r || 0, g => {
      for (let i = o.lames ?? 1; i > 0; i--) piece(g, `M-11 ${i * 3.4} C-10 ${8 + i * 4.2} 7 ${8.6 + i * 4} 10 ${i * 3.4} L9 ${i * 2} L-11 ${i * 2} Z`, dark(col, .14), { ow: 3, dx: 2, dy: 1.6, w: 1.1 }); for (const [sx, sy, r, l] of o.spikes || []) spike(g, sx, sy, r, l || 11, 3.2, o.iron || STEEL);
      piece(g, 'M-13.4 7 C-16 -5 -9 -12.6 0 -12.6 C9.6 -12.6 14 -5.4 12 6 C5 9.4 -6 10.4 -13.4 7 Z', col, { ow: 3.6, dx: 3.8, dy: 3.8, w: 1.5, in: q => { stain(q, -6, 3, 6, 4, RUST, .35); line(q, 'M-15 1 C-7 -3 5 -3.4 14 0', dark(col, .4), 1.4); } }); if (o.trim) line(g, 'M-12.8 5.6 C-6 9 5 8.2 11.4 4.8', o.trim, 2); bolts(g, [[-9.6, 3.4], [8.4, 2.4]]); if (o.skull) skull(g, 0, -3, .74, 0, { crack: true });
    }, s);
  }

  /* ---- Fire that is alive: a low, a tall and a middle tongue, and hotter fire inside. h: height; k: 0..1 running time; cols: outside, middle, heart ---- */
  const FIRE = ['#b5300f', '#ff7d1e', '#ffdc84'];
  function flame(c, x, y, h, k, cols = FIRE, lean = 0) {
    const t = k * TAU; for (const [i, s] of [[0, 1], [1, .68], [2, .4]]) {
      const H = h * s, w = H * (i === 2 ? .3 : .37), q = t + i * 1.3, l = lean * s, a = H * (.6 + sin(q + 1) * .13), b = H * (1 + sin(t * 2 + i) * .09), d = H * (.7 + sin(q + 3.4) * .13), s1 = sin(q + .6) * w * .2 + l * .4, s2 = sin(t * 2 + i * .8) * w * .26 + l, s3 = sin(q + 2.2) * w * .2 + l * .5, yb = y + (i ? -h * .02 * i : 0), X = v => x + v * w, Y = v => yb - v * H; c.fillStyle = cols[i]; c.beginPath(); c.moveTo(X(-.86), Y(.12));
      if (i < 2) { c.bezierCurveTo(X(-1.14), Y(.34), X(-.72) + s1, Y(.4), X(-.84) + s1, yb - a); c.bezierCurveTo(X(-.5), Y(.52), X(-.42), Y(.46), X(-.36), Y(.52)); } else c.bezierCurveTo(X(-1.1), Y(.36), X(-.7), Y(.5), X(-.36), Y(.6));
      c.bezierCurveTo(X(-.3), Y(.72), X(-.22) + s2, Y(.84), x + s2, yb - b); c.bezierCurveTo(X(.06) + s2 * .6, Y(.82), X(.42), Y(.7), X(.36), Y(.5));
      if (i < 2) { c.bezierCurveTo(X(.5), Y(.5), X(.56), Y(.56), X(.84) + s3, yb - d); c.bezierCurveTo(X(.78) + s3 * .5, Y(.42), X(1.12), Y(.32), X(.86), Y(.12)); } else c.bezierCurveTo(X(.8), Y(.44), X(1.06), Y(.32), X(.86), Y(.12)); c.bezierCurveTo(X(.6), Y(-.09), X(-.6), Y(-.09), X(-.86), Y(.12)); c.fill();
    }
  }
  /* A crack with heat in it */
  const crack = (c, d, w = 2, col = '#ff7a1f', core = '#ffe08a') => { line(c, d, '#4a1208', w + 2, 'round', true); line(c, d, col, w, 'round', true); line(c, d, core, w * .38, 'round', true); };
  /* A little lantern of iron */
  const lamp = (c, x, y, s = 1, col = '#ffb347') => at(c, x, y, 0, g => { line(g, 'M-3 -7 Q0 -12 3 -7', INK, 3); line(g, 'M-3 -7 Q0 -12 3 -7', IRON, 1.4); slab(g, -4.4, -7, 8.8, 3, IRON, 1, { ow: 2.6, dx: 1, dy: .6, w: .8 }); piece(g, 'M-3.8 -4 L3.8 -4 L4.4 5 L-4.4 5 Z', col, { ow: 2.6, raw: true, s: .1, l: .5, dx: 1, dy: 1, w: 1 }); line(g, 'M0 -4 L0 5', INK, 1); slab(g, -5, 4.6, 10, 2.8, IRON, 1, { ow: 2.6, dx: 1, dy: .6, w: .8 }); }, s);

  LS.grim = { FIRE, flame, crack, lamp, IRON, STEEL, RUST, WOOD, HIDE, BONE, BRASS, BLOOD, PITCH, MAW, odd, glare, gaze, maw, skull, tooth, trophies, spike, chain, rags, shroud, pelt, rings, bolts, scar, belt, nick, stain, wrap, cleaver, axe, oldSword, spear, mace, pauldron };
})();
