/* What flies out of the newer towers, and what the powers leave on the road. Same brushes as in shots.js: shots point to the right. */
(function () {
  'use strict';
  const { TAU, lerp, rng } = LS.util, A = LS.paint, { piece, fill, line, dot, rod, oval, at, dark, light, poly } = A, { ICE, tail, teeth, clash } = LS.shotKit, S = LS.shotArt, B = LS.burstArt, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const IRON = '#666d75', STEEL = '#b9c0c6', WOOD = '#8a5a30', RED = '#c22a20', GOLD = '#f2b53a';

  /* ---- Cold ---- */
  /* Four splinters that turn around a white heart */
  S.iceball = { box: { x: -72, y: -28, w: 100, h: 56 }, frames: 18, rim: 0, draw: (c, k) => {
    tail(c, 58, 14, k, ICE.slice(0, 3), { n: 4 }); at(c, 2, 0, k * TAU / 4, g => { for (let i = 0; i < 4; i++) at(g, 0, 0, i / 4 * TAU, q => { piece(q, poly([[-5, -3], [0, -20], [5, -3], [0, 4]]), '#5f9cc0', { ow: 3, s: 0, l: 0 }); fill(q, poly([[-3.8, -3], [0, -17], [0, 3]]), '#dff5fd', true); }); }); dot(c, 2, 0, 5, '#ffffff');
  } };
  /* As long as a man, and clear as glass */
  S.lance = { box: { x: -124, y: -20, w: 190, h: 40 }, frames: 18, rim: 0, draw: (c, k) => {
    tail(c, 112, 12, k, ICE.slice(0, 3), { n: 4 }); for (const [x, m] of [[-34, -1], [-22, 1], [-8, -1]]) piece(c, poly([[x - 12, 11 * m], [x - 4, 3 * m], [x + 12, 4 * m]]), '#7fc2e2', { ow: 2.6, s: .1, w: 1 });
    piece(c, poly([[-64, -2], [-42, -8], [-6, -10], [60, 0], [-6, 10], [-42, 7], [-64, 2], [-50, 0]]), '#5f9cc0', { ow: 3.4, s: 0, l: 0 }); fill(c, poly([[-61, -2], [-41, -6.6], [-6, -8.4], [57, -.4], [-8, -1], [-50, 0]]), '#d6f1fb', true); fill(c, poly([[-8, 1], [56, .6], [-7, 8.4], [-40, 5.6]]), '#35688e', true); line(c, 'M-34 -4 L36 -2', '#ffffff', 2, 'butt', true);
  } };

  /* ---- The ballista ---- */
  const vane = (c, x, col) => { for (const m of [-1, 1]) piece(c, `M${x - 16} ${m * 13} L${x - 4} ${m * 14} L${x + 20} ${m * 3} L${x - 4} ${m * 2} Z`, col, { ow: 3, dx: 0, dy: 2, w: 1 }); };
  const shaft = (c, x0, x1, col) => { vane(c, x0, col); rod(c, x0 - 6, 0, x1, 0, WOOD, 6.6, { ow: 3.4 }); for (const x of [lerp(x0, x1, .4), lerp(x0, x1, .7)]) piece(c, `M${x} -5 L${x + 6} -5 L${x + 6} 5 L${x} 5 Z`, IRON, { ow: 2.6, dx: 0, dy: 2.4, w: .8 }); };
  S.spear = { box: { x: -92, y: -22, w: 172, h: 44 }, draw: c => { shaft(c, -64, 34, RED); piece(c, 'M26 -13 L36 -12 L74 0 L36 12 L26 13 L33 0 Z', STEEL, { ow: 3.8, dx: 0, dy: 6, w: 2 }); line(c, 'M36 -1 L62 -.6', '#ffffff', 2); } };
  /* The same bolt in the ground: its tip is out of sight, (0, 0) is where it went in */
  S.speared = { box: { x: -104, y: -22, w: 112, h: 44 }, draw: c => { shaft(c, -78, 0, RED); dot(c, 1, 0, 4.4, '#1a1013'); } };
  S.harpoon = { box: { x: -84, y: -24, w: 166, h: 48 }, draw: c => {
    rod(c, -62, 0, 40, 0, '#50565e', 7.4, { ow: 3.6 }); c.save(); c.translate(-68, 0); line(c, oval(0, 0, 7), '#1a1013', 7.4); line(c, oval(0, 0, 7), STEEL, 3.4); c.restore(); for (const x of [-34, -6]) piece(c, `M${x} -6 L${x + 7} -6 L${x + 7} 6 L${x} 6 Z`, GOLD, { ow: 2.6, dx: 0, dy: 2.4, w: .8 });
    piece(c, 'M34 -6 L46 -7 L76 0 L46 7 L34 6 L38 15 L16 20 L26 5 L26 -5 L16 -20 L38 -15 Z', STEEL, { ow: 3.8, dx: 0, dy: 6, w: 1.8 }); line(c, 'M46 -1.4 L66 -.6', '#ffffff', 2);
  } };
  /* A link of the chain that holds on to whoever has been hit */
  S.link = { box: { x: -11, y: -8, w: 22, h: 16 }, draw: c => { line(c, oval(0, 0, 6.6, 3.6), '#1a1013', 6.4); line(c, oval(0, 0, 6.6, 3.6), '#8f98a2', 2.9); } };

  /* ---- What grows ---- */
  S.pod = { box: { x: -30, y: -32, w: 60, h: 60 }, draw: c => {
    piece(c, 'M-20 -4 C-22 -20 -8 -27 3 -25 C17 -23 24 -10 21 3 C19 16 8 22 -3 20 C-14 18 -19 9 -20 -4 Z', '#8b3aa6', { ow: 4, dx: 5, dy: 5 }); for (const [x, y, r] of [[-7, -10, 5], [8, -13, 3.6], [11, 2, 4.6], [-4, 6, 4], [-14, 2, 2.6]]) { dot(c, x, y, r + 1.4, '#4a1a5c'); dot(c, x, y, r, '#c8f04a'); dot(c, x - r * .3, y - r * .3, r * .36, '#ffffff'); } piece(c, 'M-4 -24 L-7 -31 L1 -28 L6 -32 L5 -24 Z', '#5d7a2a', { ow: 2.8, dx: 1, dy: 1, w: 1 });
  } };
  /* A green hand out of the earth; k: how far its fingers have closed */
  S.grasp = { box: { x: -60, y: -74, w: 120, h: 94 }, frames: 10, draw(c, k) {
    const shut = Math.min(1, k * 1.15), G = ['#3f6a24', '#5f9a2e', '#2f5220']; [[-36, 1, 1.05, 0], [34, -1, 1, 1], [-18, 1, .8, 2], [20, -1, .84, 0], [0, 1, .7, 1]].forEach(([x, m, s, g], i) => {
      const up = -58 * s, in1 = m * lerp(-14, 10, shut), tx = x + m * lerp(-8, 34, shut) * s, ty = lerp(up - 8, up * .62, shut), w = 7.4 * s, d = new Path2D(); d.moveTo(x - w, 10); d.bezierCurveTo(x - w + in1, up * .4, x - w * .6 + in1, up, tx, ty); d.bezierCurveTo(x + w * .8 + in1, up * .82, x + w + in1, up * .4, x + w, 10); d.closePath(); piece(c, d, G[g], { ow: 3.6, dx: 3, dy: 2, w: 1.6 });
      for (const u of [.3, .55, .78]) at(c, x + in1 * u * 1.1 + m * w * .2, up * u * .92, m * (-.9 + u), q => piece(q, 'M-3 1 L-.6 -11 L3 1 Z', '#e8dcb0', { ow: 2.4, dx: 1, dy: 0, w: .8 }), s); if (i < 2) at(c, tx, ty, m * 1.2, q => piece(q, 'M-4 3 L0 -9 L4 3 Z', '#c22a20', { ow: 2.6, dx: 1, dy: 1, w: .8 }));
    });
    for (const [x, s] of [[-36, 1], [-16, .8], [16, .8], [35, 1]]) piece(c, poly([[x - 13 * s, 12], [x - 7 * s, 4], [x + 5 * s, 3], [x + 13 * s, 12]]), '#5a4028', { ow: 3, dx: 2, dy: 2, w: 1 });
  } };
  /* A small mushroom that stands in a cloud of spores */
  S.cap = { box: { x: -20, y: -36, w: 40, h: 42 }, draw: c => { piece(c, 'M-5 -14 L-6 2 Q0 5 6 2 L5 -14 Z', '#efe2c4', { ow: 3, dx: 2, dy: 1, w: 1 }); piece(c, 'M-16 -13 C-16 -26 -7 -32 1 -32 C10 -32 17 -24 16 -13 Q0 -7 -16 -13 Z', '#8b3aa6', { ow: 3.4, dx: 3, dy: 3 }); for (const [x, y, r] of [[-7, -20, 2.8], [3, -26, 2.4], [8, -17, 3]]) dot(c, x, y, r, '#c8f04a'); } };

  /* ---- The Stone Wall ---- */
  /* One pillar of it. Nine pictures: three stones, each whole, cracked and nearly gone */
  const shape = [[[-15, 4], [-16, -34], [-12, -36], [-12, -43], [-3, -44], [-3, -38], [4, -38], [4, -45], [14, -43], [15, 3], [0, 8]], [[-15, 5], [-14, -38], [-6, -47], [5, -45], [14, -36], [15, 4], [0, 8]], [[-16, 4], [-15, -40], [-8, -40], [-8, -48], [8, -47], [8, -40], [15, -39], [15, 4], [0, 8]]];
  S.rampart = { box: { x: -24, y: -56, w: 48, h: 70 }, frames: 9, draw(c, k) {
    const i = Math.round(k * 9), v = i % 3, hurt = Math.floor(i / 3), r = rng(v * 7 + 3), down = [0, 6, 17][hurt], pts = shape[v].map(([x, y]) => [x, y < -20 ? y + down + (hurt ? (r() - .5) * 9 : 0) : y]), C = ['#a39a8c', '#948b7e', '#aba294'][v];
    piece(c, poly(pts), C, { ow: 4.2, dx: 6, dy: 4, w: 2.2, in: g => { for (const y of [-30 + down, -17, -4]) line(g, `M-18 ${y} L18 ${y + 2}`, dark(C, .42), 2.4); for (const [x, y] of [[-3, -30 + down], [5, -17], [-5, -4]]) line(g, `M${x} ${y} L${x + 1} ${y - 13}`, dark(C, .42), 2.2); fill(g, `M-13 ${-27 + down} L-5 ${-26 + down} L-6 -20 L-13 -20 Z`, light(C, .22)); if (hurt) for (const d of ['M-4 -42 L2 -28 L-5 -18 L1 -6', 'M12 -24 L4 -14 L9 -2', 'M-15 -12 L-6 -8 L-9 3'].slice(0, hurt + 1)) line(g, d, '#1a1013', 2.6); } });
  } };
  /* Iron points that are set into it on the side the enemy comes from */
  S.pike = { box: { x: -8, y: -26, w: 38, h: 34 }, draw: c => { for (const [y, a] of [[-14, -.3], [-2, .06]]) at(c, 2, y, a, g => piece(g, 'M-4 -4 L20 0 L-4 4 Z', '#8f98a2', { ow: 3, dx: 0, dy: 2.4, w: 1 })); } };

  /* ---- Blows ---- */
  B.ghostly = clash(['#2aa596', '#d8fff2'], 10, 50); B.thorny = clash(['#3f7a24', '#d8f08a'], 9, 46); B.spear = clash(['#c8582a', '#ffffff'], 12, 60);
  /* One blow on a bell, seen from the side: three sickles of sound that run away from each other */
  B.toll = { box: { x: -96, y: -70, w: 192, h: 140 }, frames: 12, rim: 0, draw(c, k) { for (let i = 0; i < 3; i++) { const q = k * 1.3 - i * .15; if (q <= 0 || q >= 1) continue; const r = lerp(16, 86, q), w = 9 * (1 - q); for (const m of [-1, 1]) for (const [col, z] of [['#8a5a1a', 1.5], ['#ffd76a', 1]]) { const d = new Path2D(); d.ellipse(0, 0, r, r * .66, 0, m > 0 ? -.9 : PI - .9, m > 0 ? .9 : PI + .9); d.ellipse(0, 0, Math.max(1, r - w * z), Math.max(1, (r - w * z) * .66), 0, m > 0 ? .8 : PI + .8, m > 0 ? -.8 : PI - .8, true); d.closePath(); fill(c, d, col, true); } } } };
  /* Feathers of fire, where the firebird came down */
  B.plume = { box: { x: -84, y: -96, w: 168, h: 126 }, frames: 14, rim: 0, draw(c, k) { const g = 1 - (1 - k) ** 3; for (let i = 0; i < 13; i++) { const a = -PI * (.04 + .92 * (i + .5) / 13), v = (40 + (i * 29 % 17) * 2) * g, x = cos(a) * v * 1.1, y = sin(a) * v + 34 * k * k, s = (1 - k) * (.8 + (i % 3) * .24); if (s < .06) continue; at(c, x, y, a + PI / 2, q => { fill(q, 'M0 -26 C9 -14 9 2 0 16 C-9 2 -9 -14 0 -26 Z', '#c92f14', true); fill(q, 'M0 -19 C6 -10 6 2 0 11 C-6 2 -6 -10 0 -19 Z', '#ff8a24', true); fill(q, 'M0 -11 C3 -6 3 1 0 6 C-3 1 -3 -6 0 -11 Z', '#ffe9a0', true); }, s); } fill(c, teeth(9, 34 * (1 - k), 12 * (1 - k) + 1, 4, .2, .6), '#fff1b8', true); } };
})();
