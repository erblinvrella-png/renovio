/* The five towers. Three levels each, then one of two masteries.
   Layers: back (building), top (part that kicks or glows), front (what hides the crew's boots). */
(function () {
  'use strict';
  const { TAU, rng } = LS.util;
  const { P, piece, fill, line, disc, dot, slab, light, dark, oval, box, at, alpha } = LS.paint;
  const T = {};
  const WOOD = '#a86a3a', WOOD2 = '#c98f52', DARKW = '#6b3f2a', THATCH = '#dcaa48', STONE = '#a9a2a6', RED = '#cf3f34', GOLD = '#e6ad3a', CREAM = '#f7ecd2', BRICK = '#b8573c';

  /* ---------- shared bits of carpentry ---------- */
  const planks = (c, x, y, w, h, col, n, vert) => { slab(c, x, y, w, h, col, 2, { s: .34 }); for (let i = 1; i < n; i++) vert ? line(c, `M${x + w * i / n} ${y + 2} L${x + w * i / n} ${y + h - 2}`, dark(col, .32), 1.5) : line(c, `M${x + 2} ${y + h * i / n} L${x + w - 2} ${y + h * i / n}`, dark(col, .32), 1.5); };
  const beam = (c, x1, y1, x2, y2, w, col) => { line(c, `M${x1} ${y1} L${x2} ${y2}`, dark(col, .38), w, 'butt'); line(c, `M${x1 - w * .12} ${y1} L${x2 - w * .12} ${y2}`, col, w * .66, 'butt'); };
  function thatch(c, d, col = THATCH, x0 = -60, x1 = 60, y0 = -200, y1 = 0) { piece(c, d, col, { s: .36, l: .5, dx: 6, dy: 4, w: 3, in: k => { const r = rng(7); for (let i = 0; i < 70; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); line(k, `M${x} ${y} l${(x - (x0 + x1) / 2) * .08} ${7 + r() * 7}`, i % 2 ? dark(col, .26) : light(col, .35), 1.7); } } }); }
  function stones(c, d, col, x0, y0, w, h, seed = 3) { piece(c, d, col, { s: .36, l: .5, dx: 7, dy: 4, w: 2.6, in: k => { const r = rng(seed); for (let y = y0, j = 0; y < y0 + h; y += 11, j++) for (let x = x0 - (j % 2) * 9; x < x0 + w; x += 18) { const s = r(); k.save(); piece(k, box(x + 1, y + 1, 15 + s * 2, 9, 3), s > .6 ? light(col, .16) : s < .25 ? dark(col, .14) : col, { s: .22, l: .4, w: 1, dx: 1.6, dy: 1.4 }); k.restore(); } } }); }
  function tiles(c, d, col, x0, y0, w, h) { piece(c, d, col, { s: .36, l: .45, dx: 7, dy: 4, w: 2.6, in: k => { for (let y = y0, j = 0; y < y0 + h; y += 8, j++) for (let x = x0 - (j % 2) * 6; x < x0 + w; x += 12) line(k, `M${x} ${y} q6 7 12 0`, (j + ((x / 12) | 0)) % 3 ? dark(col, .3) : light(col, .25), 1.7); } }); }
  const pennant = (c, x, y, L, col, col2, m = 1) => { line(c, `M${x} ${y} L${x} ${y - L}`, dark(DARKW, .2), 4); line(c, `M${x - .6} ${y} L${x - .6} ${y - L}`, WOOD2, 1.8); piece(c, `M${x + m} ${y - L} C${x + 12 * m} ${y - L - 5} ${x + 18 * m} ${y - L + 6} ${x + 32 * m} ${y - L + 2} L${x + 24 * m} ${y - L + 9} L${x + 31 * m} ${y - L + 16} C${x + 18 * m} ${y - L + 19} ${x + 12 * m} ${y - L + 10} ${x + m} ${y - L + 15} Z`, col, { s: .32, w: 1.6 }); line(c, `M${x + 3 * m} ${y - L + 7} Q${x + 13 * m} ${y - L + 5} ${x + 22 * m} ${y - L + 9}`, col2, 2.6); dot(c, x, y - L - 2, 3, GOLD); };
  const barrel = (c, x, y, r, h, col = '#a8692f') => { piece(c, `M${x - r * .82} ${y - h} C${x - r * 1.14} ${y - h * .66} ${x - r * 1.14} ${y - h * .33} ${x - r * .82} ${y} Q${x} ${y + r * .34} ${x + r * .82} ${y} C${x + r * 1.14} ${y - h * .33} ${x + r * 1.14} ${y - h * .66} ${x + r * .82} ${y - h} Z`, col, { s: .38, dx: 4 }); disc(c, x, y - h, r * .82, r * .3, light(col, .18), { w: 1.2 }); line(c, `M${x - r * .98} ${y - h * .74} Q${x} ${y - h * .6} ${x + r * .98} ${y - h * .74} M${x - r * .98} ${y - h * .25} Q${x} ${y - h * .1} ${x + r * .98} ${y - h * .25}`, '#565d73', 3); };
  const bale = (c, x, y, r) => { disc(c, x, y - r, r, r, THATCH, { s: .34, dx: 4 }); for (let i = 1; i < 4; i++) { c.strokeStyle = dark(THATCH, .28); c.lineWidth = 1.5; c.beginPath(); c.arc(x, y - r, r * i / 4.2, .4 * i, 5 + i * .5); c.stroke(); } };
  const flowers = (c, x, y, n, seed) => { const r = rng(seed), cols = [RED, '#f3ecdc', '#8a5aa8', GOLD]; for (let i = 0; i < n; i++) { const fx = x + (r() - .5) * 26, fy = y - r() * 7, L = 8 + r() * 9; line(c, `M${fx} ${fy} l${(r() - .5) * 5} ${-L}`, '#5f8f3c', 2); const col = cols[(r() * 4) | 0]; for (let k = 0; k < 5; k++) dot(c, fx + Math.cos(k * 1.256) * 3, fy - L + Math.sin(k * 1.256) * 3, 2.3, col); dot(c, fx, fy - L, 1.9, col === GOLD ? '#7a3b2a' : GOLD); } };
  const ground = (c, rx = 58, ry = 22) => { piece(c, oval(0, -2, rx, ry), '#b98a56', { s: .28, l: .4, w: 2 }); const r = rng(5); for (let i = 0; i < 14; i++) { const a = r() * TAU, q = Math.sqrt(r()); c.fillStyle = i % 2 ? '#a27545' : '#cfa56c'; c.beginPath(); c.ellipse(Math.cos(a) * rx * .85 * q, -2 + Math.sin(a) * ry * .8 * q, 5, 2.2, 0, 0, TAU); c.fill(); } };
  const shieldSign = (c, x, y, s, a, b) => { c.save(); c.translate(x, y); c.scale(s, s); const d = 'M-13 -14 C-5 -11 5 -11 13 -14 C15 0 10 10 0 16 C-10 10 -15 0 -13 -14 Z'; piece(c, d, a, { s: .32 }); c.save(); c.clip(P(d)); fill(c, 'M0 -18 L20 -18 L20 20 L0 20 Z', b); c.restore(); line(c, d, '#5b6178', 2.6); c.restore(); };
  const win = (c, x, y, w, h, glow = '#ffd36b') => { slab(c, x - 2, y - 2, w + 4, h + 4, DARKW, 2); slab(c, x, y, w, h, glow, 1, { s: .3, l: .6, w: 1.4 }); line(c, `M${x + w / 2} ${y} L${x + w / 2} ${y + h} M${x} ${y + h / 2} L${x + w} ${y + h / 2}`, DARKW, 1.8); };

  /* ---------- Archers ---------- */
  T.archer = {
    box: { x: -72, y: -214, w: 144, h: 240 },
    crew(l, m) { return m === 1 ? [{ art: 'hawkeye', x: 0, y: -139 }] : m === 2 ? [{ art: 'volley', x: -25, y: -84 }, { art: 'volley', x: 2, y: -86 }, { art: 'volley', x: 27, y: -84 }] : l === 1 ? [{ art: 'archer1', x: 0, y: -72 }] : l === 2 ? [{ art: 'archer2', x: -13, y: -84 }, { art: 'archer2', x: 15, y: -82 }] : [{ art: 'archer3', x: -15, y: -92 }, { art: 'archer3', x: 16, y: -90 }]; },
    back(c, l, m) {
      ground(c);
      if (m === 1) { // Hawk's Nest: a mast and a basket
        for (const [x, y] of [[-34, 4], [34, 2]]) beam(c, x, y, 0, -72, 8, WOOD); piece(c, 'M-10 4 L-7 -140 L7 -140 L11 4 Z', '#8a5632', { s: .4, dx: 5 }); line(c, 'M-6 -20 l9 5 M-6 -50 l9 5 M-5 -80 l8 5', '#5d3526', 2.4);
        for (let y = -8; y > -130; y -= 13) line(c, `M7 ${y} L20 ${y - 2}`, WOOD2, 3.4); line(c, 'M20 0 L20 -132', '#d9b779', 2.4); stones(c, 'M-30 6 C-32 -10 -24 -20 0 -21 C24 -20 32 -10 30 6 C14 14 -14 14 -30 6 Z', STONE, -34, -24, 70, 36);
        beam(c, 0, -120, 0, -206, 6, '#8a5632'); pennant(c, 0, -166, 44, '#3f6da0', '#fff3d8'); disc(c, 0, -132, 34, 10, dark(WOOD, .2)); return;
      }
      if (m === 2) { // Volley Loft: a wide gallery with a striped awning
        for (const x of [-42, -14, 16, 42]) beam(c, x, 4, x * .98, -78, 10, WOOD); beam(c, -42, -8, -14, -66, 6, WOOD2); beam(c, 42, -8, 16, -66, 6, WOOD2); bale(c, -24, 8, 13); bale(c, -2, 11, 11);
        slab(c, -54, -84, 108, 12, dark(WOOD, .1), 2); for (const x of [-48, 48]) beam(c, x, -80, x, -158, 7, WOOD); planks(c, -48, -146, 96, 58, dark(WOOD, .3), 8, true); pennant(c, -46, -168, 26, GOLD, RED, -1); pennant(c, 46, -168, 26, GOLD, RED); return;
      }
      if (l === 3) stones(c, 'M-37 8 L-33 -84 L34 -84 L39 8 C18 17 -18 17 -37 8 Z', STONE, -42, -88, 86, 104); else { const w = l === 1 ? 30 : 34, h = l === 1 ? -68 : -78; for (const x of [-w, w]) beam(c, x, 5, x * .82, h, 11, WOOD); beam(c, -w * .5, -4, -w * .45, h, 8, dark(WOOD, .15)); beam(c, w * .5, -4, w * .45, h, 8, dark(WOOD, .15)); beam(c, -w, -6, w * .84, h + 14, 6, WOOD2); beam(c, w, -6, -w * .84, h + 14, 6, WOOD2); }
      if (l === 1) { bale(c, -30, 12, 12); for (let y = 4; y > -64; y -= 12) line(c, `M12 ${y} L27 ${y}`, WOOD2, 3.4); line(c, 'M12 10 L12 -68 M27 10 L27 -68', '#8a5632', 3.4); pennant(c, -30, -66, 46, GOLD, RED, -1); }
      if (l >= 2) { const y = l === 2 ? -84 : -92; if (l === 3) { win(c, -8, -62, 16, 20); piece(c, 'M-9 11 L-9 -14 Q0 -26 9 -14 L9 11 Z', DARKW, { s: .3 }); piece(c, 'M-6 11 L-6 -13 Q0 -21 6 -13 L6 11 Z', '#8a4a2c', { s: .3 }); } slab(c, -43, y - 2, 86, 10, dark(WOOD, .12), 2); for (const x of [-37, 37]) beam(c, x, y, x, y - 72, 7, WOOD); if (l === 2) bale(c, 30, 12, 12); }
    },
    front(c, l, m) {
      if (m === 1) { piece(c, 'M-36 -140 C-34 -120 -26 -110 0 -109 C26 -110 34 -120 36 -140 C20 -131 -20 -131 -36 -140 Z', WOOD2, { s: .38, dx: 6 }); line(c, 'M-34 -131 Q0 -119 34 -131 M-29 -121 Q0 -111 29 -121 M-22 -132 L-17 -113 M-6 -129 L-5 -110 M10 -130 L8 -110 M24 -133 L18 -113', dark(WOOD2, .36), 2); line(c, 'M-36 -140 C-20 -131 20 -131 36 -140', DARKW, 5); line(c, 'M-35 -141 C-20 -132 20 -132 35 -141', THATCH, 2.2); return; }
      if (m === 2) { planks(c, -56, -92, 112, 22, WOOD2, 12, true); slab(c, -58, -96, 116, 7, WOOD, 2); const cols = ['#6b3a7a', CREAM]; for (let i = 0; i < 8; i++) { const x = -60 + i * 15; piece(c, `M${x + 7 - (x + 7) * .22} -186 L${x + 22 - (x + 22) * .22} -186 L${x + 15} -152 Q${x + 7.5} -143 ${x} -152 Z`, cols[i % 2], { s: .28, w: 1.4, dx: 2 }); } slab(c, -48, -189, 96, 7, GOLD, 3); shieldSign(c, 0, -80, .62, '#6b3a7a', GOLD); return; }
      const y = l === 1 ? -72 : l === 2 ? -84 : -92, w = l === 1 ? 33 : 43;
      if (l === 1) { slab(c, -w, y - 2, w * 2, 8, dark(WOOD, .12), 2); planks(c, -w + 2, y - 14, w * 2 - 4, 16, WOOD2, 7, true); slab(c, -w - 1, y - 17, w * 2 + 2, 5, WOOD, 2); shieldSign(c, 0, y - 5, .5, CREAM, GOLD); return; }
      planks(c, -w, y - 14, w * 2, 18, l === 3 ? '#b5723f' : WOOD2, 9, true); slab(c, -w - 2, y - 18, w * 2 + 4, 6, WOOD, 2); shieldSign(c, 0, y - 4, .58, l === 3 ? RED : CREAM, GOLD);
      thatch(c, `M-52 ${y - 60} C-38 ${y - 74} -22 ${y - 100} 0 ${y - 106} C22 ${y - 100} 38 ${y - 74} 52 ${y - 60} C34 ${y - 54} 18 ${y - 60} 0 ${y - 55} C-18 ${y - 60} -34 ${y - 54} -52 ${y - 60} Z`, l === 3 ? '#e3b352' : THATCH, -52, 52, y - 104, y - 58); if (l === 3) { pennant(c, 0, y - 102, 20, RED, CREAM); line(c, `M-46 ${y - 62} L-46 ${y - 48} M46 ${y - 62} L46 ${y - 48}`, GOLD, 2); dot(c, -46, y - 46, 3, GOLD); dot(c, 46, y - 46, 3, GOLD); }
    }
  };

  /* ---------- Swordsmen ---------- */
  T.sword = {
    box: { x: -80, y: -190, w: 160, h: 216 }, crew() { return []; }, front() { },
    back(c, l, m) {
      ground(c, 62, 23);
      const timber = (x, y, w, h, wall) => { slab(c, x, y, w, h, wall, 1, { s: .3, dx: 7, dy: 4, w: 2.4 }); beam(c, x, y + 3, x + w, y + 3, 6, DARKW); beam(c, x + 3, y, x + 3, y + h, 6, DARKW); beam(c, x + w - 3, y, x + w - 3, y + h, 6, DARKW); };
      const door = (x, y, w, h) => { piece(c, `M${x} ${y} L${x} ${y - h * .62} Q${x + w / 2} ${y - h * 1.12} ${x + w} ${y - h * .62} L${x + w} ${y} Z`, DARKW, { s: .3 }); piece(c, `M${x + 4} ${y} L${x + 4} ${y - h * .58} Q${x + w / 2} ${y - h * .98} ${x + w - 4} ${y - h * .58} L${x + w - 4} ${y} Z`, '#8a4a2c', { s: .34 }); line(c, `M${x + w / 2} ${y - 1} L${x + w / 2} ${y - h * .8} M${x + 5} ${y - h * .2} L${x + w - 5} ${y - h * .2} M${x + 5} ${y - h * .52} L${x + w - 5} ${y - h * .52}`, '#4a2a22', 1.8); dot(c, x + w / 2 - 4, y - h * .36, 2, GOLD); dot(c, x + w / 2 + 4, y - h * .36, 2, GOLD); };
      if (m === 1) { // Oaken Guard: the hall has an oak through it
        piece(c, 'M8 0 C14 -40 10 -80 20 -116 L36 -116 C34 -78 40 -40 48 2 Z', '#7a5236', { s: .38, dx: 6 }); line(c, 'M20 -20 Q24 -60 26 -104 M34 -10 Q32 -50 32 -90', '#54362a', 2.4); const leaf = (x, y, r, col) => { const d = new Path2D(), n = 9; for (let i = 0; i <= n; i++) { const a = i / n * TAU, b = (i - .5) / n * TAU; i ? d.quadraticCurveTo(x + Math.cos(b) * r * 1.24, y + Math.sin(b) * r * 1.1, x + Math.cos(a) * r, y + Math.sin(a) * r * .88) : d.moveTo(x + r, y); } piece(c, d, col, { s: .34, l: .4, dx: r * .16, dy: r * .14, w: 2.4 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = r * .8 * Math.sqrt((i + .5) / 9); line(c, `M${x + Math.cos(a) * q - 3} ${y + Math.sin(a) * q * .85} q3 -4 6 0`, i % 2 ? dark(col, .28) : light(col, .35), 2); } };
        leaf(2, -128, 25, '#557d38'); leaf(56, -122, 22, '#4c7234'); leaf(28, -146, 33, '#6b9a41'); for (const [x, y] of [[8, -132], [40, -138], [26, -162], [54, -122]]) { disc(c, x, y, 3.4, 4.4, '#c98f3a', { w: 1 }); fill(c, oval(x, y - 3, 3.8, 2), '#7a4a24'); }
        stones(c, 'M-54 8 L-50 -34 L20 -34 L22 8 C0 16 -34 16 -54 8 Z', STONE, -58, -38, 84, 52); timber(-50, -66, 70, 34, CREAM); beam(c, -32, -33, -48, -62, 5, DARKW); beam(c, 4, -33, 18, -62, 5, DARKW); tiles(c, 'M-62 -62 L-40 -106 L10 -106 L32 -62 C10 -56 -40 -56 -62 -62 Z', '#6d8a3f', -64, -106, 98, 52); door(-32, 10, 32, 46); shieldSign(c, -16, -50, .8, '#55743a', GOLD); return; }
      if (m === 2) { // Reapers: a red barn under crossed scythes
        piece(c, 'M-52 8 L-52 -58 L-34 -92 L0 -108 L34 -92 L52 -58 L52 8 C20 17 -20 17 -52 8 Z', '#b8432f', { s: .36, dx: 9, dy: 4, w: 3 }); for (let x = -44; x < 50; x += 11) line(c, `M${x} 8 L${x} ${-60 - (44 - Math.abs(x)) * .8}`, dark('#b8432f', .3), 1.6); piece(c, 'M-60 -54 L-38 -98 L0 -118 L38 -98 L60 -54 L51 -50 L32 -88 L0 -104 L-32 -88 L-51 -50 Z', '#e7d9bb', { s: .32, w: 2.4 }); slab(c, -24, -46, 48, 58, CREAM, 1, { s: .26 }); slab(c, -20, -42, 40, 53, '#8f3226', 1); line(c, 'M-20 -42 L0 11 M0 -42 L-20 11 M20 -42 L0 11 M0 -42 L20 11 M0 -42 L0 11', CREAM, 3.4); win(c, -9, -82, 18, 16, THATCH);
        const sc = m2 => { c.save(); c.translate(0, -66); c.scale(m2, 1); c.rotate(.62); line(c, 'M0 34 L0 -58', '#4a2c2f', 6); line(c, 'M0 34 L0 -58', '#c99350', 3.4); piece(c, 'M-3 -52 L4 -58 C26 -62 44 -50 50 -30 C38 -42 20 -50 -2 -46 Z', '#d3d7de', { s: .36, l: .8 }); c.restore(); }; sc(1); sc(-1); for (const x of [-48, 46]) { c.save(); c.translate(x, 12); for (let i = -3; i <= 3; i++) { line(c, `M0 0 Q${i * 2} -16 ${i * 5} -34`, i % 2 ? '#e9c257' : '#c9953a', 3); disc(c, i * 5, -36, 2.4, 5, '#f0cf6e', { w: .9 }); } line(c, 'M-6 -13 L6 -13', RED, 3.6); c.restore(); } return; }
      if (l === 1) { slab(c, -40, -44, 80, 54, CREAM, 1, { s: .3, dx: 7 }); beam(c, -38, -44, -38, 10, 6, DARKW); beam(c, 38, -44, 38, 10, 6, DARKW); beam(c, -38, -20, -18, -20, 5, DARKW); beam(c, 18, -20, 38, -20, 5, DARKW); thatch(c, 'M-54 -36 C-44 -62 -26 -88 0 -92 C26 -88 44 -62 54 -36 C34 -30 18 -36 0 -32 C-18 -36 -34 -30 -54 -36 Z', THATCH, -54, 54, -92, -36); door(-15, 12, 30, 42); shieldSign(c, 0, -52, .78, RED, CREAM); for (const [x, a] of [[46, .18], [52, .3]]) { c.save(); c.translate(x, 8); c.rotate(a); line(c, 'M0 0 L0 -46', '#8a5632', 3.4); fill(c, 'M-4 -44 L0 -58 L4 -44 Z', '#cfd3da'); c.restore(); } return; }
      if (l === 2) { timber(-46, -46, 92, 56, CREAM); beam(c, -44, -18, -20, -44, 5, DARKW); beam(c, 44, -18, 20, -44, 5, DARKW); win(c, -40, -36, 14, 15); win(c, 27, -36, 14, 15); tiles(c, 'M-60 -40 L-36 -92 L36 -92 L60 -40 C34 -34 -34 -34 -60 -40 Z', '#c2543a', -62, -94, 126, 60); piece(c, 'M-20 -40 L0 -78 L20 -40 Z', CREAM, { s: .28 }); beam(c, -20, -41, 0, -77, 5, DARKW); beam(c, 20, -41, 0, -77, 5, DARKW); door(-17, 13, 34, 46); shieldSign(c, 0, -52, .7, RED, CREAM); pennant(c, -50, 6, 82, RED, CREAM, -1); pennant(c, 50, 6, 82, RED, CREAM); return; }
      stones(c, 'M-56 9 L-52 -38 L52 -38 L56 9 C24 18 -24 18 -56 9 Z', STONE, -60, -42, 120, 56); timber(-50, -72, 100, 36, CREAM); for (const x of [-30, 30]) { beam(c, x, -38, x - 12, -68, 5, DARKW); beam(c, x, -38, x + 12, -68, 5, DARKW); } win(c, -45, -62, 12, 15); win(c, 34, -62, 12, 15); tiles(c, 'M-64 -66 L-40 -118 L40 -118 L64 -66 C36 -60 -36 -60 -64 -66 Z', '#c2543a', -66, -120, 134, 62); piece(c, 'M-24 -64 L0 -108 L24 -64 Z', CREAM, { s: .28 }); beam(c, -24, -65, 0, -107, 6, DARKW); beam(c, 24, -65, 0, -107, 6, DARKW); shieldSign(c, 0, -78, .86, RED, GOLD); door(-20, 14, 40, 52); pennant(c, -56, 4, 112, RED, GOLD, -1); pennant(c, 56, 4, 112, RED, GOLD); pennant(c, 0, -114, 26, GOLD, RED);
    }
  };

  /* ---------- Magic ---------- */
  function moon(c, x, y, r, glow = .7) { const g = c.createRadialGradient(x, y, r * .4, x, y, r * 2); g.addColorStop(0, `rgba(200,220,255,${glow})`); g.addColorStop(1, 'rgba(150,180,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 2, 0, TAU); c.fill(); disc(c, x, y, r, r, '#e8eefc', { s: .3, l: .9, dx: r * .2, dy: r * .16, w: 2.4 }); for (const [a, b, q] of [[-.3, -.35, .2], [.3, .1, .26], [-.35, .35, .15]]) { c.fillStyle = 'rgba(150,165,215,.5)'; c.beginPath(); c.ellipse(x + a * r, y + b * r, q * r, q * r * .85, 0, 0, TAU); c.fill(); } }
  T.magic = {
    box: { x: -70, y: -238, w: 140, h: 264 },
    crew(l, m) { return m ? [{ art: 'mage', x: -2, y: m === 1 ? -98 : -96 }] : [{ art: 'mage', x: l === 1 ? 0 : -3, y: [-64, -80, -92][l - 1] }]; },
    back(c, l, m) {
      ground(c, 52, 20);
      const wall = ['#8f86b8', '#7f7cb4', '#6f74b0'][l - 1], H = m ? 98 : [64, 80, 92][l - 1], lean = l * 1.4;
      const roof = m === 1 ? '#c98f3a' : m === 2 ? '#3a4f63' : ['#3d4f9a', '#37479a', '#2f3f94'][l - 1];
      stones(c, `M-32 8 C-28 -${H * .4} ${-30 + lean} -${H * .7} ${-27 + lean} -${H} L${27 + lean} -${H} C${29 + lean} -${H * .7} 30 -${H * .4} 34 8 C16 16 -16 16 -32 8 Z`, wall, -36, -H - 4, 76, H + 18, 11); piece(c, 'M-10 11 L-10 -14 Q0 -28 10 -14 L10 11 Z', DARKW, { s: .3 }); piece(c, 'M-7 11 L-7 -12 Q0 -22 7 -12 L7 11 Z', '#7a4a8a', { s: .3 }); dot(c, 3.6, -3, 1.6, GOLD); if (l > 1 || m) win(c, -20 + lean, -H * .66, 11, 15, '#bfe3ff'); if (l > 2 || m) win(c, 12 + lean, -H * .5, 11, 15, '#bfe3ff');
      c.save(); c.translate(lean, -H);
      if (m === 1) { for (const x of [-30, 30]) beam(c, x, 0, x, -62, 6, '#a8742a'); }
      else for (const x of [-29, 29]) beam(c, x, 0, x * .92, -60, 6, DARKW);
      slab(c, -36, -4, 72, 9, dark(wall, .2), 3); fill(c, 'M-27 -60 L27 -60 L29 -4 L-29 -4 Z', 'rgba(52,36,86,.86)'); for (const [x, y] of [[-17, -46], [15, -40], [-10, -24], [20, -20]]) fill(c, `M${x} ${y - 4} l1.1 2.9 l2.9 1.1 l-2.9 1.1 l-1.1 2.9 l-1.1 -2.9 l-2.9 -1.1 l2.9 -1.1 Z`, '#f3d98a'); c.restore();
    },
    front(c, l, m) {
      const H = m ? 98 : [64, 80, 92][l - 1], lean = l * 1.4, wall = ['#8f86b8', '#7f7cb4', '#6f74b0'][l - 1]; c.save(); c.translate(lean, -H);
      piece(c, 'M-38 4 L-36 -13 L-24 -13 L-24 -8 L-12 -8 L-12 -13 L12 -13 L12 -8 L24 -8 L24 -13 L36 -13 L38 4 C16 11 -16 11 -38 4 Z', light(wall, .1), { s: .34, l: .6, w: 2.2 });
      const col = m === 2 ? '#3f566b' : ['#3d4f9a', '#37479a', '#2f3f94'][l - 1];
      if (m === 1) { piece(c, 'M-42 -58 C-40 -92 -20 -106 0 -107 C20 -106 40 -92 42 -58 C20 -50 -20 -50 -42 -58 Z', '#d9a13c', { s: .38, l: .75, dx: 7, w: 2.8 }); line(c, 'M-22 -55 C-20 -82 -10 -100 0 -106 M22 -55 C20 -82 10 -100 0 -106 M0 -106 L0 -53', '#9a6a24', 2); line(c, 'M-42 -59 C-20 -51 20 -51 42 -59', '#7a4f1c', 5); fill(c, 'M-7 -60 L-5 -98 L9 -97 L10 -60 Z', '#2f2458'); for (const [x, y] of [[0, -88], [4, -76], [1, -68]]) dot(c, x, y, 1.5, '#fff6cf'); }
      else { piece(c, `M-45 -56 C-26 -66 -16 -92 ${l === 1 ? -4 : -8} -${l === 1 ? 104 : 114} C2 -${l === 1 ? 100 : 108} 20 -80 46 -56 C24 -46 -24 -46 -45 -56 Z`, col, { s: .38, l: .45, dx: 7, w: 2.8 }); line(c, 'M-40 -57 C-20 -50 20 -50 41 -57', '#f3d98a', 3.4); for (const [x, y] of [[-14, -68], [8, -74], [22, -62], [-3, -88]]) fill(c, `M${x} ${y - 5} l1.4 3.6 l3.6 1.4 l-3.6 1.4 l-1.4 3.6 l-1.4 -3.6 l-3.6 -1.4 l3.6 -1.4 Z`, '#f3d98a'); if (l >= 2 || m) { for (const x of [-40, 41]) { line(c, `M${x} -56 L${x} -42`, '#f3d98a', 1.6); disc(c, x, -37, 5.4, 6.4, '#ffcf6b', { l: .8, w: 1.2 }); } } }
      c.restore();
    },
    top(c, l, m) {
      const H = m ? 98 : [64, 80, 92][l - 1], lean = l * 1.4; c.save(); c.translate(lean, -H);
      if (m === 1) { c.translate(0, -116); moon(c, 0, 0, 9, .9); c.strokeStyle = '#e6ad3a'; c.lineWidth = 3; for (const r of [.5, -.6]) { c.beginPath(); c.ellipse(0, 0, 23, 8.4, r, 0, TAU); c.stroke(); } disc(c, 20, 11, 4, 4, RED, { w: 1 }); disc(c, -19, 11, 3.4, 3.4, '#5fc4b8', { w: 1 }); disc(c, -17, -13, 3, 3, GOLD, { w: 1 }); }
      else if (m === 2) { c.translate(-8, -128); const g = c.createRadialGradient(0, 0, 2, 0, 0, 34); g.addColorStop(0, 'rgba(190,240,255,.9)'); g.addColorStop(1, 'rgba(120,200,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 34, 0, TAU); c.fill(); slab(c, -13, -17, 26, 32, '#d8f4ff', 5, { s: .24, l: .8 }); fill(c, 'M3 -13 L-7 3 L-1 3 L-4 13 L8 -3 L2 -3 Z', '#ffcf3f'); line(c, 'M-13 -17 L-13 15 M13 -17 L13 15 M-4 -17 L-4 15 M5 -17 L5 15', '#3a4f63', 2); slab(c, -16, 13, 32, 6, '#3a4f63', 2, { l: .6 }); piece(c, 'M-16 -16 L16 -16 L7 -27 L-7 -27 Z', '#3a4f63', { l: .6 }); line(c, 'M0 -27 L0 -42', '#c98f3a', 4); disc(c, 0, -44, 4, 4, '#e6ad3a', { l: .8, w: 1 }); }
      else moon(c, l === 1 ? -3 : -8, l === 1 ? -115 : -127, [11, 14, 18][l - 1]);
      c.restore();
    }
  };

  /* ---------- Gunpowder ---------- */
  const mortar = (c, s, col, glow) => { c.save(); c.scale(s, s); piece(c, 'M-18 6 L-23 -36 C-23 -42 23 -42 23 -36 L18 6 C10 14 -10 14 -18 6 Z', col, { s: .4, l: .75, dx: 7, w: 2.6 }); line(c, 'M-21.6 -25 Q0 -18 21.6 -25 M-19.4 -6 Q0 1 19.4 -6', dark(col, .4), 3.6); disc(c, 0, -37, 26, 9, light(col, .12), { s: .34, l: .8, w: 2.2 }); fill(c, oval(0, -37, 18, 5.6), glow ? '#ff8f33' : '#2b1a26'); if (glow) fill(c, oval(0, -36.4, 10, 3), '#ffe08a'); c.restore(); };
  T.powder = {
    box: { x: -76, y: -196, w: 152, h: 222 },
    crew(l, m) { return [{ art: 'gunner', x: m ? 40 : [36, 39, 42][l - 1], y: m ? 2 : [6, 5, 4][l - 1], s: .92 }]; },
    back(c, l, m) {
      ground(c, 62, 23);
      if (l === 1 && !m) { for (const [x, y] of [[-44, 0], [-28, 7], [-9, 10], [-36, -10], [-19, -3]]) disc(c, x, y - 6, 12, 7.6, '#cdb48a', { s: .32 }); planks(c, -32, -30, 58, 22, WOOD, 4); for (const x of [-22, 18]) { disc(c, x, -8, 11, 11, DARKW); disc(c, x, -8, 7, 7, WOOD2, { w: 1.2 }); line(c, `M${x - 6} -8 L${x + 6} -8 M${x} -14 L${x} -2`, DARKW, 2); } barrel(c, -48, 4, 9, 20); return; }
      const H = m ? 74 : l === 2 ? 48 : 64, w = m ? 44 : l === 2 ? 38 : 42;
      const b = m === 1 ? '#8f5a9a' : BRICK; stones(c, `M${-w} 8 L${-w + 5} -${H} L${w - 5} -${H} L${w} 8 C18 17 -18 17 ${-w} 8 Z`, b, -w - 4, -H - 2, w * 2 + 8, H + 16, 5); line(c, `M${-w + 4} -${H * .72} Q0 -${H * .72 - 8} ${w - 4} -${H * .72}`, '#565d73', 5); if (l === 3 || m) line(c, `M${-w + 1} -${H * .26} Q0 -${H * .26 - 8} ${w - 1} -${H * .26}`, '#565d73', 5);
      piece(c, `M-13 11 L-13 -16 Q0 -30 13 -16 L13 11 Z`, DARKW, { s: .3 }); piece(c, 'M-9 11 L-9 -14 Q0 -24 9 -14 L9 11 Z', '#4a2a30', { l: .1 }); line(c, 'M-4 0 L4 -8 M4 0 L-4 -8', '#ffcf4d', 2.4); barrel(c, -w - 3, 9, 10, 23); if (l === 3 || m) { barrel(c, -w + 14, 14, 9, 21); }
      disc(c, 0, -H, w - 4, 11, dark(b, .16), { s: .3 });
    },
    top(c, l, m) {
      c.save();
      if (m === 1) { c.translate(0, -80); beam(c, -24, 6, -30, -46, 6, WOOD); beam(c, 24, 6, 30, -46, 6, WOOD); slab(c, -36, -22, 72, 7, WOOD2, 2); slab(c, -36, -46, 72, 7, WOOD2, 2); [['#cf3f34', -28], ['#e6ad3a', -14], ['#3f9a8f', 0], ['#8a5aa8', 14], ['#cf3f34', 28]].forEach(([col, x], i) => { c.save(); c.translate(x, -28); c.rotate(x * .006); line(c, 'M0 8 L0 34', '#d9b779', 2.6); slab(c, -5, -20, 10, 30, col, 2, { s: .34, l: .5 }); line(c, 'M-5 -12 L5 -8 M-5 -3 L5 1', CREAM, 2.4); piece(c, 'M-7.4 -19 L0 -36 L7.4 -19 Z', i % 2 ? RED : GOLD, { w: 1.4 }); c.restore(); }); }
      else if (m === 2) { c.translate(0, -76); mortar(c, 1.28, '#5b5f78', true); }
      else { c.translate(l === 1 ? -3 : 0, l === 1 ? -34 : l === 2 ? -50 : -66); if (l === 1) c.rotate(.12); mortar(c, [.86, 1, 1.2][l - 1], ['#8f95a3', '#c98a3c', '#d99f3a'][l - 1]); }
      c.restore();
    },
    front(c, l, m) { if (m === 2) { for (const x of [-30, 30]) { line(c, `M${x} -74 L${x * 1.16} -96`, '#4a4f66', 6); } } }
  };

  /* ---------- Bees ---------- */
  const skep = (c, x, y, s, col = '#dfae4c') => { c.save(); c.translate(x, y); c.scale(s, s); piece(c, 'M-21 0 C-24 -14 -20 -32 -8 -40 C-4 -43 4 -43 8 -40 C20 -32 24 -14 21 0 C10 5 -10 5 -21 0 Z', col, { s: .36, l: .55, dx: 6, dy: 3, w: 2.4 }); for (const [y0, w] of [[-8, 21.6], [-16, 20.6], [-24, 17.6], [-32, 12.6]]) { line(c, `M${-w} ${y0} Q0 ${y0 + 6} ${w} ${y0}`, dark(col, .34), 2); for (let i = -2; i <= 2; i++) line(c, `M${i * w * .36} ${y0 + 3 - Math.abs(i)} l2 6`, dark(col, .24), 1.4); } fill(c, 'M-6 2.4 L-6 -5 Q0 -12 6 -5 L6 2.4 Z', '#3a1d2c'); c.restore(); };
  T.bee = {
    box: { x: -76, y: -196, w: 152, h: 222 },
    crew(l, m) { return [{ art: 'keeper', x: m === 2 ? 42 : 38, y: 5, s: .92 }]; },
    back(c, l, m) {
      ground(c, 62, 23);
      if (m === 1) { for (const x of [-26, 26]) beam(c, x, 6, x, -34, 10, WOOD); slab(c, -44, -40, 84, 10, WOOD2, 2); skep(c, -2, -40, 1.95, '#e9b63f'); fill(c, 'M-12 -36 L-12 -50 Q-2 -64 8 -50 L8 -36 Z', '#3a1d2c'); c.save(); c.translate(-2, -124); piece(c, 'M-21 8 L-25 -16 L-12 -3 L-2 -23 L8 -3 L21 -16 L18 8 C8 13 -11 13 -21 8 Z', '#f4c84a', { s: .34, l: .8, w: 2.2 }); for (const [x, y] of [[-25, -17], [-2, -24], [21, -17]]) disc(c, x, y, 4, 4, RED, { w: 1.1 }); disc(c, -2, 3, 4, 4, '#5fc4b8', { w: 1 }); c.restore(); piece(c, 'M-44 -30 L40 -30 L36 -14 L28 -22 L20 -12 L12 -22 L4 -12 L-4 -22 L-12 -12 L-20 -22 L-28 -12 L-36 -22 L-41 -14 Z', RED, { s: .3 }); flowers(c, -46, 10, 7, 4); return; }
      if (m === 2) { for (const x of [-38, 22]) beam(c, x, 6, x, -112, 9, WOOD); slab(c, -46, -120, 78, 11, WOOD2, 2); line(c, 'M-8 -112 L-8 -76', '#565d73', 8); line(c, 'M-9 -112 L-9 -76', '#9aa4b4', 3); slab(c, -26, -134, 36, 7, '#565d73', 2, { l: .6 }); slab(c, -30, -80, 44, 9, WOOD, 2); piece(c, 'M-32 -70 L16 -70 L13 -44 L-29 -44 Z', '#e9a92c', { s: .3, l: .8 }); line(c, 'M-31 -62 l47 0 M-30 -53 l45 0', '#b8791c', 2.4); barrel(c, -8, 8, 28, 46, '#b9803f'); piece(c, 'M-28 -40 C-22 -48 8 -48 13 -40 C14 -28 8 -24 6 -30 C2 -36 -2 -34 -3 -22 C-4 -10 -11 -10 -11 -24 C-12 -34 -16 -32 -18 -26 C-22 -22 -28 -28 -28 -40 Z', '#f2b632', { s: .2, l: .9 }); flowers(c, -50, 11, 5, 8); skep(c, -7, -134, .72); return; }
      if (l === 1) { for (const x of [-24, 16]) beam(c, x, 6, x, -20, 8, WOOD); slab(c, -36, -25, 64, 9, WOOD2, 2); skep(c, -4, -25, 1.16); flowers(c, -44, 9, 6, 2); return; }
      if (l === 2) { for (const x of [-38, 26]) beam(c, x, 7, x, -66, 8, WOOD); slab(c, -48, -26, 86, 9, WOOD2, 2); slab(c, -48, -72, 86, 9, WOOD2, 2); skep(c, -26, -26, .88); skep(c, 13, -26, .88); skep(c, -6, -72, 1.12); flowers(c, -46, 10, 7, 3); return; }
      for (const x of [-46, 32]) beam(c, x, 7, x, -122, 8, WOOD); slab(c, -54, -26, 96, 9, WOOD2, 2); slab(c, -54, -72, 96, 9, WOOD2, 2); skep(c, -31, -26, .9); skep(c, 16, -26, .9); skep(c, -31, -72, .9); skep(c, 16, -72, .9); thatch(c, 'M-66 -116 C-46 -134 -26 -152 -6 -154 C14 -152 34 -134 54 -116 C34 -110 14 -115 -6 -111 C-26 -115 -46 -110 -66 -116 Z', THATCH, -66, 54, -152, -114); skep(c, -6, -150, .74); flowers(c, -50, 11, 8, 6);
    },
    front() { }
  };

  /* A cleared spot, staked out and waiting */
  T.plot = {
    box: { x: -66, y: -56, w: 132, h: 84 },
    back(c) {
      piece(c, oval(0, 0, 58, 23), '#c79a62', { s: .3, l: .5, w: 2.6 }); fill(c, oval(-3, -2, 48, 17), '#d6ac74'); const r = rng(9); for (let i = 0; i < 16; i++) { const a = r() * TAU, q = Math.sqrt(r()); c.fillStyle = i % 2 ? '#b98a56' : '#e3c08c'; c.beginPath(); c.ellipse(Math.cos(a) * 42 * q, Math.sin(a) * 14 * q, 4.6, 2, 0, 0, TAU); c.fill(); }
      const st = [[-44, -7], [40, -9], [47, 7], [-35, 13]]; line(c, 'M-44 -18 Q0 -12 40 -20 Q46 -10 47 -5 Q8 4 -35 1 Q-42 -8 -44 -18', '#f5ead2', 1.8); for (const [x, y] of st) { line(c, `M${x} ${y} L${x} ${y - 15}`, DARKW, 5); line(c, `M${x - .6} ${y} L${x - .6} ${y - 15}`, WOOD2, 2.6); }
      line(c, 'M2 3 L2 -34', DARKW, 6); line(c, 'M1 3 L1 -34', WOOD2, 3); piece(c, 'M-15 -48 L17 -50 L22 -40 L18 -29 L-14 -28 Z', WOOD2, { s: .32 }); c.save(); c.translate(1, -38.5); c.rotate(-.7); slab(c, -1.8, -6, 3.6, 15, DARKW, 1, { w: .8 }); slab(c, -7, -10, 14, 6.4, '#6d7284', 1.4, { l: .7, w: 1 }); c.restore();
    }
  };

  LS.towerArt = T; LS.towerBits = { barrel, bale, flowers, thatch, stones, tiles, planks, beam, pennant, win, moon, skep, ground };
})();
