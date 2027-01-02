/* Fifteen heroes, fifteen ways to fight. hit() lands a blow, step() is the habit, cast() is the button and own() the move
   that goes off by itself once it is learned. cast() and own() look for a target at once and return what happens a moment
   later, when the arm comes down. u.sk.ability, .habit and .own hold the numbers of the skills at the rank this hero has. */
(function () {
  'use strict';
  const { gdist, clamp } = LS.util;
  const d = (b, u) => b.roll(u.dmg) * (u.cheerT > 0 ? 1 + u.cheer : 1), ground = f => !f.fly;
  const spark = (b, u, f, kind = 'steel') => b.emit('hit', { x: (u.x + f.x) / 2, y: f.y - Math.min(24, f.h * .5), kind, foe: f, from: u.x });
  const thorns = (b, u, f) => { if (f.D.reflect && f.hen <= 0) b.wound(u, u.dmg[0] * f.D.reflect, null); };
  const melee = (b, u, f, k = 1, kind = 'phys') => { b.hurt(f, d(b, u) * k, kind, { hero: 1 }); spark(b, u, f); thorns(b, u, f); };
  const friends = (b, u, r, fn) => { for (const q of b.units) if (!q.dead && gdist(q.x, q.y, u.x, u.y) < r) fn(q); };
  const from = u => ({ x: u.x + u.face * 14, y: u.y, hero: true });
  const look = (u, f) => { u.face = f.x >= u.x ? 1 : -1; };
  /* Jump: the unit flies in a bow to a spot, or onto an enemy that keeps walking */
  const leap = (u, o) => { u.leap = { x0: u.x, y0: u.y, t: 0, T: .5, h: 60, ...o }; };
  /* Turned into a hen: harmless, on foot, and no longer in the middle of anything */
  const hen = (b, f, t) => { const road = b.roads[f.road], k = f.path.len; f.hen = t; f.sp = null; f.atk = -1; f.dash = 1; f.charging = false; f.free = false; if (f.path !== road) { f.d = Math.min(road.len - 6, f.d / k * road.len); f.path = road; } f.fly = false; b.place(f); b.emit('poof', { x: f.x, y: f.y, hen: 1 }); };

  const H = {
    maren: {
      hit(b, u, f) { const v = u.sk.habit; melee(b, u, f); if (++u.hits % v.n === 0 && !f.dead) { b.stun(f, v.stun); b.emit('bash', { x: f.x, y: f.y }); } },
      cast(b, u, v) { return () => { friends(b, u, 120, q => { q.hold = v.t; }); b.heal(u, u.max * v.heal); b.emit('aura', { unit: u, r: 120, kind: 'hold' }); }; },
      own(b, u, v) { const pick = () => b.near(u.x, u.y, 190)[0], f = pick(); if (!f) return false; look(u, f); return () => { const f = pick(); if (f) b.shoot(from(u), { kind: 'shield', foe: f, z: 26, dmg: v.dmg * u.k, type: 'phys', stun: .35, hops: v.n - 1, met: [f], home: u, look: u.look }); }; }
    },
    wren: {
      hit(b, u, f, far) { const slow = u.sk.habit.slow; if (far) b.shoot(from(u), { kind: 'arrow', foe: f, z: 27, dmg: d(b, u), type: 'phys', slow }); else { melee(b, u, f, .8); b.slow(f, 'shot', slow, 1.6); } },
      cast(b, u, v) { const f = b.crowd(u.x, u.y, 290, 60); return f && (() => { const q = b.lead(f, .6); b.zone({ kind: 'rain', x: q.x, y: q.y, r: 62, T: v.n * .1 + .3, n: 0, count: v.n, every: .1, dmg: v.dmg * u.k, hero: 1 }); }); },
      own(b, u, v) { const c = () => b.near(u.x, u.y, u.range + 25); if (!c().length) return false; look(u, c()[0]); return () => { const q = c(); if (q.length) for (let i = 0; i < v.n; i++) b.shoot(from(u), { kind: 'arrow', foe: q[i % q.length], z: 27, dmg: d(b, u) * v.k, type: 'phys', slow: u.sk.habit.slow, slowT: i * .02 }); }; }
    },
    barley: {
      hit(b, u, f) { melee(b, u, f); },
      cast(b, u, v) { return () => { friends(b, u, 135, q => { b.heal(q, q.max * v.heal); b.emit('mend', { x: q.x, y: q.y }); }); b.zone({ kind: 'ale', x: u.x, y: u.y, r: 88, T: 6.5, slow: v.slow, dps: 0 }); b.emit('splat', { x: u.x, y: u.y, kind: 'ale' }); }; },
      own(b, u, v) { const c = () => b.near(u.x, u.y, 70, ground); if (!c().length) return false; look(u, c()[0]); return () => { for (const f of c()) { b.slow(f, 'foam', v.slow, 2.6); b.hurt(f, v.dmg * u.k, 'blast', { hero: 1 }); } b.emit('stomp', { x: u.x + u.face * 20, y: u.y, r: 70, small: 1, kind: 'ale' }); }; },
      step(b, u, dt) { friends(b, u, 115, q => b.heal(q, u.sk.habit.heal * u.k * dt)); }
    },
    ottoline: {
      hit(b, u, f, far) { const v = u.sk.habit; u.hits++; if (u.hits % v.n === 0) { for (const g of b.near(u.x + u.face * 62, u.y, 74)) b.hurt(g, d(b, u) * v.k, 'blast', { hero: 1 }); b.emit('cone', { x: u.x, y: u.y, face: u.face }); } else if (far) b.shoot(from(u), { kind: 'slug', foe: f, z: 24, dmg: d(b, u), type: 'blast', splash: 26, air: true }); else melee(b, u, f, .9, 'blast'); },
      cast(b, u, v) { const f = b.crowd(u.x, u.y, 250, 66, false); return f && (() => b.lob(u, { kind: 'keg', dmg: v.dmg * u.k, type: 'blast', splash: 76, stun: v.stun }, f, 0)); },
      own(b, u, v) { const pick = () => b.crowd(u.x, u.y, 180, 50, false), f = pick(); if (!f) return false; look(u, f); return () => { const f = pick(); if (f) b.lob(u, { kind: 'potato', dmg: v.dmg * u.k, type: 'blast', splash: 42, hops: v.n - 1 }, f, 0); }; }
    },
    isolde: {
      hit(b, u, f, far) { const burn = u.sk.habit.dps * u.k; if (far) b.shoot(from(u), { kind: 'flame', foe: f, z: 42, dmg: d(b, u), type: 'magic', burn }); else { melee(b, u, f, .7, 'magic'); b.ignite(f, { dps: burn, t: 3, hero: 1 }); } },
      cast(b, u, v) { return b.near(u.x, u.y, 340).length > 0 && (() => { const c = b.near(u.x, u.y, 360); for (let i = 0; i < v.n && c.length; i++) b.shoot(from(u), { kind: 'wisp', foe: c[i % c.length], z: 46, dmg: v.dmg * u.k, type: 'magic', burn: u.sk.habit.dps * 1.3 * u.k, arc: 30 + (i % 6) * 13, slowT: .25 + i * .06, side: i % 2 ? 1 : -1 }); }); },
      own(b, u, v) { const c = r => b.near(u.x, u.y, r); if (!c(84).length) return false; look(u, c(84)[0]); return () => { for (const f of c(98)) { b.ignite(f, { dps: u.sk.habit.dps * u.k, t: 3, hero: 1 }); b.hurt(f, v.dmg * u.k, 'magic', { hero: 1 }); } b.emit('blaze', { x: u.x, y: u.y, r: 98 }); }; }
    },
    goran: {
      hit(b, u, f) { const v = u.sk.habit; u.hits++; if (u.hits % 3 === 0) { for (const g of b.near(f.x, f.y, 58, ground)) { b.hurt(g, d(b, u) * v.k, 'phys', { hero: 1 }); b.stun(g, v.stun); } b.emit('stomp', { x: f.x, y: f.y, r: 58, small: 1 }); } else melee(b, u, f); },
      cast(b, u, v) { const c = () => b.plots.map(p => p.tower).filter(t => t && gdist(t.x, t.y, u.x, u.y) < 255); return c().length > 0 && (() => { for (const t of c()) { t.hasteT = v.t; t.hasteK = v.k; if (t.stop > 0) t.stop = 0; for (const q of t.units) q.fury = v.t; } b.emit('aura', { unit: u, r: 255, kind: 'forge' }); }); },
      own(b, u, v) {
        const L = 170, along = a => { const cx = Math.cos(a), cy = Math.sin(a); return b.near(u.x + cx * L / 2, u.y + cy * L / 2, L, ground).filter(g => { const px = g.x - u.x, py = g.y - u.y, on = px * cx + py * cy; return on > -14 && on < L && Math.abs(py * cx - px * cy) < 34; }); };
        let way = 0, most = 0, foe = null; for (const f of b.near(u.x, u.y, 150, ground).slice(0, 9)) { const a = Math.atan2(f.y - u.y, f.x - u.x) || 0, n = along(a).length; if (n > most) { most = n; way = a; foe = f; } } if (!foe) return false; look(u, foe);   // where the road is fullest
        return () => { const cx = Math.cos(way), cy = Math.sin(way); for (const g of along(way)) { b.stun(g, .5); b.hurt(g, v.dmg * u.k, 'blast', { hero: 1 }); } b.emit('crack', { x: u.x + cx * 20, y: u.y + cy * 20, x2: u.x + cx * L, y2: u.y + cy * L }); };
      }
    },
    pip: {
      hit(b, u, f) { melee(b, u, f, f.hp < f.max * .45 ? u.sk.habit.k : 1); },
      cast(b, u, v) { return b.near(u.x, u.y, 135).length > 0 && (() => { for (const f of b.near(u.x, u.y, 150)) { f.back = f.boss ? v.t * .35 : v.t; b.free(f); b.hurt(f, v.dmg * u.k, 'true', { hero: 1 }); } b.emit('shriek', { x: u.x, y: u.y, r: 135 }); }); },
      own(b, u, v) { const pick = () => { const c = b.near(u.x, u.y, 170), air = c.filter(f => f.fly); return (air.length ? air : c).sort((p, q) => p.hp - q.hp)[0]; }, f = pick(); if (!f) return false; look(u, f); return () => { const f = pick(); if (f) leap(u, { foe: f, h: f.fly ? 74 : 50, land() { b.stun(f, .8); b.hurt(f, d(b, u) * v.k * (f.hp < f.max * .45 ? u.sk.habit.k : 1), 'phys', { hero: 1, show: 1 }); b.emit('pounce', { x: f.x, y: f.y - (f.fly ? LS.SKY : 0), kind: 'griffin' }); } }); }; }
    },
    vesna: {
      hit(b, u, f, far) { const k = f.fly ? u.sk.habit.k : 1; if (far) b.shoot(from(u), { kind: 'arrow', foe: f, z: 28, dmg: d(b, u) * k, type: 'phys', pierce: .25 }); else melee(b, u, f, .8 * k); },
      cast(b, u, v) {
        const best = () => { let t = null; for (const f of b.foes) if (!f.dead && !f.hidden && !(f.rising > 0) && f.d > 20 && (!t || f.hp > t.hp)) t = f; return t; };
        return best() && (() => { const t = best(); if (!t) return; b.shots.push({ kind: 'falcon', sx: t.x - 210, sy: t.y - 20, sz: 330, foe: t, tx: t.x, ty: t.y, tz: 20, x: t.x - 210, y: t.y - 20, z: 330, t: 0, T: .75, arc: 0, dmg: v.dmg * u.k, type: 'true', hero: 1, show: 1, stun: 1, wob: 0 }); });
      },
      own(b, u, v) { const pick = () => b.crowd(u.x, u.y, u.range, 46), f = pick(); if (!f) return false; look(u, f); return () => { const f = pick(); if (f) b.shoot(from(u), { kind: 'frost', foe: f, z: 30, dmg: v.dmg * u.k, type: 'magic', chill: v.t }); }; }
    },
    granny: {
      hit(b, u, f, far) { const poison = u.sk.habit.dps * u.k; if (far) b.shoot(from(u), { kind: 'brew', foe: f, z: 32, dmg: d(b, u), type: 'magic', poison }); else { melee(b, u, f, .7, 'magic'); b.venom(f, { dps: poison, t: 4, hero: 1 }); } },
      cast(b, u, v) {
        const pick = () => [b.near(u.x, u.y, 200, f => !f.boss && f.hen <= 0).sort((p, q) => q.hp - p.hp).slice(0, v.n), b.near(u.x, u.y, 200, f => f.boss)[0]], [c, boss] = pick();
        return (c.length > 0 || !!boss) && (() => { const [c, boss] = pick(); for (const f of c) hen(b, f, v.t); if (boss) b.slow(boss, 'hex', .6, 5); });
      },
      own(b, u, v) { const pick = () => b.crowd(u.x, u.y, 190, 60, false), f = pick(); if (!f) return false; look(u, f); return () => { const f = pick(); if (!f) return; const q = b.lead(f, .5); b.zone({ kind: 'bramble', x: q.x, y: q.y, r: 60, T: 5.5, slow: .5, dps: v.dps * u.k, hero: 1 }); b.emit('sprout', { x: q.x, y: q.y, r: 60 }); }; }
    },
    piper: {
      hit(b, u, f, far) { const v = u.sk.habit, z = b.rand() < v.p ? v.t : 0; if (far) b.shoot(from(u), { kind: 'note', foe: f, z: 34, dmg: d(b, u), type: 'magic', sleep: z }); else { melee(b, u, f, .8, 'magic'); if (z && !f.boss) f.sleep = z; } },
      cast(b, u, v) { return b.near(u.x, u.y, 215).length > 0 && (() => { for (const f of b.near(u.x, u.y, 225)) { f.back = f.boss ? v.t * .32 : v.t; b.free(f); f.sleep = 0; } b.emit('tune', { x: u.x, y: u.y, r: 215 }); }); },
      own(b, u, v) { const c = () => b.near(u.x, u.y, 230, ground); if (!c().length) return false; look(u, c()[0]); return () => { const q = c(); if (q.length) for (let i = 0; i < v.n; i++) b.shoot({ x: u.x - u.face * (12 + (i * 17) % 40), y: u.y + [-15, 5, 21, -5, 13, -22, 27][i % 7], hero: true }, { kind: 'rat', foe: q[i % q.length], z: 2, ox: 0, low: 1, dmg: v.dmg * u.k, type: 'phys', slowT: i * .16 }); }; }
    },
    bruna: {
      hit(b, u, f) { const c = b.near(u.x + u.face * 20, u.y, 54, ground).slice(0, u.sk.habit.n); if (!c.includes(f)) c.push(f); for (const g of c) b.hurt(g, d(b, u), 'phys', { hero: 1 }); b.emit('sweep', { x: u.x, y: u.y, r: 50, face: u.face }); thorns(b, u, f); },
      cast(b, u, v) { return () => { u.fury = v.t; for (const f of b.near(u.x, u.y, 140)) b.stun(f, v.stun); b.emit('roar', { x: u.x, y: u.y, r: 140 }); }; },
      own(b, u, v) { const pick = () => b.crowd(u.x, u.y, 165, 60, false), f = pick(); if (!f) return false; look(u, f); return () => { const f = pick(); if (f) leap(u, { foe: f, h: 84, T: .55, land() { for (const g of b.near(u.x, u.y, 66, ground)) { b.stun(g, .8); b.hurt(g, v.dmg * u.k, 'blast', { hero: 1 }); } b.emit('stomp', { x: u.x, y: u.y, r: 66 }); } }); }; },
      step(b, u, dt) { b.heal(u, u.max * u.sk.habit.heal * dt); }
    },
    tock: {
      hit(b, u, f) { melee(b, u, f); },
      cast(b, u, v) { return b.foes.length > 0 && (() => { b.clock = b.clockT = v.t; for (const f of b.foes) f.atk = -1; b.emit('clock', { unit: u }); }); },
      own(b, u, v) { const c = () => b.near(u.x, u.y, 68, ground); if (!c().length) return false; look(u, c()[0]); return () => { for (const f of c()) b.hurt(f, v.dmg * u.k, 'phys', { hero: 1 }); b.emit('spin', { unit: u }); }; }
    },
    cinder: {
      hit(b, u, f) { const v = u.sk.habit; b.shoot(from(u), { kind: 'spit', foe: f, z: LS.SKY + 12, dmg: d(b, u), type: 'magic', warm: v.r, share: v.k }); },
      cast(b, u, v) { const f = b.crowd(u.x, u.y, 250, 66); return f && (() => { const g = b.crowd(u.x, u.y, 260, 66) || f; b.shoot(from(u), { kind: 'fireball', foe: g, z: LS.SKY + 12, dmg: v.dmg * u.k, type: 'magic', splash: 68, air: true, big: 1, slowT: .12, fire: { dps: v.dps * u.k, T: 4.5, slow: 0 } }); }); },
      own(b, u, v) { const pick = () => b.crowd(u.x, u.y, 175, 52), f = pick(); if (!f) return false; look(u, f); return () => { const f = pick(); if (f) b.shoot(from(u), { kind: 'fireball', foe: f, z: LS.SKY + 12, dmg: v.dmg * u.k, type: 'magic', splash: 54, air: true }); }; }
    },
    sable: {
      hit(b, u, f) { const first = !f.nicked && f.hp > f.max * .985; f.nicked = true; melee(b, u, f, first ? u.sk.habit.k : 1); if (first) b.emit('cut', { x: f.x, y: f.y - f.h * .5 }); },
      cast(b, u, v) { return b.near(u.x, u.y, 210).length > 0 && (() => { b.release(u); u.dark = v.n * .13 + .1; u.cast = 0; u.cuts = { n: v.n, t: 0, dmg: v.dmg * u.k, met: new Set() }; b.emit('poof', { x: u.x, y: u.y, dark: 1 }); }); },
      own(b, u, v) { const c = () => b.near(u.x, u.y, 180); if (!c().length) return false; look(u, c()[0]); return () => { const q = c(); if (q.length) for (let i = 0; i < v.n; i++) b.shoot(from(u), { kind: 'knife', foe: q[i % q.length], z: 26, dmg: v.dmg * u.k, type: 'phys', pierce: .3, slowT: i * .035 }); }; },
      step(b, u, dt) {
        const q = u.cuts; if (!q) return; q.t -= dt; if (q.t > 0) return; if (q.n-- <= 0) { u.cuts = null; u.dark = 0; b.emit('poof', { x: u.x, y: u.y, dark: 1 }); return; } q.t = .13;
        const c = b.near(u.x, u.y, 220), f = c.find(g => !q.met.has(g)) || c[Math.floor(b.rand() * Math.min(c.length, 5))]; if (!f) return; q.met.add(f); if (q.met.size >= c.length) q.met.clear(); b.emit('slash', { unit: u, x: f.x, y: f.y - f.h * .5 - (f.fly ? LS.SKY : 0), n: q.n }); b.hurt(f, q.dmg, 'true', { hero: 1 });
      }
    },
    alder: {
      hit(b, u, f) { melee(b, u, f); b.emit('stomp', { x: f.x, y: f.y, r: 34, small: 1, soft: 1 }); },
      cast(b, u, v) { const c = () => b.near(u.x, u.y, 170, ground); return c().length > 0 && (() => { const list = c(); for (const f of list) { b.stun(f, v.t); f.roots = Math.max(f.roots || 0, f.boss ? v.t * .4 : v.t); b.hurt(f, v.dmg * u.k, 'true', { hero: 1 }); } b.emit('roots', { x: u.x, y: u.y, r: 170, list }); }); },
      own(b, u, v) { if (!b.near(u.x, u.y, 260, ground).length) return false; return () => { for (let i = 0; i < v.n; i++) { const p = b.closest(u.x + [30, -30, 4, 54][i], u.y + [10, 8, 24, -6][i]); b.sapling(p.x + [4, -4, 0, 6][i], p.y + [6, -8, 12, -14][i], u.k); } }; },
      step(b, u, dt) { b.heal(u, u.max * u.sk.habit.heal * dt); u.reflect = u.sk.habit.back + (u.tal.thorns || 0); }
    }
  };
  /* Leaders make soldiers hit harder, friends of towers make towers work faster, as long as they stay close */
  const about = (b, u, dt) => { if ((u.mindT = (u.mindT || 0) - dt) > 0) return; u.mindT = .4; if (u.tal.mentor) friends(b, u, 130, q => { if (q !== u) { q.cheer = Math.max(q.cheerT > 0 ? q.cheer : 0, u.tal.mentor); q.cheerT = Math.max(q.cheerT || 0, .7); } }); if (u.tal.mason) for (const p of b.plots) if (p.tower && gdist(p.x, p.y, u.x, u.y) < 190) { p.tower.pal = u.tal.mason; p.tower.palT = b.time + .7; } };
  const OWN = .8, HIT = .37;                                     // how long an own move takes, and when it strikes
  LS.heroMind = {
    /* The numbers this hero fights with: every skill at the rank it has */
    learn(u, tal) { u.tal = LS.talentFx(u.id0, tal, u.lv); u.reflect = u.tal.thorns || 0; u.sk = {}; for (const p of ['ability', 'habit', 'own']) u.sk[p] = LS.skill(u.id0, p, u.up[LS.skillParts.indexOf(p)]); },
    step(b, u, dt) {
      if (u.ab > 0) u.ab = Math.max(0, u.ab - dt); if (u.go && (u.goT -= dt) <= 0) { const go = u.go; u.go = null; go(); } const h = H[u.id0]; if (h.step) h.step(b, u, dt); if (u.tal.mentor || u.tal.mason) about(b, u, dt);
      if (u.ownGo && (u.ownAt -= dt) <= 0) { const go = u.ownGo; u.ownGo = null; go(); } if (!u.up[2]) return; if (u.ownT > 0) { u.ownT -= dt; return; }
      if (u.route || u.out || u.stun > 0 || u.cast > 0 || u.leap || u.dark > 0 || u.atk >= 0 || u.go) return; const go = h.own(b, u, u.sk.own); if (!go) { u.ownT = .25; return; }
      u.ownT = u.sk.own.every * (b.time < 3 ? .5 : 1) * (1 - (u.tal.own || 0)); u.own = OWN; u.ownGo = go; u.ownAt = HIT; b.emit('own', { unit: u });
    },
    /* On the way through the air. Returns true while the jump lasts. */
    fly(b, u, dt) {
      const q = u.leap; if (!q) return false; q.t += dt; const f = q.foe; if (f && !f.dead) { q.x1 = clamp(f.x + (u.x > f.x ? 1 : -1) * Math.min(26, f.wide), 8, 1272); q.y1 = f.y + 1; } if (q.x1 === undefined) { q.x1 = u.x; q.y1 = u.y; }
      const p = Math.min(1, q.t / q.T); u.x = q.x0 + (q.x1 - q.x0) * p; u.y = q.y0 + (q.y1 - q.y0) * p; u.z = q.h * 4 * p * (1 - p); if (p >= 1) { u.leap = null; u.z = 0; u.own = 0; if (!f || !f.dead) q.land(); if (u.then) { const [x, y] = u.then; u.then = null; b.moveHero(x, y, true); } } return true;
    },
    hit(b, u, f, far) { H[u.id0].hit(b, u, f, far); },
    cast(b, u) { return H[u.id0].cast(b, u, u.sk.ability); }
  };
})();
