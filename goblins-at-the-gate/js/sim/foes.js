/* What makes each enemy different. think() returns true while the enemy is busy standing still. */
(function () {
  'use strict';
  const { lerp, gdist, clamp } = LS.util, SKY = LS.SKY;
  /* A wind-up, then an effect: f.sp = {k, p} lets the picture follow along */
  const act = (f, dt, T, fn) => { f.sp.p += dt / T; if (f.sp.p >= .6 && !f.sp.did) { f.sp.did = true; fn(f.sp.k); } if (f.sp.p >= 1) f.sp = null; return true; };
  const begin = (f, k, wait) => { f.clk = wait; f.sp = { k, p: 0 }; f.atk = -1; return true; };
  const units = (b, x, y, r, fn) => { for (const u of b.units) if (!u.dead && !u.fly && !(u.dark > 0) && gdist(u.x, u.y, x, y) < r) fn(u); };
  const knock = (b, u, dmg, t) => { b.wound(u, dmg, null); if (!u.dead) { u.stun = Math.max(u.stun, t); u.fallen = t; } };
  const call = (b, f, type, n, gap = 14) => { if (b.foes.length > 70) return; for (let i = 0; i < n; i++) b.spawn(type, f.road, Math.max(16, f.d - 24 - i * gap)); };
  /* Silences the nearest towers for a while */
  const hush = (b, f, R, n, t, by) => { const c = b.plots.map(p => p.tower).filter(q => q && q.stop <= 0 && gdist(q.x, q.y, f.x, f.y) < R).sort((p, q) => gdist(p.x, p.y, f.x, f.y) - gdist(q.x, q.y, f.x, f.y)).slice(0, n); for (const q of c) { q.stop = q.stopT = t; q.stopBy = by; b.emit('hush', { tower: q, by, from: f }); } };

  /* Charging: speeds up on an open road, and knocks down whoever is in front */
  const charge = (b, f, dt, o) => {
    f.dash = f.run > o.after && f.run < o.after + o.lasts ? o.speed : 1; if (f.run > o.after + o.lasts + 1.5) f.run = 0; f.charging = f.dash > 1; const u = f.blockers[0];
    if (f.charging && u && Math.hypot(u.x - f.x, u.y - f.y) < f.wide + 14) { units(b, f.x + f.face * f.wide * .5, f.y, o.r, q => knock(b, q, o.dmg, o.stun)); b.emit('bash', { x: u.x, y: u.y, big: f.big }); f.run = 0; f.dash = 1; f.charging = false; }
  };

  LS.foeMind = {
    barrel: {
      think(b, f) { const u = f.blockers[0]; if (u && Math.hypot(u.x - f.x, u.y - f.y) < f.wide + 8) { units(b, f.x, f.y, 52, q => b.wound(q, b.roll(f.D.dmg), null)); b.kill(f, { kind: 'burst' }); return true; } },
      onDeath(b, f) { b.emit('boom', { x: f.x, y: f.y, z: 10, r: 40, kind: 'barrel' }); for (let i = 0; i < 3; i++) b.spawn('nipper', f.road, Math.max(15, f.d - 8 + i * 9), (i - 1) * 13); }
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
        if (f.sp) return act(f, dt, .8, () => { for (const g of hurt(.97).slice(0, 5)) { g.hp = Math.min(g.max, g.hp + 34 + g.max * .1); b.emit('heal', { x: g.x, y: g.y - g.h * .6 - (g.fly ? SKY : 0), from: [f.x + f.face * 12, f.y - 38] }); } });
        f.clk -= dt; const u = f.blockers[0]; if (u && Math.hypot(u.x - f.x, u.y - f.y) < f.wide + 24) return; if (f.clk <= 0 && hurt(.8).length) return begin(f, 'heal', 4.4);
      }
    },
    boar: { think(b, f, dt) { charge(b, f, dt, { after: 1.5, lasts: 3, speed: 1.75, dmg: 26, stun: 1.3, r: 34 }); } },
    /* Keeps flying while it drops its bombs */
    balloon: { think(b, f, dt) { f.clk -= dt; if (f.clk > 0) return; const u = b.pickUnit(f.x, f.y, 66); if (!u) { f.clk = .25; return; } f.clk = 2.6; f.toss = .5; b.shots.push({ kind: 'egg', sx: f.x, sy: f.y, sz: SKY, tx: u.x, ty: u.y, tz: 0, x: f.x, y: f.y, z: SKY, t: 0, T: .55, arc: 6, dmg: b.roll(f.D.bomb), r: 36, wob: 0 }); b.emit('sfx', { k: 'drop', x: f.x }); } },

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
    batqueen: { think(b, f, dt) { if (f.sp) return act(f, dt, .8, () => { call(b, f, 'bat', 3, 22); b.emit('screech', { x: f.x, y: f.y - SKY }); }); f.clk -= dt; if (f.clk <= 0 && f.d > 90) return begin(f, 'screech', 9); } },
    bogbelly: { think(b, f) { const k = f.hp / f.max; f.scale = lerp(.68, 1, k); f.dash = lerp(2.1, 1, k); } },
    crusher: { think(b, f, dt) { if (!f.mode) { f.mode = 'run'; f.clk = 8; } f.clk -= dt; if (f.mode === 'run') { f.armour = f.D.armour; f.heat = clamp(1 - f.clk / 8, 0, 1); if (f.clk <= 0) { f.mode = 'hot'; f.clk = 4.2; f.atk = -1; b.emit('steam', { x: f.x, y: f.y }); } return false; } f.armour = 0; f.heat = 1; if (f.clk <= 0) { f.mode = 'run'; f.clk = 9; } return true; } },
    mammoth: { think(b, f, dt) { charge(b, f, dt, { after: 2, lasts: 2.4, speed: 2.9, dmg: 46, stun: 1.6, r: 56 }); const k = f.hp / f.max, n = k < .33 ? 2 : k < .66 ? 1 : 0; if (n > (f.shed || 0)) { f.shed = n; ['goblin', 'orc', 'goblin', 'ironorc', 'goblin'].forEach((t, i) => b.spawn(t, f.road, Math.max(16, f.d - 34 + i * 16))); b.emit('boom', { x: f.x, y: f.y, z: 30, r: 54, kind: 'debris' }); } } },
    giant: { think(b, f, dt) { if (f.sp) return act(f, dt, 1, () => { hush(b, f, 300, 2, 4, 'ice'); units(b, f.x, f.y, 90, u => { u.stun = Math.max(u.stun, 1.4); u.iced = 1.4; b.wound(u, 14, null); }); b.emit('freeze', { x: f.x, y: f.y, r: 90 }); }); f.clk -= dt; if (f.clk <= 0 && f.d > 90) return begin(f, 'freeze', 9); } },
    king: {
      think(b, f, dt) { if (f.sp) return act(f, dt, 1, k => { if (k === 'bats') { hush(b, f, 320, 2, 4.5, 'bats'); b.emit('screech', { x: f.x, y: f.y }); } else { call(b, f, 'goblin', 5, 12); b.emit('horn', { x: f.x, y: f.y }); } }); f.clk -= dt; if (f.clk <= 0 && f.d > 90) { f.turn = !f.turn; return begin(f, f.turn ? 'bats' : 'rise', 8); } },
      onDeath(b, f) { const D = LS.foes.king2; b.free(f); f.type = 'king2'; f.D = D; f.max = f.hp = D.hp * b.level.hp * b.diff.hp; f.armour = f.ward = 0; f.rising = 3; f.sp = null; f.atk = -1; f.clk = 6; f.dash = 1; f.acid.clear(); f.slows = {}; f.burn = f.bleed = f.poison = null; f.stun = f.sleep = f.back = f.softT = f.markT = 0; b.seen.add('king2'); b.emit('phase', { foe: f }); return 'lives'; }
    },
    king2: { think(b, f, dt) { if (f.sp) return act(f, dt, .9, k => { if (k === 'bats') { hush(b, f, 320, 3, 4, 'bats'); b.emit('screech', { x: f.x, y: f.y }); } else { units(b, f.x, f.y, 110, u => knock(b, u, 46, 1.2)); b.emit('nova', { x: f.x, y: f.y, r: 110 }); } }); f.clk -= dt; if (f.clk <= 0) { f.turn = !f.turn; return begin(f, f.turn ? 'nova' : 'bats', 7); } } }
  };
})();
