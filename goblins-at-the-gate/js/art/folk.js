/* The people of the story who do not fight: Nib with his mother's pot on his head, his mother, and goblins with their whole household on their backs. */
(function () {
  'use strict';
  const { TAU } = LS.util, A = LS.paint, R = LS.rig, G = LS.grim, { INK, piece, fill, line, disc, dot, slab, rod, oval, dark, light, at, halo } = A, { person, part, loose, wag, swing, wave } = R, { STEEL, IRON, WOOD, HIDE, BRASS, maw, belt, rags, bolts, wrap } = G, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const X = LS.folk = {}, NIB = '#8f9c55', EAR = '#8c4a38', LINEN = '#b9ad93';

  /* A goblin who has never hurt anybody, and has seen a lot. o.mood: how the brows sit, below 0 is worried; o.r: size of the eyes; o.grin; o.lid: how tired */
  function face(c, p, o = {}) {
    const g = o.skin || NIB, f = o.droop || 0, flap = q => (q.anim === 'walk' ? q.c * 2.4 : q.sway * 1.8) + q.lag * 5, own = g + f, m = p.open || 0, r0 = (o.r || 6.2) * .74, mood = o.mood ?? -1.6;
    swing(c, 'earF' + own, p, 10, -2, q => flap(q) * .058, c => { piece(c, `M10 -6 C17 -12 26 ${-13 + f} 34 ${-9 + f * 1.5} L28 ${-6 + f * 1.3} L30 ${-1 + f * 1.3} C24 ${2 + f} 16 5 10 4 Z`, dark(g, .24), { ow: 3, dx: 1.6, dy: 1.6 }); fill(c, `M14 -4 C19 -8 24 ${-9 + f} 29 ${-7 + f * 1.4} C24 ${-2 + f} 19 1 14 1 Z`, dark(EAR, .3)); });
    swing(c, 'earN' + own, p, -9, -1, q => flap(q) * -.046, c => { piece(c, `M-9 -7 C-18 -14 -31 ${-13 - f * .6} -42 ${-6 + f * 1.5} L-35 ${-4 + f * 1.3} L-38 ${2 + f * 1.4} L-30 ${3 + f} C-23 ${7 + f * .6} -15 8 -8 6 Z`, g, { ow: 3.2, dx: 2.2, dy: 2.4 }); fill(c, `M-12 -4 C-20 -9 -28 ${-9 + f * .4} -36 ${-4 + f * 1.4} C-30 ${1 + f} -21 5 -12 3 Z`, EAR); });
    piece(c, `M-16 -5 C-17 -15 -8 -19 2 -19 C13 -19 20 -15 20 -6 C21 0 19 5 15 ${9 + m * 4} C12 ${14 + m * 6} 6 ${16.6 + m * 7} 2 ${16 + m * 7} C-4 ${14 + m * 5} -11 10 -13 5 C-15 2 -16 -1 -16 -5 Z`, g, { dx: 4.4, dy: 3.6, w: 1.8 }); if (o.hat) o.hat(c, p);
    line(c, `M-10 6 C-9 9.6 -6 12 -3 13`, dark(g, .4), 1.3); fill(c, 'M-12 1 C-10 6 -6 8 -3 8 L-8 11 C-11 8 -13 5 -12 1 Z', dark(g, .16));
    for (const [ex, k, s] of [[1, 1, 1], [13.4, .86, -1]]) {
      const r = r0 * k, y = -3.4, lk = (o.look ?? 1.2) * k, lid = .26 + (o.lid || 0) * .62; fill(c, oval(ex, y + .3, r + 2, r + 2.2), dark(g, .5)); if (p.ko) { line(c, `M${ex - r * .8} ${y - r * .6} l${r * 1.6} ${r * 1.4} m0 ${-r * 1.4} l${-r * 1.6} ${r * 1.4}`, INK, 1.9); continue; } if (p.blink) { line(c, `M${ex - r} ${y + .6} Q${ex} ${y + r * .7} ${ex + r} ${y + .6}`, INK, 1.8); continue; }
      c.save(); c.beginPath(); c.ellipse(ex, y, r, r * .98, 0, 0, TAU); c.clip(); fill(c, oval(ex, y, r + 1, r + 1), '#ddcf9a', true); fill(c, oval(ex, y - r * .75, r + 1, r * .7), 'rgba(40,24,20,.35)', true); const q = r * (o.pupil || .5) * 1.25; fill(c, oval(ex + lk, y + (o.lookY || 0) + .3, q, q * 1.08), '#b06a1c', true); fill(c, oval(ex + lk + .2, y + (o.lookY || 0) + .4, q * .58, q * .66), '#140a0c', true); c.fillStyle = dark(g, .16); c.beginPath(); c.moveTo(ex - r - 2, y - r - 3); c.lineTo(ex + r + 2, y - r - 3); c.lineTo(ex + r + 2, y - r + lid * r * 2 + mood * s * .5); c.quadraticCurveTo(ex, y - r + lid * r * 2 - 1.2, ex - r - 2, y - r + lid * r * 2 - mood * s * .5); c.fill(); c.restore();
      line(c, `M${ex - r - .6} ${y - r + lid * r * 2 - mood * s * .45 + .3} Q${ex} ${y - r + lid * r * 2 - 1.2} ${ex + r + .6} ${y - r + lid * r * 2 + mood * s * .45 + .3}`, INK, 1.8); dot(c, ex + lk - q * .3, y - q * .34, Math.max(.7, r * .2), '#fff6dc'); line(c, `M${ex - r * .7} ${y + r + 2.6} Q${ex + .4} ${y + r + 4} ${ex + r * .8} ${y + r + 2}`, dark(g, .42), 1.1);
    }
    const b = mood; piece(c, `M-6 ${-10 - b * .7} C-2 -12.6 3 ${-11.4 + b * .3} 6 ${-8.6 + b} L5 ${-6.4 + b} C1.6 -9 -2 ${-9.2 + b * .2} -5.4 ${-7.6 - b * .5} Z`, dark(g, .5), { ow: 1.4, s: 0, l: 0 }); piece(c, `M20 ${-10 - b * .7} C16 -12.4 12 ${-11 + b * .3} 9 ${-8.6 + b} L10 ${-6.4 + b} C13 -9 16 ${-9.2 + b * .2} 19.6 ${-7.6 - b * .5} Z`, dark(g, .54), { ow: 1.4, s: 0, l: 0 });
    if (o.grin) maw(c, -4.6, 6.6, 15.6, 5.4, { m: Math.max(.1, m), sag: 4.6, h: 1.7, gape: 5, n: 8, size: 3.2, seed: 5, low: 4 }); else maw(c, -2.6, 9, 14, 8.4, { m, sag: -1.8 + m * 3, h: 1.1, gape: 6.4, n: 5, size: 3, seed: 8, low: 3 });
    piece(c, 'M6 -2.6 C8.6 -4 10 -3.6 11 -2 C17 -.6 24.4 3.2 25 8.4 C24.6 11.2 21.6 11 19.6 9.6 C15.6 8 11 8 7.4 6 C5 4 4.6 0 6 -2.6 Z', light(g, .08), { ow: 2.3, dx: 1.6, dy: 1.8, w: 1.1 }); fill(c, oval(19.4, 8.6, 1.4, 1), INK);
  }

  /* The pot. It has been in the family for four generations and it is wanted back. */
  const POT = '#5b5f68', pot = (c, p) => {
    line(c, 'M-15 -5 C-18 10 -6 21 4 20 C14 20 20 8 18 -7', INK, 3.2); line(c, 'M-15 -5 C-18 10 -6 21 4 20 C14 20 20 8 18 -7', '#7d6a50', 1.3);
    piece(c, 'M-17 -8 C-20 -20 -19 -33 -11 -37 C-3 -40 9 -40 15 -36 C22 -31 22 -20 20 -9 C8 -13 -6 -13 -17 -8 Z', POT, { dx: 7, dy: 4, w: 2.2, in: g => { line(g, 'M-18 -16 C-6 -21 10 -21 21 -17', dark(POT, .4), 1.6); line(g, 'M3 -38 L1 -32 L5 -28 L3 -23 M-9 -26 L-5 -23 M-10 -22 L-6 -20', INK, 1.5); } });
    for (const d of ['M-18 -17 C-25 -18 -25 -9 -18 -10', 'M20 -18 C27 -19 27 -10 20 -11']) { line(c, d, INK, 6); line(c, d, '#7b8088', 2.4); } piece(c, 'M-21 -6 C-8 -13 10 -13 23 -7 C24 -4 23 -2 21 -2.6 C10 -8 -8 -8 -19 -1.8 C-21 -2 -22 -4 -21 -6 Z', '#747a83', { ow: 2.8, dx: 1.4, dy: 1.4, w: 1.2 }); bolts(c, [[-13, -7.4], [-2, -10], [11, -9.6]], STEEL, 1.4);
  };
  /* What the gatekeeper wears. One size fits somebody else. */
  const helm = (c, p) => {
    swing(c, 'gateplume', p, 0, -36, q => q.sway * -.09 + q.lag * .3, g => piece(g, 'M0 -36 C-12 -50 -28 -42 -34 -22 C-29 -28 -25 -26 -24 -18 C-18 -27 -10 -31 0 -36 Z', '#7a2320', { ow: 3, dx: 3, dy: 3 })); piece(c, 'M-19 -5 C-23 -22 -14 -36 1 -37 C17 -37 26 -24 22 -6 C10 -11 -8 -11 -19 -5 Z', '#7b8089', { dx: 6, dy: 4, w: 2.2, in: g => { line(g, 'M-14 -20 L-6 -16', INK, 1.4); } }); slab(c, -1, -38, 5, 29, '#565b63', 1, { ow: 2.6, dx: 1.6, dy: 0 }); piece(c, 'M-22 -4 C-8 -12 10 -12 25 -6 C26 -3 25 0 22 0 C10 -6 -8 -6 -20 1.4 C-22 1 -23 -2 -22 -4 Z', '#565b63', { ow: 3, dx: 1.4, dy: 1.6 }); bolts(c, [[-14, -5.6], [-5, -8.4], [10, -8.2], [18, -5.6]], STEEL, 1.5);
  };
  /* A lantern on a ring. lit: 0 an ordinary flame, 1 the ember from the beacon */
  const lantern = (c, lit) => {
    line(c, 'M0 0 L0 7', INK, 4); line(c, 'M0 0 L0 7', IRON, 1.6); piece(c, 'M-9 13 L-5 6 L5 6 L9 13 Z', lit ? BRASS : '#565b63', { ow: 3, dx: 1.6, dy: 1 }); piece(c, 'M-7.6 13 L7.6 13 L9 31 L-9 31 Z', lit ? '#ff9a34' : '#e8a83c', { ow: 3, raw: true, s: .1, l: 0, in: g => { fill(g, oval(0, 25, 8, 8), lit ? '#ffcf6a' : '#ffd98a', true); } });
    fill(c, lit ? 'M0 15 C6 20 6.6 26 3.6 29.6 L-3.6 29.6 C-6.6 26 -5 22 0 15 Z' : 'M0 18 C4 22 4 27 2 29.6 L-2 29.6 C-4 27 -3.4 23 0 18 Z', lit ? '#d8400f' : '#d8741c', true); fill(c, 'M0 22 C2.6 25 2.4 28 1.4 29.6 L-1.4 29.6 C-2.4 28 -2 25.4 0 22 Z', '#fff6d8', true); for (const x of [-4.2, 4.2]) line(c, `M${x} 13 L${x * 1.2} 31`, INK, 1.8); slab(c, -10.4, 30, 20.8, 5.4, lit ? BRASS : '#565b63', 1.4, { ow: 3, dx: 1.4, dy: 1.6 }); bolts(c, [[-7, 32.6], [7, 32.6]], STEEL, 1.1);
  };
  /* Hand and glow of whatever hangs from the far arm */
  const off = lit => c => lantern(c, lit), glow = (lit, r) => (c, p, n, f) => { const k = 1 + sin((p.k || 0) * TAU * 2) * .06; halo(c, f[4], f[5] + 23, r * k, lit ? '#ff9a3a' : '#ffb95a', lit ? .7 : .55); halo(c, f[4], f[5] + 24, r * .42, '#fff0c0', .5); };

  const SHIRT = '#4f4652', RAG = '#7d211d';
  const scarf = (c, p, col = RAG) => { wag(c, 'nibscarf' + col, p, -8, -33, 25, (q, v) => (q.sway * 3 + wave(q, v) * 2.6) * v - (q.wind - .14) * 7 * v * v, g => piece(g, 'M-8 -37 C-15 -35 -25 -34 -33 -25 L-28 -24 L-30 -18 C-22 -22 -14 -25 -9 -29 Z', dark(col, .2), { ow: 2.8, dx: 2, dy: 1.6 })); piece(c, 'M-12 -39 C-6 -43 7 -43 12 -39 C14 -34 10 -30 0 -29 C-10 -30 -14 -34 -12 -39 Z', col, { ow: 3, dx: 2.4, dy: 2.4 }); line(c, 'M-9 -36 Q0 -32 9 -36', dark(col, .4), 1.4); };
  const body = (c, p) => { rags(c, p, -11, 12, -17, 15, dark(SHIRT, .1), { n: 5, amp: 3, seed: 41 }); piece(c, 'M-10 -39 C-14 -30 -13 -20 -10 -12 L11 -12 C14 -20 13 -31 10 -39 Z', SHIRT, { dx: 4, dy: 3, in: g => { line(g, 'M1 -38 L1 -14', dark(SHIRT, .4), 1.4); } }); piece(c, 'M3 -28 L10 -29 L10.6 -22 L4 -21 Z', '#6d5a3a', { ow: 1.4, s: .16, l: 0 }); line(c, 'M4 -28 l-1 -2 M7 -28.6 l0 -2 M4.4 -21 l-.6 2 M8 -21.6 l.4 2', LINEN, 1); belt(c, -18, 11.4, '#33241a', BRASS); };
  const LEGS = { adult: true, gait: 'stalk', nerve: 1, hip: 20, sh: 38, sw: 8.6, al: [11.4, 11.4], aw: 6.6, lw: 7.6, gap: 5.6, hx: 5, hh: 50, hand: 4.7, hw: 4, stride: 13, lift: 9, bounce: 4, swag: 1, step: 27, bare: true, claw: '#b9ad8c', pants: '#3f3834', boot: NIB, skin: NIB, kind: 'swing', sweep: 0 };
  const nib = (o = {}) => person({ ...LEGS, box: { x: -64, y: -112, w: 136, h: 126 }, rest: { an: [.3, .8, 2], af: [1.45, .35, PI], lean: .13, tilt: -.1, ...(o.rest || {}) }, sleeve: SHIRT, glove: NIB, armF: .05, torso: body, front: (c, p) => scarf(c, p), face: (c, p) => face(c, p, { hat: o.hat || pot, ...(o.face || {}) }), off: o.off, item: o.item, glow: o.glow });

  X.nib = nib({ off: off(0), glow: glow(0, 40) });
  X.nibafraid = nib({ off: off(0), glow: glow(0, 40), rest: { an: [2.4, 1.9, 3], af: [1.45, .35, PI], lean: -.08, tilt: -.05 }, face: { mood: -3.2, r: 7.6, pupil: .36, droop: 6, look: 0 } });
  X.nibember = nib({ off: off(1), glow: glow(1, 60), rest: { an: [.3, .8, 2], af: [1.6, .3, PI], lean: .1 }, face: { mood: -1.2 } });
  X.nibplain = nib({ rest: { an: [.5, 1.6, 2], af: [.5, 1.5, 2] } });
  X.nibguard = nib({
    hat: helm, rest: { an: [-.5, 1.7, 2], af: [1.25, .35, PI], lean: -.03, tilt: -.06 }, face: { mood: 1.4, grin: true },
    off: (c, p) => { rod(c, 0, 26, 0, -74, WOOD, 4.4); wrap(c, -8, 6, 2); piece(c, 'M-3 -72 L-1 -98 L3 -72 Z', STEEL, { ow: 3, dx: 1.4, dy: 0 }); piece(c, 'M1 -76 C10 -84 18 -82 23 -73 L19 -70 L22 -66 C18 -61 14 -59 6 -58 L1 -62 Z', '#7f868e', { ow: 3, dx: 3, dy: 2 }); piece(c, 'M-1 -72 L-13 -68 L-1 -64 Z', '#7f868e', { ow: 2.8, dx: 1, dy: 1 }); wag(c, 'gateflag', p, 1, -48, 29, (q, v) => (q.sway * -3 + wave(q, v) * 2.4) * v, g => piece(g, 'M1 -56 C10 -58 20 -51 30 -54 L26 -48 L31 -44 L25 -41 L29 -36 C18 -35 10 -41 1 -39 Z', '#2f4a78', { ow: 3, dx: 2.4, dy: 2 }), 4, -PI / 2); }
  }); X.nibguard.box = { x: -66, y: -150, w: 142, h: 164 };

  /* ---- His mother. She has a spoon and she is not afraid of anything. ---- */
  const MA = '#7c8a4c', SHAWL = '#6b2430', SKIRT = '#3f3648';
  X.ma = person({
    ...LEGS, gait: 'march', box: { x: -66, y: -112, w: 142, h: 126 }, skin: MA, pants: SKIRT, boot: '#33271f', bare: false, hip: 18, sh: 38, sw: 12, gap: 6.4, hx: 4, hh: 51, aw: 7.6, stride: 9, lift: 6, bounce: 3, sleeve: '#8f8570', rest: { an: [-.55, 1.8, 2], af: [1.2, 1, 2.85], lean: .08 },
    torso: (c, p) => { const s = p.sway * 1.6; piece(c, `M-13 -40 C-20 -30 -21 -14 ${-21 + s} -3 L${-14 + s} 0 L${-8 + s} -3 L${0 + s} 1 L${8 + s} -3 L${15 + s} 0 L${21 + s} -4 C22 -16 20 -31 13 -40 Z`, SKIRT, { dx: 6, dy: 3 }); piece(c, `M-5 -32 L12 -32 C17 -23 18 -13 ${16 + s} -4 L${10 + s} -1 L${5 + s} -5 L${-1 + s} -1 L${-8 + s} -5 C-9 -14 -8 -23 -5 -32 Z`, LINEN, { ow: 2.8, dx: 4, dy: 2.4 }); slab(c, 0, -18, 10, 8, '#94896f', 1, { ow: 1.6, s: 0, l: 0 }); belt(c, -26, 13.4, '#33241a', null); },
    front: (c, p) => { rags(c, p, -15, 16, -36, 13, dark(SHAWL, .1), { n: 6, amp: 2.4, seed: 17, ow: 2.6 }); piece(c, 'M-15 -43 C-7 -47 9 -47 15 -42 C18 -36 11 -31 2 -28 C-8 -31 -17 -36 -15 -43 Z', SHAWL, { ow: 3, dx: 3, dy: 2.4 }); disc(c, 2, -34, 3.2, 3.2, BRASS, { ow: 2.2, dx: 1, dy: 1, w: 1 }); },
    face: (c, p) => face(c, p, { skin: MA, mood: 1.4, r: 5.4, pupil: .46, droop: -1, lid: .1, hat: g => { piece(g, 'M-15 -8 L-13 -2 L-10 -7 L-7 -3 L-3 -9 L2 -6 L6 -10 L11 -7 L14 -10 L18 -7 L17 -18 L-11 -18 Z', '#9c978c', { ow: 2.4, dx: 2, dy: 2 }); piece(g, 'M-17 -4 C-20 -20 -10 -28 2 -28 C15 -28 23 -19 21 -7 C12 -14 -7 -15 -17 -4 Z', SHAWL, { dx: 5, dy: 4, in: q => line(q, 'M-14 -12 C-4 -21 10 -21 20 -13', dark(SHAWL, .4), 1.5) }); piece(g, 'M-17 -7 C-26 -11 -31 -5 -33 3 L-28 2 L-26 9 C-21 5 -17 0 -17 -7 Z', dark(SHAWL, .16), { ow: 2.8, dx: 2, dy: 2 }); line(g, 'M20 5 L21 9', INK, 3); disc(g, 21, 11, 2.6, 2.6, BRASS, { ow: 2, dx: 1, dy: 1, w: 1 }); } }),
    off: c => { rod(c, 0, 9, 0, -26, '#7d5a38', 3.8); piece(c, oval(0, -33, 6.4, 8.4), '#7d5a38', { ow: 3.2, dx: 2, dy: 2 }); fill(c, oval(-.6, -33.4, 3.6, 5.4), dark('#7d5a38', .34)); }
  });

  /* ---- Goblins on the move, with everything they own ---- */
  const run = { an: [1.3, .2, 2.5], af: [1.5, .15, 2.4], lean: .2 }, both = { an: [3.62, -.5, 3], af: [2.6, .5, 3], lean: .12 }, SK = ['#7f8f49', '#8d8f4e', '#6f8246', '#94955c', '#86974f'];
  let glad = false;
  const mover = (o, box) => goer(o, box, glad), goer = (o, box, glad) => person({ ...LEGS, gait: glad ? 'march' : 'scuttle', box: box || { x: -80, y: -150, w: 156, h: 164 }, skin: o.skin || SK[0], pants: '#3f3834', boot: o.skin || SK[0], stride: glad ? 13 : 11, lift: 9, bounce: 5, swag: 1.2, step: 32, rest: o.rest || run, torso: (c, p) => { const v = o.cloth || HIDE; rags(c, p, -10, 11, -19, 16, dark(v, .24), { n: 5, amp: 3, seed: 51 + v.charCodeAt(2) }); piece(c, 'M-10 -39 C-14 -30 -13 -20 -10 -13 L11 -13 C14 -20 13 -31 10 -39 Z', v, { dx: 4, dy: 3, in: g => { line(g, 'M1 -38 L1 -14', dark(v, .4), 1.4); } }); belt(c, -19, 11, '#2c2018', null); }, back: o.back, front: o.front, face: (c, p) => face(c, p, { skin: o.skin || SK[0], ...(glad ? { mood: -.5, r: 5.8, pupil: .5, grin: true } : { mood: -2.7, r: 6.6, pupil: .38, droop: 4 }), hat: o.hat }), item: o.item, off: o.off });
  const ropes = c => { line(c, 'M-9 -38 C-2 -31 5 -27 10 -19', INK, 4.2); line(c, 'M-9 -38 C-2 -31 5 -27 10 -19', '#8f7a50', 1.9); };
  const CH = '#6b4a30', chair = c => { for (const [x0, y0, x1, y1] of [[-14, 0, -18, 30], [14, 0, 18, 30]]) rod(c, x0, y0, x1, y1, dark(CH, .14), 5); rod(c, -14, 0, -16, -40, CH, 5.2); rod(c, 14, 0, 16, -40, CH, 5.2); for (const y of [-12, -24, -36]) slab(c, -15, y - 3, 30, 6, light(CH, .1), 1.4, { ow: 3, dx: 1, dy: 1.6, in: g => line(g, `M-12 ${y} L10 ${y + .6}`, dark(CH, .4), 1.1) }); slab(c, -18, -3, 36, 8, CH, 2, { ow: 3.4, dx: 2, dy: 2 }); };
  const CK = '#54382a', clock = c => { slab(c, -15, -34, 30, 86, CK, 2, { dx: 5, dy: 3 }); piece(c, 'M-19 -33 L-13 -47 L0 -53 L13 -47 L19 -33 Z', light(CK, .1), { dx: 4, dy: 3 }); disc(c, 0, -21, 11, 11, '#b9ad8c', { ow: 3, dx: 2, dy: 2 }); line(c, 'M0 -21 L0 -28 M0 -21 L5 -18', INK, 2.2); slab(c, -8, -3, 16, 42, '#191014', 1, { ow: 2.6, s: 0, l: 0 }); line(c, 'M0 -2 L3 24', BRASS, 2); disc(c, 3.4, 26, 5, 5, BRASS, { ow: 2.4, dx: 1.4, dy: 1.4 }); slab(c, -18, 46, 36, 8, light(CK, .1), 1, { ow: 3, dx: 2, dy: 2 }); };
  const bundle = (c, col) => { piece(c, 'M-26 6 C-30 -14 -14 -26 2 -24 C20 -24 30 -10 26 8 C20 24 -18 26 -26 6 Z', col, { dx: 8, dy: 6, in: g => { line(g, 'M-20 -8 C-10 2 -8 12 -10 22 M4 -22 C2 -8 8 6 16 14 M-2 -22 C-8 -10 -16 0 -26 4', dark(col, .4), 1.8); } }); piece(c, 'M-4 -20 C-14 -34 -8 -38 0 -26 C6 -40 14 -34 6 -20 Z', light(col, .1), { ow: 3.2, dx: 2, dy: 2 }); };
  const hen = c => { piece(c, 'M-17 -2 L-24 -10 L-18 -9 L-20 -16 L-12 -13 C-8 -16 6 -20 9 -27 C15 -30 20 -25 18 -19 C18 -8 14 6 0 7 C-9 7 -15 4 -17 -2 Z', '#a89f8e', { dx: 3, dy: 3 }); piece(c, 'M9 -27 C9 -33 13 -33 13 -29 C15 -34 19 -31 17 -26 Z', '#8f1f1a', { ow: 2.2, s: 0 }); piece(c, 'M18 -23 L25 -20 L18 -18 Z', '#b8802e', { ow: 2, s: 0, l: 0 }); dot(c, 14.4, -23, 1.7, INK); piece(c, 'M-10 -6 L-4 -10 L7 -4 L2 -2 L3 1 L-3 0 L-8 0 Z', '#8a8172', { ow: 2, dx: 1, dy: 1 }); };
  /* one arm waves */
  const waving = a => ({ ...a, pose: (n, k) => { const p = R.pose(n, k, a); p.an = [4.05 + sin(k * TAU * 2) * .4, -.3, PI]; p.fan = cos(k * TAU * 2); return p; } }), hanky = (c, p) => loose(c, 'hanky', p, { n: 4, y0: -1, y1: 22, bend: (q, v) => (q.fan || 0) * 7 * v * v + wave(q, v) * 2 * v }, g => piece(g, 'M-4 -1 C-9 7 -12 13 -15 20 L-9 18 L-5 23 L0 18 L5 21 C3 12 5 6 4 -1 Z', LINEN, { ow: 3, dx: 2, dy: 1.6, w: 1 }));
  const everybody = q => {
    X[q + 'chair'] = mover({ item: glad && hanky, back: c => at(c, -12, -58, .12, chair), front: ropes, cloth: '#3f4c5c' });
    X[q + 'clock'] = mover({ item: glad && hanky, skin: SK[1], back: c => at(c, -17, -66, -.1, clock), front: ropes, cloth: '#5a4432' }, { x: -80, y: -160, w: 156, h: 174 });
    X[q + 'bundle'] = mover({ item: glad && hanky, skin: SK[2], back: c => at(c, -18, -54, 0, g => bundle(g, '#7a4426')), front: ropes, cloth: '#463c56' });
    X[q + 'hen'] = mover({ skin: SK[1], rest: both, hat: c => at(c, 1, -20, 0, hen), cloth: '#6d5a34' });
    X[q + 'wash'] = mover({ skin: SK[4], rest: both, back: c => at(c, 0, -80, 0, g => { for (const [x, col] of [[-17, '#b9ad93'], [-6, '#7d3a38'], [6, '#56687a'], [17, '#a3946f']]) piece(g, `M${x - 8} -6 C${x - 9} -20 ${x + 7} -22 ${x + 9} -6 Z`, col, { ow: 3, dx: 2, dy: 2 }); piece(g, 'M-28 -8 L28 -8 L22 14 L-22 14 Z', '#7a5a38', { dx: 4, dy: 3, in: q => { for (const y of [-2, 5]) line(q, `M-28 ${y} L28 ${y}`, dark('#7a5a38', .4), 2); for (let x = -22; x < 28; x += 9) line(q, `M${x} -8 L${x * .82} 14`, dark('#7a5a38', .3), 1.6); } }); }), cloth: '#54445c' }, { x: -80, y: -154, w: 156, h: 168 });
  };
  everybody(''); glad = true; everybody('glad_');
  for (const id of ['chair', 'clock', 'bundle']) X['glad_' + id] = waving(X['glad_' + id]); X.wave = waving(mover({ skin: SK[4], cloth: '#3f4c5c', item: hanky }));
  /* A whole pie, and somebody it does not belong to */
  const pie = c => { piece(c, 'M-27 2 L-22 16 L22 16 L27 2 Z', '#6f757c', { dx: 5, dy: 2 }); piece(c, 'M-30 3 C-33 -9 -18 -21 0 -21 C18 -21 33 -9 30 3 C20 8 -20 8 -30 3 Z', '#b0742e', { dx: 6, dy: 5 }); for (let i = -3; i <= 3; i++) disc(c, i * 8.8, 4 - Math.abs(i) * .7, 5.4, 4.4, '#c98d42', { ow: 2.6, dx: 1.4, dy: 1.4, w: 1 }); for (const [x, y, a] of [[-10, -9, -.5], [1, -12, 0], [12, -9, .5]]) at(c, x, y, a, g => fill(g, 'M0 -5 C3 -2 3 2 0 5 C-3 2 -3 -2 0 -5 Z', '#5a1a14')); };
  X.pie = mover({ rest: both, back: c => at(c, 0, -84, 0, pie), cloth: HIDE }, { x: -80, y: -124, w: 156, h: 138 });
  /* Uncle Snag has slept in silk and does not see why he should give it back */
  const SILK = '#b7afa6', threads = (g, d) => { for (const q of d) line(g, q, '#6f6678', 1.5); };
  X.uncle = { ...X.wave, box: { x: -60, y: -112, w: 128, h: 126 }, draw(c, p) {
    const S = X.uncle, b = p.sway * 1.6 + (p.anim === 'walk' ? Math.abs(p.c) * 2 : 0), s = p.anim === 'walk' ? p.s * 5 : 0; for (const [x, q] of [[-9, s], [9, -s]]) at(c, x + q, 0, 0, g => R.hoofless(g, SK[0], '#b9ad8c', 1));
    c.save(); c.scale(1, 1 + b / 50); part(c, S, 'sack', p); c.restore(); at(c, 4, -57 - b, -.05 + p.sway * .02, g => part(g, S, 'top', p));
  }, sack(c, p) {
    piece(c, 'M-17 -5 C-28 -18 -26 -38 -14 -48 C-6 -55 12 -54 18 -44 C26 -31 26 -16 17 -5 L11 -8 L6 -1 L0 -7 L-6 -1 L-11 -7 Z', SILK, { dx: 7, dy: 4, in: g => threads(g, ['M-34 -36 C-10 -26 12 -28 34 -42', 'M-34 -22 C-10 -12 12 -14 34 -28', 'M-34 -10 C-8 0 12 -2 34 -14', 'M-30 -46 C-10 -38 14 -40 32 -52', 'M-24 -4 C-6 -18 0 -36 -4 -60']) });
    for (const [x, l] of [[-22, 14], [20, 12], [-14, 9]]) swing(c, 'silk' + x, p, x, -14, q => q.sway * -.3, g => line(g, `M${x} -14 q.6 ${l * .6} 0 ${l}`, SILK, 1.6)); piece(c, 'M2 -29 C8 -25 14 -26 17 -31', SILK, { ow: 3, s: 0, l: 0 });
  }, top(g, p) {
    face(g, p, { skin: SK[0], mood: -.8, r: 5.8, pupil: .5, droop: 7, lid: .4, grin: true, hat: h => { piece(h, 'M-18 0 C-23 -18 -13 -30 2 -30 C17 -30 26 -19 22 -5 C15 -14 -8 -15 -18 0 Z', SILK, { dx: 6, dy: 4, in: q => threads(q, ['M-30 -10 C-12 -28 12 -30 30 -16', 'M-24 -22 C-10 -34 14 -36 28 -26', 'M-6 -36 C-10 -26 -14 -18 -22 -8', 'M10 -36 C14 -28 18 -20 24 -10']) }); line(h, 'M0 -30 C-2 -36 4 -38 2 -43', INK, 4); line(h, 'M0 -30 C-2 -36 4 -38 2 -43', SILK, 1.8); } });
  } };
  /* the smallest ones ride */
  X.kid = person({ ...LEGS, box: { x: -46, y: -78, w: 96, h: 90 }, hip: 11, sh: 22, sw: 6, al: [6, 6], aw: 4.8, lw: 5.4, gap: 4.4, hx: 3, hh: 33, hand: 3.4, skin: SK[3], boot: SK[3], stride: 9, lift: 7, rest: { an: [3.7, -.4, 3], af: [2.5, .4, 3], lean: .06 }, torso: (c, p) => { rags(c, p, -7, 8, -10, 9, '#5c4a2e', { n: 4, amp: 2, seed: 61, ow: 2.4 }); piece(c, 'M-7 -23 C-9 -17 -9 -11 -7 -7 L8 -7 C9 -12 9 -18 7 -23 Z', '#7a6238', { ow: 3, dx: 3, dy: 2 }); }, face: (c, p) => at(c, 0, 0, 0, g => face(g, p, { skin: SK[3], mood: -1, r: 7, pupil: .54, grin: true }), .8) });
  LS.folkKit = { pie, face, pot, helm, lantern, hen, chair, clock, bundle };
})();
