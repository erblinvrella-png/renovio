/* What lives under the kingdom: bones, spiders, mushrooms, stone, and a dragon that has only just hatched. */
(function () {
  'use strict';
  const { TAU, lerp, clamp, ease } = LS.util, A = LS.paint, R = LS.rig, K = LS.foeKit, H = LS.heroKit, F = LS.foeArt, { INK, piece, fill, line, disc, dot, slab, tube, rod, oval, box, dark, light, at, halo, alpha } = A, { person, beast, flyer, eyes, seg, FRAMES } = R, { tooth, wing, STEEL, WOOD, GOLD, RED } = K, { lock, cape, chain } = H, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const BONE = '#efe5c8', RUST = '#a8734e', GHOST = '#7dffb0';

  /* ================ Bones ================ */
  const sockets = (c, p, col = '#ff6a3a', o = {}) => { const y = o.y ?? -5; for (const [x, r] of [[1.4, 5], [12.4, 4.5]]) { fill(c, oval(x, y, r, r * 1.08), INK); if (!p.ko) { dot(c, x + 1, y + .3, 2.1, col); dot(c, x + .5, y - .3, .9, '#fff6d8'); } } };
  function skull(c, p, o = {}) {
    const s = o.skin || BONE, m = p.open, j = 11 + m * 5;
    piece(c, `M-4 7 L15 7 L14 ${j + 4} C11 ${j + 7} 1 ${j + 7} -3 ${j + 3} Z`, dark(s, .08), { ow: 3, dx: 2, dy: 2 }); for (const x of [1.5, 5.6, 9.8]) line(c, `M${x} ${j - .4} L${x} ${j + 2.6}`, INK, 1.3);
    piece(c, 'M-16 -5 C-17 -17 -8 -21 2 -21 C13 -21 20 -15 19 -5 C19 1 17 4 15 6 L15 10 L-4 10 L-5 6 C-11 5 -15 1 -16 -5 Z', s, { dx: 4, dy: 3.4 }); line(c, 'M-10 -14 L-6 -10 L-8 -6', dark(s, .4), 1.6);
    sockets(c, p, o.eye); fill(c, 'M7 1 L5 5 L9.4 5 Z', INK); for (const x of [-.6, 3.4, 7.4, 11.4]) line(c, `M${x} 6.4 L${x} 10`, INK, 1.4); if (o.hat) o.hat(c, p);
  }
  const ribs = (c, p, o = {}) => {
    piece(c, 'M-11 -52 C-15 -42 -12 -31 0 -28 C12 -31 15 -42 11 -52 Z', '#3a2a20', { ow: 3, s: 0, l: 0 }); tube(c, 'M0 -52 L0 -22', BONE, 4, { ow: 3 });
    for (const [y, w] of [[-47, 12], [-40.4, 11.6], [-34, 9.6]]) tube(c, `M${-w} ${y - 2} C${-w - .6} ${y + 5} ${w + .6} ${y + 5} ${w} ${y - 2}`, BONE, 3.2, { ow: 2.6 });
    piece(c, 'M-10 -27 C-12 -19 -5 -16 0 -19 C5 -16 12 -19 10 -27 C5 -23 -5 -23 -10 -27 Z', BONE, { ow: 3, dx: 2, dy: 2 }); const w = p.sway * 2.4; if (o.rag) piece(c, `M-11 -23 L12 -23 L${11 + w} -9 L${6 + w} -13 L${1 + w} -5 L${-4 + w} -12 L${-10 + w} -8 Z`, o.rag, { ow: 3, dx: 2, dy: 2 }); tube(c, 'M-11 -23 L12 -23', '#5a3318', 4, { ow: 2.8 }); if (o.rag) slab(c, -1.6, -26, 6, 6, RUST, 1.4, { ow: 2.2, dx: 1, dy: 1 });
  };
  const boneFoot = (g, b, far) => piece(g, 'M-4.4 -4 C1 -6.4 9 -4 10.4 .6 C10.6 3.4 8 4.4 6 4 L-4 4.4 Z', far ? dark(BONE, .14) : BONE, { ow: 3, dx: 1.6, dy: 1.4 });
  const SKEL = { hip: 23, sh: 50, sw: 11, al: [12, 12], aw: 4.8, lw: 5, gap: 6, hx: 3, hh: 67, hand: 4, skin: BONE, pants: BONE, boot: BONE, foot: boneFoot, knee: BONE, ll: [13, 12.6] };
  const scarf = (c, p, col) => { lock(c, p, -7, -53, 26, 5, col, { a: -1, curl: .3, fork: true }); piece(c, 'M-10 -56 C-4 -51 7 -51 12 -56 C14 -51 11 -47 1 -46.4 C-9 -47 -12 -51 -10 -56 Z', col, { ow: 3, dx: 2, dy: 2 }); };
  const pot = (g, col = '#8f7a66') => { piece(g, 'M-19 -8 C-19 -23 -8 -28 2 -28 C13 -28 21 -22 21 -9 Z', col, { dx: 4.4, dy: 3, in: q => { line(q, 'M-12 -18 L-6 -14 L-9 -10', dark(col, .4), 1.8); fill(q, oval(9, -21, 4, 2.4, .5), alpha(RUST, .8)); } }); piece(g, 'M-24 -7 C-12 -12 12 -12 26 -8 L26 -4 C12 -8 -12 -7 -24 -3 Z', col, { ow: 3, dx: 1, dy: 2 }); };
  const badSword = c => { rod(c, 0, 9, 0, -5, '#5a3318', 4); slab(c, -8, -9, 16, 4.6, RUST, 1.6, { ow: 2.8, dx: 1, dy: 1.4 }); piece(c, 'M-4 -9 L-4.4 -36 L1 -44 L5 -36 L4.6 -28 L2 -25 L4.8 -22 L4.4 -9 Z', '#b9bdb6', { ow: 3.4, dx: 2.6, dy: 1, in: g => { fill(g, oval(-1, -18, 3, 5), alpha(RUST, .55)); fill(g, oval(2, -33, 2.4, 4), alpha(RUST, .5)); } }); };
  const badShield = c => { piece(c, 'M-15 -6 C-13 -14 -4 -17 4 -15 L6 -9 L12 -11 C17 -4 16 6 9 12 C1 17 -10 14 -14 6 Z', '#9a6a3c', { ow: 3.6, dx: 3.4, dy: 3.4, in: g => line(g, 'M-6 -17 L-5 16 M3 -17 L4 16', dark('#9a6a3c', .45), 1.7) }); disc(c, 0, 0, 4.6, 4.6, RUST, { ow: 2.8, dx: 1.6, dy: 1.6 }); rod(c, 6, -15, 12, -22, '#d9c9a0', 1.8, { ow: 2.4 }); };
  /* A heap of bones that pulls itself together again: k 0 heap, 1 on its feet */
  const heap = (c, k, head) => {
    const r = Math.max(0, sin(k * 46)) * (k > .25 ? 1.6 : 0), up = seg(k, .3, .62); for (const [x, y, a, l] of [[-17, -3, .2, 22], [12, -4, -.3, 20], [-4, -8, .9, 18], [6, -2, .05, 24], [-10, -10, -.6, 16]]) at(c, x, y - r, a, g => { rod(g, -l / 2, 0, l / 2, 0, BONE, 3.8, { ow: 3 }); for (const s of [-1, 1]) for (const q of [-1.8, 1.8]) disc(g, s * l / 2, q, 2.4, 2.4, BONE, { ow: 2.6, s: 0 }); });
    tube(c, 'M-12 -8 C-10 -17 4 -17 7 -8', BONE, 3.2, { ow: 2.8 }); at(c, 2 + up * 2, -15 - up * 16 - r * 1.4, .35 * (1 - up) + r * .05, g => head(g));
  };
  const rises = (art, head) => {
    const draw = art.draw, over = art.over, pose = (a, k) => a === 'pile' ? { anim: 'pile', k } : R.pose(a, k, art);
    return Object.assign(art, { frames: { ...FRAMES, pile: 20 }, pose, draw(c, p) { if (p.anim !== 'pile') return draw(c, p); if (p.k < .62) return heap(c, p.k, head); const q = seg(p.k, .62, .95), s = lerp(.3, 1, ease.back(q)); c.save(); c.scale(lerp(1.25, 1, q), s); draw(c, R.pose('idle', 0, art)); c.restore(); }, over(c, p) { if (p.anim !== 'pile') over(c, p); } });
  };
  F.skeleton = rises(person({
    ...SKEL, box: { x: -62, y: -116, w: 142, h: 130 }, kind: 'swing', step: 29, stride: 14, lift: 9, bounce: 5, swag: 1.4, sweep: 30, rest: { an: [.7, .8, 2.1], af: [.55, .95, PI], lean: .04 },
    torso: (c, p) => ribs(c, p, { rag: '#6d3a34' }), front: (c, p) => scarf(c, p, '#a8362c'), face: (c, p) => skull(c, p, { hat: g => pot(g) }), item: badSword, offFront: true, off: c => at(c, 3, 0, 0, badShield)
  }), g => skull(g, { open: .3 }, { hat: q => pot(q) }));

  const HOOD = '#4c6b5a';
  F.bonearcher = rises(person({
    ...SKEL, box: { x: -62, y: -118, w: 142, h: 132 }, kind: 'bow', step: 28, stride: 12, lift: 8, bounce: 4, swag: 1.2, rest: { an: [.2, .9, 2.4], af: [.55, .85, 2.1] },
    back: (c, p) => { cape(c, p, HOOD, { x: -4, y: -54, len: 40, w0: 8, w1: 13, back: 9, fly: 12, hem: 'rag', amp: 4 }); at(c, -11, -44, -.42, g => { for (const [x, y] of [[-3, -22], [1, -25], [5, -21]]) { rod(g, x, -8, x, y + 4, '#d9c9a0', 1.8, { ow: 2.4 }); piece(g, `M${x - 3} ${y + 5} L${x} ${y - 2} L${x + 3} ${y + 5} Z`, '#e7ddc4', { ow: 2, s: 0, l: 0 }); } piece(g, 'M-6.4 -12 L7.4 -12 L5.4 16 L-4.4 16 Z', '#6b4426', { ow: 3.4, dx: 2.6, dy: 1.6 }); }); },
    torso: (c, p) => ribs(c, p, { rag: HOOD }), face: (c, p) => skull(c, p, { eye: '#7dffb0', hat: g => { piece(g, 'M-19 13 C-26 -4 -20 -23 -2 -28 C2 -33 9 -34 11 -31 C9 -28 11 -26 13 -24 C21 -18 24 -8 21 1 C19 -9 13 -15 4 -16 C-7 -16 -12 -8 -10 2 C-9 8 -12 13 -19 13 Z', HOOD, { dx: 4, dy: 4 }); line(g, 'M-14 2 C-16 -9 -8 -19 3 -20', dark(HOOD, .35), 1.8); } }), front: (c, p) => piece(c, 'M-12 -56 C-4 -50 8 -50 13 -56 C16 -50 12 -45 1 -44 C-11 -45 -15 -50 -12 -56 Z', HOOD, { ow: 3, dx: 2, dy: 2 }), off: (c, p) => LS.troopKit.bow(c, p, '#e2d6b4', .96)
  }), g => skull(g, { open: .3 }, { eye: '#7dffb0' }));

  /* ---- Ghoul: runs like a dog, eats like one too ---- */
  const GH = '#9db3a2';
  F.ghoul = beast({
    box: { x: -64, y: -94, w: 146, h: 106 }, step: 44, stride: 20, lift: 11, bounce: 7, hip: 24, len: 17, lw: 6.4, leg: GH, pads: dark(GH, .12), tailAt: [-20, -30], headAt: [25, -44],
    hoof: (g, far) => { const q = far ? dark(GH, .26) : dark(GH, .1); piece(g, 'M-4.6 -4 C0 -6.4 6.6 -4.4 7.6 0 L7 4 L-4.6 4 Z', q, { ow: 3.2, dx: 1.4, dy: 1.2 }); for (const x of [1, 5, 9]) piece(g, `M${x - 2} .6 L${x + 3.6} 4.6 L${x - 2} 4.6 Z`, '#3c332c', { ow: 1.6, s: 0, l: 0 }); },
    tailD: (c, p) => { const w = (p.tail || 0) * 8; piece(c, `M10 -6 C0 -8 -9 ${-2 + w} -15 ${8 + w} L-10 ${7 + w} L-10 ${15 + w} L-4 ${10 + w} L0 ${17 + w} L5 9 L10 13 Z`, '#7a4b34', { ow: 3.2, dx: 2, dy: 2 }); },
    body(c) {
      piece(c, 'M-26 -26 C-30 -44 -16 -55 2 -54 C20 -54 32 -46 30 -34 C26 -22 12 -24 0 -20 C-10 -16 -24 -17 -26 -26 Z', GH, { dx: 5, dy: 5 }); for (const [x, y] of [[-19, -46], [-11, -52], [-2, -55], [8, -55], [17, -52]]) disc(c, x, y, 3.2, 2.6, light(GH, .2), { ow: 2.6, dx: 1, dy: 1 });
      line(c, 'M2 -46 C6 -38 7 -32 5 -25 M10 -46 C14 -38 15 -33 13 -27 M18 -44 C21 -38 21 -34 20 -30', dark(GH, .4), 2.2); piece(c, 'M-28 -30 C-24 -40 -12 -40 -6 -34 L-8 -18 L-13 -22 L-17 -14 L-22 -20 L-27 -17 Z', '#8a563a', { ow: 3.2, dx: 3, dy: 2 }); line(c, 'M-27 -31 C-20 -36 -12 -36 -6 -32', '#d9b46a', 2.4);
    },
    head(c, p) {
      const m = Math.max(p.open, .16), s = '#b9cbb4'; for (const [x, a, l] of [[-9, -1.2, 20], [-4, -.9, 24], [1, -.7, 18]]) line(c, `M${x} -15 q${-8 + sin(p.k * TAU + x) * 2} -2 ${-l * .7} ${l * .34 + sin(p.k * TAU + x) * 3}`, '#4b4038', 2.4);
      piece(c, 'M-10 -4 C-19 -13 -27 -17 -32 -16 C-29 -6 -21 3 -11 5 Z', dark(s, .12), { ow: 3.4, dx: 2, dy: 2 }); piece(c, `M0 8 C7 ${15 + m * 9} 19 ${16 + m * 11} 26 ${10 + m * 11} L26 5 L4 2 Z`, dark(s, .14), { ow: 3.4, dx: 1.6, dy: 1.6 }); if (m > .2) fill(c, `M7 8 L23 ${9 + m * 7} L24 5 Z`, '#6b1420'); for (const x of [10, 17, 23]) tooth(c, x, 11 + m * 9, .9);
      piece(c, 'M-15 -4 C-15 -17 -5 -22 6 -21 C18 -20 26 -13 27 -4 C28 3 26 8 21 9 C12 10 4 10 -4 9 C-11 7 -15 2 -15 -4 Z', s, { dx: 4, dy: 4 }); for (const x of [6, 12, 18, 24]) tooth(c, x, 8, .95, -1);
      for (const [x, r] of [[6, 5.6], [18, 5]]) { fill(c, oval(x, -5, r, r * .92), '#2a1c1a'); if (p.ko) line(c, `M${x - 2.6} -7.6 l5 5 M${x + 2.4} -7.6 l-5 5`, '#c8ff6a', 2); else { dot(c, x + 1.2, -4.6, 2.3, '#c8ff6a'); dot(c, x + .8, -5.2, .9, '#fff'); } } line(c, 'M-2 -13 L11 -9.4 M24 -11 L15 -9', dark(s, .5), 2.8); fill(c, 'M13 -1 L11 2.6 M13 -1 L15.4 2.6', INK); line(c, 'M12 1.6 L12.6 3 M15 1.4 L15 2.8', INK, 1.8);
      if (m > .3) piece(c, `M14 10 C18 ${13 + m * 6} 25 ${12 + m * 10} 27 ${18 + m * 9} C22 ${21 + m * 9} 15 ${18 + m * 5} 11 11 Z`, '#c8546a', { ow: 2.4, dx: 1, dy: 1 });
    }
  });

  /* ---- Necromancer: candles on his head, so he can read in the dark ---- */
  const NR = '#33463f', NT = '#c9b26a';
  F.necro = person({
    box: { x: -70, y: -146, w: 168, h: 160 }, kind: 'castF', special: 'castF', step: 25, stride: 10, lift: 5, bounce: 3, hip: 21, sh: 50, sw: 12, al: [13, 12], aw: 9.6, lw: 8, gap: 6, hx: 4, hh: 69, hand: 4.8, rest: { an: [.6, 1.1, 1.6], af: [.95, .6, 3.02], lean: .04 }, armF: .1, skin: '#cfd8bd', sleeve: NR, fore: '#24332e', pants: '#24332e', boot: '#1c2622',
    back: (c, p) => { cape(c, p, '#24332e', { x: -4, y: -58, len: 52, w0: 10, w1: 18, back: 10, fly: 13, hem: 'rag', amp: 5, lining: '#4c8a5a' }); piece(c, 'M-18 -50 C-24 -66 -20 -78 -12 -84 L-6 -70 L12 -70 L18 -84 C24 -76 24 -62 18 -50 Z', '#4c8a5a', { ow: 3.6, dx: 3, dy: 2 }); },
    torso: (c, p) => { const w = p.sway * 3; piece(c, `M-12 -55 C-19 -38 -20 -18 ${-20 + w} -1 L${-13 + w} -6 L${-6 + w} 1 L${1 + w} -5 L${8 + w} 1 L${14 + w} -5 L${20 + w} -1 C20 -20 18 -40 12 -55 Z`, NR, { dx: 5.4, dy: 3 }); piece(c, `M-4 -54 L9 -54 L${11 + w * .6} -9 L${5 + w * .6} -5 L${-4 + w * .6} -9 Z`, '#1d2a26', { ow: 2.8, dx: 2, dy: 1 }); for (const y of [-44, -36, -28]) tube(c, `M-7 ${y} C-3 ${y + 5} 7 ${y + 5} 11 ${y}`, BONE, 2.6, { ow: 2.2 }); tube(c, 'M-15 -24 L15 -23', NT, 3.4, { ow: 3 }); at(c, -15, -16, .15 + p.sway * .06, g => { line(g, 'M2 -8 L1 0', INK, 3); slab(g, -7, -1, 14, 17, '#7a2f3a', 2, { ow: 3, dx: 2.4, dy: 2 }); disc(g, 0, 7, 3.4, 3.8, NT, { ow: 2, dx: 1, dy: 1 }); slab(g, 5, 0, 3, 15, '#f3e6c4', 1, { ow: 0, s: 0, l: 0 }); }); },
    face: (c, p) => {
      piece(c, 'M-18 13 C-24 -5 -18 -23 0 -26 C16 -27 24 -14 21 6 L20 13 C10 19 -9 19 -18 13 Z', NR, { dx: 4, dy: 4 }); c.save(); c.translate(1, 0); c.scale(.92, .92); skull(c, { ...p, open: p.open * .7 }, { eye: GHOST, skin: '#f4ecd4' }); c.restore();
      line(c, 'M4.6 -20 L4.6 -8', '#4c8a5a', 2.4); tube(c, 'M-18 -14 C-8 -22 14 -22 22 -14', NT, 4.6, { ow: 3.4 }); for (const [x, y, h] of [[-13, -18, 9], [-3, -21, 12], [8, -21, 10], [17, -18, 8]]) { slab(c, x - 3, y - h, 6, h + 2, '#f6ecd0', 1.4, { ow: 2.6, dx: 1.6, dy: 0 }); line(c, `M${x - 1.6} ${y - h + 1} l0 4`, '#fffaf0', 1.8); const f = sin(p.k * TAU * 2 + x) * 1.2; piece(c, `M${x - 2.6} ${y - h - 1} C${x - 3.4} ${y - h - 6} ${x + f} ${y - h - 8} ${x + f * 1.4} ${y - h - 11} C${x + 3} ${y - h - 6} ${x + 3} ${y - h - 3} ${x + 2.4} ${y - h - 1} Z`, '#8dffb8', { ow: 1.8, s: 0, l: .6, w: 1.4 }); }
    },
    off: (c, p) => { rod(c, 0, 26, 0, -22, '#3c3a30', 4); for (let i = 0; i < 6; i++) disc(c, 0, 14 - i * 6.4, 4.4, 2.6, BONE, { ow: 2.6, dx: 1, dy: 1, w: 1 }); piece(c, 'M-5 -22 C-15 -26 -15 -40 -6 -46 C-10 -36 -6 -30 0 -28 C6 -30 10 -36 6 -46 C15 -40 15 -26 5 -22 Z', BONE, { ow: 3.4, dx: 2, dy: 2 }); piece(c, 'M-5 -36 L0 -47 L5 -36 L0 -27 Z', GHOST, { ow: 2.8, dx: 2, dy: 2, l: .8 }); },
    glow: (c, p, n, f) => { const x = f[4] + sin(f[6]) * 36, y = f[5] + cos(f[6]) * 36; halo(c, x, y, 17 + p.fx * 26, GHOST, .6 + p.fx * .35); halo(c, 6, -94, 24, '#8dffb8', .34); }
  });

  /* ================ Spiders: eight legs, each on its own beat ================ */
  function spider(S) {
    const hips = S.hips || [[12, -21], [6, -20], [-1, -20], [-7, -21]], mid0 = S.pivot || 20, [rx, ry] = S.rearAt || [40, -58], feet = S.feet || [[42, 1], [23, 4], [-11, 4], [-36, 1]], lw = S.lw || 5.4, kn = S.knee || 25, col = S.leg, band = S.band;
    const pose = (anim, k) => { const p = { anim, k, ko: anim === 'hurt', open: .1, rear: 0, x: 0, y: 0, tilt: 0, fx: 0, s: sin(k * TAU), blink: false }; if (anim === 'walk') { p.y = -Math.abs(sin(k * TAU)) * 3 + 1.5; p.tilt = sin(k * TAU * 2) * .04; } else if (anim === 'idle') { p.y = p.s * 1.2; p.blink = false; } else if (anim === 'attack') { const w = seg(k, .05, .3) * (1 - seg(k, .36, .46)), hit = seg(k, .34, .46) * (1 - seg(k, .58, .95)); p.rear = w; p.x = hit * 13 - w * 7; p.y = -w * 5 + hit * 3; p.tilt = -w * .32 + hit * .22; p.open = Math.max(.1, w, hit); p.fx = hit; } else if (anim === 'special') { const w = seg(k, .06, .34) * (1 - seg(k, .7, 1)); p.rear = w; p.y = -w * 7 + (w > .9 ? sin(k * TAU * 9) * 1.2 : 0); p.tilt = -w * .4; p.open = w; p.fx = w; } else if (p.ko) { p.y = 3; p.tilt = -.24; p.open = .7; } return p; };
    const leg = (c, p, i, far) => {
      const [hx, hy] = hips[i], [fx, fy] = feet[i], st = p.anim === 'walk' ? R.step(p.k + (i % 2 ? .5 : 0) + (far ? .5 : 0) + i * .07, S.stride || 10, S.lift || 9) : [0, 0, 0]; let tx = fx * (far ? .9 : 1) + (far ? 5 : 0) + st[0], ty = fy + st[1] - (far ? 8 : 0);
      if (i === 0 && p.rear) { tx = lerp(tx, rx - (far ? 9 : 0), p.rear); ty = lerp(ty, ry - (far ? 7 : 0) + sin(p.k * TAU * 5 + (far ? 1 : 0)) * 4, p.rear); } if (p.ko) { tx = hx + (fx - hx) * .42; ty = -9 - i * 2; }
      const x0 = hx + p.x, y0 = hy + p.y - (far ? 4 : 0), dir = fx > hx ? 1 : -1, kx = lerp(x0, tx, .56) + dir * 3, ky = Math.min(y0, ty) - kn * (i === 1 || i === 2 ? 1.1 : .92) * (i === 0 ? 1 - p.rear * .75 : 1), q = far ? dark(col, .2) : col, w = lw;
      tube(c, `M${x0} ${y0} Q${lerp(x0, kx, .4)} ${ky + 3} ${kx} ${ky}`, q, w, { ow: 3.8 }); const dx = tx - kx, dy = ty - ky, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, bx = (kx + tx) / 2 + dir * 5, by = (ky + ty) / 2 - 2, e = .9; piece(c, `M${kx + nx * w * .62} ${ky + ny * w * .62} Q${bx + nx * w * .5} ${by + ny * w * .5} ${tx + nx * e} ${ty + ny * e} L${tx - nx * e} ${ty - ny * e} Q${bx - nx * w * .5} ${by - ny * w * .5} ${kx - nx * w * .62} ${ky - ny * w * .62} Z`, q, { ow: 3.6, dx: 1.6, dy: 1 });
      disc(c, kx, ky, w * .68, w * .66, band ? far ? dark(band, .2) : band : q, { ow: 3, dx: 1.2, dy: 1.2 }); if (band) line(c, `M${lerp(kx, bx, .62) + nx * 2} ${lerp(ky, by, .62) + ny * 2} L${lerp(kx, bx, .62) - nx * 2} ${lerp(ky, by, .62) - ny * 2}`, far ? dark(band, .2) : band, 3.4, 'butt'); if (S.claw) dot(c, tx, ty, 2, S.claw);
    };
    return { ...S, frames: { ...FRAMES, walk: 16 }, pose, draw(c, p) { for (const i of [3, 2, 1, 0]) leg(c, p, i, true); const mid = fn => { c.save(); c.translate(p.x, p.y - mid0); c.rotate(p.tilt); c.translate(0, mid0); fn(c, p); c.restore(); }; mid(S.belly); for (const i of [3, 2, 1, 0]) leg(c, p, i, false); mid(S.head); if (S.top) mid(S.top); }, over(c, p) { if (S.glow) { c.save(); c.translate(p.x, p.y - mid0); c.rotate(p.tilt); c.translate(0, mid0); S.glow(c, p); c.restore(); } } };
  }
  /* The front half: chest, a cluster of eyes, two fangs */
  const spiderHead = (c, p, col, o = {}) => {
    const x = o.x ?? 13, y = o.y ?? -24, r = o.r ?? 13, m = p.open; for (const [q, far] of [[6, 1], [-1, 0]]) piece(c, `M${x + q} ${y + 6} C${x + q + 9} ${y + 6} ${x + q + 13 + m * 3} ${y + 11} ${x + q + 9 + m * 6} ${y + 20 - m * 3} C${x + q + 7 + m * 3} ${y + 15} ${x + q + 4} ${y + 13} ${x + q - 2} ${y + 12} Z`, far ? dark(o.fang || '#3a2420', .2) : o.fang || '#3a2420', { ow: 3, dx: 1.4, dy: 1.4, l: .5 });
    piece(c, `M${x - r * 1.15} ${y + 1} C${x - r * 1.2} ${y - r * .95} ${x - r * .3} ${y - r * 1.1} ${x + r * .3} ${y - r} C${x + r * 1.15} ${y - r * .86} ${x + r * 1.3} ${y + r * .2} ${x + r * .9} ${y + r * .72} C${x + r * .2} ${y + r * 1.1} ${x - r * .9} ${y + r * .95} ${x - r * 1.15} ${y + 1} Z`, col, { dx: 4, dy: 4 }); if (o.fur) line(c, `M${x - r * .9} ${y - r * .7} l-3 -5 M${x - r * .4} ${y - r * .98} l-2 -6 M${x + r * .15} ${y - r} l0 -6`, dark(col, .3), 2.2);
    const E = o.eyes || [[3, -2, 4.6], [11.4, -1.6, 4], [-2.4, -7.6, 2.3], [4.4, -9.4, 2.6], [11, -8.4, 2.3], [15.6, -5, 1.8]], w = o.eye || '#ff4a3a'; for (const [ex, ey, er] of E) { if (p.ko) { line(c, `M${x + ex - er * .6} ${y + ey - er * .6} l${er * 1.2} ${er * 1.2} m0 ${-er * 1.2} l${-er * 1.2} ${er * 1.2}`, INK, 1.8); continue; } dot(c, x + ex, y + ey, er + 1.3, INK); dot(c, x + ex, y + ey, er, w); dot(c, x + ex + er * .3, y + ey + er * .1, er * .42, INK); dot(c, x + ex - er * .3, y + ey - er * .35, er * .3, '#fff'); }
    if (o.brow !== 0) line(c, `M${x - 3} ${y - 6.6} L${x + 7} ${y - 4.4} M${x + 16.6} ${y - 6} L${x + 9.4} ${y - 4.2}`, INK, 2.6);
  };
  const SP = '#5f4d78', SPB = '#f0953c';
  F.spider = spider({
    box: { x: -66, y: -92, w: 142, h: 104 }, unit: .5, step: 38, stride: 11, leg: SP, band: SPB,
    belly: (c, p) => { piece(c, 'M-8 -21 C-6 -37 -20 -48 -34 -45 C-48 -42 -53 -28 -46 -18 C-38 -8 -14 -8 -8 -21 Z', SP, { dx: 5, dy: 5, in: g => { fill(g, 'M-14 -30 L-22 -41 L-27 -31 L-34 -42 L-38 -30 L-45 -36 L-42 -24 L-34 -28 L-28 -20 L-22 -27 Z', SPB); } }); line(c, 'M-46 -38 l-5 -4 M-38 -45 l-2 -6 M-28 -46 l1 -6 M-50 -28 l-6 -1 M-47 -17 l-5 3', dark(SP, .3), 2.4); },
    head: (c, p) => spiderHead(c, p, SP, { fur: true, eye: '#ffd83a' })
  });
  const TINY = '#8d5a9c'; F.spiderling = spider({
    box: { x: -60, y: -84, w: 130, h: 96 }, unit: .3, step: 26, stride: 12, lift: 11, lw: 6.4, knee: 22, leg: TINY, belly: c => { piece(c, 'M-6 -20 C-4 -35 -17 -43 -29 -40 C-41 -37 -44 -25 -38 -16 C-31 -8 -11 -8 -6 -20 Z', TINY, { dx: 5, dy: 5 }); for (const [x, y] of [[-20, -31], [-31, -28], [-24, -20]]) dot(c, x, y, 3.4, '#f3d06a'); }, head: (c, p) => spiderHead(c, p, TINY, { r: 15, eyes: [[1, -1, 6.4], [13, -.6, 5.6]], eye: '#fff6c4', brow: 0 })
  });
  const BR = '#9a4a56'; F.brood = spider({
    box: { x: -84, y: -112, w: 170, h: 126 }, unit: .62, step: 40, stride: 10, lw: 6.6, knee: 28, feet: [[46, 1], [26, 4], [-14, 4], [-44, 1]], leg: '#7a3a4a', band: '#f0c06a',
    belly: (c, p) => {
      const b = 1 + sin(p.k * TAU) * .03; piece(c, `M-6 -22 C-2 -46 -20 -66 -44 -62 C-68 -58 -76 -34 -64 -18 C-52 -4 -14 -4 -6 -22 Z`, BR, { dx: 7, dy: 7, in: g => { for (const [x, y, r] of [[-22, -14, 6], [-40, -11, 7], [-56, -20, 5]]) fill(g, oval(x, y, r, r * .7), light(BR, .25)); } });
      for (const [x, y, r] of [[-52, -52, 9], [-37, -61, 10.5], [-21, -52, 9.4], [-60, -37, 8], [-43, -45, 10], [-28, -38, 8.6]]) { disc(c, x, y, r * b, r * b, '#f3e3b0', { ow: 3, dx: 2.6, dy: 2.6, s: .2, in: g => { const q = g.createRadialGradient(x - r * .3, y - r * .3, 1, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.7)'); q.addColorStop(.6, 'rgba(255,214,120,.1)'); q.addColorStop(1, 'rgba(200,110,60,.35)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } }); fill(c, oval(x + 1.4, y + 1.6 + sin(p.k * TAU + x) * .8, r * .4, r * .34), 'rgba(110,50,70,.6)'); }
      line(c, 'M-60 -44 C-46 -38 -34 -46 -20 -44 M-46 -56 C-42 -48 -42 -40 -48 -34', 'rgba(255,250,235,.75)', 1.6);
    },
    head: (c, p) => spiderHead(c, p, BR, { x: 14, y: -25, r: 15, fur: true, eye: '#ff5a4a' })
  });

  /* ================ Mushrooms and moths ================ */
  const CAP = '#8a55d6', STEM = '#f3e6cc', SPOT = '#7df0ff';
  F.sporeling = person({
    box: { x: -48, y: -92, w: 98, h: 104 }, kind: 'claw', step: 22, stride: 10, lift: 8, bounce: 6, swag: 1.6, hip: 9, sh: 25, sw: 10, al: [8, 8], aw: 6, lw: 7.4, gap: 6, hx: 2, hh: 34, hand: 4.4, armN: .6, rest: { an: [.6, .8, 2], af: [.5, .8, 1.4], lean: .04 }, skin: STEM, pants: STEM, boot: '#d9c49c', bare: true,
    torso: (c, p) => { piece(c, 'M-11 -34 C-14 -22 -16 -12 -12 -6 C-6 -2 8 -2 13 -6 C17 -12 15 -24 12 -34 Z', STEM, { dx: 4, dy: 3 }); piece(c, `M-13 -13 C-6 -8 8 -8 14 -13 L${13 + p.sway} -5 L${7 + p.sway} -8 L${1 + p.sway} -3 L${-6 + p.sway} -8 L${-12 + p.sway} -4 Z`, '#7fa53a', { ow: 2.8, dx: 2, dy: 1.6 }); },
    face: (c, p) => {
      const m = p.open; piece(c, 'M-13 -8 C-15 4 -13 13 -8 17 C0 20 10 19 15 15 C18 8 17 -2 15 -8 Z', STEM, { ow: 0, dx: 3, dy: 3, l: 0 }); fill(c, oval(-3, 8, 3.6, 2.4), 'rgba(226,84,110,.35)'); fill(c, oval(14, 7.6, 2.4, 2.2), 'rgba(226,84,110,.35)');
      eyes(c, { x: 6.6, y: 1, gap: 6, r: 4.4, white: '#fffdf2', pupil: .6, brow: p.ko ? undefined : 1.8, browW: 2.8, ko: p.ko, blink: p.blink }); piece(c, `M1 9 Q7 ${11 + m} 12.6 8.6 Q12 ${13 + m * 6} 7 ${13.4 + m * 6} Q2 ${13 + m * 5} 1 9 Z`, '#5e2050', { ow: 2.2, s: 0, l: 0 }); tooth(c, 4, 9.6, .7, -1); tooth(c, 9.8, 9.4, .7, -1);
      piece(c, 'M-26 -8 C-14 -1 16 -1 29 -8 L27 -14 L-24 -14 Z', '#e9d4e8', { ow: 3, dx: 1, dy: 2, in: g => { for (let i = -5; i <= 5; i++) line(g, `M${1.5 + i * 2.6} -14 L${1.5 + i * 5.4} 0`, '#b99cc4', 1.4); } });
      piece(c, `M-29 -10 C${-32 - p.sway} -34 -14 -46 1 -46 C18 -46 ${34 - p.sway} -34 32 -10 C18 -16 -14 -16 -29 -10 Z`, CAP, { dx: 6, dy: 5, in: g => { const q = g.createRadialGradient(-8, -34, 2, 0, -20, 40); q.addColorStop(0, 'rgba(255,220,255,.5)'); q.addColorStop(.5, 'rgba(255,200,255,0)'); g.fillStyle = q; g.fillRect(-40, -50, 80, 50); } }); for (const [x, y, a, b] of [[-15, -24, 5.4, 4.6], [2, -35, 6.4, 5], [18, -23, 5.6, 5], [4, -20, 3.4, 2.8], [-24, -14, 3, 2.4], [27, -15, 2.4, 2.4]]) disc(c, x, y, a, b, SPOT, { ow: 2.4, dx: 1.6, dy: 1.6, l: .8 });
    }, glow: (c, p) => { if (!p.ko) { halo(c, 4, -68, 30, SPOT, .26); } }
  });

  const MW = '#e59a4c', MB = '#f4e4c4';
  F.moth = flyer({
    box: { x: -80, y: -108, w: 160, h: 134 }, bob: 7,
    draw(c, p) {
      const mothWing = (g, m, far) => { g.save(); g.scale(m, 1); g.rotate(-p.flap * .42 - .08); g.scale(1, lerp(.62, 1, (p.flap + 1) / 2)); const col = far ? dark(MW, .16) : MW, E = far ? dark('#7a3f5a', .16) : '#7a3f5a';
        piece(g, 'M2 3 C16 0 36 12 40 26 C40 36 30 38 22 33 C12 28 4 18 0 9 Z', far ? dark('#f0c878', .16) : '#f0c878', { dx: 3, dy: 3, in: q => { line(q, 'M42 24 C40 36 30 40 20 34', E, 6); dot(q, 26, 22, 4, E); dot(q, 26, 22, 2, '#fff1c0'); } });
        piece(g, 'M0 2 C2 -22 26 -46 58 -46 C66 -38 60 -12 42 2 C28 12 8 12 0 4 Z', col, { dx: 4, dy: 5, in: q => { line(q, 'M24 -44 C50 -52 68 -40 58 -14 C54 -4 46 4 36 8', E, 8); line(q, 'M4 2 L50 -34 M6 3 L50 -14', dark(col, .24), 2); at(q, 36, -20, .4, z => { fill(z, oval(0, 0, 9, 10.4), E); fill(z, oval(0, 0, 6.4, 7.6), '#7ad8e6'); fill(z, oval(.6, .6, 3.6, 4.6), '#1d1020'); dot(z, -1.4, -2, 1.6, '#fff'); }); } }); g.restore(); };
      c.save(); c.translate(0, -30 + p.y); c.rotate(p.lean * .7); c.scale(p.sx, p.sy); at(c, 6, -6, 0, g => mothWing(g, .84, true));
      piece(c, `M-7 8 C-12 20 ${-10 + p.sway * 2} 32 ${-2 + p.sway * 3} 38 C${6 + p.sway * 3} 34 10 20 7 8 Z`, '#ffd65a', { dx: 3, dy: 3, in: g => line(g, 'M-12 17 L12 17 M-12 25 L12 25', dark('#ffd65a', .34), 2) });
      at(c, -5, -5, 0, g => mothWing(g, -1, false));
      piece(c, 'M-13 -2 L-17 5 L-10 5 L-11 12 L-4 8 L0 15 L4 8 L11 11 L10 4 L17 3 L13 -4 C8 -11 -8 -11 -13 -2 Z', MB, { dx: 3, dy: 3 });
      for (const [x, a] of [[-3, -.5], [8, .42]]) at(c, x, -23, a + p.sway * .06, g => { line(g, 'M0 0 C-2 -8 0 -16 5 -21', INK, 4.4); line(g, 'M0 0 C-2 -8 0 -16 5 -21', '#c98a4a', 2); for (const y of [-6, -10.5, -15]) { line(g, `M-.6 ${y} l-6 -4 M0 ${y} l6 -3.4`, INK, 3); line(g, `M-.6 ${y} l-6 -4 M0 ${y} l6 -3.4`, '#e9b878', 1.3); } });
      piece(c, 'M-14 -13 C-14 -23 -6 -27 3 -27 C12 -27 18 -21 18 -13 C18 -5 11 -1 3 -1 C-6 -1 -14 -5 -14 -13 Z', MB, { dx: 3.4, dy: 3.4 }); for (const [x, r] of [[-1.6, 6.6], [11, 6]]) { if (p.ko) { line(c, `M${x - 3} -16 l6 6 m0 -6 l-6 6`, INK, 2.2); continue; } dot(c, x, -13, r + 1.2, INK); dot(c, x, -13, r, '#b5304a'); dot(c, x + 1, -12.4, r * .5, '#3a0d18'); dot(c, x - r * .34, -15.4, r * .32, '#fff'); } line(c, 'M4 -5 q1.4 4 5 2.4', INK, 1.8); c.restore();
    }, glow: (c, p) => { if (!p.ko) halo(c, 0, -6 + p.y, 34, '#ffe27a', .55); }
  });

  /* ================ Stone ================ */
  const GS = '#8f97a8', crack = (g, d) => line(g, d, dark(GS, .46), 1.8);
  const gargHead = (c, p, col, still) => {
    const m = p.open; for (const [d, q] of [['M9 -17 C15 -26 26 -28 31 -35 C34 -22 26 -9 15 -8 Z', .1], ['M-8 -16 C-16 -23 -26 -24 -32 -31 C-33 -17 -24 -6 -12 -6 Z', 0]]) piece(c, d, dark('#6d7484', q), { ow: 3.4, dx: 2, dy: 2, in: g => line(g, d.startsWith('M9') ? 'M18 -24 L23 -14 M24 -29 L29 -20' : 'M-17 -22 L-21 -12 M-24 -26 L-28 -16', '#555b69', 1.8) });
    piece(c, 'M-15 -2 L-26 -8 L-16 6 Z', col, { ow: 3.2, dx: 1.6, dy: 1.6 }); piece(c, `M-14 -5 C-14 -17 -6 -21 3 -21 C14 -21 20 -14 20 -6 C26 -3 29 2 27 ${7 + m * 3} C22 ${13 + m * 6} 6 ${16 + m * 6} -3 ${13 + m * 3} C-11 9 -14 2 -14 -5 Z`, col, { dx: 4.4, dy: 4.4, in: g => crack(g, 'M-8 -20 L-5 -13 L-9 -9 M20 -10 L15 -8') });
    piece(c, `M1 7 Q14 9 25 5 Q24 ${10 + m * 8} 13 ${11 + m * 8} Q3 ${11 + m * 7} 1 7 Z`, '#3a3038', { ow: 2.4, s: 0, l: 0 }); tooth(c, 5, 7.4, .9, -1); tooth(c, 20, 6.6, .9, -1); tooth(c, 9, 11 + m * 5, .9); tooth(c, 17, 10.6 + m * 5, .9); line(c, 'M17 .6 l1.4 1.6 M22 0 l1 1.6', INK, 2);
    if (p.ko) line(c, 'M0 -9 l6 6 m0 -6 l-6 6 M12 -9 l5 5 m0 -5 l-5 5', INK, 2.3); else if (still) line(c, 'M-2 -5 Q3 -2 8 -4.6 M12 -4.6 Q15 -2.4 19 -4.6', INK, 2.6); else { fill(c, 'M-3 -8 L8 -4.4 Q3 1 -3 -8 Z', '#ff9a3a'); fill(c, 'M20 -7.4 L11 -4.4 Q15 .6 20 -7.4 Z', '#ff9a3a'); dot(c, 3.4, -4.6, 1.3, '#fff3c0'); dot(c, 15, -4.6, 1.2, '#fff3c0'); } line(c, 'M-6 -12 L9 -7 M22 -10.6 L11 -7', dark(col, .44), 3.4);
  };
  F.gargoyle = flyer({
    box: { x: -100, y: -124, w: 200, h: 172 }, bob: 7, unit: .54,
    draw(c, p) {
      const W = (g, m, far) => { g.save(); g.scale(m, 1); wing(g, p.flap, { root: [4, -2], body: [4, 14], up: 34, out: 42, fin: 33, col: far ? '#666d7d' : '#7a8294', bone: far ? '#4a505e' : '#5a6070', w: 3.4, claw: true }); g.restore(); };
      c.save(); c.translate(0, -36 + p.y); c.rotate(p.lean * .8 + .08); c.scale(p.sx, p.sy); at(c, 9, -8, 0, g => W(g, 1, true));
      tube(c, `M-8 16 C-20 24 -32 ${20 + p.sway * 4} -36 ${8 + p.sway * 6}`, GS, 4.6, { ow: 3.6 }); piece(c, `M-43 ${9 + p.sway * 6} L-35 ${-6 + p.sway * 6} L-29 ${10 + p.sway * 6} Z`, GS, { ow: 3.2, dx: 1.4, dy: 1 });
      const claw = (x, y, q, col) => { rod(c, x, y, x - 3 + q, y + 13, col, 8, { ow: 3.8 }); piece(c, `M${x - 9 + q} ${y + 12} C${x - 4 + q} ${y + 9} ${x + 3 + q} ${y + 10} ${x + 5 + q} ${y + 14} L${x + 5 + q} ${y + 20} L${x + 1 + q} ${y + 16} L${x - 2 + q} ${y + 21} L${x - 4 + q} ${y + 16} L${x - 9 + q} ${y + 19} Z`, col, { ow: 3, dx: 1.4, dy: 1.4 }); }; claw(8, 14, p.sway * 3, dark(GS, .16)); claw(-3, 16, p.sway * 3 - 2, GS);
      piece(c, 'M-15 -11 C-20 0 -15 16 -4 20 C8 22 17 14 17 2 C18 -6 15 -12 11 -14 Z', GS, { dx: 5, dy: 4, in: g => { crack(g, 'M-12 2 L-5 6 L-8 13 M12 -4 L7 0'); fill(g, 'M-18 -10 C-12 -14 -6 -12 -4 -6 C-9 -7 -13 -3 -18 -2 Z', '#7da23c'); } }); line(c, 'M-8 0 Q1 5 11 -1', dark(GS, .4), 2);
      const reach = p.fx || 0; tube(c, `M11 -6 L${21 + reach * 6} ${2 - reach * 4}`, dark(GS, .12), 7, { ow: 3.6 }); at(c, 24 + reach * 7, 4 - reach * 4, .2, g => { for (const a of [-.6, 0, .6]) at(g, 0, 0, a, z => piece(z, 'M-1 -2.4 L10 0 L-1 2.4 Z', '#3f4450', { ow: 2, s: 0, l: 0 })); disc(g, 0, 0, 4.4, 4.2, dark(GS, .12), { ow: 3, dx: 1, dy: 1 }); });
      at(c, 7, -18, p.tilt, g => gargHead(g, p, GS)); at(c, -8, -8, 0, g => W(g, -1, false)); c.restore();
    }, glow: (c, p) => { if (!p.ko) { halo(c, 12, -58 + p.y, 15, '#ff9a3a', .4); } }
  });
  const GX = '#a7adb8'; F.gargoyle2 = { // a statue, for a while
    ...F.gargoyle, over: null, glow: null, pose: (a, k) => ({ anim: a, k, open: 0, ko: false }), draw(c) {
      slab(c, -25, -9, 50, 13, '#8a8f99', 2, { dx: 4, dy: 3, in: g => crack(g, 'M-14 -10 L-10 -3 M12 -10 L9 0') }); for (const m of [1, -1]) piece(c, `M${m * 8} -52 C${m * 26} -66 ${m * 34} -50 ${m * 33} -34 C${m * 33} -22 ${m * 28} -12 ${m * 20} -9 C${m * 18} -20 ${m * 14} -30 ${m * 6} -32 Z`, m > 0 ? dark(GX, .12) : GX, { dx: 4, dy: 4, in: g => crack(g, `M${m * 27} -56 L${m * 24} -16 M${m * 30} -42 L${m * 14} -44`) });
      piece(c, 'M-17 -10 C-22 -28 -16 -46 1 -46 C18 -46 22 -28 17 -10 Z', GX, { dx: 5, dy: 4, in: g => { crack(g, 'M-10 -34 L-3 -30 L-7 -20 M10 -38 L6 -28 L11 -22'); fill(g, 'M-22 -14 C-14 -18 -8 -14 -6 -8 L-22 -8 Z', '#7da23c'); } }); for (const x of [-9, 9]) piece(c, `M${x - 7} -9 C${x - 7} -22 ${x + 7} -22 ${x + 7} -9 L${x + 9} -4 L${x + 3} -6 L${x} -3 L${x - 3} -6 L${x - 8} -4 Z`, GX, { ow: 3.4, dx: 3, dy: 3 }); at(c, 3, -56, .06, g => gargHead(g, { open: 0 }, GX, true));
    }
  };

  const GO = '#8b8578', RUNE = '#5fe0ff';
  const rock = (c, d, col, o = {}) => piece(c, d, col, { dx: 6, dy: 6, ...o });
  F.golem = person({
    unit: .66, box: { x: -112, y: -184, w: 228, h: 204 }, kind: 'slam', special: 'slam', step: 54, stride: 14, lift: 8, bounce: 3, swag: .8, hip: 26, sh: 72, sw: 32, al: [19, 20], aw: 19, lw: 19, gap: 15, hx: 9, hh: 84, hand: 13, hw: 12, rest: { an: [.2, .35, 1.4], af: [.3, .4, 1.4], lean: .06 }, armN: .2, armF: .3, skin: GO, fore: dark(GO, .06), glove: '#7a7468', pants: dark(GO, .08), boot: GO,
    foot: (g, b, far) => piece(g, 'M-13 -12 L9 -13 L17 -4 L17 5 L-14 5 L-16 -4 Z', far ? dark(GO, .2) : GO, { dx: 4, dy: 3 }),
    back: c => { for (const [x, y, a, h, col] of [[-30, -84, -.5, 34, '#4fb8e8'], [-18, -92, -.16, 42, RUNE], [-40, -72, -.9, 24, '#4fb8e8']]) at(c, x, y, a, g => piece(g, `M-7 6 L-7 ${-h * .6} L0 ${-h} L7 ${-h * .6} L7 6 Z`, col, { ow: 3.6, dx: 4, dy: 0, in: q => line(q, `M-1 4 L-1 ${-h * .62} L0 ${-h}`, 'rgba(255,255,255,.7)', 2) })); },
    torso: (c, p) => {
      rock(c, 'M-20 -40 L22 -40 L26 -20 L12 -12 L-14 -12 L-24 -22 Z', dark(GO, .1)); rock(c, 'M-36 -82 L-10 -92 L24 -90 L38 -76 L40 -54 L26 -36 L-20 -36 L-38 -52 Z', GO, { dx: 9, dy: 8, in: g => { line(g, 'M-38 -62 L-20 -58 L-12 -68 M40 -62 L28 -58 L24 -46 M-6 -92 L-2 -84 L-8 -78', dark(GO, .46), 2.4); fill(g, 'M-40 -84 L-8 -94 L0 -88 L-8 -84 L-14 -76 L-22 -78 L-28 -70 L-40 -70 Z', '#7da23c'); fill(g, 'M20 -92 L40 -80 L36 -74 L28 -78 L22 -84 Z', '#8db347'); } });
      const q = oval(4, -61, 13.6, 13.6); fill(c, q, '#3a3630'); line(c, q, INK, 3.4); const rune = 'M4 -70.6 L10.4 -61 L4 -51.4 L-2.4 -61 Z M-6.4 -66 L-6.4 -56 M14.4 -66 L14.4 -56'; line(c, rune, RUNE, 3.4); line(c, rune, '#eafcff', 1.2); disc(c, 4, -61, 2.1, 2.1, '#eafcff', { ow: 0, s: 0, l: 0 });
    },
    face: (c, p) => {
      const m = p.open; rock(c, `M-15 -12 L-6 -21 L14 -20 L23 -11 L24 4 L16 ${14 + m * 2} L-7 ${14 + m * 2} L-17 5 Z`, light(GO, .08), { dx: 5, dy: 5, in: g => { line(g, 'M-10 -19 L-7 -12 L-12 -7', dark(GO, .4), 2); fill(g, 'M-16 -13 L-6 -23 L6 -22 L0 -17 L-8 -14 Z', '#7da23c'); } }); piece(c, 'M-9 -8 L22 -8 L21 0 L-8 0 Z', '#26221e', { ow: 2.8, s: 0, l: 0 });
      if (p.ko) line(c, 'M0 -7 l6 6 m0 -6 l-6 6 M12 -7 l6 6 m0 -6 l-6 6', RUNE, 2); else { slab(c, -1, -6.6, 7, 5, RUNE, 1, { ow: 0, s: 0, l: .8 }); slab(c, 12, -6.6, 6, 5, RUNE, 1, { ow: 0, s: 0, l: .8 }); } line(c, 'M-9 -11 L7 -8.6 M23 -11 L11 -8.6', dark(GO, .5), 4); piece(c, `M0 5 L18 5 L16 ${9 + m * 6} L2 ${9 + m * 6} Z`, '#26221e', { ow: 2.4, s: 0, l: 0 }); line(c, 'M6 5 L6 8 M12 5 L12 8', light(GO, .3), 2.6);
    },
    front: c => { c.save(); c.translate(-34, -75); rock(c, 'M-18 8 L-20 -6 L-8 -17 L9 -15 L18 -3 L14 11 L-4 15 Z', GO, { in: g => { line(g, 'M-14 -8 L-4 -4 L0 6', dark(GO, .44), 2.2); fill(g, 'M-22 -8 L-8 -19 L4 -17 L-2 -11 L-10 -8 L-14 -2 L-22 -2 Z', '#8db347'); } }); c.restore(); },
    glow: (c, p, n, f) => { if (p.ko) return; halo(c, 4, -61, 34, RUNE, .3 + p.fx * .4); halo(c, 16, -87, 18, RUNE, .4); }
  });

  /* ---- Fire drake: a young one, and already hungry ---- */
  const DR = '#e0503a', DB = '#ffd98a', DW = '#f2a03c';
  const drakeWing = (c, f, col, bone) => { c.save(); c.scale(-1, 1); wing(c, f, { root: [-8, 0], body: [4, 16], up: 42, out: 60, fin: 46, swing: .74, set: .52, bend: .5, col, bone, w: 3.8, claw: true }); c.restore(); };
  F.drake = flyer({
    box: { x: -118, y: -156, w: 232, h: 218 }, bob: 8, unit: .58,
    draw(c, p) {
      const w = p.sway, open = Math.max(.12, p.open); c.save(); c.translate(0, -38 + p.y); c.rotate(p.lean * .5); c.scale(p.sx, p.sy); at(c, 10, -11, 0, g => { g.scale(-.64, .92); drakeWing(g, p.flap, dark(DW, .26), dark(DR, .46)); });
      piece(c, `M-16 -9 C-34 -10 -46 ${3 + w * 4} -60 ${-1 + w * 8} C-68 ${-4 + w * 9} -74 ${-9 + w * 10} -80 ${-13 + w * 11} C-80 ${-2 + w * 10} -72 ${9 + w * 9} -58 ${10 + w * 7} C-42 ${14 + w * 3} -28 12 -12 9 Z`, DR, { dx: 2, dy: 5 }); piece(c, `M-76 ${-10 + w * 11} C-84 ${-26 + w * 11} -96 ${-22 + w * 12} -98 ${-12 + w * 13} C-94 ${-13 + w * 13} -92 ${-8 + w * 12} -96 ${-1 + w * 12} C-88 ${2 + w * 12} -80 ${-2 + w * 11} -76 ${-10 + w * 11} Z`, DW, { ow: 3.4, dx: 2, dy: 2 });
      const foot = (x, y, q, col) => { rod(c, x, y, x - 6 + q, y + 12, col, 8.6, { ow: 3.8 }); piece(c, `M${x - 12 + q} ${y + 11} C${x - 6 + q} ${y + 8} ${x + 2 + q} ${y + 10} ${x + 3 + q} ${y + 15} L${x + 1 + q} ${y + 19} L${x - 3 + q} ${y + 16} L${x - 6 + q} ${y + 20} L${x - 9 + q} ${y + 16} L${x - 13 + q} ${y + 18} Z`, col, { ow: 3, dx: 1.4, dy: 1.4 }); }; foot(11, 9, w * 3, dark(DR, .2)); foot(-6, 11, w * 3 - 2, DR);
      piece(c, 'M-27 0 C-28 -16 -10 -21 6 -20 C20 -20 27 -29 33 -40 L47 -32 C42 -16 34 4 18 13 C4 20 -24 18 -27 0 Z', DR, { dx: 5, dy: 6 }); fill(c, 'M-16 10 C-1 15 15 9 26 -4 C31 -12 36 -22 41 -33 L45 -31 C39 -14 32 4 18 11 C6 17 -10 16 -16 10 Z', DB); for (const d of ['M-4 12 L-5 17', 'M8 9 L11 14', 'M19 3 L25 7', 'M28 -8 L35 -5', 'M35 -20 L41 -17']) line(c, d, dark(DB, .3), 1.8);
      for (const [x, y, r] of [[-18, -15, -.5], [-6, -19, -.2], [7, -20, .1], [19, -23, .5], [27, -32, .8]]) at(c, x, y, r - .5, g => piece(g, 'M-5 3 L0 -10 L5 3 Z', DW, { ow: 2.8, dx: 1.4, dy: 1 }));
      at(c, 41, -38, p.tilt - p.y * .012 - open * .1, g => {
        piece(g, 'M-5 -10 C-14 -14 -22 -22 -27 -31 C-28 -18 -20 -5 -8 -2 Z', '#fff0cc', { ow: 3.2, dx: 1.6, dy: 1.6 }); piece(g, 'M4 -14 C2 -21 -2 -28 -8 -34 C-1 -34 9 -26 12 -14 Z', dark('#fff0cc', .1), { ow: 3, dx: 1.4, dy: 1.4 });
        piece(g, `M0 6 C10 ${10 + open * 11} 22 ${10 + open * 14} 32 ${5 + open * 14} L30 ${open * 7} L8 -2 Z`, dark(DR, .14), { ow: 3.4, dx: 1.6, dy: 1.6 }); if (open > .25) { fill(g, `M8 3 L29 ${4 + open * 9} L31 1 Z`, '#8c1a12'); fill(g, `M8 3 L22 ${4 + open * 6} L24 2 Z`, '#ff9a2a'); } tooth(g, 24, 4 + open * 11, 1); tooth(g, 29, 4 + open * 12, .9);
        piece(g, 'M-13 0 C-14 -13 -3 -18 8 -17 C19 -16 25 -10 34 -7 C40 -4 39 5 32 6 C21 7 13 9 4 11 C-6 12 -13 8 -13 0 Z', DR, { dx: 3.4, dy: 3.4 }); for (const x of [16, 23, 30]) tooth(g, x, 6, 1, -1); piece(g, 'M27 -10 L33 -17 L36 -6 Z', DW, { ow: 2.8, dx: 1, dy: 1 }); dot(g, 33, -2.6, 1.7, INK); piece(g, 'M-10 2 L-20 8 L-9 9 Z', DW, { ow: 2.8, dx: 1, dy: 1 });
        if (p.ko) line(g, 'M4 -10 L11 -3 M11 -10 L4 -3', INK, 2.6); else { piece(g, 'M2 -9 L16 -6 Q10 2 2 -9 Z', '#ffe84a', { ow: 2.4, s: 0, l: 0 }); fill(g, oval(10, -5.4, 1.3, 2.6), INK); line(g, 'M0 -12 L17 -8', dark(DR, .5), 3.4); }
      });
      at(c, -5, -11, 0, g => drakeWing(g, p.flap, DW, dark(DR, .3))); c.restore();
    }, glow: (c, p) => { if (p.fx > .05) { halo(c, 74, -68 + p.y, 32, '#ff9a2a', p.fx * .9); halo(c, 72, -68 + p.y, 14, '#fff3b0', p.fx); } }
  });

  LS.deepKit = { BONE, RUST, GHOST, skull, sockets, ribs, spider, spiderHead, rock, heap };
})();
