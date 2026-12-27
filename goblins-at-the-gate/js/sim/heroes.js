/* Twelve heroes, twelve ways to fight. hit() lands a blow, step() is the habit, cast() is the button:
   it looks for a target at once and returns what happens a moment later, when the arm comes down. */
(function () {
  'use strict';
  const { gdist } = LS.util;
  const d = (b, u) => b.roll(u.dmg);
  const spark = (b, u, f, kind = 'steel') => b.emit('hit', { x: (u.x + f.x) / 2, y: f.y - Math.min(24, f.h * .5), kind });
  const melee = (b, u, f, k = 1, kind = 'phys') => { b.hurt(f, d(b, u) * k, kind, { hero: 1 }); spark(b, u, f); if (f.D.reflect && f.hen <= 0) b.wound(u, u.dmg[0] * f.D.reflect, null); };
  const friends = (b, u, r, fn) => { for (const q of b.units) if (!q.dead && gdist(q.x, q.y, u.x, u.y) < r) fn(q); };
  const from = u => ({ x: u.x + u.face * 14, y: u.y, hero: true });
  /* Turned into a hen: harmless, on foot, and no longer in the middle of anything */
  const hen = (b, f) => { const road = b.roads[f.road], k = f.path.len; f.hen = 7; f.sp = null; f.atk = -1; f.dash = 1; f.charging = false; f.free = false; if (f.path !== road) { f.d = Math.min(road.len - 6, f.d / k * road.len); f.path = road; } f.fly = false; b.place(f); b.emit('poof', { x: f.x, y: f.y, hen: 1 }); };

  const H = {
    maren: {
      hit(b, u, f) { melee(b, u, f); if (++u.hits % 4 === 0 && !f.dead) { b.stun(f, 1.4); b.emit('bash', { x: f.x, y: f.y }); } },
      cast(b, u) { return () => { friends(b, u, 120, q => { q.hold = 6; }); b.heal(u, u.max * .25); b.emit('aura', { unit: u, r: 120, kind: 'hold' }); }; }
    },
    wren: {
      hit(b, u, f, far) { if (far) b.shoot(from(u), { kind: 'arrow', foe: f, z: 27, dmg: d(b, u), type: 'phys', slow: .25 }); else { melee(b, u, f, .8); b.slow(f, 'shot', .25, 1.6); } },
      cast(b, u) { const f = b.crowd(u.x, u.y, 290, 60); return f && (() => { const q = b.lead(f, .6); b.zone({ kind: 'rain', x: q.x, y: q.y, r: 62, T: 2, n: 0, count: 18, every: .1, dmg: 15 * u.k, hero: 1 }); }); }
    },
    barley: {
      hit(b, u, f) { melee(b, u, f); },
      cast(b, u) { return () => { friends(b, u, 135, q => { b.heal(q, q.max * .5); b.emit('mend', { x: q.x, y: q.y }); }); b.zone({ kind: 'ale', x: u.x, y: u.y, r: 88, T: 6.5, slow: .45, dps: 0 }); b.emit('splat', { x: u.x, y: u.y, kind: 'ale' }); }; },
      step(b, u, dt) { friends(b, u, 115, q => b.heal(q, (4 + u.lv) * dt)); }
    },
    ottoline: {
      hit(b, u, f, far) { u.hits++; if (u.hits % 5 === 0) { for (const g of b.near(u.x + u.face * 62, u.y, 74)) b.hurt(g, d(b, u) * 1.7, 'blast', { hero: 1 }); b.emit('cone', { x: u.x, y: u.y, face: u.face }); } else if (far) b.shoot(from(u), { kind: 'slug', foe: f, z: 24, dmg: d(b, u), type: 'blast', splash: 26, air: true }); else melee(b, u, f, .9, 'blast'); },
      cast(b, u) { const f = b.crowd(u.x, u.y, 250, 66, false); return f && (() => b.lob(u, { kind: 'keg', dmg: 125 * u.k, type: 'blast', splash: 76, stun: 1 }, f, 0)); }
    },
    isolde: {
      hit(b, u, f, far) { if (far) b.shoot(from(u), { kind: 'flame', foe: f, z: 42, dmg: d(b, u), type: 'magic', burn: 6 * u.k }); else { melee(b, u, f, .7, 'magic'); f.burn = { dps: 6 * u.k, t: 3, hero: 1 }; } },
      cast(b, u) { return b.near(u.x, u.y, 340).length > 0 && (() => { const c = b.near(u.x, u.y, 360); for (let i = 0; i < 6 && c.length; i++) b.shoot(from(u), { kind: 'wisp', foe: c[i % c.length], z: 46, dmg: 42 * u.k, type: 'magic', burn: 8 * u.k, arc: 30 + i * 13, slowT: .25 + i * .07, side: i % 2 ? 1 : -1 }); }); }
    },
    goran: {
      hit(b, u, f) { u.hits++; if (u.hits % 3 === 0) { for (const g of b.near(f.x, f.y, 58, q => !q.fly)) { b.hurt(g, d(b, u) * 1.3, 'phys', { hero: 1 }); b.stun(g, .8); } b.emit('stomp', { x: f.x, y: f.y, r: 58, small: 1 }); } else melee(b, u, f); },
      cast(b, u) { const c = () => b.plots.map(p => p.tower).filter(t => t && gdist(t.x, t.y, u.x, u.y) < 255); return c().length > 0 && (() => { for (const t of c()) { t.hasteT = 8; t.hasteK = .55; if (t.stop > 0) t.stop = 0; for (const q of t.units) q.fury = 8; } b.emit('aura', { unit: u, r: 255, kind: 'forge' }); }); }
    },
    pip: {
      hit(b, u, f) { melee(b, u, f, f.hp < f.max * .45 ? 2 : 1); },
      cast(b, u) { return b.near(u.x, u.y, 135).length > 0 && (() => { for (const f of b.near(u.x, u.y, 150)) { f.back = f.boss ? .7 : 1.9; b.free(f); b.hurt(f, 22 * u.k, 'true', { hero: 1 }); } b.emit('shriek', { x: u.x, y: u.y, r: 135 }); }); }
    },
    vesna: {
      hit(b, u, f, far) { const k = f.fly ? 1.7 : 1; if (far) b.shoot(from(u), { kind: 'arrow', foe: f, z: 28, dmg: d(b, u) * k, type: 'phys', pierce: .25 }); else melee(b, u, f, .8); },
      cast(b, u) {
        const best = () => { let t = null; for (const f of b.foes) if (!f.dead && !f.hidden && !(f.rising > 0) && f.d > 20 && (!t || f.hp > t.hp)) t = f; return t; };
        return best() && (() => { const t = best(); if (!t) return; b.shots.push({ kind: 'falcon', sx: t.x - 210, sy: t.y - 20, sz: 330, foe: t, tx: t.x, ty: t.y, tz: 20, x: t.x - 210, y: t.y - 20, z: 330, t: 0, T: .75, arc: 0, dmg: 270 * u.k, type: 'true', hero: 1, show: 1, stun: 1, wob: 0 }); });
      }
    },
    granny: {
      hit(b, u, f, far) { if (far) b.shoot(from(u), { kind: 'brew', foe: f, z: 32, dmg: d(b, u), type: 'magic', poison: 9 * u.k }); else { melee(b, u, f, .7, 'magic'); f.poison = { dps: 9 * u.k, t: 4, hero: 1 }; } },
      cast(b, u) {
        const pick = () => [b.near(u.x, u.y, 200, f => !f.boss && f.hen <= 0).sort((p, q) => q.hp - p.hp).slice(0, 4), b.near(u.x, u.y, 200, f => f.boss)[0]], [c, boss] = pick();
        return (c.length > 0 || !!boss) && (() => { const [c, boss] = pick(); for (const f of c) hen(b, f); if (boss) b.slow(boss, 'hex', .6, 5); });
      }
    },
    piper: {
      hit(b, u, f, far) { const z = b.rand() < .2 ? 2 : 0; if (far) b.shoot(from(u), { kind: 'note', foe: f, z: 34, dmg: d(b, u), type: 'magic', sleep: z }); else { melee(b, u, f, .8, 'magic'); if (z && !f.boss) f.sleep = z; } },
      cast(b, u) { return b.near(u.x, u.y, 215).length > 0 && (() => { for (const f of b.near(u.x, u.y, 225)) { f.back = f.boss ? 1.1 : 3.5; b.free(f); f.sleep = 0; } b.emit('tune', { x: u.x, y: u.y, r: 215 }); }); }
    },
    bruna: {
      hit(b, u, f) { const c = b.near(u.x + u.face * 20, u.y, 54, q => !q.fly).slice(0, 3); if (!c.includes(f)) c.push(f); for (const g of c) b.hurt(g, d(b, u), 'phys', { hero: 1 }); b.emit('sweep', { x: u.x, y: u.y, r: 50, face: u.face }); if (f.D.reflect && f.hen <= 0) b.wound(u, u.dmg[0] * f.D.reflect, null); },
      cast(b, u) { return () => { u.fury = 6; for (const f of b.near(u.x, u.y, 140)) b.stun(f, 2); b.emit('roar', { x: u.x, y: u.y, r: 140 }); }; },
      step(b, u, dt) { b.heal(u, u.max * .014 * dt); }
    },
    tock: {
      hit(b, u, f) { melee(b, u, f); },
      cast(b, u) { return b.foes.length > 0 && (() => { b.clock = b.clockT = 4; for (const f of b.foes) f.atk = -1; b.emit('clock', { unit: u }); }); }
    }
  };
  LS.heroMind = {
    step(b, u, dt) { if (u.ab > 0) u.ab = Math.max(0, u.ab - dt); if (u.go && (u.goT -= dt) <= 0) { const go = u.go; u.go = null; go(); } const h = H[u.id0]; if (h.step) h.step(b, u, dt); },
    hit(b, u, f, far) { H[u.id0].hit(b, u, f, far); },
    cast(b, u) { return H[u.id0].cast(b, u); }
  };
})();
