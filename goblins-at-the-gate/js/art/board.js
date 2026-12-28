/* Paints a whole board once: bright flat ground, a sunken sandy road with dark edges, water, cliffs, walls and quiet scenery.
   Whatever moves, or may stand in front of a walker, is handed to the view in `live`. */
(function () {
  'use strict';
  const { TAU, rng, clamp } = LS.util;
  const A = LS.paint, { INK, P, light, dark, alpha, canvas, free, cutout, line, fill, piece } = A;
  const W = { x0: -200, y0: -120, w: 1680, h: 960 };           // everything that gets painted
  const U = .5;                                                  // scenery scale

  /* base, shade, sun: the ground; tuft: grass strokes; road, edge, rim: the road, its dark line and the ground beside it */
  const BIOME = {
    meadow: { base: '#8fc03c', shade: '#7eb032', sun: '#a4d04e', tuft: '#5f9526', road: '#e0bf82', edge: '#7a5527', rim: '#6c9c2a', bloom: ['#ffffff', '#ffd84a', '#ff8fb0'], water: '#3fa9dc', air: 'pollen', critter: 'sheep' },
    forest: { base: '#6ea83a', shade: '#5b9632', sun: '#84bb46', tuft: '#45792a', road: '#d3b078', edge: '#6b4822', rim: '#4f8228', bloom: ['#ffffff', '#b9a2ff', '#ffd84a'], water: '#3a9cc8', air: 'leaf', critter: 'pig' },
    river: { base: '#93c642', shade: '#80b537', sun: '#a9d655', tuft: '#62982a', road: '#e2c388', edge: '#7a5527', rim: '#70a02c', bloom: ['#ffffff', '#ff8fb0', '#ffd84a'], water: '#36a6e0', air: 'pollen', critter: 'sheep' },
    rampart: { land: { tuft: '#8fb03e' }, base: '#9dbb4e', shade: '#8aaa42', sun: '#b2cc62', tuft: '#6c8a30', road: '#d9c49a', edge: '#6f5a3a', rim: '#7a9438', bloom: ['#ffffff', '#ffd84a'], slabs: true, water: '#3fa9dc', air: 'leaf', critter: 'goat' },
    moor: { base: '#82985a', shade: '#6c844c', sun: '#97ab68', tuft: '#52663c', road: '#c9ac86', edge: '#4c3a3e', rim: '#5a6c44', bloom: ['#c9a2e0', '#e6d9f0'], water: '#4f7f92', air: 'mist', critter: 'crow', dusk: 'rgba(58,28,110,.46)' },
    swamp: { base: '#6a9a4a', shade: '#578842', sun: '#7dac56', tuft: '#3f6c34', road: '#b98a55', edge: '#4f3418', rim: '#4a7638', bloom: ['#b6f06a', '#ffe9a0'], planks: true, water: '#3a7f86', air: 'fly', critter: 'frog', dusk: 'rgba(14,44,70,.26)' },
    canyon: { land: { tuft: '#cfa850', moss: '#c98a50', bloom: '#ff8a5a' }, base: '#e3b064', shade: '#d49d52', sun: '#efc27c', tuft: '#a3854a', road: '#f2d8a4', edge: '#8a4a22', rim: '#c28a44', bloom: ['#ff7a5a', '#ffe27a'], cliff: '#c9703a', cliffTop: '#e9b86e', water: '#3fa9dc', air: 'dust', critter: 'lizard' },
    camp: { base: '#b3a656', shade: '#a0934a', sun: '#c4b766', tuft: '#7a7434', road: '#d9b47c', edge: '#64411f', rim: '#8d8040', bloom: ['#ffe27a'], water: '#4f9aa8', air: 'spark', critter: 'pig', mud: '#8f7440' },
    snow: { land: { tuft: 0, bloom: 0, cap: '#f4faff', tone: '#dde5ee', mix: .5 }, base: '#e6f0f8', shade: '#d0dfee', sun: '#f7fbff', tuft: '#a9c0d6', road: '#c9b092', edge: '#6a5648', rim: '#b9cde0', bloom: [], bank: true, cliff: '#93a5b9', cliffTop: '#eef5fb', water: '#8fd0ea', ice: true, air: 'snow', critter: 'goat' },
    ashen: { land: { tuft: 0, bloom: 0, tone: '#5d4c43', mix: .42, rock: '#5f5658' }, base: '#75665c', shade: '#65574f', sun: '#87776b', tuft: '#4a3f3a', road: '#b29c88', edge: '#33241e', rim: '#54473f', bloom: [], lava: true, water: '#ff7a24', air: 'ember', critter: 'crow', dusk: 'rgba(60,14,10,.34)' },
    /* below the ground. floor: who paints it (js/art/floors.js); cave: rock all around; gloom: the dark, and how deep it is; abyss, mist: what is down in a chasm */
    cavern: { land: { tuft: 0, bloom: 0, tone: '#8a80a2', mix: .34, rock: '#7a6d9c' }, base: '#8a80a2', shade: '#796f92', sun: '#9a90b1', tuft: '#5f5678', road: '#dfc79f', edge: '#4a3a4e', rim: '#655b7d', bloom: [], floor: 'rock', cave: true, cliff: '#7a6d9c', cliffTop: '#3d3356', abyss: '#140c24', mist: '#8a5bd0', water: '#4f8fd0', air: 'drip', critter: 'newt', dusk: 'rgba(24,12,50,.5)', gloom: ['#1c1038', .42] },
    glowcap: { land: { tuft: '#45b89c', moss: '#3fae92', bloom: '#8ff5e4' }, base: '#3f8274', shade: '#357263', sun: '#4f9482', tuft: '#2a5f55', road: '#d8c290', edge: '#3c4638', rim: '#2f6a5c', bloom: ['#7df5e0', '#c9a2ff', '#ffe27a'], floor: 'moss', cave: true, cliff: '#54789a', cliffTop: '#263a52', abyss: '#081a24', mist: '#2fd0c8', water: '#2fc8c4', air: 'spore', critter: 'snail', dusk: 'rgba(8,22,50,.5)', gloom: ['#081a34', .42] },
    sunken: { land: { tuft: '#5fa898', moss: '#5fa898', bloom: 0, tone: '#c9bb8c', mix: .4 }, base: '#86b4ae', shade: '#76a49f', sun: '#98c2ba', silt: '#c9bb8c', inlay: '#e0b84a', tuft: '#4f7f7c', road: '#efe4c2', edge: '#3c6468', rim: '#5f918e', bloom: [], floor: 'tiles', slabs: true, marble: true, cave: true, cliff: '#6a9ca2', cliffTop: '#28525e', abyss: '#06222e', mist: '#3fc0e0', water: '#2a9cc4', air: 'bubble', critter: 'crab', dusk: 'rgba(6,40,66,.5)', gloom: ['#06283e', .36] },
    bones: { land: { tuft: 0, bloom: 0, tone: '#9aa2ae', mix: .4, rock: '#7b8596' }, base: '#8d96a4', shade: '#7d8696', sun: '#9fa8b5', tuft: '#5f6878', road: '#ecdfc0', edge: '#4c4a52', rim: '#6c7585', bloom: [], floor: 'ash', cave: true, cliff: '#7b8596', cliffTop: '#3a4152', abyss: '#0e1a1c', mist: '#3fe0a0', water: '#34c890', air: 'wisp', critter: 'rat', dusk: 'rgba(14,20,40,.5)', gloom: ['#101830', .38] },
    deep: { land: { tuft: 0, bloom: 0, tone: '#6a4a52', mix: .48, rock: '#6a4a52' }, base: '#5f4a58', shade: '#523e4c', sun: '#6e5666', tuft: '#3c2a36', road: '#c9a288', edge: '#2a141c', rim: '#44303e', bloom: [], floor: 'basalt', slabs: true, cave: true, lava: true, cliff: '#7c4a50', cliffTop: '#2e1a24', abyss: '#2a0a08', mist: '#ff6a1c', water: '#ff7a24', air: 'ember', critter: 'salamander', dusk: 'rgba(40,6,10,.5)', gloom: ['#1c060e', .4] }
  };

  function blob(pts) { const n = pts.length, d = new Path2D(), m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = m(pts[n - 1], pts[0]); d.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const e = m(pts[i], pts[(i + 1) % n]); d.quadraticCurveTo(pts[i][0], pts[i][1], e[0], e[1]); } d.closePath(); return d; }
  const bounds = pts => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x = Math.min(...xs), y = Math.min(...ys); return [x, y, Math.max(...xs) - x, Math.max(...ys) - y]; };
  const splotch = (r, x, y, rx, ry, n = 11, j = .32) => blob(Array.from({ length: n }, (_, i) => { const a = i / n * TAU, k = 1 - j / 2 + r() * j; return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]; }));

  function tuftAt(c, x, y, s, col, r) { c.strokeStyle = col; c.lineWidth = 2 * s; c.lineCap = 'round'; c.beginPath(); for (let j = -1; j <= 1; j++) { c.moveTo(x + j * 2.6 * s, y); c.quadraticCurveTo(x + j * 3 * s, y - 3 * s, x + j * 5 * s, y - (5.4 + r() * 2.4 - Math.abs(j) * 1.4) * s); } c.stroke(); }

  function ground(c, r, b) {
    c.fillStyle = b.base; c.fillRect(W.x0, W.y0, W.w, W.h);
    for (let i = 0; i < 34; i++) { const x = W.x0 + r() * W.w, y = W.y0 + r() * W.h, R = 60 + r() * 130; c.fillStyle = alpha(i % 2 ? b.shade : b.sun, .62); c.fill(splotch(r, x, y, R * 1.35, R * .62, 13)); }
    for (let i = 0; i < 70; i++) { const x = W.x0 + r() * W.w, y = W.y0 + r() * W.h, R = 12 + r() * 30; c.fillStyle = alpha(r() < .5 ? b.shade : b.sun, .7); c.fill(splotch(r, x, y, R * 1.5, R * .5, 8)); }
    if (b.floor) { LS.floors[b.floor](c, r, b, W); return; }
    if (b.mud) for (let i = 0; i < 24; i++) { const x = W.x0 + r() * W.w, y = W.y0 + r() * W.h, R = 24 + r() * 60; c.fillStyle = alpha(b.mud, .42); c.fill(splotch(r, x, y, R * 1.5, R * .6, 10)); }
    if (b.lava) for (let i = 0; i < 13; i++) { let x = W.x0 + r() * W.w, y = W.y0 + r() * W.h, a = r() * TAU; const d = new Path2D(); d.moveTo(x, y); for (let k = 0; k < 6; k++) { a += (r() - .5) * 1.5; x += Math.cos(a) * 22; y += Math.sin(a) * 12; d.lineTo(x, y); } line(c, d, '#2a1a16', 8); line(c, d, '#ff6a1f', 4); line(c, d, '#ffd24a', 1.6); }
    for (let i = 0; i < 620; i++) { const x = W.x0 + r() * W.w, y = W.y0 + r() * W.h; if (b.bank || b.lava) { c.strokeStyle = alpha(b.tuft, .7); c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 5, y + 2.4, x + 10 + r() * 8, y); c.stroke(); } else tuftAt(c, x, y, .8 + r() * .5, alpha(r() < .7 ? b.tuft : light(b.sun, .3), .8), r); }
    for (let i = 0; i < (b.bloom.length ? 46 : 0); i++) { const x = W.x0 + r() * W.w, y = W.y0 + r() * W.h, col = b.bloom[(r() * b.bloom.length) | 0], n = 2 + r() * 4; for (let k = 0; k < n; k++) { const px = x + (r() - .5) * 34, py = y + (r() - .5) * 18; c.fillStyle = dark(b.shade, .42); c.beginPath(); c.arc(px, py + .8, 3.5, 0, TAU); c.fill(); c.fillStyle = col; for (let q = 0; q < 5; q++) { const a = q / 5 * TAU; c.beginPath(); c.arc(px + Math.cos(a) * 1.8, py + Math.sin(a) * 1.7, 1.5, 0, TAU); c.fill(); } c.fillStyle = col === '#ffd84a' ? '#fff' : '#ffc02a'; c.beginPath(); c.arc(px, py, 1.1, 0, TAU); c.fill(); } }
  }

  /* A tilled or golden field with an inked edge */
  function field(c, r, f, b) {
    const path = blob(f.p), [x, y, w, h] = bounds(f.p), diag = Math.hypot(w, h), k = f.k, base = { wheat: '#eebf3f', plough: '#a5743f', cabbage: '#9a6e3c' }[k];
    c.strokeStyle = b.rim; c.lineWidth = 12; c.lineJoin = 'round'; c.stroke(path); c.strokeStyle = b.edge; c.lineWidth = 5; c.stroke(path); c.save(); c.clip(path); c.fillStyle = base; c.fillRect(x - 5, y - 5, w + 10, h + 10); c.translate(x + w / 2, y + h / 2); c.rotate(f.a);
    const gap = { wheat: 15, plough: 17, cabbage: 25 }[k]; for (let v = -diag / 2, j = 0; v < diag / 2; v += gap, j++) { c.fillStyle = dark(base, k === 'wheat' ? .2 : .26); c.fillRect(-diag / 2, v, diag, gap * .36); c.fillStyle = light(base, .22); c.fillRect(-diag / 2, v + gap * .36, diag, 2); for (let u = -diag / 2; u < diag / 2; u += k === 'cabbage' ? 24 : 11) { const q = r(); if (k === 'wheat') { c.strokeStyle = q < .5 ? '#c98f1f' : '#fff0a0'; c.lineWidth = 2; c.beginPath(); c.moveTo(u + q * 5, v + 9); c.lineTo(u + q * 5 + 2, v + 3 - q * 3); c.stroke(); } else if (k === 'cabbage') { A.disc(c, u, v + 11, 8, 6.6, '#7ab83a', { ow: 3, dx: 2, dy: 2 }); c.fillStyle = '#b6e06a'; c.beginPath(); c.arc(u - 1, v + 9.6, 3, 0, TAU); c.fill(); } } }
    c.restore(); c.save(); c.clip(path); c.translate(3, 5); c.strokeStyle = 'rgba(60,30,8,.24)'; c.lineWidth = 9; c.stroke(path); c.restore();
  }

  function water(c, r, b, path, B, shore = true) {
    const col = b.water; c.save(); c.lineJoin = 'round'; if (shore) { c.strokeStyle = b.rim; c.lineWidth = 24; c.stroke(path); c.strokeStyle = b.lava ? '#3a2420' : b.ice ? '#ffffff' : '#ead09a'; c.lineWidth = 17; c.stroke(path); } c.strokeStyle = b.lava ? '#2a1410' : dark(col, .52); c.lineWidth = 7; c.stroke(path); c.fillStyle = col; c.fill(path); c.clip(path);
    for (let i = 0; i < B[2] * B[3] / 9000 + 3; i++) { const x = B[0] + r() * B[2], y = B[1] + r() * B[3]; c.fillStyle = alpha(r() < .5 ? light(col, .2) : dark(col, .12), .5); c.fill(splotch(r, x, y, 30 + r() * 34, 9 + r() * 9, 9)); }
    c.save(); c.translate(0, 9); c.strokeStyle = alpha(dark(col, .4), .7); c.lineWidth = 15; c.stroke(path); c.restore(); c.save(); c.translate(0, -3); c.strokeStyle = alpha(light(col, .7), .55); c.lineWidth = 5; c.stroke(path); c.restore();
    for (let i = 0; i < B[2] * B[3] / 2600; i++) { const x = B[0] + r() * B[2], y = B[1] + r() * B[3], L = 7 + r() * 12; c.strokeStyle = alpha(light(col, .62), .75); c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); if (b.ice) { c.moveTo(x, y); c.lineTo(x + L, y - L * .5); } else { c.moveTo(x, y); c.quadraticCurveTo(x + L / 2, y - 4, x + L, y); } c.stroke(); }
    c.restore();
  }

  /* Outline of a road with slightly uneven edges */
  function ribbon(road, half, seed, amp = 2.4) {
    const L = [], R = [], n = road.p.length, w = i => half + Math.sin(i * .11 + seed) * amp * .6 + Math.sin(i * .043 + seed * 2.7) * amp;
    for (let i = 0; i < n; i += 3) { const q = road.at(i * LS.path.STEP), a = w(i), b = w(i + 97); L.push([q.x + q.dy * a, q.y - q.dx * a]); R.push([q.x - q.dy * b, q.y + q.dx * b]); }
    const d = new Path2D(); L.forEach((p, i) => i ? d.lineTo(p[0], p[1]) : d.moveTo(p[0], p[1])); R.reverse().forEach(p => d.lineTo(p[0], p[1])); d.closePath(); return d;
  }

  /* The strip of a shape that is no longer covered once the shape has moved by dy: a hard shadow or light along one side */
  function lip(c, shapes, res, dy, col, a) {
    const k = canvas(W.w * res, W.h * res), g = k.getContext('2d'); g.scale(res, res); g.translate(-W.x0, -W.y0); g.fillStyle = col; for (const q of shapes) g.fill(q); g.globalCompositeOperation = 'destination-out'; g.translate(0, dy); for (const q of shapes) g.fill(q); c.save(); c.globalAlpha = a; c.drawImage(k, W.x0, W.y0, W.w, W.h); c.restore();
  }

  function paintRoad(c, r, map, roads, b, res) {
    const half = 30, [gx, gy] = map.goal, land = map.finale ? [116, 74] : [92, 40], rib = roads.map((q, i) => ribbon(q, half, map.seed + i * 5)); rib.push(splotch(rng(4), gx, gy + (map.finale ? 0 : 7), ...land, 16, .08)); // the road ends in a little square in front of the gate c.lineJoin = c.lineCap = 'round';
    const pass = (col, w, dy = 0) => { c.save(); c.translate(0, dy); c.strokeStyle = col; c.lineWidth = w; for (const q of rib) c.stroke(q); c.restore(); };
    pass(b.rim, 19, 1); if (b.bank) pass('#ffffff', 15, -1); pass(b.edge, 7.4, 1.4); for (const q of rib) { c.fillStyle = b.road; c.fill(q); }
    const all = new Path2D(); rib.forEach(q => all.addPath(q)); c.save(); c.clip(all, 'nonzero');
    if (b.slabs) for (let y = 7 - land[1]; y < 7 + land[1]; y += 16) for (let x = -land[0] + r() * 9; x < land[0]; x += 19) { if (r() < .22) continue; const w = 15 + r() * 3, h = 12 + r() * 2; fill(c, A.box(gx + x - 1.2, gy + y - 1, w + 2.4, h + 2.6, 3), dark(b.road, .3)); fill(c, A.box(gx + x, gy + y, w, h, 3), r() < .5 ? light(b.road, .2) : dark(b.road, .05)); }
    roads.forEach((q, ri) => {
      if (b.planks) { for (let d = 0; d < q.len; d += 14) { const s = q.at(d + 7), k = [b.road, light(b.road, .16), dark(b.road, .1), light(b.road, .08)][(r() * 4) | 0]; c.save(); c.translate(s.x, s.y); c.rotate(Math.atan2(s.dy, s.dx)); c.fillStyle = b.edge; c.fillRect(-8, -38, 16, 76); c.fillStyle = k; c.fillRect(-6, -36, 12, 72); c.fillStyle = light(k, .3); c.fillRect(-6, -36, 2.4, 72); c.fillStyle = b.edge; for (const y of [-24, 24]) { c.beginPath(); c.arc(0, y, 1.7, 0, TAU); c.fill(); } c.restore(); } return; }
      for (let d = 0; d < q.len; d += 26) { const s = q.at(d + r() * 12, (r() - .5) * 34); c.fillStyle = alpha(r() < .55 ? light(b.road, .34) : dark(b.road, .13), .6); c.save(); c.translate(s.x, s.y); c.rotate(Math.atan2(s.dy, s.dx)); c.fill(splotch(r, 0, 0, 16 + r() * 18, 4 + r() * 5, 8)); c.restore(); }
      if (b.slabs) for (let d = 0; d < q.len; d += 19) for (let o = -24; o <= 24; o += 16) { if (r() < .3) continue; const s = q.at(d + (o & 16 ? 9 : 0), o); c.save(); c.translate(s.x, s.y); c.rotate(Math.atan2(s.dy, s.dx) + (r() - .5) * .1); const w = 15 + r() * 3, h = 12 + r() * 2; c.fillStyle = dark(b.road, .3); c.beginPath(); c.roundRect(-w / 2 - 1.2, -h / 2 - 1, w + 2.4, h + 2.6, 3); c.fill(); c.fillStyle = r() < .5 ? light(b.road, .2) : dark(b.road, .05); c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 3); c.fill(); c.restore(); }
      if (b.marble) for (const o of [-27, 27]) for (const [w, col] of [[4.4, dark(b.inlay, .4)], [2.4, b.inlay]]) { const e = new Path2D(); for (let d = 0, on = false; d < q.len; d += 6) { const gap = Math.sin(d * .013 + o) > .72, s = q.at(d, o); if (gap || !on) e.moveTo(s.x, s.y); else e.lineTo(s.x, s.y); on = !gap; } line(c, e, col, w); }
      for (const off of [-11, 11]) { let on = false; c.strokeStyle = alpha(dark(b.road, .26), .5); c.lineWidth = 4.4; c.beginPath(); for (let d = 0; d < q.len; d += 8) { const s = q.at(d, off + Math.sin(d * .02 + ri) * 2), draw = Math.sin(d * .021 + off) > -.2; if (draw && on) c.lineTo(s.x, s.y); else c.moveTo(s.x, s.y); on = draw; } c.stroke(); }
      for (let d = 0; d < q.len; d += 17) { const s = q.at(d + r() * 10, (r() < .5 ? -1 : 1) * (12 + r() * 14)), z = 1.8 + r() * 2.8; c.fillStyle = dark(b.road, .42); c.beginPath(); c.ellipse(s.x, s.y + 1, z * 1.5, z * 1.05, 0, 0, TAU); c.fill(); c.fillStyle = r() < .5 ? light(b.road, .5) : dark(b.road, .16); c.beginPath(); c.ellipse(s.x, s.y, z * 1.25, z * .8, 0, 0, TAU); c.fill(); }
    });
    c.restore(); lip(c, rib, res, 10, dark(b.road, .34), .5); lip(c, rib, res, 5, dark(b.road, .5), .55); lip(c, rib, res, -2.6, light(b.road, .6), .8);
    // stones and grass that lap over the edge
    for (const q of roads) for (let d = 10; d < q.len; d += 21) for (const m of [-1, 1]) { const k = r(); if (k < .5) continue; const s = q.at(d + r() * 12, m * (33 + r() * 3)); if ((map.bridges || []).some(B => Math.abs(s.x - B[0]) < B[2] / 2 + 8 && Math.abs(s.y - B[1]) < 60) || roads.some(z => z !== q && z.near(s.x, s.y).dist < 27) || Math.hypot((s.x - gx) / (land[0] + 12), (s.y - gy) / (land[1] + 14)) < 1) continue; if (k > (b.floor && b.floor !== 'moss' ? .66 : .84)) A.disc(c, s.x, s.y, 4 + r() * 3, 3 + r() * 1.8, b.cave ? light(b.cliff, .12) : b.lava ? '#5f5658' : b.cliff && !b.bank ? '#c9703a' : '#aeb5ba', { ow: 2.4, dx: 1.6, dy: 1.6, w: 1.2 }); else if (!b.bank && !b.lava && (!b.floor || b.floor === 'moss')) { tuftAt(c, s.x, s.y + 2, 1.25, dark(b.tuft, .3), r); tuftAt(c, s.x, s.y + 1, 1.15, b.sun, r); } }
  }

  /* Where a road climbs out of a chasm: the last stones stick out over the edge */
  function brink(c, r, s, b) {
    const col = light(b.cliff || '#8d8794', .1); c.save(); c.translate(s.x, s.y); c.rotate(Math.atan2(s.dy, s.dx)); for (const [x, w] of [[2, 12], [-11, 13]]) for (let y = -35, i = 0; y < 30; y += 17.5, i++) A.slab(c, x - r() * 5, y + (r() - .5) * 2, w + r() * 3, 16, r() < .5 ? light(col, .16) : dark(col, .08), 3, { ow: 3.4, dx: 2.4, dy: 2.4 }); c.restore();
  }

  function bridge(c, x, y, w, b) {
    if (b.marble || b.lava) return span(c, x, y, w, b);
    const h = 78, x0 = x - w / 2; fill(c, A.box(x0 - 2, y - h / 2 + 12, w + 8, h + 4, 6), 'rgba(12,40,66,.42)'); piece(c, A.box(x0, y - h / 2, w, h, 3), '#b97a3f', { dx: 0, dy: 5, in: g => { const r = rng(3); for (let px = x0, i = 0; px < x0 + w; px += 13, i++) { fill(g, A.box(px, y - h / 2, 12, h), ['#b97a3f', '#a86c34', '#c98c50'][i % 3]); fill(g, A.box(px, y - h / 2, 2.4, h), '#dca566'); line(g, `M${px + 12.4} ${y - h / 2} L${px + 12.4} ${y + h / 2}`, '#5a3418', 2); if (r() < .4) line(g, `M${px + 6} ${y - 20 + r() * 30} l0 9`, '#8a5426', 1.6); } } });
    for (const s of [-1, 1]) { const yy = y + s * (h / 2 - 1); for (let px = x0 + 4; px <= x0 + w; px += (w - 8) / 4) A.slab(c, px - 5, yy - 21, 10, 26, '#a86f38', 2, { ow: 3, dx: 3, dy: 0 }); A.slab(c, x0 - 5, yy - 17, w + 10, 6.4, '#cf9a55', 2, { ow: 3, dx: 0, dy: 2 }); A.slab(c, x0 - 5, yy - 5, w + 10, 5, '#a86f38', 2, { ow: 3, dx: 0, dy: 2 }); }
  }

  /* A bridge of stone: a slab with a wall on both sides, carried by an arch */
  function span(c, x, y, w, b) {
    const h = 80, x0 = x - w / 2, col = b.marble ? '#d5e0d8' : '#8d7480', hot = b.lava ? '#ff8a2c' : b.inlay; fill(c, A.box(x0 - 2, y - h / 2 + 16, w + 8, h + 6, 6), 'rgba(16,6,20,.42)'); piece(c, `M${x0} ${y + h / 2 - 4} L${x0 + w} ${y + h / 2 - 4} L${x0 + w} ${y + h / 2 + 22} Q${x} ${y + h / 2 - 6} ${x0} ${y + h / 2 + 22} Z`, dark(col, .3), { dx: 0, dy: 4 });
    piece(c, A.box(x0, y - h / 2, w, h, 3), col, { dx: 0, dy: 5, in: g => { const r = rng(5); for (let px = x0, i = 0; px < x0 + w; px += 22, i++) for (let py = y - h / 2 - (i & 1) * 9, k = 0; py < y + h / 2; py += 19, k++) { const q = r(); fill(g, A.box(px + 1, py + 1, 20, 17, 2), q < .3 ? light(col, .3) : q < .6 ? dark(col, .1) : col); line(g, `M${px} ${py + 19} l22 0 M${px + 22} ${py} l0 19`, dark(col, .34), 1.6); } } });
    for (const s of [-1, 1]) { const yy = y + s * (h / 2 - 1); A.slab(c, x0 - 5, yy - 15, w + 10, 15, dark(col, .08), 2, { ow: 3.4, dx: 0, dy: 5 }); line(c, `M${x0} ${yy - 8} L${x0 + w} ${yy - 8}`, hot, 2.6); for (let px = x0 + 4; px <= x0 + w; px += (w - 8) / 3) { A.slab(c, px - 7, yy - 26, 14, 30, col, 2, { ow: 3.4, dx: 4, dy: 1 }); A.slab(c, px - 9, yy - 30, 18, 6, light(col, .2), 2, { ow: 3.2, dx: 3, dy: 2 }); } }
  }

  /* Old fortress walls along a line of points */
  /* An old city wall from above: courses of stone in front, a paved walk on top, battlements on both sides, ivy, and a round tower at every bend where there is room */
  function rampart(c, r, pts, free, col = '#aeb5ba') {
    const one = pts.length < 2 || (pts[0][0] === pts[1][0] && pts[0][1] === pts[1][1]), road = LS.path.build(one ? [[pts[0][0] - 13, pts[0][1]], [pts[0][0] + 13, pts[0][1]]] : pts, 10), H = 31, w = 29, flat = s => Math.abs(s.dy) < .3;
    const lay = (dy, wd, k, cap = 'square') => { c.strokeStyle = k; c.lineWidth = wd; c.lineCap = cap; c.lineJoin = 'miter'; c.beginPath(); road.p.forEach((p, i) => i ? c.lineTo(p[0], p[1] + dy) : c.moveTo(p[0], p[1] + dy)); c.stroke(); };
    c.save(); c.globalAlpha = .24; c.translate(5, 0); lay(11, w + 9, '#2c3408'); c.restore(); lay(1, w + 5.4, INK); lay(-H, w + 5.4, INK); for (let k = 0; k <= H; k += 1.5) lay(-k, w, dark(col, k < 5 ? .44 : .3 - k / H * .1));
    const bh = H / 4; for (let d = 2; d < road.len; d += 15.5) { const s = road.at(d, 0); if (!flat(s) || (road.at(d + 12, 0).y - s.y) > 3) continue; for (let j = 0; j < 4; j++) { const y = s.y + w / 2 - H + j * bh + .6, x = s.x - 7 + (j % 2 ? 7.7 : 0), q = r(), tone = dark(col, .1 + j * .07 + (q < .3 ? -.09 : q < .6 ? .07 : 0)); fill(c, A.box(x, y, 14, bh - 1.5, 1.6), tone); line(c, `M${x + 1.4} ${y + 1.1} l10.4 0`, light(tone, .24), 1.2, 'butt'); } }
    const top = light(col, .16); lay(-H, w, light(col, .05)); lay(-H, w - 13, light(col, .22)); for (let d = 5; d < road.len; d += 9) { const s = road.at(d, 0); line(c, `M${s.x - s.dy * 7} ${s.y - H + s.dx * 7} L${s.x + s.dy * 7} ${s.y - H - s.dx * 7}`, dark(col, .16), 1.3, 'butt'); } lay(-H, 1.3, dark(col, .16), 'butt');
    const list = []; for (let d = 9; d < road.len - 4; d += 21) for (const m of [-1, 1]) if (r() > .09) { const s = road.at(d, m * (w / 2 - 3)); list.push([s.x, s.y - H]); } list.sort((p, q) => p[1] - q[1]);
    for (const [x, y] of list) { fill(c, A.box(x - 7.6, y - 12, 15.2, 16.6, 2), INK); fill(c, A.box(x - 5.9, y - 10.4, 11.8, 13.4, 1.2), dark(col, .2)); fill(c, A.box(x - 5.9, y - 5, 5.4, 8, .8), dark(col, .07)); fill(c, A.box(x - 5.9, y - 10.4, 11.8, 5.6, 1.2), light(col, .4)); }
    for (let d = 14 + r() * 40; d < road.len; d += 60 + r() * 90) { const s = road.at(d, 0); if (!flat(s)) continue; const x = s.x, y = s.y + w / 2; if (r() < .6) { const n = 4 + (r() * 3 | 0); for (let i = 0; i < n; i++) { const px = x + (i - n / 2) * 7, L = 10 + r() * 17; for (let k = 0; k < L; k += 4) { const e = 4.8 - k / L * 2.2; A.dot(c, px + (r() - .5) * 4, y - H + k + 1, e + 1.5, dark('#4f8f2a', .55)); } } for (let i = 0; i < n * 7; i++) { const px = x + (r() - .5) * n * 7, k = r() * r() * 24; A.dot(c, px, y - H + k, 2.4 + r() * 1.6, r() < .5 ? '#5f9a2e' : r() < .6 ? '#7fb53a' : '#a2cf52'); } } else { fill(c, splotch(r, x, y - 5, 10 + r() * 6, 6, 8), '#6fa036'); fill(c, splotch(r, x - 2, y - 7, 6, 3.4, 7), '#8fc04a'); } }
    const S = LS.stone, bends = one ? [] : pts.filter((p, i) => p[0] > W.x0 + 30 && p[0] < W.x0 + W.w - 30 && free(p[0], p[1])); for (const [x, y] of bends) { c.save(); c.translate(x, y + 5); c.fillStyle = 'rgba(40,52,8,.3)'; c.beginPath(); c.ellipse(6, 9, 31, 13, 0, 0, TAU); c.fill(); c.scale(.62, .62); const q = (x * 3 + y) | 0; S.round(c, 0, 8, 40, 35, 74, S.STONE, { seed: q, n: 8 }); S.slit(c, -11, -18, 5.4, 16); S.slit(c, 15, -30, 5, 14); S.corbels(c, 0, -62, 35, 8, S.STONE, 10); S.deck(c, 0, -72, 41, light(S.STONE, .1), { tiles: true }); S.teeth(c, 0, -72, 41, { back: true, n: 6, th: 12 }); S.teeth(c, 0, -72, 41, { n: 6, th: 13 }); S.ivy(c, [[-34, 14], [-32, -4], [-27, -22], [-29, -40]], q); c.restore(); }
  }

  function terrace(c, r, t, b) {
    const path = blob(t.p), [x, y, w, h] = bounds(t.p), rock = b.cliff, top = b.cliffTop; c.lineJoin = 'round';
    c.save(); c.translate(6, t.h + 8); c.fillStyle = 'rgba(50,28,10,.26)'; c.fill(path); c.restore(); c.save(); c.translate(0, t.h); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(path); c.restore();
    for (let k = t.h; k > 0; k -= 2) { c.save(); c.translate(0, k); c.fillStyle = k > t.h * .7 ? dark(rock, .3) : k > t.h * .36 ? dark(rock, .14) : rock; c.fill(path); c.restore(); }
    c.save(); c.translate(0, t.h); c.clip(path); c.translate(0, -t.h); for (const [q, col, w0] of [[.24, light(rock, .24), 4], [.46, dark(rock, .34), 5], [.7, light(rock, .06), 4], [.9, dark(rock, .46), 6]]) { c.save(); c.translate(0, t.h * q); c.strokeStyle = col; c.lineWidth = w0; c.stroke(path); c.restore(); }
    for (let px = x; px < x + w; px += 12 + r() * 46) { const y0 = r() * t.h * .5, L = 10 + r() * t.h * .5, q = (r() - .5) * 9; for (let py = y; py < y + h; py += 26) { const d = `M${px} ${py + y0} l${q} ${L * .5} l${-q * .6} ${L * .5}`; if (inside(t.p, px, py + y0) || !inside(t.p, px, py + y0 - t.h)) continue; line(c, d, dark(rock, .52), 2.6); c.save(); c.translate(2.6, 1); line(c, d, light(rock, .3), 1.8); c.restore(); break; } } c.restore();
    c.strokeStyle = INK; c.lineWidth = 6; c.stroke(path); c.save(); c.clip(path); c.fillStyle = top; c.fill(path); for (let i = 0; i < w * h / 8000; i++) { c.fillStyle = alpha(i % 2 ? light(top, .3) : dark(top, .08), .8); c.fill(splotch(r, x + r() * w, y + r() * h, 30 + r() * 40, 14 + r() * 16, 9)); } c.save(); c.translate(0, -3); c.strokeStyle = light(top, .55); c.lineWidth = 7; c.stroke(path); c.restore(); c.restore();
  }

  /* A basin with straight edges: a rim of cut stone, one step down, water */
  function pool(c, r, b, [x, y, w, h], ripples) {
    const rim = b.marble ? '#d5e0d8' : light(b.cliff, .2); fill(c, A.box(x - 16, y - 8, w + 36, h + 32, 8), 'rgba(10,30,40,.24)'); A.slab(c, x - 16, y - 14, w + 32, h + 30, rim, 6, { ow: 5, dx: 4, dy: 5 }); const n = Math.round(w / 26); for (let i = 1; i < n; i++) line(c, `M${x + i * w / n} ${y - 13} l0 12 M${x + i * w / n} ${y + h + 2} l0 12`, dark(rim, .28), 2); for (let i = 1; i < h / 22; i++) line(c, `M${x - 15} ${y + i * 22} l14 0 M${x + w + 1} ${y + i * 22} l14 0`, dark(rim, .28), 2);
    const d = A.box(x, y, w, h, 3); fill(c, d, b.water); c.save(); c.clip(d); fill(c, A.box(x, y, w, 9), dark(rim, .42)); fill(c, A.box(x, y + 9, w, 8), alpha(dark(b.water, .5), .8)); for (let i = 0; i < w * h / 700; i++) { const px = x + r() * w, py = y + 20 + r() * (h - 22), L = 8 + r() * 14; line(c, `M${px} ${py} q${L / 2} -4 ${L} 0`, alpha(light(b.water, .6), .8), 2); } c.restore(); line(c, d, INK, 3.4); if (b.inlay) line(c, A.box(x - 8, y - 7, w + 16, h + 14, 5), b.inlay, 2.4);
    for (let i = 0; i < w * h / 2600; i++) ripples.push([x + 14 + r() * (w - 28), y + 22 + r() * Math.max(2, h - 30), r() * 9, 0, 0]);
  }

  /* A great round picture laid into the floor: rings, rays, and the hammer of the old kings */
  function mosaic(c, r, b, x, y, R) {
    const E = .62, ring = (k, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(x, y, R * k, R * k * E, 0, 0, TAU); c.stroke(); }; c.save(); c.fillStyle = dark(b.shade, .3); c.beginPath(); c.ellipse(x, y + 3, R, R * E, 0, 0, TAU); c.fill(); c.fillStyle = '#3f8f94'; c.beginPath(); c.ellipse(x, y, R, R * E, 0, 0, TAU); c.fill();
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, e = a + TAU / 48; c.fillStyle = i % 2 ? '#e9dfc0' : b.inlay; c.beginPath(); c.moveTo(x + Math.cos(a) * R * .52, y + Math.sin(a) * R * .52 * E); c.lineTo(x + Math.cos(e) * R * .88, y + Math.sin(e) * R * .88 * E); c.lineTo(x + Math.cos(a + TAU / 24) * R * .52, y + Math.sin(a + TAU / 24) * R * .52 * E); c.fill(); }
    ring(.98, dark(b.inlay, .3), 7); ring(.98, b.inlay, 4); ring(.5, dark(b.inlay, .3), 7); ring(.5, b.inlay, 4); c.translate(x, y); c.scale(R / 100, R / 100 * E); fill(c, 'M-6 -8 L6 -8 L6 36 L-6 36 Z', '#e9dfc0'); fill(c, 'M-28 -34 L28 -34 L28 -8 L-28 -8 Z', '#e9dfc0'); fill(c, 'M-22 -28 L22 -28 L22 -14 L-22 -14 Z', b.inlay); c.restore();
    for (let i = 0; i < R * .7; i++) { const a = r() * TAU, q = Math.sqrt(r()) * R; c.fillStyle = alpha(b.shade, .5); c.fillRect(x + Math.cos(a) * q, y + Math.sin(a) * q * E, 5 + r() * 7, 4 + r() * 4); } for (let i = 0; i < 9; i++) { const a = r() * TAU, q = Math.sqrt(r()) * R; c.fillStyle = alpha(b.silt || b.sun, .72); c.fill(splotch(r, x + Math.cos(a) * q, y + Math.sin(a) * q * E, 14 + r() * 22, 6 + r() * 9, 9)); }
  }

  /* A step in the land: it rises softly from behind and breaks off in front, a strip of bare earth with grass hanging over it */
  function ledge(c, r, t, b) {
    const N = 26, soil = b.soil || dark(b.edge, -.1), rise = k => Math.pow(Math.sin(Math.PI * clamp(k, 0, 1)), .62), P0 = t.p.map((q, i) => [q[0], q[1], rise(i / (t.p.length - 1)) * t.h]), at = (k, dy = 0) => { const f = clamp(k, 0, 1) * (P0.length - 1), i = Math.min(P0.length - 2, f | 0), u = f - i, a = P0[i], e = P0[i + 1]; return [a[0] + (e[0] - a[0]) * u, a[1] + (e[1] - a[1]) * u + (a[2] + (e[2] - a[2]) * u) * dy]; };
    const curve = (d, from, to, dy, go) => { for (let i = 0; i <= N; i++) { const q = at(from + (to - from) * i / N, dy); i || !go ? d.lineTo(q[0], q[1]) : d.moveTo(q[0], q[1]); } }; const face = new Path2D(); curve(face, 0, 1, 0, true); curve(face, 1, 0, 1); face.closePath(); const lipLine = new Path2D(); curve(lipLine, 0, 1, 0, true); const foot = new Path2D(); curve(foot, .02, .98, 1, true);
    c.save(); c.lineJoin = c.lineCap = 'round'; const low = Math.max(...P0.map(q => q[1])), up = low - t.ry * 2.1, g = c.createLinearGradient(0, up, 0, low), tone = b.bank ? '#ffffff' : light(b.sun, .1); g.addColorStop(0, alpha(tone, 0)); g.addColorStop(1, alpha(tone, .72)); const mound = new Path2D(); curve(mound, 0, 1, 0, true); mound.quadraticCurveTo(t.x + t.rx * .5, up, t.x, up); mound.quadraticCurveTo(t.x - t.rx * .5, up, ...at(0)); c.fillStyle = g; c.fill(mound);
    c.save(); c.translate(3, 6); c.strokeStyle = b.bank ? 'rgba(50,80,130,.2)' : 'rgba(26,34,4,.26)'; c.lineWidth = 10; c.stroke(foot); c.restore(); c.strokeStyle = b.edge; c.lineWidth = 5; c.stroke(face); c.fillStyle = soil; c.fill(face); c.save(); c.clip(face); for (let i = 0; i <= N; i++) { const a = at(i / N, .56), e = at((i + 1) / N, .56), f = at((i + 1) / N, 1.3), h = at(i / N, 1.3); c.fillStyle = dark(soil, .24); c.beginPath(); c.moveTo(...a); c.lineTo(...e); c.lineTo(...f); c.lineTo(...h); c.fill(); }
    for (let i = 0; i < t.rx / 7; i++) { const q = at(.08 + r() * .84, .25 + r() * .6); c.fillStyle = r() < .5 ? light(soil, .3) : dark(soil, .4); c.beginPath(); c.ellipse(q[0], q[1], 2.4 + r() * 3, 1.5 + r() * 1.4, 0, 0, TAU); c.fill(); } c.restore();
    c.save(); c.translate(0, -1); c.strokeStyle = b.bank ? '#b9cde0' : dark(b.rim, .24); c.lineWidth = 6.4; c.stroke(lipLine); c.translate(0, -2.6); c.strokeStyle = b.bank ? '#ffffff' : light(b.sun, .22); c.lineWidth = 3.4; c.stroke(lipLine); c.restore();
    if (!b.bank && !b.lava) for (let i = 0; i < t.rx / 4.6; i++) { const q = at(.04 + r() * .92); tuftAt(c, q[0], q[1] + 2.4, .9 + r() * .55, r() < .55 ? dark(b.tuft, .14) : light(b.sun, .06), r); } c.restore();
  }

  /* Where the land may rise a little: away from roads, building plots, water, fields, walls and whatever has its fixed place */
  function relief(map, roads, b) {
    if (b.cave) return []; const r = rng(map.seed * 31 + 7), out = [], pts = []; roads.forEach(q => { for (let i = 0; i < q.p.length; i += 5) pts.push([...q.p[i], 47, 40]); }); for (const p of map.plots) pts.push([p[0], p[1], 72, 42]); pts.push([map.goal[0], map.goal[1] - 30, 104, 90]);
    for (const l of [map.ponds, (map.fields || []).map(f => f.p), (map.terraces || []).map(t => t.p.concat(t.p.map(q => [q[0], q[1] + t.h])))]) for (const p of l || []) for (let i = 0; i < p.length; i++) { const a = p[i], e = p[(i + 1) % p.length]; for (let k = 0; k < 5; k++) pts.push([a[0] + (e[0] - a[0]) * k / 5, a[1] + (e[1] - a[1]) * k / 5, 26, 24]); }
    for (const v of map.rivers || []) { const q = LS.path.build(v.p, 120); for (let i = 0; i < q.p.length; i += 5) pts.push([...q.p[i], v.w / 2 + 24, 30]); } for (const h of map.walls || []) for (const p of h.length > 1 ? LS.path.build(h, 10).p.filter((_, i) => i % 5 === 0) : h) pts.push([p[0], p[1], 34, 40]); for (const p of map.props) pts.push([p[1], p[2], 30, 20]);
    const deep = (x, y) => (map.ponds || []).some(p => inside(p, x, y)) || (map.fields || []).some(f => inside(f.p, x, y)) || (map.terraces || []).some(t => inside(t.p, x, y));
    for (let k = 0; k < 2600 && out.length < 11; k++) { const x = W.x0 + 60 + r() * (W.w - 120), y = -40 + r() * 800, rx = 58 + r() * 92, ry = rx * (.34 + r() * .12), h = 10 + r() * 7; if (deep(x, y) || pts.some(q => ((q[0] - x) / (rx + q[2])) ** 2 + ((q[1] - y - h * .5) / (ry + q[3])) ** 2 < 1) || out.some(q => ((q.x - x) / (rx + q.rx + 18)) ** 2 + ((q.y - y) / (ry + q.ry + 26)) ** 2 < 1)) continue; const n = 13, j = r() * TAU, tip = (r() - .5) * .5; out.push({ x, y, rx, ry, h, p: Array.from({ length: n }, (_, i) => { const k = i / (n - 1), a = Math.PI * (1 - k); return [x + Math.cos(a) * rx, y + Math.sin(a) * ry * (.8 + .16 * Math.sin(k * 7 + j)) + (k - .5) * tip * ry + (r() - .5) * 2.4]; }) }); }
    return out.sort((p, q) => p.y - q.y);
  }

  function inside(pts, x, y, pad = 0) { // point in polygon, with a rough margin
    let hit = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit; }
    if (!pad) return hit; let d = Infinity; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [ax, ay] = pts[j], [bx, by] = pts[i], l = (bx - ax) ** 2 + (by - ay) ** 2 || 1, t = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / l, 0, 1); d = Math.min(d, Math.hypot(ax + (bx - ax) * t - x, ay + (by - ay) * t - y)); }
    return pad > 0 ? hit || d < pad : hit && d > -pad;
  }

  /* Above the ground whatever grows or has a roof is a good deal bigger than the people in front of it */
  const GROW = [[/^(oak|pine|willow|mangrove)/, 1.36], [/^(dead|burnt|spire$|obsidian|cactus)/, 1.26], [/^(cottage|farm|cabin|lodge|watermill|crypt|stilthouse|minegate)/, 1.5], [/^(windmill|ruin|arch|crane|catapult|tent|statue|totem)/, 1.32], [/^(bush|fern|rock|spire_low|column|well|hay|cart|cage|warflag|banner|reeds|snowman|lamp|ice)/, 1.16]];
  const grown = (id, b) => b.cave ? 1 : (GROW.find(g => g[0].test(id)) || [0, 1])[1];

  /* Where loose scenery goes: never on the road, never in front of it, never over a building plot */
  function arrange(map, roads, hills = []) {
    const r = rng(map.seed * 77 + 5), out = [], samples = []; roads.forEach(q => { for (let i = 0; i < q.p.length; i += 4) samples.push(q.p[i]); });
    const wet = (x, y, pad = 0) => (map.rivers || []).some(v => { const q = v.road || (v.road = LS.path.build(v.p, 120)); return q.near(x, y).dist < v.w / 2 + pad; }) || (map.ponds || []).some(p => inside(p, x, y, pad)) || (map.pools || []).some(p => x > p[0] - 18 - pad && x < p[0] + p[2] + 18 + pad && y > p[1] - 18 - pad && y < p[1] + p[3] + 18 + pad) || (map.pits || []).some(p => Math.hypot((x - p[0]) / (p[2] * 1.06 + 8 + pad), (y - p[1]) / (p[3] * 1.06 + 8 + pad)) < 1);
    const crop = (x, y) => (map.fields || []).some(f => inside(f.p, x, y, 10)), cave = BIOME[map.biome].cave, high = (x, y) => hills.some(t => t.p.some(q => Math.abs(q[0] - x) < 16 && y > q[1] - 5 && y < q[1] + t.h + 9)) || (map.terraces || []).some(t => cave ? inside(t.p, x, y, 18) || inside(t.p, x, y - t.h - 8, 18) : !inside(t.p, x, y, -8) && inside(t.p, x, y - t.h - 6, 6));
    const keep = (map.walls || []).flatMap(h => (h.length > 1 && (h[0][0] !== h[1][0] || h[0][1] !== h[1][1]) ? LS.path.build(h, 10).p.filter((_, i) => i % 5 === 0) : [h[0]]));
    const fits = (id, x, y, s, gap, mode) => {
      const b = LS.props[id].box, w = b.w * U * s, h = -b.y * U * s, half = w * (/^(mang|willow|cap_|coral)/.test(id) ? .5 : .39);
      for (const p of samples) { const dx = Math.abs(p[0] - x), dy = y - p[1]; if (Math.hypot(dx, dy * 1.2) < 42 + half) return false; if (h > 26 && dx < half + 20 && dy > 0 && dy < h + 22) return false; }
      for (const p of map.plots) { const dx = Math.abs(p[0] - x), dy = y - p[1]; if (Math.hypot(dx, dy * 1.3) < 48 + half) return false; if (dx < half + 40 && dy > 0 && dy < h + 18) return false; }
      for (const q of keep) if (Math.hypot(q[0] - x, (q[1] - 8 - y) * 1.1) < 26 + half) return false;
      if (Math.abs(map.goal[0] - x) < 84 + half && y > map.goal[1] - 26 && y < map.goal[1] + 60 + h) return false;
      for (const q of out) { if (q.fix) { const B = LS.props[q.id].box, qw = B.w * U * q.s * .42, qh = -B.y * U * q.s; if (Math.abs(q.x - x) < qw + w * .4 && ((y >= q.y - 4 && y - h < q.y + 4) || (y < q.y && q.y - qh < y - h * .3))) return false; } const dx = q.x - x, dy = (q.y - y) * 1.5, min = Math.max(gap, 0) * .5 + q.gap * .5; if (dx * dx + dy * dy < min * min) return false; }
      if (mode === 'water') return wet(x, y, -16); if (mode === 'shore') return !wet(x, y, -10) && wet(x, y, 14); return !wet(x, y, 20) && !high(x, y) && !crop(x, y);
    };
    const B = BIOME[map.biome]; for (const [id, x, y, s] of map.props) out.push({ id, x, y, s: (s || 1) * grown(id, B), gap: LS.props[id].box.w * .5, v: (x * 7 + y * 3) & 3, seed: x * 31 + y, m: 1, fix: 1 });
    // trees come in clumps, the way they do in the genre: a centre first, then its neighbours
    for (const [id, n, gap0, mode] of map.scatter) { const G = grown(id, B), gap = gap0 * (1 + (G - 1) * .5); let done = 0; for (let k = 0; k < n * 40 && done < n; k++) { let x = W.x0 + 10 + r() * (W.w - 20), y = W.y0 + 40 + r() * (W.h - 60); if (mode === 'edge') { const q = r(); if (q < .42) y = -20 + r() * 92; else if (q < .72) y = 668 + r() * 120; else { x = q < .86 ? -130 + r() * 170 : 1240 + r() * 170; y = -20 + r() * 800; } } const group = mode === 'clump' || mode === 'edge' ? 3 + (r() * 3 | 0) : 1; for (let g = 0; g < group && done < n; g++) { const px = x + (g ? (r() - .5) * gap * 2.5 : 0), py = y + (g ? (r() - .5) * gap * 1.5 : 0), s = (.84 + r() * .34) * G; if (py < W.y0 + 30 || py > W.y0 + W.h || !fits(id, px, py, s, group > 1 ? gap * .62 : gap, mode)) continue; out.push({ id, x: px, y: py, s, gap: group > 1 ? gap * .62 : gap, v: (r() * 4) | 0, seed: (r() * 1e6) | 0, m: r() < .5 && !/^(sign|cottage|farm|lamp|cabin|crypt|stilt|minegate|warflag|banner|mill|water|wind|keep)/.test(id) ? -1 : 1 }); done++; } } }
    return out.sort((a, b) => a.y - b.y);
  }

  let sprites = new Map(); // the scenery of the battlefield that is being painted
  function propSprite(q, res) { const def = LS.props[q.id], s = Math.round(q.s * 10) / 10, key = [q.id, q.v, q.seed % 3, s, res].join(); let k = sprites.get(key); if (!k) { k = cutout(def.box, U * s, res, g => def.draw(g, rng((q.seed % 3) * 17 + q.v + 3), q.v), { rim: .9 }); sprites.set(key, k); } return k; }

  function paint(map, res) {
    sprites = new Map(); const b = BIOME[map.biome], r = rng(map.seed), roads = map.roads.map(p => LS.path.build(p, map.r)), k = canvas(W.w * res, W.h * res), c = k.getContext('2d'); c.scale(res, res); c.translate(-W.x0, -W.y0);
    ground(c, r, b); (map.fields || []).forEach(f => field(c, r, f, b)); const ripples = [];
    for (const v of map.rivers || []) { const q = v.road = LS.path.build(v.p, 120), B = bounds(v.p); if (v.void) { LS.floors.chasm(c, r, ribbon(q, v.w / 2, map.seed, 9), b, [B[0] - 80, B[1], B[2] + 160, B[3]]); continue; } water(c, r, b, ribbon(q, v.w / 2, map.seed, 6), [B[0] - 80, B[1], B[2] + 160, B[3]]); for (let d = 30; d < q.len; d += 34) { const s = q.at(d, (r() - .5) * v.w * .7); ripples.push([s.x, s.y, r() * 9, s.dx, s.dy]); } }
    for (const p of map.ponds || []) { const B = bounds(p); water(c, r, b, blob(p), B); for (let i = 0; i < B[2] * B[3] / 5200; i++) { const x = B[0] + r() * B[2], y = B[1] + r() * B[3]; if (inside(p, x, y, -14)) ripples.push([x, y, r() * 9, 0, 0]); } }
    for (const [x, y, rx, ry] of map.pits || []) LS.floors.chasm(c, r, splotch(rng(map.seed), x, y, rx, ry, 15, .14), b, [x - rx * 1.2, y - ry * 1.2, rx * 2.4, ry * 2.4]);
    (map.terraces || []).forEach(t => b.cave || terrace(c, r, t, b)); const hills = relief(map, roads, b); for (const t of hills) ledge(c, r, t, b); for (const q of map.mosaics || []) mosaic(c, r, b, ...q); for (const q of map.pools || []) pool(c, r, b, q, ripples); paintRoad(c, r, map, map.finale ? map.roads.map(p => LS.path.build([...p, map.goal], map.r)) : roads, b, res); for (const i in map.from || {}) if (map.from[i] === 'chasm') brink(c, r, roads[i].at(5), b); (map.bridges || []).forEach(q => bridge(c, q[0], q[1], q[2], b)); if (b.cave) (map.terraces || []).forEach(t => LS.floors.crag(c, r, t, b));
    // scenery: shadows first, then walls and quiet props back to front; the rest goes to the view
    const props = arrange(map, roads, hills), lights = [], live = [], still = (map.walls || []).map(h => ({ wall: h, y: Math.max(...h.map(p => p[1])) })), near = q => { const B = LS.props[q.id].box, h = -B.y * U * q.s, w = B.w * U * q.s * .5; return h > 20 && (roads.some(z => z.p.some(p => Math.abs(p[0] - q.x) < w + 14 && q.y - p[1] > -8 && q.y - p[1] < h + 18)) || map.plots.some(p => Math.abs(p[0] - q.x) < w + 40 && Math.abs(q.y - p[1]) < h + 40)); };
    if (!b.cave && !b.lava) for (const q of props) if (/^(oak|pine|willow|mang|dead)/.test(q.id)) { const w = LS.props[q.id].box.w * U * q.s, m = rng(q.seed | 0); c.fillStyle = b.bank ? 'rgba(120,150,190,.22)' : alpha(dark(b.shade, .3), .4); c.fill(splotch(m, q.x, q.y - 2, w * .62, w * .27, 9)); } // the ground is darker where trees stand close together
    for (const q of props) { const B = LS.props[q.id].box, w = B.w * U * q.s; if (/lily|boat|fall/.test(q.id)) continue; c.fillStyle = b.lava ? 'rgba(20,8,6,.34)' : 'rgba(40,52,8,.27)'; c.beginPath(); c.ellipse(q.x + w * .07, q.y + 1, w * (/^(oak|pine|willow|mang|dead|burnt|cactus|lamp|sign|reeds|totem|warflag|banner)/.test(q.id) ? .27 : .43), w * (/^(oak|pine|willow|mang)/.test(q.id) ? .12 : .15) + 1, 0, 0, TAU); c.fill(); }
    for (const q of props) { const def = LS.props[q.id]; if (def.glow) lights.push({ x: q.x + def.glow[0] * U * q.s * q.m, y: q.y + def.glow[1] * U * q.s, r: def.glow[2] * q.s * .7, c: def.glow[3], a: def.glow[4] }); if (def.sway || def.parts || near(q)) live.push({ x: q.x, y: q.y, m: q.m, s: q.s, id: q.id, spr: propSprite(q, res), sway: def.sway || 0, ph: (q.seed % 97) / 97 * TAU, parts: def.parts }); else still.push(q); }
    for (const q of still.sort((u, v) => u.y - v.y)) { if (q.wall) { rampart(c, r, q.wall, (x, y) => !roads.some(z => z.p.some(p => Math.abs(p[0] - x) < 54 && p[1] > y - 92 && p[1] < y + 46)) && !map.plots.some(p => Math.abs(p[0] - x) < 74 && p[1] > y - 100 && p[1] < y + 60) && Math.hypot(map.goal[0] - x, map.goal[1] - y) > 150 && !map.props.some(p => Math.abs(p[1] - x) < 44 && p[2] > y - 60 && p[2] < y + 26)); continue; } const s = propSprite(q, res); c.save(); c.translate(q.x, q.y); c.scale(q.m, 1); c.drawImage(s.img, -s.ox, -s.oy, s.w, s.h); c.restore(); }
    if (b.gloom) LS.floors.gloom(c, W, b, roads, lights, map);
    if (b.dusk) { const g = c.createRadialGradient(620, 330, 330, 640, 360, 1000); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, b.dusk); c.fillStyle = g; c.fillRect(W.x0, W.y0, W.w, W.h); } else { const g = c.createRadialGradient(620, 330, 520, 640, 360, 1060); g.addColorStop(0, 'rgba(20,40,0,0)'); g.addColorStop(1, b.bank ? 'rgba(40,70,120,.20)' : 'rgba(30,50,0,.22)'); c.fillStyle = g; c.fillRect(W.x0, W.y0, W.w, W.h); }
    const shown = new Set(live.map(q => q.spr)); for (const s of sprites.values()) if (!shown.has(s)) free(s.img);
    return { img: k, roads, lights, live, ripples, biome: b, W, free() { free(k); for (const s of shown) free(s.img); } };
  }

  LS.board = { paint, W, BIOME, U, blob, bounds, inside, splotch, ribbon, water, tuftAt, ground };
})();
