/* What makes each enemy different. think() returns true while the enemy is busy standing still; onDeath() returns 'lives' when it is not over yet;
   rise() runs while it is getting up. Numbers that belong to one kind only (steal, regen, eats, rises, doze, dust, venom, fell) are in data/foes.js. */
(function () {
  'use strict';
  const { lerp, gdist, clamp } = LS.util, SKY = LS.SKY;
  /* A wind-up, then an effect: f.sp = {k, p} lets the picture follow along */
  const act = (f, dt, T, fn) => { f.sp.p += dt / T; if (f.sp.p >= .6 && !f.sp.did) { f.sp.did = true; fn(f.sp.k); } if (f.sp.p >= 1) f.sp = null; return true; };
  const begin = (f, k, wait) => { f.clk = wait; f.sp = { k, p: 0 }; f.atk = -1; return true; };
  const units = (b, x, y, r, fn) => { for (const u of b.units) if (!u.dead && !u.fly && !(u.dark > 0) && gdist(u.x, u.y, x, y) < r) fn(u); };
  const knock = (b, u, dmg, t) => { b.wound(u, dmg, null); if (!u.dead) { u.stun = Math.max(u.stun, t); u.fallen = t; } };
  const call = (b, f, type, n, gap = 14) => { if (b.foes.length > 70) return; for (let i = 0; i < n; i++) b.spawn(type, f.road, Math.max(16, f.d - 24 - i * gap)); };
  /* The nearest towers that still work, and shutting them for a while */
  const towers = (b, f, R, n) => b.plots.map(p => p.tower).filter(q => q && q.stop <= 0 && gdist(q.x, q.y, f.x, f.y) < R).sort((p, q) => gdist(p.x, p.y, f.x, f.y) - gdist(q.x, q.y, f.x, f.y)).slice(0, n);
  const hush = (b, f, R, n, t, by) => { for (const q of towers(b, f, R, n)) b.shut(q, t, by); };
  const busy = f => { const u = f.blockers[0]; return u && Math.hypot(u.x - f.x, u.y - f.y) < f.wide + 24; };
  /* Everything that slowed, burned or poisoned it is gone */
  const wipe = f => { f.slows = {}; f.burn = f.bleed = f.poison = f.grip = f.sp = null; f.stun = f.sleep = f.back = f.softT = f.markT = f.frailT = f.weakT = f.roots = f.froze = f.down = f.scorch = 0; f.atk = -1; };
  /* Its place on the road, also for somebody who is flying over it */
  const ground = (b, f) => { const r = b.roads[f.road]; return f.path === r ? f.d : f.d / f.path.len * r.len; };
  const lay = (b, type, road, d, off) => b.spawn(type, road, clamp(d, 15, (LS.foes[type].fly ? b.skies : b.roads)[road].len - 40), off);
  /* Thrown out, jumping off, or let down on a thread (no from): nobody can touch it until it has landed */
  const drop = (b, type, road, d, from, o = {}) => { const g = lay(b, type, road, d, o.off); g.hidden = true; g.leap = { x: from ? from.x : g.x, y: from ? from.y : g.y, z: o.z ?? 22, t: -(o.wait || 0), T: o.T || .5, up: o.up ?? 40, daze: o.daze || 0, thread: !from }; if (o.gold !== undefined) g.gold = o.gold; return g; };
  /* Out of the ground. Whoever was called up like this is not worth anything. */
  const raise = (b, type, road, d, off, T = 1.2) => { if (b.foes.length > 70) return; const g = lay(b, type, road, d, off); g.rising = g.riseT = T; g.grave = g.risen = true; g.gold = 0; b.emit('dig', { x: g.x, y: g.y }); };
  /* Spat, shot or thrown at a place (r: how far it splashes) or onto a tower (which is shut for a while) */
  const spit = (b, f, x, y, o) => { const sx = f.x + (x >= f.x ? 1 : -1) * (o.out ?? 24), z = (f.fly ? SKY : 0) + (o.z ?? f.h * .6), d = Math.hypot(x - f.x, y - f.y); b.shots.push({ evil: 1, sx, sy: f.y, sz: z, tx: x, ty: y, tz: 0, x: sx, y: f.y, z, t: 0, T: Math.max(.34, (d + z * .4) / 300), arc: 12, wob: b.rand() * 6, ...o }); b.emit('sfx', { k: o.sfx || o.kind, x: f.x, d: o.delay || 0 }); };
  const doze = (u, t) => { t *= u.hero ? .5 : 1; u.stun = Math.max(u.stun, t); u.doze = Math.max(u.doze || 0, t); };
  /* A boss that has only been beaten once. On the ground or in the air: it stays where it was. */
  const become = (b, f, type, T) => {
    const D = LS.foes[type], path = (D.fly ? b.skies : b.roads)[f.road], { x, y } = f; b.free(f); wipe(f); f.type = type; f.D = D; f.fly = !!D.fly; f.h = D.h; f.wide = D.wide || 50; f.max = f.hp = D.hp * b.level.hp * b.diff.hp; f.armour = D.armour || 0; f.ward = D.ward || 0;
    if (f.path !== path) { f.d = f.d / f.path.len * path.len; f.path = path; b.place(f); f.slip = { x: x - f.x, y: y - f.y, k: 1 }; b.place(f); } f.rising = f.riseT = T; f.clk = T + 3; f.dash = 1; f.turn = f.crashed = false; b.seen.add(type); b.emit('phase', { foe: f }); return 'lives';
  };

  /* Charging: speeds up on an open road, and knocks down whoever is in front */
  const charge = (b, f, dt, o) => {
    f.dash = f.run > o.after && f.run < o.after + o.lasts ? o.speed : 1; if (f.run > o.after + o.lasts + 1.5) f.run = 0; f.charging = f.dash > 1; const u = f.blockers[0];
    if (f.charging && u && Math.hypot(u.x - f.x, u.y - f.y) < f.wide + 14) { units(b, f.x + f.face * f.wide * .5, f.y, o.r, q => knock(b, q, o.dmg, o.stun)); b.emit('bash', { x: u.x, y: u.y, big: f.big }); f.run = 0; f.dash = 1; f.charging = false; }
  };

  /* Closing a wound. After a long melee (held: seconds) nobody has the breath for it any more, so no fight can go on for ever. */
  LS.mend = (f, n) => { f.hp = Math.min(f.max, f.hp + n * clamp(2 - f.held / 14, 0, 1)); };

  LS.foeMind = {
    barrel: {
      think(b, f) { const u = f.blockers[0]; if (u && Math.hypot(u.x - f.x, u.y - f.y) < f.wide + 19) { units(b, f.x, f.y, 56, q => b.wound(q, b.roll(f.D.dmg), null)); b.kill(f, { kind: 'burst' }); return true; } },
      onDeath(b, f) { b.emit('boom', { x: f.x, y: f.y, z: 10, r: 40, kind: 'barrel' }); for (let i = 0; i < 3; i++) drop(b, 'nipper', f.road, f.d - 12 + i * 13, f, { off: (i - 1) * 14, z: 16, up: 34, T: .42 }); }
    },
    kobold: {
      think(b, f, dt) {
        if (!f.mode) { f.mode = 'up'; f.clk = 1.6 + b.rand() * 1.6; }
        if (f.mode === 'up') { if (!f.blockers.length) f.clk -= dt; if (f.clk <= 0 && f.left > 170) { f.mode = 'down'; f.clk = .5; f.atk = -1; b.emit('dig', { x: f.x, y: f.y }); } return false; }
        f.clk -= dt; if (f.mode === 'down') { f.sink = 1 - Math.max(0, f.clk) / .5; if (f.clk <= 0) { f.mode = 'under'; f.hidden = true; f.dash = 1.5; f.clk = 2.8; b.free(f); } return true; }
        if (f.mode === 'under') { f.sink = 1; if (f.clk <= 0 || f.left < 100) { f.mode = 'rise'; f.clk = .45; f.hidden = false; f.dash = 1; b.emit('dig', { x: f.x, y: f.y }); } return false; }
        f.sink = Math.max(0, f.clk / .45); if (f.clk <= 0) { f.mode = 'up'; f.clk = 3.8; f.sink = 0; } return true;
      }
    },
    /* Heals the others, but not with a soldier at his throat: two shamans in a melee would keep each other alive for ever */
    shaman: {
      think(b, f, dt) {
        const hurt = k => b.near(f.x, f.y, 120, q => q !== f && q.hp < q.max * k && !q.boss);
        if (f.sp) return act(f, dt, .8, () => { for (const g of hurt(.97).slice(0, 5)) { LS.mend(g, 34 + g.max * .1); b.emit('heal', { x: g.x, y: g.y - g.h * .6 - (g.fly ? SKY : 0), from: [f.x + f.face * 12, f.y - 38] }); } });
        f.clk -= dt; const u = f.blockers[0]; if (u && Math.hypot(u.x - f.x, u.y - f.y) < f.wide + 24) return; if (f.clk <= 0 && hurt(.8).length) return begin(f, 'heal', 4.4);
      }
    },
    boar: { think(b, f, dt) { charge(b, f, dt, { after: 1.5, lasts: 3, speed: 1.75, dmg: 26, stun: 1.3, r: 34 }); } },
    /* Keeps flying while it drops its bombs */
    balloon: { think(b, f, dt) { f.clk -= dt; if (f.clk > 0) return; const u = b.pickUnit(f.x, f.y, 66); if (!u) { f.clk = .25; return; } f.clk = 2.6; f.toss = .5; b.shots.push({ evil: 1, kind: 'egg', sx: f.x, sy: f.y, sz: SKY, tx: u.x, ty: u.y, tz: 0, x: f.x, y: f.y, z: SKY, t: 0, T: .55, arc: 6, dmg: b.roll(f.D.bomb), r: 36, wob: 0 }); b.emit('sfx', { k: 'drop', x: f.x }); } },

    /* Behind a door until it is half dead; then the door is gone, and so is he */
    doorgob: { think(b, f) { if (!f.look && f.hp < f.max * .5) { f.look = 'doorgob2'; f.armour = 0; f.gait = 1.5; b.emit('break', { foe: f, x: f.x, y: f.y }); } } },
    kite: { onDeath(b, f) { drop(b, 'goblin', f.road, ground(b, f), f, { z: SKY + 6, up: 10, T: .55, daze: .8 }); } },
    slime: { onDeath(b, f) { if (f.burn || f.scorch > 0) return; for (const k of [-1, 1]) drop(b, 'slimelet', f.road, f.d + k * 15, f, { off: k * 11, z: 8, up: 26, T: .4 }); } },
    mimic: { think(b, f, dt) { if (f.sp) return act(f, dt, .7, () => b.emit('snap', { foe: f, x: f.x, y: f.y })); if (f.look && (f.hp < f.max * .8 || busy(f))) { f.look = null; f.armour = 0; f.gait = 1.6; return begin(f, 'open', 0); } } },
    troll: { think(b, f, dt) { if (f.burn || f.scorch > 0 || f.poison) { f.clk = 1.2; return; } f.clk -= dt; if (f.clk > 0 || f.hp >= f.max || f.held >= 28) return; LS.mend(f, f.max * f.D.regen * dt); if ((f.grow = (f.grow || 0) - dt) <= 0) { f.grow = .8; b.emit('regrow', { foe: f }); } } },
    /* Falls apart, and puts itself together again */
    skeleton: { onDeath(b, f, o, kind) { if (f.risen || f.froze > 0 || kind === 'magic' || kind === 'blast') return; f.risen = true; b.free(f); wipe(f); f.hp = f.max * f.D.rises; f.rising = f.riseT = 1.9; b.emit('pile', { foe: f }); return 'lives'; } },
    necro: { think(b, f, dt) { if (f.sp) return act(f, dt, 1, () => { for (const k of [-1, 1]) raise(b, 'skeleton', f.road, f.d + k * 27, k * 9); b.emit('grave', { x: f.x, y: f.y }); }); f.clk -= dt; if (f.clk <= 0 && f.d > 60 && f.left > 90 && !busy(f)) return begin(f, 'raise', 9); } },
    brood: {
      think(b, f, dt) { if (f.sp) return act(f, dt, .8, () => LS.foeMind.brood.young(b, f, 2, 0)); f.clk -= dt; if (f.clk <= 0 && f.d > 60) return begin(f, 'lay', 7); },
      onDeath(b, f) { LS.foeMind.brood.young(b, f, 3); },
      young(b, f, n, gold) { if (b.foes.length < 70) for (let i = 0; i < n; i++) drop(b, 'spiderling', f.road, f.d + 14 - i * 20, { x: f.x - f.face * 16, y: f.y }, { z: 36, up: 26, T: .45 + i * .06, off: (i % 2 ? 1 : -1) * 10, gold }); b.emit('sfx', { k: 'crack', x: f.x }); }
    },
    sporeling: { onDeath(b, f) { units(b, f.x, f.y, 64, u => doze(u, f.D.doze)); b.emit('spores', { x: f.x, y: f.y, r: 64 }); } },
    moth: { think(b, f, dt) { f.clk -= dt; if (f.clk > 0) return; f.clk = .3; for (const p of b.plots) { const t = p.tower; if (t && t.type !== 'sword' && gdist(t.x, t.y, f.x, f.y) < 105) { t.dust = 1.3; t.dustK = f.D.dust; } } } },
    /* Drops to the ground as a statue at two thirds and at one third of its health */
    gargoyle: {
      think(b, f, dt) {
        if (f.mode === 'stone') { f.clk -= dt; if (f.clk > 0) return true; f.mode = null; f.hidden = f.low = false; f.look = null; b.emit('unstone', { foe: f }); return; }
        const n = f.hp < f.max * .34 ? 2 : f.hp < f.max * .67 ? 1 : 0; if (n > (f.shed || 0)) { f.shed = n; wipe(f); f.mode = 'stone'; f.clk = 2.6; f.hidden = f.low = true; f.look = 'gargoyle2'; b.emit('stone', { foe: f }); return true; }
      }
    },
    golem: { think(b, f, dt) { if (f.sp) return act(f, dt, 1, () => { units(b, f.x, f.y, 98, u => knock(b, u, 30, 1.5)); b.emit('stomp', { x: f.x, y: f.y, r: 98 }); }); f.clk -= dt; if (f.clk <= 0 && busy(f)) return begin(f, 'slam', 8); } },
    drake: { think(b, f, dt) { f.clk -= dt; if (f.clk > 0) return; const u = b.pickUnit(f.x, f.y, 135); if (!u) { f.clk = .25; return; } f.clk = 2.5; f.toss = .5; spit(b, f, u.x, u.y, { kind: 'ember', dmg: b.roll(f.D.bomb), r: 34, out: 44, delay: .2, fire: { T: 1.8, dps: 7 } }); } },

    grub: { think(b, f, dt) { if (f.sp) return act(f, dt, .9, () => { units(b, f.x, f.y, 105, u => knock(b, u, 16, 1.6)); b.emit('stomp', { x: f.x, y: f.y, r: 105 }); }); f.clk -= dt; if (f.clk <= 0 && f.blockers.length) return begin(f, 'stomp', 7); } },
    drummer: { think(b, f, dt) { if (f.sp) return act(f, dt, .9, () => { for (const g of b.near(f.x, f.y, 280)) { g.haste = .5; g.hasteT = 4; } b.emit('drum', { x: f.x, y: f.y, r: 200 }); }); f.clk -= dt; if (f.clk <= 0) return begin(f, 'drum', 8.5); } },
    boulder: {
      think(b, f, dt) {
        if (!f.mode) { f.mode = 'rest'; f.clk = 3; } f.clk -= dt;
        if (f.mode === 'rest') { f.free = false; f.dash = 1; f.armour = .1; if (f.clk <= 0) { f.mode = 'roll'; f.clk = 3.2; f.free = true; f.armour = f.D.armour; f.over = new Set(); f.atk = -1; b.free(f); b.emit('rumble', { x: f.x, y: f.y }); } return false; }
        f.dash = 3.7; units(b, f.x, f.y, 34, u => { if (!f.over.has(u)) { f.over.add(u); knock(b, u, 42, 1); b.emit('bash', { x: u.x, y: u.y, big: true }); } }); if (f.clk <= 0) { f.mode = 'rest'; f.clk = 7.5; b.emit('dust', { x: f.x, y: f.y }); }
      }
    },
    packmaster: { think(b, f, dt) { if (f.sp) return act(f, dt, 1, () => { call(b, f, 'wolf', 3); b.emit('horn', { x: f.x, y: f.y }); }); f.clk -= dt; if (f.clk <= 0 && f.d > 90) return begin(f, 'horn', 11); } },
    batqueen: { think(b, f, dt) { if (f.sp) return act(f, dt, .8, () => { if (b.foes.length < 70) for (let i = 0; i < 3; i++) drop(b, 'bat', f.road, f.d - 30 + i * 28, f, { off: (i - 1) * 16, z: SKY + 40, up: 14, T: .45 }); b.emit('screech', { x: f.x, y: f.y - SKY }); }); f.clk -= dt; if (f.clk <= 0 && f.d > 90) return begin(f, 'screech', 9); } },
    bogbelly: { think(b, f) { const k = f.hp / f.max; f.scale = lerp(.68, 1, k); f.dash = lerp(2.1, 1, k); } },
    crusher: { think(b, f, dt) { if (!f.mode) { f.mode = 'run'; f.clk = 8; } f.clk -= dt; if (f.mode === 'run') { f.armour = f.D.armour; f.heat = clamp(1 - f.clk / 8, 0, 1); if (f.clk <= 0) { f.mode = 'hot'; f.clk = 4.2; f.atk = -1; b.emit('steam', { x: f.x, y: f.y }); } return false; } f.armour = 0; f.heat = 1; if (f.clk <= 0) { f.mode = 'run'; f.clk = 9; } return true; } },
    mammoth: { think(b, f, dt) { charge(b, f, dt, { after: 2, lasts: 2.4, speed: 2.9, dmg: 46, stun: 1.6, r: 56 }); const k = f.hp / f.max, n = k < .33 ? 2 : k < .66 ? 1 : 0; if (n > (f.shed || 0)) { f.shed = n; ['goblin', 'orc', 'goblin', 'ironorc', 'goblin'].forEach((t, i) => drop(b, t, f.road, f.d - 34 + i * 16, f, { z: 96, up: 22, T: .5 + i * .05 })); b.emit('boom', { x: f.x, y: f.y, z: 30, r: 54, kind: 'debris' }); } } },
    giant: { think(b, f, dt) { if (f.sp) return act(f, dt, 1, () => { hush(b, f, 300, 2, 4, 'ice'); units(b, f.x, f.y, 90, u => { u.stun = Math.max(u.stun, 1.4); u.iced = 1.4; b.wound(u, 14, null); }); b.emit('freeze', { x: f.x, y: f.y, r: 90 }); }); f.clk -= dt; if (f.clk <= 0 && f.d > 90) return begin(f, 'freeze', 9); } },
    king: {
      think(b, f, dt) { if (f.sp) return act(f, dt, 1, k => { if (k === 'bats') { hush(b, f, 320, 2, 4.5, 'bats'); b.emit('screech', { x: f.x, y: f.y }); } else { call(b, f, 'goblin', 5, 12); b.emit('horn', { x: f.x, y: f.y }); } }); f.clk -= dt; if (f.clk <= 0 && f.d > 90) { f.turn = !f.turn; return begin(f, f.turn ? 'bats' : 'rise', 8); } },
      onDeath(b, f) { return become(b, f, 'king2', 3); }
    },
    king2: { think(b, f, dt) { if (f.sp) return act(f, dt, .9, k => { if (k === 'bats') { hush(b, f, 320, 3, 4, 'bats'); b.emit('screech', { x: f.x, y: f.y }); } else { units(b, f.x, f.y, 110, u => knock(b, u, 46, 1.2)); b.emit('nova', { x: f.x, y: f.y, r: 110 }); } }); f.clk -= dt; if (f.clk <= 0) { f.turn = !f.turn; return begin(f, f.turn ? 'nova' : 'bats', 7); } } },

    /* ---- Below ---- */
    webmother: {
      think(b, f, dt) {
        if (f.sp) return act(f, dt, 1, k => { if (k === 'web') { for (const [i, t] of towers(b, f, 340, 2).entries()) spit(b, f, t.x, t.y, { kind: 'silk', onto: t, stop: 6, by: 'web', tz: 46, arc: 44, delay: i * .12 }); return; } if (b.foes.length < 70) for (let i = 0; i < 5; i++) drop(b, 'spiderling', f.road, f.d - 52 + i * 26, null, { z: 250, up: 0, T: .8, wait: i * .1, gold: 0, off: (i % 2 ? 1 : -1) * 12 }); b.emit('shriek', { x: f.x, y: f.y, r: 130, mute: 1 }); });
        f.clk -= dt; if (f.clk <= 0 && f.d > 90) { f.turn = !f.turn; return begin(f, f.turn && towers(b, f, 340, 1).length ? 'web' : 'brood', 7.5); }
      }
    },
    morel: {
      think(b, f, dt) {
        if (f.sp) return act(f, dt, 1, k => { if (k === 'spores') { units(b, f.x, f.y, 150, u => doze(u, 3)); b.emit('spores', { x: f.x, y: f.y, r: 150, big: 1 }); return; } if (b.foes.length < 70) for (let i = 0; i < 4; i++) drop(b, 'sporeling', f.road, f.d - 60 + i * 38, f, { z: 118, up: 34, T: .7 + i * .08, off: (i % 2 ? 1 : -1) * 10, gold: 0 }); b.emit('sfx', { k: 'grow', x: f.x }); });
        f.clk -= dt; if (f.clk <= 0 && f.d > 90) { let n = 0; units(b, f.x, f.y, 140, () => n++); f.turn = !f.turn; return begin(f, f.turn && n ? 'spores' : 'sprout', 8); }
      }
    },
    /* The wave carries soldiers along the road and his own people forward */
    tharn: {
      think(b, f, dt) {
        if (f.sp) return act(f, dt, 1, k => {
          if (k === 'drown') { for (const d of [-40, 34, 66]) raise(b, 'skeleton', f.road, f.d + d, d % 20 ? 10 : -10, 1.4); b.emit('grave', { x: f.x, y: f.y, wet: 1 }); return; }
          const at = f.path.at(Math.min(f.path.len, f.d + 70), 0, {}); units(b, at.x, at.y, 150, u => { knock(b, u, 26, 1.5); if (u.dead) return; const q = b.closest(u.x, u.y), r = b.roads[q.road], to = r.at(Math.min(r.len - 40, q.d + 58), 0, {}); u.push = { x: to.x - q.x, y: to.y - q.y, t: .5, T: .5 }; b.release(u); });
          for (const g of b.near(f.x, f.y, 250, q => q !== f)) { g.haste = .5; g.hasteT = 4; } b.emit('tide', { x: f.x, y: f.y, tx: at.x, ty: at.y, r: 150 });
        });
        f.clk -= dt; if (f.clk <= 0 && f.d > 90) { f.turn = !f.turn; return begin(f, f.turn ? 'tide' : 'drown', 8); }
      }
    },
    vharn: {
      think(b, f, dt) {
        const c = () => b.units.filter(u => !u.dead && !(u.dark > 0) && gdist(u.x, u.y, f.x, f.y) < 260).sort((p, q) => gdist(p.x, p.y, f.x, f.y) - gdist(q.x, q.y, f.x, f.y));
        if (f.sp) return act(f, dt, 1, k => { if (k === 'gust') { hush(b, f, 320, 3, 3.6, 'wind'); b.emit('gust', { x: f.x, y: f.y, r: 300 }); return; } c().slice(0, 3).forEach((u, i) => spit(b, f, u.x, u.y, { kind: 'ghost', dmg: b.roll(f.D.bomb), r: 46, out: 74, z: 78, delay: i * .2, fire: { kind: 'chill', T: 3, dps: 13 } })); });
        f.clk -= dt; if (f.clk <= 0 && f.d > 90) { f.turn = !f.turn; return begin(f, f.turn && c().length ? 'breath' : 'gust', 6.5); }
      }
    },
    /* Three times: in armour, on wings, and burning */
    malgrath: {
      think(b, f, dt) {
        if (f.sp) return act(f, dt, 1, k => { if (k === 'slam') { units(b, f.x, f.y, 125, u => knock(b, u, 42, 1.5)); hush(b, f, 210, 1, 3, 'quake'); b.emit('stomp', { x: f.x, y: f.y, r: 125 }); return; } [['skeleton', -50], ['ghoul', -22], ['ghoul', 36], ['skeleton', 64]].forEach(([t, d], i) => raise(b, t, f.road, f.d + d, i % 2 ? 11 : -11, 1.3)); b.emit('horn', { x: f.x, y: f.y }); });
        f.clk -= dt; if (f.clk <= 0 && f.d > 90) return begin(f, busy(f) && !f.turn ? (f.turn = true, 'slam') : (f.turn = false, 'call'), 7.5);
      },
      onDeath(b, f) { return become(b, f, 'malgrath2', 2.8); }
    },
    malgrath2: {
      rise(b, f) { const low = f.rising > 1.2; if (f.low && !low) b.emit('soar', { foe: f, x: f.x, y: f.y }); f.low = low; },
      think(b, f, dt) {
        f.low = false; if (f.sp) return act(f, dt, 1, k => { if (k === 'imps') { if (b.foes.length < 70) for (let i = 0; i < 5; i++) drop(b, 'imp', f.road, f.d - 40 + i * 28, f, { off: (i - 2) * 13, z: SKY + 60, up: 16, T: .5, gold: 0 }); b.emit('screech', { x: f.x, y: f.y - SKY }); return; } towers(b, f, 360, 3).forEach((t, i) => spit(b, f, t.x, t.y, { kind: 'fireball', onto: t, stop: 4.5, by: 'fire', tz: 40, arc: 26, z: 90, out: 40, delay: i * .16 })); const u = b.pickUnit(f.x, f.y, 260); if (u) spit(b, f, u.x, u.y, { kind: 'ember', dmg: b.roll(f.D.bomb), r: 44, z: 90, out: 40, fire: { T: 3, dps: 12 } }); });
        f.clk -= dt; if (f.clk <= 0) { f.turn = !f.turn; return begin(f, f.turn ? 'fire' : 'imps', 6.5); }
      },
      onDeath(b, f) { return become(b, f, 'malgrath3', 3); }
    },
    malgrath3: {
      rise(b, f) { if (!f.crashed && f.riseT - f.rising > .3) { f.crashed = true; units(b, f.x, f.y, 150, u => knock(b, u, 30, 2)); b.emit('nova', { x: f.x, y: f.y, r: 150 }); } },
      think(b, f, dt) {
        if (f.sp) return act(f, dt, .9, k => {
          if (k === 'nova') { units(b, f.x, f.y, 125, u => knock(b, u, 46, 1.2)); b.zone({ kind: 'blaze', evil: 1, x: f.x, y: f.y, r: 72, T: 3.6, dps: 14 }); b.emit('nova', { x: f.x, y: f.y, r: 125 }); return; }
          const fall = (x, y, o) => b.shots.push({ evil: 1, kind: 'meteor', sx: x - 150, sy: y, sz: 430, tx: x, ty: y, tz: 0, x: x - 150, y, z: 430, t: 0, T: .75, arc: 0, wob: 0, ...o }); towers(b, f, 380, 2).forEach((t, i) => fall(t.x, t.y, { onto: t, stop: 4, by: 'fire', tz: 30, delay: i * .2 })); b.units.filter(u => !u.dead && !(u.dark > 0) && gdist(u.x, u.y, f.x, f.y) < 330).slice(0, 3).forEach((u, i) => fall(u.x, u.y, { dmg: 38, r: 46, delay: .1 + i * .22, fire: { T: 2.6, dps: 11 } })); b.emit('sfx', { k: 'swoosh', x: f.x });
        });
        f.clk -= dt; if (f.clk <= 0) { f.turn = !f.turn; return begin(f, f.turn ? 'nova' : 'rain', 6.5); }
      }
    }
  };
  LS.foeMind.bonearcher = LS.foeMind.skeleton;

  /* From his throne the King Below points at a tower, and it burns. Not in the first waves, and one at a time. */
  LS.throne = (b, k, dt) => {
    if (b.wave < 3 || b.state !== 'play') return; if (k.shot > 0) { if ((k.shot -= dt) <= 0) { const t = k.aim; if (t && b.plots[t.i].tower === t) spit(b, { x: k.x + 30, y: k.y, h: 130, fly: false }, t.x, t.y, { kind: 'fireball', onto: t, stop: 5, by: 'fire', tz: 40, arc: 30, z: 116, out: 20 }); k.aim = null; } return; }
    if ((k.clk -= dt) > 0) return; const list = b.plots.map(p => p.tower).filter(t => t && t.stop <= 0); if (!list.length) { k.clk = 6; return; } k.clk = 26; k.aim = list[(b.rand() * list.length) | 0]; k.shot = .62; b.emit('edict', { x: k.x, y: k.y });
  };
})();
