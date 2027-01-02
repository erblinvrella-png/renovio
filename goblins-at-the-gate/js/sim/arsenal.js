/* What eight of the twelve towers do: frost, ballista, hammer, dragon fire, thorns, the dead, griffins and drums.
   Each has one thing that no other tower can do. Numbers and texts are in data/towers.js, star upgrades in data/stars.js. */
(function () {
  'use strict';
  const { clamp, lerp, gdist, TAU, TILT } = LS.util, SKY = LS.SKY;
  const B = LS.Battle.prototype, F = LS.towerMind, { LOOSE, muzzle, aimAt, swing, timed } = LS.towerKit;
  const ground = f => !f.fly, seen = f => f.d > 14;
  const turn = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };   // the short way round
  const bearing = (t, f) => Math.atan2((f.y - t.y) * TILT, f.x - t.x);
  const land = LS.landing = {};                                  // what happens when one of their shots arrives
  const staff = LS.towerStaff = {};                              // who belongs to them besides the crew

  /* ---- Frost: cold first, pain second. It looks for somebody who is not cold yet. ---- */
  F.frost = (b, t) => {
    if (t.cd > 0) return; const s = t.s, f = b.aim(t.x, t.y, t.r, true, f => !(f.slows.frost && f.slows.frost.t > .5)) || b.aim(t.x, t.y, t.r); if (!f) return; t.cd = s.rate; t.n++; swing(t, 0, f);
    b.shoot(t, { kind: 'ice', foe: f, delay: LOOSE, dmg: b.roll(s.dmg), type: 'magic', r: s.splash, cold: { k: s.slow, t: s.slowT, freeze: t.n % s.nth === 0 ? s.freeze * (1 + (s.ice || 0)) : 0 } });
  };
  /* Its heart beats, and a ring of snow goes out from it */
  F.heart = (b, t, dt, sp) => {
    const s = t.s, [a, c] = s.sk, all = () => b.near(t.x, t.y, t.r, seen);
    timed(t, 0, dt * sp, (q, r) => { const l = all(); if (l.length < 2 && !(l[0] && (l[0].big || l[0].boss))) return false; for (const f of l) b.hold(f, q.v[r] * (1 + (s.ice || 0)), true); t.kick = 1; b.emit('pulse', { tower: t, x: t.x, y: t.y, r: t.r, kind: 'ice' }); return true; });
    if (t.cd > 0) return; const l = all(); if (!l.length) return; t.cd = s.rate; t.kick = Math.max(t.kick, .7); t.n++; swing(t, 0, l[0]);
    for (const f of l) { b.slow(f, 'frost', s.slow, s.slowT + (f.boss ? .4 : 0)); if (c) b.frail(f, c.v[c.r], s.rate + .6); b.hurt(f, b.roll(s.dmg), 'magic', { tower: t, kind: 'ice' }); } b.emit('pulse', { tower: t, x: t.x, y: t.y, r: t.r, kind: 'snow' });
  };
  const icy = f => f.froze > 0 || !!f.slows.frost && f.slows.frost.t > .1;
  F.lance = (b, t) => {
    if (t.cd > 0) return; const s = t.s, f = s.shatter ? b.aim(t.x, t.y, t.r, true, icy) || b.aim(t.x, t.y, t.r) : b.aim(t.x, t.y, t.r); if (!f) return; const i = t.n++ % 3; t.cd = s.rate; swing(t, 0, f);
    b.shoot(t, { kind: 'lance', foe: f, crew: i, delay: LOOSE, dmg: b.roll(s.dmg), type: 'magic', cold: { k: s.slow, t: s.slowT, freeze: s.freeze * (1 + (s.ice || 0)), burst: s.shatter || 0 } });
  };
  const cold = (b, s, by) => {
    const q = s.cold, f = s.foe, hit = f && !f.dead && !f.hidden ? f : null, list = s.r ? b.near(s.tx, s.ty, s.r) : []; if (hit && !list.includes(hit)) list.unshift(hit); const was = hit && icy(hit);
    for (const g of list) { b.slow(g, 'frost', q.k, q.t); if (q.freeze) b.hold(g, q.freeze, true); b.hurt(g, g === hit ? s.dmg : s.dmg * .6, s.type, { ...by, show: s.show }); }
    if (was && q.burst) { for (const g of b.near(s.tx, s.ty, 72, g => g !== hit)) b.hurt(g, s.dmg * q.burst, 'magic', { ...by, show: 1 }); b.emit('shatter', { x: s.tx, y: s.ty, r: 72 }); }
    if (list.length) b.emit('hit', { x: s.tx, y: s.ty - s.tz, kind: s.kind, foe: hit, from: s.sx, frozen: q.freeze > 0, r: s.r }); else b.emit('miss', { x: s.tx, y: s.ty, kind: s.kind, from: s.sx });
  };
  land.ice = land.lance = cold;

  /* ---- Ballista: a bolt as long as a man. Nothing stops it: it goes on in a straight line through everyone who stands in it. ---- */
  const along = (t, a, L, x, y) => { const dx = x - t.x, dy = (y - t.y) * TILT, d = dx * Math.cos(a) + dy * Math.sin(a), off = Math.abs(dy * Math.cos(a) - dx * Math.sin(a)); return d > 0 && d < L ? [d, off] : null; };
  const WIDE = f => 15 + f.wide * .28;
  /* The line that catches most of them. Big ones count for more. */
  const best = (b, t, list, L) => { let top = null, most = 0; for (const f of list.slice(0, 12)) { const a = bearing(t, f); let n = f.left * -1e-5; for (const g of list) { const q = along(t, a, L, g.x, g.y); if (q && q[1] < WIDE(g)) n += g.big || g.boss ? 2.2 : 1; } if (!top || n > most) { most = n; top = f; } } return top; };
  const bolt = (b, t, f, o) => {
    const s = t.s, m = muzzle(t, o.crew || 0), L = t.r * 1.14, q = b.lead(f, .12 + gdist(t.x, t.y, f.x, f.y) / 900), a = Math.atan2((q.y - t.y) * TILT, q.x - t.x) + (o.off || 0), d = clamp(gdist(t.x, t.y, q.x, q.y) / L, .12, 1), tx = t.x + Math.cos(a) * L, ty = t.y + Math.sin(a) * L / TILT, z = f.h * .5 + (f.fly ? SKY : 0);
    b.shots.push({ kind: 'spear', sx: t.x + m[0], sy: t.y, sz: m[1], tx, ty, tz: z, x: t.x + m[0], y: t.y, z: m[1], t: 0, T: L / 950, arc: 0, delay: o.delay, tower: t, hero: 0, wob: 0, line: { a, L, at: d, met: new Set() }, dmg: o.dmg, type: 'phys', pierce: s.pierce, gash: s.gash || 0, wound: s.wound || 0 }); b.emit('sfx', { k: 'spear', x: t.x, d: o.delay || 0 });
  };
  /* A step of its flight: p of the way is behind it */
  B.skewer = function (s, was, p) {
    const q = s.line, t = s.tower, lo = was * q.L, hi = p * q.L + 6; s.z = p < q.at ? lerp(s.sz, s.tz, p / q.at) : Math.max(8, s.tz - (p - q.at) * (s.tz > 40 ? 10 : 24));
    for (const f of this.foes) {
      if (f.dead || f.hidden || f.rising > 0 || q.met.has(f)) continue; const c = along(t, q.a, q.L + 20, f.x, f.y); if (!c || c[0] < lo - 8 || c[0] > hi || c[1] > WIDE(f)) continue; q.met.add(f); const k = Math.max(.5, 1 - .1 * (q.met.size - 1)), dmg = s.dmg * k;
      if (s.gash) this.bleed(f, { dps: s.gash, t: 3, tower: t }); if (s.wound) this.bleed(f, { dps: dmg * s.wound / 3, t: 3, tower: t }); this.hurt(f, dmg, 'phys', { tower: t, kind: 'spear', pierce: s.pierce, show: f.big ? 1 : 0 }); this.emit('hit', { x: f.x, y: f.y - f.h * .5 - (f.fly ? SKY : 0), kind: 'spear', foe: f, from: s.sx });
    }
  };
  land.spear = (b, s) => b.emit('stuck', { x: s.tx, y: s.ty, a: s.line.a, air: s.tz > 40 });
  F.ballista = (b, t) => {
    if (t.cd > 0) return; const s = t.s, c = b.near(t.x, t.y, t.r, seen); if (!c.length) return; const f = best(b, t, c, t.r * 1.14); t.cd = s.rate; t.n++; swing(t, 0, f); bolt(b, t, f, { delay: LOOSE, dmg: b.roll(s.dmg) });
  };
  F.scorpion = (b, t) => {
    if (t.cd > 0) return; const s = t.s, c = b.near(t.x, t.y, t.r, seen); if (!c.length) return; t.cd = s.rate; t.n++; const first = best(b, t, c, t.r * 1.14), list = [first, ...c.filter(f => f !== first).sort((p, q) => p.left - q.left)]; swing(t, 0, first);
    for (let i = 0; i < s.n; i++) bolt(b, t, list[i % list.length], { crew: i % 3, delay: LOOSE + i * .05, off: i >= list.length ? (i % 2 ? .07 : -.07) * Math.ceil((i - list.length + 1) / 2) : 0, dmg: b.roll(s.dmg) });
  };
  /* A harpoon for the strongest of them. Flyers count for more: it can pull them down. */
  F.harpoon = (b, t) => {
    if (t.cd > 0) return; const s = t.s; let f = null, k = 0; for (const g of b.near(t.x, t.y, t.r, seen)) { const v = g.hp * (g.fly ? 1.8 : 1); if (v > k) { k = v; f = g; } } if (!f) return; t.cd = s.rate; t.n++; swing(t, 0, f);
    b.shoot(t, { kind: 'harpoon', foe: f, delay: LOOSE, dmg: b.roll(s.dmg), type: 'phys', pierce: s.pierce, arc: 2 });
  };
  land.harpoon = (b, s, by) => {
    const f = s.foe, t = s.tower, q = t.s; if (!f || f.dead || f.hidden) { b.emit('miss', { x: s.tx, y: s.ty, kind: 'harpoon', from: s.sx }); return; }
    if (f.fly) { const pin = q.pin * (f.boss ? .4 : 1); b.ground(f, q.pin); b.stun(f, q.pin); f.tie = { tower: t, t: pin, T: pin }; } if (q.gash) b.bleed(f, { dps: q.gash, t: 4, tower: t }); if (q.wound) b.bleed(f, { dps: s.dmg * q.wound / 3, t: 3, tower: t });
    b.hurt(f, s.dmg, 'phys', { ...by, pierce: s.pierce, show: 1 }); b.emit('hit', { x: s.tx, y: s.ty - s.tz, kind: 'harpoon', foe: f, from: s.sx });
  };

  /* ---- Quake Hammer: the weight hangs at the top until somebody is close enough, and then it falls ---- */
  const FALL = .26;
  const slam = (b, t, dt, fn) => {
    const s = t.s, ok = f => f.d > 14 && (s.air || !f.fly); if (t.charge > 0) { t.charge -= dt; if (t.charge <= 0) { t.charge = 0; t.kick = 1; t.n++; fn(b.near(t.x, t.y, t.r, ok), s.third && t.n % 3 === 0 ? 2 : 1); } return; }
    if (t.cd > 0) return; const f = b.near(t.x, t.y, t.r * .97, ok)[0]; if (!f) return; t.cd = s.rate; t.charge = FALL; swing(t, 0, f);
  };
  const blow = (b, t, list, k, dmg, kind, stun) => { for (const f of list) { if (stun) b.hold(f, stun); b.hurt(f, dmg * k * (1 - .25 * gdist(t.x, t.y, f.x, f.y) / t.r), kind, { tower: t, kind: 'quake' }); } };
  F.hammer = (b, t, dt) => slam(b, t, dt, (l, k) => { blow(b, t, l, k, b.roll(t.s.dmg), 'blast', t.s.stun); b.emit('quake', { tower: t, x: t.x, y: t.y, r: t.r, k }); });
  F.titan = (b, t, dt, sp) => {
    const s = t.s, [, c] = s.sk;
    timed(t, 0, dt * sp, (q, r) => { const f = b.crowd(t.x, t.y, t.r * 1.5, 62, false); if (!f) return false; const p = b.lead(f, .4), d = gdist(t.x, t.y, p.x, p.y); b.shots.push({ kind: 'crack', sx: t.x, sy: t.y + 8, sz: 0, tx: p.x, ty: p.y, tz: 0, x: t.x, y: t.y, z: 0, t: 0, T: .2 + d / 700, arc: 0, splash: 64, air: false, dmg: q.v[r], type: 'true', stun: 1, show: 1, tower: t, hero: 0, wob: b.rand() * 9 }); t.kick = 1; b.emit('sfx', { k: 'crack', x: t.x }); return true; });
    if (t.echo && (t.echo.clk -= dt) <= 0) { blow(b, t, b.near(t.x, t.y, t.r, f => seen(f) && ground(f)), t.echo.k / 3, b.roll(s.dmg), 'blast', 0); b.emit('quake', { tower: t, x: t.x, y: t.y, r: t.r * .8, k: .5, after: 1 }); t.echo.clk = .34; if (--t.echo.n <= 0) t.echo = null; }
    slam(b, t, dt, (l, k) => { blow(b, t, l, k, b.roll(s.dmg), 'blast', s.stun); b.emit('quake', { tower: t, x: t.x, y: t.y, r: t.r, k: k * 1.3 }); if (c) t.echo = { n: c.n[c.r], clk: .36, k }; });
  };
  /* You do not have to stand on the ground to hear a bell */
  F.bell = (b, t, dt) => slam(b, t, dt, (l, k) => {
    const s = t.s, run = t.n % s.nth === 0; blow(b, t, l, k, b.roll(s.dmg), 'magic', s.stun); for (const f of l) { if (s.dread) b.daunt(f, s.dread, 6); if (run) b.scare(f, s.fear); } b.emit('toll', { tower: t, x: t.x, y: t.y, r: t.r, run });
  });

  /* ---- Dragon Furnace: a breath of fire that follows its target around. ang: where it goes, blow: how long it still lasts. ---- */
  const MUCH = 3.1;                                              // how fast the head turns, in radians a second
  const inFire = (t, f) => { const d = gdist(t.x, t.y, f.x, f.y); return d < 34 || Math.abs(turn(t.ang, bearing(t, f))) < t.s.wide + f.wide * .32 / d; };
  F.flame = (b, t, dt) => {
    const s = t.s, lit = () => ({ dps: s.burn, t: s.burnT, tower: t });
    if (t.blow > 0) {
      t.blow -= dt; let f = t.mark; if (!f || f.dead || f.hidden || gdist(t.x, t.y, f.x, f.y) > t.r * 1.08) f = b.aim(t.x, t.y, t.r, true, inFire.bind(null, t)) || b.aim(t.x, t.y, t.r); if (f) { const d = turn(t.ang, bearing(t, f)); t.ang += clamp(d, -MUCH * dt, MUCH * dt); aimAt(t, f); t.act[0] = Math.min(t.act[0] < 0 ? 0 : t.act[0], .5); }
      for (const g of b.near(t.x, t.y, t.r, q => seen(q) && inFire(t, q))) { g.scorch = .5; b.ignite(g, lit()); b.hurt(g, s.dps * dt, 'blast', { tick: 1, tower: t }); } return;
    }
    if (t.cd > 0) return; const f = b.aim(t.x, t.y, t.r * .96); if (!f) return; t.ang = bearing(t, f); t.blow = s.blow; t.cd = s.rate + s.blow; t.n++; t.kick = 1; swing(t, 0, f); b.emit('breath', { tower: t, T: s.blow });
  };
  F.maw = (b, t, dt, sp) => {
    timed(t, 1, dt * sp, (q, r) => { const R = t.r * 1.15, l = b.near(t.x, t.y, R, seen); if (l.length < 2 && !(l[0] && (l[0].big || l[0].boss))) return false; for (const f of l) { f.scorch = .5; b.ignite(f, { dps: t.s.burn, t: t.s.burnT, tower: t }); b.hurt(f, q.v[r], 'true', { tower: t, show: 1, kind: 'fire' }); } t.kick = 1; b.emit('firering', { tower: t, x: t.x, y: t.y, r: R }); return true; });
    F.flame(b, t, dt, sp);
  };

  /* ---- Thornwood: roots come out of the ground under the enemy and do not let go ---- */
  const hold = (b, t) => {
    if (t.cd > 0) return; const s = t.s, c = b.near(t.x, t.y, t.r, f => seen(f) && ground(f) && !(f.gripT > b.time) && !(f.firmT > b.time)).sort((p, q) => (q.big - p.big) || p.left - q.left); if (!c.length) return; t.cd = s.rate; t.n++; swing(t, 0, c[0]);
    c.slice(0, s.n).forEach((f, i) => { f.gripT = b.time + .6; b.shoot(t, { kind: 'root', foe: f, delay: LOOSE + i * .06, ox: 0, z: 0, low: 1, dmg: b.roll(s.dmg), type: 'phys' }); });
  };
  F.thorn = F.strangler = hold;
  land.root = (b, s, by) => {
    const f = s.foe, t = s.tower, q = t.s; if (!f || f.dead || f.hidden) return; const k = f.boss ? .4 : 1; if (b.hold(f, q.hold)) f.roots = Math.max(f.roots || 0, q.hold * k); f.gripT = b.time + q.hold * k + 1.3; // after a grip there is a moment to get away
    if (q.grip) f.grip = { dps: f.max * q.grip * (f.boss ? .2 : 1), t: q.hold * k, tower: t }; b.venom(f, { dps: q.venom, t: 4, tower: t }); b.hurt(f, s.dmg, 'phys', { ...by }); b.emit('snare', { foe: f, x: f.x, y: f.y, tower: t });
  };
  F.deathcap = (b, t) => {
    if (t.cd > 0) return; const s = t.s, [a, c] = s.sk, f = b.crowd(t.x, t.y, t.r, s.splash * .9, false); if (!f) return; t.cd = s.rate; t.n++; swing(t, 0, f);
    b.lob(t, { kind: 'pod', dmg: 0, type: 'true', spores: { r: s.splash, T: s.time, dps: s.dps, slow: s.slow, sleep: a && t.n % 3 === 0 ? a.v[a.r] : 0, rot: c ? c.wide[c.r] : 0 } }, f, LOOSE);
  };
  const spores = (b, t, x, y, q) => { b.zone({ kind: 'spores', x, y, r: q.r, T: q.T, dps: q.dps, slow: q.slow, rot: q.rot, tower: t }); if (q.sleep) for (const f of b.near(x, y, q.r, f => ground(f) && !f.boss)) { f.sleep = Math.max(f.sleep, q.sleep); f.atk = -1; } b.emit('spores', { x, y, r: q.r, sleep: q.sleep > 0, tower: t }); };
  land.pod = (b, s) => spores(b, s.tower, s.tx, s.ty, s.spores);

  /* ---- Bone Crypt: whoever falls near it gets up again, on the other side. bones: they are only here for a while. ---- */
  let uid = 1;
  const bones = (b, t, x, y, home) => {
    const s = t.s, u = { id: 'B' + uid++, kind: 'militia', art: 'bones' + (t.m ? 3 : t.lv), bones: true, of: t, x, y, home: home || [x, y], face: x > t.x ? 1 : -1, hp: s.hp, max: s.hp, dmg: s.dmg, rate: 1.1, armour: s.armour, speed: 66, guard: 86, life: s.life, rise: .7, atk: -1, cd: 0, calm: 0, pace: uid * 3, stun: 0, hold: 0, fury: 0, foe: null };
    t.units.push(u); b.units.push(u); b.emit('raise', { x, y, unit: u }); return u;
  };
  const dead = t => { t.units = t.units.filter(u => !u.gone); return t.units.filter(u => !u.lord).length; };
  /* A place at the flag that nobody has taken yet */
  const place = t => { const i = ++t.n % 6, [x, y] = t.flag; return [clamp(x, 40, 1240) + [-24, 24, 2, -44, 44, 0][i], clamp(y, 44, 698) + [-8, -2, 15, 8, 12, -20][i]]; };
  F.crypt = F.bonelord = (b, t, dt, sp) => {
    const s = t.s, c = s.id === 'bonelord' && s.sk[1], close = () => b.near(t.flag[0], t.flag[1], t.r * 1.5, ground).length > 0;
    if (c) timed(t, 1, dt * sp, (q, r) => { if (!close()) return false; for (let i = 0; i < q.n[r]; i++) { const p = place(t); bones(b, t, p[0], p[1]); } swing(t, 0, { x: t.flag[0], y: t.flag[1], h: 20 }); return true; });
    const n = dead(t); if (t.cd > 0 || n >= s.n || !close()) return; t.cd = s.rate; const p = place(t); swing(t, 0, { x: p[0], y: p[1], h: 20 }); bones(b, t, p[0], p[1]);
  };
  staff.crypt = (b, t) => {
    const s = t.s; if (s.id === 'souls') { for (const u of t.units) { b.release(u); if (!u.dead) b.emit('fall', { unit: u }); u.dead = u.gone = true; } t.units = []; return; } if (!s.lord) return; let u = t.units.find(q => q.lord); const L = s.lord, old = u ? u.hp / u.max : 1;
    if (!u) { u = { id: 'L' + t.i + '.' + b.time.toFixed(2), kind: 'soldier', lord: true, tower: t, slot: 0, x: t.flag[0], y: t.flag[1], home: [t.flag[0], t.flag[1]], face: 1, atk: -1, cd: 0, calm: 0, pace: 0, stun: 0, dead: true, wait: .6, hold: 0, fury: 0, foe: null, hits: 0 }; t.units.unshift(u); b.units.push(u); }
    Object.assign(u, { art: 'bonelord', max: L.hp, hp: u.dead ? 0 : Math.max(1, L.hp * Math.min(1, old + .35)), dmg: L.dmg, rate: L.rate, armour: Math.min(.8, L.armour), back: L.back, speed: 60, guard: 96, sweep: L.sweep, big: true });
  };
  /* Souls: they find their own way, through walls and mail, and up into the air */
  const ghost = (b, t, f, x, y, z, o) => { const s = t.s, d = Math.hypot(f.x - x, f.y - y); b.shots.push({ kind: 'ghost', foe: f, sx: x, sy: y, sz: z, tx: f.x, ty: f.y, tz: f.h * .5, x, y, z, t: 0, T: .3 + d / 260, arc: 24 + d * .16, dmg: b.roll(s.dmg), type: 'magic', tower: t, hero: 0, wob: b.rand() * 6, hops: s.hops, met: new Set(), ...o }); b.emit('sfx', { k: 'ghost', x, d: o && o.delay || 0 }); };
  F.souls = (b, t) => { if (t.cd > 0) return; const f = b.aim(t.x, t.y, t.r); if (!f) return; const m = muzzle(t); t.cd = t.s.rate; t.n++; swing(t, 0, f); ghost(b, t, f, t.x + m[0], t.y, m[1], { delay: LOOSE }); };
  land.ghost = (b, s, by) => {
    const f = s.foe, t = s.tower, q = t.s; if (!f || f.dead || f.hidden) { b.emit('wisp', { x: s.tx, y: s.ty, z: s.tz }); return; } s.met.add(f); if (q.haunt) b.scare(f, q.haunt); if (q.chill) b.slow(f, 'chill', q.chill, 1.5); b.hurt(f, s.dmg, 'magic', by); b.emit('hit', { x: s.tx, y: s.ty - s.tz, kind: 'ghost', foe: f, from: s.sx });
    if (s.hops > 0) { const g = b.near(s.tx, s.ty, 150, g => !s.met.has(g))[0]; if (g) ghost(b, t, g, s.tx, s.ty, s.tz, { hops: s.hops - 1, met: s.met, dmg: s.dmg * .85 }); }
  };

  /* ---- What a death sets off ---- */
  B.fallen = function (f, o) {
    const q = f.burn, p = q && q.tower; if (p && p.s.pyre) { this.emit('pyre', { x: f.x, y: f.y, z: f.fly ? SKY : 0, r: 50 }); for (const g of this.near(f.x, f.y, 50, g => g !== f)) { g.scorch = .5; this.ignite(g, { dps: q.dps, t: 2, tower: p }); this.hurt(g, Math.min(150, f.max * p.s.pyre), 'true', { tower: p, kind: 'fire' }); } }
    if (f.D.boss || f.hen > 0) return; if (!f.fly) for (const z of this.zones) if (z.rot && z.t < z.T && gdist(z.x, z.y, f.x, f.y) < z.r) { spores(this, z.tower, f.x, f.y, { r: z.rot, T: 3, dps: z.dps, slow: z.slow, rot: 0, sleep: 0 }); break; }
    for (const e of this.plots) {
      const t = e.tower; if (!t || t.type !== 'crypt' || t.stop > 0 || this.time < (t.graveT || 0) || this.time - t.born < .5 || gdist(t.x, t.y, f.x, f.y) > t.r) continue;
      if (t.s.id === 'souls') { const g = this.near(f.x, f.y, 190, g => g !== f)[0]; if (!g) continue; t.graveT = this.time + .7; ghost(this, t, g, f.x, f.y, f.h * .5 + (f.fly ? SKY : 0), { delay: .25 }); return; }
      if (f.fly || f.type === 'skeleton' || dead(t) >= t.s.n) continue; t.graveT = this.time + 1; t.cd = Math.max(t.cd, t.s.rate * .5); bones(this, t, f.x, f.y); return;
    }
  };

  /* ---- Griffins and the phoenix. They belong to a tower, and fly on their own: round and round over it, and then down on somebody.
     mode: round, hunt (flies at its enemy and stays on it), dive (falls on a place), carry (has somebody in its claws) ---- */
  const HIGH = 128, flyers = { griffin: 'griffin', riders: 'rider', king: 'griffinking', phoenix: 'phoenix' };
  const hatch = (b, t) => {
    const s = t.s, art = flyers[s.id || (t.type === 'griffin' ? 'griffin' : '')]; if (!art) { t.birds = null; return; } const a = t.birds || (t.birds = []), m = muzzle(t), n = s.n || 1;
    while (a.length < n) a.push({ id: t.i * 10 + a.length, x: t.x, y: t.y, z: m[1], px: t.x, py: t.y, pz: m[1], vx: 0, vy: 0, vz: 0, a: a.length * Math.PI + t.i, cd: .5 + a.length * .5, foe: null, atk: -1, pa: -1, face: 1, mode: 'round', t: 0, n: 0 }); a.length = n; for (const q of a) q.art = art + (art === 'griffin' ? t.m ? 3 : t.lv : '');
  };
  staff.griffin = staff.flame = hatch;
  /* Flies towards a place: it speeds up, leans into the curve and never turns on the spot */
  const glide = (q, x, y, z, v, dt, hard = 5) => {
    const dx = x - q.x, dy = y - q.y, dz = z - q.z, d = Math.hypot(dx, dy, dz) || 1, w = Math.min(v, d * 4.5), k = Math.min(1, dt * hard); q.vx += (dx / d * w - q.vx) * k; q.vy += (dy / d * w - q.vy) * k; q.vz += (dz / d * w - q.vz) * k; q.x += q.vx * dt; q.y += q.vy * dt; q.z = Math.max(6, q.z + q.vz * dt); if (Math.abs(q.vx) > 14) q.face = Math.sign(q.vx); return d;
  };
  const alive = f => f && !f.dead && !f.hidden && !(f.rising > 0);
  const middle = f => f.h * .5 + (f.fly ? SKY : 0);
  /* Whom it goes for: flyers first, then whoever is closest to the gate; two griffins do not take the same one if they can help it */
  const prey = (b, t, q) => { const other = f => !t.birds.some(o => o !== q && o.foe === f); return b.aim(t.x, t.y, t.r, true, f => f.fly && other(f)) || b.aim(t.x, t.y, t.r, true, other) || b.aim(t.x, t.y, t.r, true); };
  const strike = (b, t, q, f) => {
    const s = t.s, by = { tower: t, kind: 'claw', show: s.id === 'king' ? 1 : 0 }, dmg = b.roll(s.dmg); q.n++; if (s.gash) b.bleed(f, { dps: s.gash, t: 4, tower: t }); if (s.shriek && b.rand() < .2 && b.hold(f, s.shriek)) b.emit('bash', { x: f.x, y: f.y });
    if (s.grab && !f.boss && !f.big && !f.back && !(f.grabT > b.time) && !(f.grabs > 2) && f.d > 60) { // up with him, and back to where he came from
      const x0 = f.x, y0 = f.y, z0 = f.fly ? SKY : 0, T = 1.15; b.free(f); f.grabT = b.time + 12; f.grabs = (f.grabs || 0) + 1; f.d = Math.max(12, f.d - s.grab); b.place(f); f.atk = -1; f.hidden = true; f.leap = { x: x0, y: y0, z: z0, t: 0, T, up: 74, held: q, drop: { dmg, tower: t } }; Object.assign(q, { mode: 'carry', t: 0, T, x0, y0, z0: z0 + f.h * .8, foe: f }); b.emit('grab', { foe: f, x: x0, y: y0, bird: q }); return;
    }
    b.hurt(f, dmg, 'phys', by); b.emit('hit', { x: f.x, y: f.y - middle(f), kind: 'claw', foe: f, from: q.x, big: s.id === 'king', bird: 1 });
  };
  /* Knights throw from the saddle, and the lightning leaps on */
  const spear = (b, t, q, f) => {
    const s = t.s, k = s.sk[0], numb = k && ++t.n % 3 === 0 ? k.v[k.r] : 0, pts = [[q.x + q.face * 20, q.y - q.z - 12]], met = new Set(); let dmg = b.roll(s.dmg), g = f;
    for (let i = 0; i < s.chain && g; i++) { met.add(g); pts.push([g.x, g.y - middle(g)]); if (numb) b.hold(g, numb); if (s.shriek && b.rand() < .2) b.hold(g, s.shriek); b.hurt(g, dmg, 'magic', { tower: t, kind: 'zap' }); dmg *= .7; g = b.near(g.x, g.y, 110, h => !met.has(h))[0]; } b.emit('zap', { pts, numb, spear: 1 });
  };
  LS.flock = function (b, t, dt) {
    const s = t.s, sp = LS.towerPace(t), rest = t.stop > 0 || b.time - t.born < .5;
    for (const q of t.birds) {
      q.t += dt; if (q.cd > 0) q.cd -= dt * sp; q.a += dt * (s.id === 'king' ? .8 : 1.05); if (q.atk >= 0) { const was = q.atk; q.atk += dt / .42; if (was < .5 && q.atk >= .5 && alive(q.foe)) (s.id === 'riders' ? spear : strike)(b, t, q, q.foe); if (q.atk >= 1) q.atk = -1; if (q.mode === 'carry') q.atk = -1; }
      if (q.mode === 'carry') { const p = Math.min(1, q.t / q.T), f = q.foe; q.x = lerp(q.x0, f.x, p); q.y = lerp(q.y0, f.y, p); q.z = q.z0 + 16 + 74 * 4 * p * (1 - p); q.face = f.x >= q.x0 ? 1 : -1; if (p >= 1) { q.mode = 'round'; q.foe = null; q.vx = q.vy = 0; q.vz = 90; } continue; }
      if (q.mode === 'dive') { const d = glide(q, q.tx, q.ty, 12, 560, dt, 9); if (d < 24 || q.t > 1.3) { q.mode = 'round'; q.land(); q.vz = 190; } continue; }
      if (!rest && s.id !== 'phoenix') {
        if (!alive(q.foe) || gdist(t.x, t.y, q.foe.x, q.foe.y) > t.r * 1.12) { q.foe = prey(b, t, q); if (q.foe) q.mode = 'hunt'; }
        if (q.foe) {
          const f = q.foe, far = s.id === 'riders', side = q.x >= f.x ? 1 : -1, w = far ? 92 : 20 + f.wide * .25, up = far ? 46 : 20 + Math.abs(Math.sin(q.a * 3)) * 8 + (q.atk >= 0 ? -14 * Math.sin(Math.min(1, q.atk) * Math.PI) : q.cd > .2 ? 16 : 0), d = glide(q, clamp(f.x + side * w, 20, 1260), f.y + 2, middle(f) + up, far ? 250 : 330, dt, 6);
          if (d < (far ? 110 : 46)) { q.face = f.x >= q.x ? 1 : -1; if (q.cd <= 0 && q.atk < 0) { q.atk = 0; q.cd = s.rate; t.kick = 1; } } continue;
        }
      } else q.foe = null;
      q.mode = 'round'; const R = s.id === 'king' ? 84 : 66; glide(q, t.x + Math.cos(q.a) * R, t.y + Math.sin(q.a) * R * .5 - 4, HIGH + Math.sin(q.a * 1.7) * 10, 190, dt, 4);
    }
  };
  F.griffin = F.riders = () => {};
  F.king = (b, t, dt, sp) => timed(t, 1, dt * sp, (q, r) => { const k = t.birds && t.birds[0], l = k ? b.near(k.x, k.y, 120, seen) : []; if (!l.length) return false; for (const f of l) b.hold(f, q.v[r]); b.emit('screech', { x: k.x, y: k.y, z: k.z, r: 120, bird: k }); return true; });
  /* The firebird does not fight one enemy: it falls on the thickest of them */
  F.phoenix = (b, t, dt, sp) => {
    const s = t.s, q = t.birds && t.birds[0], [, c] = s.sk; if (!q) return;
    const dive = (f, fn) => { const p = b.lead(f, .45); Object.assign(q, { mode: 'dive', t: 0, tx: p.x, ty: p.y, foe: null, land: () => fn(q.tx, q.ty) }); b.emit('sfx', { k: 'phoenix', x: q.x }); };
    const fire = (x, y, r, dmg, type, show) => { b.blast(x, y, r, dmg, type, { tower: t, air: true, show }); for (const f of b.near(x, y, r + 8)) { f.scorch = .5; b.ignite(f, { dps: s.burn, t: s.burnT, tower: t }); } if (c) b.zone({ kind: 'fire', x, y, r: r * .9, T: 3, dps: c.v[c.r], tower: t }); b.emit('firefall', { x, y, r, big: show }); t.kick = 1; };
    if (q.mode !== 'round') return; timed(t, 0, dt * sp, (k, r) => { const f = b.crowd(t.x, t.y, t.r, 84); if (!f) return false; dive(f, (x, y) => { fire(x, y, 86, k.v[r], 'true', 1); q.x = t.x; q.y = t.y; q.z = muzzle(t)[1]; q.vx = q.vy = 0; q.vz = 60; q.born = b.time; b.emit('reborn', { x: q.x, y: q.y, z: q.z }); }); return true; });
    if (t.cd > 0 || q.mode !== 'round') return; const f = b.crowd(t.x, t.y, t.r, s.splash); if (!f) return; t.cd = s.rate + .9; t.n++; aimAt(t, f); dive(f, (x, y) => fire(x, y, s.splash, b.roll(s.dmg), 'blast'));
  };

  /* ---- War Drums: whoever fights within earshot fights better ---- */
  const friends = (b, t, fn) => { for (const u of b.units) if (!u.dead && gdist(u.x, u.y, t.x, t.y) < t.r) fn(u); };
  const beat = (b, t, dt) => {
    const s = t.s; if (s.mend) friends(b, t, u => b.heal(u, s.mend * dt)); if (t.cd > 0 || !b.foes.length) return; t.cd = s.rate; t.n++; t.kick = 1; const l = b.near(t.x, t.y, t.r, f => seen(f) && ground(f)); swing(t, 0, l[0] || { x: t.x + t.face, y: t.y, h: 20 });
    friends(b, t, u => { u.cheer = Math.max(u.cheerT > 0 ? u.cheer : 0, s.cheer); u.cheerT = s.rate + .5; }); const stop = s.fifth && t.n % 5 === 0 ? s.fifth : 0; for (const f of l) { if (s.march) b.slow(f, 'march', s.march, s.rate + .2); if (stop) b.hold(f, stop); b.hurt(f, b.roll(s.dmg), 'magic', { tower: t, kind: 'beat' }); }
    b.emit('beat', { tower: t, x: t.x, y: t.y, r: t.r, hit: l.length, n: t.n });
  };
  F.drum = F.dawn = beat;
  F.horn = (b, t, dt, sp) => {
    const s = t.s, [a] = s.sk; t.call = (t.call ?? 4) - dt * sp;
    if (t.call <= 0) { if (b.near(t.x, t.y, t.r * 1.15, seen).length) { t.call = s.call; friends(b, t, u => { u.fury = Math.max(u.fury || 0, 5); }); if (a) for (const p of b.plots) { const q = p.tower; if (q && q !== t && gdist(q.x, q.y, t.x, t.y) < t.r) { q.hasteK = Math.max(q.hasteT > 0 ? q.hasteK : 0, a.v[a.r]); q.hasteT = Math.max(q.hasteT, 5); } } b.emit('warhorn', { tower: t, x: t.x, y: t.y, r: t.r, towers: !!a }); } else t.call = .5; }
    timed(t, 1, dt * sp, (q, r) => { if (!b.near(t.x, t.y, t.r * 1.2, f => seen(f) && ground(f)).length) return false; const p = b.closest(t.x, t.y); b.recruits(p.x, p.y, q.n[r], { life: 18 }); return true; }); beat(b, t, dt);
  };
})();
