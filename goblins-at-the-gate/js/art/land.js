/* Trees, rocks, houses and everything else that stands about. They are painted pictures (js/art/pictures.js), one line each:
   which pictures, how wide, how far the picture reaches below its foot at (0,0), and what moves on it. Measures as in wild.js: twice board size.
   What has no picture of its own is drawn in code, in wild.js, props.js and under.js. */
(function () {
  'use strict';
  const { TAU } = LS.util, A = LS.paint, S = LS.stone, N = LS.wild, P = LS.pic, X = LS.props, { light: lit, dye } = P, { flame, blaze, smoke, pennant, lantern } = S, { watcher, perched } = N, { INK, line, disc } = A, sin = Math.sin, PI = Math.PI;
  const LAMP = '#ffc04a', FIRE = '#ff8a2c';

  /* A picture that stands at (0,0). at(u, v): a point of it, given as parts of its width and height */
  const stand = (n, w, low) => { const [pw, ph] = P.size(n), h = w * ph / pw; return { n, w, h, low, at: (u, v) => [(u - .5) * w, low - (1 - v) * h] }; };
  const show = (c, q) => P.put(c, q.n, -q.w / 2, q.low - q.h, q.w);
  /* pics: one or more names, each with its own size if it has one ('rock_2*.8'); the variant v picks one. more: what moves, sways or shines, or a function of the first picture that says so */
  function add(id, pics, w, low = 5, more = {}) {
    const L = pics.split(' ').map(s => { const [n, k = 1] = s.split('*'); return stand(n, w * k, low); }), W = Math.max(...L.map(q => q.w)), up = Math.max(...L.map(q => q.h)) - low, o = typeof more === 'function' ? more(L[0]) : more;
    X[id] = { box: { x: -W / 2 - 4, y: -up - 4, w: W + 8, h: up + low + 8 }, draw: (c, r, v = 0) => show(c, L[v % L.length]), ...o };
  }

  /* ==== Colours ==== */
  /* leaves of another season or another land, on the same trunk */
  const LEAF = .7, leaves = (n, from, col, a, dim) => dye(n, from, [['color', col, a, 0, LEAF], ...(dim ? [['multiply', dim, 1, 0, LEAF]] : [])]);
  leaves('oak_b', 'oak_4', '#3f9a34', .6); leaves('oak_d1', 'oak_1', '#2f7a44', .8, '#c4dcc8'); leaves('oak_d2', 'oak_4', '#3f7a34', .7, '#d0dcc0'); leaves('oak_r1', 'oak_1', '#d2661c', .92); leaves('oak_r2', 'oak_4', '#c24a22', .9, '#f0d8d0'); leaves('oak_a1', 'oak_1', '#8a8f6a', .86, '#dcdcd4'); leaves('oak_a2', 'oak_4', '#9a8a5c', .84, '#d8d4cc');
  leaves('oak_t1', 'oak_1', '#1f8f7c', .84, '#d4e8e4'); leaves('oak_t2', 'oak_4', '#2f8f62', .8, '#d8e8dc'); leaves('oak_g', 'oak_1', '#e0a41c', .9); leaves('oak_l', 'oak_4', '#a8b42c', .8); leaves('pine_l', 'pine_4', '#7aa82c', .7); leaves('pine_d', 'pine_1', '#2c6a58', .6, '#dce8e8');
  for (const [n, from, col, a, dim] of [['bush_d1', 'bush_1', '#2c7048', .8, '#c8dccc'], ['bush_d2', 'bush_4', '#2f6a40', .8, '#c8dccc'], ['bush_t1', 'bush_1', '#1f8a78', .84, '#dcece8'], ['bush_t2', 'bush_4', '#2a8a6a', .8, '#dcece8'], ['bush_a1', 'bush_1', '#8a8464', .88, '#dcd8d0'], ['bush_a2', 'bush_4', '#8a6a4c', .86, '#dcd0c8'], ['fern_t', 'fern_1', '#22a08c', .8, 0]]) dye(n, from, [['color', col, a], ...(dim ? [['multiply', dim]] : [])]);
  dye('toad_b', 'toad_1', [['color', '#3cb4ff', .94]]); dye('crystal_green_1', 'crystal_cyan_1', [['color', '#34d27a', .95]]); dye('coral_violet_1', 'coral_pink_1', [['color', '#8a5ae0', .9]]); dye('column_1', 'marble_2', [['multiply', '#d8cebe']]); dye('column_2', 'marble_1', [['multiply', '#d8cebe']]);
  dye('stalag_t', 'stalag_1', [['color', '#3f8a8c', .9]]); dye('stalag_d', 'stalag_1', [['color', '#7a4a52', .8], ['multiply', '#b8a4a8']]);
  for (let i = 1; i < 9; i++) { dye('rock_d' + i, 'rock_' + i, [['multiply', '#8a7f86']]); dye('rock_a' + i, 'rock_' + i, [['color', '#7a8698', .7]]); dye('rock_v' + i, 'rock_' + i, [['color', '#7c6aa4', .8]]); dye('rock_t' + i, 'rock_' + i, [['color', '#3f9a98', .8]]); dye('rock_r' + i, 'rock_' + i, [['color', '#d0622c', .9]]); dye('rock_b' + i, 'rock_' + i, [['color', '#7c4854', .8], ['multiply', '#b49ca4']]); }

  /* ==== Trees and plants ==== */
  add('oak', 'oak_1 oak_b oak_4 oak_b*.9', 122, 5, { sway: 1 }); add('oak_dark', 'oak_d1 oak_d2', 124, 5, { sway: 1 }); add('oak_rust', 'oak_r1 oak_r2', 122, 5, { sway: 1 }); add('oak_ash', 'oak_a1 oak_a2', 120, 5, { sway: 1 }); add('oak_teal', 'oak_t1 oak_t2', 122, 5, { sway: 1 }); add('oak_lime', 'oak_l', 122, 5, { sway: 1 }); add('oak_gold', 'oak_g', 122, 5, { sway: 1 });
  add('pine', 'pine_1 pine_d pine_4 pine_d*.88', 108, 5, { sway: .8 }); add('pine_lime', 'pine_l', 108, 5, { sway: .8 }); add('pine_snow', 'pine_snow_1 pine_snow_2 pine_snow_1*.86', 110, 5, { sway: .6 });
  add('dead', 'dead_3 dead_1 dead_5 dead_3*.84', 112, 5); add('crowtree', 'dead_1', 122, 5, q => ({ parts: [perched('rv', ...q.at(.2, .17), .6), perched('r2', ...q.at(.79, .12), .52)] })); add('burnt', 'burnt_1 burnt_2', 106, 5, q => ({ parts: [lit('g', ...q.at(.55, .62), 26, '#ff6a1c', { v: 3, beat: .4 }), smoke(...q.at(.5, .1), '#4c4644', .5)] }));
  add('mangrove', 'mangrove_1 mangrove_2', 134, 6, { sway: .7 });
  add('bush', 'bush_1 bush_2*.86 bush_5 bush_6*.9', 58, 4, { sway: .5 }); add('bush_dark', 'bush_d1 bush_d2', 58, 4, { sway: .5 }); add('bush_teal', 'bush_t1 bush_t2', 58, 4, { sway: .5 }); add('bush_ash', 'bush_a1 bush_a2', 56, 4, { sway: .4 }); add('bush_dry', 'bush_dry_1 bush_dry_1*.8', 58, 4, { sway: .5 }); add('bush_snow', 'bush_snow_1', 60, 4);
  add('lurk', 'lurk_1', 72, 4, q => ({ sway: .3, parts: [watcher('ey', ...q.at(.5, .55), .84, '#ffb43a', .2)] })); add('fern', 'fern_1 fern_1*.8', 62, 4, { sway: .8 }); add('reeds', 'reeds_1', 70, 6, { sway: 1.5 }); add('lily', 'lily_1 lily_1*.7', 46, 8); add('mushroom', 'toad_1 toad_1*.76', 58, 4); add('mushroom_glow', 'toad_b toad_b*.76', 58, 4, q => ({ parts: [lit('g', ...q.at(.5, .4), 34, '#5ac8ff', { v: 1.4, beat: .3 })], glow: [0, -28, 46, '#5ac8ff', .3] }));

  /* ==== Rocks ==== */
  const some = (k, n = 8) => Array.from({ length: n }, (_, i) => k + (i + 1)).join(' ');
  add('rock', some('rock_'), 74, 6); add('rock_moss', some('rock_moss_'), 78, 6); add('rock_dark', some('rock_d'), 76, 6); add('boulder_cave', some('rock_v'), 84, 6); add('boulder_teal', some('rock_t'), 84, 6); add('boulder_ash', some('rock_a'), 84, 6); add('boulder_deep', some('rock_b'), 84, 6);
  add('rock_red', 'rock_red_1 rock_r1 rock_red_2*.8 rock_r4', 82, 7); add('rock_snow', 'rock_snow_1 rock_snow_2 rock_snow_1*.76', 78, 6); add('spire', 'spire_1 spire_2', 104, 7); add('spire_low', 'rock_red_2 spire_1*.62 rock_red_1', 90, 7); add('rubble', 'rubble_1 rubble_1*.76', 86, 8); add('ice', 'ice_1 ice_1*.76', 86, 7, q => ({ parts: [lit('g', ...q.at(.5, .5), 42, '#8fd8ff', { v: 1.3, beat: .3 })], glow: [0, -34, 50, '#9fe0ff', .3] }));
  add('obsidian', 'obsidian_1 obsidian_3', 84, 7, q => ({ parts: [lit('g', ...q.at(.5, .7), 40, '#ff6a1c', { v: 2.1, beat: .34 })], glow: [0, -28, 54, '#ff6a1c', .34] })); add('cactus', 'cactus_1 cactus_2*.84', 62, 5); add('ox', 'ox_1', 70, 12); add('skulls', 'skulls_1 skulls_1*.76', 74, 7);

  /* ==== What people have built ==== */
  const window = (q, L, r = 24) => L.map(([u, v], i) => lit('w' + i, ...q.at(u, v), r, LAMP, { v: 2.3 + i * .7, beat: .2 }));
  /* sails on a windmill: four lattice blades with cloth, turning slowly, with a gust now and then */
  const sails = L => c => { for (let i = 0; i < 4; i++) A.at(c, 0, 0, i * PI / 2, g => { A.piece(g, `M${L * .2} 3 L${L} 3 L${L} ${L * .3} L${L * .2} ${L * .26} Z`, '#f2e6c8', { raw: true, ow: 4, dx: 2, dy: 3 }); for (let j = 0; j < 5; j++) line(g, `M${L * (.2 + j * .2)} 2 L${L * (.2 + j * .2)} ${L * .29}`, '#7a4f26', 3); line(g, `M${L * .2} ${L * .145} L${L} ${L * .16}`, '#7a4f26', 2.6); for (const [k, w] of [[INK, 8], ['#a06a34', 4.4]]) line(g, `M0 0 L${L * 1.04} 0`, k, w); }); disc(c, 0, 0, 9, 9, '#c8963c', { raw: true, ow: 4, dx: 3, dy: 3 }); };
  /* the wheel of the watermill is part of the picture: its face is turned inside its own outline */
  const wheel = q => { const [x, y] = q.at(.873, .632), rx = .097 * q.w, ry = .158 * q.w, tilt = .1; return { id: 'wheel', z: 1, x, y, frames: 10, rim: 0, box: { x: -rx - 5, y: -ry - 5, w: rx * 2 + 10, h: ry * 2 + 10 }, draw(c, k) { c.save(); c.clip(A.P(A.oval(0, 0, rx, ry, tilt))); c.rotate(tilt); c.scale(rx / ry, 1); c.rotate(k * TAU / 8); c.scale(ry / rx, 1); c.rotate(-tilt); P.put(c, q.n, -q.w / 2 - x, q.low - q.h - y, q.w); c.restore(); }, move: S => ({ k: S.t * .9 + sin(S.t * 2.6) * .08 }) }; };
  add('cottage', 'cottage', 126, 16, q => ({ parts: [smoke(...q.at(.72, 0), '#b8aea4', .3), ...window(q, [[.735, .6]])], glow: [26, -30, 70, LAMP, .34] }));
  add('cottage_red', 'cottage_red', 120, 16, q => ({ parts: [blaze('f1', ...q.at(.42, .3), 44, 44), blaze('f2', ...q.at(.67, .7), 15, 19, 2), smoke(...q.at(.44, 0), '#4c4644', .16)], glow: [2, -36, 130, FIRE, .5] }));
  add('farm', 'farm', 164, 20, q => ({ parts: [blaze('f1', ...q.at(.56, .36), 48, 52), blaze('f2', ...q.at(.29, .84), 24, 24, 2), blaze('f3', ...q.at(.2, .5), 13, 18, 2), smoke(...q.at(.56, 0), '#443e3c', .13)], glow: [-12, -58, 170, FIRE, .5] }));
  add('windmill', 'windmill', 116, 12, q => { const [x, y] = q.at(.5, .37); return { parts: [{ id: 'sails', z: 2, x, y, frames: 1, box: { x: -92, y: -92, w: 184, h: 184 }, draw: sails(78), move: S => ({ r: S.t * .5 + sin(S.t * 1.9) * .07 }) }, ...window(q, [[.345, .555]], 18)], glow: [-16, -60, 50, LAMP, .3] }; });
  add('watermill', 'watermill', 142, 18, q => ({ parts: [wheel(q), ...window(q, [[.26, .4], [.275, .55], [.685, .36]], 16)], glow: [-31, -46, 66, LAMP, .3] }));
  add('stilthouse', 'stilthouse', 124, 12, q => ({ parts: [smoke(...q.at(.52, .02), '#7f9a5c', .34), ...window(q, [[.3, .43]]), lantern('l1', ...q.at(.17, .52), { col: '#9dff8f' }), watcher('ey', ...q.at(.42, .83), .7, '#d8ff6a', .4)], glow: [-24, -80, 70, LAMP, .4] }));
  add('lodge', 'lodge', 136, 18, q => ({ parts: [smoke(...q.at(.69, 0), '#b8aea4', .3), ...window(q, [[.715, .57]])], glow: [26, -34, 70, LAMP, .34] })); add('cabin', 'cabin', 136, 18, q => ({ parts: [smoke(...q.at(.72, 0), '#dfe4ea', .3), ...window(q, [[.755, .65]])], glow: [30, -34, 70, LAMP, .36] })); X.cottage_snow = X.cabin;
  add('crypt', 'crypt', 100, 12, q => ({ parts: [lit('g', ...q.at(.5, .68), 46, '#7dff9e', { v: 1.6, beat: .34 }), watcher('ey', ...q.at(.5, .7), .7, '#d8ffb0', .1), perched('rv', ...q.at(.84, .36), .5)], glow: [0, -36, 100, '#7dff9e', .4] }));
  add('minegate', 'minegate', 166, 14, q => ({ parts: [lit('l', ...q.at(.72, .4), 40, LAMP, { v: 3 }), watcher('ey', ...q.at(.46, .56), .9, '#ffb43a', .15), watcher('e2', ...q.at(.52, .68), .54, '#ff6a2a', .5)], glow: [34, -56, 74, LAMP, .46] }));
  add('ruin', 'ruin', 108, 10, q => ({ parts: [perched('rv', ...q.at(.3, .07), .56), watcher('ey', ...q.at(.55, .575), .5, '#ffb43c', .3)] }));
  add('well', 'well_1', 64, 8); add('sign', 'sign_1', 58, 4); add('cart', 'cart_1', 92, 8); add('crates', 'crates_1', 78, 8); add('hay', 'hay_1 hay_1*.8', 66, 7); add('stump', 'stump_1 stump_moss_1 stump_1*.8', 66, 7); add('log', 'log_1 log_moss_1', 88, 8);
  add('statue', 'statue_1', 88, 8, q => ({ parts: [perched('rv', ...q.at(.46, .02), .5)] })); add('arch', 'arch_1 arch_2', 128, 6); add('column', 'column_1 column_1*.8 column_2*.9', 56, 6);

  /* ==== War ==== */
  const tent = (id, pic, w, u, v) => add(id, pic, w, 12, q => ({ parts: [lit('g', ...q.at(u, v), 40, FIRE, { v: 5, beat: .24 }), smoke(0, -q.h + 10, '#6d645c', .5)], glow: [0, -10, 74, FIRE, .36] }));
  tent('tent', 'tent_1', 128, .45, .7); tent('tent_red', 'tent_red_1', 124, .58, .74); tent('tent_green', 'tent_green_1', 134, .36, .74);
  add('stakes', 'stakes_1', 100, 9); add('chevaux', 'chevaux_1', 104, 8); add('catapult', 'catapult_1', 138, 8);
  add('campfire', 'campfire_1', 84, 14, q => ({ parts: [...P.moving(q).map(z => ({ ...z, glow: ['#ffa23c', 54, -18] })), smoke(0, -52, '#6d645c', .34)], glow: [0, -18, 140, FIRE, .56] }));

  /* ==== Below the ground ==== */
  const CAP = { teal: '#3ff0cc', violet: '#b07cff', amber: '#ffb03a', rose: '#ff6ab4' };
  for (const k in CAP) { const g = [0, -110, 90, CAP[k], .34]; add('cap_' + k, `cap_${k}_1 cap_${k}_1*.82`, 158, 8, q => ({ sway: .3, parts: [lit('g', ...q.at(.5, .28), 84, CAP[k], { v: 1.2, beat: .24 })], glow: g })); add(k === 'teal' ? 'caplet' : 'caplet_' + k, `cap_${k}_1 cap_${k}_1*.74`, 62, 5, q => ({ sway: .5, parts: [lit('g', ...q.at(.5, .28), 32, CAP[k], { v: 1.5, beat: .3 })], glow: [0, -42, 44, CAP[k], .3] })); }
  const GEM = { violet: '#b46cff', cyan: '#4fe4ff', red: '#ff4a2c', green: '#4fe08a' };
  for (const k in GEM) add('crystal_' + k, `crystal_${k}_1 crystal_${k}_1*.76`, 92, 8, q => ({ parts: [lit('g', ...q.at(.5, .5), 52, GEM[k], { v: 1.5, beat: .34 })], glow: [0, -42, 74, GEM[k], .4] }));
  add('stalag', 'stalag_1 stalag_1*.76', 88, 7); add('stalag_teal', 'stalag_t stalag_t*.76', 88, 7); add('stalag_dark', 'stalag_d stalag_d*.76', 88, 7); add('stalag_ash', 'stalag_ash_1 stalag_ash_1*.8', 92, 7); add('basalt', 'basalt_1 basalt_1*.8', 104, 8);
  add('marble', 'marble_2 marble_1 marble_2*.8', 74, 7); add('coral_pink', 'coral_pink_1 coral_pink_1*.76', 78, 5, { sway: .5 }); add('coral_orange', 'coral_orange_1 coral_orange_1*.76', 82, 5, { sway: .5 }); add('coral_violet', 'coral_violet_1 coral_violet_1*.76', 78, 5, { sway: .5 }); add('kelp', 'kelp_1 kelp_1*.8', 42, 4, { sway: 1.7 }); add('amphora', 'amphora_1 amphora_1*.8', 46, 6);
  add('hoard', 'hoard_1', 116, 10, q => ({ parts: [lit('g', ...q.at(.5, .6), 50, '#ffd24a', { v: 2, beat: .3 })], glow: [0, -30, 60, '#ffd24a', .3] }));
  add('dragon_skull', 'dragon_skull_1', 190, 22, q => ({ parts: [lit('e1', ...q.at(.37, .5), 30, '#35d57c', { v: 1.5, beat: .4 }), lit('e2', ...q.at(.63, .5), 30, '#35d57c', { v: 1.5, beat: .4 })], glow: [0, -90, 100, '#35d57c', .3] })); add('spine', 'spine_1', 96, 26); add('talon', 'talon_1', 92, 10); add('bonepile', 'bonepile_1 bonepile_1*.78', 88, 8); add('drake_eggs', 'drake_eggs_1', 104, 12, q => ({ parts: [watcher('ey', ...q.at(.3, .33), .7, '#ff7a2a', .42)] }));
  add('obelisk', 'obelisk_1 obelisk_1*.84', 92, 10, q => ({ parts: [lit('g', ...q.at(.52, .45), 46, '#ff3a1c', { v: 1.4, beat: .44 })], glow: [0, -70, 64, '#ff3a1c', .34] })); add('chainpost', 'chainpost_1 chainpost_2', 38, 5);
  add('forge', 'forge_1', 126, 16, q => ({ parts: [flame('f', ...q.at(.485, .38), .7, 1), lit('g', ...q.at(.38, .78), 58, FIRE, { v: 6, beat: .24 }), smoke(...q.at(.5, .1), '#4a4040', .3)], glow: [-10, -34, 96, FIRE, .5] })); add('vent', 'vent_1', 100, 9, q => ({ parts: [flame('f', ...q.at(.515, .25), .9, 1), lit('g', ...q.at(.52, .5), 50, '#ff6a1c', { v: 3, beat: .3 }), smoke(...q.at(.5, .04), '#463c3e', .3)], glow: [0, -40, 90, '#ff6a1c', .5] }));

  /* ==== The gate that has to be held. The road runs up into its open doorway. hurt: 0 whole, 1 cracked and smoking, 2 on fire ==== */
  const castle = () => stand('gate', 238, 30);
  /* cracks: dark and thin, with a light edge; arrows that somebody shot at the wall */
  const crack = (c, x, y, L, seed) => { const r = LS.util.rng(seed * 31 + 7); let d = `M${x} ${y}`, px = x, py = y; for (let i = 0; i < 5; i++) { px += (r() - .5) * L * .34; py += L / 5; d += ` L${px} ${py}`; if (i === 2) d += ` L${px + (r() - .5) * L * .5} ${py + L * .16} M${px} ${py}`; } line(c, d, 'rgba(255,250,240,.5)', 4.6, 'round', true); line(c, d, INK, 3, 'round', true); };
  const arrows = (c, q, L) => { for (const [u, v, a] of L) A.at(c, ...q.at(u, v), a, g => { for (const [k, w] of [[INK, 5.4], ['#b98a4c', 2.4]]) line(g, 'M0 0 L0 -22', k, w); A.piece(g, 'M-4 -20 L-4 -30 L0 -27 L4 -30 L4 -20 L0 -16 Z', '#d8281f', { raw: true, ow: 3, dx: 1, dy: 1 }); }); };
  LS.gate.house = {
    get box() { const q = castle(); return { x: -q.w / 2 - 6, y: q.low - q.h - 6, w: q.w + 12, h: q.h + 12 }; },
    draw(c, hurt) {
      const q = castle(), p = q.at; show(c, q); for (const u of [.345, .705]) S.torch(c, ...p(u, .7), u < .5 ? -1 : 1);
      if (hurt > 0) { for (const [u, v, L, n] of [[.2, .62, 46, 1], [.79, .5, 40, 2], [.42, .33, 30, 3], [.66, .36, 34, 5]]) crack(c, ...p(u, v), L, n); arrows(c, q, [[.24, .76, .5], [.72, .55, -.5], [.58, .31, -.2]]); }
      if (hurt > 1) { const [x, y] = p(.86, .25); c.save(); c.clip(A.P(`M${x} ${y - 58} L${x - 42} ${y + 40} L${x + 42} ${y + 40} Z`)); c.globalCompositeOperation = 'source-atop'; const g = c.createRadialGradient(x, y + 4, 4, x, y + 4, 52); g.addColorStop(0, 'rgba(24,12,16,.96)'); g.addColorStop(.6, 'rgba(34,18,24,.7)'); g.addColorStop(1, 'rgba(34,18,24,0)'); c.fillStyle = g; c.fillRect(x - 60, y - 70, 120, 130); c.restore(); A.fill(c, `M${x - 16} ${y + 6} L${x - 8} ${y - 14} L${x + 4} ${y - 6} L${x + 14} ${y - 18} L${x + 17} ${y + 10} L${x + 4} ${y + 18} L${x - 9} ${y + 15} Z`, INK, true); A.fill(c, `M${x - 11} ${y + 6} L${x - 6} ${y - 7} L${x + 4} ${y} L${x + 11} ${y - 9} L${x + 12} ${y + 8} L${x + 3} ${y + 13} L${x - 7} ${y + 11} Z`, '#ff7a1f', true); crack(c, ...p(.3, .86), 20, 8); crack(c, ...p(.1, .45), 40, 9); arrows(c, q, [[.16, .5, .7], [.63, .78, -.6], [.9, .66, -.3], [.47, .5, .24]]); }
    },
    parts(hurt) {
      const q = castle(), p = q.at, flag = (id, u, o) => pennant(id, ...p(u, .02), 26, '#d8281f', { raw: true, w: 34, h: 21, ...o });
      return [...P.moving(q), flag('fl', .136, { m: -1 }), ...(hurt < 2 ? [flag('fr', .862)] : [blaze('f1', ...p(.86, .26), 44, 46, 2), smoke(...p(.86, .02), '#4c4644', .16)]), flame('tl', ...p(.327, .645), .86), flame('tr', ...p(.723, .645), .86), lit('in', ...p(.5, .84), 46, FIRE, { v: 5, beat: .2 }), perched('rv', ...p(.5, .275), .6), ...(hurt > 0 ? [blaze('f2', ...p(.42, .29), 20, 24, 2), smoke(...p(.42, .2), '#5c5450', .4)] : [])];
    }
  };
})();
