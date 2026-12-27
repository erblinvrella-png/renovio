/* Icons, and the small creatures and things that only appear in effects. All drawn around (0,0), about 60 units wide. */
(function () {
  'use strict';
  const A = LS.paint, { TAU } = LS.util, { P, piece, fill, line, disc, dot, slab, light, dark, oval, box, poly, cutout, canvas } = A;
  const GOLD = '#e6ad3a', RED = '#cf3f34', CREAM = '#fff3d8', PLUM = '#4a2140', TEAL = '#3f8f86', STEEL = '#b9bfca', WOOD = '#8a5632', LEAF = '#6f9c47';
  const I = {}, star = (r1, r2, n = 5, a0 = -Math.PI / 2, x = 0, y = 0) => poly(Array.from({ length: n * 2 }, (_, i) => { const a = a0 + i * Math.PI / n, r = i % 2 ? r2 : r1; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }));
  const ear = (c, x, y, a, s = 1) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); line(c, 'M0 0 L0 -18', '#c08a2c', 2.6); for (let i = 0; i < 4; i++) for (const m of [-1, 1]) piece(c, oval(m * 4, -12 - i * 6, 3.6, 5.6, m * .5), '#f0c14e', { s: .2, dx: 1.2, dy: 1, w: 1 }); piece(c, oval(0, -37, 3.4, 6), '#f7d777', { s: .2, dx: 1, dy: 1, w: 1 }); c.restore(); };
  const bolt = (c, k = 1, x = 0, y = 0, col = '#ffd84f') => { c.save(); c.translate(x, y); c.scale(k, k); piece(c, 'M4 -24 L-13 3 L-2 3 L-7 25 L14 -5 L3 -5 L12 -24 Z', col, { s: .24 }); c.restore(); };
  const arrow = (c, x, y, a, L = 44) => { c.save(); c.translate(x, y); c.rotate(a); slab(c, -L / 2, -1.7, L, 3.4, '#a8713f', 1); piece(c, `M${L / 2 - 3} -6 L${L / 2 + 10} 0 L${L / 2 - 3} 6 Z`, STEEL, { s: .3, dx: 1.5, dy: 1.5 }); piece(c, `M${-L / 2} 0 L${-L / 2 - 7} -7 L${-L / 2 + 6} -7 L${-L / 2 + 12} 0 L${-L / 2 + 6} 7 L${-L / 2 - 7} 7 Z`, RED, { s: .3, dx: 1.5, dy: 1.5 }); c.restore(); };

  /* ---- Numbers and controls ---- */
  I.sheaf = c => { for (const [x, a] of [[-10, -.5], [-5, -.24], [0, 0], [5, .24], [10, .5]]) ear(c, x * .6, 4, a, .82); piece(c, 'M-9 -2 L9 -2 L16 27 C8 31 -8 31 -16 27 Z', '#e0a93a', { s: .28 }); for (const x of [-7, -2, 3, 8]) line(c, `M${x * .6} 2 L${x * 1.4} 26`, '#b67f24', 1.6); slab(c, -11, -4, 22, 8, RED, 3); };
  I.coin = c => { disc(c, 0, 0, 24, 24, GOLD, { s: .3, l: .7, w: 3 }); c.strokeStyle = '#b67f24'; c.lineWidth = 2.6; c.beginPath(); c.arc(0, 0, 17, 0, TAU); c.stroke(); ear(c, 0, 16, 0, .8); };
  I.husk = c => { piece(c, 'M-20 -8 C-22 -26 -8 -27 0 -27 C8 -27 22 -26 20 -8 C24 10 14 24 0 26 C-14 24 -24 10 -20 -8 Z', '#dcb365', { s: .3 }); fill(c, 'M-14 -8 L-3 -3 L-5 5 C-11 6 -15 0 -14 -8 Z M14 -8 L3 -3 L5 5 C11 6 15 0 14 -8 Z', PLUM); line(c, 'M-10 14 L10 14', PLUM, 2.6); for (const x of [-7, -2, 3, 8]) line(c, `M${x} 10 L${x} 18`, PLUM, 2.2); line(c, 'M0 -27 C2 -33 8 -34 11 -31', WOOD, 3.4); };
  I.horn = c => { piece(c, 'M-26 6 C-18 14 -4 14 6 4 C12 -3 15 -14 15 -22 L29 -17 C28 0 20 14 8 21 C-6 29 -22 24 -28 12 Z', '#e9d3a2', { s: .32 }); piece(c, 'M13 -24 L31 -18 L30 -12 L13 -17 Z', GOLD, { s: .3 }); slab(c, -9, 9, 7, 14, RED, 2); disc(c, -27, 9, 5, 6, GOLD); };
  I.pause = c => { slab(c, -17, -20, 13, 40, CREAM, 3, { s: .2 }); slab(c, 4, -20, 13, 40, CREAM, 3, { s: .2 }); };
  I.play = c => piece(c, 'M-13 -22 C-16 -24 -18 -21 -18 -18 L-18 18 C-18 22 -15 24 -12 22 L20 4 C23 2 23 -2 20 -4 Z', CREAM, { s: .2 });
  I.fast = c => { piece(c, 'M-26 -18 L-2 0 L-26 18 Z', CREAM, { s: .2 }); piece(c, 'M0 -18 L25 0 L0 18 Z', CREAM, { s: .2 }); };
  I.gear = c => { const p = new Path2D(), n = 8; for (let i = 0; i < n; i++) { const a = i / n * TAU, at = (d, r) => [Math.cos(a + d) * r, Math.sin(a + d) * r]; for (const q of [at(-.27, 18.5), at(-.17, 26.5), at(.17, 26.5), at(.27, 18.5)]) i || q[0] !== at(-.27, 18.5)[0] ? p.lineTo(...q) : p.moveTo(...q); } p.closePath(); piece(c, p, CREAM, { s: .2 }); dot(c, 0, 0, 8.6, '#653868'); c.strokeStyle = 'rgba(58,24,62,.35)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 13.4, 0, TAU); c.stroke(); };
  I.sound = c => { piece(c, 'M-24 -8 L-12 -8 L2 -21 L2 21 L-12 8 L-24 8 Z', CREAM, { s: .2 }); line(c, 'M10 -9 C15 -4 15 4 10 9', CREAM, 4.4); line(c, 'M17 -16 C26 -7 26 7 17 16', CREAM, 4.4); };
  I.mute = c => { piece(c, 'M-24 -8 L-12 -8 L2 -21 L2 21 L-12 8 L-24 8 Z', CREAM, { s: .2 }); line(c, 'M11 -8 L25 8 M25 -8 L11 8', RED, 5); };
  I.music = c => { line(c, 'M-8 16 L-8 -18 L18 -24 L18 9', CREAM, 5); line(c, 'M-8 -10 L18 -16', CREAM, 5); disc(c, -15, 17, 8.4, 6.6, CREAM, { s: .2 }); disc(c, 11, 11, 8.4, 6.6, CREAM, { s: .2 }); };
  I.close = c => line(c, 'M-14 -14 L14 14 M14 -14 L-14 14', CREAM, 8);
  I.share = c => { line(c, 'M0 9 V-20 M-10 -11 L0 -21 L10 -11', CREAM, 6.5); line(c, 'M-10 -3 H-17 V20 H17 V-3 H10', CREAM, 6.5); };
  I.back = c => piece(c, 'M-26 0 L-3 -21 L-3 -8 L24 -8 L24 8 L-3 8 L-3 21 Z', CREAM, { s: .2 });
  I.check = c => line(c, 'M-18 1 L-5 14 L19 -14', CREAM, 9);
  I.lock = c => { line(c, 'M-11 -4 L-11 -12 C-11 -27 11 -27 11 -12 L11 -4', STEEL, 6); piece(c, box(-18, -5, 36, 29, 6), GOLD, { s: .32 }); dot(c, 0, 7, 4.6, PLUM); line(c, 'M0 8 L0 16', PLUM, 4); };
  I.star = c => { piece(c, star(28, 12.6), GOLD, { s: .3, l: .75, w: 3 }); };
  I.starout = c => { fill(c, star(28, 12.6), 'rgba(58,24,62,.42)'); c.strokeStyle = 'rgba(255,243,216,.5)'; c.lineWidth = 2; c.stroke(star(26, 11.6)); };
  I.up = c => piece(c, 'M0 -26 L23 -1 L10 -1 L10 24 L-10 24 L-10 -1 L-23 -1 Z', '#9cc95a', { s: .3 });
  I.sell = c => { piece(c, 'M-12 -12 C-26 0 -26 25 -6 26 L8 26 C27 25 26 0 12 -12 Z', '#b98350', { s: .3 }); piece(c, 'M-12 -12 L-17 -25 L-5 -20 L0 -27 L6 -20 L17 -25 L12 -12 Z', '#cf9a63', { s: .3 }); slab(c, -14, -14, 28, 6, RED, 3); disc(c, 0, 8, 9.4, 9.4, GOLD, { l: .7 }); };
  I.flag = c => { line(c, 'M-13 -26 L-13 27', WOOD, 5); piece(c, 'M-11 -25 C0 -31 8 -18 23 -24 L17 -11 L23 0 C8 6 0 -7 -11 -1 Z', RED, { s: .3 }); };
  I.info = c => { dot(c, 0, -17, 5, CREAM); line(c, 'M0 -4 L0 20', CREAM, 9); };
  I.book = c => { piece(c, box(-24, -24, 48, 50, 5), '#7a2f4a', { s: .3 }); piece(c, box(-19, -20, 41, 42, 3), '#f7ecd2', { s: .16 }); piece(c, box(-24, -26, 45, 47, 5), '#9c3b5c', { s: .3 }); ear(c, -1, 14, 0, .85); };
  I.heart = c => piece(c, 'M0 23 C-34 -2 -22 -26 -8 -22 C-3 -21 0 -16 0 -13 C0 -16 3 -21 8 -22 C22 -26 34 -2 0 23 Z', RED, { s: .3 });
  I.sword = c => { c.save(); c.rotate(.78); piece(c, 'M-5 8 L-5 -24 L0 -34 L5 -24 L5 8 Z', '#dfe3ea', { s: .3, l: .8 }); slab(c, -13, 7, 26, 6, GOLD, 3); slab(c, -3.4, 12, 6.8, 14, WOOD, 3); c.restore(); };
  I.shield = c => { piece(c, 'M0 -27 C9 -20 16 -20 23 -20 C24 4 16 19 0 28 C-16 19 -24 4 -23 -20 C-16 -20 -9 -20 0 -27 Z', '#a9b0bc', { s: .3 }); piece(c, 'M0 -17 C6 -13 10 -13 14 -13 C14 3 9 12 0 18 C-9 12 -14 3 -14 -13 C-10 -13 -6 -13 0 -17 Z', '#7f8896', { s: .3 }); };
  I.moon = c => { piece(c, 'M8 -26 C-34 -26 -34 26 8 26 C-12 14 -12 -14 8 -26 Z', '#b9a3e6', { s: .3 }); piece(c, star(8, 3.4, 5, -1.57, 14, -4), '#e9ddff', { s: .2 }); };
  I.boot = c => { piece(c, 'M-15 -25 L4 -25 L5 2 C14 4 25 8 25 17 L25 22 L-15 22 Z', '#a8713f', { s: .3 }); slab(c, -17, 19, 44, 6, '#5a3530', 2); slab(c, -17, -27, 23, 7, CREAM, 2); };
  I.ring = c => { for (const [r, k] of [[25, RED], [18, CREAM], [11, RED], [4.6, CREAM]]) disc(c, 0, 0, r, r, k, { s: .24, l: .2, w: 1.4 }); };
  I.clock = c => { disc(c, 0, 0, 25, 25, GOLD, { s: .3 }); disc(c, 0, 0, 19, 19, '#fbf3df', { s: .12 }); line(c, 'M0 0 L0 -13 M0 0 L9 5', PLUM, 3.6); };
  I.wing = c => piece(c, 'M-26 -14 C-8 -28 16 -20 27 -6 C19 -8 15 -5 14 -2 C18 0 20 4 20 8 C13 4 8 5 6 8 C9 11 9 15 8 18 C-4 12 -20 6 -26 -14 Z', '#cfe0ea', { s: .3 });

  /* ---- Powers ---- */
  I.neighbours = c => { for (const [x, a, k] of [[-11, -.2, 1], [11, .2, .94]]) { c.save(); c.translate(x, 3); c.rotate(a); c.scale(k, k); slab(c, -2.4, -13, 4.8, 42, '#a8713f', 2); piece(c, 'M-11 -30 L-8 -30 L-8 -16 L-2 -14 L-2 -31 L2 -31 L2 -14 L8 -16 L8 -30 L11 -30 L11 -12 L0 -7 L-11 -12 Z', STEEL, { s: .32 }); c.restore(); } };
  I.thunder = c => { cloud(c, 0, -9, .62); bolt(c, .78, 1, 13); };
  const cloud = (c, x, y, k, col = '#8a83a8') => { c.save(); c.translate(x, y); c.scale(k, k); const p = new Path2D(); p.addPath(oval(-24, 4, 19, 15)); p.addPath(oval(24, 5, 20, 14)); p.addPath(oval(-6, -10, 21, 19)); p.addPath(oval(14, -7, 17, 16)); p.addPath(box(-30, 2, 60, 17, 8)); c.fillStyle = dark(col, .3); c.fill(p, 'nonzero'); c.save(); c.clip(p, 'nonzero'); c.translate(-3, -5); c.fillStyle = col; c.fill(p, 'nonzero'); c.translate(-3, -4); c.fillStyle = light(col, .34); for (const q of [oval(-26, -1, 12, 8), oval(-8, -15, 14, 11), oval(14, -12, 10, 8)]) c.fill(q); c.restore(); c.restore(); };
  LS.cloudArt = cloud;

  /* ---- Abilities ---- */
  I.maren = c => { piece(c, oval(0, 0, 26), '#9a6a3c', { s: .34, w: 3 }); for (const x of [-13, -4, 5, 14]) line(c, `M${x} -22 L${x} 22`, '#7a4e2a', 2); c.strokeStyle = STEEL; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 24, 0, TAU); c.stroke(); disc(c, 0, 0, 8, 8, GOLD, { l: .7 }); };
  I.wren = c => { arrow(c, -9, -3, 1.9, 34); arrow(c, 9, -7, 1.6, 34); arrow(c, 0, 9, 1.75, 34); };
  I.barley = c => { piece(c, 'M-17 -22 C-23 -8 -23 9 -17 22 L17 22 C23 9 23 -8 17 -22 Z', '#b27a45', { s: .3 }); for (const y of [-13, 11]) slab(c, -22, y, 44, 5.4, STEEL, 2); piece(c, 'M-20 -23 C-23 -33 -11 -35 -7 -30 C-2 -37 9 -35 10 -29 C17 -34 25 -28 19 -21 C6 -14 -9 -15 -20 -23 Z', '#fffaf0', { s: .16 }); };
  I.ottoline = c => { piece(c, 'M-15 -15 C-20 -4 -20 11 -15 22 L15 22 C20 11 20 -4 15 -15 Z', '#b8402f', { s: .32 }); for (const y of [-8, 11]) slab(c, -19, y, 38, 5, '#5a3530', 2); line(c, 'M0 -15 C0 -24 8 -22 10 -27', '#e9d3a2', 3.4); piece(c, star(10, 4.4, 6, 0, 13, -27), '#ffd84f', { s: .12 }); };
  I.isolde = c => { for (const [x, y, k] of [[-12, 6, .9], [12, 9, .8], [1, -10, 1.05]]) { c.save(); c.translate(x, y); c.scale(k, k); piece(c, 'M0 -20 C9 -8 14 0 10 9 C6 17 -6 17 -10 9 C-14 0 -5 -6 0 -20 Z', '#4fc3b4', { s: .24 }); fill(c, oval(0, 6, 5, 6), '#e6fff6'); c.restore(); } };
  I.goran = c => { c.save(); c.rotate(-.6); slab(c, -3.6, -6, 7.2, 34, WOOD, 2); piece(c, box(-19, -24, 38, 21, 4), '#8b93a1', { s: .32, l: .6 }); c.restore(); fill(c, 'M14 6 C22 12 22 20 16 25 C9 25 7 18 10 14 C12 14 14 10 14 6 Z', '#ff9a3c'); fill(c, 'M15 14 C18 18 17 22 15 23 C12 22 12 18 15 14 Z', '#ffe08a'); };
  I.pip = c => { piece(c, 'M-20 24 C-26 8 -16 6 -8 0 C-4 -6 -12 -26 4 -27 C15 -27 17 -18 13 -13 C9 -7 9 4 12 24 Z', '#fbf7ea', { s: .2 }); piece(c, 'M13 -22 L29 -26 L26 -19 L30 -13 L13 -14 Z', '#f08a2c', { s: .26 }); dot(c, 7, -19, 2.6, PLUM); for (const [a, b] of [[-.5, 22], [0, 24], [.5, 22]]) line(c, `M${20 + Math.cos(a) * 9} ${4 + Math.sin(a) * 12} L${20 + Math.cos(a) * 9 + 5} ${4 + Math.sin(a) * 18}`, GOLD, 3.4); };
  I.vesna = c => falcon(c, .62, 0, 0);
  I.granny = c => { c.save(); c.translate(-2, 3); c.scale(1.02, 1.02); hen(c, { bob: 0, legN: 0, legF: 0, head: 0 }, true); c.restore(); };
  I.piper = c => { c.save(); c.rotate(-.7); slab(c, -30, -4.4, 60, 8.8, '#c98f52', 4); for (const x of [-12, -3, 6, 15]) dot(c, x, 0, 2.3, PLUM); slab(c, -30, -5.4, 8, 10.8, RED, 3); c.restore(); line(c, 'M12 22 L12 6 L23 3 L23 18', CREAM, 3); dot(c, 8, 22, 4.4, CREAM); dot(c, 19, 18, 4.4, CREAM); };
  I.bruna = c => { piece(c, oval(0, 9, 18, 15), '#6b4630', { s: .3 }); for (const [x, y] of [[-19, -7], [-7, -16], [7, -16], [19, -7]]) { piece(c, oval(x, y, 6.4, 8), '#6b4630', { s: .3 }); piece(c, `M${x - 2.6} ${y - 7} L${x} ${y - 16} L${x + 2.6} ${y - 7} Z`, CREAM, { s: .2, dx: 1, dy: 1 }); } fill(c, oval(0, 11, 9, 7), '#d99a86'); };
  I.tock = I.clock;

  /* ---- Creatures and things for effects ---- */
  function hen(c, p, still) {
    if (!still) for (const [x, a] of [[-4, p.legF], [4, p.legN]]) { c.save(); c.translate(x, -9); c.rotate(-a * .8); line(c, 'M0 0 L0 9 L5 9 M0 9 L-2 10', '#f08a2c', 2.4); c.restore(); }
    c.save(); c.translate(0, still ? 14 : (p.bob || 0)); piece(c, 'M-24 -34 C-19 -31 -16 -28 -8 -28 C0 -27 4 -30 8 -34 C15 -30 19 -18 14 -12 C8 -4 -10 -4 -17 -11 C-23 -17 -25 -26 -24 -34 Z', '#fbf5e6', { s: .22 }); piece(c, 'M-14 -23 C-6 -25 3 -23 4 -18 C0 -11 -12 -11 -14 -23 Z', '#e9dcc0', { s: .2 });
    c.save(); c.translate(0, (p.head || 0) * 20); piece(c, 'M4 -26 C3 -38 7 -44 13 -44 C20 -44 22 -37 20 -31 C19 -26 16 -22 14 -20 Z', '#fbf5e6', { s: .16 }); piece(c, 'M7 -43 C5 -50 11 -51 12 -47 C14 -52 20 -49 17 -43 Z', RED, { s: .3, dx: 1.4, dy: 1 }); piece(c, 'M20 -38 L29 -35 L20 -32 Z', '#f0a12c', { s: .26, dx: 1.4, dy: 1 }); fill(c, oval(19, -29, 2.6, 4), RED); dot(c, 15.6, -37.4, 1.9, PLUM); c.restore(); c.restore();
  }
  function falcon(c, k, x, y, flap = 0) {
    c.save(); c.translate(x, y); c.scale(k, k); piece(c, `M-6 -4 C-22 ${-34 - flap * 14} -44 ${-34 - flap * 18} -50 ${-24 - flap * 16} C-38 -20 -30 -8 -14 6 Z`, '#cfd6e2', { s: .3 }); piece(c, 'M-34 14 L-52 24 L-44 12 L-52 8 L-30 4 Z', '#b9c2d2', { s: .3 });
    piece(c, 'M-36 12 C-20 -4 6 -12 26 -6 C36 -2 36 8 26 12 C6 20 -18 20 -36 12 Z', '#f4f1ea', { s: .24 }); piece(c, `M-2 0 C-10 ${-30 - flap * 20} -26 ${-46 - flap * 20} -40 ${-46 - flap * 18} C-32 -30 -30 -10 -12 8 Z`, '#e6eaf1', { s: .26 }); piece(c, 'M32 -1 L46 4 L33 8 C30 6 30 2 32 -1 Z', '#f0a12c', { s: .3 }); dot(c, 25, 0, 3, PLUM); c.restore();
  }
  LS.bits = { hen: { box: { x: -32, y: -58, w: 68, h: 64 }, kind: 'claw', draw: hen }, falcon: { box: { x: -60, y: -72, w: 116, h: 108 }, kind: 'fly', draw: (c, p) => falcon(c, 1, 0, 0, Math.sin(p.k * TAU)) } };

  LS.icons = I;
  /* An icon as a <canvas>, sized in CSS px. Cached by drawing, not by element. */
  const cache = new Map();
  LS.iconImg = function (name, px, rim = 3) { const key = name + px + rim; let s = cache.get(key); if (!s) { s = cutout({ x: -40, y: -44, w: 80, h: 84 }, px / 72, 1, g => I[name](g), { rim: rim * px / 72 }); cache.set(key, s); } return s; };
  LS.icon = function (name, px = 32, o = {}) {
    const d = Math.min(3, (typeof devicePixelRatio === 'number' ? devicePixelRatio : 1)) * (o.over || 1.25), k = canvas(Math.ceil(px * d), Math.ceil(px * d)), c = k.getContext('2d'), s = LS.iconImg(name, Math.round(px * d * .92), o.rim ?? 3);
    c.drawImage(s.img, k.width / 2 - s.ox, k.height / 2 - s.oy + px * d * .012, s.w, s.h); k.style.width = k.style.height = o.css || px + 'px'; k.className = 'ico'; k.setAttribute('aria-hidden', 'true'); return k;
  };
  LS.starShape = star;
})();
