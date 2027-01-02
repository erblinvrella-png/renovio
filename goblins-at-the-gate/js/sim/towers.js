/* What towers do, and everything that flies through the air. */
(function () {
  'use strict';
  const { clamp, lerp, gdist, lean } = LS.util;
  const B = LS.Battle.prototype, SKY = LS.SKY;
  const ACT = .46;                                               // seconds one attack of the crew takes
  const LOOSE = .24;                                             // from the start of the move until the shot leaves

  /* Where shots leave each tower: [sideways, height], per crew member; levels 1-3, then the two masteries */
  const MUZZLE = {
    archer: [[[0, 84]], [[-15, 111], [15, 109]], [[-16, 118], [16, 116]], [[4, 120]], [[-29, 96], [29, 96], [0, 84]]],
    magic: [[[0, 126]], [[0, 142]], [[0, 148]], [[0, 159]], [[0, 164]]],
    powder: [[[0, 12]], [[0, 20]], [[0, 24]], [[6, 84]], [[0, 35]]],
    alch: [[[20, 82]], [[21, 88]], [[20, 114]], [[23, 116]], [[22, 97]]]
  };
  const BARREL = [46, 50, 67, 0, 42];                            // the length of the barrel a ball leaves through; above stands where it turns
  const muzzle = (t, i = 0) => { const q = MUZZLE[t.type][t.m ? 2 + t.m : t.lv - 1]; return q[i % q.length]; };
  LS.muzzle = muzzle; LS.barrel = (l, m) => BARREL[m ? 2 + m : l - 1];

  /* Numbers for a tower as it stands, star upgrades included. s.sk holds the learned abilities, each with its rank r (0-2).
     gifts: treasures from the dungeon. What they add to the damage is only noted here (s.k); hurt() puts it on every blow. */
  LS.towerStats = function (type, lv, m, kn = [0, 0], perks = {}, gifts) {
    const D = LS.towers[type], b = m ? D.mastery[m - 1] : D.lv[lv - 1], s = { ...b, air: b.air ?? D.air }, p = perks[type] || 0, up = k => { if (s.dmg) s.dmg = s.dmg.map(v => v * k); if (s.dps) s.dps = Array.isArray(s.dps) ? s.dps.map(v => v * k) : s.dps * k; if (s.burn) s.burn *= k; };
    if (type === 'archer') { if (p >= 1) s.range *= 1.08; if (p >= 2) up(1.12); if (p >= 3) s.crit = (s.crit || 0) + .1; }
    if (type === 'sword') { if (p >= 1) s.hp *= 1.18; if (p >= 2) s.back *= .7; if (p >= 3) { up(1.2); s.armour = Math.min(.8, s.armour + .08); } }
    if (type === 'magic') { if (p >= 1) s.range *= 1.08; if (p >= 2) up(1.12); if (p >= 3) s.dazzle = .2; }
    if (type === 'powder') { if (p >= 1) s.splash *= 1.12; if (p >= 2) up(1.12); }
    if (type === 'alch') { if (p >= 1) s.time += 1; if (p >= 2) up(1.15); if (p >= 3) s.twin = 1; }
    s.sk = m ? b.skills.map((q, i) => kn[i] ? { ...q, r: kn[i] - 1 } : null) : [null, null]; const [a, c] = s.sk;
    if (s.id === 'plague') { if (a) { up(1 + a.v[a.r]); s.hop = a.hop[a.r]; } if (c) s.eat = c.v[c.r]; } if (s.id === 'guard' && a) s.reflect = a.v[a.r];
    if (gifts) { s.range *= gifts.range; s.k = gifts.dmg[type]; if (s.hp) s.hp *= gifts.men; } return s;
  };

  B.price = function (type, what = 'build', a, t) {
    const D = LS.towers[type], off = (type === 'powder' && this.perk('powder') >= 3 ? .88 : 1) * this.boon.price;
    return Math.round((what === 'build' ? D.lv[0].cost : what === 'up' ? D.lv[a].cost : what === 'mastery' ? D.mastery[a - 1].cost : D.mastery[t.m - 1].skills[a].cost[t.kn[a]]) * off / 5) * 5;
  };
  B.pay = function (n) { if (!(this.coins >= n)) return false; this.coins -= n; this.stats.spent += n; return true; };
  B.build = function (i, type) {
    const p = this.plots[i]; if (!p || p.tower || this.state !== 'play') return false; const c = this.price(type); if (!this.pay(c)) return false;
    const t = p.tower = { i, x: p.x, y: p.y, type, lv: 1, m: 0, kn: [0, 0], cd: .9, spent: c, dealt: 0, stop: 0, stopT: 0, stopBy: null, dust: 0, dustK: 0, hasteT: 0, hasteK: 0, light: 0, n: 0, act: [-1, -1, -1], kick: 0, face: 1, tilt: .5, units: [], ramp: 0, charge: 0, clk: [4, 7], away: 0, beam: null, born: this.time, fresh: true };
    if (this.masons > 0) { this.masons--; t.lv = 2; } this.stats.built++; this.refit(t); if (type === 'sword') { const q = this.closest(t.x, t.y); t.flag = [q.x, q.y]; this.muster(t); } this.emit('build', { tower: t }); return true;
  };
  B.statsOf = function (type, lv, m, kn) { return LS.towerStats(type, lv, m, kn, this.perks, this.gifts); };
  B.refit = function (t) { t.s = this.statsOf(t.type, t.lv, t.m, t.kn); t.r = t.s.range; t.name = t.m ? LS.towers[t.type].mastery[t.m - 1].name : LS.towers[t.type].name; this.starlight(); };
  /* Star-Callers make their neighbours work faster; the best one counts */
  B.starlight = function () {
    const all = this.plots.map(p => p.tower).filter(Boolean); for (const t of all) { t.light = 0; for (const q of all) { const k = q.s.id === 'star' && q.s.sk[1]; if (k && q !== t && gdist(q.x, q.y, t.x, t.y) < 175) t.light = Math.max(t.light, k.v[k.r]); } }
  };
  /* The next level; with k a mastery (1, 2); on a mastered tower, ability k (0, 1) */
  B.upgrade = function (i, k) {
    const t = this.plots[i] && this.plots[i].tower; if (!t || this.state !== 'play') return false; let c, how = 'up';
    if (t.m) { k = k || 0; if (!(t.kn[k] < 3)) return false; c = this.price(t.type, 'skill', k, t); if (!this.pay(c)) return false; t.kn[k]++; t.clk[k] = Math.min(t.clk[k], 2); how = 'skill'; }
    else if (t.lv < 3) { c = this.price(t.type, 'up', t.lv); if (!this.pay(c)) return false; t.lv++; }
    else { if (k !== 1 && k !== 2) return false; c = this.price(t.type, 'mastery', k); if (!this.pay(c)) return false; t.m = k; t.beam = null; how = 'mastery'; }
    t.spent += c; if (how !== 'skill') { t.born = this.time; t.fresh = false; t.act.fill(-1); t.cd = Math.max(t.cd, .5); } this.refit(t); if (t.type === 'sword') this.muster(t); this.emit('upgrade', { tower: t, how }); return true;
  };
  /* A tower that has been shut opens sooner if somebody helps: a web tears, ice cracks, fire is beaten out */
  B.tear = function (i) { const t = this.plots[i] && this.plots[i].tower; if (!t || !(t.stop > 0) || this.state !== 'play') return false; t.stop = Math.max(0, t.stop - .9); this.emit('tear', { tower: t, by: t.stopBy, free: t.stop <= 0 }); return true; };
  B.shut = function (t, sec, by) { if (this.plots[t.i].tower !== t || t.stop > sec) return; t.stop = t.stopT = sec; t.stopBy = by; this.emit('hush', { tower: t, by }); };
  B.refund = function (t) { return Math.round(t.spent * (this.wave === 0 ? 1 : .7)); };
  B.sell = function (i) { const p = this.plots[i], t = p && p.tower; if (!t || this.state !== 'play') return false; const n = this.refund(t); this.coins += n; for (const u of t.units) { this.release(u); if (!u.dead) this.emit('poof', { x: u.x, y: u.y }); u.dead = u.gone = true; } p.tower = null; this.starlight(); this.emit('sell', { x: t.x, y: t.y, n, tower: t }); return true; };

  /* Three soldiers around the flag. New ones step out of the door one after the other. */
  B.muster = function (t) {
    const s = t.s, art = t.m === 1 ? 'guard' : t.m === 2 ? 'great' : 'sword' + t.lv, [a, c] = s.sk;
    for (let k = 0; k < 3; k++) {
      let u = t.units[k]; const old = u ? u.hp / u.max : 1;
      if (!u) { u = t.units[k] = { id: 'S' + t.i + '.' + k + '.' + this.time.toFixed(2), kind: 'soldier', tower: t, slot: k, x: t.x, y: t.y + 9, face: 1, atk: -1, cd: k * .2, calm: 0, pace: k * 9, stun: 0, dead: true, wait: .75 + k * .4, hold: 0, fury: 0, foe: null, hits: 0 }; this.units.push(u); }
      Object.assign(u, { art, max: s.hp, hp: u.dead ? 0 : Math.max(1, s.hp * Math.min(1, old + .35)), dmg: s.dmg, rate: s.rate, armour: s.armour, back: s.back, speed: 88, guard: 80, sweep: s.sweep, reflect: s.reflect || 0, regen: s.id === 'guard' && a ? a.heal[a.r] : 0, bash: s.id === 'guard' && c ? c.v[c.r] : 0, chop: s.id === 'great' && c ? c.v[c.r] : 0 });
      if (s.id === 'great' && a && u.spin === undefined) u.spin = 1 + k * 1.4;
    }
    this.form(t);
  };
  B.form = function (t) { const [x, y] = t.flag; t.units.forEach((u, k) => { u.home = [clamp(x, 36, 1244) + [-22, 22, 1][k], clamp(y, 40, 702) + [-9, -4, 15][k]]; }); };
  B.rally = function (i, x, y) { const t = this.plots[i] && this.plots[i].tower; if (!t || t.type !== 'sword') return false; if (gdist(t.x, t.y, x, y) > t.r) return false; const q = this.closest(x, y); if (q.dist > 60) return false; if (q.dist > 20) { x = q.x; y = q.y; } t.flag = [x, y]; for (const u of t.units) this.release(u); this.form(t); this.emit('flag', { x, y }); return true; };

  /* The enemy closest to the gate inside the ring */
  B.aim = function (x, y, r, air = true, ok) { let b = null; for (const f of this.foes) { if (f.dead || f.hidden || f.rising > 0 || (f.fly && !air) || f.d < 14 || (b && f.left >= b.left)) continue; if (gdist(x, y, f.x, f.y) > r || (ok && !ok(f))) continue; b = f; } return b; };
  B.crowd = function (x, y, R, r, air = true) { let best = null, bs = 0; const c = this.near(x, y, R, f => f.d > 14 && (air || !f.fly)); for (const f of c) { let s = 0; for (const g of c) if (gdist(f.x, f.y, g.x, g.y) < r) s += 1 + Math.min(3, g.hp / 220); if (s > bs) { bs = s; best = f; } } return best; };
  /* Where a walking enemy will be in t seconds */
  B.lead = function (f, t) { if (!f.moving || f.blockers.length) return { x: f.x, y: f.y }; return f.path.at(Math.min(f.path.len, f.d + (f.v || 0) * t), f.off, {}); };

  B.towerStep = function (t, dt) {
    for (let i = 0; i < 3; i++) if (t.act[i] >= 0) { t.act[i] += dt / ACT; if (t.act[i] >= 1) t.act[i] = -1; }
    if (t.kick > 0) t.kick = Math.max(0, t.kick - dt * 3); if (t.away > 0) t.away -= dt; if (t.dust > 0) t.dust -= dt; if (t.stop > 0) { t.stop -= dt; t.beam = null; return; } if (t.hasteT > 0) t.hasteT -= dt;
    if (t.type === 'sword') return; const h = this.hero, far = h && h.id0 === 'vesna' && !h.dead && gdist(h.x, h.y, t.x, t.y) < 180; t.r = t.s.range * (far ? 1 + h.sk.habit.far : 1);
    const sp = (t.hasteT > 0 ? 1 + t.hasteK : 1) * (1 + t.light) * (t.dust > 0 ? 1 - t.dustK : 1); if (t.cd > 0) t.cd -= dt * sp; if (this.time - t.born < .55 || (this.clock > 0 && !this.foes.length)) return; FIRE[t.s.id || t.type](this, t, dt, sp);
  };
  const swing = (t, i, f) => { t.act[i] = 0; t.mark = f; t.face = f.x >= t.x ? 1 : -1; t.tilt = clamp(.16 + Math.hypot(f.x - t.x, f.y - t.y) / 330, .24, .78); };
  const crit = (b, s) => s.crit && b.rand() < s.crit;
  /* An ability that goes off by itself; fn says whether there was anything to do */
  const timed = (t, i, dt, fn) => { const q = t.s.sk[i]; if (!q) return; t.clk[i] -= dt; if (t.clk[i] <= 0) t.clk[i] = fn(q, q.r) ? q.every[q.r] : .4; };
  const poison = (t, s, more) => ({ kind: 'flask', dmg: 0, type: 'true', splash: s.splash, air: true, acid: { dps: s.dps, t: s.time, T: s.time, slow: s.slow, hop: s.hop || 0, eat: s.eat || 0, src: t, ...more } });

  const FIRE = {
    archer(b, t) { if (t.cd > 0) return; const f = b.aim(t.x, t.y, t.r); if (!f) return; const s = t.s, i = t.lv > 1 ? t.n++ % 2 : 0, c = crit(b, s); t.cd = s.rate; swing(t, i, f); b.shoot(t, { kind: 'arrow', foe: f, crew: i, delay: LOOSE, dmg: b.roll(s.dmg) * (c ? 2 : 1), type: 'phys', crit: c }); },
    hawk(b, t, dt, sp) {
      timed(t, 1, dt * sp, (q, r) => { let f = null; for (const g of b.near(t.x, t.y, t.r, g => g.d > 14)) if (!f || g.hp > f.hp) f = g; if (!f) return false; t.away = 1.5; const x = t.x - 33, z = 106; b.shots.push({ kind: 'hawk', foe: f, sx: x, sy: t.y, sz: z, tx: f.x, ty: f.y, tz: 20, x, y: t.y, z, t: 0, T: .75, arc: 34, dmg: q.v[r], type: 'true', tower: t, show: 1, wob: 0 }); b.emit('sfx', { k: 'falcon', x: t.x }); return true; });
      if (t.cd > 0) return; const f = b.aim(t.x, t.y, t.r); if (!f) return; const s = t.s, c = crit(b, s), k = s.sk[0]; t.cd = s.rate; swing(t, 0, f); b.shoot(t, { kind: 'bolt', foe: f, delay: LOOSE, dmg: b.roll(s.dmg) * (c ? 2 : 1), type: 'phys', pierce: s.pierce, crit: c, mark: k ? k.v[k.r] : 0 });
    },
    volley(b, t, dt, sp) {
      timed(t, 1, dt * sp, (q, r) => { const f = b.crowd(t.x, t.y, t.r, 60); if (!f) return false; const g = b.lead(f, .7); b.zone({ kind: 'rain', x: g.x, y: g.y, r: 60, T: 1.8, n: 0, count: 15, every: .1, dmg: q.v[r], tower: t }); b.emit('sfx', { k: 'volley', x: t.x }); return true; });
      if (t.cd > 0) return; const s = t.s, c = b.near(t.x, t.y, t.r, f => f.d > 14).sort((p, q) => p.left - q.left); if (!c.length) return; t.cd = s.rate; t.n++; swing(t, 0, c[0]); t.act[1] = t.act[2] = 0; const k = s.sk[0];
      for (let i = 0; i < s.fan && i < c.length * 2; i++) { const cr = crit(b, s); b.shoot(t, { kind: 'arrow', foe: c[i % c.length], crew: i % 3, delay: LOOSE + i * .015, dmg: b.roll(s.dmg) * (cr ? 2 : 1), type: 'phys', crit: cr, bleed: k ? k.v[k.r] : 0 }); }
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
      for (let i = 0; i < s.chain && f; i++) { hit.add(f); pts.push([f.x, f.y - f.h * .5 - (f.fly ? SKY : 0)]); b.hurt(f, dmg, 'magic', { tower: t, kind: 'zap' }); if (numb) b.stun(f, numb); if (s.dazzle) b.slow(f, 'dazzle', s.dazzle, 1); dmg *= .86; f = b.near(f.x, f.y, 112, g => !hit.has(g))[0]; }
      b.emit('zap', { pts, numb });
    },
    powder(b, t) { if (t.cd > 0) return; const f = b.aim(t.x, t.y, t.r, false); if (!f) return; const s = t.s; t.cd = s.rate; swing(t, 0, f); b.lob(t, { kind: 'bomb', dmg: b.roll(s.dmg), type: 'blast', splash: s.splash }, f, .2); },
    rocket(b, t, dt, sp) {
      timed(t, 1, dt * sp, (q, r) => { const f = b.crowd(t.x, t.y, t.r, 74); if (!f) return false; swing(t, 0, f); b.shoot(t, { kind: 'big', foe: f, delay: .2, dmg: q.v[r], type: 'blast', splash: 78, air: true, slowT: .75, arc: 120 }); return true; });
      if (t.cd > 0) return; const s = t.s, c = b.near(t.x, t.y, t.r, f => f.d > 14); if (!c.length) return; t.cd = s.rate; t.n++; swing(t, 0, c[0]); const k = s.sk[0], n = s.salvo + (k && t.n % 3 === 0 ? k.v[k.r] : 0);
      for (let i = 0; i < n; i++) { const f = c[Math.floor(b.rand() * Math.min(c.length, 9))]; b.shoot(t, { kind: 'rocket', foe: f, ox: (i % 5 - 2) * 14.4, delay: .2 + i * .1, dmg: b.roll(s.dmg), type: 'blast', splash: s.splash, air: true, slowT: .4, arc: 46 + (i * 37 % 30) }); }
    },
    mortar(b, t) { if (t.cd > 0) return; const f = b.crowd(t.x, t.y, t.r, 50, false); if (!f) return; const s = t.s, [k, q] = s.sk; t.cd = s.rate; swing(t, 0, f); b.lob(t, { kind: 'pot', dmg: b.roll(s.dmg), type: 'blast', splash: s.splash, fire: { dps: s.burn, T: s.burnT + (k ? k.t[k.r] : 0), slow: k ? k.v[k.r] : 0 }, shards: q ? { n: q.n[q.r], dmg: q.v[q.r] } : null }, f, .2); },
    alch(b, t) {
      if (t.cd > 0) return; const s = t.s, go = (f, late) => { b.shoot(t, { ...poison(t, s), foe: f, delay: LOOSE + late }); f.claimed = b.time; };
      const free = f => !f.acid.has(t) && !(f.claimed > b.time - .8), f = b.aim(t.x, t.y, t.r, true, free) || b.aim(t.x, t.y, t.r, true, f => { const q = f.acid.get(t); return !q || q.t < 1; }); if (!f) return;
      t.cd = s.rate; swing(t, 0, f); go(f, 0); if (s.twin) { const g = b.aim(t.x, t.y, t.r, true, q => q !== f && free(q)); if (g) go(g, .07); }
    },
    plague(b, t) { FIRE.alch(b, t); },
    elixir(b, t) {
      if (t.cd > 0) return; const s = t.s, [k, q] = s.sk, f = b.crowd(t.x, t.y, t.r, 56, false);
      if (!f) { const g = b.aim(t.x, t.y, t.r, true); if (g && g.fly) { t.cd = 1.4; swing(t, 0, g); b.shoot(t, { ...poison(t, { ...s, splash: 26, time: 3, slow: .3 }), foe: g, delay: LOOSE }); } return; }
      t.cd = s.rate; swing(t, 0, f); b.lob(t, { kind: 'jug', dmg: 0, type: 'true', splash: 0, puddle: { r: s.splash, T: s.time, slow: s.slow, dps: s.dps, heal: q ? q.v[q.r] : 0, coin: k ? k.coin[k.r] : 0 } }, f, LOOSE);
    }
  };

  /* ---- Things in the air ---- */
  const SPEED = { arrow: 560, bolt: 1150, orb: 380, rocket: 330, big: 260, flask: 330, glob: 230, flame: 360, note: 300, brew: 420, slug: 950, wisp: 250, shield: 480, knife: 620, frost: 520, rat: 215, spit: 420, fireball: 340 };
  const ARC = { arrow: d => d * .1, rat: () => 0, shield: () => 0, flask: d => 16 + d * .12, glob: () => 22, brew: () => 26 };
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
    s.t += dt; const q = s.foe || s.unit; if (q) { if (q.dead || q.hidden) { s.foe = s.unit = null; } else { s.tx = q.x; s.ty = q.y; s.tz = s.low ? 2 : s.foe ? q.h * .5 + (q.fly ? SKY : 0) : (q.fly ? q.h : 18); } }
    const p = Math.min(1, s.t / s.T); s.x = lerp(s.sx, s.tx, p); s.y = lerp(s.sy, s.ty, p); s.z = lerp(s.sz, s.tz, p) + s.arc * 4 * p * (1 - p); if (p >= 1) { s.done = true; this.land(s); }
  };
  B.land = function (s) {
    const by = { tower: s.tower, hero: s.hero, kind: s.kind };
    if (s.evil) { // thrown by the enemy: at a tower, at a place, or at somebody
      if (s.onto) { this.shut(s.onto, s.stop, s.by); return; }
      if (!s.r) { if (s.unit) this.wound(s.unit, s.dmg, null); this.emit('hit', { x: s.tx, y: s.ty - 16, kind: s.kind, unit: s.unit, from: s.sx }); return; }
      for (const u of this.units) if (!u.dead && !u.fly && gdist(u.x, u.y, s.tx, s.ty) < s.r) this.wound(u, s.dmg, null); if (s.fire) this.zone({ kind: s.fire.kind || 'blaze', evil: 1, x: s.tx, y: s.ty, r: s.r * .9, T: s.fire.T, dps: s.fire.dps }); this.emit('boom', { x: s.tx, y: s.ty, z: 0, r: s.r, kind: s.kind }); return;
    }
    if (s.puddle) { this.zone({ kind: 'slime', x: s.tx, y: s.ty, ...s.puddle, tower: s.tower }); this.emit('splat', { x: s.tx, y: s.ty, kind: 'slime' }); return; }
    if (s.acid) { const c = this.near(s.tx, s.ty, s.splash), f = s.foe; if (f && !f.dead && !c.includes(f)) c.push(f); for (const g of c) this.corrode(g, s.acid); this.emit('hit', { x: s.tx, y: s.ty - s.tz, kind: 'acid', r: s.splash }); return; }
    if (s.splash) {
      this.blast(s.tx, s.ty, s.splash, s.dmg, s.type, { ...by, air: s.air, stun: s.stun, show: s.show }); if (s.fire) this.zone({ kind: 'fire', x: s.tx, y: s.ty, r: s.splash * .95, T: s.fire.T, dps: s.fire.dps, slow: s.fire.slow, tower: s.tower, hero: s.hero });
      if (s.shards) for (const g of this.near(s.tx, s.ty, 175, g => !g.fly && gdist(g.x, g.y, s.tx, s.ty) > s.splash * .5).slice(0, s.shards.n)) this.shots.push({ kind: 'shard', foe: g, sx: s.tx, sy: s.ty, sz: 8, tx: g.x, ty: g.y, tz: g.h * .5, x: s.tx, y: s.ty, z: 8, t: 0, T: .16 + Math.hypot(g.x - s.tx, g.y - s.ty) / 420, arc: 26, dmg: s.shards.dmg, type: 'blast', tower: s.tower, wob: this.rand() * 6 });
      if (!s.quiet) this.emit('boom', { x: s.tx, y: s.ty, z: s.tz, r: s.splash, kind: s.kind, big: s.big }); else this.emit('hit', { x: s.tx, y: s.ty, kind: 'arrow', ground: 1, from: s.sx });
      if (s.hops > 0) { const c = this.near(s.tx, s.ty, 125, f => !f.fly && gdist(f.x, f.y, s.tx, s.ty) > 12), g = c[Math.floor(this.rand() * Math.min(3, c.length))], x = g ? g.x : s.tx, y = g ? g.y : s.ty; this.shots.push({ ...s, foe: null, hops: s.hops - 1, sx: s.tx, sy: s.ty, sz: 4, tx: x, ty: y, tz: 0, x: s.tx, y: s.ty, z: 4, t: 0, T: .5, arc: 46, done: false }); } // a hot potato goes on to the next one
      return;
    }
    if (s.home) { // a thrown shield goes on to the next one, and at last back to its owner
      const u = s.home, hit = s.foe && !s.foe.dead ? s.foe : null, on = (o) => this.shots.push({ ...s, delay: 0, done: false, sx: s.tx, sy: s.ty, sz: s.tz, x: s.tx, y: s.ty, z: s.tz, t: 0, ...o }); if (s.back) return; if (hit) { if (s.stun) this.stun(hit, s.stun); this.hurt(hit, s.dmg, s.type, by); this.emit('hit', { x: s.tx, y: s.ty - s.tz, kind: 'shield', foe: hit, from: s.sx }); }
      const g = s.hops > 0 ? this.near(s.tx, s.ty, 150, q => !s.met.includes(q))[0] : null; if (g) { s.met.push(g); on({ foe: g, unit: null, hops: s.hops - 1, T: Math.max(.1, Math.hypot(g.x - s.tx, g.y - s.ty) / 480) }); } else if (!u.dead) on({ foe: null, unit: u, back: 1, T: Math.max(.12, Math.hypot(u.x - s.tx, u.y - s.ty) / 480) }); return;
    }
    if (s.chill) { const f = s.foe; for (const g of this.near(s.tx, s.ty, 48)) { this.stun(g, s.chill); g.froze = Math.max(g.froze || 0, g.boss ? s.chill * .4 : s.chill); this.hurt(g, g === f ? s.dmg : s.dmg * .5, s.type, by); } this.emit('hit', { x: s.tx, y: s.ty - s.tz, kind: 'frost' }); return; }
    if (s.warm) for (const g of this.near(s.tx, s.ty, s.warm, q => q !== s.foe)) this.hurt(g, s.dmg * s.share, s.type, by);
    const f = s.foe; if (!f || f.dead) { if (s.warm) this.emit('hit', { x: s.tx, y: s.ty - s.tz, kind: s.kind }); else this.emit('miss', { x: s.tx, y: s.ty, kind: s.kind, from: s.sx }); return; }
    if (s.mark) { f.mark = Math.max(f.markT > 0 ? f.mark : 0, s.mark); f.markT = 4; } if (s.dazzle) this.slow(f, 'dazzle', s.dazzle, 1); if (s.slow) this.slow(f, 'shot', s.slow, 1.6); if (s.bleed) f.bleed = { dps: s.bleed, t: 3, tower: s.tower };
    if (s.burn) f.burn = { dps: s.burn, t: 3, hero: s.hero }; if (s.poison) f.poison = { dps: s.poison, t: 4, hero: s.hero }; if (s.sleep && !f.boss) { f.sleep = Math.max(f.sleep, s.sleep); f.atk = -1; } if (s.stun) this.stun(f, s.stun);
    this.hurt(f, s.dmg, s.type, { ...by, pierce: s.pierce, crit: s.crit, show: s.show }); this.emit('hit', { x: s.tx, y: s.ty - s.tz, kind: s.kind, crit: s.crit, foe: f, from: s.sx, shot: s });
  };
  /* Acid on one enemy. Every tower's acid counts on its own; a new flask from the same tower only refreshes it. */
  B.corrode = function (f, a) { if (!f.acid.has(a.src)) f.hit = .1; f.acid.set(a.src, { ...a, t: a.T }); this.slow(f, 'acid', a.slow, a.T); if (a.eat) { f.soft = Math.max(f.softT > 0 ? f.soft : 0, a.eat); f.softT = a.T; } };
  B.blast = function (x, y, r, dmg, type, o = {}) { let n = 0; for (const f of this.near(x, y, r + 8, f => o.air || !f.fly)) { const d = gdist(x, y, f.x, f.y), k = 1 - .5 * clamp((d / r - .35) / .65, 0, 1); if (o.stun) this.stun(f, o.stun); this.hurt(f, dmg * k, type, o); n++; } return n; };
})();
