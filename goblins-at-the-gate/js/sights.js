/* What the newer towers and the powers look like: one entry for every piece of news from the battle (effects.js asks here first),
   and what has to be drawn all the time: fire that pours out of a dragon, griffins, chains, walls, the light of a power. Mixed into the view. */
(function () {
  'use strict';
  const { TAU, clamp, lerp, ease, TILT } = LS.util, A = LS.paint, { light, alpha } = A, SKY = LS.SKY, { STUFF } = LS.gore, W = LS.board.W, R = Math.random, rr = (a, b) => a + (b - a) * R(), pick = a => a[(R() * a.length) | 0], cos = Math.cos, sin = Math.sin, { gdist } = LS.util;
  const GOLD = '#e8bd62', HOT = '#ff8a2c', FROST = '#a9d8ec', SOUL = '#6fe6d2', BREEZE = '#d4e2de', SMOKE = '#241d22', EMBERS = ['#ffb84a', '#ff7a1c', '#ffe3a0'], SNOW = ['#d6ecf6', '#ffffff', '#a9d8ec'], STONES = ['#a39a8c', '#7d7468', '#5d564c'];
  const round = (n, fn) => { for (let i = 0; i < n; i++) { const a = (i + R() * .6) / n * TAU; fn(cos(a), sin(a), i); } };

  /* ---- News ---- */
  const SEE = LS.sights = {
    /* A ring of snow that runs out from a tower, or a ring of ice that holds everybody in it */
    pulse(e) {
      const { x, y, r } = e, ice = e.kind === 'ice', T = ice ? .62 : .8; this.ring(x, y, r, FROST, ice ? .7 : .5, ice ? 14 : 7); round(ice ? 26 : 12, (a, b) => this.add({ k: 'star', x: x + a * 20, y: y + b * 14, z: rr(6, 40), vx: a * r / T, vy: b * r / T / TILT, vz: rr(-20, 10), T, s: rr(3, 7), vr: rr(-5, 5), col: pick(SNOW) })); this.flare(x, y, LS.muzzle(e.tower)[1], ice ? 120 : 60, '#7fcbf0', .35);
      if (!ice) return; this.ring(x, y, r * .8, '#ffffff', .55, 5, -.06); round(14, (a, b, i) => { const q = r * (i % 2 ? .6 : .88); this.add({ k: 'later', at: i % 2 ? .1 : .18, T: .5, fn: () => this.burst('frosty', x + a * q, y + b * q / TILT, rr(.7, 1.1), .4, 6) }); }); this.burst('frost', x, y + 6, r / 84, .8); this.fumes(x, y, 6, 8, 11, '#8fb6c8', r * .6); this.quake(3); this.kick(0, 3); this.bang(x, y - 130, 'ice', .5);
    },
    shatter(e) { const { x, y, r } = e; this.burst('frosty', x, y, r / 46, .42, 12); this.ring(x, y, r, '#e6f8ff', .4, 6); this.bits(x, y, 18, STUFF.ice.chips, 16, 210); this.toss(x, y, 16, ['ice', 'ice', 'ice'], 0, .9, .6); this.flare(x, y, 14, r * 1.3, '#9adfff', .3); this.kick(0, 2); this.bang(x, y - 50, 'ice', .35); },
    /* A bolt that has gone through everybody and now stands in the ground */
    stuck(e) { if (e.air) return; this.add({ k: 'gear', id: 'speared', x: e.x, y: e.y, z: 3, T: rr(4, 5.5), r: Math.atan2(sin(e.a) / TILT + .42, Math.abs(cos(e.a)) + .1), flip: cos(e.a) < 0, s: 1, lie: 1, stuck: 1 }); this.puffs(e.x, e.y, 4, this.earth(), .8, 3, true); this.clods(e.x, e.y, 5, 110); },
    /* The weight of a Quake Hammer comes down */
    quake(e) {
      const { x, y, r, k } = e, t = e.tower, n = e.after ? 7 : 15, hot = t.s.id === 'titan'; this.ring(x, y, r, this.earth(), .46, e.after ? 6 : 13); this.burst('dust', x, y + 4, e.after ? 1.1 : 1.7 * Math.sqrt(k), .6); this.clods(x, y + 6, n, 130 + 60 * k); this.quake(e.after ? 1.6 : 3 * k); this.kick(0, e.after ? 1.6 : 3.4 * k);
      round(n, (a, b) => { const q = rr(.4, .96) * r, X = x + a * q, Y = y + b * q / TILT; this.add({ k: 'later', at: q / 620, T: .6, fn: () => { this.puffs(X, Y, 1, this.earth(), .9, 3, true); this.clods(X, Y, 2, 100); if (hot && R() < .6) { this.flare(X, Y, 4, 34, HOT, .35); this.sparks(X, Y, 5, 3, '#ffc46a', 130); } } }); });
      if (e.after) return; this.stain(x, y + 4, r * .5, 5, 'crack'); this.halt(.03); this.bang(x, y - 110, 'bash', k > 1.5 ? .9 : .3); if (k > 1.5) { this.ring(x, y, r * 1.1, light(this.earth(), .4), .5, 7, -.08); this.toss(x, y, 10, ['stone', 'stone'], 0, 1, .7); }
    },
    /* A blow on the bell: everybody hears it */
    toll(e) { const { x, y, r } = e, z = LS.muzzle(e.tower)[1]; this.burst('toll', x, y, 1.05, .6, z); this.flare(x, y, z, 90, '#ffd76a', .3); for (let i = 0; i < (e.run ? 4 : 2); i++) this.ring(x, y, r, e.run ? '#a673ff' : '#f0cf7a', .7 + i * .14, 8, -i * .13); this.quake(e.run ? 4 : 2); this.kick(0, e.run ? 4 : 2); this.bang(x, y - z - 30, 'bell', e.run ? 1.3 : .5); },
    breath(e) { const [x, y] = this.mouth(e.tower); this.flare(x, y, 0, 70, '#ff9a3c', .3); this.sparks(x, y, 0, 8, '#ffc46a', 190); this.kick(-e.tower.face, 1.6); },
    firering(e) { LS.effects.on.call(this, { t: 'blaze', x: e.x, y: e.y, r: e.r }); },
    /* Roots take hold of somebody's feet */
    snare(e) { const f = e.foe; f.rootT = this.t; f.thorny = 1; this.burst('earth', e.x, e.y, f.big ? 1.1 : .7, .4); this.clods(e.x, e.y, 5, 110); this.burst('thorny', e.x, e.y, f.big ? 1 : .7, .26, 12); if (R() < .4) this.burst('leaf', e.x, e.y, .6, .6, 10); },
    /* The dead come up, on our side this time */
    raise(e) { const u = e.unit; u.seen = this.t; this.burst('earth', e.x, e.y, .9, .45); this.clods(e.x, e.y, 8, 120); this.flare(e.x, e.y, 20, 64, '#5fe08a', .6); this.add({ k: 'pillar', x: e.x, y: e.y + 2, T: .7, s: 15, col: '#5fe08a' }); this.puffs(e.x, e.y, 3, '#3f9c6e', .7, 6); },
    wisp(e) { for (let i = 0; i < 4; i++) this.add({ k: 'puff', x: e.x + rr(-6, 6), y: e.y, z: e.z + rr(-4, 8), vz: rr(20, 50), T: rr(.4, .7), s: rr(3, 6), i: i % 3, col: '#2f9c92' }); },
    pyre(e) { this.explode(e.x, e.y, e.z + (e.z ? 0 : 6), e.r * .9); this.embers(e.x, e.y, e.z + 8, 6, 26); this.kick(0, 1.4); },
    grab(e) { const f = e.foe; f.ghost = null; e.bird.cry = .6; this.puffs(e.x, e.y + 2, 6, this.earth(), 1, 3); this.feathers(e.x, e.y - 20, 5, ['#8a5a32', '#cdbb98', '#ffffff']); this.kick(0, 2); this.word(e.x, e.y - f.h - 20, 'UP!', '#f0d79a', 19, .7); },
    screech(e) { if (!e.r) return false; e.bird.cry = .8; for (let i = 0; i < 3; i++) this.ring(e.x, e.y - e.z * (1 - i * .3), e.r, '#ffe3a0', .6 + i * .12, 7, -i * .1); this.word(e.x + 12, e.y - e.z - 44, 'SKREEE!', '#ffe3a0', 24, .9); this.quake(2); },
    firefall(e) { const { x, y, r } = e; this.explode(x, y, 0, r, true); this.burst('plume', x, y, r / 52, .7, 8); this.ring(x, y, r * 1.2, '#ffd9a0', .45, 9); this.embers(x, y, 6, e.big ? 26 : 12, r); this.quake(e.big ? 6 : 2.4); this.kick(0, e.big ? 6 : 2.6); if (e.big) { this.halt(.05); this.flare(x, y, 20, 230, HOT, .7); this.bang(x, y - 70, 'boom', 1.2); } },
    reborn(e) { this.burst('plume', e.x, e.y, 1, .7, e.z); this.flare(e.x, e.y, e.z, 120, '#ffc46a', .7); this.embers(e.x, e.y, e.z, 12, 20); this.ring(e.x, e.y - e.z, 50, '#ffd9a0', .5, 6); },
    /* A beat of the drum: soft, because it comes again and again */
    beat(e) { const { x, y, r } = e, t = e.tower, loud = e.n % 5 === 0 && t.s.fifth; this.ring(x, y, r, loud ? '#ff8a2c' : t.s.mend ? '#ffe48a' : '#ffb648', loud ? .68 : .58, loud ? 34 : e.hit ? 26 : 15); this.ring(x, y, r * .84, '#fff2cc', .55, loud ? 16 : e.hit ? 12 : 7, -.07); if (loud) { this.quake(2.4); this.kick(0, 2.4); this.puffs(x, y, 7, this.earth(), 1.1, 3, true); this.bang(x, y - 110, 'drum', .7); } else if (e.hit) this.puffs(x, y + 4, 2, this.earth(), .7, 3, true); },
    /* The war horn: a wave of gold that runs to every tower it reaches */
    warhorn(e) { const t = e.tower, z = LS.muzzle(t)[1]; this.waves(t.x, t.y - 20, 190, GOLD, 8); this.flare(t.x, t.y, z, 80, '#ffc46a', .4); if (e.towers) for (const { tower: q } of this.b.plots) { if (!q || q === t || gdist(q.x, q.y, t.x, t.y) > e.r) continue; this.add({ k: 'mote', x: t.x, y: t.y - z, x2: q.x, y2: q.y - 60, T: .45, col: GOLD }); this.add({ k: 'later', at: .42, T: .6, fn: () => { this.flare(q.x, q.y, 50, 80, '#ffc46a', .4); this.stars(q.x, q.y, 20, 6, '#ffe0a0', 30); } }); } this.word(t.x, t.y - z - 40, 'AHOOOO!', '#f0cf7a', 21, 1); },
    /* Pulled out of the sky, and up again */
    down(e) { const f = e.foe; f.landT = .2; this.add({ k: 'later', at: .2, T: .5, fn: () => { this.puffs(f.x, f.y + 2, f.big ? 9 : 5, this.earth(), f.big ? 1.3 : .9); this.burst('dust', f.x, f.y, f.big ? 1.5 : .9, .45); this.quake(f.big ? 3 : 1.2); this.bang(f.x, f.y - 50, 'bash', .5); } }); },
    up(e) { this.puffs(e.foe.x, e.foe.y, 5, this.earth(), .9, 3, true); },
    land(e) { if (!e.hard) return false; const f = e.foe; f.landT = .3; this.burst('dust', f.x, f.y, 1.3, .5); this.clods(f.x, f.y, 7, 130); this.ring(f.x, f.y, 44, this.earth(), .35, 6); this.quake(2); this.kick(0, 2.6); this.bang(f.x, f.y - 50, 'bash', 1); },

    /* ---- What heroes have learned ---- */
    last(e) { const u = e.unit; this.ring(u.x, u.y, 70, '#ff6a3c', .6, 9); this.flare(u.x, u.y, 30, 110, '#ff7a3c', .6); this.embers(u.x, u.y, 10, 14, 18); this.word(u.x, this.head(u) - 18, 'NOT YET!', '#ff9a6a', 20, 1.3); this.kick(0, 3); },
    secondwind(e) { const u = e.unit; this.ring(u.x, u.y, 56, '#b9f0c0', .6, 7); this.stars(u.x, u.y, 4, 10, '#d8ffd0', 22); this.flare(u.x, u.y, 26, 84, '#7fe09a', .5); this.word(u.x, this.head(u) - 16, 'Second wind!', '#b9f0c0', 17, 1.1); },
    echo(e) { const u = e.unit, col = this.hue(u); this.ring(u.x, u.y, 62, col, .5, 5); this.ring(u.x, u.y, 84, light(col, .4), .6, 3, -.1); this.word(u.x, this.head(u) - 16, 'Echo!', light(col, .3), 17, 1); },

    /* ---- Powers ---- */
    winter(e) {
      const { x, y, r } = e; this.mood({ col: '#8fc8e8', a: .2, T: .9 }); this.waves(x, y, r, FROST, 12); this.flare(x, y, 20, r * 1.9, '#7fcbf0', .6); this.quake(4); this.kick(0, 5); this.bang(x, y - 90, 'ice', 1.3); this.fumes(x, y, 6, 12, 14, '#8fb6c8', r * .6);
      for (const [q, n, at] of [[.24, 5, 0], [.58, 10, .08], [.92, 15, .16]]) round(n, (a, b) => this.add({ k: 'later', at: at + R() * .05, T: .6, fn: () => this.burst('frost', x + a * r * q, y + b * r * q / TILT, rr(.34, .5), .9) })); round(40, (a, b) => this.add({ k: 'star', x: x + a * r * R(), y: y + b * r * R() / TILT, z: rr(60, 190), vz: rr(-120, -60), vx: rr(-24, 24), T: rr(.9, 1.7), s: rr(3, 7), vr: rr(-4, 4), col: pick(SNOW) }));
    },
    storm() { this.mood({ col: '#0b0f2c', a: .5, T: 1.2 + 1.6, in: .2, rain: 1 }); this.quake(3); },
    strike(e) {
      const { x, y, big } = e, z = e.z || 0, Y = y - (z ? z + 14 : 0); this.add({ k: 'bolt', pts: [[x + rr(-60, 60), y - 520], [x + rr(-14, 14), y - 250], [x, Y]], T: big ? .42 : .28, seed: R() * 99, col: '#ffe9b0', w: big ? 3.2 : 1.9 }); this.burst('zap', x, y, big ? 2.2 : 1.3, .3, z + 6); this.flare(x, y, z + 8, big ? 220 : 100, '#ffd98a', big ? .45 : .3); this.mood({ col: '#fff6dc', a: big ? .3 : .12, T: .14 }); this.quake(big ? 7 : 2.4); this.kick(0, big ? 7 : 2.4); if (big) { this.halt(.06); this.bang(x, y - 90 - z, 'boom', 1.3); } if (z) return; this.ring(x, y, big ? 90 : 42, '#ffe9b0', .35, big ? 9 : 5); this.stain(x, y, big ? 44 : 22, 5); if (big) this.clods(x, y, 12, 190);
    },
    /* First light: it comes from one side and runs over the whole field */
    daybreak() { this.mood({ col: '#ffd27a', a: .2, T: 1.9, in: .35, rays: 1 }); this.ring(640, 360, 720, '#ffe9b8', 1.1, 16); for (const u of this.b.units) { if (u.dead || u.wall) continue; this.add({ k: 'pillar', x: u.x, y: u.y, T: 1, s: 18, col: '#ffe0a0', t: -R() * .3 }); this.stars(u.x, u.y, 0, 6, '#ffe9b8', 16); } },
    hope() { const g = this.b.map.goal; this.ring(g[0], g[1], 90, '#ffb0a0', .7, 8); this.flare(g[0], g[1], 60, 130, '#ff9a7a', .7); this.stars(g[0], g[1], 40, 10, '#ffd6c8', 40); this.word(g[0], g[1] - 130, '+1 life', '#ffb9a6', 26, 1.6); },
    wall(e) { this.quake(3.4); this.kick(0, 4); this.burst('earth', e.x, e.y, 1.5, .5); this.clods(e.x, e.y, 16, 170); this.puffs(e.x, e.y, 9, this.earth(), 1.4, 3, true); },
    crumble(e) { const { x, y } = e; this.burst('dust', x, y, e.fall ? 2 : 1.4, .6); this.bits(x, y, 18, STONES, e.fall ? 26 : 14, e.fall ? 210 : 130); this.toss(x, y, 20, e.fall ? ['stone', 'stone', 'stone', 'stone', 'stone', 'stone'] : ['stone', 'stone', 'stone'], 0, e.fall ? 1.3 : .7, .9); this.quake(e.fall ? 5 : 2); this.kick(0, e.fall ? 5 : 2); if (e.fall) { this.ring(x, y, 78, this.earth(), .4, 9); this.bang(x, y - 60, 'bash', 1.2); } },
    kingshorn() { const g = this.b.map.goal; this.mood({ col: '#ffb84a', a: .13, T: 1.1, in: .2 }); for (let i = 0; i < 4; i++) this.ring(g[0], g[1], 980, GOLD, 1.3 + i * .12, 16 - i * 2, -i * .16); for (const p of this.b.plots) { const t = p.tower; if (!t) continue; this.add({ k: 'later', at: Math.hypot(t.x - g[0], t.y - g[1]) / 1300, T: 1.3, fn: () => { this.flare(t.x, t.y, 56, 104, '#ffb84a', .5); this.stars(t.x, t.y, 20, 9, '#ffe0a0', 36); this.ring(t.x, t.y, 64, GOLD, .5, 7); } }); } this.quake(3); this.word(g[0], g[1] - 150, 'AHOOOOO!', '#f6d68a', 28, 1.5); },
    /* The wind goes back up the road, and takes everybody along */
    wind(e) {
      const { x, y, r } = e, all = r > 600, n = all ? 90 : 42, g = this.b.map.goal, way = all ? Math.atan2(360 - g[1], 640 - g[0]) : Math.atan2(y - g[1], x - g[0]), a = cos(way), b = sin(way) * .6; this.mood({ col: '#cfe0e4', a: .12, T: .8 }); this.quake(all ? 6 : 4); this.kick(Math.sign(a), 6); if (!all) this.waves(x, y, r, BREEZE, 8);
      for (let i = 0; i < n; i++) { const X = all ? rr(0, 1280) : x + rr(-1, 1) * r, Y = all ? rr(30, 720) : y + rr(-.7, .7) * r; this.add({ k: 'spark', x: X - a * 90, y: Y - b * 90, z: rr(6, 90), vx: a * rr(420, 900), vz: -b * rr(420, 900), T: rr(.35, .7), t: -R() * .3, col: pick([BREEZE, '#ffffff', '#b9ccd0']) }); if (i % 3 === 0) this.add({ k: 'puff', x: X, y: Y, z: 4, vx: a * rr(160, 380), vy: b * rr(160, 380), vz: rr(6, 30), T: rr(.5, 1), s: rr(6, 13), r: R() * 6, i: i % 3, col: pick([this.earth(), '#d8e2e2']) }); if (e.hail && i % 2) this.add({ k: 'bit', x: X, y: Y, z: rr(120, 260), vx: a * 160, vz: -rr(260, 420), g: 300, T: 1.1, r: R() * 6, vr: 9, s: rr(1.8, 3.6), col: pick(SNOW), i: i % 4 }); } if (e.hail) this.bang(x, y - 60, 'ice', .8);
    }
  };
  /* Blows and misses of the new shots. Y, z: where the burst goes. */
  LS.blows = {
    ice(e, x, Y, z) { this.wound(e, 2, .7); this.burst('frosty', x, Y, .6 + (e.r || 24) / 70, .36, z); this.ring(x, e.y + 14, Math.max(30, e.r || 0), FROST, .34, 4); this.bits(x, Y, z, STUFF.ice.chips, 5, 110); this.flare(x, Y, z, 40, '#7fcbf0', .26); if (e.frozen) { this.burst('frost', x, e.y + 20, .5, .7); this.bang(x, e.y - 28, 'ice', .5); } },
    lance(e, x, Y, z) { const d = this.wound(e, 4, 1.1) || 1; this.burst('frosty', x, Y, 1.25, .4, z); this.bits(x, Y, z, STUFF.ice.chips, 9, 170); this.flare(x, Y, z, 50, '#9adfff', .3); this.sparks(x, Y, z, 5, '#e6f8ff', 220); this.kick(d, 1.4); },
    spear(e, x, Y, z) { const d = this.wound(e, 7, 1.5) || 1; this.burst('spear', x, Y, 1, .24, z); this.sparks(x, Y, z, 6, '#fff0cc', 260); this.kick(d, 2.2); this.bang(x, e.y - 26, 'arrow', .3); },
    harpoon(e, x, Y, z) { const d = this.wound(e, 10, 1.6) || 1; this.burst('crit', x, Y, 1.5, .3, z); this.sparks(x, Y, z, 10, '#fff0cc', 280); this.ring(x, e.y + 14, 46, '#ffe0a0', .3, 6); this.kick(d, 4); this.halt(.03); this.bang(x, e.y - 30, 'arrow', 1); },
    talon(e, x, Y, z) { const d = this.wound(e, e.big ? 8 : 4, 1.2) || 1; this.burst(e.big ? 'crit' : 'hit', x, Y, e.big ? 1.5 : .9, .26, z); for (const m of [-7, 0, 7]) this.add({ k: 'cut', x: x + m, y: e.y, z: 0, s: e.big ? 24 : 15, r: 1.1 * d + m * .02, T: .2, col: '#ffe3a0' }); if (R() < .4) this.feathers(x, e.y, 2, ['#8a5a32', '#cdbb98']); this.kick(d, e.big ? 3 : 1); },
    ghost(e, x, Y, z) { this.burst('ghostly', x, Y, .95, .34, z); this.flare(x, Y, z, 44, '#3fcabc', .3); this.puffs(x, e.y, 3, '#2f9c92', .7, 4); }
  };
  LS.misses = { ice(e) { this.burst('frosty', e.x, e.y + 4, .6, .3, 6); this.bits(e.x, e.y, 4, STUFF.ice.chips, 4, 80); }, lance(e) { LS.misses.ice.call(this, e); this.puffs(e.x, e.y, 2, '#cfe6f0', .6, 3, true); }, harpoon(e) { SEE.stuck.call(this, { x: e.x, y: e.y, a: e.x < e.from ? Math.PI - .3 : .3 }); } };
  /* What comes out of a tower together with its shot */
  LS.puffsOf = {
    frost(e) { this.flare(e.x, e.y, e.z, 30, '#7fcbf0', .2); for (let i = 0; i < 3; i++) this.add({ k: 'star', x: e.x, y: e.y, z: e.z, vx: rr(-60, 60), vz: rr(-20, 60), T: .4, s: rr(2, 5), vr: 5, col: '#e6f8ff' }); },
    ballista(e) { this.puffs(e.x, e.y, 3, '#b39b74', .6, e.z); this.kick(-e.tower.face, 1.2); }, crypt(e) { this.flare(e.x, e.y, e.z, 40, '#3fcabc', .3); this.puffs(e.x, e.y, 3, '#2f9c92', .6, e.z); },
    thorn(e) { if (e.kind === 'pod') { this.burst('spore', e.x, e.y, .5, .4, e.z); return; } this.burst('leaf', e.x, e.y, .4, .5, 40); }
  };

  /* ---- Always there ---- */
  const STEP = 1 / 60;
  Object.assign(LS.effects, {
    /* The mouth of a dragon furnace: where its fire comes from */
    mouth(t) { const [mx, mz] = LS.muzzle(t), L = (LS.snout || {})[t.m ? 2 + t.m : t.lv - 1] || 30, v = t.v || {}, w = v.way ?? t.way ?? 0, f = v.w ?? t.face; return [t.x + (mx + cos(w) * L) * f, t.y - mz + sin(w) * L]; },
    /* A stream of fire. All its clouds are laid in red, then in orange, then in yellow, so it is one fire and not many balls. Each runs along the stream and grows. */
    breathe(t, dt) {
      const [x0, y0] = this.mouth(t), L = t.r, a = t.ang, f = t.mark, zt = f && f.fly && !f.low ? SKY : 12, x1 = t.x + cos(a) * L, y1 = t.y + sin(a) * L / TILT - zt, n = 15, c = this.c, age = t.s.blow - t.blow, full = clamp(age * 5, 0, 1), fade = clamp(t.blow * 5, 0, 1), dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, P = [];
      for (let i = 0; i < n; i++) { const q = ((i / n + this.t * 1.7) % 1), o = Math.floor(i / n + this.t * 1.7) * 7 + i * 3.1, p = q * full; if (q < 1 - fade) continue; const w = sin(o * 2.3 + this.t * 9) * 17 * q; P.push([x0 + dx * p + nx * w, y0 + dy * p + ny * w - sin(q * Math.PI) * 5, 7 + 27 * Math.pow(q, .8), q, o]); }
      this.shine(x0 + dx * .5 * full, y0 + dy * .5 * full, d * .5, '#ff7a1c', .34 * fade); c.save(); for (const [col, m, end, up] of [['#5c120c', 1.16, 1, 0], ['#c9340f', .96, 1, 1], ['#ff7a1c', .7, .94, 2], ['#ffc43c', .46, .8, 3], ['#fff6c8', .26, .55, 3]]) for (const [x, y, s, q, o] of P) { const k = clamp((end - q) * 5, 0, 1); if (k <= 0) continue; const z = s * m * (.5 + .5 * k); c.save(); c.translate(x - dx / d * s * .12 * up, y - up * s * .06); c.rotate(o + this.t * 3); c.globalAlpha = q > .86 ? (1 - q) * 7 : 1; c.drawImage(this.lump(col, Math.abs(o | 0) % 3), -z, -z, z * 2, z * 2); c.restore(); } c.restore();
      this.shine(x0, y0, 30, '#ffd98a', .8 * fade); if (R() < dt * 50) { const q = rr(.3, 1) * full; this.add({ k: 'spark', x: x0 + dx * q + rr(-10, 10), y: y0 + dy * q + 30, z: 30, vx: dx / d * rr(60, 200), vz: rr(20, 120), T: rr(.3, .7), col: pick(EMBERS) }); } if (R() < dt * 16) this.add({ k: 'smoke', x: x1 + rr(-24, 24), y: y1 + zt + rr(-6, 6), z: zt + 10, vz: rr(26, 60), vx: dx / d * 30, T: rr(.8, 1.5), s: rr(7, 13), col: SMOKE, seed: R() * 9 }); if (!this.calm && R() < dt * 8 && zt < 20) this.stain(t.x + cos(a) * L * rr(.5, 1), t.y + sin(a) * L * rr(.5, 1) / TILT, rr(12, 22), 4);
    },
    /* The chain of a harpoon. It hangs a little, and trembles while somebody pulls at it. */
    tether(f) {
      const q = f.tie, t = q.tower; if (!t || !(q.t > 0) || f.dead) return; const [mx, mz] = LS.muzzle(t), x0 = t.x + mx * t.face, y0 = t.y - mz, [X, Y] = this.spot(f), x1 = X, y1 = Y - f.h * .5 - SKY * ease.inOut(this.alt(f)); this.chain(x0, y0, x1, y1, 10 + sin(this.t * 31) * 2.4, .8); this.put(this.art('shotArt', 'harpoon', 0), x1, y1, { r: Math.atan2(y1 - y0, x1 - x0), sx: .8 });
    },
    /* Link by link from one place to another. sag: how deep it hangs in the middle, jerk: how much it trembles */
    chain(x0, y0, x1, y1, sag, jerk) { const n = Math.max(2, Math.min(46, Math.round(Math.hypot(x1 - x0, y1 - y0) / 9))), s = this.art('shotArt', 'link', 0); let px = x0, py = y0; for (let i = 1; i <= n; i++) { const p = i / n, x = lerp(x0, x1, p), y = lerp(y0, y1, p) + sin(p * Math.PI) * sag + sin(this.t * 44 + i) * jerk; this.put(s, (px + x) / 2, (py + y) / 2, { r: Math.atan2(y - py, x - px), sy: i % 2 ? 1 : .5 }); px = x; py = y; } },
    /* What runs along under the ground: the roots of a Thornwood, or the crack a hammer has sent out. The earth rises over it and sinks back behind it. */
    burrow(s, p, dt) {
      const crack = s.kind === 'crack', L = Math.hypot(s.tx - s.sx, s.ty - s.sy) || 1, n = crack ? 5 : 4; if (crack && !s.dug) { s.dug = .01; this.decals.push({ k: 'split', x: s.sx, y: s.sy, x2: s.tx, y2: s.ty, r: 90, t: 0, T: s.T + 4.6, grow: s.T, seed: R() * 99 }); }
      for (let i = n - 1; i >= 0; i--) { const q = p - i * 15 / L; if (q <= 0) continue; const k = sin(Math.min(1, q * 5) * Math.PI / 2) * (1 - i / n), a = sin(q * L * .11) * 4; this.put(this.whirl('shotArt', 'mound', this.t * 2.6 + i * .3), lerp(s.sx, s.tx, q) + a, lerp(s.sy, s.ty, q) + 3, { sx: k * (crack ? 1.15 : .8), sy: k * (crack ? 1.3 : .95) }); }
      if (R() < dt * (crack ? 60 : 34)) this.clods(s.x, s.y, 1, crack ? 170 : 100); if (R() < dt * 16) this.puffs(s.x, s.y + 2, 1, this.earth(), .7, 3, true); if (!crack || p < s.dug) return; s.dug = p + .16; this.burst('earth', s.x, s.y, .7 + p * .3, .4); this.sparks(s.x, s.y, 5, 3, HOT, 160); this.flare(s.x, s.y, 5, 42, HOT, .3); this.quake(1.6);
    },
    /* A cloud of spores over the road: fog close to the ground, and small mushrooms that shoot up in it */
    sporefield(z) {
      const c = this.c, left = z.T - z.t, k = clamp(Math.min(z.t * 3, left * 1.4), 0, 1), r = z.r, id = Math.round(z.x * 7 + z.y * 13) % 97, dt = this.b.clock > 0 ? 0 : this.dt; if (k <= 0) return;
      c.save(); for (const [m, col, a] of [[1, '#3a1c4a', .36], [.84, '#6a3a80', .3], [.58, '#8c9a3c', .3]]) { c.globalAlpha = a * k; c.fillStyle = col; c.beginPath(); for (let i = 0; i <= 30; i++) { const p = i / 30 * TAU, q = r * m * (.6 + .4 * k) * (1 + sin(p * 3 + this.t * .9 + id) * .05 + sin(p * 5 - this.t * 1.3 + id) * .05); c.lineTo(z.x + cos(p) * q, z.y + sin(p) * q / TILT); } c.fill(); } c.restore();
      for (let i = 0; i < 7; i++) { const a = i * 2.4 + id, q = r * (.24 + .62 * ((i * .37 + id * .13) % 1)), g = (this.calm ? 1 : ease.back(clamp(z.t * 3.2 - i * .16, 0, 1))) * Math.min(1, left * 2.4); if (g > .02) this.put(this.art('shotArt', 'cap', 0), z.x + cos(a) * q, z.y + sin(a) * q / TILT + 3, { sx: g * (.72 + (i % 3) * .2), sy: g * (.72 + (i % 3) * .2) * (1 + sin(this.t * 3.4 + i * 2) * .05), flip: i % 2 > 0, sk: sin(this.t * 2.1 + i) * .05 }); }
      if (R() < dt * r * .26) { const a = R() * TAU, q = r * Math.sqrt(R()); this.add({ k: 'puff', x: z.x + cos(a) * q, y: z.y + sin(a) * q / TILT, z: 2, vx: rr(-9, 9), vz: rr(8, 26), T: rr(.8, 1.5), s: rr(4, 9), r: R() * 6, i: (R() * 3) | 0, col: pick(['#8c9a3c', '#6a4a78', '#b7b06a']) }); }
    },
    /* One of the birds that belong to a tower: it beats its wings when it climbs, glides when it sinks, folds them when it falls on somebody, and leans into every curve */
    bird(t, q, dt) {
      const k = this.over / STEP, far = q.px === undefined || Math.hypot(q.x - q.px, q.y - q.py, q.z - q.pz) > 60, x = far ? q.x : lerp(q.px, q.x, k), y = far ? q.y : lerp(q.py, q.y, k), z = far ? q.z : lerp(q.pz, q.z, k), d = this.doll(q, 'troop', q.art), o = d.how, dive = q.mode === 'dive', carry = q.mode === 'carry', stop = this.b.clock > 0, climb = clamp(q.vz / 120, -1, 1), u = stop ? 0 : dt; d.fat = 2;
      q.flap = (q.flap || 0) + u * (carry ? 3 : q.mode === 'hunt' ? 2.3 : 1.35 + climb * .9); q.roll = lerp(q.roll || 0, dive ? .7 : clamp(-q.vz * .002 + q.vy * .0012, -.42, .42), Math.min(1, u * 8)); o.up = 0; o.lean = clamp(Math.abs(q.vx) * .0005, 0, .2); o.push = 0; o.look = q.foe && !q.foe.dead ? clamp((q.foe.y - q.foe.h * .5 - (y - z)) * .003, -.3, .5) : 0; o.loud = q.cry > 0 ? 1 : 0; if (q.cry > 0) q.cry -= u;
      const a = q.atk >= 0 ? (q.pa >= 0 && q.pa < q.atk ? lerp(q.pa, q.atk, k) : q.atk) : -1, s = a >= 0 ? d.act('attack', clamp(a, 0, 1), u, o) : dive ? d.act('special', .5, u, o) : d.act('walk', q.flap % 1, u, o), w = this.turn(q, u); this.shade(x, y + 1, 15 * (1 - Math.min(.45, z / 420)), .22);
      if (q.art === 'phoenix') { this.shine(x, y - z - 10, 74, '#ff8a2c', .5 + sin(this.t * 9) * .08); if (R() < dt * (dive ? 90 : 30)) this.add({ k: 'flame', x: x - q.face * rr(0, 26), y, z: z + rr(-10, 12), vx: -q.vx * .12 + rr(-16, 16), vz: rr(-24, 20), T: rr(.35, .7), s: rr(5, 11) }); } else if (q.art === 'rider' && R() < dt * 5) this.sparks(x + q.face * 20, y, z + 12, 1, '#d6ecff', 70); else if (R() < dt * .35) this.feathers(x, y - z + 30, 1, ['#8a5a32', '#cdbb98', '#ffffff']);
      this.put(s, x, y - z, { flip: w < 0, sx: Math.abs(w), sy: 1, r: q.roll * q.face, ...(stop ? { tint: '#e6d8b0', ta: .45 } : {}) });
    },
    /* The Stone Wall: five pillars across the road, each on its own, so that whoever stands beside it is in front of one and behind the next */
    rampart(u, list) {
      const n = 5, nx = -u.dy * TILT, ny = u.dx / TILT, m = Math.hypot(nx, ny * TILT) || 1, left = u.hp / u.max, hurt = left > .66 ? 0 : left > .33 ? 1 : 2, age = this.b.time - u.born, gone = clamp(u.life * 2.5, 0, 1), jolt = Math.max(0, u.hit || 0), side = u.dx > 0 ? -1 : 1; u.m = null;
      for (let i = 0; i < n; i++) { const q = (i - (n - 1) / 2) * 15.5, x = u.x + nx / m * q, y = u.y + ny / m * q, g = this.calm ? 1 : ease.back(clamp(age * 4.4 - Math.abs(i - 2) * .32, 0, 1)) * gone; if (g <= .02) continue; list.push([y + .2, () => { this.shade(x, y + 1, 13, .3); this.put(this.art('shotArt', 'rampart', (i * 2 + 1) % 3 + 3 * Math.max(0, hurt - (i % 2 && hurt < 2 ? 1 : 0))), x + sin(this.t * 90 + i) * jolt * 5, y + 3, { sy: g, flash: jolt * 1.2 }); if (u.reflect && gone === 1 && i % 2 === 0) this.put(this.art('shotArt', 'pike', 0), x + side * 9, y - 8, { flip: side < 0, sx: g }); if (age < .5 && R() < .2) this.clods(x, y, 1, 90); }]); }
    },
    /* A colour that lies over the whole field for a moment. in: how long it takes to come; rain, rays: what else there is to see */
    mood(o) { (this.moods || (this.moods = [])).push({ t: 0, in: .05, ...o }); if (this.moods.length > 12) this.moods.shift(); },
    moody(dt) {
      if (!this.moods || !this.moods.length) return; const c = this.c; this.moods = this.moods.filter(q => (q.t += dt) < q.T);
      for (const q of this.moods) {
        const k = clamp(q.t / q.in, 0, 1) * clamp((q.T - q.t) / Math.min(.7, q.T * .6), 0, 1); c.save(); c.globalAlpha = q.a * k * (this.calm ? .5 : 1); c.fillStyle = q.col; c.fillRect(W.x0, W.y0, W.w, W.h);
        if (q.rays) { const far = lerp(-420, 380, ease.out(q.t / q.T)); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const x = far + i * 210, w = 46 + (i * 37 % 60), g = c.createLinearGradient(0, W.y0, 0, W.y0 + W.h); g.addColorStop(0, alpha('#ffe2a0', .85)); g.addColorStop(1, alpha('#ffb84a', 0)); c.globalAlpha = k * (.2 + (i % 3) * .09); c.fillStyle = g; c.beginPath(); c.moveTo(x, W.y0); c.lineTo(x + w, W.y0); c.lineTo(x + w * 2.6 + 260, W.y0 + W.h); c.lineTo(x + 260 - w, W.y0 + W.h); c.closePath(); c.fill(); } }
        if (q.rain) { c.globalAlpha = k * .9; for (let i = 0; i < 7; i++) this.put(this.art('shotArt', 'cloud', 0), 60 + i * 195 + sin(this.t * .7 + i * 2) * 26, W.y0 + 40 + (i % 3) * 22 + cos(this.t + i) * 5, { sx: 2 + (i % 3) * .3, a: k }); if (!this.calm) for (let i = 0; i < 5; i++) this.add({ k: 'rainy', x: rr(0, 1280), y: rr(40, 720), z: 190, vz: -720, T: .26, col: '#a9c4d8' }); }
        c.restore();
      }
    },
    /* What floats around a tower of a kind, a few times a second */
    aura(t, dt) {
      const { x, y } = t, H = LS.muzzle(t)[1], often = n => R() < dt * n * (this.calm ? .3 : 1), id = t.s.id; switch (t.type) {
        case 'frost': if (often(2.6)) this.add({ k: 'smoke', x: x + rr(-34, 34), y: y + 6, z: H * rr(.5, .8), vz: -16, vx: rr(-5, 5), T: rr(1.2, 2), s: rr(5, 9), col: '#b9dcec', seed: R() * 9 }); if (often(id === 'heart' ? 14 : 2)) { const q = id === 'heart' ? t.r * Math.sqrt(R()) : 40, a = R() * TAU; this.add({ k: 'star', x: x + cos(a) * q, y: y + sin(a) * q / TILT, z: rr(40, 120), vz: -44, vx: rr(-10, 10), T: rr(.9, 1.6), s: rr(1.8, 4), vr: rr(-3, 3), col: '#eaf7fd' }); } break;
        case 'flame': if (t.blow > 0) break; if (id !== 'phoenix' && often(3)) { const [X, Y] = this.mouth(t); this.add({ k: 'spark', x: X, y: y + 8, z: y + 8 - Y, vx: t.face * rr(4, 30), vz: rr(20, 60), T: rr(.4, .9), col: pick(EMBERS) }); } if (often(1.6)) this.add({ k: 'smoke', x: x + rr(-8, 8), y: y - 6, z: H + 8, vz: rr(20, 34), T: rr(1, 1.8), s: rr(3, 6), col: '#3d3337', seed: R() * 9 }); break;
        case 'thorn': if (often(id === 'deathcap' ? 5 : .9)) this.add(id === 'deathcap' ? { k: 'puff', x: x + rr(-40, 40), y: y + rr(-6, 8), z: rr(30, H), vz: rr(-6, 14), vx: rr(-8, 8), T: 1.5, s: rr(2, 4), col: pick(['#b4e64a', '#8b3aa6']) } : { k: 'puff', x: x + rr(-36, 36), y: y + 8, z: rr(40, H), vz: -22, vx: rr(-14, 14), T: 1.3, s: 2.6, col: '#7d9430' }); break;
        case 'crypt': if (often(5)) { const a = R() * TAU, col = id === 'souls' ? '#2f9c92' : '#4f9c5a'; this.add({ k: 'puff', low: true, x: x + cos(a) * 46, y: y + 6 + sin(a) * 18, z: 2, vx: cos(a) * 10, vz: 5, T: rr(1, 1.7), s: rr(5, 9), i: (R() * 3) | 0, col }); } if (id === 'souls' && often(3)) this.add({ k: 'puff', x: x + rr(-20, 20), y, z: H * .8, vz: rr(24, 50), T: rr(.6, 1.1), s: rr(3, 5), col: SOUL }); break;
        case 'drum': if (t.s.mend && often(7)) { const q = t.r * Math.sqrt(R()), a = R() * TAU; this.add({ k: 'star', x: x + cos(a) * q, y: y + sin(a) * q / TILT, z: rr(2, 30), vz: rr(20, 44), T: rr(.7, 1.3), s: rr(1.8, 4), vr: 2, col: pick(['#ffe0a0', '#fff3d0']) }); } break;
        case 'hammer': if (id === 'titan' && often(4)) this.add({ k: 'spark', x: x + rr(-36, 36), y: y + rr(4, 16), z: rr(2, 20), vz: rr(20, 60), T: rr(.5, .9), col: pick(EMBERS) }); break;
      }
    }
  });
})();
