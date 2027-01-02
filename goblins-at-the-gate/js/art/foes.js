/* The enemies on the road, small ones first. */
(function () {
  'use strict';
  const { TAU, lerp } = LS.util, A = LS.paint, R = LS.rig, G = LS.grim, { INK, piece, fill, line, disc, dot, slab, tube, rod, oval, dark, light, at, halo } = A, { person, beast, flyer, part, loose, wag, swing } = R, { glare, gaze, maw, skull, tooth, trophies, spike, chain, dangle, rags, shroud, pelt, bolts, scar, belt, pauldron } = G;
  const F = LS.foeArt = LS.foeArt || {};
  const { STEEL, IRON, WOOD, HIDE, BONE, BRASS } = G;

  /* ---- Goblin: bent, wiry, always a step nearer than you thought ---- */
  const GOB = '#7f8f3a', AMBER = '#ffb325';
  const flop = p => Math.sin(p.w - 1.3) * p.wa * 2.6 + p.lag * 10, ear = (c, p, col, o = {}) => swing(c, 'ear' + col + (o.ring ? 1 : 0), p, -6, -3, q => flop(q) * .045, g => lug(g, col, o));
  const lug = (c, col, o) => { const f = 0; piece(c, `M-6 -6 C-13 ${-13 - f * .3} -24 ${-19 - f} -37 ${-20 - f * 1.4} L-31 ${-15 - f} L-34 ${-10.6 - f} L-26.6 ${-10 - f * .7} L-26 ${-5 - f * .5} L-20 ${-5 - f * .3} C-16 1 -11 4 -5 4 Z`, col, { dx: 2, dy: 2.4 }); fill(c, `M-9 -4 C-14 ${-9 - f * .3} -20 ${-13 - f * .7} -27 ${-15 - f} C-24 ${-9 - f * .6} -17 -3 -9 -.6 Z`, dark('#8a4a3a', .3)); if (o.ring) line(c, oval(-24, -6 - f * .5, 2, 2.6), BRASS, 1.5); };
  function gobFace(c, p, o = {}) {
    const g = o.skin || GOB, m = p.open;
    c.save(); c.scale(-.72, .92); c.translate(-6, -1); ear(c, p, dark(g, .22)); c.restore();
    piece(c, `M-14 -5 C-15 -13 -7 -17 2 -17 C11 -17 18 -13 18 -6 C19 -2 18 2 15.6 5 L${14.6 + m} ${10 + m * 4} C12 ${15 + m * 5} 6 ${17 + m * 6} 2 ${16 + m * 5} C-4 ${13 + m * 3} -9 9 -11 5 C-13 2 -14 -1 -14 -5 Z`, g, { dx: 4, dy: 3.4 });
    line(c, 'M-4 -15 C-2 -13 0 -13 3 -15 M-6 -12 C-2 -9.6 2 -10 6 -12', dark(g, .4), 1.2); line(c, `M-7 5 C-6 9 -3 11 0 ${12 + m * 2}`, dark(g, .45), 1.3); if (o.hat) o.hat(c, p);
    maw(c, -5.6, 5.4, 15.6, 5, { m, sag: 1.6, h: 2.6, gape: 7, n: 7, size: 3.4, jut: -1 });
    glare(c, p, { x: 7.6, y: -2.6, gap: 5.6, w: 3.4, h: 2.4, slant: 1.9, col: AMBER, lid: dark(g, .5) });
    piece(c, 'M-6.4 -8.4 C-2 -9.4 3.6 -7.4 6.6 -3 L5.4 -1.2 C1.6 -4.6 -2.6 -5.6 -6.6 -5 Z', dark(g, .1), { ow: 2.2, dx: 1, dy: 1, w: .9 }); piece(c, 'M18.6 -8.6 C14.6 -8.8 10.8 -6.6 9 -3 L10.4 -1.2 C13 -4.4 16 -5.4 19 -5.4 Z', dark(g, .16), { ow: 2.2, dx: 1, dy: 1, w: .9 });
    piece(c, 'M6.6 -3.4 C9 -4.6 10.6 -4.4 11.6 -3 C17 -1.4 23.6 2.8 24.6 8.4 C24.4 11 22 11.4 20 9.6 C16 7.6 11 7.6 7.4 5.6 C5 3.6 5 -1 6.6 -3.4 Z', light(g, .07), { ow: 2.4, dx: 1.6, dy: 1.8, w: 1.1 }); fill(c, oval(19, 8.2, 1.5, 1), INK);
    ear(c, p, g, { ring: o.ring !== false }); if (o.brim) o.brim(c, p);
  }
  const gobBody = (c, p, o = {}) => {
    const g = o.skin || GOB, h = o.vest || HIDE; piece(c, 'M-10 -46 C-15 -39 -12 -29 -8 -22 L8 -22 C11 -29 12 -40 9 -48 C3 -53 -5 -52 -10 -46 Z', g, { dx: 4, dy: 3 }); line(c, 'M1 -33 Q5 -31.6 9 -33 M1 -29 Q5 -27.6 8.4 -29', dark(g, .42), 1.3);
    rags(c, p, -9, 9, -25, 17, o.cloth || '#6b2f26', { n: 4, amp: 3, seed: o.seed || 3 });
    piece(c, 'M-11 -47 C-15 -39 -13 -31 -10 -24 L-6 -27 L-3 -22 L1 -27 L2 -34 L6 -40 L10 -48 L5 -50 L0 -44 L-6 -51 Z', h, { ow: 3, dx: 2.4, dy: 2, in: q => { line(q, 'M-9 -40 l3 2 M-9.6 -35 l3 2 M-8.6 -30 l3 2', light(h, .35), 1.1); } }); trophies(c, -7, -46, 8, -46, 5, 4.6); belt(c, -27, 9.6, '#33241a', o.buckle === false ? null : BRASS);
  };
  const GOBLIN = { adult: true, gait: 'stalk', nerve: 1, kind: 'swing', step: 34, stride: 16, lift: 11, bounce: 4, hip: 25, sh: 45, sw: 8.4, al: [13, 13], aw: 6.6, lw: 7.6, gap: 6, hx: 8, hh: 56, hand: 4.8, hw: 4, sweep: 30, rest: { an: [.75, .95, 2.15], af: [-.2, 1.1, 1.3], lean: .3, tilt: -.24, fn: [-3, 0, 0], ff: [4, 0, 0] }, skin: GOB, pants: GOB, boot: GOB, bare: true, claw: '#d8cba4' };
  F.goblin = person({
    ...GOBLIN, box: { x: -66, y: -104, w: 146, h: 118 }, torso: (c, p) => gobBody(c, p), face: gobFace, gaze: gaze({ x: 7.6, y: -2.6, gap: 5.6, col: AMBER, glow: 7 }),
    cap: c => pauldron(c, 0, -1, '#5c5148', .62, { spikes: [[-5, -8, -.5], [3, -10, .1]] }), item: c => G.cleaver(c, { s: .9 })
  });

  /* ---- Orc: a wall that walks ---- */
  const ORC = '#5f7440', EMBER = '#ff6a2a';
  function orcFace(c, p, o = {}) {
    const g = o.skin || ORC, m = p.open; piece(c, 'M12 -4 C17 -8 22 -10 27 -9 L22 -5 L23 -1 C20 3 16 4 12 3 Z', dark(g, .24), { ow: 3, dx: 1.4, dy: 1.4 });
    if (o.mane !== false) { piece(c, `M-4 -15 C-9 -23 -8 -29 0 -30 L-1 -24 L6 -27 L6 -17 Z`, '#17131a', { ow: 3, dx: 1.6, dy: 1.6, l: .2 }); swing(c, 'orcmane', p, -5, -18, q => q.sway * -.2, g => piece(g, `M-5 -22 C-15 -24 -23 -18 -28 -6 L-24 -9 L-25 2 C-20 -6 -14 -13 -5 -14 Z`, '#17131a', { ow: 3, dx: 1.6, dy: 1.6, l: .2 })); slab(c, -8, -24, 6, 9, BRASS, 1.4, { ow: 2.4, dx: 1, dy: 1 }); }
    piece(c, `M-14 -5 C-15 -14 -8 -17.4 2 -17.4 C11 -17.4 17 -13 17 -6 C20 -1 21 6 19 ${11 + m * 3} C14 ${18 + m * 5} -3 ${18 + m * 5} -9 ${11 + m * 2} C-14 6 -14 1 -14 -5 Z`, g, { dx: 4.4, dy: 3.6 });
    line(c, 'M-3 -14 C0 -11.6 4 -11.6 8 -13.6 M-9 4 C-8 8 -6 10 -4 11', dark(g, .45), 1.3); if (o.paint) o.paint(c, p);
    maw(c, -5, 7, 18.4, 6.4, { m, sag: -1, h: 2.8, gape: 7.4, n: 6, size: 2.6, tusk: [[.13, 11, 2.5], [.84, 10, 2.3]] });
    glare(c, p, { x: 7.4, y: -3.4, gap: 5.4, w: 2.9, h: 1.9, slant: 1.4, col: EMBER, lid: dark(g, .5) });
    piece(c, 'M-7.4 -8.6 C-1 -10.6 4 -8.6 7.2 -4.4 L9 -4.4 C11.6 -8.4 15.4 -9.6 19 -8.4 L18.6 -5.4 C15.6 -6 12.6 -4.6 11 -2 L6 -1.8 C3 -5 -2.4 -6.2 -7 -4.8 Z', dark(g, .1), { ow: 2.4, dx: 1.2, dy: 1.4, w: 1 });
    piece(c, 'M6.6 -2 L10.6 -2 C14 .4 14.4 4 12.4 5 C9.6 6 7 5.6 4.8 4.6 C3.6 2.6 4.8 0 6.6 -2 Z', dark(g, .06), { ow: 2, dx: 1, dy: 1, w: .8 }); fill(c, 'M6.4 3.6 l1.8 -.8 l.3 1.4 Z M10.4 2.8 l1.8 .7 l-1.3 .8 Z', INK);
    piece(c, 'M-10 -4 C-16 -10 -23 -13 -29 -12 L-24 -8 L-26 -4 L-20 -2 C-17 2 -13 4 -9 3 Z', g, { ow: 3, dx: 1.6, dy: 1.8 }); if (o.ring !== false) line(c, oval(-21, -1, 1.9, 2.4), BRASS, 1.4); if (o.scar !== false) scar(c, 'M-3 -13 L1.6 -5 M2 0 L3 4', g); if (o.hat) o.hat(c, p);
  }
  const brawn = (c, p, g, o = {}) => { // a chest like a barrel
    piece(c, 'M-20 -66 C-28 -55 -25 -40 -17 -30 L15 -30 C23 -39 27 -55 19 -67 C8 -74 -9 -73 -20 -66 Z', g, { dx: 6, dy: 4.4 }); line(c, 'M-14 -55 C-8 -49 0 -49 4 -53 C9 -49 16 -50 20 -55 M4 -52 L5 -34 M-3 -45 Q1 -43 4 -45 M6 -45 Q10 -43 15 -46 M-3 -39 Q1 -37 5 -39 M6 -39 Q10 -37 14 -40', dark(g, .45), 1.7); if (o.scars !== false) scar(c, 'M9 -62 L18 -52', g);
  };
  const ORCISH = { adult: true, gait: 'lumber', kind: 'swing', step: 40, stride: 17, lift: 9, bounce: 5, hip: 31, sh: 62, sw: 17, al: [16, 15], aw: 12.4, lw: 12, gap: 9, hx: 10, hh: 74, hand: 6.4, hw: 7, sweep: 34, rest: { an: [.7, .85, 2.15], af: [.15, .75, 1.2], lean: .13, tilt: -.1, fn: [-4, 0, 0], ff: [5, 0, 0] }, skin: ORC, pants: '#4a3a2c', boot: '#2f2620', claw: '#cfc19a' };
  F.orc = person({
    ...ORCISH, box: { x: -76, y: -132, w: 166, h: 146 }, face: (c, p) => orcFace(c, p, { paint: g => { fill(g, 'M-9 -1 L3 1.4 L2 4 L-9 2 Z M12 1.4 L19 -.4 L19.4 2.4 L13 4 Z', '#8f1f1a'); } }), gaze: gaze({ x: 7.4, y: -3.4, gap: 5.4, col: EMBER, glow: 6 }),
    torso: (c, p) => { brawn(c, p, ORC); rags(c, p, -17, 17, -34, 24, '#4c2f22', { n: 5, amp: 3.4, seed: 5 }); piece(c, 'M-19 -66 L-10 -70 L16 -38 L15 -31 L9 -31 Z', '#3f2d20', { ow: 3, dx: 2, dy: 2, in: g => line(g, 'M-14 -64 L12 -33', '#6d5238', 1.1) }); belt(c, -36, 17.4, '#2c2018', null); skull(c, 1, -33, .82, 0, { crack: true }); },
    front: c => piece(c, 'M-22 -68 C-10 -76 14 -76 22 -66 L18 -62 C10 -69 -8 -69 -17 -61 Z', '#3a2c22', { ow: 3, dx: 1.6, dy: 1.8 }), cap: c => pauldron(c, -1, -2, '#4e4a4a', 1.14, { spikes: [[-9, -8, -.8, 12], [-1, -12, -.15, 14], [7, -9, .5, 11]], trim: '#77706a' }), item: c => G.axe(c, { s: .94 }), brace: (c, far, L) => { slab(c, -6.8, L * .22, 13.6, L * .56, far ? '#33251b' : '#46331f', 2, { ow: 3, dx: 2.4, dy: 1.6 }); bolts(c, [[-3, L * .36], [3, L * .36], [-3, L * .62], [3, L * .62]], '#8f867a', 1.1); }
  });

  /* ---- Nipper: what jumps out of a broken barrel ---- */
  const NIP = '#93a043', PALE = '#ffd84a';
  F.nipper = person({
    ...GOBLIN, box: { x: -52, y: -84, w: 114, h: 98 }, gait: 'scuttle', kind: 'claw', step: 26, stride: 11, lift: 8, bounce: 3.6, hip: 17, sh: 31, sw: 6.6, al: [10, 10], aw: 5.2, lw: 6, gap: 4.6, hx: 8, hh: 38, hand: 4, sweep: 12, rest: { an: [.9, .7, 2], af: [.7, .8, 1.4], lean: .42, tilt: -.34, fn: [-3, 0, 0], ff: [4, 0, 0] }, skin: NIP, pants: NIP, boot: NIP, smear: '#cfc6a8', toe: .84, gaze: gaze({ x: 6.4, y: -2.2, gap: 4.7, col: PALE, glow: 6 }),
    torso: (c, p) => { piece(c, 'M-8 -32 C-12 -26 -10 -18 -7 -14 L7 -14 C9 -20 10 -27 7 -33 C2 -37 -4 -36 -8 -32 Z', NIP, { dx: 3, dy: 2.4 }); line(c, 'M0 -26 Q3.4 -25 7 -26.4 M0 -22.4 Q3.4 -21.4 7 -22.8 M.6 -18.8 Q3.4 -18 6.4 -19', dark(NIP, .45), 1.2); rags(c, p, -8, 8, -17, 11, '#5a4632', { n: 4, amp: 2.4, seed: 7 }); rod(c, -8, -16.6, 8, -16.4, '#33241a', 2.4, { ow: 2.6 }); chain(c, -7, -31, 7, -31, 5, '#6f7378', 4); },
    face: (c, p) => { c.save(); c.scale(.84, .84); gobFace(c, p, { skin: NIP, ring: false, hat: g => { piece(g, 'M-15 -7 C-16 -17 -7 -22 2 -22 C11 -22 18 -17 18 -8 L12 -9.6 L9 -6.6 L5 -9.6 L-4 -8.6 Z', '#6b6f76', { ow: 3.2, dx: 3.4, dy: 2.6, in: q => { line(q, 'M3 -23 L1 -16 L5 -13', INK, 1.4); } }); spike(g, -2, -21, -.3, 9, 2.6); } }); c.restore(); }
  });

  /* ---- Barrel roller: nails outside, claws inside, and one who steers ---- */
  const RIDER = person({ ...GOBLIN, tag: 'roller', gait: 'scuttle', stride: 9, lift: 7, rest: { an: [1.9, .5, 2.9], af: [1.6, .5, 1.4], lean: .1, tilt: -.1 }, item: c => G.cleaver(c, { s: .8 }), torso: (c, p) => gobBody(c, p), face: (c, p) => gobFace(c, p), box: null });
  F.barrel = {
    box: { x: -54, y: -128, w: 112, h: 142 }, kind: 'roll', step: 92, frames: { ...R.FRAMES, walk: 20 },
    pose: (a, k) => { const p = R.pose(a, k, F.goblin), on = a === 'walk' ? 1 : 0; p.turn = on || a === 'attack' ? k * TAU : 0; p.hop = Math.abs(Math.sin(k * TAU * 2)) * 3 * on; p.rock = Math.sin(k * TAU * 2) * .035 * on; p.mate = p.ko || p.fall ? R.pose('hurt', 0, RIDER) : R.pose('walk', (k * 2) % 1, RIDER); return p; },
    draw(c, p) {
      const turn = p.turn, roll = (turn % .7 + .7) % .7, W = '#7a4f2e'; c.save(); c.translate(0, -p.hop); c.rotate(p.rock);
      for (const a of [2.2, 2.8, 3.5, 4.2]) at(c, -10 + Math.cos(a + roll) * 27, -25 + Math.sin(a + roll) * 29, a + roll + Math.PI / 2, g => spike(g, 0, 2, 0, 9, 3, STEEL));
      part(c, F.barrel, 'side', p, c => { piece(c, 'M-8 -56 C-29 -53 -37 -39 -35 -22 C-33 -7 -23 4 -8 5 L8 3 L8 -53 Z', '#5e3b22', { dx: 3, dy: 5, in: g => line(g, 'M-34 -34 L10 -40 M-35 -22 L10 -24 M-32 -8 L10 -8', INK, 1.5) }); tube(c, 'M-15 -53 C-27 -45 -29 -13 -16 2', '#6b6f76', 4.4); bolts(c, [[-23, -39], [-25.4, -25], [-22, -9]], STEEL, 1.3); disc(c, 5, -25, 26, 28, W, { dx: 5, dy: 5 }); });
      c.save(); c.translate(5, -25); c.scale(26 / 28, 1); c.rotate(turn); part(c, F.barrel, 'wheel', p, (c, p) => { c.save(); c.beginPath(); c.arc(0, 0, 25, 0, TAU); c.clip(); for (const [x, q] of [[-15, 1], [-5, -1], [6, 1], [15, -1]]) line(c, `M${x} -27 L${x + q} 0 L${x} 27`, INK, 1.8); fill(c, 'M-26 -3.4 L26 -3.4 L26 5.4 L-26 5.4 Z', '#4b2f1b'); line(c, 'M-26 -4 L26 -4 M-26 6 L26 6', INK, 1.8);
      // something looks out between the boards
      fill(c, 'M-19 -12 L-6 -14 L-8 -8 L-18 -7 Z M7 9 L19 10 L17 16 L8 15 Z', '#0c0709', true); if (!p.ko) for (const [x, y] of [[-15, -10], [-10.4, -10.6], [10.6, 12.6], [15, 13]]) { dot(c, x, y, 1.5, PALE); dot(c, x, y, .7, '#fff6d0'); } c.restore();
      line(c, oval(0, 0, 25, 25), INK, 7.6); line(c, oval(0, 0, 25, 25), '#787c83', 4.2); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; dot(c, Math.cos(a) * 25, Math.sin(a) * 25, 2, INK); dot(c, Math.cos(a) * 25 - .4, Math.sin(a) * 25 - .4, 1.1, '#c9cdd1'); } skull(c, 0, 1, 1.24, 0, { crack: true }); }); c.restore();
      if (p.anim !== 'attack') { c.save(); c.translate(0, -52); c.scale(.6, .6); RIDER.draw(c, p.mate); c.restore(); } c.restore();
    }
  };

  /* ---- Axe thrower: lean, patient, and his belt is never empty ---- */
  const TH = '#7f7f45', hatchet = (c, s = .72) => G.axe(c, { s });
  F.thrower = person({
    ...ORCISH, box: { x: -100, y: -134, w: 184, h: 148 }, gait: 'stalk', crouch: 1, kind: 'throw', step: 34, stride: 16, lift: 11, bounce: 4, hip: 32, sh: 60, sw: 12.4, al: [15, 15], aw: 9, lw: 9.6, gap: 7.6, hx: 8, hh: 74, hand: 5.4, armN: .4, rest: { an: [.85, .85, 2.3], af: [.1, .8, 1.2], lean: .15, tilt: -.12, fn: [-4, 0, 0], ff: [5, 0, 0] }, skin: TH, pants: '#4b382a', boot: '#2c231d', gaze: gaze({ x: 7.2, y: -3.2, gap: 5.2, col: '#ffd23a', glow: 6 }),
    torso: (c, p) => { piece(c, 'M-15 -64 C-20 -54 -18 -40 -12 -31 L12 -31 C18 -40 20 -54 14 -65 C6 -70 -7 -70 -15 -64 Z', TH, { dx: 5, dy: 3.6 }); line(c, 'M-9 -54 Q-2 -49 3 -53 Q8 -49 14 -54 M3 -52 L4 -36 M-3 -45 L3 -45 M5 -45 L11 -46 M-2 -39 L4 -39', dark(TH, .45), 1.5); rags(c, p, -13, 13, -34, 19, '#5b2a22', { n: 5, amp: 3.4, seed: 9 }); piece(c, 'M-15 -63 L-8 -67 L13 -36 L8 -31 Z', '#3a291d', { ow: 3, dx: 1.6, dy: 1.6 }); for (const q of [.2, .48, .76]) at(c, lerp(-10, 10, q), lerp(-62, -36, q), .9, g => { slab(g, -2.6, -6.6, 5.4, 9, STEEL, 1, { ow: 2.4, dx: 1.2, dy: .8 }); }); belt(c, -36, 13.6, '#2c2018'); trophies(c, -10, -65, 11, -66, 6, 5); },
    face: (c, p) => orcFace(c, p, { skin: TH, mane: false, ring: true, hat: (g, q) => { swing(g, 'thband', q, -11, -5, z => z.sway * -.2, h => piece(h, `M-12 -8 C-22 -10 -30 -5 -37 3 L-31 1 L-33 9 C-26 1 -20 -2 -11 -2 Z`, '#7c241c', { ow: 3, dx: 1.6, dy: 1.6 })); piece(g, 'M-14 -7 C-16 -17 -7 -21 3 -21 C12 -21 18 -17 18 -9 C10 -12.6 -5 -12.4 -14 -7 Z', '#8f2a20', { ow: 3, dx: 3, dy: 2.4 }); line(g, 'M-12 -9 C-3 -14 9 -14.4 17 -11', dark('#8f2a20', .45), 1.4); } }), item: (c, p) => p.gone > .5 ? 0 : hatchet(c, .74)
  });

  /* ---- Berserker: a muzzle, a broken chain, and two axes ---- */
  const BZ = '#8f4a30';
  F.berserk = person({
    ...ORCISH, box: { x: -100, y: -146, w: 206, h: 160 }, gait: 'run', kind: 'twin', step: 46, stride: 17, lift: 11, bounce: 5, hip: 32, sh: 65, sw: 18.6, al: [17, 16], aw: 13, lw: 12, hx: 9, hh: 78, hand: 6.8, sweep: 36, rest: { an: [.6, .8, 1.95], af: [.8, .7, 1.95], lean: .16, tilt: -.1, fn: [-5, 0, 0], ff: [6, 0, 0] }, skin: BZ, pants: '#3c302a', boot: '#2a2220', nerve: 1, gaze: gaze({ x: 7.2, y: -3.6, gap: 5.4, col: '#ff3a1a', glow: 9, a: .7 }),
    torso: (c, p) => { brawn(c, p, BZ); fill(c, 'M-15 -62 L-9 -64 L2 -44 L-3 -42 Z M-8 -66 L-3 -67 L8 -47 L3.4 -45 Z', '#c9c2b4'); rags(c, p, -18, 18, -34, 25, '#3e2c26', { n: 5, amp: 4, seed: 12 }); belt(c, -36, 18, '#241a16', null); chain(c, -16, -34, 16, -33, 9, '#7b8088', 5); skull(c, 10, -30, .7, .2); skull(c, -8, -30, .66, -.1); },
    face: (c, p) => {
      const g = BZ, m = p.open; piece(c, 'M12 -4 C17 -9 22 -11 27 -10 L23 -5 L24 -1 C20 3 16 4 12 3 Z', dark(g, .24), { ow: 3, dx: 1.4, dy: 1.4 });
      piece(c, `M-14 -5 C-15 -14 -8 -17.4 2 -17.4 C11 -17.4 17 -13 17 -6 C20 -1 21 6 19 ${11 + m * 3} C14 ${18 + m * 5} -3 ${18 + m * 5} -9 ${11 + m * 2} C-14 6 -14 1 -14 -5 Z`, g, { dx: 4.4, dy: 3.6 });
      piece(c, `M-7 -13 L-14 -27 L-5 -21 L-4 -33 L3 -22 L9 -31 L10 -18 L15 -14 C8 -18 -1 -17 -7 -13 Z`, '#b8341c', { ow: 3, dx: 2, dy: 2 }); swing(c, 'bzmane', p, -8, -10, q => q.sway * -.2, h => piece(h, `M-8 -14 C-18 -18 -26 -12 -32 -3 L-26 -5 L-28 5 C-20 -4 -14 -7 -8 -7 Z`, '#b8341c', { ow: 3, dx: 1.6, dy: 1.6 }));
      fill(c, 'M-4 -7 L1 -5.6 L-2 6 L-5 3 Z M12 -6 L17 -7 L17 2 L14 4 Z', '#e6dfcf'); glare(c, p, { x: 7.2, y: -3.6, gap: 5.4, w: 3, h: 2.1, slant: 1.5, col: '#ff3a1a', core: '#ffd0a0' }); piece(c, 'M-7.4 -9 C-1 -11 4 -9 7.2 -4.6 L9 -4.6 C11.6 -8.8 15.4 -10 19 -8.8 L18.6 -5.6 C15.6 -6.2 12.6 -4.8 11 -2 L6 -1.8 C3 -5 -2.4 -6.4 -7 -5 Z', dark(g, .1), { ow: 2.4, dx: 1.2, dy: 1.4, w: 1 });
      maw(c, -5, 7, 18.4, 6.4, { m, sag: -1, h: 3.4, gape: 8, n: 6, size: 3 }); // an iron muzzle: somebody once tried to keep him
      const y = m * 6; piece(c, `M-8 ${3 + y * .1} L-1 1.4 L0 6 L4 4 L6 7 L10 4 L13 6.4 L15 2 L20 3 L20 ${11 + y} C15 ${20 + y} -1 ${20 + y} -7 ${11 + y} Z`, '#5c6066', { ow: 3, dx: 3, dy: 3, in: q => { line(q, `M-9 ${9 + y * .6} C0 ${12 + y} 12 ${12 + y} 21 ${8.6 + y * .6}`, INK, 1.4); } }); for (const x of [0, 6, 12]) fill(c, `M${x} ${9 + y * .6} l3.4 .2 l-.4 ${5 + y * .3} l-2.6 0 Z`, '#0e080a', true); bolts(c, [[-4.4, 5.4 + y * .2], [17, 5 + y * .2]]); piece(c, 'M-10 -4 C-16 -10 -23 -13 -29 -12 L-24 -8 L-26 -4 L-20 -2 C-17 2 -13 4 -9 3 Z', g, { ow: 3, dx: 1.6, dy: 1.8 });
    },
    front: null, cap: null, item: c => G.axe(c, { s: .96 }), off: c => G.axe(c, { s: .9 }), brace: (c, far, L) => { const k = far ? .75 : 1; slab(c, -7.4, L * .2, 14.8, L * .6, far ? '#4a4c50' : '#63666c', 2, { ow: 3, dx: 2.6, dy: 1.6 }); spike(c, -7, L * .4, -1.5, 8 * k, 2.6, STEEL); spike(c, -7, L * .64, -1.5, 8 * k, 2.6, STEEL); if (!far) chain(c, 6, L * .7, 11, L * .7 + 13, 3, '#7b8088'); }
  });

  /* ---- Iron orc: nobody has seen his face and told of it ---- */
  const PLATE = '#4e545c', visor = '#ff4422';
  const shieldD = 'M-16 -23 L-9 -27 L1 -24 L11 -28 L19 -22 C20 -4 14 14 1 26 C-11 15 -18 -3 -16 -23 Z';
  F.ironorc = person({
    ...ORCISH, box: { x: -86, y: -136, w: 184, h: 150 }, gait: 'lumber', kind: 'swing', step: 36, stride: 15, lift: 8, bounce: 4.6, hip: 30, sh: 63, sw: 18, al: [15.4, 14.6], aw: 12.6, lw: 12.4, gap: 9.6, hx: 7, hh: 76, hand: 6.8, sweep: 34, armN: .22, rest: { an: [.55, .95, 2], af: [.55, .95, 1.5], lean: .08, tilt: -.05, fn: [-4, 0, 0], ff: [5, 0, 0] }, skin: '#474c54', sleeve: '#3d4148', fore: null, glove: '#2c2522', pants: '#3b4048', boot: '#2f333a', knee: PLATE, gaze: gaze({ x: 7, y: -2.6, gap: 5.4, col: visor, glow: 11, a: .75 }),
    back: (c, p) => shroud(c, p, '#5c1a18', { x: -6, y: -66, len: 50, w0: 12, w1: 17, back: 10, fly: 14, amp: 6 }),
    torso: (c, p) => { rags(c, p, -18, 18, -34, 24, '#5c1a18', { n: 4, amp: 3, seed: 15 }); piece(c, 'M-20 -66 C-27 -54 -24 -40 -17 -30 L16 -30 C23 -40 26 -55 19 -67 C8 -73 -9 -73 -20 -66 Z', PLATE, { dx: 6.4, dy: 4.4, in: g => { line(g, 'M2 -72 L4 -30 M-26 -44 Q3 -36 26 -46 M-24 -37 Q3 -30 24 -39', INK, 1.7); line(g, 'M-15 -62 L-8 -52 M-12 -63 L-6 -55', light(PLATE, .4), 1.1); } }); bolts(c, [[-13, -47], [15, -49], [-11, -34], [14, -35]]); belt(c, -36, 17.6, '#231b17', null); skull(c, 2, -33, .84, 0, { eye: null, crack: true }); for (const x of [-12, 12]) piece(c, `M${x - 7} -34 L${x + 7} -34 L${x + 5} -21 L${x} -16 L${x - 6} -21 Z`, PLATE, { ow: 3, dx: 2.4, dy: 2 }); },
    front: null, cap: c => pauldron(c, -1, -2, PLATE, 1.24, { lames: 2, spikes: [[-9, -8, -.9, 13], [-1, -12, -.2, 16], [8, -9, .5, 12]], trim: '#8a7a5a' }),
    offFront: true, off: c => at(c, 0, 0, Math.PI - 1.5 + Math.PI, g => { piece(g, shieldD, '#5b2320', { dx: 5, dy: 4, in: q => { line(q, 'M1 -26 L1 26 M-18 -4 L20 -5', INK, 1.6); line(q, 'M-12 -18 L-3 -6 M8 -20 L14 -9 M5 6 L-2 15', '#c9b8a0', 1.2); } }); line(g, shieldD, INK, 6.6); line(g, shieldD, '#7a7f86', 3.6); skull(g, 1, -3, 1.26, 0, { crack: true }); bolts(g, [[-11.4, -19], [14, -19], [1, 19]]); }),
    face: (c, p) => {
      for (const [m, d] of [[1, 0], [-1, .2]]) at(c, m > 0 ? 13 : -9, -12, 0, g => { g.scale(m, 1); piece(g, 'M0 2 C7 1 14 -4 15 -13 C15 -18 13 -22 10 -26 C20 -22 25 -13 22 -3 C19 6 9 10 1 9 Z', d ? '#a99c7c' : dark('#a99c7c', .16), { ow: 3.2, dx: 2, dy: 2 }); line(g, 'M8 1 L10 7 M13 -3 L18 1', dark(BONE, .5), 1.2); });
      piece(c, 'M-15 1 C-17 -14 -8 -21 3 -21 C13 -21 20 -14 19 0 L20 9 L15 16 L8 13.6 L6 19 L2 13.6 L-6 16 L-13 10 Z', '#474c54', { dx: 5, dy: 4, in: g => { line(g, 'M6 -22 L7 -6', light(PLATE, .4), 1.6); } }); piece(c, 'M3.6 -22 L8 -22 L9 -7 L4 -7 Z', '#6b6257', { ow: 2.2, dx: 1.4, dy: 0, w: .8 });
      fill(c, 'M-7 -6.4 L4 -3 L10 -3 L19 -6.6 L18.4 -.8 L11 1.6 L10 12 L5.6 12 L5 1.6 L-5.6 -.4 Z', '#090507', true); glare(c, p, { x: 7, y: -2.6, gap: 5.4, w: 3, h: 1.8, slant: 1.1, col: visor, core: '#ffd0a0', hole: false }); line(c, 'M-3 5 L-3 11 M.6 6 L.8 12 M14.6 5 L14.6 11', INK, 1.7); bolts(c, [[-10.6, 2], [-9, 8]]);
    },
    item: c => G.mace(c, { s: .98 }), brace: (c, far, L) => { piece(c, `M-6.4 ${L * .12} L6.8 ${L * .12} L5.6 ${L * .82} L-5.6 ${L * .82} Z`, far ? dark(PLATE, .2) : PLATE, { ow: 3, dx: 2.4, dy: 1.4 }); line(c, `M-6 ${L * .46} L6 ${L * .46}`, INK, 1.3); }
  });

  /* ---- Wolf: starved, and somebody broke his chain ---- */
  const FUR = '#727a90', FURD = '#444859', FURL = '#b4b8c2', RED = '#ff3b1c';
  function wolfHead(c, p, o = {}) {
    const f = o.fur || FUR, m = p.open, j = m * .42; piece(c, 'M4 -12 L2 -25 L8 -20 L12 -11 Z', dark(f, .3), { ow: 3, dx: 1.4, dy: 1.4 });
    at(c, 6, 2, j, g => { piece(g, 'M-6 0 L19 -1 L25 0 L23 4 C15 8.6 3 9 -5 5 Z', dark(f, .16), { ow: 3, dx: 2, dy: 1.6 }); fill(g, 'M0 0 L22 -.4 L20 2 L2 3 Z', '#5a1518'); for (const x of [4, 8, 12, 16, 20]) fill(g, `M${x - 1.5} 1.4 L${x - .2} ${-3.6 - (x === 20 ? 2.4 : 0)} L${x + 1.4} 1.4 Z`, '#e2d6b4'); if (m > .5) line(g, 'M9 4 Q10 10 9.4 15', 'rgba(220,230,235,.55)', 1); });
    piece(c, 'M-12 -8 C-12 -15 -4 -18 3 -17 C10 -16 14 -12 18 -9 L31 -6.4 C35 -5.4 35 -1.6 32 .4 L24 2 L12 2.6 C6 6.4 -3 7.6 -9 4 C-13 1 -13 -4 -12 -8 Z', f, { dx: 3, dy: 3 }); fill(c, 'M14 -1.6 C20 -3 28 -3 33 -1.6 L30 1 L14 2.2 Z', FURL); line(c, 'M17 -7.4 L19 -3.6 M21 -6.6 L22.6 -3.2 M25 -5.8 L26 -3', dark(f, .5), 1.2); fill(c, oval(32.6, -4.2, 2.6, 2.2), '#0f0b10', true);
    for (const [x, l] of [[13.6, 3], [17, 3.4], [20.4, 3], [24, 3.2], [28.6, 5.4]]) fill(c, `M${x - 1.6} .6 L${x + .2} ${1 + l} L${x + 1.5} .4 Z`, '#e8dcbb');
    glare(c, p, { x: 11, y: -8.4, gap: 4.4, w: 2.7, h: 1.6, slant: 1.3, col: RED, core: '#ffd8a0', far: .6 }); piece(c, 'M4 -13 C9 -13 13 -11 16 -7.4 L14.4 -6.6 C11 -9.6 7 -10.6 3.4 -10.4 Z', FURD, { ow: 1.8, dx: .8, dy: .8, w: .7 });
    piece(c, 'M-7 -11 L-17 -24 L-12 -23 L-13 -27 L-6 -23 L1 -14 Z', f, { ow: 3, dx: 1.8, dy: 1.6 }); fill(c, 'M-6 -13 L-12 -21 L-7 -20 L-2.4 -14.4 Z', '#5a2a28'); if (o.hat) o.hat(c, p);
  }
  F.wolf = beast({
    box: { x: -76, y: -96, w: 178, h: 110 }, step: 56, stride: 25, lift: 13, bounce: 8, hip: 31, len: 21, lw: 7.6, hock: 11, belly: 14, leg: '#687086', pads: '#484c5c', claw: '#cfc4a4', tailAt: [-27, -40], headAt: [31, -50],
    gaze: gaze({ x: 11, y: -8.4, gap: 4.4, col: RED, glow: 8, a: .7 }),
    tailD: (c, p) => wag(c, 'wolftail', p, 4, 1, 36, (q, v) => q.tail * 16 * v * v, (c, p) => piece(c, `M5 -4 C-8 ${-8 + p.tail * 8} -22 ${-4 + p.tail * 14} -34 ${6 + p.tail * 16} L-27 ${5 + p.tail * 12} L-31 ${13 + p.tail * 14} L-21 ${8 + p.tail * 9} L-22 ${15 + p.tail * 9} C-14 ${8 + p.tail * 6} -4 7 3 6 Z`, FURD, { dx: 2, dy: 2.4 }), 3),
    body: (c, p) => {
      piece(c, 'M-30 -40 C-30 -51 -18 -51 -7 -49 C6 -52 17 -61 30 -57 C39 -53 38 -42 33 -33 C28 -22 16 -20 7 -26 C-1 -31 -9 -34 -17 -31 C-25 -27 -31 -32 -30 -40 Z', FUR, { dx: 5, dy: 4.4 }); line(c, 'M-2 -46 C1 -40 0 -36 -3 -32 M4 -47 C8 -40 7 -33 3 -28.6 M10 -48 C15 -41 14 -32 9 -26 M16 -49 C21 -42 20 -33 16 -26', dark(FUR, .55), 1.6); line(c, 'M-1 -45 C2 -40 1 -37 -1.6 -33.6 M5 -46 C9.4 -40 8.4 -34 4.6 -30 M11.4 -47 C16.4 -40 15.6 -33 11 -27.6', light(FUR, .22), .8);
      pelt(c, [[-28, -48], [-12, -49], [4, -51], [16, -57], [30, -59], [37, -50]], 13, FURD, { n: 12, side: -1, lay: -.7, body: 4, seed: 4 }); pelt(c, [[34, -44], [31, -34], [24, -26]], 9, FURL, { n: 5, side: -1, lay: -.4, body: 5, seed: 9 });
      line(c, 'M20 -60 C27 -53 33 -46 34 -38', INK, 8.6); line(c, 'M20 -60 C27 -53 33 -46 34 -38', '#3a2a20', 5); for (const [x, y, r] of [[23.6, -57, .2], [28.4, -51.6, .6], [32, -45.4, .9], [34, -39.6, 1.2]]) spike(c, x, y, r + .5, 9, 2.6, STEEL); dangle(c, p, 32, -37, 28, -18, 4, '#7b8088', 3);
    },
    head: wolfHead
  });

  /* ---- Cave bat ---- */
  const BAT = '#4a3a4e', SKINW = '#6e3038';
  function batWing(c, s, flap, col, web, o = {}) { // s: +1 near, -1 far
    const a = -flap * .95 * s, L = o.L || 40, tip = o.tip === undefined ? flap : o.tip; at(c, (o.x ?? 9) * s, o.y ?? 0, a, g => { g.scale(s, 1); part(g, null, 'batwing' + L + col + web, { b: (flap - tip) * .5 }, (z, q) => batSkin(z, q.b, L, col, web)); });
  }
  function batSkin(g, b, L, col, web) {
      const hx = L * .46, hy = -L * .34, ex = L * 1.24, ey = -L * (.06 - b * .6), f1 = [L * 1.06, L * (.5 + b * .5)], f2 = [L * .68, L * (.7 + b * .3)], f3 = [L * .3, L * .62], q = (a, b, k) => [(a[0] + b[0]) / 2 + (hx - (a[0] + b[0]) / 2) * k, (a[1] + b[1]) / 2 + (hy - (a[1] + b[1]) / 2) * k], m1 = q([ex, ey], f1, .3), m2 = q(f1, f2, .3), m3 = q(f2, f3, .3), m4 = q(f3, [0, L * .3], .16);
      piece(g, `M0 -5 Q${hx * .5} ${hy * .9} ${hx} ${hy} Q${L * .9} ${hy * 1.1} ${ex} ${ey} Q${m1[0]} ${m1[1]} ${f1[0]} ${f1[1]} L${f1[0] - 4} ${f1[1] - 7} L${f1[0] - 9} ${f1[1] - 2} Q${m2[0]} ${m2[1]} ${f2[0]} ${f2[1]} Q${m3[0]} ${m3[1]} ${f3[0]} ${f3[1]} L${f3[0] - 2} ${f3[1] - 9} L${f3[0] - 7} ${f3[1] - 3} Q${m4[0]} ${m4[1]} 0 ${L * .24} Z`, web, { dx: 3, dy: 4, in: z => { for (const e of [f1, f2, f3]) line(z, `M${hx} ${hy} Q${(hx + e[0]) / 2 + 4} ${(hy + e[1]) / 2 - 3} ${e[0]} ${e[1]}`, dark(web, .5), 2.2); } });
      tube(g, `M0 0 Q${hx * .5} ${hy * .8} ${hx} ${hy} Q${L * .9} ${hy * 1.1} ${ex} ${ey}`, col, L * .1, { ow: 3.4 }); at(g, hx, hy, -.5, z => piece(z, 'M-2 1 L.6 -11 L3 1 Z', BONE, { ow: 2.2, dx: 1, dy: 0, w: .8 }));
  }
  F.bat = flyer({
    box: { x: -84, y: -92, w: 168, h: 116 }, bob: 7, low: 10,
    draw(c, p) {
      at(c, p.x || 0, -28 + p.y, p.lean + p.tilt, g => {
        batWing(g, -1, p.flap, dark(BAT, .3), dark(SKINW, .3), { tip: p.tip }); batWing(g, 1, p.flap, BAT, SKINW, { tip: p.tip }); g.scale(p.sx, p.sy); for (const x of [-4, 5]) at(g, x, 9, .12 - p.sway * .2, z => part(z, F.bat, 'leg', p, h => { tube(h, 'M0 0 L0 8', BAT, 2.6, { ow: 2.6 }); for (const q of [-2.4, .6, 3]) line(h, `M0 8 l${q} 4.4`, BONE, 1.4); }));
        part(g, F.bat, 'body', p, (g, p) => { piece(g, 'M-12 -4 C-13 -15 -6 -19 1 -19 C10 -19 15 -13 14 -3 C13 8 7 14 1 14 C-6 14 -11 7 -12 -4 Z', BAT, { dx: 3.6, dy: 3.6 }); pelt(g, [[-9, -1], [-6, 7], [1, 11], [8, 7], [12, -1]], 5.4, light(BAT, .12), { n: 8, side: 1, lay: 0, body: 5, seed: 3 });
        piece(g, 'M-7 -14 C-13 -22 -15 -31 -13 -39 L-9 -33 L-7 -37 C-3 -31 1 -24 2 -17 Z', BAT, { ow: 3.2, dx: 2, dy: 1.6 }); fill(g, 'M-7 -17 C-11 -23 -12 -28 -11.4 -33 C-7 -29 -3.6 -23 -2 -18 Z', '#7a3a3a'); piece(g, 'M5 -16 C8 -25 13 -32 19 -36 L18 -30 L21 -31 C20 -23 17 -17 12 -13 Z', dark(BAT, .2), { ow: 3.2, dx: 2, dy: 1.6 });
        glare(g, p, { x: 3.4, y: -8, gap: 5, w: 3, h: 2.1, slant: 1.6, col: RED, core: '#ffe0b0' }); piece(g, 'M1.6 -4 L4 -7.4 L6.4 -4 L4.6 -2.4 Z', dark(BAT, .3), { ow: 1.6, s: 0, l: .2, w: .7 }); maw(g, -4.6, .6, 11.4, .2, { m: p.open, sag: 1, h: 2, gape: 6, n: 5, size: 2.6, low: 3 }); for (const x of [-.6, 6.6]) fill(g, `M${x - 1.4} .6 L${x + .2} ${6.4 + p.open * 1.6} L${x + 1.5} .8 Z`, '#efe4c4'); });
      });
    },
    glow(c, p) { if (!p.ko) at(c, p.x || 0, -28 + p.y, p.lean + p.tilt, g => gaze({ x: 3.4, y: -8, gap: 5, col: RED, glow: 8, a: .65 })(g, p)); }
  });

  /* ---- Cultist: a mask, a robe, and nothing that touches the ground ---- */
  const { flame, crack, lamp } = G, VI = '#c27bff', ROBE = '#432a5c', ROBED = '#2a1a3a', VFIRE = ['#5a2a9c', '#a45cff', '#f0dcff'];
  /* A staff with something dead on top */
  const staff = (c, o = {}) => { const L = o.L || 58; tube(c, `M1 ${o.low ?? 34} C-2 14 3 0 0 ${-L * .4} C-2 ${-L * .6} 2 ${-L * .8} 0 ${-L}`, o.col || '#4a3428', o.w || 4, { ow: 3.4 }); for (const y of [-4, 2, 8]) line(c, `M-2.4 ${y + 1} L2.6 ${y - 1}`, '#8f7a58', 1.4); if (o.top) o.top(c, -L); };
  F.cultist = person({
    adult: true, seated: true, box: { x: -60, y: -140, w: 156, h: 154 }, gait: 'glide', kind: 'castF', step: 40, stride: 9, hip: 32, sh: 58, sw: 11, al: [14, 14], aw: 9.4, lw: 8, gap: 6, hx: 6, hh: 72, hand: 4.6, rest: { an: [.7, 1.15, 1.6], af: [.95, .5, 3.02], lean: .1, tilt: -.05 }, armF: .1, skin: '#a9b0a0', claw: '#d8cba4', sleeve: ROBE, pants: ROBED, boot: ROBED, gaze: gaze({ x: 6, y: -4, gap: 5, col: VI, glow: 8, a: .7 }),
    back: (c, p) => { rags(c, p, -21, 18, -26, 26, ROBED, { n: 6, amp: 6, back: 7, seed: 21 }); },
    torso: (c, p) => {
      piece(c, 'M-12 -60 C-19 -46 -21 -30 -23 -16 L20 -16 C20 -32 17 -48 12 -60 C5 -66 -6 -66 -12 -60 Z', ROBE, { dx: 6, dy: 4, in: g => line(g, 'M-14 -44 Q-17 -28 -16 -14 M-4 -34 Q-6 -24 -5 -14 M14 -40 Q14 -28 12 -14', dark(ROBE, .45), 2) }); rags(c, p, -22, 20, -20, 21, ROBE, { n: 6, amp: 6, back: 6, seed: 23 });
      piece(c, 'M-3 -52 L8 -52 L10 -14 L4 -8 L-3 -14 Z', '#6e1f24', { ow: 3, dx: 2.4, dy: 2, in: g => line(g, 'M2.6 -46 L2.6 -38 M-.4 -42 L6 -42 M2.6 -31 L0 -26 L5.6 -26 Z M0 -20 L6 -20 M3 -23 L3 -16', '#d8c79a', 1.5) }); chain(c, -14, -50, 14, -46, 8, '#8a8f96', 7); chain(c, -14, -44, 14, -40, 8, '#8a8f96', 8);
      piece(c, 'M-17 -60 C-10 -68 12 -69 18 -60 C20 -54 18 -49 15 -47 L9 -53 L4 -47 L-1 -53 L-7 -46 L-11 -52 L-17 -47 C-20 -52 -19 -57 -17 -60 Z', ROBED, { ow: 3.2, dx: 3, dy: 2.4 }); disc(c, 2.6, -49, 4, 4.4, VI, { ow: 2.6, raw: true, dx: 1.4, dy: 1.4, w: 1.2 });
    },
    face: (c, p) => {
      const t = p.sway * 2.2; piece(c, `M-16 14 C-22 -4 -17 -19 -5 -25 C-3 -31 -9 ${-38 + t * .4} ${-21 + t} ${-40 + t} C-6 ${-45 + t * .3} 8 -39 12 -27 C21 -19 23 -3 19 14 C12 20 -9 20 -16 14 Z`, ROBE, { dx: 5, dy: 4, in: g => line(g, `M-2 -26 C-6 -32 -12 ${-37 + t * .5} -17 ${-39 + t} M-13 -6 C-14 2 -13 8 -11 14`, dark(ROBE, .45), 1.8) }); fill(c, 'M-9 13 C-13 -2 -9 -15 4 -19 C15 -17 20 -4 16 13 C10 17 -4 17 -9 13 Z', '#0b070d', true);
      piece(c, 'M-5.4 -10 C-3 -15 14 -15.6 17 -10 C18.6 -2 14.6 9 9.4 18 C7 21 3.4 21 1.4 17.6 C-3.4 9 -7 -2 -5.4 -10 Z', BONE, { ow: 3, dx: 2.6, dy: 2, w: 1.3 }); line(c, 'M6 -14 L6 -8 M12.6 -13 L11 -8 L13 -5 M2 14 L8.6 14.4', dark(BONE, .5), 1.2); fill(c, 'M-3 1 L.6 1 L-.4 9 L-1.4 6 Z M10 1 L13.4 1 L11.6 10 L11 5 Z', '#8f1f1a'); fill(c, 'M5.4 1 L4 6 L8 6 Z M2.6 10 L9.4 10 L8.6 11.8 L3.2 11.8 Z', INK);
      glare(c, p, { x: 6, y: -4, gap: 5, w: 3, h: 1.9, slant: 1.4, col: VI, core: '#fdf2ff', hole: '#160a1c' });
    },
    off: (c, p) => staff(c, { L: 50, top: (g, y) => { for (const m of [-1, 1]) at(g, 0, y - 6, 0, q => { q.scale(m, 1); piece(q, 'M4 -3 C12 -5 17 -12 14 -22 C22 -14 21 -2 9 3 Z', dark(BONE, m < 0 ? .22 : .08), { ow: 2.8, dx: 1.4, dy: 1.4, w: 1 }); }); skull(g, 0, y - 6, 1.12, 0, { hole: '#1a0a24', crack: true }); dangle(g, p, -4, y + 4, -8, y + 17, 3, '#8a8f96', 2); } }),
    glow: (c, p, n, f) => { const k = p.k, up = p.fx; at(c, f[4], f[5], Math.PI - f[6], g => { flame(g, 0, -68, 17 + up * 16, k, VFIRE); halo(g, 0, -72, 22 + up * 24, VI, .5 + up * .4); halo(g, -2, -57, 6, VI, .8); halo(g, 4, -57, 6, VI, .8); }); halo(c, 2.6, -49, 10, VI, .55); }
  });

  /* ---- Shaman: the skull of a stag, the feathers of crows, and green fire ---- */
  const SH = '#6f8a58', GR = '#8dff4a', GFIRE = ['#1f7a2a', '#58d83a', '#eaffb8'], CROW = '#23212c';
  F.shaman = person({
    adult: true, box: { x: -78, y: -146, w: 184, h: 160 }, gait: 'stalk', crouch: 1.6, kind: 'castF', special: 'castF', step: 32, stride: 14, lift: 9, bounce: 4, hip: 27, sh: 50, sw: 10, al: [14, 14], aw: 6.8, lw: 7.6, gap: 6.6, hx: 11, hh: 62, hand: 4.8, rest: { an: [.8, 1, 1.6], af: [1, .55, 3.02], lean: .28, tilt: -.24, fn: [-3, 0, 0], ff: [4, 0, 0] }, armF: .12, skin: SH, pants: SH, boot: SH, bare: true, claw: '#d8cba4', gaze: gaze({ x: 7, y: -4, gap: 5.6, col: GR, glow: 9, a: .75 }),
    back: (c, p) => { for (const [x, y, r, l] of [[-9, -44, -2.5, 36], [-11, -40, -2.75, 34], [-11, -36, -3, 30], [-8, -46, -2.2, 34]]) loose(c, 'crowfeather' + l, p, { x, y, turn: q => r + Math.PI + q.sway * .05 }, g => piece(g, `M-3 0 C-7 ${l * .4} -5 ${l * .8} 0 ${l} C5 ${l * .8} 6 ${l * .4} 3 0 Z`, CROW, { ow: 2.8, dx: 1.6, dy: 1, w: 1, in: q => line(q, `M0 0 L0 ${l}`, '#4a4a5c', 1) })); },
    torso: (c, p) => {
      piece(c, 'M-11 -50 C-16 -42 -14 -31 -9 -24 L8 -24 C12 -31 13 -43 10 -52 C4 -57 -5 -56 -11 -50 Z', SH, { dx: 4, dy: 3 }); line(c, 'M-1 -40 Q3 -38 8 -40 M-1 -36 Q3 -34 8 -36 M0 -32 Q3 -30 7 -32', dark(SH, .45), 1.3); line(c, 'M-6 -44 L-2 -30 M-9 -42 L-5 -30', '#c9c2a8', 1.6);
      rags(c, p, -11, 11, -27, 21, '#5a3d2c', { n: 5, amp: 4, seed: 31 }); belt(c, -29, 10.6, '#33241a', null); for (const [x, q, l] of [[-7, .1, 9], [0, 0, 11], [7, -.1, 9]]) swing(c, 'shstring' + x, p, x, -26, z => z.sway * -1.8 / l, h => { line(h, `M${x} -26 L${x} ${-26 + l}`, '#8f7a58', 1.4); at(h, x, -24 + l, q, g => { if (x) tooth(g, 0, 0, 1.1, -1); else skull(g, 0, 3, .6); }); });
      pelt(c, [[-15, -46], [-6, -51], [6, -52], [15, -48]], 13, CROW, { n: 9, side: 1, lay: 0, body: 6, seed: 5 }); trophies(c, -9, -47, 11, -47, 6, 6);
    },
    face: (c, p) => {
      const m = p.open; for (const [s, k] of [[-1, .24], [1, 0]]) at(c, s > 0 ? -6 : 11, -14, 0, g => { g.scale(s > 0 ? -1 : 1, 1); const h = dark('#b7a27a', k), e = { ow: 3, s: .24, l: .3 }; tube(g, 'M0 2 C8 -8 16 -16 17 -30', h, 4, e); tube(g, 'M9 -8 C15 -8 21 -12 24 -18', h, 3, e); tube(g, 'M14 -16 C18 -18 24 -24 25 -31', h, 2.8, e); tube(g, 'M17 -30 C17 -34 15 -38 12 -40', h, 2.6, e); });
      pelt(c, [[-13, 6], [-13, -6], [-8, -15]], 13, CROW, { n: 6, side: 1, lay: -.4, body: 7, seed: 8 }); fill(c, `M-8 2 C-8 12 0 ${18 + m * 5} 9 ${18 + m * 6} C14 ${14 + m * 4} 15 8 14 2 Z`, SH); maw(c, 0, 10, 15, 10, { m, sag: 1.4, h: 1.8, n: 5, size: 2.4 });
      piece(c, 'M-12 -8 C-12 -16 -4 -19 4 -19 C12 -19 18 -15 18 -8 C18 -2 17 2 19 7 C20 12 18 16 14 16 C11 16 10 12 6 11 C1 10 0 6 -4 4 C-9 3 -12 -3 -12 -8 Z', '#d3c7a2', { dx: 3.6, dy: 3.2, in: g => { line(g, 'M5 -18 L4 -11 L7 -8 M-3 -17 L-4 -13', INK, 1.2); } }); fill(c, 'M12 4 L10.6 10 L13 12 Z M16.6 5 L16.4 12 L18.4 10 Z', INK); line(c, 'M-9 -12 L-2 -10 M12 -11 L17 -12', '#8f1f1a', 2);
      glare(c, p, { x: 7, y: -4, gap: 5.6, w: 2.7, h: 2.3, slant: 1, col: GR, core: '#f4ffd8', hole: '#0d140a' });
    },
    off: (c, p) => staff(c, { L: 50, col: '#6a5138', top: (g, y) => { for (const m of [-1, 1]) at(g, 0, y, 0, q => { q.scale(m, 1); piece(q, 'M0 4 C10 2 15 -6 11 -17 C9 -10 6 -6 0 -5 Z', dark(BONE, m < 0 ? .2 : .06), { ow: 2.8, dx: 1.4, dy: 1.2, w: 1 }); }); for (const [x, l] of [[-7, 13], [6, 10]]) swing(g, 'shskull' + x + '|' + y, p, x * .4, y + 6, z => z.sway * -2.4 / l, h => { line(h, `M${x * .4} ${y + 6} L${x} ${y + 6 + l}`, '#8f7a58', 1.4); skull(h, x, y + 10 + l, .56); }); line(g, `M-4 ${y + 7} L4 ${y + 5} M-4 ${y + 10} L4 ${y + 8}`, '#b9a98a', 1.6); } }),
    glow: (c, p, n, f) => { const up = p.fx; at(c, f[4], f[5], Math.PI - f[6], g => { flame(g, 0, -57, 21 + up * 18, p.k, GFIRE); halo(g, 0, -62, 26 + up * 26, GR, .5 + up * .4); }); }
  });

  /* ---- Kobold digger: half rat, half dog, all hunger ---- */
  const KO = '#96704e';
  F.kobold = person({
    adult: true, box: { x: -78, y: -106, w: 158, h: 122 }, gait: 'scuttle', kind: 'swing', step: 30, stride: 11, lift: 9, bounce: 4, hip: 22, sh: 41, sw: 8.6, al: [12, 12], aw: 7, lw: 7.6, gap: 6, hx: 10, hh: 48, hand: 5.2, sweep: 28, armN: .16, rest: { an: [.3, 1.95, 3.95], af: [.35, 1, 1.4], lean: .38, tilt: -.36, fn: [-3, 0, 0], ff: [4, 0, 0] }, skin: KO, pants: KO, boot: '#5a4232', bare: true, claw: '#cfc4a4', toe: .94, gaze: gaze({ x: 8.4, y: -7, gap: 4.6, col: '#ffe14a', glow: 6 }),
    back: (c, p) => { wag(c, 'kotail', p, -8, -22, 33, (q, v) => q.sway * 7 * v * v, (c, p) => { tube(c, `M-8 -24 C-22 -22 -30 ${-10 + p.sway * 3} -40 ${-14 + p.sway * 7}`, '#8a5a4a', 4.4, { ow: 3.4 }); for (let i = 0; i < 4; i++) line(c, `M${-16 - i * 5} ${-19 + i * 1.6 + p.sway * i * .8} l1 5`, dark('#8a5a4a', .5), 1.2); }); piece(c, 'M-20 -44 C-26 -34 -24 -22 -16 -20 L-5 -22 L-4 -42 C-9 -49 -16 -49 -20 -44 Z', '#4b3a2c', { ow: 3.4, dx: 3, dy: 3 }); rod(c, -20, -30, -8, -54, WOOD, 2.6, { ow: 2.6 }); for (const x of [-20, -14]) tube(c, `M${x} -45 L${x - 4} -54`, '#d9c9a0', 3, { ow: 2.6 }); },
    torso: (c, p) => { piece(c, 'M-10 -42 C-15 -35 -12 -26 -8 -20 L8 -20 C11 -27 12 -36 9 -43 C3 -48 -5 -47 -10 -42 Z', KO, { dx: 4, dy: 3 }); line(c, 'M0 -33 Q4 -31.4 8 -33 M0 -29 Q4 -27.4 8 -29 M1 -25 Q4 -23.8 7 -25.2', dark(KO, .45), 1.3); rags(c, p, -9, 9, -23, 14, '#4a3b30', { n: 4, amp: 3, seed: 41 }); line(c, 'M-10 -41 L9 -24', INK, 6); line(c, 'M-10 -41 L9 -24', '#33241a', 3.4); belt(c, -24.6, 9.6, '#33241a'); lamp(c, 7, -13, .9); },
    face: (c, p) => {
      const m = p.open, j = m * .5; piece(c, 'M9 -13 L13 -28 L18 -23 L17 -10 Z', dark(KO, .28), { ow: 3, dx: 1.4, dy: 1.6 }); at(c, 5, 2, j, g => { piece(g, 'M-6 -1 L17 0 L21 2 C15 7 4 8 -5 5 Z', dark(KO, .16), { ow: 3, dx: 1.8, dy: 1.4 }); for (const x of [6, 10, 14, 17.6]) fill(g, `M${x - 1.3} 1.4 L${x} -2.8 L${x + 1.3} 1.4 Z`, '#e2d6b4'); });
      piece(c, 'M-12 -7 C-12 -15 -4 -18 3 -17 C10 -16 14 -11 18 -8 L28 -5 C31 -3.6 31 -.4 28 .6 L12 3 C5 7 -3 7 -8 4 C-12 1 -13 -3 -12 -7 Z', KO, { dx: 3, dy: 3 }); line(c, 'M15 -6 L17 -3 M19 -5 L20.6 -2.4', dark(KO, .5), 1.2); fill(c, oval(28.6, -3, 2.4, 2), '#3a1c1c', true); for (const x of [15, 19, 23]) fill(c, `M${x - 1.4} 1 L${x} 5.4 L${x + 1.3} .8 Z`, '#e8dcbb'); fill(c, 'M25.4 0 L26.4 6 L28.6 0 Z', '#e8dcbb'); line(c, 'M23 -1 L33 3 M23 -2 L34 -1', 'rgba(230,220,190,.5)', .8);
      glare(c, p, { x: 8.4, y: -7, gap: 4.6, w: 2.9, h: 2.2, slant: 1, col: '#ffe14a', far: .7 }); piece(c, 'M-8 -11 C-14 -18 -19 -20 -26 -20 L-21 -15 L-24 -12 L-17 -11 C-14 -6 -10 -4 -6 -5 Z', KO, { ow: 3, dx: 1.8, dy: 1.8 }); fill(c, 'M-10 -10 C-14 -14 -17 -16 -21 -17 C-18 -12 -14 -8 -9 -7.4 Z', '#6a322a');
      piece(c, 'M-12 -14 C-12 -23 -4 -26 2 -26 C9 -26 13 -22 13 -16 L17 -13.6 L15 -12 L-13 -12.4 Z', '#7d828a', { ow: 3.2, dx: 3.4, dy: 2.6 }); bolts(c, [[-8, -14.6], [0, -15], [8, -15]]); slab(c, 0, -32, 5, 7, '#d9ccaa', 1, { ow: 2.4, dx: 1.2, dy: 1 }); },
    item: c => { rod(c, 0, 14, 0, -26, WOOD, 3.6, { ow: 3.2 }); piece(c, 'M-22 -20 C-14 -30 -6 -33 0 -33 C8 -33 16 -29 21 -19 C14 -24 8 -26 0 -26 C-8 -26 -14 -24 -22 -20 Z', IRON, { ow: 3.2, dx: 1.6, dy: 2, w: 1.1 }); slab(c, -3, -34, 6, 10, '#4a3324', 1, { ow: 2.6, dx: 1.4, dy: 1 }); },
    glow: (c, p) => { halo(c, 7, -13, 15, '#ffb347', .6); if (p.ko) return; at(c, 10 + p.nod, -48, p.tilt, g => { flame(g, 2.6, -32, 11, p.k); halo(g, 2.6, -36, 16, '#ffb347', .65); }); }
  });

  /* ---- Imp: burnt black, still glowing inside ---- */
  const COAL = '#3a2b2e', HEAT = '#ff7a1f';
  F.imp = flyer({
    box: { x: -72, y: -88, w: 146, h: 104 }, bob: 8, low: 12,
    draw(c, p) {
      at(c, p.x || 0, -28 + p.y, p.lean + p.tilt + .1, g => {
        batWing(g, -1, p.flap, dark(COAL, .25), '#5a1c14', { tip: p.tip, L: 28, x: 5, y: -4 }); batWing(g, 1, p.flap, COAL, '#8a2a16', { tip: p.tip, L: 28, x: 5, y: -4 }); g.scale(p.sx, p.sy); part(g, F.imp, 'tail', p, (g, p) => wag(g, 'imptail', p, -4, 12, 22, (q, v) => q.sway * 5 * v * v, (g, p) => { tube(g, `M-4 10 C-12 16 -16 ${22 + p.sway * 3} -24 ${20 + p.sway * 5}`, COAL, 3, { ow: 3 }); at(g, -24, 20 + p.sway * 5, -1.9, q => piece(q, 'M-4 0 L0 -9 L4 0 Z', COAL, { ow: 2.6, dx: 1, dy: 0, w: .8 })); }, 3));
        const pull = p.fx * 4; limb2(g, -5, 7, -9 - pull, 12, -5 - pull, 18 + p.sway, 4, COAL); limb2(g, 3, 8, 0, 14, 5, 19 - p.sway, 4, dark(COAL, .1));
        part(g, F.imp, 'body', p, g => { piece(g, 'M-9 -5 C-12 2 -9 9 -4 12 L4 12 C9 8 10 1 8 -5 C4 -9 -5 -9 -9 -5 Z', COAL, { dx: 3, dy: 2.4 }); crack(g, 'M-3 -3 L-1 2 L-4 6 M5 -2 L3 3 L5 8', 1.4); }); const r = p.fx; limb2(g, -8, -3, -14 + r * 6, 2 - r * 5, -8 + r * 18, 7 - r * 9, 3.6, COAL); limb2(g, 7, -3, 13, 1 - r * 4, 16 + r * 6, -3 - r * 3, 3.6, COAL); R.talon(g, -8 + r * 18, 7 - r * 9, .6 + r, 3.2, COAL, HEAT); R.talon(g, 16 + r * 6, -3 - r * 3, 1.7, 3.2, COAL, HEAT);
        at(g, 3, -14, 0, g => part(g, F.imp, 'head', p, (q, p) => {
          for (const [s, x] of [[-1, 9], [1, -7]]) at(q, x, -7, 0, z => { z.scale(-s, 1); piece(z, 'M-3 3 C-1 -4 5 -9 12 -11 C16 -17 14 -21 11 -25 C20 -21 22 -11 15 -5 C10 -1 5 3 2 5 Z', s < 0 ? '#5a4638' : '#7a6048', { ow: 2.8, dx: 1.4, dy: 1.4, w: 1 }); });
          piece(q, `M-11 -3 C-12 -10 -5 -13 2 -13 C10 -13 14 -9 14 -3 L16 1 L13 5 C11 ${10 + p.open * 4} 6 ${13 + p.open * 4} 2 ${12 + p.open * 4} C-4 ${10 + p.open * 2} -10 5 -11 -3 Z`, COAL, { dx: 3, dy: 2.6 }); piece(q, 'M-9 -2 C-15 -6 -20 -7 -25 -5 L-20 -2 L-22 1 L-10 3 Z', COAL, { ow: 2.8, dx: 1.4, dy: 1.4 });
          const m = p.open, d = `M-5 4 Q5 6 13 3 Q10 ${9 + m * 7} 4 ${8 + m * 7} Q-2 ${7 + m * 6} -5 4 Z`; piece(q, d, HEAT, { ow: 2.4, raw: true, s: 0, l: 0, in: z => { fill(z, oval(5, 7 + m * 3, 5, 2 + m * 2), '#ffe08a', true); for (const x of [-2, 2, 6, 10]) { fill(z, `M${x - 1.6} 3.4 L${x} ${7 + m} L${x + 1.6} 3.4 Z`, '#1a0d0c', true); fill(z, `M${x} ${9.6 + m * 7} L${x + 1.6} ${5.6 + m * 5} L${x + 3} ${9.6 + m * 7} Z`, '#1a0d0c', true); } } });
          glare(q, p, { x: 5.4, y: -3.4, gap: 4.6, w: 2.8, h: 2, slant: 1.7, col: '#ffb02a' }); crack(q, 'M-6 -9 L-3 -6 L-5 -2', 1.2);
        }));
      });
    },
    glow(c, p) { at(c, p.x || 0, -28 + p.y, p.lean + p.tilt + .1, g => { halo(g, 0, 2, 18, HEAT, .3); if (!p.ko) { halo(g, 8, -8, 12, HEAT, .5); at(g, 3, -14, 0, q => gaze({ x: 5.4, y: -3.4, gap: 4.6, glow: 6 })(q, p)); } if (p.fx > .1) { flame(g, 12 + p.fx * 6, -4, 12 * p.fx, p.k); halo(g, 14, -8, 18 * p.fx, HEAT, .7); } }); }
  });
  /* a thin arm or leg for whoever has no skeleton of his own */
  function limb2(c, x0, y0, xm, ym, x1, y1, w, col, o) { R.limb(c, x0, y0, xm, ym, x1, y1, w, col, { ow: 3.2, ...o }); }

  /* ---- Magma brute: a mountain that has started to walk ---- */
  const ROCK = '#4a4044', ROCKD = '#332c31';
  const slabs = (c, list) => { for (const [d, col = ROCK, o] of list) piece(c, d, col, { ow: 3.4, dx: 3, dy: 3, w: 1.5, ...o }); };
  F.magma = person({
    adult: true, box: { x: -82, y: -142, w: 172, h: 158 }, gait: 'lumber', kind: 'slam', step: 36, stride: 15, lift: 8, bounce: 5, hip: 29, sh: 62, sw: 22, al: [19, 20], aw: 13, lw: 14, gap: 11, hx: 11, hh: 66, hand: 10, hw: 9, armN: .3, rest: { an: [.25, .5, 2], af: [.4, .5, 1.6], lean: .18, tilt: -.1, fn: [-4, 0, 0], ff: [5, 0, 0] }, skin: ROCK, pants: ROCKD, boot: ROCKD, sleeve: '#a83412', gaze: gaze({ x: 7, y: -5, gap: 6.4, col: '#ffb02a', glow: 9, a: .6 }),
    foot: (c, col) => { piece(c, 'M-9 -8 L5 -9 L13 -2 L14 4.6 L-10 4.6 L-11 -2 Z', col, { dx: 3, dy: 2.4 }); crack(c, 'M-3 -8 L0 -3 L-2 2', 1.4); },
    torso: (c, p) => {
      piece(c, 'M-24 -64 C-32 -50 -28 -36 -18 -27 L16 -27 C26 -36 31 -52 24 -66 C10 -75 -10 -74 -24 -64 Z', '#b8370f', { raw: true, dx: 6, dy: 5, s: .3, l: 0 }); fill(c, oval(3, -46, 13, 15), '#ff8a1f', true); fill(c, oval(3, -46, 7, 9), '#ffdc6a', true);
      slabs(c, [['M-26 -66 L-8 -74 L-3 -61 L-13 -53 L-28 -51 Z'], ['M-5 -74 L14 -73 L26 -64 L18 -54 L5 -58 Z'], ['M-29 -48 L-13 -50 L-9 -39 L-19 -31 L-27 -39 Z', ROCKD], ['M20 -52 L29 -58 L27 -42 L18 -32 L12 -40 Z', ROCKD], ['M-8 -36 L4 -32 L12 -37 L16 -27 L-17 -27 Z']]); line(c, 'M-20 -62 L-16 -57 M12 -68 L16 -62 M-22 -44 L-18 -40', light(ROCK, .25), 1.2);
    },
    front: (c, p) => { for (const [x, y, r, l] of [[-22, -66, -.7, 17], [-13, -72, -.3, 21], [17, -71, .4, 17], [25, -64, .8, 13]]) at(c, x, y, r, g => piece(g, `M-6 3 L-3 ${-l * .7} L1 ${-l} L4 ${-l * .5} L7 3 Z`, ROCKD, { ow: 3.2, dx: 2.4, dy: 1, w: 1.2 })); },
    face: (c, p) => {
      const m = p.open; fill(c, `M-9 2 L16 2 L13 ${14 + m * 7} L-5 ${14 + m * 7} Z`, '#ff8a1f', true); fill(c, `M-4 4 L13 4 L10 ${11 + m * 6} L-1 ${11 + m * 6} Z`, '#ffe08a', true);
      piece(c, `M-9 ${8 + m * 6} L-5 ${6 + m * 7} L-3 ${10 + m * 7} L1 ${6 + m * 7} L4 ${10 + m * 7} L8 ${6 + m * 7} L11 ${10 + m * 7} L16 ${6 + m * 6} L14 ${15 + m * 7} L5 ${19 + m * 7} L-6 ${15 + m * 7} Z`, ROCKD, { ow: 3, dx: 2, dy: 1.8 }); piece(c, 'M-13 0 L-12 -11 L-4 -17 L8 -17 L17 -12 L19 0 L15 5 L12 1.4 L8.6 6 L5 1.6 L1 6 L-3 2 L-7 6 L-10 3 Z', ROCK, { dx: 3.6, dy: 3 }); crack(c, 'M2 -17 L4 -12 L1 -9 M-9 -9 L-5 -10', 1.4);
      glare(c, p, { x: 7, y: -5, gap: 6.4, w: 4.4, h: 3.2, slant: 2.2, col: '#ffb02a', hole: '#1c0c0a' });
    },
    palm: (c, far) => { const q = far ? ROCKD : ROCK; slabs(c, [['M-11 -5 L8 -7 L13 2 L11 13 L-2 17 L-12 11 Z', q]]); line(c, 'M-5 16 L-4 8 M2 16.6 L2 8 M8 14 L7.6 7', INK, 1.8); crack(c, 'M-7 -4 L-3 1 L-7 5 M4 -5 L6 0', 1.5); },
    brace: (c, far, L) => { slabs(c, [[`M-9 ${L * .1} L8 ${L * .06} L10 ${L * .5} L7 ${L * .9} L-8 ${L * .92} L-10 ${L * .5} Z`, far ? ROCKD : ROCK]]); crack(c, `M-3 ${L * .2} L1 ${L * .45} L-3 ${L * .7}`, 1.6); }, cap: c => { slabs(c, [['M-13 6 L-14 -7 L-4 -14 L9 -11 L14 0 L8 8 Z']]); crack(c, 'M-5 -9 L-1 -3 L-6 2', 1.5); },
    glow: (c, p, n, f) => { halo(c, 3, -46, 32, HEAT, .45 + p.fx * .3); for (const a of [n, f]) halo(c, a[4], a[5], 15, HEAT, .3 + p.fx * .4); }
  });

  /* ---- Boar rider ---- */
  const BR = '#3f322d', BRD = '#241c1c';
  const BOARGOB = person({ ...GOBLIN, tag: 'boargob', seated: true, hip: 12, sh: 32, hh: 43, rest: { an: [.9, .75, 1.5], af: [1.2, .5, 1.6], lean: .2, tilt: -.18 }, cap: c => pauldron(c, 0, -1, '#5c5148', .62, { spikes: [[-5, -8, -.5], [3, -10, .1]] }), item: c => at(c, 0, 0, 0, g => G.spear(g, { len: 40 })), torso: (c, p) => { c.save(); c.translate(0, 13); gobBody(c, p); c.restore(); }, face: (c, p) => gobFace(c, p, { hat: g => { piece(g, 'M-15 -8 C-16 -18 -7 -23 2 -23 C11 -23 18 -18 18 -9 L13 -10.4 L9 -7 L5 -10.4 L-5 -9.6 Z', '#5f636b', { ow: 3.2, dx: 3.4, dy: 2.6 }); spike(g, 1, -22, 0, 11, 3); } }), box: null }), LANCER = { ...BOARGOB, kind: 'thrust' };
  /* Whoever is thrown out of the saddle: only ever seen falling */
  const FALLEN = { idle: 1, walk: 1, attack: 1, special: 1, own: 1, fidget: 1, die2: 1 };
  F.raider = person({ ...GOBLIN, frames: FALLEN, box: { x: -66, y: -104, w: 146, h: 118 }, rest: BOARGOB.rest, cap: BOARGOB.cap, torso: (c, p) => gobBody(c, p), face: BOARGOB.face });
  F.boar = beast({
    box: { x: -80, y: -124, w: 204, h: 138 }, step: 48, stride: 20, lift: 10, bounce: 6, hip: 27, len: 22, lw: 9.4, hock: 9, belly: 17, leg: BR, tailAt: [-34, -42], headAt: [34, -38], gaze: gaze({ x: 9, y: -7, gap: 5, col: RED, glow: 7, a: .7 }),
    hoof: (c, far) => piece(c, 'M-4.6 -6 L4.6 -6 L7.4 4.6 L1.4 4.6 L.8 0 L-.2 4.6 L-6 4.6 Z', far ? '#171214' : '#1f1819', { ow: 3.4, dx: 1.8, dy: 1.4, w: 1.1 }),
    tailD: (c, p) => wag(c, 'boartail', p, 4, 0, 18, (q, v) => q.tail * 8 * v * v, (c, p) => { tube(c, `M4 0 C-6 -4 -12 ${p.tail * 8} -14 ${10 + p.tail * 8}`, BR, 3, { ow: 3 }); piece(c, `M-16 ${8 + p.tail * 8} L-12 ${8 + p.tail * 8} L-13 ${19 + p.tail * 9} L-19 ${17 + p.tail * 9} Z`, BRD, { ow: 2.6, dx: 1, dy: 1 }); }, 3),
    body: (c, p) => {
      piece(c, 'M-36 -36 C-37 -52 -20 -58 -4 -58 C16 -60 38 -56 42 -40 C44 -26 32 -16 14 -15 L-14 -16 C-28 -18 -36 -26 -36 -36 Z', BR, { dx: 6, dy: 6 }); for (const [x, y] of [[-24, -34], [-12, -26], [2, -30], [14, -24], [-4, -40], [-20, -44]]) line(c, `M${x} ${y} l-6 4 M${x + 4} ${y + 1} l-6 4`, dark(BR, .5), 1.4);
      pelt(c, [[-34, -46], [-18, -56], [4, -59], [24, -59], [40, -49]], 14, BRD, { n: 13, side: -1, lay: -.6, body: 5, seed: 6 });
      piece(c, 'M16 -57 C30 -58 41 -50 43 -38 L38 -26 L22 -30 L14 -44 Z', '#5f636b', { ow: 3.4, dx: 4, dy: 3.4, in: g => { line(g, 'M18 -44 L42 -42', INK, 1.4); } }); bolts(c, [[20, -51], [37, -44], [25, -33]]); spike(c, 30, -53, .5, 12, 3.4, STEEL); spike(c, 38, -45, .95, 11, 3.2, STEEL);
      piece(c, 'M-16 -60 C-6 -66 8 -66 15 -60 L18 -44 C8 -39 -8 -39 -18 -44 Z', '#6b2620', { ow: 3.4, dx: 3, dy: 3, in: g => line(g, 'M-15 -48 C-6 -43 8 -43 16 -48', '#b08a3e', 1.6) }); line(c, 'M-2 -42 L-2 -16', INK, 6); line(c, 'M-2 -42 L-2 -16', '#33241a', 3.4);
    },
    head: (c, p) => {
      const m = p.open; piece(c, 'M2 -14 L-3 -26 L6 -22 L12 -13 Z', BRD, { ow: 3, dx: 1.4, dy: 1.4 }); piece(c, `M-2 8 L20 8 L26 ${10 + m * 6} C20 ${17 + m * 8} 6 ${17 + m * 6} -4 14 Z`, dark(BR, .18), { ow: 3.2, dx: 2, dy: 1.6 }); if (m > .2) fill(c, `M2 8 L22 8 L22 ${9 + m * 6} L4 ${10 + m * 5} Z`, '#5a1518');
      piece(c, 'M-15 -6 C-15 -17 -4 -20 6 -18 C15 -16 22 -9 29 -5 L33 4 L30 10 C20 13 4 14 -6 12 C-13 9 -15 2 -15 -6 Z', BR, { dx: 4, dy: 4 }); disc(c, 31, 2.4, 5, 7.4, '#6a4a44', { ow: 3.2, dx: 1.6, dy: 1.8, rot: -.2 }); fill(c, oval(32, 0, 1.4, 2.1) , INK); fill(c, oval(31.6, 5, 1.3, 1.8), INK); line(c, 'M20 -7 L22 -1 M24 -5 L25.6 0', dark(BR, .55), 1.3);
      piece(c, 'M-8 -19 C2 -23 12 -20 22 -12 L27 -7 L18 -3 L10 -3 L6 -9 L-6 -10 Z', '#5f636b', { ow: 3.2, dx: 3, dy: 2.4, in: g => { line(g, 'M-6 -15 L24 -8', light(IRON, .3), 1.1); } }); spike(c, 8, -19, .3, 12, 3.4, STEEL); bolts(c, [[-3, -14], [19, -8.6]]); glare(c, p, { x: 9, y: -7, gap: 5, w: 2.8, h: 1.8, slant: 1.3, col: RED, core: '#ffd8a0', far: .7 });
      piece(c, 'M12 9 C12 1 18 -8 28 -12 C24 -6 22 2 21 9 Z', BONE, { ow: 3, dx: 1.6, dy: 1.4 }); piece(c, 'M22 9 C24 3 29 -2 36 -4 C32 0 30 5 29 10 Z', dark(BONE, .12), { ow: 2.8, dx: 1.4, dy: 1.2 }); piece(c, 'M-10 -14 L-20 -25 L-11 -24 L-1 -17 Z', BR, { ow: 3, dx: 1.6, dy: 1.6 }); pelt(c, [[-13, 8], [-14, -4], [-9, -15]], 9, BRD, { n: 5, side: 1, lay: -.4, body: 5, seed: 3 });
      line(c, 'M20 3 C8 8 -6 2 -22 -16', INK, 4.4); line(c, 'M20 3 C8 8 -6 2 -22 -16', '#5a4030', 2);
    },
    mates: p => { p.mate = R.pose(p.ko ? 'hurt' : p.anim === 'attack' ? 'attack' : 'idle', p.k, LANCER); p.mate.sway = p.sway; },
    rider: (c, p) => { if (p.fall) return; c.save(); c.translate(-2, -46); c.scale(.96, .96); BOARGOB.draw(c, p.mate); c.restore(); }
  });

  /* ---- Wyvern rider: black iron on torn wings ---- */
  const WY = '#657d50', WYD = '#43543c', WEB = '#9a4038';
  function dragonWing(c, s, flap, col, web, o = {}) { // bigger, with fingers; s: 1 near, -1 far
    const L = o.L || 62, tip = o.tip === undefined ? flap : o.tip; at(c, o.x || 0, o.y || 0, -flap * .62, g => part(g, null, 'dragonwing' + L + col + web, { b: flap - tip }, (z, q) => dragonSkin(z, q.b, L, col, web)));
  }
  function dragonSkin(g, b, L, col, web) { const hx = -L * .28, hy = -L * .56, e = [-L * 1.02, -L * (.94 - b * .5)], f1 = [-L * 1.22, -L * (.3 - b * .45)], f2 = [-L * .98, L * (.12 + b * .3)], f3 = [-L * .56, L * (.26 + b * .1)], mid = (p, q, k) => [(p[0] + q[0]) / 2 + (hx - (p[0] + q[0]) / 2) * k, (p[1] + q[1]) / 2 + (hy - (p[1] + q[1]) / 2) * k], a = mid(e, f1, .26), d = mid(f1, f2, .26), h = mid(f2, f3, .24), z = mid(f3, [L * .16, L * .2], .1);
      piece(g, `M${L * .06} -3 L${hx} ${hy} L${e[0]} ${e[1]} Q${a[0]} ${a[1]} ${f1[0]} ${f1[1]} L${f1[0] + 9} ${f1[1] - 1} L${f1[0] + 9} ${f1[1] + 8} Q${d[0]} ${d[1]} ${f2[0]} ${f2[1]} L${f2[0] + 9} ${f2[1] - 5} L${f2[0] + 12} ${f2[1] + 3} Q${h[0]} ${h[1]} ${f3[0]} ${f3[1]} Q${z[0]} ${z[1]} ${L * .16} ${L * .16} Z`, web, { dx: 4, dy: 5, in: q => { for (const f of [f1, f2, f3]) line(q, `M${hx} ${hy} Q${(hx + f[0]) / 2 - 6} ${(hy + f[1]) / 2 - 4} ${f[0]} ${f[1]}`, dark(web, .5), 2.8); } });
      tube(g, `M${L * .06} -2 L${hx} ${hy} L${e[0]} ${e[1]}`, col, L * .09, { ow: 3.8 }); at(g, hx, hy, -.3, q => piece(q, 'M-3 2 L1 -13 L4 2 Z', BONE, { ow: 2.6, dx: 1.2, dy: 0, w: .9 }));
  }
  const KNIGHT = person({ tag: 'skyknight', adult: true, seated: true, hip: 10, sh: 34, sw: 9, al: [12, 12], aw: 7.4, lw: 8, hx: 3, hh: 47, hand: 4.8, kind: 'thrust', rest: { an: [.7, .95, 1.5], af: [1, .8, 1.5], lean: .1 }, skin: '#3d4148', sleeve: '#3d4148', glove: '#2c2522', pants: '#33373f', boot: '#2a2d34', box: null,
    torso: c => { piece(c, 'M-11 -36 C-15 -26 -12 -14 -8 -8 L9 -8 C13 -16 14 -28 10 -37 C4 -41 -6 -41 -11 -36 Z', '#4e545c', { dx: 4, dy: 3, in: g => line(g, 'M1 -40 L2 -8 M-13 -20 Q1 -15 13 -21', INK, 1.4) }); belt(c, -11, 9.4, '#231b17', null); }, cap: c => pauldron(c, 0, -1, '#4e545c', .72, { spikes: [[-6, -8, -.6], [2, -11, 0]] }),
    face: (c, p) => { piece(c, 'M-9 6 C-12 -8 -5 -15 3 -15 C11 -15 15 -8 14 2 L12 9 L7 6 L5 11 L2 6 L-6 9 Z', '#4e545c', { ow: 3.4, dx: 3, dy: 2.6 }); fill(c, 'M-3 -4 L4 -1.4 L13 -4 L12 0 L6 1.6 L5 6 L3 1.6 L-2.6 -.4 Z', '#090507', true); glare(c, p, { x: 5, y: -2, gap: 3.8, w: 2.2, h: 1.2, slant: .8, col: visor, core: '#ffd0a0', hole: false }); for (const [x, r] of [[-3, -.7], [3, -.05], [9, .5]]) spike(c, x, -13 + Math.abs(x - 3) * .3, r, 12, 2.6, '#7a7f86'); },
    item: c => { rod(c, 0, 26, 0, -52, '#4a3a30', 4, { ow: 3.4 }); piece(c, 'M-4 -50 L-7 -56 L-2 -58 L0 -76 L3 -58 L8 -55 L4 -50 Z', STEEL, { ow: 3, dx: 2, dy: 0, w: 1.1 }); G.wrap(c, -44, -36, 2.4, '#8f1f1a'); }
  });
  F.knight = person({ ...KNIGHT, frames: FALLEN, seated: false, hip: 24, sh: 48, hh: 61, box: { x: -70, y: -112, w: 150, h: 126 }, torso: c => at(c, 0, -14, 0, KNIGHT.torso), item: null });
  F.wyvern = flyer({
    box: { x: -116, y: -138, w: 232, h: 158 }, bob: 8, low: 16, mates: p => { p.mate = R.pose(p.ko ? 'hurt' : p.anim === 'attack' ? 'attack' : 'idle', p.k, KNIGHT); },
    draw(c, p) {
      at(c, p.x || 0, -40 + p.y, p.lean * .7 + p.tilt, g => {
        dragonWing(g, -1, p.flap, dark(WY, .3), dark(WEB, .3), { x: 14, y: -10, L: 50, tip: p.tip }); g.scale(p.sx, p.sy);
        part(g, F.wyvern, 'tail', p, (g, p) => wag(g, 'wytail', p, -24, 3, 50, (q, v) => q.sway * 12 * v * v, (g, p) => { tube(g, `M-24 2 C-42 6 -54 ${2 + p.sway * 6} -72 ${8 + p.sway * 12}`, WY, 9, { ow: 4 }); tube(g, `M-46 ${5 + p.sway * 4} C-56 ${3 + p.sway * 7} -62 ${4 + p.sway * 9} -72 ${8 + p.sway * 12}`, WY, 5, { ow: 3.6 }); at(g, -72, 8 + p.sway * 12, -1.8, q => piece(q, 'M-7 2 L-2 -5 L0 -18 L3 -5 L8 2 Z', BONE, { ow: 3, dx: 1.6, dy: 0, w: 1 })); for (const [x, y] of [[-34, -3], [-46, 0], [-57, 1]]) spike(g, x, y + p.sway * (-x - 24) * .13, -.6, 9, 3, WYD); }));
        for (const [x, d] of [[-13, .26], [-5, 0]]) { limb2(g, x, 6, x - 6 + p.sway, 16, x + 3, 22 + p.sway * 2, 7, dark(WY, d), { shape: [1.6, 1.4, .9, .8, .7] }); R.talon(g, x + 3, 23 + p.sway * 2, .3, 5, dark(WY, d), BONE); }
        part(g, F.wyvern, 'body', p, g => piece(g, 'M-30 -4 C-28 -17 -8 -22 10 -21 C24 -20 32 -12 30 -2 C27 10 8 14 -8 12 C-22 11 -31 6 -30 -4 Z', WY, { dx: 5, dy: 5, in: q => { fill(q, 'M-24 6 C-6 14 16 11 30 -4 L30 14 L-24 16 Z', '#8a8264'); line(q, 'M-16 9 L-13 13 M-6 10 L-4 14 M4 10 L6 14 M14 7 L17 11', dark('#8a8264', .5), 1.5); } }));
        const nx = 47 + p.fx * 9, ny = -31 + p.fx * 7 + p.sway * 2; part(g, F.wyvern, 'neck', { fx: p.fx, s: p.sway * .5 }, (g, q) => { tube(g, `M20 -8 C34 -8 34 -24 ${40 + q.fx * 9} ${-28 + q.fx * 7 + q.s * 4}`, WY, 13, { ow: 4 }); for (const [x, y, r] of [[23, -20, -.2], [29, -25, -.1], [34, -32, .1]]) spike(g, x, y, r - .3, 10, 3, WYD); });
        at(g, nx, ny, p.tilt * .6 + p.open * -.14, q => part(q, F.wyvern, 'head', p, (q, p) => {
          at(q, -1, 4, p.open * .55, z => { piece(z, 'M-6 -2 L22 -1 L26 2 C18 8 4 9 -5 5 Z', dark(WY, .14), { ow: 3.2, dx: 2, dy: 1.6 }); for (const x of [6, 11, 16, 21]) fill(z, `M${x - 1.6} .6 L${x} -4 L${x + 1.6} .6 Z`, '#e2d6b4'); });
          for (const y of [0, 5]) tube(q, `M-6 ${-8 + y} C-14 ${-14 + y} -22 ${-15 + y} -30 ${-12 + y * 1.6}`, dark(BONE, .3 + y * .03), 4, { ow: 3 }); piece(q, 'M-12 -4 C-12 -12 -3 -15 6 -13 C16 -10 26 -8 32 -2 L31 4 L16 5 C6 8 -6 8 -11 3 Z', WY, { dx: 3, dy: 3 }); for (const x of [13, 18, 23, 28]) fill(q, `M${x - 1.6} 3.4 L${x} ${8.4 + (x === 28 ? 2 : 0)} L${x + 1.6} 3 Z`, '#e8dcbb'); fill(q, oval(28, -3.6, 1.5, 1), INK); line(q, 'M8 -10 L12 -5 M15 -8 L18 -4', dark(WY, .5), 1.3); glare(q, p, { x: 7, y: -5.6, gap: 4.2, w: 3, h: 1.7, slant: 1.4, col: '#ffb325', far: .6 });
        }));
        part(g, F.wyvern, 'saddle', p, g => { for (const x of [-16, -24]) spike(g, x, -15 + (x < -20 ? 4 : 0), -.5, 10, 3, WYD); piece(g, 'M-15 -20 C-6 -26 6 -26 13 -20 L14 -10 L-15 -10 Z', '#4a2a24', { ow: 3.2, dx: 2, dy: 2 }); });
        if (!p.fall) { g.save(); g.translate(-2, -14); g.scale(.92, .92); KNIGHT.draw(g, p.mate); g.restore(); part(g, F.wyvern, 'boot', p, g => { limb2(g, -3, -16, 3, -6, 0, 6, 8, '#33373f'); piece(g, 'M-5 4 L4 4 L10 9 L-6 10 Z', '#2a2d34', { ow: 3, dx: 1.4, dy: 1.2 }); }); }
        g.scale(1 / p.sx, 1 / p.sy); dragonWing(g, 1, p.flap, WY, WEB, { x: 6, y: -8, L: 58, tip: p.tip });
      });
    },
    glow(c, p) { if (!p.ko) at(c, p.x || 0, -40 + p.y, p.lean * .7 + p.tilt, g => halo(g, 52 + p.fx * 9, -37 + p.fx * 7, 9, '#ffb325', .55)); }
  });

  /* ---- Cyclops: one eye, and it is looking at you ---- */
  const CY = '#74808c';
  F.cyclops = person({
    adult: true, unit: .74, box: { x: -112, y: -196, w: 226, h: 210 }, gait: 'lumber', kind: 'slam', step: 56, stride: 20, lift: 10, bounce: 6, hip: 38, sh: 84, sw: 27, al: [24, 23], aw: 16, lw: 17, gap: 13, hx: 17, hh: 96, hand: 9, hw: 10, rest: { an: [.3, 2, 4], af: [.35, .6, 1.4], lean: .2, tilt: -.14, fn: [-5, 0, 0], ff: [6, 0, 0] }, armN: .12, skin: CY, pants: '#4a3a30', boot: CY, bare: true, claw: '#cfc4a4', toe: 1.5, gaze: (c, p) => { halo(c, 7, -5, 17, '#ffd23a', .55); },
    back: (c, p) => { rags(c, p, -20, 6, -80, 40, '#3a2c28', { n: 4, amp: 5, back: 8, seed: 51 }); },
    torso: (c, p) => {
      piece(c, 'M-31 -88 C-42 -72 -37 -48 -25 -36 L22 -36 C34 -48 40 -72 29 -90 C12 -101 -14 -100 -31 -88 Z', CY, { dx: 8, dy: 6 }); line(c, 'M-22 -72 C-12 -62 0 -63 6 -69 C14 -62 24 -64 31 -72 M6 -68 L8 -42 M-4 -56 Q2 -53 7 -56 M9 -56 Q16 -53 23 -57 M-4 -48 Q2 -45 7 -48 M9 -48 Q15 -45 21 -49', dark(CY, .45), 2.2); scar(c, 'M-20 -84 L-2 -64 M-24 -78 L-8 -60', CY); scar(c, 'M14 -52 L26 -44', CY);
      rags(c, p, -25, 24, -42, 30, '#5a3d2c', { n: 6, amp: 4, seed: 52, ow: 3.6 }); piece(c, 'M-27 -45 L25 -45 L24 -35 L-25 -35 Z', '#2c2018', { ow: 3.6, dx: 2.4, dy: 2.4 }); for (const [x, s] of [[-17, .98], [0, 1.2], [16, .98]]) skull(c, x, -36, s, x * .008, { crack: x === 0 }); chain(c, -26, -40, 25, -40, 12, '#8a8f96', 12);
    },
    face: (c, p) => {
      const m = p.open; piece(c, 'M17 -3 C23 -8 29 -9 34 -7 L28 -2 L28 3 C24 6 20 6 16 5 Z', dark(CY, .24), { ow: 3.2, dx: 1.6, dy: 1.6 });
      piece(c, `M-17 -5 C-19 -17 -9 -23 4 -23 C17 -23 24 -16 23 -5 C26 1 27 9 24 ${15 + m * 5} C17 ${24 + m * 8} -4 ${24 + m * 8} -11 ${15 + m * 4} C-17 8 -17 1 -17 -5 Z`, CY, { dx: 5, dy: 4.4 }); piece(c, 'M-14 -12 C-14 -23 -4 -31 4 -31 C6 -28 3 -26 6 -24 C14 -26 20 -22 22 -13 C12 -20 -4 -20 -14 -12 Z', '#2b2628', { ow: 3.2, dx: 2.4, dy: 2, l: .2 });
      maw(c, -7, 10, 22, 9, { m, sag: -1.4, h: 3.4, gape: 10, n: 7, size: 3.4, tusk: [[.12, 11, 2.8], [.86, 14, 3]] });
      // the eye: bloodshot, the pupil a slit
      fill(c, 'M-7 -6 C-4 -15 17 -16 21 -7 C18 4 -2 5 -7 -6 Z', '#140a0c', true); if (p.ko || p.blink) line(c, 'M-3 -4 Q7 3 17 -4', dark(CY, .3), 3); else { fill(c, 'M-4 -5 C0 -12 14 -12.6 17.6 -6 C14 2 1 2 -4 -5 Z', '#f0dca0', true); line(c, 'M-3 -5 L2 -5.6 M-1 -2.6 L3 -3.6 M17 -6 L12 -6 M15 -3 L11.6 -4', '#c22a1a', .9, 'round', true); fill(c, oval(8.6, -5.4, 5, 5.2), '#ff9a1a', true); fill(c, oval(8.8, -5.4, 1.7, 4.6), '#160a08', true); dot(c, 7, -7.6, 1.2, '#fff8e0'); }
      piece(c, 'M-11 -13 C-2 -19 14 -20 23 -12 L22 -7 C15 -13 0 -13 -9 -6 Z', dark(CY, .12), { ow: 2.8, dx: 1.6, dy: 1.6, w: 1.2 }); scar(c, 'M-3 -20 L2 -12 M3 1 L1 7', CY); piece(c, 'M9 1 C13 1 15 4 14 7 C11 9 7 8.6 5 7 C5 4 6 2 9 1 Z', dark(CY, .06), { ow: 2.4, dx: 1.2, dy: 1.2, w: .9 });
      piece(c, 'M-13 -3 C-20 -10 -28 -12 -34 -10 L-28 -5 L-30 0 L-23 1 C-19 5 -15 6 -11 5 Z', CY, { ow: 3.2, dx: 1.8, dy: 2 }); line(c, oval(-25, 2, 2.6, 3.4), BRASS, 1.8);
    },
    item: c => { piece(c, 'M-4 24 L4 24 L7 -8 L15 -44 C16 -60 8 -68 0 -68 C-9 -68 -17 -60 -15 -44 L-7 -8 Z', '#5d4330', { ow: 4.4, dx: 5, dy: 3, in: g => { line(g, 'M-5 -14 L-9 -48 M4 -18 L6 -40 M-1 -28 L-1 -60', dark('#5d4330', .45), 1.8); } }); for (const [x, y, r] of [[-15, -52, -1.3], [15, -48, 1.3], [-12, -36, -1.6], [12, -32, 1.6], [-8, -65, -.5], [7, -66, .5]]) spike(c, x, y, r, 14, 3.8, STEEL); for (const y of [-22, -42]) { line(c, `M${-10 + (y + 42) * .2} ${y} Q0 ${y + 4} ${10 - (y + 42) * .2} ${y}`, INK, 7); line(c, `M${-10 + (y + 42) * .2} ${y} Q0 ${y + 4} ${10 - (y + 42) * .2} ${y}`, '#6f747c', 4); } G.wrap(c, 2, 22, 4.4); },
    brace: (c, far, L) => { slab(c, -9, L * .5, 18, L * .38, far ? '#4a4c50' : '#63666c', 2, { ow: 3.4, dx: 3, dy: 2 }); chain(c, far ? 3 : -3, L * .86, (far ? 3 : -3) - 3, L * .86 + 20, 4, '#7b8088'); }
  });

  /* ---- Bomb balloon: hides, stitches and a painted skull ---- */
  const HIDEB = '#7a5642';
  F.balloon = flyer({
    slow: true, box: { x: -70, y: -174, w: 140, h: 190 }, bob: 3, low: 0, mates: p => { p.mate = R.pose(p.ko || p.fall ? 'hurt' : p.anim === 'attack' ? 'attack' : 'idle', p.k, BGOB); },
    draw(c, p) {
      const torn = !!(p.ko || p.fall), w = p.sway; at(c, 0, p.y - 4, p.tilt * .7 + p.lean * .3, g => {
        part(g, F.balloon, 'ropes', p, g => { for (const [x0, x1] of [[-30, -15], [30, 15], [-10, -6], [10, 6]]) line(g, `M${x0} -86 L${x1} -33`, INK, 3.4); for (const [x0, x1] of [[-30, -15], [30, 15], [-10, -6], [10, 6]]) line(g, `M${x0} -86 L${x1} -33`, '#8f7a58', 1.4); });
        at(g, 0, -114, torn ? .14 : w * .025, q => { q.scale(1 + p.s * .012, torn ? .82 : 1 - p.s * .014); part(q, F.balloon, torn ? 'torn' : 'bag', p, q => {
          const D = 'M-46 -4 C-48 -36 -24 -52 0 -52 C26 -52 48 -34 45 -2 C42 20 22 34 12 40 L-12 40 C-24 33 -43 20 -46 -4 Z';
          piece(q, D, HIDEB, { dx: 9, dy: 8, in: z => { fill(z, 'M-46 -20 C-30 -60 -10 -56 -14 -20 C-16 6 -14 26 -8 44 L-40 40 Z', '#8a6a4c'); fill(z, 'M18 -54 C40 -46 52 -20 46 6 C40 24 24 34 12 42 C24 14 30 -18 18 -54 Z', '#5f4234'); for (const d of ['M-14 -52 C-20 -20 -16 14 -8 42', 'M18 -52 C28 -18 24 14 11 42', 'M-46 -12 C-20 -4 20 -4 46 -12']) { line(z, d, INK, 1.6); } for (let i = 0; i < 8; i++) { const y = -44 + i * 11; line(z, `M${-20 + Math.sin(i) * 1.6} ${y} l7 2 M${21 + Math.sin(i) * 2} ${y} l7 2`, '#cdb892', 1.4); } for (let i = 0; i < 9; i++) line(z, `M${-42 + i * 10} ${-15 + Math.sin(i / 8 * 3.1) * 7} l2 7`, '#cdb892', 1.4); } });
          at(q, 3, -12, 0, z => { fill(z, 'M-19 -3 C-22 -22 -8 -27 2 -27 C14 -27 25 -20 22 -2 C21 4 16 6 14 9 L13 18 L-9 18 L-10 9 C-14 6 -18 4 -19 -3 Z', '#c8bb98'); fill(z, 'M-13 -8 C-10 -14 -2 -12 -1 -6 C-2 1 -11 4 -13 -1 Z M7 -7 C9 -13 17 -13 18 -7 C18 0 10 3 7 -2 Z M2 1 L-1 8 L6 8 Z', '#171015'); line(z, 'M-5 11 L-5 18 M0 11 L0 18 M5 11 L5 18 M10 11 L10 18', '#171015', 1.8); line(z, 'M-12 -26 L-6 -18 L-10 -13 M16 9 L20 22', '#171015', 1.4); });
          if (torn) piece(q, 'M20 -40 L36 -28 L28 -14 L38 -4 L24 -6 L22 -20 L14 -28 Z', '#171015', { ow: 3, s: 0, l: 0 }); for (const x of [-34, 34]) spike(q, x, -30, x < 0 ? -.8 : .8, 12, 3.4, STEEL); spike(q, 0, -50, 0, 14, 4, STEEL);
        }); });
        part(g, F.balloon, 'burner', p, g => { slab(g, -13, -74, 26, 6, '#4a4c50', 1.4, { ow: 3.2, dx: 2, dy: 1.4 }); disc(g, 0, -62, 7.4, 6, '#4a4c50', { ow: 3.4, dx: 2, dy: 2 }); });
        // basket: iron ribs, a goblin with a bomb, and more bombs outside
        g.save(); g.translate(3, -15); g.scale(.74, .74); BGOB.draw(g, p.mate); g.restore();
        part(g, F.balloon, 'basket', p, g => { piece(g, 'M-20 -36 L20 -36 L16 -4 L-16 -4 Z', '#5d4330', { dx: 4, dy: 3, in: z => { line(z, 'M-20 -28 L20 -28 M-19 -20 L19 -20 M-18 -12 L18 -12', dark('#5d4330', .5), 1.6); line(z, 'M-9 -36 L-8 -4 M9 -36 L8 -4', dark('#5d4330', .5), 1.6); } }); slab(g, -22, -39, 44, 6, '#63666c', 1.6, { ow: 3.4, dx: 2, dy: 1.6 }); for (const x of [-15, 0, 15]) spike(g, x, -36, Math.PI, 7, 2.6, STEEL); skull(g, 0, -15, 1); });
        for (const [x, y] of [[-20, -8], [21, -10]]) at(g, x * .9, -30, -w / (y + 30), g => part(g, F.balloon, 'bomb' + x, p, g => { g.translate(-x * .9, 30); line(g, `M${x * .9} -30 L${x} ${y}`, '#8f7a58', 1.6); disc(g, x, y + 5, 6.4, 6.4, '#2b2b33', { ow: 3, dx: 2, dy: 2 }); line(g, `M${x} ${y - 2} l2 -4`, '#d9c9a0', 1.8); }));
      });
    },
    glow(c, p) { at(c, 0, p.y - 4, p.tilt * .7 + p.lean * .3, g => { if (!p.ko && !p.fall) { flame(g, 0, -66, 17, (p.k * 3) % 1); halo(g, 0, -76, 34, '#ff9a3c', .6); halo(g, 0, -112, 34, '#ff9a3c', .22); } for (const [x, y] of [[-20, -14], [21, -16]]) { halo(g, x + p.sway + 2, y + .4, 7, '#ffb347', .9); } }); }
  });
  const BGOB = person({ ...GOBLIN, tag: 'bomber', seated: true, kind: 'throw', rest: { an: [.8, .9, 2.4], af: [.9, .9, 1.3], lean: .2, tilt: -.14 }, box: null, torso: (c, p) => gobBody(c, p), face: (c, p) => gobFace(c, p, { hat: g => { piece(g, 'M-15 -6 C-17 -18 -7 -22 2 -22 C11 -22 19 -17 18 -7 C8 -11 -6 -11 -15 -6 Z', '#4a3224', { ow: 3, dx: 3, dy: 2.4 }); } }), item: (c, p) => { if (p.gone > .5) return; disc(c, 0, -8, 9, 9, '#2b2b33', { ow: 3, dx: 3, dy: 3 }); line(c, 'M0 -17 Q2 -22 6 -22', '#d9c9a0', 2); } });

  /* ---- Wraith: what is left when somebody would not lie down ---- */
  const GH = '#8fb0b4', GHD = '#3d5560', COLD = '#b9f4ff';
  F.wraith = flyer({
    slow: true, ghost: true, box: { x: -74, y: -140, w: 150, h: 158 }, bob: 5, low: 4,
    draw(c, p) {
      at(c, p.x || 0, -4 + p.y, p.lean * .8 + p.tilt * 1.4 + .08, g => {
        part(g, F.wraith, 'cloak', p, (g, p) => { G.shroud(g, p, '#1d2830', { x: -8, y: -90, len: 88, w0: 12, w1: 15, back: 20, fly: 15, amp: 9, tears: 6, air: 1 }); G.shroud(g, p, GHD, { x: 1, y: -88, len: 80, w0: 13, w1: 13, back: 14, fly: 13, amp: 8, tears: 5, air: 1 }); });
        const r = p.fx, claw = (x0, y0, x1, y1, a, d) => { const mx = (x0 + x1) / 2 - 5, my = (y0 + y1) / 2 + 6; limb2(g, x0, y0, mx, my, x1, y1, 6, dark(GH, d), { shape: [1, .8, .9, .7, .6] }); R.strut(g, F.wraith, 'sleeve' + d, 14, [x0, y0, mx, my], (g, [x0, y0, mx, my]) => piece(g, `M${x0 - 5} ${y0 - 5} L${x0 + 6} ${y0 - 4} L${mx + 6} ${my} L${mx + 2} ${my + 9} L${mx - 2} ${my + 3} L${mx - 6} ${my + 12} L${mx - 8} ${my} Z`, dark(GHD, d * .6), { ow: 3, dx: 2, dy: 2 })); R.talon(g, x1, y1, a, 5.4, dark(GH, d), '#e9f6f2', 1 + r * .3); };
        claw(12, -76, 33 + r * 14, -72 - p.sway * 2 - r * 6, 1.35 + r * .3, .22);
        part(g, F.wraith, 'torso', p, (g, p) => { piece(g, 'M-15 -88 C-20 -72 -16 -52 -10 -44 L10 -44 C16 -54 18 -72 13 -88 C6 -95 -8 -95 -15 -88 Z', GHD, { dx: 5, dy: 4 }); fill(g, 'M-6 -82 L8 -82 L8 -50 L-3 -50 Z', '#0d1418'); for (let i = 0; i < 5; i++) line(g, `M-8 ${-79 + i * 6.4} Q1 ${-75 + i * 6.4} 10 ${-79 + i * 6.4}`, dark(GH, .06), 2.6); line(g, 'M1 -82 L1 -50', dark(GH, .16), 2.4); chain(g, -13, -86, 12, -62, 7, '#7f8d96', 4); rags(g, p, -14, 13, -50, 22, GHD, { n: 5, amp: 6, back: 7, seed: 61, air: 1 }); });
        at(g, 5, -102, p.tilt * .5 - .1, z => part(z, F.wraith, 'head', p, (z, p) => { const m = Math.max(.55, p.open);
          piece(z, `M-14 14 C-22 0 -20 -16 -6 -21 C-2 -27 -10 ${-32 + p.sway} -20 ${-31 + p.sway * 2} C-6 -40 8 -34 12 -23 C20 -16 21 0 16 13 L8 17 L-6 18 Z`, GHD, { dx: 5, dy: 4 }); fill(z, 'M-8 13 C-12 -2 -8 -14 4 -17 C14 -15 18 -2 13 12 Z', '#070b0e', true);
          piece(z, `M-6 -6 C-6 -13 0 -15 5 -15 C11 -15 16 -12 15 -5 C15 0 13 2 12 4 L11 ${8 + m * 3} C10 ${16 + m * 11} 1 ${16 + m * 11} -1 ${8 + m * 3} L-2 4 C-5 2 -6 -2 -6 -6 Z`, GH, { ow: 3, dx: 2.4, dy: 2, w: 1.3 }); fill(z, `M.6 ${5 + m} C3 ${3 + m} 8 ${3 + m} 10 ${5 + m} C11 ${10 + m * 8} 8 ${14 + m * 9} 5 ${14 + m * 9} C2 ${14 + m * 9} 0 ${10 + m * 8} .6 ${5 + m} Z`, '#070b0e', true); for (const x of [2, 4.4, 6.8, 9]) fill(z, `M${x - 1} ${4 + m} l1 3 l1 -3 Z`, '#d9ece8'); fill(z, 'M4 0 L2.8 3 L6.6 3 Z', '#0d1418'); line(z, 'M-4 5 L-3 11 M13 4 L12 10 M7 -15 L6 -11', dark(GH, .5), 1.1); glare(z, { ko: p.ko }, { x: 5, y: -5, gap: 4.8, w: 2.6, h: 2.6, slant: -.8, col: COLD, core: '#ffffff', hole: '#070b0e' });
        }));
        claw(-13, -78, 17 + r * 24, -58 + p.sway * 3 - r * 14, 1.1 + r * .5, 0);
      });
    },
    glow(c, p) { at(c, p.x || 0, -4 + p.y, p.lean * .8 + p.tilt * 1.4 + .08, g => { halo(g, 0, -64, 52, '#6fd8ea', .22); if (!p.ko) { halo(g, 5, -107, 14, COLD, .6); halo(g, 5, -94, 12, COLD, .2 + p.open * .3); } }); }
  });

  LS.foeKit = { gobFace, gobBody, GOBLIN, orcFace, brawn, ORCISH, batWing, dragonWing, limb2, staff, slabs, wolfHead, BGOB, GOB, ORC, AMBER, EMBER, RED, FUR, FURD, FURL, BAT, SKINW, COAL, HEAT, ROCK, ROCKD, GH, GHD, COLD, CROW, SH, GR, GFIRE, VI, VFIRE, PLATE, visor };
})();
