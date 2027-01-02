/* One for the end of every level. Whoever meets them hears them first. */
(function () {
  'use strict';
  const { TAU, lerp } = LS.util, A = LS.paint, R = LS.rig, G = LS.grim, K = LS.foeKit, F = LS.foeArt, { INK, piece, fill, line, disc, dot, slab, tube, rod, oval, dark, light, at, halo } = A, { person, beast, flyer, seg, wave, part, loose, wag, strut, thing } = R, NONE = {}, STILL = R.air({ anim: 'x', k: 0 }), { STEEL, WOOD, BONE, BRASS, glare, gaze, maw, skull, trophies, spike, chain, dangle, rags, shroud, pelt, bolts, scar, belt, pauldron, flame, crack, odd } = G, { gobFace, orcFace, ORCISH, GOBLIN, AMBER, EMBER, batWing, limb2, slabs } = K, sin = Math.sin, cos = Math.cos, PI = Math.PI;

  /* A crown somebody was killed for. teeth: [place, height, lean] */
  const TEETH = [[-.84, 13, -.24], [-.44, 18, -.1], [0, 23, 0], [.44, 17, .1], [.84, 13, .24]];
  const crown = (c, w, col, gem, o = {}) => {
    for (const [x, h, r] of o.teeth || TEETH) at(c, x * w, -2 + Math.abs(x) * -2.4, r, g => piece(g, `M${-w * .19} 5 L${-w * .09} ${-h * .46} L${-w * .15} ${-h * .5} L0 ${-h} L${w * .12} ${-h * .4} L${w * .19} 5 Z`, col, { ow: 3, dx: 2, dy: 1, w: 1 }));
    piece(c, `M${-w} -6 C${-w * .4} 0 ${w * .4} 0 ${w} -6 L${w * .97} 3 C${w * .4} 8.6 ${-w * .4} 8.6 ${-w * .97} 3 Z`, dark(col, .08), { ow: 3, dx: 2, dy: 2, w: 1.1 }); if (gem) for (const x of [-.56, 0, .56]) disc(c, x * w, 2.6 - Math.abs(x) * 3, 2, 2.5, gem, { ow: 2, raw: true, dx: .8, dy: .8, w: .8 }); else bolts(c, [[-w * .6, .6], [0, 3], [w * .6, .6]], STEEL, 1.4);
  };
  /* What is left of a soldier: his helmet on a stake */
  const helm = (c, s = 1, col = '#8b9298') => at(c, 0, 0, 0, g => { rags(g, STILL, -6, 8, 2, 13, '#4a1715', { n: 3, seed: 5, ow: 2.6 }); piece(g, 'M-9.6 5 C-12 -8 -6 -16 1 -16 C9 -16 13 -8 11 5 L7 8 L5 2 L-3 2 L-5 8 Z', col, { ow: 3, dx: 3, dy: 2.4, w: 1.2, in: q => { line(q, 'M2 -17 L3 1', INK, 1.3); } }); fill(g, 'M-6 -4 L1 -2.6 L9 -4 L8 -.6 L1 .8 L-5 -.6 Z', '#08050a', true); }, s);

  /* ---- 1: Grubnash, king of the goblins: he has eaten all his heirs ---- */
  const KG = '#76853a', KRED = '#6b1d1a';
  F.grub = person({
    ...GOBLIN, unit: .74, box: { x: -110, y: -190, w: 236, h: 212 }, gait: 'lumber', special: 'stomp', nerve: .7, step: 46, stride: 17, lift: 10, bounce: 6, hip: 26, sh: 68, sw: 27, al: [20, 19], aw: 14.6, lw: 16, gap: 14, thick: 24, hx: 20, hh: 87, hand: 8.6, hw: 11, sweep: 40, armN: .22, rest: { an: [.45, .75, 1.22], af: [.3, .85, 1.4], lean: .1, tilt: -.12, fn: [-5, 0, 0], ff: [6, 0, 0] }, skin: KG, pants: KG, boot: KG, toe: 1.5, gaze: gaze({ x: 10, y: -3.4, gap: 7.4, col: AMBER, glow: 11, a: .65 }),
    back(c, p) {
      loose(c, 'grubstake', p, { x: -24, y: -60, turn: q => -.34 + q.sway * .04 }, g => { rod(g, 0, 12, 0, -62, WOOD, 4, { ow: 3.4 }); at(g, 0, -66, .1, q => helm(q, 1.06)); });
      loose(c, 'grubflag', p, { x: -8, y: -66, turn: q => -.1 + q.sway * .03 }, (g, q) => { rod(g, 0, 12, 0, -74, WOOD, 4.4, { ow: 3.4 }); rod(g, -17, -60, 15, -64, WOOD, 3.6, { ow: 3.2 }); rags(g, q, -16, 13, -60, 40, KRED, { n: 4, amp: 5, back: 6, seed: 9 }); skull(g, 0, -80, 1.2, 0, { crack: true }); });
      shroud(c, p, KRED, { x: -10, y: -76, len: 66, w0: 20, w1: 30, back: 14, fly: 16, amp: 7, tears: 7, lining: '#3a1210' });
    },
    torso(c, p) {
      const b = p.sy > 1 ? 0 : (1 - p.sy) * 34; piece(c, `M-24 -74 C-36 -62 -42 -42 -36 -26 C-28 -12 20 -11 ${33 + b} -26 C${43 + b} -42 38 -62 25 -76 C10 -84 -10 -82 -24 -74 Z`, KG, { dx: 9, dy: 7 }); line(c, 'M-16 -54 C-8 -48 2 -50 6 -54 C12 -49 20 -50 27 -55 M8 -30 Q11 -28 14 -30 M-22 -40 C-24 -34 -22 -28 -18 -24 M28 -42 C31 -36 30 -30 26 -26', dark(KG, .45), 1.8);
      scar(c, 'M-12 -44 L22 -33', KG); for (const t of [.12, .3, .5, .7, .88]) line(c, `M${lerp(-12, 22, t) - 1.6} ${lerp(-44, -33, t) - 3} l3 6.4`, '#2a1a14', 1.5); // sewn shut by somebody who cannot sew
      rags(c, p, -28, 27, -22, 25, '#4a2a20', { n: 6, amp: 4, seed: 4 }); chain(c, -34, -26, 33, -26, 12, '#7b8088', 7); for (const [x, s] of [[-21, .8], [-1, 1.24], [20, .8]]) skull(c, x, -17 - Math.abs(x) * .08, s, x * .012, { crack: true });
    },
    front(c, p) { pelt(c, [[-34, -62], [-23, -72], [0, -74], [18, -71], [30, -62]], 16, '#2a2024', { n: 13, side: 1, lay: 0, body: 7, seed: 5 }); chain(c, -20, -62, 24, -62, 9, BRASS, 10); skull(c, 3, -49, .92, 0, { col: '#b9974a', crack: true }); },
    face(c, p) { c.save(); c.scale(1.34, 1.34); gobFace(c, p, { skin: KG, hat: g => loose(g, 'grubcrown', p, { x: 1.6, y: -15.6, turn: q => -.1 + q.sway * .05 }, q => crown(q, 17, '#9c7d3c', '#ff4a2a')) }); scar(c, 'M-8 -12 L-1 -2', KG); c.restore(); },
    cap: c => pauldron(c, -1, -2, '#4e4a4e', 1.5, { lames: 2, skull: true, spikes: [[-9, -8, -.9, 13], [0, -12, -.1, 15], [9, -8, .7, 11]], trim: '#8a7040' }), brace: (c, far, L) => { piece(c, `M-8 ${L * .16} L8 ${L * .16} L7 ${L * .84} L-7 ${L * .84} Z`, far ? '#3a373c' : '#565258', { ow: 3.2, dx: 3, dy: 1.6 }); bolts(c, [[-4, L * .32], [4, L * .32], [-3.6, L * .66], [3.6, L * .66]]); },
    item: c => { G.mace(c, { s: 1.5 }); at(c, 0, -64, 0, g => crown(g, 8, '#9c7d3c', null, { teeth: [[-.8, 9, -.3], [0, 12, 0], [.8, 9, .3]] })); chain(c, 0, 20, 5, 33, 3, BRASS); skull(c, 6, 38, .6); }
  });

  /* ---- 2: Skarg, who brought a drum ---- */
  const SK = '#5c7650', TORCH = [[-23, -70, -.36, 42], [21, -72, .2, 38]], torches = (c, p, fn) => { for (const [x, y, r, h] of TORCH) at(c, x, y, r + p.sway * .02, g => fn(g, h)); };
  const femur = c => { rod(c, 0, 13, 0, -24, BONE, 5, { ow: 3.6 }); for (const x of [-3.4, 3.4]) disc(c, x, 15, 3.4, 3.4, BONE, { ow: 3, dx: 1, dy: 1 }); skull(c, 0, -33, 1.16, 0, { crack: true }); };
  F.drummer = person({
    ...ORCISH, unit: .74, box: { x: -104, y: -180, w: 226, h: 198 }, kind: 'twin', special: 'drum', step: 48, stride: 17, lift: 10, bounce: 6, hip: 31, sh: 73, sw: 25, al: [20, 19], aw: 15, lw: 14.4, gap: 12, thick: 20, hx: 12, hh: 94, hand: 8.4, hw: 9, rest: { an: [.62, .85, 1.85], af: [.95, .6, 2.02], lean: .02, tilt: -.05, fn: [-5, 0, 0], ff: [6, 0, 0] }, skin: SK, pants: '#3a2c24', boot: '#2a2320', knee: '#565c64', gaze: gaze({ x: 8.6, y: -4, gap: 6.2, col: EMBER, glow: 9, a: .7 }),
    back(c, p) { for (const [x, y, r, h] of TORCH) loose(c, 'torch' + x, p, { x, y, turn: q => r + q.sway * .02 }, (g, q) => { rod(g, 0, 12, 0, -h, WOOD, 4.4, { ow: 3.4 }); dangle(g, q, -6, -h + 2, -9, -h + 20, 4, '#7b8088', 3); piece(g, `M-9 ${-h - 8} L9 ${-h - 8} L6 ${-h + 3} L-6 ${-h + 3} Z`, '#4b5057', { ow: 3.2, dx: 2.4, dy: 1.4, in: q => line(q, `M-3 ${-h - 8} L-2 ${-h + 3} M3 ${-h - 8} L2 ${-h + 3}`, INK, 1.3) }); for (const x of [-8, 8]) spike(g, x, -h - 7, x * .05, 9, 2.4); }); rags(c, p, -26, 24, -40, 36, '#4a1715', { n: 6, amp: 5, back: 8, seed: 14 }); },
    torso(c, p) {
      piece(c, 'M-27 -76 C-37 -60 -32 -40 -22 -28 L22 -28 C32 -40 37 -60 26 -77 C10 -84 -10 -84 -27 -76 Z', '#4b5158', { dx: 8, dy: 6, in: g => { line(g, 'M-34 -56 Q0 -46 34 -58 M-1 -82 L0 -48', INK, 1.8); line(g, 'M-22 -70 L-10 -56 M-18 -72 L-8 -60', '#8a9098', 1.2); } }); bolts(c, [[-20, -60], [20, -61], [-24, -50], [24, -51]]); rags(c, p, -23, 23, -30, 26, '#4a1715', { n: 6, amp: 4, seed: 15 });
      // the drum: war wagon oak, and the skin of something that lost
      const h = p.fx * 3.4; piece(c, 'M-20 -45 L-15 -17 C-4 -7 27 -7 37 -17 L43 -45 Z', '#4a2d20', { dx: 8, dy: 5, in: g => line(g, 'M-10 -44 L-7 -10 M2 -44 L4 -8 M14 -44 L14 -8 M27 -44 L25 -9', INK, 1.4) }); tube(c, 'M-15 -18 C-4 -8 27 -8 37 -18', '#6b7078', 4, { ow: 3.4 }); line(c, 'M-18 -38 L-8 -13 L2 -34 L11 -10 L21 -34 L30 -13 L40 -38', INK, 3.4); line(c, 'M-18 -38 L-8 -13 L2 -34 L11 -10 L21 -34 L30 -13 L40 -38', '#a08c66', 1.7);
      for (const [x, y, q] of [[-7, -21, .84], [11, -17, 1.1], [30, -21, .84]]) loose(c, 'drumskull' + q, p, { x, y: y - 5, turn: z => z.sway * .12 }, g => skull(g, 0, 5, q, 0, { crack: true }));
      piece(c, oval(11.5, -46 + h, 31, 10.6), '#b3946c', { dx: 4, dy: 3, in: g => { fill(g, `M4 ${-49 + h} C8 ${-52 + h} 16 ${-52 + h} 19 ${-48 + h} L15 ${-46 + h} L15 ${-43 + h} L8 ${-43 + h} L8 ${-46 + h} Z`, '#7a1c18'); line(g, `M-16 ${-49 + h} Q-4 ${-42 + h} 0 ${-37 + h}`, '#5a4028', 1.4); } }); line(c, oval(11.5, -46 + h, 31, 10.6), INK, 6); line(c, oval(11.5, -46 + h, 31, 10.6), '#6b7078', 3); if (p.fx > .3) line(c, oval(11.5, -46 + h, 17, 5.4), '#6e5236', 1.8); for (const a of [.5, 1.1, 1.7, 2.3, 2.8]) spike(c, 11.5 + cos(a) * 32, -45 + sin(a) * 11, PI / 2 + a * .9 - 1.2 + PI / 2, 8, 2.4);
    },
    offFront: true, off: femur, item: femur, front: c => pelt(c, [[-32, -67], [-20, -76], [0, -78], [17, -75], [29, -66]], 14, '#2a2024', { n: 12, side: 1, lay: 0, body: 7, seed: 7 }), cap: c => pauldron(c, -1, -2, '#4b5158', 1.56, { lames: 2, spikes: [[-10, -7, -1, 14], [-3, -12, -.35, 17], [6, -11, .3, 14]], trim: '#77706a', skull: true }), brace: (c, far, L) => { slab(c, -8.4, L * .2, 16.8, L * .6, far ? '#3a3e44' : '#565c64', 2, { ow: 3.2, dx: 3, dy: 1.6 }); bolts(c, [[-4, L * .36], [4, L * .36], [-4, L * .64], [4, L * .64]]); },
    face(c, p) {
      c.save(); c.scale(1.18, 1.18); orcFace(c, p, { skin: SK, mane: false, paint: g => fill(g, 'M-9 -1 L3 1.4 L2 4 L-9 2 Z M12 1.4 L19 -.4 L19.4 2.4 L13 4 Z', '#8f1f1a'), hat: g => {
        for (const [m, x, k] of [[1, 15, .2], [-1, -11, 0]]) at(g, x, -14, 0, q => { q.scale(m, 1); piece(q, 'M-3 4 C6 4 15 -1 18 -10 C20 -18 16 -25 10 -29 C22 -27 30 -18 27 -6 C24 5 10 12 -1 11 Z', dark('#a99c7c', k), { ow: 3.2, dx: 2.4, dy: 2.2 }); line(q, 'M7 3 L9 9.6 M14 -2 L19 3 M18 -10 L25 -9', dark(BONE, .55), 1.2); });
        piece(g, 'M-17 -3 C-20 -18 -10 -26 3 -26 C16 -26 23 -17 21 -4 L15 -8.4 L11 -8 L9 -4 L6 -8 L-3 -9 L-9 -6 L-10 5 L-15 4 Z', '#4b5158', { dx: 4.6, dy: 3.6, in: q => { line(q, 'M4 -27 L7 -8', light('#4b5158', .3), 1.5); } }); bolts(g, [[-11, -8], [-4, -12.4], [15, -12]]); spike(g, 4, -25, .1, 13, 3.4);
      } }); c.restore();
    },
    glow(c, p) { torches(c, p, (g, h) => { flame(g, 0, -h - 9, 26 + p.fx * 9, p.k); halo(g, 0, -h - 18, 34 + p.fx * 14, '#ff9a3a', .42 + p.fx * .2); }); }
  });

  /* ---- 3: Boulderback. Walks like a landslide that is thinking about it ---- */
  const STONE = '#63635f', STONED = '#484a4c', moss = '#5a6330', HIDEB = '#79644c';
  const shard = (c, x, y, r, h, w = 9, col = STONED) => at(c, x, y, r, g => piece(g, `M${-w} 5 L${-w * .5} ${-h * .55} L${w * .1} ${-h} L${w * .5} ${-h * .5} L${w} 5 Z`, col, { ow: 3.6, dx: w * .4, dy: 1, w: 1.5, in: q => line(q, `M${w * .1} ${-h} L${-w * .1} 0`, light(col, .2), 1.2) }));
  F.boulder = (() => {
    const b = beast({
      unit: .78, box: { x: -98, y: -132, w: 206, h: 146 }, special: 'roar', step: 50, stride: 15, lift: 8, bounce: 4, trot: true, hip: 25, len: 29, lw: 15, belly: 21, leg: HIDEB, pads: dark(HIDEB, .1), claw: '#cfc19a', toe: 1.7, headAt: [48, -35], tailAt: [-48, -28], gaze: gaze({ x: 13, y: -7, gap: 5.6, col: EMBER, glow: 9, a: .7 }),
      tailD: (c, p) => wag(c, 'bouldertail', p, 6, 0, 40, (q, v) => q.tail * 10 * v * v, (c, p) => { piece(c, `M6 6 C-8 9 -20 ${8 + p.tail * 5} -34 ${3 + p.tail * 10} C-22 -5 -8 -9 6 -8 Z`, HIDEB, { dx: 2.4, dy: 2.4 }); for (const [x, r] of [[-8, -.5], [-17, -.6], [-26, -.8]]) spike(c, x, -5 + p.tail * -x * .16, r, 9, 3.4, '#8a8478'); }, 3),
      body(c) {
        for (const [x, y, r, h, w] of [[-42, -72, -.85, 24, 9], [-24, -88, -.42, 32, 10], [0, -95, -.04, 36, 11], [24, -90, .34, 31, 10], [43, -73, .74, 24, 9]]) shard(c, x, y, r, h, w);
        at(c, 14, -92, .62, g => { rod(g, 0, 6, 0, -34, WOOD, 3.6, { ow: 3.2 }); piece(g, 'M-2 -34 L-4 -38 L1 -36 L3 -41 L3 -34 Z', WOOD, { ow: 2.6, dx: 1, dy: 0 }); }); at(c, -34, -80, -.95, g => { rod(g, 0, 4, 0, -16, STEEL, 4, { ow: 3.2 }); slab(g, -8, -21, 16, 4, '#5a5048', 1.4, { ow: 2.8 }); rod(g, 0, -21, 0, -30, '#3c2a1e', 3.4, { ow: 3 }); }); // they tried
        piece(c, 'M-52 -24 C-60 -48 -46 -78 -20 -89 C4 -98 34 -91 49 -69 C59 -52 57 -35 51 -24 C36 -10 -36 -8 -52 -24 Z', STONE, { dx: 11, dy: 11, w: 3 });
        slabs(c, [['M-40 -72 L-18 -88 L-6 -72 L-16 -56 L-38 -54 Z', STONE], ['M-4 -90 L24 -88 L30 -70 L12 -60 L-5 -71 Z', '#6b6b66'], ['M28 -84 L46 -70 L53 -50 L36 -48 L31 -68 Z', STONED], ['M-54 -46 L-37 -53 L-17 -54 L-20 -34 L-44 -28 Z', STONED], ['M-15 -55 L12 -59 L18 -38 L0 -28 L-18 -34 Z', STONE], ['M13 -59 L31 -67 L36 -47 L40 -32 L20 -38 Z', STONED]].map(q => [...q, { ow: 3, dx: 4, dy: 4 }]));
        line(c, 'M-30 -76 L-22 -68 L-28 -62 M10 -82 L16 -74 M-8 -48 L0 -42 L-2 -34 M42 -62 L44 -54', INK, 1.6); fill(c, 'M-38 -70 C-32 -80 -20 -87 -10 -86 C-14 -80 -20 -79 -22 -72 C-27 -72 -32 -68 -38 -70 Z', moss); fill(c, 'M12 -87 C22 -86 30 -81 37 -76 C31 -75 27 -79 20 -78 C17 -81 14 -83 12 -87 Z', moss); fill(c, 'M-50 -40 C-44 -44 -36 -44 -31 -40 C-36 -36 -42 -36 -48 -33 Z', moss);
        skull(c, -7, -45, 1.24, -.25, { crack: true }); piece(c, 'M-54 -28 C-36 -16 36 -16 53 -29 L51 -18 C36 -6 -34 -5 -51 -17 Z', '#3a3836', { ow: 3.4, dx: 3, dy: 3 }); for (const [x, y, r] of [[-44, -18, -2.6], [-28, -13, -2.9], [30, -13, 2.9], [45, -19, 2.6]]) spike(c, x, y, r, 9, 4, '#8a8478');
      },
      head(c, p) {
        const m = Math.max(.08, p.open); piece(c, `M-4 6 C6 ${13 + m * 8} 20 ${15 + m * 12} 33 ${8 + m * 12} L35 ${3 + m * 9} L30 3 L4 0 Z`, dark(HIDEB, .22), { ow: 3.6, dx: 2.4, dy: 2 }); fill(c, `M4 3 L32 3 L32 ${5 + m * 9} L8 ${5 + m * 8} Z`, '#3a0f10', true); for (const x of [12, 19, 26, 32]) fill(c, `M${x - 2.4} ${7 + m * 9.6 - (32 - x) * .03} L${x} ${1 + m * 7 - (x > 30 ? 5 : 0)} L${x + 2} ${7 + m * 9.6} Z`, '#d8cba4');
        piece(c, 'M-18 2 C-20 -14 -6 -23 8 -21 C20 -20 34 -12 39 -3 L37 6 L31 4 L28 8 L23 3 L18 7 L13 3 L2 8 C-8 10 -17 8 -18 2 Z', HIDEB, { dx: 5, dy: 5 }); for (const [x, l] of [[15, 5], [21, 6], [27, 5], [33, 7]]) fill(c, `M${x - 2.2} 4 L${x} ${4 + l} L${x + 2} 4 Z`, '#e2d6b4');
        slabs(c, [['M-12 -20 L4 -26 L20 -20 L27 -11 L14 -13 L6 -9 L-10 -11 Z', STONED, { ow: 3, dx: 3, dy: 2.4 }]]); shard(c, 27, -9, .42, 21, 6.4, '#8a8478'); shard(c, 12, -20, .1, 13, 5, '#8a8478'); glare(c, p, { x: 13, y: -7, gap: 5.6, w: 3.4, h: 2.3, slant: 1.8, col: EMBER, far: .7 }); line(c, 'M-8 -4 L-12 2 M-3 -3 L-5 3 M31 -4 L34 -2', dark(HIDEB, .55), 1.6);
      }
    }), { draw, pose, over } = b;
    b.frames = { ...R.FRAMES, roll: 16 }; b.pose = (a, k) => a === 'roll' ? R.air({ anim: 'roll', k, sway: 0 }) : pose(a, k);
    b.draw = (c, p) => {
      if (p.anim !== 'roll') return draw(c, p); at(c, 0, -46 - Math.abs(sin(p.k * TAU)) * 4, p.k * TAU, g => part(g, b, 'ball', NONE, g => {
        for (let i = 0; i < 9; i++) at(g, 0, 0, i / 9 * TAU + .2, q => shard(q, 0, -36, 0, 21 + odd(i) * 9, 9, i % 2 ? STONED : '#7a766c')); disc(g, 0, 0, 42, 42, STONE, { dx: 0, dy: 0, s: .2 }); slabs(g, [['M-36 -18 L-18 -36 L2 -40 L4 -18 L-14 -6 Z', '#6b6b66'], ['M6 -40 L28 -30 L38 -12 L20 -6 L6 -18 Z', STONED], ['M-40 -12 L-16 -4 L-18 18 L-36 20 Z', STONED], ['M-12 -4 L18 -4 L22 16 L4 26 L-14 18 Z', STONE], ['M22 -4 L40 -8 L39 14 L26 28 L24 14 Z', '#6b6b66'], ['M-34 24 L-16 20 L2 28 L0 41 L-18 38 Z', STONED], ['M6 28 L22 18 L26 31 L10 40 Z', STONE]].map(q => [...q, { ow: 3, dx: 2, dy: 2 }]));
        fill(g, 'M-34 -14 C-32 -28 -18 -38 -4 -39 C-10 -30 -16 -28 -20 -18 C-26 -20 -30 -14 -34 -14 Z', moss); fill(g, 'M16 22 C24 16 32 14 37 12 C34 24 24 34 12 38 C14 30 12 26 16 22 Z', moss); skull(g, -4, 6, 1.3, .8, { crack: true });
      })); at(c, 0, -46 - Math.abs(sin(p.k * TAU)) * 4, 0, g => part(g, b, 'shade', NONE, c => { c.save(); c.globalAlpha = .42; c.fillStyle = INK; c.beginPath(); c.arc(0, 0, 41, 0, TAU); c.clip(); c.beginPath(); c.rect(-60, -60, 120, 120); c.arc(-10, -12, 42, 0, TAU, true); c.fill('evenodd'); c.restore(); }));
    };
    b.over = (c, p) => { if (p.anim !== 'roll') return over(c, p); c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const u = (p.k * 2 + i * .25) % 1, r = 50 + i * 3; c.strokeStyle = `rgba(214,200,170,${.4 * (1 - u)})`; c.lineWidth = 3.4; c.beginPath(); c.arc(0, -46, r, PI * (.86 + u * .3), PI * (1.02 + u * .34)); c.stroke(); } }; return b;
  })();

  /* ---- 4: Krall the packmaster: the wolves are more afraid of him than you are ---- */
  const KR = '#7d8552', PELT = '#4c4c54', PELTD = '#2f2f38';
  F.packmaster = person({
    ...ORCISH, unit: .74, box: { x: -112, y: -186, w: 238, h: 206 }, gait: 'stalk', crouch: 1.6, special: 'horn', nerve: 1, step: 50, stride: 20, lift: 12, bounce: 5, hip: 36, sh: 76, sw: 21, al: [21, 20], aw: 12.6, lw: 12.4, gap: 10, thick: 15, hx: 18, hh: 97, hand: 7.6, hw: 8, sweep: 50, armN: .34, rest: { an: [.3, .6, .98], af: [.25, .8, .5], lean: .16, tilt: -.14, fn: [-6, 0, 0], ff: [7, 0, 0] }, skin: KR, pants: '#3c3029', boot: '#2a2320', gaze: gaze({ x: 8.2, y: -3.6, gap: 6, col: '#ffd23a', glow: 9, a: .75 }),
    back(c, p) { shroud(c, p, PELTD, { x: -10, y: -82, len: 72, w0: 19, w1: 27, back: 14, fly: 20, amp: 7, tears: 7, lining: '#1f1d24' }); for (const [x, l] of [[-22, 36], [-13, 44]]) loose(c, 'krallpelt' + l, p, { n: 4, y0: -56, y1: -50 + l, bend: (q, v) => (wave(q, v) * 7 - (q.wind - .14) * 11) * v * v }, g => piece(g, `M${x - 4} -56 C${x - 9} -40 ${x - 8} -28 ${x - 6} ${-56 + l} L${x} ${-50 + l} L${x + 3} ${-58 + l} C${x + 6} -34 ${x + 5} -44 ${x + 4} -56 Z`, PELT, { ow: 3, dx: 2, dy: 2 })); },
    torso(c, p) {
      piece(c, 'M-22 -80 C-30 -66 -27 -48 -18 -34 L17 -34 C26 -48 30 -66 21 -81 C8 -88 -9 -87 -22 -80 Z', KR, { dx: 7, dy: 5 }); line(c, 'M-14 -66 Q-4 -59 4 -65 Q10 -60 19 -66 M4 -63 L5 -40 M-6 -53 L3 -53 M8 -53 L16 -54 M-5 -45 L3 -45 M8 -45 L14 -46', dark(KR, .45), 1.8); for (const d of ['M-14 -72 L-4 -54', 'M-9 -74 L1 -56', 'M-4 -75 L6 -58']) scar(c, d, KR);
      rags(c, p, -19, 19, -38, 32, '#46322a', { n: 6, amp: 5, seed: 17 }); chain(c, -20, -74, 19, -40, 8, '#8a9098'); chain(c, 20, -76, -18, -42, 8, '#8a9098'); belt(c, -41, 19, '#231b17', null); skull(c, 2, -38, 1.1, 0, { col: '#b8ab8a', crack: true }); for (const [x, l] of [[-13, 13], [13, 11]]) dangle(c, p, x, -36, x, -36 + l, 3, '#8a9098', 2.4, 0, { id: 'tooth', fn: g => G.tooth(g, x, -37 + l, 1.5, -1) });
    },
    front(c, p) { pelt(c, [[-31, -68], [-20, -80], [0, -83], [16, -79], [27, -69]], 19, PELT, { n: 13, side: 1, lay: 0, body: 8, seed: 11 }); trophies(c, -14, -70, 20, -70, 8, 8); },
    cap: c => { for (const [x, y, r, l] of [[-12, -5, -1, 15], [-4, -11, -.4, 19], [6, -10, .25, 15]]) spike(c, x, y, r, l, 4, STEEL); at(c, -2, 1, -.1, g => { g.scale(-.86, .86); K.wolfHead(g, { open: 0, ko: true }, { fur: PELT }); }); },
    face(c, p) {
      c.save(); c.scale(1.1, 1.1); orcFace(c, p, { skin: KR, mane: false, ring: false, hat: g => { // the leader of the pack before him
        piece(g, 'M-19 14 C-27 -4 -23 -24 -6 -31 C10 -36 28 -28 40 -17 C43 -13 40 -8.6 35 -9.4 L27 -10.4 L19 -10 L12 -11.6 L4 -10 C-6 -10 -9 -2 -9 6 L-13 16 Z', PELT, { dx: 5, dy: 4 }); pelt(g, [[-11, 14], [-19, 6], [-22, -8], [-16, -22], [-6, -30]], 9, PELTD, { n: 8, side: 1, lay: .5, body: 5, seed: 12 }); piece(g, 'M-10 -29 L-18 -47 L-11 -44 L-9 -48 L2 -32 Z', PELT, { ow: 3.2, dx: 2, dy: 2 }); piece(g, 'M5 -33 L9 -49 L14 -44 L16 -31 Z', PELTD, { ow: 3.2, dx: 2, dy: 2 });
        fill(g, 'M11 -25 L21 -21.6 L20 -18 L13 -19 Z', '#0a0709', true); line(g, 'M9 -27 L22 -22', PELTD, 2.4); line(g, 'M27 -20 L29 -15 M32 -18.4 L33.6 -14', dark(PELT, .5), 1.3); fill(g, oval(39.4, -15.4, 3, 2.6), '#0c0809', true); for (const [x, l] of [[13, 4], [18, 5], [23, 4], [29, 5], [35, 8]]) fill(g, `M${x - 2} -11 L${x + .4} ${-11 + l} L${x + 2} -10.6 Z`, '#e2d6b4');
      } }); c.restore();
    },
    off: (c, p) => { loose(c, 'krallring', p, { x: 0, y: 0, turn: q => wave(q, .8) * .16 }, c => { chain(c, 0, 0, 0, -30, 7, '#8a9098'); at(c, 0, -36, 0, g => { line(g, oval(0, 0, 8, 8), INK, 7); line(g, oval(0, 0, 8, 8), '#4a3324', 4); for (let i = 0; i < 6; i++) at(g, cos(i * 1.05) * 9, sin(i * 1.05) * 9, i * 1.05 + PI / 2, q => spike(q, 0, 0, 0, 6, 2, STEEL)); }); }); loose(c, 'krallchain', p, { x: 2, y: 2, turn: q => wave(q, .7) * .2 }, c => chain(c, 0, 0, 5, -21, 5, '#7b8088')); },
    item(c, p) {
      if (p.spell) { piece(c, 'M-4 8 C-8 -8 -5 -26 9 -36 C18 -40 27 -34 24 -26 C13 -22 6 -8 5 8 Z', '#3a302c', { dx: 4, dy: 2.4 }); fill(c, oval(18, -32, 7.4, 4, -.5), '#120b0c', true); for (const y of [2, -8]) line(c, `M-5 ${y} L5 ${y - .6}`, BRASS, 2.8); line(c, 'M-1 -21 L9 -17', BRASS, 2.8); chain(c, -4, 4, 8, 14, 4, '#7b8088', 5); return; }
      rod(c, 0, 17, 0, -8, '#3a281c', 5, { ow: 3.6 }); G.wrap(c, -4, 14, 2.6, '#6e5236'); piece(c, 'M-14 -14 C-8 -6 8 -6 15 -13 L12 -4 C6 -1 -6 -1 -11 -5 Z', BONE, { ow: 3.2, dx: 2, dy: 1.6 }); piece(c, 'M-6 -11 L-8 -28 L-12 -31 L-8 -36 L-9 -46 L-13 -50 L-8 -55 L-7 -66 C-3 -76 7 -84 18 -85 C12 -76 11 -66 11 -54 L10 -34 L8 -11 Z', STEEL, { dx: 5, dy: 1, w: 1.8, s: .32, in: g => { line(g, 'M-1 -13 L0 -62', '#5a6066', 2.4); } }); for (const y of [-20, -30, -40, -50]) fill(c, `M10.6 ${y} l-5 -1.6 l5 -3 Z`, INK);
    }
  });

  /* ---- 5: The queen of the bats: a long dead lady with a very long neck for gossip ---- */
  const DQ = '#54405c', DQL = '#a08a94', WEBQ = '#6e2433', BLOODRED = '#ff2a2a';
  F.batqueen = flyer({
    unit: .84, box: { x: -132, y: -186, w: 266, h: 236 }, bob: 8, slow: true, low: 26, special: 'roar', mates: p => { p.howl = p.anim === 'special' ? p.open : 0; },
    draw(c, p) {
      at(c, p.x || 0, -46 + p.y, p.lean * .7 + p.tilt * .5, g => {
        batWing(g, -1, p.flap, dark(DQ, .2), dark(WEBQ, .22), { L: 74, x: 12, y: -8, tip: p.tip }); batWing(g, 1, p.flap, DQ, WEBQ, { L: 74, x: 12, y: -8, tip: p.tip }); g.scale(p.sx, p.sy); const w = p.sway;
        // a gown, or what the moths have left of it
        for (const [x, l, r] of [[-9, 26, -.1], [9, 24, .12]]) at(g, x, 22, r + w * .05, q => part(q, F.batqueen, 'leg' + l, NONE, q => { limb2(q, 0, 0, -1, l * .5, 0, l, 6, DQ); for (const a of [-.5, 0, .5]) at(q, 0, l, a, z => piece(z, 'M-1.8 -2 L0 11 L1.8 -2 Z', BONE, { ow: 2.4, dx: .8, dy: 0, w: .8 })); }));
        rags(g, p, -20, 20, 10, 42, '#4a1822', { n: 6, amp: 6, back: 2, seed: 8, air: 1 }); rags(g, p, -15, 15, 6, 26, '#2c1a28', { n: 5, amp: 5, back: 1, seed: 21, air: 1 });
        part(g, F.batqueen, 'torso', NONE, g => { piece(g, 'M-17 -22 C-25 -10 -18 8 -12 18 L12 18 C18 8 25 -10 17 -22 C8 -29 -8 -29 -17 -22 Z', DQ, { dx: 6, dy: 5 }); line(g, 'M-1 -12 L0 10 M-3 -9 Q-10 -8 -14 -13 M-3 -3 Q-9 -1 -14 -5 M-2 3 Q-8 5 -11 2 M2 -9 Q9 -8 14 -13 M2 -3 Q9 -1 14 -5 M2 3 Q8 5 11 2', dark(DQ, .55), 1.9); line(g, 'M-3 -10 Q-10 -9 -14 -14 M2 -10 Q9 -9 14 -14 M-3 -4 Q-9 -2 -14 -6 M2 -4 Q9 -2 14 -6', light(DQ, .22), .9);
        pelt(g, [[-30, -16], [-20, -28], [0, -31], [20, -28], [30, -16]], 17, '#d0c4bc', { n: 13, side: 1, lay: 0, body: 7, seed: 6 }); disc(g, 0, -16, 5, 6, BLOODRED, { ow: 3, raw: true, dx: 1.6, dy: 2 }); chain(g, -20, -26, -4, -18, 4, BRASS, 2); chain(g, 20, -26, 4, -18, 4, BRASS, 2); });
        at(g, 3, -52, p.tilt * .6 - p.howl * .22, q => part(q, F.batqueen, 'head', p, (q, p) => {
          const m = p.open; piece(q, 'M-7 10 L-8 26 L7 28 L8 10 Z', DQL, { ow: 3.2, dx: 3, dy: 1 });
          for (const [s, k] of [[-1, 0], [1, .2]]) at(q, s * 11, -8, 0, z => { z.scale(s, 1); piece(z, 'M-2 8 C2 -8 10 -26 28 -36 L25 -27 L31 -24 L25 -17 L28 -12 C22 -2 12 8 2 12 Z', dark(DQ, k), { ow: 3.4, dx: 3, dy: 2.4 }); fill(z, 'M2 5 C6 -8 14 -20 23 -27 C22 -14 14 0 5 8 Z', '#8a4450'); line(z, oval(20, -6, 2.4, 3), BRASS, 1.5); });
          piece(q, `M-15 -10 C-16 -22 -8 -28 1 -28 C11 -28 17 -21 16 -10 C16 -3 14 2 11 7 L${8 + m} ${17 + m * 9} C5 ${22 + m * 9} -2 ${22 + m * 9} -5 ${17 + m * 9} L-10 7 C-14 2 -15 -4 -15 -10 Z`, DQL, { dx: 4, dy: 4 });
          fill(q, 'M-14 -9 L-7 -1 L-8 8 Z M15.4 -9 L9.6 -1 L10 7 Z', dark(DQL, .35)); glare(q, p, { x: 1.4, y: -8, gap: 6.6, w: 4, h: 3, slant: 2, col: BLOODRED, core: '#ffd0a0', hole: '#1a0a12', far: .92 }); piece(q, 'M-12 -15 C-8 -17 -3 -14 -.6 -9.6 L-2 -8 C-5 -11 -9 -12 -12 -11.4 Z M15 -15 C11 -17 6 -14 3.4 -9.6 L4.8 -8 C8 -11 12 -12 15 -11.4 Z', DQ, { ow: 1.6, dx: .8, dy: .8, w: .7 });
          fill(q, 'M-1.4 0 L1.4 -7 L4.2 0 L2.6 2 L1.4 .4 L.2 2 Z', '#2c1620'); maw(q, -8, 6, 11, 6, { m, sag: 1.4, h: 2.6, gape: 9, n: 6, size: 2.6, low: 5 }); for (const x of [-3.6, 6.6]) fill(q, `M${x - 1.9} 6.6 L${x + .2} ${15 + m * 2.4} L${x + 2} 6.6 Z`, '#f2e8cc'); line(q, `M-3.4 ${15 + m * 2} l0 3.4 M6.8 ${15 + m * 2} l.2 2.2`, '#c22', 1.5, 'round', true);
          at(q, 1, -25, .02, z => crown(z, 15, '#3b3640', '#ff3a3a', { teeth: [[-.9, 20, -.34], [-.5, 26, -.14], [0, 34, 0], [.5, 26, .14], [.9, 20, .34]] }));
        }));
      });
    },
    glow(c, p) { if (p.ko) return; at(c, p.x || 0, -46 + p.y, p.lean * .7 + p.tilt * .5, g => { halo(g, 0, -16, 16, BLOODRED, .45); at(g, 3, -52, p.tilt * .6 - p.howl * .22, q => gaze({ x: 1.4, y: -8, gap: 6.6, col: BLOODRED, glow: 12, a: .7 })(q, p)); if (p.fx > .1 || p.anim === 'special') { for (let i = 0; i < 3; i++) { const u = (p.k * 3 + i / 3) % 1; g.strokeStyle = `rgba(255,120,120,${.4 * (1 - u) * p.open})`; g.lineWidth = 3; g.beginPath(); g.ellipse(6, -40, 24 + u * 60, 16 + u * 42, 0, 0, TAU); g.stroke(); } } }); }
  });

  /* ---- 6: Old Bogbelly: the marsh got up one night and was hungry ---- */
  const MUD = '#6e7040', MUDD = '#4a4e30', REED = '#4d5c2e', SICK = '#d8ff4a';
  const BOILS = [[-14, -34, 6], [10, -27, 7.6], [25, -36, 5.4], [-2, -49, 4.4], [-26, -46, 4.6]];
  F.bogbelly = person({
    adult: true, unit: .76, box: { x: -116, y: -174, w: 240, h: 194 }, gait: 'lumber', kind: 'slam', special: 'roar', step: 44, stride: 15, lift: 7, bounce: 6, swag: 1.15, hip: 20, sh: 70, sw: 31, al: [23, 24], aw: 17, lw: 18, gap: 16, thick: 28, hx: 17, hh: 74, hand: 10, hw: 14, armN: .3, rest: { an: [.2, .45, 2], af: [.4, .45, 1.6], lean: .12, tilt: -.08, fn: [-4, 0, 0], ff: [5, 0, 0] }, skin: MUD, pants: MUDD, boot: MUDD, bare: true, claw: '#c2b98c', toe: 1.6, gaze: gaze({ x: 10, y: -10, gap: 9, col: SICK, glow: 12, a: .7 }),
    back(c, p) { // a drowned tree
      loose(c, 'bogtree', p, { x: -10, y: -70, turn: q => q.sway * .03 }, (c, p) => { c.translate(10, 70); for (const [d, t] of [['M-12 -66 C-24 -84 -26 -96 -40 -110', 9], ['M-24 -88 C-34 -92 -44 -92 -54 -88', 5], ['M-31 -100 C-30 -112 -26 -118 -24 -128', 5], ['M4 -76 C6 -92 -2 -104 2 -120', 7], ['M3 -96 C12 -104 16 -110 18 -120', 4.4], ['M-46 -91 L-52 -102', 3]]) tube(c, d, '#3b3128', t, { ow: 3.4 });
      for (const [x, y, l, s] of [[-50, -88, 24, 1], [-38, -106, 20, 2], [14, -112, 22, 3], [-20, -84, 18, 4]]) rags(c, p, x - 4, x + 4, y, l, REED, { n: 2, amp: 5, back: 5, seed: s, ow: 2.6 }); loose(c, 'boglamp', p, { x: -52, y: -88, turn: q => q.sway * .2 }, g => { line(g, 'M0 0 L0 20', INK, 3); line(g, 'M0 0 L0 20', '#8f7a58', 1.4); G.lamp(g, 0, 31, 1.5, '#d8ff4a'); }); });
    },
    torso(c, p) {
      piece(c, `M-30 -78 C-50 -62 -56 -32 -44 -14 C-40 -6 -36 2 -33 -8 C-29 0 -25 6 -20 -7 C-9 -2 6 -2 14 -7 C19 5 25 4 28 -8 C34 -1 42 -5 46 -16 C55 -38 49 -64 30 -79 C10 -88 -12 -87 -30 -78 Z`, MUD, { dx: 11, dy: 9, w: 2.6 }); line(c, 'M-36 -58 C-30 -50 -18 -50 -10 -56 M10 -58 C18 -51 30 -52 38 -60 M-44 -34 C-42 -28 -38 -24 -32 -22 M46 -36 C44 -28 40 -24 34 -22', dark(MUD, .5), 2.4);
      skull(c, -30, -26, 1.24, -.5, { crack: true, col: '#a79f7c' }); skull(c, 33, -52, 1, .4, { col: '#a79f7c' }); at(c, 18, -14, -.5, g => { for (const x of [-4, 0, 4]) limb2(g, 0, 6, x * .6, 0, x, -8, 2.6, '#a79f7c', { ow: 2.6 }); limb2(g, 0, 16, 0, 10, 0, 4, 5, '#a79f7c', { ow: 3 }); }); // guests who stayed
      for (const [x, y, r] of BOILS) { disc(c, x, y, r + 1.8, r + 1.2, dark(MUD, .2), { ow: 2.6, dx: 1, dy: 1 }); disc(c, x, y, r, r * .92, '#b7c23c', { ow: 1.8, raw: true, dx: 1.8, dy: 1.8, l: .7, w: 1.4 }); }
      for (const [x, y, h] of [[-46, -44, 18], [44, -40, 16], [-37, -66, 12], [2, -8, 12]]) loose(c, 'bogdrip' + x, p, { n: 2, y0: y, y1: y + h, bend: () => 0, rise: (q, v) => q.sway * 2.6 * v }, c => piece(c, `M${x - 5} ${y} C${x - 5} ${y + h * .6} ${x - 3} ${y + h} ${x} ${y + h} C${x + 3} ${y + h} ${x + 5} ${y + h * .6} ${x + 5} ${y} Z`, MUDD, { ow: 2.6, dx: 1.6, dy: 1 }));
    },
    front(c, p) { rags(c, p, -42, -14, -76, 30, REED, { n: 4, amp: 5, seed: 6, back: 4 }); for (const [x, y, s, col] of [[-36, -80, 1.2, '#7a3a2c'], [-22, -86, .86, '#8a6a3a'], [-46, -72, .8, '#8a6a3a']]) at(c, x, y, -.2, g => { slab(g, -3, -6, 6, 11, '#b8ab86', 2, { ow: 3 }); piece(g, 'M-12 -4 C-12 -17 10 -18 12 -5 C6 -2 -6 -1 -12 -4 Z', col, { ow: 3.2, dx: 3, dy: 2 }); for (const q of [-7, 0, 7]) dot(g, q, -8 - (q ? 0 : 3), 1.4, '#d0c49a'); }, s); },
    face(c, p) {
      const m = p.open; piece(c, `M-26 0 C-30 -18 -18 -30 2 -30 C22 -31 34 -18 34 0 C36 12 32 ${24 + m * 8} 20 ${28 + m * 10} C6 ${32 + m * 11} -12 ${30 + m * 9} -20 ${22 + m * 6} C-26 14 -26 6 -26 0 Z`, MUD, { dx: 7, dy: 6 }); line(c, 'M-18 -4 C-20 2 -20 8 -17 13 M-8 -22 C-2 -18 6 -18 14 -22', dark(MUD, .5), 2);
      maw(c, -19, 4, 34, 3, { m, sag: 5, h: 6, gape: 12, n: 9, size: 7, low: 8, jut: 2, seed: 4, teeth: '#b8ac7c', tusk: [[.14, 15, 3.4], [.88, 14, 3]] }); if (m > .3) for (const x of [-4, 14, 22]) line(c, `M${x} 9 Q${x + 1} ${14 + m * 6} ${x - 1} ${19 + m * 14}`, 'rgba(190,220,90,.6)', 1.6, 'round', true);
      glare(c, p, { x: 10, y: -10, gap: 9, w: 5, h: 3.4, slant: 2.2, col: SICK, core: '#fbffd8', far: .84 }); piece(c, 'M-10 -20 C-2 -23 6 -18 9 -11 L6 -8 C2 -13 -4 -15 -10 -14 Z M31 -19 C25 -22 17 -18 13 -11 L16 -8 C20 -13 25 -14 31 -13 Z', MUDD, { ow: 2.6, dx: 1.6, dy: 1.6 }); fill(c, 'M8 -1 l3 -1.4 l.4 2.4 Z M15 -2 l3 1.2 l-2.4 1.4 Z', INK);
      rags(c, p, -28, 1, -29, 24, REED, { n: 5, amp: 4, back: 5, seed: 3, over: true }); rags(c, p, -26, -8, -14, 34, '#3f4a28', { n: 3, amp: 5, back: 5, seed: 13 }); for (const x of [-20, -8, 4]) loose(c, 'bogreed', p, { x, y: -30, turn: q => -.3 + x * .02 + q.sway * .1 }, g => { line(g, 'M0 2 Q0 -8 1 -19', INK, 4.4); line(g, 'M0 2 Q0 -8 1 -19', REED, 2.2); piece(g, 'M-2 -17 L4 -17 L3.4 -28 L-1.4 -28 Z', '#54351f', { ow: 2.6, dx: 1.4, dy: 0 }); });
    },
    glow(c, p) { for (const [x, y, r] of BOILS) halo(c, x, y, r * 2.1, SICK, .32 + p.fx * .3); halo(c, 2, -36, 84, '#9ad03a', .13 + p.fx * .12); at(c, -10, -70, p.sway * .03, g => at(g, -42, -18, p.sway * .2, q => halo(q, 0, 30, 28, SICK, .55))); }
  });

  /* ---- 7: The scrap crusher: a furnace on wheels that was taught to bite ---- */
  const DRIVER = person({ ...GOBLIN, tag: 'driver', rest: { an: [1.1, .5, 2.2], af: [1.2, .4, 1.4], lean: .1 }, item: null, torso: (c, p) => K.gobBody(c, p, { cloth: '#3a2a24' }), face: (c, p) => gobFace(c, p, { hat: g => piece(g, 'M-15 -8 C-16 -18 -7 -23 2 -23 C11 -23 18 -18 18 -9 L13 -10.4 L9 -7 L5 -10.4 L-5 -9.6 Z', '#5f636b', { ow: 3.2, dx: 3.4, dy: 2.6 }) }) }), HULL = '#454950', HULLD = '#2f3238', HOT = '#ff6a1f';
  /* A wheel in four layers: what turns turns, and the light stays where it is */
  const wheel = (c, x, y, r, a, far) => { const S = F.crusher, id = r + (far ? 'F' : 'N'), W = (n, t, fn) => at(c, x, y, t, g => part(g, S, n + id, NONE, fn));
    W('spikes', a, g => { for (let i = 0; i < 9; i++) at(g, 0, 0, i / 9 * TAU, q => piece(q, `M-4 ${-r + 3} L0 ${-r - 6} L4 ${-r + 3} Z`, far ? '#5c6167' : '#8b9197', { ow: 3, dx: 1.4, dy: 0, w: .9 })); }); W('disc', 0, g => disc(g, 0, 0, r, r, far ? '#2a2420' : '#3d322a', { dx: 3, dy: 3 }));
    W('spokes', a, g => { for (let i = 0; i < 4; i++) at(g, 0, 0, i * PI / 4, q => line(q, `M0 ${-r + 4} L0 ${r - 4}`, INK, 3.4)); }); W('rim', 0, g => { line(g, oval(0, 0, r - 2, r - 2), INK, 6); line(g, oval(0, 0, r - 2, r - 2), far ? '#4b5057' : '#6f757d', 3.4); disc(g, 0, 0, r * .3, r * .3, far ? '#4b5057' : '#7b8088', { ow: 3, dx: 1.4, dy: 1.4 }); }); };
  /* Iron that gets hot */
  const heat = p => { const w = Math.min(1, p.hot * 3) * .3 + p.hot * .45; return w ? [A.blend(HULL, '#d8481a', w), A.blend(HULLD, '#a8300f', w)] : [HULL, HULLD]; };
  F.crusher = {
    unit: .76, box: { x: -112, y: -196, w: 248, h: 216 }, kind: 'machine', step: 90, dies: true, frames: { ...R.FRAMES, walk: 14, idle: 14, hot: 10 },
    pose(a, k) {
      const w = seg(k, .26, .46) * (1 - seg(k, .62, 1)), u = seg(k, .04, .28) * (1 - seg(k, .34, .44)), at = a === 'attack', q = a === 'special' ? sin(seg(k, .1, .9) * PI) : 0, d = a === 'die' || a === 'die2' ? k : 0, ko = a === 'hurt' || d > .3, dn = seg(d, .2, .5), mate = ko ? R.pose('hurt', 0, DRIVER) : R.pose(at ? 'special' : 'idle', k, DRIVER); if (!ko) { mate.fn = [0, 0, 0]; mate.ff = [0, 0, 0]; }
      return R.air({ anim: a, k, die: d, dn, cold: d > .7, fall: d > 0, turn: a === 'walk' ? k * TAU : 0, spin: a === 'walk' ? k * TAU * 2 : at ? k * TAU * 2 : a === 'hot' ? 0 : k * TAU * .4, shake: a === 'hot' ? sin(k * TAU * 5) * 1.8 : a === 'walk' ? sin(k * TAU * 2) * 2 + sin(k * TAU * 5) * .7 : q ? sin(k * TAU * 8) * 2 * q : sin(k * TAU * 2) * .7, rock: a === 'walk' ? sin(k * TAU) * .03 : a === 'hurt' ? -.1 : at ? -.09 * u + .07 * w : q * -.06, hit: at ? w - u * .8 : 0, ko, open: at ? 1 : .2, hot: a === 'hot' ? .62 + sin(k * TAU * 2) * .38 : q * .5, s: sin(k * TAU), c: cos(k * TAU), sway: a === 'walk' ? sin(k * TAU * 2 - 1) : sin(k * TAU) * .5, fx: q, mate });
    },
    draw(c, p) {
      const S = F.crusher, t = p.turn, d = p.die, dn = p.dn, warm = Math.round(p.hot * 8) / 8, [H, HD] = heat({ hot: warm });
      wheel(c, -40 - dn * 10, -17, 17, t - dn, true); wheel(c, 22 + dn * 6, -15, 15, t, true);
      c.save(); c.translate(0, p.shake + dn * 17); c.rotate(p.rock - dn * .2);
      // chimneys
      for (const [x, y, h, r] of [[-56, -100, 40, -.12], [-38, -108, 48, .02]]) at(c, x, y, r + dn * (x < -50 ? -.7 : .4), g => part(g, S, 'chimney' + h, p, (g, q) => { const [H, HD] = heat(q); piece(g, `M-7 8 L-8 ${-h} L8 ${-h} L7 8 Z`, HD, { dx: 5, dy: 0 }); slab(g, -10.6, -h - 7, 21, 9, H, 2, { ow: 3.4 }); for (const z of [-7, 0, 7]) spike(g, z, -h - 6, z * .04, 9, 2.6); slab(g, -9, -h * .5, 18, 5, H, 1, { ow: 3 }); }));
      part(c, S, 'hull', p, (c, q) => {
        const [H] = heat(q), W = '#5a3c26'; piece(c, 'M-68 -28 L-74 -82 L-60 -104 L-12 -110 L18 -94 L46 -76 L54 -32 Z', H, { dx: 11, dy: 9, w: 2.8, in: g => { line(g, 'M-74 -58 L54 -54 M-18 -110 L-14 -28 M20 -94 L22 -28', INK, 2); } }); bolts(c, [-66, -54, -42, -30, 4, 14, 30, 42].flatMap(x => [[x, -53], [x, -33]]), '#8f969d', 1.7);
        piece(c, 'M-72 -36 L56 -36 L58 -24 L-70 -22 Z', W, { ow: 3.6, dx: 3, dy: 4, in: g => line(g, 'M-50 -36 L-49 -22 M-20 -36 L-19 -22 M12 -36 L13 -22 M38 -36 L39 -22', INK, 1.6) }); for (const x of [-62, -46, -30, -14, 2, 18, 34, 48]) spike(c, x, -23, PI + (x > 30 ? -.2 : .1), 10, 3.6, '#8b9197');
      });
      // the furnace, and the face they gave it
      part(c, S, 'furnace', p, (c, q) => {
        const HD = heat(q)[1], a = q.cold ? '#1a0a08' : HOT, b = q.cold ? '#1a0a08' : '#ffe08a'; piece(c, 'M-64 -64 C-66 -92 -50 -100 -36 -100 C-20 -100 -8 -90 -10 -66 L-16 -58 L-18 -42 L-54 -42 L-57 -56 Z', HD, { ow: 4, dx: 6, dy: 5, w: 2.4, in: g => { line(g, 'M-37 -100 L-37 -84', INK, 1.8); } }); fill(c, 'M-58 -76 C-56 -86 -43 -84 -42 -73 C-43 -64 -55 -62 -58 -70 Z M-31 -73 C-31 -84 -18 -86 -15 -76 C-15 -66 -27 -62 -31 -70 Z', a, true); fill(c, 'M-54 -76 C-52 -80 -46 -79 -46 -73 C-47 -69 -52 -68 -54 -71 Z M-27 -73 C-27 -79 -21 -80 -19 -76 C-19 -70 -25 -68 -27 -71 Z', b, true); line(c, 'M-62 -82 L-41 -74 M-32 -74 L-11 -82', INK, 5); line(c, 'M-62 -82 L-41 -74 M-32 -74 L-11 -82', '#6f757d', 2.4); fill(c, 'M-37 -68 L-41 -60 L-33 -60 Z', INK);
        fill(c, 'M-54 -56 L-18 -56 L-20 -44 L-52 -44 Z', a, true); fill(c, 'M-50 -53 L-22 -53 L-24 -46 L-48 -46 Z', q.cold ? '#1a0a08' : '#ffd36a', true); for (const x of [-50, -43, -36, -29, -22]) piece(c, `M${x - 2.6} -57 L${x + 2.6} -57 L${x + 2} -43 L${x - 2} -43 Z`, '#5c6167', { ow: 2.6, dx: 1.4, dy: 0, w: .9 });
      });
      // trophies on the side
      at(c, 33, -62, .1 + p.sway * .02, g => part(g, S, 'trophy', NONE, g => piece(g, 'M-12 -14 L0 -17 L12 -14 C13 0 7 10 0 15 C-7 10 -13 0 -12 -14 Z', '#5b2320', { ow: 3.2, dx: 4, dy: 3, in: q => { line(q, 'M0 -17 L0 15 M-13 -3 L13 -3', '#8a8f96', 2.4); line(q, 'M-8 -12 L6 6', INK, 1.8); } }))); at(c, -4, -58, p.sway * -.12, g => part(g, S, 'bonechain', NONE, g => { chain(g, 0, 0, 0, 22, 5, '#7b8088'); skull(g, 0, 28, .9, 0, { crack: true }); }));
      // the cage and the one who asked to drive
      part(c, S, 'seat', p, (c, q) => piece(c, 'M-10 -106 L30 -88 L30 -84 L-10 -98 Z', heat(q)[1], { ow: 3, dx: 2, dy: 1 })); c.save(); c.translate(9, -77); c.scale(.86, .86); DRIVER.draw(c, p.mate); c.restore();
      part(c, S, 'cage', p, (c, q) => { const [H] = heat(q); piece(c, 'M-14 -100 L36 -78 L32 -64 L-16 -82 Z', H, { dx: 5, dy: 4 }); for (const [x, y] of [[-11, -99], [2, -93], [15, -87.4], [28, -82]]) rod(c, x, y, x + 1, y - 52 + x * .24, '#6b7078', 3, { ow: 3 }); piece(c, 'M-18 -152 L34 -132 L31 -126 L-19 -145 Z', H, { ow: 3.4, dx: 2, dy: 2 }); for (const [x, y] of [[-12, -151], [3, -145], [18, -139]]) spike(c, x, y, .3, 13, 3.4); skull(c, 31, -138, 1.1, .2, { crack: true }); });
      at(c, -16, -148, -.12 + p.sway * .03, g => part(g, S, 'flag', p, (g, p) => { rod(g, 0, 6, 0, -34, WOOD, 3.6, { ow: 3.2 }); rags(g, p, -20, 0, -32, 24, KRED, { n: 3, amp: 5, back: 5, seed: 4 }); }));
      // the drum in front that gives the thing its name
      const r = p.hit < 0 ? p.hit : 0, f = p.hit > 0 ? p.hit : 0, hx = 74 + f * 18 + r * 14, hy = -30 + r * 38 + f * 3 + dn * 6; strut(c, S, 'arm' + warm, 10, [28, -50, hx, hy], (c, q) => rod(c, ...q, HD, 10, { ow: 4 })); c.restore(); c.save(); c.translate(0, p.shake + dn * 12); c.rotate(p.rock * .6); const a = p.spin;
      at(c, hx, hy, a, c => part(c, S, 'drumteeth', NONE, c => { for (let i = 0; i < 12; i++) at(c, 0, 0, i * TAU / 12, g => piece(g, 'M-6 -20 L-4 -30 L2 -38 L5 -20 Z', '#8b9197', { ow: 3, dx: 2, dy: 0, w: 1 })); })); at(c, hx, hy, 0, g => part(g, S, 'drum', p, (g, q) => disc(g, 0, 0, 25, 25, heat(q)[0], { dx: 7, dy: 7, w: 2.4 }))); at(c, hx, hy, a, g => part(g, S, 'drumbolts', NONE, g => { for (let i = 0; i < 6; i++) { const q = i / 6 * TAU; dot(g, cos(q) * 16, sin(q) * 16, 3.4, INK); dot(g, cos(q) * 16 - .5, sin(q) * 16 - .6, 1.9, '#9aa1a8'); } line(g, 'M-24 0 L24 0 M0 -24 L0 24', INK, 1.8); })); at(c, hx, hy, 0, g => part(g, S, 'hub', p, (g, q) => disc(g, 0, 0, 8, 8, heat(q)[1], { ow: 3.4 })));
      strut(c, S, 'rod', 8, [14, -42, hx, hy], (c, q) => rod(c, ...q, '#5c6167', 8, { ow: 4 })); for (const [x, y] of [[hx, hy], [18, -41.6]]) thing(c, 'bigbolt', x, y, 0, g => bolts(g, [[0, 0]], '#9aa1a8', 2.6)); strut(c, S, 'drumchain' + Math.round(f * 5), 4, [34, -66, hx + 2, hy - 8], (c, q) => chain(c, ...q, 7, '#7b8088', 6 - f * 5)); c.restore();
      wheel(c, -28 - dn * 6, -20, 20, t); if (d) { const u = seg(d, .15, .9); at(c, 28 + u * 44, -17 + (u > .8 ? (u - .8) * 20 : 0), 0, g => { g.scale(1, 1 - seg(d, .7, 1) * .5); wheel(g, 0, 0, 17, u * 5); }); } else wheel(c, 26, -17, 17, t);
    },
    over(c, p) {
      const dn = p.dn, out = 1 - seg(p.die, .5, .8); c.save(); c.translate(0, p.shake + dn * 17); c.rotate(p.rock - dn * .2); const a = (.5 + p.hot * .5) * out; halo(c, -50, -74, 15, HOT, a); halo(c, -23, -74, 15, HOT, a); halo(c, -36, -50, 27, HOT, a); if (p.hot) { halo(c, -20, -66, 92, '#ff6a1f', .3 * p.hot); halo(c, 74, -30, 48, '#ff7a2a', .5 * p.hot); }
      if (out > .1) for (const [x, y, s] of [[-61.6, -146, 13], [-38.6, -161, 16]]) { flame(c, x, y, (s + p.hot * 13) * out, (p.k + x * .1 + 9) % 1); halo(c, x, y - 7, 19 + p.hot * 15, '#ff8a2a', .5 * out); } if (p.die > .15) { const b = sin(seg(p.die, .15, .7) * PI); flame(c, -36, -46, 46 * b, p.k * 3 % 1); flame(c, 6, -70, 38 * b, (p.k * 3 + .4) % 1); halo(c, -20, -60, 90 * b + 1, '#ff8a2a', .7 * b); } c.restore();
    }
  };

  /* ---- 8: The siege mammoth: fur, iron and a war on its back ---- */
  const EYE = '#ff3b1c', MA = '#584334', MAD = '#382a24', MASK = '#4b5057', CREW = person({ ...GOBLIN, tag: 'crew', seated: true, rest: { an: [.9, .7, 2.4], af: [.3, .9, 1.4], lean: .1 }, torso: (c, p) => K.gobBody(c, p), face: gobFace, item: c => G.cleaver(c, { s: .9 }), cap: c => pauldron(c, 0, -1, '#5c5148', .62, { spikes: [[-5, -8, -.5], [3, -10, .1]] }) }), CREW2 = person({ ...GOBLIN, seated: true, rest: { an: [1, .7, 2.6], af: [.3, .9, 1.4], lean: .1 }, torso: (c, p) => K.gobBody(c, p, { cloth: '#3a2a24', seed: 6 }), face: (c, p) => gobFace(c, p, { hat: g => { piece(g, 'M-15 -7 C-16 -17 -7 -22 2 -22 C11 -22 18 -17 18 -8 L12 -9.6 L9 -6.6 L5 -9.6 L-4 -8.6 Z', '#6b6f76', { ow: 3.2, dx: 3.4, dy: 2.6 }); spike(g, 1, -21, 0, 10, 2.8); } }), item: c => G.spear(c, { len: 44 }) });

  F.mammoth = beast({
    unit: .8, box: { x: -112, y: -216, w: 246, h: 232 }, special: 'roar', step: 66, stride: 20, lift: 11, bounce: 5, trot: true, hip: 36, len: 32, lw: 20, belly: 27, leg: MAD, shape: [1.5, 1.35, 1.1, 1.05, 1], headAt: [50, -74], tailAt: [-54, -68], gaze: gaze({ x: 11, y: -11, gap: 7, col: EYE, glow: 11, a: .75 }),
    hoof: (c, far) => { const f = far ? MAD : MA; pelt(c, [[-12, -14], [0, -15], [12, -14]], 13, dark(f, .1), { n: 7, side: 1, lay: 0, body: 7, seed: 4 }); piece(c, 'M-12 -8 L10 -8 L14 5 L-13 5 Z', dark(f, .3), { dx: 3, dy: 2 }); for (const x of [-7, 0, 7]) piece(c, `M${x - 2.6} 5 C${x - 2} 0 ${x + 3} 0 ${x + 4} 5 Z`, '#a99c7c', { ow: 2, dx: .8, dy: .8, w: .8 }); },
    tailD: (c, p) => loose(c, 'mammothtail', p, { n: 5, y0: 0, y1: 46, bend: (q, v) => q.tail * 16 * v * v }, c => { tube(c, 'M0 0 C-10 8 -13 22 -10 34', MAD, 5); pelt(c, [[-15, 30], [-5, 30]], 15, '#241c1c', { n: 4, side: 1, lay: 0, body: 4, seed: 3 }); }),
    mates: p => { p.crowd = [[CREW, 0], [CREW2, .4]].map(([Q, k]) => p.ko ? R.pose('hurt', 0, Q) : R.pose(p.anim === 'attack' ? 'attack' : p.anim === 'special' ? 'special' : 'idle', (p.k + k) % 1, Q)); },
    behind(c, p) {
      loose(c, 'mammothflag', p, { x: -26, y: -146, turn: q => -.06 + q.sway * .03 }, (g, p) => { rod(g, 0, 10, 0, -52, WOOD, 4, { ow: 3.4 }); rod(g, -17, -44, 10, -48, WOOD, 3.2, { ow: 3 }); rags(g, p, -17, 9, -45, 36, '#5c1a18', { n: 4, amp: 6, back: 7, seed: 6 }); skull(g, 0, -57, 1.2, 0, { crack: true }); });
      piece(c, 'M-34 -98 L-36 -152 L30 -152 L32 -98 Z', '#33241b', { ow: 3.6, dx: 4, dy: 2 });
    },
    crew: (c, p) => { for (const [i, [Q, x, s]] of [[CREW, -13, .84], [CREW2, 14, .8]].entries()) { c.save(); c.translate(x, -112); c.scale(s, s); Q.draw(c, p.crowd[i]); c.restore(); } },
    body(c, p) {
      // the tower: raw trunks, sharpened, and the shields of those who stood in the way
      for (let i = 0; i < 7; i++) { const x = -35 + i * 10.6, h = 134 + odd(i + 3) * 10; piece(c, `M${x - 5.4} -92 L${x - 5} ${-h} L${x} ${-h - 12} L${x + 5} ${-h} L${x + 5.4} -92 Z`, i % 2 ? '#6a4a32' : '#5a3e2a', { ow: 3.2, dx: 3, dy: 0, w: 1.3 }); } for (const y of [-108, -128]) { rod(c, -41, y, 35, y + 1, '#6b7078', 4, { ow: 3.4 }); bolts(c, [[-34, y], [-13, y], [8, y], [29, y + 1]], '#9aa1a8', 1.6); }
      for (const [x, y, r, col] of [[-20, -117, .1, '#5b2320'], [10, -115, -.12, '#39424e']]) at(c, x, y, r, g => { disc(g, 0, 0, 12.4, 12.4, col, { ow: 3.4, dx: 4, dy: 4 }); line(g, oval(0, 0, 11, 11), '#7a7f86', 2.4); disc(g, 0, 0, 4, 4, '#8b9197', { ow: 2.8 }); line(g, 'M-8 -6 L5 7', INK, 1.6); }); spike(c, 36, -112, 1.35, 20, 4); spike(c, 36, -126, 1.2, 18, 4);
      piece(c, 'M-55 -62 C-60 -92 -36 -104 -6 -104 C28 -106 55 -96 57 -64 C58 -46 50 -34 40 -30 L-40 -30 C-52 -36 -55 -48 -55 -62 Z', MA, { dx: 11, dy: 10, w: 2.6 });
      // three coats of fur, and every one of them swings
      for (const [id, pts, l, col, lay, n, seed, y] of [[1, [[-52, -44], [-38, -35], [-16, -32], [8, -32], [30, -34], [50, -44]], 27, MAD, 0, 17, 5, -38], [2, [[-54, -62], [-38, -50], [-14, -46], [12, -46], [34, -50], [54, -62]], 23, MA, .12, 16, 9, -54], [3, [[-50, -80], [-32, -68], [-10, -64], [14, -64], [36, -68], [52, -80]], 18, light(MA, .06), -.1, 14, 13, -72]]) loose(c, 'mammothfur' + id, p, { n: 4, y0: y, y1: y + 34, bend: (q, v) => q.sway * 2.6 * v * v }, g => pelt(g, pts, l, col, { n, side: 1, lay, body: id === 1 ? 9 : 8, seed }));
      // saddle cloth, chains, old arrows
      loose(c, 'mammothcloth', p, { n: 3, y0: -72, y1: -38, bend: (q, v) => q.sway * 3 * v * v }, c => piece(c, 'M-34 -98 C-28 -82 -30 -64 -34 -48 L-26 -40 L-16 -48 L-6 -38 L4 -48 L14 -40 L20 -49 C24 -66 24 -84 20 -99 Z', '#5c1a18', { dx: 6, dy: 4, in: g => { line(g, 'M-30 -56 L20 -56 M-30 -90 L20 -91', '#8a6a36', 2); } })); skull(c, -7, -72, 1.9, 0, { col: '#b8ab8a', crack: true }); chain(c, -48, -90, -34, -96, 3, '#8a9098'); chain(c, 20, -96, 48, -84, 5, '#8a9098', 5);
      for (const [x, y, r] of [[-44, -76, -.7], [40, -84, .5], [30, -60, .8]]) at(c, x, y, r, g => { rod(g, 0, 4, 0, -19, WOOD, 2.4, { ow: 2.6 }); piece(g, 'M-3 -18 L-4 -26 L0 -23 L4 -26 L3 -18 Z', '#8a7a68', { ow: 2.2, dx: 1, dy: 0 }); });
    },
    head(c, p) {
      const m = p.open; piece(c, `M22 18 C26 42 40 52 ${56} 46 C66 40 67 26 63 14 C74 32 66 58 48 60 C28 62 13 42 10 22 Z`, dark(BONE, .24), { ow: 3.8, dx: 3, dy: 3 });
      // the trunk
      loose(c, 'trunk', p, { n: 6, y0: 14, y1: 74, bend: (q, v) => q.s * 7 * v * v }, (c, q) => { const sw = -q.open * 16, sy = q.open * -30; tube(c, `M20 6 C36 14 36 34 ${34 + sw * .4} ${50 + sy * .4} C${33 + sw * .6} ${64 + sy * .7} ${44 + sw} ${68 + sy} ${50 + sw * 1.2} ${60 + sy}`, MA, 15, { ow: 4.2 }); for (const [y, x] of [[18, 32], [27, 34], [36, 34.6]]) line(c, `M${x - 7} ${y} Q${x} ${y + 3} ${x + 6} ${y - 1}`, dark(MA, .5), 1.8); });
      piece(c, 'M-26 6 C-32 -20 -14 -42 8 -42 C30 -42 40 -24 38 -4 C36 14 18 26 -2 24 C-18 22 -25 16 -26 6 Z', MA, { dx: 7, dy: 7 }); if (m > .3) fill(c, 'M10 18 C18 24 30 22 34 12 L30 8 L12 12 Z', '#3a0f10', true);
      pelt(c, [[-24, 12], [-14, 20], [0, 23], [14, 20]], 19, MAD, { n: 8, side: 1, lay: 0, body: 7, seed: 7 }); piece(c, 'M-12 -16 C-30 -24 -46 -14 -45 4 C-44 20 -32 28 -20 20 C-10 12 -6 -4 -12 -16 Z', MAD, { dx: 3, dy: 4, in: g => line(g, 'M-18 -10 C-30 -14 -38 -6 -36 6 C-34 14 -28 16 -22 12', '#6a4436', 3) }); line(c, 'M-44 6 L-38 4 L-42 12', INK, 2);
      pelt(c, [[-18, -28], [-4, -40], [12, -42], [26, -36]], 15, '#2a201c', { n: 9, side: -1, lay: -.3, body: 6, seed: 8 });
      // a mask of iron, so that it does not see what it does
      piece(c, 'M-10 -30 C2 -40 24 -40 35 -28 L41 -8 L36 8 L27 14 L20 6 L6 4 L-6 -6 Z', MASK, { dx: 6, dy: 5, w: 2.4, in: g => { line(g, 'M18 -39 L24 10', INK, 1.8); line(g, 'M-4 -26 L14 -33', '#8a9098', 1.4); } }); bolts(c, [[-3, -20], [4, -1], [33, -22], [35, 2], [12, -34]], '#9aa1a8', 1.8); for (const [x, y, r, l] of [[-2, -31, -.4, 19], [12, -38, -.05, 24], [27, -35, .4, 19]]) spike(c, x, y, r, l, 5); glare(c, p, { x: 11, y: -11, gap: 7, w: 4, h: 2.6, slant: 1.8, col: EYE, core: '#ffd8a0', hole: '#080507', far: .8 });
      piece(c, 'M4 14 C6 44 24 60 44 55 C58 50 62 38 59 24 C71 44 64 66 43 69 C16 71 -6 48 -8 16 Z', BONE, { dx: 5, dy: 5 }); for (const [a, b] of [['M-6 24 L8 24', 5], ['M2 44 L14 36', 5], ['M22 63 L28 50', 5]]) { line(c, a, INK, b + 4); line(c, a, '#6b7078', b); } for (const [x, y, r] of [[36, 57, .2], [50, 53, .7], [59, 42, 1.2]]) spike(c, x, y + 8, PI + r - 1, 13, 3.6, '#8b9197');
    }
  });

  /* ---- 9: Hrimgar, who brought the winter ---- */
  const ICE = '#7fb9d4', ICEL = '#cfefff', HR = '#6f889c', COLD = '#9fe8ff';
  const icicle = (c, x, y, r, h, w = 6, col = ICE) => at(c, x, y, r, g => piece(g, `M${-w} 4 L${-w * .5} ${-h * .5} L${w * .1} ${-h} L${w * .5} ${-h * .55} L${w} 4 Z`, col, { ow: 3.2, dx: w * .5, dy: 0, w: 1.4, l: .9, in: q => line(q, `M${w * .1} ${-h} L${-w * .15} 0`, ICEL, 1.5) }));
  F.giant = person({
    adult: true, unit: .82, box: { x: -122, y: -200, w: 262, h: 222 }, gait: 'lumber', kind: 'swing', special: 'slam', nerve: .5, step: 60, stride: 20, lift: 10, bounce: 6, hip: 34, sh: 86, sw: 29, al: [25, 23], aw: 18, lw: 18, gap: 14, thick: 22, hx: 15, hh: 106, hand: 10, hw: 11, sweep: 52, armN: .18, rest: { an: [.32, .6, 1.24], af: [.2, .75, 1.4], lean: .12, tilt: -.08, fn: [-5, 0, 0], ff: [7, 0, 0] }, skin: HR, pants: '#3a3c44', boot: '#33302f', claw: null, smear: '#a9d8ee', gaze: gaze({ x: 8, y: -6, gap: 7, col: COLD, glow: 14, a: .8 }),
    foot: (c, col, far) => { piece(c, 'M-11 -14 L9 -14 L10 -6 C15 -5 19 -2 19 5 L-12 5 Z', far ? '#2b2827' : '#3d3733', { dx: 3, dy: 2 }); pelt(c, [[-13, -14], [0, -15], [12, -14]], 13, far ? '#7d8a93' : '#a3afb6', { n: 7, side: 1, lay: 0, body: 5, seed: 4 }); if (!far) for (const x of [-6, 4, 13]) icicle(c, x, 0, PI, 7, 2.6); },
    back(c, p) { shroud(c, p, '#5c6670', { x: -10, y: -92, len: 76, w0: 26, w1: 34, back: 10, fly: 14, amp: 6, tears: 8, lining: '#2f353d' }); for (const [x, y, r, h, w] of [[-34, -92, -.75, 36, 9], [-19, -102, -.38, 44, 10], [2, -104, -.05, 36, 9], [22, -100, .35, 38, 9]]) icicle(c, x, y, r, h, w); },
    torso(c, p) {
      piece(c, 'M-31 -92 C-44 -74 -40 -50 -26 -32 L27 -32 C41 -50 45 -74 30 -93 C12 -103 -14 -102 -31 -92 Z', HR, { dx: 11, dy: 8, w: 2.6 }); line(c, 'M-22 -72 C-12 -62 0 -62 5 -70 C12 -62 24 -63 32 -72 M5 -68 L7 -42 M-9 -57 L4 -57 M10 -57 L22 -58 M-8 -47 L4 -47 M10 -47 L20 -48', dark(HR, .5), 2.4);
      for (const d of ['M-24 -84 L-16 -74 L-20 -64 L-13 -55', 'M22 -88 L18 -77 L25 -68', 'M14 -52 L20 -44 L16 -37']) crack(c, d, 2, '#6fd0ff', '#eafaff'); chain(c, -28, -86, 27, -44, 11, '#8a9098'); chain(c, -26, -80, 27, -38, 11, '#8a9098');
      loose(c, 'giantfur', p, { n: 3, y0: -34, y1: -2, bend: (q, v) => q.sway * 3.4 * v * v }, c => pelt(c, [[-28, -36], [-12, -31], [8, -31], [29, -36]], 27, '#8f9ba3', { n: 10, side: 1, lay: 0, body: 7, seed: 6 })); belt(c, -40, 28, '#2a2320', null); for (const x of [-20, 1, 22]) skull(c, x, -36, x === 1 ? 1.24 : .92, 0, { crack: true, col: '#b9c4c8' }); loose(c, 'giantice', p, { n: 2, y0: -30, y1: -15, bend: (q, v) => q.sway * 1.6 * v }, c => { for (const x of [-24, -9, 12, 26]) icicle(c, x, -29, PI, 13, 3); });
    },
    front(c, p) { pelt(c, [[-42, -76], [-28, -90], [0, -94], [24, -90], [39, -78]], 20, '#aab6bc', { n: 14, side: 1, lay: 0, body: 9, seed: 7 }); },
    cap: c => { for (const [x, y, r, h, w] of [[-14, -4, -1.05, 26, 7], [-7, -11, -.5, 33, 8], [4, -12, .05, 26, 7]]) icicle(c, x, y, r, h, w); pauldron(c, -1, 0, '#454b54', 1.7, { trim: '#8aa0ae' }); for (const x of [-14, -4, 7]) icicle(c, x, 11, PI, 11, 3); },
    brace: (c, far, L) => { slab(c, -9.6, L * .16, 19.2, L * .66, far ? '#33373e' : '#454b54', 2, { ow: 3.4, dx: 3, dy: 2, in: g => line(g, `M-9 ${L * .5} L9 ${L * .46}`, INK, 1.6) }); for (const x of [-6, 1]) icicle(c, x, L * .8, PI, 9, 2.8); },
    face(c, p) {
      const m = p.open; for (const [s, k] of [[1, .2], [-1, 0]]) at(c, s > 0 ? 17 : -13, -20, 0, g => { g.scale(s, 1); piece(g, 'M-4 6 C8 7 20 0 24 -14 C26 -24 22 -34 14 -40 C30 -36 38 -22 34 -5 C30 10 14 17 -2 15 Z', dark('#5f6d78', k), { ow: 3.6, dx: 3, dy: 3 }); line(g, 'M8 5 L11 13 M18 -2 L25 4 M24 -14 L33 -12', dark('#5f6d78', .55), 1.6); });
      piece(c, `M-19 -4 C-21 -20 -10 -26 3 -26 C17 -26 24 -19 23 -5 C25 2 24 10 20 ${16 + m * 6} C12 ${24 + m * 9} -6 ${24 + m * 9} -13 ${15 + m * 4} C-18 8 -19 2 -19 -4 Z`, HR, { dx: 5, dy: 5 }); fill(c, 'M-14 0 L-6 4 L-8 13 Z M20 -1 L15 4 L17 12 Z', dark(HR, .3)); maw(c, -7, 11, 19, 10.4, { m, sag: 0, h: 3, gape: 10, n: 8, size: 3.4 });
      // a beard of ice
      const beard = c => { for (const [x, h, r] of [[-15, 29, .18], [-8, 39, .1], [0, 47, .02], [8, 43, -.06], [16, 31, -.14]]) icicle(c, x, 15, PI + r, h, 6.4, x % 2 ? ICE : '#94c6dc'); }; loose(c, 'icebeard', p, { n: 3, y0: 12, y1: 62, bend: (q, v) => q.sway * -1.8 * v * v, rise: q => q.open * 9 }, beard, (c, q) => { c.save(); c.translate(0, q.open * 9); beard(c); c.restore(); });
      glare(c, p, { x: 8, y: -6, gap: 7, w: 4, h: 2.6, slant: 1.8, col: COLD, core: '#ffffff', hole: '#0b1018' }); piece(c, 'M-12 -13 C-4 -15 3 -12 7 -6 L10 -6 C14 -12 19 -14 24 -12 L23 -8 C19 -9 15 -7 13 -3 L6 -2.6 C2 -8 -5 -10 -12 -8.6 Z', '#c8d6dc', { ow: 2.6, dx: 1.6, dy: 1.6, w: 1.1 }); piece(c, 'M6.4 -4 L11 -4 C15 0 15.6 5 13 6.6 C10 8 6 7.4 4 6 C3 3 4.4 -1 6.4 -4 Z', dark(HR, .05), { ow: 2.2, dx: 1.4, dy: 1.4, w: .9 }); piece(c, 'M-4 9.4 C0 6 6 7 8 9 C11 6.6 16 6.4 20 8.6 L17 12 L8 11.4 L0 12.6 Z', '#c8d6dc', { ow: 2.2, dx: 1.2, dy: 1.2 });
      piece(c, 'M-23 -9 C-26 -28 -12 -38 3 -38 C19 -38 30 -28 28 -10 L20 -14.6 L10 -13 L8 -8 L4 -13 L-10 -13.6 Z', '#3f454e', { dx: 6, dy: 5, in: g => { line(g, 'M5 -39 L8 -10', '#8aa0ae', 1.8); } }); bolts(c, [[-16, -16], [-4, -17], [19, -18]], '#9fb4c0'); for (const [x, r, h] of [[-9, -.35, 20], [3, 0, 27], [15, .35, 20]]) icicle(c, x, -34 + Math.abs(x - 3) * .3, r, h, 5.4);
    },
    item: c => { // somebody is still in there
      rod(c, 0, 22, 0, -40, '#4a3a30', 7.4, { ow: 4 }); G.wrap(c, -4, 18, 3.6, '#8a8f96'); piece(c, 'M-8 -30 L-26 -30 L-35 -44 L-31 -64 L-18 -78 L2 -80 L22 -76 L35 -60 L34 -42 L24 -30 L8 -28 Z', ICE, { dx: 9, dy: 7, l: .9, w: 3, in: g => { g.globalAlpha = .75; skull(g, -7, -58, 2, .24, { col: '#4d6a7c', hole: '#1c3240' }); line(g, 'M-20 -40 L-8 -46 M4 -42 L16 -50 M18 -44 L24 -54', '#4d6a7c', 4); g.globalAlpha = 1; line(g, 'M-24 -66 L-10 -74 M12 -74 L26 -62 M-30 -48 L-25 -58', '#ffffff', 2.6); line(g, 'M20 -36 L10 -46 L18 -60 M-26 -36 L-20 -48', '#eafaff', 1.8); } }); for (const [x, y, r, h] of [[-34, -52, -1.3, 17], [35, -52, 1.3, 17], [-14, -78, -.3, 17], [14, -79, .3, 15]]) icicle(c, x, y, r, h, 5.4); for (const y of [-34, -72]) { line(c, `M-9 ${y} L9 ${y}`, INK, 8); line(c, `M-9 ${y} L9 ${y}`, '#5c636b', 4.4); }
    },
    glow(c, p, n) { const x = n[4] + sin(n[6]) * 54, y = n[5] + cos(n[6]) * 54; halo(c, x, y, 52 + p.fx * 26, '#8fdcff', .3 + p.fx * .45); for (const [u, d] of [[0, -26], [.33, -4], [.66, 18]]) { const v = ((p.k || 0) + u) % 1; halo(c, d + v * 14, -84 + v * 74, 22 + v * 14, '#bfe8ff', .22 * sin(v * PI)); } }
  });

  /* ---- 10: The hollow king, twice ---- */
  const PLATEK = '#3b3f48', BNK = '#cdc19c', GHOST = '#7dffb0';
  const king = burning => {
    const cloak = burning ? '#4a1512' : '#352a4a', cloakD = burning ? '#260c0b' : '#1d1729', eye = burning ? '#ffb02a' : GHOST, core = burning ? '#fff3c0' : '#f0fff4', plate = burning ? '#40332f' : PLATEK, blade = burning ? '#d8551c' : '#8c949c';
    return person({
      adult: true, unit: .84, box: { x: -146, y: -220, w: 312, h: 262 }, gait: burning ? 'lumber' : 'march', kind: 'swing', special: 'roar', nerve: .4, step: 56, stride: 18, lift: 9, bounce: 5, hip: 42, sh: 91, sw: 24, al: [24, 23], aw: 9.4, lw: 10, gap: 11, thick: 17, hx: 12, hh: 119, hand: 7.8, hw: 8, sweep: 74, two: 14, armN: .1, rest: { an: [.72, .6, 2.35], af: [.8, .5, 2], lean: .08, tilt: -.05, fn: [-6, 0, 0], ff: [7, 0, 0] }, skin: BNK, sleeve: '#2b2d34', glove: plate, pants: '#2b2d34', boot: plate, smear: burning ? '#ff8a24' : '#8fe8c0', core, gaze: gaze({ x: 7, y: -4, gap: 6.6, col: eye, glow: 11, a: .55 }),
      back(c, p) {
        shroud(c, p, cloak, { x: -12, y: -98, len: 98, w0: 23, w1: 36, back: 18, fly: 26, amp: 9, tears: 9, lining: cloakD }); rags(c, p, -30, 28, -46, 40, cloakD, { n: 7, amp: 6, back: 8, seed: 6 });
      },
      torso(c, p) {
        fill(c, 'M-15 -88 L17 -88 L14 -42 L-12 -42 Z', '#0b080d', true); if (burning) { fill(c, oval(2, -62, 12, 18), '#c23a12', true); fill(c, oval(2, -60, 7.6, 13), '#ffb23a', true); } else { fill(c, oval(2, -64, 10, 15), '#123c30', true); fill(c, oval(2, -63, 5, 9), '#3cc08a', true); }
        rod(c, 1, -84, 1, -40, BNK, 6, { ow: 3.2 }); for (const [y, w] of [[-80, 17], [-71, 18], [-62, 17], [-53, 14]]) { line(c, `M1 ${y} C${-w * .7} ${y - 3} ${-w} ${y + 3} ${-w * .82} ${y + 9} M1 ${y} C${w * .8} ${y - 3} ${w * 1.1} ${y + 3} ${w * .9} ${y + 9}`, INK, 7); line(c, `M1 ${y} C${-w * .7} ${y - 3} ${-w} ${y + 3} ${-w * .82} ${y + 9} M1 ${y} C${w * .8} ${y - 3} ${w * 1.1} ${y + 3} ${w * .9} ${y + 9}`, BNK, 3.8); }
        rags(c, p, -21, 22, -44, 42, cloak, { n: 6, amp: 6, back: 5, seed: 7 }); piece(c, 'M-8 -44 L12 -44 L14 -12 L2 0 L-9 -13 Z', cloak, { ow: 3.4, dx: 4, dy: 2, in: g => { line(g, 'M2 -38 L2 -12 M-4 -30 L8 -30', burning ? '#ff8a24' : '#8f80b0', 1.8); } });
        // the plate has been open since the day he died
        piece(c, 'M-26 -96 C-32 -80 -28 -62 -17 -48 L-9 -54 C-13 -66 -13 -80 -6 -92 L-10 -99 Z', plate, { dx: 5, dy: 4, in: g => { line(g, 'M-28 -74 L-13 -72', INK, 1.6); } }); piece(c, 'M27 -96 C33 -80 30 -62 19 -48 L12 -54 C16 -66 16 -80 10 -92 L13 -99 Z', plate, { dx: 5, dy: 4, in: g => line(g, 'M29 -74 L15 -72', INK, 1.6) }); belt(c, -49, 20, '#191417', null); skull(c, 2, -45, 1.24, 0, { crack: true, eye }); chain(c, -20, -46, -30, -22, 5, '#7b8088', 0); chain(c, 21, -46, 28, -20, 5, '#7b8088', 0);
      },
      front(c, p) { pelt(c, [[-30, -86], [-18, -97], [2, -99], [19, -96], [30, -87]], 14, burning ? '#2a1512' : '#25212e', { n: 12, side: 1, lay: 0, body: 7, seed: 8 }); chain(c, -20, -92, 24, -92, 9, BRASS, 9); disc(c, 2, -81, 4.6, 5.4, eye, { ow: 3, raw: true, dx: 1.4, dy: 1.6 }); },
      cap: c => pauldron(c, -1, -2, plate, 1.72, { lames: 3, skull: true, spikes: [[-11, -6, -1.05, 17], [-4, -12, -.45, 22], [5, -12, .1, 18]], trim: burning ? '#a8521c' : '#6d6a86' }), capF: c => pauldron(c, 2, -2, dark(plate, .2), 1.4, { spikes: [[0, -12, .3, 17], [8, -8, .8, 14]] }),
      brace: (c, far, L) => { const q = far ? dark(plate, .2) : plate; piece(c, `M-8 ${L * .06} L8 ${L * .06} L6.6 ${L * .84} L-6.6 ${L * .84} Z`, q, { ow: 3.2, dx: 3, dy: 1.6 }); spike(c, -7, L * .3, -1.6, 10, 3); spike(c, -7, L * .6, -1.6, 9, 3); }, greave: (c, far, L) => { const q = far ? dark(plate, .22) : plate; piece(c, `M-7.4 -4 C-3 -9 5 -9 8 -4 L6.6 ${L} L-6 ${L} Z`, q, { ow: 3.4, dx: 3, dy: 1.6 }); spike(c, 2, -5, .2, 9, 3); },
      face(c, p) {
        const m = p.open; if (!burning) for (const [x, l] of [[-13, 34], [-7, 42]]) loose(c, 'kinghair' + l, p, { n: 4, y0: -8, y1: l, bend: (q, v) => (q.sway * 3.4 + wave(q, v) * 1.6) * v * v }, c => { line(c, `M${x} -8 C${x - 8} 6 ${x - 9} ${l * .5} ${x - 6} ${l}`, INK, 5); line(c, `M${x} -8 C${x - 8} 6 ${x - 9} ${l * .5} ${x - 6} ${l}`, '#8f8d94', 2.6); });
        piece(c, `M-7 9 L18 9 L16 ${21 + m * 11} C10 ${27 + m * 12} 2 ${27 + m * 12} -3 ${21 + m * 11} Z`, dark(BNK, .16), { ow: 3.4, dx: 3, dy: 3 }); fill(c, `M-4 9 L16 9 L15 ${13 + m * 9} L-1 ${13 + m * 9} Z`, burning ? '#ff8a24' : '#120c12', true); for (const x of [1, 5, 9, 13]) fill(c, `M${x - 1.6} ${19 + m * 11} L${x - 1.2} ${13.6 + m * 10} L${x + 1.4} ${13.6 + m * 10} L${x + 1.6} ${19 + m * 11} Z`, BNK);
        piece(c, 'M-19 -7 C-20 -22 -9 -28 3 -28 C17 -28 25 -20 24 -6 C24 1 21 4 19 7 L18 14 L13 12 L9 14.6 L5 12 L1 14 L-3 11 L-6 5 C-13 4 -19 0 -19 -7 Z', BNK, { dx: 5, dy: 5, w: 2 }); line(c, 'M-12 -14 L-6 -8 M20 -18 L16 -11 L19 -7 M-14 0 L-9 2', dark(BNK, .55), 1.4); fill(c, 'M-8 4 L-1 9 L-4 12 Z M20 2 L16 9 L18 12 Z', dark(BNK, .42));
        glare(c, p, { x: 7, y: -4, gap: 6.6, w: 4, h: 3.2, slant: 1.6, col: eye, core, hole: '#0c070b' }); fill(c, 'M7.4 1 L5 7.4 L8 6.4 L10.6 7.6 Z', '#0c070b', true); line(c, 'M1 11.6 L1 8 M5 12 L5 9 M9 13 L9 9 M13 12 L13 9 M17 12 L17 8', INK, 1.3);
        // the crown has grown into the bone
        at(c, 3, -20, 0, q => crown(q, 22, burning ? '#5a3a24' : '#5f646c', eye, { teeth: [[-.9, 22, -.3], [-.48, 28, -.12], [-.05, 38, 0], [.42, 29, .1], [.88, 22, .28]] }));
      },
      item: (c, p) => {
        rod(c, 0, 26, 0, -8, '#2a2023', 5.6, { ow: 3.6 }); G.wrap(c, -4, 22, 2.8, '#6a5a4a'); skull(c, 0, 30, .9, 0, { crack: true, eye }); piece(c, 'M-24 -20 C-16 -10 -6 -8 0 -12 C6 -8 16 -10 25 -20 L22 -6 C12 0 -12 0 -21 -6 Z', plate, { ow: 3.6, dx: 3, dy: 2.4 }); disc(c, 0, -9, 4.4, 4.4, eye, { ow: 3, raw: true, dx: 1.4, dy: 1.4 });
        piece(c, 'M-10 -14 L-11 -38 L-14 -42 L-10 -47 L-10 -70 L-13 -74 L-9 -79 L-6 -96 L1 -110 L7 -94 L9 -76 L12 -71 L9 -66 L10 -44 L13 -39 L10 -34 L10 -14 Z', blade, { raw: burning, dx: 7, dy: 0, l: .6, w: 2, s: .34, in: g => { if (!burning) { } fill(g, 'M-2.4 -16 L-2.4 -88 L0 -94 L2.4 -88 L2.4 -16 Z', burning ? '#ffe08a' : '#4d545c', true); } }); line(c, 'M.4 -18 L-1.5 -27 L1.6 -33 L-1.2 -45 L1.8 -52 L-1.6 -63 L1.2 -70 L-.6 -80 L.4 -90', eye, 1.9, 'butt', true);
      },
      glow(c, p, n) {
        const k = p.k || 0; halo(c, 2, -62, 34 + p.fx * 26, eye, .42 + p.fx * .3); halo(c, 2, -81, 12, eye, .5); at(c, n[4], n[5], PI - n[6], g => { for (const y of [-30, -58, -86]) halo(g, 0, y, burning ? 30 : 17, eye, burning ? .34 : .26); if (burning) for (let i = 0; i < 5; i++) flame(g, i % 2 ? 8 : -8, -26 - i * 17, 17 + p.fx * 8, (k * 2 + i * .23) % 1); });
        if (burning) { flame(c, 2, -50, 34 + p.fx * 12, k); for (const [x, y, s] of [[-31, -106, 20], [-20, -112, 25], [28, -104, 20]]) flame(c, x, y, s + p.fx * 10, (k + x * .07 + 9) % 1); if (!p.ko) at(c, 12 + (p.nod || 0), -119, p.tilt, g => { for (const [x, h] of [[-17, 17], [-7, 25], [4, 32], [14, 25], [23, 17]]) flame(g, x, -30, h + p.fx * 12, (k + x * .06 + 9) % 1); }); halo(c, 0, -70, 112, '#ff8a2a', .24 + p.fx * .16); }
        else for (let i = 0; i < 4; i++) { const v = (k + i / 4) % 1; halo(c, -8 + i * 6 + sin(v * TAU + i) * 5, -50 - v * 46, 9 * sin(v * PI) + 1, eye, .5 * sin(v * PI)); }
      }
    });
  };
  F.king = king(false); F.king2 = king(true); F.king.eyes = [[12.4, -123], [25.6, -123]]; /* where they glow on the title page */ F.king.special = 'cast'; F.king2.special = 'slam';

})();
