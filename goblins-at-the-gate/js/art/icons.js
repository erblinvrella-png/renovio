/* Icons: numbers, buttons, spells and abilities. All drawn around (0,0), about 60 units wide. */
(function () {
  'use strict';
  const A = LS.paint, { TAU } = LS.util, S = LS.shotArt, { INK, P, piece, fill, line, disc, dot, slab, rod, light, dark, oval, box, poly, at, cutout, canvas } = A;
  const GOLD = '#f5c63a', RED = '#d23b2e', CREAM = '#fff6dc', STEEL = '#cfd6de', IRON = '#8d96a1', WOOD = '#a86f38', BLUE = '#3f78c9', GREEN = '#7fd83a', PURPLE = '#8a55d6', FIRE = '#ff7a1c', SKIN = '#f3bd8a';
  const I = {}, star = (r1, r2, n = 5, a0 = -Math.PI / 2, x = 0, y = 0) => poly(Array.from({ length: n * 2 }, (_, i) => { const a = a0 + i * Math.PI / n, r = i % 2 ? r2 : r1; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }));
  const flame = (c, x, y, k, cols = ['#ff6a1c', '#ffb52e', '#fff3b0']) => at(c, x, y, 0, g => { piece(g, 'M0 -26 C5 -16 17 -8 14 6 C12 18 -12 18 -14 6 C-16 -4 -8 -8 -7 -16 C-3 -13 0 -18 0 -26 Z', cols[0], { ow: 4.4, s: .1, l: 0 }); fill(g, 'M1 -12 C4 -6 10 -2 8 6 C6 13 -7 13 -8 6 C-9 0 -2 -4 1 -12 Z', cols[1]); fill(g, 'M0 -2 C3 1 5 4 4 8 C2 11 -3 11 -4 8 C-5 4 -1 2 0 -2 Z', cols[2]); }, k);
  const bolt = (c, x, y, k, col = '#ffe04a') => at(c, x, y, 0, g => piece(g, 'M5 -27 L-15 4 L-3 4 L-8 27 L16 -6 L4 -6 L13 -27 Z', col, { ow: 4.6 }), k);
  const blade = (c, x, y, a, k = 1) => at(c, x, y, a, g => { piece(g, 'M-5.6 6 L-5.6 -26 L0 -36 L5.6 -26 L5.6 6 Z', STEEL, { ow: 4, dx: 4, dy: 0, l: .7 }); line(g, 'M0 -28 L0 2', '#9aa6b4', 2); piece(g, box(-14, 5, 28, 7, 3), GOLD, { ow: 3.8, dx: 2, dy: 2 }); rod(g, 0, 13, 0, 21, WOOD, 5, { ow: 3.6 }); disc(g, 0, 25, 4.6, 4.6, GOLD, { ow: 3.4 }); }, k);
  const shield = (c, x, y, k, col, inner) => at(c, x, y, 0, g => { piece(g, 'M0 -28 C9 -21 17 -20 24 -21 C26 4 17 20 0 29 C-17 20 -26 4 -24 -21 C-17 -20 -9 -21 0 -28 Z', STEEL, { ow: 4.6, dx: 4, dy: 4 }); piece(g, 'M0 -19 C6 -14 12 -14 17 -14 C18 3 11 14 0 20 C-11 14 -18 3 -17 -14 C-12 -14 -6 -14 0 -19 Z', col, { ow: 2.6, dx: 3, dy: 3 }); if (inner) inner(g); }, k);
  const arrow = (c, x, y, a, k = 1) => at(c, x, y, a, g => S.arrow.draw(g), k), skull = (c, x, y, k) => at(c, x, y, 0, g => S.skull.draw(g), k);

  /* ---- Numbers and controls ---- */
  I.coin = c => { disc(c, 0, 0, 25, 25, GOLD, { ow: 5, s: .3, l: .6, dx: 5, dy: 5 }); line(c, oval(0, 0, 16.5), '#c98a1c', 2.8); piece(c, 'M-10 8 L-12 -8 L-5 -2 L0 -11 L5 -2 L12 -8 L10 8 Z', '#ffe58a', { ow: 0, s: .14, l: 0 }); line(c, 'M-10 8 L-12 -8 L-5 -2 L0 -11 L5 -2 L12 -8 L10 8 Z', '#a86a10', 2.2); };
  I.heart = c => { piece(c, 'M0 25 C-36 0 -26 -26 -11 -25 C-4 -24 0 -18 0 -14 C0 -18 4 -24 11 -25 C26 -26 36 0 0 25 Z', '#e8352a', { ow: 5, dx: 5, dy: 5 }); fill(c, oval(-13, -13, 5.6, 3.6, -.7), 'rgba(255,255,255,.8)'); };
  I.skull = c => skull(c, 0, 2, 1.62);
  I.star = c => { piece(c, star(29, 13.4), '#ffd23a', { ow: 5, dx: 4, dy: 4, l: .6 }); fill(c, 'M-3 -18 L0 -24 L2 -17 Z', 'rgba(255,255,255,.7)'); };
  I.starout = c => { piece(c, star(29, 13.4), '#8a6a44', { ow: 5, s: .3, l: 0 }); };
  I.pause = c => { for (const x of [-10, 10]) piece(c, box(x - 7, -20, 14, 40, 3), CREAM, { ow: 4.4, dx: 3, dy: 2 }); };
  I.play = c => piece(c, 'M-14 -22 L22 0 L-14 22 Z', CREAM, { ow: 4.8, dx: 3, dy: 3 });
  I.fast = c => { piece(c, 'M-25 -17 L-1 0 L-25 17 Z', CREAM, { ow: 4.4, dx: 2, dy: 3 }); piece(c, 'M1 -17 L25 0 L1 17 Z', CREAM, { ow: 4.4, dx: 2, dy: 3 }); };
  I.gear = c => { const p = new Path2D(), n = 8; for (let i = 0; i < n; i++) { const a = i / n * TAU; for (const [d, r] of [[-.28, 18], [-.18, 27], [.18, 27], [.28, 18]]) p[i || d !== -.28 ? 'lineTo' : 'moveTo'](Math.cos(a + d) * r, Math.sin(a + d) * r); } p.closePath(); piece(c, p, STEEL, { ow: 4.6 }); disc(c, 0, 0, 8.4, 8.4, '#5a3a1e', { ow: 4, s: 0, l: 0 }); };
  I.sound = c => { piece(c, 'M-25 -8 L-13 -8 L1 -21 L1 21 L-13 8 L-25 8 Z', CREAM, { ow: 4.4 }); for (const d of ['M9 -9 C14 -4 14 4 9 9', 'M16 -16 C26 -7 26 7 16 16']) { line(c, d, INK, 8.6); line(c, d, CREAM, 4.2); } };
  I.mute = c => { piece(c, 'M-25 -8 L-13 -8 L1 -21 L1 21 L-13 8 L-25 8 Z', CREAM, { ow: 4.4 }); line(c, 'M10 -8 L24 8 M24 -8 L10 8', INK, 9.4); line(c, 'M10 -8 L24 8 M24 -8 L10 8', '#ff5a44', 4.8); };
  I.music = c => { line(c, 'M-9 16 L-9 -18 L17 -24 L17 9 M-9 -9 L17 -15', INK, 9.4); disc(c, -16, 16, 8, 6.4, CREAM, { ow: 4 }); disc(c, 10, 10, 8, 6.4, CREAM, { ow: 4 }); line(c, 'M-9 16 L-9 -18 L17 -24 L17 9 M-9 -9 L17 -15', CREAM, 4.8); };
  I.close = c => { line(c, 'M-15 -15 L15 15 M15 -15 L-15 15', INK, 14); line(c, 'M-15 -15 L15 15 M15 -15 L-15 15', CREAM, 8); };
  I.share = c => { for (const [w, q] of [[11, INK], [5.6, CREAM]]) line(c, 'M0 9 V-20 M-10 -11 L0 -21 L10 -11 M-10 -3 H-17 V20 H17 V-3 H10', q, w); };
  I.back = c => piece(c, 'M-26 0 L-3 -21 L-3 -8 L24 -8 L24 8 L-3 8 L-3 21 Z', CREAM, { ow: 4.8, dx: 3, dy: 3 });
  I.check = c => { line(c, 'M-18 1 L-5 14 L19 -14', INK, 15); line(c, 'M-18 1 L-5 14 L19 -14', '#a6f04a', 8.6); };
  I.lock = c => { for (const [w, q] of [[11.4, INK], [6, STEEL]]) line(c, 'M-11 -4 L-11 -12 C-11 -27 11 -27 11 -12 L11 -4', q, w); piece(c, box(-19, -6, 38, 31, 6), GOLD, { ow: 5 }); dot(c, 0, 7, 5, INK); line(c, 'M0 8 L0 17', INK, 5); };
  I.up = c => piece(c, 'M0 -27 L24 -2 L11 -2 L11 24 L-11 24 L-11 -2 L-24 -2 Z', GREEN, { ow: 5, dx: 4, dy: 3 });
  I.sell = c => { piece(c, 'M-11 -11 C-27 0 -27 26 -6 26 L8 26 C28 26 27 0 11 -11 Z', '#c08a4a', { ow: 5, dx: 5, dy: 4 }); piece(c, 'M-11 -13 L-17 -26 L-5 -20 L0 -28 L6 -20 L17 -26 L11 -13 Z', '#d8a868', { ow: 4 }); piece(c, box(-14, -15, 28, 7, 3), RED, { ow: 3.6 }); at(c, 0, 9, 0, g => I.coin(g), .42); };
  I.flag = c => { rod(c, -13, 27, -13, -26, WOOD, 5, { ow: 4 }); piece(c, 'M-10 -25 C1 -31 9 -18 24 -24 L18 -11 L24 0 C9 6 1 -7 -10 -1 Z', RED, { ow: 4.6 }); disc(c, -13, -29, 4, 4, GOLD, { ow: 3.4 }); };
  I.info = c => { dot(c, 0, -17, 8, INK); line(c, 'M0 -3 L0 20', INK, 15); dot(c, 0, -17, 5, CREAM); line(c, 'M0 -3 L0 20', CREAM, 9); };
  I.book = c => { piece(c, box(-24, -26, 47, 52, 5), '#8a2f3a', { ow: 5, dx: 5, dy: 4 }); fill(c, box(-20, 17, 41, 6, 2), '#f6e8c4'); line(c, 'M-14 -24 L-14 14', dark('#8a2f3a', .4), 3); at(c, 5, -5, 0, g => skull(g, 0, 0, .86)); };
  I.crown = c => { piece(c, 'M-24 18 L-27 -14 L-12 -2 L0 -24 L12 -2 L27 -14 L24 18 Z', GOLD, { ow: 5, dx: 4, dy: 4 }); for (const [x, q] of [[-13, RED], [0, BLUE], [13, RED]]) disc(c, x, 11, 4, 4, q, { ow: 2.8 }); };

  /* ---- Facts about a tower or an enemy ---- */
  I.sword = c => blade(c, -7, 7, .78, .92);
  I.shield = c => shield(c, 0, 0, .98, BLUE);
  I.ward = c => shield(c, 0, 0, .98, PURPLE, g => piece(g, star(9, 4, 5, -1.57, 0, -1), '#f0e2ff', { ow: 2.4, s: 0, l: 0 }));
  I.boot = c => { piece(c, 'M-15 -22 L5 -22 L6 2 C15 4 26 8 26 17 L26 22 L-15 22 Z', '#a5662e', { ow: 5, dx: 4, dy: 4 }); piece(c, box(-18, -27, 26, 9, 3), CREAM, { ow: 3.8 }); fill(c, box(-14, 18, 39, 5, 1), '#5a3216'); };
  I.ring = c => { for (const [r, k] of [[26, RED], [18.5, CREAM], [11, RED]]) disc(c, 0, 0, r, r, k, { ow: r > 20 ? 5 : 2.6, s: .2, l: r > 20 ? .4 : 0 }); arrow(c, 9, -9, 2.36, .9); };
  I.clock = c => { disc(c, 0, 0, 26, 26, GOLD, { ow: 5 }); disc(c, 0, 0, 18.5, 18.5, '#fffaf0', { ow: 3, s: .12, l: 0 }); line(c, 'M0 0 L0 -12 M0 0 L8 5', INK, 4); dot(c, 0, 0, 3, RED); };
  I.wing = c => { piece(c, 'M-26 -14 C-8 -30 16 -22 27 -6 C19 -8 15 -5 14 -2 C18 0 20 4 20 8 C13 4 8 5 6 8 C9 11 9 15 8 18 C-4 12 -20 6 -26 -14 Z', '#e8f1fa', { ow: 4.8, dx: 4, dy: 4 }); line(c, 'M-14 -10 C0 -14 10 -10 18 -6 M-10 -2 C-2 -4 6 -2 11 2', '#9fb4c8', 2.4); };
  I.blast = c => { piece(c, star(29, 15, 9, .2), '#ffb52e', { ow: 4.8, s: 0, l: 0 }); fill(c, star(19, 10, 9, .5), '#fff6c8'); };
  I.slow = c => { piece(c, 'M-20 20 C-22 -4 -8 -22 8 -20 C24 -18 28 0 18 8 C10 14 0 8 2 0 C4 -6 12 -4 10 1', '#c98a4a', { ow: 5 }); piece(c, 'M-28 22 C-28 12 -16 12 -6 14 L24 14 C28 16 28 22 24 23 L-26 24 Z', '#e8c58a', { ow: 4.4 }); line(c, 'M-24 14 L-29 4 M-18 13 L-19 3', INK, 3); };

  /* ---- Spells ---- */
  I.meteors = c => { for (const [x, y, k] of [[-14, -2, .24], [18, -3, .2], [2, 15, .34]]) at(c, x, y, 1.2, g => S.meteor.draw(g, .3), k); };
  I.militia = c => { shield(c, 0, 5, .72, '#c9543a'); at(c, 0, 3, 0, g => { for (const a of [-.62, .62]) at(g, 0, 0, a, q => { rod(q, 0, 26, 0, -20, WOOD, 4, { ow: 3.6 }); piece(q, 'M-6 -18 L0 -34 L6 -18 L0 -13 Z', STEEL, { ow: 3.4, dx: 2, dy: 1 }); }); }); shield(c, 0, 6, .56, '#c9543a', g => piece(g, star(9, 4, 5), GOLD, { ow: 2.4, s: 0, l: 0 })); };

  /* ---- Hero abilities ---- */
  I.maren = c => { shield(c, 0, 0, 1, '#8a5a30', g => piece(g, 'M0 -13 C10 -8 11 5 0 14 C-11 5 -10 -8 0 -13 Z', '#5fae35', { ow: 2.4 })); };
  I.wren = c => { for (const [x, y] of [[-13, -4], [12, -8], [0, 9]]) arrow(c, x, y, 1.85, .82); };
  I.barley = c => { piece(c, 'M-17 -18 L13 -18 L11 24 L-15 24 Z', '#c08a4a', { ow: 5, dx: 4, dy: 3 }); for (const [w, q] of [[11, INK], [5.4, '#c08a4a']]) line(c, 'M13 -8 C28 -10 28 14 12 13', q, w); piece(c, 'M-21 -16 C-25 -27 -13 -31 -8 -26 C-3 -33 9 -31 9 -25 C18 -28 22 -16 14 -13 C4 -8 -10 -8 -21 -16 Z', '#fffdf4', { ow: 4.6 }); };
  I.ottoline = c => at(c, 0, 1, 0, g => S.keg.draw(g), .88);
  I.isolde = c => { for (const [x, y, k] of [[-13, 7, .72], [13, 9, .66], [0, -5, .92]]) flame(c, x, y, k, ['#1fae95', '#5ff0cf', '#f2fff6']); };
  I.goran = c => { at(c, -2, 0, -.62, g => { rod(g, 0, 28, 0, -8, WOOD, 6, { ow: 4 }); piece(g, box(-20, -25, 40, 21, 4), IRON, { ow: 4.8, dx: 4, dy: 4 }); }); flame(c, 17, 15, .5); };
  I.pip = c => { for (const [w, q] of [[8.4, INK], [3.8, '#ffffff']]) for (const r of [11, 19]) line(c, `M${15 + Math.cos(-.7) * r - 7} ${3 + Math.sin(-.7) * r} A${r} ${r} 0 0 1 ${15 + Math.cos(.7) * r - 7} ${3 + Math.sin(.7) * r}`, q, w); piece(c, 'M-12 -18 L-20 -31 L-6 -26 L-1 -34 L4 -22 Z', '#f5b13a', { ow: 4 }); piece(c, 'M-29 20 C-32 -4 -24 -24 -6 -24 C6 -24 10 -14 6 -6 C2 2 -2 8 -4 22 L-12 15 L-18 24 L-22 16 Z', '#fffaf0', { ow: 4.8, dx: 4, dy: 3 }); piece(c, 'M2 -16 C12 -17 18 -10 16 -2 C12 -6 8 -6 3 -5 Z', '#ffb53a', { ow: 3.8 }); piece(c, 'M1 0 L11 5 L-1 7 Z', '#ffb53a', { ow: 3.4 }); dot(c, -6, -12, 3.2, INK); line(c, 'M-13 -19 L-2 -15', INK, 3.4); };
  I.vesna = c => at(c, -1, 5, -.25, g => LS.bits.falcon.draw(g, .72), .74);
  I.granny = c => at(c, 0, 25, 0, g => LS.bits.hen.draw(g, 0), .98);
  I.piper = c => { at(c, -3, 3, -.72, g => { piece(g, box(-28, -5, 56, 10, 4), '#d8a04a', { ow: 4.6 }); for (const x of [-10, -1, 8, 17]) dot(g, x, 0, 2.4, INK); piece(g, box(-30, -6.4, 9, 13, 3), RED, { ow: 3.6 }); }); at(c, 14, 12, 0, g => S.note.draw(g), .72); };
  I.bruna = c => { piece(c, oval(0, 9, 18, 15), '#7a4b2e', { ow: 5 }); for (const [x, y] of [[-20, -6], [-7.6, -15], [7.6, -15], [20, -6]]) { piece(c, `M${x - 3} ${y - 5} L${x} ${y - 16} L${x + 3} ${y - 5} Z`, CREAM, { ow: 3 }); piece(c, oval(x, y, 6.4, 8), '#7a4b2e', { ow: 4 }); } fill(c, oval(0, 11, 10, 7.4), '#e2a08a'); };
  I.tock = c => I.clock(c);

  /* ---- Tower abilities ---- */
  I.mark = c => { for (const [r, w, q] of [[20, 10, INK], [20, 5, '#ff4a34']]) { line(c, oval(0, 0, r), q, w); line(c, 'M0 -30 L0 -12 M0 30 L0 12 M-30 0 L-12 0 M30 0 L12 0', q, w); } disc(c, 0, 0, 4.4, 4.4, '#ff4a34', { ow: 3 }); };
  I.hawk = c => at(c, -1, 6, -.2, g => S.hawk.draw(g, .72), .72);
  I.barb = c => { at(c, 0, 0, -.78, g => { rod(g, -26, 0, 12, 0, WOOD, 4, { ow: 3.8 }); piece(g, 'M6 -12 L30 0 L6 12 L12 4 L2 7 L6 0 L2 -7 L12 -4 Z', '#e8504a', { ow: 4 }); }); for (const [x, y] of [[-10, 14], [2, 21]]) piece(c, `M${x} ${y - 6} C${x + 5} ${y + 1} ${x + 4} ${y + 6} ${x} ${y + 6} C${x - 4} ${y + 6} ${x - 5} ${y + 1} ${x} ${y - 6} Z`, '#e8352a', { ow: 3 }); };
  I.rain = c => { for (const [x, y] of [[-16, -8], [0, -14], [16, -8], [-8, 11], [9, 11]]) arrow(c, x, y, 1.75, .66); };
  I.spikes = c => { for (let i = 0; i < 8; i++) at(c, 0, 0, i / 8 * TAU, g => piece(g, 'M-6 -18 L0 -31 L6 -18 Z', STEEL, { ow: 3.8 })); disc(c, 0, 0, 20, 20, BLUE, { ow: 4.8 }); disc(c, 0, 0, 7, 7, GOLD, { ow: 3.4 }); };
  I.bash = c => { piece(c, star(29, 17, 8, .1), '#ffd23a', { ow: 4.6, s: 0, l: 0 }); shield(c, -3, 2, .66, BLUE); };
  I.whirl = c => { for (const [w, q] of [[12, INK], [6.4, '#ffffff']]) line(c, 'M-24 -4 C-20 -28 18 -30 24 -4 M24 6 C18 30 -20 28 -24 8', q, w); piece(c, 'M16 -8 L31 -8 L24 6 Z M-16 10 L-31 10 L-24 -4 Z', '#ffffff', { ow: 4, s: 0, l: 0 }); blade(c, -3, 3, .78, .56); };
  I.axe = c => { rod(c, -14, 26, 6, -24, WOOD, 6, { ow: 4 }); piece(c, 'M0 -22 C10 -32 28 -20 27 0 C26 8 16 10 8 4 C8 -4 2 -8 -4 -8 Z', STEEL, { ow: 4.8, dx: 4, dy: 4 }); fill(c, 'M27 0 C26 8 16 10 8 4 L10 0 C16 4 22 4 24 -4 Z', '#e8352a'); };
  I.star2 = c => at(c, 11, 12, .9, g => S.star.draw(g, .2), .5);
  I.light = c => { for (let i = 0; i < 10; i++) at(c, 0, 0, i / 10 * TAU, g => piece(g, 'M-3.4 -17 L0 -30 L3.4 -17 Z', '#ffe27a', { ow: 3.2, s: 0, l: 0 })); piece(c, star(17, 8), '#fff6c8', { ow: 4.4 }); };
  I.static = c => { bolt(c, 0, 0, 1, '#8fe0ff'); for (const [x, y, k] of [[-20, -12, .3], [20, 14, .3]]) bolt(c, x, y, k, '#dff6ff'); };
  I.cloud = c => { bolt(c, 1, 14, .62); at(c, 0, -8, 0, g => S.cloud.draw(g), .38); };
  I.finale = c => { for (const [x, y, a] of [[-14, 6, -1.95], [14, 6, -1.19], [0, -2, -1.57]]) at(c, x, y, a, g => S.rocket.draw(g, .2), .92); };
  I.big = c => at(c, -4, 4, -.78, g => S.big.draw(g, .2), .56);
  I.tar = c => { piece(c, 'M-28 14 C-26 4 -10 4 0 4 C14 4 28 6 28 15 C26 25 -26 26 -28 14 Z', '#33242c', { ow: 4.6 }); flame(c, -11, 3, .68); flame(c, 11, 4, .6); flame(c, 0, -3, .8); };
  I.shard = c => { for (let i = 0; i < 7; i++) at(c, 0, 0, i / 7 * TAU + .2, g => piece(g, 'M-5 -13 L-3 -27 L5 -24 L4 -13 Z', '#5a5662', { ow: 3.4 })); piece(c, star(15, 8, 8), '#ffb52e', { ow: 4, s: 0, l: 0 }); dot(c, 0, 0, 5, '#fff6c8'); };
  I.melt = c => { shield(c, 0, -3, .92, '#9aa3ae'); piece(c, 'M-26 -20 C-10 -26 12 -24 25 -19 C25 -6 20 -8 18 0 C16 8 12 6 11 -2 C9 -8 4 -6 3 2 C2 14 -5 14 -6 2 C-7 -8 -12 -6 -14 0 C-17 6 -22 2 -22 -6 Z', GREEN, { ow: 4 }); };
  I.gold = c => { for (const [x, y, k] of [[-12, 10, .56], [12, 11, .56], [0, -9, .66]]) at(c, x, y, 0, g => I.coin(g), k); };
  I.draught = c => { at(c, 0, 4, 0, g => S.jug.draw(g), 1.18); piece(c, 'M9 6 L16 6 L16 -1 L23 -1 L23 6 L30 6 L30 13 L23 13 L23 20 L16 20 L16 13 L9 13 Z', '#7be02e', { ow: 4, dx: 2, dy: 2 }); };

  /* Banners on the kingdom map: red waits, blue is won, grey is shut */
  const banner = (col, trim) => c => { rod(c, 0, 35, 0, -29, WOOD, 5, { ow: 4 }); rod(c, -23, -24, 23, -24, WOOD, 4.4, { ow: 3.6 }); piece(c, 'M-20 -23 L20 -23 L20 19 L10 11 L0 20 L-10 11 L-20 19 Z', col, { ow: 4.4, dx: 4, dy: 3 }); line(c, 'M-15 -18 L15 -18 M-15.5 -18 L-15.5 9 M15.5 -18 L15.5 9', trim, 2.4); disc(c, 0, -32, 5, 5, GOLD, { ow: 3.6 }); };
  I.bannerRed = banner('#d8402a', '#ffd84a'); I.bannerBlue = banner('#3f78c9', '#ffd84a'); I.bannerGrey = banner('#8f877c', '#b5aea2');

  LS.icons = I;
  /* An icon as a <canvas>, sized in CSS px. The drawing is shared, the element is new each time. */
  const cache = new Map();
  LS.iconImg = function (name, px, rim = 1) { const key = name + px + rim; let s = cache.get(key); if (!s) { s = cutout({ x: -38, y: -38, w: 76, h: 76 }, px / 70, 1, g => I[name](g), { rim: rim * px / 72 }); cache.set(key, s); } return s; };
  LS.icon = function (name, px = 32, o = {}) {
    const d = Math.min(3, (typeof devicePixelRatio === 'number' ? devicePixelRatio : 1)) * (o.over || 1.25), k = canvas(Math.ceil(px * d), Math.ceil(px * d)), c = k.getContext('2d'), s = LS.iconImg(name, Math.round(px * d * .94), o.rim ?? 1);
    c.drawImage(s.img, k.width / 2 - s.ox, k.height / 2 - s.oy, s.w, s.h); k.style.width = k.style.height = o.css || px + 'px'; k.className = 'ico'; k.setAttribute('aria-hidden', 'true'); return k;
  };
  LS.starShape = star;
})();
