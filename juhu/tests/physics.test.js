'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../js/physics.js');

const disc = (x, y, r, more) => Object.assign({ x, y, r, vx: 0, vy: 0 }, more);
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) - a.r - b.r;
const run = (bodies, box, steps, opts) => { for (let i = 0; i < steps; i++) P.step(bodies, box, 1 / 60, opts); };
const BOX = { w: 400, h: 600 };

test('two discs that overlap push each other apart', () => {
  const a = disc(200, 300, 40), b = disc(230, 300, 40);
  run([a, b], BOX, 60);
  assert.ok(gap(a, b) > -0.5, `still overlap by ${-gap(a, b)}`);
  assert.ok(a.x < 200 && b.x > 230, 'both gave way, in opposite directions');
});

test('a big disc gives way less than a small one', () => {
  const big = disc(200, 300, 80), small = disc(260, 300, 20);
  run([big, small], BOX, 30);
  assert.ok(Math.abs(big.x - 200) < Math.abs(small.x - 260) / 4);
});

test('two discs on exactly the same spot come apart instead of sticking', () => {
  const a = disc(200, 300, 30), b = disc(200, 300, 30);
  run([a, b], BOX, 90);
  assert.ok(gap(a, b) > -0.5);
});

test('a disc never leaves the room, however hard it is thrown', () => {
  const a = disc(200, 300, 30, { vx: 9000, vy: -7000 });
  P.step([a], BOX, 1 / 60);
  assert.ok(a.x > 300 && a.y < 200, 'it really flies');
  for (let i = 0; i < 300; i++) {
    P.step([a], BOX, 1 / 60);
    assert.ok(a.x >= 30 && a.x <= 370 && a.y >= 30 && a.y <= 570, `at ${a.x},${a.y}`);
  }
});

test('a disc held by a finger pushes the others and is not pushed itself', () => {
  const held = disc(200, 300, 40, { held: true }), other = disc(220, 300, 40);
  run([held, other], BOX, 60);
  assert.deepEqual([held.x, held.y], [200, 300]);
  assert.ok(gap(held, other) > -0.5);
});

test('falling discs settle into a pile that stays inside and does not sink into itself', () => {
  const pile = Array.from({ length: 24 }, (_, i) => disc(60 + (i % 6) * 55, 40 + Math.floor(i / 6) * 30, 24 + (i % 3) * 4));
  const box = { w: 390, h: 320 };
  run(pile, box, 600, { gravity: 1400 });
  for (const d of pile) assert.ok(d.y + d.r <= 320.01 && d.y - d.r >= -0.01);
  let worst = 0;
  for (let i = 0; i < pile.length; i++) for (let j = i + 1; j < pile.length; j++) worst = Math.min(worst, gap(pile[i], pile[j]));
  assert.ok(worst > -3, `sinks in by ${-worst}`);
  assert.ok(pile.every((d) => Math.hypot(d.vx, d.vy) < 40), 'at rest');
});

test('rooms find a place without covering each other, on a small phone and on a wide screen', () => {
  for (const box of [{ w: 320, h: 400 }, { w: 390, h: 600 }, { w: 1100, h: 640 }]) {
    const c = P.pack([9, 7, 6, 6, 5, 5, 4], box);
    assert.equal(c.length, 7);
    for (const a of c) {
      assert.ok(a.x - a.r >= -0.5 && a.x + a.r <= box.w + 0.5 && a.y - a.r >= -0.5 && a.y + a.r <= box.h + 0.5, `outside ${box.w}x${box.h}`);
      for (const b of c) if (a !== b) assert.ok(gap(a, b) > -1, `overlap ${gap(a, b)} at ${box.w}x${box.h}`);
    }
    assert.ok(c[0].r > c[6].r, 'more people, bigger circle');
    assert.ok(c[6].r >= 44, `smallest is still easy to tap at ${box.w}x${box.h}: ${c[6].r}`);
  }
});

test('with an open top discs fall in from above instead of appearing at the edge', () => {
  const a = disc(200, -120, 30);
  P.step([a], { w: 400, h: 600, open: true }, 1 / 60, { gravity: 1400 });
  assert.ok(a.y < -100, `jumped to ${a.y}`);
  run([a], { w: 400, h: 600, open: true }, 240, { gravity: 1400 });
  assert.ok(a.y > 560 && a.y <= 570, `rests on the floor, at ${a.y}`);
});

test('a loose disc can overlap the others, so you can walk up to someone', () => {
  const me = disc(200, 300, 40, { held: true, loose: true }), other = disc(230, 300, 40);
  run([me, other], BOX, 60);
  assert.equal(other.x, 230);
});
