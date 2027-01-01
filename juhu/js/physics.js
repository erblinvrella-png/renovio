/* Discs that bump into each other. Used for Rooms and for the pile on the Pro page.
   A disc is { x, y, r, vx, vy, held?, loose? }; a held disc (under a finger) moves the others but is not moved,
   a loose one can overlap them. A box with open: true has no ceiling. */
(function (root, make) {
  var api = make();
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Physics = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';
  var ROUNDS = 8;

  function keepIn(d, box, bounce) {
    if (d.x < d.r) { d.x = d.r; if (d.vx < 0) d.vx *= -bounce; }
    if (d.x > box.w - d.r) { d.x = box.w - d.r; if (d.vx > 0) d.vx *= -bounce; }
    if (d.y < d.r && !box.open) { d.y = d.r; if (d.vy < 0) d.vy *= -bounce; }
    if (d.y > box.h - d.r) { d.y = box.h - d.r; if (d.vy > 0) d.vy *= -bounce; }
  }

  /* One moment in time. opts: gravity (px/s²), pull ({x, y, k} towards a point), drag (per second), bounce (0–1) */
  function step(discs, box, dt, opts) {
    opts = opts || {};
    var bounce = opts.bounce == null ? 0.35 : opts.bounce, keep = Math.exp(-(opts.drag == null ? 1.6 : opts.drag) * dt);
    var i, j, k, a, b;
    for (i = 0; i < discs.length; i++) {
      a = discs[i];
      if (a.held) continue;
      if (opts.gravity) a.vy += opts.gravity * dt;
      if (opts.pull) { a.vx += (opts.pull.x - a.x) * opts.pull.k * dt; a.vy += (opts.pull.y - a.y) * opts.pull.k * dt; }
      a.vx *= keep; a.vy *= keep;
      a.x += a.vx * dt; a.y += a.vy * dt;
      keepIn(a, box, bounce);
    }
    for (k = 0; k < ROUNDS; k++) {
      for (i = 0; i < discs.length; i++) for (j = i + 1; j < discs.length; j++) {
        a = discs[i]; b = discs[j];
        if (a.loose || b.loose) continue;
        var dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy), deep = a.r + b.r - dist;
        if (deep <= 0) continue;
        if (dist < 1e-4) { var turn = i * 2.4 + j; dx = Math.cos(turn); dy = Math.sin(turn); dist = 1; }
        dx /= dist; dy /= dist;
        var ma = a.held ? 0 : 1 / (a.r * a.r), mb = b.held ? 0 : 1 / (b.r * b.r), sum = ma + mb;
        if (!sum) continue;
        a.x -= dx * deep * ma / sum; a.y -= dy * deep * ma / sum;
        b.x += dx * deep * mb / sum; b.y += dy * deep * mb / sum;
        var closing = ((b.vx || 0) - (a.vx || 0)) * dx + ((b.vy || 0) - (a.vy || 0)) * dy;
        if (closing < 0) {
          var hit = -(1 + (closing < -60 ? bounce : 0)) * closing / sum;
          if (!a.held) { a.vx -= hit * ma * dx; a.vy -= hit * ma * dy; }
          if (!b.held) { b.vx += hit * mb * dx; b.vy += hit * mb * dy; }
        }
      }
      for (i = 0; i < discs.length; i++) if (!discs[i].held) keepIn(discs[i], box, 0);
    }
  }

  /* Finds a size and a place for one circle per number: more people, bigger circle. */
  function pack(counts, box) {
    var weight = counts.map(function (n) { return Math.pow(n + 2, 0.8); });
    var total = weight.reduce(function (a, b) { return a + b * b; }, 0), fill = 0.66, out, ok;
    do {
      var unit = Math.sqrt(box.w * box.h * fill / (Math.PI * total)), most = Math.min(box.w * 0.34, box.h * 0.34);
      out = weight.map(function (w, i) {
        var turn = i * 2.39996, far = Math.sqrt(i) * 0.18;
        return { x: box.w * (0.5 + Math.cos(turn) * far), y: box.h * (0.5 + Math.sin(turn) * far), r: Math.min(most * (1 - i * 0.012), w * unit), vx: 0, vy: 0 };
      });
      for (var s = 0; s < 420; s++) step(out, box, 1 / 60, { drag: 5, bounce: 0, pull: { x: box.w / 2, y: box.h / 2, k: 5 } });
      for (s = 0; s < 60; s++) step(out, box, 1 / 60, { drag: 9, bounce: 0 });
      ok = out.every(function (a, i) { return out.every(function (b, j) { return i >= j || Math.hypot(a.x - b.x, a.y - b.y) > a.r + b.r - 0.8; }); });
      fill -= 0.03;
    } while (!ok && fill > 0.2);
    return out;
  }

  return { step: step, pack: pack };
});
