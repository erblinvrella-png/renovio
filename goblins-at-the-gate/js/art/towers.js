/* The five towers. Three levels each, then one of two masteries. The buildings are painted pictures (js/art/pictures.js);
   everything on them that moves is drawn here: the crew, flags, cloth, fire, doors, barrels, lights.
   Such a part has its own little sprite (or a few frames) and a move(S) that says where it is right now.
   S: { t seconds, kick 1..0 after a shot, open 0..1 door, load 0..1 reloaded, face 1|-1, turn -1..1, aim angle, beam 0..1, away } */
(function () {
  'use strict';
  const { TAU, rng, clamp, lean } = LS.util, A = LS.paint, G = LS.grim, P = LS.pic, { moving: loose, light: lit } = P, { INK, fill, line, dot, oval, dark, light, alpha, at } = A;
  const { STAR, piece, slab, rod, gem, pennant, smoke, raven, many, jerk } = LS.stone, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const BLUE = '#2a62dc', RED = '#d8281f', GOLD = '#ffc53a', ARC = '#b45cff', CYAN = '#5ff2ff', SUN = '#ffc93c', BOLT = '#62c8ff', SLIME = '#b4f02a', AMBER = '#ffa21f', HOT = '#ff8a1f';
  LS.TU = .8; LS.CREW = .52; // board pixels per drawing unit: towers, and the people on them
  const T = LS.towerArt = {};

  /* The picture of every look: its name, how wide it stands there, how far its lower edge reaches below the middle of the building spot, and half the width of its foot */
  const LOOK = {
    archer: [['archer10', 126, 27, 54], ['archer20', 120, 27, 50], ['archer30', 130, 29, 48], ['archer31', 142, 22, 38], ['archer32', 158, 31, 54]],
    sword: [['sword10', 134, 21, 58], ['sword20', 146, 23, 64], ['sword30', 156, 23, 69], ['sword31', 160, 24, 70], ['sword32', 162, 25, 70]],
    magic: [['magic10', 126, 27, 55], ['magic20', 120, 27, 47], ['magic30', 130, 29, 48], ['magic31', 136, 28, 48], ['magic32', 150, 28, 46]],
    powder: [['powder10', 142, 34, 68], ['powder20', 146, 35, 70], ['powder30', 154, 37, 72], ['powder31', 156, 36, 74], ['powder32', 156, 36, 73]],
    alch: [['alch10', 132, 28, 60], ['alch20', 136, 28, 51], ['alch30', 130, 28, 48], ['alch31', 142, 30, 61], ['alch32', 142, 29, 56]],
    site: [['site', 126, 28, 56]]
  }, looks = {};
  /* at(u, v): a point of the picture, given as parts of its width and height, in units from the middle of the building spot */
  const look = (type, l, m) => { const i = type === 'site' ? 0 : m ? 2 + m : l - 1, key = type + i; if (looks[key]) return looks[key]; const [n, w, low, foot] = LOOK[type][i], [pw, ph] = P.size(n), h = w * ph / pw; return looks[key] = { n, w, h, low, foot, at: (u, v) => [(u - .5) * w, low - (1 - v) * h] }; };
  /* How high it stands above the middle of the building spot, in board pixels */
  LS.towerTall = (type, l, m) => { const q = look(type, l, m); return (q.h - q.low) * LS.TU; };

  /* ==== Parts that come out of the pictures ==== */
  /* A piece of the picture itself that swells or shakes for a moment. d: its outline around the point (u, v) */
  const bit = (id, q, u, v, r, d, move) => { const [x, y] = q.at(u, v); return { id, z: 1, x, y, frames: 1, rim: 0, box: { x: -r, y: -r, w: r * 2, h: r * 2 }, draw(c) { c.save(); c.clip(A.P(d)); P.put(c, q.n, -q.w / 2 - x, q.low - q.h - y, q.w); c.restore(); }, move }; };
  const heater = (w, h) => `M${-w} ${-h * .8} L0 ${-h} L${w} ${-h * .8} C${w * 1.04} ${h * .1} ${w * .7} ${h * .6} 0 ${h} C${-w * .7} ${h * .6} ${-w * 1.04} ${h * .1} ${-w} ${-h * .8} Z`;
  /* The shield over the gate beats like a heart while somebody comes out */
  const arms = (q, u, v, w, h) => bit('arms', q, u, v, Math.max(w, h) + 3, w === h ? oval(0, 0, w, h) : heater(w, h), S => ({ a: S.open > 0 ? 1 : 0, sx: 1 + S.open * .2, sy: 1 + S.open * .2, r: sin(S.open * 9) * .07 }));
  /* The painted gate, cut into its two leaves. They swing open towards us; behind them it is dark, and far inside there is a fire.
     u0, u1: its sides, v0: the top of the arch, vs: where the arch begins, v1: the threshold */
  const doors = (q, u0, u1, v0, vs, v1) => {
    const [x0, y0] = q.at(u0, v0), [x1, y1] = q.at(u1, v1), s = q.at(0, vs)[1] - y1, w = x1 - x0, h = y1 - y0, X = (x0 + x1) / 2, W = w / 2, d = `M${-W} 0 L${-W} ${s} A${W} ${h + s} 0 0 1 ${W} ${s} L${W} 0 Z`;
    return { id: 'door', z: 0, x: X, y: y1, frames: 9, still: true, rim: 0, glow: ['#ffa040', w * 1.1, -h * .36], box: { x: -W - 5, y: -h - 7, w: w + 10, h: h * 1.14 + 14 }, draw(c, k) {
      if (k <= 0) return; const a = k * 1.32, m0 = c.getTransform(), z = Math.hypot(m0.a, m0.b); c.save(); c.clip(A.P(d)); c.fillStyle = '#140c12'; c.fillRect(-W, -h - 2, w, h + 3); const g = c.createRadialGradient(0, -h * .1, 1, 0, -h * .2, h * .95); g.addColorStop(0, 'rgba(255,196,90,.95)'); g.addColorStop(.36, 'rgba(255,130,40,.6)'); g.addColorStop(1, 'rgba(120,30,20,0)'); c.fillStyle = g; c.fillRect(-W, -h - 2, w, h + 3); c.restore(); line(c, d, INK, 2.2);
      const B = Math.ceil(W * z), H = Math.ceil((h + 1) * z), leaf = A.canvas(B * 2, H), f = leaf.getContext('2d'); f.scale(z, z); f.translate(W, h); f.clip(A.P(d)); P.put(f, q.n, -q.w / 2 - X, q.low - q.h - y1, q.w); f.fillStyle = `rgba(16,8,20,${.34 * sin(a)})`; f.fillRect(-W, -h - 2, w, h + 4);
      for (const m of [-1, 1]) { const n = Math.max(2, Math.ceil(B * cos(a))); for (let i = 0; i <= n; i++) { const t = i / n, sx = clamp(Math.round(m < 0 ? t * B : B * 2 - 1 - t * B), 0, B * 2 - 1), up = t * sin(a); c.drawImage(leaf, sx, 0, 1, H, m < 0 ? -W + t * W * cos(a) : W - t * W * cos(a) - 1 / z, -h - h * .05 * up, 1.9 / z, h * (1 + .15 * up)); if (i === n) { const e = m < 0 ? -W + W * cos(a) : W - W * cos(a); line(c, `M${e} ${s * (1 + .1 * up)} L${e} ${h * .1 * up}`, INK, 1.9); } } } A.free(leaf);
    }, move: S => ({ k: clamp(S.open, 0, 1), a: S.open > 0 ? 1 : 0, flare: S.open * 1.3 - .9 }) };
  };

  /* ==== Lights ==== */
  /* A ring of light on the floor. It breathes, and blazes up with every spell. */
  const halo = (x, y, rx, ry, col) => ({ id: 'halo', z: 0, x, y, frames: 1, rim: 0, box: { x: -rx * 1.5, y: -ry * 1.5, w: rx * 3, h: ry * 3 }, draw(c) { c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, rx * .3, 0, 0, rx * 1.45); g.addColorStop(0, alpha(col, .12)); g.addColorStop(.42, alpha(col, .5)); g.addColorStop(.58, alpha(light(col, .6), .85)); g.addColorStop(.74, alpha(col, .5)); g.addColorStop(1, alpha(col, 0)); c.fillStyle = g; c.fillRect(-rx * 1.5, -rx * 1.5, rx * 3, rx * 3); }, move: S => ({ a: clamp(.24 + sin(S.t * 2.4) * .16 + S.kick * .8 + (S.beam || 0) * .5, 0, 1), sx: 1 + S.kick * .16, sy: 1 + S.kick * .16 }) });
  /* The light that the mages call: something turns in there that would like to get out */
  const swirl = (c, r, col, k) => { piece(c, oval(0, 0, r, r), col, { raw: true, ow: 4.4, s: 0, l: 0, in: g => { const q = g.createRadialGradient(-r * .2, -r * .25, 0, 0, 0, r * 1.05); q.addColorStop(0, '#ffffff'); q.addColorStop(.3, light(col, .55)); q.addColorStop(.68, col); q.addColorStop(1, dark(col, .5)); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); for (let i = 0; i < 3; i++) { const a = (k + i / 3) * TAU; let d = ''; for (let j = 0; j <= 8; j++) { const t = j / 8, z = a + t * 2.6, e = r * (1.02 - t * .84); d += (j ? 'L' : 'M') + cos(z) * e + ' ' + sin(z) * e; } line(g, d, i ? alpha(dark(col, .45), .75) : 'rgba(255,255,255,.8)', r * (i ? .2 : .13), 'round', true); } } }); dot(c, -r * .36, -r * .42, r * .17, '#ffffff'); };
  const orb = (x, y, r, col, z = 2) => ({ id: 'orb', z, x, y, frames: 12, glow: [col, r * 3.6, 0], box: { x: -r - 8, y: -r - 8, w: r * 2 + 16, h: r * 2 + 16 }, draw: (c, k) => swirl(c, r, col, k), move: S => ({ k: S.t * .8, y: sin(S.t * 2.1) * 4 - S.kick * 6, sx: 1 + S.kick * .45 - (1 - S.load) * .2 + (S.beam || 0) * .2, sy: 1 + S.kick * .45 - (1 - S.load) * .2 + (S.beam || 0) * .2, flare: S.kick + (S.beam || 0) * .6 + sin(S.t * 5) * .1 }) });
  /* What circles around a point: half of the way it is behind it */
  const circling = (id, i, n, x, y, rx, ry, box, draw, o = {}) => ({ id, x, y, z: 2, frames: o.frames || 1, orbit: true, box, draw, key: o.key, glow: o.glow, rim: o.rim, move: S => { const a = S.t * (o.v || 1.3) + i / n * TAU + S.kick * .8, d = .88 + sin(a) * .14, f = 1 + S.kick * .22; return { k: S.t, x: cos(a) * rx * f, y: sin(a) * ry * f + sin(S.t * 3 + i * 2) * 1.6, r: o.turn ? S.t * o.turn + i : sin(a) * .14, behind: sin(a) < 0, sx: d, sy: d }; } });
  const shard = (i, n, x, y, rx, ry, col, s) => circling('sh' + i, i, n, x, y, rx, ry, { x: -13 * s, y: -22 * s, w: 26 * s, h: 42 * s }, c => gem(c, 0, 13 * s, s, col), { key: 'sh', glow: [col, 17 * s, 0] });
  const star = (i, n, x, y, rx, ry, col, s) => circling('st' + i, i, n, x, y, rx, ry, { x: -18 * s, y: -18 * s, w: 36 * s, h: 36 * s }, c => { c.scale(s * 1.5, s * 1.5); line(c, STAR, INK, 4); fill(c, STAR, col, true); dot(c, -1.6, -1.8, 1.2, '#fff6d8'); }, { key: 'st', turn: 2.2, glow: [col, 15 * s, 0] });
  /* Lightning between two points; other at every moment */
  const arc = (id, x0, y0, x1, y1, col, when, wild = 9) => { const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), n = Math.max(3, Math.round(L / 11)); return { id, z: 2, x: x0, y: y0, frames: 7, rim: 0, box: { x: Math.min(0, dx) - wild - 6, y: Math.min(0, dy) - wild - 6, w: Math.abs(dx) + wild * 2 + 12, h: Math.abs(dy) + wild * 2 + 12 }, draw(c, k) { const r = rng(Math.round(k * 7) * 13 + id.length * 5 + 3); let d = 'M0 0'; for (let i = 1; i < n; i++) { const t = i / n, q = (r() - .5) * 2 * wild; d += ` L${dx * t - dy / L * q} ${dy * t + dx / L * q}`; } d += ` L${dx} ${dy}`; line(c, d, alpha(col, .45), 7, 'round', true); line(c, d, col, 3.6, 'round', true); line(c, d, '#f6fcff', 1.5, 'round', true); }, move: S => ({ k: S.t * 2.3 + x0 * .01, a: when(S) ? 1 : 0 }) }; };

  /* ==== Archers ==== */
  /* The hawk: it looks for something to kill, and now and then it spreads its wings and says so. Several parts: body, head and wings, each moved on its own */
  const SEE = [1, 1, 1, 1, -1, -1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, -1, 1, 1], CRY = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, .6, 0, 0];
  const hawk = (x, y) => {
    const B = '#8a4f27', D = '#5b3219', L = '#f3dfb4', Y = '#ffbe2e', O = { raw: true }, gone = { a: 0 }, q = S => { const up = jerk(CRY, S.t, 3.4); return { up, see: jerk(SEE, S.t, 3.4), y: Math.max(0, sin(S.t * 1.7)) * -1.5 - up * 3, beat: up > .02 ? up * (.72 + sin(S.t * 1.7 * TAU) * .3) : 0, t: S.t }; };
    const part = (n, px, py, z, box, draw, move) => ({ id: 'hawk' + n, z, x: x + px, y: y + py, frames: 1, box: { x: box[0], y: box[1], w: box[2], h: box[3] }, draw, move: S => S.away > 0 ? gone : move(q(S)) });
    return [
      part('f', 7, -7, 1, [-6, -52, 42, 64], c => piece(c, 'M-2 -1 C7 -17 17 -25 29 -30 L24 -10 L27 -1 L17 3 L15 13 L3 17 Z', D, { ...O, dx: 2, dy: 2 }), p => p.beat ? { y: p.y, sy: p.beat, sx: .55 + p.up * .45 } : gone),
      part('b', 0, 0, 1, [-22, -26, 42, 64], c => { piece(c, 'M-5 9 L-16 31 L-9 29 L-4 33 L1 27 L5 10 Z', D, { ...O, dx: 1, dy: 1 }); line(c, 'M-3 14 L-4 21 M4 14 L5 21 M-9 21 l8 0 M1 21 l8 0', INK, 5); line(c, 'M-3 14 L-4 21 M4 14 L5 21 M-9 21 l8 0 M1 21 l8 0', Y, 2.4); piece(c, 'M-11 -4 C-12 -16 -3 -21 4 -20 C13 -19 15 -10 13 -2 C12 9 7 17 0 17 C-8 17 -11 7 -11 -4 Z', L, { ...O, dx: 3, dy: 3, in: g => { for (const [x, y] of [[4, -4], [0, 3], [7, 4], [3, 10]]) line(g, `M${x - 3} ${y - 1.4} l3 3.6 l3 -3.6`, B, 2.2); } }); }, p => ({ y: p.y, sy: 1 + sin(p.t * 2.2) * .016 })),
      part('c', 0, 0, 1, [-26, -18, 34, 50], c => piece(c, 'M-9 -10 C-19 0 -20 13 -14 25 L-9 19 L-7 24 L-2 15 C1 6 1 -5 -2 -11 Z', B, { ...O, dx: 2.6, dy: 2.6, in: g => line(g, 'M-14 4 Q-8 8 -2 3 M-15 12 Q-9 15 -4 10', dark(B, .4), 2.2) }), p => p.beat ? gone : { y: p.y, r: sin(p.t * 1.1) * .03 }),
      part('n', -4, -6, 1, [-40, -44, 46, 62], c => piece(c, 'M1 -4 C-8 -21 -18 -30 -33 -35 L-26 -15 L-31 -5 L-21 0 L-21 12 L-9 9 L-7 14 L1 11 Z', B, { ...O, dx: 2.6, dy: 2.6, in: g => line(g, 'M-4 1 L-24 -21 M-4 5 L-22 -6', dark(B, .4), 2.2) }), p => p.beat ? { y: p.y, sy: p.beat, sx: .55 + p.up * .45 } : gone),
      ...[0, 1].map(cry => part('h' + cry, 4, -17, 1, [-26, -17, 52, 32], g => { g.scale(1.16, 1.16); piece(g, 'M-12 6 C-14 -7 -4 -12 4 -10 C10 -9 13 -3 11 2 C4 4 -3 9 -12 6 Z', B, { ...O, dx: 2, dy: 2 }); piece(g, 'M-12 2 L-20 -4 L-13 -5 L-17 -11 L-7 -8 Z', BLUE, { ...O, ow: 3.4, dx: 1, dy: 1 }); if (cry) piece(g, 'M7 2 L14 9 L5 6 Z', dark(Y, .3), { ...O, ow: 2.8, dx: .8, dy: .8 }); piece(g, 'M8.4 -5 C17 -6 20 1 17 8 C15 4 12 2 7.6 2.4 Z', Y, { ...O, ow: 3, dx: 1, dy: 1 }); dot(g, 4.6, -1.8, 3, '#fff3c4'); dot(g, 5.4, -1.6, 1.7, INK); line(g, 'M-1 -7 L9 -3.6', INK, 2.6); }, p => p.up > .4 !== !!cry ? gone : { y: p.y, r: p.up * -.3 + sin(p.t * .9) * .04, flipBy: p.see, sx: Math.max(.3, Math.abs(p.see)), sy: 1 }))
    ];
  };
  /* a feather that comes down in no hurry */
  const feather = (i, x, y, p, L) => ({ id: 'fe' + i, key: 'fe', z: 2, x, y, frames: 1, rim: .8, box: { x: -9, y: -6, w: 18, h: 12 }, draw: c => { piece(c, 'M-7 1 C-4 -4 3 -4 7 -1 C4 3 -2 4 -7 1 Z', '#5aa2ff', { raw: true, ow: 2.4, dx: 1, dy: 1 }); line(c, 'M-8 1.4 L5 -.6', INK, 1); }, move: S => { const q = (S.t * .13 + p) % 1; return { x: sin(S.t * 1.9 + p * 9) * 15, y: q * L, r: sin(S.t * 1.9 + p * 9 + 1.2) * .8, a: q < .9 ? Math.min(1, q * 9) : 0 }; } });
  T.archer = {
    crew: (l, m, q) => { const p = (art, u, v) => { const [x, y] = q.at(u, v); return { art, x, y }; }; return m === 1 ? [p('hawkeye', .535, .292)] : m === 2 ? [p('volley', .27, .3), p('volley', .73, .3), p('volley', .5, .385)] : l === 1 ? [p('archer1', .5, .36)] : l === 2 ? [p('archer2', .345, .275), p('archer2', .655, .29)] : [p('archer3', .345, .245), p('archer3', .655, .26)]; },
    parts(l, m, q) {
      const p = q.at, flag = (id, u, v, L, col, left) => pennant(id, ...p(u, v), L, col, { raw: true, w: 30, h: 19, m: left ? -1 : 1, z: 0 });
      if (m === 1) return [hawk(...p(.13, .11)), ...[[.3, .5, .1], [.74, .52, .55], [.9, .4, .8]].map(([u, v, k], i) => feather(i, ...p(u, v), k, q.h * (1 - v))), lit('eye', ...p(.425, .635), 15, SUN, { v: 3, beat: .4, wake: 1 })];
      if (m === 2) return [...loose(q), flag('fl', .095, .2, 46, RED, true), flag('fr', .905, .2, 46, RED)];
      if (l === 1) return [...loose(q), flag('fl', .925, .17, 46, BLUE), raven('rv', ...p(.13, .11), .78, 1)];
      if (l === 2) return [...loose(q), flag('fl', .93, .13, 48, BLUE), raven('rv', ...p(.11, .09), .78, 1)];
      return [...loose(q), flag('fl', .1, .11, 50, BLUE, true), flag('fr', .9, .12, 50, BLUE)];
    }
  };

  /* ==== Swordsmen ==== */
  T.sword = {
    crew: () => [],
    parts(l, m, q) {
      const p = q.at, w = q.w, h = q.h, flag = (id, u, v, L, col, o = {}) => pennant(id, ...p(u, v), L, col, { raw: true, w: 32, h: 20, z: 2, ...o }), sign = g => at(g, 0, 0, 0, c => { line(c, STAR, INK, 3.4); fill(c, STAR, GOLD, true); }, .8);
      if (m === 1) return [doors(q, .385, .613, .708, .79, .972), ...loose(q), arms(q, .499, .59, .107 * w, .118 * h), flag('fl', .148, .012, 30, GOLD, { m: -1 }), flag('fr', .848, .012, 30, GOLD), lit('w1', ...p(.185, .385), 15), lit('w2', ...p(.815, .385), 15)];
      if (m === 2) return [doors(q, .393, .607, .7, .79, .935), ...loose(q), flag('fm', .5, .01, 34, RED, { w: 38, h: 23 }), lit('g1', ...p(.27, .8), 40, '#ff8a2a', { wake: 0 }), lit('g2', ...p(.73, .8), 40, '#ff8a2a', { wake: 0 })];
      if (l === 1) return [doors(q, .325, .675, .662, .79, .978), arms(q, .503, .492, .117 * w, .117 * w), flag('fm', .5, .015, 30, BLUE, { w: 34, h: 21 }), raven('rv', ...p(.24, .245), .78, 2)];
      if (l === 2) return [doors(q, .395, .632, .747, .84, .972), arms(q, .512, .578, .104 * w, .112 * h), flag('fl', .125, .075, 28, BLUE, { m: -1 }), flag('fm', .502, .012, 30, RED), lit('w1', ...p(.505, .385), 17), lit('w2', ...p(.9, .4), 13)];
      return [doors(q, .403, .597, .808, .88, .975), arms(q, .5, .69, .084 * w, .1 * h), flag('fl', .138, .012, 30, BLUE, { m: -1, sign }), flag('fr', .845, .012, 30, BLUE, { sign }), lit('w1', ...p(.22, .55), 14), lit('w2', ...p(.78, .55), 14), lit('w3', ...p(.15, .675), 14), lit('w4', ...p(.845, .675), 14)];
    }
  };

  /* ==== Magic ==== */
  T.magic = {
    crew: (l, m, q) => { const [x, y] = q.at(.5, [.4, .395, .385, .36, .365][m ? 2 + m : l - 1]); return [{ art: m === 1 ? 'starmage' : m === 2 ? 'stormmage' : 'mage', x, y }]; },
    parts(l, m, q) {
      const p = q.at, top = this.crew(l, m, q)[0].y - 92, gems = L => L.map(([u, v, r], i) => lit('c' + i, ...p(u, v), r, ARC, { z: 0, v: 2.4 + i * .3, beat: .3, wake: 1, charge: .5 })), signs = L => L.map(([u, v, r], i) => lit('s' + i, ...p(u, v), r || 15, CYAN, { z: 0, v: 1.7 + i * .4, beat: .5, wake: .8 }));
      if (m === 1) return [halo(...p(.5, .335), .2 * q.w, .1 * q.h, SUN), lit('sun', ...p(.505, .335), 34, SUN, { z: 0, v: 2, beat: .3, wake: 1 }), lit('m1', ...p(.17, .2), 32, SUN, { z: 0, v: 1.6, beat: .3, wake: .8 }), lit('m2', ...p(.83, .2), 32, SUN, { z: 0, v: 1.9, beat: .3, wake: .8 }), orb(0, top, 15, '#ffb52a'), ...[0, 1, 2, 3, 4].map(i => star(i, 5, 0, top + 2, 42, 12, SUN, .86)), ...[[.225, .595], [.335, .665], [.51, .66], [.755, .6], [.665, .785], [.74, .825]].map(([u, v], i) => lit('s' + i, ...p(u, v), 12, SUN, { z: 0, v: 1.3 + i * .37, beat: .6, wake: .6 }))];
      if (m === 2) { const R = [[.088, .115], [.848, .07], [.917, .155]].map(z => p(...z)), O = [0, top], busy = (k, v) => S => S.kick > .08 || S.load > .8 && sin(S.t * v + k * 2) > .2; return [halo(...p(.5, .36), .24 * q.w, .1 * q.h, BOLT), lit('sign', ...p(.5, .36), 36, BOLT, { z: 0, v: 5, beat: .3, wake: 1 }), ...R.map(([x, y], i) => lit('r' + i, x, y, 24, BOLT, { v: 6 + i, beat: .3, wake: 1, charge: .6 })), orb(0, top, 15, '#3aa4ff'), ...R.map(([x, y], i) => arc('a' + i, x, y, O[0] + Math.sign(x) * 13, O[1], BOLT, busy(i, 3.1 + i), 8)), arc('b', ...R[1], ...R[2], BOLT, S => sin(S.t * 2.7) > .3, 5)]; }
      if (l === 1) return [halo(...p(.49, .365), .2 * q.w, .1 * q.h, CYAN), ...gems([[.1, .24, 24], [.29, .13, 24], [.73, .14, 24], [.9, .25, 24]]), ...signs([[.155, .67], [.795, .68]]), orb(0, top, 12, ARC), ...[0, 1].map(i => shard(i, 2, 0, top + 2, 27, 8, ARC, .5))];
      if (l === 2) return [halo(...p(.49, .365), .23 * q.w, .105 * q.h, CYAN), ...gems([[.11, .2, 26], [.475, .1, 24], [.89, .22, 26]]), ...signs([[.27, .735, 18], [.49, .655], [.67, .765, 18]]), orb(0, top, 13.6, ARC), ...[0, 1, 2].map(i => shard(i, 3, 0, top + 2, 31, 9, ARC, .56))];
      const L = p(.185, .012), R = p(.84, .02); return [halo(...p(.495, .355), .235 * q.w, .1 * q.h, CYAN), ...gems([[.13, .15, 34], [.87, .16, 34], [.5, .17, 16]]), ...signs([[.245, .605], [.485, .655, 17], [.75, .605], [.245, .79], [.715, .81]]), orb(0, top, 15.4, ARC), ...[0, 1, 2].map(i => shard(i, 3, 0, top + 2, 35, 10, ARC, .6)), arc('al', ...L, -14, top, '#c77bff', S => S.kick > .08 || S.load > .85 && sin(S.t * 3.3) > .1, 7), arc('ar', ...R, 14, top, '#c77bff', S => S.kick > .08 || S.load > .85 && sin(S.t * 2.9 + 2) > .1, 7)];
    }
  };

  /* ==== Gunpowder ==== */
  /* The hole in the middle of the platform: its centre, half its width and height, as parts of the picture */
  const PIT = { powder10: [.5, .415, .115, .115], powder20: [.5, .41, .115, .105], powder30: [.5, .39, .125, .105], powder32: [.5, .37, .15, .12] };
  /* The barrel is a picture of its own: [name, width, where it turns (as parts of the picture), how far it leans there, from that point to its mouth, how deep it stands in the pit].
     It follows its target and jumps back with every shot. */
  const GUN = { powder10: ['gun1', 68, .11, .87, .73, 58, 13], powder20: ['gun2', 74, .11, .87, .73, 63, 13], powder30: ['gun3', 94, .12, .86, .96, 84, 14], powder32: ['mortar5', 94, .42, .6, .89, 52, -2] };
  const pit = q => q.at(PIT[q.n][0], PIT[q.n][1]);
  const gun = q => { const [n, w, pu, pv, way, , deep] = GUN[q.n], [pw, ph] = P.size(n), h = w * ph / pw, [x, y] = pit(q), R = Math.hypot(w, h) * .9; return { id: 'gun', z: 0, x, y: y + deep, frames: 1, box: { x: -R * .66, y: -R * 1.16, w: R * 1.32, h: R * 1.66 }, draw: c => { c.rotate(-way); P.put(c, n, -pu * w, -pv * h, w); }, move: S => { const r = lean(S.aim ?? .5), k = S.kick > .5 ? (1 - S.kick) * 2 : S.kick * 2; return { r, flipBy: S.face, x: -sin(r) * k * 11 * S.face, y: cos(r) * k * 11, sx: 1 + k * .2, sy: 1 - k * .2 }; } }; };
  /* Where the barrel turns and how long it is, in board pixels; js/sim/towers.js has the same numbers, and tests/edges.js compares them */
  LS.towerGun = (l, m) => { const q = look('powder', l, m), g = GUN[q.n]; if (!g) return null; const [x, y] = pit(q); return [x, -y - g[6], g[5]].map(v => Math.round(v * LS.TU)); };
  /* the near half of the pit, in front of the barrel */
  const lip = (c, q, u, v, ru, rv) => { const [x, y] = q.at(u, v), rx = ru * q.w, ry = rv * q.h, d = `M${x - rx} ${y} A${rx} ${ry} 0 0 0 ${x + rx} ${y} L${x + rx * 1.9} ${y} L${x + rx * 1.9} ${y + ry * 2.6} L${x - rx * 1.9} ${y + ry * 2.6} L${x - rx * 1.9} ${y} Z`; c.save(); c.clip(A.P(d)); P.put(c, q.n, -q.w / 2, q.low - q.h, q.w); c.restore(); };
  T.powder = {
    /* The gunner stands beside the barrel. When it swings over he hops to the other side. */
    crew: (l, m, q) => { const [x, y] = q.at(m === 1 ? .27 : .76, [.66, .62, .62, .64, .68][m ? 2 + m : l - 1]); return [{ art: m === 1 ? 'rocketeer' : m === 2 ? 'pyro' : 'gunner', x, y, over: true, hop: m !== 1 }]; },
    front(c, l, m, q) { if (PIT[q.n]) lip(c, q, ...PIT[q.n]); },
    parts(l, m, q) {
      const p = q.at, flag = (id, u, v, L, col, left) => pennant(id, ...p(u, v), L, col, { raw: true, w: 30, h: 19, m: left ? -1 : 1, z: 0 });
      if (m === 1) return [...[[.38, .075], [.53, .1], [.465, .165], [.665, .195], [.59, .265]].map(([u, v], i) => { const [x, y] = p(u, v); return { id: 'rk' + i, key: 'rk', z: 0, x, y, frames: 1, box: { x: -17, y: -62, w: 34, h: 66 }, draw: c => P.put(c, 'rocket', -14, -56, 28), move: S => { const n = clamp((S.load - .35 - i * .11) / .1, 0, 1); return { y: (1 - n) * 20 + 6 + sin(S.t * 21 + i * 2) * (S.load > .94 ? .6 : 0), a: n > .02 ? 1 : 0, sy: .4 + n * .6, r: .06 + sin(S.t * 2 + i) * .02 }; } }; }), flag('fl', .1, .3, 52, RED, true), flag('fr', .93, .36, 52, RED)];
      if (m === 2) return [...loose(q).map(z => ({ ...z, glow: ['#ff8a2a', 46, -10] })), gun(q), ...[[.16, .36], [.31, .62], [.46, .8], [.62, .7], [.76, .5], [.72, .16], [.35, .1]].map(([u, v], i) => lit('m' + i, ...p(u, v), 24, '#ff7a1a', { v: 1.6 + i * .3, beat: .4, wake: 1 })), smoke(...p(.5, .1), '#4a4442', .35)];
      if (l === 1) return [flag('fl', .1, .3, 50, BLUE, true), gun(q)];
      if (l === 2) return [flag('fl', .07, .3, 52, BLUE, true), flag('fr', .93, .36, 48, BLUE), gun(q)];
      return [flag('fl', .1, .26, 54, RED, true), flag('fr', .9, .26, 54, RED), gun(q), lit('f1', ...p(.165, .77), 26, HOT, { v: 7, wake: 1 }), smoke(...p(.9, .2), '#8f8984', .5)];
    }
  };

  /* ==== Alchemist ==== */
  /* Bubbles in a liquid: they rise, grow and burst at its surface. rx, h: half the width and the depth of what can be seen of it */
  const bubbles = (id, x, y, rx, h, col, n = 7) => ({ id, z: 0, x, y, frames: 20, rim: 0, glow: [col, rx * 2, 0], box: { x: -rx - 7, y: -h - 16, w: rx * 2 + 14, h: h + 24 }, draw(c, k) { for (let i = 0; i < n; i++) { const t = (k * (1 + i % 2) + i / n) % 1, bx = sin(i * 2.6 + 1) * rx * .74, by = -t * (h + 7), r = (2.2 + i % 3 * 1.3) * Math.min(1, t * 3); if (t > .9) { for (const s of [-1, 1]) line(c, `M${bx + s * r} ${by} l${s * 3} ${-3}`, light(col, .6), 1.8, 'round', true); continue; } const b = bx + sin(t * 8 + i) * 2; dot(c, b, by, r + 1.5, dark(col, .55)); dot(c, b, by, r, light(col, .22)); dot(c, b - r * .3, by - r * .35, r * .38, '#ffffff'); } }, move: S => ({ k: S.t * .5 + x * .01, sy: 1 + S.kick * .5, sx: 1 + S.kick * .1, flare: S.kick * .8 + sin(S.t * 4.4) * .1 }) });
  /* slime that lets go and falls */
  const drip = (i, x, y, L, col, p) => ({ id: 'dr' + i, key: 'dr', z: 1, x, y, frames: 1, rim: 0, box: { x: -6, y: -11, w: 12, h: 18 }, draw: c => piece(c, 'M0 -9 C2 -4 4.4 -1 4.4 2 A4.4 4.4 0 0 1 -4.4 2 C-4.4 -1 -2 -4 0 -9 Z', col, { raw: true, ow: 3, dx: 1.4, dy: 1 }), move: S => { const q = (S.t * .42 + p) % 1, hang = .55, f = q < hang ? 0 : (q - hang) / (1 - hang); return { y: f * f * L, sx: q < hang ? .4 + q : 1, sy: q < hang ? .4 + q * 1.1 : 1.12, a: f < .98 ? 1 : 0 }; } });
  const fly = (i, x, y) => ({ id: 'fly' + i, key: 'fly', z: 2, x, y, frames: 2, rim: 0, box: { x: -6, y: -6, w: 12, h: 12 }, draw(c, k) { for (const s of [-1, 1]) fill(c, oval(s * 2.8, -1.6 - (k ? 1.6 : 0), 2.6, 1.5, s * .5), 'rgba(235,240,230,.85)'); dot(c, 0, 0, 2.3, INK); }, move: S => ({ k: S.t * 12, x: sin(S.t * (1.9 + i * .4) + i * 2) * 30, y: cos(S.t * (2.7 + i * .3) + i) * 13 }) });
  T.alch = {
    crew: (l, m, q) => { const [x, y] = q.at(...[[.69, .44], [.69, .38], [.69, .3], [.7, .255], [.69, .42]][m ? 2 + m : l - 1]); return [{ art: m === 1 ? 'plaguer' : m === 2 ? 'brewer' : 'alchemist', x, y }]; },
    parts(l, m, q) {
      const p = q.at, w = q.w, h = q.h, win = (i, u, v, r, col) => lit('w' + i, ...p(u, v), r, col, { v: 2.6 + i, beat: .25, wake: .6 });
      if (m === 1) return [bubbles('v1', ...p(.31, .175), .15 * w, 9, SLIME, 8), drip(1, ...p(.145, .6), h * .36, '#a8e02a', 0), drip(2, ...p(.085, .56), h * .38, '#a8e02a', .4), drip(3, ...p(.39, .5), h * .44, '#a8e02a', .7), drip(4, ...p(.47, .31), h * .07, '#a8e02a', .2), smoke(...p(.3, .06), '#8fb04a', .3), lit('sk', ...p(.45, .82), 17, SLIME, { v: 2, beat: .5, wake: 1 }), ...[0, 1, 2, 3].map(i => fly(i, ...p(.3, .02)))];
      if (m === 2) return [bubbles('g1', ...p(.235, .33), .13 * w, h * .16, AMBER, 9), lit('g', ...p(.24, .25), 46, AMBER, { z: 0, v: 2.2, beat: .25, wake: 1 }), smoke(...p(.22, 0), '#e8b878', .5), drip(1, ...p(.3, .68), h * .24, AMBER, 0), pennant('fl', ...p(.96, .2), 46, GOLD, { raw: true, w: 28, h: 18, z: 0 })];
      if (l === 1) return [...loose(q), bubbles('v1', ...p(.27, .235), .115 * w, 7, SLIME), lit('g', ...p(.28, .2), 34, SLIME, { z: 0, v: 2.2, beat: .25, wake: 1 }), smoke(...p(.3, .02), '#9cc04a', .6)];
      if (l === 2) return [bubbles('g1', ...p(.27, .36), .1 * w, h * .13, SLIME), lit('g', ...p(.27, .28), 38, SLIME, { z: 0, v: 2.2, beat: .25, wake: 1 }), smoke(...p(.25, .01), '#9cc04a', .45), pennant('fl', ...p(.95, .2), 44, '#6a9a1e', { raw: true, w: 28, h: 18, z: 0 })];
      return [bubbles('g1', ...p(.225, .275), .11 * w, h * .11, SLIME, 8), lit('g', ...p(.22, .21), 40, SLIME, { z: 0, v: 2.2, beat: .25, wake: 1 }), win(1, .265, .52, 24, SLIME), win(2, .71, .52, 24, SLIME), smoke(...p(.21, 0), '#9cc04a', .4), pennant('fl', ...p(.95, .16), 46, '#6a9a1e', { raw: true, w: 30, h: 19, z: 0 })];
    }
  };

  /* ==== A place to build, and a building site ==== */
  T.plot = { box: { x: -62, y: -50, w: 124, h: 90 }, base: c => P.put(c, 'plot', -59, -45, 118, 76), parts: () => [] };
  T.site = {
    crew: () => [],
    parts: (l, m, q) => [{ id: 'hoist', z: 1, x: q.at(.79, .06)[0], y: q.at(.79, -.1)[1], frames: 1, box: { x: -16, y: -5, w: 32, h: 64 }, draw: c => { G.chain(c, 0, 0, 0, 32, 6, '#6a727c'); line(c, 'M0 28 L-9 38 M0 28 L9 38', INK, 3.4); slab(c, -12, 37, 24, 17, '#b9bec8', 1, { raw: true, dx: 3, dy: 3 }); }, move: S => ({ r: sin(S.t * 3.2) * .14, y: -Math.abs(sin(S.t * 2.1)) * 12 }) }, { id: 'hammer', z: 2, x: q.at(.36, .42)[0], y: q.at(.36, .42)[1], frames: 1, box: { x: -12, y: -38, w: 34, h: 46 }, draw: c => { rod(c, 0, 3, 0, -24, '#a86a2c', 4.4, { raw: true }); slab(c, -7, -34, 22, 12, '#9aa4b0', 1, { raw: true, dx: 2, dy: 2 }); }, move: S => { const k = (S.t * 2.6) % 1; return { r: k < .6 ? -.2 - sin(k / .6 * PI * .5) * .9 : -1.1 + (k - .6) / .4 * 2.1 }; } }, pennant('fs', ...q.at(.065, .25), 40, RED, { raw: true, w: 26, h: 16, m: -1, z: 1 })]
  };

  /* Draw one tower. api.still(key, box, unit, draw, rim) gives a cached sprite, api.frame(art, anim, i) a crew frame,
     api.turning(key, n, i, box, unit, draw, rim, line), if there is one, gives picture i of n (still() does it as well), api.put(sprite, x, y, how) paints it at a board point; how: { r, sx, sy, a, flip }. S.hidden paints who is behind the wall, before the crew comes. */
  const keyOf = (type, l, m) => `T.${type}.${m ? 'm' + m : l}`, store = {}, partsOf = (type, l, m) => { const k = keyOf(type, l, m); return store[k] || (store[k] = T[type].parts(l, m, look(type, l, m)).flat()); }, crews = {}, crewOf = (type, l, m) => { const k = keyOf(type, l, m); return crews[k] || (crews[k] = T[type].crew(l, m, look(type, l, m))); };
  const room = q => ({ x: -q.w / 2 - 3, y: q.low - q.h - 3, w: q.w + 6, h: q.h + 6 }), base = q => c => P.put(c, q.n, -q.w / 2, q.low - q.h, q.w), RIM = .8;
  LS.towerCrew = crewOf;
  /* Every sprite one tower needs, as [key, box, draw, rim, fine], so that they can be made before they are needed. fine: one that lies between two others of a movement; it can wait. */
  LS.towerSprites = function (type, l, m) {
    const D = T[type], q = look(type, l, m), key = keyOf(type, l, m), out = [[key + '.b', room(q), base(q), RIM]], had = new Set(); if (D.front) out.push([key + '.f', room(q), c => D.front(c, l, m, q), 0]);
    for (const p of partsOf(type, l, m)) if (!p.smoke && !p.lit && !had.has(p.key || p.id)) { had.add(p.key || p.id); for (let i = 0, n = many(p), step = p.still ? 1 : Math.ceil(n / 7); i < n; i++) out.push([`${key}.${p.key || p.id}.${n}.${i}`, p.box, c => p.draw(c, p.still ? i / (n - 1) : i / n), p.rim, i % step > 0]); } return out;
  };
  LS.towerDraw = function (api, U, x, y, type, l, m, S) {
    const D = T[type], q = look(type, l, m), key = keyOf(type, l, m), g = api.g, parts = partsOf(type, l, m);
    const part = p => {
      if (p.smoke) { if (api.smoke) api.smoke(p, x + p.x * U, y + p.y * U, S); return; } const q = p.move(S); if (q.a === 0) return; const px = x + (p.x + (q.x || 0)) * U, py = y + (p.y + (q.y || 0)) * U;
      if (p.glow && api.glow) api.glow(px, py + (p.glow[2] || 0) * U, p.glow[1] * U * (1 + (q.flare || 0) * .9), p.glow[0], clamp((p.lit ? .4 : .5) + (q.flare || 0) * .5, 0, 1)); if (p.lit) return;
      const n = many(p), k = q.k === undefined ? 0 : p.still ? q.k : q.k - Math.floor(q.k), i = p.still ? Math.round(k * (n - 1)) : n > 1 ? Math.floor(k * n) % n : 0, name = `${key}.${p.key || p.id}`, paint = c => p.draw(c, p.still ? i / (n - 1) : i / n), s = api.turning ? api.turning(name, n, i, p.box, U, paint, p.rim, p.still) : api.still(`${name}.${n}.${i}`, p.box, U, paint, p.rim); api.put(s, px, py, { r: q.r, sx: q.sx, sy: q.sy, a: q.a, flip: q.flipBy < 0 });
    };
    const crew = crewOf(type, l, m), man = (w, i) => { const a = S.crew ? S.crew(w, i, crew.length) : { anim: 'idle', i: 0 }, s = api.frame(w.art, a.anim, a.i, a), way = S.turn || S.face, side = way < 0 ? -1 : 1, hop = w.hop ? -way : 1, up = w.hop ? (1 - way * way) * -26 : 0; if (s) api.put(s, x + (w.x * hop + (a.x || 0) * side) * U, y + (w.y + (a.y || 0) + up) * U, { flip: side < 0, r: a.r, sx: (a.sx || 1) * (w.hop ? 1 : Math.abs(way)), sy: a.sy, sk: a.sk }); };
    g.fillStyle = 'rgba(22,16,30,.3)'; g.beginPath(); g.ellipse(x + 8 * U, y + (q.low - q.foot * .46) * U, (q.foot + 9) * U, (q.foot * .5 + 5) * U, 0, 0, TAU); g.fill();
    const back = [], mid = [], top = []; for (const p of parts) { const behind = p.orbit && p.move(S).behind; (p.z === 0 || behind ? back : p.z === 1 ? mid : top).push(p); }
    api.put(api.still(key + '.b', room(q), U, base(q), RIM), x, y, {}); if (S.hidden) S.hidden(); for (const p of back) part(p); crew.forEach((w, i) => { if (!w.over) man(w, i); });
    if (D.front) api.put(api.still(key + '.f', room(q), U, c => D.front(c, l, m, q), 0), x, y, {}); for (const p of mid) part(p); crew.forEach((w, i) => { if (w.over) man(w, i); }); for (const p of top) part(p);
  };
})();
