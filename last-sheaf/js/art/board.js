/* Paints a whole board once: ground, fields, water, road, scenery, light. Everything is layered paper. */
(function () {
  'use strict';
  const { TAU, rng, clamp } = LS.util;
  const A = LS.paint, { P, light, dark, alpha, canvas, cutout, line } = A;
  const W = { x0: -200, y0: -120, w: 1680, h: 960 };           // everything that gets painted
  const EDGE = '#fff3d8';

  const BIOME = {
    wheat: { base: '#b5b04e', tints: ['#c6bb58', '#a6a547', '#d2c164', '#999b42', '#c0a94e'], road: '#cd9763', tuft: ['#8d9438', '#c7b34a', '#a3a03f'], sun: 'rgba(255,236,168,.36)', dusk: 'rgba(84,30,74,.30)' },
    orchard: { base: '#93b04c', tints: ['#a3bc58', '#84a244', '#b2c566', '#7b983f', '#9fa84a'], road: '#c98f62', tuft: ['#6f8f38', '#a7bd52', '#86a344'], sun: 'rgba(255,244,190,.34)', dusk: 'rgba(60,34,80,.28)' },
    river: { base: '#7fae5c', tints: ['#90bb68', '#719f52', '#9ec676', '#68954c', '#8aa958'], road: '#cfa06e', tuft: ['#5f8a40', '#95b95c', '#76a04a'], water: '#4f9db3', sun: 'rgba(255,248,205,.32)', dusk: 'rgba(40,40,96,.28)' },
    garden: { base: '#7faa55', tints: ['#8bb55f', '#74a04d', '#94bd69', '#6d984a'], stripes: true, road: '#dfcba0', gravel: true, tuft: ['#5f8a40', '#8fb458', '#6f9c47'], sun: 'rgba(255,246,200,.32)', dusk: 'rgba(40,36,86,.26)' },
    moor: { base: '#94799a', tints: ['#a488a8', '#856c8d', '#9a8a78', '#8c8a62', '#ae94ae'], road: '#bd9d80', tuft: ['#7d7a52', '#9c6a98', '#a69a68'], water: '#56607f', sun: 'rgba(255,220,196,.32)', dusk: 'rgba(44,26,84,.36)', fog: 'rgba(232,216,236,.20)' },
    fen: { base: '#4f8a72', tints: ['#5a977c', '#437a66', '#639f78', '#3b6e60', '#6f9a66'], road: '#b07d50', planks: true, tuft: ['#3f7458', '#74a06a', '#557f52'], water: '#2f6478', sun: 'rgba(190,244,214,.20)', dusk: 'rgba(16,24,72,.46)', night: .22 },
    quarry: { base: '#dcbd8c', tints: ['#e6cb9d', '#cfae7c', '#eed7ae', '#c9a271', '#d8b98f'], road: '#c98457', cliff: '#f1e6d0', tuft: ['#9d9a4a', '#b9a859', '#8c8a45'], sun: 'rgba(255,246,214,.42)', dusk: 'rgba(100,40,66,.28)' },
    fair: { base: '#a3b758', tints: ['#b1c365', '#95aa4d', '#bccb74', '#8b9f48', '#b4b45a'], road: '#e2bd88', confetti: true, tuft: ['#7d9a3f', '#b0c25c', '#93a94a'], sun: 'rgba(255,240,186,.36)', dusk: 'rgba(92,30,86,.26)' },
    snow: { base: '#dfe9f3', tints: ['#eaf2f9', '#d2dfed', '#f4f8fc', '#c8d8e9', '#dde3f0'], road: '#b8a0a0', snowbank: true, cliff: '#c3cfe2', cliffTop: '#eef4fa', tuft: ['#b9cbe0', '#a5bad4', '#cddbea'], water: '#9ccbe2', ice: true, sun: 'rgba(255,240,222,.42)', dusk: 'rgba(48,52,120,.26)' },
    night: { base: '#5d4a72', tints: ['#69557f', '#524066', '#756088', '#4a3a5e', '#6d5a6c'], road: '#9a7a7e', tuft: ['#46385a', '#7d6a80', '#5d4c6e'], sun: 'rgba(255,170,120,.22)', dusk: 'rgba(14,8,48,.52)', night: .20, moon: true }
  };

  /* Smooth closed outline through a few points */
  function blob(pts) {
    const n = pts.length, d = new Path2D(), m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let s = m(pts[n - 1], pts[0]); d.moveTo(s[0], s[1]);
    for (let i = 0; i < n; i++) { const e = m(pts[i], pts[(i + 1) % n]); d.quadraticCurveTo(pts[i][0], pts[i][1], e[0], e[1]); } d.closePath(); return d;
  }
  const bounds = pts => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); const x = Math.min(...xs), y = Math.min(...ys); return [x, y, Math.max(...xs) - x, Math.max(...ys) - y]; };

  function dabs(c, r, x, y, w, h, cols, n, flow = 0, a = .5, size = 1) {
    for (let i = 0; i < n; i++) {
      const px = x + r() * w, py = y + r() * h, an = flow + Math.sin(px * .006 + py * .003) * .5 + (r() - .5) * .4;
      c.fillStyle = alpha(cols[(r() * cols.length) | 0], a * (.5 + r() * .6)); c.beginPath(); c.ellipse(px, py, (8 + r() * 22) * size, (2.4 + r() * 5) * size, an, 0, TAU); c.fill();
    }
  }

  /* A sheet of paper laid on the board: soft shadow, cream cut edge, then its paint */
  function sheet(c, path, col, o = {}) {
    c.save(); c.shadowColor = 'rgba(46,18,54,.42)'; c.shadowBlur = o.blur ?? 10; c.shadowOffsetX = (o.sx ?? 4) * c.__res; c.shadowOffsetY = (o.sy ?? 5) * c.__res;
    c.strokeStyle = EDGE; c.lineWidth = o.edge ?? 5; c.lineJoin = 'round'; c.stroke(path); c.fillStyle = EDGE; c.fill(path); c.restore();
    c.save(); c.clip(path); c.fillStyle = col; c.fill(path); if (o.paint) o.paint(c); c.restore();
  }

  function field(c, r, f, b) {
    const path = blob(f.p), [x, y, w, h] = bounds(f.p), diag = Math.hypot(w, h), k = f.k;
    const base = { wheat: '#e0ac42', plough: '#a3683f', grass: light(b.base, .16), cabbage: '#8a6a44', flowers: '#6f9c4a', heather: '#a5679e', stubble: '#7d6450', checker: '#f0dcae' }[k];
    sheet(c, path, base, { blur: 7, sx: 2, sy: 3, edge: 3.4, paint() {
      dabs(c, r, x, y, w, h, [light(base, .2), dark(base, .12), base], Math.min(900, w * h / 420), f.a, .5);
      c.translate(x + w / 2, y + h / 2); c.rotate(f.a);
      const gap = { wheat: 9, plough: 13, grass: 26, cabbage: 24, flowers: 17, heather: 14, stubble: 12, checker: 34 }[k];
      for (let v = -diag / 2, j = 0; v < diag / 2; v += gap, j++) {
        if (k === 'checker') { for (let u = -diag / 2, i = 0; u < diag / 2; u += gap, i++) if ((i + j) % 2) { c.fillStyle = 'rgba(207,63,52,.72)'; c.fillRect(u, v, gap, gap); } continue; }
        if (k === 'grass') { if (j % 2) { c.fillStyle = alpha(dark(base, .16), .34); c.fillRect(-diag / 2, v, diag, gap); } continue; }
        if (k === 'plough' || k === 'cabbage') { c.strokeStyle = alpha(dark(base, .34), .7); c.lineWidth = 4; c.beginPath(); for (let u = -diag / 2; u <= diag / 2; u += 20) c.lineTo(u, v + Math.sin(u * .05 + j) * 1.5); c.stroke(); c.strokeStyle = alpha(light(base, .26), .7); c.lineWidth = 2; c.beginPath(); for (let u = -diag / 2; u <= diag / 2; u += 20) c.lineTo(u, v - 4 + Math.sin(u * .05 + j) * 1.5); c.stroke(); }
        const st = { wheat: 5, stubble: 7, cabbage: 21, flowers: 13, heather: 8 }[k]; if (!st) continue;
        for (let u = -diag / 2; u < diag / 2; u += st) {
          const q = r(), xx = u + q * 3, yy = v + (r() - .5) * 3;
          if (k === 'wheat') { c.strokeStyle = q < .4 ? '#c48c2c' : q < .8 ? '#f3cd68' : '#fbe59b'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(xx, yy + 5); c.lineTo(xx + 1.6, yy - 3 - q * 3); c.stroke(); }
          else if (k === 'stubble') { c.strokeStyle = q < .5 ? '#5a4640' : '#a58662'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(xx, yy + 3); c.lineTo(xx + 1, yy - 3); c.stroke(); }
          else if (k === 'cabbage') { c.fillStyle = '#6f9c50'; c.beginPath(); c.arc(xx, yy - 3, 7, 0, TAU); c.fill(); c.fillStyle = '#a9cc74'; c.beginPath(); c.arc(xx - 1, yy - 4.4, 4.2, 0, TAU); c.fill(); c.strokeStyle = '#5a8440'; c.lineWidth = 1; c.beginPath(); c.arc(xx - 1, yy - 4, 2.4, 0, 4); c.stroke(); }
          else { const col = k === 'heather' ? ['#c284bc', '#8a4a86', '#b06aa8'][(q * 3) | 0] : ['#e06a8a', '#f7e2a0', '#f3ecdc', '#c9304f', '#8a6ab8'][(((j * 7) % 5) + 5) % 5]; c.fillStyle = col; c.beginPath(); c.arc(xx, yy, k === 'heather' ? 2.6 : 3.3, 0, TAU); c.fill(); if (k === 'flowers') { c.fillStyle = '#fff3d8'; c.beginPath(); c.arc(xx - .6, yy - .6, 1.1, 0, TAU); c.fill(); } }
        }
      }
    } });
  }

  function waterPaint(c, r, b, x, y, w, h, path) {
    const col = b.water || '#4f9db3'; dabs(c, r, x, y, w, h, [light(col, .22), dark(col, .16), col], Math.min(700, w * h / 500), 0, .5);
    c.strokeStyle = 'rgba(38,16,60,.42)'; c.lineWidth = 20; c.save(); c.translate(3, 6); c.stroke(path); c.restore(); c.strokeStyle = alpha(light(col, .5), .5); c.lineWidth = 5; c.stroke(path);
    const n = w * h / (b.ice ? 2600 : 1500); for (let i = 0; i < n; i++) { const px = x + r() * w, py = y + r() * h, L = 8 + r() * 18; c.strokeStyle = alpha(b.ice ? '#ffffff' : light(col, .62), .3 + r() * .4); c.lineWidth = 1.6; c.beginPath(); if (b.ice) { c.moveTo(px, py); c.lineTo(px + L, py - L * .4); c.lineTo(px + L * 1.5, py + L * .1); } else { c.moveTo(px, py); c.quadraticCurveTo(px + L * .25, py - 3, px + L * .5, py); c.quadraticCurveTo(px + L * .75, py + 3, px + L, py); } c.stroke(); }
  }

  /* Outline of a road with slightly uneven, hand-cut edges */
  function ribbon(road, half, seed, amp = 2.6) {
    const L = [], R = [], n = road.p.length, w = i => half + Math.sin(i * .11 + seed) * amp * .6 + Math.sin(i * .043 + seed * 2.7) * amp;
    for (let i = 0; i < n; i += 3) { const q = road.at(i * LS.path.STEP), a = w(i), b = w(i + 97); L.push([q.x + q.dy * a, q.y - q.dx * a]); R.push([q.x - q.dy * b, q.y + q.dx * b]); }
    const d = new Path2D(); L.forEach((p, i) => i ? d.lineTo(p[0], p[1]) : d.moveTo(p[0], p[1])); R.reverse().forEach(p => d.lineTo(p[0], p[1])); d.closePath(); return d;
  }

  function paintRoad(c, r, map, roads, b) {
    const half = 30, rib = roads.map((q, i) => ribbon(q, half, map.seed + i * 5)), [gx, gy] = map.goal;
    if (map.finale) rib.push(blob(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * TAU, k = 1 + Math.sin(i * 2.4) * .045; return [gx + Math.cos(a) * 104 * k, gy - 4 + Math.sin(a) * 70 * k]; })));
    c.save(); c.shadowColor = 'rgba(46,18,54,.40)'; c.shadowBlur = 8; c.shadowOffsetX = 3 * c.__res; c.shadowOffsetY = 4 * c.__res; c.lineJoin = 'round'; c.strokeStyle = b.snowbank ? '#ffffff' : EDGE; c.lineWidth = b.snowbank ? 13 : 6; for (const q of rib) c.stroke(q); c.restore();
    for (const q of rib) { c.fillStyle = b.road; c.fill(q); }
    const all = new Path2D(); rib.forEach(q => all.addPath(q));
    c.save(); c.clip(all, 'nonzero');
    roads.forEach((q, ri) => {
      for (let d = 0; d < q.len; d += 2.6) { const o = (r() - .5) * half * 2, s = q.at(d + r() * 6, o); c.fillStyle = alpha(r() < .5 ? light(b.road, .3) : dark(b.road, .16), .16 + r() * .22); c.beginPath(); c.ellipse(s.x, s.y, 7 + r() * 13, 2 + r() * 3.4, Math.atan2(s.dy, s.dx), 0, TAU); c.fill(); }
      if (b.planks) { for (let d = 0, i = 0; d < q.len; d += 13, i++) { const s = q.at(d + 6), k = [b.road, light(b.road, .14), dark(b.road, .1), light(b.road, .07)][(r() * 4) | 0]; c.save(); c.translate(s.x, s.y); c.rotate(Math.atan2(s.dy, s.dx)); c.fillStyle = dark(b.road, .45); c.fillRect(-7, -36, 14.5, 72); c.fillStyle = k; c.fillRect(-6, -34 + r() * 3, 12, 65 + r() * 4); c.strokeStyle = alpha(dark(b.road, .4), .45); c.lineWidth = 1; c.beginPath(); c.moveTo(-2, -30); c.lineTo(-1, 28); c.moveTo(3, -24); c.lineTo(3, 20); c.stroke(); c.fillStyle = '#4a2c2f'; c.beginPath(); c.arc(0, -25, 1.5, 0, TAU); c.arc(0, 25, 1.5, 0, TAU); c.fill(); c.restore(); } return; }
      for (const off of [-12, 12]) { c.strokeStyle = alpha(dark(b.road, .32), .34); c.lineWidth = 5; c.lineCap = 'round'; let on = false; c.beginPath(); for (let d = 0; d < q.len; d += 8) { const s = q.at(d, off + Math.sin(d * .02 + ri) * 2), draw = Math.sin(d * .013 + off) > -.55; if (draw && on) c.lineTo(s.x, s.y); else c.moveTo(s.x, s.y); on = draw; } c.stroke(); }
      for (let d = 0; d < q.len; d += b.gravel ? 3 : 15) { const s = q.at(d, (r() - .5) * half * 1.9), z = b.gravel ? .8 + r() * 1.4 : 1.2 + r() * 2.6; c.fillStyle = r() < .5 ? light(b.road, .5) : dark(b.road, .28); c.beginPath(); c.ellipse(s.x, s.y, z * 1.3, z, 0, 0, TAU); c.fill(); }
      if (b.confetti) for (let d = 0; d < q.len; d += 7) { const s = q.at(d, (r() - .5) * half * 1.9); c.fillStyle = ['#cf3f34', '#3f8f86', '#e6ad3a', '#e06a8a', '#7a4a8a'][(r() * 5) | 0]; c.save(); c.translate(s.x, s.y); c.rotate(r() * 6); c.fillRect(-2.4, -1.2, 4.8, 2.4); c.restore(); }
      if (b.snowbank) for (let d = 0; d < q.len; d += 17) for (const m of [-9, 9]) { const s = q.at(d + m, m); c.fillStyle = 'rgba(94,74,96,.32)'; c.beginPath(); c.ellipse(s.x, s.y, 4.4, 2.4, Math.atan2(s.dy, s.dx), 0, TAU); c.fill(); }
    });
    if (map.finale) for (let i = 0; i < 230; i++) { const a = r() * TAU, k = .45 + r() * .55; c.fillStyle = alpha(r() < .5 ? light(b.road, .3) : dark(b.road, .16), .16 + r() * .22); c.beginPath(); c.ellipse(gx + Math.cos(a) * 104 * k, gy + Math.sin(a) * 70 * k, 7 + r() * 13, 2 + r() * 3, Math.atan2(Math.cos(a) * 70, -Math.sin(a) * 104), 0, TAU); c.fill(); }
    c.save(); c.translate(3, 4); c.strokeStyle = 'rgba(60,22,48,.20)'; c.lineWidth = 13; for (const q of rib) if (rib.length === 1) c.stroke(q); c.restore(); c.restore();
  }

  function bridge(c, x, y, w) {
    const h = 74, x0 = x - w / 2; c.save(); c.shadowColor = 'rgba(30,10,50,.5)'; c.shadowBlur = 10; c.shadowOffsetY = 9 * c.__res; c.shadowOffsetX = 5 * c.__res; c.fillStyle = EDGE; c.beginPath(); c.roundRect(x0 - 3, y - h / 2 - 3, w + 6, h + 6, 6); c.fill(); c.restore();
    for (let i = 0, px = x0; px < x0 + w; px += 12, i++) { c.fillStyle = ['#b98350', '#a87344', '#c4905c'][i % 3]; c.fillRect(px, y - h / 2, 11, h); c.fillStyle = 'rgba(70,30,40,.28)'; c.fillRect(px + 8.6, y - h / 2, 2.4, h); }
    for (const s of [-1, 1]) { const yy = y + s * (h / 2 - 3); c.fillStyle = '#6b3f2a'; c.fillRect(x0 - 4, yy - 4, w + 8, 8); c.fillStyle = '#c98f52'; c.fillRect(x0 - 4, yy - 4, w + 8, 4); for (let px = x0; px <= x0 + w; px += w / 4) { c.fillStyle = EDGE; c.fillRect(px - 6, yy - 20, 12, 25); c.fillStyle = '#6b3f2a'; c.fillRect(px - 4.4, yy - 18.4, 8.8, 22); c.fillStyle = '#c98f52'; c.fillRect(px - 4.4, yy - 18.4, 5, 22); } c.fillStyle = '#8a5632'; c.fillRect(x0 - 4, yy - 15, w + 8, 4.4); }
  }

  function hedgeRow(c, r, pts) {
    const road = LS.path.build(pts.length > 1 && (pts[0][0] !== pts[1][0] || pts[0][1] !== pts[1][1]) ? pts : [[pts[0][0] - 14, pts[0][1]], [pts[0][0] + 14, pts[0][1]]], 16);
    const lay = (dy, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); road.p.forEach((p, i) => i ? c.lineTo(p[0], p[1] + dy) : c.moveTo(p[0], p[1] + dy)); c.stroke(); };
    c.save(); c.shadowColor = 'rgba(40,14,52,.45)'; c.shadowBlur = 9; c.shadowOffsetX = 9 * c.__res; c.shadowOffsetY = 7 * c.__res; lay(3, 41, EDGE); c.restore(); lay(-17, 41, EDGE); lay(3, 36, '#35582f'); lay(-4, 36, '#3f6836'); lay(-10, 36, '#47733b'); lay(-17, 36, '#5c8c44');
    for (let i = 0; i < road.p.length; i++) for (let k = 0; k < 3; k++) { const o = (r() - .5) * 32, p = road.p[i]; c.strokeStyle = r() < .5 ? 'rgba(134,178,86,.85)' : 'rgba(54,92,46,.75)'; c.lineWidth = 1.7; const x = p[0] + (r() - .5) * 6, y = p[1] - 17 + o * .92; c.beginPath(); c.moveTo(x - 3, y); c.quadraticCurveTo(x, y - 4, x + 3, y); c.stroke(); }
    for (let i = 4; i < road.p.length; i += 9) { const p = road.p[i]; if (r() < .5) { c.fillStyle = r() < .6 ? '#e06a8a' : '#fff3d8'; c.beginPath(); c.arc(p[0] + (r() - .5) * 26, p[1] - 17 + (r() - .5) * 24, 2.9, 0, TAU); c.fill(); } }
  }

  function terrace(c, r, t, b) {
    const path = blob(t.p), [x, y, w, h] = bounds(t.p), wall = b.cliff, top = b.cliffTop || light(b.base, .26);
    c.save(); c.shadowColor = 'rgba(46,18,54,.5)'; c.shadowBlur = 16; c.shadowOffsetX = 12 * c.__res; c.shadowOffsetY = 10 * c.__res; c.translate(0, t.h); c.fillStyle = EDGE; c.strokeStyle = EDGE; c.lineWidth = 5; c.fill(path); c.stroke(path); c.restore();
    for (let k = t.h; k > 0; k -= 2) { c.save(); c.translate(0, k); c.fillStyle = k > t.h * .66 ? dark(wall, .26) : k > t.h * .33 ? dark(wall, .15) : dark(wall, .05); c.fill(path); c.restore(); }
    c.save(); c.translate(0, t.h); c.clip(path); c.translate(0, -t.h); for (let i = 0; i < w / 7; i++) { const px = x + r() * w, py = y + r() * (h + t.h); c.strokeStyle = r() < .5 ? alpha(dark(wall, .38), .4) : 'rgba(255,255,255,.55)'; c.lineWidth = 1.4 + r() * 2; c.beginPath(); c.moveTo(px, py); c.lineTo(px + (r() - .5) * 5, py + 10 + r() * 20); c.stroke(); } c.restore();
    c.strokeStyle = EDGE; c.lineWidth = 5; c.lineJoin = 'round'; c.stroke(path); c.save(); c.clip(path); c.fillStyle = top; c.fill(path); dabs(c, r, x, y, w, h, [light(top, .3), dark(top, .08), top, b.base], w * h / 420, .1, .5); c.strokeStyle = alpha(dark(top, .3), .28); c.lineWidth = 11; c.stroke(path); c.restore();
  }

  function bunting(c, a, b, seed) {
    const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 15), cols = ['#cf3f34', '#f7ecd2', '#3f8f86', '#e6ad3a'], at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * 20 - 46];
    for (const p of [a, b]) { line(c, `M${p[0]} ${p[1]} L${p[0]} ${p[1] - 50}`, EDGE, 7); line(c, `M${p[0]} ${p[1]} L${p[0]} ${p[1] - 50}`, '#8a5632', 4); A.dot(c, p[0], p[1] - 51, 3.4, '#e6ad3a'); }
    c.strokeStyle = '#6b3f2a'; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i <= n; i++) { const p = at(i / n); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke();
    for (let i = 0; i < n; i++) { const p = at((i + .5) / n); c.fillStyle = EDGE; c.beginPath(); c.moveTo(p[0] - 7, p[1] - 1); c.lineTo(p[0] + 7, p[1] - 1); c.lineTo(p[0], p[1] + 14); c.fill(); c.fillStyle = cols[(i + seed) % 4]; c.beginPath(); c.moveTo(p[0] - 5, p[1]); c.lineTo(p[0] + 5, p[1]); c.lineTo(p[0], p[1] + 11); c.fill(); }
  }

  /* Decide where loose scenery goes: never on the road, never in front of it, never over a building plot */
  function arrange(map, roads) {
    const r = rng(map.seed * 77 + 5), U = .5, out = [], samples = []; roads.forEach(q => { for (let i = 0; i < q.p.length; i += 4) samples.push(q.p[i]); });
    const wet = (x, y, pad = 0) => (map.rivers || []).some(v => { const q = v.road || (v.road = LS.path.build(v.p, 120)); return q.near(x, y).dist < v.w / 2 + pad; }) || (map.ponds || []).some(p => inside(p, x, y, pad));
    const high = (x, y, H) => (map.terraces || []).some(t => { const e = inside(t.p, x, y, -8), wall = !e && inside(t.p, x, y - t.h - 6, 6); return wall; });
    const keep = map.hedges ? map.hedges.flatMap(h => { const q = h.length > 1 && (h[0][0] !== h[1][0] || h[0][1] !== h[1][1]) ? LS.path.build(h, 16).p : [h[0]]; return q.filter((_, i) => i % 5 === 0); }) : [];
    const fits = (id, x, y, s, gap, mode) => {
      const b = LS.props[id].box, w = b.w * U * s, h = -b.y * U * s, half = w * .36;
      for (const p of samples) { const dx = Math.abs(p[0] - x), dy = y - p[1]; if (Math.hypot(dx, dy * 1.2) < 40 + half) return false; if (h > 26 && dx < half + 16 && dy > 0 && dy < h + 12) return false; }
      for (const p of map.plots) { const dx = Math.abs(p[0] - x), dy = y - p[1]; if (Math.hypot(dx, dy * 1.3) < 48 + half) return false; if (dx < half + 34 && dy > 0 && dy < h + 6) return false; }
      for (const q of keep) if (Math.hypot(q[0] - x, (q[1] - 8 - y) * 1.1) < 26 + half) return false;
      if (Math.hypot(map.goal[0] - x, (map.goal[1] - y) * 1.2) < 84 + half) return false;
      for (const q of out) { const dx = q.x - x, dy = (q.y - y) * 1.5, min = Math.max(gap, 0) * .5 + q.gap * .5; if (dx * dx + dy * dy < min * min) return false; }
      const in0 = wet(x, y, 14); if (mode === 'water') return wet(x, y, -16); if (mode === 'shore') return !wet(x, y, -10) && wet(x, y, 12); return !in0 && !high(x, y, h);
    };
    for (const [id, x, y, s] of map.props) out.push({ id, x, y, s: s || 1, gap: LS.props[id].box.w * .5, v: (x * 7 + y * 3) & 3, seed: x * 31 + y, m: 1 });
    for (const [id, n, gap, mode] of map.scatter) { let done = 0; for (let k = 0; k < n * 40 && done < n; k++) { const x = W.x0 + 10 + r() * (W.w - 20), y = W.y0 + 40 + r() * (W.h - 60), s = .84 + r() * .34; if (fits(id, x, y, s, gap, mode)) { out.push({ id, x, y, s, gap, v: (r() * 4) | 0, seed: (r() * 1e6) | 0, m: r() < .5 && !/^(sign|house|cottage|lamp)/.test(id) ? -1 : 1 }); done++; } } }
    return out.sort((a, b) => a.y - b.y);
  }
  function inside(pts, x, y, pad = 0) { // point in polygon, with a rough margin
    let hit = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit; }
    if (!pad) return hit; let d = Infinity; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [ax, ay] = pts[j], [bx, by] = pts[i], l = (bx - ax) ** 2 + (by - ay) ** 2 || 1, t = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / l, 0, 1); d = Math.min(d, Math.hypot(ax + (bx - ax) * t - x, ay + (by - ay) * t - y)); }
    return pad > 0 ? hit || d < pad : hit && d > -pad;
  }

  const propSprites = new Map();
  function propSprite(q, res) {
    const def = LS.props[q.id], s = Math.round(q.s * 12) / 12, key = [q.id, q.v, q.seed % 3, s, res].join(); let k = propSprites.get(key);
    if (!k) { k = cutout(def.box, .5 * s, res, g => def.draw(g, rng((q.seed % 3) * 17 + q.v + 3), q.v), { rim: 1.6 }); propSprites.set(key, k); } return k;
  }

  function paint(map, res) {
    propSprites.clear(); const b = BIOME[map.biome], r = rng(map.seed), roads = map.roads.map(p => LS.path.build(p, map.r));
    const k = canvas(W.w * res, W.h * res), c = k.getContext('2d'); c.__res = res; c.scale(res, res); c.translate(-W.x0, -W.y0);
    // ground
    c.fillStyle = b.base; c.fillRect(W.x0, W.y0, W.w, W.h);
    for (let i = 0; i < 46; i++) { const x = W.x0 + r() * W.w, y = W.y0 + r() * W.h, R = 90 + r() * 190, g = c.createRadialGradient(x, y, 0, x, y, R), col = b.tints[(r() * b.tints.length) | 0]; g.addColorStop(0, alpha(col, .6)); g.addColorStop(1, alpha(col, 0)); c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2); }
    if (b.stripes) for (let i = 0; i < 24; i++) if (i % 2) { c.fillStyle = 'rgba(255,255,220,.075)'; c.fillRect(W.x0 + i * 70, W.y0, 70, W.h); }
    dabs(c, r, W.x0, W.y0, W.w, W.h, b.tints, 7200, 0, .42);
    for (let i = 0; i < 1500; i++) { const x = W.x0 + r() * W.w, y = W.y0 + r() * W.h, col = b.tuft[(r() * b.tuft.length) | 0]; c.strokeStyle = alpha(col, .55); c.lineWidth = 1.5; c.beginPath(); for (let j = -1; j <= 1; j++) { c.moveTo(x + j * 2, y); c.lineTo(x + j * 4.4, y - 5 - r() * 4); } c.stroke(); }
    (map.fields || []).forEach(f => field(c, r, f, b));
    // water
    for (const v of map.rivers || []) { const q = v.road = LS.path.build(v.p, 120), path = ribbon(q, v.w / 2, map.seed, 6), B = bounds(v.p); c.save(); c.strokeStyle = EDGE; c.lineWidth = 8; c.lineJoin = 'round'; c.stroke(path); c.clip(path); c.fillStyle = b.water; c.fill(path); waterPaint(c, r, b, B[0] - 80, B[1], B[2] + 160, B[3], path); c.restore(); }
    for (const p of map.ponds || []) { const path = blob(p), B = bounds(p); c.save(); c.strokeStyle = EDGE; c.lineWidth = 8; c.lineJoin = 'round'; c.stroke(path); c.clip(path); c.fillStyle = b.water; c.fill(path); waterPaint(c, r, b, B[0], B[1], B[2], B[3], path); c.restore(); }
    (map.terraces || []).forEach(t => terrace(c, r, t, b));
    // on the last map both roads run on into a clearing around the sheaf
    paintRoad(c, r, map, map.finale ? map.roads.map(p => LS.path.build([...p, map.goal], map.r)) : roads, b); (map.bridges || []).forEach(q => bridge(c, q[0], q[1], q[2]));
    // tufts that lap over the road edge
    if (!b.planks && !b.gravel) for (const q of roads) for (let d = 0; d < q.len; d += 15) for (const m of [-1, 1]) { if (r() < .42) continue; const s = q.at(d + r() * 10, m * (31 + r() * 5)); if ((map.bridges || []).some(B => Math.abs(s.x - B[0]) < B[2] / 2 + 8 && Math.abs(s.y - B[1]) < 60)) continue; if (roads.some(z => z !== q && z.near(s.x, s.y).dist < 26) || (map.finale && Math.hypot((s.x - map.goal[0]) / 116, (s.y - map.goal[1]) / 82) < 1)) continue; const col = b.tuft[(r() * b.tuft.length) | 0]; c.strokeStyle = col; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); for (let j = -2; j <= 2; j++) { c.moveTo(s.x + j * 1.4, s.y + 2); c.lineTo(s.x + j * 3.4, s.y - 5 - r() * 5); } c.stroke(); }
    // scenery: shadows first so none falls on a neighbour, then hedges and cut-outs back to front
    const props = arrange(map, roads), spins = [], lights = [], hed = (map.hedges || []).map(h => ({ hedge: h, y: Math.min(...h.map(p => p[1])) }));
    const live = [], covers = q => { const b = LS.props[q.id].box, U = .5 * q.s, h = -b.y * U, w = b.w * U * .5; return h > 22 && roads.some(z => z.p.some(p => Math.abs(p[0] - q.x) < w + 12 && q.y - p[1] > -6 && q.y - p[1] < h + 14)); };
    for (const q of props) { const s = propSprite(q, res); c.save(); c.globalAlpha = b.night ? .42 : .30; c.transform(q.m, 0, -.78, .30, q.x, q.y); c.drawImage(s.sh, -s.ox, -s.oy, s.w, s.h); c.restore(); }
    for (const q of [...props, ...hed].sort((u, v) => u.y - v.y)) {
      if (q.hedge) { hedgeRow(c, r, q.hedge); continue; }
      const s = propSprite(q, res), def = LS.props[q.id]; if (!def.spin && covers(q)) live.push({ x: q.x, y: q.y, m: q.m, spr: s }); else { c.save(); c.translate(q.x, q.y); c.scale(q.m, 1); c.drawImage(s.img, -s.ox, -s.oy, s.w, s.h); c.restore(); }
      if (def.spin) spins.push({ x: q.x + def.spin.x * .5 * q.s * q.m, y: q.y + def.spin.y * .5 * q.s, s: .5 * q.s, kind: def.spin.kind, speed: def.spin.speed, base: q.y }); if (def.glow) lights.push({ x: q.x + def.glow[0] * .5 * q.m, y: q.y + def.glow[1] * .5 * q.s, r: def.glow[2] * q.s, c: def.glow[3] });
    }
    (map.bunting || []).forEach((q, i) => bunting(c, q[0], q[1], i));
    // light and weather on the paper
    if (b.night) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = b.moon ? '#a493d6' : '#93bfca'; c.globalAlpha = .62; c.fillRect(W.x0, W.y0, W.w, W.h); c.restore(); }
    if (b.fog) for (let i = 0; i < 9; i++) { const x = W.x0 + r() * W.w, y = W.y0 + r() * W.h, g = c.createRadialGradient(x, y, 0, x, y, 260); g.addColorStop(0, b.fog); g.addColorStop(1, 'rgba(232,216,236,0)'); c.fillStyle = g; c.save(); c.translate(0, y * .6); c.scale(1, .4); c.fillRect(x - 260, y - 260, 520, 520); c.restore(); }
    for (const l of lights) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(l.x, l.y, 2, l.x, l.y, l.r); g.addColorStop(0, l.c + (b.night ? '.62)' : '.26)')); g.addColorStop(1, l.c + '0)'); c.fillStyle = g; c.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2); c.restore(); }
    let g = c.createRadialGradient(220, 20, 40, 220, 20, 1100); g.addColorStop(0, b.sun); g.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = g; c.fillRect(W.x0, W.y0, W.w, W.h);
    g = c.createRadialGradient(610, 330, 430, 640, 360, 1010); g.addColorStop(0, 'rgba(60,20,70,0)'); g.addColorStop(1, b.dusk); c.fillStyle = g; c.fillRect(W.x0, W.y0, W.w, W.h);
    grain(c, res, map.seed);
    return { img: k, roads, spins, lights, live, biome: b, W };
  }

  /* Paper fibre over everything */
  let grainTile = null;
  function grain(c) {
    if (!grainTile) { grainTile = canvas(256, 256); const g = grainTile.getContext('2d'), d = g.createImageData(256, 256), r = rng(12); for (let i = 0; i < d.data.length; i += 4) { const v = r(); d.data[i] = d.data[i + 1] = d.data[i + 2] = v < .5 ? 40 : 255; d.data[i + 3] = Math.abs(v - .5) * 30; } g.putImageData(d, 0, 0); for (let i = 0; i < 90; i++) { g.strokeStyle = r() < .5 ? 'rgba(255,250,230,.10)' : 'rgba(70,30,60,.07)'; g.lineWidth = .8; g.beginPath(); const x = r() * 256, y = r() * 256; g.moveTo(x, y); g.quadraticCurveTo(x + r() * 14, y + r() * 8, x + r() * 26 - 6, y + r() * 14); g.stroke(); } }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = c.createPattern(grainTile, 'repeat'); c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.restore();
  }

  LS.board = { paint, W, BIOME, blob, sheet, bounds, grain, ribbon, dabs, waterPaint, EDGE };
})();
