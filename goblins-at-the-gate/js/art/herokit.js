/* What heroes are made of: faces with real eyes, cloth and hair that trail behind the body, plate armour and fine blades.
   A hero has three looks: 0 for a beginner, 1 for a veteran, 2 for a legend. t picks one of them. */
(function () {
  'use strict';
  const { TAU, lerp, clamp } = LS.util, A = LS.paint, { INK, P, piece, fill, line, disc, dot, slab, tube, rod, oval, box, dark, light, at, halo } = A, sin = Math.sin, cos = Math.cos;
  const T = (t, ...v) => v[Math.min(t, v.length - 1)];
  const GOLD = '#f5c63a', STEEL = '#c3ced8', IRON = '#8f9caa', SKIN = { fair: '#f8cda4', rosy: '#f3bd94', tan: '#dfa06e', brown: '#b0754a', deep: '#84502f' };

  /* A wave that runs down cloth and hair, from the shoulder (v = 0) to the tip (v = 1) */
  const wave = (p, v) => p.anim === 'walk' ? sin(p.k * TAU * 2 - v * 2.6) : p.anim === 'idle' ? sin(p.k * TAU - v * 2.2) * .55 : p.anim === 'fidget' ? sin(p.k * TAU * 2 - v * 2.2) * .45 : p.ko ? .4 : sin(p.k * TAU * 2 - v * 2.4) * .3 * sin(p.k * Math.PI) + (p.lag || 0) * v * 7;
  /* How far the wind of the movement blows it back */
  const wind = p => p.anim === 'walk' ? 1 : p.anim === 'idle' || p.anim === 'fidget' ? .1 : p.ko ? .7 : .1 + sin(p.k * Math.PI) * .42;
  /* A soft line through points */
  const flow = (d, pts, start = true) => { if (start) d.moveTo(pts[0][0], pts[0][1]); else d.lineTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) d.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); const q = pts[pts.length - 1]; d.lineTo(q[0], q[1]); return d; };

  /* A cape from the shoulders. o: x, y, len, w0, w1 (half widths), back, amp, fly, lift, lining, trim, hem (leaf, rag, feather), mark(c) */
  function cape(c, p, col, o = {}) {
    const x = o.x ?? -5, y = o.y ?? -61, len = o.len ?? 52, w0 = o.w0 ?? 9, w1 = o.w1 ?? 17, back = o.back ?? 13, amp = o.amp ?? 5, fly = o.fly ?? 17, up = o.lift ?? 9, W = wind(p), n = 7, L = [], R = [];
    for (let i = 0; i <= n; i++) { const v = i / n, cx = x - back * v - W * fly * v * v + wave(p, v) * amp * v, cy = y + len * v - W * up * v * v, w = lerp(w0, w1, Math.pow(v, .75)), a = (back + W * fly * 2 * v) / len * .7; L.push([cx - w * cos(a), cy - w * sin(a) * .5]); R.push([cx + w * cos(a), cy + w * sin(a) * .5]); }
    const hem = (d, l, r, k) => { const m = o.hem === 'leaf' ? 5 : o.hem === 'rag' ? 6 : o.hem === 'feather' ? 6 : 4, dip = o.hem ? 7 : 3.4; for (let i = 0; i < m; i++) { const a = i / m, b = (i + 1) / m, xa = lerp(l[0], r[0], a), ya = lerp(l[1], r[1], a), xb = lerp(l[0], r[0], b), yb = lerp(l[1], r[1], b), xm = (xa + xb) / 2, ym = (ya + yb) / 2, q = dip * k * (o.hem === 'rag' ? .5 + (i * 37 % 10) / 10 : 1); if (o.hem === 'leaf' || o.hem === 'rag') { d.lineTo(xm - 1, ym + q); d.lineTo(xb, yb - (i < m - 1 ? 2.4 : 0)); } else d.quadraticCurveTo(xm, ym + q * 1.5, xb, yb); } };
    const shape = (dx, k) => { const d = flow(new Path2D(), L); hem(d, L[n], [R[n][0] + dx, R[n][1]], k); flow(d, R.map(q => [q[0] + dx, q[1]]).reverse(), false); d.closePath(); return d; };
    if (o.lining) piece(c, shape(6.5, .7), o.lining, { dx: 2, dy: 0, s: .22, l: 0 });
    piece(c, shape(0, 1), col, { dx: 6, dy: 2.4, w: 2.4, in: g => { for (const [u, v0] of [[.3, .22], [.56, .34], [.8, .5]]) { const pts = []; for (let i = Math.round(v0 * n); i <= n; i++) pts.push([lerp(L[i][0], R[i][0], u + wave(p, i / n) * .05), lerp(L[i][1], R[i][1], u)]); line(g, flow(new Path2D(), [...pts, [pts[pts.length - 1][0], pts[pts.length - 1][1] + 8]]), dark(col, .36), 2.2); } if (o.trim) { const d = new Path2D(); d.moveTo(L[n][0] - 3, L[n][1] - 4.4); d.quadraticCurveTo((L[n][0] + R[n][0]) / 2, (L[n][1] + R[n][1]) / 2 - 1.6, R[n][0] + 3, R[n][1] - 4.4); line(g, d, dark(o.trim, .4), 5.4, 'butt'); line(g, d, o.trim, 3.2, 'butt'); } if (o.mark) { const i = 4; g.save(); g.translate((L[i][0] + R[i][0]) / 2, (L[i][1] + R[i][1]) / 2); g.rotate(.18); o.mark(g); g.restore(); } } });
  }

  /* The middle line of anything thin that trails: hair, ribbons, braids. a: direction (0 = straight down, minus = to the back) */
  function chain(p, x, y, L, o = {}) { const n = o.n ?? 8, a0 = o.a ?? -.45, curl = o.curl ?? -.25, amp = (o.amp ?? 1) * .3, W = wind(p) * (o.fly ?? .55), out = [[x, y, a0]]; for (let i = 1; i <= n; i++) { const v = i / n, a = a0 + curl * v - W * v + wave(p, v + (o.ph || 0)) * amp * (.3 + v); x += sin(a) * L / n; y += cos(a) * L / n; out.push([x, y, a]); } return out; }
  /* A tapering lock of hair */
  function lock(c, p, x, y, L, w, col, o = {}) { const q = chain(p, x, y, L, o), n = q.length - 1, l = [], r = []; q.forEach(([x, y, a], i) => { const k = w * (o.even ? 1 : Math.pow(1 - i / n, .62)) * (i ? 1 : .8); l.push([x - cos(a) * k, y + sin(a) * k]); r.push([x + cos(a) * k, y - sin(a) * k]); }); const d = flow(new Path2D(), l); if (o.fork) { const [ex, ey, ea] = q[n]; d.lineTo(l[n][0] + sin(ea) * 7, l[n][1] + cos(ea) * 7); d.lineTo(ex, ey); d.lineTo(r[n][0] + sin(ea) * 7, r[n][1] + cos(ea) * 7); } flow(d, r.reverse(), false); d.closePath(); piece(c, d, col, { ow: o.ow ?? 3.6, dx: w * .45, dy: 1.4, w: 1.6 }); if (o.line !== 0) line(c, flow(new Path2D(), q.slice(1, -1)), dark(col, .3), 1.5); return q; }
  function braid(c, p, x, y, L, w, col, o = {}) { const n = Math.max(3, Math.round(L / (w * 1.32))), q = chain(p, x, y, L, { n, ...o }); q.forEach(([x, y, a], i) => { if (i < q.length - 1) { const r = w * (1 - i / n * .42); at(c, x, y, -a, g => piece(g, i % 2 ? `M${-r} ${-r * .5} C${-r * .3} ${-r * 1.2} ${r * .8} ${-r} ${r * 1.02} ${-r * .1} C${r} ${r * .8} ${r * .2} ${r * 1.1} ${-r * .3} ${r * .7} C${-r * .9} ${r * .4} ${-r * 1.1} 0 ${-r} ${-r * .5} Z` : `M${r} ${-r * .5} C${r * .3} ${-r * 1.2} ${-r * .8} ${-r} ${-r * 1.02} ${-r * .1} C${-r} ${r * .8} ${-r * .2} ${r * 1.1} ${r * .3} ${r * .7} C${r * .9} ${r * .4} ${r * 1.1} 0 ${r} ${-r * .5} Z`, col, { ow: 2.8, dx: 1.6, dy: 1.8, w: 1.3 })); } }); const [ex, ey, ea] = q[q.length - 1], e = w * .72; at(c, ex, ey, -ea, g => { piece(g, `M${-e} -1 C${-e * 1.5} 6 ${-e * .4} 10 0 14 C${e * .4} 10 ${e * 1.5} 6 ${e} -1 Z`, col, { ow: 3, dx: 1.4, dy: 1 }); slab(g, -e * 1.1, -4, e * 2.2, 5, o.tie || GOLD, 1.6, { ow: 2.8, dx: 1, dy: 1 }); }); return q; }

  /* A grown-up face, three quarters to the right. o: skin, eye, brow, browCol, browW, jaw 0..1, lash, lips, mouth, ear, cheek, glow, mask */
  function mug(c, p, o = {}) {
    const sk = o.skin || SKIN.fair, ink = dark(sk, .5), j = o.jaw ?? .5, w = 14 + j, ch = 14 + j * 1.6, y = o.y ?? -.4;
    piece(c, `M${-w} -3 C${-w} -14 -7 -17.4 1 -17.4 C10 -17.4 ${w + .8} -11 ${w + .8} -3 C${w + .8} 3 ${12 + j * 1.6} ${8 + j} 8.6 ${ch - 1.4} C5 ${ch + 1.2} .4 ${ch + 1} -4 ${ch - 2} C-10 ${9 + j * 2} ${-w} 5 ${-w} -3 Z`, sk, { dx: 3.6, dy: 3.2 });
    if (o.ear !== 0) piece(c, o.ear === 'elf' ? 'M-5 -2 C-10 -7 -17 -12 -21 -12 C-19 -4 -13 5 -6 6 Z' : 'M-5.4 -2.4 C-10 -7 -13 2.6 -6.6 6 Z', dark(sk, .04), { ow: 2.6, ink, s: .22, l: .3, dx: 1, dy: 1, w: 1 });
    if (o.cheek !== 0) { c.fillStyle = 'rgba(226,84,60,.26)'; c.beginPath(); c.ellipse(-1.4, y + 7, 3.8, 2.5, 0, 0, TAU); c.ellipse(13, y + 6.6, 2.2, 2.3, 0, 0, TAU); c.fill(); }
    const eye = (x, s) => {
      if (p.ko) { line(c, `M${x - 2.8} ${y - 2.8} L${x + 2.8} ${y + 2.8} M${x + 2.8} ${y - 2.8} L${x - 2.8} ${y + 2.8}`, INK, 2.2); return; } if (p.blink || o.shut) { line(c, `M${x - 3.6 * s} ${y + .4} Q${x} ${y + 3.2} ${x + 3.6 * s} ${y + .2}`, INK, 2); return; }
      fill(c, `M${x - 3.7 * s} ${y + .7} C${x - 2.7 * s} ${y - 3.7 * s} ${x + 2.5 * s} ${y - 3.9 * s} ${x + 3.7 * s} ${y - .1} C${x + 2.5 * s} ${y + 3.1 * s} ${x - 2.4 * s} ${y + 3.3 * s} ${x - 3.7 * s} ${y + .7} Z`, o.white || '#fffdf4'); c.fillStyle = o.eye || '#6b4426'; c.beginPath(); c.ellipse(x + 1 * s, y - .2, 2.3 * s, 2.9 * s, 0, 0, TAU); c.fill(); c.fillStyle = '#1a0d06'; c.beginPath(); c.ellipse(x + 1.2 * s, y - .1, 1.3 * s, 1.9 * s, 0, 0, TAU); c.fill(); dot(c, x + .3 * s, y - 1.4, .95 * s, '#fff');
      line(c, `M${x - 4 * s} ${y + .5} C${x - 2.8 * s} ${y - 4.2 * s} ${x + 2.7 * s} ${y - 4.4 * s} ${x + 4 * s} ${y - .5}`, INK, o.lash ? 2.3 : 1.7); if (o.lash) line(c, x < 6 ? `M${x - 3.8 * s} ${y + .2} l-2 -1.5` : `M${x + 3.8 * s} ${y - .6} l1.5 -1.4`, INK, 1.5);
    };
    eye(2.4, 1); eye(10.8, .84);
    if (o.brow !== null) { const b = (o.brow ?? .8) + (p.open > .5 ? .8 : 0), bw = o.browW ?? 2.3, bc = o.browCol || INK; line(c, `M-2.4 ${y - 5.4 - b * .5} Q1.8 ${y - 7.7} 5.6 ${y - 5.8 + b}`, bc, bw); line(c, `M8.6 ${y - 5.6 + b} Q11.4 ${y - 7.2} 14.2 ${y - 4.9 - b * .3}`, bc, bw); }
    if (o.nose !== 0) { line(c, `M8 ${y + .8} C10.6 ${y + 3.6} 11 ${y + 5.8} 8.8 ${y + 6.8} C7.9 ${y + 7.1} 7 ${y + 6.9} 6.5 ${y + 6.4}`, ink, 1.5); c.fillStyle = 'rgba(255,255,240,.32)'; c.beginPath(); c.ellipse(8, y + 3.6, 1, 2, -.2, 0, TAU); c.fill(); }
    const m = p.open > .45 ? 'shout' : o.mouth || 'smile', my = y + 10.4;
    if (m !== 'none') { if (o.lips && m !== 'shout') { fill(c, `M4 ${my} C5.6 ${my - 1.8} 7 ${my - 1.4} 7.8 ${my - 1} C8.8 ${my - 1.6} 10 ${my - 1.4} 11.2 ${my - .4} C9.6 ${my + 2.4} 5.8 ${my + 2.4} 4 ${my} Z`, o.lips); } if (m === 'smile') line(c, `M3.6 ${my - .3} Q7.4 ${my + 2.4} 11.6 ${my - .8}`, INK, 1.5); else if (m === 'smirk') line(c, `M4.4 ${my + .6} Q8 ${my + 1.4} 12 ${my - 1.6}`, INK, 1.6); else if (m === 'grim') line(c, `M4 ${my + .6} Q7.4 ${my - .6} 11 ${my + .4}`, INK, 1.6); else if (m === 'grin') piece(c, `M2.8 ${my - 1.4} Q7.4 ${my + .4} 12.6 ${my - 1.9} Q11.4 ${my + 3.8} 7 ${my + 3.6} Q3.6 ${my + 3} 2.8 ${my - 1.4} Z`, '#fffdf2', { ow: 1.9, s: 0, l: 0 }); else if (m === 'shout') { piece(c, oval(7.6, my + .8, 3.8, 4), '#7c1f1c', { ow: 1.9, s: 0, l: 0 }); fill(c, oval(7.8, my + 2.8, 2.3, 1.6), '#e2685a'); } }
  }

  /* Shoulder plate around the joint. o.lames: strips below it, o.trim, o.gem, o.wing */
  function plate(c, s, col, o = {}) {
    c.save(); c.scale(s, s); if (o.lames) for (let i = o.lames; i > 0; i--) piece(c, `M-11.6 ${2 + i * 4} C-10 ${8 + i * 4.4} 6 ${8 + i * 4.4} 9.6 ${2 + i * 4} L10 ${i * 3} L-12 ${i * 3} Z`, dark(col, .06), { ow: 3.4, dx: 2, dy: 2 });
    piece(c, 'M-13 6 C-15.6 -7 -7 -13 1 -13 C10.4 -13 14.4 -5 12 6 C5 10 -6 10 -13 6 Z', col, { ow: 3.8, dx: 4, dy: 4, in: g => { if (s > 1.05 && !o.gem) { line(g, 'M-1 -14 C1 -7 1.6 0 1 8', dark(col, .3), 1.8); line(g, 'M1 -13 C3 -7 3.6 0 3 7', light(col, .4), 1.2); } if (s > 1) line(g, 'M-14 -.6 C-7 -5 6 -5 14 -.6', dark(col, .24), 1.5); } }); if (o.trim) { line(c, 'M-12.4 4.6 C-6 9 5 9 11.6 4.6', INK, 5.2, 'butt'); line(c, 'M-12.4 4.6 C-6 9 5 9 11.6 4.6', o.trim, 2.8, 'butt'); line(c, 'M-11 -2 C-8 -8.4 -2 -10.6 3 -10', light(col, .7), 1.8);  if (s > 1) for (const [x, y] of [[-9.4, 5.6], [-.6, 8], [8.6, 5.6]]) disc(c, x, y, 1.5, 1.5, light(o.trim, .5), { ow: 1.4, s: 0, l: 0 }); }
    if (o.gem) disc(c, -.6, -2.4, 3.6, 3.6, o.gem, { ow: 2.6, dx: 1.2, dy: 1.2, l: .7 }); if (o.wing) for (let i = 0; i < 3; i++) at(c, -6 + i * 1.6, -7 + i * 2, -1.15 - i * .26, g => piece(g, `M-3 0 C-4 -9 -2 ${-17 + i * 2.4} 1 ${-22 + i * 3} C4 -14 4 -6 3 0 Z`, o.wing, { ow: 3, dx: 1.6, dy: 1 })); if (o.spike) at(c, -4, -9, -.4, g => piece(g, 'M-4 3 L0 -13 L4 3 Z', o.spike, { ow: 3, dx: 2, dy: 0 })); c.restore();
  }
  /* Tall boots with a cuff */
  const boots = (col, cuff) => (g, b, far) => { const q = far ? dark(col, .16) : col; piece(g, 'M-6.4 -10 L5.4 -10 C5.8 -5 13 -4.6 13.8 1.8 L13.8 4.8 L-6.6 4.8 Z', q, { dx: 2.8, dy: 2, w: 1.6 }); if (cuff) slab(g, -7.6, -13.4, 14.4, 5.4, far ? dark(cuff, .16) : cuff, 2, { ow: 3, dx: 1.6, dy: 1.6, w: 1.2 }); line(g, 'M-5.6 3.2 L13 3.2', dark(q, .42), 1.8, 'butt'); };
  const sabaton = (col, trim) => (g, b, far) => { const q = far ? dark(col, .16) : col; piece(g, 'M-6 -10 L5.4 -10 C6.4 -5 13 -5 15 2.6 L14.6 4.8 L-6.4 4.8 Z', q, { dx: 2.8, dy: 2, w: 1.6, in: h => line(h, 'M4 -6 L9 4 M8 -4 L12.6 4', dark(q, .36), 1.6) }); if (trim) slab(g, -7.4, -13, 14.2, 4.8, far ? dark(trim, .16) : trim, 2, { ow: 3, dx: 1.4, dy: 1.4, w: 1.2 }); };
  /* A blade. o: len, w, steel, guard, grip, gem, rune, wings */
  function blade(c, o = {}) {
    const L = o.len ?? 40, w = o.w ?? 4.4, st = o.steel || '#e4ebf1', gd = o.guard || GOLD; rod(c, 0, 9, 0, -3, o.grip || '#5a3318', 4, { ow: 3.6 }); line(c, 'M-2 6 L2 4.4 M-2 2.4 L2 .8', dark(o.grip || '#5a3318', .4), 1.3); disc(c, 0, 12, 3.6, 3.6, gd, { ow: 3, dx: 1.2, dy: 1.2, w: 1 });
    piece(c, `M${-w} -6 L${-w * 1.06} ${-L + 2} L0 ${-L - 11} L${w * 1.06} ${-L + 2} L${w} -6 Z`, st, { ow: 3.8, dx: w, dy: 0, s: .24, w: 1.4 }); line(c, `M0 -9 L0 ${-L + 4}`, o.rune || dark(st, .22), o.rune ? 2.4 : 1.8); if (o.rune) for (let i = 0; i < 4; i++) line(c, `M-1.8 ${-14 - i * (L - 18) / 4} l3.6 -3`, light(o.rune, .5), 1.6);
    if (o.wings) for (const m of [1, -1]) { c.save(); c.scale(m, 1); piece(c, 'M1 -5 C7 -4 13 -7 17 -14 C17 -6 13 0 2 0 Z', gd, { ow: 3.2, dx: 1.6, dy: 1.6 }); c.restore(); } else slab(c, -10, -8.6, 20, 5.4, gd, 2.4, { ow: 3.2, dx: 1.2, dy: 1.8 }); if (o.gem) disc(c, 0, -5, 3, 3, o.gem, { ow: 2.4, dx: 1, dy: 1, l: .8 });
  }
  /* Light along a blade, for the layer without outlines. a: the hand, as the rig hands it over */
  function shine(c, a, from, to, col, w = 9, k = 1) { const x = sin(a[6]), y = cos(a[6]), d = `M${a[4] + x * from} ${a[5] + y * from} L${a[4] + x * to} ${a[5] + y * to}`; for (const [m, q] of [[2.6, .1], [1.8, .14], [1, .2]]) { c.globalAlpha = q * k; line(c, d, col, w * m); } c.globalAlpha = 1; }
  const leafD = 'M0 -9 C-3 -8 -3 -5 -6 -5 C-5 -2 -7 0 -8.4 1 C-5 2 -5 5 -5.4 7.4 C-3 6 -1.4 7 0 9.4 C1.4 7 3 6 5.4 7.4 C5 5 5 2 8.4 1 C7 0 5 -2 6 -5 C3 -5 3 -8 0 -9 Z';
  const oak = (c, x, y, s, col = '#5f9a3c', vein = '#cfe08a', r = 0) => at(c, x, y, r, g => { piece(g, leafD, col, { ow: 2.6, dx: 1.6, dy: 1.6 }); line(g, 'M0 -6 L0 11 M0 0 L-3.6 -2 M0 0 L3.6 -2 M0 4 L-2.6 2.6 M0 4 L2.6 2.6', vein, 1.2); }, s);
  const star = (c, x, y, s, col, r = 0) => at(c, x, y, r, g => fill(g, 'M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2 Z', col), s);
  /* A flame that flickers with phase q */
  const fire = (c, x, y, s, q, col = '#ff8a1f', hot = '#ffe45a', o = {}) => at(c, x, y, o.r || 0, g => { const a = sin(q) * 2.6, b = cos(q * 2) * 2; piece(g, `M-7 0 C-11 -8 -5 -12 ${-4 + a} -19 C${-1 + a} -15 ${a} -18 ${1 + a} ${-28 + b} C${6 + a} -18 10 -12 7 0 C4 4 -4 4 -7 0 Z`, col, { ow: o.ow ?? 2.8, s: 0, l: 0 }); fill(g, `M-3.6 1 C-6 -5 -2 -7 ${-1 + a * .6} -15 C${3 + a * .5} -8 6 -6 3.6 1 Z`, hot); }, s);
  const neck = (c, skin, x = 0) => piece(c, `M${x - 5.6} -68 L${x + 6} -68 L${x + 7} -58 L${x - 7} -58 Z`, dark(skin, .1), { ow: 3, dx: 2, dy: 0 });
  const strap = (c, d, col = '#5a3318', w = 4) => { tube(c, d, col, w, { ow: 3 }); };
  const buckle = (c, y, w, col = '#5a3318', o = {}) => { slab(c, -w, y, w * 2 + 1, 6, col, 2, { ow: 3, dx: 1, dy: 1.8, w: 1.2 }); slab(c, (o.x ?? 1.6) - 4.4, y - 1.4, 8.8, 8.8, o.metal || GOLD, 2, { ow: 2.8, dx: 1.6, dy: 1.6, w: 1.2 }); if (o.gem) disc(c, o.x ?? 1.6, y + 3, 2.2, 2.2, o.gem, { ow: 0, l: .6, dx: .6, dy: .6, w: .8 }); };

  /* The body most heroes share: taller and leaner than a soldier */
  const BODY = { unit: .56, box: { x: -104, y: -150, w: 224, h: 176 }, step: 38, stride: 18, lift: 12, bounce: 5.6, swag: 1.1, hip: 30, sh: 57, sw: 12.4, al: [14.2, 13.4], aw: 9.6, lw: 10.6, gap: 7.4, hx: 2.6, hh: 78, hand: 5.4, hw: 5 };
  LS.heroKit = { T, GOLD, STEEL, IRON, SKIN, wave, wind, flow, cape, chain, lock, braid, mug, plate, boots, sabaton, blade, oak, star, fire, neck, strap, buckle, shine, leafD, BODY };
})();
