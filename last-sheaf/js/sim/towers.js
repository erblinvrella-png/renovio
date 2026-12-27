/* What towers do, and everything that flies through the air. */
(function () {
  'use strict';
  const { clamp, lerp, gdist } = LS.util;
  const B = LS.Battle.prototype;

  /* Numbers for a tower as it stands, star upgrades included */
  LS.towerStats = function (type, lv, m, knack, perks = {}) {
    const D = LS.towers[type], b = m ? D.mastery[m - 1] : D.lv[lv - 1], s = { ...b, air: b.air ?? D.air }, p = perks[type] || 0, up = k => { if (s.dmg) s.dmg = s.dmg.map(v => v * k); if (s.dps) s.dps = Array.isArray(s.dps) ? s.dps.map(v => v * k) : s.dps * k; if (s.burn) s.burn *= k; };
    if (type === 'archer') { if (p >= 1) s.range *= 1.08; if (p >= 2) up(1.12); if (p >= 3) s.crit = (s.crit || 0) + .1; }
    if (type === 'sword') { if (p >= 1) s.hp *= 1.18; if (p >= 2) s.back *= .7; if (p >= 3) { up(1.2); s.armour = Math.min(.8, s.armour + .08); } }
    if (type === 'magic') { if (p >= 1) s.range *= 1.08; if (p >= 2) up(1.12); if (p >= 3) s.dazzle = .2; }
    if (type === 'powder') { if (p >= 1) s.splash *= 1.12; if (p >= 2) up(1.12); }
    if (type === 'bee') { if (p >= 1) s.time += 1; if (p >= 2) up(1.15); if (p >= 3) s.twin = 1; }
    if (m && knack) { s.kn = b.knack; s.kr = knack - 1; if (b.id === 'royal') { up(1 + s.kn.v[s.kr]); s.hop = s.kn.hop[s.kr]; } if (b.id === 'guard') s.reflect = s.kn.v[s.kr]; }
    return s;
  };

  B.price = function (type, what = 'build', a, t) {
    const D = LS.towers[type], off = type === 'powder' && this.perk('powder') >= 3 ? .88 : 1;
    return Math.round((what === 'build' ? D.lv[0].cost : what === 'up' ? D.lv[a].cost : what === 'mastery' ? D.mastery[a - 1].cost : D.mastery[t.m - 1].knack.cost[t.knack]) * off / 5) * 5;
  };
  B.pay = function (n) { if (this.coins < n) return false; this.coins -= n; this.stats.spent += n; return true; };
  B.build = function (i, type) {
    const p = this.plots[i]; if (!p || p.tower || this.state !== 'play') return false; const c = this.price(type); if (!this.pay(c)) return false;
    const t = p.tower = { i, x: p.x, y: p.y, type, lv: 1, m: 0, knack: 0, cd: .5, spent: c, dealt: 0, stop: 0, hasteT: 0, hasteK: 0, n: 0, act: [-1, -1, -1], kick: 0, face: 1, units: [], ramp: 0, kcd: 4, beam: null, born: this.time };
    this.stats.built++; this.refit(t); if (type === 'sword') { const q = this.closest(t.x, t.y); t.flag = [q.x, q.y]; this.muster(t); } this.emit('build', { tower: t }); return true;
  };
  B.refit = function (t) { t.s = LS.towerStats(t.type, t.lv, t.m, t.knack, this.perks); t.r = t.s.range; t.name = t.m ? LS.towers[t.type].mastery[t.m - 1].name : LS.towers[t.type].name; };
  B.upgrade = function (i, k) {
    const t = this.plots[i].tower; if (!t || this.state !== 'play') return false; let c;
    if (t.m) { if (t.knack >= 3) return false; c = this.price(t.type, 'knack', 0, t); if (!this.pay(c)) return false; t.knack++; }
    else if (t.lv < 3) { c = this.price(t.type, 'up', t.lv); if (!this.pay(c)) return false; t.lv++; }
    else { if (!k) return false; c = this.price(t.type, 'mastery', k); if (!this.pay(c)) return false; t.m = k; t.beam = null; }
    t.spent += c; t.born = this.time; this.refit(t); if (t.type === 'sword') this.muster(t); this.emit('upgrade', { tower: t }); return true;
  };
  B.refund = function (t) { return Math.round(t.spent * (this.wave === 0 ? 1 : .7)); };
  B.sell = function (i) { const p = this.plots[i], t = p.tower; if (!t) return false; const n = this.refund(t); this.coins += n; for (const u of t.units) { this.release(u); u.dead = u.gone = true; } p.tower = null; this.emit('sell', { x: t.x, y: t.y, n }); return true; };
  /* Three soldiers around the flag */
  B.muster = function (t) {
    const s = t.s, art = t.m === 1 ? 'guard' : t.m === 2 ? 'reaper' : 'sword' + t.lv;
    for (let k = 0; k < 3; k++) {
      let u = t.units[k]; const old = u ? u.hp / u.max : 1;
      if (!u) { u = t.units[k] = { id: 'S' + t.i + '.' + k + '.' + this.time.toFixed(2), kind: 'soldier', tower: t, slot: k, x: t.x + (k - 1) * 8, y: t.y + 10, face: 1, atk: -1, cd: k * .2, calm: 0, pace: k * 4, stun: 0, dead: false, hold: 0, fury: 0, foe: null }; this.units.push(u); }
      Object.assign(u, { art, max: s.hp, hp: u.dead ? 0 : Math.max(1, s.hp * Math.min(1, old + .35)), dmg: s.dmg, rate: s.rate, armour: s.armour, back: s.back, speed: 88, guard: 80, sweep: s.sweep, reflect: s.reflect || 0, regen: s.kn && s.kn.heal ? s.kn.heal[s.kr] : 0 }); if (s.kn && s.kn.every) { if (u.spin === undefined) u.spin = 1 + k * 1.4; }
    }
    this.form(t);
  };
  B.form = function (t) { const [x, y] = t.flag; t.units.forEach((u, k) => { u.home = [x + [-15, 15, 0][k], y + [-7, -3, 12][k]]; }); };
  B.rally = function (i, x, y) { const t = this.plots[i].tower; if (!t || t.type !== 'sword') return false; if (gdist(t.x, t.y, x, y) > t.r) return false; const q = this.closest(x, y); if (q.dist > 60) return false; if (q.dist > 20) { x = q.x; y = q.y; } t.flag = [x, y]; for (const u of t.units) this.release(u); this.form(t); this.emit('flag', { x, y }); return true; };

  /* The enemy closest to the wagon inside the ring */
  B.aim = function (x, y, r, air = true, ok) { let b = null; for (const f of this.foes) { if (f.dead || f.hidden || f.rising > 0 || (f.fly && !air) || f.d < 14 || (b && f.left >= b.left)) continue; if (gdist(x, y, f.x, f.y) > r || (ok && !ok(f))) continue; b = f; } return b; };
  B.crowd = function (x, y, R, r, air = true) { let best = null, bs = 0; const c = this.near(x, y, R, f => air || !f.fly); for (const f of c) { let s = 0; for (const g of c) if (gdist(f.x, f.y, g.x, g.y) < r) s += 1 + Math.min(3, g.hp / 220); if (s > bs) { bs = s; best = f; } } return best; };
  /* Where a walking enemy will be in t seconds */
  B.lead = function (f, t) { if (!f.moving || f.blockers.length) return { x: f.x, y: f.y }; return f.path.at(Math.min(f.path.len, f.d + (f.v || 0) * t), f.off, {}); };

  B.towerStep = function (t, dt) {
    for (let i = 0; i < 3; i++) if (t.act[i] >= 0) { t.act[i] += dt / .42; if (t.act[i] >= 1) t.act[i] = -1; }
    if (t.kick > 0) t.kick = Math.max(0, t.kick - dt * 3); if (t.stop > 0) { t.stop -= dt; t.beam = null; return; } if (t.hasteT > 0) t.hasteT -= dt;
    if (t.type === 'sword') return; const h = this.hero, far = h && h.id0 === 'vesna' && !h.dead && gdist(h.x, h.y, t.x, t.y) < 180; t.r = t.s.range * (far ? 1.12 : 1);
    const sp = t.hasteT > 0 ? 1 + t.hasteK : 1; if (t.cd > 0) t.cd -= dt * sp; if (this.clock > 0 && !this.foes.length) return; FIRE[t.s.id || t.type](this, t, dt, sp);
  };
  const swing = (b, t, i, f) => { t.act[i] = 0; t.face = f.x >= t.x ? 1 : -1; t.kick = 1; };
  const crit = (b, s) => s.crit && b.rand() < s.crit;

  const FIRE = {
    archer(b, t) { if (t.cd > 0) return; const f = b.aim(t.x, t.y, t.r); if (!f) return; const s = t.s, i = t.n++ % 2, c = crit(b, s); t.cd = s.rate; swing(b, t, i, f); b.shoot(t, { kind: 'arrow', foe: f, ox: i ? 11 : -11, z: 62 + t.lv * 6, delay: .15, dmg: b.roll(s.dmg) * (c ? 2 : 1), type: 'phys', crit: c }); },
    hawk(b, t) { if (t.cd > 0) return; const f = b.aim(t.x, t.y, t.r); if (!f) return; const s = t.s, c = crit(b, s); t.cd = s.rate; swing(b, t, 0, f); b.shoot(t, { kind: 'bolt', foe: f, ox: 0, z: 104, delay: .16, dmg: b.roll(s.dmg) * (c ? 2 : 1), type: 'phys', pierce: s.pierce, crit: c, mark: s.kn ? s.kn.v[s.kr] : 0 }); },
    volley(b, t) { if (t.cd > 0) return; const s = t.s, c = b.near(t.x, t.y, t.r, f => f.d > 14).sort((p, q) => p.left - q.left); if (!c.length) return; t.cd = s.rate; t.n++; swing(b, t, 0, c[0]); t.act[1] = t.act[2] = 0; for (let k = 0; k < s.fan; k++) { const j = k % c.length; if (k >= c.length * 2) break; const cr = crit(b, s); b.shoot(t, { kind: 'arrow', foe: c[j], ox: (k % 3 - 1) * 15, z: 70, delay: .15 + k * .015, dmg: b.roll(s.dmg) * (cr ? 2 : 1), type: 'phys', crit: cr, bleed: s.kn ? s.kn.v[s.kr] : 0 }); } },
    magic(b, t) { if (t.cd > 0) return; const f = b.aim(t.x, t.y, t.r); if (!f) return; const s = t.s; t.cd = s.rate; t.n++; swing(b, t, 0, f); b.shoot(t, { kind: 'orb', foe: f, ox: 0, z: 78 + t.lv * 6, delay: .18, dmg: b.roll(s.dmg), type: 'magic', dazzle: s.dazzle }); },
    star(b, t, dt, sp) {
      const s = t.s; let f = t.beam; if (!f || f.dead || f.hidden || gdist(t.x, t.y, f.x, f.y) > t.r * 1.06) { f = t.beam = b.aim(t.x, t.y, t.r); t.ramp *= f ? .35 : 1; }
      if (f) { t.ramp = Math.min(1, t.ramp + dt * sp / s.ramp); t.face = f.x >= t.x ? 1 : -1; if (t.act[0] < 0) t.act[0] = 0; if (t.act[0] > .5) t.act[0] = .5; b.hurt(f, lerp(s.dps[0], s.dps[1], t.ramp * t.ramp) * sp * dt, 'magic', { tick: 1, tower: t }); if (s.dazzle) b.slow(f, 'dazzle', s.dazzle, .3); } else t.ramp = Math.max(0, t.ramp - dt);
      if (s.kn) { t.kcd -= dt * sp; if (t.kcd <= 0) { const g = b.crowd(t.x, t.y, t.r, 60); if (g) { const q = b.lead(g, .7); t.kcd = s.kn.every[s.kr]; b.shots.push({ kind: 'star', sx: q.x - 160, sy: q.y - 40, sz: 460, tx: q.x, ty: q.y, tz: 0, x: q.x - 160, y: q.y - 40, z: 460, t: 0, T: .7, arc: 0, splash: 66, air: true, dmg: s.kn.v[s.kr], type: 'magic', tower: t }); } } }
    },
    storm(b, t) {
      if (t.cd > 0) return; const s = t.s; let f = b.aim(t.x, t.y, t.r); if (!f) return; t.cd = s.rate; t.n++; swing(b, t, 0, f); const pts = [[t.x, t.y - 104]], hit = new Set(), numb = s.kn && b.rand() < .34 ? s.kn.v[s.kr] : 0; let dmg = b.roll(s.dmg);
      for (let k = 0; k < s.chain && f; k++) { hit.add(f); pts.push([f.x, f.y - f.h * .5 - (f.fly ? 46 : 0)]); b.hurt(f, dmg, 'magic', { tower: t, kind: 'zap' }); if (numb) b.stun(f, numb); if (s.dazzle) b.slow(f, 'dazzle', s.dazzle, 1); dmg *= .86; f = b.near(f.x, f.y, 112, g => !hit.has(g))[0]; }
      b.emit('zap', { pts, numb });
    },
    powder(b, t) { if (t.cd > 0) return; const f = b.aim(t.x, t.y, t.r, false); if (!f) return; const s = t.s; t.cd = s.rate; t.n++; swing(b, t, 0, f); b.lob(t, { kind: 'bomb', dmg: b.roll(s.dmg), type: 'blast', splash: s.splash }, f, .1); },
    rocket(b, t) { if (t.cd > 0) return; const s = t.s, c = b.near(t.x, t.y, t.r, f => f.d > 14); if (!c.length) return; t.cd = s.rate; t.n++; swing(b, t, 0, c[0]); const n = s.salvo + (s.kn && t.n % 3 === 0 ? s.kn.v[s.kr] : 0); for (let k = 0; k < n; k++) { const f = c[Math.floor(b.rand() * Math.min(c.length, 9))]; b.shoot(t, { kind: 'rocket', foe: f, ox: (k % 5 - 2) * 7, z: 66, delay: .08 + k * .1, dmg: b.roll(s.dmg), type: 'blast', splash: s.splash, air: true, slowT: .4, arc: 46 + (k * 37 % 30) }); } },
    ember(b, t) { if (t.cd > 0) return; const f = b.crowd(t.x, t.y, t.r, 50, false); if (!f) return; const s = t.s; t.cd = s.rate; t.n++; swing(b, t, 0, f); b.lob(t, { kind: 'pot', dmg: b.roll(s.dmg), type: 'blast', splash: s.splash, fire: { dps: s.burn, T: s.burnT + (s.kn ? s.kn.t[s.kr] : 0), slow: s.kn ? s.kn.v[s.kr] : 0 } }, f, .1); },
    bee(b, t) {
      if (t.cd > 0) return; const s = t.s, go = f => { b.shoot(t, { kind: 'swarm', foe: f, ox: 14, z: 34, delay: 0, slowT: .12, sting: { dps: s.dps, t: s.time, T: s.time, slow: s.slow, hop: s.hop || 0 }, src: t, arc: 16 }); f.claimed = b.time; };
      const free = f => !f.stings.has(t) && !(f.claimed > b.time - .8), f = b.aim(t.x, t.y, t.r, true, free) || b.aim(t.x, t.y, t.r, true, f => { const q = f.stings.get(t); return !q || q.t < 1; }); if (!f) return;
      t.cd = s.rate; t.n++; swing(b, t, 0, f); go(f); if (s.twin) { const g = b.aim(t.x, t.y, t.r, true, q => q !== f && free(q)); if (g) go(g); }
    },
    royal(b, t) { FIRE.bee(b, t); },
    honey(b, t) { if (t.cd > 0) return; const f = b.crowd(t.x, t.y, t.r, 56, false); const s = t.s; if (!f) { const g = b.aim(t.x, t.y, t.r, true); if (g && g.fly) { t.cd = 1.4; b.shoot(t, { kind: 'swarm', foe: g, ox: 14, z: 34, delay: 0, slowT: .12, sting: { dps: s.dps, t: 3, T: 3, slow: .3, hop: 0 }, src: t, arc: 16 }); } return; } t.cd = s.rate; t.n++; swing(b, t, 0, f); b.lob(t, { kind: 'honey', dmg: 0, type: 'true', splash: 0, puddle: { r: s.splash, T: s.time, slow: s.slow, dps: s.dps, heal: s.kn ? s.kn.v[s.kr] : 0, coin: s.kn ? s.kn.coin[s.kr] : 0 } }, f, .1); }
  };
  LS.towerFire = FIRE;

  /* ---- Things in the air ---- */
  const SPEED = { arrow: 560, bolt: 1150, orb: 380, rocket: 330, swarm: 190, flame: 360, note: 300, flask: 420, slug: 950, wisp: 250, falcon: 620 };
  B.shoot = function (t, o) { const f = o.foe, d = Math.hypot(f.x - t.x, f.y - t.y); this.shots.push(Object.assign({ sx: t.x + (o.ox || 0), sy: t.y, sz: o.z || 40, tx: f.x, ty: f.y, tz: f.h * .5 + (f.fly ? 46 : 0), x: t.x + (o.ox || 0), y: t.y, z: o.z || 40, t: 0, T: Math.max(.09, d / SPEED[o.kind]) + (o.slowT || 0), arc: o.arc ?? (o.kind === 'arrow' ? d * .1 : o.kind === 'flask' ? 26 : 4), tower: t.type ? t : null, hero: t.hero ? 1 : 0, wob: this.rand() * 6 }, o)); this.emit('sfx', { k: o.kind, x: t.x, d: o.delay || 0 }); };
  B.lob = function (t, o, f, delay) { const d = Math.hypot(f.x - t.x, f.y - t.y), T = .5 + d / 430, q = this.lead(f, T + delay); this.shots.push(Object.assign({ sx: t.x, sy: t.y, sz: t.hero ? 30 : 60, tx: q.x, ty: q.y, tz: 0, x: t.x, y: t.y, z: 60, t: 0, T, arc: 62 + d * .22, delay, tower: t.type ? t : null, hero: t.hero ? 1 : 0, wob: 0 }, o)); this.emit('sfx', { k: 'lob', x: t.x }); };
  B.shotStep = function (s, dt) {
    if (s.delay > 0) { s.delay -= dt; if (s.foe && (s.foe.dead || s.foe.hidden)) { const g = s.tower ? this.aim(s.sx, s.sy, s.tower.r, true) : null; if (g) s.foe = g; else { s.done = true; return; } } return; }
    s.t += dt; const q = s.foe || s.unit; if (q) { if (q.dead || q.hidden) { s.foe = s.unit = null; } else { s.tx = q.x; s.ty = q.y; s.tz = s.foe ? q.h * .5 + (q.fly ? 46 : 0) : 18; } }
    const p = Math.min(1, s.t / s.T); s.x = lerp(s.sx, s.tx, p); s.y = lerp(s.sy, s.ty, p); s.z = lerp(s.sz, s.tz, p) + s.arc * 4 * p * (1 - p); if (p >= 1) { s.done = true; this.land(s); }
  };
  B.land = function (s) {
    const by = { tower: s.tower, hero: s.hero, kind: s.kind };
    if (s.dmg !== undefined && s.kind === 'nut') { if (s.unit) this.wound(s.unit, s.dmg, null); this.emit('hit', { x: s.tx, y: s.ty - 16, kind: 'nut' }); return; }
    if (s.puddle) { this.zone({ kind: 'honey', x: s.tx, y: s.ty, ...s.puddle, tower: s.tower }); this.emit('splat', { x: s.tx, y: s.ty, kind: 'honey' }); return; }
    if (s.splash) { this.blast(s.tx, s.ty, s.splash, s.dmg, s.type, { ...by, air: s.air, stun: s.stun }); if (s.fire) this.zone({ kind: 'fire', x: s.tx, y: s.ty, r: s.splash * .95, T: s.fire.T, dps: s.fire.dps, slow: s.fire.slow, tower: s.tower }); if (!s.quiet) this.emit('boom', { x: s.tx, y: s.ty, z: s.tz, r: s.splash, kind: s.kind }); else this.emit('hit', { x: s.tx, y: s.ty, kind: 'arrow' }); return; }
    const f = s.foe; if (!f || f.dead) return;
    if (s.sting) { const o = f.stings.get(s.src); f.stings.set(s.src, { ...s.sting, t: s.sting.T }); this.slow(f, 'sting', s.sting.slow, s.sting.T); if (!o) f.hit = .1; this.emit('hit', { x: f.x, y: f.y - f.h * .5 - (f.fly ? 46 : 0), kind: 'sting' }); return; }
    if (s.mark) { f.mark = Math.max(f.markT > 0 ? f.mark : 0, s.mark); f.markT = 4; } if (s.dazzle) this.slow(f, 'dazzle', s.dazzle, 1); if (s.slow) this.slow(f, 'shot', s.slow, 1.6); if (s.bleed) f.bleed = { dps: s.bleed, t: 3, tower: s.tower };
    if (s.burn) f.burn = { dps: s.burn, t: 3, hero: s.hero }; if (s.poison) f.poison = { dps: s.poison, t: 4, hero: s.hero }; if (s.sleep && !f.boss) { f.sleep = Math.max(f.sleep, s.sleep); f.atk = -1; } if (s.stun) this.stun(f, s.stun);
    this.hurt(f, s.dmg, s.type, { ...by, pierce: s.pierce, crit: s.crit, show: s.show }); this.emit('hit', { x: s.tx, y: s.ty - s.tz, kind: s.kind, crit: s.crit });
  };
  B.blast = function (x, y, r, dmg, type, o = {}) { let n = 0; for (const f of this.near(x, y, r + 8, f => o.air || !f.fly)) { const d = gdist(x, y, f.x, f.y), k = 1 - .5 * clamp((d / r - .35) / .65, 0, 1); if (o.stun) this.stun(f, o.stun); this.hurt(f, dmg * k, type, o); n++; } return n; };
})();
