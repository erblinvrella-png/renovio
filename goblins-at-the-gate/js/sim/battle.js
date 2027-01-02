/* One battle: the clock, the coins, the horde, the soldiers. No drawing here, so it also runs headless. */
(function () {
  'use strict';
  const { clamp, rng, gdist, TILT } = LS.util;
  const STEP = 1 / 60, SKY = LS.SKY = 56;                       // SKY: how high flyers fly
  let uid = 1;

  class Battle {
    constructor(o) {
      const def = o.def || { level: LS.levels[o.level], map: LS.maps[o.level] }; this.n = o.level || 0; this.might = o.might ?? this.n; this.level = def.level; this.map = def.map; this.diff = LS.difficulty[o.diff ?? 1]; this.perks = o.perks || {}; this.five = o.five || LS.towerOrder; this.rand = rng(o.seed || 7); // five: the kinds of tower that came along; without a choice all of them
      // the dungeon: treasures the player carries (boon) and what is special about this floor (mods)
      const G = this.boon = o.boon || LS.dungeon.boons(), M = this.mods = def.level.mods || {}; this.wage = G.gold * (M.gold || 1); this.drag = G.slow * (M.speed || 1); this.crumbs = 0; this.gifts = { ...G, range: G.range * (M.range || 1) }; this.masons = G.masons; this.phoenix = G.phoenix;
      this.roads = this.map.roads.map(p => LS.path.build(p, this.map.r)); this.skies = this.roads.map(r => r.flyway()); this.net = LS.path.network(this.roads);
      this.coins = this.level.coins + G.coins; this.lives = o.lives || 20; this.time = 0; this.wave = 0; this.timer = null; this.state = 'play'; this.endT = 0; this.acc = 0;
      this.foes = []; this.units = []; this.shots = []; this.zones = []; this.queue = []; this.events = []; this.clock = 0;
      this.stats = { kills: 0, leaked: 0, built: 0, spent: 0, earned: 0, cast: 0 };
      this.plots = this.map.plots.map((p, i) => ({ i, x: p[0], y: p[1], tower: null }));
      this.full = this.lives; this.arm(o.powers);
      this.seen = new Set(); this.king = this.map.throne ? { x: this.map.throne[0], y: this.map.throne[1], clk: 30, up: false } : null; // somebody who watches from his throne until his own wave comes
      if (o.hero) this.addHero(o.hero, o);
    }
    emit(t, o = {}) { o.t = t; this.events.push(o); }
    roll(a) { return a[0] + (a[1] - a[0]) * this.rand(); }

    /* ---- Clock ---- */
    update(dt) {
      this.acc = Math.min(this.acc + dt, .25);
      while (this.acc >= STEP) { this.acc -= STEP; if (this.acc < STEP) this.remember(); this.step(STEP); }
      this.between = this.acc / STEP;
    }
    /* Where everybody was one step ago. A picture is drawn between that and now, so nobody jerks on a screen that is faster or slower than this. */
    remember() { for (const l of [this.foes, this.units, this.shots]) for (const q of l) { q.px = q.x; q.py = q.y; q.pz = q.z || 0; q.pa = q.atk; } for (const p of this.plots) if (p.tower) { const t = p.tower, a = t.pact || (t.pact = [-1, -1, -1]); for (let i = 0; i < 3; i++) a[i] = t.act[i]; if (t.birds) for (const q of t.birds) { q.px = q.x; q.py = q.y; q.pz = q.z; q.pa = q.atk; } } }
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
      if (this.king && !this.king.up) LS.throne(this, this.king, dt);
      for (let i = 0; i < this.shots.length; i++) this.shotStep(this.shots[i], dt);
      for (const z of this.zones) this.zoneStep(z, dt);
      this.foes = this.foes.filter(f => !f.dead); this.shots = this.shots.filter(s => !s.done); this.zones = this.zones.filter(z => z.t < z.T); this.units = this.units.filter(u => !u.gone);
      if (this.lives <= 0 && this.phoenix > 0) this.rebirth(); if (this.lives <= 0) { this.state = 'lost'; this.emit('lose'); }
      else if (this.wave >= this.level.waves.length && !this.queue.length && !this.foes.length) { this.endT += dt; if (this.endT > 1.4) { this.state = 'won'; this.emit('win'); } } else this.endT = 0;
    }
    /* The phoenix feather: once, five lives, and fire over everything that stands on the road */
    rebirth() { this.phoenix--; this.burnt = true; this.lives = 5; this.emit('phoenix', {}); for (const f of [...this.foes]) if (!f.dead && !f.hidden && !(f.rising > 0)) { this.stun(f, 3); this.hurt(f, f.max * (f.boss ? .15 : .6), 'true', { show: 1 }); } }
    /* What somebody is called. On the Endless Stair the bosses are only what the stair remembers of them. */
    title(f) { return f.boss && this.level.echo ? 'Echo of ' + f.D.name.replace(/^The /, 'the ') : f.D.name; }
    /* Coins for calling the next wave right now */
    bonus() { return this.timer ? Math.round(this.timer * 1.2 * this.boon.early) : 0; }
    stars() { return this.lives >= LS.starAt[1] ? 3 : this.lives >= LS.starAt[0] ? 2 : this.lives > 0 ? 1 : 0; }

    /* ---- Waves ---- */
    waveInfo(i = this.wave) { const w = this.level.waves[i]; if (!w) return null; const m = new Map(); for (const g of w) { const k = g.type + '|' + g.road; m.set(k, (m.get(k) || 0) + g.n); } return [...m].map(([k, n]) => { const [type, road] = k.split('|'); return { type, road: +road, n }; }); }
    startWave(early = true) {
      if (this.wave >= this.level.waves.length || this.state !== 'play') return false;
      const bonus = early ? this.bonus() : 0; if (bonus) { this.gain(bonus); for (const p of Object.values(this.powers)) p.cd = Math.max(0, p.cd - this.timer); if (this.hero) this.hero.ab = Math.max(0, this.hero.ab - this.timer * .5); }
      const w = this.level.waves[this.wave++]; let last = 0;
      for (const g of w) for (let k = 0; k < g.n; k++) { const t = g.at + k * g.gap; last = Math.max(last, t); this.queue.push({ t: this.time + t, type: g.type, road: g.road }); }
      this.queue.sort((a, b) => a.t - b.t); this.timer = this.wave < this.level.waves.length ? last + this.level.rest : null; this.waveSpan = this.timer;
      this.emit('wave', { n: this.wave, last: this.wave === this.level.waves.length, bonus }); return true;
    }

    /* ---- The horde ---- */
    spawn(type, road = 0, d = 0, off) {
      const D = LS.foes[type], path = (D.fly ? this.skies : this.roads)[road], hp = D.hp * this.level.hp * this.diff.hp * (D.boss ? (.9 + .1 * this.diff.hp) * this.boon.boss : 1);
      const f = { id: uid++, type, D, look: D.look || null, road, path, d, off: off ?? (D.big ? 0 : (this.rand() - .5) * 30), hp, max: hp, armour: D.armour || 0, ward: D.ward || 0, fly: !!D.fly, big: !!D.big, boss: !!D.boss, h: D.h, wide: D.wide || (D.big ? 50 : 32), x: 0, y: 0, face: 1, pace: this.rand() * 9, atk: -1, cd: .3, blockers: [], moving: true, soft: 0, softT: 0, frail: 0, frailT: 0, weak: 0, weakT: 0, down: 0, slows: {}, stun: 0, sleep: 0, back: 0, hen: 0, burn: null, bleed: null, poison: null, grip: null, mark: 0, markT: 0, haste: 0, hasteT: 0, hit: 0, t: 0, clk: this.rand() * 2, run: 0, held: 0, scale: 1, gait: 1, scorch: 0, blows: 0 };
      this.place(f); if (f.dx < -.1) f.face = -1; this.foes.push(f); if (d === 0) this.enter(f, (this.map.from || {})[road]); if (!this.seen.has(type)) { this.seen.add(type); this.emit('new', { type }); } if (f.boss) this.emit('boss', { foe: f }); return f;
    }
    /* A road that begins inside the board: up over the edge of a chasm, or out of the ground in front of the throne */
    enter(f, from) {
      if (from === 'throne' && f.boss) { if (this.king) this.king.up = true; return; } if (!from) return;
      if (from === 'chasm') { f.hidden = true; f.leap = { x: f.x - f.dx * 40, y: f.y - f.dy * 40 + 6, z: f.fly ? -30 : -62, t: 0, T: .8, up: f.fly ? 8 : 30, deep: true }; }
      else { f.rising = f.riseT = 1; f.grave = true; this.emit('dig', { x: f.x, y: f.y }); }
    }
    place(f) { const q = f.path.at(f.d, f.off, f.q || (f.q = {})); f.x = q.x; f.y = q.y; if (f.slip) { const k = f.slip.k * f.slip.k * (3 - 2 * f.slip.k); f.x += f.slip.x * k; f.y += f.slip.y * k; } f.dx = q.dx; f.dy = q.dy; f.left = f.path.len - f.d; }
    slowOf(f) { let m = 0; for (const k in f.slows) { const s = f.slows[k]; if (s.t > 0 && s.k > m) m = s.k; } return f.boss ? m * .6 : m; }
    slow(f, key, k, t) { const s = f.slows[key]; if (!s || s.t <= 0 || k >= s.k) f.slows[key] = { k, t }; else s.t = Math.max(s.t, t); }
    stun(f, t) { if (f.dead || f.rising > 0 || f.hidden) return; if (f.boss) { if (f.immune > this.time) return; t *= .4; f.immune = this.time + 2.5 + t; } f.stun = Math.max(f.stun, t); f.atk = -1; f.run = 0; }
    /* kind: phys (armour), magic (ward), blast (half armour), true */
    hurt(f, amount, kind, o = {}) {
      if (f.dead || f.rising > 0 || (f.hidden && !o.deep)) return 0;
      let a = amount * (1 + (f.markT > 0 ? f.mark : 0) + (f.frailT > 0 ? f.frail : 0)) * (f.hen > 0 ? 1.5 : 1) * ((o.tower && this.boon.dmg[o.tower.type]) || 1); const E = o.tower && o.tower.s;
      if (E) { a *= (1 + o.tower.brave + (o.tower.loud > this.time ? o.tower.loudK : 0)) * (E.sky && f.D.fly ? 1 + E.sky : 1) * (E.giant && (f.big || f.boss) ? 1 + E.giant : 1); if (E.mark) this.frail(f, E.mark, 3); if (E.eat) this.melt(f, E.eat, 3); }
      const T = o.hero && this.hero && this.hero.tal; if (T && !o.tick) {
        const u = this.hero; a *= (T.giant && (f.big || f.boss) ? 1 + T.giant : 1) * (T.sky && f.D.fly ? 1 + T.sky : 1) * (T.rage && u.hp < u.max * .5 ? 1 + T.rage : 1); if (T.crit && this.rand() < T.crit) { a *= 2; o = { ...o, crit: 1 }; }
        if (T.chill) this.slow(f, 'touch', T.chill, 1.6); if (T.sunder) this.melt(f, T.sunder, 3);
      }
      const soft = f.softT > 0 ? 1 - f.soft : 1; if (kind === 'phys') a *= 1 - f.armour * soft * (1 - (o.pierce || 0)); else if (kind === 'magic') a *= 1 - f.ward * soft * (1 - (E && E.breach || 0)); else if (kind === 'blast') a *= 1 - f.armour * soft * .5;
      a = Math.min(a, f.hp); f.hp -= a; if (!o.tick) f.hit = .13; if (f.sleep > 0 && !o.tick && a > f.max * .08) f.sleep = 0;
      if (o.tower) o.tower.dealt += a; if (o.hero) { f.met = true; this.hero.dealt += a; if (T && T.leech && !this.hero.dead) this.heal(this.hero, a * T.leech); }
      if (o.show || o.crit) this.emit('num', { x: f.x, y: f.y - f.h * .8 - (f.fly ? SKY : 0), n: Math.round(a), crit: o.crit, kind });
      if (f.hp <= .01) this.kill(f, o, kind); return a;
    }
    kill(f, o = {}, kind) {
      if (f.dead) return; const M = LS.foeMind[f.type], worth = f.gold ?? f.D.gold;
      if (f.hen <= 0 && M && M.onDeath && M.onDeath(this, f, o, kind) === 'lives') return;   // whoever dies as a hen is just a dead hen
      f.dead = true; f.hp = 0; this.free(f); this.stats.kills++; let g = this.coin(worth); if (g && o.tower && o.tower.s && o.tower.s.shiny) g += o.tower.s.shiny; if (g && o.hero && this.hero.tal.bounty) g += this.hero.tal.bounty; if (g) this.gain(g); this.xp(worth * (f.met ? 1 : .6)); // a hero learns most from the enemies it has fought itself
      this.emit('die', { foe: f, gold: g, kind: o.kind, by: kind, tick: o.tick });
      if (f.glass) this.splinter(f); this.fallen(f, o);
    }
    gain(n) { this.coins += n; this.stats.earned += n; }
    /* What an enemy pays. Parts of a coin are kept for the next one, or eight per cent more of five would be nothing. */
    coin(worth) { if (!worth) return 0; const v = worth * this.diff.gold; if (this.wage === 1) return Math.round(v); const n = v * this.wage + this.crumbs, g = Math.floor(n + 1e-9); this.crumbs = n - g; return g; }
    free(f) { for (const u of f.blockers) if (u.foe === f) u.foe = null; f.blockers.length = 0; }
    near(x, y, r, ok) { const out = []; for (const f of this.foes) if (!f.dead && !f.hidden && !(f.rising > 0) && f.d > 8 && gdist(x, y, f.x, f.y) < r && (!ok || ok(f))) out.push(f); return out.sort((a, b) => gdist(x, y, a.x, a.y) - gdist(x, y, b.x, b.y)); }

    foeStep(f, dt) {
      if (f.dead) return; f.t += dt; if (f.hit > 0) f.hit -= dt;
      for (const k in f.slows) f.slows[k].t -= dt; if (f.markT > 0) f.markT -= dt; if (f.softT > 0) f.softT -= dt; if (f.frailT > 0) f.frailT -= dt; if (f.weakT > 0) f.weakT -= dt; if (f.hasteT > 0) f.hasteT -= dt; if (f.toss > 0) f.toss -= dt; if (f.scorch > 0) f.scorch -= dt;
      for (const k of ['burn', 'bleed', 'poison', 'grip']) { const s = f[k]; if (s) { s.t -= dt; this.hurt(f, s.dps * dt, s.kind || 'true', { tick: 1, hero: s.hero, tower: s.tower }); if (f.dead) return; if (s.t <= 0) f[k] = null; } }
      if (f.hen > 0) { f.hen -= dt; if (f.hen <= 0) { f.hen = 0; f.fly = !!f.D.fly && !(f.down > 0); this.emit('poof', { x: f.x, y: f.y }); } }
      if (f.down > 0 && (f.down -= dt) <= 0) { f.down = 0; if (!(f.hen > 0)) { f.fly = !!f.D.fly; this.free(f); this.emit('up', { foe: f }); } } // pulled out of the sky, and now up again
      if (this.clock > 0) { f.moving = false; return; } const mind = LS.foeMind[f.type]; if (f.slip) { if ((f.slip.k -= dt * (f.slip.v || .9)) <= 0) f.slip = null; this.place(f); }
      if (f.rising > 0) { f.rising -= dt; f.moving = false; if (f.slip) this.place(f); if (mind && mind.rise) mind.rise(this, f, dt); return; }
      if (f.leap) { const q = f.leap; q.t += dt; f.moving = false; if (q.t < q.T) return; f.leap = null; f.hidden = false; if (q.daze) f.stun = q.daze; this.emit('land', { foe: f, hard: !!q.drop }); if (q.drop) this.hurt(f, q.drop.dmg, 'phys', { tower: q.drop.tower, show: 1 }); return; }
      if (f.roots > 0) f.roots -= dt; if (f.froze > 0) f.froze -= dt; if (f.tie && (f.tie.t -= dt) <= 0) f.tie = null;
      if (f.stun > 0) { f.stun -= dt; f.moving = false; return; }
      if (f.sleep > 0) { f.sleep -= dt; f.moving = false; return; }
      f.blockers = f.blockers.filter(u => (u.foe === f || u.wall) && !u.dead);
      const haste = f.hasteT > 0 ? 1 + f.haste : 1;
      if (f.back > 0) { f.back -= dt; this.free(f); f.atk = -1; f.d = Math.max(9, f.d - f.D.speed * .9 * dt); this.place(f); f.pace += dt * f.D.speed; f.moving = true; f.face = Math.abs(f.dx) > .2 ? Math.sign(f.dx) : f.face; return; }
      if (f.hen <= 0 && mind && mind.think && mind.think(this, f, dt)) { f.moving = false; return; }
      if (f.D.aura && f.hen <= 0) for (const u of this.units) if (!u.dead && gdist(u.x, u.y, f.x, f.y) < f.wide * f.scale + 18) this.wound(u, f.D.aura * dt, null, true);
      if (f.cd > 0) f.cd -= dt * haste;
      const b = f.blockers[0];
      if (b && !f.free && !f.hidden && Math.hypot(b.x - f.x, b.y - f.y) < f.wide * f.scale + 22) { // somebody is in the way
        f.moving = false; f.face = b.x >= f.x ? 1 : -1; f.run = 0; f.held = Math.min(40, f.held + dt); if (f.hen > 0) return;
        if (f.atk >= 0) this.foeSwing(f, dt * haste, b); else if (f.cd <= 0) { f.atk = 0; f.struck = false; } return;
      }
      if (f.march > 0) f.march -= dt; else if (f.D.reach && f.hen <= 0 && f.d >= f.path.door) { const u = this.pickUnit(f.x, f.y, f.D.reach); if (u) { f.moving = false; f.face = u.x >= f.x ? 1 : -1; if (f.atk >= 0) this.foeSwing(f, dt * haste, u); else if (f.cd <= 0) { f.atk = 0; f.struck = false; } return; } }
      if (f.atk >= 0) { f.atk = -1; f.cd = Math.max(f.cd, .3); }
      const v = (f.hen > 0 ? Math.min(26, f.D.speed) : f.D.speed * haste * (f.dash || 1) * f.gait) * (1 - this.slowOf(f)) * this.drag; f.v = v; f.d += v * dt; f.pace += v * dt; f.moving = v > 1; f.run += dt; f.held = Math.max(0, f.held - dt * .5); this.place(f);
      if (Math.abs(f.dx) > .22) f.face = Math.sign(f.dx);
      if (f.d >= f.path.len - 2) { f.dead = true; this.free(f); const n = Math.min(this.lives, f.D.lives || 1, this.mods.toll || 99); this.lives -= n; this.stats.leaked += n; this.emit('leak', { n, foe: f }); const c = f.D.steal && f.hen <= 0 ? Math.min(this.coins, f.D.steal) : 0; if (c) { this.coins -= c; this.emit('steal', { n: c, foe: f }); } }
    }
    foeSwing(f, dt, u) {
      const T = Math.min(.62, f.D.rate * .62); f.atk += dt / T; f.prey = u;
      if (!f.struck && f.atk >= .5) {
        f.struck = true; const dmg = this.roll(f.D.dmg) * (f.weakT > 0 ? 1 - f.weak : 1); if (f.D.reach && !f.blockers.length && (f.thrown = (f.thrown || 0) + 1) >= 6) { f.thrown = 0; f.march = 2.2; } // six throws, then a few steps on: nobody stands there for ever
        if (f.D.reach && (u.fly || Math.hypot(u.x - f.x, u.y - f.y) > 50)) { this.shots.push({ evil: 1, kind: f.D.shot || 'axe', sx: f.x + f.face * 14, sy: f.y, sz: 30, unit: u, tx: u.x, ty: u.y, tz: 16, x: f.x, y: f.y, z: 30, t: 0, T: Math.hypot(u.x - f.x, u.y - f.y) / 330, arc: 12, dmg, wob: 0 }); this.emit('sfx', { k: f.D.shot ? 'arrow' : 'sling', x: f.x }); }
        else { if (f.D.sweep) { for (const q of this.units) if (!q.dead && gdist(q.x, q.y, f.x, f.y) < f.D.sweep) this.bite(f, q, dmg); this.emit('sweep', { x: f.x, y: f.y, r: f.D.sweep, face: f.face }); } else this.bite(f, u, dmg); this.emit('hit', { x: u.x, y: u.y - 18, kind: 'claw', big: f.big, unit: u, from: f.x }); }
      }
      if (f.atk >= 1) { f.atk = -1; f.cd = f.D.rate - T; }
    }

    /* One blow of an enemy. venom goes on hurting; every so many blows (fell) knock somebody flat. */
    bite(f, u, dmg) {
      this.wound(u, dmg, f); if (u.dead || u.fly || u.dark > 0) return; const D = f.D; if (D.venom) u.venom = { t: 4, dps: D.venom };
      if (D.fell && ++f.blows % D.fell === 0) { u.stun = Math.max(u.stun, 1.3); u.fallen = 1.3; this.emit('bash', { x: u.x, y: u.y, big: true }); }
    }

    /* ---- Soldiers, militia, hero ---- */
    pickUnit(x, y, r) { let b = null, bd = r; for (const u of this.units) if (!u.dead && !(u.dark > 0)) { const d = gdist(x, y, u.x, u.y); if (d < bd) { bd = d; b = u; } } return b; }
    wound(u, dmg, from, tick) {
      if (u.dead || u.dark > 0 || (u.fly && (from || tick))) return;   // whoever flies can only be hit by things that are thrown
      let a = dmg * (1 - (tick ? u.armour * .5 : u.armour)); if (u.hold > 0) a *= .3; if (u.lit > this.time) a *= 1 - u.ward; u.hp -= a; u.calm = 0; if (!tick) u.hit = .13;
      if (from && !from.dead) { const back = (u.reflect || 0) + this.boon.thorns; if (back && gdist(u.x, u.y, from.x, from.y) < 70) this.hurt(from, dmg * back, 'true', { tower: u.tower, hero: u.hero ? 1 : 0 }); }
      if (u.hp > 0 && u.hero && u.tal.wind && u.hp < u.max * .25 && !(u.windT > this.time)) { u.windT = this.time + 60; this.heal(u, u.max * u.tal.wind); this.emit('secondwind', { unit: u }); }
      if (u.hp <= 0) this.fall(u);
    }
    fall(u) {
      if (u.wall) { u.dead = u.gone = true; u.hp = 0; for (const f of this.foes) { const i = f.blockers.indexOf(u); if (i >= 0) f.blockers.splice(i, 1); } this.crumble(u); return; }
      if (u.hero && u.id0 === 'tock' && (u.wound || 0) <= this.time) { const v = u.sk.habit; u.hp = u.max * v.heal; u.wound = this.time + v.wait; u.venom = null; this.emit('rewind', { unit: u }); return; }
      if (u.go) { const go = u.go; u.go = null; go(); } u.dead = true; u.leap = u.then = u.ownGo = u.cuts = u.venom = u.push = null; u.z = u.own = u.dark = u.doze = 0; u.hp = 0; u.atk = -1; u.cast = 0; u.route = null; if (u.foe) { const i = u.foe.blockers.indexOf(u); if (i >= 0) u.foe.blockers.splice(i, 1); u.foe = null; }
      for (const f of this.foes) if (f.D.eats && !f.dead && !f.hidden && f.hen <= 0 && gdist(f.x, f.y, u.x, u.y) < 120) { LS.mend(f, f.max * f.D.eats); f.haste = .5; f.hasteT = 4; this.emit('feast', { foe: f, x: u.x, y: u.y }); }
      if (u.hero && u.tal.last) { this.emit('stomp', { x: u.x, y: u.y, r: 84 }); for (const f of this.near(u.x, u.y, 84, q => !q.fly)) { this.stun(f, 1.5); this.hurt(f, this.roll(u.dmg) * u.tal.last, 'blast', { hero: 1, show: 1 }); } }
      if (u.last) { this.emit('last', { unit: u }); for (const f of this.near(u.x, u.y, 54, q => !q.fly)) this.hurt(f, this.roll(u.dmg) * u.last, 'phys', { tower: u.tower }); }
      this.emit('fall', { unit: u }); if (u.life !== undefined) u.gone = true; else u.wait = u.hero ? (17 + Math.min(10, u.lv) * .8) * (1 - (u.tal.back || 0)) : u.back;
    }
    heal(u, n) { if (!u.dead) u.hp = Math.min(u.max, u.hp + n); }
    release(u) { if (u.foe) { const i = u.foe.blockers.indexOf(u); if (i >= 0) u.foe.blockers.splice(i, 1); u.foe = null; } u.atk = -1; }
    unitStep(u, dt) {
      if (u.life !== undefined) { u.life -= dt; if (u.life <= 0 && !u.dead && u.wall) { this.fall(u); return; } if (u.life <= 0 && !u.dead) { this.release(u); u.dead = u.gone = true; this.emit(u.bones ? 'fall' : 'poof', u.bones ? { unit: u } : { x: u.x, y: u.y }); return; } }
      if (u.wall) { this.wallStep(u, dt); return; } if (u.rise > 0) { u.rise -= dt; u.moving = false; u.atk = -1; return; } // climbing out of the ground
      if (u.dead) { u.wait -= dt; if (u.wait <= 0) { u.dead = false; u.hp = u.max; u.stun = u.hit = 0; u.calm = 9; if (u.lord) { u.x = u.home[0]; u.y = u.home[1]; u.rise = 1; this.emit('dig', { x: u.x, y: u.y }); } else if (u.tower) { const t = u.tower; u.x = t.x; u.y = t.y + 9; u.face = u.home[0] >= u.x ? 1 : -1; u.out = u.home[1] < t.y + 4 && Math.abs(u.home[0] - t.x) < 92 ? [t.x + u.face * 45, t.y + 6] : null; } this.emit(u.hero ? 'heroback' : 'back', { unit: u }); } return; }
      if (u.hit > 0) u.hit -= dt; if (u.hold > 0) u.hold -= dt; if (u.fury > 0) u.fury -= dt; if (u.cheerT > 0) u.cheerT -= dt; if (u.whirl > 0) u.whirl -= dt; if (u.doze > 0) u.doze -= dt; u.calm += dt;
      if (u.venom) { this.wound(u, u.venom.dps * dt, null, true); if (u.dead) return; if (u.venom && (u.venom.t -= dt) <= 0) u.venom = null; }
      if (u.push) { const q = u.push, k = Math.min(dt, q.t); u.x += q.x * k / q.T; u.y += q.y * k / q.T; if ((q.t -= dt) <= 0) u.push = null; }
      if (u.hero) LS.heroMind.step(this, u, dt);
      if (u.regen) this.heal(u, u.regen * dt); if (u.calm > 3) this.heal(u, u.max * (u.hero ? .05 : .08) * dt);
      if (u.dark > 0) { u.dark -= dt; u.moving = false; u.atk = -1; return; } if (u.leap && LS.heroMind.fly(this, u, dt)) { u.moving = false; u.atk = -1; return; }
      if (u.stun > 0) { u.stun -= dt; u.moving = false; u.atk = -1; return; }
      if (u.cast > 0) { u.cast -= dt; u.moving = false; return; } if (u.own > 0) { u.own -= dt; u.moving = false; return; }
      if (u.cd > 0) u.cd -= dt * (u.fury > 0 ? 1.6 : 1);
      if (u.spin !== undefined) { u.spin -= dt; if (u.spin <= 0 && u.foe) { const k = u.tower.s.sk[0], near = this.near(u.x, u.y, 56, f => !f.fly); if (near.length) { u.spin = k.every[k.r]; u.whirl = .45; for (const f of near) this.hurt(f, k.v[k.r], 'phys', { tower: u.tower }); this.emit('spin', { unit: u }); } } }
      if (u.out) { if (this.walk(u, u.out[0], u.out[1], u.speed, dt)) u.out = null; u.moving = true; u.atk = -1; return; } // around the corner of the barracks
      if (u.route) { // the hero is on the way somewhere: nothing distracts them
        const g = u.route[0]; if (this.walk(u, g[0], g[1], u.speed, dt)) { u.route.shift(); if (!u.route.length) { u.route = null; u.home = [u.x, u.y]; } } u.atk = -1; return;
      }
      let f = u.foe; const reach = u.guard * 1.7;
      if (f && (f.dead || f.hidden || f.free || f.back > 0 || gdist(u.home[0], u.home[1], f.x, f.y) > reach)) { this.release(u); f = null; }
      if (!f || (u.atk < 0 && f.blockers[0] !== u)) { const g = this.seek(u, f); if (g && g !== f) { this.release(u); u.foe = f = g; g.blockers.push(u); } }
      if (f) {
        const i = f.blockers.indexOf(u), lead = f.blockers[0], w = f.wide * f.scale + (u.hero ? 12 : 6), side = f.x - w < 14 ? 1 : f.x + w > 1266 ? -1 : (i <= 0 ? u : lead).x >= f.x ? 1 : -1, s = [[side * w, 1], [side * (w - 5), 15], [side * (w - 5), -13], [-side * w, 3], [-side * (w - 5), 16]][Math.min(4, Math.max(0, i))];
        const there = this.walk(u, clamp(f.x + s[0], 14, 1266), f.y + s[1], u.speed * 1.25, dt); if (there || Math.hypot(u.x - f.x, u.y - f.y) < w + 6) { u.moving = false; u.face = f.x >= u.x ? 1 : -1; this.unitSwing(u, f, dt); } return;
      }
      if (u.range) { const g = this.aim(u.x, u.y, u.range, true); if (g && !(u.atk < 0 && Math.hypot(u.home[0] - u.x, u.home[1] - u.y) > 14)) { u.moving = false; u.face = g.x >= u.x ? 1 : -1; this.unitSwing(u, g, dt, true); return; } }
      u.atk = -1; if (Math.hypot(u.home[0] - u.x, u.home[1] - u.y) > 2) this.walk(u, u.home[0], u.home[1], u.speed, dt); else { u.moving = false; }
    }
    seek(u, cur) {
      let best = cur || null, bs = cur ? 60 * 4 : 1e9;
      for (const f of this.foes) { if (f.fly || f.hidden || f.dead || f.free || f.back > 0 || f.rising > 0 || f.d < f.path.door) continue; const d = gdist(u.home[0], u.home[1], f.x, f.y); if (d > u.guard) continue; const n = f === cur ? f.blockers.length - 1 : f.blockers.length; if (cur && n > 0) continue; if (n >= (f.big ? 5 : 3)) continue; const sc = d + n * 90; if (sc < bs) { bs = sc; best = f; } }
      return best;
    }
    walk(u, x, y, v, dt) { const dx = x - u.x, dy = y - u.y, d = Math.hypot(dx, dy), s = v * dt; if (d <= s + .5) { u.x = x; u.y = y; u.moving = false; return true; } u.x += dx / d * s; u.y += dy / d * s; u.moving = true; u.pace = (u.pace || 0) + s; if (Math.abs(dx) > 2) u.face = Math.sign(dx); return false; }
    unitSwing(u, f, dt, far) {
      const fast = u.fury > 0 ? 1.6 : 1, T = Math.min(.55, u.rate * .6); u.prey = f;
      if (u.atk >= 0) { u.atk += dt * fast / T; if (!u.struck && u.atk >= .5) { u.struck = true; if (u.hero) LS.heroMind.hit(this, u, f, far); else this.unitHit(u, f); } if (u.atk >= 1) { u.atk = -1; u.cd = u.rate - T; } }
      else if (u.cd <= 0) { u.atk = 0; u.struck = false; }
    }
    unitHit(u, f) {
      const dmg = this.roll(u.dmg) * (u.cheerT > 0 ? 1 + u.cheer : 1), by = { tower: u.tower || u.of }, E = by.tower && by.tower.s, c = u.sweep ? this.near(u.x + u.face * 18, u.y, 48, q => !q.fly).slice(0, u.sweep) : [f]; if (!c.includes(f)) c.push(f);
      for (const g of c) { if (u.chop && !g.boss && g.hp < g.max * u.chop) { this.emit('chop', { x: g.x, y: g.y - g.h * .5, foe: g }); this.hurt(g, g.hp + 1, 'true', by); } else this.hurt(g, dmg, 'phys', by); if (E && E.chill) this.slow(g, 'chill', E.chill, 1.5); }
      if (u.bash && !f.dead && this.rand() < u.bash) { this.stun(f, 1.5); this.emit('bash', { x: f.x, y: f.y }); }
      this.emit('hit', { x: (u.x + f.x) / 2, y: f.y - Math.min(24, f.h * .5), kind: 'steel', foe: f, from: u.x }); if (f.D.reflect && f.hen <= 0) this.wound(u, dmg * f.D.reflect, null);
    }

    /* ---- Orders ---- */
    /* o: at (where), xp (experience brought along), up (ranks of the four skills), tal (the four talents) */
    addHero(id, o = {}) {
      const D = LS.heroes[id], p = this.map.start || this.roads[0].at(this.roads[0].len * .55), x = o.at ? o.at[0] : p.x, y = o.at ? o.at[1] : p.y, xp = o.xp || 0;
      const u = { id: uid++, hero: true, id0: id, D, kind: 'hero', x, y, z: 0, home: [x, y], face: -1, lv: LS.heroLevel(xp), xp, won: 0, up: [...(o.up || [0, 0, 0, 0])], atk: -1, cd: 0, guard: D.fly ? 0 : D.range ? 52 : 92, speed: D.speed, range: D.range || 0, rate: D.rate, armour: D.armour, fly: !!D.fly, h: D.fly ? 40 + SKY * .5 : 46, calm: 9, moving: false, pace: 0, hits: 0, ab: 6, abMax: 1, own: 0, ownT: 4, dealt: 0, stun: 0, hold: 0, dark: 0 };
      this.hero = u; this.units.push(u); LS.heroMind.learn(u, o.tal); const T = u.tal; u.abMax = D.ability.cd * (1 - (T.ready || 0)) * this.boon.soon; u.armour = Math.min(.8, u.armour + (T.armour || 0)); u.rate /= 1 + (T.rate || 0); u.speed *= 1 + (T.speed || 0); u.range *= 1 + (T.range || 0); this.grow(u, true); u.hp = u.max;
    }
    /* Health and strength for the level the hero has now */
    grow(u, quiet) { const k = LS.heroPower(u.lv, u.up[3]) * this.boon.hero, D = u.D, was = u.max || 0; u.k = k; u.look = LS.heroLook(u.id0, u.lv); u.max = D.hp * k * (1 + (u.tal.hp || 0)); u.dmg = D.dmg.map(v => v * k * (1 + (u.tal.dmg || 0))); if (!quiet) u.hp = Math.min(u.max, u.hp + (u.max - was) + u.max * .25); }
    /* Experience stays with the hero after the battle: whoever runs it reads u.won at the end */
    xp(n) { const u = this.hero; if (!u) return; n *= 1 + (u.tal.learn || 0); u.won += n; u.xp += n; while (u.lv < LS.heroTop && u.xp >= LS.heroXP[u.lv]) { u.lv++; this.grow(u, u.dead); this.emit('level', { unit: u }); } }
    moveHero(x, y, quiet) {
      const u = this.hero; if (!u || u.dead) return false; x = clamp(x, 14, 1266); y = clamp(y, 40, 706); if (!u.D.glide) { const q = this.closest(x, y); if (q.dist > 42) { x = q.x; y = q.y; } } if (!quiet) this.emit('order', { x, y });
      if (u.leap) { u.then = [x, y]; return true; } this.release(u); u.route = u.D.glide ? [[x, y]] : this.net.route(u.x, u.y, x, y); u.home = [x, y]; return true;   // who is in the middle of a jump lands first
    }
    closest(x, y) { let b = null; this.roads.forEach((r, i) => { const q = r.near(x, y); if (!b || q.dist < b.dist) { b = q; b.road = i; } }); return b; }
    ability() { const u = this.hero; if (!u || u.dead || u.ab > 0 || u.dark > 0 || u.leap || this.state !== 'play') return false; const go = LS.heroMind.cast(this, u); if (!go) return false; u.go = go; u.goT = .35; u.ab = u.abMax; if (u.tal.echo && this.rand() < u.tal.echo) { u.ab = 1.2; this.emit('echo', { unit: u }); } u.cast = .75; u.own = 0; u.atk = -1; u.cd = Math.max(u.cd, .5); this.stats.cast++; this.emit('cast', { unit: u }); return true; }
    /* Men from the villages. They stay for a while (life: seconds). */
    recruits(x, y, n, o = {}) {
      const k = (1 + this.might * .22) * (o.k || 1); for (let i = 0; i < n; i++) { const ox = [-18, 18, 0, -34, 34, 0][i % 6], oy = [-4, 5, 17, 12, -11, -20][i % 6]; this.units.push({ id: uid++, kind: 'militia', art: 'militia', born: this.time, x: x + ox, y: y + oy, home: [x + ox, y + oy], face: -1, hp: 60 * k, max: 60 * k, dmg: [3 * k, 6 * k], rate: 1, armour: .1, speed: 84, guard: 78, life: 20, atk: -1, cd: 0, calm: 0, pace: i * 3, stun: 0, ...o.as, ...(o.life ? { life: o.life } : null) }); this.emit('poof', { x: x + ox, y: y + oy }); }
    }
    /* A young tree that Alder planted: it holds the road for a while */
    sapling(x, y, k) { this.units.push({ id: uid++, kind: 'militia', art: 'sapling', x, y, home: [x, y], face: -1, hp: 75 * k, max: 75 * k, dmg: [5 * k, 8 * k], rate: 1.2, armour: .1, speed: 60, guard: 76, life: 14, atk: -1, cd: .3, calm: 0, pace: this.rand() * 9, stun: 0 }); this.emit('sprout', { x, y, r: 20, one: 1 }); }

    /* ---- Zones: puddles, fires, the cloud ---- */
    zone(o) { o.t = 0; this.zones.push(o); return o; }
    zoneStep(z, dt) {
      z.t += dt;
      const spot = (k = 1) => { const a = this.rand() * 6.28, r = Math.sqrt(this.rand()) * z.r * k; return [z.x + Math.cos(a) * r, z.y + Math.sin(a) * r / TILT]; }, by = { tower: z.tower, hero: z.hero };
      if (z.kind === 'cloud') { while (z.n < z.count && z.t > .5 + z.n * .36) { z.n++; const c = this.near(z.x, z.y, z.r); let [x, y] = spot(); if (c.length) { const f = c[Math.floor(this.rand() * c.length)]; x = f.x; y = f.y; for (const g of this.near(x, y, 42)) { this.hurt(g, g === f ? z.dmg : z.dmg * .5, 'magic', { ...by, show: g === f }); this.slow(g, 'wet', .4, 2); } } this.emit('strike', { x, y }); } return; }
      if (z.kind === 'storm') { this.stormStep(z); return; }
      if (z.kind === 'meteors') { while (z.n < z.count + (z.last ? 1 : 0) && z.t > z.n * .2 + (z.n === z.count ? .5 : 0)) { const big = z.n++ === z.count ? 1 : 0; const c = this.near(z.x, z.y, z.r); let [x, y] = spot(.8); if (c.length && z.n % 3) { const q = this.lead(c[Math.floor(this.rand() * c.length)], .5); x = q.x; y = q.y; } this.shots.push({ kind: 'meteor', sx: x - 150, sy: y, sz: 430, tx: x, ty: y, tz: 0, x: x - 150, y, z: 430, t: 0, T: .5, arc: 0, splash: big ? 96 : z.splash, air: true, dmg: z.dmg * (big ? z.last : 1), type: 'true', show: 1, big, stun: z.stun, fire: { dps: z.burn, T: z.burnT }, wob: 0 }); } return; }
      if (z.kind === 'rain') { while (z.n < z.count && z.t > z.n * z.every) { z.n++; const [x, y] = spot(); this.shots.push({ kind: 'rain', sx: x - 60, sy: y, sz: 330, tx: x, ty: y, tz: 0, x: x - 60, y, z: 330, t: 0, T: .34, arc: 0, splash: 30, air: true, dmg: z.dmg, type: 'phys', ...by, quiet: 1, wob: 0 }); } return; }
      if (z.evil) { for (const u of this.units) if (!u.dead && u.singed !== this.time && gdist(u.x, u.y, z.x, z.y) < z.r) { u.singed = this.time; this.wound(u, z.dps * dt, null, true); } return; } // the enemy's fire
      for (const f of this.near(z.x, z.y, z.r, f => !f.fly)) { if (z.kind === 'fire') f.scorch = .5; if (z.slow) this.slow(f, z.kind, z.slow, .2); if (z.dps) this.hurt(f, z.dps * dt, 'true', { tick: 1, tower: z.tower, hero: z.hero }); }
      if (z.heal) for (const u of this.units) if (!u.dead && u.soaked !== this.time && gdist(u.x, u.y, z.x, z.y) < z.r) { u.soaked = this.time; this.heal(u, z.heal * dt); } // two puddles do not heal twice
    }
  }
  LS.Battle = Battle;
})();
