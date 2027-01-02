/* More of the horde: what joined the goblins on the road since the first summer. */
(function () {
  'use strict';
  const { TAU, lerp } = LS.util, A = LS.paint, R = LS.rig, G = LS.grim, K = LS.foeKit, F = LS.foeArt, { INK, piece, fill, line, disc, dot, slab, tube, rod, oval, dark, light, at, halo } = A, { person, flyer, seg, part, loose, wag, strut } = R, { glare, gaze, maw, skull, trophies, spike, chain, dangle, rags, pelt, bolts, scar, odd, STEEL, WOOD, BONE, BRASS } = G, { gobFace, gobBody, GOBLIN, AMBER } = K, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const arrow = (c, x, y, r, L = 15) => at(c, x, y, r, g => { rod(g, 0, 0, 0, -L, '#8f7a58', 1.8, { ow: 2.2 }); piece(g, `M0 ${-L + 4} L-3.4 ${-L} L-3.4 ${-L - 5} L0 ${-L - 2} L3.4 ${-L - 5} L3.4 ${-L} Z`, '#b9b0a0', { ow: 2, dx: 1, dy: 0, w: .7 }); });

  /* ---- Door goblin: somebody's front door, and what is behind it ---- */
  const DOOR = '#7a4d2e', DG = '#86953f';
  const door = (c, p) => {
    piece(c, 'M-17 27 L-18 -26 C-17 -37 -9 -42 0 -42 C9 -42 17 -37 18 -26 L17 24 L12 20 L8 28 L3 22 L-3 29 L-9 22 L-13 27 Z', DOOR, { dx: 4, dy: 2, in: g => { for (const x of [-9, 0, 9]) line(g, `M${x} -42 L${x} 28`, INK, 1.7); for (const [x, y, l] of [[-13, -8, 9], [-4, 6, 8], [5, -6, 10], [12, 9, 8], [-13, 14, 6], [4, -30, 5]]) line(g, `M${x} ${y} q1.4 ${l / 2} 0 ${l}`, dark(DOOR, .4), 1.2); line(g, 'M-14 12 L-3 -1 M-11 15 L0 2 M-8 18 L3 5', '#c9a878', 1.4); } });
    fill(c, 'M5 -32 C-5 -33 -11 -26 -9 -20 C-8 -14 0 -10 7 -13 C-1 -16 -3.6 -26 5 -32 Z', '#0c0709', true); if (!p.ko && !p.blink) { fill(c, 'M-7.6 -23 Q-4 -26 -.6 -21.6 Q-4 -20 -7.6 -23 Z', AMBER, true); dot(c, -4, -22.6, .9, '#fff3c4'); }                       // a moon was cut into it once: now somebody looks out
    for (const y of [-8, 13]) { slab(c, -19, y, 38, 5.6, '#5a5f66', 1.4, { ow: 2.8, dx: 1, dy: 1.6, w: 1.1 }); bolts(c, [[-14, y + 2.8], [0, y + 2.8], [14, y + 2.8]]); } line(c, oval(11.4, 3.4, 3.4, 4), INK, 4.2); line(c, oval(11.4, 3.4, 3.4, 4), BRASS, 2); arrow(c, -11, -14, -.9, 15); arrow(c, 10, -24, .5, 14); arrow(c, -7, 8, -1.3, 13);
  };
  const cap = g => { piece(g, 'M-15 -7 C-16 -18 -7 -22 2 -22 C11 -22 18 -17 18 -9 L13 -10 L9 -6.6 L4 -9.6 L-4 -8.6 Z', '#5f636b', { ow: 3.2, dx: 3.4, dy: 2.6, in: q => { line(q, 'M8 -23 L6 -16 L10 -12', INK, 1.4); } }); bolts(g, [[-10, -10], [14, -11.6]]); }, dgBody = (c, p) => gobBody(c, p, { skin: DG, cloth: '#4a3a5c', seed: 8 });
  F.doorgob = person({
    ...GOBLIN, box: { x: -62, y: -104, w: 140, h: 118 }, step: 30, stride: 13, lift: 9, bounce: 3.4, hx: 5, armF: .06, sweep: 26, skin: DG, pants: DG, boot: DG, rest: { an: [.2, 1.3, 2.4], af: [1, .75, PI - .06], lean: .2, tilt: -.16, fn: [-3, 0, 0], ff: [4, 0, 0] }, torso: dgBody, face: (c, p) => gobFace(c, p, { skin: DG, hat: cap }), offFront: true, off: (c, p) => at(c, 6, 1, 0, g => door(g, p)), item: c => G.cleaver(c, { s: .8 })
  });
  F.doorgob2 = person({ // the door is firewood; what is left of it has nails in it
    ...F.goblin, box: { x: -70, y: -104, w: 156, h: 118 }, skin: DG, pants: DG, boot: DG, cap: null, torso: dgBody, face: (c, p) => gobFace(c, p, { skin: DG, hat: cap }),
    item: c => { piece(c, 'M-5.6 10 L-6 -32 L-2 -27 L1 -39 L6 -29 L5.6 10 Z', DOOR, { ow: 3.4, dx: 2.6, dy: 1, in: g => line(g, 'M0 8 L0 -30', INK, 1.3) }); slab(c, -7, -15, 14, 5, '#5a5f66', 1.2, { ow: 2.6, dx: 1, dy: 1.4 }); for (const [x, y, r] of [[-5, -24, -1.4], [5, -26, 1.4], [5, -19, 1.7], [-5, -30, -1.2]]) spike(c, x, y, r, 8, 1.7, STEEL); G.wrap(c, 0, 9, 4); }
  });

  /* ---- Kite goblin: skins, bones, and somebody light enough to hang from them ---- */
  const HIDE1 = '#8a6a4e', HIDE2 = '#6f4a3a', HIDE3 = '#a08560';
  const PILOT = person({ ...GOBLIN, tag: 'pilot', kind: 'throw', gait: 'march', hs: 1, rest: { an: [2.5, .5, 3], af: [2.7, .3, 3], lean: .05, tilt: -.1 }, box: null, torso: (c, p) => gobBody(c, p, { cloth: '#6b2f26' }), face: (c, p) => gobFace(c, p, { hat: g => { piece(g, 'M-15 -6 C-17 -18 -7 -22 2 -22 C11 -22 19 -17 18 -7 C8 -11 -6 -11 -15 -6 Z', '#4a3224', { ow: 3, dx: 3, dy: 2.4 }); piece(g, 'M-15 -8 L-17 4 L-10 2 L-9 -9 Z', '#4a3224', { ow: 2.8, dx: 1.4, dy: 1.4 }); } }) });
  /* The outer skins move up and down with the wind: they hang on the two inner ribs (s: -1 left, 1 right) */
  const skin = (g, s, f) => { g.save(); g.transform(1, f / 50 * s, 0, 1, 0, s < 0 ? f * -.58 : f * -.72); part(g, F.kite, 'skin' + s, NONE, h => { if (s < 0) { piece(h, 'M-34 -112 L-80 -88 L-70 -76 L-62 -80 L-54 -70 Q-40 -84 -24 -78 Z', HIDE2, { dx: 4, dy: 6 }); tube(h, 'M-80 -88 L-34 -112', '#c9bb94', 4, { ow: 3.6 }); } else { piece(h, 'M40 -110 L86 -88 L76 -76 L68 -80 L58 -70 Q48 -84 32 -78 Z', HIDE1, { dx: 4, dy: 6 }); tube(h, 'M40 -110 L86 -88', '#c9bb94', 4, { ow: 3.6 }); } }); g.restore(); }, NONE = {};
  F.kite = flyer({
    box: { x: -104, y: -178, w: 206, h: 196 }, bob: 8, low: 6,
    mates: p => { const w = p.sway, hit = p.anim === 'hurt', q = p.mate = R.pose('idle', p.k, PILOT); q.fn = [-10 + w * 5, -5, .5]; q.ff = [-2 + w * 6, -9, .5]; q.sway = w; q.open = hit ? .9 : p.open; q.tilt = hit ? -.3 : 0; if (p.anim === 'attack') { const t = seg(p.k, .26, .34) * (1 - seg(p.k, .72, .84)); q.an = [lerp(q.an[0], 1.4 - p.fx, t), lerp(q.an[1], .3, t), lerp(q.an[2], 2, t)]; } },
    draw(c, p) {
      const f = p.flap * 5; at(c, 0, -6 + p.y, p.lean * .8 + p.tilt * .8 + .05, g => {
        g.scale(p.sx, p.sy); g.save(); g.translate(0, -24);
        for (const [x, y, L, ph, m] of [[-70, -76, 24, 0, 1], [-8, -66, 36, .4, 0], [-44, -76, 20, .8, .6]]) { g.save(); g.translate(0, f * m); wag(g, 'kitetail' + L, p, x, y, L, (q, v) => { const e = (q.s * cos(ph) + q.c * sin(ph)) * 7; return q.sway * 15 * v * (1 - v) * (1 - v) + e * v * v * (3 - 2 * v); }, (h, q) => { const e = (q.s * cos(ph) + q.c * sin(ph)) * 7; tube(h, `M${x} ${y} C${x - L * .4} ${y + 9 + q.sway * 5} ${x - L * .7} ${y - 6 + e} ${x - L} ${y + 6 + e}`, '#5a2a24', 3.4, { ow: 3 }); }, 5); g.restore(); }
        skin(g, -1, f); skin(g, 1, f); part(g, F.kite, 'middle', NONE, g => {
          for (const [d, col] of [['M4 -136 L-34 -112 L-24 -78 Q-10 -88 4 -80 Z', HIDE1], ['M4 -136 L40 -110 L32 -78 Q18 -88 4 -80 Z', HIDE3]]) piece(g, d, col, { dx: 4, dy: 6 });
          for (const [x0, y0, x1, y1] of [[-34, -112, -24, -78], [40, -110, 32, -78]]) for (let i = 0; i < 5; i++) { const t = (i + .5) / 5, x = lerp(x0, x1, t), y = lerp(y0, y1, t); line(g, `M${x - 4} ${y - 1} l8 2`, '#d9c9a0', 1.5); }
          at(g, 5, -104, 0, z => { fill(z, 'M-15 -2 C-17 -17 -6 -21 1 -21 C10 -21 18 -16 16 -1 C15 4 11 5 10 7 L9 15 L-7 15 L-8 7 C-11 5 -14 3 -15 -2 Z', '#d3c7a2'); fill(z, 'M-10 -6 C-8 -11 -2 -9 -1 -5 C-2 1 -9 2 -10 -1 Z M5 -5 C7 -10 13 -9 13 -5 C13 1 7 2 5 -1 Z M1 1 L-1 6 L4 6 Z', '#140d12'); line(z, 'M-4 9 L-4 15 M0 9 L0 15 M4 9 L4 15 M-9 -18 L-5 -12', '#140d12', 1.6); });
          for (const d of ['M4 -140 L4 -76', 'M-34 -112 L4 -136 L40 -110']) tube(g, d, '#c9bb94', 4, { ow: 3.6 }); for (const [x, y] of [[-34, -112], [40, -110], [4, -136]]) { disc(g, x, y, 4.4, 4.4, '#c9bb94', { ow: 3, dx: 1.4, dy: 1.4 }); line(g, `M${x - 4} ${y - 3} L${x + 4} ${y + 3}`, '#5a4030', 1.8); } spike(g, 4, -138, 0, 15, 4, BONE); }); g.restore();
        if (p.fall) return; // he has let go, and only the kite comes down
        part(g, F.kite, 'bar', NONE, g => { line(g, 'M4 -102 L-16 -76 M4 -102 L28 -76', INK, 3.2); line(g, 'M4 -102 L-16 -76 M4 -102 L28 -76', '#8f7a58', 1.4); rod(g, -22, -76, 34, -76, '#c9bb94', 3.6, { ow: 3.4 }); }); g.save(); g.translate(2, -8); g.scale(.86, .86); PILOT.draw(g, p.mate); g.restore();
      });
    },
    glow(c, p) { if (!p.fall) at(c, 0, -6 + p.y, p.lean * .8 + p.tilt * .8 + .05, g => { g.scale(p.sx, p.sy); g.translate(2, -8); g.scale(.86, .86); PILOT.over(g, p.mate); }); }
  });

  /* ---- Ogre: the butcher. Nobody has asked what he sells ---- */
  const OG = '#a37d63', SACK = '#8f7a56';
  F.ogre = person({
    adult: true, unit: .62, box: { x: -112, y: -194, w: 226, h: 208 }, gait: 'lumber', kind: 'slam', step: 50, stride: 19, lift: 10, bounce: 6, hip: 34, sh: 78, sw: 27, al: [22, 21], aw: 16, lw: 17, gap: 13, hx: 14, hh: 90, hand: 9, hw: 11, armN: .12, rest: { an: [.32, 2, 3.98], af: [.4, .7, 1.4], lean: .15, tilt: -.1, fn: [-5, 0, 0], ff: [6, 0, 0] }, skin: OG, pants: '#3d3430', boot: '#29211e', claw: '#c9b98f', gaze: gaze({ x: 8, y: -5, gap: 6.4, col: '#ffb325', glow: 8 }),
    torso: (c, p) => {
      const b = (1 - p.sy) * 34; piece(c, `M-28 -84 C-42 -68 -44 -42 -32 -30 C-18 -22 18 -22 34 -30 C${48 + b} -44 43 -70 28 -84 Z`, OG, { dx: 9, dy: 8 }); line(c, 'M-20 -70 C-12 -60 -2 -60 4 -66 M28 -58 L34 -50', dark(OG, .45), 2); scar(c, 'M-26 -62 L-14 -56 M-30 -52 L-18 -48', OG);
      loose(c, 'ogreapron', p, { n: 4, y0: -50, y1: -9, bend: (q, v) => q.sway * 2.6 * v * v }, (c, p) => { const b = (1 - p.sy) * 34; piece(c, `M-20 -74 L24 -74 C33 -56 ${38 + b * .6} -38 31 -14 L23 -20 L14 -9 L3 -17 L-8 -8 L-18 -17 L-26 -11 C-32 -34 -28 -56 -20 -74 Z`, '#b9a98c', { dx: 6, dy: 4, in: g => { for (const [x, y, l] of [[0, -30, 14], [10, -28, 17], [-8, -22, 9], [18, -40, 13]]) line(g, `M${x} ${y} l0 ${l}`, '#5a100e', 2.4); } }); });
      line(c, 'M-20 -74 C-26 -80 -26 -84 -22 -88 M24 -74 C29 -80 29 -84 26 -88', '#4a3324', 3); piece(c, 'M-33 -36 Q2 -26 36 -37 L36 -30 Q2 -19 -33 -29 Z', '#2c2018', { ow: 3.4, dx: 2, dy: 2 }); dangle(c, p, -22, -30, -25, -8, 4, '#8a8f96', 2, 0, { id: 'hook', fn: g => { line(g, 'M-25 -8 c0 8 9 9 9 1', INK, 6); line(g, 'M-25 -8 c0 8 9 9 9 1', STEEL, 3); } }); loose(c, 'ogreknife', p, { x: 22, y: -28, turn: q => .1 + q.sway * .05 }, g => { slab(g, -4, 0, 9, 17, STEEL, 1, { ow: 3, dx: 2, dy: 0 }); rod(g, .5, -8, .5, 0, WOOD, 3.4, { ow: 3 }); });
    },
    face: (c, p) => {
      const m = p.open; // a flour sack with holes in it, and the thing that wears it
      piece(c, `M-20 14 C-24 -4 -22 -22 -6 -27 C-8 -34 -3 -39 4 -38 C10 -38 13 -33 11 -27 C24 -22 28 -6 26 12 L30 ${22 + m * 3} L22 ${18 + m * 4} L18 ${27 + m * 4} L10 ${20 + m * 5} L3 ${28 + m * 4} L-4 ${20 + m * 4} L-12 ${26 + m * 3} L-16 ${18 + m * 2} L-24 ${22 + m * 2} Z`, SACK, { dx: 6, dy: 5, in: g => { line(g, 'M-16 -14 C-6 -20 12 -20 22 -13 M-19 2 C-12 0 -10 6 -12 12 M22 0 C18 2 18 8 20 12', dark(SACK, .4), 1.6); } });
      line(c, 'M-10 -27 C0 -24 6 -24 14 -27', INK, 5.4); line(c, 'M-10 -27 C0 -24 6 -24 14 -27', '#8f7a58', 2.6); for (const [x, y, r] of [[-4, -14, .3], [-1, -19, .2], [17, 3, -.4]]) at(c, x, y, r, g => line(g, 'M-4 -3 L4 3 M4 -3 L-4 3', '#d9c9a0', 1.6)); line(c, 'M14 -20 L18 -8', INK, 1.4); for (let i = 0; i < 3; i++) line(c, `M${13 + i * 1.4} ${-17 + i * 4} l5 -1`, '#d9c9a0', 1.3);
      maw(c, -8, 8, 24, 7, { m: Math.max(.16, m), sag: .4, h: 3, gape: 12, n: 8, size: 4.4, seed: 5 }); glare(c, p, { x: 8, y: -5, gap: 6.4, w: 4.2, h: 3.6, slant: .8, col: '#ffb325', hole: '#0c0709' });
    },
    item: c => { rod(c, 0, 20, 0, -36, WOOD, 6, { ow: 4 }); G.wrap(c, -2, 18, 3.2); piece(c, 'M-19 -36 L19 -36 L21 -64 L-21 -64 Z', '#565b63', { dx: 6, dy: 4, in: g => { line(g, 'M-20 -50 L22 -49', INK, 1.6); } }); for (const s of [-1, 1]) for (const y of [-59, -50, -41]) spike(c, s * 20, y, s * PI / 2, 9, 3.2, STEEL); for (const x of [-12, 12]) slab(c, x - 3, -66, 6, 32, '#3b3f46', 1, { ow: 3, dx: 1.6, dy: 1 }); bolts(c, [[-12, -61], [-12, -40], [12, -61], [12, -40]]); },
    brace: (c, far, L) => { slab(c, -9.4, L * .2, 18.8, L * .58, far ? '#33251b' : '#46331f', 2, { ow: 3.4, dx: 3, dy: 2, in: g => line(g, `M-9 ${L * .4} L9 ${L * .34} M-9 ${L * .6} L9 ${L * .54}`, INK, 1.3) }); bolts(c, [[-5, L * .28], [5, L * .28], [-5, L * .7], [5, L * .7]]); }
  });

  /* ---- Slime: whatever it met last is still inside, and still looking out ---- */
  const ooze = (anim, k) => {
    const u = k * TAU, walk = anim === 'walk', blow = anim === 'attack', fall = anim === 'die' || anim === 'die2', ko = anim === 'hurt' || fall && k > .5, dead = fall ? seg(k, .1, .75) : 0, hop = walk ? Math.max(0, sin(u - .5)) : 0, land = walk ? Math.max(0, sin(u + 1.9)) : 0, hit = blow ? seg(k, .3, .46) * (1 - seg(k, .56, .92)) : 0, back = blow ? seg(k, 0, .24) * (1 - seg(k, .3, .42)) : 0, flat = fall ? seg(k, .44, .56) : ko ? 1 : 0;
    const sy = lerp(1 + hop * .22 - land * .26 + (walk ? 0 : sin(u) * .06) - hit * .2 + back * .22, .7, flat) * (1 - dead * .78); // what sinks gets wide
    return R.air({ anim, k, ko, fall, blink: false, open: 0, s: sin(u), c: cos(u), sway: 0, hop, hit, back, sy, sx: lerp(1 / Math.sqrt(Math.max(.2, sy / (1 - dead * .78))), 1.16, flat) * (1 + dead * .12) * (1 + dead * .3), wob: sin(u * 2), x: hit * 23 - back * 8, lean: lerp(hit * .24 - back * .16, -.2, flat), mouth: lerp(.28 + hit * .7 + back * .5 + sin(u) * .1, .8, flat) });
  };
  const skullAt = (p, o) => [3 + p.wob * 1.3, -58 * p.sy * .62, p.hit * .2 - .08, (o.loot ? 1.62 : 1.9) * Math.min(1, p.sy * 1.05)];
  const gel = (c, p, col, o, wob) => {
    const w = 29, h = 58, gl = light(col, .5), up = p.s * 3, arm = (s, reach) => { const ax = s * w * .8, ay = -h * .5; return s < 0 ? `C${ax - 9} ${ay - 2} ${ax - 17 - reach} ${ay - 9 + up} ${ax - 13 - reach} ${ay - 19 + up} C${ax - 8 - reach} ${ay - 24 + up} ${ax - 6 - reach} ${ay - 13 + up} ${ax + 3} ${ay - 11}` : `L${ax - 3} ${ay - 12} C${ax + 9 + reach} ${ay - 15 - up} ${ax + 13 + reach} ${ay - 25 - up} ${ax + 18 + reach} ${ay - 19 - up} C${ax + 21 + reach} ${ay - 8 - up} ${ax + 9} ${ay + 2} ${ax + 3} ${ay + 5}`; };
    const D = `M${-w * 1.1} -3 C${-w * 1.24} ${-h * .22} ${-w * .98} ${-h * .4} ${-w * .8} ${-h * .5} ${arm(-1, p.back * 5)} C${-w * .56 + wob} ${-h * .9} ${-w * .26 + wob} ${-h * 1.04} ${wob} ${-h} C${w * .36 + wob} ${-h * 1.02} ${w * .6 + wob * .7} ${-h * .84} ${w * .74} ${-h * .62} ${arm(1, p.hit * 16)} C${w * 1.1} ${-h * .34} ${w * 1.24} ${-h * .2} ${w * 1.12} -3 C${w * .96} 5 ${w * .72} 3 ${w * .54} 1 C${w * .44} 9 ${w * .22} 8 ${w * .12} 2 C${-w * .06} 5 ${-w * .3} 6 ${-w * .4} 1 C${-w * .56} 10 ${-w * .92} 8 ${-w * 1.1} -3 Z`;
    piece(c, D, col, { dx: 6, dy: 6, s: .36, in: g => {
      const q = g.createRadialGradient(w * .06, -h * .56, 3, w * .04, -h * .5, w * 1.25); q.addColorStop(0, A.alpha(gl, .85)); q.addColorStop(.45, A.alpha(light(col, .3), .4)); q.addColorStop(1, A.alpha(INK, .5)); g.fillStyle = q; g.fillRect(-w * 1.9, -h * 1.5, w * 3.8, h * 1.5 + 16);
      if (o.loot) { g.globalAlpha = .8; for (let i = 0; i < 4; i++) { const y = -h * .36 + i * 5.4; for (const m of [-1, 1]) line(g, `M2 ${y} C${m * 7 + 2} ${y - 3} ${m * (12 - i) + 2} ${y} ${m * (11 - i * 1.4) + 2} ${y + 5}`, '#c8d2a8', 2.6); } line(g, `M2 ${-h * .42} L2 ${-h * .02}`, '#c8d2a8', 3); at(g, -w * .72, -h * .2, .8, z => skull(z, 0, 0, .74)); at(g, w * .78, -h * .24, 2.2, z => { slab(z, -2, -14, 4, 20, STEEL, 1.4, { ow: 2, dx: 1, dy: 0 }); slab(z, -5, 5, 10, 3, BRASS, 1, { ow: 1.8 }); }); g.globalAlpha = 1; }
      for (const [bx, by, r] of [[-.66, .56, 2.4], [.8, .46, 2.6], [-.3, .9, 2], [.46, .86, 1.7], [-.5, .12, 2.4]]) line(g, oval(w * bx, -h * by + wob * .5, r, r), A.alpha(gl, .8), 1, 'round', true);
    } });
    line(c, `M${-w * .56 + wob} ${-h * .8} C${-w * .4 + wob} ${-h * .93} ${-w * .2 + wob} ${-h * .97} ${-w * .06 + wob} ${-h * .95}`, A.alpha('#e9ffd8', .6), 2, 'round', true); for (const [bx, l] of [[-.96, 9], [.24, 7], [1, 8]]) line(c, `M${w * bx} ${-h * .1} q1 ${l * .5} 0 ${l * (.6 + .4 * p.s * cos(bx * 3))}`, col, 3.2);
  };
  const FLAT = { s: 0, c: 0, back: 0, hit: 0 }, jelly = (c, p, col, o = {}) => {
    c.save(); c.translate(p.x, -p.hop * 16); c.rotate(p.lean); c.save(); if (p.fall) part(c, null, 'puddle' + col, { b: p.sy, t: p.sx }, (g, q) => { g.scale(q.t, q.b); gel(g, FLAT, col, o, 0); }); else { c.scale(p.sx, p.sy); loose(c, 'jelly' + col, p, { n: 7, y0: -58, y1: 0, bend: (q, v) => q.wob * 2.6 * (1 - v) * (1 - v * .5) }, (g, q) => gel(g, q, col, o, 0), (g, q) => gel(g, q, col, o, q.wob * 2.6)); } c.restore();
    const [x, y, r, S] = skullAt(p, o); at(c, x, y, r, z => { // the last one who stood in its way
      const jaw = g => { g.globalAlpha = .8; piece(g, 'M-4.6 -4 L5.4 -4 L4.6 8.6 L-3.4 8.6 Z', '#c8d2a8', { ow: 2.2, dx: 1.4, dy: 1, w: .8 }); g.globalAlpha = 1; }; z.save(); z.translate(0, p.mouth * 7); part(z, null, 'slimejaw', NONE, jaw); z.restore(); part(z, null, 'slimeskull', NONE, g => { g.globalAlpha = .86; skull(g, 0, 0, 1, 0, { col: '#c8d2a8', hole: '#0b140c', crack: true }); g.globalAlpha = 1; });
    }, S); c.restore();
  };
  const blob = (col, eye, unit, o) => ({ unit, box: { x: -76, y: -106, w: 166, h: 124 }, step: 40, dies: true, frames: { ...R.FRAMES, walk: 18, idle: 14 }, pose: ooze, draw: (c, p) => jelly(c, p, col, o), over(c, p) { // two lights inside the skull
    if (p.ko || p.fall) return; c.save(); c.translate(p.x, -p.hop * 16); c.rotate(p.lean); const [x, y, r, S] = skullAt(p, o); at(c, x, y, r, z => { for (const ex of [-2.5, 5]) { dot(z, ex, -2, 1.7, eye); dot(z, ex, -2, .8, '#ffffff'); halo(z, ex, -2, 6, eye, .8); } }, S); halo(c, 3, -30, 40, light(col, .3), .22); c.restore();
  } });
  F.slime = blob('#2f7050', '#c8ff5a', .62, { loot: true }); F.slimelet = blob('#4a8a42', '#fff08a', .38, {});

  /* ---- Mimic: the one chest nobody should open ---- */
  const CH = '#64401f', LEGC = '#3a2a30', TIN = '#a88442';
  const trap = (anim, k) => { // how wide it stands open, where its eight feet are
    const u = k * TAU, walk = anim === 'walk', blow = anim === 'attack', fall = anim === 'die' || anim === 'die2', ko = anim === 'hurt', dead = fall ? seg(k, .2, .6) : 0, hop = walk ? Math.abs(sin(u * 2)) : 0, bite = blow ? k < .42 ? seg(k, .05, .34) : 1 - seg(k, .42, .48) : 0, lunge = blow ? seg(k, .34, .46) * (1 - seg(k, .56, .9)) : 0, roar = anim === 'special' ? sin(seg(k, .1, .9) * PI) : 0;
    return R.air({ anim, k, ko, fall, open: 0, blink: false, s: sin(u), c: cos(u), sway: sin(u * 2), dead, hop, bite, lunge, roar, lean: ko ? -.3 : lunge * .18 - bite * .16 + (walk ? sin(u * 2 + .6) * .05 : 0) - dead * .16, lid: ko || fall ? 1.3 : (walk ? .55 + sin(u * 2) * .2 : .62 + sin(u) * .12) + bite * .86 + roar * .7 - lunge * .46 * seg(k, .46, .48), y: -17 * (1 - dead) - hop * 4 + (walk ? 0 : sin(u) * 1.4), legs: [0, 1, 2, 3, 4, 5, 6, 7].map(i => walk ? R.step(k * 2 + [0, .5, .3, .8][i % 4] + (i < 4 ? .25 : 0), 6, 8) : [0, 0, 0]) });
  };
  const teeth = (g, y0, up, n, L, x0, dx) => { for (let i = 0; i < n; i++) { const l = L * (.7 + odd(i + up * 7) * .6), x = x0 + i * dx; piece(g, `M${x - dx * .44} ${y0} L${x + (odd(i) - .5) * 2} ${y0 - l * up} L${x + dx * .44} ${y0} Z`, '#e2d6b4', { ow: 2.2, s: .2, dx: 1.2, dy: 0, w: .8 }); } }, LIDX = -25, LIDY = -25;
  const lidD = (g, p, shut) => {
    if (!shut) { piece(g, 'M2 -2 L48 -2 L48 3 L4 3 Z', '#3a0c14', { ow: 0, s: 0, l: 0 }); teeth(g, 1, -1, 7, 13, 9, 7); }
    piece(g, 'M-3 0 C-5 -14 2 -23 14 -24 L42 -24 C52 -23 57 -13 55 0 Z', CH, { dx: 5, dy: 4, in: q => { line(q, 'M-6 -8 L58 -8 M-4 -16 L56 -16', INK, 1.6); } }); for (const x of [6, 42]) { piece(g, `M${x} 1 C${x - 2} -12 ${x} -22 ${x + 5} -25 L${x + 11} -25 C${x + 7} -20 ${x + 6} -10 ${x + 7} 1 Z`, TIN, { ow: 3, dx: 2, dy: 2 }); bolts(g, [[x + 3.4, -5], [x + 4, -14]], '#d9c48a', 1.2); }
    if (!shut) for (const [x, y, r] of [[18, -25, 3], [26, -27, 4], [34, -25, 2.6]]) { const out = p.ko || p.fall; dot(g, x, y, r + 1.6, INK); dot(g, x, y, r, out ? '#3a2a22' : '#ffcf3a'); if (!out) fill(g, oval(x + .6, y, .8, r * .8), '#0c0709', true); }
  };
  const boxD = (c, shut) => {
    piece(c, 'M-28 -25 L31 -25 L28 0 L-25 0 Z', CH, { dx: 5, dy: 4, in: q => { line(q, 'M-30 -13 L34 -13', INK, 1.6); line(q, 'M4 -11 l5 8 M8 -11 l5 8 M12 -11 l5 8', dark(CH, .55), 1.3); } });
    for (const x of [-22, 18]) piece(c, `M${x} -26 L${x + 8} -26 L${x + 7} 1 L${x + 1} 1 Z`, TIN, { ow: 3, dx: 2, dy: 2 }); bolts(c, [[-18, -20], [-17.6, -5], [22, -20], [21.6, -5]], '#d9c48a', 1.4); slab(c, -28, -27.4, 60, 5, TIN, 1.4, { ow: 3, dx: 1, dy: 1.6 });
    if (shut) at(c, LIDX, LIDY, 0, g => lidD(g, NONE, true)); else teeth(c, -26, 1, 7, 13, -21, 8); slab(c, -4, -30, 12, 14, '#7d828a', 2, { ow: 3, dx: 2, dy: 2 }); dot(c, 2, -24.6, 2.1, INK); line(c, 'M2 -24 L2 -19.6', INK, 2);
  };
  const gullet = (c, p) => {
    const a = p.lid, tx = LIDX + cos(a) * 54, ty = LIDY - sin(a) * 54, mx = LIDX + cos(a / 2) * 40, my = LIDY - sin(a / 2) * 40; piece(c, `M-24 -23 L29 -23 Q${mx} ${my} ${tx} ${ty} L-24 -30 Z`, '#3a0c14', { ow: 3, s: 0, l: 0, in: g => { const q = g.createLinearGradient(-24, 0, 30, 0); q.addColorStop(0, '#0c0306'); q.addColorStop(1, '#5e1420'); g.fillStyle = q; g.fillRect(-40, -90, 90, 80); } });
    if (!p.ko && !p.fall) for (const [x, r] of [[-11 + a * 3, 4.6], [3 + a * 2, 5.4], [15 + a, 3.6]]) { const ey = -29 - sin(a) * (x + 26) * .44; dot(c, x, ey, r + .8, '#050203'); fill(c, `M${x - r} ${ey - r * .5} Q${x} ${ey - r * .5} ${x + r} ${ey + r * .3} Q${x} ${ey + r * .8} ${x - r} ${ey - r * .5} Z`, '#ffcf3a', true); dot(c, x + .6, ey, 1, '#fff6d0'); }
    for (const [x, yy] of [[-14, -26], [-5, -28], [5, -27], [15, -26]]) disc(c, x, yy, 4.6, 3, '#c9a03c', { ow: 2.2, dx: 1.2, dy: 1 });
  };
  const tongue = (c, p) => { const t = p.sway, dn = p.dead * 10; piece(c, `M9 -30 C20 -34 32 -31 38 ${-21 + t * 2 + dn} C43 ${-10 + t * 4 + dn} 38 ${2 + t * 5 + dn} 31 ${1 + t * 5 + dn} L34 ${-3 + t * 5 + dn} L27 ${-2 + t * 4 + dn} C31 ${-10 + t * 2 + dn} 27 -18 23 -20 C19 -23 14 -23 8 -24 Z`, '#8f2a34', { ow: 3.2, dx: 2, dy: 2 }); line(c, `M14 -27 C24 -29 31 -24 34 ${-12 + t * 3 + dn}`, dark('#8f2a34', .45), 1.8); line(c, `M36 ${-3 + t * 5 + dn} q1 6 0 ${10 + t * 2}`, 'rgba(210,225,220,.5)', 1.2); };
  const chest = (c, p) => {
    const S = F.mimic, y = p.y;
    // legs of a spider, bent high
    const leg = (i, near) => { const s = i < 2 ? -1 : 1, f = p.legs[near ? i + 4 : i], x0 = s * 15 + (near ? 0 : 3), y0 = y - 5, tx = s * (36 + (i % 2) * 14) + f[0] + p.lunge * 7 + p.dead * s * 10, ty = f[1] - (near ? 0 : 4), kx = s * (33 + (i % 2) * 8) + f[0] * .5 + p.lunge * 8, ky = y - 24 - (i % 2) * 7 + p.hop * 2 + f[1] * .5 + p.dead * 22, col = near ? LEGC : dark(LEGC, .3), n = near ? 'N' : 'F'; strut(c, S, 'thigh' + n, 6, [x0, y0, kx, ky], (g, [x0, y0, x1, y1]) => tube(g, `M${x0} ${y0} L${x1} ${y1}`, col, 6, { ow: 3.6 })); strut(c, S, 'shin' + n, 6, [kx, ky, tx, ty], (g, [x0, y0, x1, y1]) => piece(g, `M${x0 - 3.4} ${y0 - 2} L${x0 + 3.4} ${y0 - 1} L${x1 + 1} ${y1 + 4} Z`, col, { ow: 3.4, dx: 1.6, dy: 1 })); spike(c, kx, ky - 2, s * .4, 7, 2.2, BONE); };
    leg(1, false); leg(3, false); leg(0, false); leg(2, false);
    c.save(); c.translate(p.lunge * 19 - p.bite * 6, y + p.dead * 14); c.rotate(p.lean); part(c, S, 'gullet', p, gullet); at(c, LIDX, LIDY, -p.lid, g => part(g, S, 'lid', p, lidD)); part(c, S, 'box', NONE, g => boxD(g, false));
    c.save(); c.translate(9, -27); c.scale(1 + p.bite * .5 + p.roar * .5, 1); c.translate(-9, 27); part(c, S, 'tongue', p, tongue); c.restore(); c.restore(); leg(1, true); leg(3, true); leg(0, true); leg(2, true);
  };
  F.mimic = { box: { x: -78, y: -118, w: 166, h: 134 }, unit: .56, step: 46, dies: true, frames: { ...R.FRAMES, walk: 18 }, pose: trap, draw: chest, over(c, p) { if (p.ko || p.fall) return; halo(c, 4, -58, 20, '#ffcf3a', .22); } };
  F.mimic0 = { ...F.mimic, box: { x: -44, y: -60, w: 98, h: 76 }, dies: false, over: null, draw: (c, p) => { c.save(); if (p.k > .84 && p.anim === 'idle') c.rotate(sin((p.k - .84) / .16 * TAU * 2) * .05); c.translate(0, 3); part(c, F.mimic0, 'shut', NONE, g => boxD(g, true)); c.restore(); } }; // before it is noticed

  /* ---- Troll: grows back faster than it is cut ---- */
  const TR = '#5f9072', MOSS = '#6f8f36', MOSSD = '#4c642a';
  const moss = (g, L, col, w, e = 0) => piece(g, `M${-w * .5} 0 C${-w * .8 + e * .3} ${L * .4} ${-w * .5 + e} ${L * .7} ${e} ${L} C${w * .4 + e} ${L * .7} ${w * .8 + e * .3} ${L * .4} ${w * .5} 0 Z`, col, { ow: 3, dx: 1.8, dy: 1.6, w: 1 });
  const hang = (c, p, x, y, a, L, col, w = 6) => loose(c, 'moss' + L + col + w, p, { x, y, turn: q => a + R.wave(q, .8) * .1, n: 3, y0: 0, y1: L, bend: (q, v) => R.wave(q, v * 1.1) * 5 * v * v }, g => moss(g, L, col, w), (g, q) => at(g, x, y, a + R.wave(q, .8) * .1, h => moss(h, L, col, w, R.wave(q, 1.1) * 5)));
  F.troll = person({
    adult: true, unit: .64, box: { x: -126, y: -208, w: 252, h: 224 }, gait: 'lumber', kind: 'slam', step: 56, stride: 21, lift: 12, bounce: 6, hip: 38, sh: 84, sw: 24, al: [30, 30], aw: 12.6, lw: 14, gap: 11, hx: 25, hh: 88, hand: 9.4, hw: 9, rest: { an: [.25, 2.05, 4.2], af: [.5, .35, 1.2], lean: .34, tilt: -.28, fn: [-6, 0, 0], ff: [7, 0, 0] }, armN: .12, skin: TR, pants: TR, boot: TR, bare: true, claw: '#cfc19a', toe: 1.5, arms: [1.1, 1.1, .8, 1.3, .8], gaze: gaze({ x: 7, y: -6, gap: 5, col: '#d8ff4a', glow: 9, a: .65 }),
    back: (c, p) => { for (const [x, y, a, l, q] of [[-16, -92, .5, 46, 0], [-22, -82, .6, 42, 1], [-26, -70, .5, 36, 0], [-10, -98, .4, 40, 1]]) hang(c, p, x, y, a, l, q ? MOSS : MOSSD, 9); },
    torso: (c, p) => {
      piece(c, 'M-26 -92 C-40 -76 -36 -48 -22 -34 L18 -34 C28 -46 34 -68 27 -88 C12 -100 -12 -101 -26 -92 Z', TR, { dx: 8, dy: 6.6 }); line(c, 'M-14 -72 C-6 -64 2 -65 6 -70 C12 -65 20 -66 27 -73 M5 -69 L4 -44 M-6 -60 Q0 -57 5 -60 M7 -60 Q14 -57 20 -61 M-7 -52 Q-1 -49 4 -52 M6 -52 Q12 -49 18 -53', dark(TR, .45), 2); line(c, 'M-20 -80 C-14 -74 -13 -66 -16 -58', dark(TR, .45), 2);
      for (const [x, y, r] of [[-28, -70, 3.6], [-30, -56, 2.8], [-22, -84, 2.6], [22, -78, 3], [16, -84, 2]]) disc(c, x, y, r, r, dark(TR, .1), { ow: 2, s: .24, l: .4, dx: 1.2, dy: 1.2 }); scar(c, 'M12 -84 L24 -66 M8 -80 L18 -64', TR);
      rags(c, p, -23, 20, -40, 30, MOSSD, { n: 6, amp: 5, seed: 71, ow: 3.4 }); piece(c, 'M-25 -43 L20 -43 L19 -35 L-24 -35 Z', '#33261b', { ow: 3.4, dx: 2, dy: 2 }); trophies(c, -20, -38, 18, -38, 7, 6); skull(c, -2, -36, 1.05, -.05, { crack: true });
    },
    front: (c, p) => { pelt(c, [[-38, -78], [-24, -90], [-6, -96], [10, -92]], 17, MOSS, { n: 9, side: 1, lay: .1, body: 9, seed: 12 }); },
    face: (c, p) => {
      const m = p.open; for (const [x, a, l] of [[-12, .8, 34], [-9, .5, 30], [-5, .3, 26]]) hang(c, p, x, -14, a, l, a > .6 ? MOSSD : MOSS, 7); piece(c, 'M15 -5 C22 -12 30 -15 37 -13 L29 -7 L30 -2 C25 2 20 2 15 1 Z', dark(TR, .24), { ow: 3.2, dx: 1.6, dy: 1.6 });
      piece(c, `M-14 -5 C-15 -17 -6 -21 4 -20 C15 -19 21 -13 20 -5 C26 0 28 9 25 ${16 + m * 4} C16 ${24 + m * 7} -1 ${23 + m * 6} -8 ${15 + m * 3} C-15 9 -15 1 -14 -5 Z`, TR, { dx: 5, dy: 4 }); line(c, 'M-8 5 C-7 10 -4 13 0 15 M-2 -17 C2 -14 8 -14 13 -17', dark(TR, .45), 1.6);
      maw(c, -4, 9, 24, 8, { m, sag: -.6, h: 3.2, gape: 11, n: 8, size: 3.6, seed: 4, tusk: [[.1, 17, 3], [.86, 15, 2.8]] });
      glare(c, p, { x: 7, y: -6, gap: 5, w: 2.7, h: 2, slant: 1.4, col: '#d8ff4a', hole: '#0d120a' }); piece(c, 'M-9 -11 C-2 -14 3 -12 7 -7 C11 -12 16 -13 21 -10 L20 -7 C16 -8 13 -6 11 -4 L4 -4 C1 -8 -4 -9 -9 -7 Z', MOSS, { ow: 2.6, dx: 1.4, dy: 1.4, w: 1 });
      piece(c, 'M7 -4 C13 -7 26 -1 29 8 C30 14 22 15 16 11 C9 8 4 0 7 -4 Z', light(TR, .05), { ow: 2.8, dx: 2.4, dy: 2.4 }); fill(c, oval(22, 11.6, 2, 1.2), INK); disc(c, 12, 2, 2, 1.8, dark(TR, .12), { ow: 0, s: .2, l: .4, dx: .8, dy: .8 }); rod(c, 14, 13, 30, 12, BONE, 2.4, { ow: 2.4 });
      piece(c, 'M-10 -4 C-20 -13 -32 -17 -40 -15 L-32 -9 L-35 -4 L-27 -3 C-23 3 -17 6 -10 5 Z', TR, { ow: 3.2, dx: 2, dy: 2 }); fill(c, 'M-15 -3 C-21 -8 -27 -11 -32 -11.6 C-28 -6 -22 0 -15 1 Z', dark('#7a4a3a', .3)); piece(c, 'M-15 -10 C-13 -24 5 -28 18 -17 C11 -18 8 -14 4 -16 C0 -11 -6 -15 -9 -8 Z', MOSS, { ow: 3.2, dx: 3, dy: 3 });
    },
    item: c => { piece(c, 'M-6 24 L-8 -36 C-10 -52 -16 -62 -14 -72 L13 -74 C17 -62 11 -50 9 -36 L7 24 Z', '#54402c', { dx: 6, dy: 1, ow: 4.4, in: g => { line(g, 'M-4 18 L-5 -32 M2 10 L3 -48 M-6 -42 L-9 -64 M5 -54 L9 -68', dark('#54402c', .5), 2); } }); for (const [x, y, r] of [[-10, -50, -1.3], [10, -46, 1.2], [-12, -64, -1.1], [12, -62, 1.2]]) spike(c, x, y, r, 13, 3.4, '#8a8f96'); tube(c, 'M8 -34 L19 -45', '#54402c', 5, { ow: 3.4 }); skull(c, 1, -56, 1.15, .1, { crack: true }); chain(c, -9, -47, 11, -45, 6, '#8a8f96', 3); G.wrap(c, 0, 22, 5); },
    brace: (c, far, L) => { for (let i = 0; i < 4; i++) line(c, `M${-7} ${L * (.3 + i * .15)} L7 ${L * (.24 + i * .15)}`, far ? '#6a5a44' : '#8f7a58', 2.6); if (!far) for (const x of [-6, -2, 3]) at(c, x, L * .3, .1, g => moss(g, 13 + x, MOSS, 5)); }
  });
})();
