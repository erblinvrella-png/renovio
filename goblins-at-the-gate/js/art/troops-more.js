/* Who came with the newer towers: the people who work them, the bones a crypt sends out, griffins and their riders, the phoenix, and the captain of the militia.
   Drawn like everybody else in js/art/troops.js. Crews stand behind a wall or beside their engine, so everything that matters is in the upper half.
   works: how often in a second somebody goes round in his own movement while his tower gets ready again */
(function () {
  'use strict';
  const { TAU, lerp, clamp } = LS.util, A = LS.paint, R = LS.rig, G = LS.grim, D = LS.deepKit, K = LS.troopKit, T = LS.troopArt, M = R.MOVES;
  const { INK, piece, fill, line, disc, dot, slab, tube, rod, oval, dark, light, at, halo } = A, { person, flyer, part, wag, loose, seg } = R, { mug, spike, bolts, glare, gaze, blaze, rags, pelt, chain, skull } = G;
  const { SKIN, BLUE, STEEL, PLATE, MAIL, DARKI, GOLD, RED, LEATHER, WOOD, CREAM, HEATER, STAR, FOOT, CREW, belt, sword, tunic, cape, pad, beard, tash, plumed, coif, cap, hood, goggles, wizard, frame, leaf } = K, { sin, cos, PI, abs, min, max } = Math, NIL = {};

  /* ---- Movements only they know ---- */
  const lunge = { fn: [-13, 0, .55], ff: [15, 0, 0] }, back = { fn: [-6, 0, .1], ff: [7, -4, -.3] };
  /* a spear thrown from the shoulder: it points where it is going to fly all the time */
  M.hurl = [[0, {}], [.26, { an: [-1.5, -.9, 1.8], af: [1.5, .2, 1.6], lean: -.3, y: 2, tilt: -.08, ...back }, 'o'], [.38, { an: [-1.9, -.9, 1.72], af: [1.72, .2, 1.6], lean: -.42, y: -1, sy: 1.05, tilt: -.12, open: .5, ...back }, 'l'], [.49, { an: [-3.6, -.35, 1.5], af: [.4, .9, 1], lean: .36, y: 4, sy: .91, sx: 1.07, open: 1, fx: 1, ...lunge }, 'i3'], [.5, { an: [-3.7, -.3, 1.5], af: [.4, .9, 1], gone: 1, lean: .38, y: 4, ...lunge }, 'l'], [.64, { an: [-5, 0, 1.5], af: [.2, .9, 1], gone: 1, lean: .42, y: 5, ...lunge }, 'o'], [.9, { gone: 1, an: [-5.9, .9, 2.4] }], [1, { an: [-5.78, 1.1, 2.9] }]];
  /* a lever, or a chain with something heavy on it: reach for it, lean on it with all there is, and back */
  M.haul = [[0, {}], [.22, { an: [1.3, .25, 1.6], af: [1.5, .2, 1.6], lean: .24, y: 1, sy: 1.02 }, 'o'], [.36, { an: [1.36, .2, 1.6], af: [1.56, .15, 1.6], lean: .32, y: 2, open: .4 }], [.52, { an: [-.35, 1.9, 1.6], af: [.1, 1.7, 1.6], lean: -.46, y: 6, sy: .92, sx: 1.06, tilt: -.14, open: 1, fx: 1, fn: [-8, 0, .1], ff: [12, -3, -.3] }, 'i3'], [.7, { an: [-.2, 1.8, 1.6], af: [.2, 1.6, 1.6], lean: -.36, y: 5, sy: .95, fx: .6, fn: [-8, 0, .1], ff: [11, -2, -.2] }, 'o'], [1, {}]];
  /* both hands on a wheel: once round */
  M.crank = Array.from({ length: 13 }, (_, i) => { const a = i / 12 * TAU; return [i / 12, { an: [1.3 + cos(a) * .55, .35 + sin(a) * .5, 1.6], af: [1.45 + cos(a + .4) * .5, .25 + sin(a + .4) * .45, 1.6], lean: .2 + sin(a) * .15, y: 2 + cos(a) * 2.6, sy: 1 - cos(a) * .04, tilt: .06 + sin(a - .5) * .08, open: .25 + .25 * sin(a) }, 'l']; });
  /* coal onto the shovel, and into the fire with it */
  M.scoop = [[0, {}], [.2, { an: [-.35, 1.1, .95], lean: .36, y: 7, sy: .92, tilt: .12 }, 'o'], [.34, { an: [.2, .8, .8], lean: .48, y: 9, sy: .88, tilt: .1, ...lunge }, 'i'], [.5, { an: [.75, .9, 1.75], lean: .06, y: 0, sy: 1.05, fx: 1, open: .6 }, 'i'], [.58, { an: [1.2, .5, 2.15], lean: .16, y: -2, sy: 1.05, gone: 1, ...lunge }, 'o'], [.66, { an: [1.25, .45, 2.1], lean: .18, y: 0, gone: 1, ...lunge }], [.96, { gone: 1 }], [1, {}]];

  /* ---- Things they hold and wear ---- */
  const ICE = '#a8ecff', SNOW = '#e6f0f4', FROST = '#3f86b4', ICEP = '#b9d5e4';
  /* a crystal with hard edges */
  const shard = (c, x, y, r, L, w, col = '#9fe0f8') => at(c, x, y, r, g => { piece(g, `M${-w} 0 L${-w * .8} ${-L * .7} L${w * .1} ${-L} L${w} ${-L * .62} L${w * .9} 0 Z`, col, { ow: 3, dx: w * .6, dy: 0, w: 1.1, raw: true, in: q => fill(q, `M${w * .1} 2 L0 ${-L * .6} L${w * .1} ${-L - 1} L${w * 1.4} ${-L * .62} L${w * 1.4} 2 Z`, dark(col, .2), true) }); line(g, `M${-w * .3} -1 L${-w * .24} ${-L * .6}`, '#ffffff', 1.1); });
  const fur = (c, y = -52, col = SNOW, L = 8) => pelt(c, [[-15, y - 2], [-7, y + 2], [2, y + 3.4], [11, y + 1], [17, y - 4]], L, col, { n: 7, side: 1, lay: 0, body: 6, seed: 5 });
  /* the face, and a rim of fur around it */
  const furry = (c, col, o = {}) => { hood(c, col, { shade: o.shade ?? .25 }); pelt(c, [[-9, 14], [-11.4, 2], [-9.4, -8], [-2, -14], [8, -14.6], [17, -7]], 5.4, o.fur || SNOW, { n: 12, side: -1, lay: .1, body: 3.4, seed: 3 }); };
  const wool = (c, pts, col, r = 5) => { for (const [x, y, s = 1] of pts) disc(c, x, y, r * s, r * s, col, { ow: 2.8, dx: 1.6, dy: 1.6, w: 1.1 }); };
  /* leather from the chest to the knees */
  const apron = (c, p, col = LEATHER, w = 9) => { const s = p.sway; line(c, `M${-w + 1} -48 L-12 -56 M${w} -48 L11 -56`, INK, 5); line(c, `M${-w + 1} -48 L-12 -56 M${w} -48 L11 -56`, A.tone(dark(col, .2)), 2.6); piece(c, `M${-w} -48 L${w} -48 L${w + 1.4} -28 L${w + 3 + s} -5 Q${1 + s} 0 ${-w - 2 + s} -5 L${-w - .6} -28 Z`, col, { ow: 3.2, dx: 3.4, dy: 2, w: 1.5, in: g => line(g, `M-3 -22 L${-4 + s} -6 M5 -22 L${6 + s} -6`, dark(A.tone(col), .34), 1.6) }); };
  /* a hammer for two hands. head: how wide, how high */
  const maul = (c, o = {}) => { const L = o.L || 46, w = o.w || 15, h = o.h || 15; rod(c, 0, 22, 0, -L, o.wood || WOOD, 4.4, { ow: 3.6 }); G.wrap(c, -2, 18, 2.6, '#3a281c'); if (o.stone) { piece(c, `M${-w} ${-L - h * .6} L${-w * .8} ${-L - h} L${w * .8} ${-L - h} L${w} ${-L - h * .5} L${w * .94} ${-L + h * .3} L${w * .6} ${-L + h * .5} L${-w * .7} ${-L + h * .5} L${-w} ${-L + h * .2} Z`, o.col || PLATE, { ow: 4, dx: 5, dy: 3.6, w: 2 }); } else { slab(c, -w, -L - h, w * 2, h * 1.5, o.col || WOOD, 2.6, { ow: 4, dx: 4, dy: 3.4, w: 1.8 }); for (const x of [-w + 1.6, w - 6.6]) slab(c, x, -L - h - 1.4, 5, h * 1.5 + 2.8, o.band || STEEL, 1.2, { ow: 3, dx: 1.4, dy: 1, w: 1.1 }); } if (o.mark) o.mark(c, -L - h * .25); };

  /* ================ Frost Spire ================ */
  T.frostmage = wizard({
    skin: '#d9c8ba', col: FROST, trim: SNOW, rune: FROST, hair: '#f2f6f6', light: ICE, old: 1, brow: 1.8, staff: '#70869a',
    top: (c, p) => { beard(c, p, '#dfe9ee', 19, 12); tash(c, '#f2f6f6'); furry(c, FROST); }, head: c => { shard(c, -5, -22, -.46, 18, 3.6); shard(c, 5, -22, .46, 16, 3.4); shard(c, 0, -21, 0, 31, 5, '#c8f2ff'); piece(c, 'M-7.6 -18 L-6 -26 L0 -22 L6 -26 L7.6 -18 Z', '#8296a8', { ow: 2.8, dx: 1.4, dy: 1.2, w: 1 }); }, more: { front: c => fur(c) }
  });
  /* The Queen of Winter: nobody has ever seen her smile */
  T.winterqueen = person({
    ...CREW, box: { x: -96, y: -166, w: 224, h: 194 }, kind: 'castF', aw: 7, sw: 10, hx: 2.6, rest: { an: [.45, 1.25, 1.6], af: [.9, .55, 3], lean: .01 }, skin: '#e2dae4', sleeve: '#3a78ba', fore: SNOW, glove: '#e2dae4', pants: '#1f4478', boot: '#1f4478',
    back: (c, p) => { cape(c, p, '#1f4478', { len: 52, w1: 20 }); },
    torso: (c, p) => { const w = p.sway * 2; piece(c, `M-10 -55 C-13 -44 -10 -37 -8.4 -31 C-13 -22 -17 -12 ${-20 + w} -4 Q${w} 3 ${21 + w} -4 C18 -13 14 -22 9.6 -31 C11 -38 14 -46 10 -55 C5 -58 -5 -58 -10 -55 Z`, '#3a78ba', { dx: 4.4, dy: 3, w: 1.6, in: g => { fill(g, `M-3 -56 L5 -56 L4 -31 L${9 + w} 2 L${-7 + w} 2 L-2 -31 Z`, '#cfe4f0'); line(g, `M-8 -24 L${-13 + w} -2 M11 -24 L${15 + w} -2`, dark(A.tone('#3a78ba'), .36), 1.8); } }); line(c, 'M-9.4 -31 Q1 -27 10.4 -31', INK, 6); line(c, 'M-9.4 -31 Q1 -27 10.4 -31', A.tone('#d6e2ea'), 3); disc(c, 1, -29, 3.6, 3.6, ICE, { ow: 2.6, dx: 1, dy: 1, l: .7, raw: true }); },
    front: c => { fur(c, -53, SNOW, 7); disc(c, 1.4, -48, 3.2, 3.2, ICE, { ow: 2.6, dx: 1, dy: 1, l: .7, raw: true }); },
    face: (c, p) => {
      wag(c, 'queenhair', p, -9, -8, 44, (q, v) => q.sway * 5 * v * v - 7 * v - q.wind * 9 * v * v, (g, q) => { const w = q.sway * 3; piece(g, `M-3 -17 C-16 -17 -20 -6 -19 6 C-19 18 ${-23 + w} 26 ${-26 + w} 36 L${-19 + w} 31 L${-17 + w} 40 L${-12 + w} 31 C-8 20 -5 8 -4 -4 Z`, '#eef3f6', { dx: 3, dy: 3, w: 1.6, in: z => line(z, `M-13 -10 C-15 4 -15 16 ${-20 + w} 30 M-8 -8 C-10 6 -10 18 ${-14 + w} 30`, dark(A.tone('#eef3f6'), .22), 1.7) }); });
      mug(c, p, { skin: '#e2dae4', eye: '#58b8ee', lit: 1, white: '#eef6fa', lash: 1, lips: '#8d4f74', brow: 1.5, browCol: '#9fb2c0', jaw: 0, ear: 0, gaunt: 1 });
      piece(c, 'M-15 4 C-18 -10 -12 -21 1 -21 C12 -21 18 -14 17 -5 C13 -11 8 -13 3 -13 C-3 -12 -8 -8 -9 -1 L-9 9 Z', '#eef3f6', { ow: 3.2, dx: 3, dy: 2.4, w: 1.5, in: g => line(g, 'M3 -20 C-6 -18 -12 -10 -12 2 M5 -20 C11 -18 14 -13 15 -8', dark(A.tone('#eef3f6'), .22), 1.5) });
      for (const [x, y, r, L] of [[-10.6, -15, -.66, 16], [-4.6, -18.6, -.34, 22], [10, -17.6, .36, 21], [15.2, -13, .72, 15], [2.6, -20, 0, 31]]) shard(c, x, y, r, L, 3.5, L > 30 ? '#d8f6ff' : '#9fe0f8'); line(c, 'M-14 -10 C-8 -17 8 -19.6 17 -11', INK, 7.4); line(c, 'M-14 -10 C-8 -17 8 -19.6 17 -11', A.tone('#d6e2ea'), 4.2); disc(c, 3, -16.4, 3, 3.4, '#4aa8e8', { ow: 2.4, dx: 1, dy: 1, l: .7, raw: true });
    },
    off: c => { rod(c, 0, 30, 0, -26, '#d6e2ea', 3, { ow: 3.4 }); for (let i = 0; i < 6; i++) at(c, 0, -36, i / 6 * TAU, g => { piece(g, 'M-2 -3 L-1.4 -15 L0 -20 L1.4 -15 L2 -3 Z', '#c8f2ff', { ow: 2.8, dx: .8, dy: 0, w: .8, raw: true }); line(g, 'M-4.6 -14 L0 -10 L4.6 -14', INK, 3.4); line(g, 'M-4.6 -14 L0 -10 L4.6 -14', '#d8f6ff', 1.7); }); disc(c, 0, -36, 4.4, 4.4, '#4aa8e8', { ow: 2.8, dx: 1.2, dy: 1.2, l: .7, raw: true }); },
    glow: (c, p, n, f) => { const a = f[6]; halo(c, f[4] + sin(a) * 38, f[5] + cos(a) * 38, 18 + p.fx * 32, ICE, .5 + p.fx * .45); if (!p.ko && !p.blink) halo(c, 9, -68, 8, ICE, .4); }
  });
  /* Ice lances fly from here, one after the other */
  T.icelancer = person({
    ...CREW, box: { x: -112, y: -160, w: 246, h: 188 }, kind: 'hurl', aw: 9, sw: 12, rest: { an: [.72, 1, 2.42], af: [.35, .8, 1.4], lean: .04 }, skin: ICEP, sleeve: '#35679c', fore: ICEP, glove: '#5f88a8', pants: '#2c4c74', boot: '#4f6a84', back: (c, p) => cape(c, p, '#2c5f9e', { len: 46 }),
    torso: (c, p) => { tunic(c, p, FROST, { skirt: '#2c5f9e', hem: SNOW, belt: '#2c3a4c' }); piece(c, 'M-13 -55 C-16 -45 -14 -36 1 -30.6 C15 -36 17 -45 13 -55 C6 -59 -6 -59 -13 -55 Z', ICEP, { ow: 3, dx: 4, dy: 3, w: 1.8, in: g => line(g, 'M1 -58 L1 -31', dark(ICEP, .4), 1.6) }); for (let i = 0; i < 3; i++) at(c, 1, -44, i / 3 * PI, g => { line(g, 'M0 -6.4 L0 6.4', INK, 3.6); line(g, 'M0 -6.4 L0 6.4', '#3f9fe0', 1.9); }); },
    cap: c => { pad(c, 0, 0, ICEP, 1.34, { trim: '#f2fbff', lames: 1 }); for (const [x, y, r, L] of [[-9, -8, -.8, 15], [-3, -12, -.28, 20], [4, -12, .22, 15]]) shard(c, x, y, r, L, 3.2); }, capF: c => pad(c, 0, 0, dark(ICEP, .18), 1.05),
    item: (c, p) => { if (p.gone > .5) return; shard(c, 0, 8, PI, 24, 3, '#8ad4f4'); shard(c, 0, -6, 0, 66, 4.6, '#bfeeff'); for (const [y, m] of [[-44, 1], [-36, -1]]) shard(c, m * 2, y, m * .7, 13, 2.4, '#9fe0f8'); slab(c, -3.6, -7, 7.2, 15, '#3b526c', 2, { ow: 3, dx: 1.6, dy: 0, w: 1 }); },
    face: (c, p) => {
      for (const [x, y, r, L] of [[-11, -14, -.9, 19], [-5, -19, -.46, 25], [3, -21, -.02, 29], [11, -18, .42, 22]]) shard(c, x, y, r, L, 3.8, L > 26 ? '#d8f6ff' : '#9fe0f8');
      piece(c, 'M-17 10 L-17.6 -8 C-16 -19 -8 -25 2 -25 C12 -25 19 -19 19.6 -8 L18.6 9 C15 15 12 17 9 19 C2 19 -10 18 -17 10 Z', ICEP, { dx: 5.4, dy: 4, w: 2.1 }); piece(c, 'M-9 -6.6 L6 -4 L19.4 -7.6 L18.8 -.6 L7 1.4 L-8 -.8 Z', '#0b1a2c', { ow: 2.6, s: 0, l: 0 }); glare(c, p, { x: 7, y: -2.8, gap: 5.6, w: 3, h: 1.5, slant: .7, far: .84, col: '#7fe2ff', core: '#ffffff', hole: false }); piece(c, 'M4 -26 L9.4 -25 L8.8 -3 L10 18 L5.4 18 L5.4 -3 Z', '#f2fbff', { ow: 2.8, dx: 1.6, dy: 1, w: 1.1 }); for (const [x, y] of [[13.4, 6], [13, 11], [0, 7], [0, 12]]) fill(c, oval(x, y, 1.2, 1.7), INK);
    }, gaze: gaze({ x: 7, y: -2.8, gap: 5.6, col: ICE, glow: 7, a: .6 })
  });

  /* ================ Ballista ================ */
  T.engineer = person({
    ...CREW, box: { x: -84, y: -124, w: 172, h: 148 }, kind: 'haul', own: 'crank', works: 1.5, rest: { an: [.5, .95, 1.6], af: [.6, .9, 1.6], lean: .1 }, skin: SKIN.tan, glove: '#5a3d2a', fore: null, pants: '#5f4e3e',
    brace: (c, far, L) => slab(c, -5.4, L * .62, 10.8, L * .36, far ? dark(LEATHER, .22) : LEATHER, 2, { ow: 3.2, dx: 2, dy: 1, w: 1.1 }),
    back: c => at(c, -13, -44, -.5, g => { for (const [x, L] of [[-3, 21], [3, 17]]) { slab(g, x - 2.6, -L, 5.2, 26, CREAM, 2.4, { ow: 3, dx: 1.6, dy: 0, w: 1 }); disc(g, x, -L, 2.6, 1.4, light(CREAM, .3), { ow: 2, s: 0, l: 0 }); } slab(g, -7, -8, 14, 24, LEATHER, 3, { ow: 3.4, dx: 3, dy: 1, w: 1.3 }); line(g, 'M-7 -3 L7 -3', A.tone(GOLD), 2.4); }),
    torso: (c, p) => { tunic(c, p, BLUE, { skirt: BLUE }); apron(c, p, '#8a5a36'); belt(c, -30, 12.6); at(c, -8, -24, .2, g => { rod(g, 0, 3, 0, -9, WOOD, 2.4, { ow: 2.6 }); slab(g, -5, -12, 10, 5.4, STEEL, 1, { ow: 2.6, dx: 1.4, dy: 1, w: .9 }); }); },
    cap: c => { tube(c, 'M-2 -3 L1 9', '#cdb98a', 11.4, { ow: 3.8 }); line(c, 'M-5.6 9 L6.4 7.6', INK, 6); line(c, 'M-5.6 9 L6.4 7.6', A.tone('#e0d0a6'), 3.6); },
    face: (c, p) => { piece(c, 'M-15 -4 L-17 8 L-10 10 L-6 -2 Z', '#7a4a26', { ow: 3, dx: 1.6, dy: 1.6, w: 1.1 }); mug(c, p, { skin: SKIN.tan, eye: '#5b7f98', brow: 1.7, browCol: '#6a3f20', browW: 3, jaw: .6, mouth: 'none' }); if (p.open > .45) piece(c, 'M4 8 L12 7.6 L11 13 L6 13.6 Z', '#2a0a0c', { ow: 2, s: 0, l: 0 }); piece(c, 'M8 5.6 C4 3 -1 4 -4 7 C-7 10 -11 9 -12 6 C-12 12 -6 15 -1 12.6 L8 9.4 L14 11.4 C18 12.4 21 10 21 6 C18 8 16 7.6 14 6 C12 4.4 10 4.4 8 5.6 Z', '#7a4a26', { ow: 2.8, dx: 1.6, dy: 1.6, w: 1.2 }); piece(c, 'M-16 -3 L-17 -13 L-9 -22 L4 -24 L14 -19 L18 -7 L8 -10 L-6 -9 Z', '#6b4529', { dx: 4, dy: 3, w: 1.7, in: g => line(g, 'M3 -24 L5 -10 M-11 -18 l4 5', dark(A.tone('#6b4529'), .4), 1.5) }); goggles(c, -12.6, '#9fe6ff'); at(c, -12, -3, 1.12, g => { rod(g, 0, 8, 0, -9, '#d8a23a', 2, { ow: 2.4 }); fill(g, 'M-1.4 -9 L1.4 -9 L0 -12.6 Z', INK); }); }
  });
  T.harpooner = person({
    ...CREW, box: { x: -96, y: -138, w: 208, h: 174 }, kind: 'swing', own: 'crank', works: 1.3, sweep: 20, smear: '#c9d6dc', aw: 9, rest: { an: [.3, .95, 2.3], af: [.5, .9, 1.5], lean: .07 }, skin: SKIN.fair, sleeve: '#35506e', fore: '#24384e', glove: '#3a2a20', pants: '#24384e', boot: '#3a2a20',
    back: c => { for (const [x, r, L] of [[-10, -.34, 64], [-16, -.56, 58]]) at(c, x, -34, r, g => { rod(g, 0, 22, 0, -L * .62, WOOD, 3, { ow: 3.2 }); piece(g, `M-3 ${-L * .6} L-9 ${-L * .56} L0 ${-L} L9 ${-L * .56} L3 ${-L * .6} Z`, STEEL, { ow: 3, dx: 2, dy: 0, w: 1.1 }); }); },
    torso: (c, p) => { const w = p.sway * 1.6; tunic(c, p, '#35506e', { skirt: '#35506e' }); piece(c, `M-13 -54 C-16 -42 -15 -24 ${-18 + w} -4 L${-4 + w} -2 L-2 -54 Z`, '#3f6088', { ow: 3.2, dx: 3, dy: 2, w: 1.4 }); piece(c, `M12 -54 C15 -42 15 -24 ${19 + w} -4 L${8 + w} -2 L6 -54 Z`, '#3f6088', { ow: 3.2, dx: 3, dy: 2, w: 1.4 }); for (const y of [-42, -33, -24]) dot(c, 2, y, 1.9, A.tone(GOLD)); for (let i = 0; i < 3; i++) { const d = `M${-13 + i * 1.6} ${-50 + i * 4.4} Q${-4 + i * 2} ${-34 + i * 5} ${14 + i} ${-29 + i * 5}`; line(c, d, INK, 6.4); line(c, d, A.tone('#d0b680'), 3.8); } belt(c, -24, 14); },
    cap: c => pad(c, 0, 0, '#3f6088', 1.02), item: c => { rod(c, 0, 12, 0, -22, WOOD, 3.6, { ow: 3.4 }); piece(c, 'M-1 -24 C6 -25 11 -29 16 -35 C23 -27 23 -14 17 -5 C12 -10 7 -13 -1 -13 Z', STEEL, { ow: 3.4, dx: 3, dy: 1.6, w: 1.4, in: g => line(g, 'M16.4 -32 C21 -25 21 -15 17 -9', '#eef4f6', 2) }); piece(c, 'M1 -24 L-9 -21 L-13 -16 L-8 -15 L1 -13 Z', DARKI, { ow: 3, dx: 1.4, dy: 1, w: 1 }); },
    face: (c, p) => { mug(c, p, { skin: '#d79c78', eye: '#7fb4cc', brow: 2, browCol: '#d8d2c2', browW: 3.4, mouth: 'none', jaw: 1, old: 1, ear: 0 }); beard(c, p, '#c9c4b6', 15, 14); if (p.open > .5) piece(c, 'M4 6.4 L12 6 L11 11.6 L6 12.4 Z', '#2a0a0c', { ow: 2, s: 0, l: 0 }); tash(c, '#dcd7ca'); piece(c, 'M-15 -6 C-15 -19 -7 -26 2 -26 C11 -26 17 -19 17 -8 Z', '#d99a2b', { dx: 4.6, dy: 3.4, w: 1.9, in: g => line(g, 'M2 -26 L4 -9 M-9 -22 L-7 -9', dark(A.tone('#d99a2b'), .28), 1.6) }); piece(c, 'M-33 5 C-28 -6 -18 -10 1 -10.6 C14 -10.6 22 -9 28 -4 C20 -4.6 12 -6.6 2 -6 C-10 -5 -18 0 -22 9 Z', '#e6ac3c', { ow: 3.6, dx: 2, dy: 2.6, w: 1.6 }); }
  });

  /* ================ Quake Hammer ================ */
  T.smith = person({
    ...CREW, box: { x: -108, y: -158, w: 228, h: 206 }, kind: 'slam', two: 12, hip: 27, sh: 52, sw: 15.4, al: [13.6, 13], aw: 11.4, lw: 9.6, hx: 5, hh: 69, hand: 5, rest: { an: [.5, .6, 2.2], af: [.6, .6, 2], lean: .1 }, skin: SKIN.brown, sleeve: SKIN.brown, pants: '#4a4250', boot: '#3a2a20', glove: '#4a3527',
    brace: (c, far, L) => { slab(c, -6.8, L * .5, 13.6, L * .44, far ? dark(LEATHER, .22) : LEATHER, 2, { ow: 3.4, dx: 2.4, dy: 1, w: 1.2 }); bolts(c, [[-3.4, L * .72], [3.4, L * .72]], GOLD, 1.3); },
    torso: (c, p) => { piece(c, 'M-15 -56 C-20 -45 -17 -32 -14 -24 L15 -24 C18 -32 21 -45 15 -56 C8 -61 -8 -61 -15 -56 Z', SKIN.brown, { dx: 5, dy: 3.4, w: 1.8 }); piece(c, `M-13 -27 L15 -27 L${17 + p.sway} -8 Q1 -3 ${-15 + p.sway} -8 Z`, '#4a4250', { ow: 3.2, dx: 3, dy: 2, w: 1.2 }); apron(c, p, '#7c4d2e', 11); belt(c, -30, 14.4); for (const [x, y] of [[-5, -40], [5, -38], [0, -14]]) { c.save(); c.globalAlpha = .4; fill(c, oval(x, y, 4, 2.6, .5), '#1a1013', true); c.restore(); } },
    cap: c => pad(c, 0, -1, STEEL, 1.3, { trim: GOLD, lames: 1 }), item: c => maul(c, { L: 42, w: 17, h: 17, stone: 1, col: '#8b949d', mark: (g, y) => { line(g, `M-11 ${y} L11 ${y}`, INK, 6.4); line(g, `M-11 ${y} L11 ${y}`, A.tone(GOLD), 3.6); } }),
    face: (c, p) => { mug(c, p, { skin: SKIN.brown, eye: '#d89a3a', brow: 2.2, browCol: '#1c120e', browW: 3.6, jaw: 1.4, mouth: 'none', scar: 'M-5 -3 L-1 8' }); beard(c, p, '#2a1c18', 14, 14); if (p.open > .5) piece(c, 'M4 6.4 L12 6 L11 11.6 L6 12.4 Z', '#4a0f0c', { ow: 2, s: 0, l: 0 }); tash(c, '#3a2822'); const w = p.sway * .1; for (const r of [-1.9, -2.3]) at(c, -13, -8, r + w, g => piece(g, 'M-2.6 1 L-3.4 -9 L0 -14 L3 -8 L2.4 1 Z', RED, { ow: 2.8, dx: 1.4, dy: 1, w: 1 })); line(c, 'M-15 -6.6 C-8 -12 8 -13.4 17 -8.6', INK, 8); line(c, 'M-15 -6.6 C-8 -12 8 -13.4 17 -8.6', A.tone(RED), 5); }
  });
  /* Nobody knows who he was. He hears nothing but the bell. */
  T.bellringer = person({
    ...CREW, box: { x: -128, y: -158, w: 262, h: 206 }, kind: 'swing', two: 15, sweep: 30, smear: '#b9a0e0', hip: 24, sh: 46, sw: 13, hx: 9, hh: 58, aw: 9.4, rest: { an: [.5, .6, 2.1], af: [.6, .6, 2], lean: .22 }, skin: '#b9b39c', sleeve: '#57427e', fore: '#3c2e5a', glove: '#b9b39c', claw: null, pants: '#3c2e5a', boot: '#2c2238', back: (c, p) => cape(c, p, '#3c2e5a', { y: -50, len: 44, w1: 18, tears: 5 }),
    torso: (c, p) => { const w = p.sway * 2; piece(c, `M-13 -50 C-20 -38 -18 -20 ${-20 + w} -4 Q${w} 3 ${21 + w} -4 C20 -20 20 -40 13 -50 C6 -55 -7 -56 -13 -50 Z`, '#57427e', { dx: 5, dy: 3.4, w: 1.8, in: g => line(g, `M-8 -24 L${-12 + w} 0 M11 -24 L${15 + w} 0`, dark(A.tone('#57427e'), .4), 2.2) }); line(c, `M-15 -26 Q1 -20 16 -26`, INK, 6); line(c, `M-15 -26 Q1 -20 16 -26`, A.tone('#c9b27a'), 3.4); chain(c, -11, -48, 1, -34, 5, '#b8a86a', 3); chain(c, 1, -34, 13, -48, 5, '#b8a86a', 3); skull(c, 1, -32, .56); },
    front: c => wool(c, [[-15, -49, 1.2], [-20, -42, 1]], '#57427e', 7), item: c => maul(c, { L: 50, w: 16, h: 15, col: '#8a5f3a', band: '#b8913f' }),
    face: (c, p) => { mug(c, p, { skin: '#b9b39c', eye: '#c9a0ff', lit: 1, white: '#2a2030', brow: 1.8, browCol: '#5a5248', gaunt: 1, old: 1, jaw: .1, ear: 0, scar: 'M10 -8 L13 6' }); hood(c, '#57427e', { shade: .55 }); line(c, 'M-7 12 L-9 -1 C-8 -8 -4 -12.6 3 -13 C8 -13.4 13 -11 16 -5', A.tone('#c9b27a'), 2); }, gaze: gaze({ x: 6.6, y: 0, gap: 4.4, col: '#b48cff', glow: 6, a: .45 })
  });

  /* ================ Dragon Furnace ================ */
  T.stoker = person({
    ...CREW, box: { x: -96, y: -126, w: 210, h: 172 }, kind: 'scoop', own: 'scoop', works: .85, two: 17, aw: 9.6, sw: 12.4, rest: { an: [.25, .9, 1.35], af: [.6, .6, 1.4], lean: .14 }, skin: SKIN.fair, sleeve: SKIN.fair, glove: '#4a3527', pants: '#4f4338', boot: '#3a2a20',
    brace: (c, far, L) => slab(c, -5.8, L * .5, 11.6, L * .46, far ? dark('#6b4529', .22) : '#6b4529', 2, { ow: 3.2, dx: 2, dy: 1, w: 1.1 }),
    torso: (c, p) => { piece(c, 'M-12 -55 C-16 -44 -14 -33 -12 -25 L13 -25 C15 -33 17 -44 12 -55 C6 -59 -6 -59 -12 -55 Z', SKIN.fair, { dx: 4.6, dy: 3, w: 1.6 }); piece(c, `M-12 -27 L13 -27 L${16 + p.sway} -8 Q1 -4 ${-14 + p.sway} -8 Z`, '#4f4338', { ow: 3.2, dx: 3, dy: 2, w: 1.2 }); apron(c, p, '#5f4a3c', 9.6); belt(c, -30, 13); },
    item: (c, p) => { rod(c, 0, 24, 0, -26, WOOD, 3.6, { ow: 3.4 }); tube(c, 'M-5 24 L5 24', WOOD, 3.6, { ow: 3.4 }); piece(c, 'M-9 -26 L9 -26 L10 -42 C8 -50 -8 -50 -10 -42 Z', PLATE, { ow: 3.6, dx: 3.4, dy: 2, w: 1.6, in: g => line(g, 'M0 -26 L0 -44', dark(A.tone(PLATE), .36), 1.7) }); if (p.gone < .5) { for (const [x, y, r] of [[-5, -38, 4.4], [4, -40, 5], [-1, -33, 4.6], [5, -32, 3.6]]) disc(c, x, y, r, r * .9, '#3a2c2c', { ow: 2.8, dx: 1.6, dy: 1.6, w: 1.1 }); for (const [x, y] of [[-4, -36], [3, -38], [1, -32]]) dot(c, x, y, 1.9, '#ff9a2c'); } },
    face: (c, p) => { mug(c, p, { skin: SKIN.fair, eye: '#6b8a4a', brow: 1.7, browCol: '#3a241a', browW: 3, jaw: .8, stubble: '#2a1c18' }); c.save(); c.globalAlpha = .5; fill(c, 'M-10 4 L-2 6 L-5 12 L-10 9 Z M9 -12 L15 -9 L14 -5 L9 -7 Z M8 11 L13 9 L11 14 Z', '#1a1013', true); c.restore(); const w = p.sway * .1; for (const r of [-1.7, -2.15]) at(c, -14, -8, r + w, g => piece(g, 'M-2.6 1 L-3.6 -10 L0 -15 L3 -9 L2.4 1 Z', RED, { ow: 2.8, dx: 1.4, dy: 1, w: 1 })); piece(c, 'M-16 -4 L-17 -13 L-8 -21 L4 -22 L14 -18 L18 -7 L8 -11 L-6 -10 Z', RED, { dx: 4, dy: 3, w: 1.6, in: g => { for (const [x, y] of [[-10, -12], [-2, -16], [7, -15], [13, -12]]) dot(g, x, y, 1.4, '#f0dcae'); } }); goggles(c, -12.4, '#ffb347'); },
    glow: (c, p, n) => { if (p.gone < .5) halo(c, n[4] + sin(n[6]) * 40, n[5] + cos(n[6]) * 40, 18, '#ff8a2c', .7); }
  });

  /* ================ Thornwood ================ */
  const MOSS = '#5f7f3a', BARK = '#77604a', SAP = '#b6f25a';
  const antler = (c, x, y, m, s = 1, col = '#b39a6c') => { c.save(); c.translate(x, y); c.scale(m * s, s); for (const d of ['M0 0 C6 -8 6 -16 14 -24 C15 -28 14 -33 15 -37', 'M6 -12 C12 -13 17 -14 22 -19', 'M11 -21 C6 -25 5 -30 6 -35']) tube(c, d, col, 3.8, { ow: 3.4 }); c.restore(); };
  T.druid = wizard({
    skin: SKIN.tan, col: MOSS, trim: '#a58a54', rune: '#40562a', hair: '#8a5f34', light: SAP, brow: 1.8, staff: '#6b4f36',
    top: (c, p) => { antler(c, -8, -19, -1, .94); antler(c, 9, -20, 1, .9); beard(c, p, '#8a5f34', 20, 12); tash(c, '#9a6c3e'); leaf(c, 2, 20, PI - .3, .56, '#7f9a3c'); hood(c, MOSS, { shade: .25 }); for (const [x, y, a, s] of [[-16, 8, -2.1, .7], [-19, -4, -1.6, .8], [-16, -15, -1.1, .84], [-8, -23, -.6, .84], [3, -26, 0, .8], [13, -20, .6, .74]]) leaf(c, x, y, a + p.sway * .04, s, (x & 1) ? '#7f9a3c' : '#5d7a30'); },
    head: c => { for (const [d, w] of [['M0 -18 C-10 -22 -12 -33 -6 -42', 4.4], ['M0 -18 C10 -22 12 -33 5 -43', 4.4]]) tube(c, d, '#6b4f36', w, { ow: 3.4 }); leaf(c, -8, -40, -.7, .7, '#7f9a3c'); leaf(c, 7, -41, .7, .7, '#5d7a30'); disc(c, 0, -32, 5.8, 5.8, SAP, { ow: 3, dx: 1.8, dy: 1.8, l: .8, raw: true }); fill(c, 'M-3 -35 L0 -36 L-1 -32 Z', '#ffffff', true); }, more: { front: c => { for (const [x, y, a] of [[-15, -50, -2.2], [-8, -46, -2.7], [0, -44, PI], [8, -46, 2.7], [15, -51, 2.2]]) leaf(c, x, y, a, .66, x % 2 ? '#7f9a3c' : '#5d7a30'); } }
  });
  /* A knight the forest has kept: bark for armour, a mask without a mouth */
  const briar = (c, x, y, r, L, w = 3) => spike(c, x, y, r, L, w, '#8a6a44');
  T.thornlord = person({
    ...CREW, box: { x: -102, y: -166, w: 226, h: 194 }, kind: 'castF', aw: 9.4, sw: 13, rest: { an: [.5, 1, 1.6], af: [.95, .5, 3], lean: .05 }, skin: BARK, sleeve: '#4f6a34', fore: BARK, glove: '#5d4a38', pants: '#3f4f2c', boot: BARK, back: (c, p) => cape(c, p, '#3f5a2c', { len: 50, w1: 18, tears: 5 }),
    torso: (c, p) => { tunic(c, p, MOSS, { skirt: '#4f6a34', belt: '#3a2c20' }); piece(c, 'M-14 -56 C-18 -45 -14 -33 -6 -30 L1 -36 L8 -30 C16 -34 19 -46 14 -56 C7 -60 -7 -60 -14 -56 Z', BARK, { ow: 3.4, dx: 4, dy: 3.4, w: 1.8, in: g => line(g, 'M-7 -56 L-8 -44 L-5 -34 M1 -58 L1 -38 M8 -56 L9 -44 L7 -34', dark(A.tone(BARK), .4), 1.8) }); disc(c, 1, -46, 4.4, 4.4, SAP, { ow: 3, dx: 1.4, dy: 1.4, l: .8, raw: true }); },
    cap: c => { pad(c, 0, 0, BARK, 1.3); for (const [x, y, r, L] of [[-10, -6, -1, 17], [-4, -12, -.4, 21], [4, -12, .2, 17]]) briar(c, x, y, r, L, 3.6); }, capF: c => { pad(c, 0, 0, dark(BARK, .2), 1.1); briar(c, 4, -10, .4, 15); },
    off: (c, p) => { const d = 'M0 30 L-2 14 L2 2 L-1 -10 L1 -22'; line(c, d, INK, 8.4); line(c, d, A.tone('#5d4a38'), 4.8); for (const [x, y, r] of [[-2, 18, -1.3], [2, 6, 1.3], [-1, -4, -1.3], [1, -14, 1.2]]) briar(c, x, y, r, 8, 2.2); for (const [d, m] of [['M0 -20 C-13 -24 -14 -38 -3 -43 C3 -45 7 -41 4 -37', 1], ['M0 -20 C12 -24 14 -34 8 -41', 1]]) tube(c, d, '#5f7f3a', 4.4 * m, { ow: 3.4 }); for (const [x, y, r] of [[-10, -30, -1.4], [-7, -40, -.7], [10, -29, 1.4]]) briar(c, x, y, r, 8, 2.2); disc(c, 0, -31, 5, 5, SAP, { ow: 3, dx: 1.6, dy: 1.6, l: .8, raw: true }); void p; },
    face: (c, p) => { for (const [x, y, r, L] of [[-13, -10, -1.1, 22], [-7, -16, -.6, 28], [1, -19, -.1, 31], [9, -17, .4, 26], [15, -11, .9, 20]]) briar(c, x, y, r + p.sway * .02, L, 4.2); piece(c, 'M-16 -4 C-16 -17 -8 -23 2 -23 C12 -23 19 -16 19 -5 L17 8 L10 19 L4 21 L-5 17 L-14 9 Z', BARK, { dx: 5, dy: 4.4, w: 2, in: g => line(g, 'M1 -23 L3 -12 L2 -4 M-9 -18 L-7 -9 M11 -19 L11 -10 M-9 8 L-5 15 M4 8 L4 20 M13 6 L9 17', dark(A.tone(BARK), .42), 1.8) }); fill(c, 'M-7 -6 L5 -2 L4 4 L-5 2 Z M19 -7 L9 -2 L9.6 4 L17 1 Z', '#10150a', true); glare(c, p, { x: 7, y: -1, gap: 6, w: 3.4, h: 2, slant: 1.2, col: SAP, core: '#f6ffd8', hole: false }); leaf(c, -15, 4, -2, .7, '#5d7a30'); leaf(c, -17, -6, -1.5, .7, '#7f9a3c'); },
    gaze: gaze({ x: 7, y: -1, gap: 6, col: SAP, glow: 8, a: .55 }), glow: (c, p, n, f) => { const a = f[6]; halo(c, f[4] + sin(a) * 34, f[5] + cos(a) * 34, 17 + p.fx * 30, SAP, .5 + p.fx * .45); }
  });
  /* She eats what she grows, and it shows */
  const toad = (c, x, y, r, s, col = '#a8402e') => at(c, x, y, r, g => { piece(g, 'M-3 3 C-4 -2 -3 -7 -2 -10 L3 -10 C4 -6 4 -2 3.4 3 Z', '#d8cba6', { ow: 2.8, dx: 1.4, dy: 0, w: 1 }); piece(g, 'M-10 -8 C-10 -17 -4 -21 .6 -21 C6 -21 11 -16 10.6 -8 C4 -5.6 -4 -5.6 -10 -8 Z', col, { ow: 3, dx: 2.4, dy: 2, w: 1.2, in: q => { for (const [X, Y, R] of [[-4, -13, 2], [3, -16, 2.2], [6, -10, 1.6]]) fill(q, oval(X, Y, R, R * .8), '#f0e2b8'); } }); }, s);
  T.sporewitch = wizard({
    skin: '#a9b08a', col: '#6a4a86', trim: '#8c9a4c', rune: '#3f2c54', hair: '#b9b9a4', light: '#d8f06a', old: 1, brow: 1.9, mouth: 'grin', staff: '#6b4f36',
    top: (c, p) => { const w = p.sway * 1.6; piece(c, `M-9 -8 C-18 0 -19 14 ${-22 + w} 27 L${-15 + w} 23 L${-13 + w} 31 L${-8 + w} 22 L-5 6 Z`, '#b9b9a4', { ow: 3.2, dx: 2.6, dy: 2, w: 1.3, in: g => line(g, `M-12 0 L${-16 + w} 22`, dark(A.tone('#b9b9a4'), .34), 1.6) }); piece(c, 'M9 1 C14 2 19 5 21 9 C17 10.4 11 9 8 6 Z', '#a9b08a', { ow: 2.6, dx: 1.2, dy: 1.2, w: 1 }); piece(c, 'M-33 -3 C-32 -24 -14 -39 3 -39 C20 -38 35 -25 35 -6 C24 -1 12 -5 1 -5.6 C-10 -5 -22 2 -33 -3 Z', '#a8402e', { dx: 6, dy: 5, w: 2.2, in: g => { for (const [x, y, r] of [[-20, -14, 4.4], [-7, -28, 5], [8, -19, 4], [20, -26, 3.6], [26, -12, 4]]) piece(g, oval(x, y, r, r * .78, -.2), '#f0e2b8', { ow: 2.4, dx: 1, dy: 1, w: .9 }); } }); line(c, 'M-26 -1.4 C-16 -2.6 -8 -5.4 2 -5.4 C12 -5 22 -2.4 30 -3.6', A.tone('#e8d6a8'), 2.4); },
    head: c => { toad(c, -4, -20, -.5, .74, '#a8402e'); toad(c, 5, -21, .44, .64, '#7a4a96'); toad(c, 0, -22, 0, 1.02, '#a8402e'); }, more: { front: c => { for (const [x, r, s] of [[-14, -.6, .58], [15, .6, .5]]) toad(c, x, -52, r, s, '#7a4a96'); } }
  });

  /* ================ Bone Crypt ================ */
  const SOUL = '#6ff0dc';
  T.gravekeeper = person({
    ...CREW, box: { x: -102, y: -176, w: 226, h: 206 }, kind: 'castF', hip: 28, sh: 55, hh: 74, al: [14, 13.6], aw: 7.6, sw: 11, rest: { an: [.3, .9, 2.9], af: [1.25, .5, 1.75], lean: .1, tilt: -.05 }, skin: '#b9b4a4', sleeve: '#3c4352', fore: '#2c3240', glove: '#2c3240', pants: '#2c3240', boot: '#2a2228', back: (c, p) => cape(c, p, '#2c3240', { y: -58, len: 54, w1: 18, tears: 4 }),
    torso: (c, p) => { const w = p.sway * 2; piece(c, `M-12 -60 C-17 -44 -16 -24 ${-19 + w} -5 Q${w} 2 ${20 + w} -5 C18 -24 17 -46 12 -60 C6 -63 -6 -63 -12 -60 Z`, '#3c4352', { dx: 5, dy: 3.4, w: 1.8, in: g => line(g, `M2 -60 L${2 + w * .6} 0 M-9 -28 L${-12 + w} 0 M12 -28 L${15 + w} 0`, dark(A.tone('#3c4352'), .44), 2) }); for (const y of [-50, -41, -32]) dot(c, 5, y, 1.9, A.tone('#b8a86a')); belt(c, -28, 13.4); for (const [x, r] of [[-9, .1], [-5, -.16]]) at(c, x, -22, r, g => { line(g, 'M0 0 L0 10', INK, 3.6); line(g, 'M0 0 L0 10 M0 7.6 L3.4 7.6 M0 10 L3.4 10', A.tone('#b8a86a'), 1.8); }); },
    front: c => { piece(c, 'M-15 -58 L-18 -67 L-7 -60 L2 -56 L10 -60 L19 -68 L16 -57 L2 -48 Z', '#4b5466', { ow: 3.2, dx: 2, dy: 2, w: 1.3 }); },
    item: c => { rod(c, 0, 34, 0, -40, WOOD, 3.6, { ow: 3.4 }); piece(c, 'M-10 -40 L10 -40 L11 -58 C8 -66 -8 -66 -11 -58 Z', PLATE, { ow: 3.6, dx: 3.4, dy: 2, w: 1.6, in: g => line(g, 'M0 -40 L0 -58', dark(A.tone(PLATE), .36), 1.7) }); },
    /* the lantern hangs from its stick, and there is somebody in it */
    off: (c, p) => { rod(c, 0, 10, 0, -22, '#54402f', 3.4, { ow: 3.2 }); loose(c, 'soullamp', p, { x: 0, y: -22, up: true, turn: q => q.sway * .16 - q.lag * .5 }, g => { chain(g, 0, 0, 0, 9, 2, '#8a9098'); piece(g, 'M-8 14 L0 7 L8 14 Z', '#4b5260', { ow: 3, dx: 1.4, dy: 1.2, w: 1 }); piece(g, 'M-7 14 L7 14 L6 30 L-6 30 Z', '#2aa79a', { ow: 3, s: 0, l: 0, raw: true, in: z => { fill(z, oval(0, 23, 5, 7), SOUL, true); fill(z, oval(0, 24, 2.6, 4), '#f0fffb', true); } }); line(g, 'M-7 14 L-6 30 M0 14 L0 30 M7 14 L6 30', INK, 1.6); slab(g, -8, 29, 16, 4.6, '#4b5260', 1.2, { ow: 3, dx: 1.4, dy: 1, w: 1 }); }); },
    face: (c, p) => { piece(c, 'M-12 -8 C-19 0 -18 12 -20 22 L-12 19 L-6 5 Z', '#8a8a86', { ow: 3, dx: 2, dy: 2, w: 1.2 }); mug(c, p, { skin: '#b9b4a4', eye: '#4fc4b4', lit: 1, white: '#1f2a2e', brow: 1.6, browCol: '#6a6a68', gaunt: 1, old: 1, jaw: -.1 }); piece(c, 'M-12 -12 L-11 -33 L13 -35 L16 -12 Z', '#3c4352', { dx: 4.6, dy: 3, w: 1.8, in: g => fill(g, 'M-14 -19 L18 -20 L18 -12 L-14 -12 Z', '#2aa79a') }); piece(c, 'M-27 -5 C-20 -12 -8 -14 2 -14 C14 -14 23 -12 30 -6 C20 -8 12 -9 2 -9 C-8 -9 -18 -8 -27 -5 Z', '#4b5466', { ow: 3.6, dx: 2, dy: 2.4, w: 1.5 }); },
    gaze: gaze({ x: 6.6, y: 0, gap: 4.4, col: SOUL, glow: 6, a: .4 }), glow: (c, p, n, f) => { const a = f[6], x = f[4] + sin(a) * 25, y = f[5] + cos(a) * 25; halo(c, x, y + 24, 26 + p.fx * 26, SOUL, .55 + p.fx * .4); }
  });

  /* ================ War Drums ================ */
  const beater = c => { rod(c, 0, 8, 0, -22, WOOD, 3.2, { ow: 3.2 }); disc(c, 0, -26, 6.4, 6.4, '#e2d3ac', { ow: 3.4, dx: 2, dy: 2, w: 1.4 }); line(c, 'M-5 -22 L5 -22', RED, 2.2); };
  T.drummer = person({
    ...CREW, box: { x: -92, y: -148, w: 198, h: 174 }, kind: 'drum', own: 'drum', aw: 9, sw: 12, rest: { an: [1.1, .8, 1.9], af: [1, .9, 1.8], lean: .08 }, skin: SKIN.fair, sleeve: BLUE, fore: LEATHER, glove: '#4a3527', pants: '#4e4034', back: (c, p) => cape(c, p, RED, { len: 40 }),
    torso: (c, p) => { tunic(c, p, BLUE, { stripe: CREAM, hem: GOLD }); line(c, 'M-12 -52 L13 -32', INK, 7); line(c, 'M-12 -52 L13 -32', A.tone(GOLD), 4); }, cap: c => pad(c, 0, 0, STEEL, 1.2, { trim: GOLD, lames: 1 }), item: beater, off: beater,
    face: (c, p) => { plumed(c, p, RED); coif(c); mug(c, p, { skin: SKIN.fair, eye: '#5b7f98', brow: 2, browCol: '#6b4426', jaw: .7, ear: 0, mouth: 'grim', stubble: '#4a3a32' }); cap(c, STEEL, GOLD); }
  });
  /* the horn lies at his mouth when the hand comes up, and hangs at his side when it does not */
  T.hornblower = person({
    ...CREW, box: { x: -92, y: -158, w: 222, h: 184 }, kind: 'horn', own: 'horn', aw: 8.6, sw: 11.6, rest: { an: [.5, 1.3, 1.5], af: [.3, .9, 1.2], lean: .03 }, skin: SKIN.brown, sleeve: CREAM, fore: LEATHER, glove: '#4a3527', pants: '#4e4034', back: (c, p) => cape(c, p, BLUE, { len: 44 }),
    torso: (c, p) => { tunic(c, p, RED, { hem: GOLD }); piece(c, STAR(1, -42, 1.9), GOLD, { ow: 2.8, dx: 1.2, dy: 1.2, w: 1 }); }, cap: c => pad(c, 0, 0, STEEL, 1.14, { trim: GOLD, lames: 1 }),
    item: c => { piece(c, 'M-3 12 C-7 -4 -6 -24 8 -38 C18 -47 31 -44 32 -35 C22 -32 10 -20 5 12 Z', '#e8d9b0', { ow: 3.8, dx: 4, dy: 2.4, w: 1.7, in: g => line(g, 'M1 8 C0 -8 4 -22 18 -34', dark(A.tone('#e8d9b0'), .26), 1.6) }); piece(c, 'M17 -42 C22 -48 32 -46 33 -38 C33 -33 28 -30 24 -32 C25 -37 22 -41 17 -42 Z', GOLD, { ow: 3.4, dx: 1.6, dy: 1.6, w: 1.2 }); fill(c, oval(27, -38, 3.4, 5.4, -.9), '#241413', true); for (const [a, b] of [['M-4.4 2 L5.4 1', 1], ['M-3.4 -15 L7.4 -12', 1]]) { line(c, a, INK, 6.6 * b, 'butt'); line(c, a, A.tone(GOLD), 3.8 * b, 'butt'); } },
    itemOver: true,
    face: (c, p) => { coif(c); mug(c, p, { skin: SKIN.brown, eye: '#c9a45a', brow: 1.7, browCol: '#241610', jaw: .6, ear: 0, mouth: 'grim' }); cap(c, STEEL, GOLD); for (const [x, y, r, m] of [[-14, -15, -.7, 1], [15, -16, .66, -1]]) at(c, x, y, r, g => piece(g, `M-4 2 C-5 -7 ${-3 + m * 3} -13 ${m * 7} -18 C${m * 8 + 2} -11 5 -4 4 2 Z`, '#e8d9b0', { ow: 3.2, dx: 1.6, dy: 1, w: 1.2 })); }
  });
  /* The banner of dawn: it has never touched the ground */
  T.bannerman = person({
    ...CREW, box: { x: -122, y: -232, w: 226, h: 256 }, kind: 'rally', own: 'rally', special: 'rally', aw: 9, sw: 12.4, rest: { an: [.3, .95, 1], af: [1.1, .5, 3.08], lean: .02 }, skin: SKIN.tan, sleeve: MAIL, fore: GOLD, glove: PLATE, pants: '#565e68', back: (c, p) => cape(c, p, '#d8cfae', { len: 46, lining: GOLD }),
    torso: (c, p) => { tunic(c, p, '#e0d8bc', { stripe: GOLD, under: MAIL, hem: GOLD }); piece(c, 'M-12 -54 C-15 -45 -13 -36 1 -31 C14 -36 16 -45 12 -54 C6 -58 -6 -58 -12 -54 Z', STEEL, { ow: 3, dx: 3.6, dy: 3, w: 1.7 }); disc(c, 1, -44, 5, 5, '#ffd24a', { ow: 3, dx: 1.6, dy: 1.6, w: 1.2 }); }, cap: c => pad(c, 0, 0, GOLD, 1.34, { trim: '#f6e8c0', lames: 1 }),
    off: (c, p) => {
      rod(c, 0, 34, 0, -84, '#8a5f3a', 4, { ow: 3.8 }); wag(c, 'dawnflag', p, 0, -80, 50, (q, v) => sin(q.w - v * 3) * (1 + 5 * v) * (.5 + q.wa) + 3 * v, g => { g.save(); g.translate(0, -80); piece(g, 'M0 -2 L-46 -4 L-38 11 L-48 27 L0 29 Z', '#f0c23c', { ow: 3.8, dx: 4, dy: 3.6, w: 2, in: z => { fill(z, 'M0 -4 L-9 -4 L-9 32 L0 32 Z', '#c23a2a'); for (let i = 0; i < 8; i++) at(z, -24, 12.6, i / 8 * TAU, y => fill(y, 'M-1.8 -6 L0 -12.6 L1.8 -6 Z', '#fff6d0')); disc(z, -24, 12.6, 5.6, 5.6, '#fff6d0', { ow: 2.4, dx: 1.4, dy: 1.4, w: 1 }); } }); g.restore(); }, 6, PI / 2); for (const [x, y, r, L] of [[-5, -86, -.8, 11], [0, -87, 0, 17], [5, -86, .8, 11]]) spike(c, x * .5, y, r, L, 3, GOLD); disc(c, 0, -85, 5, 5, '#ffd24a', { ow: 3.2, dx: 1.4, dy: 1.4, w: 1.1 });
    },
    face: (c, p) => { mug(c, p, { skin: SKIN.tan, eye: '#7f98a4', brow: 1.8, browCol: '#8a8478', jaw: .9, mouth: 'none', old: 1, ear: 0 }); beard(c, p, '#a59d8e', 10, 13); tash(c, '#b9b2a2'); cap(c, '#e2c05a', '#f6e8c0', { cheek: 0 }); for (const [x, y, r, L] of [[-12, -19, -.8, 13], [-5, -24, -.36, 17], [4, -26, .06, 19], [13, -21, .56, 14]]) spike(c, x, y, r, L, 3.2, '#e2c05a'); },
    glow: (c, p, n, f) => { const a = f[6]; if (p.fx > .05) halo(c, f[4] + sin(a) * 96, f[5] + cos(a) * 96, 60 * p.fx, '#ffe08a', .7 * p.fx); }
  });

  /* ================ The captain of the militia ================ */
  T.captain = person({
    ...FOOT, box: { x: -84, y: -130, w: 184, h: 160 }, sweep: 38, sw: 12.4, aw: 8.6, rest: { an: [.3, .95, 1.5], af: [.5, 1.05, 2.3], lean: .03 }, skin: SKIN.fair, sleeve: MAIL, fore: STEEL, glove: '#5a3d2a', pants: '#4e4034', shin: STEEL, boot: '#4a382c', back: (c, p) => cape(c, p, RED, { len: 44 }),
    torso: (c, p) => { tunic(c, p, BLUE, { under: MAIL, hem: GOLD }); piece(c, 'M-12 -54 C-15 -45 -13 -36 1 -31 C14 -36 16 -45 12 -54 C6 -58 -6 -58 -12 -54 Z', STEEL, { ow: 3, dx: 3.6, dy: 3, w: 1.7 }); line(c, 'M-12 -54 L14 -31', INK, 8.4); line(c, 'M-12 -54 L14 -31', A.tone(RED), 5.2); piece(c, STAR(1, -43, 1.5), GOLD, { ow: 2.8, dx: 1, dy: 1, w: .9 }); }, cap: c => pad(c, 0, 0, STEEL, 1.42, { trim: GOLD, lames: 1 }), off: c => sword(c, { len: 38, w: 5.2 }),
    shield: c => { piece(c, oval(1, 1, 17, 18), BLUE, { ow: 3.8, dx: 5, dy: 5, w: 2 }); line(c, oval(1, 1, 14.4, 15.4), A.tone(GOLD), 3.6); piece(c, STAR(1, 1, 2.2), GOLD, { ow: 2.8, dx: 1.4, dy: 1.4, w: 1 }); bolts(c, [[-11, -8], [13, -8], [-9, 12], [11, 12]], '#f6e8c0', 1.5); },
    face: (c, p) => { plumed(c, p, RED); coif(c); mug(c, p, { skin: SKIN.fair, eye: '#5b7f98', brow: 2, browCol: '#8a8478', jaw: 1, ear: 0, mouth: 'none', scar: 'M11 -7 L14 6' }); tash(c, '#a8a296'); if (p.open > .5) piece(c, 'M4 7 L12 6.6 L11 12 L6 12.6 Z', '#2a0a0c', { ow: 2, s: 0, l: 0 }); cap(c, STEEL, GOLD, { cheek: 1 }); }
  });

  /* ================ The bones from the crypt ================
     They were the king's soldiers once, and they have not forgotten it: what is left of their coats is still blue. */
  const RAG = '#2f66a8', BONE = '#d8cda8', lit = D.deadGaze(SOUL);
  const bones = o => person({ ...D.SKEL, box: { x: -88, y: -134, w: 198, h: 168 }, kind: 'swing', step: 32, stride: 15, lift: 9, swag: 1.2, sweep: 34, smear: '#c4f5ec', rest: { an: [.45, .8, 2.2], af: [.75, .95, PI], lean: .12, tilt: -.06 }, gaze: lit, offFront: true, glow: (c, p) => { if (!p.ko && p.fx > .1) halo(c, 4, -44, 24, SOUL, p.fx * .5); }, ...o });
  T.bones1 = bones({
    back: (c, p) => rags(c, p, -13, 4, -54, 34, RAG, { n: 4, amp: 6, back: 9, seed: 31 }), torso: (c, p) => D.ribcage(c, p, { rag: RAG, broken: true, seed: 33 }), face: (c, p) => { D.deadFace(c, p, { eye: SOUL }); line(c, 'M-14 -9 C-8 -15 8 -17 17 -10', INK, 7); line(c, 'M-14 -9 C-8 -15 8 -17 17 -10', A.tone(RAG), 4); }, item: c => G.oldSword(c, { len: 38, w: 3.8 }), offFront: false
  });
  T.bones2 = bones({
    back: (c, p) => rags(c, p, -14, 5, -55, 38, RAG, { n: 4, amp: 6, back: 10, seed: 35 }), torso: (c, p) => { D.ribcage(c, p, { rag: RAG, seed: 37 }); line(c, 'M-11 -54 L10 -33', INK, 7); line(c, 'M-11 -54 L10 -33', A.tone(LEATHER), 4); }, cap: c => pad(c, 0, 0, STEEL, 1.1, { lames: 1 }),
    face: (c, p) => { D.deadFace(c, p, { eye: SOUL }); cap(c, '#8f99a3', '#b8a86a'); }, item: c => sword(c, { len: 36, w: 4.4, steel: '#b9c2c6', guard: '#9a7f45' }),
    off: c => at(c, 3, 0, 0, g => { piece(g, oval(1, 0, 17, 18), RAG, { ow: 3.8, dx: 5, dy: 5, w: 2, in: q => { fill(q, 'M1 -20 L1 0 L-18 0 L-18 -20 Z M1 20 L1 0 L20 0 L20 20 Z', '#cfd6d8'); } }); line(g, oval(1, 0, 15, 16), A.tone('#8f99a3'), 3.4); disc(g, 1, 0, 5, 5, '#b8a86a', { ow: 3, dx: 1.6, dy: 1.6, w: 1.2 }); line(g, 'M13 -11 L7 -6 L10 -2', INK, 1.8); })
  });
  T.bones3 = bones({
    sw: 12, sleeve: BONE, fore: STEEL, glove: PLATE, shin: STEEL, back: (c, p) => cape(c, p, RAG, { y: -57, len: 48, tears: 4, w1: 17 }),
    torso: (c, p) => { D.ribcage(c, p, { rag: RAG, seed: 39, long: 22 }); piece(c, 'M-13 -58 C-17 -48 -15 -39 -7 -36 L1 -41 L9 -36 C16 -40 18 -49 13 -58 C6 -62 -6 -62 -13 -58 Z', STEEL, { ow: 3.4, dx: 4, dy: 3.4, w: 1.8 }); line(c, 'M-13 -45 C-9 -38 -5 -37 1 -41 C6 -37 11 -38 15 -45', A.tone(GOLD), 2.6); disc(c, 1, -49, 3.8, 3.8, SOUL, { ow: 2.8, dx: 1.2, dy: 1.2, l: .8, raw: true }); }, cap: c => pad(c, 0, 0, STEEL, 1.42, { trim: GOLD, lames: 1 }), capF: c => pad(c, 0, 0, dark(STEEL, .18), 1.1),
    face: (c, p) => { plumed(c, p, RAG); D.deadFace(c, p, { eye: SOUL }); cap(c, STEEL, GOLD); }, item: c => sword(c, { len: 40, w: 5.2 }), off: c => at(c, 3, 1, 0, g => { g.scale(1.1, 1.1); piece(g, HEATER, RAG, { dx: 5, dy: 4, w: 1.8 }); skull(g, 1, -2, .92); frame(g, HEATER, GOLD, 4); })
  });
  /* The first king of the valley. Death is a long time to be angry. */
  T.bonelord = person({
    ...D.SKEL, unit: .62, box: { x: -124, y: -176, w: 272, h: 214 }, kind: 'slam', own: 'swing', two: 15, step: 36, stride: 16, lift: 9, bounce: 4, hip: 31, sh: 62, sw: 15, al: [16.4, 16], aw: 6.6, lw: 7, gap: 7.4, hx: 8, hh: 79, hs: 1.02, hand: 5.4, hw: 5.6, sweep: 52, smear: '#a8f5e6', rest: { an: [.5, .55, 1.95], af: [.6, .6, 2], lean: .12, tilt: -.04 }, skin: BONE, sleeve: BONE, fore: STEEL, glove: PLATE, shin: STEEL, gaze: D.deadGaze(SOUL),
    back: (c, p) => cape(c, p, '#244f86', { y: -64, len: 60, w0: 13, w1: 23, fly: 18, tears: 5 }),
    torso: (c, p) => { c.save(); c.translate(0, -2); c.scale(1.16, 1.08); D.ribcage(c, p, { rag: RAG, seed: 41, long: 24, buckle: GOLD }); c.restore(); piece(c, 'M-17 -64 C-22 -52 -19 -43 -9 -40 L1 -46 L11 -40 C20 -44 23 -54 17 -64 C8 -69 -8 -69 -17 -64 Z', STEEL, { ow: 3.6, dx: 5, dy: 4, w: 2 }); line(c, 'M-17 -49 C-12 -42 -6 -41 1 -46 C8 -41 14 -42 19 -49', A.tone(GOLD), 3); disc(c, 1, -54, 5, 5, SOUL, { ow: 3, dx: 1.6, dy: 1.6, l: .8, raw: true }); },
    front: c => pelt(c, [[-19, -62], [-9, -58], [2, -57], [13, -59], [21, -65]], 8, '#d9dfe0', { n: 7, side: 1, lay: 0, body: 6, seed: 9 }), cap: c => pad(c, -1, -1, STEEL, 1.8, { trim: GOLD, lames: 1, spikes: [[-9, -9, -.7, 16], [2, -12, .1, 18]] }), capF: c => pad(c, 0, 0, dark(STEEL, .18), 1.4, { spikes: [[2, -10, .3, 14]] }),
    face: (c, p) => {
      for (const [x, y, h, ph] of [[-9, -18, 17, .1], [1, -21, 24, .43], [11, -18, 18, .77]]) blaze(c, p, x, y, h, { ph, cols: ['#1f8f86', SOUL, '#f0fffb'], lean: q => -q.sway * 3 }); D.deadFace(c, p, { eye: SOUL });
      piece(c, 'M-15 -8 L-17 -24 L-9 -16 L-5 -29 L2 -18 L9 -30 L13 -17 L21 -24 L18 -8 C8 -13 -6 -13 -15 -8 Z', GOLD, { ow: 3.6, dx: 3.4, dy: 2.6, w: 1.6 }); for (const [x, y, q] of [[-8, -13, '#c23a2a'], [2, -15, '#3f8fd8'], [12, -13, '#c23a2a']]) disc(c, x, y, 2.3, 2.3, q, { ow: 2.2, dx: .8, dy: .8, w: .7 });
    },
    item: c => { rod(c, 0, 22, 0, -5, '#244f86', 4.6); disc(c, 0, 24, 4.4, 4.4, GOLD, { ow: 3.2, dx: 1.4, dy: 1.4, w: 1 }); piece(c, 'M-7.6 -8 L-8.4 -56 L-4 -60 L0 -74 L4 -60 L8.4 -56 L7.6 -8 Z', '#c4d2d6', { dx: 5.8, dy: 0, w: 1.8, s: .24 }); line(c, 'M0 -14 L0 -56', A.tone('#2aa79a'), 3.4); line(c, 'M0 -16 L0 -54', SOUL, 1.5); piece(c, 'M-19 -15 C-8 -10.6 8 -10.6 19 -15 L17 -5.6 C8 -4 -8 -4 -17 -5.6 Z', GOLD, { ow: 3.6, dx: 2, dy: 2, w: 1.4 }); skull(c, 0, -9, .58); },
    glow: (c, p) => { if (!p.ko) halo(c, 8, -80, 30 + p.fx * 20, SOUL, .34 + p.fx * .4); }
  });

  /* ================ Griffin Roost ================
     Wings in two joints, each of them painted once: the arm with the small feathers, the hand with the long ones. The hand is always a little behind, so the wing rolls down from the shoulder like a wave.
     Fallen from above, the bird folds them along its back. */
    const quill = (c, x, y, r, L, w, o) => at(c, x, y, r, g => piece(g, `M3 ${-w * .5} C${-L * .3} ${-w} ${-L * .8} ${-w * .96} ${-L} ${w * .2} C${-L * .86} ${w} ${-L * .3} ${w} 3 ${w * .5} Z`, o.col, { ow: 3, dx: 0, dy: w * .4, w: 1, in: q => { fill(q, `M${-L * .6} ${-w * 1.4} L${-L - 4} ${-w * 1.4} L${-L - 4} ${w * 1.4} L${-L * .72} ${w * 1.4} Z`, o.tip); line(q, `M0 0 L${-L * .86} ${w * .1}`, dark(A.tone(o.col), .3), 1); } }));
  const upperWing = (c, o) => {
    for (let i = 4; i >= 0; i--) quill(c, 4 - i * 8.4, 1, -1.62 + i * .17, 27 + i * 1.2, 5.6, o);
    piece(c, 'M9 -3 C10 5 8 11 3 14 C0 11 -2 11 -5 15 C-8 11 -10 11 -13 15 C-16 11 -18 11 -21 14 C-24 10 -27 10 -31 12 C-36 7 -38 -1 -37 -8 Z', o.cov, { ow: 3, dx: 2, dy: 3, w: 1.5, in: g => { for (const x of [-26, -15, -4]) line(g, `M${x} 2 Q${x + 3} 6 ${x + 6} 2`, dark(A.tone(o.cov), .3), 1.4); } });
    tube(c, 'M7 -3 C-6 -10 -22 -12 -37 -8', o.edge, 9.4, { ow: 3.8 });
  };
  const outerWing = (c, o) => {
    [[-1.14, 27], [-.92, 33], [-.7, 38], [-.48, 43], [-.27, 47], [-.07, 48], [.12, 44]].forEach(([r, L], i) => quill(c, -3, i * -.5, r, L, 5.4, o));
    piece(c, 'M5 -5 C-4 -10 -14 -9 -21 -3 C-17 0 -17 3 -18 7 C-13 6 -11 9 -11 13 C-6 10 -3 11 0 14 C5 9 7 2 5 -5 Z', o.cov, { ow: 3, dx: 1.6, dy: 2.4, w: 1.3 }); tube(c, 'M5 -3 C-3 -7 -11 -7 -19 -3', o.edge, 7, { ow: 3.4 });
  };
  /* near: the one on our side. Level with us it points towards us and looks shorter. */
  const wing = (g, S, o, p, near) => {
    const f = p.fold || 0, u = clamp((p.flap + 1.12) / 2.24, -.1, 1.1), a = lerp(lerp(-.66, 1.3, u), .5, f), b = lerp((p.flap - p.tip) * .78 - .1, -.62, f), L = lerp(lerp(.86, 1, Math.min(1, abs(u - .5) * 2.2)), .82, f), w = near ? o.near : o.far, s = o.span || 1;
    at(g, near ? 7 : 14, near ? -12 : -16, a, q => { q.scale(L * s, s); q.save(); q.translate(-35, -6); q.rotate(b); part(q, S, near ? 'handN' : 'handF', NIL, z => outerWing(z, w)); q.restore(); part(q, S, near ? 'wingN' : 'wingF', NIL, z => upperWing(z, w)); });
  };
  const plumage = (col, tip, cov, edge) => ({ near: { col, tip, cov, edge }, far: { col: dark(col, .24), tip: dark(tip, .24), cov: dark(cov, .24), edge: dark(edge, .24) } });
  const YEL = '#e8a62c', CLAW = '#3a2c28';
  const foot = (c, far) => { const y = far ? dark(YEL, .22) : YEL; for (const [r, L] of [[.9, 9], [-.02, 12], [-.62, 12.6]]) at(c, 0, 2, r, g => { piece(g, `M-2 ${L - 1} C-2.4 ${L + 4} .4 ${L + 8} 3.4 ${L + 9} C3.4 ${L + 4} 3 ${L + 1} 2.2 ${L - 1} Z`, CLAW, { ow: 2.4, dx: .8, dy: 0, w: .8 }); tube(g, `M0 0 L0 ${L}`, y, 4.6, { ow: 3.2 }); }); disc(c, 0, 1, 4.6, 4.4, y, { ow: 3, dx: 1.4, dy: 1.4, w: 1.1 }); };
  /* An eye that misses nothing, seen from the side */
  const hawkeye = (c, p, x, y, col = '#ffb02a') => { fill(c, oval(x, y + .4, 5, 4.4, .2), '#1d1210', true); if (p.ko || p.blink) { line(c, `M${x - 3.6} ${y} Q${x} ${y + 2.6} ${x + 3.8} ${y + .6}`, '#c9b48a', 1.6); return; } fill(c, oval(x + .4, y + .5, 3.4, 3, .2), col, true); fill(c, oval(x + 1.2, y + .6, 1.5, 1.9), '#120a0a', true); fill(c, oval(x + .2, y - .5, .9, .8), '#ffffff', true); };

  /* o: fur, wings, head, gear (what it wears), rider, crown */
  const griffin = o => {
    const H = o.head, me = flyer({
      wings: true, bob: 7, low: 16, unit: o.unit, box: { x: -132, y: -168 - (o.rider ? 14 : 0), w: 262, h: 206 + (o.rider ? 14 : 0) },
      mates: p => { p.fold = p.anim === 'special' ? seg(p.k, .1, .36) * (1 - seg(p.k, .72, .96)) : 0; if (o.rider) { p.mate = R.pose(p.ko ? 'hurt' : p.anim === 'attack' || p.anim === 'special' ? 'attack' : 'idle', p.anim === 'special' ? .47 : p.k, o.rider); p.mate.sway = p.sway; } },
      draw(c, p) {
        const f = p.fold || 0, grab = max(p.fx, f); at(c, p.x || 0, -38 + p.y, p.lean * .7 + p.tilt, g => {
          wing(g, me, o, p, false); g.scale(p.sx, p.sy);
          wag(g, 'griffintail' + o.name, p, -30, -3, 50, (q, v) => q.sway * 9 * v * v + sin(q.w - v * 3) * 3.4 * v, h => { tube(h, 'M-28 -4 C-42 0 -52 -8 -66 -6', o.fur, 6.4, { ow: 4 }); piece(h, 'M-60 -10 C-70 -18 -82 -14 -86 -6 C-80 -5 -78 -2 -80 3 C-72 5 -64 2 -60 -2 Z', o.tuft, { ow: 3.4, dx: 2.4, dy: 2.4, w: 1.3 }); });
          const hind = (x, y, d) => at(g, x, y, lerp(.62, 1.12, f) + p.sway * .1 + d * .2, h => { part(h, me, 'hock' + d, NIL, q => { const z = d ? dark(o.fur, .22) : o.fur; tube(q, 'M0 8 C-2 16 3 20 2 27', z, 7.4, { ow: 4 }); piece(q, 'M-3 25 C-4 31 1 33 6 33 C12 33 14 30 11 27 L5 23 Z', z, { ow: 3.4, dx: 2, dy: 2, w: 1.2, in: u => line(u, 'M5 33 L5 29 M9 32.6 L8.4 28.6', INK, 1.5) }); piece(q, 'M-9 -6 C-13 4 -8 14 0 15 C8 14 11 4 8 -6 C4 -12 -5 -12 -9 -6 Z', z, { ow: 3.8, dx: 3.4, dy: 3, w: 1.6 }); }); });
          const fore = (x, y, d) => at(g, x, y, lerp(.5, -.86, grab) + p.sway * .07 + d * .16, h => { at(h, 0, 13, lerp(-.5, .42, grab), q => { part(q, me, 'shank' + d, NIL, z => tube(z, 'M0 0 L1 11', d ? dark(YEL, .22) : YEL, 5.4, { ow: 3.8 })); at(q, 1, 12, lerp(.1, -.5, grab), z => part(z, null, 'griffinfoot' + d, NIL, u => foot(u, d)), lerp(.86, 1.06, grab)); }); part(h, me, 'thigh' + d, NIL, q => piece(q, 'M-8 -8 C-10 2 -6 9 -4 15 L-1 12 L1 16 L4 12 C8 6 9 -3 7 -9 C3 -13 -5 -13 -8 -8 Z', d ? dark(H, .24) : H, { ow: 3.6, dx: 3, dy: 2.4, w: 1.5 })); });
          hind(-20, 4, 1); fore(20, 5, 1);
          part(g, me, 'body', NIL, q => { piece(q, 'M-34 -5 C-34 -18 -20 -21 -4 -19 C10 -18 22 -24 31 -16 C36 -6 32 9 21 14 C8 16 -4 10 -14 12 C-26 13 -34 6 -34 -5 Z', o.fur, { dx: 5, dy: 5, w: 2, in: z => { fill(z, 'M-20 14 C-10 8 2 10 12 16 L12 20 L-20 20 Z', light(A.tone(o.fur), .22), true); } }); if (o.gear) o.gear(q); });
          hind(-25, 5, 0);
          part(g, me, 'mane', NIL, q => { piece(q, 'M2 -18 C8 -30 20 -40 34 -42 L44 -28 C40 -18 38 -4 30 9 L26 5 L24 13 L18 6 L14 13 L10 4 L5 8 L5 -2 L-1 0 L2 -9 L-4 -9 Z', H, { dx: 5, dy: 4.4, w: 2, in: z => { for (const d of ['M12 -22 l4 6 l4 -5', 'M8 -10 l4 6 l4 -5', 'M20 -12 l4 6 l4 -5', 'M24 -28 l4 6 l4 -5']) line(z, d, dark(A.tone(H), .26), 1.7); } }); if (o.collar) o.collar(q); }); fore(24, 7, 0);
          at(g, 37, -35, p.tilt * .5 - p.open * .1 + p.sway * .03 - f * .3, q => part(q, me, 'head', p, (q, p) => {
            at(q, 9, 5, max(0, p.open - .1) * .62, z => piece(z, 'M-2 -2 L12 0 C17 1 18 3 16 5 C9 8 2 7 -4 4 Z', dark(YEL, .16), { ow: 3, dx: 1.6, dy: 1.4, w: 1.1 })); for (const [x, y, r, L] of [[-9, -8, -1, 19], [-4, -12, -.66, 22]]) at(q, x, y, r + p.sway * .03, z => piece(z, `M-4.4 3 C-5 -6 -2 ${-L * .8} 2 ${-L} C5 ${-L * .6} 5 -5 4.4 3 Z`, x < -6 ? o.tuft : H, { ow: 3.2, dx: 2, dy: 1, w: 1.2 }));
            piece(q, 'M-15 7 C-17 -6 -9 -16 3 -16 C12 -16 17 -10 18 -3 C16 2 13 6 7 9 L2 15 L-2 10 L-7 15 L-9 10 L-15 13 Z', H, { dx: 4, dy: 3.6, w: 1.8 }); piece(q, 'M11 -9 C20 -13 31 -7 32 3 C32 7 31 10 29 13 C27 8 22 5 12 6 C9 2 8 -5 11 -9 Z', YEL, { ow: 3.6, dx: 3, dy: 2.6, w: 1.5, in: z => fill(z, 'M9 -12 L17 -12 L15 8 L9 8 Z', '#f6cf6a') }); fill(q, oval(18.6, -3.4, 1.6, 1.1, .3), INK, true); hawkeye(q, p, 5, -3.4, o.eye); line(q, 'M-2 -9.6 C3 -9.4 8 -7.6 12 -4.4', INK, 3.4); if (o.crest) o.crest(q, p);
          }));
          if (o.saddle) part(g, me, 'saddle', NIL, o.saddle);
          if (o.rider && !p.fall) { g.save(); g.translate(-4, -18); g.scale(.86, .86); o.rider.draw(g, p.mate); g.restore(); part(g, me, 'boot', NIL, q => { R.limb(q, -4, -18, 5, -8, 0, 5, 8.4, '#4c5a70'); piece(q, 'M-5 3 L5 3 L12 8 L12 11 L-6 11 Z', STEEL, { ow: 3.2, dx: 1.6, dy: 1.4, w: 1.2 }); line(q, 'M-8 12 L14 12', INK, 4.4); line(q, 'M-7 12 L13 12', A.tone(GOLD), 2); }); }
          g.scale(1 / p.sx, 1 / p.sy); wing(g, me, o, p, true);
        });
      },
      glow(c, p) { if (!p.ko) at(c, p.x || 0, -38 + p.y, p.lean * .7 + p.tilt, g => { halo(g, 43, -38, 8, o.eye || '#ffb02a', .4); if (o.glow) o.glow(g, p); }); }
    }); return me;
  };
  const strap = (c, d, col = LEATHER, w = 4.4) => { line(c, d, INK, w + 3.4); line(c, d, A.tone(col), w); };
  T.griffin1 = griffin({ name: '1', fur: '#b98a52', tuft: '#6b4630', head: '#e4d6b4', ...plumage('#94683f', '#5a3b28', '#b98a52', '#cfa468') });
  T.griffin2 = griffin({ name: '2', fur: '#b07f45', tuft: '#4f4038', head: '#f2ecdc', ...plumage('#6f6258', '#3c3634', '#93857a', '#c9bda8'), gear: c => { strap(c, 'M-12 -20 C-8 -6 -8 6 -12 14', BLUE); strap(c, 'M-34 -8 C-22 -12 -8 -12 6 -14', BLUE, 3.6); disc(c, -9, -4, 3.8, 3.8, GOLD, { ow: 2.8, dx: 1.2, dy: 1.2, w: 1 }); }, collar: c => { strap(c, 'M6 -12 C16 -4 26 -4 35 -12', BLUE, 5); disc(c, 24, -6, 4.6, 4.6, GOLD, { ow: 3, dx: 1.4, dy: 1.4, w: 1.1 }); } });
  const plate = (c, d, o = {}) => { piece(c, d, STEEL, { ow: 3.6, dx: 3.4, dy: 3, w: 1.7, ...o }); };
  T.griffin3 = griffin({
    name: '3', fur: '#e8d8b0', tuft: '#d8a23a', head: '#fbf6ea', ...plumage('#f0e8d6', '#d8982e', '#fbf6ea', '#e0bf72'),
    gear: c => { piece(c, 'M-24 -20 C-14 -23 2 -22 10 -20 L9 -4 L4 7 L-2 -1 L-8 8 L-14 -1 L-20 6 Z', BLUE, { ow: 3.4, dx: 3, dy: 3, w: 1.5, in: g => line(g, 'M-24 -4 L-20 3 L-14 -4 L-8 5 L-2 -4 L4 4 L9 -6', A.tone(GOLD), 3) }); }, collar: c => { plate(c, 'M4 -16 C14 -8 28 -8 38 -18 C40 -6 34 6 25 12 C14 8 5 -2 4 -16 Z'); line(c, 'M5 -13 C14 -5 28 -5 38 -15', A.tone(GOLD), 3); piece(c, STAR(22, -1, 1.5), GOLD, { ow: 2.8, dx: 1, dy: 1, w: .9 }); },
    crest: c => { piece(c, 'M-14 -1 C-15 -11 -8 -18 3 -18 C12 -18 18 -12 19 -6 L12 -8 C6 -11 -2 -10 -6 -4 L-7 5 Z', STEEL, { ow: 3.4, dx: 3, dy: 2.4, w: 1.6 }); line(c, 'M-7 4 L-6 -4 C-2 -10 6 -11 12 -8', A.tone(GOLD), 2.4); }
  });
  /* Riders of the storm */
  const LANCER = person({
    tag: 'griffinrider', adult: true, seated: true, hip: 10, sh: 36, sw: 11, al: [12.4, 12], aw: 8.2, lw: 8, hx: 3, hh: 52, hs: .74, hand: 4.6, kind: 'thrust', rest: { an: [.6, .9, 1.62], af: [1, .8, 1.5], lean: .1 }, skin: SKIN.fair, sleeve: DARKI, fore: STEEL, glove: PLATE, pants: '#4c5a70', boot: STEEL, box: null,
    back: (c, p) => cape(c, p, BLUE, { y: -37, len: 36, w0: 8, w1: 14 }), torso: c => { piece(c, 'M-11 -40 C-15 -30 -13 -16 -9 -8 L10 -8 C14 -17 15 -31 11 -40 C5 -44 -5 -44 -11 -40 Z', BLUE, { dx: 4, dy: 3, w: 1.7 }); piece(c, 'M-11 -40 C-14 -31 -11 -22 1 -18 C12 -22 15 -31 11 -40 C5 -44 -5 -44 -11 -40 Z', STEEL, { ow: 3, dx: 3.6, dy: 3, w: 1.6 }); fill(c, STAR(1, -31, 1), GOLD); belt(c, -11, 9.6); }, cap: c => pad(c, 0, 0, STEEL, 1.26, { trim: GOLD, lames: 1 }),
    face: (c, p) => { plumed(c, p, '#f2ecdc'); piece(c, 'M-17 10 L-17.6 -8 C-16 -19 -8 -25 2 -25 C12 -25 19 -19 19.6 -8 L18.6 9 C15 15 12 17 9 19 C2 19 -10 18 -17 10 Z', STEEL, { dx: 5.4, dy: 4, w: 2.1 }); piece(c, 'M-9 -6.6 L6 -4 L19.4 -7.6 L18.8 -.6 L7 1.4 L-8 -.8 Z', '#0a070b', { ow: 2.6, s: 0, l: 0 }); glare(c, p, { x: 7, y: -2.8, gap: 5.6, w: 2.8, h: 1.2, slant: .6, far: .84, col: '#9fe2ff', core: '#ffffff', hole: false }); piece(c, 'M4 -26 L9.4 -25 L8.8 -3 L10 18 L5.4 18 L5.4 -3 Z', GOLD, { ow: 2.8, dx: 1.6, dy: 1, w: 1.1 }); for (const m of [-1, 1]) piece(c, m < 0 ? 'M-13 -14 C-20 -18 -26 -27 -27 -36 C-20 -32 -12 -26 -8 -20 Z' : 'M15 -15 C20 -20 24 -27 24 -35 C18 -31 12 -26 10 -21 Z', '#f2ecdc', { ow: 3, dx: 1.6, dy: 1.6, w: 1.2 }); },
    item: c => { rod(c, 0, 30, 0, -58, '#d9dfe0', 4, { ow: 3.6 }); for (const y of [-14, -30, -46]) line(c, `M-2.6 ${y} L2.6 ${y - 4}`, A.tone(BLUE), 3.4, 'butt'); piece(c, 'M-10 -6 C-9 -14 9 -14 10 -6 L5 -3 L-5 -3 Z', GOLD, { ow: 3.2, dx: 1.6, dy: 1.6, w: 1.2 }); piece(c, 'M-5 -56 L-7 -62 L0 -84 L7 -62 L5 -56 Z', '#bfeeff', { ow: 3.4, dx: 2.4, dy: 0, w: 1.2, raw: true }); }
  });
  T.rider = griffin({
    name: 'r', rider: LANCER, unit: .54, fur: '#a89a86', tuft: '#2f4a6c', head: '#eef1f0', eye: '#8fe0ff', ...plumage('#6f8fae', '#2f4a6c', '#a9c0d2', '#dbe6ec'),
    gear: c => { piece(c, 'M-26 -20 C-16 -23 4 -22 12 -20 L10 -2 L4 9 L-2 1 L-8 10 L-14 1 L-21 8 Z', BLUE, { ow: 3.4, dx: 3, dy: 3, w: 1.5, in: g => line(g, 'M-26 -2 L-21 5 L-14 -2 L-8 7 L-2 -2 L4 6 L10 -4', A.tone(GOLD), 3) }); }, collar: c => { plate(c, 'M4 -16 C14 -8 28 -8 38 -18 C40 -6 34 6 25 12 C14 8 5 -2 4 -16 Z'); line(c, 'M5 -13 C14 -5 28 -5 38 -15', A.tone(GOLD), 3); piece(c, 'M24 -7 L17 2 L22 2 L19 10 L29 -1 L23 -1 Z', '#bfeeff', { ow: 2.8, dx: 1, dy: 1, w: .9, raw: true }); },
    saddle: c => piece(c, 'M-20 -19 C-20 -27 -14 -30 -11 -25 C-4 -22 4 -22 9 -27 C13 -25 12 -18 8 -15 L-14 -14 Z', LEATHER, { ow: 3.4, dx: 2.4, dy: 2, w: 1.3 }), glow: (g, p) => { const a = p.mate; if (a) halo(g, 30, -50, 12 + p.fx * 16, '#bfeeff', .3 + p.fx * .5); }
  });
  /* The king of the heights obeys nobody. He hunts here because he likes it. */
  T.griffinking = griffin({
    name: 'k', unit: .66, span: 1.1, fur: '#e2b04a', tuft: '#a83424', head: '#fff3cf', eye: '#ff6a2c', ...plumage('#f0c65a', '#b83e26', '#ffe39a', '#fff3cf'),
    gear: c => { piece(c, 'M-27 -20 C-16 -23 4 -22 12 -20 L10 1 L4 12 L-2 3 L-8 13 L-14 3 L-22 11 Z', RED, { ow: 3.4, dx: 3, dy: 3, w: 1.5, in: g => line(g, 'M-27 0 L-22 8 L-14 0 L-8 10 L-2 0 L4 9 L10 -2', A.tone('#ffe39a'), 3) }); }, collar: c => { strap(c, 'M3 -14 C14 -3 28 -3 38 -14', GOLD, 7.4); for (const [x, y, q] of [[10, -8, '#c23a2a'], [21, -4.6, '#3f8fd8'], [32, -8, '#c23a2a']]) disc(c, x, y, 3.6, 3.6, q, { ow: 2.8, dx: 1.2, dy: 1.2, w: 1 }); },
    crest: c => { piece(c, 'M-12 -9 L-17 -25 L-7 -19 L-3 -32 L4 -21 L12 -31 L14 -18 L22 -22 L16 -8 C8 -14 -4 -15 -12 -9 Z', GOLD, { ow: 3.6, dx: 3.4, dy: 2.4, w: 1.6 }); for (const [x, y, q] of [[-5, -15, '#c23a2a'], [5, -16.6, '#3f8fd8'], [13, -14, '#c23a2a']]) disc(c, x, y, 2.2, 2.2, q, { ow: 2.2, dx: .8, dy: .8, w: .7 }); }
  });

  /* ================ Phoenix ================ */
  const F1 = '#c8301e', F2 = '#f0641e', F3 = '#ffb02a', F4 = '#fff0a8';
  /* a long feather that burns at its end */
  const ember = (c, L, w, a, b) => { piece(c, `M-2 ${-w * .5} C${-L * .3} ${-w} ${-L * .7} ${-w * .7} ${-L} ${w * .6} C${-L * .8} ${w * .8} ${-L * .3} ${w} -2 ${w * .5} Z`, a, { ow: 3.4, dx: 0, dy: w * .4, w: 1.2, raw: true, in: q => { fill(q, `M${-L * .5} ${-w * 1.5} L${-L - 6} ${-w * 1.5} L${-L - 6} ${w * 1.5} L${-L * .64} ${w * 1.5} Z`, b, true); fill(q, `M${-L * .8} ${-w * 1.5} L${-L - 6} ${-w * 1.5} L${-L - 6} ${w * 1.5} L${-L * .86} ${w * 1.5} Z`, F4, true); } }); };
  T.phoenix = (() => {
    const o = { span: 1.06, near: { col: F2, tip: F3, cov: F1, edge: F3 }, far: { col: dark(F2, .22), tip: dark(F3, .2), cov: dark(F1, .22), edge: dark(F3, .2) } }, me = flyer({
      wings: true, bob: 8, low: 14, unit: .56, box: { x: -150, y: -168, w: 272, h: 206 }, mates: p => { p.fold = p.anim === 'special' ? seg(p.k, .1, .36) * (1 - seg(p.k, .72, .96)) : 0; },
      draw(c, p) {
        const f = p.fold || 0, grab = max(p.fx, f); at(c, p.x || 0, -36 + p.y, p.lean * .7 + p.tilt, g => {
          wing(g, me, o, p, false); g.scale(p.sx, p.sy);
          for (const [i, L, w, r, a, b] of [[0, 84, 9, .5, dark(F1, .12), F2], [1, 108, 10.6, .08, F1, F2], [2, 92, 9.4, -.34, F2, F3]]) { wag(g, 'phoenixtail' + i, { ...p, w: p.w - i * .7 }, -20, 2, L, (q, v) => sin(q.w - v * 3.4) * (2 + 11 * v) * v + q.sway * 10 * v * v, h => { h.save(); h.translate(-18, 2); h.rotate(r * .3); ember(h, L, w, a, b); h.restore(); }, 5, PI / 2 + r * (1 - f * .6)); }
          for (const d of [1, 0]) at(g, 2 + d * 5, 10, lerp(.66, -.7, grab) + p.sway * .08 + d * .14, h => { part(h, me, 'leg' + d, NIL, q => { tube(q, 'M0 4 L1 12', d ? dark(YEL, .2) : YEL, 4.6, { ow: 3.6 }); piece(q, 'M-7 -7 C-8 2 -4 7 -2 10 L1 7 L4 9 C7 4 8 -2 6 -7 Z', d ? dark(F2, .22) : F2, { ow: 3.4, dx: 2, dy: 2, w: 1.3, raw: true }); }); at(h, 1, 13, lerp(.1, -.5, grab), z => part(z, null, 'griffinfoot' + d, NIL, u => foot(u, d)), lerp(.74, .94, grab)); });
          part(g, me, 'body', NIL, q => { piece(q, 'M-26 1 C-22 -12 -6 -17 8 -18 C18 -24 28 -36 36 -36 L42 -24 C38 -8 30 6 16 12 C2 16 -16 12 -26 1 Z', F2, { dx: 5, dy: 5, w: 2, raw: true, in: z => { fill(z, 'M-10 14 C2 4 18 -2 34 -26 L44 -20 L36 16 L-8 20 Z', F3, true); fill(z, 'M6 14 C16 6 26 -4 36 -20 L44 -16 L34 16 Z', F4, true); for (const d of ['M4 -8 l4 5 l4 -5', 'M14 -14 l4 5 l4 -5', 'M-8 -6 l4 5 l4 -5']) line(z, d, F1, 1.8); } }); });
          at(g, 37, -33, p.tilt * .5 - p.open * .1 + p.sway * .03 - f * .3, q => {
            for (const [i, x, y, h, r] of [[0, -11, -8, 22, -1.15], [1, -6, -12, 29, -.74], [2, 1, -14, 24, -.3]]) blaze(q, p, x, y, h, { ph: i * .31, cols: [F1, F2, F4], lean: z => -z.sway * 3, r });
            part(q, me, 'head', p, (q, p) => { at(q, 8, 5, max(0, p.open - .1) * .62, z => piece(z, 'M-2 -2 L11 0 C15 1 16 3 14 5 C8 7 2 6 -4 4 Z', dark(YEL, .2), { ow: 3, dx: 1.6, dy: 1.4, w: 1.1 })); piece(q, 'M-14 7 C-16 -6 -8 -14 3 -14 C12 -14 16 -9 17 -3 C15 2 12 6 6 9 L0 13 L-6 10 L-12 12 Z', F2, { dx: 4, dy: 3.4, w: 1.8, raw: true, in: z => fill(z, 'M-2 12 C4 6 10 2 18 -2 L18 14 Z', F3, true) }); piece(q, 'M11 -8 C19 -11 28 -6 29 3 C29 6 28 9 26 12 C25 7 20 5 12 6 C9 2 8 -4 11 -8 Z', YEL, { ow: 3.4, dx: 2.6, dy: 2.4, w: 1.4 }); hawkeye(q, p, 5, -2.6, '#fff0a8'); line(q, 'M-2 -8.6 C3 -8.4 8 -6.6 12 -3.6', INK, 3.2); });
          });
          g.scale(1 / p.sx, 1 / p.sy); wing(g, me, o, p, true);
        });
      },
      glow(c, p) { at(c, p.x || 0, -36 + p.y, p.lean * .7 + p.tilt, g => { halo(g, 4, -6, 62 + p.fx * 20, '#ff7a1c', p.ko ? .2 : .42); halo(g, 42, -36, 10, '#fff0a8', .5); }); }
    }); return me;
  })();
})();
