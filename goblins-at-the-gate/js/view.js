/* Draws a battle: camera, board, scenery, towers and figures. The sparks and shots are in effects.js. */
(function () {
  'use strict';
  const { TAU, clamp, lerp, ease, TILT } = LS.util, A = LS.paint, { INK, alpha, cutout, canvas } = A, W = LS.board.W, SKY = LS.SKY;
  const { TU, CREW } = LS, GATE = .84, BUILD = .7, LET = .52, GIVE = { archer: .05, sword: 0, magic: .045, powder: .1, alch: .065 };              // sizes of towers, their crew and the castle; seconds a scaffold stands; when a shot leaves; how far a tower gives
  const R = Math.random, rr = (a, b) => a + (b - a) * R(), FRAMES = LS.rig.FRAMES;
  const SETS = { hero: 'heroArt', foe: 'foeArt', troop: 'troopArt', crew: 'troopArt', folk: 'folk' };
  /* How often in a second somebody beats its wings; who gets up from flat on its back; the colour of a tower that is shut */
  const FLAP = { balloon: .5, wraith: .8, kite: .7, moth: 1.7, gargoyle: 1.5, drake: 1.15, vharn: .75, malgrath2: .95 }, LIES = { king2: 1, malgrath3: 1 }, VEIL = { ice: '#bfeaff', bats: '#3a2a55', web: '#e9e4f7', fire: '#4a1c10' };
  const BARS = { foe: ['#e8351f', '#ff8a6a'], ally: ['#62cf2a', '#b4f57a'], hero: ['#3fb8f0', '#a8e6ff'] };

  class View {
    constructor(cv) {
      this.cv = cv; this.c = cv.getContext('2d'); this.cache = new A.Shelf(LS.ui && LS.ui.touch ? 130e6 : 320e6); this.glows = new Map(); this.fx = []; this.decals = []; this.air = []; this.pets = []; this.warm = []; this.later = 0; this.last = new Map(); this.purse = 0; this.clock = 0; this.made = 0; this.tight = false; this.prints = []; this.cam = { x: 640, y: 360, z: 1 }; this.shake = this.jolt = this.t = this.ft = this.wordT = 0; this.w = 1280; this.h = 720; this.dpr = 1;
      this.calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
      // the tools a tower is drawn with
      this.kit = { g: this.c, still: (key, box, unit, draw, rim) => this.still(key, box, unit, draw, rim), frame: (id, anim, i) => this.sprite('crew', id, anim, i), put: (s, x, y, o) => this.put(s, x, y, this.veil ? { ...o, tint: this.veil } : o), glow: (x, y, r, col, a) => this.shine(x, y, r, col, a), smoke: (p, x, y) => this.chimney(p, x, y) };
    }

    /* ---- Camera ---- */
    resize(w, h, dpr) { this.w = w; this.h = h; this.dpr = dpr; this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr); this.fit(); }
    /* The whole field is always in the picture; what the land does not fill is wall (js/ui/wall.js) */
    fit() { const base = Math.min(this.w / 1280, this.h / 720); this.base = base; const S = this.S = base * this.cam.z, hw = this.w / S / 2, hh = this.h / S / 2, c = this.cam; c.x = hw * 2 >= W.w ? 640 : clamp(c.x, W.x0 + hw, W.x0 + W.w - hw); c.y = hh * 2 >= W.h ? 360 : clamp(c.y, W.y0 + hh, W.y0 + W.h - hh); if (c.z <= 1.001) { c.x = 640; c.y = 360; } }
    zoom(k, px, py) { const a = this.toBoard(px, py); this.cam.z = clamp(this.cam.z * k, 1, 2.4); this.fit(); const b = this.toBoard(px, py); this.cam.x += a[0] - b[0]; this.cam.y += a[1] - b[1]; this.fit(); }
    pan(dx, dy) { this.cam.x -= dx / this.S; this.cam.y -= dy / this.S; this.fit(); }
    /* The camera on its own: goes somewhere in so many seconds. direct() moves it, once a frame. */
    glide(to, sec) { const a = { ...this.cam }; Object.assign(this.cam, to); this.fit(); const b = { ...this.cam }; Object.assign(this.cam, a); this.fit(); this.trip = { a, b, t: 0, T: sec }; }
    direct(dt) { const s = this.trip; if (!s) return; s.t += dt; const k = ease.inOut(clamp(s.t / s.T, 0, 1)); for (const q of ['x', 'y', 'z']) this.cam[q] = lerp(s.a[q], s.b[q], k); this.fit(); if (k >= 1) this.trip = null; }
    toBoard(px, py) { return [(px - this.w / 2) / this.S + this.cam.x, (py - this.h / 2) / this.S + this.cam.y]; }
    toScreen(x, y) { return [(x - this.cam.x) * this.S + this.w / 2, (y - this.cam.y) * this.S + this.h / 2]; }

    load(b) {
      this.b = b; this.fx.length = this.decals.length = 0; this.prints = []; this.cam = { x: 640, y: 360, z: 1 }; this.hold(); this.fit(); this.shake = this.jolt = this.pause = this.linger = 0; this.mark = this.act = null; this.told = {}; this.met = null; this.guest = this.nib(b); if (b.hero) b.hero.lookWas = b.hero.look; this.paint();
      this.air = Array.from({ length: this.calm ? 8 : 34 }, () => ({ x: rr(W.x0, W.x0 + W.w), y: rr(W.y0, W.y0 + W.h), p: R() * 9, v: rr(.6, 1.4) }));
      this.pets = (b.map.critters || []).map(q => this.verge(...q)).map(([x, y]) => ({ x, y, hx: x, hy: y, id: this.board.biome.critter, face: R() < .5 ? 1 : -1, wait: rr(1, 6), pace: 0, up: 0, away: 0 }));
      this.shades = Array.from({ length: 4 }, (_, i) => ({ x: rr(W.x0, W.x0 + W.w), y: W.y0 + (i + .5) * W.h / 4 + rr(-60, 60), w: rr(300, 520), v: rr(9, 15) })); this.flock = { wait: rr(5, 12), list: [] };
      // draw the figures of this battle ahead of time, a few on every frame, so nothing stutters when they first appear
      this.warm = []; const queue = (set, id, list) => { const a = LS[SETS[set]][id]; for (const n of list) for (let i = 0; i < this.frames(a, n); i++) this.warm.push([set, id, n, i]); };
      this.queue = queue; if (b.hero) this.dress(b.hero); for (const w of b.level.waves) for (const g of w) this.family(g.type); queue('troop', 'militia', ['walk', 'attack', 'idle', 'hurt']);
      const first = this.warm; this.warm = []; this.readyTower('site', 1, 0); for (const k of LS.towerOrder) this.readyTower(k, 1, 0); this.warm = this.warm.concat(first);
    }
    /* Somebody who will turn up, with everything it can look like and whomever it brings along. What a boss turns into comes later: those pictures are big. */
    family(k, met = this.met || (this.met = new Set())) {
      if (met.has(k)) return; met.add(k); const D = LS.foes[k], a = LS.foeArt[k], M = LS.foeMind[k]; this.queue('foe', k, ['walk', 'hurt', 'attack', ...(D.boss || (M && M.think) ? ['special'] : []), ...(a.frames && a.frames.pile ? ['pile'] : [])]);
      for (const q of D.looks || []) this.queue('foe', q, q === 'gargoyle2' ? ['idle'] : ['walk', 'attack']); for (const q of D.calls || []) this.family(q, met);
    }
    /* The sprites of a tower that may be built next */
    readyTower(type, l, m) { for (const [key, box, draw, rim] of LS.towerSprites(type, l, m)) this.warm.push(() => this.still(key, box, TU, draw, rim)); const D = LS.towerArt[type]; for (const id of new Set((D.crew ? D.crew(l, m) : []).map(w => w.art))) for (const n of ['idle', 'attack', 'fidget']) for (let i = 0; i < FRAMES[n]; i++) this.warm.push(['crew', id, n, i]); if (type === 'sword') this.queue('troop', m === 1 ? 'guard' : m === 2 ? 'great' : 'sword' + l, ['idle', 'walk', 'attack', 'hurt']); }
    /* Everything one hero can do, in the clothes it wears now */
    dress(u) { for (const k of [...this.cache.keys()]) if (k.startsWith('hero.') && !k.startsWith('hero.' + u.look + '.')) this.cache.delete(k); this.queue('hero', u.look, ['idle', 'walk', 'attack', 'special', 'hurt', ...(u.up[2] ? ['own'] : []), 'fidget']); if (u.id0 === 'alder' && u.up[2]) this.queue('troop', 'sapling', ['idle', 'attack', 'walk']); }
    /* Paint the board as sharp as this screen needs; again later if the window has grown */
    paint(again) { const need = this.base * this.dpr, res = clamp(Math.ceil(need * 2) / 2, 1.5, 2); if (again && (!this.b || res <= this.boardRes)) return; this.boardRes = res; this.res = clamp(Math.ceil(need * 2.2) / 2, 1, 2.5); this.cache.clear(); if (this.board) this.board.free(); this.board = LS.board.paint(this.b.map, res); this.board.print = this.soil(this.board.biome); }

    /* ---- Sprites, drawn once and kept ---- */
    /* 'idle!' is 'idle' with an open mouth */
    frames(a, anim) { if (anim.endsWith('!')) anim = anim.slice(0, -1); return (a.frames && a.frames[anim]) || FRAMES[anim]; }
    sprite(set, id, anim, i) {
      const key = set + '.' + id + '.' + anim + '.' + i, who = set + '.' + id; let s = this.cache.get(key); if (s) { this.last.set(who, s); return s; } if (this.tight && this.purse <= 0 && (s = this.near(who, set, id, anim, i))) return s; const t0 = performance.now(), a = LS[SETS[set]][id], k = i / this.frames(a, anim), loud = anim.endsWith('!'), name = loud ? anim.slice(0, -1) : anim, p = a.pose ? a.pose(name, k) : LS.rig.pose(name, k, a); if (loud) p.open = .85;
      s = cutout((a.fit && a.fit[name]) || a.box, set === 'crew' ? CREW : a.unit || .5, this.res, g => a.draw(g, p, i), { rim: 1, over: a.over && (g => a.over(g, p, i)) }); this.cache.set(key, s); this.last.set(who, s); this.spend(performance.now() - t0); return s;
    }
    /* Making a picture takes time, and on a slow phone a lot of it. So while the game runs, no more than a good third of the time goes into new ones;
       until its turn has come, the nearest picture of that figure stands in. Behind the closed gate (rush) nobody is waiting. */
    wake(now) { this.purse = Math.min(9, this.purse + clamp(now - this.clock, 0, 100) * .4); this.clock = now; this.tight = !this.rush; }
    near(who, set, id, anim, i) { const N = this.frames(LS[SETS[set]][id], anim); for (let d = 1; d <= N >> 1; d++) for (const j of [i - d, i + d]) { const s = this.cache.get(who + '.' + anim + '.' + ((j % N) + N) % N); if (s) return s; } const s = this.last.get(who); return s && s.img.width ? s : null; }
    /* A few pictures ahead of time, while there is time */
    prepare() { const t0 = performance.now(); while (this.warm.length && (this.rush ? performance.now() - t0 < 34 : this.purse > 0 && performance.now() - t0 < 4)) { const q = this.warm.shift(); typeof q === 'function' ? q() : this.sprite(...q); } }
    spend(ms) { this.purse -= ms; this.made += ms; }
    still(key, box, unit, draw, rim = 1) { let s = this.cache.get(key); if (!s) { const t0 = performance.now(); LS.stone.settle(this.board && this.board.biome.land); s = cutout(box, unit, this.res, draw, { rim }); LS.stone.settle(null); this.cache.set(key, s); this.spend(performance.now() - t0); } return s; }
    art(set, id, i) { const D = LS[set][id]; return this.still(set + '.' + id + '.' + i, D.box, D.unit || .5, g => D.draw(g, i / (D.frames || 1)), .6); }
    icon(id, u) { return this.still('i.' + id + u, { x: -36, y: -36, w: 72, h: 72 }, u, g => LS.icons[id](g), .8); }
    tinted(s, col) { if (!s.tint) s.tint = {}; if (!s.tint[col]) { s.tint[col] = A.tint(s.img, col); this.cache.grow(s, s.tint[col]); } return s.tint[col]; }
    glow(col) { let g = this.glows.get(col); if (!g) { g = canvas(96, 96); const c = g.getContext('2d'), q = c.createRadialGradient(48, 48, 0, 48, 48, 48); q.addColorStop(0, alpha(col, .95)); q.addColorStop(.35, alpha(col, .42)); q.addColorStop(1, alpha(col, 0)); c.fillStyle = q; c.fillRect(0, 0, 96, 96); this.glows.set(col, g); } return g; }
    shine(x, y, r, col, a = 1) { if (a <= 0 || r <= 0) return; const c = this.c; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= Math.min(1, a); c.drawImage(this.glow(col), x - r, y - r, r * 2, r * 2); c.restore(); }
    /* How tall a figure is really painted, from the ground to the tip of the hat. Measured once. */
    tall(set, id) {
      const key = set + '.' + id, m = this.heights || (this.heights = new Map()); let t = m.get(key); if (t !== undefined) return t; const a = LS[SETS[set]][id], u = .25, k = canvas(a.box.w * u, a.box.h * u), c = k.getContext('2d', { willReadFrequently: true }); c.scale(u, u); c.translate(-a.box.x, -a.box.y); a.draw(c, a.pose ? a.pose('idle', 0) : LS.rig.pose('idle', 0, a), 0);
      const d = c.getImageData(0, 0, k.width, k.height).data; let y = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 60) { y = Math.floor(i / 4 / k.width); break; } t = Math.max(20, -(a.box.y + y / u)) * (a.unit || .5); m.set(key, t); return t;
    }
    /* Where the head of a soldier or hero ends: bars, stars and words go above it */
    head(u) { return u.y - this.tall(u.hero ? 'hero' : 'troop', u.hero ? u.look : u.art) - (u.z || 0) - (u.fly ? SKY : 0); }
    /* Nobody flips like a sheet of paper: whoever turns gets narrow first. Returns how wide it looks, below zero facing left. */
    turn(q, dt) { const to = q.toward || q.face; if (q.vf === undefined) q.vf = to; const d = to - q.vf, s = dt * 11; q.vf = Math.abs(d) <= s ? to : q.vf + Math.sign(d) * s; const w = Math.sin(q.vf * Math.PI / 2); return Math.abs(w) < .4 ? (to < 0 ? -.4 : .4) : w; }
    /* o: flip, r (turn), sx, sy, a (opacity), flash 0..1, tint colour, ta (tint strength), sk (sway) */
    put(s, x, y, o) {
      const c = this.c; if (!s.img.width) return; if (!o) { c.drawImage(s.img, x - s.ox, y - s.oy, s.w, s.h); return; } c.save(); c.translate(x, y); if (o.sk) c.transform(1, 0, o.sk, 1, 0, 0); if (o.flip) c.scale(-1, 1); if (o.r) c.rotate(o.r); const sx = o.sx ?? 1, sy = o.sy ?? sx; if (sx !== 1 || sy !== 1) c.scale(sx, sy); if (o.a !== undefined) c.globalAlpha *= clamp(o.a, 0, 1); c.drawImage(s.img, -s.ox, -s.oy, s.w, s.h);
      if (o.flash > 0) { const a = c.globalAlpha; c.globalAlpha = a * Math.min(.8, o.flash); c.drawImage(this.tinted(s, '#ffffff'), -s.ox, -s.oy, s.w, s.h); c.globalAlpha = a; } if (o.tint) { c.globalAlpha *= o.ta ?? .5; c.drawImage(this.tinted(s, o.tint), -s.ox, -s.oy, s.w, s.h); } c.restore();
    }
    shade(x, y, rx, a = .3) { const c = this.c; c.fillStyle = `rgba(28,24,4,${a})`; c.beginPath(); c.ellipse(x, y, rx, rx * .4, 0, 0, TAU); c.fill(); }

    /* One moving part of a prop or of the castle: flags, wheels, flames, smoke */
    part(p, X, Y, U, m, key, S) {
      if (p.smoke) { this.chimney(p, X + p.x * U * m, Y + p.y * U); return; } const q = p.move(S); if (q.a === 0) return; const n = p.frames || 1, k = q.k === undefined ? 0 : q.k - Math.floor(q.k), i = n > 1 ? Math.floor(k * n) % n : 0, s = this.still(`${key}.${p.key || p.id}.${i}`, p.box, U, c => p.draw(c, p.still ? i / (n - 1) : i / n), p.rim), x = X + (p.x + (q.x || 0)) * U * m, y = Y + (p.y + (q.y || 0)) * U;
      if (p.glow) this.shine(x, y + (p.glow[2] || 0) * U, p.glow[1] * U * (1 + (q.flare || 0) * .9), p.glow[0], .5); this.put(s, x, y, { flip: (q.flipBy < 0) !== (m < 0), r: q.r, sx: q.sx, sy: q.sy, a: q.a });
    }
    chimney(p, x, y) { if (R() < this.dt / (p.smoke.every || .5)) this.add({ k: 'smoke', x: x + rr(-2, 2), y, vz: rr(16, 28), vx: rr(2, 9), T: rr(1.6, 2.6), s: rr(4, 7), col: p.smoke.col, seed: R() * 9 }); }

    /* ---- One frame ---- */
    draw(dt, ui = {}) { if (!this.b || !this.board) return; if (this.t - this.cache.now > 1) this.cache.tidy(this.t); this.settle(dt); try { this.scene(dt, ui); } finally { this.unsettle(); } }
    scene(dt, ui) {
      const c = this.c, b = this.b; this.dt = dt; this.t += dt; if (!(b.clock > 0)) this.ft += dt; this.prepare();
      this.shake = Math.max(0, this.shake - dt * 22); this.jolt = Math.max(0, this.jolt - dt * 2.4); const S = this.S * this.dpr, qx = this.shake ? (R() - .5) * this.shake : 0, qy = this.shake ? (R() - .5) * this.shake : 0;
      c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = this.board.biome.base; c.fillRect(0, 0, this.cv.width, this.cv.height); c.setTransform(S, 0, 0, S, this.cv.width / 2 - (this.cam.x + qx) * S, this.cv.height / 2 - (this.cam.y + qy) * S);
      c.drawImage(this.board.img, W.x0, W.y0, W.w, W.h); this.ground(dt, ui);
      // everything that stands up, back to front
      const list = []; for (const q of this.board.live) list.push([q.y, () => this.prop(q)]); if (b.map.throne) list.push([b.map.throne[1], () => this.throne(dt)]);
      for (const p of b.plots) list.push(p.tower ? [p.tower.y, () => this.tower(p.tower, dt)] : [p.y - 8, () => this.plot(p, ui)]);
      for (const f of b.foes) if (!f.dead) { const fly = this.aloft(f); if (!f.leap) this.shade(f.x, f.y + 1, (f.big ? 30 : 13) * f.scale * (fly ? .9 : 1) * (1 - (f.sink || 0)), fly ? .26 : .3); if (!fly) list.push([f.y, () => this.foe(f, dt)]); }
      const air = []; for (const f of b.foes) if (!f.dead && this.aloft(f)) air.push([f.y, () => this.foe(f, dt)]);
      for (const u of b.units) if (!u.dead && !(u.dark > 0)) { this.shade(u.x, u.y + 1, (u.hero ? 17 : 12) * (u.z ? 1 - Math.min(.5, u.z / 130) : 1), u.fly ? .24 : .3); (u.fly ? air : list).push([u.y + (u.hero ? .5 : 0), () => this.unit(u, dt)]); }
      for (const q of this.fx) if (q.k === 'corpse') list.push([q.y, () => this.corpse(q)]); else if (q.low) list.push([q.y - 2, () => this.puff(q)]); for (const q of this.pets) { this.pet(q, dt); if (q.away < 1) list.push([q.y, () => this.drawPet(q)]); }
      if (this.guest) list.push([this.guest.y, () => this.visitor(dt)]); list.push([b.map.goal[1], () => this.gate()]); list.sort((p, q) => p[0] - q[0]); for (const q of list) q[1]();
      this.behind(); air.sort((p, q) => p[0] - q[0]); for (const q of air) q[1]();
      for (const p of b.plots) if (p.tower && p.tower.beam && !(p.tower.stop > 0)) this.beam(p.tower);
      for (const s of b.shots) this.shot(s, dt); for (const z of b.zones) if (z.kind === 'cloud') this.stormCloud(z);
      this.particles(dt); for (const l of this.board.lights) this.shine(l.x, l.y, l.r * (1 + Math.sin(this.t * 7 + l.x) * .06 + Math.sin(this.t * 17 + l.y) * .03), l.c, l.a * .7);
      for (const u of b.units) if (!u.dead && !(u.dark > 0) && (u.hero || u.hp < u.max - .5)) this.bar(u.m.x, this.head(u) - (u.hero ? 9 : 7), u.hp / u.max, u.hero ? 36 : 24, u.hero ? 'hero' : 'ally', null, u.m.bar);
      for (const f of b.foes) if (!f.dead && !f.hidden && !(f.rising > 0) && (f.hp < f.max - .5 || f.boss)) this.bar(f.m.x, f.y - (f.hen > 0 ? 34 : f.h * f.scale + 11) - SKY * this.alt(f), f.hp / f.max, f.boss ? 64 : f.big ? 46 : 25, 'foe', f, f.m.bar);
      this.climate(dt); this.birds(dt); if (b.clock > 0) this.stopped(b.clock); LS.wall.draw(this); if (ui.target) { const [x, y] = ui.target.at || [-999, 0]; if (x > -900) this.range(x, y, ui.target.r, ui.target.ok ? '#ffe27a' : '#ff6a52'); } c.setTransform(1, 0, 0, 1, 0, 0);
    }
    aloft(f) { return f.fly && !(f.hen > 0) && !f.low; }
    /* 0 on the ground, 1 in the sky: whoever takes off or is brought down needs a moment for it */
    alt(f) { return f.alt === undefined ? (this.aloft(f) ? 1 : 0) : f.alt; }

    ground(dt, ui) {
      const c = this.c, b = this.b, B = this.board; if (!B.biome.dusk && !this.calm) for (const q of this.shades) { q.x += q.v * dt; if (q.x - q.w > W.x0 + W.w) { q.x = W.x0 - q.w; q.y = rr(W.y0, W.y0 + W.h); } c.globalAlpha = .15; const g = this.dark || (this.dark = this.soft()); c.drawImage(g, q.x - q.w / 2, q.y - q.w * .24, q.w, q.w * .48); c.globalAlpha = 1; }
      if (!B.biome.lava) { c.strokeStyle = '#ffffff'; c.lineWidth = 1.7; c.lineCap = 'round'; for (const [x, y, ph, dx, dy] of B.ripples) { const k = (this.t * .34 + ph) % 1, a = Math.sin(k * Math.PI) * .7; if (a < .06) continue; const q = (k - .5) * 26; c.globalAlpha = a; c.beginPath(); c.moveTo(x + dx * q - 6, y + dy * q); c.quadraticCurveTo(x + dx * q, y + dy * q - 2.6, x + dx * q + 6, y + dy * q); c.stroke(); } c.globalAlpha = 1; } else for (const [x, y, ph] of B.ripples) { const k = (this.t * .4 + ph) % 1; c.globalAlpha = Math.sin(k * Math.PI) * .8; c.fillStyle = '#ffe27a'; c.beginPath(); c.ellipse(x, y, 2 + k * 5, 1 + k * 2.6, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
      this.decals = this.decals.filter(d => (d.t += dt) < d.T); for (const d of this.decals) { if (d.k === 'split') { this.split(d); continue; } c.save(); c.globalAlpha = Math.min(1, (d.T - d.t) / 2) * .36; c.translate(d.x, d.y); c.scale(1, .62); if (d.k === 'crack') { c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + d.x; c.moveTo(0, 0); c.lineTo(Math.cos(a) * d.r * .5, Math.sin(a) * d.r * .5); c.lineTo(Math.cos(a + .3) * d.r, Math.sin(a + .3) * d.r); } c.stroke(); } else if (d.k === 'wet') { for (const [k, col, a] of [[1, '#2f6f9e', .8], [.8, '#4fa3d8', .9], [.5, '#8fd0f0', .7]]) { c.globalAlpha = Math.min(1, (d.T - d.t) / 2, d.t * 4) * a * .5; c.fillStyle = col; c.beginPath(); for (let i = 0; i <= 40; i++) { const p = i / 40 * TAU, q = d.r * k * (1 + Math.sin(p * 4 + d.x) * .07 + Math.sin(p * 3 + d.y) * .09); c.lineTo(Math.cos(p) * q * 1.25, Math.sin(p) * q * .92); } c.fill(); } } else { c.fillStyle = INK; c.globalAlpha *= .6; for (const k of [1, .76, .48]) { c.beginPath(); for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU, q = d.r * k * (1 + Math.sin(a * 5 + d.x) * .08 + Math.sin(a * 3 + d.y) * .07); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); } } c.restore(); }
      this.trail(); for (const z of b.zones) this.puddle(z); for (const q of ui.rings || []) this.range(q.x, q.y, q.r, q.col, 1);
      const pin = (x, y, a) => this.put(this.icon('flag', .46), x + 5, y - 14, { a, sk: Math.sin(this.t * 5) * .06 }); if (ui.sel && ui.sel.tower && ui.sel.tower.flag) pin(...ui.sel.tower.flag, 1); if (this.mark && (this.mark.t += dt) < 1.1) pin(this.mark.x, this.mark.y, 1 - this.mark.t / 1.1);
      const h = b.hero, loop = (x, y, r, col, w, dash) => { c.save(); c.strokeStyle = 'rgba(30,20,0,.45)'; c.lineWidth = w + 2; c.beginPath(); c.ellipse(x, y + 1, r, r * .47, 0, 0, TAU); c.stroke(); c.strokeStyle = col; c.lineWidth = w; if (dash) { c.setLineDash([8, 5]); c.lineDashOffset = -this.t * 26; } c.stroke(); c.restore(); };
      if (h && !h.dead && h.m) loop(h.m.x, h.y, 19, ui.heroSel ? '#ffe27a' : 'rgba(120,214,255,.85)', ui.heroSel ? 3.4 : 2.2, ui.heroSel); const m = ui.sel && (ui.sel.foe || ui.sel.unit); if (m && !m.dead && !m.hero && m.m) loop(m.m.x, m.y, m.big ? 36 : 18, ui.sel.foe ? '#ff7a5a' : '#b4f57a', 2.6, true);
      for (const u of b.units) if (u.hold > 0 && !u.dead) this.shine(u.x, u.y - 14, 30, '#ffd84a', .5);
    }
    /* A split that runs along the road: first glowing, then only dark */
    split(d) {
      const c = this.c, L = Math.hypot(d.x2 - d.x, d.y2 - d.y), nx = -(d.y2 - d.y) / L, ny = (d.x2 - d.x) / L, k = Math.min(1, d.t / .16), hot = Math.max(0, 1 - d.t / 1.5), pt = (p, w) => { const j = Math.sin(p * 21 + d.seed) * 5 + Math.sin(p * 47 + d.seed * 2) * 3; return [lerp(d.x, d.x2, p * k) + nx * (j + w), lerp(d.y, d.y2, p * k) + ny * (j + w) * .7]; };
      const shape = q => { c.beginPath(); for (let i = 0; i <= 12; i++) c.lineTo(...pt(i / 12, Math.sin(Math.min(1, i / 12 * 1.1) * Math.PI) * q + .6)); for (let i = 12; i >= 0; i--) c.lineTo(...pt(i / 12, -Math.sin(Math.min(1, i / 12 * 1.1) * Math.PI) * q - .6)); c.closePath(); }; c.save(); c.globalAlpha = Math.min(1, (d.T - d.t) / 1.4) * .9; shape(9); c.fillStyle = alpha(INK, .55); c.fill(); shape(6); c.fillStyle = '#1c0f08'; c.fill();
      if (hot > 0) { c.globalAlpha = hot; shape(5); c.fillStyle = '#ff6a1c'; c.fill(); shape(2.6); c.fillStyle = '#ffd23a'; c.fill(); c.restore(); for (const p of [.15, .5, .85]) this.shine(...pt(p, 0), 38, '#ff8a2c', hot * .7); } else c.restore();
    }
    soft() { const g = canvas(128, 64), c = g.getContext('2d'); for (const [x, y, r] of [[44, 34, 30], [74, 28, 34], [94, 38, 24], [58, 42, 26]]) { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(10,30,0,.9)'); q.addColorStop(.6, 'rgba(10,30,0,.6)'); q.addColorStop(1, 'rgba(10,30,0,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 64); } return g; }
    /* Where a road comes into view, far enough in for a button to fit */
    entry(road, pad = 16) { const [ex, ey] = LS.wall.reach(this), [x0, y0] = this.toBoard(ex, ey), [x1, y1] = this.toBoard(this.w - ex, this.h - ey), m = pad / this.S; for (let d = 0; d < road.len * .5; d += 8) { const q = road.at(d); if (q.x > x0 + m && q.x < x1 - m && q.y > y0 + m && q.y < y1 - m) return d; } return 0; }
    range(x, y, r, col = '#8fe0ff', a = 1) { const c = this.c; c.save(); c.globalAlpha = a; c.beginPath(); c.ellipse(x, y, r, r / TILT, 0, 0, TAU); c.fillStyle = alpha(col, .16); c.fill(); c.lineWidth = 5; c.strokeStyle = 'rgba(30,24,0,.3)'; c.stroke(); c.lineWidth = 2.6; c.strokeStyle = col; c.stroke(); c.lineWidth = 2.6; c.strokeStyle = '#fff'; c.globalAlpha = a * .75; c.setLineDash([14, 26]); c.lineDashOffset = -this.t * 22; c.stroke(); c.restore(); }

    /* ---- Scenery ---- */
    prop(q) { const gust = q.sway ? (Math.sin(this.t * 1.5 + q.ph) * .016 + Math.sin(this.t * .55 - q.x * .006) * .022) * q.sway * (this.calm ? .3 : 1) : 0; this.put(q.spr, q.x, q.y, { flip: q.m < 0, sk: gust }); if (q.parts) for (const z of q.parts) this.part(z, q.x, q.y, .5 * q.s, q.m, 'p.' + q.id + Math.round(q.s * 20), { t: this.t + q.ph }); }
    gate() {
      const b = this.b, [x, y] = b.map.goal, D = LS.gate[b.map.gate || (b.map.finale ? 'beacon' : 'house')], hurt = b.lives >= 14 ? 0 : b.lives >= 6 ? 1 : 2, j = this.jolt, c = this.c; if (this.gateWas !== hurt || this.gateD !== D) { this.gateWas = hurt; this.gateD = D; this.gateParts = D.parts(hurt); }
      c.fillStyle = 'rgba(28,24,4,.28)'; c.beginPath(); c.ellipse(x, y + 4, D.box.w * GATE * .5, 17, 0, 0, TAU); c.fill(); c.save(); c.translate(Math.sin(this.t * 60) * j * 3, 0); this.put(this.still('gate.' + hurt, D.box, GATE, g => D.draw(g, hurt)), x, y, { flash: j * .35 }); for (const z of this.gateParts) this.part(z, x, y, GATE, 1, 'gate', { t: this.t }); c.restore(); if (b.map.gate) this.shine(x, y - 70, 230 + Math.sin(this.t * 3) * 6, '#ffb84a', .2);
    }
    /* Nib came along after the fourth level. He holds the lamp beside the gate, hides when it gets close, and never fights. */
    nib(b) { const m = b.map.nib; if (!m || b.run) return null; const q = { x: m[0], y: m[1], face: m[2] || 1, id: LS.save.won(14) ? 'nibguard' : b.n >= LS.upper ? 'nibember' : 'nib', fear: 0, h: 74 }; for (const id of [q.id, 'nibafraid']) for (let i = 0; i < FRAMES.idle; i++) this.sprite('folk', id, 'idle', i); return q; }
    visitor(dt) {
      const g = this.guest, b = this.b, [x, y] = b.map.goal, won = b.state === 'won' && !this.act, near = b.state === 'play' && b.foes.some(f => !f.dead && !f.hidden && Math.abs(f.x - x) < 210 && Math.abs(f.y - y) < 170); g.fear = clamp(g.fear + (near && !this.act ? dt * 5 : -dt * 1.6), 0, 1); const shy = g.fear > .5, id = shy ? 'nibafraid' : g.id, N = this.frames(LS.folk[id], 'idle'), talk = this.act ? this.act.speaks(g) : g.word > 0 || won; if (g.word > 0) g.word -= dt;
      const i = Math.floor(this.t * (shy ? 1.5 : .8) * N) % N, w = this.turn(g, dt), up = won || g.hop > 0 ? Math.abs(Math.sin(this.t * 7)) * 9 : 0; if (g.hop > 0) g.hop -= dt; this.shade(g.x, g.y + 1, 12 * (1 - up / 40), .3); this.put(this.sprite('folk', id, talk && Math.sin(this.t * 24) > -.2 ? 'idle!' : 'idle', i), g.x + (shy ? Math.sin(this.t * 52) * .9 : 0), g.y - up, { flip: w < 0, sx: Math.abs(w) * (1 + g.fear * .05), sy: 1 - g.fear * .07 }); if (!shy && g.id !== 'nibguard') this.shine(g.x + 13 * Math.sign(w), g.y - 14 - up, g.id === 'nibember' ? 62 : 40, g.id === 'nibember' ? '#ff9a3c' : '#ffd27a', .42 + Math.sin(this.t * 8) * .05);
    }
    /* The King Below on his seat. When his own wave comes the seat is empty. */
    throne(dt) {
      const [x, y, s = 1] = this.b.map.throne, K = this.b.king, D = LS.props.throne, a = LS.sitter; this.put(this.still('throne', D.box, .5 * s, g => D.draw(g, LS.util.rng(5), 0)), x, y); for (const z of D.parts) this.part(z, x, y, .5 * s, 1, 'throne', { t: this.t }); if (!K || K.up) return;
      if (K.pose > 0) K.pose -= dt; const anim = K.pose > 0 ? 'order' : 'idle', n = a.frames[anim], i = anim === 'idle' ? Math.floor(this.t * .5 * n) % n : clamp(Math.floor((1 - K.pose / 1.3) * n), 0, n - 1), p = a.pose(anim, i / n);
      const q = this.cache.get('sit.' + anim + i) || (() => { const k = cutout(a.box, a.unit, this.res, g => a.draw(g, p), { rim: 1, over: g => a.over(g, p) }); this.cache.set('sit.' + anim + i, k); return k; })(); this.put(q, x, y - 8 * s); if (K.pose > .3) this.shine(x + 60, y - 100, 60, '#ff8a2c', .7);
    }
    /* The nearest spot beside the road, for whoever must not stand on it */
    verge(x, y) { const q = this.b.closest(x, y), r = 52, dx = x - q.x, dy = y - q.y, d = Math.hypot(dx, dy) || 1; return d >= r ? [x, y] : [q.x + dx / d * r, q.y + dy / d * r]; }
    /* Animals: graze, wander a few steps, hop when you click them */
    pet(q, dt) {
      if (q.up > 0) q.up = Math.max(0, q.up - dt * 2.4); if (q.away > 0) { q.away += dt; if (q.away > 9) { q.away = 0; q.x = q.hx; q.y = q.hy; } return; } if (q.go) { const dx = q.go[0] - q.x, dy = q.go[1] - q.y, d = Math.hypot(dx, dy), s = 26 * dt; if (d < s + 1) { q.go = null; q.wait = rr(2, 7); } else { q.x += dx / d * s; q.y += dy / d * s; q.pace += s; if (Math.abs(dx) > 1) q.face = Math.sign(dx); } return; }
      q.wait -= dt; if (q.wait <= 0) { const a = R() * TAU; q.go = this.verge(q.hx + Math.cos(a) * rr(8, 30), q.hy + Math.sin(a) * rr(4, 15)); }
    }
    drawPet(q) { const D = LS.critters[q.id]; if (!D) return; const mv = !!q.go || q.away > 0, k = mv ? (q.away > 0 ? this.t * 3 : q.pace / 20) % 1 : 0, i = Math.floor(k * 8) % 8, s = this.still(`pet.${q.id}.${mv ? i : 'x'}`, D.box, .5, g => D.draw(g, i / 8, mv)), z = (D.hop && q.go ? Math.sin(k * Math.PI) * 9 : 0) + Math.sin(q.up * Math.PI) * 16 + q.away * 120; this.shade(q.x, q.y + 1, 11, .26); this.put(s, q.x + q.away * 90 * q.face, q.y - z, { flip: q.face < 0 }); }
    poke(x, y) { const g = this.guest; if (g && Math.abs(g.x - x) < 24 && y < g.y + 9 && y > g.y - 54) return 'nib'; const q = this.pets.find(p => !p.away && Math.abs(p.x - x) < 20 && y < p.y + 8 && y > p.y - 30); if (!q || q.up > 0) return null; const D = LS.critters[q.id]; q.up = 1; if (D.flee) { q.away = .01; q.go = null; } this.word(q.x, q.y - 34, D.say, '#fff', 17, 1); return q.id; }
    birds(dt) {
      const f = this.flock, B = this.board.biome, bat = B.cave; if (this.calm || B.lava || B.marble) return; if (!f.list.length) { if ((f.wait -= dt) <= 0) { const m = R() < .5 ? 1 : -1, y = rr(60, 560), n = 2 + (R() * 4 | 0); f.list = Array.from({ length: n }, (_, i) => ({ x: (m > 0 ? W.x0 : W.x0 + W.w) - m * Math.ceil(i / 2) * 34, y: y + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 17, m, p: R() })); f.wait = rr(12, 24); } return; }
      for (const q of f.list) { q.x += q.m * 88 * dt; q.p += dt * 2.3; const s = this.art('shotArt', bat ? 'flutter' : 'bird', Math.floor(q.p * 8) % 8), y = q.y + Math.sin(this.t * 1.4 + q.p) * 4; this.shade(q.x + 26, q.y + 120, 7, .1); this.put(s, q.x, y, { flip: q.m < 0, sx: 1.1 }); } f.list = f.list.filter(q => q.m > 0 ? q.x < W.x0 + W.w + 60 : q.x > W.x0 - 60);
    }

    /* ---- Towers ---- */
    plot(p, ui) { const D = LS.towerArt.plot, on = ui.hover === p || (ui.sel && ui.sel.plot === p), s = this.still('plot', D.box, TU, g => D.base(g, 1, 0)); if (on || ui.nudge) this.shine(p.x, p.y - 6, 74, '#ffe27a', on ? .6 : .34 + Math.sin(this.t * 4) * .2); const y = p.y - (ui.nudge && !on ? Math.abs(Math.sin(this.t * 3 + p.i)) * 3 : 0); this.put(s, p.x, y, on ? { flash: .2 } : undefined); for (const q of D.parts()) this.part(q, p.x, y, TU, 1, 'plot', { t: this.t + p.x * .013, kick: on ? .6 : 0 }); }
    /* Towers are tall. Whoever is behind one still shimmers through, so nobody gets lost there. */
    behind() {
      const b = this.b, list = []; for (const p of b.plots) if (p.tower) list.push(p.tower); if (!list.length) return;
      for (const q of b.foes.concat(b.units)) { if (q.dead || !q.ghost || q.hidden || q.dark > 0) continue; let k = 0; for (const t of list) if (q.y < t.y && q.y > t.y - this.loft(t)) k = Math.max(k, clamp((56 - Math.abs(q.x - t.x)) / 18, 0, 1)); if (k > .02) { const [s, x, y, o] = q.ghost; this.put(s, x, y, { ...o, a: (o.a ?? 1) * k * .5 }); } }
    }
    loft(t) { return t.type === 'sword' ? [84, 108, 124, 124, 112][t.m ? 2 + t.m : t.lv - 1] : t.type === 'archer' ? [104, 140, 156, 160, 156][t.m ? 2 + t.m : t.lv - 1] : LS.muzzle(t)[1] + 20; }
    /* What only the picture needs to know about a tower */
    life(t) { return t.v || (t.v = { t: R() * 9, aim: .5, door: 0 }); }
    tower(t, dt) {
      const c = this.c, b = this.b, v = this.life(t), stage = t.lv + t.m * 3; if (v.stage !== stage) { v.stage = stage; if (!t.m) for (const m of t.lv < 3 ? [0] : [1, 2]) this.readyTower(t.type, Math.min(3, t.lv + 1), m); }
      const age = b.time - t.born, held = t.stop > 0, x = t.x, y = t.y; if (!held && !(b.clock > 0)) v.t += dt * (t.hasteT > 0 ? 1.7 : 1) * (t.dust > 0 ? .55 : 1); if (v.jerk > 0) v.jerk = Math.max(0, v.jerk - dt * 5); v.aim += (t.tilt - v.aim) * Math.min(1, dt * 10); v.door = Math.max(0, v.door - dt);
      if (t.fresh && age < BUILD) { LS.towerDraw(this.kit, TU, x, y, 'site', 1, 0, { t: v.t, kick: 0, open: 0, load: 1, face: 1, aim: .5 }); if (R() < dt * 9) this.burst('dust', x + rr(-28, 28), y + rr(-4, 10), .6, .35, rr(0, 40)); if (R() < dt * 14) this.bits(x + rr(-24, 24), y, rr(10, 60), ['#cf9a55', '#a86f38', '#aab0b4'], 1, 70); this.bar(x, y - 112, age / BUILD, 44, 'ally'); return; }
      const q = age - (t.fresh ? BUILD : 0), pop = q < .36 ? ease.back(clamp(q / .36, 0, 1)) : 1, solo = t.type !== 'sword'; if (t.fresh && !v.done) { v.done = true; this.burst('dust', x, y, 1.75, .5); this.ring(x, y, 68, '#fff3d8', .4, 6); }
      const give = (p, a) => p > 0 && p < 1 ? -Math.sin(p * TAU) * (1 - p) * a : 0, j = give(1 - clamp(t.kick, 0, 1), GIVE[t.type]) + give(1 - v.door / .75, .05); // the whole tower gives a little when it fires, or when its door flies open
      c.save(); if (pop !== 1 || j) { c.translate(x, y); c.scale(lerp(1.2, 1, pop) * (1 - j * .6), lerp(.62, 1, pop) * (1 + j)); c.translate(-x, -y); } if (v.jerk > 0) c.translate(Math.sin(this.t * 70) * v.jerk * 4, 0); this.veil = held ? VEIL[t.stopBy] || null : null;
      LS.towerDraw(this.kit, TU, x, y, t.type, t.lv, t.m, {
        t: v.t, kick: ease.out(clamp(t.kick, 0, 1)), open: clamp(Math.min(v.door * 5, (.75 - v.door) * 8), 0, 1), load: t.s.rate ? clamp(t.cd > t.s.rate - .2 ? 1 : 1 - t.cd / t.s.rate, 0, 1) : 1, face: t.face, turn: (v.face = t.face, this.turn(v, held ? 0 : dt)), aim: v.aim, beam: t.beam ? .3 + t.ramp * .7 : 0, away: t.away > 0 ? 1 : 0,
        crew: (w, i, n) => { const a = n === 1 ? Math.max(t.act[0], t.act[1]) : t.act[i]; if (!solo || !(a >= 0) || held) { const rest = (v.t * .9 + i * 4.3) % (8.6 + i * 1.7), hop = b.state === 'won' && !held ? Math.abs(Math.sin(v.t * 6 + i * 1.3)) * 8 : 0, breath = held ? 0 : Math.sin(v.t * 4.6 + i * 2) * .016; return { anim: rest < 1.6 && !held && !hop ? 'fidget' : 'idle', i: rest < 1.6 && !held && !hop ? Math.floor(rest / 1.6 * FRAMES.fidget) : Math.floor(v.t * 9.6 + i * 3.3) % FRAMES.idle, y: -hop, sx: 1 - breath * .6, sy: 1 + breath + hop * .004, sk: held ? 0 : Math.sin(v.t * 1.6 + i * 2.6) * .018 }; }
          const w1 = Math.min(1, a / LET), w2 = clamp((a - LET) / (1 - LET), 0, 1), up = Math.sin(w2 * Math.PI) * (1 - w2 * .4); return { anim: 'attack', i: Math.min(FRAMES.attack - 1, Math.floor(a * FRAMES.attack)), x: w2 > 0 ? up * 3.4 : -w1 * 2.6, y: w2 > 0 ? -up * 8.5 : w1 * 2.4, r: w2 > 0 ? up * .13 : -w1 * .07, sy: w2 > 0 ? 1 + up * .05 : 1 - w1 * .06 }; }
      }); this.veil = null; c.restore();
      if (t.hasteT > 0) { this.shine(x, y - 48, 76, '#ff9a3c', .3 + Math.sin(this.t * 9) * .08); if (R() < dt * 9) this.add({ k: 'spark', x: x + rr(-30, 30), y, z: rr(10, 80), vz: rr(40, 90), T: .5, col: '#ffb24a' }); } else if (t.light > 0 && R() < dt * 3) this.add({ k: 'star', x: x + rr(-30, 30), y, z: rr(4, 70), vz: 26, T: .8, s: rr(2, 4), vr: 3, col: '#cfe0ff' });
      if (t.dust > 0 && R() < dt * 16) this.add({ k: 'star', x: x + rr(-38, 38), y, z: rr(40, 120), vz: -26, vx: rr(-8, 8), T: 1.1, s: rr(1.6, 3.4), vr: 3, col: '#ffe08a' });
      if (held) this.shut(t, v, dt);
    }
    /* What is keeping a tower quiet */
    shut(t, v, dt) {
      const x = t.x, y = t.y, by = t.stopBy, up = Math.min(1, (t.stopT - t.stop) * 6), H = this.loft(t);
      if (by === 'ice') { const s = this.art('shotArt', 'ice', 0); this.put(s, x - 34, y + 11, { sx: 1.3 * up }); this.put(s, x + 36, y + 13, { flip: true, sx: 1.1 * up }); }
      else if (by === 'web') { const k = 1 - t.stop / t.stopT, s = this.art('shotArt', 'web', Math.min(4, Math.floor(k * 5))), q = ease.back(up) * (1 + (v.jerk || 0) * .06); this.put(s, x, y + 6, { sx: q * .98, sy: q * clamp(H / 124, .85, 1.2), sk: Math.sin(this.t * 2.4) * .012 }); }
      else if (by === 'fire') { for (const [dx, dy, s, q] of [[-34, 2, 15, 0], [30, 4, 17, 2], [-10, 9, 19, 4], [14, -6, 13, 1], [-22, -H * .45, 11, 3], [20, -H * .62, 12, 5]]) this.flame(x + dx, y + dy, s * up * (.84 + Math.sin(this.t * 14 + q * 2) * .2) * Math.min(1, t.stop * 2)); this.shine(x, y - 30, 88, '#ff7a2c', .42); if (R() < dt * 12) this.add({ k: 'puff', x: x + rr(-20, 20), y, z: rr(40, H), vz: rr(40, 70), T: .9, s: rr(6, 11), col: '#4a4046' }); }
      else if (by === 'wind') { const c = this.c; c.save(); c.lineCap = 'round'; for (let i = 0; i < 5; i++) { const p = (this.t * 1.5 + i * .23) % 1, a = Math.sin(p * Math.PI) * up, yy = y - 14 - i * H * .2, w = 52 + (i % 2) * 14; for (const [col, lw, al] of [[INK, 5.4, .4], ['#f2fffb', 2.8, .95]]) { c.globalAlpha = a * al; c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.ellipse(x, yy, w, w * .26, 0, p * TAU, p * TAU + 2.2); c.stroke(); } } c.restore(); }
      else if (by === 'quake') { for (let i = 0; i < 4; i++) { const p = this.t * 4.4 + i * TAU / 4; this.tinyStar(x + Math.cos(p) * 34, y - H - 2 + Math.sin(p) * 9, 6, '#ffe27a'); } if (R() < dt * 8) this.add({ k: 'puff', x: x + rr(-40, 40), y: y + rr(-4, 8), z: 2, vz: 16, T: .6, s: rr(4, 8), col: '#cdb88f' }); }
      else for (let i = 0; i < 4; i++) { const p = this.t * 2.8 + i * 1.6, s = this.sprite('foe', 'bat', 'walk', Math.floor(this.t * 20 + i * 3) % 12); this.put(s, x + Math.cos(p) * 46, y - 76 + Math.sin(p) * 20, { flip: Math.sin(p) > 0, sx: .62 }); }
    }
    beam(t) {
      const c = this.c, f = t.beam; if (!f || f.dead) return; const x0 = t.x, y0 = t.y - LS.muzzle(t)[1], x1 = f.x, y1 = f.y - f.h * .5 - (this.aloft(f) ? SKY : 0), k = .4 + t.ramp * .6, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; c.save(); c.lineCap = 'round';
      for (const [w, col, a] of [[16 * k, '#6a35d6', .55], [10 * k, '#b48cff', .9], [4 * k, '#ffffff', 1]]) { c.strokeStyle = col; c.globalAlpha = a; c.lineWidth = w; c.beginPath(); for (let i = 0; i <= 16; i++) { const p = i / 16, s = Math.sin(p * 12 - this.t * 22) * 3 * Math.sin(p * Math.PI), x = x0 + dx * p + nx * s, y = y0 + dy * p + ny * s; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } c.restore();
      this.shine(x1, y1, 26 + 24 * t.ramp, '#b48cff', .9); this.shine(x0, y0, 24, '#d9c4ff', .9); if (R() < this.dt * 20) this.sparks(x1, y1, 0, 1, '#e9ddff', 140); if (R() < this.dt * 6) this.burst('magic', x1 + rr(-8, 8), y1 + rr(-8, 8), .5, .24);
    }

    /* ---- Figures ---- */
    foeSprite(f) {
      if (f.hen > 0) return this.art('bits', 'hen', Math.floor(f.pace / 26 * 8) % 8); const id = f.look || f.type, a = LS.foeArt[id], t = this.ft, once = (n, k) => this.sprite('foe', id, n, clamp(Math.floor(k * this.frames(a, n)), 0, this.frames(a, n) - 1)), loop = (n, k) => { const N = this.frames(a, n); return this.sprite('foe', id, n, ((Math.floor(k * N) % N) + N) % N); };
      if (this.act && !(f.rising > 0)) { const n = f.fly && !f.low ? 'walk' : 'idle'; return loop(this.act.speaks(f) ? n + '!' : n, this.t * (n === 'walk' ? FLAP[id] || 1.3 : .8) + f.id * .31); } // everybody listens
      if (f.rising > 0 && a.frames && a.frames.pile) { const q = 1 - f.rising / f.riseT; return once('pile', f.grave ? q : q < .14 ? 1 - q / .14 : q < .5 ? 0 : (q - .5) / .5); } // a heap of bones, for now
      if (f.type === 'boulder' && f.mode === 'roll') return loop('roll', f.pace / 150); if (f.type === 'crusher' && f.mode === 'hot') return loop('hot', t * 1.4);
      if (f.sp) return once('special', f.sp.p < .6 ? f.sp.p / 1.2 : .5 + (f.sp.p - .6) * 1.25); if (f.toss > 0) return once('attack', 1 - f.toss / .5); if (f.atk >= 0) return once('attack', f.atk);
      if (f.fly && !f.low) return loop('walk', t * (FLAP[id] || (f.big ? 1.3 : 2.1)) + f.id * .37); const m = f.m || { walk: f.moving, pace: f.pace }; if (m.walk) return loop('walk', m.pace / (a.step || 30)); return loop('idle', t * .8 + f.id * .31);
    }
    foe(f, dt) {
      if (f.leap) { this.thrown(f); return; } const want = this.aloft(f) ? 1 : 0, was = this.alt(f); f.alt = was + clamp(want - was, -dt * 5.5, dt * 2.4); if (f.landT > 0) f.landT -= dt;
      const c = this.c, s = this.foeSprite(f), fly = want > 0, held = f.stun > 0 || f.sleep > 0 || this.b.clock > 0, art = LS.foeArt[f.look || f.type], piled = f.rising > 0 && art.frames && art.frames.pile, sink = f.rising > 0 && f.grave && !piled ? f.rising / f.riseT : f.sink || 0, hit = Math.max(0, f.hit), m = f.m, y = f.y - SKY * ease.inOut(f.alt) - (fly && !held ? Math.sin(this.ft * 3 + f.id) * 4 * f.alt : 0), x = f.x, calm = !m.walk && !fly && !held && !(f.atk >= 0) && !f.sp && !(f.rising > 0), breath = calm ? Math.sin(this.ft * 5 + f.id) * .012 : 0; if (sink >= .98) { this.put(this.art('shotArt', 'mound', Math.floor(this.t * 9) % 4), f.x, f.y + 3); if (R() < dt * 12) this.bits(f.x, f.y, 4, ['#8a5a34', '#6b4426'], 1, 50); return; }
      const w = this.turn(f, held ? 0 : dt), thud = Math.max(0, f.landT || 0) / .2, o = { flip: w < 0, sx: f.scale * (1 + hit * .8 + thud * .22 - breath * .6) * Math.abs(w) * m.slim, sy: f.scale * (1 - hit * .8 - thud * .26 + breath), flash: hit * (f.big ? .9 : 1.9), sk: (fly ? -.7 : -1) * m.lean - m.p * (f.big ? .004 : .009) + (calm ? Math.sin(this.ft * 1.7 + f.id * 2) * .014 : 0) }; if (f.boss && this.b.level.echo) { o.tint = '#9a78ff'; o.ta = .34 + Math.sin(this.t * 2.6) * .07; this.shine(f.x, y - f.h * .45, f.h * .95, '#8a5cff', .3); if (R() < dt * 9) this.add({ k: 'smoke', x: f.x + rr(-24, 24), y: f.y - 2, z: rr(6, f.h * .8) + (fly ? SKY : 0), vx: -f.face * 14, vz: rr(8, 26), T: rr(.8, 1.4), s: rr(5, 10), col: '#a98cf0', seed: R() * 9 }); } if (f.charging) { o.r = .07; if (R() < dt * 22) this.burst('dust', f.x - f.face * 18, f.y, .4, .35); } else if (f.moving && !this.act && !fly && f.v > 76 && R() < dt * 5) this.add({ k: 'puff', low: true, x: f.x - f.face * 12, y: f.y, z: 2, vx: -f.face * 26, vz: 14, T: .4, s: 5, col: this.earth() });
      
      if (this.b.clock > 0) { o.tint = '#e6d8b0'; o.ta = .45; } else if (f.froze > 0) { o.tint = '#a9e2ff'; o.ta = .62; } else if (f.markT > 0) { o.tint = '#ff5a3a'; o.ta = .16 + Math.sin(this.t * 10) * .08; } else if (f.slows.wet && f.slows.wet.t > 0) { o.tint = '#8fc8ff'; o.ta = .3; } else if (f.acid.size) { o.tint = '#6fd02a'; o.ta = .3; } else if (f.poison) { o.tint = '#c46ae0'; o.ta = .26; }
      if (f.hasteT > 0) { this.shine(f.x, y - f.h * .4, f.h * .8, '#ff7a3a', .34); if (R() < dt * 6) this.add({ k: 'text', x: f.x + rr(-10, 10), y: y - f.h * .5, vz: 40, T: .5, str: '\u00bb', col: '#ffb27a', s: 15 }); }
      if (f.rising > 0 && !LIES[f.type]) { if (f.low) { const k = 1 - f.rising / f.riseT; o.r = Math.sin(this.t * 46) * .03 * k; if (R() < dt * 30) this.sparks(f.x + rr(-30, 30), f.y, rr(20, f.h * .8), 1, '#ffb24a', 150); this.shine(f.x, f.y - f.h * .5, 60 + 100 * k, '#ff6a2c', k); } }
      else if (f.rising > 0) { const k = f.rising / f.riseT; o.r = -ease.inOut(clamp(k * 1.6 - .3, 0, 1)) * 1.45; if (R() < dt * 40) this.add({ k: 'flame', x: f.x + rr(-34, 34), y: f.y + rr(-4, 8), vz: rr(30, 80), T: .6, s: rr(8, 15) }); this.shine(f.x, f.y - 30, 120, '#ff8a2c', .5 * (1 - k)); }
      if (sink > 0) { c.save(); c.beginPath(); c.rect(f.x - 90, f.y - 160, 180, 163); c.clip(); this.put(s, x, y + sink * 52, o); c.restore(); this.put(this.art('shotArt', 'mound', Math.floor(this.t * 12) % 4), f.x, f.y + 4, { sx: sink }); f.ghost = null; } else { this.put(s, x, y, o); f.ghost = fly ? null : [s, x, y, o]; }
      if (f.froze > 0 && !fly) { const q = this.art('shotArt', 'ice', 0), k = Math.min(1, f.froze * 5) * f.scale; this.put(q, f.x - (f.big ? 24 : 11), f.y + 5, { sx: .62 * k }); this.put(q, f.x + (f.big ? 26 : 12), f.y + 6, { flip: true, sx: .52 * k }); }
      if (f.roots > 0) { if (!f.rootT) f.rootT = this.t; this.put(this.art('shotArt', 'roots', 0), f.x, f.y + 5, { sx: f.scale * (f.big ? 1.35 : .82), sy: f.scale * (f.big ? 1.25 : .82) * ease.back(clamp((this.t - f.rootT) * 4, 0, 1)) * Math.min(1, f.roots * 5) }); } else f.rootT = 0;
      const top = y - (f.hen > 0 ? 30 : f.h * f.scale), up = fly ? SKY : 0;
      if (!(f.rising > 0)) this.shed(f, up, dt); if (f.type === 'crusher' && R() < dt * (f.mode === 'hot' ? 24 : 4 + f.heat * 10)) this.add({ k: 'puff', x: f.x - f.face * 26 + rr(-6, 6), y: f.y, z: rr(84, 96), vz: 60, vx: rr(-16, 16), T: .9, s: rr(7, 12), col: f.mode === 'hot' ? '#ffffff' : '#8b8490' });
      if (f.burn && R() < dt * 12) this.add({ k: 'flame', x: f.x + rr(-8, 8), y: f.y + 1, z: rr(4, f.h * .7) + up, vz: 40, T: .42, s: rr(5, 8) }); if ((f.acid.size || f.poison) && R() < dt * 9) this.add({ k: 'puff', x: f.x + rr(-9, 9), y: f.y + 1, z: rr(8, f.h) + up, vz: 28, T: .6, s: rr(2.4, 4.4), col: f.acid.size ? '#a6ec5a' : '#d99aee' });
      if (f.markT > 0) this.put(this.icon('mark', .26), f.x, top - 20, { r: this.t * 1.4 }); if (f.stun > 0) for (let i = 0; i < 3; i++) { const p = this.t * 5 + i * TAU / 3; this.tinyStar(f.x + Math.cos(p) * (f.big ? 26 : 14), top - 3 + Math.sin(p) * 4.4, 5, '#ffe27a'); } if (f.sleep > 0 && R() < dt * 3) this.add({ k: 'text', x: f.x + 8, y: top, vz: 24, vx: 9, T: 1.1, str: 'z', col: '#e9ddff', s: 18 }); if (f.back > 0 && R() < dt * 4) this.add({ k: 'text', x: f.x, y: top, vz: 28, T: .7, str: '!', col: '#ffe27a', s: 18 });
    }
    /* Somebody in the air on the way to its place on the road: turning over once, or coming down on a thread */
    thrown(f) {
      const q = f.leap; if (q.t < 0) return; if (q.deep) { this.climb(f, q); return; } const p = clamp((q.t + this.over) / q.T, 0, 1), x = lerp(q.x, f.x, p), y = lerp(q.y, f.y, p), z = lerp(q.z, f.fly ? SKY : 0, q.thread ? ease.out(p) : p) + q.up * 4 * p * (1 - p), id = f.look || f.type, c = this.c; f.alt = f.fly ? 1 : 0; f.ghost = null; this.shade(f.x, f.y + 1, 11 * p * f.scale, .3 * p);
      if (q.thread) { c.save(); c.strokeStyle = INK; c.globalAlpha = .5 * Math.min(1, (1 - p) * 4); c.lineWidth = 3; c.beginPath(); c.moveTo(x, y - z - 8); c.lineTo(x, y - 330); c.stroke(); c.strokeStyle = '#ffffff'; c.globalAlpha *= 1.8; c.lineWidth = 1.4; c.stroke(); c.restore(); }
      const s = f.fly || q.thread ? this.foeSprite(f) : this.sprite('foe', id, 'hurt', 0), mid = f.h * .45; c.save(); c.translate(x, y - z - mid); if (!f.fly && !q.thread) c.rotate(f.face * (1 - p) * -5.4); this.put(s, 0, mid, { flip: f.face < 0, sx: f.scale }); c.restore();
    }
    /* Out of a chasm: first two eyes in the dark, then the rest of it */
    climb(f, q) {
      const p = clamp((q.t + this.over) / q.T, 0, 1), k = ease.out(p), x = lerp(q.x, f.x, k), y = lerp(q.y, f.y, k), z = lerp(q.z, f.fly ? SKY : 0, k) + q.up * 4 * k * (1 - k), s = this.foeSprite(f), a = clamp(p * 6, 0, 1); f.ghost = null; f.alt = f.fly ? 1 : 0; this.put(s, x, y - z, { flip: f.face < 0, sx: f.scale * lerp(.72, 1, k), a, tint: '#1a0f2c', ta: .94 * (1 - k) ** .7, r: f.fly ? 0 : -f.face * .5 * Math.sin(k * Math.PI) }); if (p > .6 && R() < .3 && !f.fly) this.puffs(f.x, f.y + 2, 1, this.board.biome.sun, .7);
    }
    unit(u, dt) {
      const set = u.hero ? 'hero' : 'troop', id = u.hero ? u.look : u.art, a = LS[SETS[set]][id], once = (n, k) => this.sprite(set, id, n, clamp(Math.floor(k * this.frames(a, n)), 0, this.frames(a, n) - 1)), loop = (n, k) => { const N = this.frames(a, n); return this.sprite(set, id, n, ((Math.floor(k * N) % N) + N) % N); };
      const m = u.m, walk = m.walk && !u.leap || u.fly && u.moving, own = typeof u.id === 'number' ? u.id : 0, still = !walk && !(u.atk >= 0) && !(u.cast > 0) && !(u.own > 0) && !(u.whirl > 0) && !u.leap && !(u.stun > 0), won = this.b.state === 'won';
      if (u.leap) u.landT = .3; else if (u.landT > 0) u.landT -= dt; if (!still) u.rest = 0; else if ((u.rest = (u.rest || -(own * 1.7 % 4)) + dt) > 7.5) u.rest = -2.5 - (own * 2.3 % 4);
      const s = this.act && !u.leap ? loop(this.act.speaks(u) ? 'idle!' : 'idle', this.t * (u.fly ? 1.5 : .8) + own * .21) : won ? loop('special', this.t * .72 + own * .19) : u.cast > 0 ? once('special', 1 - u.cast / .75) : u.whirl > 0 ? once('attack', .5) : u.leap ? once('own', .3 + .2 * clamp(u.leap.t / u.leap.T, 0, 1)) : u.landT > 0 && still ? once('own', .58 + .42 * (1 - u.landT / .3)) : u.own > 0 ? once('own', 1 - u.own / .8) : u.atk >= 0 ? once('attack', u.atk) : walk ? loop('walk', u.fly ? this.t * 2 : m.pace / (a.step || 27)) : u.rest > 5.9 && !u.fly ? once('fidget', (u.rest - 5.9) / 1.6) : loop('idle', this.t * (u.fly ? 1.5 : .8) + (u.slot || 0) * .33 + own * .21);
      const hit = Math.max(0, u.hit || 0), age = this.t - (u.seen ?? -9), tree = u.art === 'sapling', grow = tree ? ease.back(clamp(age / .5, 0, 1)) * (u.life < .5 ? Math.max(.05, u.life * 2) : 1) : age < .3 ? ease.back(clamp(age / .3, 0, 1)) : 1, drop = !tree && u.kind === 'militia' && age < .3 ? (1 - ease.in(age / .3)) * 50 : 0, w = u.whirl > 0 ? Math.cos(this.t * 22) : this.turn(u, u.stun > 0 ? 0 : dt), fast = u.leap ? Math.sin(clamp(u.leap.t / u.leap.T, 0, 1) * Math.PI) * .08 : 0;
      const breath = still && !u.fly ? Math.sin(this.t * 5 + own) * .012 : 0, o = { flip: w < 0, sx: (1 + hit * .7 - fast - breath * .6) * lerp(.7, 1, grow) * Math.max(.16, Math.abs(w)) * m.slim, sy: (1 - hit * .7 + fast + breath) * grow, flash: hit * 1.7, sk: (u.fly ? -.8 : -1) * m.lean - m.p * .009 + (still && !u.fly ? Math.sin(this.t * 1.7 + own * 2) * .014 : 0) }, lift = drop + (u.z || 0) + (u.fly ? SKY + Math.sin(this.t * 2.6) * 4 : 0) + (won && !this.act ? Math.abs(Math.sin(this.t * 6 + own)) * 7 : 0);
      if (u.iced > 0) { u.iced -= dt; o.tint = '#a9dcf5'; o.ta = .6; } if (u.stun > 0 && u.fallen > 0) { u.fallen -= dt; o.r = -Math.min(1, u.fallen * 4) * 1.4; } else if (u.doze > 0) { o.sy *= .94; o.r = Math.sin(this.t * 1.8 + own) * .05 + .06 * u.face; } if (u.venom && !(u.iced > 0)) { o.tint = '#8fd62a'; o.ta = .3 + Math.sin(this.t * 7) * .08; if (R() < dt * 8) this.add({ k: 'puff', x: u.x + rr(-9, 9), y: u.y, z: rr(10, 40), vz: 26, T: .6, s: rr(2, 3.8), col: '#b6f04a' }); } if (!tree && u.life !== undefined && u.life < 2) o.a = .55 + Math.sin(this.t * 16) * .35; if (u.fury > 0) this.shine(u.x, u.y - 20, 34, '#ff9a3c', .5);
      if (u.leap && R() < dt * 46) this.add({ k: 'puff', x: u.x + rr(-8, 8), y: u.y, z: (u.z || 0) + rr(6, 30), T: .34, s: rr(4, 7), col: '#fff6dc' }); if (u.moving && !this.act && !u.fly && u.speed > 88 && R() < dt * 5) this.add({ k: 'puff', low: true, x: u.x - u.face * 10, y: u.y, z: 2, vx: -u.face * 24, vz: 12, T: .36, s: 4.4, col: this.earth() });
      this.put(s, u.x, u.y - lift, o); u.ghost = u.fly ? null : [s, u.x, u.y - lift, o]; if (u.doze > 0) { if (R() < dt * 2.4) this.add({ k: 'text', x: u.x + 8, y: this.head(u), vz: 24, vx: 9, T: 1.2, str: 'z', col: '#e9ddff', s: rr(15, 21) }); } else if (u.stun > 0) { const top = o.r ? u.y - 16 : this.head(u) + 2; for (let i = 0; i < 3; i++) { const p = this.t * 5 + i * TAU / 3; this.tinyStar(u.x + Math.cos(p) * 11, top + Math.sin(p) * 3.6, 4.4, '#ffe27a'); } }
      if (u.id0 === 'barley' && R() < dt * 3) this.add({ k: 'text', x: u.x + rr(-60, 60), y: u.y + rr(-30, 30), vz: 22, T: .8, str: '+', col: '#b6ff7a', s: 15 }); else if (u.id0 === 'isolde' && R() < dt * 5) this.add({ k: 'spark', x: u.x + rr(-14, 14), y: u.y, z: rr(20, 60), vz: rr(20, 50), T: .5, col: '#ffb24a' });
    }
    /* was: how much there was a moment ago; the part just lost stays white for an instant */
    bar(x, y, k, w, kind, f, was = 0) {
      const c = this.c, h = w > 40 ? 6 : 4.4, [col, hi] = BARS[kind]; k = clamp(k, 0, 1); x -= w / 2; c.fillStyle = INK; c.fillRect(x - 1.6, y - 1.6, w + 3.2, h + 3.2); c.fillStyle = '#5a1a10'; c.fillRect(x, y, w, h); if (was > k + .004) { c.fillStyle = '#fff1c4'; c.fillRect(x, y, w * Math.min(1, was), h); } if (k > 0) { c.fillStyle = col; c.fillRect(x, y, Math.max(1, w * k), h); c.fillStyle = hi; c.fillRect(x, y, Math.max(1, w * k), h * .36); }
      if (f && !(f.hen > 0) && (f.armour > .15 || f.ward > .15)) this.put(this.icon(f.armour >= f.ward ? 'shield' : 'ward', .17), x - 5, y + h / 2);
    }

    /* ---- Weather ---- */
    climate(dt) {
      const c = this.c, k = this.board.biome.air; c.save(); for (const q of this.air) {
        const t = this.t * q.v + q.p; if (k === 'snow') { q.y += dt * 36 * q.v; q.x += dt * (Math.sin(t) * 14 - 14); } else if (k === 'ember' || k === 'spark') { q.y -= dt * 22 * q.v; q.x += dt * Math.sin(t) * 18; } else if (k === 'fly') { q.x += Math.cos(t * .7) * dt * 22; q.y += Math.sin(t * .9) * dt * 16; } else if (k === 'drip') { if (q.z === undefined) q.z = R() * 300; q.z -= dt * (q.z > 250 ? 6 : 420); if (q.z < -26) { q.z = 250 + R() * 60 * q.v; q.x = rr(W.x0, W.x0 + W.w); q.y = rr(40, W.y0 + W.h); } } else if (k === 'spore' || k === 'bubble') { q.y -= dt * (k === 'bubble' ? 30 : 11) * q.v; q.x += dt * Math.sin(t * .8) * 16; } else if (k === 'wisp') { q.x += Math.cos(t * .5) * dt * 30; q.y += (Math.sin(t * .7) * 14 - 5) * dt; } else { q.x += dt * 26 * q.v; q.y += dt * (Math.sin(t) * 12 + (k === 'leaf' ? 16 : 3)); }
        if (q.x > W.x0 + W.w) q.x = W.x0; if (q.x < W.x0) q.x = W.x0 + W.w; if (q.y > W.y0 + W.h) q.y = W.y0; if (q.y < W.y0) q.y = W.y0 + W.h;
        if (k === 'drip') { if (q.p > 3) continue; if (q.z > 0) { c.strokeStyle = 'rgba(190,226,255,.8)'; c.lineWidth = 1.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(q.x, q.y - q.z); c.lineTo(q.x, q.y - q.z - (q.z > 250 ? 3 : 11)); c.stroke(); } else { const e = -q.z / 26; c.strokeStyle = `rgba(210,236,255,${.8 * (1 - e)})`; c.lineWidth = 1.6; c.beginPath(); c.ellipse(q.x, q.y, 3 + e * 12, 1.4 + e * 5, 0, 0, TAU); c.stroke(); } continue; }
        if (k === 'spore' || k === 'wisp') { const a = .35 + Math.sin(t * 1.7) * .3, col = k === 'wisp' ? '#7dffc4' : ['#7df5e0', '#c9a2ff', '#ffe27a'][(q.p * 9 | 0) % 3]; if (k === 'wisp' && q.p > 4) continue; if (a > .05) { this.shine(q.x, q.y, k === 'wisp' ? 24 : 12, col, a * .8); c.fillStyle = alpha('#ffffff', a); c.beginPath(); c.arc(q.x, q.y, k === 'wisp' ? 2.6 : 1.5, 0, TAU); c.fill(); } continue; }
        if (k === 'bubble') { if (q.p > 5) continue; const s = 2 + q.v * 2.4; c.strokeStyle = 'rgba(224,250,255,.66)'; c.lineWidth = 1.3; c.beginPath(); c.arc(q.x, q.y, s, 0, TAU); c.stroke(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(q.x - s * .35, q.y - s * .35, s * .24, 0, TAU); c.fill(); continue; }
        if (k === 'fly') { const a = Math.max(0, Math.sin(t * 1.9)); if (a > .05) { this.shine(q.x, q.y, 13, '#d9f27a', a * .8); c.fillStyle = `rgba(246,255,190,${a})`; c.beginPath(); c.arc(q.x, q.y, 1.6, 0, TAU); c.fill(); } } else if (k === 'ember' || k === 'spark') { if (k === 'spark' && q.p > 4) continue; c.fillStyle = `rgba(255,${150 + (q.p * 10 | 0)},60,${.5 + Math.sin(t * 3) * .3})`; c.beginPath(); c.arc(q.x, q.y, 1.9, 0, TAU); c.fill(); } else if (k === 'snow') { c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.arc(q.x, q.y, 1.6 + q.v * 1.4, 0, TAU); c.fill(); } else if (k === 'mist' || k === 'dust') { c.fillStyle = k === 'mist' ? 'rgba(236,230,250,.07)' : 'rgba(255,240,206,.10)'; c.beginPath(); c.ellipse(q.x, q.y, 90 * q.v, 16 * q.v, 0, 0, TAU); c.fill(); }
        else if (k === 'leaf') { if (q.p > 6) continue; c.save(); c.translate(q.x, q.y); c.rotate(t * 1.6); c.scale(1, .3 + Math.abs(Math.cos(t * 1.3)) * .7); c.fillStyle = ['#c9e05a', '#8fc03c', '#f0c24a'][(q.p * 9 | 0) % 3]; c.beginPath(); c.ellipse(0, 0, 4.4, 2.2, 0, 0, TAU); c.fill(); c.restore(); } else { c.fillStyle = `rgba(255,255,240,${.35 + Math.sin(t * 2) * .25})`; c.beginPath(); c.arc(q.x, q.y, 1.5, 0, TAU); c.fill(); }
      } c.restore();
    }
    stopped(k) { const c = this.c, T = this.b.clockT, a = clamp(Math.min(k * 2, (T - k) * 4), 0, 1); c.save(); c.globalAlpha = .22 * a; c.fillStyle = '#e6d8b0'; c.fillRect(W.x0, W.y0, W.w, W.h); c.globalAlpha = .5 * a; c.strokeStyle = '#fff3d8'; c.lineWidth = 12; c.beginPath(); c.arc(640, 360, 230, 0, TAU); c.stroke(); for (let i = 0; i < 12; i++) { const q = i / 12 * TAU; c.beginPath(); c.moveTo(640 + Math.cos(q) * 200, 360 + Math.sin(q) * 200); c.lineTo(640 + Math.cos(q) * 216, 360 + Math.sin(q) * 216); c.stroke(); } const q = -Math.PI / 2 + (T - k) / T * TAU; c.lineCap = 'round'; c.beginPath(); c.moveTo(640, 360); c.lineTo(640 + Math.cos(q) * 176, 360 + Math.sin(q) * 176); c.moveTo(640, 360); c.lineTo(640 + 90, 360 - 50); c.stroke(); c.restore(); }
  }
  Object.assign(View.prototype, LS.effects, LS.motion); LS.View = View;
})();
