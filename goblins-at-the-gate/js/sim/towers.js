/* What towers do, and everything that flies through the air. */
(function () {
  'use strict';
  const { clamp, lerp, gdist, lean } = LS.util;
  const B = LS.Battle.prototype, SKY = LS.SKY;
  const ACT = .46;                                               // seconds one attack of the crew takes
  const LOOSE = .24;                                             // from the start of the move until the shot leaves

  /* Where shots leave each tower: [sideways, height], per crew member; levels 1-3, then the two masteries */
  const MUZZLE = LS.muzzles = {
    archer: [[[0, 84]], [[-15, 111], [15, 109]], [[-16, 118], [16, 116]], [[4, 120]], [[-29, 96], [29, 96], [0, 84]]],
    sword: [[[0, 20]], [[0, 20]], [[0, 20]], [[0, 20]], [[0, 20]]],
    magic: [[[0, 126]], [[0, 142]], [[0, 148]], [[0, 159]], [[0, 164]]],
    powder: [[[0, 12]], [[0, 20]], [[0, 24]], [[6, 84]], [[0, 35]]],
    frost: [[[0, 122]], [[0, 136]], [[0, 144]], [[0, 140]], [[-26, 128], [26, 126], [0, 146]]],
    ballista: [[[5, 68]], [[3, 75]], [[1, 75]], [[1, 108]], [[0, 94], [0, 97], [0, 91]]],
    hammer: [[[0, 40]], [[0, 40]], [[0, 40]], [[0, 40]], [[0, 92]]],
    flame: [[[15, 103]], [[-5, 127]], [[-3, 122]], [[23, 106]], [[0, 96]]],
    thorn: [[[0, 60]], [[0, 60]], [[0, 60]], [[0, 60]], [[0, 98]]],
    crypt: [[[0, 60]], [[0, 60]], [[0, 60]], [[0, 60]], [[0, 52]]],
    griffin: [[[0, 80]], [[0, 76]], [[0, 74]], [[0, 76]], [[0, 78]]],
    drum: [[[0, 70]], [[0, 70]], [[0, 70]], [[35, 101]], [[0, 138]]]
  };
  const BARREL = [46, 50, 67, 0, 42];                            // the length of the barrel a ball leaves through; above stands where it turns
  const muzzle = (t, i = 0) => { const q = MUZZLE[t.type][t.m ? 2 + t.m : t.lv - 1]; return q[i % q.length]; };
  LS.muzzle = muzzle; LS.barrel = (l, m) => BARREL[m ? 2 + m : l - 1]; LS.snout = [37, 35, 38, 39]; // how far it is from a dragon's neck to its mouth

  /* Numbers for a tower as it stands. s.sk holds the learned abilities, each with its rank r (0-2).
     What its stars add (data/stars.js): a part more of something, so much on top, or something new that only this tower knows what to do with.
     gifts: treasures from the dungeon. What they add to the damage is only noted here (s.k); hurt() puts it on every blow. */
  const PART = new Set(['range', 'splash', 'hp', 'hold', 'venom', 'wide']), TOP = new Set(['slow', 'slowT', 'stun', 'burnT', 'life', 'time', 'n', 'haste', 'cheer']);
  LS.towerStats = function (type, lv, m, kn = [0, 0], perks = {}, gifts) {
    const D = LS.towers[type], b = m ? D.mastery[m - 1] : D.lv[lv - 1], s = { ...b, air: b.air ?? D.air }, X = LS.starFx(type, perks); if (b.lord) s.lord = { ...b.lord };
    const up = k => { for (const q of [s, s.lord]) if (q && q.dmg) q.dmg = q.dmg.map(v => v * k); if (s.dps) s.dps = Array.isArray(s.dps) ? s.dps.map(v => v * k) : s.dps * k; if (s.burn) s.burn *= k; }, men = k => { if (s.hp) s.hp *= k; if (s.lord) s.lord.hp *= k; };
    for (const k in X) {
      const v = X[k]; if (k === 'dmg') up(1 + v); else if (k === 'rate') { if (s.rate) s.rate /= 1 + v; else up(1 + v); } else if (k === 'hp') men(1 + v); else if (k === 'back') { if (s.back) s.back *= 1 - v; }
      else if (PART.has(k)) { if (s[k]) s[k] *= 1 + v; } else if (TOP.has(k)) { if (s[k] !== undefined) s[k] += v; } else if (k !== 'cost') s[k] = (s[k] || 0) + v;
    }
    s.sk = m ? b.skills.map((q, i) => kn[i] ? { ...q, r: kn[i] - 1 } : null) : [null, null]; const [a, c] = s.sk, L = LEARNED[s.id]; if (L) L(s, a, c);
    for (const [k, most] of [['armour', .8], ['pierce', .9], ['slow', .8]]) if (s[k]) s[k] = Math.min(most, s[k]);
    if (gifts) { s.range *= gifts.range; s.k = gifts.dmg[type]; men(gifts.men); if (s.back) s.back *= gifts.back; } return s;
  };
  /* Abilities that change the numbers of their tower. The others do something by themselves, or go along with every shot. */
  const LEARNED = {
    guard(s, a) { if (a) s.reflect = a.v[a.r]; },
    lance(s, a, c) { if (a) s.shatter = a.v[a.r]; if (c) s.freeze += c.v[c.r]; },
    harpoon(s, a, c) { if (a) { s.pin += a.pin[a.r]; s.gash = a.v[a.r]; } if (c) s.giant = (s.giant || 0) + c.v[c.r]; },
    scorpion(s, a, c) { if (a) s.n += a.n[a.r]; if (c) s.gash = c.v[c.r]; },
    bell(s, a, c) { if (a) s.fear += a.v[a.r]; if (c) s.dread = c.v[c.r]; },
    maw(s, a) { if (a) s.eat = (s.eat || 0) + a.v[a.r]; },
    strangler(s, a, c) { if (a) s.grip = a.v[a.r]; if (c) { s.n += c.n[c.r]; s.range *= 1 + c.far[c.r]; } },
    bonelord(s, a) { if (a) { s.lord.hp *= 1 + a.hp[a.r]; s.lord.armour += a.v[a.r]; } },
    souls(s, a, c) { s.hops = a ? a.n[a.r] : 0; if (c) s.haunt = c.v[c.r]; },
    riders(s, a, c) { if (c) s.rate /= 1 + c.v[c.r]; },
    king(s, a) { if (a) s.gash = a.v[a.r]; },
    dawn(s, a) { if (a) s.mend += a.v[a.r]; }
  };

  B.price = function (type, what = 'build', a, t) {
    const D = LS.towers[type], off = (1 - (LS.starFx(type, this.perks).cost || 0)) * this.boon.price;
    return Math.round((what === 'build' ? D.lv[0].cost : what === 'up' ? D.lv[a].cost : what === 'mastery' ? D.mastery[a - 1].cost : D.mastery[t.m - 1].skills[a].cost[t.kn[a]]) * off / 5) * 5;
  };
  B.pay = function (n) { if (!(this.coins >= n)) return false; this.coins -= n; this.stats.spent += n; return true; };
  B.build = function (i, type) {
    const p = this.plots[i]; if (!p || p.tower || this.state !== 'play' || !this.five.includes(type)) return false; const c = this.price(type); if (!this.pay(c)) return false;
    const t = p.tower = { i, x: p.x, y: p.y, type, lv: 1, m: 0, kn: [0, 0], cd: .9, spent: c, dealt: 0, stop: 0, stopT: 0, stopBy: null, dust: 0, dustK: 0, hasteT: 0, hasteK: 0, light: 0, brave: 0, n: 0, act: [-1, -1, -1], kick: 0, face: 1, tilt: .5, way: 0, units: [], birds: null, ramp: 0, charge: 0, blow: 0, ang: 0, clk: [4, 7], away: 0, beam: null, born: this.time, fresh: true };
    if (this.masons > 0) { this.masons--; t.lv = 2; } this.stats.built++; if (LS.towers[type].flag) { const q = this.closest(t.x, t.y); t.flag = [q.x, q.y]; } this.refit(t); this.staff(t); this.emit('build', { tower: t }); return true;
  };
  /* Whoever belongs to a tower besides its crew: soldiers, the Bone Lord, griffins */
  B.staff = function (t) { if (t.type === 'sword') this.muster(t); else if (LS.towerStaff[t.type]) LS.towerStaff[t.type](this, t); };
  B.statsOf = function (type, lv, m, kn) { return LS.towerStats(type, lv, m, kn, this.perks, this.gifts); };
  B.refit = function (t) { t.s = this.statsOf(t.type, t.lv, t.m, t.kn); t.r = t.s.range; t.name = t.m ? LS.towers[t.type].mastery[t.m - 1].name : LS.towers[t.type].name; this.starlight(); };
  /* What neighbours do for each other: Star-Callers and drums make them faster, a Banner of Dawn makes them hit harder. The best of each kind counts. */
  B.starlight = function () {
    const all = this.plots.map(p => p.tower).filter(Boolean); for (const t of all) {
      let star = 0, drum = 0, dawn = 0; for (const q of all) { if (q === t) continue; const s = q.s, r = gdist(q.x, q.y, t.x, t.y), k = s.sk[1]; if (s.id === 'star' && k && r < 175) star = Math.max(star, k.v[k.r]); if (s.haste && r < s.range) drum = Math.max(drum, s.haste); if (s.id === 'dawn' && k && r < s.range) dawn = Math.max(dawn, k.v[k.r]); }
      t.light = star + drum; t.brave = dawn;
    }
  };
  /* The next level; with k a mastery (1, 2); on a mastered tower, ability k (0, 1) */
  B.upgrade = function (i, k) {
    const t = this.plots[i] && this.plots[i].tower; if (!t || this.state !== 'play') return false; let c, how = 'up';
    if (t.m) { k = k || 0; if (!(t.kn[k] < 3)) return false; c = this.price(t.type, 'skill', k, t); if (!this.pay(c)) return false; t.kn[k]++; t.clk[k] = Math.min(t.clk[k], 2); how = 'skill'; }
    else if (t.lv < 3) { c = this.price(t.type, 'up', t.lv); if (!this.pay(c)) return false; t.lv++; }
    else { if (k !== 1 && k !== 2) return false; c = this.price(t.type, 'mastery', k); if (!this.pay(c)) return false; t.m = k; t.beam = null; t.blow = 0; how = 'mastery'; }
    t.spent += c; if (how !== 'skill') { t.born = this.time; t.fresh = false; t.act.fill(-1); t.cd = Math.max(t.cd, .5); } this.refit(t); this.staff(t); this.emit('upgrade', { tower: t, how }); return true;
  };
  /* A tower that has been shut opens sooner if somebody helps: a web tears, ice cracks, fire is beaten out */
  B.tear = function (i) { const t = this.plots[i] && this.plots[i].tower; if (!t || !(t.stop > 0) || this.state !== 'play') return false; t.stop = Math.max(0, t.stop - .9); this.emit('tear', { tower: t, by: t.stopBy, free: t.stop <= 0 }); return true; };
  B.shut = function (t, sec, by) { if (this.plots[t.i].tower !== t || t.stop > sec || t.proof > this.time) return; t.stop = t.stopT = sec; t.stopBy = by; this.emit('hush', { tower: t, by }); };
  B.refund = function (t) { return Math.round(t.spent * (this.wave === 0 ? 1 : .7)); };
  B.sell = function (i) { const p = this.plots[i], t = p && p.tower; if (!t || this.state !== 'play') return false; const n = this.refund(t); this.coins += n; for (const u of t.units) { this.release(u); if (!u.dead) this.emit('poof', { x: u.x, y: u.y }); u.dead = u.gone = true; } for (const q of t.birds || []) this.emit('poof', { x: q.x, y: q.y, z: q.z }); p.tower = null; this.starlight(); this.emit('sell', { x: t.x, y: t.y, n, tower: t }); return true; };

  /* Three soldiers around the flag, or four. New ones step out of the door one after the other. */
  B.muster = function (t) {
    const s = t.s, art = t.m === 1 ? 'guard' : t.m === 2 ? 'great' : 'sword' + t.lv, [a, c] = s.sk;
    for (let k = 0; k < 3 + (s.men || 0); k++) {
      let u = t.units[k]; const old = u ? u.hp / u.max : 1;
      if (!u) { u = t.units[k] = { id: 'S' + t.i + '.' + k + '.' + this.time.toFixed(2), kind: 'soldier', tower: t, slot: k, x: t.x, y: t.y + 9, face: 1, atk: -1, cd: k * .2, calm: 0, pace: k * 9, stun: 0, dead: true, wait: .75 + k * .4, hold: 0, fury: 0, foe: null, hits: 0 }; this.units.push(u); }
      Object.assign(u, { art, max: s.hp, hp: u.dead ? 0 : Math.max(1, s.hp * Math.min(1, old + .35)), dmg: s.dmg, rate: s.rate, armour: s.armour, back: s.back, speed: 88, guard: 80, sweep: s.sweep, reflect: s.reflect || 0, regen: (s.id === 'guard' && a ? a.heal[a.r] : 0) + s.hp * (s.mend || 0), last: s.last || 0, bash: s.id === 'guard' && c ? c.v[c.r] : 0, chop: s.id === 'great' && c ? c.v[c.r] : 0 });
      if (s.id === 'great' && a && u.spin === undefined) u.spin = 1 + k * 1.4;
    }
    this.form(t);
  };
  B.form = function (t) { const [x, y] = t.flag; t.units.forEach((u, k) => { u.home = [clamp(x, 36, 1244) + [-22, 22, 1, 3, -38, 38][k % 6], clamp(y, 40, 702) + [-9, -4, 15, -24, 8, 10][k % 6]]; }); };
  B.rally = function (i, x, y) { const t = this.plots[i] && this.plots[i].tower; if (!t || !LS.towers[t.type].flag || t.s.id === 'souls') return false; if (gdist(t.x, t.y, x, y) > t.r) return false; const q = this.closest(x, y); if (q.dist > 60) return false; if (q.dist > 20) { x = q.x; y = q.y; } t.flag = [x, y]; for (const u of t.units) this.release(u); this.form(t); this.emit('flag', { x, y }); return true; };

  /* The enemy closest to the gate inside the ring */
  B.aim = function (x, y, r, air = true, ok) { let b = null; for (const f of this.foes) { if (f.dead || f.hidden || f.rising > 0 || (f.fly && !air) || f.d < 14 || (b && f.left >= b.left)) continue; if (gdist(x, y, f.x, f.y) > r || (ok && !ok(f))) continue; b = f; } return b; };
  B.crowd = function (x, y, R, r, air = true) { let best = null, bs = 0; const c = this.near(x, y, R, f => f.d > 14 && (air || !f.fly)); for (const f of c) { let s = 0; for (const g of c) if (gdist(f.x, f.y, g.x, g.y) < r) s += 1 + Math.min(3, g.hp / 220); if (s > bs) { bs = s; best = f; } } return best; };
  /* Where a walking enemy will be in t seconds */
  B.lead = function (f, t) { if (!f.moving || f.blockers.length) return { x: f.x, y: f.y }; return f.path.at(Math.min(f.path.len, f.d + (f.v || 0) * t), f.off, {}); };

  B.towerStep = function (t, dt) {
    for (let i = 0; i < 3; i++) if (t.act[i] >= 0) { t.act[i] += dt / ACT; if (t.act[i] >= 1) t.act[i] = -1; }
    if (t.kick > 0) t.kick = Math.max(0, t.kick - dt * 3); if (t.away > 0) t.away -= dt; if (t.dust > 0) t.dust -= dt; if (t.birds) LS.flock(this, t, dt); if (t.stop > 0) { t.stop -= dt; t.beam = null; t.blow = 0; return; } if (t.hasteT > 0) t.hasteT -= dt;
    if (t.type === 'sword') return; const h = this.hero, far = h && h.id0 === 'vesna' && !h.dead && gdist(h.x, h.y, t.x, t.y) < 180; t.r = t.s.range * (far ? 1 + h.sk.habit.far : 1);
    const sp = pace(t); if (t.palT > 0 && t.palT < this.time) t.palT = 0; if (t.cd > 0) t.cd -= dt * sp; if (this.time - t.born < .55 || (this.clock > 0 && !this.foes.length)) return; FIRE[t.s.id || t.type](this, t, dt, sp);
  };
  /* How fast a tower works just now */
  const pace = LS.towerPace = t => (t.hasteT > 0 ? 1 + t.hasteK : 1) * (1 + t.light + (t.palT > 0 ? t.pal : 0)) * (t.dust > 0 ? 1 - t.dustK : 1);
  const aimAt = (t, f) => { t.mark = f; t.face = f.x >= t.x ? 1 : -1; t.tilt = clamp(.16 + Math.hypot(f.x - t.x, f.y - t.y) / 330, .24, .78); t.way = clamp(Math.atan2(f.y - f.h * .5 - (f.fly ? SKY : 0) - t.y + muzzle(t)[1], Math.max(24, Math.abs(f.x - t.x))), -1.1, 1.25); }; // tilt: how far a barrel leans over; way: up or down from straight ahead, for whatever points at the enemy
  const swing = (t, i, f) => { t.act[i] = 0; aimAt(t, f); };
  const crit = (b, s) => s.crit && b.rand() < s.crit;
  const full = t => t.s.fourth && ++t.n % 4 === 0 ? 2 : 1; // a double charge in every fourth shot
  /* An ability that goes off by itself; fn says whether there was anything to do */
  const timed = (t, i, dt, fn) => { const q = t.s.sk[i]; if (!q) return; t.clk[i] -= dt; if (t.clk[i] <= 0) t.clk[i] = fn(q, q.r) ? q.every[q.r] : .4; };
  /* A shot, and now and then a second one right behind it */
  const loose = (b, t, o) => { b.shoot(t, o); if (t.s.twice && b.rand() < t.s.twice) b.shoot(t, { ...o, delay: o.delay + .13 }); };

  const FIRE = LS.towerMind = {
    archer(b, t) { if (t.cd > 0) return; const f = b.aim(t.x, t.y, t.r); if (!f) return; const s = t.s, i = t.lv > 1 ? t.n++ % 2 : 0, c = crit(b, s); t.cd = s.rate; swing(t, i, f); loose(b, t, { kind: 'arrow', foe: f, crew: i, delay: LOOSE, dmg: b.roll(s.dmg) * (c ? 2 : 1), type: 'phys', crit: c }); },
    hawk(b, t, dt, sp) {
      timed(t, 1, dt * sp, (q, r) => { let f = null; for (const g of b.near(t.x, t.y, t.r, g => g.d > 14)) if (!f || g.hp > f.hp) f = g; if (!f) return false; t.away = 1.5; const x = t.x - 33, z = 106; b.shots.push({ kind: 'hawk', foe: f, sx: x, sy: t.y, sz: z, tx: f.x, ty: f.y, tz: 20, x, y: t.y, z, t: 0, T: .75, arc: 34, dmg: q.v[r], type: 'true', tower: t, show: 1, wob: 0 }); b.emit('sfx', { k: 'falcon', x: t.x }); return true; });
      if (t.cd > 0) return; const f = b.aim(t.x, t.y, t.r); if (!f) return; const s = t.s, c = crit(b, s), k = s.sk[0]; t.cd = s.rate; swing(t, 0, f); loose(b, t, { kind: 'bolt', foe: f, delay: LOOSE, dmg: b.roll(s.dmg) * (c ? 2 : 1), type: 'phys', pierce: s.pierce, crit: c, mark: k ? k.v[k.r] : 0 });
    },
    volley(b, t, dt, sp) {
      timed(t, 1, dt * sp, (q, r) => { const f = b.crowd(t.x, t.y, t.r, 60); if (!f) return false; const g = b.lead(f, .7); b.zone({ kind: 'rain', x: g.x, y: g.y, r: 60, T: 1.8, n: 0, count: 15, every: .1, dmg: q.v[r], tower: t }); b.emit('sfx', { k: 'volley', x: t.x }); return true; });
      if (t.cd > 0) return; const s = t.s, c = b.near(t.x, t.y, t.r, f => f.d > 14).sort((p, q) => p.left - q.left); if (!c.length) return; t.cd = s.rate; t.n++; swing(t, 0, c[0]); t.act[1] = t.act[2] = 0; const k = s.sk[0];
      for (let i = 0; i < s.fan && i < c.length * 2; i++) { const cr = crit(b, s); loose(b, t, { kind: 'arrow', foe: c[i % c.length], crew: i % 3, delay: LOOSE + i * .015, dmg: b.roll(s.dmg) * (cr ? 2 : 1), type: 'phys', crit: cr, bleed: k ? k.v[k.r] : 0 }); }
    },
    magic(b, t) { if (t.cd > 0) return; const f = b.aim(t.x, t.y, t.r); if (!f) return; const s = t.s; t.cd = s.rate; swing(t, 0, f); b.shoot(t, { kind: 'orb', foe: f, delay: LOOSE, dmg: b.roll(s.dmg), type: 'magic', dazzle: s.dazzle }); },
    star(b, t, dt, sp) {
      const s = t.s; let f = t.beam; if (!f || f.dead || f.hidden || f.rising > 0 || gdist(t.x, t.y, f.x, f.y) > t.r * 1.06) { f = t.beam = b.aim(t.x, t.y, t.r); t.ramp *= f ? .35 : 1; }
      if (f) { t.ramp = Math.min(1, t.ramp + dt * sp / s.ramp); t.face = f.x >= t.x ? 1 : -1; if (t.act[0] < 0) t.act[0] = 0; if (t.act[0] > .5) t.act[0] = .5; b.hurt(f, lerp(s.dps[0], s.dps[1], t.ramp * t.ramp) * sp * dt, 'magic', { tick: 1, tower: t }); if (s.dazzle) b.slow(f, 'dazzle', s.dazzle, .3); } else t.ramp = Math.max(0, t.ramp - dt);
      timed(t, 0, dt * sp, (q, r) => { const g = b.crowd(t.x, t.y, t.r, 60); if (!g) return false; const p = b.lead(g, .7); b.shots.push({ kind: 'star', sx: p.x - 160, sy: p.y - 40, sz: 460, tx: p.x, ty: p.y, tz: 0, x: p.x - 160, y: p.y - 40, z: 460, t: 0, T: .7, arc: 0, splash: 66, air: true, dmg: q.v[r], type: 'magic', tower: t }); return true; });
    },
    storm(b, t, dt, sp) {
      timed(t, 1, dt * sp, (q, r) => { const f = b.crowd(t.x, t.y, t.r, 70); if (!f) return false; const g = b.lead(f, .8); b.zone({ kind: 'cloud', x: g.x, y: g.y, r: 84, T: 2.5, n: 0, count: 5, dmg: q.v[r], tower: t }); b.emit('sfx', { k: 'rumble', x: t.x }); return true; });
      const s = t.s, f0 = t.cd <= 0 || t.charge > 0 ? b.aim(t.x, t.y, t.r) : null; if (!(t.charge > 0)) { if (f0) { t.cd = s.rate; t.charge = LOOSE; swing(t, 0, f0); } return; }
      t.charge -= dt; if (t.charge > 0) return; if (!f0) { t.cd = Math.min(t.cd, .2); return; } t.kick = 1; const k = s.sk[0], numb = k && b.rand() < .34 ? k.v[k.r] : 0, pts = [[t.x, t.y - muzzle(t)[1]]], hit = new Set(); let f = f0, dmg = b.roll(s.dmg);
      for (let i = 0; i < s.chain && f; i++) { hit.add(f); pts.push([f.x, f.y - f.h * .5 - (f.fly ? SKY : 0)]); b.hurt(f, dmg, 'magic', { tower: t, kind: 'zap' }); if (numb) b.hold(f, numb); if (s.dazzle) b.slow(f, 'dazzle', s.dazzle, 1); dmg *= .86; f = b.near(f.x, f.y, 112, g => !hit.has(g))[0]; }
      b.emit('zap', { pts, numb });
    },
    powder(b, t) { if (t.cd > 0) return; const f = b.aim(t.x, t.y, t.r, false); if (!f) return; const s = t.s; t.cd = s.rate; swing(t, 0, f); b.lob(t, { kind: 'bomb', dmg: b.roll(s.dmg) * full(t), type: 'blast', splash: s.splash }, f, .2); },
    rocket(b, t, dt, sp) {
      timed(t, 1, dt * sp, (q, r) => { const f = b.crowd(t.x, t.y, t.r, 74); if (!f) return false; swing(t, 0, f); b.shoot(t, { kind: 'big', foe: f, delay: .2, dmg: q.v[r], type: 'blast', splash: 78, air: true, slowT: .75, arc: 120 }); return true; });
      if (t.cd > 0) return; const s = t.s, c = b.near(t.x, t.y, t.r, f => f.d > 14); if (!c.length) return; t.cd = s.rate; t.n++; swing(t, 0, c[0]); const k = s.sk[0], n = s.salvo + (k && t.n % 3 === 0 ? k.v[k.r] : 0), two = s.fourth && t.n % 4 === 0 ? 2 : 1;
      for (let i = 0; i < n; i++) { const f = c[Math.floor(b.rand() * Math.min(c.length, 9))]; b.shoot(t, { kind: 'rocket', foe: f, ox: (i % 5 - 2) * 14.4, delay: .2 + i * .1, dmg: b.roll(s.dmg) * two, type: 'blast', splash: s.splash, air: true, slowT: .4, arc: 46 + (i * 37 % 30) }); }
    },
    mortar(b, t) { if (t.cd > 0) return; const f = b.crowd(t.x, t.y, t.r, 50, false); if (!f) return; const s = t.s, [k, q] = s.sk; t.cd = s.rate; swing(t, 0, f); b.lob(t, { kind: 'pot', dmg: b.roll(s.dmg) * full(t), type: 'blast', splash: s.splash, fire: { dps: s.burn, T: s.burnT + (k ? k.t[k.r] : 0), slow: k ? k.v[k.r] : 0 }, shards: q ? { n: q.n[q.r], dmg: q.v[q.r] } : null }, f, .2); }
  };
  /* For the kinds in arsenal.js */
  LS.towerKit = { ACT, LOOSE, muzzle, aimAt, swing, timed };

  /* ---- Things in the air ---- */
  const SPEED = { arrow: 560, bolt: 1150, orb: 380, rocket: 330, big: 260, flask: 330, glob: 230, flame: 360, note: 300, brew: 420, slug: 950, wisp: 250, shield: 480, knife: 620, frost: 520, rat: 215, spit: 420, fireball: 340, ice: 430, lance: 820, harpoon: 1050, root: 560, ghost: 250 };
  const ARC = { arrow: d => d * .1, rat: () => 0, shield: () => 0, flask: d => 16 + d * .12, brew: () => 26, root: () => 0, ghost: d => 20 + d * .16, ice: d => 10 + d * .08 };
  B.shoot = function (t, o) {
    const f = o.foe, d = Math.hypot(f.x - t.x, f.y - t.y), m = t.type ? muzzle(t, o.crew) : [0, 40], ox = o.ox ?? m[0], z = o.z ?? m[1];
    this.shots.push(Object.assign({ sx: t.x + ox, sy: t.y, sz: z, tx: f.x, ty: f.y, tz: o.low ? 2 : f.h * .5 + (f.fly ? SKY : 0), x: t.x + ox, y: t.y, z, t: 0, T: Math.max(.09, d / SPEED[o.kind]) + (o.slowT || 0), arc: ARC[o.kind] ? ARC[o.kind](d) : 4, tower: t.type ? t : null, hero: t.hero ? 1 : 0, wob: this.rand() * 6 }, o)); this.emit('sfx', { k: o.kind, x: t.x, d: o.delay || 0 });
  };
  B.lob = function (t, o, f, delay) {
    const m = t.type ? muzzle(t) : [0, 30], d = Math.hypot(f.x - t.x, f.y - t.y), T = .5 + d / 430, q = this.lead(f, T + delay), gun = t.type === 'powder' ? BARREL[t.m ? 2 + t.m : t.lv - 1] : 0, sx = t.x + m[0] + (gun && t.face * Math.sin(lean(t.tilt)) * gun), sz = m[1] + (gun && Math.cos(lean(t.tilt)) * gun); // from the mouth of the barrel; heroes throw by hand
    this.shots.push(Object.assign({ sx, sy: t.y, sz, tx: q.x, ty: q.y, tz: 0, x: sx, y: t.y, z: sz, t: 0, T, arc: 62 + d * .22, delay, tower: t.type ? t : null, hero: t.hero ? 1 : 0, wob: 0 }, o)); this.emit('sfx', { k: o.kind === 'jug' ? 'flask' : 'lob', x: t.x, d: delay });
  };
  B.shotStep = function (s, dt) {
    if (s.delay > 0) {
      s.delay -= dt; if (s.foe && (s.foe.dead || s.foe.hidden)) { const g = s.tower ? this.aim(s.tower.x, s.tower.y, s.tower.r, true) : null; if (g) s.foe = g; else { s.done = true; return; } }
      if (s.delay <= 0 && s.tower) { s.tower.kick = 1; this.emit('muzzle', { tower: s.tower, kind: s.kind, x: s.sx, y: s.sy, z: s.sz }); } return;
    }
    const was = s.t / s.T; s.t += dt; const q = s.foe || s.unit; if (q) { if (q.dead || q.hidden) { s.foe = s.unit = null; } else { s.tx = q.x; s.ty = q.y; s.tz = s.low ? 2 : s.foe ? q.h * .5 + (q.fly ? SKY : 0) : (q.fly ? q.h : 18); } }
    const p = Math.min(1, s.t / s.T); s.x = lerp(s.sx, s.tx, p); s.y = lerp(s.sy, s.ty, p); s.z = lerp(s.sz, s.tz, p) + s.arc * 4 * p * (1 - p); if (s.line) this.skewer(s, was, p); if (p >= 1) { s.done = true; this.land(s); }
  };
  B.land = function (s) {
    const by = { tower: s.tower, hero: s.hero, kind: s.kind };
    if (s.evil) { // thrown by the enemy: at a tower, at a place, or at somebody
      if (s.onto) { this.shut(s.onto, s.stop, s.by); return; }
      if (!s.r) { if (s.unit) this.wound(s.unit, s.dmg, null); this.emit('hit', { x: s.tx, y: s.ty - 16, kind: s.kind, unit: s.unit, from: s.sx }); return; }
      for (const u of this.units) if (!u.dead && !u.fly && gdist(u.x, u.y, s.tx, s.ty) < s.r) this.wound(u, s.dmg, null); if (s.fire) this.zone({ kind: s.fire.kind || 'blaze', evil: 1, x: s.tx, y: s.ty, r: s.r * .9, T: s.fire.T, dps: s.fire.dps }); this.emit('boom', { x: s.tx, y: s.ty, z: 0, r: s.r, kind: s.kind }); return;
    }
    if (LS.landing[s.kind]) { LS.landing[s.kind](this, s, by); return; }
    if (s.splash) {
      const E = s.tower && s.tower.s; this.blast(s.tx, s.ty, s.splash, s.dmg, s.type, { ...by, air: s.air, stun: Math.max(s.stun || 0, E && E.numb || 0), heavy: E && E.heavy, show: s.show }); if (s.fire) this.zone({ kind: 'fire', x: s.tx, y: s.ty, r: s.splash * .95, T: s.fire.T, dps: s.fire.dps, slow: s.fire.slow, tower: s.tower, hero: s.hero });
      if (s.shards) for (const g of this.near(s.tx, s.ty, 175, g => !g.fly && gdist(g.x, g.y, s.tx, s.ty) > s.splash * .5).slice(0, s.shards.n)) this.shots.push({ kind: 'shard', foe: g, sx: s.tx, sy: s.ty, sz: 8, tx: g.x, ty: g.y, tz: g.h * .5, x: s.tx, y: s.ty, z: 8, t: 0, T: .16 + Math.hypot(g.x - s.tx, g.y - s.ty) / 420, arc: 26, dmg: s.shards.dmg, type: 'blast', tower: s.tower, wob: this.rand() * 6 });
      if (!s.quiet) this.emit('boom', { x: s.tx, y: s.ty, z: s.tz, r: s.splash, kind: s.kind, big: s.big }); else this.emit('hit', { x: s.tx, y: s.ty, kind: 'arrow', ground: 1, from: s.sx });
      if (s.hops > 0) { const c = this.near(s.tx, s.ty, 125, f => !f.fly && gdist(f.x, f.y, s.tx, s.ty) > 12), g = c[Math.floor(this.rand() * Math.min(3, c.length))], x = g ? g.x : s.tx, y = g ? g.y : s.ty; this.shots.push({ ...s, foe: null, hops: s.hops - 1, sx: s.tx, sy: s.ty, sz: 4, tx: x, ty: y, tz: 0, x: s.tx, y: s.ty, z: 4, t: 0, T: .5, arc: 46, done: false }); } // a hot potato goes on to the next one
      return;
    }
    if (s.home) { // a thrown shield goes on to the next one, and at last back to its owner
      const u = s.home, hit = s.foe && !s.foe.dead ? s.foe : null, on = (o) => this.shots.push({ ...s, delay: 0, done: false, sx: s.tx, sy: s.ty, sz: s.tz, x: s.tx, y: s.ty, z: s.tz, t: 0, ...o }); if (s.back) return; if (hit) { if (s.stun) this.stun(hit, s.stun); this.hurt(hit, s.dmg, s.type, by); this.emit('hit', { x: s.tx, y: s.ty - s.tz, kind: 'shield', foe: hit, from: s.sx }); }
      const g = s.hops > 0 ? this.near(s.tx, s.ty, 150, q => !s.met.includes(q))[0] : null; if (g) { s.met.push(g); on({ foe: g, unit: null, hops: s.hops - 1, T: Math.max(.1, Math.hypot(g.x - s.tx, g.y - s.ty) / 480) }); } else if (!u.dead) on({ foe: null, unit: u, back: 1, T: Math.max(.12, Math.hypot(u.x - s.tx, u.y - s.ty) / 480) }); return;
    }
    if (s.chill) { const f = s.foe; for (const g of this.near(s.tx, s.ty, 48)) { this.freeze(g, s.chill); this.hurt(g, g === f ? s.dmg : s.dmg * .5, s.type, by); } this.emit('hit', { x: s.tx, y: s.ty - s.tz, kind: 'frost' }); return; }
    if (s.warm) for (const g of this.near(s.tx, s.ty, s.warm, q => q !== s.foe)) this.hurt(g, s.dmg * s.share, s.type, by);
    const f = s.foe; if (!f || f.dead) { if (s.warm) this.emit('hit', { x: s.tx, y: s.ty - s.tz, kind: s.kind }); else this.emit('miss', { x: s.tx, y: s.ty, kind: s.kind, from: s.sx }); return; }
    if (s.mark) { f.mark = Math.max(f.markT > 0 ? f.mark : 0, s.mark); f.markT = 4; } if (s.dazzle) this.slow(f, 'dazzle', s.dazzle, 1); if (s.slow) this.slow(f, 'shot', s.slow, 1.6); if (s.bleed) this.bleed(f, { dps: s.bleed, t: 3, tower: s.tower });
    if (s.burn) this.ignite(f, { dps: s.burn, t: 3, hero: s.hero }); if (s.poison) this.venom(f, { dps: s.poison, t: 4, hero: s.hero }); if (s.sleep && !f.boss) { f.sleep = Math.max(f.sleep, s.sleep); f.atk = -1; } if (s.stun) this.stun(f, s.stun);
    this.hurt(f, s.dmg, s.type, { ...by, pierce: s.pierce, crit: s.crit, show: s.show }); this.emit('hit', { x: s.tx, y: s.ty - s.tz, kind: s.kind, crit: s.crit, foe: f, from: s.sx, shot: s });
  };
  /* Stunned, frozen or held by a tower. Nobody can be held for ever: after each time there is a moment in which no tower can do it again. Heroes and spells do not have to ask. */
  B.hold = function (f, t, ice) { if (!f.boss && f.firmT > this.time) return false; const was = f.stun; if (ice) this.freeze(f, t); else this.stun(f, t); if (!(f.stun > was)) return false; f.firmT = this.time + t + Math.min(1.4, .3 + t * .6); return true; };
  /* Frozen stiff. Ice leaves the colour and the cracks; what it does is the same as being stunned. */
  B.freeze = function (f, t) { const was = f.stun; this.stun(f, t); if (f.stun > was || f.froze > 0) f.froze = Math.max(f.froze || 0, f.boss ? t * .4 : t); };
  /* On fire: the hotter flame counts, a cooler one only keeps it going */
  B.ignite = function (f, o) { const q = f.burn; if (!q || q.t <= 0 || o.dps >= q.dps) f.burn = { ...o }; else q.t = Math.max(q.t, Math.min(o.t, 1.5)); };
  B.bleed = function (f, o) { const q = f.bleed; if (!q || q.t <= 0 || o.dps >= q.dps) f.bleed = { ...o }; else q.t = Math.max(q.t, Math.min(o.t, 1.5)); };
  B.venom = function (f, o) { const q = f.poison; if (!q || q.t <= 0 || o.dps >= q.dps) f.poison = { ...o }; else q.t = Math.max(q.t, Math.min(o.t, 1.5)); };
  /* Takes more from everyone; loses armour; hits softer. The strongest of each counts. */
  B.frail = function (f, k, t) { f.frail = Math.max(f.frailT > 0 ? f.frail : 0, k); f.frailT = Math.max(f.frailT, t); };
  B.melt = function (f, k, t) { f.soft = Math.max(f.softT > 0 ? f.soft : 0, k); f.softT = Math.max(f.softT, t); };
  B.daunt = function (f, k, t) { f.weak = Math.max(f.weakT > 0 ? f.weak : 0, k); f.weakT = Math.max(f.weakT, t); };
  /* Turns and runs back down the road */
  B.scare = function (f, t) { if (f.dead || f.hidden || f.rising > 0 || f.boldT > this.time) return; f.boldT = this.time + t + 3; f.back = Math.max(f.back, f.boss ? t * .3 : t); f.atk = -1; this.free(f); };
  /* Out of the sky: for a while it is on foot like everybody else */
  B.ground = function (f, t) { if (!f.fly || f.hen > 0) return false; f.fly = false; f.down = f.boss ? t * .4 : t; this.emit('down', { foe: f }); return true; };
  B.blast = function (x, y, r, dmg, type, o = {}) { let n = 0; for (const f of this.near(x, y, r + 8, f => o.air || !f.fly)) { const d = gdist(x, y, f.x, f.y), k = 1 - .5 * clamp((d / r - .35) / .65, 0, 1); if (o.stun) { if (o.tower) this.hold(f, o.stun); else this.stun(f, o.stun); } if (o.heavy) this.slow(f, 'blast', o.heavy, 1); this.hurt(f, dmg * k, type, o); n++; } return n; };
})();
