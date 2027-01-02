/* Draws a battle: camera, board, scenery, towers and figures. How a figure is put together on every picture of the screen is in dolls.js, how bodies move in motion.js; sparks and shots are in effects.js, blood and death in deaths.js, what drifts past in weather.js. */
(function () {
  'use strict';
  const { TAU, clamp, lerp, ease, TILT } = LS.util, A = LS.paint, { INK, alpha, cutout, canvas } = A, STEP = 1 / 60, W = LS.board.W, SKY = LS.SKY;
  const { TU } = LS, GATE = .84, BUILD = .7, LET = .52, GIVE = { archer: .06, sword: 0, magic: .06, powder: .13, frost: .05, ballista: .09, hammer: .11, flame: .05, thorn: .04, crypt: .04, griffin: .03, drum: .06 }, FALL = .17;              // sizes of towers, their crew and the castle; seconds a scaffold stands; when a shot leaves; how far a tower gives; how long it takes to come down on its place
  const R = Math.random, rr = (a, b) => a + (b - a) * R(), FRAMES = LS.rig.FRAMES, part = k => k - Math.floor(k);
  /* How often in a second somebody beats its wings (1.3 if large, 2.1 if small, where nothing else is said); who gets up from flat on its back; the colour of a tower that is shut */
  const FLAP = { balloon: .5, wraith: .8, kite: .7, moth: 1.7, gargoyle: 1.5, drake: 1.15, vharn: .75, malgrath2: .95 }, LIES = { king2: 1, malgrath3: 1 }, VEIL = { ice: '#bfeaff', bats: '#3a2a55', web: '#e9e4f7', fire: '#4a1c10' };
  const LOFT = { sword: 0, powder: 34, hammer: 2, flame: 4, ballista: 4, drum: 2, thorn: 40, griffin: 12 };      // what rises above the walls of a tower: its crew, a barrel, a raised weight, the head of a dragon
  const BARS = { foe: ['#b3261a', '#e8705a'], ally: ['#6f9c36', '#b0cf72'], hero: ['#4a90b4', '#a4d4e6'] };

  class View {
    constructor(cv) {
      this.cv = cv; this.c = cv.getContext('2d'); const touch = LS.ui && LS.ui.touch; this.cache = new A.Shelf(touch ? 90e6 : 240e6); this.troupe(touch); this.glows = new Map(); this.fx = []; this.decals = []; this.air = []; this.pets = []; this.warm = []; this.extra = []; this.later = 0; this.purse = 0; this.clock = 0; this.beat = 16.7; this.made = 0; this.tight = false; this.prints = []; this.stains = []; this.pools = []; this.cam = { x: 640, y: 360, z: 1 }; this.shake = this.jolt = this.t = this.ft = this.wordT = 0; this.w = 1280; this.h = 720; this.dpr = 1;
      this.calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
      // the tools a tower is drawn with
      this.kit = { g: this.c, still: (...q) => this.still(...q), turning: (...q) => this.turning(...q), frame: (id, anim, i, a) => a && a.who ? this.doll(a.who, 'crew', id).act(anim, a.k, a.dt, a.how) : this.sprite('crew', id, anim, i), put: (s, x, y, o) => this.put(s, x, y, this.veil ? { ...o, tint: this.veil } : o), glow: (x, y, r, col, a) => this.shine(x, y, r, col, a), smoke: (p, x, y) => this.chimney(p, x, y) };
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
      this.b = b; this.fx.length = this.decals.length = 0; this.moods = []; this.prints = []; this.clean(); this.spring = null; this.cam = { x: 640, y: 360, z: 1 }; this.hold(); this.fit(); this.shake = this.jolt = this.pause = this.linger = 0; this.mark = this.act = null; this.told = {}; this.met = null; this.guest = this.nib(b); if (b.hero) b.hero.lookWas = b.hero.look; this.paint();
      this.pets = (b.map.critters || []).map(q => this.verge(...q)).map(([x, y]) => ({ x, y, hx: x, hy: y, id: this.board.biome.critter, face: R() < .5 ? 1 : -1, wait: rr(1, 6), pace: 0, up: 0, away: 0 }));
      this.gather();
      // paint the parts of everybody in this battle ahead of time, a few on every frame, so nothing stutters when they first appear: behind the closed gate what is needed at once, the later waves (this.later) while the battle runs
      this.warm = []; this.extra = []; const wear = this.wear = new Set(), queue = (set, id, list) => { const a = this.looks(set, id), know = () => LS.Actor.know(a); wear.add(LS.coat.name(a)); know.first = true; this.warm.push(know); for (const n of list) for (let i = 0; i < this.frames(a, n); i++) this.warm.push([set, id, n, i]); };
      this.queue = queue; if (b.hero) this.dress(b.hero); const waves = b.level.waves; for (const g of waves[0]) this.family(g.type); if (b.powers.militia) for (const id of b.powers.militia.v.captain ? ['militia', 'captain'] : ['militia']) queue('troop', id, ['walk', 'attack', 'idle', 'hurt', 'die2']); if (this.guest) for (const id of [this.guest.id, 'nibafraid']) queue('folk', id, ['idle']); if (b.map.throne) queue('seat', 0, ['idle', 'order']);
      const first = this.warm; this.warm = []; this.readyTower('site', 1, 0); for (const k of b.five) this.readyTower(k, 1, 0); const T = this.warm, still = q => typeof q === 'function'; this.warm = []; for (const w of waves.slice(1)) for (const g of w) this.family(g.type); const last = this.warm, all = [...T.filter(still), ...first, ...T.filter(q => !still(q)), ...last], know = q => q.first; this.later = last.filter(q => !know(q)).length; this.warm = [...all.filter(know), ...all.filter(q => !know(q))]; /* how everybody moves is found out at once: it takes little time, but all of it in one piece */ LS.coat.need([...wear]);
    }
    /* Somebody who will turn up, with everything it can look like and whomever it brings along. What a boss turns into comes later: those parts are big. */
    family(k, met = this.met || (this.met = new Set())) {
      if (met.has(k)) return; met.add(k); const D = LS.foes[k], a = LS.foeArt[k], M = LS.foeMind[k]; this.queue('foe', k, ['walk', 'hurt', 'attack', ...(D.boss || (M && M.think) ? ['special'] : []), ...(a.frames && a.frames.pile ? ['pile'] : []), ...this.ends(k)]); if (LS.gore.RIDER[k]) this.queue('foe', LS.gore.RIDER[k][0], ['die']);
      for (const q of D.looks || []) this.queue('foe', q, q === 'gargoyle2' ? ['idle'] : ['walk', 'attack']); for (const q of D.calls || []) this.family(q, met);
    }
    /* The sprites of a tower that may be built next */
    readyTower(type, l, m) { for (const [key, box, draw, rim, fine] of LS.towerSprites(type, l, m)) (fine ? this.extra : this.warm).push(() => this.still(key, box, TU, draw, rim)); const D = LS.towerArt[type]; for (const id of new Set((D.crew ? LS.towerCrew(type, l, m) : []).map(w => w.art))) this.queue('crew', id, ['idle', 'attack', 'fidget']); for (const id of LS.towerFolk(type, l, m)) this.queue('troop', id, LS.troopArt[id].wings ? ['walk', 'attack', 'special'] : ['idle', 'walk', 'attack', 'hurt', 'die2', 'die']); }
    /* Everything one hero can do, in the clothes it wears now */
    dress(u) { for (const k of [...this.cache.keys()]) if (k.startsWith('hero.') && !k.startsWith('hero.' + u.look + '.')) this.cache.delete(k); this.queue('hero', u.look, ['idle', 'walk', 'attack', 'special', 'hurt', ...(u.up[2] ? ['own'] : []), 'fidget', u.fly ? 'die' : 'die2']); if (u.id0 === 'alder' && u.up[2]) this.queue('troop', 'sapling', ['idle', 'attack', 'walk']); }
    /* Paint the board as sharp as this screen needs; again later if the window has grown */
    paint(again) { const need = this.base * this.dpr, res = clamp(Math.ceil(need * 2) / 2, 1.5, 2); if (again && (!this.b || res <= this.boardRes)) return; this.boardRes = res; this.res = clamp(Math.ceil(need * 2.2) / 2, 1, 2.5); this.vacate(); if (this.board) this.board.free(); this.board = LS.board.paint(this.b.map, res); this.board.print = this.soil(this.board.biome); }

    /* ---- Pictures, painted once and kept ---- */
    frames(a, anim) { return (a.frames && a.frames[anim]) || FRAMES[anim]; }
    /* A still picture of somebody: one moment of a movement. The living are in dolls.js. */
    sprite(set, id, anim, i) { const key = set + '.' + id + '.' + anim + '.' + i; let s = this.cache.get(key); if (s) return s; const t0 = performance.now(); s = this.snap(this.key(set, id, anim, i / this.frames(this.looks(set, id), anim))); this.cache.set(key, s); this.spend(performance.now() - t0); return s; }
    /* Painting something new takes time, and on a slow phone a lot of it. So while the game runs, no more than a good third of the time goes into that, and much less where the pictures of the screen come slowly anyway; until its turn has come, the part that looks most like it stands in.
       Behind the closed gate (rush) nobody is waiting. */
    wake(now) { const ms = clamp(now - this.clock, 0, 100); this.beat = lerp(this.beat, ms, .08); this.purse = this.rush ? 9 : clamp(this.purse + ms * (this.beat < 17.6 ? .4 : .14), -60, 9); /* what was painted behind the gate is no debt, and nobody has to save up for longer than a moment */ this.clock = now; this.tight = !this.rush; }
    /* A few things ahead of time, while there is time */
    prepare() { if (this.rush && LS.coat.busy) return; /* not before their paint is there */ const t0 = performance.now(); for (const list of [this.warm, this.extra]) while (list.length && (this.rush ? performance.now() - t0 < 50 : this.purse > 0 && performance.now() - t0 < (this.beat < 17.6 ? 4 : 1.5))) { const q = list.shift(); typeof q === 'function' ? q() : this.rehearse(...q); } }
    spend(ms) { this.purse -= ms; this.made += ms; }
    still(key, box, unit, draw, rim = 1) { let s = this.cache.get(key); if (!s) { const t0 = performance.now(); LS.stone.settle(this.board && this.board.biome.land); s = cutout(box, unit, this.res, draw, { rim }); LS.stone.settle(null); this.cache.set(key, s); this.spend(performance.now() - t0); } return s; }
    /* One of the n pictures of something that goes round and round (or along a line). While there is no time to paint the right one, the nearest one that is there stands in for it. */
    turning(key, n, i, box, unit, draw, rim, line) {
      const name = key + '.' + n + '.'; let s = this.cache.get(name + i); if (s) return s;
      if (n > 1 && this.tight && this.purse <= 0) for (let d = 1; d < n; d++) if ((s = this.cache.get(name + (line ? i + d : (i + d) % n)) || this.cache.get(name + (line ? i - d : (i - d + n) % n)))) return s;
      return this.still(name + i, box, unit, draw, rim);
    }
    /* ... and the same for pictures that everybody uses: shots, birds. k: how often it has gone round */
    whirl(set, id, k) { const D = LS[set][id], n = D.frames || 1; return n === 1 ? this.art(set, id, 0) : this.turning(set + '.' + id, n, Math.floor((k - Math.floor(k)) * n) % n, D.box, D.unit || .5, g => D.draw(g, Math.floor((k - Math.floor(k)) * n) % n / n), D.rim ?? .6); }
    art(set, id, i) { const D = LS[set][id]; return this.still(set + '.' + id + '.' + i, D.box, D.unit || .5, g => D.draw(g, i / (D.frames || 1)), D.rim ?? .6); }
    icon(id, u) { return this.still('i.' + id + u, { x: -36, y: -36, w: 72, h: 72 }, u, g => LS.icons[id](g), .8); }
    tinted(s, col) { if (!s.tint) s.tint = {}; if (!s.tint[col]) { s.tint[col] = A.tint(s.img, col); this.cache.grow(s, s.tint[col]); } return s.tint[col]; }
    glow(col) { let g = this.glows.get(col); if (!g) { g = canvas(96, 96); const c = g.getContext('2d'), q = c.createRadialGradient(48, 48, 0, 48, 48, 48); q.addColorStop(0, alpha(col, .95)); q.addColorStop(.35, alpha(col, .42)); q.addColorStop(1, alpha(col, 0)); c.fillStyle = q; c.fillRect(0, 0, 96, 96); this.glows.set(col, g); } return g; }
    shine(x, y, r, col, a = 1) { if (a <= 0 || r <= 0) return; const c = this.c; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= Math.min(1, a); c.drawImage(this.glow(col), x - r, y - r, r * 2, r * 2); c.restore(); }
    /* How tall a figure is really painted, from the ground to the tip of the hat. Measured once. */
    tall(set, id) {
      const key = set + '.' + id, m = this.heights || (this.heights = new Map()); let t = m.get(key); if (t !== undefined) return t; const a = this.looks(set, id), u = .25, k = canvas(a.box.w * u, a.box.h * u), c = k.getContext('2d', { willReadFrequently: true }); c.scale(u, u); c.translate(-a.box.x, -a.box.y); a.draw(c, a.pose ? a.pose('idle', 0) : LS.rig.pose('idle', 0, a), 0);
      const d = c.getImageData(0, 0, k.width, k.height).data; let y = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 60) { y = Math.floor(i / 4 / k.width); break; } t = Math.max(20, -(a.box.y + y / u)) * (a.unit || .5); m.set(key, t); return t;
    }
    /* Where the head of a soldier or hero ends: bars, stars and words go above it */
    head(u) { return u.y - this.tall(u.hero ? 'hero' : 'troop', u.hero ? u.look : u.art) - (u.z || 0) - (u.fly ? SKY : 0); }
    /* Nobody flips like a sheet of paper: whoever turns gets narrow first. Returns how wide it looks, below zero facing left. */
    turn(q, dt) { const to = q.toward || q.face; if (q.vf === undefined) q.vf = to; const d = to - q.vf, s = dt * 11; q.vf = Math.abs(d) <= s ? to : q.vf + Math.sign(d) * s; const w = Math.sin(q.vf * Math.PI / 2); return Math.abs(w) < .4 ? (to < 0 ? -.4 : .4) : w; }
    /* o: flip, r (turn), sx, sy, a (opacity), flash 0..1, tint colour, ta (tint strength), sk (sway) */
    put(s, x, y, o) {
      if (s.live) { this.stage(s, x, y, o); return; } const c = this.c; if (!s.img.width) return; if (!o) { c.drawImage(s.img, x - s.ox, y - s.oy, s.w, s.h); return; } c.save(); c.translate(x, y); if (o.sk) c.transform(1, 0, o.sk, 1, 0, 0); if (o.flip) c.scale(-1, 1); if (o.r) c.rotate(o.r); const sx = o.sx ?? 1, sy = o.sy ?? sx; if (sx !== 1 || sy !== 1) c.scale(sx, sy); if (o.a !== undefined) c.globalAlpha *= clamp(o.a, 0, 1); c.drawImage(s.img, -s.ox, -s.oy, s.w, s.h);
      if (o.flash > 0) { const a = c.globalAlpha; c.globalAlpha = a * Math.min(.8, o.flash); c.drawImage(this.tinted(s, '#ffffff'), -s.ox, -s.oy, s.w, s.h); c.globalAlpha = a; } if (o.tint) { c.globalAlpha *= o.ta ?? .5; c.drawImage(this.tinted(s, o.tint), -s.ox, -s.oy, s.w, s.h); } c.restore();
    }
    shade(x, y, rx, a = .3) { const c = this.c; c.fillStyle = `rgba(6,4,12,${a * 1.3})`; c.beginPath(); c.ellipse(x, y, rx, rx * .4, 0, 0, TAU); c.fill(); }

    /* One moving part of a prop or of the castle: flags, wheels, flames, smoke */
    part(p, X, Y, U, m, key, S) {
      if (p.smoke) { this.chimney(p, X + p.x * U * m, Y + p.y * U); return; } const q = p.move(S); if (q.a === 0) return; const x = X + (p.x + (q.x || 0)) * U * m, y = Y + (p.y + (q.y || 0)) * U, f = q.flare || 0;
      if (p.glow) this.shine(x, y + (p.glow[2] || 0) * U, p.glow[1] * U * (1 + f * .9), p.glow[0], p.lit ? clamp(.4 + f * .5, 0, 1) : .5); if (p.lit) return; // nothing but light
      const n = LS.stone.many(p), k = q.k === undefined ? 0 : q.k - Math.floor(q.k), i = n > 1 ? Math.floor(k * n) % n : 0; this.put(this.turning(`${key}.${p.key || p.id}`, n, i, p.box, U, c => p.draw(c, p.still ? i / (n - 1) : i / n), p.rim), x, y, { flip: (q.flipBy < 0) !== (m < 0), r: q.r, sx: q.sx, sy: q.sy, a: q.a });
    }
    chimney(p, x, y) { if (R() < this.dt / (p.smoke.every || .5)) this.add({ k: 'smoke', x: x + rr(-2, 2), y, vz: rr(16, 28), vx: rr(2, 9), T: rr(1.6, 2.6), s: rr(4, 7), col: p.smoke.col, seed: R() * 9 }); }

    /* ---- One frame ---- */
    draw(dt, ui = {}) { if (!this.b || !this.board) return; if (this.t - this.cache.now > 1) this.cache.tidy(this.t); this.settle(dt); try { this.scene(dt, ui); } finally { this.unsettle(); } }
    scene(dt, ui) {
      const c = this.c, b = this.b; this.dt = dt; this.t += dt; if (!(b.clock > 0)) this.ft += dt; this.rise(); this.prepare();
      this.shake = Math.max(0, this.shake - dt * 22); this.jolt = Math.max(0, this.jolt - dt * 2.4); const [kx, ky, kz] = this.sprung(dt), j = this.shake * .3, S = this.S * this.dpr * (1 + kz), qx = kx + (Math.sin(this.t * 83) + Math.sin(this.t * 47 + 1)) * j, qy = ky + (Math.sin(this.t * 71 + 2) + Math.sin(this.t * 53)) * j;
      c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = this.board.biome.base; c.fillRect(0, 0, this.cv.width, this.cv.height); c.setTransform(S, 0, 0, S, this.cv.width / 2 - (this.cam.x + qx) * S, this.cv.height / 2 - (this.cam.y + qy) * S);
      c.drawImage(this.board.img, W.x0, W.y0, W.w, W.h); this.ground(dt, ui);
      // everything that stands up, back to front
      const list = [], air = []; for (const q of this.board.live) list.push([q.y, () => this.prop(q)]); if (b.map.throne) list.push([b.map.throne[1], () => this.throne(dt)]);
      for (const p of b.plots) list.push(p.tower ? [p.tower.y, () => this.tower(p.tower, dt)] : [p.y - 8, () => this.plot(p, ui)]);
      for (const f of b.foes) if (!f.dead) { const fly = this.aloft(f); if (!f.leap) this.shade(f.x, f.y + 1, (f.big ? 30 : 13) * f.scale * (fly ? .9 : 1) * (1 - (f.sink || 0)), fly ? .26 : .3); if (!fly) (f.leap && f.leap.held ? air : list).push([f.y, () => this.foe(f, dt)]); }
      for (const f of b.foes) if (!f.dead && this.aloft(f)) air.push([f.y, () => this.foe(f, dt)]);
      for (const u of b.units) if (u.wall) { if (!u.dead) this.rampart(u, list); } else if (!u.dead && !(u.dark > 0)) { this.shade(u.x, u.y + 1, (u.hero ? 17 : 12) * (u.z ? 1 - Math.min(.5, u.z / 130) : 1), u.fly ? .24 : .3); (u.fly ? air : list).push([u.y + (u.hero ? .5 : 0), () => this.unit(u, dt)]); }
      for (const p of b.plots) if (p.tower && p.tower.birds) for (const q of p.tower.birds) air.push([q.y, () => this.bird(p.tower, q, dt)]);
      this.among(list); for (const q of this.pets) { this.pet(q, dt); if (q.away < 1) list.push([q.y, () => this.drawPet(q)]); }
      const wdt = b.clock > 0 ? 0 : dt; this.lurkers(wdt, list); this.vermin(wdt, list); if (this.guest) list.push([this.guest.y, () => this.visitor(dt)]); list.push([b.map.goal[1], () => this.gate()]); list.sort((p, q) => p[0] - q[0]); for (const q of list) q[1]();
      air.sort((p, q) => p[0] - q[0]); for (const q of air) q[1]();
      for (const { tower: t } of b.plots) if (t && !(t.stop > 0)) { if (t.beam) this.beam(t); if (t.blow > 0) this.breathe(t, dt); } for (const f of b.foes) if (f.tie && !f.dead) this.tether(f);
      for (const s of b.shots) this.shot(s, dt); for (const z of b.zones) if (z.kind === 'cloud') this.stormCloud(z);
      this.particles(dt); for (const l of this.board.lights) this.shine(l.x, l.y, l.r * (1 + Math.sin(this.t * 7 + l.x) * .06 + Math.sin(this.t * 17 + l.y) * .04), l.c, l.a * (.36 + Math.sin(this.t * 11 + l.x * .7) * .05)); this.moody(dt);
      for (const u of b.units) if (!u.dead && !(u.dark > 0) && (u.hero || u.hp < u.max - .5)) if (u.wall) this.bar(u.x, u.y - 62, u.hp / u.max, 40, 'ally'); else this.bar(u.m.x, this.head(u) - (u.hero ? 9 : 7), u.hp / u.max, u.hero ? 36 : 24, u.hero ? 'hero' : 'ally', null, u.m.bar);
      for (const f of b.foes) if (!f.dead && !f.hidden && !(f.rising > 0) && (f.hp < f.max - .5 || f.boss)) this.bar(f.m.x, f.y - (f.hen > 0 ? 34 : f.h * f.scale + 11) - SKY * this.alt(f), f.hp / f.max, f.boss ? 64 : f.big ? 46 : 25, 'foe', f, f.m.bar);
      this.climate(wdt); this.birds(wdt); if (b.clock > 0) this.stopped(b.clock); LS.wall.draw(this); if (ui.target) { const [x, y] = ui.target.at || [-999, 0]; if (x > -900) this.range(x, y, ui.target.r, ui.target.ok ? '#e8bd62' : '#d8432c'); } c.setTransform(1, 0, 0, 1, 0, 0);
    }
    aloft(f) { return f.fly && !(f.hen > 0) && !f.low; }
    /* 0 on the ground, 1 in the sky: whoever takes off or is brought down needs a moment for it */
    alt(f) { return f.alt === undefined ? (this.aloft(f) ? 1 : 0) : f.alt; }

    ground(dt, ui) {
      const c = this.c, b = this.b, B = this.board;
      if (!B.biome.lava) { c.strokeStyle = '#a9c4d2'; c.lineWidth = 1.7; c.lineCap = 'round'; for (const [x, y, ph, dx, dy] of B.ripples) { const k = (this.t * .34 + ph) % 1, a = Math.sin(k * Math.PI) * .5; if (a < .06) continue; const q = (k - .5) * 26; c.globalAlpha = a; c.beginPath(); c.moveTo(x + dx * q - 6, y + dy * q); c.quadraticCurveTo(x + dx * q, y + dy * q - 2.6, x + dx * q + 6, y + dy * q); c.stroke(); } c.globalAlpha = 1; } else for (const [x, y, ph] of B.ripples) { const k = (this.t * .4 + ph) % 1; c.globalAlpha = Math.sin(k * Math.PI) * .8; c.fillStyle = '#ffe27a'; c.beginPath(); c.ellipse(x, y, 2 + k * 5, 1 + k * 2.6, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
      this.decals = this.decals.filter(d => (d.t += dt) < d.T); for (const d of this.decals) { if (d.k === 'split') { this.split(d); continue; } c.save(); c.globalAlpha = Math.min(1, (d.T - d.t) / 2) * .36; c.translate(d.x, d.y); c.scale(1, .62); if (d.k === 'crack') { c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + d.x; c.moveTo(0, 0); c.lineTo(Math.cos(a) * d.r * .5, Math.sin(a) * d.r * .5); c.lineTo(Math.cos(a + .3) * d.r, Math.sin(a + .3) * d.r); } c.stroke(); } else if (d.k === 'wet') { for (const [k, col, a] of [[1, '#2f6f9e', .8], [.8, '#4fa3d8', .9], [.5, '#8fd0f0', .7]]) { c.globalAlpha = Math.min(1, (d.T - d.t) / 2, d.t * 4) * a * .5; c.fillStyle = col; c.beginPath(); for (let i = 0; i <= 40; i++) { const p = i / 40 * TAU, q = d.r * k * (1 + Math.sin(p * 4 + d.x) * .07 + Math.sin(p * 3 + d.y) * .09); c.lineTo(Math.cos(p) * q * 1.25, Math.sin(p) * q * .92); } c.fill(); } } else { c.fillStyle = INK; c.globalAlpha *= .6; for (const k of [1, .76, .48]) { c.beginPath(); for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU, q = d.r * k * (1 + Math.sin(a * 5 + d.x) * .08 + Math.sin(a * 3 + d.y) * .07); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); } } c.restore(); }
      this.mess(dt); this.trail(); this.haze(b.clock > 0 ? 0 : dt); for (const z of b.zones) this.puddle(z); for (const q of ui.rings || []) this.range(q.x, q.y, q.r, q.col, 1);
      const pin = (x, y, a) => this.put(this.icon('flag', .46), x + 5, y - 14, { a, sk: Math.sin(this.t * 5) * .06 }); if (ui.sel && ui.sel.tower && ui.sel.tower.flag) pin(...ui.sel.tower.flag, 1); if (this.mark && (this.mark.t += dt) < 1.1) pin(this.mark.x, this.mark.y, 1 - this.mark.t / 1.1);
      const h = b.hero, loop = (x, y, r, col, w, dash) => { c.save(); c.strokeStyle = 'rgba(30,20,0,.45)'; c.lineWidth = w + 2; c.beginPath(); c.ellipse(x, y + 1, r, r * .47, 0, 0, TAU); c.stroke(); c.strokeStyle = col; c.lineWidth = w; if (dash) { c.setLineDash([8, 5]); c.lineDashOffset = -this.t * 26; } c.stroke(); c.restore(); };
      if (h && !h.dead && h.m) loop(h.m.x, h.y, 19, ui.heroSel ? '#e8bd62' : 'rgba(132,186,210,.8)', ui.heroSel ? 3.4 : 2.2, ui.heroSel); const m = ui.sel && (ui.sel.foe || ui.sel.unit); if (m && !m.dead && !m.hero && m.m) loop(m.m.x, m.y, m.big ? 36 : 18, ui.sel.foe ? '#d8432c' : '#a9c86a', 2.6, true);
      for (const u of b.units) if (u.hold > 0 && !u.dead) this.shine(u.x, u.y - 14, 34, '#ffc46a', .5);
    }
    /* A split that runs along the road: first glowing, then only dark */
    split(d) {
      const c = this.c, L = Math.hypot(d.x2 - d.x, d.y2 - d.y), nx = -(d.y2 - d.y) / L, ny = (d.x2 - d.x) / L, k = Math.min(1, d.t / (d.grow || .16)), hot = Math.max(0, 1 - d.t / 1.5), pt = (p, w) => { const j = Math.sin(p * 21 + d.seed) * 5 + Math.sin(p * 47 + d.seed * 2) * 3; return [lerp(d.x, d.x2, p * k) + nx * (j + w), lerp(d.y, d.y2, p * k) + ny * (j + w) * .7]; };
      const shape = q => { c.beginPath(); for (let i = 0; i <= 12; i++) c.lineTo(...pt(i / 12, Math.sin(Math.min(1, i / 12 * 1.1) * Math.PI) * q + .6)); for (let i = 12; i >= 0; i--) c.lineTo(...pt(i / 12, -Math.sin(Math.min(1, i / 12 * 1.1) * Math.PI) * q - .6)); c.closePath(); }; c.save(); c.globalAlpha = Math.min(1, (d.T - d.t) / 1.4) * .9; shape(9); c.fillStyle = alpha(INK, .55); c.fill(); shape(6); c.fillStyle = '#1c0f08'; c.fill();
      if (hot > 0) { c.globalAlpha = hot; shape(5); c.fillStyle = '#ff6a1c'; c.fill(); shape(2.6); c.fillStyle = '#ffd23a'; c.fill(); c.restore(); for (const p of [.15, .5, .85]) this.shine(...pt(p, 0), 38, '#ff8a2c', hot * .7); } else c.restore();
    }
    /* Where a road comes into view, far enough in for a button to fit */
    entry(road, pad = 16) { const [ex, ey] = LS.wall.reach(this), [x0, y0] = this.toBoard(ex, ey), [x1, y1] = this.toBoard(this.w - ex, this.h - ey), m = pad / this.S; for (let d = 0; d < road.len * .5; d += 8) { const q = road.at(d); if (q.x > x0 + m && q.x < x1 - m && q.y > y0 + m && q.y < y1 - m) return d; } return 0; }
    range(x, y, r, col = '#9cc4d6', a = 1) { const c = this.c; c.save(); c.globalAlpha = a; c.beginPath(); c.ellipse(x, y, r, r / TILT, 0, 0, TAU); c.fillStyle = alpha(col, .16); c.fill(); c.lineWidth = 5; c.strokeStyle = 'rgba(8,5,12,.4)'; c.stroke(); c.lineWidth = 2.6; c.strokeStyle = col; c.stroke(); c.lineWidth = 2.6; c.strokeStyle = '#f4ead2'; c.globalAlpha = a * .75; c.setLineDash([14, 26]); c.lineDashOffset = -this.t * 22; c.stroke(); c.restore(); }

    /* ---- Scenery ---- */
    prop(q) { const w = this.blow || 0, gust = q.sway ? (Math.sin(this.t * 1.5 + q.ph) * .018 + Math.sin(this.t * .55 - q.x * .006) * .026 - w * .05 + Math.sin(this.t * 9 + q.ph * 3) * .016 * w) * q.sway * (this.calm ? .3 : 1) : 0; this.put(q.spr, q.x, q.y, { flip: q.m < 0, sk: gust }); if (q.parts) for (const z of q.parts) this.part(z, q.x, q.y, .5 * q.s, q.m, 'p.' + q.id + Math.round(q.s * 20), { t: this.t + q.ph }); }
    gate() {
      const b = this.b, [x, y] = b.map.goal, D = LS.gate[b.map.gate || (b.map.finale ? 'beacon' : 'house')], hurt = b.lives >= 14 ? 0 : b.lives >= 6 ? 1 : 2, j = this.jolt, c = this.c; if (this.gateWas !== hurt || this.gateD !== D) { this.gateWas = hurt; this.gateD = D; this.gateParts = D.parts(hurt); }
      c.fillStyle = 'rgba(6,4,12,.42)'; c.beginPath(); c.ellipse(x, y + 4, D.box.w * GATE * .5, 17, 0, 0, TAU); c.fill(); c.save(); c.translate(Math.sin(this.t * 60) * j * 3, 0); this.put(this.still('gate.' + hurt, D.box, GATE, g => D.draw(g, hurt)), x, y, { flash: j * .35 }); for (const z of this.gateParts) this.part(z, x, y, GATE, 1, 'gate', { t: this.t }); c.restore(); if (b.map.gate) this.shine(x, y - 40, 210 + Math.sin(this.t * 3) * 6, '#e8702a', .1);
    }
    /* Nib came along after the fourth level. He holds the lamp beside the gate, hides when it gets close, and never fights. */
    nib(b) { const m = b.map.nib; return !m || b.run ? null : { x: m[0], y: m[1], face: m[2] || 1, id: LS.save.won(14) ? 'nibguard' : b.n >= LS.upper ? 'nibember' : 'nib', fear: 0, h: 74 }; }
    visitor(dt) {
      const g = this.guest, b = this.b, [x, y] = b.map.goal, won = b.state === 'won' && !this.act, near = b.state === 'play' && b.foes.some(f => !f.dead && !f.hidden && Math.abs(f.x - x) < 210 && Math.abs(f.y - y) < 170); g.fear = clamp(g.fear + (near && !this.act ? dt * 5 : -dt * 1.6), 0, 1); const shy = g.fear > .5, id = shy ? 'nibafraid' : g.id, talk = this.act ? this.act.speaks(g) : g.word > 0 || won; if (g.word > 0) g.word -= dt;
      const w = this.turn(g, dt), up = won || g.hop > 0 ? Math.abs(Math.sin(this.t * 7)) * 9 : 0, d = this.doll(g, 'folk', id), o = d.how; if (g.hop > 0) g.hop -= dt; o.loud = talk ? this.chatter(2) : 0; o.look = shy ? .12 : 0; d.act('idle', part(g.beat = (g.beat || 0) + dt * (shy ? 1.5 : .8)), dt, o);
      this.shade(g.x, g.y + 1, 12 * (1 - up / 40), .3); this.put(d, g.x + (shy ? Math.sin(this.t * 52) * .9 : 0), g.y - up, { flip: w < 0, sx: Math.abs(w) * (1 + g.fear * .05), sy: 1 - g.fear * .07 }); if (!shy && g.id !== 'nibguard') this.shine(g.x + 13 * Math.sign(w), g.y - 14 - up, g.id === 'nibember' ? 62 : 40, g.id === 'nibember' ? '#ff9a3c' : '#ffd27a', .42 + Math.sin(this.t * 8) * .05);
    }
    /* The King Below on his seat. When his own wave comes the seat is empty. */
    throne(dt) {
      const [x, y, s = 1] = this.b.map.throne, K = this.b.king, D = LS.props.throne, a = LS.sitter; this.put(this.still('throne', D.box, .5 * s, g => D.draw(g, LS.util.rng(5), 0)), x, y); for (const z of D.parts) this.part(z, x, y, .5 * s, 1, 'throne', { t: this.t }); if (!K || K.up) return;
      if (K.pose > 0) K.pose -= dt; const d = K.doll && K.doll.v === this ? K.doll : K.doll = new LS.dolls.Doll(this, a, a.unit, 5); if (K.pose > 0) d.act('order', clamp(1 - K.pose / 1.3, 0, 1), dt); else d.act('idle', part(this.t * .5), dt); this.put(d, x, y - 8 * s); if (K.pose > .3) this.shine(x + 60, y - 100, 60, '#ff8a2c', .7);
    }
    /* The nearest spot beside the road, for whoever must not stand on it */
    verge(x, y) { const q = this.b.closest(x, y), r = 52, dx = x - q.x, dy = y - q.y, d = Math.hypot(dx, dy) || 1; return d >= r ? [x, y] : [q.x + dx / d * r, q.y + dy / d * r]; }
    /* Animals: graze, wander a few steps, hop when you click them */
    pet(q, dt) {
      if (q.up > 0) q.up = Math.max(0, q.up - dt * 2.4); if (q.away > 0) { q.away += dt; if (q.away > 9) { q.away = 0; q.x = q.hx; q.y = q.hy; } return; } const near = (q.look = (q.look || 0) - dt) <= 0 && (q.look = .25, this.b.foes.find(f => !f.dead && !f.hidden && Math.abs(f.x - q.x) < 66 && Math.abs(f.y - q.y) < 46)); if (near) { if (LS.critters[q.id].flee) { q.away = .01; q.go = null; return; } const a = Math.atan2(q.y - near.y, q.x - near.x) + rr(-.5, .5); q.go = this.verge(q.x + Math.cos(a) * 60, q.y + Math.sin(a) * 40); q.fast = 1; } if (q.go) { const dx = q.go[0] - q.x, dy = q.go[1] - q.y, d = Math.hypot(dx, dy), s = (q.fast ? 96 : 26) * dt; if (d < s + 1) { q.go = null; q.fast = 0; q.wait = rr(1, 5); } else { q.x += dx / d * s; q.y += dy / d * s; q.pace += s; if (Math.abs(dx) > 1) q.face = Math.sign(dx); } return; }
      q.wait -= dt; if (q.wait <= 0) { const a = R() * TAU; q.go = this.verge(q.hx + Math.cos(a) * rr(8, 30), q.hy + Math.sin(a) * rr(4, 15)); }
    }
    drawPet(q) { const D = LS.critters[q.id]; if (!D) return; const mv = !!q.go || q.away > 0, k = mv ? (q.away > 0 ? this.t * 3 : q.pace / 20) % 1 : 0, i = Math.floor(k * 24) % 24, s = this.still(`pet.${q.id}.${mv ? i : 'x'}`, D.box, .5, g => D.draw(g, i / 24, mv)), z = (D.hop && q.go ? Math.sin(k * Math.PI) * 9 : 0) + Math.sin(q.up * Math.PI) * 16 + q.away * 120; this.shade(q.x, q.y + 1, 11, .26); this.put(s, q.x + q.away * 90 * q.face, q.y - z, { flip: q.face < 0 }); }
    poke(x, y) { const g = this.guest; if (g && Math.abs(g.x - x) < 24 && y < g.y + 9 && y > g.y - 54) return 'nib'; const q = this.pets.find(p => !p.away && Math.abs(p.x - x) < 20 && y < p.y + 8 && y > p.y - 30); if (!q || q.up > 0) return null; const D = LS.critters[q.id]; q.up = 1; if (D.flee) { q.away = .01; q.go = null; } this.word(q.x, q.y - 34, D.say, undefined, 17, 1); return q.id; }

    /* ---- Towers ---- */
    plot(p, ui) {
      const D = LS.towerArt.plot, on = ui.hover === p || (ui.sel && ui.sel.plot === p), s = this.still('plot', D.box, TU, g => D.base(g, 1, 0)), k = on ? .95 : ui.nudge ? .62 + (this.calm ? 0 : Math.sin(this.t * 3.6 + p.i * .8) * .32) : 0, y = p.y - (ui.nudge && !on ? Math.abs(Math.sin(this.t * 3 + p.i)) * 3 : 0);
      if (k) this.shine(p.x, y, 104, '#ff8a2e', k * .62); this.put(s, p.x, y, on ? { flash: .12 } : undefined);
      /* The first lesson speaks of a glowing ring: embers between the stones, and sparks that rise from them */
      if (k) { const c = this.c, ring = (w, col) => { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.arc(0, 0, 44, 0, TAU); c.stroke(); }; c.save(); c.translate(p.x, y - 5.8); c.scale(1, .575); this.shine(0, 0, 66, '#ff6a1c', k); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= k; ring(9, 'rgba(255,96,20,.42)'); ring(3, '#ff9a3c'); ring(1.2, '#ffe2a0'); c.restore(); if (!this.calm && R() < this.dt * (on ? 7 : 1.6)) { const a = R() * TAU; this.sparks(p.x + Math.cos(a) * 44, y - 5.8 + Math.sin(a) * 25, 2, 1, '#ffb04a', 40); } }
      for (const q of D.parts()) this.part(q, p.x, y, TU, 1, 'plot', { t: this.t + p.x * .013, kick: on ? .6 : 0 });
    }
    /* Towers are tall. Whoever is behind one still shimmers through its wall, so nobody gets lost there. Its crew stands in front of that. */
    behind(t) {
      const top = t.y - this.loft(t); for (const l of [this.b.foes, this.b.units]) for (const q of l) { if (q.dead || !q.ghost || q.hidden || q.dark > 0 || q.y >= t.y || q.y <= top) continue; const k = clamp((56 - Math.abs(q.x - t.x)) / 18, 0, 1); if (k > .02) { const [s, x, y, o] = q.ghost; this.put(s, x, y, { ...o, a: (o.a ?? 1) * k * .5 }); } }
    }
    loft(t) { return LS.towerTall(t.type, t.lv, t.m) + (LOFT[t.type] ?? 24); } // the building and whoever stands on it
    /* What only the picture needs to know about a tower */
    life(t) { return t.v || (t.v = { t: R() * 9, aim: .5, door: 0 }); }
    tower(t, dt) {
      const c = this.c, b = this.b, v = this.life(t), stage = t.lv + t.m * 3; if (v.stage !== stage) { v.stage = stage; if (!t.m) for (const m of t.lv < 3 ? [0] : [1, 2]) this.readyTower(t.type, Math.min(3, t.lv + 1), m); }
      const age = b.time - t.born, held = t.stop > 0, x = t.x, y = t.y, go = held ? 0 : dt * (t.hasteT > 0 ? 1.7 : 1) * (t.dust > 0 ? .55 : 1); if (!(b.clock > 0)) v.t += go; if (v.jerk > 0) v.jerk = Math.max(0, v.jerk - dt * 5); v.aim += (t.tilt - v.aim) * Math.min(1, dt * 10); v.door = Math.max(0, v.door - dt);
      if (t.fresh && age < BUILD) { LS.towerDraw(this.kit, TU, x, y, 'site', 1, 0, { t: v.t, kick: 0, open: 0, load: 1, face: 1, aim: .5 }); if (R() < dt * 9) this.burst('dust', x + rr(-28, 28), y + rr(-4, 10), .6, .35, rr(0, 40)); if (R() < dt * 16) { const X = x + rr(-24, 24), Z = rr(10, 60); this.bits(X, y, Z, ['#8a6a48', '#6b4a31', '#50565c'], 1, 70); this.sparks(X, y, Z, 2, '#ffc46a', 110); } this.bar(x, y - 112, age / BUILD, 44, 'ally'); return; }
      // it comes down from above, the ground shakes, it gives and springs back
      const q = age - (t.fresh ? BUILD : 0), up = this.calm || q >= FALL ? 0 : 58 * (1 - (Math.max(0, q) / FALL) ** 2), u = clamp((q - FALL) / .46, 0, 1), squash = this.calm || q >= 1 ? 0 : Math.sin(u * TAU * 1.25) * (1 - u) ** 2 * .3; if (!v.slam && q >= FALL && q < 1 && (t.fresh || v.slam === 0)) { v.slam = 1; this.slam(t); } if (up) this.shade(x, y, 52 - up * .3, .34);
      const give = (p, a) => p > 0 && p < 1 ? -Math.sin(p * TAU) * (1 - p) * a : 0, j = give(1 - clamp(t.kick, 0, 1), GIVE[t.type]) + give(1 - v.door / .75, .05); // the whole tower gives a little when it fires, or when its door flies open
      c.save(); if (up || squash || j) { c.translate(x, y - up); c.scale(1 + squash * .55 - j * .6, 1 - squash + j); c.translate(-x, -y); if (up) c.globalAlpha = Math.min(1, .25 + q * 9); } if (v.jerk > 0) c.translate(Math.sin(this.t * 70) * v.jerk * 4, 0); this.veil = held ? VEIL[t.stopBy] || null : null;
      // a dragon's head points where its fire goes; whatever else points at an enemy follows him softly
      let way = t.way; if (t.blow > 0) { const f = t.mark, L = t.r; way = clamp(Math.atan2(Math.sin(t.ang) * L / TILT - (f && this.aloft(f) ? SKY : 12) + LS.muzzle(t)[1], Math.max(24, Math.abs(Math.cos(t.ang) * L))), -1.1, 1.25); } v.way = lerp(v.way ?? way, way, held ? 0 : Math.min(1, dt * (t.blow > 0 ? 16 : 9))); v.since = t.kick > (v.kick || 0) ? 0 : (v.since ?? 99) + go; v.kick = t.kick;
      LS.towerDraw(this.kit, TU, x, y, t.type, t.lv, t.m, {
        t: v.t, way: v.way, since: v.since, charge: t.charge, n: t.n, blow: t.blow > 0 ? 1 : 0, live: !held, kick: ease.out(clamp(t.kick, 0, 1)), open: clamp(Math.min(v.door * 5, (.75 - v.door) * 8), 0, 1), load: t.s.rate ? clamp(t.cd > t.s.rate - .2 ? 1 : 1 - t.cd / t.s.rate, 0, 1) : 1, face: t.face, turn: (v.face = t.face, v.w = this.turn(v, held ? 0 : dt)), aim: v.aim, beam: t.beam ? .3 + t.ramp * .7 : 0, away: t.away > 0 ? 1 : 0,
        hidden: up ? null : () => this.behind(t),
        crew: (w, i, n) => this.crewman(t, v, w, i, n, go, held)
      }); this.veil = null; c.restore();
      if (t.hasteT > 0) { this.shine(x, y - 48, 76, '#ff9a3c', .3 + Math.sin(this.t * 9) * .08); if (R() < dt * 9) this.add({ k: 'spark', x: x + rr(-30, 30), y, z: rr(10, 80), vz: rr(40, 90), T: .5, col: '#ffb24a' }); } else if (t.light > 0 && R() < dt * 3) this.add({ k: 'star', x: x + rr(-30, 30), y, z: rr(4, 70), vz: 26, T: .8, s: rr(3, 6), vr: 3, col: '#cfe0f4' });
      if (!held && !up) this.aura(t, b.clock > 0 ? 0 : dt); if (t.brave > 0 && R() < dt * 3) this.add({ k: 'spark', x: x + rr(-26, 26), y, z: rr(20, 90), vz: rr(24, 50), T: .6, col: '#ffe08a' }); if (t.dust > 0 && R() < dt * 16) this.add({ k: 'star', x: x + rr(-38, 38), y, z: rr(40, 120), vz: -26, vx: rr(-8, 8), T: 1.1, s: rr(2.2, 4.6), vr: 3, col: '#d8c07a' });
      if (held) this.shut(t, v, dt);
    }
    /* One of the crew. He stretches now and then, and when he shoots, he aims at whom he means. */
    crewman(t, v, w, i, n, dt, held) {
      const q = (v.men || (v.men = [0, 1, 2].map(k => ({ id: t.i * 3 + k, how: {} }))))[i], a = n === 1 ? Math.max(t.act[0], t.act[1]) : t.act[i], was = t.pact ? n === 1 ? Math.max(t.pact[0], t.pact[1]) : t.pact[i] : -1, f = t.mark, won = this.b.state === 'won' && !held, o = q.how;
      if (f) o.up = clamp(Math.atan2(t.y + w.y * TU - 24 - (f.y - f.h * .5 - (this.aloft(f) ? SKY : 0)), Math.max(26, Math.abs(f.x - t.x - w.x * TU * t.face))), -.95, .7); const how = { who: q, how: o, dt };
      const A = LS.troopArt[w.art], busy = A && A.works && !held && !won && (t.cd > .05 || t.blow > 0 || f && !f.dead); if (busy && !(a >= 0)) { q.work = ((q.work || 0) + dt * A.works * (t.blow > 0 ? 1.5 : 1)) % 1; return Object.assign(how, { anim: 'own', k: q.work }); } q.work = 0;
      if (t.type === 'sword' || !(a >= 0) || held) { const rest = (v.t * .9 + i * 4.3) % (8.6 + i * 1.7), hop = won ? Math.abs(Math.sin(v.t * 6 + i * 1.3)) * 8 : 0, breath = held ? 0 : Math.sin(v.t * 4.6 + i * 2) * .012, look = rest < 1.6 && !held && !won; return Object.assign(how, { anim: won ? 'special' : look ? 'fidget' : 'idle', k: won ? part(v.t * .8 + i * .3) : look ? rest / 1.6 : part(v.t * .69 + i * .24), y: -hop, sx: 1 - breath * .6, sy: 1 + breath + hop * .004, sk: held ? 0 : Math.sin(v.t * 1.6 + i * 2.6) * .012 }); }
      const k = was >= 0 && was < a ? lerp(was, a, this.over / STEP) : a, w1 = Math.min(1, k / LET), w2 = clamp((k - LET) / (1 - LET), 0, 1), up = Math.sin(w2 * Math.PI) * (1 - w2 * .4); return Object.assign(how, { anim: 'attack', k, x: w2 > 0 ? up * 3.4 : -w1 * 2.6 * (1 - w2), y: w2 > 0 ? -up * 8.5 : w1 * 2.4, r: w2 > 0 ? up * .13 : -w1 * .07, sy: w2 > 0 ? 1 + up * .05 : 1 - w1 * .06 });
    }
    /* A tower hits the ground */
    slam(t) { const { x, y } = t, col = this.earth(), k = 1 + t.lv * .1 + (t.m ? .2 : 0); this.burst('dust', x, y + 2, 1.7 * k, .6); this.ring(x, y, 74 * k, col, .42, 9); this.clods(x, y, 9, 150); this.puffs(x, y + 3, 9, col, 1.5, 3); this.quake(2.2 * k); this.kick(0, 3 * k); if (!t.fresh) { this.stars(x, y, 14, 10, '#ffe0a0', 36); this.flare(x, y, 56, 104, '#ffc46a', .4); } }
    /* What is keeping a tower quiet */
    shut(t, v, dt) {
      const x = t.x, y = t.y, by = t.stopBy, up = Math.min(1, (t.stopT - t.stop) * 6), H = this.loft(t);
      if (by === 'ice') { const s = this.art('shotArt', 'ice', 0); this.put(s, x - 34, y + 11, { sx: 1.3 * up }); this.put(s, x + 36, y + 13, { flip: true, sx: 1.1 * up }); }
      else if (by === 'web') { const k = 1 - t.stop / t.stopT, s = this.art('shotArt', 'web', Math.min(4, Math.floor(k * 5))), q = ease.back(up) * (1 + (v.jerk || 0) * .06); this.put(s, x, y + 6, { sx: q * .98, sy: q * clamp(H / 124, .85, 1.2), sk: Math.sin(this.t * 2.4) * .012 }); }
      else if (by === 'fire') { for (const [dx, dy, s, q] of [[-34, 2, 15, 0], [30, 4, 17, 2], [-10, 9, 19, 4], [14, -6, 13, 1], [-22, -H * .45, 11, 3], [20, -H * .62, 12, 5]]) this.flame(x + dx, y + dy, s * 1.15 * up * Math.min(1, t.stop * 2), 1, 'fire', q * 1.9); this.shine(x, y - 30, 88, '#ff7a2c', .42); if (R() < dt * 12) this.add({ k: 'puff', x: x + rr(-20, 20), y, z: rr(40, H), vz: rr(40, 70), T: 1.1, s: rr(8, 14), r: R() * 6, i: (R() * 3) | 0, col: '#241d22' }); }
      else if (by === 'wind') { const c = this.c; c.save(); c.lineCap = 'round'; for (let i = 0; i < 5; i++) { const p = (this.t * 1.5 + i * .23) % 1, a = Math.sin(p * Math.PI) * up, yy = y - 14 - i * H * .2, w = 52 + (i % 2) * 14; for (const [col, lw, al] of [[INK, 5.4, .4], ['#c8d6d2', 2.8, .85]]) { c.globalAlpha = a * al; c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.ellipse(x, yy, w, w * .26, 0, p * TAU, p * TAU + 2.2); c.stroke(); } } c.restore(); }
      else if (by === 'quake') { for (let i = 0; i < 4; i++) { const p = this.t * 4.4 + i * TAU / 4; this.glint(x + Math.cos(p) * 34, y - H - 2 + Math.sin(p) * 9, 8, '#ffe0a0', p); } if (R() < dt * 8) this.add({ k: 'puff', x: x + rr(-40, 40), y: y + rr(-4, 8), z: 2, vz: 16, T: .6, s: rr(4, 8), col: this.earth() }); }
      else for (let i = 0; i < 4; i++) { const p = this.t * 2.8 + i * 1.6, s = this.doll((v.bats || (v.bats = [0, 1, 2, 3].map(n => ({ id: n * 5 + 1 }))))[i], 'foe', 'bat').act('walk', part(this.t * 1.9 + i * .27), dt); this.put(s, x + Math.cos(p) * 46, y - 76 + Math.sin(p) * 20, { flip: Math.sin(p) > 0, sx: .62 }); }
    }
    beam(t) {
      const c = this.c, f = t.beam; if (!f || f.dead) return; const x0 = t.x, y0 = t.y - LS.muzzle(t)[1], x1 = f.x, y1 = f.y - f.h * .5 - (this.aloft(f) ? SKY : 0), k = .4 + t.ramp * .6, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; c.save(); c.lineCap = 'round';
      for (const [w, col, a] of [[16 * k, '#6a35d6', .55], [10 * k, '#b48cff', .9], [4 * k, '#ffffff', 1]]) { c.strokeStyle = col; c.globalAlpha = a; c.lineWidth = w; c.beginPath(); for (let i = 0; i <= 16; i++) { const p = i / 16, s = Math.sin(p * 12 - this.t * 22) * 3 * Math.sin(p * Math.PI), x = x0 + dx * p + nx * s, y = y0 + dy * p + ny * s; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } c.restore();
      this.shine(x1, y1, 26 + 24 * t.ramp, '#b48cff', .9); this.shine(x0, y0, 24, '#d9c4ff', .9); if (R() < this.dt * 20) this.sparks(x1, y1, 0, 1, '#e9ddff', 140); if (R() < this.dt * 6) this.burst('magic', x1 + rr(-8, 8), y1 + rr(-8, 8), .5, .24);
    }

    /* ---- Figures ---- */
    /* How somebody holds himself, whatever he does: he leans into a run, his cloak stays behind when he is pushed, his head sinks when he sleeps and goes round when he has been hit on it, and he aims at whom he means */
    bearing(q, d) {
      const o = d.how, m = q.m, side = Math.sign(q.face) || 1, n = typeof q.id === 'number' ? q.id : 1; o.loud = o.look = o.up = o.flail = 0; o.shut = false; o.lean = m ? clamp(m.lean * side * 1.7, -.3, .3) : 0; o.push = m ? clamp(m.gone * side / d.unit, -40, 40) : 0;
      if (q.sleep > 0 || q.doze > 0) { o.shut = true; o.look = .3 + Math.sin(this.t * 1.7 + n) * .06; o.lean += .07; } else if (q.stun > 0) { o.look = Math.sin(this.t * 5.3 + n) * .2; o.lean += Math.sin(this.t * 3.7 + n) * .06; }
      const g = q.atk >= 0 && q.prey; if (g) o.up = clamp(Math.atan2(q.y - (q.h || 46) * .62 - (q.z || 0) - (q.fly ? SKY : 0) - (g.y - (g.h || 46) * .5 - (g.fly && !g.low ? SKY : 0)), Math.max(30, Math.abs(g.x - q.x))), -.9, .9); return o;
    }
    /* How far open a mouth is that talks */
    chatter(n) { return .2 + .7 * Math.abs(Math.sin(this.t * 10.3 + n) * Math.sin(this.t * 6.1 + n * 2)); }
    /* How far a stroke has come, between the last two steps of the battle */
    stroke(q) { const a = q.atk, w = q.pa; return w >= 0 && w < a ? lerp(w, a, this.over / STEP) : a; }
    /* What an enemy is doing just now; returns what there is to draw */
    foeActs(f, dt) {
      if (f.hen > 0) { f.doll = null; return this.whirl('bits', 'hen', f.pace / 26); } const id = f.look || f.type, a = LS.foeArt[id], d = this.doll(f, 'foe', id), o = this.bearing(f, d), t = this.ft, m = f.m || {}, late = STEP - this.over, up = f.fly && !f.low, loop = (n, k) => d.act(n, part(k), dt, o), once = (n, k) => d.act(n, clamp(k, 0, 1), dt, o); d.own = !!f.boss;
      if (this.act && !(f.rising > 0)) { if (this.act.speaks(f)) o.loud = this.chatter(f.id); return loop(up ? 'walk' : 'idle', this.t * (up ? FLAP[id] || 1.3 : .8) + f.id * .31); } // everybody listens
      if (f.rising > 0 && a.frames && a.frames.pile) { const q = 1 - (f.rising + late) / f.riseT; return once('pile', f.grave ? q : q < .14 ? 1 - q / .14 : q < .5 ? 0 : (q - .5) / .5); } // a heap of bones, for now
      if (this.b.clock > 0 || f.froze > 0) return d.hold(up ? 'walk' : 'idle', part(f.id * .37)); // like a statue
      if (m.fl > .36) return once('hurt', 0); // a blow that has been felt
      if (f.type === 'boulder' && f.mode === 'roll') return loop('roll', f.pace / 150); if (f.type === 'crusher' && f.mode === 'hot') return loop('hot', t * 1.4);
      if (f.sp) return once('special', f.sp.p < .6 ? f.sp.p / 1.2 : .5 + (f.sp.p - .6) * 1.25); if (f.toss > 0) return once('attack', 1 - (f.toss + late) / .5); if (f.atk >= 0) return once('attack', this.stroke(f));
      if (up) return loop('walk', t * (FLAP[id] || (f.big ? 1.3 : 2.1)) + f.id * .37); return m.walk ? loop('walk', m.pace / (a.step || 30)) : loop('idle', t * .8 + f.id * .31);
    }
    foe(f, dt) {
      if (f.leap) { this.thrown(f, dt); return; } const want = this.aloft(f) ? 1 : 0, was = this.alt(f); f.alt = was + clamp(want - was, -dt * 5.5, dt * 2.4); if (f.landT > 0) f.landT -= dt;
      const c = this.c, s = this.foeActs(f, dt), fly = want > 0, held = f.stun > 0 || f.sleep > 0 || this.b.clock > 0, art = LS.foeArt[f.look || f.type], piled = f.rising > 0 && art.frames && art.frames.pile, sink = f.rising > 0 && f.grave && !piled ? f.rising / f.riseT : f.sink || 0, hit = Math.max(0, f.hit), m = f.m, y = f.y - SKY * ease.inOut(f.alt) - (fly && !held ? Math.sin(this.ft * 3 + f.id) * 4 * f.alt : 0), x = f.x, calm = !m.walk && !fly && !held && !(f.atk >= 0) && !f.sp && !(f.rising > 0), breath = calm ? Math.sin(this.ft * 5 + f.id) * .012 : 0; if (sink >= .98) { this.put(this.art('shotArt', 'mound', Math.floor(this.t * 9) % LS.shotArt.mound.frames), f.x, f.y + 3); if (R() < dt * 12) this.clods(f.x, f.y, 1, 50); return; }
      const w = this.turn(f, held ? 0 : dt), thud = Math.max(0, f.landT || 0) / .2, o = { flip: w < 0, sx: f.scale * (1 + hit * .8 + thud * .22 - breath * .6) * Math.abs(w) * m.slim, sy: f.scale * (1 - hit * .8 - thud * .26 + breath), flash: hit * (f.big ? .9 : 1.9), sk: (fly ? -.7 : -.4) * m.lean - m.p * (f.big ? .002 : .0045) + (calm ? Math.sin(this.ft * 1.7 + f.id * 2) * .014 : 0) }; if (f.boss && this.b.level.echo) { o.tint = '#9a78ff'; o.ta = .34 + Math.sin(this.t * 2.6) * .07; this.shine(f.x, y - f.h * .45, f.h * .95, '#8a5cff', .3); if (R() < dt * 9) this.add({ k: 'smoke', x: f.x + rr(-24, 24), y: f.y - 2, z: rr(6, f.h * .8) + (fly ? SKY : 0), vx: -f.face * 14, vz: rr(8, 26), T: rr(.8, 1.4), s: rr(5, 10), col: '#a98cf0', seed: R() * 9 }); } if (f.charging) { o.r = .07; if (R() < dt * 22) this.burst('dust', f.x - f.face * 18, f.y, .4, .35); } else if (f.moving && !this.act && !fly && f.v > 76 && R() < dt * 5) this.add({ k: 'puff', low: true, x: f.x - f.face * 12, y: f.y, z: 2, vx: -f.face * 26, vz: 14, T: .4, s: 5, col: this.earth() });
      if (this.b.clock > 0) { o.tint = '#e6d8b0'; o.ta = .45; } else if (f.froze > 0) { o.tint = '#a9e2ff'; o.ta = .62; } else if (f.markT > 0) { o.tint = '#ff5a3a'; o.ta = .16 + Math.sin(this.t * 10) * .08; } else if (f.slows.wet && f.slows.wet.t > 0) { o.tint = '#8fc8ff'; o.ta = .3; } else if (f.poison) { o.tint = '#6f3c8c'; o.ta = .28; }
      if (f.hasteT > 0) { this.shine(f.x, y - f.h * .4, f.h * .8, '#ff7a3a', .34); if (R() < dt * 6) this.add({ k: 'text', x: f.x + rr(-10, 10), y: y - f.h * .5, vz: 40, T: .5, str: '\u00bb', col: '#f08a4a', s: 15 }); }
      if (f.rising > 0 && !LIES[f.type]) { if (f.low) { const k = 1 - f.rising / f.riseT; o.r = Math.sin(this.t * 46) * .03 * k; if (R() < dt * 30) this.sparks(f.x + rr(-30, 30), f.y, rr(20, f.h * .8), 1, '#ffb24a', 150); this.shine(f.x, f.y - f.h * .5, 60 + 100 * k, '#ff6a2c', k); } }
      else if (f.rising > 0) { const k = f.rising / f.riseT; o.r = -ease.inOut(clamp(k * 1.6 - .3, 0, 1)) * 1.45; if (R() < dt * 40) this.add({ k: 'flame', x: f.x + rr(-34, 34), y: f.y + rr(-4, 8), vz: rr(30, 80), T: .6, s: rr(8, 15) }); this.shine(f.x, f.y - 30, 120, '#ff8a2c', .5 * (1 - k)); }
      if (sink > 0) { c.save(); c.beginPath(); c.rect(f.x - 90, f.y - 160, 180, 163); c.clip(); this.put(s, x, y + sink * 52, o); c.restore(); this.put(this.whirl('shotArt', 'mound', this.t * 2), f.x, f.y + 4, { sx: sink }); f.ghost = null; } else { this.put(s, x, y, o); f.ghost = fly ? null : [s, x, y, o]; if (f.pins && f.pins.length && !(f.hen > 0) && !(f.rising > 0)) this.pins(f, x, y, w); if (f.atk > 0 && !f.sp) this.swipe(f, f.atk, x, y, Math.sign(w) || 1, f.h * f.scale); }
      if (f.froze > 0 && !fly) { const q = this.art('shotArt', 'ice', 0), k = Math.min(1, f.froze * 5) * f.scale; this.put(q, f.x - (f.big ? 24 : 11), f.y + 5, { sx: .62 * k }); this.put(q, f.x + (f.big ? 26 : 12), f.y + 6, { flip: true, sx: .52 * k }); }
      if (f.roots > 0 && f.thorny) { const k = this.t - f.rootT; this.put(this.art('shotArt', 'grasp', Math.min(9, Math.max(0, Math.floor((this.calm ? 1 : k * 4.2) * 9)))), f.x, f.y + 6, { sx: f.scale * (f.big ? 1.5 : .84) * (1 + Math.sin(this.t * 13 + f.id) * .03), sy: f.scale * (f.big ? 1.45 : .84) * Math.min(1, k * 7, f.roots * 5) }); } else if (f.roots > 0) { if (!f.rootT) f.rootT = this.t; this.put(this.art('shotArt', 'roots', 0), f.x, f.y + 5, { sx: f.scale * (f.big ? 1.35 : .82), sy: f.scale * (f.big ? 1.25 : .82) * ease.back(clamp((this.t - f.rootT) * 4, 0, 1)) * Math.min(1, f.roots * 5) }); } else f.rootT = f.thorny = 0;
      const top = y - (f.hen > 0 ? 30 : f.h * f.scale), up = fly ? SKY : 0;
      if (!(f.rising > 0)) this.shed(f, up, dt); if (f.type === 'crusher' && R() < dt * (f.mode === 'hot' ? 24 : 4 + f.heat * 10)) this.add({ k: 'puff', x: f.x - f.face * 26 + rr(-6, 6), y: f.y, z: rr(84, 96), vz: 60, vx: rr(-16, 16), T: 1.1, s: rr(7, 12), r: R() * 6, i: (R() * 3) | 0, col: f.mode === 'hot' ? '#b9b4b4' : '#2b242a' });
      if (f.burn && R() < dt * 12) this.add({ k: 'flame', x: f.x + rr(-8, 8), y: f.y + 1, z: rr(4, f.h * .7) + up, vz: 40, T: .46, s: rr(5, 9) }); if (f.burn && R() < dt * 5) this.add({ k: 'smoke', x: f.x + rr(-8, 8), y: f.y + 1, z: f.h * f.scale + up, vz: rr(20, 40), T: 1.1, s: rr(4, 7), col: '#241d22', seed: R() * 9 }); if (f.poison) { const w = f.h * f.scale; if (R() < dt * 13) this.add({ k: 'drop', x: f.x + rr(-.28, .28) * w, y: f.y + 2, z: rr(.2, .95) * w + up, vx: rr(-8, 8), vz: rr(-10, 24), g: 520, T: 1, s: rr(1.4, 2.8), col: '#7d4c9c', pool: '#2f1c40' }); if (R() < dt * 4) this.add({ k: 'smoke', x: f.x + rr(-.25, .25) * w, y: f.y + 1, z: rr(.4, 1) * w + up, vz: rr(18, 36), T: rr(.6, 1.1), s: rr(4, 7), col: '#40264f', seed: R() * 9 }); }
      if (f.markT > 0) this.put(this.icon('mark', .26), f.x, top - 20, { r: this.t * 1.4 }); if (f.stun > 0) for (let i = 0; i < 3; i++) { const p = this.t * 5 + i * TAU / 3; this.glint(f.x + Math.cos(p) * (f.big ? 26 : 14), top - 3 + Math.sin(p) * 4.4, 7.4, '#ffe0a0', p); } if (f.sleep > 0 && R() < dt * 3) this.add({ k: 'text', x: f.x + 8, y: top, vz: 24, vx: 9, T: 1.1, str: 'z', col: '#cfb6ff', s: 18 }); if (f.back > 0 && R() < dt * 4) this.add({ k: 'text', x: f.x, y: top, vz: 28, T: .7, str: '!', col: '#e8bd62', s: 18 });
    }
    /* Somebody in the air on the way to its place on the road: turning over once, or coming down on a thread */
    thrown(f, dt) {
      const q = f.leap; if (q.t < 0) return; if (q.deep) { this.climb(f, q, dt); return; } const p = clamp((q.t + this.over) / q.T, 0, 1), x = lerp(q.x, f.x, p), y = lerp(q.y, f.y, p), z = lerp(q.z, f.fly ? SKY : 0, q.thread ? ease.out(p) : p) + q.up * 4 * p * (1 - p), id = f.look || f.type, c = this.c; f.alt = f.fly ? 1 : 0; f.ghost = null; this.shade(f.x, f.y + 1, 11 * p * f.scale, .3 * p);
      if (q.thread) { c.save(); c.strokeStyle = INK; c.globalAlpha = .5 * Math.min(1, (1 - p) * 4); c.lineWidth = 3; c.beginPath(); c.moveTo(x, y - z - 8); c.lineTo(x, y - 330); c.stroke(); c.strokeStyle = '#ffffff'; c.globalAlpha *= 1.8; c.lineWidth = 1.4; c.stroke(); c.restore(); }
      let s; if (q.held) { const d = this.doll(f, 'foe', id), o = this.bearing(f, d), m = f.h * .8; o.flail = 1; s = d.act('hurt', 0, dt, o); c.save(); c.translate(x, y - z - m); c.rotate(Math.sin(this.t * 9) * .16); this.put(s, 0, m, { flip: f.face < 0, sx: f.scale }); c.restore(); if (R() < dt * 9) this.feathers(x, y - z - m, 1, ['#8a5a32', '#cdbb98', '#ffffff']); return; } // in the claws of a griffin
      if (f.fly || q.thread) s = this.foeActs(f, dt); else { const d = this.doll(f, 'foe', id), o = this.bearing(f, d); o.flail = 1; s = d.act('hurt', 0, dt, o); } const mid = f.h * .45; c.save(); c.translate(x, y - z - mid); if (!f.fly && !q.thread) c.rotate(f.face * (1 - p) * -5.4); this.put(s, 0, mid, { flip: f.face < 0, sx: f.scale }); c.restore();
    }
    /* Out of a chasm: first two eyes in the dark, then the rest of it */
    climb(f, q, dt) {
      const p = clamp((q.t + this.over) / q.T, 0, 1), k = ease.out(p), x = lerp(q.x, f.x, k), y = lerp(q.y, f.y, k), z = lerp(q.z, f.fly ? SKY : 0, k) + q.up * 4 * k * (1 - k), s = this.foeActs(f, dt), a = clamp(p * 6, 0, 1); f.ghost = null; f.alt = f.fly ? 1 : 0; this.put(s, x, y - z, { flip: f.face < 0, sx: f.scale * lerp(.72, 1, k), a, tint: '#1a0f2c', ta: .94 * (1 - k) ** .7, r: f.fly ? 0 : -f.face * .5 * Math.sin(k * Math.PI) }); if (p > .6 && R() < .3 && !f.fly) this.puffs(f.x, f.y + 2, 1, this.board.biome.sun, .7);
    }
    /* What a soldier or the hero is doing just now */
    unitActs(u, dt, { m, walk, own, still, won }) {
      const set = u.hero ? 'hero' : 'troop', id = u.hero ? u.look : u.art, a = this.looks(set, id), d = this.doll(u, set, id), o = this.bearing(u, d), late = STEP - this.over, loop = (n, k) => d.act(n, part(k), dt, o), once = (n, k) => d.act(n, clamp(k, 0, 1), dt, o), idle = this.t * (u.fly ? 1.5 : .8) + own * .21; d.fat = u.hero ? 2 : 1.2;
      if (this.act && !u.leap) { if (this.act.speaks(u)) o.loud = this.chatter(own); return loop('idle', idle); } if (won) return loop('special', this.t * .72 + own * .19); if (u.iced > 0) return d.hold();
      if (u.cast > 0) return once('special', 1 - (u.cast + late) / .75); if (u.whirl > 0) return once('attack', .5); if (m.fl > .36) return once('hurt', 0); if (u.leap) return once('own', .3 + .2 * clamp(u.leap.t / u.leap.T, 0, 1)); if (u.landT > 0 && still) return once('own', .58 + .42 * (1 - u.landT / .3)); if (u.own > 0) return once('own', 1 - (u.own + late) / .8);
      if (u.atk >= 0) return once('attack', this.stroke(u)); if (walk) return loop('walk', u.fly ? this.t * 2 : m.pace / (a.step || 27)); return u.rest > 5.9 && !u.fly ? once('fidget', (u.rest - 5.9) / 1.6) : loop('idle', idle + (u.slot || 0) * .33);
    }
    unit(u, dt) {
      const m = u.m, walk = m.walk && !u.leap || u.fly && u.moving, own = typeof u.id === 'number' ? u.id : 0, still = !walk && !(u.atk >= 0) && !(u.cast > 0) && !(u.own > 0) && !(u.whirl > 0) && !u.leap && !(u.stun > 0), won = this.b.state === 'won';
      if (u.leap) u.landT = .3; else if (u.landT > 0) u.landT -= dt; if (!still) u.rest = 0; else if ((u.rest = (u.rest || -(own * 1.7 % 4)) + dt) > 7.5) u.rest = -2.5 - (own * 2.3 % 4); const s = this.unitActs(u, dt, { m, walk, own, still, won });
      if (u.seen === undefined) u.seen = u.born === undefined ? -9 : this.t - this.b.time + u.born; const hit = Math.max(0, u.hit || 0), age = this.t - u.seen, dead = u.bones || u.lord, tree = u.art === 'sapling', grow = tree ? ease.back(clamp(age / .5, 0, 1)) * (u.life < .5 ? Math.max(.05, u.life * 2) : 1) : age < .3 && !dead ? ease.back(clamp(age / .3, 0, 1)) : 1, drop = !tree && !dead && u.kind === 'militia' && age < .3 ? (1 - ease.in(age / .3)) * 50 : 0, w = u.whirl > 0 ? Math.cos(this.t * 22) : this.turn(u, u.stun > 0 ? 0 : dt), fast = u.leap ? Math.sin(clamp(u.leap.t / u.leap.T, 0, 1) * Math.PI) * .08 : 0;
      const breath = still && !u.fly ? Math.sin(this.t * 5 + own) * .012 : 0, o = { flip: w < 0, sx: (1 + hit * .7 - fast - breath * .6) * lerp(.7, 1, grow) * Math.max(.16, Math.abs(w)) * m.slim, sy: (1 - hit * .7 + fast + breath) * grow, flash: hit * 1.7, sk: (u.fly ? -.8 : -.4) * m.lean - m.p * .0045 + (still && !u.fly ? Math.sin(this.t * 1.7 + own * 2) * .014 : 0) }, lift = drop + (u.z || 0) + (u.fly ? SKY + Math.sin(this.t * 2.6) * 4 : 0) + (won && !this.act ? Math.abs(Math.sin(this.t * 6 + own)) * 7 : 0);
      if (u.iced > 0) { u.iced -= dt; o.tint = '#a9dcf5'; o.ta = .6; } if (u.stun > 0 && u.fallen > 0) { u.fallen -= dt; o.r = -Math.min(1, u.fallen * 4) * 1.4; } else if (u.doze > 0) { o.sy *= .94; o.r = Math.sin(this.t * 1.8 + own) * .05 + .06 * u.face; } if (u.venom && !(u.iced > 0)) { o.tint = '#7f9c1c'; o.ta = .32 + Math.sin(this.t * 7) * .08; if (R() < dt * 8) this.add({ k: 'puff', x: u.x + rr(-9, 9), y: u.y, z: rr(10, 40), vz: 26, T: .6, s: rr(2.4, 4.4), col: '#8fae2c' }); } if (!tree && u.life !== undefined && u.life < 2) o.a = .55 + Math.sin(this.t * 16) * .35; if (u.fury > 0) this.shine(u.x, u.y - 20, 34, '#ff9a3c', .5);
      if (u.leap && R() < dt * 46) this.add({ k: 'puff', x: u.x + rr(-8, 8), y: u.y, z: (u.z || 0) + rr(6, 30), T: .34, s: rr(4, 7), r: R() * 6, col: this.earth() }); if (u.moving && !this.act && !u.fly && u.speed > 88 && R() < dt * 5) this.add({ k: 'puff', low: true, x: u.x - u.face * 10, y: u.y, z: 2, vx: -u.face * 24, vz: 12, T: .36, s: 4.4, col: this.earth() });
      if (u.rise > 0) { // out of the ground
        const c = this.c, k = clamp(u.rise / (u.lord ? 1 : .7), 0, 1); c.save(); c.beginPath(); c.rect(u.x - 70, u.y - 130, 140, 133); c.clip(); o.r = Math.sin(this.t * 30 + own) * .06 * k; this.put(s, u.x, u.y + k * (u.lord ? 74 : 50), o); c.restore(); this.put(this.whirl('shotArt', 'mound', this.t * 2), u.x, u.y + 4, { sx: (u.lord ? 1.4 : 1) * Math.min(1, k * 3) }); if (R() < dt * 14) this.clods(u.x, u.y, 1, 70); u.ghost = null; return;
      }
      this.put(s, u.x, u.y - lift, o); u.ghost = u.fly ? null : [s, u.x, u.y - lift, o]; if (u.atk > 0 && !(u.cast > 0) && !(u.own > 0)) this.swipe(u, u.atk, u.x, u.y - lift, Math.sign(w) || 1, u.hero ? 52 : 40); if (u.doze > 0) { if (R() < dt * 2.4) this.add({ k: 'text', x: u.x + 8, y: this.head(u), vz: 24, vx: 9, T: 1.2, str: 'z', col: '#cfb6ff', s: rr(15, 21) }); } else if (u.stun > 0) { const top = o.r ? u.y - 16 : this.head(u) + 2; for (let i = 0; i < 3; i++) { const p = this.t * 5 + i * TAU / 3; this.glint(u.x + Math.cos(p) * 11, top + Math.sin(p) * 3.6, 6.4, '#ffe0a0', p); } }
      if (u.id0 === 'barley' && R() < dt * 3) this.add({ k: 'text', x: u.x + rr(-60, 60), y: u.y + rr(-30, 30), vz: 22, T: .8, str: '+', col: '#b4d06a', s: 15 }); else if (u.id0 === 'isolde' && R() < dt * 5) this.add({ k: 'spark', x: u.x + rr(-14, 14), y: u.y, z: rr(20, 60), vz: rr(20, 50), T: .5, col: '#ffb24a' });
    }
    /* was: how much there was a moment ago; the part just lost stays white for an instant */
    bar(x, y, k, w, kind, f, was = 0) {
      const c = this.c, h = w > 40 ? 6 : 4.4, [col, hi] = BARS[kind]; k = clamp(k, 0, 1); x -= w / 2; c.fillStyle = INK; c.fillRect(x - 1.6, y - 1.6, w + 3.2, h + 3.2); c.fillStyle = '#2c0f0d'; c.fillRect(x, y, w, h); if (was > k + .004) { c.fillStyle = '#eadcb4'; c.fillRect(x, y, w * Math.min(1, was), h); } if (k > 0) { c.fillStyle = col; c.fillRect(x, y, Math.max(1, w * k), h); c.fillStyle = hi; c.fillRect(x, y, Math.max(1, w * k), h * .36); }
      if (f && !(f.hen > 0) && (f.armour > .15 || f.ward > .15)) this.put(this.icon(f.armour >= f.ward ? 'shield' : 'ward', .17), x - 5, y + h / 2);
    }

    stopped(k) { const c = this.c, T = this.b.clockT, a = clamp(Math.min(k * 2, (T - k) * 4), 0, 1); c.save(); c.globalAlpha = .22 * a; c.fillStyle = '#e6d8b0'; c.fillRect(W.x0, W.y0, W.w, W.h); c.globalAlpha = .5 * a; c.strokeStyle = '#fff3d8'; c.lineWidth = 12; c.beginPath(); c.arc(640, 360, 230, 0, TAU); c.stroke(); for (let i = 0; i < 12; i++) { const q = i / 12 * TAU; c.beginPath(); c.moveTo(640 + Math.cos(q) * 200, 360 + Math.sin(q) * 200); c.lineTo(640 + Math.cos(q) * 216, 360 + Math.sin(q) * 216); c.stroke(); } const q = -Math.PI / 2 + (T - k) / T * TAU; c.lineCap = 'round'; c.beginPath(); c.moveTo(640, 360); c.lineTo(640 + Math.cos(q) * 176, 360 + Math.sin(q) * 176); c.moveTo(640, 360); c.lineTo(640 + 90, 360 - 50); c.stroke(); c.restore(); }
  }
  Object.assign(View.prototype, LS.dolls, LS.effects, LS.motion, LS.weather, LS.deaths); LS.View = View; LS.FLAP = FLAP;
})();
