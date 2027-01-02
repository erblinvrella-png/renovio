/* What the powers do. The player holds three of them; b.power(id, x, y) uses one. Numbers and texts are in data/powers.js. */
(function () {
  'use strict';
  const { clamp, gdist } = LS.util, B = LS.Battle.prototype, SKY = LS.SKY;
  const own = { kind: 'power', show: 1 }, standing = (b, r, x, y) => b.foes.filter(f => !f.dead && !f.hidden && !(f.rising > 0) && f.d > 8 && (x === undefined || gdist(x, y, f.x, f.y) < r));

  /* What makes a power strong, whichever it is: what it hurts, heals, holds and pushes, and for how long */
  const FORCE = ['dmg', 'burn', 'hp', 'fall', 'hail', 'heal', 'push', 't', 'k'];
  /* Which powers came along. Without a choice: the three everybody knows, at level one. */
  B.arm = function (kit) {
    const G = this.boon, q = kit || Object.fromEntries(LS.powerFirst.map(id => [id, [1, 0, 0]])); this.powers = {};
    for (const id in q) { const v = LS.powerStats(id, q[id], this.might), max = v.cd * G.soon * G.star; if (G.force > 1) for (const k of FORCE) if (v[k]) v[k] = Array.isArray(v[k]) ? v[k].map(n => n * G.force) : v[k] * G.force; if (id === 'militia') v.men += G.militia; this.powers[id] = { id, lv: q[id][0], v, max, cd: Math.min(max, LS.powers[id].wait) }; } this.saved = 0;
  };
  /* Somewhere on the road: a little beside it is close enough */
  const road = (b, x, y, far = 70) => { const q = b.closest(x, y); if (q.dist > far) return null; return q.dist > 34 ? [q.x, q.y, q] : [x, y, q]; };

  const CAST = {
    militia(b, v, x, y) {
      const p = road(b, x, y); if (!p) return false; [x, y] = [clamp(p[0], 48, 1232), clamp(p[1], 44, 702)]; b.recruits(x, y, v.men, { as: { hp: v.hp, max: v.hp, dmg: v.dmg, armour: v.armour, life: v.life } });
      if (v.captain) b.recruits(x, y - 22, 1, { as: { art: 'captain', hp: v.hp * 2.2, max: v.hp * 2.2, dmg: v.dmg.map(d => d * 2), armour: v.armour + .1, life: v.life, sweep: 3, guard: 88 } }); b.emit('call', { x, y }); return true;
    },
    meteors(b, v, x, y) { b.zone({ kind: 'meteors', x, y, r: v.r, T: v.n * .2 + 1.8, n: 0, count: v.n, dmg: v.dmg, burn: v.burn, burnT: v.burnT, splash: v.splash, stun: v.stun || 0, last: v.last || 0 }); b.emit('call', { x, y, fire: 1 }); return true; },
    frost(b, v, x, y) {
      for (const f of standing(b, v.r, x, y)) { const t = f.boss ? v.t * .4 : v.t; b.freeze(f, v.t); if (v.frail) b.frail(f, v.frail, t + .2); if (v.slow) b.slow(f, 'thaw', v.slow, t + 5); if (v.burst) f.glass = { t: b.time + t + .1, k: v.burst }; }
      b.emit('winter', { x, y, r: v.r }); return true;
    },
    bolts(b, v) {
      const l = standing(b).sort((p, q) => q.hp - p.hp); if (!l.length) return false; b.zone({ kind: 'storm', x: 640, y: 360, r: 0, T: v.n * .16 + .5, n: 0, count: v.n, v, met: new Set() }); b.emit('storm', {}); return true;
    },
    dawn(b, v) {
      const us = b.units.filter(u => !u.wall && !u.gone), close = new Set(); if (!us.length) return false;
      for (const u of us) {
        if (u.dead) { if (v.rise && u.life === undefined) { u.wait = 0; } continue; } b.heal(u, u.max * v.heal); u.cheer = Math.max(u.cheerT > 0 ? u.cheer : 0, v.k); u.cheerT = Math.max(u.cheerT || 0, v.t); if (v.ward) { u.lit = b.time + v.t; u.ward = v.ward; } b.emit('mend', { x: u.x, y: u.y }); if (v.stun) for (const f of b.near(u.x, u.y, 84)) close.add(f);
      }
      for (const f of close) b.stun(f, v.stun); if (v.life && b.saved < 3 && b.lives < (b.full || 20)) { b.saved++; b.lives++; b.emit('hope', {}); } b.emit('daybreak', { t: v.t }); return true;
    },
    wall(b, v, x, y) {
      const p = road(b, x, y); if (!p) return false; const q = p[2], R = b.roads[q.road], put = d => { const at = R.at(clamp(d, 40, R.len - 30), 0); b.units.push({ id: 'W' + Math.floor(b.time * 60) + Math.round(d), kind: 'wall', wall: true, art: 'wall', x: at.x, y: at.y, home: [at.x, at.y], dx: at.dx, dy: at.dy, road: q.road, d, face: 1, hp: v.hp, max: v.hp, dmg: [0, 0], rate: 9, armour: v.armour, speed: 0, guard: 0, life: v.t, full: v.t, born: b.time, rise: .35, atk: -1, cd: 9, calm: 0, pace: 0, stun: 0, reflect: v.spikes || 0, fall: v.fall || 0 }); b.emit('wall', { x: at.x, y: at.y }); };
      put(q.d); if (v.two) put(q.d + 66); return true;
    },
    horn(b, v) {
      const l = b.plots.map(p => p.tower).filter(Boolean); if (!l.length && !v.fury) return false; for (const t of l) { t.hasteK = Math.max(t.hasteT > 0 ? t.hasteK : 0, v.k); t.hasteT = Math.max(t.hasteT, v.t); if (v.free) { t.stop = 0; t.proof = b.time + v.t; } if (v.brave) { t.loud = b.time + v.t; t.loudK = v.brave; } }
      if (v.fury) for (const u of b.units) if (!u.dead && !u.wall) u.fury = Math.max(u.fury || 0, v.t); b.emit('kingshorn', { t: v.t }); return true;
    },
    gale(b, v, x, y) {
      const l = v.all ? standing(b) : standing(b, v.r, x, y), k = v.all ? .5 : 1; if (!l.length && v.all) return false;
      for (const f of l) {
        const was = [f.x, f.y], n = v.push * k * (f.boss ? .33 : f.big ? .66 : 1); b.free(f); f.atk = -1; f.run = 0; f.d = Math.max(9, f.d - n); f.slip = null; b.place(f); f.slip = { x: was[0] - f.x, y: was[1] - f.y, k: 1, v: 2.6 }; b.place(f);
        if (v.down && f.fly) b.ground(f, v.down); if (v.slow) b.slow(f, 'gale', v.slow, 4); if (v.hail) b.hurt(f, v.hail, 'true', own);
      }
      b.emit('wind', { x: v.all ? 640 : x, y: v.all ? 360 : y, r: v.all ? 900 : v.r, hail: !!v.hail }); return true;
    }
  };
  /* Uses a power, if it is ready and there is something to do. A place only matters to those that aim. */
  B.power = function (id, x, y) { const p = this.powers[id]; if (!p || p.cd > 0 || this.state !== 'play' || !CAST[id](this, p.v, x, y)) return false; p.cd = p.max; this.stats.cast++; return true; };
  B.callMilitia = function (x, y) { return this.power('militia', x, y); };
  B.fireRain = function (x, y) { return this.power('meteors', x, y); };

  /* The storm picks the strongest who have not been struck yet, one after the other */
  B.stormStep = function (z) {
    while (z.n < z.count && z.t > .25 + z.n * .16) {
      const l = standing(this).sort((p, q) => q.hp - p.hp), f = l.find(g => !z.met.has(g)) || l[0], v = z.v, k = z.n === 0 && v.first ? v.first : 1; z.n++; if (!f) continue; z.met.add(f); const at = g => [g.x, g.y - g.h * .5 - (g.fly ? SKY : 0)]; this.emit('strike', { x: f.x, y: f.y, big: k > 1, z: f.fly ? SKY : 0 });
      if (v.stun) this.stun(f, v.stun); const more = v.leap ? this.near(f.x, f.y, 130, g => g !== f).slice(0, v.leap) : []; this.hurt(f, v.dmg * k, 'true', own); let from = at(f); for (const g of more) { this.emit('zap', { pts: [from, at(g)] }); this.hurt(g, v.dmg * .6, 'true', own); from = at(g); }
    }
  };
  /* A wall: everyone on foot who comes up to it stands in front of it. Whoever rolls, or jumps, does not ask. */
  B.wallStep = function (u, dt) {
    u.moving = false; if (u.hit > 0) u.hit -= dt; if (u.rise > 0) { u.rise -= dt; return; }
    for (const f of this.foes) { if (f.fly || f.dead || f.hidden || f.back > 0 || f.hen > 0 || f.road !== u.road && this.closest(f.x, f.y).dist > 60) continue; const way = (u.x - f.x) * f.dx + (u.y - f.y) * f.dy; if (way < -6 || gdist(f.x, f.y, u.x, u.y) > f.wide * f.scale + 30) continue; if (f.free) { this.hurtWall(u, u.max * .5); continue; } if (!f.blockers.includes(u)) f.blockers.push(u); }
  };
  B.hurtWall = function (u, n) { if (u.cut > this.time) return; u.cut = this.time + .8; this.wound(u, n, null); };
  /* The stones go down: because somebody broke them, or because their time is over */
  B.crumble = function (u) { this.emit('crumble', { unit: u, x: u.x, y: u.y, fall: !!u.fall }); if (u.fall) for (const f of this.near(u.x, u.y, 78, f => !f.fly)) { this.stun(f, .8); this.hurt(f, u.fall, 'blast', own); } };
  /* Dies frozen after a Killing Frost with "Shatter" */
  B.splinter = function (f) { const q = f.glass; if (!q || q.t < this.time || !(f.froze > 0)) return; f.glass = null; this.emit('shatter', { x: f.x, y: f.y, r: 78 }); for (const g of this.near(f.x, f.y, 78, g => g !== f)) this.hurt(g, Math.min(f.max * q.k, 90 * LS.powerMight(this.might)), 'true', own); };
})();
