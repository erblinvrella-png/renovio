/* What makes each husk different. think() returns true while the husk is busy standing still. */
(function () {
  'use strict';
  const { lerp, gdist, clamp } = LS.util;
  /* A wind-up then an effect: f.sp = {k, p} lets the picture follow along */
  const act = (f, dt, k, T, fn) => { if (!f.sp) f.sp = { k, p: 0 }; f.sp.p += dt / T; if (f.sp.p >= .6 && !f.sp.did) { f.sp.did = true; fn(); } if (f.sp.p >= 1) f.sp = null; return true; };
  const units = (b, x, y, r, fn) => { for (const u of b.units) if (!u.dead && gdist(u.x, u.y, x, y) < r) fn(u); };
  const knock = (b, u, dmg, t, from) => { b.wound(u, dmg, null); if (!u.dead) { u.stun = Math.max(u.stun, t); u.fallen = t; } };
  const call = (b, f, type, n, gap = 14) => { if (b.foes.length > 70) return; for (let i = 0; i < n; i++) b.spawn(type, f.road, Math.max(16, f.d - 24 - i * gap)); };
  const hush = (b, f, R, n, t, by) => { const c = b.plots.filter(p => p.tower && p.tower.stop <= 0).map(p => p.tower).filter(t => gdist(t.x, t.y, f.x, f.y) < R).sort((p, q) => gdist(p.x, p.y, f.x, f.y) - gdist(q.x, q.y, f.x, f.y)).slice(0, n); for (const t0 of c) { t0.stop = t; t0.stopT = t; t0.stopBy = by; b.emit('hush', { tower: t0, by, from: f }); } return c.length; };

  /* Charging: speeds up on an open road, and knocks down whoever is in front */
  const charge = (b, f, dt, o) => {
    f.dash = f.run > o.after && f.run < o.after + o.lasts ? o.speed : 1; if (f.run > o.after + o.lasts + 1.5) f.run = 0; f.charging = f.dash > 1; const u = f.blockers[0];
    if (f.charging && u && Math.hypot(u.x - f.x, u.y - f.y) < (f.big ? 56 : 44)) { units(b, f.x + f.face * 14, f.y, o.r, q => knock(b, q, o.dmg, o.stun, f)); b.emit('bash', { x: u.x, y: u.y, big: f.big }); f.run = 0; f.dash = 1; f.charging = false; }
  };

  LS.foeMind = {
    gourd: {
      think(b, f) { const u = f.blockers[0]; if (u && Math.hypot(u.x - f.x, u.y - f.y) < 40) { units(b, f.x, f.y, 46, q => b.wound(q, b.roll(f.D.dmg), null)); b.emit('boom', { x: f.x, y: f.y, z: 10, r: 40, kind: 'gourd' }); b.kill(f, { kind: 'burst' }); return true; } },
      onDeath(b, f) { for (let i = 0; i < 3; i++) b.spawn('pips', f.road, Math.max(15, f.d - 8 + i * 9), (i - 1) * 13); }
    },
    mole: {
      think(b, f, dt) {
        if (!f.mode) { f.mode = 'up'; f.clk = 1.6 + b.rand() * 1.6; }
        if (f.mode === 'up') { if (!f.blockers.length) f.clk -= dt; if (f.clk <= 0 && f.left > 170) { f.mode = 'down'; f.clk = .5; b.emit('dig', { x: f.x, y: f.y }); } return false; }
        f.clk -= dt; if (f.mode === 'down') { f.sink = 1 - Math.max(0, f.clk) / .5; if (f.clk <= 0) { f.mode = 'under'; f.hidden = true; f.dash = 1.5; f.clk = 2.8; b.free(f); } return true; }
        if (f.mode === 'under') { f.sink = 1; if (f.clk <= 0 || f.left < 100) { f.mode = 'rise'; f.clk = .45; f.hidden = false; f.dash = 1; b.emit('dig', { x: f.x, y: f.y }); } return false; }
        f.sink = Math.max(0, f.clk / .45); if (f.clk <= 0) { f.mode = 'up'; f.clk = 3.8; f.sink = 0; } return true;
      }
    },
    hag: { think(b, f, dt) { if (f.sp) return act(f, dt, 'stitch', .8, () => { let n = 0; for (const g of b.near(f.x, f.y, 120, q => q !== f && q.hp < q.max * .97 && !q.boss)) { if (n++ > 4) break; g.hp = Math.min(g.max, g.hp + 34 + g.max * .1); b.emit('stitch', { x: g.x, y: g.y - g.h * .6 - (g.fly ? 46 : 0), from: [f.x, f.y - 30] }); } }); f.clk -= dt; if (f.clk <= 0 && b.near(f.x, f.y, 120, q => q !== f && q.hp < q.max * .8 && !q.boss).length) { f.clk = 4.4; return act(f, dt, 'stitch', .8, () => {}); } } },
    boar: { think(b, f, dt) { charge(b, f, dt, { after: 1.5, lasts: 3, speed: 1.75, dmg: 26, stun: 1.3, r: 34 }); } },
    wicker: { onDeath(b, f) { b.emit('boom', { x: f.x, y: f.y, z: 20, r: 50, kind: 'wicker' }); } },

    bigneep: { think(b, f, dt) { if (f.sp) return act(f, dt, 'stomp', .9, () => { units(b, f.x, f.y, 105, u => knock(b, u, 16, 1.6, f)); b.emit('stomp', { x: f.x, y: f.y, r: 105 }); }); f.clk -= dt; if (f.clk <= 0 && f.blockers.length) { f.clk = 7; f.atk = -1; f.sp = { k: 'stomp', p: 0 }; return true; } } },
    weathercock: { think(b, f, dt) { if (f.sp) return act(f, dt, 'crow', .9, () => { for (const g of b.near(f.x, f.y, 280)) { g.haste = .5; g.hasteT = 4; } b.emit('crow', { x: f.x, y: f.y, r: 200 }); }); f.clk -= dt; if (f.clk <= 0) { f.clk = 8.5; f.sp = { k: 'crow', p: 0 }; return true; } } },
    millstone: {
      think(b, f, dt) {
        if (!f.mode) { f.mode = 'rest'; f.clk = 3; } f.clk -= dt;
        if (f.mode === 'rest') { f.free = false; f.dash = 1; f.armour = .1; if (f.clk <= 0) { f.mode = 'roll'; f.clk = 3.2; f.free = true; f.armour = f.D.armour; f.over = new Set(); b.free(f); b.emit('rumble', { x: f.x, y: f.y }); } return false; }
        f.dash = 3.7; units(b, f.x, f.y, 34, u => { if (!f.over.has(u)) { f.over.add(u); knock(b, u, 42, 1, f); b.emit('bash', { x: u.x, y: u.y, big: true }); } }); if (f.clk <= 0) { f.mode = 'rest'; f.clk = 7.5; b.emit('dust', { x: f.x, y: f.y }); }
      }
    },
    baron: { think(b, f, dt) { if (f.sp) return act(f, dt, 'horn', 1, () => { call(b, f, 'hound', 3); b.emit('horn', { x: f.x, y: f.y }); }); f.clk -= dt; if (f.clk <= 0 && f.d > 90) { f.clk = 11; f.sp = { k: 'horn', p: 0 }; return true; } } },
    rookqueen: { think(b, f, dt) { if (f.sp) return act(f, dt, 'caw', .8, () => { call(b, f, 'crow', 3, 22); b.emit('caw', { x: f.x, y: f.y }); }); f.clk -= dt; if (f.clk <= 0 && f.d > 90) { f.clk = 9; f.sp = { k: 'caw', p: 0 }; return true; } } },
    oldtallow: { think(b, f) { const k = f.hp / f.max; f.scale = lerp(.68, 1, k); f.dash = lerp(2.1, 1, k); } },
    thresher: { think(b, f, dt) { if (!f.mode) { f.mode = 'run'; f.clk = 8; } f.clk -= dt; if (f.mode === 'run') { f.armour = f.D.armour; f.heat = clamp(1 - f.clk / 8, 0, 1); if (f.clk <= 0) { f.mode = 'hot'; f.clk = 4.2; f.atk = -1; b.emit('steam', { x: f.x, y: f.y }); } return false; } f.armour = 0; f.heat = 1; if (f.clk <= 0) { f.mode = 'run'; f.clk = 9; } return true; } },
    wickerbull: { think(b, f, dt) { charge(b, f, dt, { after: 2, lasts: 2.4, speed: 2.9, dmg: 46, stun: 1.6, r: 56 }); const k = f.hp / f.max, n = k < .33 ? 2 : k < .66 ? 1 : 0; if (n > (f.shed || 0)) { f.shed = n; const g = ['strawling', 'neep', 'strawling', 'kettle', 'strawling']; g.forEach((t, i) => b.spawn(t, f.road, Math.max(16, f.d - 34 + i * 16))); b.emit('boom', { x: f.x, y: f.y, z: 30, r: 54, kind: 'wicker' }); } } },
    jackrime: { think(b, f, dt) { if (f.sp) return act(f, dt, 'freeze', 1, () => { hush(b, f, 300, 2, 4, 'ice'); units(b, f.x, f.y, 90, u => { u.stun = Math.max(u.stun, 1.4); u.iced = 1.4; b.wound(u, 14, null); }); b.emit('freeze', { x: f.x, y: f.y, r: 90 }); }); f.clk -= dt; if (f.clk <= 0 && f.d > 90) { f.clk = 9; f.sp = { k: 'freeze', p: 0 }; return true; } } },
    rattlestraw: {
      think(b, f, dt) { if (f.sp) return act(f, dt, f.sp.k, 1, () => { if (f.sp.k === 'crows') { hush(b, f, 320, 2, 4.5, 'crows'); b.emit('caw', { x: f.x, y: f.y }); } else { call(b, f, 'strawling', 5, 12); b.emit('horn', { x: f.x, y: f.y }); } }); f.clk -= dt; if (f.clk <= 0 && f.d > 90) { f.clk = 8; f.turn = !f.turn; f.sp = { k: f.turn ? 'crows' : 'rise', p: 0 }; return true; } },
      onDeath(b, f) { const D = LS.foes.rattlestraw2; b.free(f); f.type = 'rattlestraw2'; f.D = D; f.max = f.hp = D.hp * b.level.hp * b.diff.hp; f.armour = f.ward = 0; f.rising = 3; f.sp = null; f.atk = -1; f.clk = 6; f.dash = 1; f.stings.clear(); f.burn = f.bleed = f.poison = null; f.stun = f.sleep = 0; b.seen.add('rattlestraw2'); b.emit('phase', { foe: f }); return 'lives'; }
    },
    rattlestraw2: { think(b, f, dt) { if (f.sp) return act(f, dt, f.sp.k, .9, () => { if (f.sp.k === 'crows') { hush(b, f, 320, 3, 4, 'crows'); b.emit('caw', { x: f.x, y: f.y }); } else { units(b, f.x, f.y, 110, u => knock(b, u, 46, 1.2, f)); b.emit('nova', { x: f.x, y: f.y, r: 110 }); } }); f.clk -= dt; if (f.clk <= 0) { f.clk = 7; f.turn = !f.turn; f.sp = { k: f.turn ? 'nova' : 'crows', p: 0 }; return true; } } }
  };
})();
