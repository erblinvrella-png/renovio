/* The treasures of the Endless Stair, drawn like the other icons: around (0,0), about 60 units wide. Their names begin with r. */
(function () {
  'use strict';
  const A = LS.paint, { TAU } = LS.util, S = LS.shotArt, I = LS.icons, { INK, piece, fill, line, disc, dot, slab, rod, light, dark, oval, box, at, alpha } = A, star = LS.starShape;
  const GOLD = '#f5c63a', RED = '#d23b2e', STEEL = '#cfd6de', IRON = '#59616e', WOOD = '#a86f38', WOOD2 = '#cf9a55', BLUE = '#3f78c9', CREAM = '#fff6dc';
  const flame = (c, x, y, k, cols = ['#ff6a1c', '#ffb52e', '#fff3b0']) => at(c, x, y, 0, g => { piece(g, 'M0 -26 C5 -16 17 -8 14 6 C12 18 -12 18 -14 6 C-16 -4 -8 -8 -7 -16 C-3 -13 0 -18 0 -26 Z', cols[0], { ow: 4.4, s: .1, l: 0 }); fill(g, 'M1 -12 C4 -6 10 -2 8 6 C6 13 -7 13 -8 6 C-9 0 -2 -4 1 -12 Z', cols[1]); fill(g, 'M0 -2 C3 1 5 4 4 8 C2 11 -3 11 -4 8 C-5 4 -1 2 0 -2 Z', cols[2]); }, k);
  /* One feather, tip up: vane, notches, quill */
  const feather = (c, x, y, a, k, col, tip, o = {}) => at(c, x, y, a, g => {
    line(g, 'M0 34 C1 20 0 10 0 0', INK, 6.4); line(g, 'M0 34 C1 20 0 10 0 0', CREAM, 2.8);
    piece(g, 'M0 18 C-9 14 -14 2 -12 -8 L-8 -7 L-11 -13 C-10 -24 -5 -32 1 -36 C8 -30 12 -20 12 -10 L8 -8 L12 -4 C12 6 8 14 0 18 Z', col, { ow: 4.4, dx: 4, dy: 3, in: q => { fill(q, 'M-14 -12 L14 -16 L14 -40 L-14 -40 Z', tip); if (o.eye) { disc(q, 0, -20, 6, 7, o.eye, { ow: 0, s: 0, l: 0 }); dot(q, 0, -20, 2.8, '#fff6c8'); } for (const m of [-1, 1]) for (let i = 0; i < 6; i++) line(q, `M0 ${10 - i * 7} L${m * 12} ${4 - i * 8}`, alpha(dark(col, .5), .5), 1.5); } }); line(g, 'M0 16 L1 -30', light(col, .7), 2);
  }, k);
  /* A cut stone: outline, then its facets, bright on the left */
  const facets = (c, d, col, parts, ow = 5) => piece(c, d, col, { ow, s: 0, l: 0, in: g => { for (const [p, v] of parts) fill(g, p, v > 0 ? light(col, v) : dark(col, -v)); } });

  Object.assign(I, {
    'r.purse': c => {
      for (const [x, y] of [[-9, -19], [6, -22], [15, -14]]) { disc(c, x, y, 9, 9, GOLD, { ow: 4, dx: 2, dy: 2 }); line(c, oval(x, y, 5), '#c98a1c', 1.8); }
      piece(c, 'M-17 -10 C-31 2 -31 28 -8 28 L10 28 C32 28 31 2 17 -10 C8 -5 -8 -5 -17 -10 Z', '#a8683a', { ow: 5, dx: 6, dy: 5, in: g => { line(g, 'M-22 8 C-12 13 12 13 23 8', dark('#a8683a', .3), 2.4); } }); line(c, 'M-19 -8 C-8 -2 8 -2 19 -8', INK, 9); line(c, 'M-19 -8 C-8 -2 8 -2 19 -8', '#ffe08a', 4.2);
      at(c, 1, 14, -.2, g => { rod(g, 0, 10, 0, -9, WOOD2, 3, { ow: 3.2 }); piece(g, 'M-14 -4 C-9 -13 9 -13 14 -4 C6 -8 -6 -8 -14 -4 Z', STEEL, { ow: 3.4, dx: 0, dy: 2 }); });
    },
    'r.feathers': c => { feather(c, -6, 4, -.62, .86, '#9a6a3c', '#fffaf0'); feather(c, 8, 1, .42, .96, '#b98246', '#fffaf0'); },
    'r.banner': c => {
      rod(c, -15, 31, -15, -24, WOOD, 5, { ow: 4 }); piece(c, 'M-21 -23 L-15 -35 L-9 -23 Z', STEEL, { ow: 3.8, dx: 2, dy: 0 });
      piece(c, 'M-12 -22 C0 -27 10 -17 26 -22 L25 -2 L21 1 L25 5 L24 14 L16 11 L12 18 L5 11 C-2 9 -6 11 -12 14 Z', RED, { ow: 4.8, dx: 4, dy: 5 }); piece(c, star(9.4, 4.2, 5, -Math.PI / 2, 7, -5), GOLD, { ow: 3, s: .2, l: 0 }); dot(c, 18, 7, 2.6, INK); line(c, 'M-10 -17 C0 -21 11 -12 23 -17', '#ffd84a', 2.4);
    },
    'r.moon': c => { disc(c, 0, 0, 28, 28, GOLD, { ow: 5, dx: 5, dy: 5 }); disc(c, 0, 0, 20.5, 20.5, '#5a7fd6', { ow: 3.8, s: .3, l: .2, dx: 4, dy: 4 }); piece(c, 'M5 -17 C-9 -15 -15 -3 -10 8 C-5 17 6 18 13 12 C3 12 -3 5 -3 -3 C-3 -9 0 -14 5 -17 Z', '#fffbe6', { ow: 3, s: .1, l: 0 }); for (const [x, y, k] of [[10, -7, 4.4], [6, 3, 3]]) fill(c, star(k, k * .34, 4, 0, x, y), '#ffffff'); for (const a of [.4, 2, 3.6, 5.2]) dot(c, Math.cos(a) * 24.4, Math.sin(a) * 24.4, 2, '#a8680e'); },
    'r.powder': c => {
      line(c, 'M-24 -10 C-14 -32 16 -32 24 -14', INK, 7); line(c, 'M-24 -10 C-14 -32 16 -32 24 -14', '#8a4a2a', 3.4);
      piece(c, 'M-27 -12 C-24 8 -10 25 17 28 L22 11 C8 10 -3 -2 -7 -17 Z', '#efe0bc', { ow: 5, dx: 5, dy: 6, in: g => { line(g, 'M-24 -2 C-18 10 -6 20 12 25', dark('#efe0bc', .2), 2.4); line(g, 'M-16 -10 C-10 4 2 14 14 18', light('#efe0bc', .6), 3); } });
      piece(c, 'M-30 -11 L-6 -19 L-5 -10 L-28 -3 Z', GOLD, { ow: 4, dx: 2, dy: 3 }); piece(c, 'M15 30 L24 8 L31 12 L22 33 Z', GOLD, { ow: 4, dx: 3, dy: 2 }); for (const [x, y, r] of [[31, 24, 2.4], [28, 32, 2], [34, 31, 1.6]]) dot(c, x, y, r + 1, INK), dot(c, x, y, r, '#4a4a55'); flame(c, 4, 6, .36);
    },
    'r.kettle': c => {
      for (const x of [-15, 15]) line(c, `M${x} 18 L${x * 1.3} 29`, INK, 8); piece(c, 'M-26 -9 C-34 14 -17 27 0 27 C17 27 34 14 26 -9 Z', '#474552', { ow: 5, dx: 7, dy: 6, l: .5 }); piece(c, oval(0, -10, 28, 8.5), '#5f5d6c', { ow: 4.6, dx: 4, dy: 2 }); piece(c, oval(0, -10, 21.5, 5.4), '#7be02e', { ow: 3, s: 0, l: 0 });
      for (const [x, y, r] of [[-9, -13, 5.4], [5, -15, 7], [13, -26, 4.4], [-4, -27, 3.6]]) disc(c, x, y, r, r, '#9df04e', { ow: 3.2, dx: 1.6, dy: 1.6 }); for (const m of [-1, 1]) { line(c, `M${m * 27} 1 C${m * 35} 2 ${m * 35} 12 ${m * 27} 11`, INK, 6.6); line(c, `M${m * 27} 1 C${m * 35} 2 ${m * 35} 12 ${m * 27} 11`, '#8d8a9c', 2.8); }
    },
    'r.feast': c => {
      piece(c, oval(0, 16, 30, 11), STEEL, { ow: 4.6, dx: 5, dy: 3 }); fill(c, oval(0, 14.6, 23, 6.6), '#aeb8c2'); at(c, 12, 0, -.72, g => { line(g, 'M0 0 L0 24', INK, 13); line(g, 'M0 0 L0 24', CREAM, 7); for (const x of [-4.4, 4.4]) disc(g, x, 26, 5, 5, CREAM, { ow: 3.8, dx: 1, dy: 1 }); });
      piece(c, 'M-24 9 C-29 -10 -15 -26 2 -24 C17 -22 22 -8 15 3 C9 13 -7 17 -24 9 Z', '#c8702c', { ow: 5, dx: 6, dy: 6, in: g => { line(g, 'M-17 -6 C-12 -16 -4 -19 4 -19', light('#c8702c', .55), 4); line(g, 'M-4 6 L4 -4 M4 8 L11 -1', dark('#c8702c', .35), 2.6); } }); for (const [x, y] of [[-24, 13], [-15, 17], [22, 15]]) piece(c, `M${x} ${y} q-4 -7 3 -9 q7 3 3 9 Z`, '#6cbf2a', { ow: 3, dx: 1, dy: 1 });
    },
    'r.star': c => {
      for (const [x, y, k] of [[-19, 16, .52], [-11, 22, .44], [-22, 5, .38]]) flame(c, x, y, k); facets(c, 'M-15 22 L-20 2 L-2 -22 L20 -30 L26 -8 L10 14 Z', '#ffc22e', [['M-15 22 L-20 2 L-2 -22 L2 -2 Z', .5], ['M-2 -22 L20 -30 L2 -2 Z', .8], ['M20 -30 L26 -8 L2 -2 Z', .24], ['M26 -8 L10 14 L2 -2 Z', -.16], ['M10 14 L-15 22 L2 -2 Z', -.06]]); fill(c, star(8, 2.4, 4, 0, 6, -14), '#ffffff'); for (const [x, y, r] of [[-27, -14, 3.6], [27, 14, 4.2], [4, 28, 3]]) piece(c, star(r + 2, r * .5, 4, 0, x, y), '#fff0a0', { ow: 2.6, s: 0, l: 0 });
    },
    'r.roll': c => {
      piece(c, 'M-17 -20 L20 -20 L16 22 L-21 22 Z', '#f6e6bc', { ow: 4.8, dx: 4, dy: 4 }); for (let i = 0; i < 4; i++) line(c, `M${-10 - i * .8} ${-9 + i * 7} L${i === 3 ? 2 : 11 - i * .8} ${-9 + i * 7}`, '#a07a48', 2.6); for (const [y, x] of [[-21, 2], [23, -3]]) { rod(c, x - 24, y, x + 24, y, WOOD, 4, { ow: 4 }); piece(c, box(x - 18, y - 5.6, 36, 11, 5), '#e6cd96', { ow: 4.4, dx: 2, dy: 3 }); for (const m of [-1, 1]) disc(c, x + m * 25, y, 4, 4, GOLD, { ow: 3, dx: 1, dy: 1 }); }
      piece(c, 'M8 12 L6 30 L13 25 L19 30 L18 12 Z', '#a3261a', { ow: 3.4, s: 0, l: 0 }); piece(c, star(10.5, 8, 9, 0, 13, 10), RED, { ow: 3.6, dx: 2, dy: 2 }); dot(c, 13, 10, 3.4, '#ff8a6a');
    },
    'r.heart': c => { const d = 'M0 27 C-38 2 -30 -27 -12 -26 C-4 -25 0 -19 0 -15 C0 -19 4 -25 12 -26 C30 -27 38 2 0 27 Z'; facets(c, d, '#e0304a', [['M0 27 L-15 -4 L-32 -8 L-32 27 Z', -.12], ['M-32 -8 L-15 -4 L-10 -14 L-12 -28 L-32 -28 Z', .32], ['M-12 -28 L-10 -14 L0 -8 L0 -28 Z', .5], ['M0 -28 L0 -8 L10 -14 L12 -28 Z', .14], ['M12 -28 L10 -14 L15 -4 L34 -8 L34 -28 Z', 0], ['M34 -8 L15 -4 L0 27 L34 27 Z', -.34], ['M-15 -4 L-10 -14 L0 -8 L10 -14 L15 -4 L0 27 Z', .1]]); fill(c, oval(-15, -16, 5, 3, -.7), 'rgba(255,255,255,.9)'); for (const [x, y, k] of [[25, -23, 7], [-27, 15, 5]]) piece(c, star(k, k * .3, 4, 0, x, y), '#fff', { ow: 2.4, s: 0, l: 0 }); },
    'r.tooth': c => { piece(c, 'M-22 -14 C-24 -30 -8 -31 0 -24 C8 -31 24 -30 22 -14 C21 0 15 4 14 14 C13 26 7 32 4 22 C3 14 3 9 0 9 C-3 9 -3 14 -4 22 C-7 32 -13 26 -14 14 C-15 4 -21 0 -22 -14 Z', GOLD, { ow: 5, dx: 6, dy: 5, l: .7 }); line(c, 'M-9 -21 C-4 -16 3 -16 8 -21', dark(GOLD, .36), 2.6); fill(c, oval(-14, -15, 3.6, 7, .2), 'rgba(255,255,255,.75)'); piece(c, star(8, 2.4, 4, 0, 20, -23), '#fff', { ow: 2.6, s: 0, l: 0 }); },
    'r.cold': c => { facets(c, 'M-26 12 L-20 -14 L-2 -27 L19 -18 L28 6 L15 24 L-13 26 Z', '#8fd0ee', [['M-26 12 L-20 -14 L-6 -4 L-10 14 Z', .42], ['M-20 -14 L-2 -27 L4 -8 L-6 -4 Z', .72], ['M-2 -27 L19 -18 L4 -8 Z', .5], ['M19 -18 L28 6 L14 4 L4 -8 Z', .1], ['M28 6 L15 24 L6 14 L14 4 Z', -.2], ['M-26 12 L-10 14 L-13 26 Z', .1], ['M-10 14 L6 14 L15 24 L-13 26 Z', -.12]]); for (const [w, q] of [[6.4, '#2f7fb0'], [3, '#ffffff']]) for (let i = 0; i < 3; i++) at(c, 1, 2, i / 3 * Math.PI, g => { line(g, 'M0 -13 L0 13 M-4 -9 L0 -5 L4 -9 M-4 9 L0 5 L4 9', q, w); }); },
    'r.crown': c => { piece(c, 'M-26 19 L-29 -13 L-13 -1 L-4 -19 L1 -12 L6 -23 L13 -1 L29 -13 L25 20 Z', '#c9a24a', { ow: 5, dx: 5, dy: 5, in: g => { line(g, 'M-28 9 L28 9', dark('#c9a24a', .34), 2.6); } }); for (const [x, q] of [[-15, RED], [14, BLUE]]) disc(c, x, 13, 4.4, 4.4, q, { ow: 3 }); const d = 'M2 -14 L-3 -5 L4 1 L-2 9 L3 20'; line(c, d, INK, 5.6); line(c, d, '#6a4a1a', 1.6); for (const [x, y] of [[-29, -16], [29, -16], [-9, -23]]) disc(c, x, y, 4, 4, '#e8cf8a', { ow: 3, dx: 1, dy: 1 }); piece(c, 'M8 25 L14 21 L17 28 L11 31 Z', '#c9a24a', { ow: 3, dx: 1, dy: 1 }); },
    'r.nails': c => {
      for (const [x, a] of [[-15, -.24], [-5, .06], [6, -.1], [15, .26]]) at(c, x, -6, a, g => { line(g, 'M0 8 L0 -16', INK, 7.4); line(g, 'M0 8 L0 -16', STEEL, 3.6); piece(g, box(-6.4, -21, 12.8, 5.6, 2), STEEL, { ow: 3.4, dx: 2, dy: 1 }); });
      piece(c, 'M-28 -5 L28 -5 L24 26 L-24 26 Z', WOOD2, { ow: 5, dx: 6, dy: 5, in: g => { line(g, 'M-30 5 L30 5 M-28 15 L28 15', dark(WOOD2, .32), 2.6); for (const x of [-21, 21]) line(g, `M${x} -5 L${x * .88} 26`, dark(WOOD2, .32), 2.6); } }); piece(c, box(-30, -9, 60, 8, 3), light(WOOD2, .16), { ow: 4.4, dx: 3, dy: 3 }); at(c, 0, 11, .8, g => { rod(g, -13, 0, 10, 0, WOOD, 4, { ow: 3.4 }); piece(g, box(5, -9, 10, 18, 2), IRON, { ow: 3.6, dx: 2, dy: 2 }); });
    },
    'r.thorns': c => {
      const n = 9; for (let i = 0; i < n; i++) at(c, 0, 1, i / n * TAU + .2, g => piece(g, `M-6 -20 L${i % 2 ? 5 : -5} -33 L6 -20 Z`, '#8a4f2c', { ow: 3.8, dx: 2, dy: 0 })); line(c, oval(0, 1, 20.5, 20.5), INK, 14); line(c, oval(0, 1, 20.5, 20.5), '#5c8f2a', 8.4); line(c, 'M-20 -6 C-15 -18 0 -23 12 -17', '#a6d85a', 3); for (const a of [.7, 2.7, 4.5]) at(c, Math.cos(a) * 21, 1 + Math.sin(a) * 21, a, g => line(g, 'M-3 -5 L3 5', dark('#5c8f2a', .4), 2.6));
      for (const [x, y, a] of [[-16, 21, -.7], [2, 28, .5]]) at(c, x, y, a, g => piece(g, 'M0 4 C-8 0 -8 -9 0 -14 C8 -9 8 0 0 4 Z', '#8fd04a', { ow: 3.2, dx: 2, dy: 2 })); disc(c, -8, 19, 9.6, 9, '#e8405a', { ow: 4, dx: 3, dy: 3 }); line(c, 'M-12 18 C-12 13 -4 13 -4 18 C-4 22 -9 22 -9 19', '#8a1a34', 2.4);
    },
    'r.lens': c => at(c, 0, 0, -.62, g => { piece(g, box(-31, -8, 20, 16, 2), '#8a4a2a', { ow: 4.6, dx: 0, dy: 5 }); piece(g, box(-13, -10.5, 21, 21, 2), '#a85c34', { ow: 4.6, dx: 0, dy: 6 }); piece(g, box(6, -13.5, 22, 27, 3), GOLD, { ow: 4.8, dx: 0, dy: 8, l: .7 }); for (const x of [-32, -13]) piece(g, box(x, x < -20 ? -10 : -12.5, 6, x < -20 ? 20 : 25, 2), GOLD, { ow: 3.8, dx: 0, dy: 5 }); piece(g, oval(28, 0, 6, 13), '#9adcf5', { ow: 4.4, s: .1, l: 0 }); fill(g, oval(27, -5, 2, 4.6, .2), '#ffffff'); }),
    'r.spring': c => {
      piece(c, 'M-8 -20 L-8 -8 C-22 -2 -27 9 -23 18 C-19 28 19 28 23 18 C27 9 22 -2 8 -8 L8 -20 Z', '#cdeefc', { ow: 5, dx: 5, dy: 4, in: g => { fill(g, 'M-30 4 Q-15 -1 0 4 Q15 9 30 4 L30 32 L-30 32 Z', '#3f9fe0'); fill(g, 'M-30 8 Q-15 3 0 8 Q15 13 30 8 L30 13 Q15 18 0 13 Q-15 8 -30 13 Z', '#8fd4ff'); for (const [x, y, r] of [[-9, 19, 2.6], [6, 17, 2], [12, 21, 1.6]]) dot(g, x, y, r, '#dff6ff'); } });
      piece(c, box(-11, -24, 22, 7, 3), '#e8f8ff', { ow: 4, dx: 2, dy: 2 }); piece(c, 'M-7 -24 L-8.4 -33 L8.4 -33 L7 -24 Z', WOOD2, { ow: 4, dx: 3, dy: 2 }); line(c, 'M-17 4 C-18 10 -18 14 -15 18', '#ffffff', 3.4); piece(c, 'M20 -26 C26 -18 28 -13 25 -9 C22 -6 17 -7 16 -11 C15 -15 18 -20 20 -26 Z', '#5fb8f0', { ow: 3.4, dx: 2, dy: 2 });
    },
    'r.bell': c => { line(c, 'M-7 -25 C-7 -35 7 -35 7 -25', INK, 9); line(c, 'M-7 -25 C-7 -35 7 -35 7 -25', GOLD, 4.2); disc(c, 0, 23, 7, 6.4, '#a86a10', { ow: 4 }); piece(c, 'M-28 18 C-20 11 -20 1 -18 -9 C-16 -22 -8 -26 0 -26 C8 -26 16 -22 18 -9 C20 1 20 11 28 18 C14 24 -14 24 -28 18 Z', GOLD, { ow: 5, dx: 7, dy: 5, l: .7, in: g => { line(g, 'M-26 9 C-12 14 12 14 26 9', dark(GOLD, .34), 3); } }); fill(c, oval(-9, -8, 3.4, 9, .16), 'rgba(255,255,255,.7)'); for (const m of [-1, 1]) for (const [w, q] of [[6.4, INK], [2.8, '#fff0a0']]) line(c, `M${m * 27} -16 C${m * 31} -10 ${m * 31} -4 ${m * 29} 2`, q, w); },
    'r.masons': c => {
      for (const [x, y, w, q] of [[-28, 10, 26, '#c96f48'], [0, 10, 27, '#b85c3a'], [-15, -2, 28, '#d98058']]) piece(c, box(x, y, w, 13, 2), q, { ow: 4.4, dx: 3, dy: 4 }); piece(c, 'M-15 -3 L13 -3 L13 1 Q6 4 3 1 Q-4 5 -8 1 Q-12 4 -15 1 Z', '#e8e2d4', { ow: 3, s: 0, l: 0 });
      at(c, 8, -13, .86, g => { rod(g, 0, -11, 0, -25, WOOD, 6, { ow: 4 }); line(g, 'M0 -11 L0 -4', INK, 7); line(g, 'M0 -11 L0 -4', '#8d96a1', 3.4); piece(g, 'M-11 -5 L11 -5 L3 22 Q0 26 -3 22 Z', STEEL, { ow: 4.4, dx: 4, dy: 2, l: .7 }); });
    },
    'r.ember': c => {
      at(c, 0, 10, -.34, g => { piece(g, 'M-9 20 L-11 -14 L-4 -9 L0 -20 L5 -10 L11 -16 L9 20 Q0 25 -9 20 Z', '#6a4326', { ow: 4.8, dx: 4, dy: 3, in: q => { for (const x of [-4, 3]) line(q, `M${x} 22 L${x + 1} -10`, dark('#6a4326', .4), 2.4); line(q, 'M-6 -6 L-2 4 L-5 10 M5 -4 L2 5 L6 12', '#ff8a2c', 3); } }); }); flame(c, -5, -11, .92); flame(c, 8, -5, .56); flame(c, -15, -1, .48);
      for (const [x, y, r] of [[21, -20, 2.6], [-24, -16, 2.2], [25, -6, 1.8], [12, -30, 2]]) { dot(c, x, y, r + 1.8, INK); dot(c, x, y, r, '#ffd45a'); }
    },
    'r.glass': c => {
      for (const x of [-20, 20]) rod(c, x, -22, x, 22, GOLD, 4.4, { ow: 3.8 }); piece(c, 'M-15 -21 C-15 -8 -4 -5 -3 0 C-4 5 -15 8 -15 21 L15 21 C15 8 4 5 3 0 C4 -5 15 -8 15 -21 Z', '#d8f2fc', { ow: 4.6, s: .14, l: 0, dx: 3, dy: 3, in: g => { fill(g, 'M-12 -13 C-9 -7 -3 -5 0 0 C3 -5 9 -7 12 -13 Z', '#ffc23a'); fill(g, 'M-15 22 C-10 11 10 11 15 22 Z', '#ffc23a'); line(g, 'M0 -2 L0 16', '#ffc23a', 2.2); } });
      for (const y of [-25, 25]) piece(c, box(-26, y - 5, 52, 10, 3), WOOD, { ow: 4.6, dx: 4, dy: 3 }); const d = 'M9 -20 L4 -13 L10 -10 L6 -4'; line(c, d, INK, 3.4); line(c, d, '#ffffff', 1.4); line(c, 'M-10 -17 C-10 -12 -8 -10 -6 -8', '#ffffff', 2.6);
    },
    'r.phoenix': c => { for (const [x, y, k] of [[-14, 16, .62], [12, 18, .5], [0, 24, .46]]) flame(c, x, y, k); feather(c, 1, -3, .24, 1.02, '#ff7a1c', '#ffcf3a', { eye: '#e0304a' }); for (const [x, y, r] of [[-20, -14, 3], [22, 2, 2.6], [-14, -28, 2.2]]) { dot(c, x, y, r + 1.8, INK); dot(c, x, y, r, '#ffe27a'); } },

    /* The stair itself, for signs and buttons */
    stair: c => { piece(c, 'M-27 27 L-27 -4 C-27 -34 27 -34 27 -4 L27 27 Z', '#8d82a0', { ow: 5, dx: 5, dy: 4, l: .5 }); piece(c, 'M-18 27 L-18 -3 C-18 -23 18 -23 18 -3 L18 27 Z', '#2b1838', { ow: 4, s: 0, l: 0, in: g => { for (let i = 0; i < 5; i++) { const y = -4 + i * 7, w = 7 + i * 3.2, q = ['#8a4dff', '#7a5ac0', '#9a86c4', '#bcaee0', '#e4dcf6'][i]; fill(g, box(-w, y, w * 2, 7), q); line(g, `M${-w} ${y} L${w} ${y}`, light(q, .5), 1.8); line(g, `M${-w} ${y + 6.6} L${w} ${y + 6.6}`, INK, 1.8); } } }); }
  });
})();
