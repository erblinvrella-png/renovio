/* The people of the story who do not fight: Nib with his mother's pot on his head, his mother, and goblins with their whole household on their backs. */
(function () {
  'use strict';
  const { TAU } = LS.util, A = LS.paint, R = LS.rig, K = LS.foeKit, H = LS.heroKit, { INK, piece, fill, line, disc, dot, slab, tube, rod, oval, box, dark, light, at, halo } = A, { person, eyes } = R, { tooth, belt, STEEL, WOOD, GOLD, RED, GOB } = K, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const X = LS.folk = {}, IRON = '#5f6775', NIB = '#a9d552', EAR = '#e88a68';

  /* A goblin you would buy a used cart from. o.mood: how the brows sit, below 0 is worried; o.r: size of the eyes; o.grin */
  function face(c, p, o = {}) {
    const g = o.skin || NIB, d = dark(g, .1), f = (p.anim === 'walk' ? p.c * 2 : p.sway * 1.8) + (o.droop || 0), m = p.open;
    piece(c, `M11 -7 C20 -14 32 ${-17 + f} 41 ${-15 + f} C38 ${-4 + f} 27 5 13 6 Z`, d, { dx: 2, dy: 2.4 }); fill(c, `M16 -5 C23 -10 30 ${-12 + f} 36 ${-11.5 + f} C32 ${-4 + f} 24 2 16 2 Z`, dark(EAR, .1));
    piece(c, `M-9 -8 C-21 -16 -37 ${-15 - f} -48 ${-10 - f} C-42 ${2 - f} -26 9 -10 9 Z`, g, { dx: 2.6, dy: 3 }); fill(c, `M-14 -4 C-23 -9 -33 ${-9 - f} -41 ${-7 - f} C-35 ${1 - f} -25 5 -14 4 Z`, EAR);
    piece(c, 'M-21 -3 C-21 -17 -11 -21 1 -21 C14 -21 23 -14 23 -3 C23 8 14 18.6 3 19 C-10 18.6 -21 10 -21 -3 Z', g, { dx: 5, dy: 4 });
    if (o.hat) o.hat(c, p);
    fill(c, oval(-12, 8, 4.4, 2.8), light('#f0906a', .1)); fill(c, oval(19, 7, 2.8, 2.4), light('#f0906a', .1));
    eyes(c, { x: 6.4, y: -4, gap: 8.4, r: o.r || 6.2, white: '#fffbe0', pupil: o.pupil || .5, brow: o.mood ?? -1.6, browW: 2.8, browCol: dark(g, .6), ko: p.ko, blink: p.blink, look: o.look, lookY: o.lookY });
    if (o.lid && !p.ko && !p.blink) for (const x of [-2, 14.8]) { const r = (o.r || 6.2) + 1.6, y = -4 - r + o.lid * r * 2; fill(c, `M${x - r} ${y} C${x - r} ${-5.6 - r} ${x + r} ${-5.6 - r} ${x + r} ${y} Q${x} ${y + 2} ${x - r} ${y} Z`, dark(g, .14)); line(c, `M${x - r} ${y} Q${x} ${y + 2} ${x + r} ${y}`, INK, 2.2); }
    if (o.grin) { piece(c, `M-6 7 Q7 ${11 + m} 19 5.6 Q17 ${15 + m * 5} 7 ${16 + m * 5} Q-3 ${15 + m * 4} -6 7 Z`, '#7c1f1c', { ow: 2.4, s: 0, l: 0 }); piece(c, `M-4 7.8 Q7 ${11.4 + m} 17.4 6.6 L16.6 9 Q7 ${13.4 + m} -3 10.4 Z`, '#fffbe6', { ow: 1.4, s: 0, l: 0 }); }
    else { piece(c, `M-1 9 Q7 ${10.4 - m * 2} 15 8.6 Q14.6 ${11.4 + m * 7} 7 ${12 + m * 7.4} Q-.4 ${11.6 + m * 6} -1 9 Z`, '#7c1f1c', { ow: 2.3, s: 0, l: 0 }); tooth(c, 2.6, 11.4 + m * 4, .8); tooth(c, 11.8, 11 + m * 4, .8); }
    piece(c, 'M8 -1.6 C14 -2.6 25 3 23.4 8 C21 11 13 9 8 5.4 C6 3.6 6 -.2 8 -1.6 Z', light(g, .1), { ow: 2.7, dx: 2, dy: 2, w: 1.3 });
  }

  /* The pot. It has been in the family for four generations and it is wanted back. */
  const pot = (c, p, o = {}) => {
    line(c, `M-20 -6 C-24 10 -8 25 4 24 C16 24 24 10 22 -8`, INK, 3.6); line(c, `M-20 -6 C-24 10 -8 25 4 24 C16 24 24 10 22 -8`, '#aab3bd', 1.5);
    piece(c, 'M-22 -8 C-25 -22 -23 -37 -14 -41 C-4 -44 10 -44 18 -40 C26 -35 27 -21 24 -9 C10 -13 -8 -13 -22 -8 Z', IRON, { dx: 7, dy: 4 }); fill(c, 'M-15 -36 C-8 -40 4 -41 9 -39 C0 -37 -9 -33 -14 -27 Z', light(IRON, .3)); line(c, 'M9 -26 q5 3 4 9 M-3 -31 l4 5', dark(IRON, .4), 2);
    for (const m of [-1, 1]) line(c, m < 0 ? 'M-23 -17 C-31 -18 -31 -9 -23 -10' : 'M25 -18 C33 -19 33 -10 25 -11', INK, 6.6); for (const m of [-1, 1]) line(c, m < 0 ? 'M-23 -17 C-31 -18 -31 -9 -23 -10' : 'M25 -18 C33 -19 33 -10 25 -11', '#8d97a4', 2.6);
    piece(c, 'M-26 -7 C-10 -14 12 -14 28 -8 C29 -5 28 -3 26 -3.4 C12 -9 -10 -9 -24 -2.6 C-26 -3 -27 -5 -26 -7 Z', '#7a8492', { ow: 3, dx: 1.4, dy: 1.6 });
  };
  /* What the gatekeeper wears. One size fits somebody else. */
  const helm = (c, p) => {
    piece(c, 'M-3 -38 C-20 -52 -38 -40 -40 -22 C-34 -28 -28 -30 -20 -30 C-14 -31 -8 -33 -3 -38 Z', RED, { dx: 4, dy: 3 }); line(c, 'M-34 -27 C-28 -36 -18 -39 -8 -37', light(RED, .3), 2);
    piece(c, 'M-24 -5 C-28 -24 -18 -39 1 -40 C20 -40 30 -26 26 -6 C12 -12 -10 -12 -24 -5 Z', '#aeb9c6', { dx: 7, dy: 4 }); piece(c, 'M-2 -40 L5 -40 L6 -10 L-1 -10 Z', GOLD, { ow: 2.8, dx: 2, dy: 1 }); piece(c, 'M-27 -5 C-10 -13 12 -13 29 -7 C30 -3 29 0 26 -.6 C12 -7 -10 -7 -25 .4 C-28 0 -28 -3 -27 -5 Z', GOLD, { ow: 3, dx: 1.4, dy: 1.8 }); for (const x of [-18, -8, 14, 22]) dot(c, x, -7.4 - (x > -10 && x < 16 ? 1.6 : 0), 1.5, dark(GOLD, .4));
  };
  /* A lantern on a ring. lit: 0 an ordinary flame, 1 the ember from the beacon */
  const lantern = (c, lit) => {
    line(c, 'M0 0 L0 7', INK, 4.4); line(c, 'M0 0 L0 7', GOLD, 1.8); piece(c, 'M-9 13 C-7 6 7 6 9 13 Z', lit ? GOLD : '#8a93a0', { ow: 3, dx: 1.6, dy: 1 }); piece(c, 'M-8 13 L8 13 L9.6 31 L-9.6 31 Z', lit ? '#ffb347' : '#ffe48a', { ow: 3, s: .1, l: 0 });
    fill(c, lit ? 'M0 17 C6 21 6.4 26 3.6 29.6 L-3.6 29.6 C-6.4 26 -5 23 0 17 Z' : 'M0 19 C4 23 4 27 2 29.6 L-2 29.6 C-4 27 -3.4 24 0 19 Z', lit ? '#ff6a1c' : '#ffb01c'); fill(c, 'M0 23 C2.4 25.4 2.4 28 1.4 29.6 L-1.4 29.6 C-2.4 28 -2 26 0 23 Z', '#fffbe0'); for (const x of [-4.4, 4.4]) line(c, `M${x} 13 L${x * 1.18} 31`, INK, 1.7); slab(c, -11, 30, 22, 5.6, lit ? GOLD : '#6d7683', 2, { ow: 3, dx: 1.4, dy: 1.6 });
  };
  /* Hand and glow of whatever hangs from the far arm */
  const off = lit => c => lantern(c, lit), glow = (lit, r) => (c, p, n, f) => halo(c, f[4], f[5] + 23, r, lit ? '#ff9a3a' : '#ffe08a', lit ? .62 : .42);

  const SHIRT = '#7a5a94';
  const scarf = (c, p, col = '#d8402a') => { const s = p.sway * 3; piece(c, `M-9 -37 C-16 -34 -24 ${-32 + s} -31 ${-24 + s} C-26 ${-21 + s} -21 ${-22 + s} -13 -28 Z`, dark(col, .12), { ow: 3, dx: 2, dy: 1.6 }); piece(c, 'M-13 -39 C-6 -43 8 -43 13 -39 C15 -34 11 -31 0 -30 C-11 -31 -15 -34 -13 -39 Z', col, { ow: 3, dx: 2, dy: 2 }); for (const x of [-7, 1, 8]) line(c, `M${x} -40.6 L${x + 1.4} -31.4`, '#fff1cf', 2.4, 'butt'); };
  const body = (c, p) => { piece(c, 'M-12 -38 C-17 -28 -16 -16 -13 -8 L13 -8 C16 -18 15 -30 11 -38 Z', SHIRT, { dx: 4.4, dy: 3 }); piece(c, 'M2 -25 L10 -26 L11 -18 L3 -17 Z', '#c9a24a', { ow: 0, s: .16, l: 0 }); line(c, 'M2 -25 L10 -26 L11 -18 L3 -17 Z', dark('#c9a24a', .5), 1.3); belt(c, -15, 13.2, '#5a3318', GOLD); };
  const LEGS = { hip: 16, sh: 35, sw: 9.6, al: [10, 10], aw: 7.2, lw: 8.2, gap: 6.2, hx: 1, hh: 55, hand: 4.8, stride: 13, lift: 8, bounce: 4.4, swag: 1.1, step: 25, bare: true, pants: NIB, boot: NIB, skin: NIB, kind: 'swing', sweep: 0 };
  const nib = (o = {}) => person({ ...LEGS, box: { x: -64, y: -112, w: 132, h: 126 }, rest: { an: [.35, .7, 2], af: [1.5, .35, PI], lean: .03, ...(o.rest || {}) }, armF: .05, torso: body, front: (c, p) => scarf(c, p), face: (c, p) => face(c, p, { hat: o.hat || pot, ...(o.face || {}) }), off: o.off, item: o.item, glow: o.glow });

  X.nib = nib({ off: off(0), glow: glow(0, 34) });
  X.nibafraid = nib({ off: off(0), glow: glow(0, 34), rest: { an: [2.5, 1.9, 3], af: [1.5, .35, PI], lean: -.1, tilt: -.05 }, face: { mood: -3.4, r: 7.6, pupil: .32, droop: 5, look: 0 } });
  X.nibember = nib({ off: off(1), glow: glow(1, 52), rest: { an: [.35, .7, 2], af: [1.65, .3, PI], lean: .03 }, face: { mood: -1.2 } });
  X.nibplain = nib({ rest: { an: [.5, 1.6, 2], af: [.5, 1.5, 2] } });
  X.nibguard = nib({
    hat: helm, rest: { an: [-.55, 1.75, 2], af: [1.3, .35, PI], lean: -.06, tilt: -.08 }, face: { mood: 1.8, grin: true },
    off: c => { rod(c, 0, 26, 0, -74, WOOD, 4.6); piece(c, 'M-3 -72 L0 -98 L3 -72 Z', STEEL, { ow: 3, dx: 1, dy: 1 }); piece(c, 'M1 -76 C10 -84 18 -82 22 -74 C20 -66 14 -60 6 -58 L1 -62 Z', STEEL, { ow: 3, dx: 3, dy: 2 }); piece(c, 'M-1 -72 L-12 -68 L-1 -64 Z', STEEL, { ow: 2.8, dx: 1, dy: 1 }); piece(c, 'M1 -56 C12 -58 20 -52 30 -55 C27 -48 28 -44 31 -38 C20 -36 12 -42 1 -40 Z', '#3f78c9', { ow: 3, dx: 2, dy: 2 }); }
  }); X.nibguard.box = { x: -66, y: -150, w: 138, h: 164 };

  /* ---- His mother. She has a spoon and she is not afraid of anything. ---- */
  const MA = '#8fbf45', SHAWL = '#c4486a';
  X.ma = person({
    ...LEGS, box: { x: -66, y: -112, w: 138, h: 126 }, skin: MA, pants: '#6a4a86', boot: MA, hip: 14, sh: 36, sw: 13, gap: 7, hx: 2, hh: 55, aw: 8.4, stride: 9, lift: 6, bounce: 3, sleeve: '#efe2c0',
    rest: { an: [-.55, 1.8, 2], af: [1.25, 1, 2.85], lean: .02 },
    torso: (c, p) => {
      const s = p.sway * 1.6; piece(c, `M-15 -38 C-23 -28 -24 -12 ${-22 + s} -1 L${22 + s} -1 C24 -14 22 -30 14 -38 Z`, '#6a4a86', { dx: 6, dy: 3 }); piece(c, `M-6 -31 L13 -31 C18 -22 19 -10 ${17 + s} 0 Q6 4 ${-8 + s} 0 C-10 -12 -9 -22 -6 -31 Z`, '#fff1cf', { ow: 3, dx: 4, dy: 2.4 }); slab(c, 0, -17, 11, 9, '#e8d3a0', 2, { ow: 1.8, s: 0, l: 0 }); line(c, 'M-22 -20 L22 -21', '#fff1cf', 3.4, 'butt'); line(c, 'M-22 -22 L22 -23', dark('#fff1cf', .4), 1.2, 'butt');
    },
    front: (c, p) => { piece(c, 'M-17 -42 C-8 -46 10 -46 17 -41 C20 -34 12 -28 2 -24 C-9 -28 -19 -34 -17 -42 Z', SHAWL, { ow: 3.2, dx: 3, dy: 2.4 }); for (const [x, y] of [[-9, -38], [0, -34], [9, -38], [1, -28]]) dot(c, x, y, 1.6, '#fff1cf'); disc(c, 2, -32, 3.4, 3.4, GOLD, { ow: 2.2, dx: 1, dy: 1, w: 1 }); },
    face: (c, p) => face(c, p, {
      skin: MA, mood: 1.4, r: 5.4, pupil: .46, droop: -2,
      hat: g => { piece(g, 'M-19 -9 C-20 -3 -14 -3 -11 -8 C-9 -4 -3 -5 -1 -10 C2 -7 8 -7 10 -11 C13 -8 19 -7 23 -9 L18 -20 L-14 -20 Z', '#d9d4c8', { ow: 2.6, dx: 2, dy: 2 }); piece(g, 'M-20 -4 C-24 -22 -12 -32 3 -32 C17 -32 26 -22 24 -7 C14 -16 -8 -17 -20 -4 Z', SHAWL, { dx: 6, dy: 4 }); for (const [x, y] of [[-12, -18], [-3, -25], [8, -25], [17, -17]]) dot(g, x, y, 1.8, '#fff1cf'); piece(g, 'M-20 -8 C-30 -12 -36 -6 -38 2 C-32 2 -28 4 -26 9 C-22 4 -20 -1 -20 -8 Z', dark(SHAWL, .08), { ow: 3, dx: 2, dy: 2 }); line(g, 'M24 5 L25 9', INK, 3.4); disc(g, 25, 11, 3, 3, GOLD, { ow: 2, dx: 1, dy: 1, w: 1 }); }
    }),
    off: c => { rod(c, 0, 9, 0, -26, '#c98f4e', 4); disc(c, 0, -33, 6.4, 8.4, '#c98f4e', { ow: 3.2, dx: 2, dy: 2 }); fill(c, oval(-.6, -33.4, 3.6, 5.4), dark('#c98f4e', .22)); }
  });

  /* ---- Goblins on the move, with everything they own ---- */
  const run = { an: [1.35, .2, 2.5], af: [1.55, .15, 2.4], lean: .16 }, both = { an: [3.62, -.5, 3], af: [2.6, .5, 3], lean: .06 };
  let glad = false;
  const mover = (o, box) => goer(o, box, glad), goer = (o, box, glad) => person({ ...LEGS, box: box || { x: -76, y: -150, w: 146, h: 164 }, skin: o.skin || GOB, pants: o.skin || GOB, boot: o.skin || GOB, stride: 15, lift: 10, bounce: 6, swag: 1.4, step: 29, rest: o.rest || run, torso: (c, p) => K.gobBody(c, p, o.cloth || '#8a5a34'), back: o.back, front: o.front, face: (c, p) => face(c, p, { skin: o.skin || GOB, ...(glad ? { mood: -.5, r: 5.8, pupil: .52, grin: true } : { mood: -2.6, r: 6.4, pupil: .36 }), hat: o.hat }), item: o.item, off: o.off });
  const ropes = c => { line(c, 'M-10 -38 C-2 -30 6 -26 12 -18', INK, 4.6); line(c, 'M-10 -38 C-2 -30 6 -26 12 -18', '#d9b46a', 2.2); };
  const chair = c => { for (const [x0, y0, x1, y1] of [[-14, 0, -18, 30], [14, 0, 18, 30]]) rod(c, x0, y0, x1, y1, '#a8683a', 5); rod(c, -14, 0, -16, -40, '#c4804a', 5.4); rod(c, 14, 0, 16, -40, '#c4804a', 5.4); for (const y of [-12, -24, -36]) slab(c, -15, y - 3, 30, 6, '#d99a5c', 2, { ow: 3, dx: 1, dy: 1.6 }); slab(c, -18, -3, 36, 8, '#c4804a', 3, { ow: 3.4, dx: 2, dy: 2 }); };
  const clock = c => { slab(c, -15, -34, 30, 86, '#9a5c34', 4, { dx: 5, dy: 3 }); piece(c, 'M-19 -33 C-14 -50 14 -50 19 -33 Z', '#b8733f', { dx: 4, dy: 3 }); disc(c, 0, -21, 11, 11, '#fff1cf', { ow: 3, dx: 2, dy: 2 }); line(c, 'M0 -21 L0 -28 M0 -21 L5 -18', INK, 2.2); slab(c, -8, -3, 16, 42, '#3a2414', 3, { ow: 2.6, s: 0, l: 0 }); line(c, 'M0 -2 L3 24', GOLD, 2); disc(c, 3.4, 26, 5, 5, GOLD, { ow: 2.4, dx: 1.4, dy: 1.4 }); slab(c, -18, 46, 36, 8, '#b8733f', 2, { ow: 3, dx: 2, dy: 2 }); };
  const bundle = (c, col) => { disc(c, 0, 0, 27, 24, col, { dx: 7, dy: 6 }); piece(c, 'M-4 -20 C-14 -34 -8 -38 0 -26 C6 -40 14 -34 6 -20 Z', light(col, .12), { ow: 3.4, dx: 2, dy: 2 }); for (const [x, y] of [[-12, -6], [4, -8], [14, 4], [-4, 8], [-16, 8]]) disc(c, x, y, 2.6, 2.6, '#fff1cf', { ow: 0, s: 0, l: 0 }); };
  const hen = c => { piece(c, 'M-17 -2 C-20 -14 -12 -17 -6 -14 C0 -16 6 -20 9 -27 C15 -30 20 -25 18 -19 C18 -8 14 6 0 7 C-9 7 -15 4 -17 -2 Z', '#fff6e4', { dx: 3, dy: 3 }); piece(c, 'M9 -27 C9 -33 13 -33 13 -29 C15 -34 19 -31 17 -26 Z', RED, { ow: 2.2, s: 0 }); piece(c, 'M18 -23 L25 -20 L18 -18 Z', '#ffb02e', { ow: 2, s: 0, l: 0 }); dot(c, 14.4, -23, 1.7, INK); piece(c, 'M-10 -6 C-4 -10 4 -8 7 -4 C2 2 -6 2 -10 -6 Z', '#f1dfbd', { ow: 2, dx: 1, dy: 1 }); };
  /* one arm waves */
  const waving = a => ({ ...a, draw: (c, p, i) => a.draw(c, { ...p, an: [4.05 + sin(p.k * TAU * 2) * .4, -.3, PI] }, i) }), hanky = (c, p) => { const s = cos(p.k * TAU * 2) * 7; piece(c, `M-4 -1 C-9 7 ${-12 + s} 13 ${-15 + s} 20 Q${-9 + s} 24 ${-5 + s} 21 Q${s} 25 ${5 + s} 20 C${3 + s * .5} 12 5 6 4 -1 Z`, '#fffdf4', { ow: 3, dx: 2, dy: 1.6, w: 1 }); };
  const everybody = q => {
  X[q + 'chair'] = mover({ item: glad && hanky, back: c => at(c, -12, -62, .12, chair), front: ropes, cloth: '#4f7fa8' });
  X[q + 'clock'] = mover({ item: glad && hanky, skin: '#9ccb3c', back: c => at(c, -17, -70, -.1, clock), front: ropes, cloth: '#a8683a' }, { x: -76, y: -160, w: 146, h: 174 });
  X[q + 'bundle'] = mover({ item: glad && hanky, skin: '#7fb83a', back: c => at(c, -18, -56, 0, g => bundle(g, '#d8702a')), front: ropes, cloth: '#6d5a9c' });
  X[q + 'hen'] = mover({ skin: '#9ccb3c', rest: both, hat: c => at(c, 1, -24, 0, hen), cloth: '#c9a24a' });
  X[q + 'wash'] = mover({ skin: '#a9d552', rest: both, back: c => at(c, 0, -87, 0, g => { for (const [x, col] of [[-17, '#ffffff'], [-6, '#f2a0a8'], [6, '#9fd0ea'], [17, '#fff1cf']]) piece(g, `M${x - 8} -6 C${x - 9} -20 ${x + 7} -22 ${x + 9} -6 Z`, col, { ow: 3, dx: 2, dy: 2 }); piece(g, 'M-28 -8 L28 -8 L22 14 L-22 14 Z', '#c98f4e', { dx: 4, dy: 3, in: q => { for (const y of [-2, 5]) line(q, `M-28 ${y} L28 ${y}`, dark('#c98f4e', .3), 2); for (let x = -22; x < 28; x += 9) line(q, `M${x} -8 L${x * .82} 14`, dark('#c98f4e', .22), 1.6); } }); }), cloth: '#7a5a94' }, { x: -76, y: -154, w: 146, h: 168 });
  };
  everybody(''); glad = true; everybody('glad_');
  for (const id of ['chair', 'clock', 'bundle']) X['glad_' + id] = waving(X['glad_' + id]); X.wave = waving(mover({ skin: '#a9d552', cloth: '#4f7fa8', item: hanky }));
  /* A whole pie, and somebody it does not belong to */
  const pie = c => { piece(c, 'M-27 2 L-22 16 L22 16 L27 2 Z', '#c9d2da', { dx: 5, dy: 2 }); piece(c, 'M-30 3 C-33 -9 -18 -21 0 -21 C18 -21 33 -9 30 3 C20 8 -20 8 -30 3 Z', '#e8a63c', { dx: 6, dy: 5 }); for (let i = -3; i <= 3; i++) disc(c, i * 8.8, 4 - Math.abs(i) * .7, 5.4, 4.4, '#f4bd55', { ow: 2.6, dx: 1.4, dy: 1.4, w: 1 }); for (const [x, y, a] of [[-10, -9, -.5], [1, -12, 0], [12, -9, .5]]) at(c, x, y, a, g => fill(g, 'M0 -5 C3 -2 3 2 0 5 C-3 2 -3 -2 0 -5 Z', '#8c3a1c')); };
  X.pie = mover({ rest: both, back: c => at(c, 0, -92, 0, pie), cloth: '#8a5a34' }, { x: -76, y: -124, w: 146, h: 138 });
  /* Uncle Snag has slept in silk and does not see why he should give it back */
  const SILK = '#f1ece6', threads = (g, d) => { for (const q of d) line(g, q, '#b9aecb', 1.7); };
  X.uncle = { ...X.wave, box: { x: -60, y: -112, w: 124, h: 126 }, draw(c, p) {
    const b = p.sway * 1.6 + (p.anim === 'walk' ? Math.abs(p.c) * 2 : 0), s = p.anim === 'walk' ? p.s * 5 : 0; for (const [x, q] of [[-10, s], [10, -s]]) piece(c, `M${x - 6 + q} -9 L${x + 5 + q} -9 C${x + 6 + q} -4 ${x + 14 + q} -5 ${x + 14 + q} 3 L${x - 7 + q} 3 Z`, '#8db83a', { ow: 3.6, dx: 2.4, dy: 2 });
    piece(c, `M-19 -5 C-31 -18 -29 -40 -15 -${50 + b} C-6 -${57 + b} 14 -${56 + b} 20 -${46 + b} C29 -32 29 -16 19 -5 C8 0 -9 0 -19 -5 Z`, SILK, { dx: 7, dy: 4, in: g => threads(g, ['M-34 -36 C-10 -26 12 -28 34 -42', 'M-34 -22 C-10 -12 12 -14 34 -28', 'M-34 -10 C-8 0 12 -2 34 -14', 'M-30 -46 C-10 -38 14 -40 32 -52', 'M-24 -4 C-6 -18 0 -36 -4 -60']) });
    piece(c, `M2 -${30 + b} C8 -${26 + b} 15 -${27 + b} 18 -${32 + b}`, SILK, { ow: 3, s: 0, l: 0 });
    at(c, 2, -60 - b, -.05 + p.sway * .02, g => face(g, p, { skin: '#8db83a', mood: -.8, r: 5.8, pupil: .5, droop: 7, lid: .52, grin: true, hat: h => { piece(h, 'M-23 0 C-29 -20 -16 -34 2 -34 C21 -34 31 -21 26 -4 C18 -15 -9 -17 -23 0 Z', SILK, { dx: 6, dy: 4, in: q => threads(q, ['M-30 -10 C-12 -28 12 -30 30 -16', 'M-24 -22 C-10 -34 14 -36 28 -26', 'M-6 -36 C-10 -26 -14 -18 -22 -8', 'M10 -36 C14 -28 18 -20 24 -10']) }); line(h, 'M0 -34 C-2 -40 4 -42 2 -47', INK, 4.4); line(h, 'M0 -34 C-2 -40 4 -42 2 -47', SILK, 2); } }));
  } };
  /* the smallest ones ride */
  X.kid = person({ ...LEGS, box: { x: -46, y: -78, w: 92, h: 90 }, hip: 10, sh: 20, al: [6, 6], aw: 5.4, lw: 6, gap: 4.6, hh: 36, hand: 3.6, skin: '#b9e06a', pants: '#b9e06a', boot: '#b9e06a', stride: 9, lift: 7, rest: { an: [3.7, -.4, 3], af: [2.5, .4, 3] }, torso: c => piece(c, 'M-8 -22 C-11 -16 -11 -9 -9 -5 L9 -5 C11 -10 11 -17 8 -22 Z', '#f2c14e', { ow: 3.6, dx: 3, dy: 2 }), face: (c, p) => at(c, 0, 0, 0, g => face(g, p, { skin: '#b9e06a', mood: -1, r: 6.6, pupil: .56, grin: true }), .74) });
  LS.folkKit = { pie, face, pot, helm, lantern, hen, chair, clock, bundle };
})();
