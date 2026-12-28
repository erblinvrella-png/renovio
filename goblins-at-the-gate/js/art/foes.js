/* The enemies on the road, small ones first. */
(function () {
  'use strict';
  const { TAU, lerp } = LS.util, A = LS.paint, R = LS.rig, { INK, piece, fill, line, disc, dot, slab, tube, rod, oval, dark, light, at, halo } = A, { person, beast, flyer, eyes } = R;
  const F = LS.foeArt = LS.foeArt || {};
  const STEEL = '#c3ccd4', IRON = '#7f8894', WOOD = '#9a6233', HIDE = '#8a5a34', BONE = '#f1e6c8', GOLD = '#f3bf36', RED = '#c9362c';

  /* ---- Shared bits ---- */
  const tooth = (c, x, y, s = 1, up = 1) => piece(c, `M${x - 2.2 * s} ${y} L${x} ${y - 5.4 * s * up} L${x + 2.2 * s} ${y} Z`, '#fffbe6', { ow: 1.9, s: 0, l: 0 });
  const belt = (c, y, w, col = '#5a3318', buckle = GOLD) => { slab(c, -w, y, w * 2, 5.4, col, 1.6, { ow: 2.4, dx: 0, dy: 1.6, w: 1 }); if (buckle) slab(c, 0, y - 1, 7, 7.4, buckle, 1.6, { ow: 2.2, dx: 1.2, dy: 1.2, w: 1 }); };
  const cleaver = (c, o = {}) => { const s = o.s || 1; c.save(); c.scale(s, s); rod(c, 0, 7, 0, -7, o.wood || WOOD, 4.4); piece(c, 'M-4.6 -8 L4.4 -8 C6 -16 8 -24 5.4 -33 C2 -36 -2 -35 -5 -31 C-3.6 -24 -3.6 -16 -4.6 -8 Z', o.steel || STEEL, { dx: 3, dy: 1, w: 1.6 }); line(c, 'M4.6 -14 L1.8 -15 M5.8 -22 L2.8 -22.4', INK, 1.5); slab(c, -6, -10, 12, 4.4, o.guard || '#6b4524', 1.6, { ow: 2.6, dx: 1, dy: 1.4 }); c.restore(); };
  const axe = (c, o = {}) => { const s = o.s || 1; c.save(); c.scale(s, s); rod(c, 0, 14, 0, -34, WOOD, 4.8); piece(c, 'M1 -36 C10 -42 19 -42 24 -36 C26 -28 25 -20 21 -13 C15 -14 7 -17 1 -20 Z', o.steel || STEEL, { dx: 3.6, dy: 2.4 }); if (o.twin) piece(c, 'M-1 -36 C-10 -42 -19 -42 -24 -36 C-26 -28 -25 -20 -21 -13 C-15 -14 -7 -17 -1 -20 Z', o.steel || STEEL, { dx: 3.6, dy: 2.4 }); else piece(c, 'M-1 -31 L-10 -28 L-1 -24 Z', o.steel || STEEL, { ow: 3, dx: 1, dy: 1.4 }); slab(c, -3.6, -38, 7.2, 20, '#5d3a1e', 2, { ow: 2.6, dx: 1.6, dy: 1 }); c.restore(); };

  /* ---- Goblin ---- */
  const GOB = '#8cc63f';
  function gobFace(c, p, o = {}) {
    const g = o.skin || GOB, d = dark(g, .1), f = p.anim === 'walk' ? p.c * 1.6 : p.sway * 1.4;
    piece(c, `M11 -8 C20 -15 30 ${-19 + f} 37 ${-19 + f} C35 ${-9 + f} 26 2 13 5 Z`, d, { dx: 2, dy: 2.4 }); fill(c, `M16 -6 C22 -11 28 ${-14 + f} 32 ${-15 + f} C29 ${-8 + f} 23 -1 16 1 Z`, dark('#e07a5a', .1));
    piece(c, `M-9 -9 C-21 -18 -35 ${-19 - f} -45 ${-16 - f} C-40 ${-4 - f} -26 6 -10 8 Z`, g, { dx: 2.6, dy: 3 }); fill(c, `M-14 -5 C-22 -11 -31 ${-13 - f} -38 ${-12 - f} C-33 ${-4 - f} -24 2 -14 3 Z`, '#e07a5a');
    piece(c, 'M-21 -4 C-21 -17 -11 -21 1 -21 C14 -21 23 -14 23 -3 C23 7 14 18 4 18.6 C-9 18 -21 9 -21 -4 Z', g, { dx: 5, dy: 4 });
    if (o.hat) o.hat(c, p);
    eyes(c, { x: 7, y: -4, gap: 8, r: 5.4, white: '#ffe84a', pupil: .42, brow: 2.2, browW: 3.4, browCol: dark(g, .55), ko: p.ko, blink: p.blink });
    const m = p.open; piece(c, `M-5 6 Q8 ${10 + m * 1} 19 5 Q17 ${13 + m * 6} 7 ${14 + m * 6} Q-2 ${13 + m * 5} -5 6 Z`, '#7c1f1c', { ow: 2.4, s: 0, l: 0 }); tooth(c, 0, 12.4 + m * 3, .95); tooth(c, 13.4, 11.4 + m * 3, .95); tooth(c, 7, 8.4, .8, -1);
    piece(c, 'M8 -2 C15 -3 27 3 25 8.6 C22 12 13 9.6 8 5.6 C6 3.6 6 -.6 8 -2 Z', light(g, .1), { ow: 2.8, dx: 2, dy: 2, w: 1.3 });
  }
  const gobBody = (c, p, col = HIDE) => { piece(c, 'M-12 -38 C-17 -28 -16 -16 -13 -10 L13 -10 C16 -18 15 -30 11 -38 Z', col, { dx: 4.4, dy: 3 }); line(c, 'M2 -36 L3 -18', dark(col, .45), 1.8); for (const y of [-33, -27, -21]) line(c, `M-.6 ${y} L5.4 ${y + 1}`, dark(col, .45), 1.6); piece(c, `M-12 -13 L13 -13 L${11 + p.sway * 2} -4 L${5 + p.sway * 2} -8 L${p.sway * 2} -2 L${-6 + p.sway * 2} -7 L${-12 + p.sway * 2} -3 Z`, '#b8472f', { ow: 3, dx: 2, dy: 1.6 }); belt(c, -17, 13.4); };
  F.goblin = person({
    box: { x: -66, y: -98, w: 136, h: 110 }, kind: 'swing', step: 27, stride: 14, lift: 9, bounce: 5, swag: 1.25, hip: 16, sh: 35, sw: 10, al: [10, 10], aw: 7.6, lw: 8.4, gap: 6.4, hx: 3, hh: 54, hand: 5, sweep: 30,
    rest: { an: [.8, .8, 2.05], af: [-.3, .9, 1.4], lean: .06 }, skin: GOB, pants: GOB, boot: GOB, bare: true, torso: gobBody, face: gobFace, item: c => cleaver(c)
  });

  /* ---- Orc ---- */
  const ORC = '#6f9a48';
  function orcFace(c, p, o = {}) {
    const g = o.skin || ORC, m = p.open;
    piece(c, 'M12 -5 C18 -11 25 -12 29 -10 C27 -3 21 3 14 4 Z', dark(g, .12), { dx: 2, dy: 2 }); piece(c, 'M-12 -5 C-19 -12 -27 -13 -32 -10 C-29 -2 -21 4 -12 5 Z', g, { dx: 2, dy: 2.4 });
    piece(c, `M-17 -6 C-17 -17 -9 -21 2 -21 C13 -21 20 -15 20 -6 C24 0 26 9 22 ${15 + m * 3} C16 ${21 + m * 4} -6 ${21 + m * 4} -13 ${15 + m * 2} C-19 9 -20 1 -17 -6 Z`, g, { dx: 5, dy: 4 });
    if (o.hat) o.hat(c, p); else { piece(c, 'M-10 -18 C-13 -28 -7 -36 1 -39 C0 -33 4 -29 8 -28 C5 -26 6 -21 7 -19 Z', '#2c2622', { ow: 3, dx: 2, dy: 2, l: .25 }); }
    eyes(c, { x: 6.4, y: -5, gap: 7, r: 4.2, white: '#ffe27a', pupil: .44, brow: 2.6, browW: 4, browCol: dark(g, .55), ko: p.ko, blink: p.blink });
    piece(c, 'M4 -1 C10 -2 14 2 13 5 C10 7 4 7 2 4.6 C1.4 2 2 0 4 -1 Z', dark(g, .1), { ow: 2.4, dx: 1.4, dy: 1.4, w: 1 });
    piece(c, `M-7 9 Q7 7.6 20 9 Q19 ${14 + m * 8} 7 ${14.6 + m * 8} Q-6 ${14 + m * 7} -7 9 Z`, '#7c1f1c', { ow: 2.4, s: 0, l: 0 }); tooth(c, -3, 13 + m * 4, 1.5); tooth(c, 16, 12.6 + m * 4, 1.5);
  }
  const spikes = (c, x, y, s = 1) => { for (const [dx, dy, r] of [[-7, -5, -.7], [0, -8, 0], [7, -5, .7]]) at(c, x + dx * s, y + dy * s, r, g => piece(g, 'M-3 2 L0 -8 L3 2 Z', BONE, { ow: 2.4, dx: 1, dy: .6, w: 1 }), s); piece(c, `M${x - 12 * s} ${y + 7 * s} C${x - 13 * s} ${y - 6 * s} ${x - 6 * s} ${y - 9 * s} ${x} ${y - 9 * s} C${x + 7 * s} ${y - 9 * s} ${x + 12 * s} ${y - 5 * s} ${x + 12 * s} ${y + 6 * s} Z`, '#6b4426', { dx: 3, dy: 3 }); };
  const orcBody = (c, p, g = ORC) => { piece(c, 'M-17 -57 C-24 -44 -20 -24 -15 -16 L16 -16 C22 -26 23 -44 16 -57 Z', g, { dx: 6, dy: 4 }); line(c, 'M-9 -44 Q0 -39 9 -44 M1 -42 L1 -32', dark(g, .4), 2); piece(c, 'M-17 -56 L-7 -58 L16 -26 L16 -17 L9 -17 Z', '#6b4426', { ow: 3, dx: 2, dy: 2 }); piece(c, `M-16 -20 L17 -20 L${18 + p.sway * 2} -4 L${9 + p.sway * 2} -8 L${2 + p.sway * 2} 0 L${-7 + p.sway * 2} -7 L${-15 + p.sway * 2} -3 Z`, '#8c4a2b', { dx: 3, dy: 2.4 }); belt(c, -24, 17.4, '#43301f', BONE); };
  F.orc = person({
    box: { x: -72, y: -122, w: 152, h: 134 }, kind: 'swing', step: 34, stride: 16, lift: 8, bounce: 4, hip: 22, sh: 51, sw: 17, al: [14, 13], aw: 12, lw: 12, gap: 9, hx: 9, hh: 65, hand: 6.6, hw: 6, sweep: 32,
    rest: { an: [.75, .75, 2.15], af: [.05, .8, 1.4], lean: .08 }, skin: ORC, pants: '#5b4630', boot: '#47301c', fore: '#6b4426', torso: orcBody, face: orcFace, item: c => axe(c, { s: .92 }), front: (c) => spikes(c, -18, -53, .92)
  });

  /* ---- Dire wolf ---- */
  const FUR = '#7d8596';
  F.wolf = beast({
    box: { x: -68, y: -88, w: 160, h: 100 }, step: 46, stride: 21, lift: 11, bounce: 7, hip: 27, len: 19, lw: 8, leg: FUR, pads: '#5e6576', tailAt: [-26, -36], headAt: [28, -44],
    tailD: c => piece(c, 'M4 6 C-6 6 -18 -2 -30 -14 C-31 -19 -27 -21 -23 -18 C-14 -17 -2 -10 5 -6 Z', FUR, { dx: 2.4, dy: 2.6 }),
    body(c) {
      piece(c, 'M-31 -34 C-32 -46 -22 -48 -12 -45 C0 -49 14 -53 26 -48 C34 -42 34 -26 26 -20 C16 -14 6 -19 -4 -21 C-12 -17 -24 -17 -29 -23 Z', FUR, { dx: 4, dy: 5 });
      piece(c, 'M2 -46 L4 -57 L11 -50 L15 -62 L21 -52 L28 -62 L31 -50 L39 -54 L36 -40 L40 -34 L34 -28 L34 -18 L27 -22 L22 -12 L17 -22 L9 -19 L10 -28 L1 -31 L7 -38 Z', '#555c6e', { dx: 3, dy: 4 }); line(c, 'M-20 -40 L-15 -36 M-10 -42 L-6 -37 M-22 -30 L-17 -27', dark(FUR, .4), 2);
    },
    head(c, p) {
      const m = Math.max(p.open, .12); piece(c, 'M8 -13 L13 -27 L19 -10 Z', dark(FUR, .2), { dx: 1.6, dy: 1.6 });
      piece(c, `M2 6 C10 ${9 + m * 9} 20 ${11 + m * 12} 30 ${8 + m * 13} L32 ${4 + m * 9} L10 0 Z`, dark(FUR, .15), { ow: 3.4, dx: 1.4, dy: 1.6 }); if (m > .3) fill(c, `M10 4 L29 ${5 + m * 8} L30 3 Z`, '#8c2420');
      piece(c, 'M-13 -4 C-13 -14 -4 -19 6 -18 C15 -17 21 -11 27 -7 C35 -5 38 -2 37 2 C35 6 26 7 18 7 C10 11 -6 12 -13 -4 Z', FUR, { dx: 3.6, dy: 3.4 });
      for (const x of [20, 26, 32]) tooth(c, x, 5.4, .85, -1); tooth(c, 26, 7 + m * 11, .8); disc(c, 36, -2.4, 3.4, 2.8, '#2a2220', { ow: 2, s: 0, l: .5, w: 1 });
      piece(c, 'M-6 -13 L-9 -30 L5 -17 Z', FUR, { dx: 1.8, dy: 2 }); fill(c, 'M-4.6 -16 L-6.8 -25 L1.6 -17.4 Z', '#d08a78');
      if (p.ko) line(c, 'M9 -9 L15 -3 M15 -9 L9 -3', INK, 2.4); else { piece(c, 'M8 -7 L17 -5.4 Q13 -.6 8 -7 Z', '#ffd83a', { ow: 2, s: 0, l: 0 }); dot(c, 13, -4.6, 1.5, INK); line(c, 'M5 -11 L17 -7.6', INK, 3); }
    }
  });

  /* ---- Cave bat: big wings, small temper ---- */
  const BAT = '#7a4f9a';
  /* a jointed wing: shoulder, elbow, tip and two fingers that hold the skin. f: +1 raised, -1 pushed down */
  const wing = (c, f, o) => {
    const { root: [x, y], body: [bx, by], up = 24, out = 30, fin = 23, swing = .72, set = .18, bend = .3, col, bone, w = 2.6, dx = 3, dy = 4, claw } = o, a = set + f * swing, b = a * 1.05 - bend, g1 = b - 1.15 - .15 * f, g2 = b - 1.95 - .2 * f, go = (q, r, l) => [q[0] + Math.cos(r) * l, q[1] - Math.sin(r) * l], e = go([x, y], a, up), t = go(e, b, out), p1 = go(e, g1, fin), p2 = go(e, g2, fin * .92), pull = (m, n) => `${(m[0] + n[0]) / 2 * .58 + e[0] * .42} ${(m[1] + n[1]) / 2 * .58 + e[1] * .42}`;
    piece(c, `M${x} ${y} L${e[0]} ${e[1]} Q${(e[0] + t[0]) / 2 + 3} ${(e[1] + t[1]) / 2 - 5} ${t[0]} ${t[1]} Q${pull(t, p1)} ${p1[0]} ${p1[1]} Q${pull(p1, p2)} ${p2[0]} ${p2[1]} Q${(p2[0] + bx) / 2} ${(p2[1] + by) / 2 - 3} ${bx} ${by} Z`, col, { dx, dy });
    line(c, `M${x} ${y} L${e[0]} ${e[1]} Q${(e[0] + t[0]) / 2 + 3} ${(e[1] + t[1]) / 2 - 5} ${t[0]} ${t[1]} M${e[0]} ${e[1]} L${p1[0]} ${p1[1]} M${e[0]} ${e[1]} L${p2[0]} ${p2[1]}`, bone, w); if (claw) A.at(c, e[0], e[1], -a, g => piece(g, 'M-3 -1 L1 -10 L4 0 Z', BONE, { ow: 2.6, dx: 1, dy: .6 }));
  };
  const batWing = (c, f, m, col, bone, s = 1) => { c.save(); c.scale(m * s, s); wing(c, f, { root: [4, -2], body: [5, 11], col, bone, claw: true }); c.restore(); };
  F.bat = flyer({
    box: { x: -70, y: -88, w: 140, h: 122 }, bob: 6,
    draw(c, p) {
      c.save(); c.translate(0, -26 + p.y); c.rotate(p.lean); c.scale(p.sx, p.sy); at(c, 8, -3, 0, g => batWing(g, p.flap, 1, dark(BAT, .2), dark(BAT, .55)));
      piece(c, `M-5 13 L-7 ${24 + p.sway * 2} L-2 ${20 + p.sway} L-1 13 Z M3 13 L4 ${24 + p.sway * 2} L8 ${20 + p.sway} L8 12 Z`, dark(BAT, .3), { ow: 2.6, s: 0, l: 0 });
      piece(c, 'M-17 -2 C-18 -14 -9 -18 1 -18 C12 -18 18 -12 18 -2 C18 9 10 17 0 17 C-10 17 -17 9 -17 -2 Z', BAT, { dx: 4, dy: 4 }); fill(c, 'M-7 9 C-3 5 7 5 11 8 C8 15 -2 16 -7 9 Z', light(BAT, .3));
      piece(c, 'M-15 -8 L-19 -30 L-3 -16 Z', BAT, { dx: 2, dy: 2 }); fill(c, 'M-13 -13 L-15.6 -24 L-6 -16.6 Z', '#e59ab0'); piece(c, 'M6 -16 L16 -30 L17 -8 Z', BAT, { dx: 2, dy: 2 }); fill(c, 'M9 -16 L14.4 -24 L15 -12 Z', '#e59ab0');
      eyes(c, { x: 5, y: -4, gap: 6.8, r: 5, white: '#ff5a3c', iris: '#2a0d08', pupil: .4, brow: 2.4, browW: 3.2, ko: p.ko }); piece(c, `M-3 4 Q5 7 14 3.6 Q12 ${10 + p.open * 6} 5 ${10.6 + p.open * 6} Q-1 ${10 + p.open * 5} -3 4 Z`, '#5e1020', { ow: 2.2, s: 0, l: 0 }); tooth(c, 1, 5, .95, -1); tooth(c, 10, 5, .95, -1);
      at(c, -8, -2, 0, g => batWing(g, p.flap, -1, BAT, dark(BAT, .45))); c.restore();
    }
  });

  /* ---- Nipper: what jumps out of a broken barrel ---- */
  F.nipper = person({
    box: { x: -50, y: -78, w: 102, h: 90 }, kind: 'claw', step: 20, stride: 11, lift: 8, bounce: 6, swag: 1.4, hip: 11, sh: 25, sw: 7.4, al: [7.4, 7], aw: 6, lw: 6.6, gap: 5, hx: 2, hh: 40, hand: 4, armN: .6, rest: { an: [.7, .8, 2], af: [.5, .8, 1.4] }, skin: '#b2d94e', pants: '#b2d94e', boot: '#b2d94e', bare: true,
    torso: (c, p) => { piece(c, 'M-9 -27 C-12 -20 -12 -12 -9 -7 L9 -7 C12 -13 11 -21 8 -27 Z', '#b2d94e', { dx: 3, dy: 2 }); piece(c, `M-9.6 -13 L9.6 -13 L${8 + p.sway} -4 L${p.sway} -7 L${-8 + p.sway} -4 Z`, '#8a5a34', { ow: 2.6, dx: 1.6, dy: 1.4 }); },
    face: (c, p) => { c.save(); c.scale(.8, .8); gobFace(c, p, { skin: '#b2d94e', hat: g => { piece(g, 'M-17 -11 C-18 -25 -8 -31 2 -31 C12 -31 19 -24 19 -12 Z', '#8b939e', { dx: 4, dy: 3 }); slab(g, -20, -14, 42, 5.4, '#a7b0ba', 2.4, { ow: 3, dx: 0, dy: 2 }); rod(g, -20, -13, -31, -18, '#8b939e', 3.4); } }); c.restore(); }
  });

  /* ---- Barrel roller: a goblin running on top of a barrel full of more goblins ---- */
  const RIDER = person({ ...F.goblin, kind: 'swing', stride: 9, lift: 7, rest: { an: [1.6, .3, 2.6], af: [1.8, .3, 1.4] }, item: null, swag: 1.5, armN: .5 });
  F.barrel = {
    box: { x: -46, y: -118, w: 94, h: 130 }, kind: 'roll', step: 86, frames: { ...R.FRAMES, walk: 16 }, pose: (a, k) => R.pose(a, k, F.goblin),
    draw(c, p) {
      const turn = p.anim === 'walk' ? p.k * TAU : p.anim === 'attack' ? p.k * TAU : 0, hop = Math.abs(Math.sin(p.k * TAU * 2)) * (p.anim === 'walk' ? 2 : 0); c.save(); c.translate(0, -hop);
      piece(c, 'M-8 -55 C-28 -52 -36 -38 -34 -22 C-32 -8 -22 3 -8 4 L8 2 L8 -52 Z', '#8a5329', { dx: 3, dy: 5 }); tube(c, 'M-15 -51 C-26 -44 -28 -14 -16 0', '#8d96a1', 4);
      disc(c, 5, -25, 26, 28, '#b5773b', { dx: 4, dy: 4 }); c.save(); c.translate(5, -25); c.scale(26 / 28, 1); c.rotate(turn); c.save(); c.beginPath(); c.arc(0, 0, 25, 0, TAU); c.clip(); for (const x of [-15, -5, 5, 15]) line(c, `M${x} -27 L${x} 27`, dark('#b5773b', .5), 2); fill(c, 'M-26 -3 L26 -3 L26 5 L-26 5 Z', '#8a5329'); line(c, 'M-26 -4 L26 -4 M-26 5 L26 5', INK, 2); c.restore();
      line(c, oval(0, 0, 25, 25), INK, 7.4); line(c, oval(0, 0, 25, 25), '#9aa3ae', 4); piece(c, 'M-9 -9 C-9 -15 9 -15 9 -9 C10 -4 7 -2 6 1 L6 5 L-6 5 L-6 1 C-7 -2 -10 -4 -9 -9 Z', '#fff6dc', { ow: 2.6, s: .1, l: 0 }); dot(c, -4, -7, 2.7, INK); dot(c, 4, -7, 2.7, INK); line(c, 'M-2 5 L-2 1 M2 5 L2 1', INK, 1.5); c.restore();
      if (p.anim !== 'attack') { c.save(); c.translate(0, -52); c.scale(.6, .6); RIDER.draw(c, p.ko ? p : R.pose('walk', (p.k * 3) % 1, RIDER)); c.restore(); } c.restore();
    }
  };

  /* ---- Iron orc: all plate, very little patience ---- */
  const PLATE = '#707b8a';
  const plateBody = (c, p, col, trim) => { piece(c, 'M-18 -56 C-24 -44 -21 -26 -16 -17 L17 -17 C23 -26 24 -44 17 -56 Z', col, { dx: 6, dy: 4 }); line(c, 'M1 -54 L2 -24 M-17 -36 Q1 -29 19 -37', INK, 2); piece(c, `M-17 -21 L18 -21 L${19 + p.sway} -5 L${9 + p.sway} -9 L${1 + p.sway} -2 L${-8 + p.sway} -8 L${-17 + p.sway} -4 Z`, trim, { dx: 3, dy: 2.4 }); belt(c, -25, 18, '#43301f'); };
  const pauldron = (c, x, y, col, s = 1, spike = true) => { c.save(); c.translate(x, y); c.scale(s, s); if (spike) piece(c, 'M-6 -7 L-12 -22 L4 -9 Z', BONE, { ow: 3, dx: 1.6, dy: 1 }); piece(c, 'M-15 8 C-17 -7 -8 -12 2 -11 C12 -10 16 -3 14 8 Z', col, { dx: 3.6, dy: 3.6 }); line(c, 'M-13 2 C-4 -2 6 -2 13 2', INK, 2); c.restore(); };
  F.ironorc = person({
    box: { x: -72, y: -122, w: 152, h: 134 }, kind: 'swing', step: 32, stride: 14, lift: 7, bounce: 3, hip: 22, sh: 51, sw: 18, al: [14, 13], aw: 12.4, lw: 13, gap: 9.4, hx: 6, hh: 67, hand: 7, hw: 7, sweep: 30, rest: { an: [.55, .85, 1.95], af: [.5, .9, 1.5], lean: .05 }, armN: .2,
    skin: '#5d6673', sleeve: '#5d6673', fore: PLATE, glove: '#43301f', pants: '#4a525e', boot: '#39404b', torso: (c, p) => plateBody(c, p, PLATE, '#a5301f'), front: c => pauldron(c, -19, -52, PLATE, 1),
    offFront: true, off: c => { at(c, 0, 0, Math.PI - 1.5 + Math.PI, g => { piece(g, 'M-15 -20 C-6 -24 8 -24 17 -19 C18 -2 12 14 1 23 C-10 14 -16 -2 -15 -20 Z', '#8c2f22', { dx: 4, dy: 4 }); line(g, 'M-14 -18 C-6 -21 8 -21 15 -17 C16 -2 11 11 1 19 C-9 11 -14 -2 -14 -18 Z', '#aeb7c1', 3); piece(g, 'M-6 -9 C-6 -14 8 -14 8 -9 C9 -4 6 -2 5 1 L5 5 L-4 5 L-4 1 C-5 -2 -7 -4 -6 -9 Z', BONE, { ow: 2.2, s: .1, l: 0 }); dot(g, -2, -7, 2.2, INK); dot(g, 4.4, -7, 2.2, INK); }); },
    face: (c, p) => { piece(c, 'M13 -12 C24 -14 30 -22 31 -31 C36 -20 31 -7 18 -3 Z', BONE, { dx: 2, dy: 2.4 }); piece(c, 'M-12 -12 C-24 -12 -32 -20 -34 -31 C-40 -18 -32 -3 -16 -2 Z', BONE, { dx: 2, dy: 2.4 }); piece(c, 'M-18 0 C-20 -18 -8 -24 2 -24 C13 -24 22 -17 21 0 L20 14 C12 22 -8 22 -16 14 Z', PLATE, { dx: 5, dy: 4 }); piece(c, 'M-8 -6 L21 -6 L20 2 L8 4 L-7 2 Z', '#1b1420', { ow: 2.6, s: 0, l: 0 }); if (!p.ko) { dot(c, 2, -2, 3, '#ff4a2a'); dot(c, 14, -2, 2.8, '#ff4a2a'); dot(c, 2.6, -2.6, 1.2, '#ffd9a0'); dot(c, 14.4, -2.6, 1.1, '#ffd9a0'); } line(c, 'M0 9 L0 16 M7 10 L7 18 M14 9 L14 16 M2 -24 L3 -7', INK, 2.2); },
    item: c => { rod(c, 0, 12, 0, -26, WOOD, 5); for (const a of [0, 1.05, 2.1, 3.14, 4.2, 5.2]) at(c, 0, -33, a, g => piece(g, 'M-3.4 -9 L0 -17 L3.4 -9 Z', BONE, { ow: 2.6, s: .2, dx: 1, dy: 0, w: 1 })); disc(c, 0, -33, 10.4, 10.4, '#59626f', { dx: 3, dy: 3 }); }
  });

  /* ---- Cultist: robe, hood, nothing but eyes inside ---- */
  const ROBE = '#5b3b8c';
  F.cultist = person({
    box: { x: -58, y: -126, w: 146, h: 138 }, kind: 'castF', step: 26, stride: 10, lift: 5, bounce: 3, hip: 20, sh: 45, sw: 11, al: [12, 11], aw: 10.5, lw: 8, gap: 6, hx: 4, hh: 63, hand: 4.8, rest: { an: [.7, 1, 1.6], af: [.95, .55, 3], lean: .05 }, armF: .12,
    skin: '#b9c7b0', sleeve: ROBE, pants: '#31204f', boot: '#2b1c3f',
    torso: (c, p) => { const w = p.sway * 3; piece(c, `M-11 -50 C-19 -34 -21 -16 ${-20 + w} -2 L${-12 + w} -5 L${-5 + w} 0 L${3 + w} -5 L${11 + w} 0 L${20 + w} -3 C21 -18 18 -36 11 -50 Z`, ROBE, { dx: 5.4, dy: 3 }); piece(c, `M-3 -48 L9 -48 L${11 + w * .6} -8 L${-3 + w * .6} -8 Z`, '#8a5bc4', { ow: 2.8, dx: 2, dy: 1 }); line(c, 'M3.4 -37 L3.4 -27 M-1 -33 L8 -33', '#ffd84a', 2.4); tube(c, 'M-15 -23 L15 -22', '#c9a13a', 3, { ow: 3 }); },
    face: (c, p) => { piece(c, 'M-19 12 C-24 -8 -16 -24 0 -30 C5 -34 11 -33 13 -31 C11 -28 12 -26 14 -24 C23 -16 25 0 20 13 C9 20 -9 20 -19 12 Z', ROBE, { dx: 5, dy: 4 }); piece(c, 'M-7 10 C-12 -4 -6 -16 6 -16 C17 -16 21 -4 18 9 C10 14 0 14 -7 10 Z', '#1c1029', { ow: 3, s: 0, l: 0 }); if (p.ko) line(c, 'M-1 -5 L4 0 M4 -5 L-1 0 M11 -5 L16 0 M16 -5 L11 0', '#b8ff7a', 2.2); else { fill(c, 'M-4 -5 L5 -2.6 Q1 2.6 -4 -5 Z', '#b8ff7a'); fill(c, 'M18 -5 L9.6 -2.6 Q13 2.6 18 -5 Z', '#b8ff7a'); } },
    off: c => { rod(c, 0, 26, 0, -24, '#4a3524', 4.4); piece(c, 'M-9 -30 C-9 -41 9 -41 9 -30 C10 -25 7 -23 6 -20 L-6 -20 C-7 -23 -10 -25 -9 -30 Z', BONE, { ow: 3.2, dx: 2, dy: 2 }); dot(c, -3.6, -29, 2.6, INK); dot(c, 3.8, -29, 2.6, INK); },
    glow: (c, p, n, f) => { if (p.fx > .1) halo(c, f[4] + Math.sin(f[6]) * 31, f[5] + Math.cos(f[6]) * 31, 28, '#b8ff7a', p.fx * .9); }
  });

  /* ---- Witch doctor: a mask, a rattle, and bad medicine that works ---- */
  F.shaman = person({
    box: { x: -66, y: -136, w: 156, h: 148 }, kind: 'castF', special: 'castF', step: 25, stride: 12, lift: 8, bounce: 5, swag: 1.2, hip: 17, sh: 38, sw: 11, al: [11, 10], aw: 8, lw: 9, gap: 7, hx: 4, hh: 57, hand: 5, rest: { an: [.7, .9, 1.6], af: [.95, .6, 3.05], lean: .06 }, armF: .12, skin: '#5fae6a', pants: '#5fae6a', boot: '#5fae6a', bare: true,
    torso: (c, p) => { gobBody(c, p, '#7a4b2a'); for (let i = 0; i < 5; i++) tooth(c, -8 + i * 4.4, -31 + Math.sin(i / 4 * Math.PI) * 4, .9, -1); },
    face: (c, p) => {
      for (const [x, y, r, col] of [[-13, -20, -.75, '#e0a02e'], [-5, -26, -.35, '#d2402e'], [4, -28, .02, '#3f8fd0'], [13, -26, .4, '#d2402e'], [20, -19, .8, '#e0a02e']]) at(c, x, y, r + p.sway * .06, g => { piece(g, 'M-4.4 4 C-8 -8 -5 -20 0 -27 C5 -20 8 -8 4.4 4 Z', col, { ow: 3, dx: 2, dy: 1.4 }); line(g, 'M0 2 L0 -20', dark(col, .5), 1.6); });
      piece(c, 'M-15 -22 C-6 -27 14 -27 22 -21 C26 -4 22 14 5 24 C-10 15 -19 -4 -15 -22 Z', '#e9d3a0', { dx: 5, dy: 4 }); piece(c, 'M-10 -9 L2 -5 L-1 3 L-10 0 Z', INK, { ow: 1, s: 0, l: 0 }); piece(c, 'M19 -9 L8.6 -5 L11 3 L19 0 Z', INK, { ow: 1, s: 0, l: 0 }); if (!p.ko) { dot(c, -4.4, -3, 2.5, '#7dff8a'); dot(c, 14, -3, 2.5, '#7dff8a'); }
      line(c, 'M-12 -16 L20 -15', '#c9402c', 3.4); line(c, 'M5 -13 L5 6', '#c9402c', 3); piece(c, 'M-3 10 L13 10 L10 17 L0 17 Z', '#7c1f1c', { ow: 2.4, s: 0, l: 0 }); line(c, 'M1 10 L1.6 17 M5 10 L5 17 M9 10 L8.4 17', '#fffbe6', 2);
    },
    off: (c, p) => { rod(c, 0, 24, 0, -24, '#7a4b2a', 4.4); at(c, 0, -24, p.sway * .1, g => { piece(g, 'M-9 0 C-13 -12 -5 -20 4 -19 C13 -18 13 -6 5 -4 C1 -3 0 -8 4 -9', '#7a4b2a', { ow: 3.4, s: 0, l: 0 }); disc(g, 1, -9, 6.6, 6.6, '#7dff8a', { ow: 3, dx: 2, dy: 2 }); }); rod(c, -2, -20, -11, -10, BONE, 2, { ow: 2.6 }); },
    glow: (c, p, n, f) => { const x = f[4] + Math.sin(f[6]) * 33, y = f[5] + Math.cos(f[6]) * 33; halo(c, x, y, 15 + p.fx * 24, '#7dff8a', .55 + p.fx * .4); }
  });

  /* ---- Kobold digger ---- */
  const KOB = '#c98a52';
  F.kobold = person({
    box: { x: -62, y: -100, w: 134, h: 112 }, kind: 'swing', step: 25, stride: 12, lift: 8, bounce: 5, swag: 1.2, hip: 15, sh: 34, sw: 11, al: [10.6, 10], aw: 8.6, lw: 9, gap: 7, hx: 5, hh: 48, hand: 5.4, sweep: 26, armN: .16, rest: { an: [.35, 2, 3.9], af: [.1, .9, 1.4], lean: .12 }, skin: KOB, pants: KOB, boot: '#a56a3a', bare: true,
    back: (c, p) => { piece(c, `M-10 -14 C-22 -12 -32 ${-6 + p.sway * 4} -40 ${-13 + p.sway * 6} C-34 ${2 + p.sway * 3} -18 0 -8 -6 Z`, KOB, { dx: 2, dy: 2 }); disc(c, -17, -27, 11, 13, '#7d5a34', { dx: 3, dy: 3 }); line(c, 'M-24 -31 Q-17 -27 -10 -31', INK, 2); },
    torso: (c, p) => { piece(c, 'M-13 -37 C-17 -26 -16 -15 -13 -9 L13 -9 C16 -17 16 -28 12 -37 Z', KOB, { dx: 4, dy: 3 }); fill(c, 'M-3 -34 C-7 -24 -6 -14 -3 -9 L9 -9 C11 -18 10 -28 7 -34 Z', light(KOB, .45)); piece(c, 'M-14 -16 L14 -16 L12 -5 L-12 -5 Z', '#4d5a7a', { ow: 3, dx: 2, dy: 2 }); tube(c, 'M-12 -36 L9 -15', '#5a3318', 3.6, { ow: 3 }); },
    face: (c, p) => {
      const m = p.open; piece(c, 'M-15 -2 L-33 -12 L-29 -2 L-34 6 L-14 9 Z', dark(KOB, .12), { dx: 2, dy: 2 }); piece(c, `M2 8 C12 ${12 + m * 6} 22 ${13 + m * 8} 31 ${9 + m * 8} L31 4 L6 0 Z`, dark(KOB, .16), { ow: 3, dx: 1, dy: 1.4 });
      piece(c, 'M-17 -2 C-18 -16 -8 -21 3 -20 C14 -19 18 -11 23 -8 C32 -6 38 -2 37 4 C34 9 20 9 13 11 C2 16 -14 12 -17 -2 Z', KOB, { dx: 4, dy: 4 }); tooth(c, 22, 8.4, .8, -1); tooth(c, 30, 7.6, .8, -1); disc(c, 35, .4, 3.2, 2.8, '#3a241a', { ow: 1.8, s: 0, l: .4, w: 1 });
      eyes(c, { x: 9, y: -4, gap: 6, r: 4.6, white: '#fff6c4', pupil: .5, brow: 1.4, browCol: dark(KOB, .5), ko: p.ko, blink: p.blink });
      piece(c, 'M-18 -10 C-18 -26 -7 -31 3 -30 C14 -29 20 -22 19 -11 L24 -9 L-19 -8 Z', '#e0a32c', { dx: 4, dy: 3 }); slab(c, 5, -25, 10, 11, '#6d7683', 2, { ow: 2.8 }); disc(c, 10.4, -19.6, 3.8, 3.8, '#fff3a8', { ow: 2, s: 0, l: 0 });
    },
    item: c => { rod(c, 0, 12, 0, -28, WOOD, 4.8); piece(c, 'M-24 -21 C-15 -34 15 -36 26 -23 C15 -28 6 -28 4 -24 L-4 -24 C-8 -27 -16 -26 -24 -21 Z', '#8b95a2', { dx: 2.4, dy: 2.4 }); }, glow: (c, p) => { if (!p.ko) halo(c, 22, -69, 17, '#fff0a0', .5); }
  });

  /* ---- Axe thrower ---- */
  const TH = '#a7a349';
  F.thrower = person({
    box: { x: -92, y: -124, w: 164, h: 136 }, kind: 'throw', step: 29, stride: 14, lift: 9, bounce: 5, hip: 21, sh: 45, sw: 13, al: [12, 12], aw: 9, lw: 10, gap: 7.6, hx: 5, hh: 62, hand: 5.6, rest: { an: [.8, .8, 2.3], af: [.1, .8, 1.4], lean: .06 }, skin: TH, pants: '#7a4b2a', boot: '#4b3220', fore: '#5a3318',
    torso: (c, p) => { piece(c, 'M-14 -50 C-19 -38 -17 -24 -13 -16 L14 -16 C18 -25 18 -40 13 -50 Z', TH, { dx: 5, dy: 3.4 }); tube(c, 'M-13 -49 L12 -21', '#5a3318', 5, { ow: 3 }); for (const q of [.25, .5, .75]) slab(c, -13 + 25 * q - 3, -49 + 28 * q - 5, 6, 8, STEEL, 1.6, { ow: 2.2, dx: 1, dy: 1 }); piece(c, `M-14 -19 L15 -19 L${14 + p.sway * 2} -6 L${p.sway * 2} -10 L${-13 + p.sway * 2} -5 Z`, '#9c4a2c', { ow: 3, dx: 2, dy: 2 }); belt(c, -22, 14.6); },
    face: (c, p) => orcFace(c, p, { skin: TH, hat: (g, q) => { piece(g, `M-17 -10 C-28 ${-10 + q.sway * 3} -36 ${-4 + q.sway * 5} -40 ${3 + q.sway * 6} L-32 ${2 + q.sway * 5} L-34 ${10 + q.sway * 5} C-28 2 -22 -2 -15 -4 Z`, RED, { ow: 3, dx: 1.6, dy: 1.6 }); piece(g, 'M-18 -13 C-8 -18 12 -18 21 -12 L20 -5 C10 -10 -8 -10 -18 -6 Z', RED, { ow: 3, dx: 2, dy: 2 }); line(g, 'M-6 -21 C-4 -27 2 -29 8 -27 M0 -21 C3 -25 7 -26 12 -24', '#2c2622', 3.4); } }), item: (c, p) => p.gone > .5 ? 0 : axe(c, { s: .74 })
  });

  /* ---- Berserker: two axes and no plan ---- */
  const BZ = '#c56a3e';
  F.berserk = person({
    box: { x: -84, y: -132, w: 176, h: 144 }, kind: 'twin', step: 34, stride: 17, lift: 10, bounce: 5, swag: 1.2, hip: 24, sh: 55, sw: 19, al: [15, 14], aw: 13, lw: 12.6, gap: 9.4, hx: 7, hh: 70, hand: 7, hw: 7, sweep: 34, rest: { an: [.55, .75, 1.95], af: [.75, .6, 1.95], lean: .1 }, skin: BZ, pants: '#5a4634', boot: '#6e5a46', fore: '#7d8794',
    torso: (c, p) => { piece(c, 'M-20 -61 C-27 -46 -22 -26 -15 -17 L17 -17 C24 -27 27 -47 19 -61 Z', BZ, { dx: 6, dy: 4 }); line(c, 'M-11 -47 Q0 -41 12 -47 M2 -45 L2 -30 M-6 -36 L8 -36', dark(BZ, .42), 2.2); line(c, 'M-17 -56 L-7 -42 M-12 -58 L-3 -45', '#e8f0f0', 3); piece(c, `M-17 -21 L19 -21 L${20 + p.sway * 2} -4 L${10 + p.sway * 2} -8 L${2 + p.sway * 2} 0 L${-8 + p.sway * 2} -7 L${-17 + p.sway * 2} -2 Z`, '#8d6b46', { dx: 3, dy: 2.4 }); belt(c, -25, 18, '#43301f', '#c3ccd4'); },
    face: (c, p) => orcFace(c, p, { skin: BZ, hat: g => { piece(g, 'M14 -20 C24 -23 28 -32 26 -40 C35 -30 33 -14 19 -11 Z', BONE, { dx: 2, dy: 2 }); piece(g, 'M-12 -20 C-22 -22 -28 -30 -28 -39 C-37 -27 -31 -11 -16 -10 Z', BONE, { dx: 2, dy: 2 }); piece(g, 'M-17 -9 C-18 -23 -8 -28 2 -28 C13 -28 21 -22 20 -9 L10 -12 L3 -3 L-3 -11 Z', '#7d8794', { dx: 4, dy: 3 }); } }),
    front: (c, p) => { c.save(); c.translate(7, -70); piece(c, `M-9 15 C-10 26 -3 ${36 + p.sway * 2} 5 ${40 + p.sway * 2} C13 36 20 27 20 14 C13 20 -2 21 -9 15 Z`, '#e2572b', { dx: 3, dy: 3 }); c.restore(); }, item: c => axe(c, { s: .96 }), off: c => axe(c, { s: .9 })
  });

  /* ---- Imp: red, rude, never alone ---- */
  const IMP = '#dd4433';
  F.imp = flyer({
    box: { x: -54, y: -78, w: 108, h: 96 }, bob: 7,
    draw(c, p) {
      c.save(); c.translate(0, -28 + p.y); c.rotate(p.lean + .06); c.scale(p.sx, p.sy); at(c, 6, -6, 0, g => batWing(g, p.flap, 1, '#7d1f2c', '#4a1018', .72));
      tube(c, `M-8 12 C-18 18 -28 ${12 + p.sway * 4} -30 ${2 + p.sway * 6}`, IMP, 3.6, { ow: 3.4 }); piece(c, `M-36 ${3 + p.sway * 6} L-29 ${-9 + p.sway * 6} L-24 ${4 + p.sway * 6} Z`, IMP, { ow: 3, dx: 1.4, dy: 1 }); limb2(c, -3, 14, -5 + p.sway * 3, 25, IMP); limb2(c, 6, 14, 7 + p.sway * 3, 24, dark(IMP, .12));
      piece(c, 'M-9 0 C-12 9 -8 17 1 17 C10 17 13 9 10 0 Z', IMP, { dx: 3, dy: 3 }); fill(c, 'M-3 5 C-4 12 0 14 3 14 C7 14 8 9 7 5 Z', light(IMP, .35)); limb2(c, 10, 4, 21, 1 + p.sway * 2, dark(IMP, .1)); piece(c, 'M8 -21 L15 -35 L18 -17 Z', BONE, { ow: 3, dx: 1.4, dy: 1 }); piece(c, 'M-9 -20 L-15 -34 L-1 -23 Z', BONE, { ow: 3, dx: 1.4, dy: 1 });
      piece(c, 'M-15 -11 L-29 -17 L-16 -2 Z', IMP, { ow: 3.4, dx: 1.4, dy: 1.4 }); piece(c, 'M-17 -9 C-17 -21 -7 -25 3 -25 C14 -25 20 -18 20 -9 C20 0 12 6 3 6 C-8 6 -17 1 -17 -9 Z', IMP, { dx: 4, dy: 4 }); eyes(c, { x: 5, y: -11, gap: 7, r: 5, white: '#ffe84a', pupil: .4, brow: 2.4, browW: 3.2, ko: p.ko }); piece(c, `M-5 -3 Q6 1 16 -4 Q14 ${3 + p.open * 5} 6 ${3.4 + p.open * 5} Q-3 ${3 + p.open * 4} -5 -3 Z`, '#fffbe6', { ow: 2.2, s: 0, l: 0 }); line(c, 'M0 -1.6 L0 2.4 M5 -.8 L5 3 M10 -1.4 L10 2.6', INK, 1.4);
      limb2(c, -8, 4, -1 + p.sway * 2, 10, IMP); at(c, -8, -5, 0, g => batWing(g, p.flap, -1, '#9c2836', '#4a1018', .72)); c.restore();
    }
  });
  function limb2(c, x0, y0, x1, y1, col) { rod(c, x0, y0, x1, y1, col, 5, { ow: 3.6 }); disc(c, x1, y1, 3.4, 3.4, col, { ow: 3, dx: 1, dy: 1, w: 1 }); }

  /* ---- Magma brute: stones held together by something hot ---- */
  const ROCK = '#6a5650', LAVA = '#ff9a1f';
  const rock = (c, d, cracks, o) => { piece(c, d, ROCK, { dx: 5, dy: 5, l: .2, ...o }); if (cracks) { line(c, cracks, '#d2400e', 4.4); line(c, cracks, LAVA, 2.6); line(c, cracks, '#ffe890', 1.1); } };
  F.magma = person({
    box: { x: -76, y: -122, w: 156, h: 134 }, kind: 'slam', step: 32, stride: 13, lift: 7, bounce: 3, hip: 21, sh: 56, sw: 22, al: [16, 16], aw: 13, lw: 15, gap: 11, hx: 7, hh: 66, hand: 11, hw: 8, armN: .3, rest: { an: [.3, .5, 2], af: [.35, .5, 1.6], lean: .1 }, skin: ROCK, pants: ROCK, boot: dark(ROCK, .15),
    foot: (c, col) => rock(c, 'M-10 -8 L7 -9 L13 -1 L14 5 L-10 5 L-12 -1 Z', 'M-2 -7 L1 -1 L6 1', { dx: 2.6, dy: 2 }), torso: c => rock(c, 'M-20 -64 L-4 -69 L17 -65 L27 -48 L22 -26 L10 -14 L-13 -14 L-24 -28 L-28 -49 Z', 'M-12 -62 L-7 -48 L-16 -37 L-8 -26 M9 -63 L6 -52 L15 -42 L8 -30 L11 -18 M-7 -48 L6 -52'),
    face: (c, p) => { rock(c, 'M-16 -8 L-9 -20 L5 -23 L18 -16 L21 0 L15 13 L0 17 L-13 11 Z', 'M-8 -19 L-3 -12 L-9 -6'); piece(c, 'M-4 -7 L7 -3 L4 4 L-4 1 Z', '#ffe45a', { ow: 2.4, s: 0, l: 0 }); piece(c, 'M20 -7 L11 -3 L13 4 L20 1 Z', '#ffe45a', { ow: 2.4, s: 0, l: 0 }); piece(c, `M-3 8 L4 10 L9 8 L16 9 L13 ${14 + p.open * 5} L1 ${15 + p.open * 5} Z`, LAVA, { ow: 2.4, s: 0, l: 0 }); for (const [x, s] of [[-7, 1], [3, 1.3], [12, .9]]) piece(c, `M${x - 5 * s} -20 C${x - 7 * s} -29 ${x - 1} -30 ${x + p.sway * 3} ${-41 * (.8 + s * .2)} C${x + 4 * s} -32 ${x + 8 * s} -28 ${x + 5 * s} -20 Z`, LAVA, { ow: 3, s: .2, l: .5 }); },
    front: c => { for (const x of [-22]) rock(c, `M${x - 13} -54 L${x - 6} -66 L${x + 8} -66 L${x + 15} -54 L${x + 9} -44 L${x - 9} -44 Z`, `M${x - 4} -64 L${x + 1} -56 L${x - 4} -49`, { dx: 3, dy: 3 }); }, glow: c => { halo(c, 0, -42, 58, '#ff7a1a', .26); }
  });

  /* ---- War boar, with somebody small holding on ---- */
  const BOAR = '#8f5b3a', JOCKEY = person({ ...F.goblin, box: null, rest: { an: [1, .5, 1.75], af: [1, .4, 1.4], lean: .12 }, item: c => { rod(c, 0, 16, 0, -40, WOOD, 4.4); piece(c, 'M-5 -40 L0 -56 L5 -40 Z', STEEL, { ow: 3, dx: 1.4, dy: 1 }); } });
  F.boar = beast({
    box: { x: -72, y: -122, w: 156, h: 134 }, step: 42, stride: 17, lift: 9, bounce: 6, hip: 25, len: 21, lw: 9.6, leg: BOAR, pads: '#3b2820', paw: 'M-5 -5 L5 -5 L7 4.4 L-6 4.4 Z', tailAt: [-32, -40], headAt: [31, -36], tailD: c => tube(c, 'M0 0 C-8 -3 -8 -11 -2 -10 C3 -8 -4 -3 -11 -9', BOAR, 3.4, { ow: 3.4 }),
    body(c) { piece(c, 'M-35 -34 C-37 -52 -20 -57 -4 -56 C12 -60 32 -56 37 -42 C41 -28 32 -15 18 -14 C2 -9 -16 -11 -26 -16 C-33 -20 -35 -26 -35 -34 Z', BOAR, { dx: 5, dy: 6 }); piece(c, 'M-10 -56 L-3 -66 L2 -57 L8 -69 L14 -58 L22 -69 L25 -57 L34 -63 L36 -46 C28 -52 6 -52 -10 -56 Z', '#4a2f22', { dx: 2, dy: 3 }); line(c, 'M-24 -36 L-18 -32 M-18 -46 L-12 -42 M-26 -25 L-20 -22', dark(BOAR, .42), 2.2); },
    head(c, p) {
      piece(c, 'M6 -15 L15 -26 L18 -10 Z', dark(BOAR, .2), { dx: 1.6, dy: 1.6 }); piece(c, 'M-14 -4 C-14 -16 -4 -20 6 -18 C18 -16 24 -8 34 -6 C38 -3 38 7 34 10 C22 14 6 17 -4 13 C-12 9 -14 3 -14 -4 Z', BOAR, { dx: 4, dy: 4 }); piece(c, 'M29 -7 C36 -9 41 -4 40 3 C39 10 34 12 30 10 C27 4 27 -2 29 -7 Z', '#d98d7e', { ow: 3, dx: 2, dy: 2 }); dot(c, 33.6, -.6, 1.8, INK); dot(c, 34, 5, 1.8, INK);
      piece(c, 'M17 11 C20 18 27 18 29 6 C32 16 26 25 18 22 C14 20 13 14 17 11 Z', BONE, { ow: 3, dx: 1.4, dy: 1.4 }); piece(c, 'M0 -17 L22 -13 L26 -3 L14 1 L-1 -4 Z', '#8993a0', { ow: 3.4, dx: 2.6, dy: 2.6 }); piece(c, 'M9 -15 L16 -28 L17 -12 Z', BONE, { ow: 3, dx: 1.4, dy: 1 }); piece(c, 'M-6 -13 L-13 -27 L2 -17 Z', BOAR, { dx: 1.6, dy: 1.6 });
      if (p.ko) line(c, 'M6 -9 L12 -3 M12 -9 L6 -3', INK, 2.4); else { piece(c, 'M5 -8 L15 -5 Q10 0 5 -8 Z', '#ff5a3c', { ow: 2.2, s: 0, l: 0 }); }
    },
    rider(c, p) { c.save(); c.translate(-8, -40); c.scale(.64, .64); JOCKEY.draw(c, p.ko ? R.pose('hurt', 0, JOCKEY) : { ...R.pose('idle', p.k, JOCKEY), fn: [8, 4, 0], ff: [8, 4, 0], lean: .1 + (p.pitch || 0), y: (p.c || 0) * 3, open: p.open }); c.restore(); }
  });

  /* ---- Wyvern rider ---- */
  const WY = '#3f9a8c', LANCER = person({ ...F.ironorc, offFront: false, off: null, rest: { an: [.9, .6, 1.72], af: [.9, .4, 1.4], lean: .1 }, item: c => { rod(c, 0, 22, 0, -66, WOOD, 5); piece(c, 'M-6 -60 L0 -84 L6 -60 Z', STEEL, { ow: 3.4, dx: 2, dy: 1 }); piece(c, 'M1 -56 L22 -50 L2 -40 Z', RED, { ow: 3, dx: 1.6, dy: 1.6 }); } });
  const wyWing = (c, f, col, bone) => { c.save(); c.scale(-1, 1); wing(c, f, { root: [-8, 0], body: [2, 14], up: 30, out: 42, fin: 32, swing: .78, set: .42, bend: .5, col, bone, w: 3, claw: true }); c.restore(); };
  F.wyvern = flyer({
    box: { x: -92, y: -128, w: 186, h: 176 }, bob: 7,
    draw(c, p) {
      c.save(); c.translate(0, -36 + p.y); c.rotate(p.lean * .6); c.scale(p.sx, p.sy); at(c, 8, -10, 0, g => { g.scale(-.62, .92); wyWing(g, p.flap, dark('#e0a04a', .25), dark(WY, .4)); });
      piece(c, `M-18 -8 C-32 -8 -44 ${2 + p.sway * 4} -58 ${-2 + p.sway * 8} C-66 ${-6 + p.sway * 9} -72 ${-1 + p.sway * 9} -76 ${2 + p.sway * 10} C-70 ${8 + p.sway * 8} -62 ${8 + p.sway * 8} -56 ${7 + p.sway * 7} C-42 ${12 + p.sway * 3} -28 10 -14 8 Z`, WY, { dx: 2, dy: 4 });
      for (const [x, d] of [[-2, 0], [9, .12]]) { limb2(c, x, 10, x - 7, 22 + p.sway * 2, d ? dark(WY, .2) : WY); }
      piece(c, 'M-26 0 C-26 -14 -10 -18 6 -17 C18 -18 26 -26 34 -34 L44 -26 C38 -14 32 2 18 11 C4 18 -22 16 -26 0 Z', WY, { dx: 4, dy: 5 }); fill(c, 'M-14 9 C0 14 14 9 24 -3 C28 -9 33 -18 38 -25 L42 -23 C36 -10 30 4 17 10 C6 15 -8 14 -14 9 Z', '#f0dc9a'); for (const [x, y, r] of [[17, -17, .5], [26, -25, .7]]) at(c, x, y, r - .9, g => piece(g, 'M-4 3 L0 -8 L4 3 Z', '#e0a04a', { ow: 2.6, dx: 1, dy: 1 }));
      c.save(); c.translate(-6, 4); c.scale(.6, .6); LANCER.draw(c, p.ko ? R.pose('hurt', 0, LANCER) : { ...R.pose('idle', p.k, LANCER), fn: [6, -8, 0], ff: [4, -8, 0], y: p.y * -.5 }); c.restore();
      at(c, 38, -31, p.tilt - p.y * .012, g => { const m = Math.max(.15, p.open); piece(g, 'M-6 -9 L-20 -20 L-2 -16 Z', BONE, { ow: 3, dx: 1.4, dy: 1.4 }); piece(g, `M2 6 C12 ${9 + m * 10} 22 ${9 + m * 12} 30 ${5 + m * 12} L26 ${m * 6} L8 -1 Z`, dark(WY, .15), { ow: 3, dx: 1.4, dy: 1.4 }); piece(g, 'M-12 0 C-13 -11 -2 -15 8 -14 C18 -13 24 -8 33 -5 C38 -2 36 5 30 5 C20 6 12 8 4 10 C-6 11 -12 7 -12 0 Z', WY, { dx: 3, dy: 3 }); for (const x of [18, 25, 31]) tooth(g, x, 5, .9, -1); dot(g, 32, -2, 1.5, INK); if (p.ko) line(g, 'M5 -8 L11 -2 M11 -8 L5 -2', INK, 2.4); else { piece(g, 'M4 -7 L15 -5 Q9 1 4 -7 Z', '#ffd83a', { ow: 2.2, s: 0, l: 0 }); dot(g, 10, -4.6, 1.4, INK); line(g, 'M2 -10 L15 -7', INK, 2.8); } });
      at(c, -4, -9, 0, g => wyWing(g, p.flap, '#e0a04a', dark(WY, .25))); c.restore();
    }
  });

  /* ---- Cyclops ---- */
  const CY = '#8fa3c4';
  F.cyclops = person({
    unit: .74, box: { x: -100, y: -196, w: 200, h: 224 }, kind: 'slam', step: 58, stride: 17, lift: 9, bounce: 4, hip: 25, sh: 67, sw: 25, al: [20, 18], aw: 16, lw: 16, gap: 12, hx: 8, hh: 85, hand: 9, hw: 9, sweep: 0, two: false, rest: { an: [.35, 2.05, 3.95], af: [.3, .6, 1.6], lean: .1 }, armN: .12, skin: CY, pants: CY, boot: CY, bare: true, fore: '#6b4426',
    torso: (c, p) => { piece(c, 'M-25 -73 C-36 -54 -34 -26 -21 -15 L24 -15 C36 -28 37 -54 25 -73 Z', CY, { dx: 7, dy: 6 }); fill(c, 'M-9 -46 C-19 -34 -15 -20 -7 -17 L20 -17 C27 -26 25 -40 17 -47 C9 -43 -1 -42 -9 -46 Z', light(CY, .28)); line(c, 'M-14 -57 Q2 -48 18 -57 M8 -27 L8 -24', dark(CY, .4), 2.4); piece(c, `M-24 -24 L27 -24 L${27 + p.sway * 2} -4 L${15 + p.sway * 2} -10 L${4 + p.sway * 2} 0 L${-10 + p.sway * 2} -9 L${-23 + p.sway * 2} -3 Z`, '#8a5a34', { dx: 4, dy: 3 }); tube(c, 'M-24 -24 Q2 -17 27 -24', BONE, 4, { ow: 3 }); },
    face: (c, p) => {
      const m = p.open; piece(c, 'M13 -4 L27 -12 L20 5 Z', dark(CY, .12), { dx: 2, dy: 2 }); piece(c, 'M-17 -4 L-32 -12 L-22 7 Z', CY, { dx: 2, dy: 2 }); piece(c, `M-20 -4 C-20 -20 -9 -25 3 -25 C16 -25 24 -18 24 -4 C27 6 24 ${15 + m * 3} 17 ${19 + m * 3} C8 ${23 + m * 4} -8 ${23 + m * 3} -15 ${16 + m * 2} C-20 11 -20 4 -20 -4 Z`, CY, { dx: 5, dy: 5 });
      piece(c, 'M-3 -24 L3 -40 L10 -24 Z', BONE, { ow: 3.4, dx: 2, dy: 1 }); if (p.ko) line(c, 'M0 -11 L12 1 M12 -11 L0 1', INK, 3.4); else if (p.blink) line(c, 'M-4 -4 Q6 2 16 -4', INK, 3.4); else { piece(c, oval(6, -5, 11, 10), '#fffdf2', { ow: 3.4, s: .12, l: 0 }); dot(c, 9, -4, 5.6, '#e0892a'); dot(c, 9.6, -4, 3, INK); dot(c, 8, -6, 1.6, '#fff'); } line(c, 'M-8 -14 Q6 -21 20 -13', dark(CY, .55), 5);
      piece(c, `M-8 10 Q6 8 20 10 Q19 ${16 + m * 8} 6 ${17 + m * 8} Q-7 ${16 + m * 7} -8 10 Z`, '#7c1f1c', { ow: 2.6, s: 0, l: 0 }); tooth(c, -3, 11, 1.1, -1); tooth(c, 14, 15.6 + m * 6, 1.4);
    },
    item: c => { piece(c, 'M-5 16 L-7 -30 C-14 -40 -13 -56 -2 -60 C10 -62 17 -50 13 -38 C11 -32 8 -28 7 -22 L6 16 Z', '#8a5f38', { dx: 5, dy: 2 }); line(c, 'M-3 -46 Q2 -50 7 -46 M-2 -36 Q2 -39 7 -37 M1 -26 L2 4', dark('#8a5f38', .45), 2); for (const [x, y, r] of [[-12, -46, -1.2], [13, -50, 1.1], [1, -61, 0]]) at(c, x, y, r, g => piece(g, 'M-3.6 2 L0 -11 L3.6 2 Z', '#aeb7c1', { ow: 2.8, dx: 1, dy: 1 })); }
  });

  /* ---- Balloon bomber: he drops things ---- */
  const PILOT = person({ ...F.goblin, rest: { an: [-.5, .5, 2], af: [2.7, .2, 1.4] }, item: null });
  F.balloon = flyer({
    box: { x: -64, y: -166, w: 128, h: 192 }, bob: 3, slow: true,
    draw(c, p) {
      const sw = p.s * .06, throwing = p.anim === 'attack'; c.save(); c.translate(0, -8 + Math.sin(p.k * TAU) * 4); c.rotate(sw * 1.5 + p.lean * .3); line(c, 'M-15 -28 L-26 -82 M15 -28 L26 -82 M0 -28 L0 -72', INK, 5); line(c, 'M-15 -28 L-26 -82 M15 -28 L26 -82 M0 -28 L0 -72', '#d9b878', 2);
      piece(c, 'M-36 -104 C-38 -128 -20 -142 0 -142 C20 -142 38 -128 36 -104 C34 -88 20 -76 10 -66 L-10 -66 C-20 -76 -34 -88 -36 -104 Z', '#d8472f', { dx: 6, dy: 7 }); c.save(); c.clip(A.P('M-36 -104 C-38 -128 -20 -142 0 -142 C20 -142 38 -128 36 -104 C34 -88 20 -76 10 -66 L-10 -66 C-20 -76 -34 -88 -36 -104 Z')); fill(c, 'M-12 -144 C-20 -120 -16 -90 -6 -64 L6 -64 C16 -90 20 -120 12 -144 Z', '#f2d79a'); fill(c, 'M4 -144 C10 -120 9 -90 3 -64 L6 -64 C16 -90 20 -120 12 -144 Z', dark('#f2d79a', .2)); line(c, 'M-12 -144 C-20 -120 -16 -90 -6 -64 M12 -144 C20 -120 16 -90 6 -64', INK, 2.4); c.restore();
      piece(c, 'M16 -122 L30 -117 L28 -102 L14 -106 Z', '#e8a03a', { ow: 2.8, dx: 1.6, dy: 1.6 }); line(c, 'M14 -119 L18 -122 M29 -114 L32 -112 M26 -100 L28 -97 M12 -109 L10 -111', INK, 1.8); piece(c, 'M-7 -114 C-7 -121 9 -121 9 -114 C10 -109 7 -107 6 -103 L6 -99 L-5 -99 L-5 -103 C-6 -107 -8 -109 -7 -114 Z', INK, { ow: 1, s: 0, l: 0 }); dot(c, -2.6, -111, 2.4, '#f2d79a'); dot(c, 4.6, -111, 2.4, '#f2d79a');
      slab(c, -12, -68, 24, 7, '#8a5329', 2, { ow: 3 }); c.save(); c.translate(0, -7 - Math.abs(Math.sin(p.k * TAU * 1.5)) * 7); c.rotate(Math.sin(p.k * TAU * 3) * .09); c.scale(.62, .62); PILOT.draw(c, p.ko ? R.pose('hurt', 0, PILOT) : R.pose(throwing ? 'attack' : 'idle', p.k, PILOT)); c.restore();
      piece(c, 'M-19 -29 L19 -29 L15 0 L-15 0 Z', '#c08a48', { dx: 4, dy: 3 }); line(c, 'M-17 -19 L17 -19 M-16 -10 L16 -10 M-9 -28 L-8 -1 M0 -28 L0 -1 M9 -28 L8 -1', dark('#c08a48', .42), 1.8); slab(c, -21, -32, 42, 6, '#8a5329', 2.6, { ow: 3, dx: 0, dy: 2 }); if (!throwing || p.k < .45) { rod(c, -12, -1, -12, 6, '#d9b878', 1.6, { ow: 2 }); disc(c, -12, 10, 6.4, 6.4, '#3d4350', { ow: 3, dx: 2, dy: 2 }); } disc(c, 12, 8, 6.4, 6.4, '#3d4350', { ow: 3, dx: 2, dy: 2 }); c.restore();
    }
  });

  /* ---- Wraith ---- */
  const GH = '#bfe9ea';
  F.wraith = flyer({
    box: { x: -66, y: -124, w: 136, h: 152 }, bob: 4, slow: true, ghost: true,
    draw(c, p) {
      const a = p.s * 6, b = p.c * 6; c.save(); c.translate(p.c * 3, -8 + p.s * 6); c.rotate(p.lean + p.c * .09); c.scale(1 - p.s * .035, 1 + p.s * .045); piece(c, `M-15 -74 C-26 -56 -24 -34 -30 ${-10 + a} C-34 ${2 + b} -42 ${4 + a} -46 ${8 + b} C-36 ${14 + a} -28 ${10 + b} -22 ${4 + a} C-20 ${12 + b} -14 ${16 + a} -10 ${20 + b} C-8 ${10 + a} -4 ${6 + b} 0 ${4 + a} C4 ${10 + b} 10 ${12 + a} 16 ${14 + b} C14 ${4 + a} 20 -12 20 -34 C22 -52 20 -64 14 -74 Z`, GH, { dx: 6, dy: 4, s: .3 });
      tube(c, `M-12 -54 C-16 -42 -6 -34 ${8 + p.fx * 10} ${-38 - p.fx * 6}`, GH, 8); for (const d of [-5, 0, 5]) rod(c, 10 + p.fx * 10, -38 - p.fx * 6, 19 + p.fx * 12, -38 + d - p.fx * 6, '#f4ffff', 2, { ow: 2.6 });
      piece(c, 'M-20 -62 C-25 -82 -16 -98 0 -103 C6 -106 11 -104 13 -102 C24 -96 27 -78 22 -62 C12 -52 -10 -52 -20 -62 Z', '#6fb3bd', { dx: 5, dy: 4 }); piece(c, 'M-8 -64 C-13 -78 -7 -91 6 -91 C18 -91 22 -78 19 -65 C11 -59 0 -59 -8 -64 Z', '#15303b', { ow: 3, s: 0, l: 0 });
      if (p.ko) line(c, 'M-2 -81 L3 -76 M3 -81 L-2 -76 M10 -81 L15 -76 M15 -81 L10 -76', '#eaffff', 2.4); else { piece(c, oval(1, -78, 3.6, 5), '#eaffff', { ow: 0, s: 0, l: 0 }); piece(c, oval(13, -78, 3.2, 4.8), '#eaffff', { ow: 0, s: 0, l: 0 }); } fill(c, oval(7.4, -67, 3.4 + p.open * 2, 2.6 + p.open * 5), '#eaffff'); c.restore();
    }, glow: (c, p) => { halo(c, 2, -58, 56, '#9ff0ff', .3); }
  });

  LS.foeKit = { tooth, belt, cleaver, axe, gobFace, gobBody, orcFace, orcBody, spikes, pauldron, plateBody, wing, batWing, limb2, STEEL, IRON, WOOD, HIDE, BONE, GOLD, RED, GOB, ORC };
})();
