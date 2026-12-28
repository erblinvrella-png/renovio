/* More of the horde: what joined the goblins on the road since the first summer. */
(function () {
  'use strict';
  const { TAU, lerp, clamp } = LS.util, A = LS.paint, R = LS.rig, K = LS.foeKit, H = LS.heroKit, F = LS.foeArt, { INK, piece, fill, line, disc, dot, slab, tube, rod, oval, box, dark, light, at, halo } = A, { person, flyer, eyes, seg } = R, { tooth, belt, gobFace, gobBody, STEEL, WOOD, BONE, GOLD, RED, GOB } = K, { lock } = H, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const nails = (c, list, col = '#d5dbe2') => { for (const [x, y] of list) { dot(c, x, y, 2.1, INK); dot(c, x - .4, y - .5, 1.2, col); } };

  /* ---- Door goblin: found a door, took it along ---- */
  const DOOR = '#b9743c';
  const door = c => {
    piece(c, 'M-17 26 L-17 -24 C-17 -36 -9 -41 0 -41 C9 -41 17 -36 17 -24 L17 26 L10 22 L6 28 L0 24 L-6 29 L-11 23 Z', DOOR, { dx: 4, dy: 2, in: g => { for (const x of [-9, 0, 9]) line(g, `M${x} -42 L${x} 28`, dark(DOOR, .5), 1.9); for (const [x, y, l] of [[-13, -8, 9], [-4, 6, 8], [5, -6, 10], [12, 9, 8], [-13, 14, 6], [4, -30, 5]]) line(g, `M${x} ${y} q1.4 ${l / 2} 0 ${l}`, dark(DOOR, .28), 1.2); } });
    piece(c, 'M5 -31.6 C-5 -33 -10 -26 -9 -20.6 C-8 -14 0 -10.6 6.4 -13.6 C-1 -16 -3.6 -26 5 -31.6 Z', '#20120a', { ow: 2.4, s: 0, l: 0 });                                   // a moon was cut into it: this is what kind of door it was
    for (const y of [-8, 13]) { slab(c, -18, y, 36, 5.4, '#6d7683', 1.6, { ow: 2.8, dx: 1, dy: 1.6, w: 1.2 }); nails(c, [[-13, y + 2.7], [0, y + 2.7], [13, y + 2.7]]); }
    line(c, oval(11.4, 3.6, 3.4, 4), INK, 4.4); line(c, oval(11.4, 3.6, 3.4, 4), GOLD, 2.2); disc(c, 11.4, .4, 2.1, 2.1, GOLD, { ow: 2, s: 0 });
  };
  const DG = '#9ccb3c', cloth = '#6d5a9c';
  const dgBody = (c, p) => gobBody(c, p, cloth), pan = g => { rod(g, 14, -20, 31, -27, '#4a4f5a', 4); piece(g, 'M-20 -9 C-21 -25 -9 -31 2 -31 C14 -31 22 -24 21 -10 C10 -14 -9 -14 -20 -9 Z', '#5f6775', { dx: 5, dy: 3 }); line(g, 'M-19 -11 C-8 -16 10 -16 20 -12', '#8b95a2', 2.4); };
  F.doorgob = person({
    box: { x: -58, y: -98, w: 126, h: 112 }, kind: 'swing', step: 25, stride: 12, lift: 8, bounce: 4, swag: 1, hip: 16, sh: 35, sw: 10, al: [10, 10], aw: 7.6, lw: 8.4, gap: 6.4, hx: 0, hh: 54, hand: 5, sweep: 26, armF: .06,
    rest: { an: [.4, 1.2, 2.3], af: [.85, .7, PI - .07], lean: .04 }, skin: DG, pants: DG, boot: DG, bare: true, torso: dgBody, face: (c, p) => gobFace(c, p, { skin: DG, hat: pan }), offFront: true, off: c => at(c, 9, 1, 0, door),
    item: c => { rod(c, 0, 8, 0, -22, WOOD, 4.4); piece(c, 'M-6 -20 L6 -20 L8 -30 L0 -34 L-8 -30 Z', '#7f8894', { ow: 3, dx: 2, dy: 1.6 }); }
  });
  F.doorgob2 = person({ // the door is firewood: one plank and the handle are left
    ...F.goblin, box: { x: -66, y: -98, w: 140, h: 112 }, skin: DG, pants: DG, boot: DG, torso: dgBody, face: (c, p) => gobFace(c, p, { skin: DG, hat: pan }),
    item: c => { piece(c, 'M-5.6 10 L-6 -30 L-1 -26 L2 -36 L6 -28 L5.6 10 Z', DOOR, { ow: 3.4, dx: 2.6, dy: 1 }); slab(c, -7, -14, 14, 5, '#6d7683', 1.4, { ow: 2.6, dx: 1, dy: 1.4 }); line(c, oval(0, -5, 3.2, 3.8), INK, 4.2); line(c, oval(0, -5, 3.2, 3.8), GOLD, 2.2); }
  });

  /* ---- Kite goblin: a patchwork kite and somebody light enough to hang from it ---- */
  F.kite = flyer({
    box: { x: -88, y: -166, w: 176, h: 192 }, bob: 8,
    draw(c, p) {
      const f = p.flap * 4, w = p.sway; c.save(); c.translate(0, -8 + p.y); c.rotate(p.lean * .8 + w * .05 + .05); c.scale(p.sx, p.sy);
      // ribbons fly behind both tips and the tail
      c.save(); c.translate(0, -19);
      for (const [x, y, L, col, ph] of [[-62, -70 + f, 24, RED, 0], [-6, -72, 34, GOLD, .4]]) { const d = `M${x} ${y} C${x - L * .4} ${y + 8 + w * 5} ${x - L * .7} ${y - 6 + sin(p.k * TAU + ph) * 7} ${x - L} ${y + 6 + sin(p.k * TAU + ph + 1) * 9}`; tube(c, d, col, 4, { ow: 3.4 }); }
      const top = '#e8c25a', sail = [['M4 -132 L-34 -108 L-26 -74 Q-10 -84 4 -78 Z', RED], [`M-34 -108 L-66 ${-74 + f} Q-46 ${-80 + f * .5} -26 -74 Z`, '#3f8fd0'], ['M4 -132 L38 -106 L32 -74 Q18 -84 4 -78 Z', top], [`M38 -106 L70 ${-74 + f} Q50 ${-80 + f * .5} 32 -74 Z`, '#5fae4a']];
      for (const [d, col] of sail) piece(c, d, col, { dx: 3, dy: 5 });
      piece(c, 'M-22 -102 L-10 -108 L-6 -96 L-18 -90 Z', '#f0e0b4', { ow: 2.2, s: 0, l: 0 }); line(c, 'M-20 -99 l-4 1 M-13 -104 l0 -4 M-8 -98 l4 -1 M-14 -92 l1 4', INK, 1.6); piece(c, 'M46 -92 L56 -86 L50 -78 Z', '#f0e0b4', { ow: 2, s: 0, l: 0 });
      at(c, 17, -99, .1, g => { fill(g, 'M-8 -2 C-8 -10 8 -10 8 -2 C9 3 6 4 5 7 L-5 7 C-6 4 -9 3 -8 -2 Z', INK); dot(g, -3.4, -1, 2.2, top); dot(g, 3.4, -1, 2.2, top); line(g, 'M-1.8 4 L-1.8 7 M1.8 4 L1.8 7', top, 1.2); });
      for (const d of [`M4 -134 L4 -72`, `M-66 ${-74 + f} L-34 -108 L4 -132 L38 -106 L70 ${-74 + f}`]) { line(c, d, INK, 5.6); line(c, d, '#c08a4a', 2.6); }
      c.restore();
      if (p.anim === 'hurt') { c.restore(); return; } // he has let go, and only the kite comes down
      // the pilot
      const g0 = GOB, lg = (x, q, col) => { rod(c, x, -14, x - 4 + q, -3, col, 6.4, { ow: 3.6 }); piece(c, `M${x - 8 + q} -5 C${x - 4 + q} -7 ${x + 3 + q} -5 ${x + 4 + q} -1 C${x + 4 + q} 3 ${x - 7 + q} 3 ${x - 8 + q} -5 Z`, col, { ow: 3, dx: 1.4, dy: 1 }); };
      line(c, 'M4 -98 L-14 -74 M4 -98 L26 -74', INK, 3.6); line(c, 'M4 -98 L-14 -74 M4 -98 L26 -74', '#e9d3a2', 1.6); rod(c, -19, -74, 31, -74, WOOD, 4);
      tube(c, 'M13 -31 Q30 -44 24 -72', dark(g0, .14), 6); lg(9, w * 4, dark(g0, .14)); lg(1, w * 5 - 2, g0);
      c.save(); c.translate(4, 0); c.scale(.8, .8); gobBody(c, { ...p, sway: w }, '#b0563a'); c.restore();
      c.save(); c.translate(8, -44); c.rotate(p.tilt - .06); c.scale(.78, .78); gobFace(c, { ...p, anim: 'fly', sway: w }, { hat: g => { piece(g, 'M-21 -5 C-22 -20 -10 -26 2 -26 C14 -26 23 -19 22 -6 C10 -11 -9 -11 -21 -5 Z', '#8a5a34', { dx: 4, dy: 3 }); piece(g, 'M-21 -6 L-25 5 L-15 3 L-14 -8 Z', '#8a5a34', { ow: 3, dx: 1.4, dy: 1.4 }); for (const x of [-1, 13]) { disc(g, x, -17, 5.6, 5.4, '#9fdcf0', { ow: 2.6, dx: 1.4, dy: 1.4, l: .8 }); line(g, oval(x, -17, 5.6, 5.4), GOLD, 1.8); } } }); c.restore();
      tube(c, 'M-4 -31 Q-19 -46 -11 -72', g0, 6.4); for (const x of [-11, 24]) disc(c, x, -74, 4.4, 4.4, x > 0 ? dark(g0, .1) : g0, { ow: 3, dx: 1, dy: 1 }); c.restore();
    }
  });

  /* ---- Ogre: a pot on his head, a bib round his neck, and it is always dinner time ---- */
  const OG = '#d9a274';
  F.ogre = person({
    unit: .62, box: { x: -100, y: -172, w: 204, h: 192 }, kind: 'slam', step: 46, stride: 15, lift: 8, bounce: 4, swag: 1.2, hip: 23, sh: 61, sw: 25, al: [18, 17], aw: 15, lw: 15, gap: 12, hx: 9, hh: 78, hand: 8.6, hw: 9, rest: { an: [.4, 1.95, 3.9], af: [.25, .8, 1.5], lean: .08 }, armN: .1, skin: OG, pants: OG, boot: '#7a5233', fore: '#7a5233',
    torso: (c, p) => {
      const b = (1 - p.sy) * 34; piece(c, `M-23 -68 C-38 -52 -40 -26 -26 -14 C-12 -7 16 -7 30 -14 C${42 + b} -28 39 -54 24 -68 Z`, OG, { dx: 8, dy: 7 }); fill(c, `M-10 -46 C-22 -34 -20 -18 -8 -14 C6 -10 22 -12 28 -18 C${35 + b * .6} -30 30 -43 20 -48 Z`, light(OG, .3)); line(c, 'M10 -25 L10 -21', dark(OG, .45), 3);
      line(c, 'M-26 -42 L-15 -38 M-24 -46 L-22 -37 M-19 -44 L-17 -35', dark(OG, .45), 1.8);
      piece(c, `M-28 -22 Q2 -10 32 -22 L${31 + p.sway * 2} -4 L${22 + p.sway * 2} -8 L${15 + p.sway * 2} 1 L${4 + p.sway * 2} -6 L${-6 + p.sway * 2} 2 L${-15 + p.sway * 2} -6 L${-26 + p.sway * 2} -2 Z`, '#6e4a30', { dx: 4, dy: 3, in: g => line(g, 'M-20 -14 l-2 6 M-10 -11 l-2 6 M2 -10 l-1 6 M14 -11 l1 6 M24 -14 l1 6', dark('#6e4a30', .4), 2) }); tube(c, 'M-28 -22 Q2 -10 32 -22', '#43301f', 6, { ow: 3.6 });
      at(c, 12, -15, .05, g => { piece(g, 'M-7 -5 C-7 -11 7 -11 7 -5 C8 -1 5 0 4 3 L-4 3 C-5 0 -8 -1 -7 -5 Z', BONE, { ow: 3, dx: 1.6, dy: 1.6 }); dot(g, -2.8, -4.4, 1.9, INK); dot(g, 3, -4.4, 1.9, INK); });
      rod(c, -21, -19, -28, 2, STEEL, 3.4, { ow: 3.2 }); piece(c, 'M-32 -1 L-24 1 L-25 10 L-27 5 L-29 10 L-30 5 L-33 9 Z', STEEL, { ow: 2.8, dx: 1.4, dy: 1 }); // his fork
    },
    front: (c, p) => { const w = p.sway * 2; piece(c, `M-13 -68 C-4 -62 16 -62 26 -68 C30 -56 ${26 + w} -42 ${8 + w} -36 C${-10 + w} -42 -18 -56 -13 -68 Z`, '#fff3dc', { ow: 3.6, dx: 3, dy: 3, in: g => { for (let i = -3; i < 6; i++) for (let j = 0; j < 5; j++) if ((i + j) & 1) fill(g, box(-10 + i * 7 + w * j * .2, -70 + j * 7, 7, 7), '#d8463a'); } }); },
    face: (c, p) => {
      const m = p.open, s = OG; piece(c, 'M16 -6 C24 -13 31 -11 33 -6 C31 2 24 5 17 3 Z', dark(s, .1), { dx: 2, dy: 2 }); piece(c, 'M-15 -6 C-24 -14 -33 -12 -36 -6 C-33 4 -24 6 -15 4 Z', s, { dx: 2, dy: 2 }); disc(c, -31, 3, 3.6, 4.4, GOLD, { ow: 2.6, s: 0 });
      piece(c, `M-19 -6 C-19 -18 -9 -21 3 -21 C15 -21 23 -16 23 -6 C28 2 30 12 25 ${18 + m * 3} C17 ${25 + m * 4} -8 ${25 + m * 4} -15 ${18 + m * 2} C-21 11 -21 2 -19 -6 Z`, s, { dx: 5, dy: 5 });
      rod(c, -18, -23, -38, -29, '#59626f', 4.6); piece(c, 'M-22 -10 L-21 -34 C-10 -39 16 -39 25 -34 L25 -10 C12 -15 -9 -15 -22 -10 Z', '#6d7683', { dx: 6, dy: 3, in: g => line(g, 'M-12 -33 L-11 -20 M-6 -34 L-5.6 -26', light('#6d7683', .5), 2.4) }); tube(c, 'M-23 -10 C-9 -15 13 -15 26 -10', '#8b95a2', 4.4, { ow: 3.4 }); piece(c, 'M14 -26 L20 -22 L15 -17 L10 -21 Z', '#4a525e', { ow: 0, s: 0, l: 0 });
      eyes(c, { x: 7, y: -4, gap: 6.6, r: 3.8, white: '#fff6c4', pupil: .5, brow: 1.8, browW: 4, browCol: '#5a3318', ko: p.ko, blink: p.blink }); disc(c, 9, 4, 6.4, 5, dark(s, .07), { ow: 2.8, dx: 2, dy: 2 });
      piece(c, `M-9 11 Q8 9 23 11 Q22 ${17 + m * 9} 8 ${18 + m * 9} Q-8 ${17 + m * 8} -9 11 Z`, '#7c1f1c', { ow: 2.6, s: 0, l: 0 }); if (m > .4) fill(c, oval(8, 17 + m * 5, 6, 3.4), '#e2685a'); tooth(c, -4, 16 + m * 5, 1.7); tooth(c, 18, 16 + m * 5, 1.7); for (const x of [3, 9]) tooth(c, x, 11, 1, -1);
    },
    item: c => { rod(c, 0, 18, 0, -30, '#8a5226', 6.4); tube(c, 'M0 8 L0 0', '#5a3318', 8, { ow: 3, cap: 'butt' }); piece(c, 'M-15 -34 L15 -34 L17 -58 L-17 -58 Z', '#c0884c', { dx: 5, dy: 3, in: g => line(g, 'M-14 -42 L16 -41 M-15 -50 L16 -50', dark('#c0884c', .3), 1.8) }); for (const x of [-15, 15]) piece(c, `M${x - 4} -31 L${x + 4} -31 L${x + 5} -61 L${x - 5} -61 Z`, '#8b95a2', { ow: 3.6, dx: 2.4, dy: 1.4 }); for (const s of [-1, 1]) for (const y of [-54, -46, -38]) piece(c, `M${s * 19} ${y - 3.4} L${s * 25} ${y} L${s * 19} ${y + 3.4} Z`, STEEL, { ow: 2.4, dx: 0, dy: 1 }); }
  });

  /* ---- Slime: whatever it met last is still inside ---- */
  const jelly = (c, p, col, o = {}) => {
    const k = p.k, walk = p.anim === 'walk', hop = walk ? Math.max(0, sin(k * TAU - .5)) : 0, land = walk ? Math.max(0, sin(k * TAU + 1.9)) : 0, hit = p.anim === 'attack' ? seg(k, .2, .45) * (1 - seg(k, .55, .9)) : 0, back = p.anim === 'attack' ? seg(k, 0, .2) * (1 - seg(k, .25, .4)) : 0;
    const sy = p.ko ? .7 : 1 + hop * .16 - land * .2 + (walk ? 0 : sin(k * TAU) * .05) - hit * .22 - back * .14, w = 31 * (p.ko ? 1.16 : 1 / Math.sqrt(sy)), h = 47 * sy, wob = sin(k * TAU * 2) * 2, x = hit * 17 - back * 6;
    c.save(); c.translate(x, -hop * 13); c.rotate(p.ko ? -.2 : hit * .16 - back * .1);
    piece(c, `M${-w} -3 C${-w * 1.16} ${-h * .5} ${-w * .74 + wob} ${-h * .98} ${wob * 1.4} ${-h} C${w * .76 + wob} ${-h * .98} ${w * 1.16} ${-h * .5} ${w} -3 C${w * .96} 4 ${w * .66} 3 ${w * .54} 2 C${w * .4} 6 ${w * .2} 6 ${w * .06} 3 C${-w * .1} 7 ${-w * .36} 6 ${-w * .46} 2 C${-w * .64} 5 ${-w * .96} 4 ${-w} -3 Z`, col, { dx: 6, dy: 6, s: .3, in: g => {
      const q = g.createRadialGradient(-w * .2, -h * .5, 3, 0, -h * .42, w * 1.15); q.addColorStop(0, A.alpha(light(col, .75), .75)); q.addColorStop(.55, A.alpha(light(col, .4), .3)); q.addColorStop(1, A.alpha(dark(col, .3), .35)); g.fillStyle = q; g.fillRect(-w * 1.3, -h - 6, w * 2.6, h + 16);
      if (o.loot) { g.globalAlpha = .5; at(g, -w * .5, -h * .27 + wob, -.7, q2 => { slab(q2, -2, -14, 4, 20, '#e6edf2', 1.4, { ow: 2, dx: 1, dy: 0 }); slab(q2, -5, 5, 10, 3, GOLD, 1, { ow: 1.8 }); rod(q2, 0, 9, 0, 13, WOOD, 2.6, { ow: 2 }); }); at(g, w * .56, -h * .2 - wob * .6, .4, q2 => { piece(q2, 'M-6 -3 C-6 -9 6 -9 6 -3 C7 1 4 2 3.4 4.4 L-3.4 4.4 C-4 2 -7 1 -6 -3 Z', BONE, { ow: 2, s: .1 }); dot(q2, -2.4, -2.6, 1.7, INK); dot(q2, 2.6, -2.6, 1.7, INK); }); disc(g, -w * .12, -h * .14, 3.8, 3.8, GOLD, { ow: 1.8 }); g.globalAlpha = 1; }
      for (const [bx, by, r] of [[-.62, .5, 2.6], [.66, .56, 3.2], [-.36, .78, 2], [.3, .84, 1.8], [.1, .22, 2.2]]) { g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(w * bx, -h * by + wob * .5, r, 0, TAU); g.fill(); }
    } });
    fill(c, `M${-w * .62} ${-h * .6} C${-w * .6} ${-h * .84} ${-w * .3} ${-h * .92} ${-w * .14} ${-h * .9} C${-w * .4} ${-h * .8} ${-w * .48} ${-h * .7} ${-w * .5} ${-h * .56} Z`, 'rgba(255,255,255,.78)');
    eyes(c, { x: 8, y: -h * .56, gap: 8.4, r: 6.4, white: '#fffdf2', pupil: .52, brow: o.brow ?? 1.6, browW: 3.2, browCol: dark(col, .6), ko: p.ko, blink: p.anim === 'idle' && k > .78 && k < .9 });
    const m = hit; piece(c, `M-4 ${-h * .36} Q8 ${-h * .3} 21 ${-h * .37} Q20 ${-h * .22 + m * 9} 9 ${-h * .21 + m * 10} Q-3 ${-h * .23 + m * 8} -4 ${-h * .36} Z`, dark(col, .62), { ow: 2.4, s: 0, l: 0 }); tooth(c, 2, -h * .34, .9, -1); tooth(c, 15, -h * .345, .9, -1); c.restore();
  };
  const blob = (col, unit, o) => ({ unit, box: { x: -58, y: -86, w: 126, h: 98 }, step: 36, frames: { ...R.FRAMES, walk: 16, idle: 12 }, pose: (anim, k) => ({ anim, k, ko: anim === 'hurt', open: 0 }), draw: (c, p) => jelly(c, p, col, o) });
  F.slime = blob('#35bfae', .62, { loot: true }); F.slimelet = blob('#5fd6b4', .38, { brow: 2.4 });

  /* ---- Mimic: the one chest nobody should open ---- */
  const CH = '#a3622c';
  const chest = (c, p, shut) => {
    const k = p.k, walk = p.anim === 'walk', hop = walk ? Math.abs(sin(k * TAU)) : 0, bite = p.anim === 'attack' ? k < .42 ? seg(k, .05, .34) : 1 - seg(k, .42, .5) : 0, lunge = p.anim === 'attack' ? seg(k, .3, .46) * (1 - seg(k, .56, .9)) : 0, roar = p.anim === 'special' ? sin(seg(k, .1, .9) * PI) : 0;
    const a = shut ? 0 : p.ko ? 1.2 : (walk ? .5 + hop * .32 : .64 + sin(k * TAU) * .1) + bite * .72 + roar * .7 - lunge * .4 * (k > .5 ? 0 : 1), y = -10 - hop * 7 + (walk ? 0 : sin(k * TAU) * .8), step = (q, x, far) => { const f = walk ? R.step(k + q, 9, 7) : [0, 0, 0], tx = x + f[0] + lunge * 5, ty = f[1] - (far ? 2 : 0), col = far ? '#5b3b8c' : '#7a52b0'; rod(c, x + lunge * 12, y + 1, tx, ty - 4, col, 7, { ow: 3.8 }); at(c, tx, ty, f[2], g => { piece(g, 'M-7 -5 C-2 -8 7 -6 9 0 L8 4.4 L-7 4.4 Z', col, { ow: 3.4, dx: 2, dy: 1.6 }); for (const q2 of [-2, 3, 8]) piece(g, `M${q2 - 2} 4.6 L${q2 + 2.6} 3.4 L${q2 - 1.4} .4 Z`, BONE, { ow: 1.8, s: 0, l: 0 }); }); };
    if (!shut) { step(.5, -13, true); step(0, 15, true); }
    c.save(); c.translate(lunge * 14 - bite * 4, shut ? 3 : y); c.rotate(p.ko ? -.3 : lunge * .12 - bite * .1);
    // the lid swings on its hinge at the back
    const hx = -25, hy = -25, lid = () => at(c, hx, hy, -a, g => {
      if (!shut) piece(g, 'M2 -2 L48 -2 L48 3 L4 3 Z', '#5e1322', { ow: 0, s: 0, l: 0 });
      piece(g, 'M-3 0 C-5 -14 2 -23 14 -24 L42 -24 C52 -23 57 -13 55 0 Z', CH, { dx: 5, dy: 4, in: q => line(q, 'M-6 -8 L58 -8 M-4 -16 L56 -16', dark(CH, .42), 1.8) });
      for (const x of [6, 42]) piece(g, `M${x} 1 C${x - 2} -12 ${x} -22 ${x + 5} -25 L${x + 11} -25 C${x + 7} -20 ${x + 6} -10 ${x + 7} 1 Z`, GOLD, { ow: 3, dx: 2, dy: 2 });
      if (!shut) { for (let i = 0; i < 6; i++) piece(g, `M${5 + i * 8.6} 0 L${9 + i * 8.6} ${9 + (i % 2) * 3} L${13 + i * 8.6} 0 Z`, '#fffbe6', { ow: 2.2, s: .12, dx: 1.4, dy: 0 }); }
    });
    if (!shut) {
      const tx = hx + cos(a) * 54, ty = hy - sin(a) * 54, mx = hx + cos(a / 2) * 40, my = hy - sin(a / 2) * 40; piece(c, `M-24 -23 L29 -23 Q${mx} ${my} ${tx} ${ty} L-24 -30 Z`, '#4a0f1c', { ow: 3, s: 0, l: 0, in: g => { const q = g.createLinearGradient(-24, 0, 26, 0); q.addColorStop(0, '#1c0509'); q.addColorStop(1, '#7c1a2c'); g.fillStyle = q; g.fillRect(-40, -90, 90, 80); } });
      for (const [x, yy] of [[-13, -27], [-4, -29], [6, -28], [15, -27]]) disc(c, x, yy, 4.6, 3.2, GOLD, { ow: 2.2, dx: 1.2, dy: 1 });
      if (!p.ko) for (const [x, r] of [[-9 + a * 3, 4.6], [6 + a * 2, 4.4]]) { const ey = -28 - sin(a) * (x + 26) * .46; dot(c, x, ey, r, INK); dot(c, x, ey, r - 1.6, '#ffe84a'); fill(c, oval(x + 1.4, ey, 1.2, 3.1), INK); }
      lid();
    }
    piece(c, 'M-28 -25 L31 -25 L28 0 L-25 0 Z', CH, { dx: 5, dy: 4, in: q => line(q, 'M-30 -13 L34 -13', dark(CH, .42), 1.8) });
    for (const x of [-22, 18]) piece(c, `M${x} -26 L${x + 8} -26 L${x + 7} 1 L${x + 1} 1 Z`, GOLD, { ow: 3, dx: 2, dy: 2 }); nails(c, [[-18, -20], [-17.6, -5], [22, -20], [21.6, -5]], '#fff1b8'); slab(c, -28, -27.4, 60, 5, GOLD, 2, { ow: 3, dx: 1, dy: 1.6 });
    if (shut) lid(); else for (let i = 0; i < 6; i++) piece(c, `M${-23 + i * 8.8} -26 L${-19 + i * 8.8} ${-35 - (i % 2) * 3} L${-15 + i * 8.8} -26 Z`, '#fffbe6', { ow: 2.2, s: .12, dx: 1.4, dy: 0 });
    slab(c, -4, -30, 12, 14, '#8b95a2', 2.6, { ow: 3, dx: 2, dy: 2 }); dot(c, 2, -24.6, 2.1, INK); line(c, 'M2 -24 L2 -19.6', INK, 2);
    if (!shut) { const t = p.sway ?? sin(k * TAU * 2), L = 1 + bite * .35 + roar * .3; piece(c, `M10 -29 C${20 * L} -32 ${30 * L} -29 ${35 * L} ${-21 + t * 2} C${39 * L} ${-13 + t * 3} ${36 * L} ${-6 + t * 4} ${31 * L} ${-6 + t * 4} C${26 * L} ${-6 + t * 4} ${27 * L} ${-14 + t * 2} ${23 * L} -18 C19 -22 14 -22 9 -23 Z`, '#e2546a', { ow: 3.2, dx: 2, dy: 2 }); line(c, `M14 -26 C${22 * L} -27 ${28 * L} -23 ${30.5 * L} ${-14 + t * 3}`, dark('#e2546a', .35), 1.8); }
    c.restore(); if (!shut) { step(0, -15, false); step(.5, 13, false); }
  };
  F.mimic = { box: { x: -56, y: -104, w: 126, h: 116 }, unit: .56, step: 40, frames: { ...R.FRAMES, walk: 16 }, pose: (anim, k) => ({ anim, k, ko: anim === 'hurt', sway: sin(k * TAU * 2), open: 0 }), draw: (c, p) => chest(c, p, false) };
  F.mimic0 = { ...F.mimic, draw: (c, p) => { c.save(); if (p.k > .84 && p.anim === 'idle') c.rotate(sin((p.k - .84) / .16 * TAU * 2) * .05); chest(c, p, true); c.restore(); } }; // before it is noticed

  /* ---- Troll: grows back faster than it is cut ---- */
  const TR = '#5f9a92', MOSS = '#7fa53a';
  F.troll = person({
    unit: .64, box: { x: -120, y: -212, w: 236, h: 232 }, kind: 'slam', step: 52, stride: 18, lift: 10, bounce: 5, swag: 1.3, hip: 27, sh: 66, sw: 22, al: [23, 21], aw: 13, lw: 13, gap: 10, hx: 17, hh: 74, hand: 9.4, hw: 8, rest: { an: [.3, 2, 4.2], af: [.2, .5, 1.4], lean: .2, tilt: -.14 }, armN: .12, skin: TR, pants: TR, boot: TR, bare: true,
    back: (c, p) => { lock(c, p, -8, -80, 46, 8, MOSS, { a: -.5, curl: .3, fly: .3, amp: .5, line: 0 }); lock(c, p, -16, -72, 40, 7, dark(MOSS, .16), { a: -.4, curl: .3, fly: .3, amp: .5, ph: .2, line: 0 }); },
    torso: (c, p) => {
      piece(c, 'M-22 -76 C-37 -62 -35 -34 -22 -20 L20 -20 C31 -34 34 -56 24 -72 C10 -84 -10 -84 -22 -76 Z', TR, { dx: 7, dy: 6 }); fill(c, 'M-6 -52 C-14 -40 -12 -26 -6 -21 L16 -21 C23 -32 24 -46 17 -54 C10 -48 0 -48 -6 -52 Z', light(TR, .3)); line(c, 'M-2 -40 L10 -40 M-1 -32 L10 -32 M6 -27 L6 -24', dark(TR, .4), 2);
      for (const [x, y, r] of [[-26, -58, 3.4], [-27, -46, 2.6], [-21, -66, 2.4], [24, -60, 2.8]]) disc(c, x, y, r, r, dark(TR, .12), { ow: 0, s: .2, l: .3, dx: 1, dy: 1 });
      const w = p.sway * 3; for (const [x, l, col] of [[-19, 19, '#6e8f2f'], [-10, 23, MOSS], [0, 20, '#6e8f2f'], [9, 24, MOSS], [18, 18, '#6e8f2f']]) piece(c, `M${x - 7} -24 C${x - 7 + w * .3} ${-24 + l * .5} ${x - 3 + w} ${-24 + l * .9} ${x + w} ${-24 + l} C${x + 5 + w} ${-24 + l * .8} ${x + 7 + w * .3} ${-24 + l * .4} ${x + 7} -24 Z`, col, { ow: 3, dx: 2.4, dy: 1 }); tube(c, 'M-22 -23 Q2 -18 21 -23', '#8a6a3a', 5, { ow: 3.4 }); at(c, 8, -21, .2, g => { rod(g, -6, 0, 6, 0, BONE, 3, { ow: 2.8 }); for (const x of [-7, 7]) for (const y of [-1.8, 1.8]) disc(g, x, y, 2, 2, BONE, { ow: 2, s: 0 }); });
    },
    front: (c, p) => {
      piece(c, 'M-34 -64 C-39 -78 -26 -86 -14 -84 C-2 -83 2 -74 -4 -68 C-8 -58 -30 -54 -34 -64 Z', MOSS, { dx: 4, dy: 4 }); for (const [x, y, l] of [[-30, -62, 10], [-22, -59, 13], [-13, -61, 11]]) line(c, `M${x} ${y} q${p.sway * 1.5} ${l * .6} ${p.sway * 2} ${l}`, dark(MOSS, .25), 3.4);
      for (const [x, y, s, col] of [[-27, -80, 1, '#d8463a'], [-14, -84, .8, '#e0892a']]) at(c, x, y, -.2, g => { piece(g, 'M-2.6 6 L-2 -4 L2.4 -4 L3 6 Z', '#fff3dc', { ow: 2.6, dx: 1, dy: 0 }); piece(g, 'M-9 -3 C-9 -13 9 -13 9 -3 C4 -.6 -4 -.6 -9 -3 Z', col, { ow: 3, dx: 2, dy: 2 }); dot(g, -3.6, -6.6, 1.7, '#fff6dc'); dot(g, 2.6, -8, 1.4, '#fff6dc'); }, s);
    },
    face: (c, p) => {
      const m = p.open; for (const [x, a, l] of [[-10, -.9, 22], [-6, -.5, 18]]) lock(c, p, x, -14, l, 5, MOSS, { a, curl: .4, fly: .3, line: 0 });
      piece(c, 'M-10 -4 C-20 -13 -31 -16 -37 -14 C-34 -4 -24 5 -11 6 Z', TR, { dx: 2, dy: 2 }); fill(c, 'M-15 -3 C-21 -8 -27 -11 -31 -11 C-28 -5 -22 0 -15 1 Z', dark(TR, .28));
      piece(c, `M-14 -5 C-14 -17 -5 -21 5 -20 C16 -19 22 -13 22 -4 C27 3 27 13 22 ${17 + m * 3} C13 ${23 + m * 4} -4 ${22 + m * 3} -10 ${15 + m * 2} C-16 9 -15 2 -14 -5 Z`, TR, { dx: 5, dy: 4 });
      piece(c, `M-5 10 Q9 9 23 10 Q22 ${15 + m * 9} 9 ${16 + m * 9} Q-4 ${15 + m * 8} -5 10 Z`, '#5e1320', { ow: 2.6, s: 0, l: 0 }); piece(c, `M-2 ${14 + m * 4} L-5 0 L4 ${12 + m * 4} Z`, '#fffbe6', { ow: 2.4, dx: 1.4, dy: 0 }); piece(c, `M17 ${14 + m * 4} L22 1 L23 ${13 + m * 4} Z`, '#fffbe6', { ow: 2.4, dx: 1, dy: 0 });
      eyes(c, { x: 7, y: -6, gap: 6.4, r: 3.6, white: '#ffd83a', pupil: .42, brow: 2.4, browW: 4, browCol: dark(MOSS, .4), ko: p.ko, blink: p.blink });
      piece(c, 'M8 -7 C17 -10 31 -5 33 4 C33 11 22 13 14 9 C8 6 5 -3 8 -7 Z', light(TR, .1), { ow: 3, dx: 3, dy: 3 }); rod(c, 15, 11, 29, 9, BONE, 2.6, { ow: 2.6 }); disc(c, 14, 11, 2.2, 2.2, BONE, { ow: 2, s: 0 }); disc(c, 30, 9, 2.2, 2.2, BONE, { ow: 2, s: 0 });
      piece(c, 'M-14 -12 C-12 -25 6 -29 19 -18 C12 -19 9 -15 5 -17 C1 -12 -5 -16 -8 -9 Z', MOSS, { ow: 3.4, dx: 3, dy: 3 });
    },
    item: c => { piece(c, 'M-6 20 L-8 -34 C-10 -50 -14 -60 -12 -66 L12 -68 C15 -58 10 -48 9 -34 L7 20 Z', '#7d5a3a', { dx: 6, dy: 1, in: g => line(g, 'M-4 14 L-5 -30 M2 8 L3 -44 M-6 -40 L-8 -58 M5 -50 L8 -62', dark('#7d5a3a', .4), 2) }); piece(c, oval(0, -67, 12.4, 5), '#e0b878', { ow: 3.4, s: .1, l: 0 }); line(c, oval(0, -67, 7, 2.6), '#a87a42', 1.8); tube(c, 'M8 -42 L19 -53', '#7d5a3a', 5, { ow: 3.4 }); piece(c, 'M18 -54 C16 -63 23 -69 30 -68 C32 -61 27 -53 18 -54 Z', MOSS, { ow: 3, dx: 2, dy: 2 }); piece(c, 'M-10 -44 C-14 -40 -13 -30 -8 -28 C-4 -32 -5 -42 -10 -44 Z', MOSS, { ow: 0, dx: 2, dy: 2 }); }
  });
})();
