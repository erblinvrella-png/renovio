/* The skeleton every figure hangs on: key poses for each movement, and three kinds of body (person, beast, flyer).
   Drawing space: feet at (0,0), a grown man is about 90 units tall, everybody faces right.
   Arm angles: 0 hangs down, a quarter turn points forward, half a turn points up. The third number is where the held thing points. */
(function () {
  'use strict';
  const { TAU, clamp, lerp, ease } = LS.util, A = LS.paint, { INK, piece, fill, line, disc, dot, tube, oval, dark, light } = A;
  const FRAMES = { idle: 12, walk: 16, attack: 18, special: 20, own: 18, fidget: 18, hurt: 1 };
  const seg = (k, a, b) => clamp((k - a) / (b - a), 0, 1), sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const E = { io: ease.inOut, o: ease.out, i: t => t * t, l: t => t, b: ease.back };
  const REST = { y: 0, sx: 1, sy: 1, lean: 0, tilt: 0, an: [.3, .75, 2.5], af: [.1, .7, 2.3], fn: [0, 0, 0], ff: [0, 0, 0], jump: 0, fx: 0, draw: 0, aim: 0, open: 0, gone: 0, up: 0, lag: 0 };
  const mix = (a, b, t) => typeof a === 'number' ? a + (b - a) * t : a.map((v, i) => v + (b[i] - v) * t);
  function play(keys, k, rest) {
    let i = 0; while (i < keys.length - 2 && k > keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1], t = E[b[2] || 'io'](seg(k, a[0], b[0])), p = {};
    for (const n in rest) p[n] = mix(a[1][n] ?? rest[n], b[1][n] ?? rest[n], t); return p;
  }

  /* ---- Movements: [time, pose, how it gets there] ---- */
  const back = { fn: [-3, 0, 0], ff: [5, -2, -.2] }, lunge = { fn: [-9, 0, .4], ff: [11, 0, 0] };
  const swing = n => [[0, {}], [.24, { [n]: [2.5, .9, 4.15], lean: -.2, y: -2.5, sy: 1.05, sx: .97, tilt: -.05, open: .5, ...back }, 'o'], [.35, { [n]: [2.65, 1, 4.5], lean: -.25, y: -3, sy: 1.07, sx: .95, tilt: -.08, open: .8, ...back }, 'l'],
    [.46, { [n]: [1.25, .1, 1.05], lean: .26, y: 2.5, sy: .92, sx: 1.06, tilt: .1, open: 1, fx: 1, ...lunge }, 'i'], [.6, { [n]: [.75, .15, .5], lean: .3, y: 3, sy: .91, sx: 1.07, tilt: .1, open: .5, ...lunge }, 'o'], [1, {}]];
  const thrust = n => [[0, {}], [.28, { [n]: [-.9, 2, 1.5], lean: -.18, y: -1, sy: 1.03, sx: .98, ...back }, 'o'], [.36, { [n]: [-1, 2.1, 1.5], lean: -.2, y: -1, ...back }, 'l'], [.46, { [n]: [1.35, .15, 1.52], lean: .26, y: 2, sy: .94, sx: 1.06, open: 1, fx: 1, ...lunge }, 'i'], [.6, { [n]: [1.2, .3, 1.5], lean: .24, y: 2, sy: .95, sx: 1.04, ...lunge }, 'o'], [1, {}]];
  const MOVES = {
    swing: swing('an'), swingF: swing('af'), thrust: thrust('an'), thrustF: thrust('af'),
    twin: [[0, {}], [.22, { an: [2.5, .9, 4.1], af: [2.2, .9, 3.9], lean: -.2, y: -3, sy: 1.06, sx: .96, open: .6, ...back }, 'o'], [.34, { an: [2.7, 1, 4.4], af: [2.4, .9, 4.2], lean: -.24, y: -3, sy: 1.07, sx: .95, open: .9, ...back }, 'l'], [.46, { an: [1.2, .1, .9], af: [1.5, .1, 1.4], lean: .28, y: 3, sy: .9, sx: 1.08, open: 1, fx: 1, ...lunge }, 'i'], [.62, { an: [.5, .1, .2], af: [.9, .1, .6], lean: .3, y: 3, sy: .92, sx: 1.05, ...lunge }, 'o'], [1, {}]],
    bow: [[0, {}], [.14, { aim: 1, lean: -.03 }, 'o'], [.42, { aim: 1, draw: 1, lean: -.08, sy: 1.02 }, 'o'], [.5, { aim: 1, draw: 1, lean: -.09, sy: 1.02 }], [.54, { aim: 1, draw: -.12, lean: .05, fx: 1, y: 1 }, 'l'], [.62, { aim: 1, draw: 0, lean: -.03 }], [.8, { aim: 1, draw: 0 }], [1, {}]],
    gun: [[0, {}], [.2, { aim: 1, lean: .06 }, 'o'], [.46, { aim: 1, lean: .1, y: 1 }], [.52, { aim: 1, lean: -.3, y: 1, fx: 1, sy: .94, sx: 1.05, tilt: -.1, fn: [-6, 0, 0] }, 'i'], [.7, { aim: 1, lean: -.08, fn: [-4, 0, 0] }, 'o'], [.84, { aim: 1, lean: .02 }], [1, {}]],
    cast: [[0, {}], [.28, { an: [2.5, .3, 3.1], af: [1.9, .6, 2], lean: -.12, y: -4, sy: 1.07, sx: .95, tilt: -.1, open: .4, fx: .35 }, 'o'], [.4, { an: [2.6, .3, 3.3], af: [2.1, .6, 2], lean: -.16, y: -5, sy: 1.08, sx: .94, tilt: -.12, open: .7, fx: .6 }, 'l'], [.5, { an: [1.5, .1, 2.2], af: [1.6, .1, 1.6], lean: .16, y: 1, sy: .96, sx: 1.04, open: 1, fx: 1, ff: [7, 0, 0] }, 'i'], [.66, { an: [1.35, .2, 2.3], af: [1.2, .3, 1.8], lean: .12, fx: .4, ff: [7, 0, 0] }, 'o'], [1, {}]],
    throw: [[0, {}], [.28, { an: [-1.6, -.5, 4.6], lean: -.26, y: -1, sy: 1.03, ...back }, 'o'], [.38, { an: [-2.1, -.6, 4.2], lean: -.3, y: -2, sy: 1.05, ...back }, 'l'], [.49, { an: [-3.9, -.3, 2], lean: .22, y: 2, sy: .94, sx: 1.05, open: 1, fx: 1, ...lunge }, 'i'], [.5, { an: [-4.1, -.3, 2], gone: 1, lean: .24, y: 2, ...lunge }, 'l'], [.64, { an: [-5.2, 0, 2], gone: 1, lean: .26, y: 2, ...lunge }, 'o'], [.9, { gone: 1, an: [-6, .7, 2.5] }], [1, { an: [-5.98, .75, 2.5] }]],
    slam: [[0, {}], [.3, { an: [2.9, .3, 3.6], af: [2.9, .3, 3.6], lean: -.22, y: -5, sy: 1.1, sx: .93, tilt: -.1, open: .7, ...back }, 'o'], [.38, { an: [3, .35, 3.8], af: [3, .35, 3.8], lean: -.25, y: -5, sy: 1.11, sx: .92, open: .9, ...back }, 'l'], [.48, { an: [1, .1, .8], af: [1.1, .1, .8], lean: .34, y: 5, sy: .85, sx: 1.12, tilt: .1, open: 1, fx: 1, ...lunge }, 'i'], [.66, { an: [.9, .1, .7], af: [1, .1, .7], lean: .32, y: 4, sy: .89, sx: 1.09, ...lunge }, 'o'], [1, {}]],
    stomp: [[0, {}], [.22, { an: [-.5, .6, 2], af: [-.4, .6, 2], sy: .82, sx: 1.12, y: 5, lean: .1 }, 'o'], [.44, { an: [2.6, .3, 3.4], af: [2.7, .3, 3], jump: 26, sy: 1.12, sx: .92, open: 1, fn: [-2, -5, .5], ff: [2, -5, .5] }, 'o'], [.58, { an: [.9, .3, 1.4], af: [1.1, .3, 1.4], jump: 0, sy: .74, sx: 1.2, y: 8, open: 1, fx: 1 }, 'i'], [.72, { an: [.6, .4, 1.6], af: [.6, .4, 1.6], sy: .86, sx: 1.1, y: 5, open: .6 }, 'o'], [1, {}]],
    horn: [[0, {}], [.22, { an: [2.2, 1.1, 1.9], lean: -.1, sy: .96, y: 1 }, 'o'], [.4, { an: [2.3, 1.1, 1.8], lean: -.26, sy: 1.07, sx: .96, y: -3, fx: 1, tilt: -.2 }], [.52, { an: [2.3, 1.1, 1.8], lean: -.2, sy: 1.03, y: -2, fx: 1, tilt: -.16 }], [.66, { an: [2.3, 1.1, 1.8], lean: -.27, sy: 1.08, sx: .95, y: -3, fx: 1, tilt: -.2 }], [.82, { an: [2.2, 1.1, 1.9], lean: -.1 }], [1, {}]],
    roar: [[0, {}], [.24, { sy: .88, sx: 1.08, y: 4, lean: .16, tilt: .2, an: [.7, 1, 2], af: [.7, 1, 2] }, 'o'], [.42, { sy: 1.1, sx: .97, y: -4, lean: -.24, tilt: -.3, open: 1, fx: 1, an: [2.1, .5, 3], af: [2.3, .4, 2.6] }, 'i'], [.52, { sy: 1.06, y: -3, lean: -.2, tilt: -.22, open: 1, fx: 1, an: [2, .6, 3.1], af: [2.2, .5, 2.7] }], [.64, { sy: 1.1, y: -4, lean: -.24, tilt: -.3, open: 1, fx: 1, an: [2.1, .5, 3], af: [2.3, .4, 2.6] }], [1, {}]],
    drum: [[0, {}], [.16, { an: [2.4, .4, 3.2], y: -2, sy: 1.04 }, 'o'], [.28, { an: [1.1, .2, 1.2], af: [2.3, .4, 3], y: 2, sy: .95, fx: 1, open: 1 }, 'i'], [.4, { an: [2.4, .4, 3.2], af: [1.1, .2, 1.2], y: 2, sy: .95, fx: 1, open: 1 }, 'i'], [.52, { an: [1.1, .2, 1.2], af: [2.3, .4, 3], y: 2, sy: .94, fx: 1, open: 1 }, 'i'], [.66, { an: [2.6, .3, 3.4], af: [2.6, .3, 3.2], y: -4, sy: 1.08, open: 1 }, 'o'], [.76, { an: [1, .2, 1.1], af: [1.1, .2, 1.2], y: 4, sy: .88, sx: 1.08, fx: 1, open: 1 }, 'i'], [1, {}]]
  };
  MOVES.rally = [[0, {}], [.2, { af: [.4, 1.6, 2], an: [.2, .9, 2], y: 3, sy: .91, sx: 1.05, lean: .12 }, 'o'], [.4, { af: [2.95, .12, 3.2], an: [1.2, .8, 2], y: -4, sy: 1.09, sx: .95, lean: -.14, tilt: -.16, open: 1, fx: 1 }, 'b'], [.62, { af: [2.85, .16, 3.05], an: [1.1, .8, 2], y: -2, sy: 1.05, sx: .97, lean: -.1, tilt: -.12, open: 1, fx: 1 }], [.76, { af: [3, .1, 3.25], an: [1.2, .8, 2], y: -4, sy: 1.08, lean: -.13, tilt: -.14, open: .8, fx: .7 }], [1, {}]];
  MOVES.skyshot = [[0, {}], [.18, { aim: 1, up: .9, lean: -.12 }, 'o'], [.44, { aim: 1, draw: 1, up: 1, lean: -.2, sy: 1.03 }, 'o'], [.54, { aim: 1, draw: 1, up: 1, lean: -.21, sy: 1.03 }], [.58, { aim: 1, draw: -.12, up: 1, lean: -.06, fx: 1, y: 1 }, 'l'], [.72, { aim: 1, up: .95, lean: -.12 }], [.86, { aim: 1, up: .6 }], [1, {}]];
  MOVES.pipe = [[0, {}], [.14, { an: [1.9, 1.35, 1.7], af: [1.5, 1.2, 1.7], lean: -.04 }, 'o'], [.3, { an: [2, 1.35, 1.8], af: [1.6, 1.2, 1.8], lean: -.16, y: -3, sy: 1.05, sx: .97, tilt: -.12, fx: .6 }], [.46, { an: [1.85, 1.35, 1.6], af: [1.45, 1.2, 1.6], lean: .1, y: 2, sy: .95, sx: 1.04, tilt: .1, fx: 1, ff: [6, -4, -.2] }], [.62, { an: [2, 1.35, 1.8], af: [1.6, 1.2, 1.8], lean: -.14, y: -3, sy: 1.05, tilt: -.1, fx: 1, fn: [-5, -4, .2] }], [.8, { an: [1.9, 1.35, 1.7], af: [1.5, 1.2, 1.7], fx: .5 }], [1, {}]];
  /* light the fuse, then duck with both hands on your ears */
  MOVES.fuse = [[0, {}], [.2, { an: [1.5, .2, 1.7], lean: .2, y: 1, tilt: .1 }, 'o'], [.3, { an: [1.55, .2, 1.6], lean: .24, y: 2, tilt: .12 }], [.44, { an: [2.75, 2.1, 5], af: [2.6, -2, 3], lean: -.16, y: 6, sy: .84, sx: 1.08, tilt: -.05, fx: 1 }, 'o'], [.72, { an: [2.7, 2.1, 5], af: [2.55, -2, 3], lean: -.1, y: 5, sy: .87, sx: 1.06, fx: .4 }], [1, {}]];
  MOVES.stir = [[0, {}], [.25, { an: [1.5, .5, .5], af: [1.2, .7, .5], lean: .16, y: 1 }], [.5, { an: [.9, .5, -.3], af: [.7, .7, -.3], lean: -.04, y: -1 }], [.75, { an: [1.4, .4, .4], af: [1.1, .7, .4], lean: .14, y: 1 }], [1, {}]];
  /* the same spell with the staff in the far hand, and a slam for figures that carry their club on the shoulder */
  MOVES.castF = MOVES.cast.map(([t, q, e]) => [t, { ...q, ...(q.an ? { an: [q.af[0] * .8, q.af[1], q.af[2]], af: [q.an[0] * .78, q.an[1] + .1, q.an[2] + (t === .5 || t === .66 ? .2 : -.1)] } : {}) }, e]);
  MOVES.claw = MOVES.swing;
  /* two blades, two cuts in one breath */
  MOVES.flurry = [[0, {}], [.14, { an: [-.7, 1.9, 1.4], af: [2.3, .9, 3.7], lean: -.16, y: -1, sy: 1.04, ...back }, 'o'], [.3, { an: [1.4, .1, 1.5], af: [2.5, .9, 4.1], lean: .24, y: 2, sy: .94, sx: 1.06, fx: .7, ...lunge }, 'i'], [.38, { an: [1.2, .4, 1.9], af: [2.6, 1, 4.4], lean: .14, y: 0, ...lunge }, 'l'], [.49, { an: [.2, 1.5, 2.4], af: [1.2, .1, .9], lean: .34, y: 3, sy: .9, sx: 1.08, open: 1, fx: 1, fn: [-13, 0, .5], ff: [15, 0, 0] }, 'i'], [.66, { an: [.2, 1.3, 2.4], af: [.7, .2, .5], lean: .3, y: 3, sy: .93, fn: [-12, 0, .4], ff: [14, 0, 0] }, 'o'], [1, {}]];
  /* round and round: the body turns by narrowing and widening */
  MOVES.whirl = [0, .08, .16, .24, .32, .4, .48, .56, .64, .72, .8].map((t, i) => [t, i ? { sx: cos((i - 1) / 9 * TAU * 2) * (i === 10 ? 1 : 1.04), an: [1.6, .1, 1.5], af: [1.5, .1, 1.7], y: 2, sy: .95, open: 1, fx: 1 } : {}, 'l']).concat([[1, {}]]);
  /* a look over the shoulder and a stretch, for whoever has waited a while */
  MOVES.fidget = [[0, {}], [.16, { tilt: -.14, lean: -.05, sy: 1.015 }], [.34, { tilt: -.12, lean: -.05, sy: 1.02 }], [.5, { tilt: .12, lean: .06, y: 1, sy: .985 }], [.66, { tilt: .06, lean: .04, y: 1.5, sy: .97, fn: [-2, -3, .15] }], [.82, { tilt: -.04, y: -1, sy: 1.03 }], [1, {}]];

  /* One foot of a walk: on the ground it slides back evenly, then it swings forward in an arc */
  function step(ph, reach, high) { ph -= Math.floor(ph); if (ph < .5) return [lerp(reach, -reach, ph * 2), 0, 0]; const t = ph * 2 - 1; return [lerp(-reach, reach, ease.inOut(t)), -high * sin(t * PI), lerp(.7, -.35, t)]; }

  /* anim: idle | walk | attack | special | hurt; k: 0..1; S: the figure */
  function pose(anim, k, S = {}) {
    const rest = { ...REST, ...(S.rest || {}) }, s = sin(k * TAU), c = cos(k * TAU); let p;
    if (anim === 'walk') {
      const st = S.stride || 13, hi = S.lift || 9, bo = S.bounce ?? 4, sw = S.swag ?? 1; p = { ...rest, fn: step(k, st, hi), ff: step(k + .5, st, hi) };
      const up = .5 - .5 * cos(2 * k * TAU); p.y = lerp(1.5, -bo, up); p.sy = 1 + (up - .5) * .07; p.sx = 1 - (up - .5) * .05; p.lean = rest.lean + .09 + s * .03 * sw; p.tilt = rest.tilt - sin(k * TAU * 2 - .8) * .045 * sw;
      const wn = S.armN ?? .3, wf = S.armF ?? .5; p.an = [rest.an[0] - c * wn * sw, rest.an[1], rest.an[2] - c * wn * .3 * sw]; p.af = [rest.af[0] + c * wf * sw, rest.af[1], rest.af[2] + c * wf * .3 * sw];
    } else if (anim === 'idle') {
      p = { ...rest, y: 0, sy: 1 + s * .022, sx: 1 - s * .014, tilt: rest.tilt + sin(k * TAU - 1) * .03, an: [rest.an[0] + s * .05, rest.an[1], rest.an[2] + s * .05], af: [rest.af[0] - s * .05, rest.af[1], rest.af[2] - s * .04] };
      p.blink = k > .78 && k < .9;
    } else if (anim === 'hurt') p = { ...rest, lean: -.42, tilt: -.3, y: 2, open: 1, an: [2.1, .4, 3.4], af: [2.4, .3, 1.9], fn: [5, -5, -.5], ff: [13, -9, -.7], ko: true };
    else { const m = MOVES[anim === 'special' ? S.special || 'roar' : anim === 'own' ? S.own || S.special || 'roar' : anim === 'fidget' ? 'fidget' : S.kind || 'swing'] || MOVES.swing; p = play(m, k, rest); if (k > 0) p.lag = clamp(play(m, Math.max(0, k - .09), rest).lean - p.lean, -.4, .4); }
    // cloth and hair arrive a moment after the body does: lag says how far behind they are
    p.anim = anim; p.k = k; p.s = s; p.c = c; p.sway = anim === 'walk' ? sin(k * TAU * 2 - 1.2) : s * .4 + (p.lag || 0) * 4.5; return p;
  }

  /* Angles that put the end of a two-part limb on a point */
  function ik(x, y, tx, ty, l1, l2, dir = 1) {
    const dx = tx - x, dy = ty - y, d = clamp(Math.hypot(dx, dy), .01, l1 + l2 - .01), a1 = Math.atan2(dx, dy) - dir * Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
    return [x + sin(a1) * l1, y + cos(a1) * l1];
  }
  /* A limb as one inked shape through its joint */
  function limb(c, x0, y0, xm, ym, x1, y1, w, col, o) { const d = new Path2D(); d.moveTo(x0, y0); d.lineTo(lerp(x0, xm, .55), lerp(y0, ym, .55)); d.quadraticCurveTo(xm, ym, lerp(xm, x1, .45), lerp(ym, y1, .45)); d.lineTo(x1, y1); tube(c, d, col, w, o); }
  const BOOT = 'M-5.6 -7 L4.4 -7 C5.4 -2.6 11.6 -3.4 12.4 2 L12.4 4.6 L-6 4.6 Z', PAW = 'M-4.6 -4 C0 -6.6 7.6 -4.4 9 .4 C9.6 2.6 9.2 4.4 8.6 4.4 L-4.4 4.4 C-6 2 -6 -2 -4.6 -4 Z';
  const hold = (c, x, y, ang, fn, s) => A.at(c, x, y, PI - ang, fn, s);

  /* ---- A person: goblin, knight, giant ----
     back / torso / front / face are painted in the upper body, item in the near hand, off in the far hand. */
  function person(S) {
    const hip = S.hip ?? 23, sh = S.sh ?? 47, sw = S.sw ?? 10, al = S.al || [12, 12], aw = S.aw ?? 9, lw = S.lw ?? 10, gap = S.gap ?? 7, hx = S.hx ?? 3, hh = S.hh ?? 66, hw = S.hw ?? 4.4, ll = S.ll || [hip * .56, hip * .54], hand = S.hand ?? 5.2;
    const upper = (c, p, fn) => { c.save(); c.translate(0, p.y - hip); c.rotate(p.lean); c.translate(0, hip); fn(c); c.restore(); };
    const arm = (a, x) => { const ex = x + sin(a[0]) * al[0], ey = -sh + cos(a[0]) * al[0]; return [x, -sh, ex, ey, ex + sin(a[0] + a[1]) * al[1], ey + cos(a[0] + a[1]) * al[1], a[2]]; };
    function joints(p) {
      const n = arm(p.an, -sw), f = arm(p.af, sw);
      if (S.kind === 'bow' && p.aim > 0) { const e = S.up || p.up, bx = sw + (al[0] + al[1]) * .96 * cos(e), by = -sh + 1 - (al[0] + al[1]) * sin(e); f[4] = lerp(f[4], bx, p.aim); f[5] = lerp(f[5], by, p.aim); f[6] = lerp(f[6], PI / 2 + e, p.aim); const tx = lerp(n[4], bx - 7 - p.draw * 19, p.aim), ty = lerp(n[5], by + (7 + p.draw * 19) * sin(e), p.aim); n[4] = tx; n[5] = ty; [n[2], n[3]] = ik(-sw, -sh, tx, ty, al[0], al[1], 1); [f[2], f[3]] = ik(sw, -sh, f[4], f[5], al[0], al[1], 1); }
      if (S.kind === 'gun') { const g = S.gun || {}, ax = g.x ?? 4, ay = -sh + (g.y ?? 7), e = g.up || 0; n[4] = lerp(n[4], ax, p.aim); n[5] = lerp(n[5], ay, p.aim); n[6] = lerp(n[6], PI / 2 + e, p.aim); [n[2], n[3]] = ik(-sw, -sh, n[4], n[5], al[0], al[1], 1); f[4] = n[4] + sin(n[6]) * (g.grip ?? 15); f[5] = n[5] + cos(n[6]) * (g.grip ?? 15); [f[2], f[3]] = ik(sw, -sh, f[4], f[5], al[0], al[1], 1); }
      if (S.two) { const r = S.two === true ? 12 : S.two; f[4] = n[4] + sin(n[6]) * r; f[5] = n[5] + cos(n[6]) * r; [f[2], f[3]] = ik(sw, -sh, f[4], f[5], al[0], al[1], 1); }
      return { n, f };
    }
    const leg = (c, p, ft, x, far) => { const tx = x + ft[0], ty = ft[1] - (far ? 1.6 : 0), hy = -hip + clamp(p.y, -6, 9) * .8, k = ik(x * hw / gap, hy, tx, ty - 5, ll[0], ll[1], -1), col = far ? dark(S.pants, .16) : S.pants, boot = far ? dark(S.boot, .14) : S.boot; limb(c, x * hw / gap, hy, k[0], k[1], tx, ty - 5, lw, col); if (S.shin) { const d = new Path2D(); d.moveTo(lerp(k[0], tx, .3), lerp(k[1], ty - 5, .3)); d.lineTo(tx, ty - 6); tube(c, d, far ? dark(S.shin, .16) : S.shin, lw + 1.4, { cap: 'butt', ow: 3.8 }); } if (S.knee) disc(c, k[0] + 1, k[1], lw * .5, lw * .48, far ? dark(S.knee, .16) : S.knee, { ow: 3, dx: 1.4, dy: 1.4, w: 1.2 }); A.at(c, tx, ty, ft[2], g => S.foot ? S.foot(g, boot, far) : piece(g, S.bare ? PAW : BOOT, boot, { dx: 2.2, dy: 1.6, w: 1.5 })); };
    const armD = (c, a, far) => { limb(c, a[0], a[1], a[2], a[3], a[4], a[5], aw, far ? dark(S.sleeve || S.skin, .14) : S.sleeve || S.skin); if (S.fore) { const x0 = lerp(a[2], a[4], .25), y0 = lerp(a[3], a[5], .25); const d = new Path2D(); d.moveTo(x0, y0); d.lineTo(lerp(a[2], a[4], .85), lerp(a[3], a[5], .85)); tube(c, d, far ? dark(S.fore, .14) : S.fore, aw + .8, { cap: 'butt' }); } };
    const fist = (c, a, far) => disc(c, a[4], a[5], hand, hand, far ? dark(S.glove || S.skin, .12) : S.glove || S.skin, { dx: 1.6, dy: 1.4, w: 1.2 });
    const body = (c, p, fn) => { c.save(); if (p.jump) c.translate(0, -p.jump); c.scale(p.sx, p.sy); fn(); c.restore(); };
    return {
      ...S, frames: FRAMES,
      draw(c, p) {
        const { n, f } = joints(p);
        body(c, p, () => {
          upper(c, p, g => { if (S.back) S.back(g, p); if (!S.offFront) { if (S.off && !S.offOver) hold(g, f[4], f[5], f[6], q => S.off(q, p)); armD(g, f, true); if (S.off && S.offOver) hold(g, f[4], f[5], f[6], q => S.off(q, p)); fist(g, f, true); } if (S.capF) { g.save(); g.translate(sw, -sh); S.capF(g, p); g.restore(); } });
          if (!S.seated) { leg(c, p, p.ff, gap, true); leg(c, p, p.fn, -gap, false); }
          upper(c, p, g => {
            S.torso(g, p); if (S.offFront) { armD(g, f, true); hold(g, f[4], f[5], f[6], q => S.off(q, p)); fist(g, f, true); }
            g.save(); g.translate(hx, -hh); g.rotate(p.tilt); S.face(g, p); g.restore(); if (S.front) S.front(g, p);
            const cap = () => { if (S.cap) { g.save(); g.translate(-sw, -sh); S.cap(g, p); g.restore(); } }; // a shoulder plate sits on top of the arm
            if (S.shield) { armD(g, n); cap(); if (p.gone > .5) fist(g, n); else { g.save(); g.translate(n[4], n[5]); S.shield(g, p); g.restore(); } }
            else { if (S.item && !S.itemOver) hold(g, n[4], n[5], n[6], q => S.item(q, p)); armD(g, n); cap(); if (S.item && S.itemOver) hold(g, n[4], n[5], n[6], q => S.item(q, p)); fist(g, n); }
          });
        });
      },
      /* the swoosh behind a blow, and anything that glows */
      over(c, p) {
        const { n, f } = joints(p);
        body(c, p, () => upper(c, p, g => {
          const blow = p.anim === 'attack' ? S.kind || 'swing' : p.anim === 'own' ? S.own : null, stab = blow === 'thrust' || blow === 'thrustF', col = S.smear || '#ffe9a0', core = S.core || '#fffdf2';
          if (S.sweep && blow && (blow.startsWith('swing') || blow === 'twin' || blow === 'claw' || blow === 'slam') && p.k > .36 && p.k < .64) for (const a of blow === 'twin' ? [n, f] : [blow === 'swingF' ? f : n]) {
            const R = S.sweep, q = p.k < .46 ? 1 : 1 - (p.k - .46) / .18, x = a[0], y = a[1], r1 = al[0] + al[1] + R, a1 = a[6] * .75 + .25, a0 = a1 + 2.1 * q;
            // three crescents, one inside the other: colour outside, white heat along the edge
            for (const [hue, op, thin, in_] of [[col, .5, .62, 1.05], [col, .75, .36, 1], [core, .95, .17, .97]]) { g.globalAlpha = op * q; g.fillStyle = hue; g.beginPath(); for (let i = 0; i <= 14; i++) { const u = lerp(a0, a1, i / 14); g.lineTo(x + sin(u) * r1 * in_, y + cos(u) * r1 * in_); } for (let i = 14; i >= 0; i--) { const t = i / 14, u = lerp(a0, a1, t), r = r1 * in_ - r1 * thin * sin(Math.min(1, t * 1.25) * PI * .5) * (t < 1 ? 1 : .8); g.lineTo(x + sin(u) * r, y + cos(u) * r); } g.fill(); } g.globalAlpha = 1;
          }
          if (S.sweep && p.k > .26 && p.k < .6 && (stab || blow === 'flurry')) { const a = blow === 'thrustF' || blow === 'flurry' && p.k > .4 ? f : n, q = blow === 'flurry' ? p.k < .4 ? 1 - Math.abs(p.k - .31) / .09 : 1 - Math.abs(p.k - .5) / .1 : p.k < .42 ? 0 : 1 - (p.k - .42) / .18; if (q > 0) { g.save(); g.translate(a[4], a[5]); g.rotate(PI - a[6]); for (const [hue, op, w] of [[col, .6, 9], [core, .95, 3.6]]) { g.globalAlpha = op * q; g.fillStyle = hue; g.beginPath(); g.moveTo(-w * q, -S.sweep * .35); g.quadraticCurveTo(0, -S.sweep * 1.1, 0, -S.sweep * 1.5); g.quadraticCurveTo(0, -S.sweep * 1.1, w * q, -S.sweep * .35); g.quadraticCurveTo(0, -S.sweep * .1, -w * q, -S.sweep * .35); g.fill(); } g.restore(); } }
          if (S.glow) S.glow(g, p, n, f);
        }));
      }
    };
  }

  /* ---- A beast on four legs. body, head and tail are painted by the caller ---- */
  function beastPose(anim, k, S) {
    const p = pose(anim, k, S), st = S.stride || 17, hi = S.lift || 9, u = k * TAU;
    if (anim === 'walk') { p.legs = [step(k, st, hi), step(k + (S.trot ? .5 : .12), st, hi), step(k + (S.trot ? .5 : .52), st, hi), step(k + (S.trot ? 0 : .64), st, hi)]; p.y = -(S.bounce ?? 5) * (.5 + .5 * sin(u + .6)); p.pitch = (S.trot ? .03 : .11) * sin(u - .3); p.sx = 1 + (S.trot ? .02 : .07) * sin(u + 1.2); p.sy = 1 - (S.trot ? .015 : .05) * sin(u + 1.2); p.lean = 0; p.tilt = -p.pitch * .8; p.tail = sin(u - .8) * .4; }
    else { p.legs = [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]]; p.pitch = 0; p.tail = sin(u) * .35; }
    if (anim === 'attack') { const w = play([[0, {}], [.3, { y: 5, lean: -.12, sx: .9, sy: .95, open: .4 }, 'o'], [.46, { y: -5, lean: .16, sx: 1.14, sy: .95, open: 1, fx: 1 }, 'i'], [.56, { y: -2, lean: .14, sx: 1.08, open: .1, fx: .6 }], [1, {}]], k, REST); Object.assign(p, w, { pitch: w.lean, tilt: -w.lean * .5, reach: w.fx * 13 - (k < .35 ? 6 * seg(k, 0, .3) : 0), lean: 0 }); p.legs = [[p.reach + 3 * w.fx, -6 * w.fx, 0], [p.reach + 8 * w.fx, -9 * w.fx, 0], [-6 * w.fx, 0, .3], [-9 * w.fx, 0, .3]]; }
    if (anim === 'hurt') { p.pitch = -.35; p.legs = [[8, -10, -.5], [12, -14, -.5], [5, -5, -.4], [9, -9, -.4]]; p.lean = 0; p.tail = .8; }
    if (anim === 'special') { p.pitch = p.lean * .8; p.lean = 0; }
    p.reach = p.reach || 0; return p;
  }
  function beast(S) {
    const h = S.hip ?? 26, L = S.len ?? 22, lw = S.lw ?? 8, ll = S.ll || [h * .55, h * .55], pads = S.pads || S.leg;
    const leg = (c, p, i, x, far) => { const f = p.legs[i], tx = x + f[0], ty = f[1] - (far ? 3 : 0), a = p.pitch || 0, hx = x * cos(a) * p.sx, hy = -h + p.y + x * sin(a) - (far ? 2 : 0), k = ik(hx, hy, tx, ty - 4, ll[0], ll[1], i < 2 ? 1 : -1), own = i < 2 && S.fleg || S.leg, col = far ? dark(own, .22) : own; limb(c, hx, hy, k[0], k[1], tx, ty - 4, lw, col); A.at(c, tx, ty, f[2], g => S.hoof ? S.hoof(g, far, i) : piece(g, S.paw || PAW, far ? dark(pads, .2) : pads, { dx: 1.8, dy: 1.4, w: 1.2 })); };
    return {
      ...S, frames: FRAMES, pose: (anim, k) => beastPose(anim, k, S),
      draw(c, p) {
        c.save(); if (p.jump) c.translate(0, -p.jump); leg(c, p, 1, L * .9, true); leg(c, p, 3, -L * .72, true);
        const mid = fn => { c.save(); c.translate(0, -h + p.y); c.rotate(p.pitch || 0); c.scale(p.sx, p.sy); c.translate(0, h); fn(c); c.restore(); };
        if (S.tailD) mid(g => { g.save(); g.translate(S.tailAt[0], S.tailAt[1]); g.rotate(p.tail || 0); S.tailD(g, p); g.restore(); });
        if (S.behind) mid(g => S.behind(g, p)); if (S.bodyFirst) { mid(g => S.body(g, p)); leg(c, p, 0, L, false); leg(c, p, 2, -L * .86, false); } else { leg(c, p, 2, -L * .86, false); leg(c, p, 0, L, false); mid(g => S.body(g, p)); }
        mid(g => { g.save(); g.translate(S.headAt[0] + p.reach * .5, S.headAt[1]); g.rotate(p.tilt); S.head(g, p); g.restore(); if (S.rider) S.rider(g, p); }); c.restore();
      },
      over(c, p) { if (S.glow) S.glow(c, p); }
    };
  }

  /* ---- Anything that flies: wings beat down fast and come up slowly, and the body answers ---- */
  function flyPose(anim, k, S) {
    const p = { ...REST, anim, k }, hurt = anim === 'hurt', u = k < .4 ? k / .4 * PI : PI + (k - .4) / .6 * PI; p.flap = hurt ? -.6 : cos(u); p.y = hurt ? 0 : -sin(u - .5) * (S.bob ?? 4); p.sy = 1 + sin(u) * .04; p.sx = 1 - sin(u) * .03; p.tilt = sin(u - .7) * .05; p.sway = sin(u - 1); p.ko = hurt; p.open = hurt ? 1 : .15; p.s = sin(k * TAU); p.c = cos(k * TAU); p.lean = 0;
    if (anim === 'attack' || anim === 'special') { const w = seg(k, .15, .45) * (1 - seg(k, .7, 1)); p.open = Math.max(.15, w); p.lean = lerp(0, anim === 'special' ? -.22 : .24, w); p.fx = seg(k, .4, .5) * (1 - seg(k, .7, .95)); } return p;
  }
  const flyer = S => ({ ...S, frames: { ...FRAMES, walk: 12, idle: 12 }, pose: (a, k) => flyPose(a, k, S), over(c, p) { if (S.glow) S.glow(c, p); } });

  /* ---- Faces ---- */
  /* Round cartoon eyes. o: x,y middle of the pair, gap, r size, col iris/sclera, look, brow angle, blink, ko */
  function eyes(c, o = {}) {
    const x = o.x ?? 6, y = o.y ?? 0, g = o.gap ?? 6.4, r = o.r ?? 4.2, white = o.white || '#fffdf2', far = o.far ?? .86, ry = r * (o.tall ?? 1.12), e = [[x - g, r, ry], [x + g, r * far, ry * .96]];
    for (const [ex, a, b] of e) {
      if (o.ko) { line(c, `M${ex - a * .8} ${y - b * .7} L${ex + a * .8} ${y + b * .7} M${ex + a * .8} ${y - b * .7} L${ex - a * .8} ${y + b * .7}`, INK, 2.3); continue; }
      if (o.blink) { line(c, `M${ex - a} ${y + 1} Q${ex} ${y + 3.4} ${ex + a} ${y + 1}`, INK, 2.2); continue; }
      piece(c, oval(ex, y, a, b), white, { ow: 2.6, s: .12, l: 0, dx: 1, dy: -1.4 }); const pr = r * (o.pupil ?? .5), lx = o.look ?? r * .3; c.fillStyle = o.iris || INK; c.beginPath(); c.ellipse(ex + lx, y + (o.lookY ?? .3), pr, pr * 1.2, 0, 0, TAU); c.fill(); dot(c, ex + lx - pr * .35, y - pr * .5, pr * .36, '#fff');
    }
    if (o.brow !== undefined && !o.ko) { const b = o.brow, w = o.browW ?? 2.8, col = o.browCol || INK; line(c, `M${x - g - r * 1.25} ${y - ry * 1.15 - b * .7} L${x - g + r * 1.05} ${y - ry * 1.05 + b}`, col, w); line(c, `M${x + g - r * .95} ${y - ry * 1.05 + b} L${x + g + r * 1.15} ${y - ry * 1.15 - b * .6}`, col, w); }
  }
  /* Simple human face: x to the right of the middle because everyone looks right */
  function face(c, p, o = {}) {
    const y = o.y ?? 1, skin = o.skin || '#f3bf8f', dot2 = (ex, r) => { if (p.ko) line(c, `M${ex - 2.6} ${y - 2.6} L${ex + 2.6} ${y + 2.6} M${ex + 2.6} ${y - 2.6} L${ex - 2.6} ${y + 2.6}`, INK, 2.2); else if (p.blink || o.shut) line(c, `M${ex - r - .6} ${y + .8} Q${ex} ${y + 3} ${ex + r + .6} ${y + .8}`, INK, 2.1); else { c.fillStyle = INK; c.beginPath(); c.ellipse(ex, y, r, r * 1.5, 0, 0, TAU); c.fill(); dot(c, ex + .7, y - r * .7, r * .38, '#fff'); } };
    if (o.cheek !== 0) { c.fillStyle = 'rgba(224,84,60,.32)'; c.beginPath(); c.ellipse(-2.6, y + 7, 3.8, 2.6, 0, 0, TAU); c.ellipse(14.4, y + 6.6, 2.4, 2.4, 0, 0, TAU); c.fill(); }
    dot2(1.6, o.eye ?? 2.6); dot2(11.6, (o.eye ?? 2.6) * .9);
    if (o.brow !== null) { const b = o.brow ?? 1, bc = o.browCol || INK, bw = o.browW ?? 2.7; line(c, `M-2.6 ${y - 6 - b * .6} L5 ${y - 6.2 + b}`, bc, bw); line(c, `M8.8 ${y - 6 + b} L15 ${y - 6 - b * .5}`, bc, bw); }
    if (o.nose !== 0) piece(c, `M7.4 ${y + .6} C12 ${y + 2.4} 12.4 ${y + 7} 7.6 ${y + 6.8} C5.2 ${y + 6.4} 5.6 ${y + 2.4} 7.4 ${y + .6} Z`, dark(skin, .06), { ow: 1.8, ink: dark(skin, .5), s: .15, l: .3, w: 1, dx: 1, dy: 1 });
    const m = p.open > .45 ? 'shout' : o.mouth || 'smile', my = y + 10;
    if (m === 'smile') line(c, `M3 ${my} Q7 ${my + 3.4} 11.4 ${my - .4}`, INK, 1.9); else if (m === 'grim') line(c, `M3.4 ${my + 1.6} Q7 ${my - .4} 11 ${my + 1.2}`, INK, 1.9); else if (m === 'grin') { piece(c, `M2 ${my - 1.2} Q7 ${my + .6} 12.4 ${my - 1.6} Q11 ${my + 5.4} 6.6 ${my + 5} Q2.8 ${my + 4.4} 2 ${my - 1.2} Z`, '#fffdf2', { ow: 2, s: 0, l: 0 }); } else if (m === 'shout') { piece(c, oval(7.4, my + 1.4, 4.2, 4.4), '#7c1f1c', { ow: 2, s: 0, l: 0 }); fill(c, oval(7.4, my + 3.6, 2.6, 1.8), '#e2685a'); }
  }
  /* Head shape with an ear, facing right */
  function head(c, skin, o = {}) {
    const r = o.r ?? 18, j = o.jaw ?? 1; piece(c, `M${-r} -1 C${-r} ${-r * .86} ${-r * .5} ${-r} 1 ${-r} C${r * .76} ${-r} ${r} ${-r * .62} ${r} 0 C${r} ${r * .6 * j} ${r * .62} ${r * .96 * j} 3 ${r * .96 * j} C${-r * .6} ${r * .96 * j} ${-r} ${r * .5} ${-r} -1 Z`, skin, { dx: 4, dy: 3.4 });
    if (o.ear !== 0) piece(c, `M${-r * .42} -1 C${-r * .72} -5 ${-r * .84} 4.6 ${-r * .46} 7 Z`, dark(skin, .05), { ow: 2.4, ink: dark(skin, .5), s: .2, l: .3, dx: 1, dy: 1, w: 1 });
  }

  LS.rig = { FRAMES, MOVES, pose, play, step, ik, limb, hold, person, beast, flyer, flyPose, eyes, face, head, seg, BOOT, PAW };
})();
