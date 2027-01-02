/* Icons: numbers, buttons, spells and abilities, made of the same things as the war: iron, bone, blood and fire. All drawn around (0,0), about 60 units wide. */
(function () {
  'use strict';
  const A = LS.paint, { TAU } = LS.util, S = LS.shotArt, G = LS.grim, { INK, piece, fill, line, disc, dot, rod, light, dark, oval, box, poly, at, cutout, canvas } = A;
  const GOLD = '#d8a640', RED = '#b8302a', CREAM = '#e4d8b8', STEEL = '#bcc4ca', IRON = '#7d858e', WOOD = '#83582f', BLUE = '#47689a', GREEN = '#8fb03c', PURPLE = '#7a55b0', EMBER = '#ec6a1e';
  const I = {}, star = (r1, r2, n = 5, a0 = -Math.PI / 2, x = 0, y = 0) => poly(Array.from({ length: n * 2 }, (_, i) => { const a = a0 + i * Math.PI / n, r = i % 2 ? r2 : r1; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }));
  /* A star forged out of one piece: every point has a side in the light and one in the dark */
  const forged = (c, r1, r2, n, col, { a0 = -Math.PI / 2, x = 0, y = 0, ow = 5 } = {}) => { const pt = (i, r) => { const a = a0 + i * Math.PI / n; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }; line(c, star(r1, r2, n, a0, x, y), INK, ow * 2); for (let i = 0; i < n * 2; i++) { const p = pt(i, i % 2 ? r2 : r1), q = pt(i + 1, i % 2 ? r1 : r2), nx = q[1] - p[1], ny = p[0] - q[0], t = -(nx * .6 + ny * .8) / (Math.hypot(nx, ny) || 1); c.lineWidth = .8; const k = t > 0 ? light(col, t * .44) : dark(col, -t * .5); fill(c, poly([[x, y], p, q]), k); line(c, poly([[x, y], p, q]), k, .7); } };
  /* Something goes off: no two points are the same length */
  const burst = (c, R, n, { x = 0, y = 0, seed = 3, cols = ['#7a1f10', '#e8621e', '#ffc65a'], ow = 4.4 } = {}) => { const r = LS.util.rng(seed), rays = Array.from({ length: n * 2 }, (_, i) => [i / n * Math.PI + (r() - .5) * .16, i % 2 ? .44 + r() * .1 : .74 + r() * .34]), ring = k => poly(rays.map(([a, q]) => [x + Math.cos(a) * R * q * k, y + Math.sin(a) * R * q * k])); line(c, ring(1), INK, ow * 2); [1, .74, .44].forEach((k, i) => fill(c, ring(k), cols[i], true)); };
  /* Fire: pointed tongues, never a drop */
  const flame = (c, x, y, k, cols = ['#8e1f10', '#ee6420', '#ffc258']) => at(c, x, y, 0, g => G.wild(g, 0, 16, 46, .3, cols, .06, { n: 7, wide: .8, thin: .55 }), k);
  const bolt = (c, x, y, k, col = '#e8c45a') => at(c, x, y, 0, g => piece(g, 'M5 -27 L-15 4 L-3 4 L-8 27 L16 -6 L4 -6 L13 -27 Z', col, { ow: 4.6 }), k);
  const blade = (c, x, y, a, k = 1) => at(c, x, y, a, g => { piece(g, 'M-5.6 6 L-5.6 -26 L0 -36 L5.6 -26 L5.6 6 Z', STEEL, { ow: 4, dx: 4, dy: 0, l: .7 }); line(g, 'M0 -28 L0 2', '#9aa6b4', 2); piece(g, box(-14, 5, 28, 7, 3), GOLD, { ow: 3.8, dx: 2, dy: 2 }); rod(g, 0, 13, 0, 21, WOOD, 5, { ow: 3.6 }); disc(g, 0, 25, 4.6, 4.6, GOLD, { ow: 3.4 }); }, k);
  const shield = (c, x, y, k, col, inner) => at(c, x, y, 0, g => { piece(g, 'M0 -28 C9 -21 17 -20 24 -21 C26 4 17 20 0 29 C-17 20 -26 4 -24 -21 C-17 -20 -9 -21 0 -28 Z', STEEL, { ow: 4.6, dx: 4, dy: 4 }); piece(g, 'M0 -19 C6 -14 12 -14 17 -14 C18 3 11 14 0 20 C-11 14 -18 3 -17 -14 C-12 -14 -6 -14 0 -19 Z', col, { ow: 2.6, dx: 3, dy: 3 }); if (inner) inner(g); }, k);
  const arrow = (c, x, y, a, k = 1) => at(c, x, y, a, g => S.arrow.draw(g), k), skull = (c, x, y, k) => at(c, x, y, 0, g => S.skull.draw(g), k);

  /* ---- Numbers and controls ---- */
  I.coin = c => { const r = LS.util.rng(4), rim = poly(Array.from({ length: 15 }, (_, i) => { const a = i / 15 * TAU, q = 24.6 + r() * 2.4; return [Math.cos(a) * q, Math.sin(a) * q]; })); piece(c, rim, GOLD, { ow: 5, s: .34, l: .5, dx: 5, dy: 5 }); line(c, oval(0, 0, 17.4), dark(GOLD, .42), 2.4); const d = 'M-11 9 L-13 -9 L-5.6 -2 L0 -13 L5.6 -2 L13 -9 L11 9 Z'; c.save(); c.translate(1.2, 1.4); fill(c, d, light(GOLD, .44)); c.restore(); fill(c, d, dark(GOLD, .5)); line(c, 'M17 -18 L11 -14', dark(GOLD, .6), 2.4); };
  I.heart = c => { const d = 'M0 27 L-19 9 L-28 -7 L-24 -21 L-13 -26 L-4 -21 L0 -13 L5 -22 L14 -26 L25 -20 L28 -6 L18 11 Z'; piece(c, d, '#a81d1c', { ow: 5, s: 0, l: 0 }); fill(c, 'M0 27 L-19 9 L-28 -7 L-24 -21 L-13 -26 L-4 -21 L0 -13 L-4 4 Z', '#c92a24'); fill(c, 'M-24 -20 L-13 -26 L-7 -20 L-14 -11 L-23 -8 Z', '#ee6a52'); fill(c, 'M0 27 L18 11 L28 -6 L25 -20 L16 -4 L4 6 Z', '#741013'); line(c, 'M9 -20 L5 -9 L11 -3 L6 6', '#4a080c', 2.4); };
  I.skull = c => skull(c, 0, 2, 1.62);
  I.star = c => forged(c, 31, 12.6, 5, '#e2ab3e');
  I.starout = c => forged(c, 31, 12.6, 5, '#5a4c44');
  I.pause = c => { for (const x of [-10, 10]) piece(c, box(x - 7, -20, 14, 40, 3), CREAM, { ow: 4.4, dx: 3, dy: 2 }); };
  I.play = c => piece(c, 'M-14 -22 L22 0 L-14 22 Z', CREAM, { ow: 4.8, dx: 3, dy: 3 });
  I.fast = c => { piece(c, 'M-25 -17 L-1 0 L-25 17 Z', CREAM, { ow: 4.4, dx: 2, dy: 3 }); piece(c, 'M1 -17 L25 0 L1 17 Z', CREAM, { ow: 4.4, dx: 2, dy: 3 }); };
  I.gear = c => { const p = new Path2D(), n = 8; for (let i = 0; i < n; i++) { const a = i / n * TAU; for (const [d, r] of [[-.28, 18], [-.18, 27], [.18, 27], [.28, 18]]) p[i || d !== -.28 ? 'lineTo' : 'moveTo'](Math.cos(a + d) * r, Math.sin(a + d) * r); } p.closePath(); piece(c, p, STEEL, { ow: 4.6 }); disc(c, 0, 0, 8.4, 8.4, '#1c1418', { ow: 4, s: 0, l: 0 }); };
  I.sound = c => { piece(c, 'M-25 -8 L-13 -8 L1 -21 L1 21 L-13 8 L-25 8 Z', CREAM, { ow: 4.4 }); for (const d of ['M9 -9 C14 -4 14 4 9 9', 'M16 -16 C26 -7 26 7 16 16']) { line(c, d, INK, 8.6); line(c, d, CREAM, 4.2); } };
  I.mute = c => { piece(c, 'M-25 -8 L-13 -8 L1 -21 L1 21 L-13 8 L-25 8 Z', CREAM, { ow: 4.4 }); line(c, 'M10 -8 L24 8 M24 -8 L10 8', INK, 9.4); line(c, 'M10 -8 L24 8 M24 -8 L10 8', '#d8402e', 4.8); };
  I.music = c => { line(c, 'M-9 16 L-9 -18 L17 -24 L17 9 M-9 -9 L17 -15', INK, 9.4); disc(c, -16, 16, 8, 6.4, CREAM, { ow: 4 }); disc(c, 10, 10, 8, 6.4, CREAM, { ow: 4 }); line(c, 'M-9 16 L-9 -18 L17 -24 L17 9 M-9 -9 L17 -15', CREAM, 4.8); };
  I.close = c => { line(c, 'M-15 -15 L15 15 M15 -15 L-15 15', INK, 14); line(c, 'M-15 -15 L15 15 M15 -15 L-15 15', CREAM, 8); };
  I.share = c => { for (const [w, q] of [[11, INK], [5.6, CREAM]]) line(c, 'M0 9 V-20 M-10 -11 L0 -21 L10 -11 M-10 -3 H-17 V20 H17 V-3 H10', q, w); };
  I.back = c => piece(c, 'M-26 0 L-3 -21 L-3 -8 L24 -8 L24 8 L-3 8 L-3 21 Z', CREAM, { ow: 4.8, dx: 3, dy: 3 });
  I.undo = c => { for (const [w, q] of [[13, INK], [6.8, CREAM]]) line(c, 'M-9 -14 C4 -21 21 -12 20 4 C19 20 -2 26 -14 13', q, w); piece(c, 'M-27 -9 L-5 -26 L-2 -3 Z', CREAM, { ow: 4.4, dx: 0, dy: 0, s: 0, l: 0 }); };
  I.check = c => { line(c, 'M-18 1 L-5 14 L19 -14', INK, 15); line(c, 'M-18 1 L-5 14 L19 -14', '#a9c44a', 8.6); };
  I.lock = c => { for (const [w, q] of [[12.4, INK], [6.6, STEEL]]) line(c, 'M-11 -4 L-11 -13 C-11 -28 11 -28 11 -13 L11 -4', q, w); piece(c, 'M-20 -6 L20 -6 L22 14 L14 26 L-14 26 L-22 14 Z', '#666e77', { ow: 5, dx: 5, dy: 4, l: .5 }); for (const [x, y] of [[-15, -1], [15, -1], [-11, 21], [11, 21]]) dot(c, x, y, 1.8, INK); fill(c, 'M0 1 C6 1 6 8 3 10 L5 19 L-5 19 L-3 10 C-6 8 -6 1 0 1 Z', '#0c080c', true); };
  I.up = c => piece(c, 'M0 -27 L24 -2 L11 -2 L11 24 L-11 24 L-11 -2 L-24 -2 Z', GREEN, { ow: 5, dx: 4, dy: 3 });
  I.sell = c => { piece(c, 'M-11 -11 C-27 0 -27 26 -6 26 L8 26 C28 26 27 0 11 -11 Z', '#7d5a36', { ow: 5, dx: 5, dy: 4 }); piece(c, 'M-11 -13 L-17 -26 L-5 -20 L0 -28 L6 -20 L17 -26 L11 -13 Z', '#957048', { ow: 4 }); piece(c, box(-14, -15, 28, 7, 3), RED, { ow: 3.6 }); at(c, 0, 9, 0, g => I.coin(g), .42); };
  I.flag = c => { rod(c, -13, 28, -13, -24, WOOD, 5, { ow: 4 }); piece(c, 'M-10 -24 C1 -29 9 -18 25 -23 L20 -17 L26 -12 L17 -9 L22 -1 L11 -4 L8 3 L1 -6 L-10 -1 Z', RED, { ow: 4.6 }); piece(c, 'M-17 -23 L-13 -35 L-9 -23 Z', STEEL, { ow: 3.4, dx: 2, dy: 0 }); };
  I.info = c => { dot(c, 0, -17, 8, INK); line(c, 'M0 -3 L0 20', INK, 15); dot(c, 0, -17, 5, CREAM); line(c, 'M0 -3 L0 20', CREAM, 9); };
  I.book = c => { piece(c, box(-24, -26, 47, 52, 5), '#5e2126', { ow: 5, dx: 5, dy: 4 }); fill(c, box(-20, 17, 41, 6, 2), '#c9ba94'); line(c, 'M-14 -24 L-14 14', dark('#5e2126', .4), 3); for (const [x, y] of [[-20, -22], [19, -22], [19, 13]]) piece(c, box(x - 3.4, y - 3.4, 7, 7, 1), IRON, { ow: 2.6, dx: 1, dy: 1 }); at(c, 5, -5, 0, g => skull(g, 0, 0, .86)); };
  I.crown = c => { piece(c, 'M-24 19 L-30 -13 L-18 -3 L-14 -22 L-6 -4 L0 -28 L6 -4 L15 -21 L18 -3 L30 -14 L24 19 Z', GOLD, { ow: 5, dx: 4, dy: 4 }); fill(c, 'M-24 19 L-25.6 9 L25.6 9 L24 19 Z', dark(GOLD, .4)); line(c, 'M-26 8.4 L26 8.4', INK, 2.2); for (const x of [-14, 0, 14]) piece(c, poly([[x - 4, 14], [x, 9.6], [x + 4, 14], [x, 18.4]]), '#c22a24', { ow: 2.4, s: 0, l: .4 }); line(c, 'M7 3 L10 -2 L8 -7', dark(GOLD, .6), 2); };

  /* ---- Facts about a tower or an enemy ---- */
  I.sword = c => blade(c, -7, 7, .78, .92);
  I.shield = c => shield(c, 0, 0, .98, BLUE);
  I.ward = c => shield(c, 0, 0, .98, PURPLE, g => forged(g, 12, 3.8, 4, '#d8c4f0', { ow: 2.4, y: 1 }));
  I.boot = c => { piece(c, 'M-15 -22 L5 -22 L7 2 L20 8 L28 16 L27 22 L-15 22 Z', '#74492a', { ow: 5, dx: 4, dy: 4 }); piece(c, 'M-18 -27 L9 -28 L8 -18 L-17 -18 Z', IRON, { ow: 3.8, dx: 2, dy: 2 }); piece(c, 'M8 12 L20 8 L29 17 L27 23 L8 23 Z', IRON, { ow: 3.4, dx: 3, dy: 3 }); fill(c, box(-14, 18, 22, 5, 1), '#2a1a12'); for (const y of [-11, -3, 5]) line(c, `M-14 ${y} L5 ${y + 1}`, dark('#74492a', .5), 2.4); };
  I.ring = c => { for (const [r, k] of [[26, RED], [18.5, CREAM], [11, RED]]) disc(c, 0, 0, r, r, k, { ow: r > 20 ? 5 : 2.6, s: .24, l: r > 20 ? .3 : 0 }); line(c, 'M-22 6 L-14 9 L-9 5 M4 -21 L2 -14', dark(RED, .5), 1.8); arrow(c, 9, -9, 2.36, .9); };
  I.clock = c => { for (let i = 0; i < 8; i++) at(c, 0, 0, i / 8 * TAU, g => piece(g, 'M-4 -23 L0 -32 L4 -23 Z', IRON, { ow: 3 })); disc(c, 0, 0, 25, 25, IRON, { ow: 5 }); disc(c, 0, 0, 18.5, 18.5, '#d3c6a2', { ow: 3, s: .2, l: 0 }); for (let i = 0; i < 12; i++) at(c, 0, 0, i / 12 * TAU, g => line(g, `M0 -17 L0 ${i % 3 ? -14.6 : -12}`, INK, 1.8, 'butt')); fill(c, 'M-2 4 L-1.4 -12 L0 -15 L1.4 -12 L2 4 Z M-3 -2 L10 4 L13 7.6 L8 7 L-3 2 Z', INK, true); dot(c, 0, 0, 3.2, RED); };
  I.wing = c => { piece(c, 'M-27 -15 L-14 -24 L6 -24 L30 -9 L20 -8 L27 0 L15 0 L20 9 L9 7 L11 17 L0 11 C-12 8 -22 0 -27 -15 Z', '#a7afb8', { ow: 4.8, dx: 4, dy: 4 }); line(c, 'M-16 -14 C0 -18 12 -14 22 -9 M-12 -7 C-2 -9 8 -6 18 0 M-7 0 C0 -1 6 2 11 7', dark('#a7afb8', .5), 2.2); };
  I.blast = c => burst(c, 31, 11, { seed: 5 });
  I.slow = c => { piece(c, 'M-20 20 C-24 -4 -8 -23 8 -20 C24 -17 28 0 18 8 C10 14 0 8 2 0 C4 -6 12 -4 10 1', '#6f5a48', { ow: 5 }); for (const [x, y, a] of [[-15, -6, -.9], [-5, -18, -.4], [9, -20, .1], [21, -12, .7]]) at(c, x, y, a, g => piece(g, 'M-4 2 L0 -9 L4 2 Z', CREAM, { ow: 2.8, s: 0, l: 0 })); piece(c, 'M-28 22 C-28 12 -16 12 -6 14 L24 14 C28 16 28 22 24 23 L-26 24 Z', '#8a8a5a', { ow: 4.4 }); line(c, 'M-24 14 L-29 4 M-18 13 L-19 3', INK, 3); };

  /* ---- Spells ---- */
  I.meteors = c => { for (const [x, y, k] of [[-14, -2, .24], [18, -3, .2], [2, 15, .34]]) at(c, x, y, 1.2, g => S.meteor.draw(g, .3), k); };
  I.militia = c => { shield(c, 0, 5, .72, RED); at(c, 0, 3, 0, g => { for (const a of [-.62, .62]) at(g, 0, 0, a, q => { rod(q, 0, 26, 0, -20, WOOD, 4, { ow: 3.6 }); piece(q, 'M-6 -18 L0 -34 L6 -18 L0 -13 Z', STEEL, { ow: 3.4, dx: 2, dy: 1 }); }); }); shield(c, 0, 6, .56, RED, g => skull(g, 0, 1, .56)); };

  /* ---- Hero abilities ---- */
  I.maren = c => at(c, -1, 0, 0, g => S.shield0.draw(g), 1.04);
  I.wren = c => { for (const [x, y] of [[-13, -4], [12, -8], [0, 9]]) arrow(c, x, y, 1.85, .82); };
  I.barley = c => { piece(c, 'M-18 -18 L14 -18 L11 24 L-15 24 Z', '#7a5230', { ow: 5, dx: 4, dy: 3 }); for (const y of [-8, 15]) line(c, `M-16 ${y} L12 ${y}`, INK, 6), line(c, `M-16 ${y} L12 ${y}`, IRON, 3.2); for (const [w, q] of [[11, INK], [5.4, IRON]]) line(c, 'M13 -8 L25 -7 L24 10 L12 13', q, w); piece(c, 'M-22 -15 L-24 -24 L-14 -29 L-7 -25 L0 -31 L9 -26 L18 -27 L20 -17 L14 -13 L12 -4 L7 -13 Z', '#d8ccaa', { ow: 4.6 }); };
  I.ottoline = c => at(c, 0, 1, 0, g => S.keg.draw(g), .88);
  I.isolde = c => { for (const [x, y, k] of [[-15, 5, .66], [15, 7, .62], [0, -3, 1]]) at(c, x, y, 0, g => { flame(g, 0, 4, 1); for (const m of [-1, 1]) fill(g, `M${m * 1.6} 11 L${m * 8} 5 L${m * 6} 12 Z`, '#1c0705', true); fill(g, 'M-4 17 L0 14.6 L4 17 L0 19 Z', '#1c0705', true); }, k); };
  I.goran = c => { at(c, -2, 0, -.62, g => { rod(g, 0, 28, 0, -8, WOOD, 6, { ow: 4 }); piece(g, 'M-20 -25 L18 -27 L23 -14 L17 -4 L-19 -4 L-23 -15 Z', IRON, { ow: 4.8, dx: 4, dy: 4 }); line(g, 'M-12 -24 L-14 -5 M12 -25 L13 -5', dark(IRON, .5), 2.4); }); flame(c, 17, 13, .56); };
  I.pip = c => { for (const [w, q] of [[8.4, INK], [3.8, '#ffffff']]) for (const r of [11, 19]) line(c, `M${15 + Math.cos(-.7) * r - 7} ${3 + Math.sin(-.7) * r} A${r} ${r} 0 0 1 ${15 + Math.cos(.7) * r - 7} ${3 + Math.sin(.7) * r}`, q, w); piece(c, 'M-12 -18 L-20 -31 L-6 -26 L-1 -34 L4 -22 Z', '#f5b13a', { ow: 4 }); piece(c, 'M-29 20 C-32 -4 -24 -24 -6 -24 C6 -24 10 -14 6 -6 C2 2 -2 8 -4 22 L-12 15 L-18 24 L-22 16 Z', '#fffaf0', { ow: 4.8, dx: 4, dy: 3 }); piece(c, 'M2 -16 C12 -17 18 -10 16 -2 C12 -6 8 -6 3 -5 Z', '#ffb53a', { ow: 3.8 }); piece(c, 'M1 0 L11 5 L-1 7 Z', '#ffb53a', { ow: 3.4 }); dot(c, -6, -12, 3.2, INK); line(c, 'M-13 -19 L-2 -15', INK, 3.4); };
  I.vesna = c => at(c, -1, 5, -.25, g => LS.bits.falcon.draw(g, .72), .74);
  I.granny = c => at(c, 0, 25, 0, g => LS.bits.hen.draw(g, 0), .98);
  I.piper = c => { at(c, -3, 3, -.72, g => { piece(g, box(-28, -5, 56, 10, 4), '#d8a04a', { ow: 4.6 }); for (const x of [-10, -1, 8, 17]) dot(g, x, 0, 2.4, INK); piece(g, box(-30, -6.4, 9, 13, 3), RED, { ow: 3.6 }); }); at(c, 14, 12, 0, g => S.note.draw(g), .72); };
  I.bruna = c => { piece(c, 'M-18 6 L-8 -5 L8 -5 L18 6 L16 20 L6 24 L-6 24 L-16 20 Z', '#4d3526', { ow: 5 }); for (const [x, y, a] of [[-20, -6, -.4], [-7.6, -15, -.12], [7.6, -15, .12], [20, -6, .4]]) at(c, x, y, a, g => { piece(g, 'M-3.6 -4 L-1 -20 L4 -4 Z', CREAM, { ow: 3, dx: 2, dy: 0 }); piece(g, oval(0, 0, 6.4, 8), '#4d3526', { ow: 4 }); }); fill(c, 'M-9 10 L0 3 L9 10 L6 18 L-6 18 Z', '#7a5242'); };
  I.tock = c => I.clock(c);
  I.cinder = c => { for (const a of [-.42, .42]) at(c, 0, 20, a, g => { rod(g, -22, 0, 22, 0, '#4a3226', 7, { ow: 4 }); }); flame(c, 0, 2, 1.1); };
  I.sable = c => { piece(c, 'M8 -27 C-16 -28 -29 -6 -21 12 C-13 28 10 30 21 15 C4 20 -10 8 -8 -8 C-7 -17 0 -24 8 -27 Z', '#a99cc4', { ow: 5, dx: 4, dy: 4 }); at(c, 6, 2, .78, g => at(g, 0, 0, -Math.PI / 2, q => S.knife.draw(q), 1.02)); forged(c, 8, 2.4, 4, '#e8e0f4', { x: 22, y: -18, ow: 2.6 }); };
  I.alder = c => at(c, 0, 13, 0, g => S.roots.draw(g), .7);

  /* ---- What a hero always does (h.) and the move of their own (o.) ---- */
  const claw = (c, col) => { [[-15, 24, -3], [0, 28, 0], [15, 23, 4]].forEach(([x, L, y]) => piece(c, `M${x + 8} ${y - L} L${x + 7} ${y - 6} L${x + 1} ${y + 7} L${x - 9} ${y + L} L${x - 7} ${y + 4} L${x - 3} ${y - 9} Z`, col, { ow: 4.6, s: .34, l: 0, dx: 2, dy: 0 })); };
  const plus = (c, x, y, k, col = '#93b83c') => at(c, x, y, 0, g => piece(g, 'M-5 -15 L5 -15 L5 -5 L15 -5 L15 5 L5 5 L5 15 L-5 15 L-5 5 L-15 5 L-15 -5 L-5 -5 Z', col, { ow: 5, dx: 3, dy: 3 }), k);
  const hop = (c, d, col = '#d8c79a') => { line(c, d, INK, 7.4); line(c, d, col, 3); };
  Object.assign(I, {
    'h.maren': c => { burst(c, 32, 10, { seed: 8, cols: ['#7a4a14', '#d8962e', '#ffe08a'] }); at(c, -1, 0, -.16, g => S.shield0.draw(g), .74); },
    'o.maren': c => { hop(c, 'M-29 14 C-22 -14 -8 -25 6 -26 M-22 24 C-16 4 -8 -6 0 -10'); at(c, 8, 4, .5, g => S.shield1.draw(g), .82); },
    'h.wren': c => { I.boot(c); arrow(c, 5, -4, 1.1, .92); },
    'o.wren': c => { for (const [y, a] of [[-15, -.34], [0, 0], [15, .34]]) arrow(c, 2, y, a, .92); },
    'h.barley': c => { at(c, -3, -2, 0, g => I.heart(g), .92); plus(c, 15, 14, .8); },
    'o.barley': c => { burst(c, 31, 10, { y: 7, seed: 4, cols: ['#4a3a30', '#8a7260', '#cbb898'] }); at(c, 0, -3, -.34, g => { piece(g, 'M-15 -19 L15 -19 C22 -7 22 7 15 19 L-15 19 C-22 7 -22 -7 -15 -19 Z', '#7a5230', { ow: 4.6, dx: 5, dy: 4 }); for (const y of [-11, 11]) { line(g, `M-18.4 ${y} Q0 ${y + 4} 18.4 ${y}`, INK, 6.6); line(g, `M-18.4 ${y} Q0 ${y + 4} 18.4 ${y}`, IRON, 3.2); } }, .94); },
    'h.ottoline': c => { piece(c, 'M-27 -5 L-5 -8 L-5 8 L-27 5 Z', '#5a636d', { ow: 4.4, dx: 0, dy: 4 }); piece(c, 'M-7 -13 L4 -19 L4 19 L-7 13 Z', GOLD, { ow: 4.4, dx: 2, dy: 4 }); for (const [x, y, r] of [[13, -13, 4], [17, 0, 4.6], [13, 13, 4], [26, -20, 3.2], [28, -7, 3.4], [28, 8, 3.4], [25, 20, 3.2]]) { line(c, `M${x - 9} ${y * .7} L${x} ${y}`, 'rgba(255,140,50,.7)', 2.4); disc(c, x, y, r, r, '#4a4f56', { ow: 3, s: .2, l: .5 }); } },
    'o.ottoline': c => { hop(c, 'M-30 22 C-26 -4 -14 -8 -8 12 C-6 -22 8 -26 14 -14'); at(c, 13, 2, .2, g => S.potato.draw(g), .94); },
    'h.isolde': c => flame(c, 0, 2, 1.06),
    'o.isolde': c => { line(c, oval(0, 8, 21, 13), INK, 9); line(c, oval(0, 8, 21, 13), EMBER, 4.4); for (const [x, y] of [[0, -9], [-13, -5], [13, -5], [-22, 5], [22, 5], [-13, 15], [13, 15], [0, 19]]) flame(c, x, y, .46); },
    'h.goran': c => { burst(c, 17, 8, { x: -2, y: -17, seed: 6, ow: 3.6 }); piece(c, 'M-29 -8 L23 -8 C22 0 14 4 7 5 L9 14 L18 19 L18 25 L-18 25 L-18 19 L-9 14 L-7 5 C-18 5 -27 0 -29 -8 Z', '#5c646e', { ow: 4.8, dx: 4, dy: 4 }); },
    'o.goran': c => { piece(c, 'M-29 -9 L-12 -20 L12 -19 L29 -8 L27 12 L8 23 L-14 22 L-29 10 Z', '#6a5648', { ow: 4.8, dx: 4, dy: 5 }); const d = 'M-25 -2 L-13 5 L-6 -8 L4 6 L10 -4 L25 5'; for (const [w, q] of [[11, INK], [6.4, '#c8401a'], [2.8, '#ffc25a']]) { c.lineJoin = 'miter'; line(c, d, q, w, 'butt', w < 10); } },
    'h.pip': c => { piece(c, 'M-28 22 L-17 -4 L-12 -16 L-3 0 L6 -22 L16 -2 L28 22 Z', '#6d6a70', { ow: 4.8, dx: 5, dy: 4 }); piece(c, 'M-12 -16 L-17 -3 L-11 -6 L-7 -1 L-5 -4 Z M6 -22 L-1 -4 L6 -9 L10 -2 L16 -4 Z', '#cfd8e0', { ow: 0, s: 0, l: 0 }); hop(c, 'M-28 0 C-18 -30 16 -36 26 -8', '#e8b45a'); piece(c, 'M19 -10 L33 -12 L27 2 Z', '#e8b45a', { ow: 3.4, s: 0, l: 0 }); },
    'o.pip': c => { hop(c, 'M-27 -2 C-20 -26 0 -32 9 -14', CREAM); for (const [x, r] of [[-11, -.42], [3, 0], [17, .42]]) at(c, x, 6, r, g => { piece(g, 'M-6.6 -12 C-7 -19 7 -19 6.6 -12 C8 0 5 12 -2 24 C-3 12 -6 4 -6.6 -12 Z', '#c98a3a', { ow: 4, dx: 2, dy: 2 }); fill(g, 'M5 2 C5 10 2 17 -2 24 C-2 16 -2 10 -3 5 Z', '#2a1c16'); }); },
    'h.vesna': c => { piece(c, 'M-31 4 L-14 -11 L8 -13 L31 -3 L17 12 L-8 14 Z', '#2a2126', { ow: 5, dx: 0, dy: 4 }); disc(c, 1, 0, 13, 12, '#e8962a', { ow: 3.6, dx: 3, dy: 3 }); line(c, 'M-8 0 L-3 0 M10 0 L6 0 M1 -9 L1 -5 M1 9 L1 6', '#8a4a10', 1.6); dot(c, 1, 0, 5.6, INK); dot(c, -3, -5, 2.6, '#fff4d0'); piece(c, 'M-33 -3 L-14 -23 L12 -24 L34 -10 L10 -13 L-12 -10 Z', '#5a6470', { ow: 4.4, dx: 2, dy: 3 }); },
    'o.vesna': c => { at(c, 1, 0, -.72, g => S.frost.draw(g, .2), .78); for (const [x, y, k] of [[-19, -17, 8], [20, 18, 7]]) { for (const [w, q] of [[5.4, INK], [2.2, '#dcecf4']]) for (let i = 0; i < 3; i++) at(c, x, y, i / 3 * Math.PI, g => line(g, `M0 ${-k} L0 ${k}`, q, w)); } },
    'h.granny': c => { at(c, 0, 5, .12, g => S.brew.draw(g), 1.42); for (const [x, y, r] of [[-20, -16, 4], [20, -10, 5], [14, -22, 3]]) disc(c, x, y, r, r, '#d99aee', { ow: 2.8, dx: 1, dy: 1 }); },
    'o.granny': c => at(c, -2, 21, 0, g => S.bramble.draw(g), .84),
    'h.piper': c => { at(c, -9, 6, 0, g => S.note.draw(g), 1.1); for (const [x, y, k] of [[11, -14, 1], [21, -1, .72]]) at(c, x, y, 0, g => { const d = 'M-8 -8 L8 -8 L-8 8 L8 8'; c.lineJoin = 'miter'; line(g, d, INK, 10); line(g, d, '#a893d0', 5); }, k); },
    'o.piper': c => at(c, 4, 10, 0, g => S.rat.draw(g, .12), .98),
    'h.bruna': c => claw(c, '#c22e26'),
    'o.bruna': c => { hop(c, 'M-29 4 C-24 -26 0 -34 10 -20', CREAM); burst(c, 26, 10, { x: 2, y: 7, seed: 9, cols: ['#4a3a30', '#8a7260', '#cbb898'] }); at(c, 3, 5, 0, g => I.bruna(g), .66); },
    'h.tock': c => { at(c, 0, 0, .5, g => { for (const x of [-12, 12]) { line(g, oval(x, -13, 9.4, 9), INK, 10.4); line(g, oval(x, -13, 9.4, 9), GOLD, 5.4); } rod(g, 0, -10, 0, 20, GOLD, 6.4, { ow: 4 }); piece(g, box(-3, 12, 15, 11, 2), GOLD, { ow: 3.8, dx: 2, dy: 2 }); }); },
    'o.tock': c => { disc(c, 0, 0, 26, 26, IRON, { ow: 5 }); disc(c, 0, 0, 20.5, 20.5, '#d3c6a2', { ow: 3, s: .16, l: 0 }); fill(c, 'M0 0 L0 -20 A20 20 0 0 1 20 0 Z', '#c8401f'); at(c, 0, 0, Math.PI / 2, g => { rod(g, 0, 7, 0, -12, IRON, 4, { ow: 3.4 }); piece(g, 'M-7 -10 L0 -29 L7 -10 L0 -6 Z', STEEL, { ow: 3.6, dx: 3, dy: 0 }); }); at(c, 0, 0, 0, g => { rod(g, 0, 4, 0, -14, INK, 1.4, { ow: 3 }); }); disc(c, 0, 0, 4.4, 4.4, GOLD, { ow: 3 }); },
    'h.cinder': c => at(c, 9, 0, -.2, g => S.spit.draw(g, .3), .98),
    'o.cinder': c => at(c, 11, 5, .42, g => S.fireball.draw(g, .1), .45),
    'h.sable': c => { hop(c, 'M-26 18 C-8 14 12 0 24 -24', '#c22e26'); at(c, 0, 2, -.7, g => S.knife.draw(g), 1.12); forged(c, 10, 2.8, 4, '#e8e0f4', { x: 20, y: -20, ow: 2.8 }); },
    'o.sable': c => { for (const [a, x, y] of [[-.62, 0, -12], [0, 4, 1], [.62, 0, 14]]) at(c, x, y, a, g => S.knife.draw(g), .94); },
    'h.alder': c => { at(c, 0, 0, 0, g => { piece(g, 'M0 -28 C9 -21 17 -20 24 -21 C26 4 17 20 0 29 C-17 20 -26 4 -24 -21 C-17 -20 -9 -21 0 -28 Z', '#64482e', { ow: 5, dx: 5, dy: 4 }); line(g, 'M-15 -16 C-13 -4 -16 4 -10 14 M-4 -20 C0 -6 -5 4 -1 20 M9 -17 C5 -8 13 2 7 12', '#33221a', 2.8); for (const [x, y, a] of [[-24, -10, -1.3], [24, -9, 1.3], [-19, 13, -2], [19, 13, 2]]) at(g, x, y, a, q => piece(q, 'M-4 2 L0 -10 L4 2 Z', '#64482e', { ow: 3 })); }); at(c, 2, -1, .3, g => { piece(g, 'M0 14 C-13 6 -12 -8 0 -19 C12 -8 13 6 0 14 Z', '#5f8a34', { ow: 3.8, dx: 3, dy: 3 }); line(g, 'M0 12 L0 -12', '#2c4418', 2); }, .9); },
    'o.alder': c => { piece(c, 'M-27 22 L-18 11 L-6 9 L6 8 L19 11 L27 22 L10 27 L-12 27 Z', '#4a3628', { ow: 4.8, dx: 4, dy: 4 }); line(c, 'M0 14 C-2 4 2 -2 0 -10', INK, 10); line(c, 'M0 14 C-2 4 2 -2 0 -10', '#5a4a30', 5.4); for (const [x, y, m] of [[-2, 4, -1], [2, -2, 1]]) piece(c, `M${x} ${y - 3} L${x + m * 11} ${y - 6} L${x} ${y + 3} Z`, '#7a6a48', { ow: 3, s: 0, l: 0 }); for (const [a, k] of [[-1.05, 1], [1.05, 1], [0, .92]]) at(c, 0, -8, a, g => { piece(g, 'M0 1 C-10 -6 -9 -16 0 -29 C9 -16 10 -6 0 1 Z', a ? '#4f7a30' : '#86a83c', { ow: 4, dx: 3, dy: 3 }); line(g, 'M0 -3 L0 -20', '#23381a', 2); }, k); },
    training: c => { blade(c, 6, 5, -.78, .92); blade(c, -6, 5, .78, .92); skull(c, 0, -14, .56); },
    plus: c => plus(c, 0, 0, 1.6),
    hall: c => { piece(c, 'M-18 25 L-18 -4 C-18 -14 18 -14 18 -4 L18 25 Z', '#0d090d', { ow: 0, s: 0, l: 0, raw: true }); piece(c, 'M-17 8 C-21 -14 -12 -26 0 -26 C12 -26 21 -14 17 8 L16 25 L5 21 L5 8 L13 4 L12 -3 L-12 -3 L-13 4 L-5 8 L-5 21 L-16 25 Z', IRON, { ow: 5, dx: 4, dy: 4, l: .5 }); line(c, 'M0 -25 L0 6', dark(IRON, .5), 3); for (const m of [-1, 1]) { fill(c, `M${m * 2.6} 2.4 L${m * 10} -1.4 L${m * 9} 2.6 Z`, '#ff8a2a', true); at(c, m * 17, -12, m * .9, g => piece(g, 'M-4 3 L0 -13 L4 3 Z', CREAM, { ow: 3.4, dx: 2, dy: 0 })); } piece(c, 'M-3 -25 L-6 -35 L3 -32 L9 -37 L11 -31 L20 -32 L14 -26 L19 -21 L9 -21 L8 -16 C4 -23 0 -24 -3 -25 Z', RED, { ow: 4, dx: 2, dy: 2 }); }
  });

  /* ---- Tower abilities ---- */
  I.mark = c => { for (const [r, w, q] of [[20, 10, INK], [20, 5, '#c8302a']]) { line(c, oval(0, 0, r), q, w); line(c, 'M0 -30 L0 -11 M0 30 L0 11 M-30 0 L-11 0 M30 0 L11 0', q, w, 'butt'); } skull(c, 0, 1, .56); };
  I.hawk = c => at(c, -1, 6, -.2, g => S.hawk.draw(g, .72), .72);
  I.barb = c => { at(c, 0, 0, -.78, g => { rod(g, -26, 0, 12, 0, WOOD, 4, { ow: 3.8 }); piece(g, 'M6 -12 L30 0 L6 12 L12 4 L2 7 L6 0 L2 -7 L12 -4 Z', STEEL, { ow: 4 }); fill(g, 'M14 -7 L30 0 L18 6 L20 1 L15 -1 Z', '#a81d1c'); }); for (const [x, y] of [[-10, 14], [2, 21]]) piece(c, `M${x} ${y - 9} C${x + 5} ${y + 1} ${x + 4} ${y + 6} ${x} ${y + 6} C${x - 4} ${y + 6} ${x - 5} ${y + 1} ${x} ${y - 9} Z`, '#a81d1c', { ow: 3 }); };
  I.rain = c => { for (const [x, y] of [[-16, -8], [0, -14], [16, -8], [-8, 11], [9, 11]]) arrow(c, x, y, 1.75, .66); };
  I.spikes = c => { for (let i = 0; i < 8; i++) at(c, 0, 0, i / 8 * TAU, g => piece(g, 'M-6 -17 L0 -32 L6 -17 Z', STEEL, { ow: 3.8, dx: 3, dy: 0 })); disc(c, 0, 0, 19, 19, '#5a636d', { ow: 4.8 }); for (let i = 0; i < 8; i++) dot(c, Math.cos(i / 8 * TAU) * 13, Math.sin(i / 8 * TAU) * 13, 1.8, INK); skull(c, 0, 1, .5); };
  I.bash = c => { burst(c, 31, 10, { seed: 12, cols: ['#7a4a14', '#d8962e', '#ffe08a'] }); shield(c, -3, 2, .66, BLUE); };
  I.whirl = c => { for (const [w, q] of [[12, INK], [6.4, STEEL]]) line(c, 'M-24 -4 C-20 -28 18 -30 24 -4 M24 6 C18 30 -20 28 -24 8', q, w); piece(c, 'M15 -9 L33 -9 L24 8 Z M-15 11 L-33 11 L-24 -6 Z', STEEL, { ow: 4, s: 0, l: 0 }); blade(c, -3, 3, .78, .56); };
  I.axe = c => { rod(c, -14, 26, 6, -24, WOOD, 6, { ow: 4 }); piece(c, 'M0 -22 L12 -31 L25 -24 L30 -8 L25 7 L14 9 L8 3 L6 -6 L-4 -9 Z', STEEL, { ow: 4.8, dx: 4, dy: 4 }); fill(c, 'M30 -8 L25 7 L14 9 L8 3 L13 2 L17 -3 L21 1 L24 -6 Z', '#a81d1c'); };
  I.star2 = c => at(c, 11, 12, .9, g => S.star.draw(g, .2), .5);
  I.light = c => { forged(c, 32, 5.4, 8, '#e0b052', { a0: -Math.PI / 2 + Math.PI / 8, ow: 3.6 }); forged(c, 26, 8, 4, '#f4e2a4', { ow: 3 }); };
  I.static = c => { bolt(c, 0, 0, 1, '#86bcd8'); for (const [x, y, k] of [[-20, -12, .3], [20, 14, .3]]) bolt(c, x, y, k, '#cfe4ee'); };
  I.cloud = c => { bolt(c, 1, 14, .62); at(c, 0, -8, 0, g => S.cloud.draw(g), .38); };
  I.finale = c => { for (const [x, y, a] of [[-13, 5, -1.95], [13, 5, -1.19], [0, -1, -1.57]]) at(c, x, y, a, g => S.rocket.draw(g, .2), .78); };
  I.big = c => at(c, -2, 2, -.78, g => S.big.draw(g, .2), .47);
  I.tar = c => { piece(c, 'M-28 14 C-26 4 -10 4 0 4 C14 4 28 6 28 15 C26 25 -26 26 -28 14 Z', '#33242c', { ow: 4.6 }); flame(c, -11, 3, .68); flame(c, 11, 4, .6); flame(c, 0, -3, .8); };
  I.shard = c => { for (let i = 0; i < 7; i++) at(c, 0, 0, i / 7 * TAU + .2, g => piece(g, 'M-5 -13 L-3 -29 L5 -25 L4 -13 Z', '#5a5662', { ow: 3.4 })); burst(c, 18, 9, { seed: 7, ow: 3.6 }); };
  I.melt = c => { shield(c, 0, -3, .92, '#7d858e'); piece(c, 'M-26 -20 C-10 -26 12 -24 25 -19 C26 -6 21 -9 19 4 L16 12 L13 -2 C9 -8 5 -6 4 4 L0 19 L-4 4 C-6 -8 -12 -6 -14 2 L-18 11 L-21 -2 Z', GREEN, { ow: 4 }); };
  I.gold = c => { for (const [x, y, k] of [[-12, 10, .56], [12, 11, .56], [0, -9, .66]]) at(c, x, y, 0, g => I.coin(g), k); };
  I.draught = c => { at(c, 0, 4, 0, g => S.jug.draw(g), 1.18); plus(c, 19, 10, .7); };

  /* Banners on the kingdom map: red waits, blue is won, grey is shut */
  const banner = (col, trim, torn) => k => at(k, 0, 2.4, 0, c => { rod(c, 0, 36, 0, -28, '#5a4030', 5, { ow: 4 }); piece(c, 'M-26 -27 L26 -27 L30 -23 L26 -20 L-26 -20 L-30 -23 Z', IRON, { ow: 3.6, dx: 0, dy: 3 }); piece(c, torn ? 'M-21 -21 L21 -21 L20 -4 L22 9 L15 5 L14 17 L7 9 L4 24 L-2 10 L-6 16 L-10 4 L-17 12 L-16 -1 L-21 3 Z' : 'M-21 -21 L21 -21 L20 0 L22 17 L15 13 L12 25 L6 17 L0 28 L-5 18 L-11 23 L-14 13 L-21 18 L-20 0 Z', col, { ow: 4.4, dx: 4, dy: 3, in: g => { line(g, 'M-15.5 -21 L-15 10 M15.5 -21 L15 9', trim, 2.2); if (torn) for (const d of ['M8 -8 l5 3 l-2 6 l-5 -3 Z', 'M-9 -13 l4 1 l-1 5 l-4 -2 Z']) fill(g, d, '#120d10', true); } }); piece(c, 'M-5 -29 L0 -40 L5 -29 L0 -25 Z', STEEL, { ow: 3.6, dx: 2, dy: 0 }); }, .88);
  I.bannerRed = banner('#a82a22', '#d8a640'); I.bannerBlue = banner('#3f5f90', '#cdb46a'); I.bannerGrey = banner('#6a625c', '#847a70', true);

  { const big = I['o.barley']; I['o.barley'] = c => at(c, 0, -2, 0, big, .93); }
  LS.icons = I; LS.iconKit = { flame, forged, burst, star, bolt, blade, shield, arrow, skull, plus };
  /* An icon as a <canvas>, sized in CSS px. The drawing is shared, the element is new each time. */
  const cache = new Map();
  LS.iconImg = function (name, px, rim = 1) { const key = name + px + rim; let s = cache.get(key); if (!s) { s = cutout({ x: -38, y: -38, w: 76, h: 76 }, px / 70, 1, g => I[name](g), { rim: rim * px / 72 }); cache.set(key, s); } return s; };
  LS.icon = function (name, px = 32, o = {}) {
    const d = Math.min(3, (typeof devicePixelRatio === 'number' ? devicePixelRatio : 1)) * (o.over || 1.25), k = canvas(Math.ceil(px * d), Math.ceil(px * d)), c = k.getContext('2d'), s = LS.iconImg(name, Math.round(px * d * .94), o.rim ?? 1);
    c.drawImage(s.img, k.width / 2 - s.ox, k.height / 2 - s.oy, s.w, s.h); k.style.width = k.style.height = o.css || px + 'px'; k.className = 'ico'; k.setAttribute('aria-hidden', 'true'); return k;
  };
  LS.starShape = star;
})();
