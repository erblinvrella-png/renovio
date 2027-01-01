/* The ground below the ground: rock, glowing moss, the tiles of a drowned hall, ash, black basalt; cave walls and chasms.
   Used by js/art/board.js. W is everything that gets painted, r a seeded generator, b the colours of the place. */
(function () {
  'use strict';
  const { TAU, clamp, lerp } = LS.util, A = LS.paint, { INK, alpha, light, dark, blend, fill, line, oval, poly, canvas, free } = A, sin = Math.sin, cos = Math.cos, F = LS.floors = {};
  const spot = (r, W) => [W.x0 + r() * W.w, W.y0 + r() * W.h], splotch = (...a) => LS.board.splotch(...a);
  const crack = (r, x, y, n, step, a = r() * TAU) => { const p = [[x, y]]; for (let i = 0; i < n; i++) { a += (r() - .5) * 1.5; x += cos(a) * step; y += sin(a) * step * .6; p.push([x, y]); } return p; };
  const path = p => { const d = new Path2D(); p.forEach((q, i) => i ? d.lineTo(q[0], q[1]) : d.moveTo(q[0], q[1])); return d; };
  const pebble = (c, x, y, z, col) => { fill(c, oval(x, y + z * .45, z * 1.5, z), dark(col, .5)); fill(c, oval(x, y, z * 1.35, z * .86), col); fill(c, oval(x - z * .4, y - z * .28, z * .5, z * .26), light(col, .5)); };
  const soft = (c, x, y, R, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, alpha(col, a)); g.addColorStop(1, alpha(col, 0)); c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2); };

  /* Flat plates of bare rock, cracks and pebbles */
  F.rock = (c, r, b, W) => {
    for (let i = 0; i < 74; i++) { const [x, y] = spot(r, W), R = 22 + r() * 44, d = LS.board.torn(r, x, y, R * 1.4, R * .56, 7, .4), col = r() < .5 ? light(b.sun, .1) : dark(b.base, .05); c.save(); c.translate(0, 4); fill(c, d, dark(b.shade, .24)); c.restore(); fill(c, d, col); c.save(); c.clip(d); c.translate(2, 2.4); c.strokeStyle = alpha(light(col, .22), .8); c.lineWidth = 2; c.stroke(d); c.restore(); }
    for (let i = 0; i < 80; i++) LS.board.crackAt(c, r, ...spot(r, W), 30 + r() * 44, dark(b.shade, .5), alpha(light(b.sun, .16), .5));
    for (let i = 0; i < 260; i++) { const [x, y] = spot(r, W); pebble(c, x, y, 1.6 + r() * 2.6, r() < .5 ? light(b.sun, .1) : dark(b.base, .16)); }
    for (let i = 0; i < 11; i++) { const [x, y] = spot(r, W), R = 16 + r() * 26, d = splotch(r, x, y, R * 1.6, R * .6, 9, .3); line(c, d, dark(b.shade, .3), 4); fill(c, d, dark(b.water, .5)); c.save(); c.clip(d); fill(c, oval(x - R * .3, y + 1, R * 1.1, R * .3), alpha(light(b.water, .2), .5)); c.restore(); }
  };
  /* Cushions of moss with little lights in them */
  F.moss = (c, r, b, W) => {
    for (let i = 0; i < 80; i++) { const [x, y] = spot(r, W), R = 20 + r() * 42, col = r() < .5 ? b.sun : light(b.sun, .12), d = splotch(r, x, y, R * 1.4, R * .56, 12, .34); c.save(); c.translate(0, 3.4); fill(c, d, dark(b.shade, .22)); c.restore(); fill(c, d, col); for (let k = 0; k < 7; k++) { const a = r() * TAU, q = Math.sqrt(r()) * .8; LS.board.tuftAt(c, x + cos(a) * R * 1.3 * q, y + sin(a) * R * .5 * q, .8 + r() * .4, alpha(light(col, .3), .9), r); } }
    for (let i = 0; i < 420; i++) { const [x, y] = spot(r, W); LS.board.tuftAt(c, x, y, .8 + r() * .5, alpha(b.tuft, .8), r); }
    for (let i = 0; i < 150; i++) { const [x, y] = spot(r, W), col = b.bloom[(r() * b.bloom.length) | 0], s = 1.2 + r() * 1.5; soft(c, x, y, 11 + s * 3, col, .26); fill(c, oval(x, y, s + 1.2), dark(b.shade, .5)); fill(c, oval(x, y, s), light(col, .5)); }
  };
  /* A tiled floor that has been under water for a very long time */
  F.tiles = (c, r, b, W) => {
    const w = 62, h = 45; for (let j = -1; j * h < W.h + h; j++) for (let i = -1; i * w < W.w + w; i++) { const x = W.x0 + i * w + (j & 1) * w * .5, y = W.y0 + j * h, q = r(); if (q < .07) continue; const col = q < .3 ? light(b.sun, .12) : q < .62 ? b.base : q < .84 ? b.sun : b.shade; c.fillStyle = dark(b.shade, .46); c.fillRect(x, y, w, h); c.fillStyle = col; c.beginPath(); c.roundRect(x + 1.6, y + 1.4, w - 3.2, h - 3.6, 4); c.fill(); c.fillStyle = alpha(light(col, .3), .4); c.fillRect(x + 4, y + 2.6, w - 9, 1.6); if (q > .9) { line(c, path(crack(r, x + 10 + r() * 30, y + 6, 4, 9, 1)), dark(b.shade, .4), 1.8); } else if (q < .1) { line(c, `M${x + w / 2} ${y + 9} l9 12 l-9 12 l-9 -12 Z`, alpha(b.inlay || '#8a7030', .7), 2.2); } }
    for (let i = 0; i < 44; i++) { const [x, y] = spot(r, W), R = 26 + r() * 62; c.save(); c.globalAlpha = .74; fill(c, splotch(r, x, y, R * 1.5, R * .56, 12, .4), i % 3 ? b.silt : light(b.silt, .14)); c.restore(); }
    for (let i = 0; i < 110; i++) { const [x, y] = spot(r, W); pebble(c, x, y, 1.6 + r() * 2.2, r() < .5 ? '#a89e82' : b.shade); }
    // light that has come through water: a net of bright, bent lines
    c.save(); c.globalAlpha = .1; c.strokeStyle = '#d8fff6'; c.lineWidth = 3.4; c.lineJoin = 'round'; for (let k = 0; k < 150; k++) { const [x, y] = spot(r, W), n = 5 + (r() * 3 | 0), R = 16 + r() * 26; c.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * TAU, q = R * (.7 + .3 * sin(k * 3 + i * 7)); const px = x + cos(a) * q * 1.4, py = y + sin(a) * q * .6; if (!i) c.moveTo(px, py); else c.quadraticCurveTo(x + cos(a - .4) * q * 1.1, y + sin(a - .4) * q * .44, px, py); } c.stroke(); } c.restore();
  };
  /* Dunes of ash, and what sticks out of them */
  F.ash = (c, r, b, W) => {
    for (let i = 0; i < 30; i++) { const [x, y] = spot(r, W), R = 40 + r() * 80; fill(c, splotch(r, x, y, R * 1.6, R * .55, 14, .4), alpha(i % 3 ? dark(b.shade, .26) : b.sun, .4)); }
    for (let i = 0; i < 100; i++) { const [x, y] = spot(r, W), L = 40 + r() * 100, h = 5 + r() * 9; c.lineCap = 'round'; line(c, `M${x + 5} ${y + 4.6} Q${x + L * .42} ${y - h * 2 + 5.4} ${x + L - 4} ${y + 4}`, alpha(dark(b.shade, .34), .55), 4.6); line(c, `M${x} ${y} Q${x + L * .4} ${y - h * 2} ${x + L} ${y}`, alpha(light(b.sun, .1), .55), 2.6); }
    for (let i = 0; i < 260; i++) { const [x, y] = spot(r, W); pebble(c, x, y, 1.3 + r() * 2, r() < .3 ? '#a89c80' : dark(b.base, .2)); }
    for (let i = 0; i < 90; i++) { const [x, y] = spot(r, W); LS.board.boneAt(c, x, y, 3.6 + r() * 4, r() * TAU, '#b4a98c'); }
    // ribs of something long that lies just below the ash
    for (let i = 0; i < 9; i++) { const [x, y] = spot(r, W), m = r() < .5 ? -1 : 1, n = 4 + (r() * 4 | 0); for (let k = 0; k < n; k++) { const h = 15 + sin((k + .6) / n * Math.PI) * 24, a = x + k * 13 * m, e = y + sin(k + i) * 3; for (const [w, col] of [[3, INK], [0, '#a89c80']]) fill(c, `M${a - 3 - w * .5} ${e + 3} Q${a - 5 * m - w * .5} ${e - h * .7} ${a + 7 * m} ${e - h - w} Q${a + 2 * m + w} ${e - h * .5} ${a + 3 + w * .5} ${e + 3} Z`, col); } }
    for (let i = 0; i < 8; i++) { const [x, y] = spot(r, W), a = r() * TAU, one = (p, w) => { const d = path(p); line(c, d, INK, w + 4); line(c, d, '#1f7a56', w); line(c, d, '#7fe0b0', w * .34); }, p = crack(r, x, y, 9, 17, a); one(p, 3.6); one(crack(r, ...p[3], 4, 12, a + 1), 2); one(crack(r, ...p[6], 3, 12, a - 1), 1.8); }
  };
  /* Black stone that has cooled in plates. Here and there it has not cooled yet. */
  F.basalt = (c, r, b, W) => {
    const S = 50, nx = Math.ceil(W.w / S) + 2, ny = Math.ceil(W.h / (S * .56)) + 2, at = new Map(), pt = (i, j) => { const k = i + ',' + j; let q = at.get(k); if (!q) { q = [W.x0 + (i - 1) * S * .5 + (r() - .5) * 17, W.y0 + (j - 1) * S * .28 + (r() - .5) * 9]; at.set(k, q); } return q; }, cells = [];
    for (let j = 0; j < ny * 2; j += 2) for (let i = 0; i < nx * 2; i += 3) { const o = (i / 3 & 1) ? 1 : 0, y = j + o; cells.push([pt(i, y), pt(i + 1, y - 1), pt(i + 3, y - 1), pt(i + 4, y), pt(i + 3, y + 1), pt(i + 1, y + 1)]); }
    for (const p of cells) { const q = r(), col = q < .3 ? b.sun : q < .64 ? b.base : q < .9 ? b.shade : light(b.sun, .1), d = poly(p); fill(c, d, col); line(c, d, dark(b.shade, .5), 3); c.save(); c.clip(d); c.translate(1.6, 2.2); line(c, d, alpha(light(col, .16), .5), 1.6); c.restore(); }
    const next = new Map(); for (const p of cells) p.forEach((q, i) => { for (const o of [p[(i + 1) % 6], p[(i + 5) % 6]]) { const l = next.get(q) || next.set(q, new Set()).get(q); l.add(o); } }); const all = [...next.keys()], hot = [];
    const run = (q, from, n, w) => { const L = from ? [from, q] : [q]; for (let i = 0; i < n; i++) { const o = [...next.get(q)].filter(z => z !== L[L.length - 2]); if (!o.length) break; const z = o[(r() * o.length) | 0]; L.push(z); if (w > 3 && r() < .3) { const f = o.find(k => k !== z); if (f) run(f, q, 1 + (r() * 3 | 0), w * .56); } q = z; } hot.push([path(L), w]); };
    for (let i = 0; i < 34; i++) run(all[(r() * all.length) | 0], null, 3 + (r() * 8 | 0), 3 + r() * 2); for (const [d, w] of hot) line(c, d, '#1c0a0c', w + 5); for (const [d, w] of hot) line(c, d, alpha('#ff5a1c', .2), w + 9); for (const [d, w] of hot) line(c, d, '#d8481a', w); for (const [d, w] of hot) line(c, d, '#ffb44a', w * .34);
    for (let i = 0; i < 90; i++) { const [x, y] = spot(r, W); pebble(c, x, y, 1.6 + r() * 2.4, r() < .5 ? dark(b.base, .2) : light(b.sun, .1)); }
  };

  /* An outline with small teeth, from a few corner points */
  F.rough = (r, pts, step = 30, amp = 9) => { const out = []; pts.forEach((a, i) => { const q = pts[(i + 1) % pts.length], L = Math.hypot(q[0] - a[0], q[1] - a[1]), n = Math.max(1, Math.round(L / step)); for (let k = 0; k < n; k++) { const t = k / n, w = k ? 1 : .4; out.push([lerp(a[0], q[0], t) + (r() - .5) * amp * 2 * w, lerp(a[1], q[1], t) + (r() - .5) * amp * 1.4 * w]); } }); return out; };
  /* The wall of a cave: a dark top, and below its near edge a face of dripping stone */
  F.crag = (c, r, t, b) => {
    const pts = t.r || (t.r = F.rough(r, t.p)), d = LS.board.blob(pts), h = t.h, rock = b.cliff, top = b.cliffTop, xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); c.lineJoin = 'round';
    c.save(); c.translate(0, h + 13); c.globalAlpha = .34; fill(c, d, '#07040c'); c.translate(0, 12); c.globalAlpha = .2; fill(c, d, '#07040c'); c.restore(); c.save(); c.translate(0, h); line(c, d, INK, 7); c.restore(); for (let k = h; k >= 0; k -= 2) { c.save(); c.translate(0, k); fill(c, d, dark(rock, .2 + .42 * k / h)); c.restore(); }
    // every edge that looks towards us is split into slabs, light on the left and black on the right, and teeth hang down from the rim
    const under = x => { let y = null; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length], a = Math.min(p[0], q[0]), e = Math.max(p[0], q[0]); if (x < a || x > e || e - a < .01) continue; const yy = lerp(p[1], q[1], (x - p[0]) / (q[0] - p[0])); if (yy < y1 + 1 && (y === null || yy > y)) y = yy; } return y; };
    for (let x = x0 + 4; x < x1;) { const w = 9 + r() * 22, y = under(x), e = under(x + w); if (y !== null && y < 800) { const z = e === null ? y : e, L = h * (.72 + r() * .28), m = w * (.3 + r() * .3), k = r(); fill(c, poly([[x, y - 4], [x + m, lerp(y, z, m / w) - 4], [x + m - 2 + k * 5, lerp(y, z, m / w) + L], [x + 1, y + L * .94]]), light(rock, .02 + k * .12)); fill(c, poly([[x + m, lerp(y, z, m / w) - 4], [x + w, z - 4], [x + w - 1, z + L * .9], [x + m - 2 + k * 5, lerp(y, z, m / w) + L]]), dark(rock, .3 + k * .2)); line(c, `M${x + w} ${z - 3} L${x + w - 2 + k * 3} ${z + h * .5} L${x + w - 1} ${z + L}`, INK, 1.6 + k * 1.4); if (k < .34) line(c, `M${x + m} ${y + 6} L${x + m * .5} ${y + h * .4} L${x + m * .8} ${y + h * .62}`, dark(rock, .62), 1.6); } x += w; }
    for (let x = x0 + 8; x < x1; x += 9 + r() * 30) { const y = under(x); if (y === null || y > 800) continue; const w = 3 + r() * 5, L = h * (.2 + Math.pow(r(), 2) * .74); fill(c, poly([[x - w - 1.8, y - 4], [x + (r() - .5) * 3, y + L + 5], [x + w + 1.8, y - 4]]), INK); fill(c, poly([[x - w, y - 4], [x, y + L], [x + w, y - 4]]), dark(rock, .24)); fill(c, poly([[x - w, y - 4], [x, y + L], [x - w * .1, y - 4]]), light(rock, .18)); }
    for (let x = x0 + 8; x < x1; x += 16 + r() * 62) { const y = under(x); if (y === null || y > 800) continue; const n = 1 + (r() * 2.4 | 0); for (let k = 0; k < n; k++) LS.board.stone(c, r, x + k * 11, y + h + 2 + r() * 6, 5 + r() * 7 - k, dark(rock, .02 + r() * .14)); }
    line(c, d, INK, 7); c.save(); c.clip(d); fill(c, d, top); for (let i = 0; i < (x1 - x0) * (y1 - y0) / 5200; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), R = 16 + r() * 34; fill(c, LS.board.torn(r, x, y, R * 1.3, R * .6, 8, .4), alpha(r() < .5 ? light(top, .07) : dark(top, .3), .9)); } for (let i = 0; i < (x1 - x0) * (y1 - y0) / 9000; i++) line(c, path(crack(r, x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 4, 13)), alpha(dark(top, .5), .8), 2.2);
    c.save(); c.translate(0, -1); line(c, d, alpha(rock, .9), 7); c.translate(-1, -1.6); line(c, d, alpha(light(rock, .2), .75), 2.4); c.restore(); c.restore();
  };
  /* A crack in the world. We look down its far side until it is too dark. */
  F.chasm = (c, r, d, b, B) => {
    c.lineJoin = 'round'; line(c, d, b.rim, 21); line(c, d, dark(b.base, .24), 13); line(c, d, INK, 7); c.save(); c.clip(d); const D = 74, wall = b.cliff, deep = b.abyss || '#120c1e'; for (let k = 0; k <= D; k += 3) { c.save(); c.translate(0, k); fill(c, d, blend(light(wall, .12), deep, Math.pow(k / D, .7))); c.restore(); }
    for (let i = 0; i < B[2] * B[3] / 1500; i++) { const x = B[0] + r() * B[2], y = B[1] + r() * B[3], L = 14 + r() * 26; line(c, `M${x} ${y} l${(r() - .5) * 6} ${L}`, alpha(dark(wall, .5), .34), 2.4); } if (b.mist) for (let i = 0; i < B[2] * B[3] / 9000; i++) { const x = B[0] + r() * B[2], y = B[1] + r() * B[3]; soft(c, x, y, 34 + r() * 40, b.mist, .3); }
    c.save(); c.translate(0, -2.4); line(c, d, alpha(light(b.base, .4), .8), 4); c.restore(); c.restore();
  };
  /* The light of fires on the ground. It lies under whatever stands there */
  F.glow = (c, lights, dim = 1) => { c.save(); const warm = l => { const q = A.rgb(l.c); return q[0] > q[2] + 40 ? blend(l.c, '#e0481a', .42) : l.c; }; for (const [mode, R, k, a] of [['overlay', 1.9, 1, .46], ['lighter', 1.3, .8, .15]]) { c.globalCompositeOperation = mode; for (const l of lights) { c.save(); c.translate(l.x, l.y + l.r * .5); c.scale(1.5, .8 * k + .1); soft(c, 0, 0, l.r * R, warm(l), Math.min(.6, l.a * a * 1.3 * dim)); c.restore(); } } c.restore(); };
  /* Dark everywhere except where the way is and where something shines; it lies in drifts, like smoke */
  F.gloom = (c, W, b, roads, lights, map) => {
    const q = .2, k = canvas(W.w * q, W.h * q), g = k.getContext('2d'), w = k.width, h = k.height, n = LS.board.noise(LS.util.rng(map.seed + 3), w, h, [[52, 1], [19, .6], [7, .25]]), col = A.rgb(b.gloom[0]), d = g.createImageData(w, h); for (let i = 0; i < n.length; i++) { d.data[i * 4] = col[0]; d.data[i * 4 + 1] = col[1]; d.data[i * 4 + 2] = col[2]; d.data[i * 4 + 3] = 255 * clamp(.62 + (n[i] - .5) * 1.7, .3, 1); } g.putImageData(d, 0, 0);
    g.scale(q, q); g.translate(-W.x0, -W.y0); g.globalCompositeOperation = 'destination-out'; const hole = (x, y, R, a) => { const z = g.createRadialGradient(x, y, 0, x, y, R); z.addColorStop(0, `rgba(0,0,0,${a})`); z.addColorStop(.45, `rgba(0,0,0,${a * .66})`); z.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = z; g.fillRect(x - R, y - R, R * 2, R * 2); };
    hole(640, 350, 760, b.cave ? .5 : .62); for (const p of roads) for (let i = 0; i < p.p.length; i += 14) hole(p.p[i][0], p.p[i][1], 120, .17); for (const l of lights) hole(l.x, l.y + l.r * .3, l.r * 2.3, .8); hole(map.goal[0], map.goal[1] - 30, 260, .9);
    c.save(); c.globalAlpha = b.gloom[1]; c.imageSmoothingQuality = 'high'; c.drawImage(k, W.x0, W.y0, W.w, W.h); c.restore(); free(k);
  };
})();
