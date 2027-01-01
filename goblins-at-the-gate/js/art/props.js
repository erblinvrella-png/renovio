/* What people and goblins have built, and what the war has left of it. Drawn like everything in wild.js:
   twice board size, feet at (0,0); r is a seeded generator, v a variant 0..3; parts move by themselves; glow is a light. */
(function () {
  'use strict';
  const { lerp } = LS.util, A = LS.paint, S = LS.stone, G = LS.grim, N = LS.wild, { INK, piece, fill, line, slab, rod, light, oval, at } = A, { skull } = G, { add, shard, SNOW } = N;
  const { round, ring, spikes, timber, rock, blaze, smoke, cage, growth, crackIn } = S, { DWOOD, IRON } = S;
  const { odd } = G;
  /* whatever covers the land lies on this too: snow with a ragged lower edge */
  const snow = (c, x, y, w, h = 6) => { let d = `M${x - w} ${y + 3} Q${x - w * .5} ${y - h} ${x} ${y - h * .8} Q${x + w * .6} ${y - h * .7} ${x + w} ${y + 3}`; const n = Math.max(3, Math.round(w / 5)); for (let i = 0; i < n; i++) { const a = lerp(w, -w, (i + .5) / n), e = lerp(w, -w, (i + 1) / n); d += ` L${x + a} ${y + 4 + odd(i + x) * 6} L${x + e} ${y + 2}`; } piece(c, d + ' Z', SNOW, { ow: 2.8, s: .22, l: 0, dx: 3, dy: 2 }); };
  const feet = (c, w, y = 7) => { for (const [x, s] of [[-w, .8], [w * .96, .9], [-w * .72, .6], [w * .6, .66]]) growth(c, x, y + s * 2, s); };

  /* ==== The war ==== */
  add('gibbet', 84, 150, 138, (c, r) => { const b = '#5f4a3a'; for (const [x, y] of [[-20, 6], [-6, 9], [-13, 11]]) rock(c, x, y, 8, 6, '#6c7072', x + 30); timber(c, -13, 6, -11, -120, 6.4, b); timber(c, -20, -114, 26, -118, 6, b, { bolts: true }); timber(c, -11, -88, 10, -114, 4.4, b); feet(c, 24, 8); }, { parts: [cage('cg', 17, -112, 1.36)] });

  /* ==== Under the hills ==== */
  /* the snow took them where they stood */
  add('frozen', 96, 128, 110, (c, r, v) => { const m = '#5d6a78', ice = 'M-30 10 L-34 -18 L-27 -60 L-15 -92 L5 -101 L22 -86 L30 -46 L33 -14 L28 10 L8 14 L-10 13 Z'; piece(c, ice, '#9cc3da', { ow: 4, dx: 12, dy: 3, s: .34, l: 0 });
    at(c, -1, 3, v & 1 ? -.07 : .06, g => { const D = '#22303f'; fill(g, 'M16 2 L18 -86 L21 -96 L24 -86 L21 2 Z', D); fill(g, 'M-12 1 L-11 -30 L-17 -54 L-11 -66 L-7 -69 L-9 -78 L-4 -87 L5 -87 L10 -78 L8 -69 L12 -66 L21 -48 L18 -42 L12 -50 L12 -30 L14 1 L4 1 L0 -26 L-4 1 Z', D); fill(g, 'M-9 -32 L-14 -53 L-9 -63 L8 -63 L12 -53 L9 -32 Z', m); fill(g, 'M-7 -78 L-3 -84 L4 -84 L8 -78 L6 -70 L-5 -70 Z', light(m, .12)); fill(g, 'M-5.4 -77 L7 -77 L6 -73.6 L-4.6 -73.6 Z', INK, true); fill(g, 'M-26 -52 L-11 -55 L-10 -36 L-17 -25 L-26 -33 Z', '#4a5d7c'); line(g, 'M-26 -52 L-11 -55 L-10 -36 L-17 -25 L-26 -33 Z M-18 -54 L-18 -27', D, 2); line(g, 'M-10 -20 L-9 -4 M10 -20 L9 -4', light(m, .1), 3); });
    fill(c, 'M-30 -20 L-23 -58 L-13 -86 L-7 -89 L-16 -52 L-20 -10 Z', 'rgba(236,250,255,.5)', true); fill(c, 'M16 -84 L24 -50 L26 -12 L20 -12 L17 -48 L10 -86 Z', 'rgba(236,250,255,.22)', true); line(c, 'M12 -92 L6 -68 L16 -50 L10 -26 L18 -8 M-24 -40 L-8 -34', 'rgba(240,252,255,.75)', 1.6, 'round', true);
    shard(c, -32, 10, 7, 32, -.34, '#86a9bf'); shard(c, 35, 11, 7, 28, .36, '#7c9fb6'); shard(c, 21, 14, 5, 17, .2, '#93b5ca'); shard(c, -18, 14, 5, 14, -.2, '#93b5ca'); snow(c, 3, -98, 15, 6); }, { glow: [0, -46, 52, '#8fd0ff', .28] });

  /* ==== The gate that has to be held. The road runs up into its open doorway. ==== */
  const arrows = (c, list) => { for (const [x, y, a] of list) at(c, x, y, a, g => { rod(g, 0, 0, 0, -18, '#7d6240', 1.8, { ow: 2.5 }); piece(g, 'M-3.4 -17 L-3.4 -25 L0 -22.6 L3.4 -25 L3.4 -17 L0 -14.6 Z', '#7a2a24', { ow: 2.2, s: 0, l: 0 }); }); };
  LS.gate = {
    /* the beacon of the last map: a bowl of fire on a broken tower */
    beacon: { box: { x: -92, y: -184, w: 184, h: 214 }, draw(c, hurt) { const q = '#6f6a6c'; for (const [x, y, w, h] of [[-52, 6, 26, 30], [50, 8, 28, 26], [-20, 14, 26, 18], [22, 15, 24, 16]]) N.crag(c, () => .4, x, y, w, h, '#574f50'); for (let i = 0; i < 4; i++) slab(c, -20 + i * 2, 16 - i * 7, 40 - i * 4, 8, light(q, .05 * i), 1, { dx: 4, dy: 3 }); round(c, 0, -2, 33, 23, 74, q, { seed: 6 }); ring(c, 0, -36, 29, 7, IRON, { drop: 5, studs: 11 }); for (const m of [-1, 1]) { piece(c, `M${m * 20} -62 C${m * 46} -66 ${m * 56} -88 ${m * 48} -112 C${m * 45} -92 ${m * 34} -82 ${m * 20} -80 Z`, IRON, { ow: 4, dx: 4, dy: 3 }); G.chain(c, m * 40, -92, m * 58, -10, 13, IRON, m * 5); } piece(c, 'M-40 -98 L-33 -80 L-18 -68 L18 -68 L33 -80 L40 -98 Q0 -86 -40 -98 Z', '#555c65', { ow: 4.4, dx: 8, dy: 4 }); spikes(c, 0, -97, 40, 9, 15, IRON); piece(c, oval(0, -98, 39, 10.6), '#7e868d', { ow: 4, s: 0 }); fill(c, oval(0, -97, 32, 7.6), '#ff7a1f', true); fill(c, oval(-2, -96, 20, 4.4), '#ffd06a', true); at(c, 0, -52, 0, g => skull(g, 0, 0, 1.6, 0, { crack: true })); for (const m of [-1, 1]) at(c, m * 40, 14, m * .12, g => { rod(g, 0, 4, 0, -36, DWOOD, 3); G.skull(g, 0, -40, .9, 0); }); if (hurt > 0) { crackIn(c, -12, -66, 46, q, 1); crackIn(c, 14, -60, 40, q, 4); } if (hurt > 1) arrows(c, [[-20, -30, .5], [18, -48, -.4]]); }, parts: hurt => [blaze('big', 0, -95, [58, 52, 40][hurt], [82, 58, 34][hurt]), smoke(0, -164, '#4c4644', .22)] }
  };
})();
