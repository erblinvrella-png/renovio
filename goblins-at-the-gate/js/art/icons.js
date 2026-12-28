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
  I.undo = c => { for (const [w, q] of [[13, INK], [6.8, CREAM]]) line(c, 'M-9 -14 C4 -21 21 -12 20 4 C19 20 -2 26 -14 13', q, w); piece(c, 'M-27 -9 L-5 -26 L-2 -3 Z', CREAM, { ow: 4.4, dx: 0, dy: 0, s: 0, l: 0 }); };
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
  I.maren = c => at(c, -1, 0, 0, g => S.shield0.draw(g), 1.04);
  I.wren = c => { for (const [x, y] of [[-13, -4], [12, -8], [0, 9]]) arrow(c, x, y, 1.85, .82); };
  I.barley = c => { piece(c, 'M-17 -18 L13 -18 L11 24 L-15 24 Z', '#c08a4a', { ow: 5, dx: 4, dy: 3 }); for (const [w, q] of [[11, INK], [5.4, '#c08a4a']]) line(c, 'M13 -8 C28 -10 28 14 12 13', q, w); piece(c, 'M-21 -16 C-25 -27 -13 -31 -8 -26 C-3 -33 9 -31 9 -25 C18 -28 22 -16 14 -13 C4 -8 -10 -8 -21 -16 Z', '#fffdf4', { ow: 4.6 }); };
  I.ottoline = c => at(c, 0, 1, 0, g => S.keg.draw(g), .88);
  I.isolde = c => { for (const [x, y, k] of [[-13, 7, .72], [13, 9, .66], [0, -5, .92]]) at(c, x, y, 0, g => { flame(g, 0, 0, 1); for (const e of [-4, 4]) dot(g, e, 4, 2.2, INK); }, k); };
  I.goran = c => { at(c, -2, 0, -.62, g => { rod(g, 0, 28, 0, -8, WOOD, 6, { ow: 4 }); piece(g, box(-20, -25, 40, 21, 4), IRON, { ow: 4.8, dx: 4, dy: 4 }); }); flame(c, 17, 15, .5); };
  I.pip = c => { for (const [w, q] of [[8.4, INK], [3.8, '#ffffff']]) for (const r of [11, 19]) line(c, `M${15 + Math.cos(-.7) * r - 7} ${3 + Math.sin(-.7) * r} A${r} ${r} 0 0 1 ${15 + Math.cos(.7) * r - 7} ${3 + Math.sin(.7) * r}`, q, w); piece(c, 'M-12 -18 L-20 -31 L-6 -26 L-1 -34 L4 -22 Z', '#f5b13a', { ow: 4 }); piece(c, 'M-29 20 C-32 -4 -24 -24 -6 -24 C6 -24 10 -14 6 -6 C2 2 -2 8 -4 22 L-12 15 L-18 24 L-22 16 Z', '#fffaf0', { ow: 4.8, dx: 4, dy: 3 }); piece(c, 'M2 -16 C12 -17 18 -10 16 -2 C12 -6 8 -6 3 -5 Z', '#ffb53a', { ow: 3.8 }); piece(c, 'M1 0 L11 5 L-1 7 Z', '#ffb53a', { ow: 3.4 }); dot(c, -6, -12, 3.2, INK); line(c, 'M-13 -19 L-2 -15', INK, 3.4); };
  I.vesna = c => at(c, -1, 5, -.25, g => LS.bits.falcon.draw(g, .72), .74);
  I.granny = c => at(c, 0, 25, 0, g => LS.bits.hen.draw(g, 0), .98);
  I.piper = c => { at(c, -3, 3, -.72, g => { piece(g, box(-28, -5, 56, 10, 4), '#d8a04a', { ow: 4.6 }); for (const x of [-10, -1, 8, 17]) dot(g, x, 0, 2.4, INK); piece(g, box(-30, -6.4, 9, 13, 3), RED, { ow: 3.6 }); }); at(c, 14, 12, 0, g => S.note.draw(g), .72); };
  I.bruna = c => { piece(c, oval(0, 9, 18, 15), '#7a4b2e', { ow: 5 }); for (const [x, y] of [[-20, -6], [-7.6, -15], [7.6, -15], [20, -6]]) { piece(c, `M${x - 3} ${y - 5} L${x} ${y - 16} L${x + 3} ${y - 5} Z`, CREAM, { ow: 3 }); piece(c, oval(x, y, 6.4, 8), '#7a4b2e', { ow: 4 }); } fill(c, oval(0, 11, 10, 7.4), '#e2a08a'); };
  I.tock = c => I.clock(c);
  I.cinder = c => { for (const a of [-.42, .42]) at(c, 0, 20, a, g => { rod(g, -22, 0, 22, 0, WOOD, 7, { ow: 4 }); }); flame(c, -11, 4, .66); flame(c, 12, 5, .6); flame(c, 0, -5, 1); };
  I.sable = c => { piece(c, 'M8 -27 C-16 -28 -29 -6 -21 12 C-13 28 10 30 21 15 C4 20 -10 8 -8 -8 C-7 -17 0 -24 8 -27 Z', '#e9ddff', { ow: 5, dx: 4, dy: 4 }); at(c, 6, 2, .78, g => at(g, 0, 0, -Math.PI / 2, q => S.knife.draw(q), 1.02)); piece(c, star(7, 2.6, 4, 0, 22, -18), '#ffffff', { ow: 3, s: 0, l: 0 }); };
  I.alder = c => { at(c, 0, 10, 0, g => S.roots.draw(g), .86); const d = 'M0 -30 C-4 -20 -2 -8 -8 4 M0 -30 C6 -18 2 -8 9 5'; line(c, d, INK, 9); line(c, d, '#8a5f38', 4.6); at(c, 0, -22, 0, g => piece(g, 'M0 10 C-14 6 -15 -8 0 -13 C15 -8 14 6 0 10 Z', '#7cc242', { ow: 4, dx: 3, dy: 3 })); };

  /* ---- What a hero always does (h.) and the move of their own (o.) ---- */
  const claw = (c, col = '#ffffff') => { for (const x of [-15, 0, 15]) { const d = `M${x + 7} -25 C${x + 4} -8 ${x - 2} 10 ${x - 9} 25 C${x - 11} 8 ${x - 5} -12 ${x + 7} -25 Z`; piece(c, d, col, { ow: 4.6, s: .16, l: 0, dx: 2, dy: 0 }); } };
  const plus = (c, x, y, k, col = '#8fe03c') => at(c, x, y, 0, g => piece(g, 'M-5 -15 L5 -15 L5 -5 L15 -5 L15 5 L5 5 L5 15 L-5 15 L-5 5 L-15 5 L-15 -5 L-5 -5 Z', col, { ow: 5, dx: 3, dy: 3 }), k);
  const hop = (c, d, col = '#fff3c4') => { line(c, d, INK, 7.4); line(c, d, col, 3); };
  Object.assign(I, {
    'h.maren': c => { piece(c, star(30, 17, 9, .1), '#ffd23a', { ow: 4.6, s: 0, l: 0 }); at(c, -1, 0, -.16, g => S.shield0.draw(g), .74); },
    'o.maren': c => { hop(c, 'M-29 14 C-22 -14 -8 -25 6 -26 M-22 24 C-16 4 -8 -6 0 -10'); at(c, 8, 4, .5, g => S.shield1.draw(g), .82); },
    'h.wren': c => { I.boot(c); arrow(c, 5, -4, 1.1, .92); },
    'o.wren': c => { for (const [y, a] of [[-15, -.34], [0, 0], [15, .34]]) arrow(c, 2, y, a, .92); },
    'h.barley': c => { at(c, -3, -2, 0, g => I.heart(g), .92); plus(c, 15, 14, .8); },
    'o.barley': c => { piece(c, star(30, 18, 9, .3, 0, 9), '#ffe08a', { ow: 4.4, s: 0, l: 0 }); at(c, 0, -3, -.34, g => { piece(g, 'M-15 -19 L15 -19 C22 -7 22 7 15 19 L-15 19 C-22 7 -22 -7 -15 -19 Z', '#b5773b', { ow: 4.6, dx: 5, dy: 4 }); for (const y of [-11, 11]) { line(g, `M-18.4 ${y} Q0 ${y + 4} 18.4 ${y}`, INK, 6.6); line(g, `M-18.4 ${y} Q0 ${y + 4} 18.4 ${y}`, GOLD, 3.2); } }, .94); },
    'h.ottoline': c => { piece(c, 'M-27 -5 L-5 -8 L-5 8 L-27 5 Z', '#6d7a8a', { ow: 4.4, dx: 0, dy: 4 }); piece(c, 'M-7 -13 L4 -19 L4 19 L-7 13 Z', GOLD, { ow: 4.4, dx: 2, dy: 4 }); for (const [x, y, r] of [[13, -13, 4], [17, 0, 4.6], [13, 13, 4], [26, -20, 3.2], [28, -7, 3.4], [28, 8, 3.4], [25, 20, 3.2]]) disc(c, x, y, r, r, '#ffb52e', { ow: 3, s: .2, l: .3 }); },
    'o.ottoline': c => { hop(c, 'M-30 22 C-26 -4 -14 -8 -8 12 C-6 -22 8 -26 14 -14'); at(c, 13, 2, .2, g => S.potato.draw(g), .94); },
    'h.isolde': c => flame(c, 0, 2, 1.06),
    'o.isolde': c => { line(c, oval(0, 6, 21, 13), INK, 9); line(c, oval(0, 6, 21, 13), '#ff7a1c', 4.4); for (const [x, y] of [[-12, -3], [12, -3], [0, -7], [-21, 6], [21, 6], [-12, 17], [12, 17], [0, 20]]) flame(c, x, y, .4); },
    'h.goran': c => { piece(c, star(15, 7, 7, 0, -2, -18), '#ffd23a', { ow: 3.8, s: 0, l: 0 }); piece(c, 'M-29 -8 L23 -8 C22 0 14 4 7 5 L9 14 L18 19 L18 25 L-18 25 L-18 19 L-9 14 L-7 5 C-18 5 -27 0 -29 -8 Z', '#6d7683', { ow: 4.8, dx: 4, dy: 4 }); },
    'o.goran': c => { piece(c, 'M-29 -9 L-12 -20 L12 -19 L29 -8 L27 12 L8 23 L-14 22 L-29 10 Z', '#a5794a', { ow: 4.8, dx: 4, dy: 5 }); const d = 'M-24 -2 L-13 5 L-6 -8 L4 6 L10 -4 L24 5'; line(c, d, INK, 11); line(c, d, '#ff6a1c', 6.4); line(c, d, '#ffe27a', 2.6); },
    'h.pip': c => { piece(c, 'M-28 22 L-12 -14 L-3 0 L6 -20 L28 22 Z', '#9a8a78', { ow: 4.8, dx: 5, dy: 4 }); piece(c, 'M-12 -14 L-17 -2 L-11 -5 L-7 -1 L-5 -4 Z M6 -20 L-1 -4 L6 -8 L10 -2 L16 -4 Z', '#ffffff', { ow: 0, s: 0, l: 0 }); hop(c, 'M-28 0 C-18 -30 16 -36 26 -8', '#ffe27a'); piece(c, 'M19 -10 L33 -12 L27 2 Z', '#ffe27a', { ow: 3.4, s: 0, l: 0 }); },
    'o.pip': c => { hop(c, 'M-27 -2 C-20 -26 0 -32 9 -14'); for (const [x, r] of [[-9, -.4], [3, 0], [15, .4]]) at(c, x + 1, 6, r, g => { piece(g, 'M-6 -12 C-6 -18 6 -18 6 -12 L6 2 C6 10 2 18 0 22 C-2 18 -6 10 -6 2 Z', '#ffb53a', { ow: 4, dx: 2, dy: 2 }); piece(g, 'M-4 6 C-3 14 -1 18 0 22 C1 18 3 14 4 6 Z', '#3a2a22', { ow: 0, s: 0, l: 0 }); }); },
    'h.vesna': c => { piece(c, 'M-30 0 C-18 -22 18 -22 30 0 C18 22 -18 22 -30 0 Z', '#fffdf4', { ow: 5, dx: 0, dy: 4 }); disc(c, 0, 0, 13, 13, '#5fb4e8', { ow: 3.6, dx: 3, dy: 3 }); dot(c, 0, 0, 6.4, INK); dot(c, -4, -5, 3.4, '#fff'); },
    'o.vesna': c => { at(c, 0, 0, -.72, g => S.frost.draw(g, .2), .92); for (const [x, y, k] of [[-19, -17, 8], [20, 18, 7]]) { for (const [w, q] of [[5.4, INK], [2.2, '#ffffff']]) for (let i = 0; i < 3; i++) at(c, x, y, i / 3 * Math.PI, g => line(g, `M0 ${-k} L0 ${k}`, q, w)); } },
    'h.granny': c => { at(c, 0, 5, .12, g => S.brew.draw(g), 1.42); for (const [x, y, r] of [[-20, -16, 4], [20, -10, 5], [14, -22, 3]]) disc(c, x, y, r, r, '#d99aee', { ow: 2.8, dx: 1, dy: 1 }); },
    'o.granny': c => at(c, -2, 21, 0, g => S.bramble.draw(g), .84),
    'h.piper': c => { at(c, -9, 6, 0, g => S.note.draw(g), 1.1); for (const [x, y, k] of [[11, -14, 1], [21, -1, .72]]) at(c, x, y, 0, g => { const d = 'M-8 -8 L8 -8 L-8 8 L8 8'; line(g, d, INK, 10); line(g, d, '#d9c4ff', 5); }, k); },
    'o.piper': c => at(c, 4, 10, 0, g => S.rat.draw(g, .12), .98),
    'h.bruna': c => claw(c, '#fff3d8'),
    'o.bruna': c => { hop(c, 'M-29 4 C-24 -26 0 -34 10 -20'); piece(c, star(29, 17, 9, .2, 2, 9), '#ffd98a', { ow: 4.2, s: 0, l: 0 }); at(c, 3, 5, 0, g => I.bruna(g), .66); },
    'h.tock': c => { at(c, 0, 0, .5, g => { for (const x of [-12, 12]) { line(g, oval(x, -13, 9.4, 9), INK, 10.4); line(g, oval(x, -13, 9.4, 9), GOLD, 5.4); } rod(g, 0, -10, 0, 20, GOLD, 6.4, { ow: 4 }); piece(g, box(-3, 12, 15, 11, 2), GOLD, { ow: 3.8, dx: 2, dy: 2 }); }); },
    'o.tock': c => { disc(c, 0, 0, 25, 25, '#fffaf0', { ow: 5 }); fill(c, 'M0 0 L0 -21 A21 21 0 0 1 21 0 Z', '#ffd84a'); line(c, oval(0, 0, 21), '#c9b48a', 2); at(c, 0, 0, Math.PI / 2, g => { rod(g, 0, 7, 0, -12, '#3f78c9', 4, { ow: 3.4 }); piece(g, 'M-7 -10 L0 -27 L7 -10 L0 -6 Z', STEEL, { ow: 3.6, dx: 3, dy: 0 }); }); at(c, 0, 0, 0, g => { rod(g, 0, 4, 0, -14, INK, 1.4, { ow: 3 }); }); disc(c, 0, 0, 4.4, 4.4, GOLD, { ow: 3 }); },
    'h.cinder': c => at(c, 9, 0, -.2, g => S.spit.draw(g, .3), 1.16),
    'o.cinder': c => at(c, 13, 6, .42, g => S.fireball.draw(g, .1), .66),
    'h.sable': c => { hop(c, 'M-26 18 C-8 14 12 0 24 -24', '#ffffff'); at(c, 0, 2, -.7, g => S.knife.draw(g), 1.12); piece(c, star(9, 3.2, 4, 0, 20, -20), '#ffffff', { ow: 3.2, s: 0, l: 0 }); },
    'o.sable': c => { for (const [a, x, y] of [[-.62, 0, -12], [0, 4, 1], [.62, 0, 14]]) at(c, x, y, a, g => S.knife.draw(g), .94); },
    'h.alder': c => { at(c, 0, 0, 0, g => { piece(g, 'M0 -28 C9 -21 17 -20 24 -21 C26 4 17 20 0 29 C-17 20 -26 4 -24 -21 C-17 -20 -9 -21 0 -28 Z', '#8a5f38', { ow: 5, dx: 5, dy: 4 }); line(g, 'M-15 -16 C-13 -4 -16 4 -10 14 M-4 -20 C0 -6 -5 4 -1 20 M9 -17 C5 -8 13 2 7 12', '#5f3f22', 2.8); }); at(c, 3, -1, .3, g => piece(g, 'M0 13 C-13 6 -13 -8 0 -16 C13 -8 13 6 0 13 Z', '#8fd04a', { ow: 3.8, dx: 3, dy: 3 }), .9); },
    'o.alder': c => { piece(c, 'M-27 22 C-24 10 -12 8 0 8 C12 8 24 10 27 22 C16 28 -16 28 -27 22 Z', '#8a5a34', { ow: 4.8, dx: 4, dy: 4 }); line(c, 'M0 14 C-1 4 1 -2 0 -10', INK, 9.6); line(c, 'M0 14 C-1 4 1 -2 0 -10', '#7a9a3a', 5); for (const [a, k] of [[-1, 1], [1, 1], [0, .86]]) at(c, 0, -8, a, g => { piece(g, 'M0 1 C-11 -5 -11 -18 0 -25 C11 -18 11 -5 0 1 Z', a ? '#7cc242' : '#a5d95a', { ow: 4, dx: 3, dy: 3 }); line(g, 'M0 -3 L0 -18', '#4a8a2c', 2); }, k); },
    training: c => { blade(c, 6, 5, -.78, .92); blade(c, -6, 5, .78, .92); piece(c, star(9, 4, 5, -1.57, 0, -21), GOLD, { ow: 3.4, s: 0, l: 0 }); },
    plus: c => plus(c, 0, 0, 1.6),
    hall: c => { piece(c, 'M-20 26 L-20 -4 C-20 -16 20 -16 20 -4 L20 26 Z', '#3f78c9', { ow: 0, s: 0, l: 0 }); piece(c, 'M-17 8 C-21 -14 -12 -26 0 -26 C12 -26 21 -14 17 8 L16 24 L5 24 L5 8 L12 5 L12 -2 L-12 -2 L-12 5 L-5 8 L-5 24 L-16 24 Z', STEEL, { ow: 5, dx: 4, dy: 4 }); line(c, 'M0 -25 L0 6', '#8d96a1', 3); piece(c, 'M-3 -25 C-10 -36 6 -38 16 -30 C10 -28 8 -22 8 -18 C4 -23 0 -24 -3 -25 Z', RED, { ow: 4, dx: 2, dy: 2 }); }
  });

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

  { const big = I['o.barley']; I['o.barley'] = c => at(c, 0, -2, 0, big, .93); }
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
