/* One battle: the clock, the coins, the husks, the soldiers. No drawing here, so it also runs headless. */
(function () {
  'use strict';
  const { clamp, lerp, rng, gdist, TILT } = LS.util;
  const STEP = 1 / 60;
  let uid = 1;

  class Battle {
    constructor(o) {
      this.n = o.level; this.level = LS.levels[o.level]; this.map = LS.maps[o.level]; this.diff = LS.difficulty[o.diff ?? 1]; this.perks = o.perks || {}; this.rand = rng(o.seed || 7);
      this.roads = this.map.roads.map(p => LS.path.build(p, this.map.r)); this.skies = this.roads.map(r => r.flyway()); this.net = LS.path.network(this.roads);
      this.coins = this.level.coins; this.lives = 20; this.time = 0; this.wave = 0; this.timer = null; this.state = 'play'; this.endT = 0; this.acc = 0;
      this.foes = []; this.units = []; this.shots = []; this.zones = []; this.queue = []; this.events = []; this.clock = 0;
      this.stats = { kills: 0, leaked: 0, built: 0, spent: 0, earned: 0 };
      this.plots = this.map.plots.map((p, i) => ({ i, x: p[0], y: p[1], tower: null }));
      this.powers = { militia: { cd: 0, max: 15 * (this.perk('power') >= 3 ? .8 : 1) }, thunder: { cd: 12, max: 62 * (this.perk('power') >= 3 ? .8 : 1) } };
      this.seen = new Set();
      if (o.hero) this.addHero(o.hero, o.at);
    }
    perk(k) { return this.perks[k] || 0; }
    emit(t, o = {}) { o.t = t; this.events.push(o); }
    roll(a) { return a[0] + (a[1] - a[0]) * this.rand(); }

    /* ---- Clock ---- */
    update(dt) {
      this.acc = Math.min(this.acc + dt, .25);
      while (this.acc >= STEP) { this.acc -= STEP; this.step(STEP); }
    }
    step(dt) {
      if (this.state === 'won' || this.state === 'lost') return;
      this.time += dt;
      for (const p of Object.values(this.powers)) p.cd = Math.max(0, p.cd - dt);
      if (this.timer !== null) { this.timer -= dt; if (this.timer <= 0) this.startWave(false); }
      while (this.queue.length && this.queue[0].t <= this.time) { const q = this.queue.shift(); this.spawn(q.type, q.road); }
      if (this.clock > 0) this.clock -= dt;
      for (let i = 0; i < this.foes.length; i++) this.foeStep(this.foes[i], dt);
      for (let i = 0; i < this.units.length; i++) this.unitStep(this.units[i], dt);
      for (const p of this.plots) if (p.tower) this.towerStep(p.tower, dt);
      for (let i = 0; i < this.shots.length; i++) this.shotStep(this.shots[i], dt);
      for (const z of this.zones) this.zoneStep(z, dt);
      this.foes = this.foes.filter(f => !f.dead); this.shots = this.shots.filter(s => !s.done); this.zones = this.zones.filter(z => z.t < z.T); this.units = this.units.filter(u => !u.gone);
      if (this.lives <= 0) { this.state = 'lost'; this.emit('lose'); }
      else if (this.wave >= this.level.waves.length && !this.queue.length && !this.foes.length) { this.endT += dt; if (this.endT > 1.4) { this.state = 'won'; this.emit('win'); } } else this.endT = 0;
    }
    stars() { return this.lives >= 17 ? 3 : this.lives >= 9 ? 2 : this.lives > 0 ? 1 : 0; }

    /* ---- Waves ---- */
    waveInfo(i = this.wave) { const w = this.level.waves[i]; if (!w) return null; const m = new Map(); for (const g of w) { const k = g.type + '|' + g.road; m.set(k, (m.get(k) || 0) + g.n); } return [...m].map(([k, n]) => { const [type, road] = k.split('|'); return { type, road: +road, n }; }); }
    startWave(early = true) {
      if (this.wave >= this.level.waves.length || this.state !== 'play') return false;
      const bonus = early && this.timer ? Math.round(this.timer * 1.2) : 0; if (bonus) { this.gain(bonus); this.powers.militia.cd = Math.max(0, this.powers.militia.cd - this.timer); this.powers.thunder.cd = Math.max(0, this.powers.thunder.cd - this.timer); if (this.hero) this.hero.ab = Math.max(0, this.hero.ab - this.timer * .5); }
      const w = this.level.waves[this.wave++]; let last = 0;
      for (const g of w) for (let k = 0; k < g.n; k++) { const t = g.at + k * g.gap; last = Math.max(last, t); this.queue.push({ t: this.time + t, type: g.type, road: g.road }); }
      this.queue.sort((a, b) => a.t - b.t); this.timer = this.wave < this.level.waves.length ? last + this.level.rest : null; this.waveSpan = this.timer;
      this.emit('wave', { n: this.wave, last: this.wave === this.level.waves.length, bonus }); return true;
    }

    /* ---- Husks ---- */
    spawn(type, road = 0, d = 0, off) {
      const D = LS.foes[type], path = (D.fly ? this.skies : this.roads)[road], hp = D.hp * this.level.hp * this.diff.hp * (D.boss ? .9 + .1 * this.diff.hp : 1);
      const f = { id: uid++, type, D, road, path, d, off: off ?? (D.big ? 0 : (this.rand() - .5) * 30), hp, max: hp, armour: D.armour || 0, ward: D.ward || 0, fly: !!D.fly, big: !!D.big, boss: !!D.boss, h: D.h, x: 0, y: 0, face: 1, pace: this.rand() * 9, atk: -1, cd: .3, blockers: [], moving: true, stings: new Map(), slows: {}, stun: 0, sleep: 0, back: 0, hen: 0, burn: null, bleed: null, poison: null, mark: 0, markT: 0, haste: 0, hasteT: 0, hit: 0, t: 0, clk: this.rand() * 2, run: 0, scale: 1 };
      this.place(f); if (f.dx < -.1) f.face = -1; this.foes.push(f); if (!this.seen.has(type)) { this.seen.add(type); this.emit('new', { type }); } if (f.boss) this.emit('boss', { foe: f }); return f;
    }
    place(f) { const q = f.path.at(f.d, f.off, f.q || (f.q = {})); f.x = q.x; f.y = q.y; f.dx = q.dx; f.dy = q.dy; f.left = f.path.len - f.d; }
    slowOf(f) { let m = 0; for (const k in f.slows) { const s = f.slows[k]; if (s.t > 0 && s.k > m) m = s.k; } return f.boss ? m * .6 : m; }
    slow(f, key, k, t) { const s = f.slows[key]; if (!s || s.t <= 0 || k >= s.k) f.slows[key] = { k, t }; else s.t = Math.max(s.t, t); }
    stun(f, t) { if (f.dead || f.rising > 0) return; if (f.boss) { if (f.immune > this.time) return; t *= .4; f.immune = this.time + 2.5 + t; } f.stun = Math.max(f.stun, t); f.atk = -1; f.run = 0; }
    /* kind: phys (armour), magic (ward), blast (half armour), true */
    hurt(f, amount, kind, o = {}) {
      if (f.dead || f.rising > 0 || (f.hidden && !o.deep)) return 0;
      let a = amount * (1 + (f.markT > 0 ? f.mark : 0)) * (f.hen > 0 ? 1.5 : 1);
      if (kind === 'phys') a *= 1 - f.armour * (1 - (o.pierce || 0)); else if (kind === 'magic') a *= 1 - f.ward; else if (kind === 'blast') a *= 1 - f.armour * .5;
      a = Math.min(a, f.hp); f.hp -= a; if (!o.tick) f.hit = .13; if (f.sleep > 0 && !o.tick && a > f.max * .08) f.sleep = 0;
      if (o.tower) o.tower.dealt += a; if (o.hero) { this.xp(a); this.hero.dealt += a; }
      if (o.show || o.crit) this.emit('num', { x: f.x, y: f.y - f.h * .8 - (f.fly ? 46 : 0), n: Math.round(a), crit: o.crit, kind });
      if (f.hp <= .01) this.kill(f, o); return a;
    }
    kill(f, o = {}) {
      if (f.dead) return; const W = LS.foeMind;
      if (W[f.type] && W[f.type].onDeath && W[f.type].onDeath(this, f, o) === 'lives') return;
      f.dead = true; f.hp = 0; this.free(f); this.stats.kills++; let g = Math.round(f.D.gold * this.diff.gold); for (const z of this.zones) if (z.coin && gdist(z.x, z.y, f.x, f.y) < z.r) { g += z.coin; break; } if (g) this.gain(g); this.xp(f.max * .1);
      this.emit('die', { foe: f, gold: g, kind: o.kind });
      for (const [src, s] of f.stings) if (s.hop && s.t > 0) { const n = this.near(f.x, f.y, 120, q => q !== f && !q.stings.has(src)); for (let i = 0; i < Math.min(s.hop, n.length); i++) this.shots.push({ kind: 'swarm', sx: f.x, sy: f.y, sz: 20, foe: n[i], tx: n[i].x, ty: n[i].y, tz: 20, x: f.x, y: f.y, z: 20, t: 0, T: .12 + Math.hypot(n[i].x - f.x, n[i].y - f.y) / 190, arc: 14, sting: { ...s, t: s.T }, src }); }
    }
    gain(n) { this.coins += n; this.stats.earned += n; }
    free(f) { for (const u of f.blockers) if (u.foe === f) u.foe = null; f.blockers.length = 0; }
    near(x, y, r, ok) { const out = []; for (const f of this.foes) if (!f.dead && !f.hidden && !(f.rising > 0) && f.d > 8 && gdist(x, y, f.x, f.y) < r && (!ok || ok(f))) out.push(f); return out.sort((a, b) => gdist(x, y, a.x, a.y) - gdist(x, y, b.x, b.y)); }

    foeStep(f, dt) {
      if (f.dead) return; f.t += dt; if (f.hit > 0) f.hit -= dt;
      for (const k in f.slows) f.slows[k].t -= dt; if (f.markT > 0) f.markT -= dt; if (f.hasteT > 0) f.hasteT -= dt;
      for (const k of ['burn', 'bleed', 'poison']) { const s = f[k]; if (s) { s.t -= dt; this.hurt(f, s.dps * dt, s.kind || 'true', { tick: 1, hero: s.hero, tower: s.tower }); if (f.dead) return; if (s.t <= 0) f[k] = null; } }
      for (const [src, s] of f.stings) { s.t -= dt; this.hurt(f, s.dps * dt, 'true', { tick: 1, tower: src.hp === undefined ? src : null }); if (f.dead) return; if (s.t <= 0) f.stings.delete(src); }
      if (f.hen > 0) { f.hen -= dt; if (f.hen <= 0) this.emit('poof', { x: f.x, y: f.y }); }
      if (f.rising > 0) { f.rising -= dt; f.moving = false; return; }
      if (this.clock > 0) { f.moving = false; return; }
      if (f.stun > 0) { f.stun -= dt; f.moving = false; return; }
      if (f.sleep > 0) { f.sleep -= dt; f.moving = false; return; }
      f.blockers = f.blockers.filter(u => u.foe === f && !u.dead);
      const haste = f.hasteT > 0 ? 1 + f.haste : 1;
      if (f.back > 0) { f.back -= dt; this.free(f); f.atk = -1; f.d = Math.max(9, f.d - f.D.speed * .9 * dt); this.place(f); f.pace += dt * f.D.speed; f.moving = true; f.face = Math.abs(f.dx) > .2 ? Math.sign(f.dx) : f.face; return; }
      const mind = LS.foeMind[f.type]; if (f.hen <= 0 && mind && mind.think && mind.think(this, f, dt)) { f.moving = false; return; }
      if (f.D.aura && f.hen <= 0) for (const u of this.units) if (!u.dead && gdist(u.x, u.y, f.x, f.y) < (f.big ? 66 : 50)) this.wound(u, f.D.aura * dt, null, true);
      if (f.cd > 0) f.cd -= dt * haste;
      const b = f.blockers[0];
      if (b && !f.free && !f.hidden && Math.hypot(b.x - f.x, b.y - f.y) < 58) { // somebody is in the way
        f.moving = false; f.face = b.x >= f.x ? 1 : -1; f.run = 0; if (f.hen > 0) return;
        if (f.atk >= 0) this.foeSwing(f, dt * haste, b); else if (f.cd <= 0) { f.atk = 0; f.struck = false; } return;
      }
      if (f.D.reach && f.hen <= 0) { const u = this.pickUnit(f.x, f.y, f.D.reach); if (u) { f.moving = false; f.face = u.x >= f.x ? 1 : -1; if (f.atk >= 0) this.foeSwing(f, dt * haste, u); else if (f.cd <= 0) { f.atk = 0; f.struck = false; } return; } }
      if (f.atk >= 0) { f.atk = -1; f.cd = Math.max(f.cd, .3); }
      const v = (f.hen > 0 ? Math.min(26, f.D.speed) : f.D.speed * haste * (f.dash || 1)) * (1 - this.slowOf(f)); f.v = v; f.d += v * dt; f.pace += v * dt; f.moving = v > 1; f.run += dt; this.place(f);
      if (Math.abs(f.dx) > .22) f.face = Math.sign(f.dx);
      if (f.d >= f.path.len - 2) { f.dead = true; this.free(f); const n = Math.min(this.lives, f.D.lives || 1); this.lives -= n; this.stats.leaked += n; this.emit('leak', { n, foe: f }); }
    }
    foeSwing(f, dt, u) {
      const T = Math.min(.62, f.D.rate * .62); f.atk += dt / T;
      if (!f.struck && f.atk >= .5) {
        f.struck = true; const dmg = this.roll(f.D.dmg);
        if (f.D.reach && Math.hypot(u.x - f.x, u.y - f.y) > 50) { this.shots.push({ kind: 'nut', sx: f.x + f.face * 14, sy: f.y, sz: 26, unit: u, tx: u.x, ty: u.y, tz: 16, x: f.x, y: f.y, z: 26, t: 0, T: Math.hypot(u.x - f.x, u.y - f.y) / 330, arc: 12, dmg, from: f }); this.emit('sfx', { k: 'sling', x: f.x }); }
        else { if (f.D.sweep) { for (const q of this.units) if (!q.dead && gdist(q.x, q.y, f.x, f.y) < f.D.sweep) this.wound(q, dmg, f); this.emit('sweep', { x: f.x, y: f.y, r: f.D.sweep, face: f.face }); } else this.wound(u, dmg, f); this.emit('hit', { x: u.x, y: u.y - 18, kind: 'claw', big: f.big }); }
      }
      if (f.atk >= 1) { f.atk = -1; f.cd = f.D.rate - T; }
    }

    /* ---- Soldiers, neighbours, hero ---- */
    pickUnit(x, y, r) { let b = null, bd = r; for (const u of this.units) if (!u.dead) { const d = gdist(x, y, u.x, u.y); if (d < bd) { bd = d; b = u; } } return b; }
    wound(u, dmg, from, tick) {
      if (u.dead) return; let a = dmg * (1 - (tick ? u.armour * .5 : u.armour)); if (u.hold > 0) a *= .3; u.hp -= a; u.calm = 0; if (!tick) u.hit = .13;
      if (from && !from.dead) { const back = (u.reflect || 0); if (back && gdist(u.x, u.y, from.x, from.y) < 70) this.hurt(from, dmg * back, 'true', { tower: u.tower }); }
      if (u.hp <= 0) this.fall(u);
    }
    fall(u) {
      if (u.hero && u.id0 === 'tock' && (u.wound || 0) <= this.time) { u.hp = u.max * .5; u.wound = this.time + 60; this.emit('rewind', { unit: u }); return; }
      u.dead = true; u.hp = 0; u.atk = -1; u.route = null; if (u.foe) { const i = u.foe.blockers.indexOf(u); if (i >= 0) u.foe.blockers.splice(i, 1); u.foe = null; }
      this.emit('fall', { unit: u }); if (u.kind === 'militia') u.gone = true; else u.wait = u.hero ? (18 + u.lv) * (this.perk('hero') >= 3 ? .65 : 1) : u.back;
    }
    heal(u, n) { if (!u.dead) u.hp = Math.min(u.max, u.hp + n); }
    release(u) { if (u.foe) { const i = u.foe.blockers.indexOf(u); if (i >= 0) u.foe.blockers.splice(i, 1); u.foe = null; } u.atk = -1; }
    unitStep(u, dt) {
      if (u.life !== undefined) { u.life -= dt; if (u.life <= 0 && !u.dead) { this.release(u); u.dead = u.gone = true; this.emit('poof', { x: u.x, y: u.y }); return; } }
      if (u.dead) { u.wait -= dt; if (u.wait <= 0) { u.dead = false; u.hp = u.max; u.stun = 0; if (u.tower) { u.x = u.tower.x + (u.slot - 1) * 8; u.y = u.tower.y + 8; } this.emit(u.hero ? 'heroback' : 'back', { unit: u }); } return; }
      if (u.hit > 0) u.hit -= dt; if (u.hold > 0) u.hold -= dt; if (u.fury > 0) u.fury -= dt; u.calm += dt;
      if (u.hero) LS.heroMind.step(this, u, dt);
      if (u.regen) this.heal(u, u.regen * dt); if (u.calm > 3) this.heal(u, u.max * (u.hero ? .05 : .08) * dt);
      if (u.stun > 0) { u.stun -= dt; u.moving = false; u.atk = -1; return; }
      if (u.cd > 0) u.cd -= dt * (u.fury > 0 ? 1.6 : 1);
      if (u.spin !== undefined) { u.spin -= dt; if (u.spin <= 0 && u.foe) { const k = u.tower.s, near = this.near(u.x, u.y, 56, f => !f.fly); if (near.length) { u.spin = k.kn.every[k.kr]; for (const f of near) this.hurt(f, k.kn.v[k.kr], 'phys', { tower: u.tower }); this.emit('spin', { unit: u }); } } }
      if (u.route) { // the hero is on the way somewhere: nothing distracts them
        const g = u.route[0]; if (this.walk(u, g[0], g[1], u.speed, dt)) { u.route.shift(); if (!u.route.length) { u.route = null; u.home = [u.x, u.y]; } } u.atk = -1; return;
      }
      let f = u.foe; const reach = u.guard * 1.7;
      if (f && (f.dead || f.hidden || f.free || f.back > 0 || gdist(u.home[0], u.home[1], f.x, f.y) > reach)) { this.release(u); f = null; }
      if (!f || (u.atk < 0 && f.blockers[0] !== u)) { const g = this.seek(u, f); if (g && g !== f) { this.release(u); u.foe = f = g; g.blockers.push(u); } }
      if (f) {
        const i = f.blockers.indexOf(u), lead = f.blockers[0], side = i <= 0 ? (u.x >= f.x ? 1 : -1) : (lead.x >= f.x ? 1 : -1), w = f.big ? 40 : 25, s = [[side * w, 1], [side * (w - 6), 13], [side * (w - 6), -11], [-side * w, 3], [-side * (w - 6), 14]][Math.min(4, Math.max(0, i))];
        const there = this.walk(u, f.x + s[0], f.y + s[1], u.speed * 1.25, dt); if (there || Math.hypot(u.x - f.x, u.y - f.y) < w + 8) { u.moving = false; u.face = f.x >= u.x ? 1 : -1; this.unitSwing(u, f, dt); } return;
      }
      if (u.range) { const g = this.aim(u.x, u.y, u.range, true); if (g && !(u.atk < 0 && Math.hypot(u.home[0] - u.x, u.home[1] - u.y) > 14)) { u.moving = false; u.face = g.x >= u.x ? 1 : -1; this.unitSwing(u, g, dt, true); return; } }
      u.atk = -1; if (Math.hypot(u.home[0] - u.x, u.home[1] - u.y) > 2) this.walk(u, u.home[0], u.home[1], u.speed, dt); else { u.moving = false; }
    }
    seek(u, cur) {
      let best = cur || null, bs = cur ? 60 * 4 : 1e9;
      for (const f of this.foes) { if (f.fly || f.hidden || f.dead || f.free || f.back > 0 || f.rising > 0 || f.d < 12) continue; const d = gdist(u.home[0], u.home[1], f.x, f.y); if (d > u.guard) continue; const n = f === cur ? f.blockers.length - 1 : f.blockers.length; if (cur && n > 0) continue; if (n >= (f.big ? 5 : 3)) continue; const sc = d + n * 90; if (sc < bs) { bs = sc; best = f; } }
      return best;
    }
    walk(u, x, y, v, dt) { const dx = x - u.x, dy = y - u.y, d = Math.hypot(dx, dy), s = v * dt; if (d <= s + .5) { u.x = x; u.y = y; u.moving = false; return true; } u.x += dx / d * s; u.y += dy / d * s; u.moving = true; u.pace = (u.pace || 0) + s; if (Math.abs(dx) > 2) u.face = Math.sign(dx); return false; }
    unitSwing(u, f, dt, far) {
      const fast = u.fury > 0 ? 1.6 : 1, T = Math.min(.55, u.rate * .6);
      if (u.atk >= 0) { u.atk += dt * fast / T; if (!u.struck && u.atk >= .5) { u.struck = true; if (u.hero) LS.heroMind.hit(this, u, f, far); else this.unitHit(u, f); } if (u.atk >= 1) { u.atk = -1; u.cd = u.rate - T; } }
      else if (u.cd <= 0) { u.atk = 0; u.struck = false; }
    }
    unitHit(u, f) {
      const dmg = this.roll(u.dmg); if (u.sweep) { for (const g of this.near(u.x + u.face * 18, u.y, 48, q => !q.fly).slice(0, u.sweep)) this.hurt(g, dmg, 'phys', { tower: u.tower }); } else this.hurt(f, dmg, 'phys', { tower: u.tower });
      this.emit('hit', { x: (u.x + f.x) / 2, y: f.y - Math.min(22, f.h * .5), kind: 'steel' }); if (f.D.reflect && f.hen <= 0) this.wound(u, dmg * f.D.reflect, null);
    }

    /* ---- Orders ---- */
    addHero(id, at) {
      const D = LS.heroes[id], p = this.map.start || this.roads[0].at(this.roads[0].len * .55), x = at ? at[0] : p.x, y = at ? at[1] : p.y;
      const u = { id: uid++, hero: true, id0: id, D, kind: 'hero', x, y, home: [x, y], face: -1, lv: 1, xp: 0, atk: -1, cd: 0, guard: D.range ? 52 : 92, speed: D.speed, range: D.range || 0, rate: D.rate, armour: D.armour, calm: 9, moving: false, pace: 0, hits: 0, ab: 6, abMax: D.ability.cd * (this.perk('hero') >= 2 ? .8 : 1), dealt: 0, stun: 0, hold: 0 };
      this.hero = u; this.units.push(u); this.level_(u, true); if (this.perk('hero') >= 3) { u.lv = 3; u.xp = LS.heroXP[2]; this.level_(u, true); } u.hp = u.max;
    }
    level_(u, quiet) { const k = 1 + .17 * (u.lv - 1), D = u.D, was = u.max || 0; u.k = k; u.max = D.hp * k * (this.perk('hero') >= 1 ? 1.15 : 1); u.dmg = [D.dmg[0] * k, D.dmg[1] * k]; if (!quiet) u.hp = Math.min(u.max, u.hp + (u.max - was) + u.max * .25); }
    xp(n) { const u = this.hero; if (!u) return; u.xp += n; while (u.lv < 8 && u.xp >= LS.heroXP[u.lv]) { u.lv++; this.level_(u, u.dead); this.emit('level', { unit: u }); } }
    moveHero(x, y) {
      const u = this.hero; if (!u || u.dead) return false; this.release(u); x = clamp(x, 14, 1266); y = clamp(y, 40, 706);
      if (u.D.glide) u.route = [[x, y]]; else { const q = this.closest(x, y); if (q.dist > 42) { x = q.x; y = q.y; } u.route = this.net.route(u.x, u.y, x, y); } u.home = [x, y]; this.emit('order', { x, y }); return true;
    }
    closest(x, y) { let b = null; this.roads.forEach((r, i) => { const q = r.near(x, y); if (!b || q.dist < b.dist) { b = q; b.road = i; } }); return b; }
    ability() { const u = this.hero; if (!u || u.dead || u.ab > 0 || this.state !== 'play') return false; if (!LS.heroMind.cast(this, u)) return false; u.ab = u.abMax; this.emit('cast', { unit: u }); return true; }
    callNeighbours(x, y) {
      const p = this.powers.militia; if (p.cd > 0 || this.state !== 'play') return false; const q = this.closest(x, y); if (q.dist > 70) return false; if (q.dist > 34) { x = q.x; y = q.y; } p.cd = p.max;
      const n = this.perk('power') >= 1 ? 3 : 2, k = 1 + this.n * .22; for (let i = 0; i < n; i++) { const ox = [-15, 15, 0][i], oy = [-3, 5, 15][i]; this.units.push({ id: uid++, kind: 'militia', art: 'militia', x: x + ox, y: y + oy, home: [x + ox, y + oy], face: -1, hp: 60 * k, max: 60 * k, dmg: [3 * k, 6 * k], rate: 1, armour: .1, speed: 84, guard: 78, life: 20, atk: -1, cd: 0, calm: 0, pace: i * 3, stun: 0 }); this.emit('poof', { x: x + ox, y: y + oy }); }
      this.emit('call', { x, y }); return true;
    }
    thunder(x, y) { const p = this.powers.thunder; if (p.cd > 0 || this.state !== 'play') return false; p.cd = p.max; this.zones.push({ kind: 'cloud', x, y, r: 105, t: 0, T: 2.9, n: 0, dmg: (62 + this.n * 13) * (this.perk('power') >= 2 ? 1.3 : 1) }); this.emit('cloud', { x, y }); return true; }

    /* ---- Zones: puddles, fires, the cloud ---- */
    zone(o) { o.t = 0; this.zones.push(o); return o; }
    zoneStep(z, dt) {
      z.t += dt;
      if (z.kind === 'cloud') { while (z.n < 6 && z.t > .5 + z.n * .36) { z.n++; const c = this.near(z.x, z.y, z.r); let x, y; if (c.length) { const f = c[Math.floor(this.rand() * c.length)]; x = f.x; y = f.y; for (const g of this.near(x, y, 42)) { this.hurt(g, g === f ? z.dmg : z.dmg * .5, 'true', { show: g === f }); this.slow(g, 'wet', .4, 2.5); } } else { x = z.x + (this.rand() - .5) * z.r * 1.4; y = z.y + (this.rand() - .5) * z.r; } this.emit('strike', { x, y }); } return; }
      if (z.kind === 'rain') { while (z.n < z.count && z.t > z.n * z.every) { z.n++; const a = this.rand() * 6.28, r = Math.sqrt(this.rand()) * z.r, x = z.x + Math.cos(a) * r, y = z.y + Math.sin(a) * r / TILT; this.shots.push({ kind: 'rain', sx: x - 60, sy: y, sz: 330, tx: x, ty: y, tz: 0, x: x - 60, y, z: 330, t: 0, T: .34, arc: 0, splash: 30, dmg: z.dmg, type: 'phys', hero: 1, quiet: 1 }); } return; }
      for (const f of this.near(z.x, z.y, z.r, f => !f.fly)) { if (z.slow) this.slow(f, z.kind, z.slow, .2); if (z.dps) this.hurt(f, z.dps * dt, 'true', { tick: 1, tower: z.tower, hero: z.hero }); }
      if (z.heal) for (const u of this.units) if (!u.dead && gdist(u.x, u.y, z.x, z.y) < z.r) this.heal(u, z.heal * dt);
    }
  }
  LS.Battle = Battle;
})();
