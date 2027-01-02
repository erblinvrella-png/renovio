/* What lives under the kingdom: bones, spiders, mushrooms, stone, and a dragon that has only just hatched. */
(function () {
  'use strict';
  const { TAU, lerp, ease } = LS.util, A = LS.paint, R = LS.rig, G = LS.grim, K = LS.foeKit, F = LS.foeArt, { INK, piece, fill, line, disc, dot, slab, tube, rod, oval, dark, light, at, halo } = A, { person, beast, flyer, seg, FRAMES, part, loose, wag, swing, strut, thing } = R, NONE = {}, { glare, gaze, maw, skull, trophies, spike, chain, dangle, rags, shroud, bolts, belt, pauldron, flame, odd, oldSword, IRON, BRASS, RUST, INKY = '#0c0709' } = G, { batWing, dragonWing, limb2, staff, slabs, RED } = K, sin = Math.sin, cos = Math.cos, PI = Math.PI;

  /* ================ Bones ================ */
  const BN = '#cdc19c', BND = '#a3967a', GHOST = '#7dffb0';
  /* A skull with somebody still in it, facing right */
  const deadFace = (c, p, o = {}) => {
    const col = o.col || BN, m = p.open;
    at(c, -3, 5, m * .5, g => { piece(g, 'M-2 -3 L4 0 L15 0 C16 5 14 9 9 10.4 L1 9 C-3 7 -4 2 -2 -3 Z', dark(col, .16), { ow: 3, dx: 2, dy: 1.6, w: 1.1 }); for (const [i, x] of [4.4, 7.4, 10.2, 12.8].entries()) if (i !== 2) fill(g, `M${x - 1.2} 1.4 L${x + .2} -2.8 L${x + 1.2} 1.4 Z`, '#e8dcbb', true); });
    piece(c, 'M-13 -5 C-14 -15 -6 -19.6 3 -19.6 C13 -19.6 18 -12.6 17 -5 C17 -1.6 15.6 .6 15 2.6 L15 7.4 L2.6 8 C1.6 5.4 -1 5 -4 4 C-10 3 -13 0 -13 -5 Z', col, { dx: 4, dy: 3.4, in: g => { line(g, o.crack || 'M-3 -20 L-1 -14 L-5 -10 L-3 -7 M-1 -14 L3 -12', INK, 1.3); } });
    fill(c, 'M-6 3 C-3 1.6 1 2.4 3 5 L2.4 7.6 C0 5.6 -3 5 -6 4.6 Z', INKY, true); for (const x of [4.6, 7.2, 9.8, 12.4]) { fill(c, `M${x - 1.2} 6.6 L${x} ${10.4 + odd(x) * 1.6} L${x + 1.2} 6.6 Z`, '#e8dcbb', true); line(c, `M${x + 1.3} 6 L${x + 1.3} 8.4`, INK, .9); }
    fill(c, 'M9 -.6 L6.8 3.6 L8.8 3 L10.8 3.8 Z', INKY, true); glare(c, p, { x: 6.4, y: -4.4, gap: 5, w: 2.1, h: 1.7, slant: .6, col: o.eye || RED, hole: INKY, far: .86 }); line(c, 'M-2.6 -9.6 L4 -7.4 M15.4 -9 L9.6 -7.2', dark(col, .3), 2); if (o.hat) o.hat(c, p);
  };
  const deadGaze = (col = RED) => gaze({ x: 6.4, y: -4.4, gap: 5, col, glow: 7, a: .7 });
  /* An empty chest. o.rag, o.broken */
  const ribcage = (c, p, o = {}) => {
    fill(c, 'M-10 -56 C-14 -47 -12 -37 -3 -34 C8 -34 13 -45 9 -56 Z', '#130d10', true); for (let i = 0; i < 6; i++) disc(c, -3.4 + i * .3, -54 + i * 4.6, 3, 2.5, BND, { ow: 2.4, dx: 1, dy: .8, w: .7 });
    for (const [y, w, gone] of [[-53.4, 11.6], [-48, 12.6, o.broken], [-42.6, 12], [-37.6, 9.6]]) { if (gone) { tube(c, `M${-w * .9} ${y - 1} C${-w * .9} ${y + 6} -2 ${y + 7} 2 ${y + 6}`, BN, 2.8, { ow: 2.4 }); continue; } tube(c, `M${-w * .9} ${y - 1} C${-w * .9} ${y + 6} ${w * .6} ${y + 8.6} ${w} ${y + 1}`, BN, 2.8, { ow: 2.4 }); }
    tube(c, 'M7 -53 L8 -41', BN, 3, { ow: 2.4 }); tube(c, 'M-10 -56 C-4 -53.6 4 -53.6 11 -57', BN, 2.8, { ow: 2.6 }); piece(c, 'M-10 -30 C-13 -23 -7 -19.6 -2 -23 C3 -19 11 -22 10 -30 C5 -25.6 -5 -26 -10 -30 Z', BN, { ow: 3, dx: 2, dy: 2, w: 1.1 }); if (o.rag) rags(c, p, -11, 11, -27, o.long || 20, o.rag, { n: 4, amp: 5, seed: o.seed || 81, ow: 3 }); belt(c, -29.4, 11, '#33241a', o.buckle || RUST);
  };
  const boneFoot = (g, col) => { piece(g, 'M-4.4 -4 C1 -6.4 5 -4 6 -1 L12 2.4 L6 2 L11 4.6 L-4.4 4.4 Z', col, { ow: 3, dx: 1.6, dy: 1.4, w: 1 }); };
  const SKEL = { adult: true, gait: 'shamble', nerve: .8, hip: 29, sh: 56, sw: 11, al: [15, 15], aw: 5.2, lw: 5.6, gap: 6, hx: 6, hh: 71, hand: 4.4, skin: BN, pants: BN, boot: BN, legs: [1.6, .64, 1.5, .68, 1.2], arms: [1.6, .66, 1.4, .72, 1.2], foot: boneFoot };
  const oldHelm = g => { piece(g, 'M-15 -7 C-16 -18 -7 -23 2 -25 C11 -23 19 -18 19 -9 L14 -10 L11.6 -8.6 L10.6 1 L8 1 L7 -9 L-6 -8 Z', '#6a6f77', { ow: 3.2, dx: 3.4, dy: 2.6, in: q => { line(q, 'M2 -25 L3 -9', dark(IRON, .5), 1.4); } }); fill(g, 'M-9 -19 L-4 -15 L-8 -13 Z', INK); bolts(g, [[-10, -10], [15, -12]]); };
  const splitShield = c => { piece(c, 'M-16 -7 C-13 -16 -4 -19 3 -18 L5 -10 L10 -15 C18 -8 18 6 10 13 L4 7 L2 17 C-7 17 -14 11 -16 4 Z', '#6d4a2e', { ow: 3.6, dx: 3.4, dy: 3.4, in: g => { line(g, 'M-7 -18 L-6 16 M2 -18 L3 16 M10 -14 L10 12', INK, 1.4); line(g, 'M-14 -5 C-6 -12 6 -12 14 -6', '#8f1f1a', 3); } }); line(c, 'M-15.4 3 C-13 11 -6 16 1.6 16.4 M-15.4 -7 C-12 -15 -4 -18 2.4 -17.4', IRON, 2); disc(c, -1, -1, 4.8, 4.8, '#6a6f77', { ow: 2.8, dx: 1.6, dy: 1.6, w: 1.1 }); rod(c, 6, 5, 15, 13, '#8f7a58', 1.7, { ow: 2.2 }); line(c, 'M14 9 L18 15 M12 13 L18 15', '#b9b0a0', 1.4); };
  /* A heap of bones that pulls itself together again: k 0 heap, 1 on its feet */
  const heap = (c, k, head) => { heap.tag = 'bones';
    const r = Math.max(0, sin(k * 46)) * (k > .25 ? 1.6 : 0), up = seg(k, .3, .62); for (const [x, y, a, l] of [[-17, -3, .2, 22], [12, -4, -.3, 20], [-4, -8, .9, 18], [6, -2, .05, 24], [-10, -10, -.6, 16]]) at(c, x + sin(k * 31 + x) * up * 2, y - r - up * Math.abs(x) * .3, a + up * a * .8, g => part(g, heap, 'bone' + l, NONE, g => { rod(g, -l / 2, 0, l / 2, 0, BN, 3.4, { ow: 3 }); for (const s of [-1, 1]) for (const q of [-1.8, 1.8]) disc(g, s * l / 2, q, 2.2, 2.2, BN, { ow: 2.4, s: 0 }); }));
    part(c, heap, 'ribs', NONE, c => { tube(c, 'M-12 -8 C-10 -17 4 -17 7 -8', BND, 3, { ow: 2.8 }); tube(c, 'M-7 -5 C-5 -13 7 -14 11 -6', BN, 3, { ow: 2.8 }); }); at(c, 1 + up * 2, -15 - up * 20 - r * 1.4, .5 * (1 - up) + r * .05, g => part(g, head, up < .3 ? 'blind' : 'awake', NONE, h => head(h, up)));
  };
  const rises = (art, head, eye) => {
    const draw = art.draw, over = art.over, pose = (a, k) => { if (a !== 'pile') return R.pose(a, k, art); const p = R.pose('idle', 0, art); p.anim = a; p.k = k; return p; };
    return Object.assign(art, { frames: { ...art.frames, pile: 20 }, pose, draw(c, p) { if (p.anim !== 'pile') return draw(c, p); if (p.k < .62) return heap(c, p.k, head); const q = seg(p.k, .62, .95), s = lerp(.3, 1, ease.back(q)); c.save(); c.scale(lerp(1.25, 1, q), s); draw(c, p); c.restore(); }, over(c, p) { if (p.anim !== 'pile') return over(c, p); if (p.k > .3) halo(c, 4, -22 - seg(p.k, .3, .62) * 20, 26, eye, seg(p.k, .3, .5) * .5); } });
  };
  F.skeleton = rises(person({
    ...SKEL, box: { x: -78, y: -124, w: 176, h: 138 }, kind: 'swing', step: 32, stride: 15, lift: 9, swag: 1.2, sweep: 32, rest: { an: [.45, .8, 2.3], af: [.75, .95, PI], lean: .14, tilt: -.1 }, gaze: deadGaze(),
    back: (c, p) => rags(c, p, -13, 4, -54, 34, '#5a2a26', { n: 4, amp: 6, back: 9, seed: 83 }), torso: (c, p) => { ribcage(c, p, { rag: '#4a2a28', broken: true }); chain(c, -11, -55, 9, -34, 6, '#7b8088', 2); }, cap: c => pauldron(c, 0, 0, '#646971', .72, { spikes: [[-4, -10, -.3]] }), face: (c, p) => deadFace(c, p, { hat: oldHelm }), item: c => oldSword(c, { len: 38, w: 3.6 }), offFront: true, off: c => at(c, 3, 0, 0, splitShield)
  }), (g, up) => deadFace(g, { open: .4, ko: up < .3 }, { hat: oldHelm }), RED);

  const HOOD = '#4a5648';
  const hood = g => { piece(g, 'M-17 15 C-24 -3 -19 -21 -3 -26 C1 -31 9 -32 12 -29 C10 -26 13 -24 15 -22 C22 -15 24 -5 20 4 C19 -6 14 -13 5 -15 C-5 -16 -11 -9 -10 1 C-9 7 -10 12 -12 17 L-14 12 Z', HOOD, { dx: 4, dy: 4, in: q => { line(q, 'M-14 2 C-16 -9 -8 -19 3 -20 M-16 10 C-19 -2 -14 -16 -4 -22', dark(HOOD, .4), 1.7); } }); fill(g, 'M-14 -6 L-10 -10 L-10 -4 Z', INK); };
  F.bonearcher = rises(person({
    ...SKEL, box: { x: -76, y: -124, w: 170, h: 138 }, kind: 'bow', step: 30, stride: 13, lift: 8, swag: 1, rest: { an: [.2, .9, 2.4], af: [.55, .85, 2.1], lean: .1, tilt: -.08 }, gaze: deadGaze(GHOST),
    back: (c, p) => { shroud(c, p, HOOD, { x: -5, y: -56, len: 46, w0: 9, w1: 15, back: 9, fly: 12, amp: 5 }); at(c, -11, -46, -.42, g => { for (const [x, y] of [[-3, -24], [1, -28], [5, -22]]) { rod(g, x, -8, x, y + 4, '#8f7a58', 1.7, { ow: 2.2 }); piece(g, `M${x - 3} ${y + 6} L${x - 2.4} ${y - 2} L${x} ${y} L${x + 2.4} ${y - 2} L${x + 3} ${y + 6} Z`, '#8f8474', { ow: 2, s: 0, l: 0 }); } piece(g, 'M-6.4 -12 L7.4 -12 L5.4 16 L-4.4 16 Z', '#4a3224', { ow: 3.4, dx: 2.6, dy: 1.6, in: q => line(q, 'M-6 -4 L7 -5 M-5 6 L6 5', '#8f7a58', 1.4) }); }); },
    torso: (c, p) => { ribcage(c, p, { rag: HOOD, seed: 85 }); trophies(c, -9, -52, 10, -52, 5, 4); }, face: (c, p) => deadFace(c, p, { eye: GHOST, hat: hood }), front: c => piece(c, 'M-13 -58 C-4 -52 8 -52 13 -58 C17 -52 14 -46 6 -46 L2 -42 L-2 -46 C-11 -46 -16 -52 -13 -58 Z', HOOD, { ow: 3, dx: 2, dy: 2 }), off: (c, p) => LS.troopKit.bow(c, p, '#8f8064', 1)
  }), (g, up) => deadFace(g, { open: .4, ko: up < .3 }, { eye: GHOST, hat: hood }), GHOST);

  /* ---- Ghoul: runs like a dog, and once it was somebody ---- */
  const GH = '#8d9a86', GHD = '#66705f';
  F.ghoul = beast({
    box: { x: -70, y: -98, w: 176, h: 112 }, step: 50, stride: 23, lift: 13, bounce: 8, hip: 27, len: 18, lw: 6.2, hock: 9, belly: 13, leg: GH, pads: GHD, claw: '#d8cba4', toe: 1.12, tailAt: [-20, -32], headAt: [29, -47], gaze: gaze({ x: 8.6, y: -5, gap: 4.6, col: '#c8ff5a', glow: 7, a: .7 }),
    tailD: (c, p) => { rags(c, p, -11, 11, -6, 20, '#5a3d30', { n: 4, amp: 5, back: 8, seed: 91, air: 1 }); },
    body: (c, p) => {
      piece(c, 'M-26 -29 C-30 -42 -20 -54 -4 -59 C12 -64 30 -59 32 -47 C32 -38 24 -33 14 -33 C6 -32 0 -25 -9 -21 C-18 -18 -24 -21 -26 -29 Z', GH, { dx: 5, dy: 5 }); line(c, 'M7 -54 C13 -48 14 -41 11 -35 M13 -56 C20 -49 21 -42 18 -35 M19 -57 C26 -51 27 -44 24 -37 M1 -51 C6 -46 7 -39 4 -32', dark(GH, .55), 1.8); line(c, 'M8.4 -53 C14.4 -47 15.4 -41 12.4 -36 M14.6 -55 C21.4 -48 22.4 -42 19.4 -36', light(GH, .26), .9);
      for (const [x, y, r] of [[-20, -47, 2.6], [-12, -54, 3], [-3, -59, 3.4], [7, -62.4, 3.4], [17, -62.4, 3]]) piece(c, `M${x - r} ${y + 2} L${x - r * .6} ${y - r * 1.5} L${x + r} ${y + 1} Z`, light(GH, .12), { ow: 2.4, dx: 1, dy: 1, w: .8 }); piece(c, 'M-27 -31 C-24 -41 -14 -42 -8 -37 L-9 -22 L-14 -26 L-18 -17 L-22 -23 L-26 -19 Z', '#5a3d30', { ow: 3.2, dx: 3, dy: 2 }); line(c, 'M-26 -32 C-20 -38 -13 -38 -8 -35', '#8f7a58', 2);
      line(c, 'M21 -62 C28 -56 32 -48 31 -40', INK, 5.4); line(c, 'M21 -62 C28 -56 32 -48 31 -40', '#6a6f77', 2.8); dangle(c, p, 31, -40, 25, -22, 4, '#7b8088', 3);
    },
    head(c, p) {
      const m = Math.max(p.open, .14); for (const [x, y, l, f] of [[-10, -11, 24, .5], [-6, -15, 28, .3], [-1, -17, 22, .1], [-12, -5, 18, .6]]) swing(c, 'ghoulhair' + l, p, x, y, q => R.wave(q, f + .5) * -.2, g => line(g, `M${x} ${y} q-10 ${f * 8 - 2} ${-l * .8} ${l * .5}`, '#2f2a28', 2.2));
      loose(c, 'ghouljaw', p, { x: 0, y: 4, turn: q => Math.max(q.open, .14) * .62 }, g => { piece(g, 'M-4 -3 C4 2 14 1 25 0 C27 4 22 9 13 10 C4 10 -4 7 -6 1 Z', GHD, { ow: 3.2, dx: 1.8, dy: 1.6 }); fill(g, 'M2 -1 L23 0 L21 2 L6 3 Z', '#5a1518', true); for (const x of [6, 10, 14, 18, 22]) fill(g, `M${x - 1.5} 1.6 L${x + .4} ${-4.4 - odd(x) * 3} L${x + 1.5} 1.4 Z`, '#e2d6b4', true); });
      piece(c, 'M-15 -5 C-16 -16 -6 -20 4 -19 C14 -18 19 -12 25 -8 C30 -4 30 1 27 4 L12 5 C6 8 -2 8 -8 6 C-13 4 -15 0 -15 -5 Z', GH, { dx: 4, dy: 4 }); for (const x of [10, 14, 18, 22, 25.6]) fill(c, `M${x - 1.6} 3.6 L${x + .2} ${9.4 + odd(x + 3) * 3} L${x + 1.6} 3.4 Z`, '#e8dcbb', true); fill(c, 'M25 -4 L22.4 0 L26 -.6 Z M27.4 -3 L27 0 L29 -.6 Z', INKY, true); line(c, 'M14 -9 L18 -5 M17 -10 L21 -5', dark(GH, .5), 1.2); fill(c, 'M-4 3 C0 0 6 1 9 4 L4 6 Z', dark(GH, .45));
      piece(c, 'M-8 -5 C-16 -14 -25 -19 -34 -19 L-28 -14 L-31 -10 L-23 -8 C-19 -1 -14 2 -8 2 Z', GH, { ow: 3.2, dx: 2, dy: 2 }); fill(c, 'M-12 -4 C-17 -10 -23 -14 -28 -15 C-25 -9 -19 -3 -11 -1 Z', '#5a3d3a'); line(c, 'M-22 -12 L-20 -16', INK, 1.4); glare(c, p, { x: 8.6, y: -5, gap: 4.6, w: 2.6, h: 2, slant: 1, col: '#c8ff5a', hole: INKY, far: .78 });
      if (m > .3) swing(c, 'ghoultongue', p, 16, 5, q => q.sway * -.12, (g, q) => { const m = q.open; tube(g, `M16 5 C22 ${8 + m * 6} 25 ${10 + m * 8} 22 ${19 + m * 8}`, '#8f2a34', 3.4, { ow: 2.8 }); }); line(c, 'M18 8 q1 5 0 9', 'rgba(200,220,190,.5)', 1.1);
    }
  });

  /* ---- Necromancer: he wears his candles, and the dead listen ---- */
  const NR = '#3f5148', NRD = '#27342e', NFIRE = ['#1f7a4a', '#58e08a', '#eafff0'];
  F.necro = person({
    adult: true, seated: true, box: { x: -80, y: -168, w: 184, h: 182 }, gait: 'glide', kind: 'castF', special: 'castF', step: 30, stride: 9, hip: 32, sh: 60, sw: 12, al: [15, 15], aw: 8.6, lw: 8, gap: 6, hx: 6, hh: 75, hand: 5, rest: { an: [.35, .95, 1.7], af: [1, .55, 3.02], lean: .08, tilt: -.06 }, armF: .1, skin: BN, claw: '#e8dcbb', sleeve: NR, pants: NRD, boot: NRD, gaze: deadGaze(GHOST),
    back: (c, p) => { shroud(c, p, NRD, { x: -6, y: -62, len: 62, w0: 12, w1: 22, back: 12, fly: 14, amp: 7, tears: 7, lining: '#2c6b4c' }); piece(c, 'M-19 -52 C-28 -66 -28 -84 -22 -98 L-17 -88 L-14 -96 L-9 -80 L14 -80 L18 -94 L21 -86 L26 -95 C30 -80 28 -64 19 -52 Z', '#2c4438', { ow: 3.6, dx: 3, dy: 3, in: g => line(g, 'M-15 -56 C-20 -68 -20 -80 -17 -88 M15 -56 C20 -68 20 -78 19 -86', '#4a7a5c', 1.6) }); },
    torso: (c, p) => {
      rags(c, p, -22, 20, -26, 27, NRD, { n: 6, amp: 6, back: 7, seed: 101 }); piece(c, 'M-13 -62 C-20 -48 -21 -30 -23 -14 L20 -14 C20 -32 18 -50 13 -62 C5 -68 -6 -68 -13 -62 Z', NR, { dx: 6, dy: 4, in: g => line(g, 'M-15 -44 Q-17 -28 -16 -12 M15 -42 Q15 -28 13 -12', dark(NR, .45), 2) });
      fill(c, 'M-6 -58 C-10 -46 -8 -36 1 -33 C11 -35 13 -47 9 -58 Z', '#0d1210', true); for (const [y, w] of [[-55, 7.6], [-49, 8.6], [-43, 7.8], [-37.6, 5.4]]) tube(c, `M${1.6 - w} ${y} C${1.6 - w} ${y + 5} ${1.6 + w} ${y + 5.6} ${1.6 + w} ${y - .6}`, BN, 2.5, { ow: 2.2 }); tube(c, 'M2 -56 L2 -36', BND, 2.6, { ow: 2.2 }); rags(c, p, -22, 20, -18, 20, NR, { n: 6, amp: 6, back: 6, seed: 103 });
      chain(c, -15, -30, 15, -28, 8, '#8a8f96', 5); loose(c, 'necrobook', p, { x: -14, y: -21, turn: q => .12 + q.sway * .09 }, g => { chain(g, 0, -9, 0, 0, 2, '#8a8f96'); slab(g, -8, 0, 16, 19, '#5a2030', 2, { ow: 3, dx: 2.4, dy: 2 }); skull(g, 0, 11, .72); slab(g, 6, 1, 3, 17, '#c9b98f', 1, { ow: 0, s: 0, l: 0 }); bolts(g, [[-6, 2.6], [-6, 16]], BRASS); });
    },
    front: c => { for (const [x, y, s, r] of [[-13, -60, .9, -.3], [15, -61, .8, .3]]) skull(c, x, y, s, r); piece(c, 'M-10 -64 C-4 -59 8 -59 13 -64 L11 -56 L2 -52 L-7 -56 Z', NRD, { ow: 2.8, dx: 1.6, dy: 1.6 }); },
    face: (c, p) => {
      deadFace(c, p, { eye: GHOST, col: '#d6cbaa', crack: 'M8 -20 L6 -14 L9 -11' }); tube(c, 'M-14 -11 C-6 -17 10 -17 18 -11', '#7a6a34', 5, { ow: 3.4 }); for (const x of [-8, 2, 12]) skull(c, x, -13.4 - (x === 2 ? 1.4 : 0), .42);
      for (const [x, y, h] of [[-12, -15, 8], [-6, -17.6, 13], [2, -19, 10], [10, -18, 15], [16, -15, 8]]) { slab(c, x - 2.4, y - h, 5, h + 2, '#c9bf9c', 1.2, { ow: 2.6, dx: 1.4, dy: 0 }); line(c, `M${x - 1.6} ${y - h + 1} l-.6 ${h * .6}`, '#e8e0c0', 1.6); }
    },
    off: (c, p) => staff(c, { L: 48, low: 36, col: '#3c3a30', top: (g, y) => { for (let i = 0; i < 4; i++) disc(g, 0, y + 20 - i * 6, 4, 2.6, BN, { ow: 2.4, dx: 1, dy: 1, w: .8 }); for (const m of [-1, 1]) at(g, 0, y, 0, q => { q.scale(m, 1); for (const [a, l] of [[.5, 17], [.95, 13]]) tube(q, `M0 0 C${l * .8 * a + 4} -2 ${l * .7 * a + 7} ${-l * .8} ${l * .3 * a} ${-l * 1.2}`, m < 0 ? BND : BN, 3, { ow: 2.6 }); }); skull(g, 0, y - 1, .9, 0, { hole: '#0d1210' }); } }),
    glow: (c, p, n, f) => { const up = p.fx, k = p.k; at(c, f[4], f[5], PI - f[6], g => { flame(g, 0, -56, 18 + up * 20, k, NFIRE); halo(g, 0, -60, 24 + up * 28, GHOST, .55 + up * .4); }); halo(c, 2, -46, 17, GHOST, .4 + sin(k * TAU) * .1 + up * .3); if (p.ko) return; at(c, 6 + p.nod, -75, p.tilt, g => { for (const [i, [x, y]] of [[-12, -24], [-6, -32], [2, -30], [10, -34], [16, -24]].entries()) flame(g, x, y, 8.6, (k + i * .23) % 1, NFIRE); halo(g, 2, -34, 26, GHOST, .4); }); }
  });

  /* ================ Spiders: eight legs, each on its own beat ================ */
  const STILL = [0, 0, 0, 0, 0, 0, 0, 0].map(() => [0, 0, 0]);
  function spider(S) {
    const hips = S.hips || [[12, -21], [6, -20], [-1, -20], [-7, -21]], mid0 = S.pivot || 20, [rx, ry] = S.rearAt || [44, -62], feet = S.feet || [[46, 1], [25, 4], [-13, 4], [-40, 1]], lw = S.lw || 4.8, kn = S.knee || 28, col = S.leg;
    const pose = (anim, k) => {
      const p = { anim, k, ko: anim === 'hurt', open: .1, rear: 0, x: 0, y: 0, tilt: 0, fx: 0, s: sin(k * TAU), blink: false, turn: 0, curl: 0, lag: 0, splay: 0, flop: 0, twitch: 0, c: cos(k * TAU) }; p.sway = sin(k * TAU * 2 - 1); R.air(p); p.st = anim === 'walk' ? [0, 1, 2, 3, 4, 5, 6, 7].map(n => R.step(k + (n % 2 ? .5 : 0) + (n > 3 ? .5 : 0) + n % 4 * .07, S.stride || 12, S.lift || 11)) : STILL; p.shake = 0;
      if (anim === 'walk') { p.y = -Math.abs(sin(k * TAU * 2)) * 2.6 + 1.6; p.tilt = sin(k * TAU * 2) * .045; p.open = .1 + Math.max(0, sin(k * TAU * 2)) * .3; }
      else if (anim === 'idle') { p.y = p.s * 1.8 + 1; p.tilt = sin(k * TAU - 1) * .04; p.open = .1 + Math.max(0, sin(k * TAU * 3)) * .25; p.rear = Math.max(0, sin(k * TAU * 1 - 2)) * .16; }
      else if (anim === 'attack') { const w = seg(k, .05, .3) * (1 - seg(k, .36, .46)), hit = seg(k, .36, .46) * (1 - seg(k, .58, .95)); p.rear = w; p.x = hit * 21 - w * 9; p.y = -w * 7 + hit * 4; p.tilt = -w * .42 + hit * .3; p.open = Math.max(.1, w, hit * (k < .5 ? 1 : .2)); p.fx = hit; }
      else if (anim === 'special' || anim === 'own') { const w = seg(k, .06, .34) * (1 - seg(k, .7, 1)); p.rear = w; p.y = -w * 8 + (w > .9 ? sin(k * TAU * 9) * 1.4 : 0); p.tilt = -w * .46; p.open = w; p.fx = w; }
      else if (S.sink && (anim === 'die' || anim === 'die2')) { const w = seg(k, 0, .2) * (1 - seg(k, .28, .46)), d = seg(k, .28, .46), t = k > .46 ? sin(k * 50) * (1 - k) : 0; p.ko = k > .5; p.rear = w; p.open = Math.max(w, 1 - k * .8); p.tilt = -w * .4 + d * .1; p.y = -w * 10 + d * d * S.sink - (k > .46 ? sin(seg(k, .46, .6) * PI) * 6 : 0); p.splay = d; p.flop = ease.inOut(seg(k, .4, .66)); p.twitch = t * 5; }
      else if (anim === 'die' || anim === 'die2') { p.fall = true; p.ko = k > .4; p.turn = ease.inOut(seg(k, .12, .5)); p.y = -26 * sin(seg(k, .05, .55) * PI) + (k > .55 ? sin(seg(k, .55, .72) * PI) * -3 : 0); p.curl = seg(k, .42, .95); p.open = 1 - seg(k, .6, 1) * .7; p.rear = 0; p.twitch = k > .5 ? sin(k * 60) * (1 - k) * 5 : 0; }
      else if (p.ko) { p.y = -4; p.tilt = -.36; p.open = .9; p.curl = .3; } p.fore = anim === 'attack' ? p.fx * 14 : 0; if (S.mates) S.mates(p); return p;
    };
    const leg = (c, p, i, far) => {
      const [hx, hy] = hips[i], [fx, fy] = feet[i], st = p.st[far ? i + 4 : i]; let tx = fx * (far ? .9 : 1) + (far ? 5 : 0) + st[0], ty = fy + st[1] - (far ? 8 : 0);
      const up = i === 0 ? p.rear : 0; if (up) { tx = lerp(tx, rx + (far ? -13 : 10), up); ty = lerp(ty, ry + (far ? -9 : 26) + sin(p.k * TAU * 5 + (far ? 1.6 : 0)) * 4, up); }
      if (i === 0) tx += p.fore || 0; if (p.splay) { tx += (fx > hx ? 1 : -1) * p.splay * (12 - i * 2) + (p.twitch || 0) * (i % 2 ? 1 : -1); } if (p.curl) { const q = p.curl; tx = lerp(tx, hx + (fx > hx ? 13 : -13) + (p.twitch || 0) * (i % 2 ? 1 : -1), q); ty = lerp(ty, -1 - i * 2 - (far ? 3 : 0), q); }
      const x0 = hx + p.x, y0 = hy + (p.fall ? 0 : p.y) - (far ? 4 : 0), dir = fx > hx ? 1 : -1, kx = lerp(x0, tx, .5 - up * .12) + dir * (p.curl ? 7 + p.curl * 9 : 4), ky = Math.min(y0, ty) - kn * (i === 1 || i === 2 ? 1.12 : .94) * (1 - up * .4) * (1 - p.curl * .6), q = far ? dark(col, .3) : col, w = lw, id = (far ? 'F' : 'N') + dir;
      strut(c, S, 'thigh' + id, w, [x0, y0, kx, ky], (g, [x0, y0, x1, y1]) => limb2(g, x0, y0, lerp(x0, x1, .5) - dir * .6, lerp(y0, y1, .5) - 2, x1, y1, w, q, { shape: [1.5, 1.4, 1.2, 1.1, 1], ow: 3.6 }));
      strut(c, S, 'shin' + id, w, [kx, ky, tx, ty], (c, [kx, ky, tx, ty]) => { const dx = tx - kx, dy = ty - ky, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, bx = lerp(kx, tx, .46) + dir * 5, by = lerp(ky, ty, .46) - 1.6; piece(c, `M${kx + nx * w * .6} ${ky + ny * w * .6} L${bx + nx * w * .56} ${by + ny * w * .56} L${tx} ${ty + 2} L${bx - nx * w * .56} ${by - ny * w * .56} L${kx - nx * w * .6} ${ky - ny * w * .6} Z`, q, { ow: 3.4, dx: 1.4, dy: 1, w: 1 }); if (S.band) line(c, `M${lerp(kx, bx, .6) + nx * 2.4} ${lerp(ky, by, .6) + ny * 2.4} L${lerp(kx, bx, .6) - nx * 2.4} ${lerp(ky, by, .6) - ny * 2.4}`, far ? dark(S.band, .3) : S.band, 3, 'butt');
      for (const t of [.2, .5]) line(c, `M${lerp(kx, bx, t)} ${lerp(ky, by, t)} l${dir * 5.4} ${-3.4}`, INK, 1.5); }); thing(c, 'knee' + w + q, kx, ky, 0, g => disc(g, 0, 0, w * .62, w * .6, q, { ow: 3, dx: 1.2, dy: 1.2, w: .9 })); spike(c, kx, ky - 1.4, dir * .5, 6, 1.7, far ? dark(col, .1) : light(col, .16));
    };
    return {
      ...S, root: S, frames: { ...FRAMES, walk: 18, ...(S.frames || {}) }, dies: true, pose, draw(c, p) {
        c.save(); if (p.fall) { const h = S.high || 34; c.translate(0, -h * .5 + p.y + p.turn * h * .3); c.rotate(-p.turn * PI * .95); c.translate(0, h * .5); } for (const i of [3, 2, 1, 0]) leg(c, p, i, true); const mid = fn => { c.save(); c.translate(p.x, (p.fall ? 0 : p.y) - mid0); c.rotate(p.tilt); c.translate(0, mid0); if (S[fn] && fn !== 'crew') part(c, S, fn, p); else S.crew(c, p); c.restore(); };
        mid('belly'); for (const i of [3, 2, 1, 0]) leg(c, p, i, false); mid('head'); if (S.crew) mid('crew'); if (S.top) mid('top'); c.restore();
      }, over(c, p) { if (p.ko || p.fall || !S.glow) return; c.save(); c.translate(p.x, p.y - mid0); c.rotate(p.tilt); c.translate(0, mid0); S.glow(c, p); c.restore(); }
    };
  }
  /* The front half: chest, a cluster of eyes, two fangs that drip */
  const spiderHead = (c, p, col, o = {}) => {
    const x = o.x ?? 13, y = o.y ?? -24, r = o.r ?? 12, fang = o.fang || '#2a1c1e'; for (const [q, far] of [[r * .5, 1], [-r * .1, 0]]) loose(c, 'fang' + r + col + fang + far + (o.venom || ''), p, { x: x + q + r * .3, y: y + r * .5, turn: z => -z.open * .7 + .06 }, g => { disc(g, 0, 1, r * .4, r * .44, far ? dark(col, .3) : col, { ow: 3, dx: 1.4, dy: 1.4 }); piece(g, `M${-r * .26} ${r * .2} C${r * .1} ${r * .6} ${r * .16} ${r * 1.1} ${-r * .1} ${r * 1.72} C${r * .5} ${r * 1.3} ${r * .62} ${r * .7} ${r * .34} ${r * .1} Z`, far ? dark(fang, .2) : fang, { ow: 2.8, dx: 1.2, dy: 1, l: .6 }); if (!far) line(g, `M${-r * .08} ${r * 1.7} l0 4.4`, o.venom || 'rgba(190,255,120,.75)', 1.4); });
    piece(c, `M${x - r * 1.2} ${y + 1} C${x - r * 1.25} ${y - r * .85} ${x - r * .3} ${y - r * 1.06} ${x + r * .3} ${y - r} C${x + r * 1.15} ${y - r * .86} ${x + r * 1.3} ${y + r * .2} ${x + r * .9} ${y + r * .66} C${x + r * .2} ${y + r} ${x - r * .9} ${y + r * .86} ${x - r * 1.2} ${y + 1} Z`, col, { dx: 4, dy: 4 }); for (let i = 0; i < 6; i++) { const a = -2.7 + i * .34; line(c, `M${x + cos(a) * r * 1.04} ${y + sin(a) * r * .96} l${cos(a) * 5.4 - 1.6} ${sin(a) * 6}`, INK, 1.7); }
    const E = o.eyes || [[2.6, -1.4, 3.1], [10.6, -1, 2.7], [-3, -5.6, 1.7], [3.2, -7.4, 2], [9.4, -7, 1.8], [14.4, -4.4, 1.4], [-1, 2.6, 1.2], [14, 1.6, 1.1]], w = o.eye || RED; for (const [ex, ey, er] of E) { dot(c, x + ex, y + ey, er + 1.1, INKY); if (p.ko) { dot(c, x + ex, y + ey, er * .8, dark(w, .7)); continue; } dot(c, x + ex, y + ey, er, A.tone(w)); c.fillStyle = w; c.beginPath(); c.arc(x + ex + er * .1, y + ey, er * .78, 0, TAU); c.fill(); dot(c, x + ex - er * .24, y + ey - er * .3, er * .34, '#fff2d8'); }
  };
  const eyeshine = (o = {}) => (c, p) => { const x = o.x ?? 13, y = o.y ?? -24, w = o.col || RED; for (const [ex, ey, r] of [[2.6, -1.4, 8], [10.6, -1, 7], [4, -7, 6]]) halo(c, x + ex, y + ey, r * (o.s || 1), w, .5); };
  const SP = '#57486a', bristle = (c, list, col = INK) => { for (const [x, y, a, l = 6] of list) line(c, `M${x} ${y} l${cos(a) * l} ${sin(a) * l}`, col, 1.7); };
  F.spider = spider({
    box: { x: -76, y: -104, w: 172, h: 120 }, unit: .5, step: 44, stride: 13, lift: 12, leg: SP, band: '#8f1f1a', high: 51,
    belly: (c, p) => { bristle(c, [[-48, -34, -2.7], [-46, -44, -2.4, 7], [-37, -51, -1.9, 7], [-26, -51, -1.5, 7], [-51, -24, 3], [-16, -45, -1, 6]]); piece(c, 'M-8 -21 C-5 -38 -18 -51 -34 -49 C-50 -47 -57 -30 -48 -18 C-39 -7 -14 -7 -8 -21 Z', SP, { dx: 5, dy: 5, in: g => { fill(g, 'M-34 -49 C-28 -44 -24 -38 -26 -33 C-22 -28 -24 -20 -30 -14 C-31 -21 -36 -24 -35 -31 C-41 -34 -40 -43 -34 -49 Z', '#a3231b'); fill(g, 'M-32 -43 C-29 -40 -28 -36 -30 -33 C-33 -35 -35 -39 -32 -43 Z', '#d8452e'); line(g, 'M-15 -40 C-12 -34 -11 -28 -12 -22 M-46 -40 C-50 -32 -49 -24 -44 -18', dark(SP, .5), 1.6); } }); },
    head: (c, p) => spiderHead(c, p, SP), glow: eyeshine()
  });
  const TINY = '#6a4a74'; F.spiderling = spider({
    box: { x: -74, y: -98, w: 164, h: 114 }, unit: .3, step: 30, stride: 14, lift: 13, lw: 6, knee: 26, leg: TINY, high: 44, belly: c => { piece(c, 'M-6 -20 C-4 -35 -17 -43 -29 -40 C-41 -37 -44 -25 -38 -16 C-31 -8 -11 -8 -6 -20 Z', TINY, { dx: 5, dy: 5, in: g => { fill(g, 'M-28 -40 L-20 -30 L-27 -18 L-34 -28 Z', '#a3231b'); } }); }, head: (c, p) => spiderHead(c, p, TINY, { r: 14, eyes: [[1, -1, 4.6], [11.4, -.6, 4], [-1, -8.6, 2.4], [8, -9, 2.4]], eye: '#ffb325' }), glow: eyeshine({ col: '#ffb325', s: 1.3 })
  });
  const BR = '#7a4650';
  F.brood = spider({
    box: { x: -100, y: -122, w: 206, h: 140 }, unit: .62, step: 44, stride: 12, lift: 9, lw: 6, knee: 31, high: 76, feet: [[50, 1], [28, 4], [-16, 4], [-48, 1]], leg: '#62404c', band: '#c98a4a', rearAt: [48, -66],
    belly: (c, p) => {
      bristle(c, [[-70, -30, 3, 8], [-72, -42, -2.8, 8], [-68, -54, -2.5, 9], [-13, -50, -.7, 8]]); piece(c, 'M-6 -22 C-2 -46 -20 -66 -44 -62 C-68 -58 -78 -34 -66 -18 C-54 -4 -14 -4 -6 -22 Z', BR, { dx: 7, dy: 7, in: g => { fill(g, 'M-12 -14 C-24 -6 -50 -6 -62 -18 L-58 -6 L-16 -4 Z', '#7a5046'); line(g, 'M-14 -34 C-20 -22 -22 -14 -20 -8 M-30 -32 C-34 -22 -36 -14 -35 -7 M-48 -34 C-52 -26 -53 -18 -51 -9', dark(BR, .5), 1.8); } });
      for (const [i, [x, y, r]] of [[-53, -52, 9.4], [-38, -62, 11], [-21, -53, 10], [-62, -37, 8.4], [-44, -45, 10.6], [-28, -38, 9]].entries()) { loose(c, 'egg' + i, p, { x, y, turn: () => 0, grow: q => 1 + q.s * .045 }, c => { c.translate(-x, -y); disc(c, x, y, r, r, '#b89a6a', { ow: 3, dx: 2.6, dy: 2.6, s: .3, in: g => { const q = g.createRadialGradient(x, y, 1, x, y, r); q.addColorStop(0, 'rgba(255,190,90,.9)'); q.addColorStop(.6, 'rgba(210,120,50,.45)'); q.addColorStop(1, 'rgba(60,24,20,.6)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); line(g, `M${x - r} ${y - r * .3} Q${x} ${y - r * .9} ${x + r} ${y - r * .1}`, 'rgba(120,50,40,.6)', 1); } }); }); loose(c, 'unborn' + i, p, { x, y, turn: q => sin(q.k * TAU * (i % 2 ? 2 : 1) + i) * .34 + i }, g => { fill(g, oval(0, 0, r * .3, r * .24), '#1d0f12', true); fill(g, oval(r * .36, 0, r * .17, r * .15), '#1d0f12', true); for (const s of [-1, 1]) for (const a of [.4, 1, 1.7, 2.3]) line(g, `M0 0 Q${cos(a) * r * .34} ${s * r * .5} ${cos(a) * r * .56} ${s * r * .3}`, '#1d0f12', .9, 'round', true); }); }
      line(c, 'M-62 -46 C-48 -38 -34 -46 -18 -44 M-46 -58 C-42 -48 -42 -40 -50 -32 M-30 -60 C-28 -50 -32 -44 -24 -36 M-66 -34 C-58 -36 -52 -42 -50 -50', 'rgba(225,220,205,.6)', 1.4);
      for (const [x, y, s, ph] of [[-32, -73, .3, 0], [-12, -61, .26, .4], [-64, -48, .24, .7]]) loose(c, 'broodling' + s, p, { x, y, turn: q => -.1 + sin((q.k + ph) * TAU) * .12, see: q => ({ fl: q.k * 2 + ph }) }, (g, z) => { const c = g, f = z.fl; g.scale(s * 1.5, s * 1.5); for (const m of [-1, 1]) for (let i = 0; i < 4; i++) line(g, `M0 0 Q${m * (8 + i * 4)} ${-14 + i * 3} ${m * (18 + i * 3) + sin((f + i * .25) * TAU) * 3} ${8 - i}`, INK, 5); disc(g, -7, -3, 11, 9, TINY, { ow: 4, dx: 3, dy: 3 }); disc(g, 8, -2, 7.4, 6.6, TINY, { ow: 4, dx: 2, dy: 2 }); for (const [ex, ey] of [[8, -4], [13, -3]]) { c.fillStyle = RED; g.beginPath(); g.arc(ex, ey, 2.4, 0, TAU); g.fill(); } });
    },
    head: (c, p) => spiderHead(c, p, BR, { x: 15, y: -26, r: 14, eyes: [[3, -1.4, 3.8], [12.6, -1, 3.3], [-3.6, -6.6, 2], [3.6, -9, 2.5], [11, -8.4, 2.2], [17, -5, 1.6], [-1.4, 3.6, 1.4], [17, 2, 1.3]] }), glow: (c, p) => { eyeshine({ x: 15, y: -26, s: 1.15 })(c, p); halo(c, -40, -50, 34, '#ff9a3a', .26 + sin(p.k * TAU) * .06); }
  });

  /* ================ Mushrooms and moths ================ */
  const FL = '#8f8578', CAPC = '#6e3a4c', GILL = '#7df0d8';
  F.sporeling = person({
    adult: true, box: { x: -66, y: -106, w: 138, h: 120 }, gait: 'shamble', kind: 'claw', step: 26, stride: 11, lift: 8, swag: 1.3, hip: 16, sh: 34, sw: 10, al: [12, 12], aw: 6.6, lw: 8, gap: 6, hx: 5, hh: 43, hand: 5, armN: .5, rest: { an: [.8, .7, 2], af: [1.05, .6, 1.4], lean: .16, tilt: -.06 }, skin: FL, pants: '#6a6256', boot: '#5a5248', bare: true, claw: '#c9bfa0',
    back: c => { for (const [x, y, r, s] of [[-13, -34, -.8, .9], [-14, -25, -1.1, .7]]) at(c, x, y, r, g => { slab(g, -2, -8, 4, 9, '#b0a590', 1, { ow: 2.6 }); piece(g, 'M-8 -7 C-8 -15 8 -15 8 -7 C3 -5 -3 -5 -8 -7 Z', CAPC, { ow: 3, dx: 2, dy: 2 }); }, s); },
    torso: (c, p) => { piece(c, 'M-11 -38 C-16 -28 -16 -18 -11 -12 C-5 -9 7 -9 12 -12 C16 -19 15 -30 11 -38 Z', FL, { dx: 4, dy: 3.4, in: g => { line(g, 'M-2 -30 Q4 -28 10 -31 M-2 -25 Q4 -23 10 -26 M-1 -20.4 Q4 -18.6 9 -21', dark(FL, .5), 1.5); } }); rags(c, p, -12, 12, -16, 15, '#4a4236', { n: 5, amp: 3.6, seed: 111 }); tube(c, 'M-14 -14 C-8 -22 -9 -30 -3 -36', '#b0a590', 2.4, { ow: 2.2 }); for (const [x, y, r] of [[12, -30, 3], [-13, -23, 2.6]]) disc(c, x, y, r, r * .8, CAPC, { ow: 2.4, dx: 1, dy: 1, w: .8 }); },
    face: (c, p) => {
      const m = Math.max(.34, p.open); piece(c, 'M-11 -8 C-13 4 -11 14 -6 18 C1 22 12 20 16 14 C18 7 17 -2 15 -8 Z', FL, { ow: 3.6, dx: 3, dy: 3, l: 0 }); maw(c, -8, 5, 16, 4, { m, sag: 1.6, h: 3, gape: 8, n: 8, size: 4.2, seed: 7, tongue: false }); loose(c, 'sporeslime', p, { x: 3, y: 16, turn: q => q.sway * -.16 }, g => { for (const [x, l] of [[-8, 6], [0, 9], [8, 7]]) line(g, `M${x} 1 q.6 4 0 ${l}`, '#b9d8c0', 1.4); });
      piece(c, 'M-28 -8 C-15 2 18 2 32 -8 L30 -15 L-26 -15 Z', '#3a2a30', { ow: 3, dx: 1, dy: 2, in: g => { for (let i = -6; i <= 6; i++) line(g, `M${2 + i * 2.6} -16 L${2 + i * 5.2} 0`, i % 2 ? '#5fa89a' : '#7a5a60', 1.3); } }); glare(c, p, { x: 6, y: -1.6, gap: 5.4, w: 2.8, h: 1.8, slant: 1.2, col: GILL, core: '#f0fffa', hole: INKY });
      swing(c, 'sporecap', p, 2, -12, q => q.sway * .045, c => { piece(c, 'M-32 -10 C-37 -20 -31 -30 -24 -35 C-20 -46 -8 -53 3 -51 C16 -52 27 -44 30 -34 C37 -28 39 -18 35 -10 L28 -13 L24 -9 L17 -14 L9 -10 L1 -15 L-8 -10 L-15 -14 L-22 -9 L-27 -13 Z', CAPC, { dx: 6, dy: 6, in: g => { line(g, 'M-30 -18 C-24 -30 -14 -40 -2 -44 M34 -18 C32 -26 28 -34 20 -40', dark(CAPC, .4), 1.6); } }); for (const [x, y, a, b] of [[-17, -27, 5, 4], [0, -40, 5.6, 4.4], [18, -30, 5, 4.2], [5, -24, 3, 2.4], [-26, -17, 2.8, 2.2], [29, -19, 2.4, 2.2]]) { disc(c, x, y, a, b, '#b9a98a', { ow: 2.4, dx: 1.6, dy: 1.6, w: .9 }); fill(c, oval(x + .6, y + .4, a * .3, b * .3), '#2a1820'); } });
    }, gaze: gaze({ x: 6, y: -1.6, gap: 5.4, col: GILL, glow: 7, a: .6 }), glow: (c, p) => { if (p.ko) return; at(c, 5 + p.nod, -43, p.tilt, g => halo(g, 2, -5, 27, GILL, .3)); for (let i = 0; i < 6; i++) { const t = (p.k + i / 6) % 1, x = -24 + odd(i) * 52 + sin(t * TAU + i) * 5, y = -36 + t * 34; c.globalAlpha = sin(t * PI) * .8; dot(c, x, y, 1.5, '#c8fff0'); c.globalAlpha = 1; } }
  });

  const MW = '#8a6540', MB = '#5a4638';
  F.moth = flyer({
    box: { x: -92, y: -118, w: 186, h: 142 }, bob: 7, low: 12,
    draw(c, p) {
      const wing = (g, s, far) => { const f = p.flap, t = p.tip ?? f, k = far ? .3 : 0; g.save(); g.scale(s, 1); g.rotate(-f * .44 - .1); g.scale(1, lerp(.55, 1.04, (f + 1) / 2));
        at(g, 0, 0, (f - t) * .22, z => part(z, F.moth, far ? 'hindF' : 'hindN', NONE, z => piece(z, 'M2 4 C16 2 34 12 42 26 L38 28 L42 35 L35 35 L33 42 L26 37 L20 41 L17 33 C9 26 3 18 0 10 Z', dark('#a07a48', k), { dx: 3, dy: 3, in: q => { line(q, 'M42 24 C40 36 30 40 18 34', dark(INKY, k), 6); disc(q, 25, 22, 5, 5, '#2a1618', { ow: 0, s: 0, l: 0 }); dot(q, 25, 22, 2.6, '#c98a3a'); dot(q, 25, 22, 1.1, INKY); } })));
        at(g, 0, 0, (f - t) * .1, z => part(z, F.moth, far ? 'foreF' : 'foreN', NONE, z => piece(z, 'M0 2 C4 -22 28 -50 62 -52 L63 -45 L69 -42 L64 -34 L67 -26 L60 -21 L60 -12 L51 -8 C36 6 12 13 0 6 Z', dark(MW, k), { dx: 4, dy: 5, in: q => { line(q, 'M28 -48 C54 -58 72 -44 61 -14 C56 -4 48 4 36 8', dark('#2f1f1e', k), 9); line(q, 'M4 3 L56 -40 M6 4 L58 -20 M6 5 L48 -4', dark(MW, .5), 1.7); at(q, 38, -23, .4, w => { fill(w, oval(0, 0, 11, 12), '#1f1214'); fill(w, oval(0, 0, 8, 9), '#c98a3a'); fill(w, oval(.6, .6, 5.4, 6.4), '#8f1f1a'); fill(w, oval(.8, .8, 2.4, 4.6), INKY, true); }); } }))); g.restore(); };
      at(c, p.x || 0, -32 + p.y, p.lean * .7 + p.tilt, g => {
        at(g, 6, -5, 0, q => wing(q, .88, true)); at(g, -5, -4, 0, q => wing(q, -1, false)); g.scale(p.sx, p.sy); const w = p.sway; for (const s of [-1, 1]) at(g, s * 7, 6, s * .05 - w * .1, z => part(z, F.moth, 'legs' + s, NONE, h => { for (const [y, l] of [[-2, 15], [3, 17]]) line(h, `M0 ${y} q${s * 9} 2 ${s * 7} ${l}`, INK, 2.6); }));
        loose(g, 'mothtail', p, { n: 5, y0: 6, y1: 39, bend: (q, v) => q.sway * 3.4 * v * v }, g => piece(g, 'M-8 6 C-13 18 -11 31 -2 39 C7 33 12 19 8 6 Z', '#e08a2a', { raw: true, dx: 3, dy: 3, s: .34, in: q => { fill(q, oval(0, 20, 6, 11), '#ffc85a', true); for (const y of [12, 19, 26, 32]) line(q, `M-12 ${y} Q0 ${y + 4} 12 ${y}`, '#4a2412', 3); } }));
        part(g, F.moth, 'chest', NONE, g => { piece(g, 'M-14 -3 L-19 5 L-12 5 L-14 13 L-6 9 L-3 17 L2 10 L8 14 L9 6 L17 6 L13 -4 C8 -12 -8 -12 -14 -3 Z', MB, { dx: 3, dy: 3 }); skull(g, -.6, 3, 1.24, 0, { col: '#cfc09a', crack: true }); });
        for (const [x, a] of [[-4, -.55], [8, .46]]) at(g, x, -22, a + w * .1, q => part(q, F.moth, 'feeler', NONE, q => { line(q, 'M0 0 C-2 -9 0 -18 6 -25', INK, 4); line(q, 'M0 0 C-2 -9 0 -18 6 -25', '#8a6a48', 1.8); for (const y of [-6, -10, -14, -18]) { line(q, `M${y > -12 ? -.8 : .6} ${y} l-7 -5 M${y > -12 ? -.4 : 1} ${y} l7 -4`, INK, 2.8); line(q, `M${y > -12 ? -.8 : .6} ${y} l-7 -5 M${y > -12 ? -.4 : 1} ${y} l7 -4`, '#a8865c', 1.2); } }));
        part(g, F.moth, 'head', p, (g, p) => { piece(g, 'M-12 -13 C-13 -22 -5 -26 3 -26 C11 -26 17 -21 16 -13 C15 -5 9 -2 3 -2 C-4 -2 -11 -6 -12 -13 Z', MB, { dx: 3.4, dy: 3 }); for (const [x, r] of [[-3.4, 5], [9.4, 4.4]]) { dot(g, x, -13, r + 1.2, INKY); dot(g, x, -13, r, p.ko ? '#3a1a1a' : '#8f1f1a'); if (!p.ko) { g.fillStyle = RED; g.beginPath(); g.arc(x + .4, -12.6, r * .6, 0, TAU); g.fill(); dot(g, x - r * .3, -15, r * .26, '#fff2d8'); } }
        piece(g, 'M-13 -18 C-8 -22 -2 -20 3 -14 C7 -20 12 -21 17 -18 L16 -23 L10 -28 L5 -24 L2 -29 L-3 -25 L-8 -28 L-12 -23 Z', dark(MB, .1), { ow: 2.8, dx: 2, dy: 2, w: 1 }); }); const m = p.open; for (const [x, s] of [[1, -1], [6, 1]]) at(g, x, -5, -s * m * .5, q => part(q, F.moth, 'jaw' + s, NONE, q => piece(q, `M${-s * 1.6} 0 L${s * 4} 4 L${s * .6} 9 L${-s * 1} 4 Z`, '#cfc09a', { ow: 2.2, dx: .8, dy: .8, w: .7 })));
      });
    }, glow: (c, p) => { if (!p.ko) at(c, p.x || 0, -32 + p.y, p.lean * .7 + p.tilt, g => { halo(g, 0, 22, 32, '#ffb347', .6); halo(g, -3, -13, 9, RED, .5); halo(g, 10, -13, 8, RED, .5); }); }
  });

  /* ================ Stone ================ */
  const GS = '#747b88', GSD = '#555b68', MOSS = '#56662f', hair = (g, d, w = 1.5) => line(g, d, INK, w);
  const gargHead = (c, p, col, still) => {
    const m = still ? .3 : p.open; for (const [s, x, k] of [[1, 8, .28], [-1, -6, 0]]) at(c, x, -13, 0, z => { z.scale(s, 1); piece(z, 'M-4 3 C0 -5 8 -9 14 -12 C20 -17 20 -25 16 -32 C28 -25 31 -13 22 -5 C16 1 8 6 3 8 Z', dark(still ? col : '#5d5a58', k), { ow: 3.2, dx: 2, dy: 2, in: q => line(q, 'M7 -9 L10 -2 M14 -13 L20 -7 M18 -20 L26 -17', INK, 1.3) }); });
    piece(c, 'M-11 -3 C-19 -9 -26 -12 -34 -11 L-27 -6 L-30 -1 L-21 0 C-18 5 -14 7 -10 6 Z', col, { ow: 3.2, dx: 1.8, dy: 1.8 }); piece(c, `M-14 -6 C-14 -16 -6 -19 3 -19 C13 -19 19 -14 19 -6 C25 -3 28 2 26 ${8 + m * 4} C21 ${15 + m * 8} 5 ${17 + m * 7} -4 ${13 + m * 4} C-12 9 -14 2 -14 -6 Z`, col, { dx: 4.4, dy: 4, in: g => { hair(g, 'M-8 -19 L-5 -13 L-9 -8 L-6 -3 M20 -11 L15 -8 L17 -4'); if (still) fill(g, 'M-16 -8 C-8 -16 -2 -14 2 -20 L-14 -22 Z', MOSS); } });
    maw(c, -1, 7, 25, 4, { m, sag: 1, h: 3, gape: 10, n: 7, size: 4.4, seed: 2, teeth: still ? '#8d929c' : '#e2d6b4', tusk: still ? [] : [[.2, 10, 2.2], [.84, 9, 2]] }); piece(c, 'M12 -5 C17 -5 24 -2 24 1 C20 4 14 3 11 1 Z', light(col, .06), { ow: 2.6, dx: 1.4, dy: 1.4, w: .9 }); fill(c, 'M18 1 L20 2.4 L21.6 .8 Z', INK); if (still) line(c, 'M-4 -5 Q1 -2.6 6 -4.4 M11 -5 Q14 -3.4 18 -5.4', INKY, 3); else glare(c, p, { x: 6.4, y: -6, gap: 6, w: 3.4, h: 2.2, slant: 1.8, col: '#ff8a24', hole: INKY });
    piece(c, 'M-9 -12 L6 -8.4 L10 -8 L21 -12 L18 -7.6 L10 -4.6 L4 -5 L-7 -8 Z', dark(col, .14), { ow: 2.4, dx: 1, dy: 1.2, w: .9 });
  };
  F.gargoyle = flyer({
    box: { x: -122, y: -142, w: 244, h: 186 }, bob: 7, unit: .54, low: 20,
    draw(c, p) {
      at(c, p.x || 0, -40 + p.y, p.lean * .8 + p.tilt * .6 + .06, g => {
        batWing(g, 1, p.flap, dark(GSD, .2), dark('#4b5670', .2), { L: 58, x: 9, y: -12, tip: p.tip }); batWing(g, -1, p.flap, GSD, '#5b6884', { L: 60, x: 9, y: -11, tip: p.tip }); g.scale(p.sx, p.sy); const w = p.sway;
        wag(g, 'gargtail', p, -6, 16, 34, (q, v) => q.sway * 7 * v * v, (g, p) => { const w = p.sway; tube(g, `M-6 16 C-16 28 -30 ${28 + w * 4} -38 ${16 + w * 7}`, GS, 5, { ow: 3.6 }); at(g, -38, 16 + w * 7, -.5, q => piece(q, 'M-7 3 L-1 -4 L0 -17 L4 -4 L8 4 Z', GSD, { ow: 3, dx: 1.4, dy: 0 })); }); const fx = p.fx || 0;
        for (const [x, k, q] of [[8, .2, 3], [-5, 0, 0]]) { limb2(g, x, 12, x + 7 + fx * 4, 20, x + 1 + q + fx * 7, 31 + w * 2 - fx * 5, 8, dark(GS, k), { shape: [1.6, 1.4, .9, .9, .7] }); R.talon(g, x + 1 + q + fx * 7, 32 + w * 2 - fx * 5, .2 + fx * .5, 5.4, dark(GS, k), '#cfc4a4'); }
        limb2(g, 13, -10, 22 + fx * 3, 1 - fx * 6, 29 + fx * 13, -5 + fx * 3, 7.4, dark(GS, .2)); R.talon(g, 30 + fx * 14, -5 + fx * 3, 2 - fx * .5, 5.6, dark(GS, .2), '#cfc4a4');
        part(g, F.gargoyle, 'body', NONE, g => { piece(g, 'M-17 -14 C-22 -2 -15 14 -6 19 C4 22 13 18 15 8 C18 -2 19 -11 15 -16 C6 -21 -9 -20 -17 -14 Z', GS, { dx: 5, dy: 4.4, in: q => { hair(q, 'M-14 -4 L-7 1 L-10 9 M14 -8 L8 -3 L11 4'); line(q, 'M-12 -8 C-6 0 0 0 3 -5 C6 0 11 -1 15 -7 M3 -5 L3 12 M-6 4 Q-1 7 3 5 M3 5 Q8 7 12 4 M-5 10 Q-1 12.6 3 11', dark(GS, .5), 1.8); fill(q, 'M-22 -14 C-14 -18 -8 -16 -6 -10 C-11 -11 -16 -7 -22 -6 Z', MOSS); } });
        chain(g, -15, -12, 13, -14, 7, '#7b8088', 9); }); limb2(g, -14, -11, -24, 2 - fx * 4, -14 + fx * 30, 10 - fx * 11, 7.8, GS); R.talon(g, -13 + fx * 31, 11 - fx * 11, .7 + fx * 1.1, 5.8, GS, '#cfc4a4'); at(g, 7, -23, p.tilt, q => part(q, F.gargoyle, 'head', p, (h, z) => gargHead(h, z, GS)));
      });
    }, glow: (c, p) => { if (!p.ko) at(c, p.x || 0, -40 + p.y, p.lean * .8 + p.tilt * .6 + .06, g => { at(g, 7, -23, p.tilt, q => gaze({ x: 6.4, y: -6, gap: 6, col: '#ff8a24', glow: 9, a: .7 })(q, p)); for (const d of ['M-14 -4 L-7 1 L-10 9', 'M14 -8 L8 -3 L11 4']) line(g, d, 'rgba(255,138,36,.55)', 1.2, 'round', true); }); }
  });
  const GX = '#8b909a'; F.gargoyle2 = { // a statue, for a while
    ...F.gargoyle, box: { x: -52, y: -112, w: 106, h: 126 }, over: null, glow: null, dies: false, pose: (a, k) => R.air({ anim: a, k, open: 0, ko: false }), draw(c) { part(c, F.gargoyle2, 'stone', NONE, c => {
      slab(c, -27, -10, 54, 14, '#6a6f79', 2, { dx: 4, dy: 3, in: g => { hair(g, 'M-14 -10 L-10 -3 M12 -10 L9 0'); fill(g, 'M-28 -12 L-8 -12 C-10 -6 -16 -8 -18 -3 L-28 -4 Z', MOSS); } }); for (const m of [1, -1]) piece(c, `M${m * 7} -58 C${m * 20} -76 ${m * 34} -70 ${m * 40} -84 C${m * 42} -60 ${m * 38} -34 ${m * 28} -10 L${m * 23} -18 L${m * 18} -10 C${m * 18} -24 ${m * 14} -34 ${m * 5} -36 Z`, m > 0 ? dark(GX, .2) : GX, { dx: 4, dy: 4, in: g => hair(g, `M${m * 36} -70 C${m * 32} -48 ${m * 28} -30 ${m * 25} -14 M${m * 30} -68 C${m * 24} -50 ${m * 20} -32 ${m * 19} -14`) });
      piece(c, 'M-18 -11 C-24 -30 -17 -50 1 -50 C19 -50 24 -30 18 -11 Z', GX, { dx: 5, dy: 4, in: g => { hair(g, 'M-11 -40 L-4 -34 L-8 -23 L-3 -16 M11 -42 L7 -31 L12 -24'); line(g, 'M-12 -36 C-6 -28 0 -28 3 -33 C6 -28 11 -29 14 -35', dark(GX, .45), 2); fill(g, 'M-24 -16 C-15 -22 -9 -17 -7 -10 L-24 -9 Z', MOSS); } });
      for (const x of [-10, 10]) { piece(c, `M${x - 8} -10 C${x - 9} -26 ${x + 8} -27 ${x + 8} -10 L${x + 11} -4 L${x + 6} -6 L${x + 4} -2 L${x} -6 L${x - 3} -2 L${x - 5} -6 L${x - 10} -4 Z`, GX, { ow: 3.4, dx: 3, dy: 3 }); } for (const m of [-1, 1]) limb2(c, m * 15, -42, m * 21, -28, m * 11, -20, 7, m > 0 ? dark(GX, .14) : GX); at(c, 2, -60, .1, g => gargHead(g, { open: 0 }, GX, true));
    }); }
  };

  const GO = '#686a68', GOD = '#4b4d4e', RUNE = '#5fe0ff';
  const rune = (c, d, w = 2) => { line(c, d, '#0d2730', w + 2.4, 'round', true); line(c, d, RUNE, w, 'round', true); line(c, d, '#e4fbff', w * .36, 'round', true); };
  F.golem = person({
    adult: true, unit: .66, box: { x: -122, y: -190, w: 250, h: 206 }, gait: 'lumber', kind: 'slam', special: 'slam', step: 58, stride: 18, lift: 11, bounce: 5, swag: .8, hip: 34, sh: 82, sw: 34, al: [25, 26], aw: 18, lw: 20, gap: 16, hx: 18, hh: 95, hand: 14, hw: 13, rest: { an: [.24, .4, 1.4], af: [.38, .45, 1.4], lean: .12, tilt: -.05 }, armN: .2, armF: .3, skin: GOD, pants: GOD, boot: GO, gaze: gaze({ x: 8, y: -3, gap: 7, col: RUNE, glow: 10, a: .6 }),
    foot: (g, b) => { piece(g, 'M-15 -13 L10 -14 L19 -4 L20 5 L-15 5 L-18 -4 Z', b, { dx: 4, dy: 3, in: q => hair(q, 'M-4 -14 L-1 -5 L-6 4 M9 -12 L8 4') }); },
    back: c => { for (const [x, y, a, h, col] of [[-33, -98, -.62, 38, '#2f7f9a'], [-20, -106, -.2, 48, '#3f9cb8'], [-42, -84, -1, 27, '#2f7f9a'], [8, -106, .22, 32, '#2f7f9a']]) at(c, x, y, a, g => piece(g, `M-7 8 L-8 ${-h * .56} L-1 ${-h} L7 ${-h * .62} L7 8 Z`, col, { ow: 3.6, dx: 4, dy: 0, in: q => line(q, `M-1 6 L-2 ${-h * .6} L-1 ${-h}`, '#c8f4ff', 1.6, 'round', true) })); },
    torso: (c, p) => {
      slabs(c, [['M-22 -50 L22 -52 L28 -30 L14 -19 L-14 -19 L-26 -32 Z', GOD, { dx: 5, dy: 5 }], ['M-24 -48 L-4 -46 L-6 -32 L-22 -34 Z', GO], ['M2 -46 L22 -49 L24 -34 L4 -32 Z', GO], ['M-10 -30 L10 -31 L12 -18 L-12 -18 Z', GO]]);
      piece(c, 'M-40 -92 L-14 -103 L24 -102 L41 -88 L44 -64 L28 -46 L-20 -46 L-42 -62 Z', GO, { dx: 9, dy: 8, in: g => { hair(g, 'M-42 -72 L-24 -68 L-15 -79 L-18 -90 M44 -74 L30 -69 L26 -56 M-6 -103 L-2 -94 L-9 -87 M-24 -68 L-20 -54', 2); fill(g, 'M-44 -94 L-12 -106 L-2 -100 L-11 -95 L-17 -85 L-25 -88 L-32 -78 L-44 -78 Z', MOSS); fill(g, 'M22 -104 L42 -90 L38 -83 L30 -88 L23 -95 Z', '#6a7a3a'); } });
      skull(c, -27, -56, 1.1, -.3, { col: '#a8a48f', crack: true }); skull(c, 30, -56, .9, .4, { col: '#a8a48f' }); fill(c, oval(0, -65, 13.6, 13.6), '#101a1e', true); line(c, oval(0, -65, 13.6, 13.6), INK, 3);
    },
    face: (c, p) => {
      const m = p.open; piece(c, `M-9 5 L17 5 L20 ${13 + m * 6} L11 ${21 + m * 7} L-3 ${21 + m * 7} L-12 ${13 + m * 5} Z`, GOD, { ow: 3.4, dx: 3, dy: 3 }); for (const x of [-5, 1, 7, 13]) piece(c, `M${x - 3} ${11 + m * 6} L${x - 1.6} ${3 + m * 5} L${x + 2} ${3.6 + m * 5} L${x + 3} ${11 + m * 6} Z`, light(GO, .1), { ow: 2.2, dx: 1, dy: 1, w: .8 });
      piece(c, 'M-17 -9 L-9 -20 L12 -20 L23 -11 L25 2 L17 7 L13 3 L8 8 L2 3 L-4 8 L-9 4 L-17 6 Z', GO, { dx: 5, dy: 5, in: g => { hair(g, 'M-10 -20 L-6 -13 L-11 -8 M14 -20 L12 -13', 1.8); fill(g, 'M-18 -10 L-8 -22 L6 -22 L0 -16 L-8 -14 L-12 -6 Z', MOSS); } }); piece(c, 'M-13 -9 L5 -5 L22 -10 L23 1 L-12 1 Z', '#0b0f11', { ow: 2.6, raw: true, s: 0, l: 0 }); glare(c, p, { x: 8, y: -3, gap: 7, w: 4.4, h: 2.2, slant: 1.4, col: RUNE, core: '#f0fdff', hole: false }); piece(c, 'M-16 -12 L6 -6 L25 -12 L24 -16 L6 -11 L-13 -17 Z', GO, { ow: 2.8, dx: 1.4, dy: 1.6 });
    },
    palm: (c, far) => { const q = far ? GOD : GO; slabs(c, [['M-14 -7 L11 -9 L17 3 L14 17 L-3 22 L-16 14 Z', q, { dx: 5, dy: 4 }]]); line(c, 'M-7 20 L-5 10 M2 21 L2 10 M10 18 L9 9', INK, 2.2); if (!far) rune(c, 'M-4 -3 L2 2 L-4 7', 1.8); },
    brace: (c, far, L) => { slabs(c, [[`M-13 ${L * .04} L12 0 L15 ${L * .5} L11 ${L * .94} L-12 ${L * .96} L-15 ${L * .5} Z`, far ? GOD : GO, { dx: 5, dy: 4 }]]); hair(c, `M-13 ${L * .4} L-4 ${L * .5} L-7 ${L * .8}`, 1.8); if (!far) rune(c, `M2 ${L * .2} L6 ${L * .36} L1 ${L * .5} L5 ${L * .66}`, 2); },
    cap: c => { slabs(c, [['M-20 10 L-23 -8 L-10 -21 L10 -19 L20 -5 L15 12 L-4 17 Z', GO, { dx: 6, dy: 6, in: g => { hair(g, 'M-16 -10 L-5 -5 L0 7', 2); fill(g, 'M-25 -10 L-9 -23 L6 -21 L-1 -14 L-11 -10 L-15 -2 L-25 -2 Z', '#6a7a3a'); } }]]); rune(c, 'M4 -12 L10 -4 L4 4 M10 -4 L3 -4', 2); },
    glow: (c, p, n, f) => {
      const up = p.ko ? 0 : 1, g = c; if (!up) return; at(g, 0, -65, 0, q => { rune(q, 'M0 -9 L6 0 L0 9 L-6 0 Z', 2.3); }); rune(g, 'M-8.6 -71 L-8.6 -59 M8.6 -71 L8.6 -59', 1.7); halo(g, 0, -65, 40, RUNE, .36 + sin(p.k * TAU) * .08 + p.fx * .4); halo(g, -24, -130, 30, RUNE, .2); for (const a of [n, f]) halo(g, a[4], a[5], 18, RUNE, .14 + p.fx * .5);
    }
  });

  /* ---- Fire drake: a young one, and already hungry ---- */
  const DR = '#7a2f26', DRD = '#4a1c1c', DB = '#b0703a', DW = '#8a3a22';
  F.drake = flyer({
    box: { x: -132, y: -176, w: 268, h: 226 }, bob: 8, unit: .58, low: 18,
    draw(c, p) {
      const w = p.sway; at(c, p.x || 0, -42 + p.y, p.lean * .5 + p.tilt * .7, g => {
        dragonWing(g, -1, p.flap, dark(DRD, .2), dark(DW, .32), { x: 13, y: -14, L: 60, tip: p.tip }); g.scale(p.sx, p.sy);
        wag(g, 'draketail', p, -14, 0, 76, (q, v) => q.sway * 14 * Math.pow(v, 1.5), (g, p) => { const w = p.sway; piece(g, `M-14 -11 C-32 -13 -46 ${2 + w * 4} -60 ${-2 + w * 8} C-70 ${-5 + w * 9} -78 ${-11 + w * 11} -86 ${-18 + w * 13} C-83 ${-4 + w * 11} -73 ${9 + w * 9} -58 ${10 + w * 7} C-42 ${14 + w * 3} -28 13 -10 10 Z`, DR, { dx: 2, dy: 5, in: q => line(q, `M-20 8 C-36 11 -46 ${8 + w * 4} -60 ${7 + w * 7}`, DB, 4) }); at(g, -86, -18 + w * 13, -.9 + w * .2, q => piece(q, 'M-9 5 L-4 -6 L-7 -14 L0 -10 L4 -20 L7 -7 L10 3 Z', DRD, { ow: 3.2, dx: 1.6, dy: 1.4 })); for (const [x, y] of [[-26, -10], [-37, -6], [-48, -1], [-59, -2], [-70, -6]]) spike(g, x, y + w * (-x - 18) * .12, -.5, 9, 3, DRD); }, 6);
        for (const [x, k, q] of [[11, .24, 3], [-6, 0, 0]]) { limb2(g, x, 7, x + 8, 17, x + q, 26 + w * 2, 10, dark(DR, k), { shape: [1.7, 1.4, .9, .9, .7] }); R.talon(g, x + q, 27 + w * 2, .1, 6.2, dark(DR, k), '#d8cba4'); }
        part(g, F.drake, 'body', { fx: p.fx }, (g, p) => { piece(g, `M-28 -1 C-29 -18 -10 -24 7 -23 C21 -23 28 -32 ${33 + p.fx * 4} -44 L${50 + p.fx * 5} -35 C44 -16 35 6 18 15 C3 22 -26 19 -28 -1 Z`, DR, { dx: 5, dy: 6, in: q => { fill(q, 'M-18 11 C-2 17 15 11 26 -4 C32 -13 38 -24 43 -37 L54 -30 C48 -8 34 10 18 17 C4 22 -12 21 -18 11 Z', DB); for (const d of ['M-8 13 L-10 20', 'M2 14 L2 21', 'M11 11 L14 18', 'M20 4 L26 10', 'M28 -6 L36 -1', 'M34 -16 L42 -12', 'M39 -26 L47 -23']) line(q, d, dark(DB, .5), 1.8); for (const [x, y] of [[-20, -8], [-10, -14], [0, -8], [10, -15], [-14, 1], [-4, 3], [22, -22]]) line(q, `M${x} ${y} q4 4 8 0`, dark(DR, .45), 1.6); } });
        for (const [x, y, r] of [[-19, -17, -.6], [-8, -22, -.3], [5, -23, 0], [17, -25, .4], [26, -34, .7]]) spike(g, x, y, r - .4, 13, 4.4, DRD); });
        at(g, 44 + p.fx * 5, -42 + p.fx * 2, p.tilt * .5 - Math.max(.12, p.open) * .12, q => part(q, F.drake, 'head', p, (q, p) => { const m = Math.max(.12, p.open);
          for (const [s, k] of [[6, .2], [0, 0]]) piece(q, `M${-3 + s} ${-9 - s * .3} C${-12 + s} -13 ${-22 + s} ${-20 - s} ${-30 + s} ${-33 - s} C${-31 + s} -18 ${-22 + s} -5 ${-7 + s} -2 Z`, dark('#c9b98f', k), { ow: 3.2, dx: 1.6, dy: 1.6, in: z => line(z, `M${-12 + s} -14 L${-12 + s} -7 M${-19 + s} -20 L${-20 + s} -12`, '#7a6a4a', 1.3) }); for (const [x, y, r] of [[-12, 2, -1.7], [-10, 8, -2.1]]) spike(q, x, y, r, 12, 3, DRD);
          at(q, -4, 4, m * .5, z => { piece(z, 'M-4 -3 L30 0 L35 3 C26 10 8 12 -5 7 Z', dark(DR, .16), { ow: 3.4, dx: 2, dy: 1.8 }); if (m > .2) fill(z, 'M4 0 L31 1 L26 3 L8 4 Z', '#ff7a1f', true); for (const x of [10, 16, 22, 28, 32]) fill(z, `M${x - 1.8} 1.6 L${x + .4} ${-4.6 - odd(x) * 2.6} L${x + 1.8} 1.6 Z`, '#e8dcbb', true); });
          piece(q, 'M-14 -3 C-15 -14 -4 -19 8 -17 C18 -15 25 -11 33 -10 L41 -7 L41 0 L36 5 L18 4 C10 7 0 10 -6 8 C-12 6 -14 2 -14 -3 Z', DR, { dx: 3.4, dy: 3.6, in: z => line(z, 'M18 -14 L22 -9 M24 -12 L28 -7 M2 -2 q4 4 8 1 M-6 0 q3 4 7 2', dark(DR, .5), 1.4) }); for (const x of [16, 21.6, 27, 32.4, 37]) fill(q, `M${x - 1.8} 3 L${x} ${8.6 + odd(x + 1) * 4} L${x + 1.8} 2.8 Z`, '#e8dcbb', true); spike(q, 34, -9, .3, 9, 3, DRD); fill(q, oval(37, -4, 1.9, 1.3), INKY, true); piece(q, 'M-6 -13 C2 -19 12 -15 20 -8.6 L17.4 -6.6 C10 -10.4 3 -11.4 -4 -9 Z', DRD, { ow: 2.6, dx: 1.2, dy: 1.4 });
          glare(q, p, { x: 9.4, y: -5.6, gap: 5.6, w: 4.6, h: 3, slant: 1.5, col: '#ffc02a', far: .54, slit: true });
        }));
        g.scale(1 / p.sx, 1 / p.sy); dragonWing(g, 1, p.flap, DRD, DW, { x: 2, y: -11, L: 70, tip: p.tip });
      });
    }, glow: (c, p) => {
      if (p.ko) return; at(c, p.x || 0, -42 + p.y, p.lean * .5 + p.tilt * .7, g => {
        const h = .35 + sin(p.k * TAU) * .1 + p.open * .5; for (const d of ['M-8 13 L-10 18', 'M2 14 L2 19', 'M11 11 L14 16', 'M20 4 L25 9', 'M28 -6 L34 -2', 'M34 -16 L41 -13']) line(g, d, `rgba(255,140,40,${Math.min(1, h)})`, 1.5, 'round', true); halo(g, 22, -4, 26, '#ff7a1f', h * .5); at(g, 44 + p.fx * 5, -42 + p.fx * 2, p.tilt * .5 - p.open * .12, q => { halo(q, 6, -5, 10, '#ffc02a', .5); if (p.open > .2) { halo(q, 26, 6, 20 * p.open, '#ff8a24', p.open * .8); } if (p.fx > .1) { at(q, 40, 6, PI / 2 + .3, z => flame(z, 0, 0, 34 * p.fx, p.k * 3)); halo(q, 54, 10, 34 * p.fx, '#ffb347', p.fx * .9); } });
      });
    }
  });

  LS.deepKit = { BN, BND, GHOST, deadFace, deadGaze, ribcage, boneFoot, SKEL, spider, spiderHead, eyeshine, bristle, rune, RUNE, heap };
})();
