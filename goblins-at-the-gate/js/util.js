/* Goblins at the Gate – shared helpers.
   Every file adds to one namespace, LS, so the game runs straight from disk with no build step. */
(function (root) {
  'use strict';
  const LS = root.LS = root.LS || {};

  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = {
    inOut: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
    out: t => 1 - Math.pow(1 - t, 3),
    in: t => t * t * t,
    back: t => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
    bounce: t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; }
  };

  /* Small seeded generator (mulberry32) so scenery is the same every visit. */
  function rng(seed) {
    let a = seed >>> 0;
    const next = () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    next.range = (lo, hi) => lo + (hi - lo) * next();
    next.int = (lo, hi) => Math.floor(lo + (hi - lo + 1) * next());
    next.pick = arr => arr[Math.floor(next() * arr.length)];
    next.chance = p => next() < p;
    return next;
  }

  /* Distance on the ground. The board is seen at an angle, so up/down counts for more. */
  const TILT = 1.35;
  const gdist = (ax, ay, bx, by) => Math.hypot(ax - bx, (ay - by) * TILT);

  /* How far the barrel of a mortar leans over (from upright, in radians) when it aims at angle a */
  const lean = a => .1 + a * .8;
  LS.util = { TAU, clamp, lerp, ease, rng, gdist, lean, TILT };
})(typeof window !== 'undefined' ? window : globalThis);
