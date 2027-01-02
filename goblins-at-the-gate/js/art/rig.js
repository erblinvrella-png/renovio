/* The skeleton every figure hangs on: key poses for each movement, the ways of walking, and three kinds of body (person, beast, flyer).
   Drawing space: feet at (0,0), a grown man is about 100 units tall, everybody faces right.
   Arm angles: 0 hangs down, a quarter turn points forward, half a turn points up. The third number is where the held thing points. */
(function () {
  'use strict';
  const { TAU, clamp, lerp, ease } = LS.util, A = LS.paint, { piece, line, disc, tube, dark } = A;
  const FRAMES = { idle: 14, walk: 18, attack: 20, special: 22, own: 20, fidget: 20, hurt: 1, die: 12, die2: 12 };
  const seg = (k, a, b) => clamp((k - a) / (b - a), 0, 1), sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const E = { io: ease.inOut, o: ease.out, i: t => t * t, i3: t => t * t * t, l: t => t, b: ease.back };
  const REST = { y: 0, sx: 1, sy: 1, lean: 0, tilt: 0, an: [.3, .75, 2.5], af: [.1, .7, 2.3], fn: [0, 0, 0], ff: [0, 0, 0], jump: 0, fx: 0, draw: 0, aim: 0, open: 0, gone: 0, up: 0, lag: 0, nod: 0 };
  const mix = (a, b, t) => typeof a === 'number' ? a + (b - a) * t : a.map((v, i) => v + (b[i] - v) * t);
  function play(keys, k, rest) {
    let i = 0; while (i < keys.length - 2 && k > keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1], t = E[b[2] || 'io'](seg(k, a[0], b[0])), p = {};
    for (const n in rest) p[n] = mix(a[1][n] ?? rest[n], b[1][n] ?? rest[n], t); return p;
  }

  /* ---- Movements: [time, pose, how it gets there]. Every blow winds up, waits a blink, comes down in three pictures, runs past its goal and swings back. ---- */
  const back = { fn: [-6, 0, .1], ff: [7, -4, -.3] }, lunge = { fn: [-13, 0, .55], ff: [15, 0, 0] };
  const swing = n => [[0, {}], [.2, { [n]: [2.3, 1, 3.9], lean: -.24, y: 2, sy: .97, tilt: -.05, open: .4, ...back }, 'o'], [.35, { [n]: [2.75, 1.05, 4.7], lean: -.36, y: -5, sy: 1.08, sx: .95, tilt: -.1, open: .9, ...back }, 'io'],
    [.46, { [n]: [1.15, .08, .85], lean: .4, y: 5, sy: .89, sx: 1.08, tilt: .14, open: 1, fx: 1, ...lunge }, 'i3'], [.6, { [n]: [.5, .1, .15], lean: .46, y: 6, sy: .88, sx: 1.09, tilt: .12, open: .6, ...lunge }, 'o'], [.84, { lean: -.06, y: -1.4, sy: 1.02 }], [1, {}]];
  const thrust = n => [[0, {}], [.26, { [n]: [-1, 2.1, 1.5], lean: -.26, y: 3, sy: .97, sx: 1, ...back }, 'o'], [.36, { [n]: [-1.15, 2.25, 1.52], lean: -.32, y: 2, ...back }, 'l'], [.46, { [n]: [1.42, .08, 1.52], lean: .4, y: 4, sy: .92, sx: 1.08, open: 1, fx: 1, ...lunge }, 'i3'], [.6, { [n]: [1.3, .2, 1.5], lean: .38, y: 4, sy: .93, sx: 1.06, ...lunge }, 'o'], [.84, { lean: -.05, y: -1 }], [1, {}]];
  const MOVES = {
    swing: swing('an'), swingF: swing('af'), thrust: thrust('an'), thrustF: thrust('af'),
    twin: [[0, {}], [.2, { an: [2.3, 1, 3.8], af: [2, 1, 3.6], lean: -.26, y: 1, open: .6, ...back }, 'o'], [.35, { an: [2.85, 1.05, 4.7], af: [2.6, 1, 4.5], lean: -.36, y: -7, sy: 1.1, sx: .94, open: 1, ...back }, 'io'], [.46, { an: [1.15, .08, .75], af: [1.45, .08, 1.2], lean: .44, y: 6, sy: .87, sx: 1.1, open: 1, fx: 1, ...lunge }, 'i3'], [.62, { an: [.35, .1, -.05], af: [.7, .1, .35], lean: .48, y: 6, sy: .88, sx: 1.08, ...lunge }, 'o'], [.85, { lean: -.06, y: -1.4 }], [1, {}]],
    bow: [[0, {}], [.14, { aim: 1, lean: -.05 }, 'o'], [.42, { aim: 1, draw: 1, lean: -.13, sy: 1.02, tilt: .04, ...back }, 'o'], [.5, { aim: 1, draw: 1.06, lean: -.15, sy: 1.02, tilt: .04, ...back }], [.54, { aim: 1, draw: -.16, lean: .08, fx: 1, y: 2 }, 'l'], [.62, { aim: 1, draw: .06, lean: -.05 }], [.8, { aim: 1, draw: 0 }], [1, {}]],
    gun: [[0, {}], [.2, { aim: 1, lean: .08 }, 'o'], [.46, { aim: 1, lean: .14, y: 2 }], [.52, { aim: 1, lean: -.42, y: 2, fx: 1, sy: .92, sx: 1.06, tilt: -.16, fn: [-10, 0, .2], ff: [3, -4, -.3] }, 'i'], [.7, { aim: 1, lean: -.12, fn: [-7, 0, 0] }, 'o'], [.84, { aim: 1, lean: .04 }], [1, {}]],
    cast: [[0, {}], [.26, { an: [2.5, .3, 3.1], af: [2, .7, 2], lean: -.18, y: -5, sy: 1.08, sx: .95, tilt: -.14, open: .4, fx: .35 }, 'o'], [.4, { an: [2.75, .3, 3.4], af: [2.3, .7, 2], lean: -.24, y: -8, sy: 1.1, sx: .93, tilt: -.18, open: .8, fx: .7 }, 'io'], [.5, { an: [1.45, .06, 2.1], af: [1.6, .06, 1.6], lean: .26, y: 3, sy: .93, sx: 1.06, tilt: .06, open: 1, fx: 1, ff: [11, 0, 0], fn: [-6, 0, .4] }, 'i3'], [.66, { an: [1.3, .2, 2.2], af: [1.15, .3, 1.8], lean: .18, fx: .4, ff: [10, 0, 0] }, 'o'], [1, {}]],
    throw: [[0, {}], [.26, { an: [-1.6, -.5, 4.6], lean: -.34, y: 2, ...back }, 'o'], [.38, { an: [-2.3, -.6, 4.1], lean: -.42, y: -2, sy: 1.06, ...back }, 'l'], [.49, { an: [-3.9, -.3, 2], lean: .36, y: 4, sy: .91, sx: 1.07, open: 1, fx: 1, ...lunge }, 'i3'], [.5, { an: [-4.1, -.3, 2], gone: 1, lean: .38, y: 4, ...lunge }, 'l'], [.64, { an: [-5.4, 0, 2], gone: 1, lean: .42, y: 5, ...lunge }, 'o'], [.9, { gone: 1, an: [-6, .7, 2.5] }], [1, { an: [-5.98, .75, 2.5] }]],
    slam: [[0, {}], [.24, { an: [2.5, .4, 3.2], af: [2.5, .4, 3.2], lean: -.22, y: 4, sy: .95, open: .4, ...back }, 'o'], [.38, { an: [3.05, .4, 4], af: [3.05, .4, 4], lean: -.36, y: -9, sy: 1.13, sx: .92, tilt: -.14, open: .9, fn: [-6, -3, .3], ff: [8, -7, -.3] }, 'io'], [.48, { an: [.9, .06, .6], af: [1, .06, .6], lean: .5, y: 9, sy: .8, sx: 1.15, tilt: .14, open: 1, fx: 1, ...lunge }, 'i3'], [.56, { an: [1.05, .1, .8], af: [1.1, .1, .8], lean: .42, y: 5, sy: .9, sx: 1.08, open: .7, ...lunge }, 'o'], [.68, { an: [.85, .1, .6], af: [.95, .1, .6], lean: .44, y: 7, sy: .87, sx: 1.09, ...lunge }], [.88, { lean: -.05, y: -1.5 }], [1, {}]],
    stomp: [[0, {}], [.22, { an: [-.6, .6, 2], af: [-.5, .6, 2], sy: .78, sx: 1.14, y: 8, lean: .16 }, 'o'], [.44, { an: [2.7, .3, 3.4], af: [2.8, .3, 3], jump: 34, sy: 1.14, sx: .91, open: 1, fn: [-3, -8, .5], ff: [3, -8, .5] }, 'o'], [.57, { an: [.8, .3, 1.3], af: [1, .3, 1.3], jump: 0, sy: .7, sx: 1.23, y: 11, open: 1, fx: 1 }, 'i3'], [.66, { an: [.9, .4, 1.6], af: [.9, .4, 1.6], sy: .93, sx: 1.05, y: 3, open: .7 }, 'o'], [.76, { sy: .88, sx: 1.08, y: 5, open: .4 }], [1, {}]],
    horn: [[0, {}], [.22, { an: [2.2, 1.1, 1.9], lean: .08, sy: .94, y: 3 }, 'o'], [.4, { an: [2.3, 1.1, 1.8], lean: -.34, sy: 1.09, sx: .95, y: -4, fx: 1, tilt: -.26 }], [.52, { an: [2.3, 1.1, 1.8], lean: -.27, sy: 1.04, y: -2, fx: 1, tilt: -.2 }], [.66, { an: [2.3, 1.1, 1.8], lean: -.36, sy: 1.1, sx: .94, y: -5, fx: 1, tilt: -.27 }], [.82, { an: [2.2, 1.1, 1.9], lean: -.1 }], [1, {}]],
    roar: [[0, {}], [.22, { sy: .82, sx: 1.12, y: 8, lean: .3, tilt: .24, an: [.9, 1.3, 2], af: [.9, 1.3, 2] }, 'o'], [.38, { sy: 1.13, sx: .96, y: -5, lean: -.34, tilt: -.36, open: 1, fx: 1, an: [2.1, .5, 3], af: [2.3, .4, 2.6], fn: [-9, 0, .1], ff: [9, 0, 0] }, 'i'], [.46, { sy: 1.07, y: -3, lean: -.27, tilt: -.27, open: 1, fx: 1, an: [1.95, .7, 3.1], af: [2.15, .6, 2.7], fn: [-9, 0, .1], ff: [9, 0, 0] }], [.54, { sy: 1.12, y: -5, lean: -.35, tilt: -.38, open: 1, fx: 1, an: [2.15, .5, 3], af: [2.35, .4, 2.6], fn: [-9, 0, .1], ff: [9, 0, 0] }], [.62, { sy: 1.07, y: -3, lean: -.28, tilt: -.28, open: 1, fx: 1, an: [1.95, .7, 3.1], af: [2.15, .6, 2.7], fn: [-9, 0, .1], ff: [9, 0, 0] }], [.72, { sy: 1.1, y: -4, lean: -.32, tilt: -.33, open: 1, fx: .8, an: [2.1, .5, 3], af: [2.3, .4, 2.6], fn: [-9, 0, .1], ff: [9, 0, 0] }], [1, {}]],
    drum: [[0, {}], [.16, { an: [2.5, .4, 3.3], y: -4, sy: 1.06, lean: -.1 }, 'o'], [.28, { an: [1, .2, 1.1], af: [2.4, .4, 3.1], y: 4, sy: .92, lean: .14, fx: 1, open: 1 }, 'i'], [.4, { an: [2.5, .4, 3.3], af: [1, .2, 1.1], y: 4, sy: .92, lean: -.06, fx: 1, open: 1 }, 'i'], [.52, { an: [1, .2, 1.1], af: [2.4, .4, 3.1], y: 4, sy: .91, lean: .14, fx: 1, open: 1 }, 'i'], [.66, { an: [2.8, .3, 3.6], af: [2.8, .3, 3.4], y: -8, sy: 1.12, sx: .95, lean: -.22, open: 1, jump: 5 }, 'o'], [.76, { an: [.9, .2, 1], af: [1, .2, 1.1], y: 7, sy: .84, sx: 1.1, lean: .26, fx: 1, open: 1 }, 'i3'], [1, {}]]
  };
  MOVES.rally = [[0, {}], [.2, { af: [.4, 1.6, 2], an: [.2, .9, 2], y: 5, sy: .89, sx: 1.06, lean: .16 }, 'o'], [.4, { af: [2.95, .12, 3.2], an: [1.2, .8, 2], y: -6, sy: 1.12, sx: .94, lean: -.2, tilt: -.2, open: 1, fx: 1, fn: [-6, 0, 0], ff: [8, 0, 0] }, 'b'], [.62, { af: [2.85, .16, 3.05], an: [1.1, .8, 2], y: -2, sy: 1.05, sx: .97, lean: -.13, tilt: -.14, open: 1, fx: 1, fn: [-6, 0, 0], ff: [8, 0, 0] }], [.76, { af: [3, .1, 3.25], an: [1.2, .8, 2], y: -5, sy: 1.09, lean: -.18, tilt: -.17, open: .8, fx: .7 }], [1, {}]];
  MOVES.skyshot = [[0, {}], [.18, { aim: 1, up: .9, lean: -.16 }, 'o'], [.44, { aim: 1, draw: 1, up: 1, lean: -.27, sy: 1.03, ...back }, 'o'], [.54, { aim: 1, draw: 1, up: 1, lean: -.29, sy: 1.03, ...back }], [.58, { aim: 1, draw: -.12, up: 1, lean: -.06, fx: 1, y: 2 }, 'l'], [.72, { aim: 1, up: .95, lean: -.14 }], [.86, { aim: 1, up: .6 }], [1, {}]];
  MOVES.pipe = [[0, {}], [.14, { an: [1.9, 1.35, 1.7], af: [1.5, 1.2, 1.7], lean: -.04 }, 'o'], [.3, { an: [2, 1.35, 1.8], af: [1.6, 1.2, 1.8], lean: -.2, y: -4, sy: 1.06, sx: .97, tilt: -.14, fx: .6 }], [.46, { an: [1.85, 1.35, 1.6], af: [1.45, 1.2, 1.6], lean: .15, y: 3, sy: .94, sx: 1.05, tilt: .13, fx: 1, ff: [8, -6, -.2] }], [.62, { an: [2, 1.35, 1.8], af: [1.6, 1.2, 1.8], lean: -.18, y: -4, sy: 1.06, tilt: -.12, fx: 1, fn: [-7, -6, .2] }], [.8, { an: [1.9, 1.35, 1.7], af: [1.5, 1.2, 1.7], fx: .5 }], [1, {}]];
  /* light the fuse, then duck with both hands on your ears */
  MOVES.fuse = [[0, {}], [.2, { an: [1.5, .2, 1.7], lean: .26, y: 2, tilt: .1 }, 'o'], [.3, { an: [1.55, .2, 1.6], lean: .3, y: 3, tilt: .12 }], [.44, { an: [2.75, 2.1, 5], af: [2.6, -2, 3], lean: -.2, y: 9, sy: .8, sx: 1.1, tilt: -.05, fx: 1 }, 'o'], [.72, { an: [2.7, 2.1, 5], af: [2.55, -2, 3], lean: -.12, y: 7, sy: .84, sx: 1.07, fx: .4 }], [1, {}]];
  MOVES.stir = [[0, {}], [.25, { an: [1.5, .5, .5], af: [1.2, .7, .5], lean: .2, y: 1 }], [.5, { an: [.9, .5, -.3], af: [.7, .7, -.3], lean: -.06, y: -1 }], [.75, { an: [1.4, .4, .4], af: [1.1, .7, .4], lean: .18, y: 1 }], [1, {}]];
  /* the same spell with the staff in the far hand, and a slam for figures that carry their club on the shoulder */
  MOVES.castF = MOVES.cast.map(([t, q, e]) => [t, { ...q, ...(q.an ? { an: [q.af[0] * .46, q.af[1] + .45, q.af[2]], af: [q.an[0] * .78, q.an[1] + .1, q.an[2] + (t === .5 || t === .66 ? .2 : -.1)] } : {}) }, e]);
  /* a leap with both hands full of claws */
  MOVES.claw = [[0, {}], [.22, { an: [2.1, 1.2, 3.4], af: [1.9, 1.1, 3.2], lean: -.2, y: 7, sy: .86, sx: 1.08, open: .6, ...back }, 'o'], [.36, { an: [2.7, .9, 4], af: [2.5, .8, 3.8], lean: .1, y: -3, sy: 1.08, sx: .96, jump: 10, open: 1, fn: [-9, -3, .5], ff: [9, -5, -.2] }, 'o'], [.46, { an: [1.1, .1, 1], af: [1.35, .1, 1.3], lean: .46, y: 5, sy: .9, sx: 1.08, open: 1, fx: 1, ...lunge }, 'i3'], [.6, { an: [.4, .2, .3], af: [.7, .2, .6], lean: .5, y: 6, sy: .9, open: .5, ...lunge }, 'o'], [1, {}]];
  /* two blades, two cuts in one breath */
  MOVES.flurry = [[0, {}], [.14, { an: [-.8, 1.9, 1.4], af: [2.4, .9, 3.8], lean: -.22, y: 1, sy: 1.02, ...back }, 'o'], [.3, { an: [1.45, .08, 1.5], af: [2.6, .9, 4.2], lean: .34, y: 3, sy: .92, sx: 1.08, fx: .7, ...lunge }, 'i3'], [.38, { an: [1.2, .4, 1.9], af: [2.7, 1, 4.6], lean: .16, y: -3, sy: 1.05, ...lunge }, 'l'], [.49, { an: [.1, 1.5, 2.4], af: [1.15, .06, .8], lean: .46, y: 5, sy: .87, sx: 1.1, open: 1, fx: 1, fn: [-17, 0, .6], ff: [19, 0, 0] }, 'i3'], [.66, { an: [.1, 1.3, 2.4], af: [.55, .2, .3], lean: .42, y: 5, sy: .9, fn: [-16, 0, .5], ff: [18, 0, 0] }, 'o'], [1, {}]];
  /* round and round: the body turns by narrowing and widening */
  MOVES.whirl = [0, .08, .16, .24, .32, .4, .48, .56, .64, .72, .8].map((t, i) => [t, i ? { sx: cos((i - 1) / 9 * TAU * 2) * (i === 10 ? 1 : 1.04), an: [1.6, .1, 1.5], af: [1.5, .1, 1.7], y: 3, sy: .94, open: 1, fx: 1 } : {}, 'l']).concat([[1, {}]]);
  /* a look over the shoulder and a stretch, for whoever has waited a while */
  MOVES.fidget = [[0, {}], [.14, { tilt: -.2, lean: -.08, sy: 1.015, nod: -2 }], [.32, { tilt: -.18, lean: -.08, sy: 1.02, nod: -2 }], [.46, { tilt: .16, lean: .1, y: 2, sy: .98, nod: 2 }], [.62, { tilt: .08, lean: .06, y: 2.5, sy: .96, fn: [-3, -5, .2] }], [.8, { tilt: -.06, y: -2, sy: 1.045, sx: .98 }], [1, {}]];

  /* ---- How somebody dies: thrown on the back, or on the knees and then on the face. h: how far there is to fall, t: how thick somebody is who lies there. ---- */
  const falls = (h, t = 6) => ({
    back: [[0, { lean: -.2, tilt: -.3, open: 1, an: [1.4, .5, 2.6], af: [1.7, .4, 2] }], [.16, { lean: -.5, y: -5, tilt: -.45, open: 1, jump: 5, an: [2.3, .4, 3.4], af: [2.6, .3, 2.2], fn: [4, -6, -.5], ff: [12, -11, -.7] }, 'o'], [.46, { lean: -1.28, y: h - t - 3, tilt: -.1, open: 1, jump: 0, an: [2.7, .3, 3.6], af: [2.9, .2, 2.7], fn: [15, -9, -.9], ff: [23, -15, -1.1] }, 'i'], [.56, { lean: -1.52, y: h - t, tilt: .2, open: 1, sy: .93, an: [2.2, .3, 3], af: [2.5, .2, 2.4], fn: [18, -4, -1], ff: [27, -8, -1.2] }, 'i'], [.68, { lean: -1.36, y: h - t - 3, tilt: -.05, open: .8, an: [1.9, .4, 2.6], af: [2.2, .3, 2.1], fn: [18, -5, -1], ff: [26, -5, -1.1] }, 'o'], [.82, { lean: -1.5, y: h - t, tilt: .12, open: .6, an: [1.8, .3, 2.4], af: [2.1, .2, 2], fn: [19, 0, -1.1], ff: [27, 0, -1.2] }, 'i'], [1, { lean: -1.5, y: h - t, tilt: .12, open: .5, an: [1.8, .3, 2.4], af: [2.1, .2, 2], fn: [19, 0, -1.1], ff: [27, 0, -1.2] }]],
    front: [[0, { lean: -.24, tilt: -.3, open: 1, an: [1.2, .5, 2.6], af: [1.4, .4, 2] }], [.18, { lean: .2, y: h * .3, tilt: .3, open: .8, an: [.2, .7, 1.4], af: [.3, .6, 1.2], fn: [-5, 0, .3], ff: [1, 0, .3] }, 'o'], [.36, { lean: .36, y: h - Math.max(13, t), tilt: .4, open: .6, an: [.1, .4, .8], af: [.2, .4, .8], fn: [-16, 0, .9], ff: [-9, 0, .9] }, 'i'], [.48, { lean: .3, y: h - Math.max(12, t), tilt: .55, open: .6, an: [0, .3, .5], af: [.1, .3, .5], fn: [-17, 0, 1], ff: [-10, 0, 1] }], [.7, { lean: 1.44, y: h - t - 1, tilt: .05, open: .5, sy: .95, an: [2.3, .4, 2.7], af: [2.7, .3, 2.6], fn: [-24, 0, 1.3], ff: [-17, 0, 1.3] }, 'i'], [.8, { lean: 1.34, y: h - t - 2, tilt: -.05, open: .5, an: [2.2, .4, 2.6], af: [2.6, .3, 2.5], fn: [-24, 0, 1.3], ff: [-17, 0, 1.3] }, 'o'], [1, { lean: 1.45, y: h - t - 1, tilt: .06, open: .4, an: [2.2, .4, 2.6], af: [2.6, .3, 2.5], fn: [-24, 0, 1.3], ff: [-17, 0, 1.3] }]]
  });

  /* ---- Ways of walking ---- */
  /* One foot of a walk: it lands on the heel, rolls flat, goes back evenly, leaves from the toe and swings forward in an arc. Whatever touches the ground stays on it: the ankle goes up instead. size: of the foot */
  const rolled = (a, size) => 4.6 * (1 - cos(a)) - Math.max(11 * size * sin(a), -5.6 * size * sin(a));
  function step(ph, reach, high, size = 1) {
    ph -= Math.floor(ph); if (ph < .5) { const u = ph * 2, a = u < .2 ? -.4 * (1 - ease.inOut(u / .2)) : u > .62 ? .72 * Math.pow((u - .62) / .38, 1.7) : 0; return [lerp(reach, -reach, u), rolled(a, size), a]; }
    const t = ph * 2 - 1, a = t < .2 ? lerp(.72, .86, sin(t / .2 * PI / 2)) : lerp(.86, -.4, ease.inOut((t - .2) / .8)); return [lerp(-reach, reach, ease.inOut(t)), -high * sin(t * PI) + rolled(a, size) * (1 - sin(t * PI) * .7), a];
  }
  /* Weight: a foot comes down (u = 0), the body sinks onto it, is carried over and falls onto the next one */
  const drop = u => { u -= Math.floor(u); return u < .16 ? sin(u / .16 * PI / 2) : u < .62 ? cos((u - .16) / .46 * PI) : -cos((u - .62) / .38 * PI / 2); };
  const GAITS = {
    /* soldiers and everybody without a habit of their own */
    march(p, k, s, c, S) {
      const st = S.stride || 13, hi = S.lift || 9, bo = S.bounce ?? 4, sw = S.swag ?? 1, up = .5 - .5 * cos(2 * (k - .05) * TAU), wn = S.armN ?? .36, wf = S.armF ?? .56; p.fn = step(k, st, hi); p.ff = step(k + .5, st, hi); p.y = lerp(2.2, -bo, up); p.sy = 1 + (up - .5) * .08; p.sx = 1 - (up - .5) * .055; p.lean += .1 + s * .045 * sw; p.tilt -= sin(k * TAU * 2 - .8) * .06 * sw; p.nod = cos(k * TAU * 2 - .5) * .8;
      p.an = [p.an[0] - c * wn * sw, p.an[1] + s * .1 * sw, p.an[2] - c * wn * .34 * sw]; p.af = [p.af[0] + c * wf * sw, p.af[1] - s * .12 * sw, p.af[2] + c * wf * .34 * sw];
    },
    /* goblins and other thieves: bent low, long steps, the head goes ahead and looks about */
    stalk(p, k, s, c, S) {
      const st = S.stride || 15, hi = S.lift || 11, bo = S.bounce ?? 4, sw = S.swag ?? 1, d = drop(k * 2), wn = S.armN ?? .55, wf = S.armF ?? .7; p.fn = step(k, st, hi); p.ff = step(k + .5, st, hi); p.y = (S.crouch ?? 3.4) + d * bo; p.sy = 1 - d * .05; p.sx = 1 + d * .035; p.lean += .13 + sin(k * TAU * 2 + .7) * .055 * sw; p.tilt += -.12 + sin(k * TAU * 2 - .9) * .09 * sw + s * .07; p.nod = 1.6 + cos(k * TAU * 2 - .3) * 2.4;
      p.an = [p.an[0] - c * wn * sw, p.an[1] + s * .22 * sw, p.an[2] - c * wn * .5 * sw]; p.af = [p.af[0] + c * wf * sw, p.af[1] - s * .26 * sw, p.af[2] + c * wf * .5 * sw];
    },
    /* the heavy ones: the whole weight falls from one leg onto the other */
    lumber(p, k, s, c, S) {
      const st = S.stride || 16, hi = S.lift || 9, bo = S.bounce ?? 5, sw = S.swag ?? 1, d = drop(k * 2), wn = S.armN ?? .3, wf = S.armF ?? .5; p.fn = step(k, st, hi); p.ff = step(k + .5, st, hi); p.y = d * bo * 1.15; p.sy = 1 - d * .05; p.sx = 1 + d * .04; p.lean += .07 + sin(k * TAU + .3) * .1 * sw; p.tilt -= sin(k * TAU - .5) * .13 * sw - d * .05; p.nod = d * 1.6;
      p.an = [p.an[0] - cos(k * TAU - .45) * wn * sw, p.an[1] + s * .12 * sw, p.an[2] - cos(k * TAU - .7) * wn * .5 * sw]; p.af = [p.af[0] + cos(k * TAU - .45) * wf * sw, p.af[1] - s * .2 * sw, p.af[2] + cos(k * TAU - .7) * wf * .4 * sw];
    },
    /* the dead: one leg works, the other is dragged along */
    shamble(p, k, s, c, S) {
      const st = S.stride || 13, hi = S.lift || 8, sw = S.swag ?? 1, u = (k + .5) % 1; p.fn = step(k, st, hi); p.ff = u < .5 ? [lerp(st, -st, u * 2) * .7, 0, 0] : [lerp(-st, st, ease.inOut(u * 2 - 1)) * .7, 0, .5 * sin((u * 2 - 1) * PI)]; p.y = 2 + cos(k * TAU + .5) * 3.4 * sw; p.sy = 1 - cos(k * TAU + .5) * .035; p.lean += .12 + sin(k * TAU + .5) * .15 * sw; p.tilt += .1 + sin(k * TAU - .8) * .2 * sw; p.nod = sin(k * TAU - .3) * 2.2;
      p.an = [p.an[0] + sin(k * TAU - .6) * .24 * sw, p.an[1] + sin(k * TAU - 1.4) * .16, p.an[2] + sin(k * TAU - 1.5) * .3 * sw]; p.af = [p.af[0] + sin(k * TAU - 1.3) * .4 * sw, p.af[1] + sin(k * TAU - 2) * .2, p.af[2] + sin(k * TAU - 2) * .3 * sw];
    },
    /* the small and quick: two rounds of the legs where others need one */
    scuttle(p, k, s, c, S) {
      const st = S.stride || 10, hi = S.lift || 8, bo = S.bounce ?? 3.4, sw = S.swag ?? 1, q = k * 2, d = drop(q * 2), cq = cos(q * TAU); p.fn = step(q, st, hi); p.ff = step(q + .5, st, hi); p.y = (S.crouch ?? 3) + d * bo * .8; p.sy = 1 - d * .06; p.sx = 1 + d * .04; p.lean += .22 + sin(k * TAU) * .05 * sw; p.tilt += -.14 + sin(q * TAU * 2 - .8) * .06 + sin(k * TAU) * .12; p.nod = 2 + cos(q * TAU * 2) * 1.2; p.an = [p.an[0] - cq * .5 * sw, p.an[1], p.an[2] - cq * .3 * sw]; p.af = [p.af[0] + cq * .55 * sw, p.af[1], p.af[2] + cq * .3 * sw];
    },
    /* flat out: for a moment both feet are in the air */
    run(p, k, s, c, S) {
      const st = (S.stride || 16) * 1.2, hi = (S.lift || 11) * 1.4, bo = S.bounce ?? 6, sw = S.swag ?? 1, up = .5 - .5 * cos(2 * (k - .1) * TAU), wn = S.armN ?? .7, wf = S.armF ?? .8; p.fn = step(k, st, hi); p.ff = step(k + .5, st, hi); p.jump = up * bo; p.y = lerp(5, -1, up); p.sy = 1 + (up - .5) * .12; p.sx = 1 - (up - .5) * .08; p.lean += .26 + s * .05 * sw; p.tilt += -.16 - sin(k * TAU * 2 - .8) * .07; p.nod = 2; p.open = Math.max(p.open, .5);
      p.an = [p.an[0] - c * wn * sw, p.an[1] + .3 + s * .25, p.an[2] - c * wn * .5 * sw]; p.af = [p.af[0] + c * wf * sw, p.af[1] + .3 - s * .25, p.af[2] + c * wf * .5 * sw];
    },
    /* robes that touch the ground, and nobody has ever seen feet */
    glide(p, k, s, c, S) {
      const st = S.stride || 9, sw = S.swag ?? 1; p.fn = step(k, st, 3); p.ff = step(k + .5, st, 3); p.y = -2 + s * 2.6; p.lean += .13 + sin(k * TAU - .4) * .045 * sw; p.tilt += -.04 + sin(k * TAU - 1.1) * .09 * sw; p.nod = cos(k * TAU) * 1.4; p.an = [p.an[0] + sin(k * TAU - .8) * .14 * sw, p.an[1] + c * .1, p.an[2] + s * .1]; p.af = [p.af[0] + sin(k * TAU - 1.2) * .1 * sw, p.af[1], p.af[2] + sin(k * TAU - 1) * .07 * sw];
    }
  };
  /* A wave that runs down whatever hangs from somebody: v = 0 where it is fixed, 1 at the loose end */
  const wave = (p, v) => sin(p.w - v * 2.6) * p.wa + p.lag * v * 7;
  /* The air around somebody. w: the beat of cloth and hair, wa: how strongly they flap, wind: how far they are blown back, lag: how far they are behind a sudden move, fl: the beat of a fire, age: seconds, for whatever keeps turning; spell, mine: whether somebody is at the thing only they can do; nock: whether the arrow is still on the string, spent: whether the string still hangs loose after the shot */
  const air = p => { const k = p.k || 0, a = p.anim; p.w = (a === 'idle' ? 1 : 2) * k * TAU; p.wa = a === 'walk' ? 1 : a === 'idle' ? .5 : a === 'fidget' ? .45 : p.ko || p.fall ? .1 : .4 * sin(k * PI); p.wind = a === 'walk' ? 1 : p.ko ? .3 : .14; p.lag = p.lag || 0; p.fl = k * 2 % 1; p.age = k * 2; p.spell = a === 'special'; p.mine = a === 'own'; p.nock = a !== 'walk' && k < .53; p.spent = a !== 'walk' && a !== 'idle' && k > .47 && k < .85; return p; };

  /* anim: idle | walk | attack | special | own | fidget | hurt | die | die2; k: 0..1; S: the figure. S.more(p) adds what only this one has. */
  function pose(anim, k, S = {}) {
    const rest = { ...REST, ...(S.rest || {}) }, s = sin(k * TAU), c = cos(k * TAU); let p;
    if (anim === 'walk') { p = { ...rest }; (GAITS[S.gait] || GAITS.march)(p, k, s, c, S); }
    else if (anim === 'idle') {
      const n = S.nerve ?? .4, look = sin(k * TAU * 2 - 1) * n; p = { ...rest, y: rest.y - s * .8, sy: 1 + s * .034, sx: 1 - s * .018, lean: rest.lean + sin(k * TAU - .6) * .03, tilt: rest.tilt + sin(k * TAU - 1) * .045 + look * .07, nod: rest.nod + look * 1.4, an: [rest.an[0] + s * .08, rest.an[1] + c * .05, rest.an[2] + sin(k * TAU - .5) * .09], af: [rest.af[0] - s * .08, rest.af[1] - c * .05, rest.af[2] - sin(k * TAU - .5) * .08] };
      p.blink = k > .8 && k < .9;
    } else if (anim === 'hurt') p = { ...rest, lean: -.5, tilt: -.36, y: 3, open: 1, an: [2.1, .4, 3.4], af: [2.4, .3, 1.9], fn: [5, -6, -.5], ff: [14, -11, -.8], ko: true };
    else if (anim === 'die' || anim === 'die2') { p = play(falls(S.hip ?? 23, S.thick)[(anim === 'die2') !== !!S.faint ? 'front' : 'back'], k, rest); p.ko = k > .3; p.fall = true; }
    else { const m = MOVES[anim === 'special' ? S.special || 'roar' : anim === 'own' ? S.own || S.special || 'roar' : anim === 'fidget' ? 'fidget' : S.kind || 'swing'] || MOVES.swing; p = play(m, k, rest); if (k > 0) p.lag = clamp(play(m, Math.max(0, k - .09), rest).lean - p.lean, -.6, .6); }
    // cloth and hair arrive a moment after the body does: lag says how far behind they are
    p.anim = anim; p.k = k; p.s = s; p.c = c; p.sway = anim === 'walk' ? sin(k * TAU * 2 - 1.2) : p.fall ? .5 * (1 - k) : s * .4 + (p.lag || 0) * 4.5; air(p); if (S.more) S.more(p); return p;
  }

  /* Angles that put the end of a two-part limb on a point */
  function ik(x, y, tx, ty, l1, l2, dir = 1) {
    const dx = tx - x, dy = ty - y, d = clamp(Math.hypot(dx, dy), .01, l1 + l2 - .01), a1 = Math.atan2(dx, dy) - dir * Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
    return [x + sin(a1) * l1, y + cos(a1) * l1];
  }
  /* A limb with flesh on it: strong at the top, narrow at the joint, a muscle below it, thin at the end. w: how thick; shape: widths at top, middle, joint, muscle, end */
  const ARM = [1.02, 1.2, .82, 1.06, .7], LEG = [1.24, 1.2, .86, 1.04, .7];
  function limb(c, x0, y0, xm, ym, x1, y1, w, col, o = {}) {
    if (c.doll) return c.bent(null, 'limb' + w + col + (o.shape || '') + (o.ow ?? '') + '|' + (o.l ?? '') + '|' + (o.s ?? ''), w, [x0, y0, xm, ym, x1, y1], (g, q) => limb(g, ...q, w, col, o)); const f = o.shape || ARM, a = Math.atan2(ym - y0, xm - x0), b = Math.atan2(y1 - ym, x1 - xm), m = Math.atan2(sin(a) + sin(b), cos(a) + cos(b)), at = [[x0 - cos(a) * w * .3, y0 - sin(a) * w * .3, a, f[0] * .62], [x0, y0, a, f[0]], [lerp(x0, xm, .5), lerp(y0, ym, .5), a, f[1]], [xm, ym, m, f[2]], [lerp(xm, x1, .4), lerp(ym, y1, .4), b, f[3]], [x1, y1, b, f[4]], [x1 + cos(b) * w * .16, y1 + sin(b) * w * .16, b, f[4] * .6]];
    const L = at.map(([x, y, r, k]) => [x + sin(r) * k * w / 2, y - cos(r) * k * w / 2]), R = at.map(([x, y, r, k]) => [x - sin(r) * k * w / 2, y + cos(r) * k * w / 2]).reverse(), pts = L.concat(R), d = new Path2D(), n = pts.length;
    d.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2); for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; d.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } d.closePath();
    piece(c, d, col, { ow: o.ow ?? 4, dx: w * .24, dy: w * .16, w: w * .17, l: o.l ?? .4, s: o.s ?? .3 });
  }
  const BOOT = 'M-5.6 -7 L4.4 -7 C5.4 -2.6 11.6 -3.4 12.4 2 L12.4 4.6 L-6 4.6 Z', PAW = 'M-5 -4.4 C0 -7 6 -5 9.4 -1.4 L12.6 2.8 L10 2.6 L11.4 4.8 L7.4 3.6 L7.8 5 L-4.4 4.6 C-6.4 2 -6.4 -2 -5 -4.4 Z';
  const hold = (c, x, y, ang, fn, s) => A.at(c, x, y, PI - ang, fn, s);
  /* One part of somebody. On a canvas it is painted at once; the pen of a puppet (js/art/puppet.js) has it in stock and only moves it. */
  const part = (c, S, id, p, fn = S[id]) => { if (c.doll) c.part(S, id, p, fn); else fn(c, p); };
  /* The same for a limb that bends. q: x and y of where it begins, bends and ends; w: how thick it is */
  const bent = (c, S, id, w, q, fn) => { if (c.doll) c.bent(S, id, w, q, fn); else fn(c, q); };
  /* The same for something straight that may also get longer and shorter. q: x and y of both ends */
  const strut = (c, S, id, w, q, fn) => { if (c.doll) c.strut(S, id, w, q, fn); else fn(c, q); };
  /* Something that hangs loose from a part: cloth, hair, a flame. A puppet keeps one picture of it, as fn paints it at rest, and lets the pose turn and bend it (o: see Pen.loose).
     id: everything that makes it look the way it does. live: how it is painted on a canvas, already turned and bent. */
  const loose = (c, id, p, o, fn, live) => { if (c.doll) c.loose(id, p, o, fn); else if (c.cut) c.cut(id, o, fn); else if (live) live(c, p); else { c.save(); if (o.turn) { const at = v => typeof v === 'function' ? v(p) : v || 0; c.translate(at(o.x), at(o.y)); if (o.up) { const m = c.getTransform(); c.rotate(-Math.atan2(m.b, m.a)); } c.rotate(o.turn(p)); if (o.grow) { const k = o.grow(p); c.scale(k[0] || k, k[1] || k); } } fn(c, o.see ? o.see(p) : p); c.restore(); } }, NIL = {};
  /* A tail that lies to the left of x, y and is L long: d(p, v) says how far down it is at v. paint(g, p) paints it the way it lies in the pose p. r: PI for one that stands up, then d says how far to the left */
  const CALM = { sway: 0, tail: 0, lag: 0, w: 0, wa: 0, wind: 0, k: 0, s: 0, c: 0 };
  const wag = (c, id, p, x, y, L, d, paint, n = 4, r = PI / 2) => loose(c, id, p, { x, y, turn: () => r, n, y0: 0, y1: L, bend: d }, g => { g.save(); g.rotate(-r); g.translate(-x, -y); paint(g, CALM); g.restore(); }, paint);
  /* Something that swings around x, y by the angle a(p); paint(g, p) paints it where it is at rest */
  const swing1 = (c, id, p, x, y, a, paint) => loose(c, id, p, { x, y, turn: a }, (g, q) => { g.save(); g.translate(-x, -y); paint(g, q); g.restore(); });
  /* A small thing at a place of its own, the same for everybody who has it */
  const thing = (c, id, x, y, r, fn) => { c.save(); c.translate(x, y); if (r) c.rotate(r); if (c.doll) c.part(null, id, NIL, fn); else fn(c); c.restore(); };
  /* A bare foot with claws */
  const hoofless = (c, col, claw, s = 1) => c.doll ? c.part(null, 'foot' + col + claw + s, NIL, g => hoofless(g, col, claw, s)) : A.at(c, 0, 0, 0, g => { for (const [x, y] of [[4.6, -.6], [7, 1.4], [4.6, 3.2]]) { piece(g, `M${x + 1.4} ${y - 1} Q${x + 6} ${y - 1.6} ${x + 8} ${y + 2.4} L${x + 1.6} ${y + 1.8} Z`, claw, { ow: 1.8, s: .22, l: .3, dx: .6, dy: .8, w: .7 }); piece(g, `M${x - 4} ${y - 2} C${x} ${y - 3.2} ${x + 3} ${y - 2.4} ${x + 3} ${y + .2} C${x + 3} ${y + 2} ${x} ${y + 2.2} ${x - 4} ${y + 1.8} Z`, col, { ow: 2.6, dx: .8, dy: 1, w: .9 }); } piece(g, 'M-4.6 -6.4 C-1 -8 3.4 -6.6 5.6 -3.2 C7.4 -.4 6.6 4 4 4.6 L-4.4 4.6 C-6.6 2 -6.4 -3 -4.6 -6.4 Z', col, { dx: 1.8, dy: 1.6, w: 1.3 }); }, s);
  /* A closed hand: the knuckles run across what it holds. r: size; ang: where the held thing points */
  const FIST = 'M-4.6 -3.2 C-5.4 -6 -1 -7 2 -6.2 C5.4 -5.6 6.2 -3 6 .4 C5.8 4 4.4 6.2 .6 6.2 C-3.6 6.4 -5.8 4 -5.4 .8 Z';
  function fist(c, x, y, ang, r, col, claw) { if (c.doll) return thing(c, 'fist' + r + col + claw, x, y, PI - ang, g => fist(g, 0, 0, PI, r, col, claw)); A.at(c, x, y, PI - ang, g => { piece(g, FIST, col, { ow: 3.8, dx: 1.8, dy: 1.6, w: 1.3 }); line(g, 'M.4 -3 L5.6 -3.2 M0 .4 L6 .2 M.4 3.4 L5.2 3.4', dark(col, .55), 1.1); if (claw) for (const q of [-3.4, .2, 3.6]) piece(g, `M4.4 ${q - 1.4} L10.4 ${q + 1} L4.6 ${q + 1.6} Z`, claw, { ow: 1.7, s: .2, l: .3, dx: .6, dy: .6, w: .7 }); }, r / 5.4); }
  /* An open hand with claws, reaching along the forearm */
  function talon(c, x, y, ang, r, col, claw, spread = 1) { if (c.doll) return thing(c, 'talon' + r + col + claw + spread, x, y, -ang, g => talon(g, 0, 0, 0, r, col, claw, spread)); A.at(c, x, y, -ang, g => { for (const [q, l] of [[-.62, 7.4], [-.16, 9.6], [.3, 9.2], [.74, 7]]) A.at(g, 0, 1, q * spread, h => { piece(h, `M-1.9 0 L-1.7 ${l * .8} L0 ${l} L1.7 ${l * .8} L1.9 0 Z`, col, { ow: 2.8, dx: .9, dy: .4, w: .9 }); piece(h, `M-1.5 ${l * .8} C-1.9 ${l + 2} -.4 ${l + 5} 1.4 ${l + 6.4} C1.7 ${l + 3} 1.8 ${l + 1} 1.4 ${l * .8} Z`, claw, { ow: 1.7, s: .2, l: .3, dx: .6, dy: .4, w: .7 }); }); piece(g, 'M-4.4 -3.4 C-5 1 -4 5 0 5 C4 5 5 1 4.4 -3.4 Z', col, { ow: 3.4, dx: 1.6, dy: 1, w: 1.2 }); }, r / 5.4); }

  /* Everybody in this war is stout: a big head on a broad body, short legs, large hands and larger weapons. That is what makes them readable from far above.
     head, hand, limb, gear: how much larger these are drawn than a real person's; leg: how much of the real length is left */
  const STOUT = { head: 1.26, leg: .74, hand: 1.3, limb: 1.22, gear: 1.14 };

  /* ---- A person: goblin, knight, giant ----
     back / torso / front / face are painted in the upper body, item in the near hand, off in the far hand. hs: size of the head, lg: how much longer the legs are, stout: other measures than STOUT for this figure */
  function person(S) {
    const Q = S.adult ? { ...STOUT, ...S.stout } : { head: 1, leg: 1, hand: 1, limb: 1, gear: 1 }, hip = S.hip ?? 23, high = (hip + (S.lg ?? (S.adult ? 0 : 5))) * Q.leg, hs0 = S.hs ?? (S.adult ? 1 : .8), hs = hs0 * Q.head, sh = S.sh ?? 47, sw = S.sw ?? 10, al = (S.al || [12, 12]).map(v => S.adult ? v : v * 1.08), aw = (S.aw ?? 9) * Q.limb, lw = (S.lw ?? 10) * Q.limb, gap = S.gap ?? 7, hx = S.hx ?? 3, hh = (S.hh ?? 66) - (1 - hs0) * 15 + (Q.head - 1) * 13, hw = S.hw ?? 4.4, ll = S.ll || [high * .56, high * .54], hand = (S.hand ?? 5.2) * Q.hand, legs = S.legs || LEG, arms = S.arms || ARM;
    const upper = (c, p, fn) => { c.save(); c.translate(0, p.y - high); c.rotate(p.lean); c.translate(0, hip); fn(c); c.restore(); };
    const arm = (a, x) => { const ex = x + sin(a[0]) * al[0], ey = -sh + cos(a[0]) * al[0]; return [x, -sh, ex, ey, ex + sin(a[0] + a[1]) * al[1], ey + cos(a[0] + a[1]) * al[1], a[2]]; };
    function joints(p) {
      const n = arm(p.an, -sw), f = arm(p.af, sw);
      if (S.kind === 'bow' && p.aim > 0) { const e = p.up, bx = sw + (al[0] + al[1]) * .96 * cos(e), by = -sh + 1 - (al[0] + al[1]) * sin(e); f[4] = lerp(f[4], bx, p.aim); f[5] = lerp(f[5], by, p.aim); f[6] = lerp(f[6], PI / 2 + e, p.aim); const tx = lerp(n[4], bx - 7 - p.draw * 19, p.aim), ty = lerp(n[5], by + (7 + p.draw * 19) * sin(e), p.aim); n[4] = tx; n[5] = ty; [n[2], n[3]] = ik(-sw, -sh, tx, ty, al[0], al[1], 1); [f[2], f[3]] = ik(sw, -sh, f[4], f[5], al[0], al[1], 1); }
      if (S.kind === 'gun') { const g = S.gun || {}, ax = g.x ?? 4, ay = -sh + (g.y ?? 7), e = (g.up || 0) + p.up; n[4] = lerp(n[4], ax, p.aim); n[5] = lerp(n[5], ay, p.aim); n[6] = lerp(n[6], PI / 2 + e, p.aim); [n[2], n[3]] = ik(-sw, -sh, n[4], n[5], al[0], al[1], 1); f[4] = n[4] + sin(n[6]) * (g.grip ?? 15); f[5] = n[5] + cos(n[6]) * (g.grip ?? 15); [f[2], f[3]] = ik(sw, -sh, f[4], f[5], al[0], al[1], 1); }
      if (S.two && !p.ko) { const r = S.two === true ? 12 : S.two; f[4] = n[4] + sin(n[6]) * r; f[5] = n[5] + cos(n[6]) * r; [f[2], f[3]] = ik(sw, -sh, f[4], f[5], al[0], al[1], 1); }
      return { n, f };
    }
    const leg = (c, p, ft, x, far) => {
      const tx = x + ft[0], ty = ft[1] - (far ? 1.6 : 0), hy = -high + (p.fall ? p.y : clamp(p.y, -6, 13) * .85), k = ik(x * hw / gap, hy, tx, ty - 5, ll[0], ll[1], -1);
      bent(c, S, far ? 'legF' : 'legN', lw, [x * hw / gap, hy, k[0], k[1], tx, ty - 5], far ? legF : legN); c.save(); c.translate(tx, ty); c.rotate(ft[2]); part(c, S, far ? 'footF' : 'footN', p, far ? footF : footN); c.restore();
    };
    const legD = (c, [x0, y0, x1, y1, x2, y2], far) => {
      limb(c, x0, y0, x1, y1, x2, y2, lw, far ? dark(S.pants, .24) : S.pants, { shape: legs }); if (S.shin) { const d = new Path2D(); d.moveTo(lerp(x1, x2, .24), lerp(y1, y2, .24)); d.lineTo(x2, y2 - 1); tube(c, d, far ? dark(S.shin, .24) : S.shin, lw + 1, { cap: 'butt', ow: 3.8 }); }
      if (S.knee) disc(c, x1 + 1, y1, lw * .5, lw * .48, far ? dark(S.knee, .24) : S.knee, { ow: 3, dx: 1.4, dy: 1.4, w: 1.2 }); if (S.greave) A.at(c, x1, y1, -Math.atan2(x2 - x1, y2 - y1), g => S.greave(g, far, Math.hypot(x2 - x1, y2 - y1)));
    }, legF = (c, q) => legD(c, q, true), legN = (c, q) => legD(c, q, false);
    const footD = (g, far) => { const boot = far ? dark(S.boot, .22) : S.boot; if (S.foot) S.foot(g, boot, far); else if (S.bare && S.claw) hoofless(g, boot, S.claw, S.toe || 1); else piece(g, S.bare ? PAW : BOOT, boot, { dx: 2.2, dy: 1.6, w: 1.5 }); }, footF = g => footD(g, true), footN = g => footD(g, false);
    const armD = (c, a, far) => { limb(c, a[0], a[1], a[2], a[3], a[4], a[5], aw, far ? dark(S.sleeve || S.skin, .22) : S.sleeve || S.skin, { shape: arms }); if (S.fore) { const x0 = lerp(a[2], a[4], .25), y0 = lerp(a[3], a[5], .25); const d = new Path2D(); d.moveTo(x0, y0); d.lineTo(lerp(a[2], a[4], .85), lerp(a[3], a[5], .85)); tube(c, d, far ? dark(S.fore, .22) : S.fore, aw + .8, { cap: 'butt' }); } if (S.brace) A.at(c, a[2], a[3], -Math.atan2(a[4] - a[2], a[5] - a[3]), g => S.brace(g, far, Math.hypot(a[4] - a[2], a[5] - a[3]))); }, armF = (c, a) => armD(c, a, true), armN = (c, a) => armD(c, a, false), arms2 = (c, a, far) => bent(c, S, far ? 'armF' : 'armN', aw, a, far ? armF : armN);
    const palmD = (c, far) => { if (S.palm) { S.palm(c, far); return; } const col = far ? dark(S.glove || S.skin, .2) : S.glove || S.skin; if (S.claw && !(far ? S.off : S.item)) talon(c, 0, 0, 0, hand, col, S.claw); else fist(c, 0, 0, PI, hand, col, S.claw); }, palmF = c => palmD(c, true), palmN = c => palmD(c, false);
    const palm = (c, p, a, far) => { const held = far ? S.off : S.item, along = Math.atan2(a[4] - a[2], a[5] - a[3]); c.save(); c.translate(a[4], a[5]); c.rotate(S.palm || S.claw && !held ? -along : PI - (held ? a[6] : along + PI / 2)); part(c, S, far ? 'palmF' : 'palmN', p, far ? palmF : palmN); c.restore(); };
    const body = (c, p, fn) => { c.save(); if (p.jump) c.translate(0, -p.jump); c.scale(p.sx, p.sy); fn(); c.restore(); };
    return {
      ...S, root: S, frames: { ...FRAMES, ...(S.frames || {}) }, dies: true,
      draw(c, p) {
        const { n, f } = joints(p);
        body(c, p, () => {
          upper(c, p, g => { if (S.back) part(g, S, 'back', p); if (S.wings) S.wings(g, p); if (!S.offFront) { if (S.off && !S.offOver) hold(g, f[4], f[5], f[6], q => part(q, S, 'off', p), Q.gear); arms2(g, f, true); if (S.off && S.offOver) hold(g, f[4], f[5], f[6], q => part(q, S, 'off', p), Q.gear); palm(g, p, f, true); } if (S.capF) { g.save(); g.translate(sw, -sh); part(g, S, 'capF', p); g.restore(); } });
          if (!S.seated) { leg(c, p, p.ff, gap, true); leg(c, p, p.fn, -gap, false); }
          upper(c, p, g => {
            part(g, S, 'torso', p); if (S.offFront) { arms2(g, f, true); hold(g, f[4], f[5], f[6], q => part(q, S, 'off', p), Q.gear); palm(g, p, f, true); }
            g.save(); g.translate(hx + (p.nod || 0), -hh); g.rotate(p.tilt); if (hs !== 1) g.scale(hs, hs); part(g, S, 'face', p); g.restore(); if (S.front) part(g, S, 'front', p);
            const cap = () => { if (S.cap) { g.save(); g.translate(-sw, -sh); part(g, S, 'cap', p); g.restore(); } }; // a shoulder plate sits on top of the arm
            if (S.shield) { arms2(g, n); cap(); if (p.gone > .5) palm(g, p, n); else { g.save(); g.translate(n[4], n[5]); g.scale(Q.gear, Q.gear); part(g, S, 'shield', p); g.restore(); } }
            else { if (S.item && !S.itemOver) hold(g, n[4], n[5], n[6], q => part(q, S, 'item', p), Q.gear); arms2(g, n); cap(); if (S.item && S.itemOver) hold(g, n[4], n[5], n[6], q => part(q, S, 'item', p), Q.gear); palm(g, p, n); }
          });
        });
      },
      /* the swoosh behind a blow, and anything that glows */
      over(c, p) {
        const { n, f } = joints(p);
        body(c, p, () => upper(c, p, g => {
          const blow = p.anim === 'attack' ? S.kind || 'swing' : p.anim === 'own' ? S.own : null, stab = blow === 'thrust' || blow === 'thrustF', col = S.smear || '#d8cdb4', core = S.core || '#fffaf0';
          if (S.sweep && blow && (blow.startsWith('swing') || blow === 'twin' || blow === 'claw' || blow === 'slam') && p.k > .36 && p.k < .66) for (const a of blow === 'twin' || blow === 'claw' ? [n, f] : [blow === 'swingF' ? f : n]) {
            const R = S.sweep, q = p.k < .46 ? 1 : 1 - (p.k - .46) / .2, x = a[0], y = a[1], r1 = al[0] + al[1] + R, a1 = a[6] * .75 + .25, a0 = a1 + 2.5 * q;
            // the blade is gone before the eye follows: a wide breath of air, a thinner one, and the edge itself
            for (const [hue, op, thin, in_] of [[col, .16, .86, 1.05], [col, .32, .46, 1.01], [core, .66, .085, .98]]) { g.globalAlpha = op * q; g.fillStyle = hue; g.beginPath(); for (let i = 0; i <= 24; i++) { const u = lerp(a0, a1, i / 24); g.lineTo(x + sin(u) * r1 * in_, y + cos(u) * r1 * in_); } for (let i = 24; i >= 0; i--) { const t = i / 24, u = lerp(a0, a1, t), r = r1 * in_ - r1 * thin * sin(Math.min(1, t * 1.12) * PI * .5) * (t < 1 ? 1 : .8); g.lineTo(x + sin(u) * r, y + cos(u) * r); } g.fill(); } g.globalAlpha = 1;
          }
          if (S.sweep && p.k > .26 && p.k < .6 && (stab || blow === 'flurry')) { const a = blow === 'thrustF' || blow === 'flurry' && p.k > .4 ? f : n, q = blow === 'flurry' ? p.k < .4 ? 1 - Math.abs(p.k - .31) / .09 : 1 - Math.abs(p.k - .5) / .1 : p.k < .42 ? 0 : 1 - (p.k - .42) / .18; if (q > 0) { g.save(); g.translate(a[4], a[5]); g.rotate(PI - a[6]); for (const [hue, op, w] of [[col, .6, 9], [core, .95, 3.6]]) { g.globalAlpha = op * q; g.fillStyle = hue; g.beginPath(); g.moveTo(-w * q, -S.sweep * .35); g.quadraticCurveTo(0, -S.sweep * 1.1, 0, -S.sweep * 1.5); g.quadraticCurveTo(0, -S.sweep * 1.1, w * q, -S.sweep * .35); g.quadraticCurveTo(0, -S.sweep * .1, -w * q, -S.sweep * .35); g.fill(); } g.restore(); } }
          if (S.glow) S.glow(g, p, n, f);
          if (S.gaze && !p.ko && !p.blink) { g.save(); g.translate(hx + (p.nod || 0), -hh); g.rotate(p.tilt); if (hs !== 1) g.scale(hs, hs); S.gaze(g, p); g.restore(); } // light that falls out of the eyes
        }));
      }
    };
  }

  /* ---- A beast on four legs. body, head and tail are painted by the caller ----
     gait: gallop (nothing given), trot (trot: true), prowl. hock: how high the ankle sits, for everything that walks on its toes */
  const REACH = [[0, {}], [.22, { y: 5, lean: .1, sx: .9, sy: .96, open: .35, fx: -.55, tilt: -.1 }, 'o'], [.35, { y: 8, lean: .13, sx: .86, sy: .94, open: .6, fx: -.8, tilt: -.16 }], [.46, { y: -11, lean: -.2, sx: 1.17, sy: .95, open: 1, fx: 1, tilt: .1, jump: 5 }, 'i'], [.54, { y: -3, lean: .1, sx: 1.12, open: .05, fx: 1, tilt: .16 }, 'i'], [.62, { lean: .07, sx: 1.06, open: .05, fx: .8, tilt: -.3 }], [.7, { lean: .05, sx: 1.04, open: .05, fx: .7, tilt: .26 }], [.8, { lean: .02, open: .1, fx: .4, tilt: -.14 }], [1, {}]];
  function beastPose(anim, k, S) {
    const u = k * TAU, h = S.hip ?? 26, st = S.stride || 17, hi = S.lift || 9, b = S.bounce ?? 5, p = pose(anim === 'die2' ? 'die' : anim, k, S), feet = (...q) => q.map(v => step(k + v, st, hi, S.sole || S.toe || .9)); p.pitch = 0; p.reach = 0; p.tail = sin(u) * .4; p.nod = 0;
    if (anim === 'walk') {
      p.lean = 0;
      if (S.gait === 'prowl') { p.legs = feet(0, .5, .27, .77); const d = drop(k * 2 + .1); p.y = 2 + d * b * .5; p.pitch = sin(u * 2 + .4) * .035; p.sx = 1 + sin(u * 2) * .02; p.sy = 1 - d * .03; p.tilt = .1 + sin(u * 2 - .7) * .09; p.reach = cos(u * 2 - .5) * 2.4; p.tail = sin(u - .8) * .5; }
      else if (S.trot) { p.legs = feet(0, .5, .52, .02); const d = drop(k * 2); p.y = d * b; p.pitch = sin(u) * .045; p.sx = 1 + d * .025; p.sy = 1 - d * .04; p.tilt = -p.pitch + sin(u * 2 - .9) * .08; p.reach = cos(u * 2 - .6) * 2; p.tail = sin(u * 2 - .8) * .35; }
      else { p.legs = feet(0, .1, .5, .61); p.y = -b * (.5 + .5 * cos(u + .62)) * 1.25 + 1; p.pitch = .16 * sin(u + .5); p.sx = 1 + .1 * cos(u); p.sy = 1 - .07 * cos(u); p.tilt = -p.pitch * .75 + .05 * sin(u * 2); p.reach = cos(u) * 5; p.tail = -.2 + sin(u - .8) * .5; p.open = Math.max(p.open, .25); }
    } else { p.legs = [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]]; if (anim === 'idle') { p.y = 1 + sin(u) * 1.1; p.tilt = .06 + sin(u - 1) * .06 + sin(u * 2 - 1) * .05 * (S.nerve ?? 1); p.sy = 1 + sin(u) * .03; p.sx = 1 - sin(u) * .012; p.lean = 0; } }
    if (anim === 'attack') { const w = play(REACH, k, REST), f = w.fx; Object.assign(p, w, { pitch: w.lean, reach: f * 13, lean: 0 }); const g = Math.max(0, f), t = seg(k, .38, .46) * (1 - seg(k, .5, .6)); p.legs = [[f * 12 - (f < 0 ? 0 : 0), -15 * t, -.5 * t], [f * 15, -19 * t, -.6 * t], [-7 * g, 0, .35 * g], [-11 * g, 0, .4 * g]]; }
    if (anim === 'hurt') { p.pitch = -.4; p.legs = [[9, -13, -.5], [14, -18, -.6], [6, -5, -.4], [11, -10, -.5]]; p.lean = 0; p.tail = .9; }
    if (anim === 'special' || anim === 'own') { p.pitch = p.lean * .85; p.lean = 0; p.legs = [[p.fx * 4, 0, 0], [p.fx * 6, 0, 0], [-p.fx * 4, 0, 0], [-p.fx * 6, 0, 0]]; }
    if (p.fall) { // reared up by the blow, then the legs go
      const up = 1 - seg(k, .1, .3), dn = E.i(seg(k, .22, .55)), sk = sin(seg(k, .55, .8) * PI) * 3; p.pitch = -.42 * up * seg(k, 0, .08) + .16 * dn * (1 - seg(k, .6, .8)); p.y = -6 * sin(seg(k, 0, .3) * PI) + dn * (h - (S.belly ?? 15)) - sk; p.sx = 1 + dn * .06; p.sy = 1 - dn * .08; p.tilt = lerp(-.4, .62, dn); p.reach = dn * 5; p.lean = 0; p.jump = 0; p.tail = lerp(.9, -.9, dn); p.open = lerp(1, .4, dn); p.legs = [[14 * dn + 8 * up, -14 * up * (1 - dn), -.5 * up], [20 * dn + 12 * up, -18 * up * (1 - dn), -.6 * up], [-14 * dn, 0, 1.1 * dn], [-20 * dn, 0, 1.2 * dn]];
    }
    return p;
  }
  const HAUNCH = [1.9, 1.62, .98, .82, .6], SHOULDER = [1.6, 1.28, .84, .78, .62];
  function beast(S) {
    const h = S.hip ?? 26, L = S.len ?? 22, lw = S.lw ?? 8, q = S.hock || 0, ll = S.ll || (q ? [h * .52, h * .46] : [h * .55, h * .55]), pads = S.pads || S.leg;
    const leg = (c, p, i, x, far) => {
      const fore = i < 2, f = p.legs[i], tx = x + f[0], ty = f[1] - (far ? 3 : 0), a = p.pitch || 0, hx = x * cos(a) * p.sx, hy = -h + p.y + x * sin(a) - (far ? 2 : 0), own = fore && S.fleg || S.leg, col = far ? dark(own, .28) : own, r = f[2] * .8, up = q * (fore ? .72 : 1), bx = q ? (fore ? -.12 : -.4) * up : 0, by = q ? -up : -4, jx = tx + bx * cos(r) - by * sin(r), jy = ty + bx * sin(r) + by * cos(r), k = ik(hx, hy, jx, jy, ll[0], ll[1], fore ? 1 : -1);
      if (q) bent(c, S, 'hock' + i, lw * .78, [jx, jy, (jx + tx) / 2 + (fore ? .4 : -.6), (jy + ty) / 2, tx, ty - 2], (g, z) => limb(g, ...z, lw * .78, col, { shape: [.86, .8, .72, .74, .8] }));
      bent(c, S, 'leg' + i, lw, [hx, hy, k[0], k[1], jx, jy], (g, z) => { limb(g, ...z, lw, col, { shape: S.shape || (q ? fore ? SHOULDER : HAUNCH : LEG) }); if (S.greave) S.greave(g, [z[2], z[3]], [z[4], z[5]], far, fore); });
      c.save(); c.translate(tx, ty); c.rotate(f[2]); part(c, S, 'paw' + i, p, g => { if (S.hoof) S.hoof(g, far, i); else if (S.claw) hoofless(g, far ? dark(pads, .24) : pads, S.claw, S.toe || .82); else piece(g, S.paw || PAW, far ? dark(pads, .22) : pads, { dx: 1.8, dy: 1.4, w: 1.2 }); }); c.restore();
    };
    return {
      ...S, root: S, frames: { ...FRAMES, ...(S.frames || {}) }, dies: true, pose: (anim, k) => { const p = beastPose(anim, k, S); if (S.mates) S.mates(p); return p; },
      draw(c, p) {
        c.save(); if (p.jump) c.translate(0, -p.jump); leg(c, p, 1, L * .9, true); leg(c, p, 3, -L * .72, true);
        const mid = fn => { c.save(); c.translate(0, -h + p.y); c.rotate(p.pitch || 0); c.scale(p.sx, p.sy); c.translate(0, h); fn(c); c.restore(); };
        if (S.tailD) mid(g => { g.save(); g.translate(S.tailAt[0], S.tailAt[1]); g.rotate(p.tail || 0); part(g, S, 'tailD', p); g.restore(); });
        if (S.behind) mid(g => part(g, S, 'behind', p)); if (S.crew) mid(g => S.crew(g, p)); if (S.bodyFirst) { mid(g => part(g, S, 'body', p)); leg(c, p, 0, L, false); leg(c, p, 2, -L * .86, false); } else { leg(c, p, 2, -L * .86, false); leg(c, p, 0, L, false); mid(g => part(g, S, 'body', p)); }
        mid(g => { g.save(); g.translate(S.headAt[0] + p.reach * .5, S.headAt[1]); g.rotate(p.tilt); part(g, S, 'head', p); g.restore(); if (S.rider) S.rider(g, p); }); c.restore();
      },
      over(c, p) {
        if (S.glow) S.glow(c, p); if (!S.gaze || p.ko || p.blink) return; c.save(); if (p.jump) c.translate(0, -p.jump); c.translate(0, -h + p.y); c.rotate(p.pitch || 0); c.scale(p.sx, p.sy); c.translate(0, h); c.translate(S.headAt[0] + p.reach * .5, S.headAt[1]); c.rotate(p.tilt); S.gaze(c, p); c.restore();
      }
    };
  }

  /* ---- Anything that flies: wings beat down fast and come up slowly, and the body answers.
     die: it falls with its wings torn upwards; the last pictures show it on the ground ---- */
  function flyPose(anim, k, S) {
    const p = { ...REST, anim, k }, hurt = anim === 'hurt', u = k < .4 ? k / .4 * PI : PI + (k - .4) / .6 * PI, late = u - .55; p.flap = hurt ? -.7 : cos(u) * 1.12; p.tip = hurt ? -.4 : cos(late); p.y = hurt ? 0 : -sin(u - .5) * (S.bob ?? 4) * 1.25; p.sy = 1 + sin(u) * .05; p.sx = 1 - sin(u) * .035; p.tilt = sin(u - .7) * .08; p.sway = sin(u - 1); p.ko = hurt; p.open = hurt ? 1 : .15; p.s = sin(k * TAU); p.c = cos(k * TAU); p.lean = 0; p.lag = 0;
    if (anim === 'attack') { const back = seg(k, .05, .28) * (1 - seg(k, .32, .44)), w = seg(k, .32, .46) * (1 - seg(k, .62, .95)); p.open = Math.max(.15, back * .6, w); p.lean = -.3 * back + .42 * w; p.y += -6 * back + 9 * w; p.x = -7 * back + 15 * w; p.fx = seg(k, .4, .5) * (1 - seg(k, .7, .95)); p.flap = lerp(p.flap, back > .1 ? 1.15 : -.75, Math.max(back, w * .8)); p.sx *= 1 + w * .1 - back * .05; }
    if (anim === 'special') { const w = seg(k, .15, .4) * (1 - seg(k, .75, 1)), sh = sin(k * TAU * 9) * w; p.open = Math.max(.15, w); p.lean = -.26 * w + sh * .03; p.y += -7 * w + sh * 1.4; p.fx = seg(k, .4, .5) * (1 - seg(k, .7, .95)); p.flap = lerp(p.flap, 1.1 + sh * .12, w); }
    if (anim === 'die' || anim === 'die2') { const air = 1 - seg(k, .5, .62), lie = seg(k, .55, .8); p.fall = true; p.ko = k > .2; p.open = lerp(1, .5, lie); p.flap = air * (.95 + sin(k * 46) * .22) - lie * .42; p.tip = p.flap; p.tilt = -.3 * air + .35 * lie; p.lean = .1 * lie; p.y = lie * (S.low ?? 14); p.sy = 1 - .14 * lie; p.sx = 1 + .08 * lie; p.sway = 0; } air(p); p.wa = p.ko ? .3 : 1; p.wind = p.ko ? .3 : .8; return p;
  }
  const flyer = S => ({ ...S, root: S, frames: { ...FRAMES, walk: 14, idle: 14, ...(S.frames || {}) }, dies: true, pose: (a, k) => { const p = flyPose(a, k, S); if (S.mates) S.mates(p); return p; }, over(c, p) { if (S.glow) S.glow(c, p); } });

  LS.rig = { FRAMES, MOVES, GAITS, pose, play, step, drop, wave, air, ik, limb, hold, fist, talon, hoofless, part, bent, strut, loose, wag, swing: swing1, thing, person, beast, flyer, flyPose, seg, BOOT, PAW };
})();
