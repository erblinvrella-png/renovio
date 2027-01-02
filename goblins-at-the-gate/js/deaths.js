/* How somebody bleeds, breaks and dies, and what flies off them while they do. Mixed into the view (js/view.js).
   The battle only says who has died and of what; everything here is for the eye. */
(function () {
  'use strict';
  const { TAU, clamp, lerp, ease, rng } = LS.util, A = LS.paint, { alpha, canvas, dark, light } = A, SKY = LS.SKY, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const R = Math.random, rr = (a, b) => a + (b - a) * R(), pick = a => a[(R() * a.length) | 0], hash = i => { const q = sin(i * 127.1 + 31.7) * 43758.5453; return q - Math.floor(q); };
  const G = 640, CROWD = 26, DROPS = 110, POOLS = 28;                    // how hard the ground pulls; how many bodies, drops and pools may lie around

  /* What somebody is made of. wet: the drops, pool: what they leave on the ground, chips: small splinters, burst: the splash of a good hit */
  const STUFF = {
    ichor: { wet: ['#2f3d16', '#4c6120'], pool: '#1c2610', chips: ['#38421e', '#4a4f55', '#5d4430', '#2f2b2a'], burst: 'ichor' },
    gore:  { wet: ['#5a1013', '#8e1f1f'], pool: '#3a0d10', chips: ['#4d1414', '#4a4f55', '#5d4430', '#2f2b2a'], burst: 'gore' },
    black: { wet: ['#1d1420', '#3b2338'], pool: '#150e18', chips: ['#2c2030', '#5b4a50', '#8a8064', '#3c4046'], burst: 'gore' },
    jelly: { wet: ['#1f7468', '#57b8a2'], pool: '#174f49', chips: ['#2f9a88', '#86e2c8', '#1f6a60'], burst: 'jelly' },
    bone:  { chips: ['#cfc3a4', '#a2946f', '#6d5f45'] },
    stone: { chips: ['#5d6166', '#85898e', '#3c4046'] },
    ember: { chips: ['#2a1a18', '#e4541a', '#ffab36', '#4a2a22'], hot: true },
    mist:  { chips: ['#8fb6c9', '#3c4a66', '#1d2233'] },
    wood:  { chips: ['#6a4a2e', '#8a6540', '#4b4f56'] },
    spore: { wet: ['#5d6b22', '#98a83c'], pool: '#333c16', chips: ['#8f9a4a', '#c9b98a', '#5a3a5c'], burst: 'spore' },
    ice:   { chips: ['#dff2fb', '#8cc6e4', '#4f8fb8'] }
  };
  /* Who is made of what, and what comes loose */
  const MADE = {
    goblin: ['ichor', 'blade'], orc: ['gore', 'axe'], wolf: ['gore'], bat: ['gore', 'wing'], nipper: ['ichor', 'claw'], barrel: ['wood', 'plank', 'plank', 'plank', 'hoop', 'hoop'], ironorc: ['gore', 'helm', 'shield', 'axe'], cultist: ['gore', 'skull'], shaman: ['ichor', 'staff', 'skull'], kobold: ['ichor', 'spear', 'helm'], thrower: ['ichor', 'axe'], berserk: ['gore', 'axe', 'axe'],
    imp: ['ember', 'horn'], magma: ['ember', 'stone', 'stone', 'stone'], boar: ['gore', 'horn', 'spear'], wyvern: ['gore', 'claw', 'spear'], balloon: ['wood', 'plank', 'plank', 'plank', 'hoop', 'skull'], wraith: ['mist'], cyclops: ['gore', 'skull', 'bone', 'plank'], doorgob: ['ichor', 'plank', 'plank', 'helm'], kite: ['wood', 'bone', 'plank', 'bone'], ogre: ['gore', 'bone', 'skull'],
    slime: ['jelly', 'skull', 'rib'], slimelet: ['jelly', 'bone'], mimic: ['gore', 'plank', 'plank', 'hoop', 'claw'], troll: ['black', 'bone', 'stone'], ghoul: ['black', 'claw'], skeleton: ['bone', 'skull', 'rib', 'bone', 'blade'], bonearcher: ['bone', 'skull', 'rib', 'bone', 'bone'], necro: ['black', 'staff', 'skull'], spider: ['ichor', 'claw'], spiderling: ['ichor'], brood: ['ichor', 'claw', 'claw'], sporeling: ['spore'], moth: ['ichor', 'wing'],
    gargoyle: ['stone', 'stone', 'stone', 'horn'], golem: ['stone', 'stone', 'stone', 'stone', 'stone', 'ice', 'ice'], drake: ['gore', 'horn', 'claw'],
    grub: ['ichor', 'crown', 'blade', 'bone'], drummer: ['gore', 'skull', 'bone', 'hoop', 'plank'], boulder: ['stone', 'stone', 'stone', 'stone', 'stone', 'horn'], packmaster: ['gore', 'axe', 'helm', 'claw'], batqueen: ['gore', 'crown', 'wing', 'wing', 'claw'], bogbelly: ['ichor', 'skull', 'bone', 'plank'], crusher: ['ember', 'plank', 'plank', 'plank', 'hoop', 'hoop', 'skull', 'stone'], mammoth: ['gore', 'horn', 'horn', 'plank', 'skull'],
    giant: ['ice', 'ice', 'ice', 'ice', 'ice', 'axe', 'helm'], king: ['gore', 'shield', 'helm', 'blade'], king2: ['ember', 'crown', 'blade', 'stone', 'stone'], webmother: ['ichor', 'claw', 'claw', 'claw', 'skull'], morel: ['spore', 'staff', 'skull', 'bone'], tharn: ['black', 'crown', 'spear', 'helm'], vharn: ['bone', 'skull', 'rib', 'bone', 'bone', 'bone', 'horn'],
    malgrath: ['stone', 'horn', 'shield', 'crown', 'stone'], malgrath2: ['ember', 'horn', 'claw', 'claw'], malgrath3: ['ember', 'crown', 'horn', 'horn', 'stone', 'stone', 'blade']
  };
  /* Who sits on whom, how high, and what he wears */
  const RIDER = { boar: ['raider', 30, 'gore'], wyvern: ['knight', 26, 'gore'] };
  /* The light that was behind the eyes of a boss, and leaves with it */
  const SOULS = { grub: '#ffb43c', drummer: '#ff6a2a', boulder: '#ff6a2a', packmaster: '#ffd23a', batqueen: '#ff4a4a', bogbelly: '#d8ff4a', crusher: '#ff7a24', mammoth: '#ff5a34', giant: '#9fe8ff', king: '#7dffb0', king2: '#ff8a2c', webmother: '#ff5050', morel: '#5fe8dc', tharn: '#8ff0e0', vharn: '#58f2bd', malgrath: '#ffb02a', malgrath2: '#ff7a24', malgrath3: '#ff6a24' };
  /* The outline of a head that is coming off, from the neck round: across, up */
  const RING = [[-.5, 0], [.5, 0], [1.1, .2], [1.45, .5], [1.2, .85], [.5, 1.05], [-.5, 1.05], [-1.2, .85], [-1.45, .5], [-1.1, .2]];
  const NONE = { chips: [] }, of = type => STUFF[(MADE[type] || MADE.goblin)[0]];
  /* The kind of shot or blow that ended it */
  const BY = { arrow: 'arrow', bolt: 'arrow', rain: 'arrow', hawk: 'arrow', falcon: 'arrow', orb: 'magic', zap: 'magic', star: 'magic', flame: 'fire', wisp: 'fire', bomb: 'boom', pot: 'boom', rocket: 'boom', big: 'boom', keg: 'boom', meteor: 'boom', shard: 'boom', slug: 'boom', fire: 'fire', potato: 'boom', fireball: 'boom', spit: 'fire', shield: 'steel', knife: 'steel', rat: 'steel', frost: 'ice', ice: 'ice', lance: 'ice', spear: 'arrow', harpoon: 'arrow', quake: 'boom', crack: 'boom', ghost: 'magic', beat: 'magic', brew: 'acid' };
  /* What ended it: the shot or the blow, or whatever was still eating at it */
  const cause = (f, e) => f.froze > 0 ? 'ice' : BY[e.kind] || (e.kind ? 'steel' : e.tick && (f.burn || f.scorch > 0) ? 'fire' : e.tick && f.poison ? 'acid' : e.by === 'blast' ? 'boom' : e.by === 'magic' ? 'magic' : 'steel');
  const SHATTER = { golem: 1, gargoyle: 1 }, CRASH = { balloon: 1, kite: 1 }, HEAP = { skeleton: 1, bonearcher: 1 };
  /* What is left of a stroke in the air: the colour of the steel, and of a hero's own light */
  const EDGE = { maren: '#ffe9b0', barley: '#f0bf62', goran: '#ffae58', tock: '#ffd774', bruna: '#f2e2c4', alder: '#b9d076', sable: '#c79bff', cinder: '#ff9a4a', pip: '#f0deb4', king: '#c3a6ff', king2: '#ff8f3c', malgrath: '#ff9a54', malgrath2: '#ff8f3c', malgrath3: '#ffab4a', magma: '#ff8f3c', imp: '#ff9a4a', tharn: '#8fd6de', giant: '#c4e9f7', golem: '#8fe6da', skeleton: '#d3e4c6', great: '#ffd9c4' };
  /* [where the arc begins, where it ends, how far out, how thick]; angles for somebody who looks to the right */
  const ARCS = { swing: [[-2.5, .85, 1, 1]], swingF: [[-2.5, .85, 1, 1]], slam: [[-2.1, 1, 1.06, 1.35]], machine: [[-2.1, 1, 1.06, 1.35]], twin: [[-2.4, .8, 1, .9], [1.5, -1.5, .86, .8]], claw: [[-1.5, .7, .92, .3], [-1.4, .8, .78, .3], [-1.3, .9, .64, .3]], bite: [[-1.25, .1, .82, .34], [1.2, .1, .82, .34]] };

  /* The outline of a pool: never round, always the same for the same number */
  const pond = seed => { const p = new Path2D(), n = 15; for (let i = 0; i < n; i++) { const a = i / n * TAU, q = .72 + hash(seed + i * 3.1) * .34, b = (i + .5) / n * TAU, w = .8 + hash(seed + i * 7.7) * .4; if (!i) p.moveTo(cos(a) * q, sin(a) * q); else p.lineTo(cos(a) * q, sin(a) * q); p.quadraticCurveTo(cos(b) * w, sin(b) * w, cos((i + 1) / n * TAU) * (.72 + hash(seed + (i + 1) % n * 3.1) * .34), sin((i + 1) / n * TAU) * (.72 + hash(seed + (i + 1) % n * 3.1) * .34)); } return p; };
  const PONDS = [1, 2, 3, 4].map(pond);

  LS.gore = { STUFF, MADE, RIDER, of, EDGE };
  LS.deaths = {
    /* The movements in which somebody can go down. Whoever has four legs or wings knows only one; of the big ones, which take a lot of memory, one is enough. */
    ends(type) { const a = LS.foeArt[type], D = LS.foes[type]; return a.dies === false || type === 'barrel' || SHATTER[type] || HEAP[type] ? [] : a.pose ? ['die'] : D.big ? ['die2'] : ['die2', 'die']; },
    /* A new battle: nothing lies around yet */
    clean() { this.stains = []; this.pools = []; },

    /* ---- Blood, splinters and lost weapons ---- */
    bleed(x, y, z, n, dir, M, pow = 1) { if (!M.wet) return; if (this.calm) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) this.add({ k: 'drop', x: x + rr(-4, 4), y: y + rr(-2, 3), z: z + rr(-5, 5), vx: dir * rr(10, 150) * pow + rr(-44, 44), vy: rr(-24, 28), vz: rr(20, 190) * pow, g: G, T: 2, s: rr(1.3, 3.1), col: pick(M.wet), pool: M.pool }); },
    /* A drop comes down */
    fleck(x, y, s, col, T = 9) { const l = this.stains; l.push({ x, y, a: s * rr(1, 1.9), b: s * rr(.5, .8), t: this.t, T, col }); if (l.length > DROPS) l.splice(0, l.length - DROPS); },
    pool(x, y, r, col, T = 7) { const l = this.pools, old = l.find(p => p.col === col && Math.hypot(p.x - x, (p.y - y) * 1.7) < Math.max(p.r, r) * .6); if (old) { old.t = Math.min(old.t, .6); old.r = Math.max(old.r, r * 1.08); return; } l.push({ x, y, r, col, T, t: 0, d: PONDS[(R() * 4) | 0], f: R() < .5 ? -1 : 1 }); if (l.length > POOLS) l.shift(); },
    /* Under everybody's feet. All drops of one colour are one single shape: that is what makes a hundred of them cheap. */
    mess(dt) {
      const c = this.c; if (this.pools.length) { this.pools = this.pools.filter(p => (p.t += dt) < p.T); for (const p of this.pools) { const g = ease.out(clamp(p.t / 1.1, 0, 1)), a = Math.min(1, (p.T - p.t) / 2.4); c.save(); c.translate(p.x, p.y); c.scale(p.r * g * p.f, p.r * g * .46); c.globalAlpha = a * .8; c.fillStyle = p.col; c.fill(p.d); c.scale(.7, .66); c.translate(-.12, -.16); c.globalAlpha = a * .3; c.fillStyle = light(p.col, .3); c.fill(p.d); c.restore(); } }
      const l = this.stains; if (!l.length) return; let n = 0; while (n < l.length && this.t - l[n].t > l[n].T) n++; if (n) l.splice(0, n); const sets = new Map(); for (const q of l) { const u = (this.t - q.t) / q.T, k = u < .55 ? 0 : u < .75 ? 1 : 2, key = q.col + k; let s = sets.get(key); if (!s) sets.set(key, s = [q.col, k, []]); s[2].push(q); }
      for (const [col, k, list] of sets.values()) { c.globalAlpha = [.78, .5, .24][k]; c.fillStyle = col; c.beginPath(); for (const q of list) { c.moveTo(q.x + q.a, q.y); c.ellipse(q.x, q.y, q.a, q.b, 0, 0, TAU); } c.fill(); } c.globalAlpha = 1;
    },
    /* Something heavy leaves its owner: turns over, bounces, lies still, is gone */
    toss(x, y, z, list, dir, pow = 1, sc = 1) { if (this.calm) list = list.slice(0, 1); for (const id of list) this.add({ k: 'gear', id: 'g_' + id, x, y: y + rr(-4, 4), z: Math.max(4, z + rr(-8, 8)), vx: (dir * rr(24, 120) + rr(-56, 56)) * pow, vy: rr(-30, 30), vz: rr(150, 290) * Math.sqrt(pow), g: G, T: rr(2.3, 3.4), r: rr(0, TAU), vr: rr(6, 15) * (R() < .5 ? -1 : 1), s: sc }); },
    gear(q) { if (q.lie && !q.stuck) q.r += (Math.round(q.r / PI) * PI + (q.tip ?? (q.tip = rr(-.32, .32))) - q.r) * Math.min(1, this.dt * 14); this.put(this.art('shotArt', q.id, 0), q.x, q.y - q.z, { r: q.r, flip: q.flip, sx: q.s, sy: q.s * (q.lie && !q.stuck ? .82 : 1), a: Math.min(1, (q.T - q.t) * 2.2) }); },
    /* An arrow that has met nobody */
    planted(x, y, vx, tilt = 0) { this.add({ k: 'gear', id: 'stuck', x, y, z: 1, T: rr(3.4, 5), r: rr(.7, 1.15) + tilt, flip: vx < 0, s: rr(.86, 1), lie: 1, stuck: 1 }); this.add({ k: 'puff', x, y, z: 2, vz: 14, T: .3, s: 3.4, col: this.earth(), low: true }); },
    /* An arrow that has met somebody stays where it went in */
    pin(f, vx, vy) { if (f.hen > 0) return; const l = f.pins || (f.pins = []), side = vx < 0 ? -1 : 1, h = f.h * f.scale; l.push({ x: rr(-.05, .2) * h * -side * (Math.sign(f.face) || 1), z: rr(.34, .7) * h, r: Math.atan2(vy, Math.abs(vx) + 1) * .8 + rr(-.2, .2), s: side * (Math.sign(f.face) || 1), t: this.t }); if (l.length > (f.big ? 6 : 3)) l.shift(); },
    /* All arrows in somebody, drawn on top; w: how wide it looks just now, below zero facing left */
    pins(f, x, y, w) { const s = this.art('shotArt', 'stuck', 0), k = f.big ? 1.05 : .86; for (const p of f.pins) { const u = this.t - p.t, dir = p.s * (w < 0 ? -1 : 1); this.put(s, x + p.x * w, y - p.z, { flip: dir < 0, r: p.r + (u < .4 ? sin(u * 60) * .22 * (1 - u / .4) : 0), sx: k * Math.max(.5, Math.abs(w)), sy: k }); } },

    /* ---- The path of a weapon ---- */
    /* k: how far the stroke has come, s: side, h: how tall whoever strikes is. A bright edge that runs ahead and a tail that follows and gets thin. */
    swipe(q, k, x, y, s, h) {
      if (!(k > .3 && k < .72) || this.calm) return; const art = this.figure(q), kind = art.kind, c = this.c, id = q.hero ? q.id0 : q.art || q.type, col = EDGE[id] || (q.D && !q.hero ? '#d4d3c2' : '#e8eff2'), X = x + s * h * .1, Y = y - h * .5;
      if (kind === 'thrust' || kind === 'thrustF') { const u = clamp((k - .36) / .1, 0, 1), v = clamp((k - .46) / .2, 0, 1); if (u <= 0 || v >= 1) return; const a = X + s * h * lerp(.1, .75, v), b = X + s * h * lerp(.3, 1.12, ease.out(u)); c.globalAlpha = .7 * (1 - v); c.fillStyle = col; c.beginPath(); c.moveTo(a, Y + 1); c.lineTo(lerp(a, b, .7), Y - h * .055); c.lineTo(b, Y + 1); c.lineTo(lerp(a, b, .7), Y + h * .055); c.closePath(); c.fill(); c.globalAlpha = 1; return; }
      if (kind === 'flurry') { for (let i = 0; i < 3; i++) { const u = clamp((k - .3 - i * .09) / .16, 0, 1); if (u <= 0 || u >= 1) continue; const a = [-.5, .6, -1.1][i], L = h * .62, w = h * .07 * (1 - u); c.save(); c.translate(X + s * h * .4, Y); c.scale(s, 1); c.rotate(a); c.globalAlpha = (1 - u) * .9; c.fillStyle = col; c.beginPath(); c.moveTo(-L * .5, 0); c.quadraticCurveTo(0, -w * 1.6, L * (.2 + u * .5), 0); c.quadraticCurveTo(0, w, -L * .5, 0); c.fill(); c.restore(); } c.globalAlpha = 1; return; }
      const list = ARCS[kind] || (kind ? null : ARCS.bite); if (!list) return; const beast = list === ARCS.bite;
      list.forEach(([a0, a1, far, fat], i) => {
        const d = k - .34 - (kind === 'twin' ? i * .07 : 0), u = ease.out(clamp(d / .15, 0, 1)), v = clamp((d - .06) / .22, 0, 1); if (u <= 0 || v >= 1) return; const thin = kind === 'claw' || beast; c.fillStyle = col; c.globalAlpha = (1 - v) * (thin ? .85 : .5); this.sickle(X + (beast ? s * h * .3 : 0), Y, (h * .72 + 7) * far * (beast ? .72 : 1), h * .24 * fat, lerp(a0, a1, v * v * (3 - 2 * v)), lerp(a0, a1, u), s, .92); c.fill(); if (thin) return;
        c.fillStyle = '#fffaf0'; c.globalAlpha = (1 - v) * .75; this.sickle(X, Y, (h * .72 + 7) * far * .99, h * .07 * fat, lerp(a0, a1, .3 + .7 * v), lerp(a0, a1, u), s, .92); c.fill();
      }); c.globalAlpha = 1;
    },

    /* ---- The end ---- */
    /* The fallen boss has said its last words */
    release() { for (const q of this.fx) if (q.hold) q.hold = false; },
    /* Everything that lies or falls among the figures, for the list that is drawn from back to front */
    among(list) { for (const q of this.fx) if (q.k === 'corpse') list.push([q.y - (q.down || q.stage > 1 ? 7 : 0), () => this.corpse(q)]); else if (q.k === 'gear') list.push([q.y - (q.z < 2 && !q.stuck ? 6 : 0), () => this.gear(q)]); else if (q.k === 'shard') list.push([q.y - (q.z < 2 ? 6 : 0), () => this.shard(q)]); else if (q.low) list.push([q.y - 2, () => this.puff(q)]); },
    /* A body more. When too many lie around, the oldest goes. */
    lay(q) { const l = this.fx.filter(o => o.k === 'corpse' && !o.boss && o.t < o.T - .5); if (l.length > CROWD) l[0].t = l[0].T - .5; const a = LS[{ foe: 'foeArt', hero: 'heroArt', troop: 'troopArt' }[q.set || 'foe']][q.id]; if (a && a.pose) q.anim = 'die'; else if (q.big) q.anim = 'die2'; this.add({ k: 'corpse', anim: 'die', fall: .58, set: 'foe', sc: 1, dir: 1, limp: !!(a && a.pose && a.headAt), side: a && a.pose ? 0 : q.anim === 'die2' ? -q.dir : q.dir, ...q }); },
    /* A rider is thrown out of the saddle and comes down on his own */
    unseat(f, q, by) { const [id, up] = RIDER[f.type], z0 = q.z + up * q.sc, vz = rr(150, 230), dir = R() < .5 ? 1 : -1, S = LS.foeArt[id], doll = new LS.dolls.Doll(this, S, S.unit || .5), was = f.doll && f.doll.actor.kids.get('mate0'); if (was) doll.actor.top.inherit(was); this.lay({ id, doll, x: q.x, y: q.y + 3, face: q.face, sc: q.sc * .98, h: 50, stuff: 'gore', M: STUFF[f.type === 'boar' ? 'ichor' : 'gore'], dir, by, how: 'fling', anim: 'die', vx: dir * rr(70, 130), vy: rr(-14, 26), vz, z0, spin: dir * PI / 2, burnt: by === 'boom' || by === 'fire', T: rr(2.8, 3.6), land: (vz + Math.sqrt(vz * vz + 2 * G * z0)) / G }); },
    death(e) {
      const f = e.foe, hen = f.hen > 0, fly = f.fly && !f.low && !hen, [x, y] = this.spot(f), z = fly ? SKY : 0, sc = f.scale, h = f.h * sc, mid = z + h * .5, face = Math.sign(f.face) || 1, id = f.look || f.type, [stuff, ...load] = MADE[f.type] || MADE.goblin, M = STUFF[stuff], by = cause(f, e), dir = -face;
      if (e.gold) this.add({ k: 'coin', x, y, z: h + z + 4, vz: 48, g: 50, T: 1, str: '+' + e.gold });
      if (hen) { this.feathers(x, y, 9, '#e6dfcf'); this.burst('poof', x, y, .7, .3, 12); this.lay({ how: 'flip', spr: this.art('bits', 'hen', 0), x, y, z: 1, vx: dir * 40, vz: 150, face, T: 1.4, h: 26 }); return; }
      const q = { id, doll: f.doll, x, y, z, face, sc, h, stuff, M, big: f.big, boss: f.boss, pins: f.pins, dir, by }, whole = () => this.relic(f, id);
      if (f.boss) { this.fell(e, q, load, mid); return; }
      if (e.kind === 'burst' || f.type === 'barrel') { this.shatter(whole(), x, y, 0, { face, sc, pow: 1.4, dir: 0, cols: 4, rows: 5, T: 1.1 }); this.toss(x, y, 16, load, dir, 1.3, .9); this.bits(x, y, 14, M.chips, 10, 170); return; }
      if (CRASH[f.type]) { this.lay({ ...q, how: 'crash', T: 9, vz: 40, load, vx: face * 26 }); this.flare(x, y, mid, 60, '#ff8a2c', .3); return; }
      if (f.type === 'mimic') this.spill(x, y, 24, 8); if (RIDER[f.type] && by !== 'ice' && !f.cleft) this.unseat(f, q, by);
      if (by === 'ice' && !f.big) { this.shatter(whole(), x, y, z, { face, sc, pow: 1, dir, cols: 4, rows: 5, tint: '#a9ddf2', ta: .66, T: 1.5 }); this.burst('frosty', x, y, 1.1, .4, mid); this.bits(x, y, mid, STUFF.ice.chips, 10, 170); this.toss(x, y, mid, ['ice', 'ice'], 0, .8, .6); this.flare(x, y, mid, 40, '#9adfff', .3); return; }
      if (f.cleft && !f.big && !fly && M.wet) { this.cleave(this.sprite('foe', id, 'hurt', 0), x, y, { face, sc, h, dir, M, id, q }); this.burst(M.burst, x, y, 1.1, .45, mid - 6); this.toss(x, y, mid, load, dir, 1.2, .82); this.kick(dir, 3); return; }
      if (SHATTER[f.type]) { this.shatter(whole(), x, y, z, { face, sc, pow: by === 'boom' ? 1.5 : .8, dir, cols: 4, rows: f.big ? 6 : 5, T: f.big ? 2.6 : 1.8 }); this.burst('ash', x, y, f.big ? 1.9 : 1, .55, z); this.toss(x, y, mid, load, dir, f.big ? 1.1 : .8, f.big ? 1.1 : .7); this.bits(x, y, mid, M.chips, f.big ? 22 : 9, 190); if (f.big) { this.burst('dust', x, y, 2.1, .6); this.ring(x, y, 92, this.earth(), .5, 8); this.quake(5); this.kick(0, 5); this.heavy(); } return; }
      if (HEAP[f.type] && by !== 'magic') { const wild = by === 'boom' ? 1.7 : 1; this.toss(x, y, mid, wild > 1 ? [...load, 'bone', 'rib', 'bone'] : load, dir, wild, .8); this.bits(x, y, mid, M.chips, 8, 120); if (wild === 1) this.lay({ ...q, how: 'heap', T: 2.6 }); else this.shatter(whole(), x, y, z, { face, sc, pow: 1.5, dir, cols: 3, rows: 5, T: 1.2 }); this.puffs(x, y, 3, this.earth()); return; }
      if (stuff === 'mist' || by === 'magic' && !f.big) { const own = stuff === 'mist'; this.lay({ ...q, how: 'fade', T: own ? 1.25 : .95, tint: own ? '#16233c' : '#7a48cc', anim: 'die', up: own ? 60 : 52 }); this.flare(x, y, mid, own ? 56 : 46, own ? '#6fa8d8' : '#a673ff', .4); if (own) this.burst('shadow', x, y, .9, .6, mid - 14); return; }
      if (stuff === 'jelly' || by === 'acid' && !f.big && !fly) { const own = stuff === 'jelly'; if (own) { this.burst('jelly', x, y, f.type === 'slime' ? 1.3 : .8, .45); this.bleed(x, y, 14, 9, dir, M, 1.2); } this.lay({ ...q, how: 'melt', T: 1.7, tint: own ? M.wet[1] : '#5f7a1c', anim: 'die2', pool: own ? M.pool : '#33490f', load: own ? load : ['skull', 'rib'] }); this.pool(x, y + 1, h * (own ? .7 : .5), own ? M.pool : '#33490f', 5); return; }
      // everybody else is a body that falls
      const strong = by === 'boom' || by === 'steel' && R() < .3; if (M.burst && by !== 'fire') this.burst(M.burst, x, y, clamp(h / 52, .6, 1.7), .42, mid - 6); this.bleed(x, y, mid, f.big ? 16 : 8, dir, M, f.big ? 1.3 : 1); this.bits(x, y, mid, M.chips, f.big ? 12 : 4, 120); this.toss(x, y, mid, f.big ? load : load.filter(() => R() < .72), dir, strong ? 1.3 : .9, f.big ? 1.1 : .82);
      const burnt = by === 'boom' || by === 'fire'; if (fly) { const vz = by === 'boom' ? 120 : 40; this.lay({ ...q, how: 'sky', vx: face * rr(14, 50) + (by === 'boom' ? dir * 90 : 0), vz, spin: f.big ? 0 : dir * TAU, burnt, anim: 'die', T: 3.1, land: (vz + Math.sqrt(vz * vz + 2 * G * .8 * z)) / (G * .8) }); }
      else if (by === 'boom' && !f.big && !this.calm) { const vz = rr(230, 330); this.lay({ ...q, how: 'fling', vx: dir * rr(60, 150), vy: rr(-22, 22), vz, spin: dir * (PI / 2 + (R() < .5 ? TAU : 0)), burnt, anim: 'die', T: 3.2, land: 2 * vz / G }); }
      else this.lay({ ...q, how: 'drop', vx: dir * (f.big ? 26 : by === 'arrow' ? 60 : 44) * (strong ? 1.6 : 1), burnt, ice: by === 'ice', anim: by === 'arrow' || strong ? 'die' : R() < .62 ? 'die2' : 'die', fall: f.big ? .95 : by === 'arrow' ? .5 : .62, T: f.big ? 4 : 3 });
      if (f.big) { this.halt(.04); this.quake(2); }
    },
    /* A boss does not simply fall. It staggers, breaks open, goes down on its knees, and says something if it has something to say. */
    fell(e, q, load, mid) {
      const { x, y, M } = q; this.halt(.14); this.linger = this.calm ? 0 : .9; this.quake(5); this.kick(0, 6); this.flare(x, y, mid, 150, M.hot ? '#ff8a2c' : '#ffdca0', .5); if (M.burst) this.burst(M.burst, x, y, 2.1, .5, mid - 10); this.bleed(x, y, mid, 26, 0, M, 1.5); this.bits(x, y, mid, M.chips, 18, 200);
      this.lay({ ...q, how: 'boss', anim: q.z ? 'die' : 'die2', T: 60, hold: e.hold, load, bursts: 0, stage: 0, vz: 30, end: 0 });
    },
    /* A soldier or a hero falls */
    fallen(u) {
      const [x, y] = this.spot(u), face = Math.sign(u.face) || 1, id = u.hero ? u.look : u.art, h = this.tall(u.hero ? 'hero' : 'troop', id) * .8, M = STUFF.gore, bird = u.fly && u.hero;
      if (u.art === 'sapling') { this.burst('leaf', x, y, 1, .7, 14); this.bits(x, y, 14, ['#4b3424', '#6a4a2e', '#5d6b2c'], 8, 110); this.toss(x, y, 14, ['plank'], -face, .7, .7); return; }
      if (u.bones || u.lord) { const k = u.lord ? 1.5 : 1, s = u.doll && u.doll.n ? this.relic(u, id) : this.sprite('troop', id, 'hurt', 0); this.shatter(s, x, y, 0, { face, sc: 1, pow: .8 * k, dir: -face, cols: 4, rows: 5, T: 1.3 }); this.toss(x, y, h * .5, u.lord ? ['skull', 'rib', 'bone', 'bone', 'rib', 'helm', 'blade'] : ['skull', 'rib', 'bone', 'bone'], -face, k, .8 * k); this.bits(x, y, h * .5, STUFF.bone.chips, 9, 130); this.puffs(x, y, 3, this.earth()); this.flare(x, y, h * .6, 44 * k, '#5fe08a', .4); return; }
      if (!u.hero) { this.bleed(x, y, h * .5, 6, -face, M, .9); this.burst('gore', x, y, .55, .36, h * .4); this.toss(x, y, h * .5, u.art === 'militia' ? ['spear'] : u.art === 'captain' ? ['blade', 'helm'] : u.art === 'great' ? ['blade', 'helm'] : R() < .6 ? ['blade', 'shield'] : ['blade'], -face, .8, .8); }
      const vz = 60, doll = u.doll; u.doll = null; this.lay({ set: u.hero ? 'hero' : 'troop', id, doll, x, y, z: bird ? SKY : 0, face, h, M: u.hero ? NONE : M, dir: -face, hero: u.hero, how: bird ? 'sky' : 'drop', vx: -face * 40, vz, spin: 0, anim: u.hero || u.art === 'militia' || R() < .5 ? 'die2' : 'die', fall: .6, T: u.hero ? 3.2 : 2.6, land: (vz + Math.sqrt(vz * vz + 2 * G * .8 * SKY)) / (G * .8) }); if (u.hero) { this.quake(3); this.kick(-face, 4); }
    },
    feathers(x, y, n, col) { for (let i = 0; i < n; i++) this.add({ k: 'feather', x: x + rr(-14, 14), y, z: rr(18, 48), vx: rr(-30, 30), vz: rr(-14, 34), T: rr(.7, 1.4), s: rr(5, 8), r: rr(0, 6), vr: rr(-3, 3), col: Array.isArray(col) ? pick(col) : col }); },
    /* Something very heavy hits the ground; only in a real battle */
    heavy() { if (LS.app && LS.app.battle === this.b && LS.audio) LS.audio.sfx('thump'); },

    /* A picture falls apart. The pieces are cut once along a crooked grid and then fly, turn, bounce and fade on their own.
       o: face, sc, pow, dir, cols, rows, T, tint, ta, wait (the upper ones later) */
    shatter(s, x, y, z, o) {
      if (!s || !s.img.width) return; const C = this.calm ? 2 : o.cols, N = this.calm ? 2 : o.rows, seed = R() * 99, side = o.face < 0 ? -1 : 1, pow = o.pow, bend = (a, n) => a > 0 && a < n ? .7 / n : 0, at = (i, j) => [-s.ox + s.w * (i / C + (hash(seed + i * 5 + j * 11) - .5) * bend(i, C)), -s.oy + s.h * (j / N + (hash(seed + i * 13 + j * 3) - .5) * bend(j, N))];
      for (let j = 0; j < N; j++) for (let i = 0; i < C; i++) { const q = this.chunk(s, [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]), far = clamp(q.cx * o.sc / 26, -1.4, 1.4) * side; this.add({ ...q, x: x + q.cx * o.sc * side, y: y + rr(-1, 3), z: Math.max(0, z - q.cy * o.sc), vx: (far * 70 + o.dir * 40 + rr(-26, 26)) * pow, vy: rr(-16, 20) * pow, vz: rr(10, 150) * pow, T: o.T * rr(.8, 1.1), vr: rr(-9, 9) * pow, s: o.sc, flip: side < 0, tint: o.tint, ta: o.ta, t: -(o.wait || 0) * (1 - (j + .5) / N) * rr(.8, 1.2) }); }
    },
    /* One piece of a picture: its outline, in the dots of that picture, and its middle */
    chunk(s, P) { const k = s.img.width / s.w, d = new Path2D(); P.forEach(([x, y], n) => n ? d.lineTo((x + s.ox) * k, (y + s.oy) * k) : d.moveTo((x + s.ox) * k, (y + s.oy) * k)); d.closePath(); return { k: 'shard', spr: s, d, g: G, cx: P.reduce((q, p) => q + p[0], 0) / P.length, cy: P.reduce((q, p) => q + p[1], 0) / P.length }; },
    /* A picture as a cloth to fill shapes with: much cheaper than cutting it out every time */
    cloth(s, col) { const m = s.cloth || (s.cloth = {}), key = col || 'own'; return m[key] || (m[key] = this.c.createPattern(col ? this.tinted(s, col) : s.img, 'no-repeat')); },
    shard(q) { const s = q.spr, c = this.c; if (!s.img.width) return; const k = s.w / s.img.width; c.save(); c.translate(q.x, q.y - q.z); if (q.flip) c.scale(-1, 1); c.rotate(q.r); c.scale(q.s * k, q.s * k); c.translate(-(s.ox + q.cx) / k, -(s.oy + q.cy) / k); c.globalAlpha *= q.t < 0 ? 1 : clamp((q.T - q.t) * 2.6, 0, 1); c.fillStyle = this.cloth(s); c.fill(q.d); if (q.tint) { c.globalAlpha *= q.ta; c.fillStyle = this.cloth(s, q.tint); c.fill(q.d); } c.restore(); },
    /* The head comes off and the body has not noticed yet; whoever has no neck is cut in two on a slant */
    cleave(s, x, y, o) {
      if (!s.img.width) return; const side = o.face < 0 ? -1 : 1, a = LS.foeArt[o.id];
      if (a && a.sh && a.hip) {
        const e = a.unit || .5, up = a.sh + 3 - a.hip, X = -sin(.5) * up * e, Y = (3 - a.hip - cos(.5) * up) * e, R = 17 * e, H = 46 * e, [ax, ay, bx, by] = [cos(.5) * R, -sin(.5) * R, -sin(.5) * H, -cos(.5) * H], [L, E, T, B] = [-s.ox, s.w - s.ox, -s.oy, s.h - s.oy], head = this.chunk(s, RING.map(([u, v]) => [X + ax * u + bx * v, Y + ay * u + by * v])), body = this.chunk(s, [[L, T], [E, T], [E, B], [L, B]]), k = s.img.width / s.w;
        RING.map(([u, v]) => [X + ax * u + bx * v, Y + ay * u + by * v]).reverse().forEach(([u, v], n) => n ? body.d.lineTo((u + s.ox) * k, (v + s.oy) * k) : body.d.moveTo((u + s.ox) * k, (v + s.oy) * k)); body.d.closePath(); body.cx = body.cy = 0;
        this.add({ ...head, x: x + head.cx * o.sc * side, y: y + 1, z: -head.cy * o.sc, s: o.sc, flip: side < 0, T: 2.6, vx: o.dir * rr(50, 100), vz: rr(210, 280), vr: rr(8, 13) * o.dir * side }); this.lay({ ...o.q, how: 'stump', piece: body, nx: X * o.sc * side, ny: -Y * o.sc, T: 3.1 }); this.bleed(x + X * o.sc * side, y, -Y * o.sc, 14, o.dir, o.M, 1.4); return;
      }
      const L = -s.ox, E = s.w - s.ox, T = -s.oy, B = s.h - s.oy, m = -o.h / o.sc * .52, l = m - L * -.34, r = m + E * -.34, half = (P, more) => { const q = this.chunk(s, P); q.cx = 0; q.cy = more.cy; this.add({ ...q, x, y, z: -more.cy * o.sc, s: o.sc, flip: side < 0, T: 2.2, ...more }); };
      half([[L, T], [E, T], [E, r], [L, l]], { cy: m - o.h * .2, vx: o.dir * 84, vz: 120, vr: 5 * side * o.dir }); half([[L, l], [E, r], [E, B], [L, B]], { cy: m * .5, vx: o.dir * 8, vz: 10, vr: -2.6 * side * o.dir }); this.bleed(x, y, o.h * .5, 14, o.dir, o.M, 1.5); if (o.M.pool) this.pool(x + o.dir * 6, y + 2, o.h * .46, o.M.pool, 5);
    },
    /* A tower that has been sold comes down. It is painted once more, without its crew, and that picture falls apart. */
    raze(t) {
      const H = this.loft(t) + 76, w = 200, k = Math.min(2, this.res), img = canvas(w * k, H * k), g = img.getContext('2d'), c = this.c, K = this.kit, was = [K.frame, K.smoke]; g.scale(k, k); g.translate(w / 2, H - 36); this.c = K.g = g; K.frame = () => null; K.smoke = () => {};
      try { LS.towerDraw(K, LS.TU, 0, 0, t.type, t.lv, t.m, { t: 0, kick: 0, open: 0, load: 1, face: 1, turn: 1, aim: .5, beam: 0, away: 1, crew: () => ({ anim: 'idle', i: 0 }) }); } finally { this.c = K.g = c; [K.frame, K.smoke] = was; }
      this.shatter({ img, ox: w / 2, oy: H - 36, w, h: H }, t.x, t.y, 0, { face: 1, sc: 1, pow: .5, dir: 0, cols: 5, rows: 7, T: 1.9, wait: .34 }); this.add({ k: 'later', at: 3, T: 3.4, fn: () => A.free(img) }); this.toss(t.x, t.y, H * .4, ['plank', 'stone', 'plank', 'stone'], 0, .8, 1); this.bits(t.x, t.y, 40, ['#6b4a31', '#8a8d90', '#50565c'], 12, 130); this.burst('dust', t.x, t.y, 1.9, .7);
      for (let i = 0; i < 4; i++) this.add({ k: 'later', at: .12 + i * .13, T: 1, fn: () => { this.puffs(t.x + rr(-26, 26), t.y + rr(-3, 6), 5, this.earth(), 1.3, rr(4, 30)); this.quake(2.2 - i * .3); } }); this.kick(0, 3);
    },
    /* Taken apart in thin strips that drift away, from the top down (or, for a ghost, from the ground up). d: whoever it is, p: 0..1 */
    dissolve(d, x, y, p, o) {
      const c = this.c; if (p >= 1) return; const s = this.photo(d, p > 0 && o.tint); if (!s.w) return; const n = 22, H = s.ph / n, h = s.h / n, t = p > 0 && s.tint, glow = Math.min(1, p * 3), U = []; for (let j = 0; j <= n; j++) U.push(clamp(p * 1.8 - (o.low ? 1 - j / n : j / n) * .8, 0, 1)); c.save(); c.translate(x, y); if (o.flip) c.scale(-1, 1); c.scale(o.sc, o.sc); const a = c.globalAlpha, M = c.getTransform(), edge = j => { const v = M.f + M.d * (-s.oy + j * h - U[j] * U[j] * o.up); return (Math.round(v) - M.f) / M.d; };
      // every strip hangs together with the next one, so it is drawn out like smoke; they meet on whole dots, or one would see the seams
      for (let j = 0; j < n; j++) { const u = U[j]; if (u >= 1) continue; const dx = (sin(j * .5 + this.t * 5) * 15 + sin(j * 1.3 - this.t * 8) * 6) * u * u, top = edge(j), low = edge(j + 1), w = 1 - u * .5; if (low <= top) continue; for (const [img, al] of t ? [[s.img, 1], [t, glow * .62]] : [[s.img, 1]]) { c.globalAlpha = a * Math.pow(1 - u, 1.2) * al; c.drawImage(img, 0, j * H, s.pw, H, -s.ox * w + dx, top, s.w * w, low - top); } }
      c.restore();
    },

    /* ---- One body, from the last blow to the last breath ---- */
    corpse(q) {
      const dt = this.dt, pic = (k, o) => this.doll(q, q.set, q.id).act(q.anim, clamp(k, 0, 1), dt, o), flip = q.face < 0, slide = r => { q.x += q.vx * dt; q.vx *= Math.exp(-dt * r); }; q.t += dt; const t = q.t, end = clamp((q.T - t) / .8, 0, 1), y = q.y;
      const lying = (k, o = {}) => { const s = pic(k); if (q.hero && end < 1) { this.dissolve(s, q.x, y - q.z, 1 - end, { flip, sc: q.sc, tint: '#ffe6a6', up: 40 }); if (R() < dt * 30) this.add({ k: 'star', x: q.x + rr(-16, 16), y, z: rr(4, 20), vz: rr(24, 60), T: rr(.6, 1), s: rr(2, 4), col: '#ffe6a6' }); return; } const flat = q.limp ? clamp((k - .55) / .35, 0, 1) : 0; this.put(s, q.x, y - q.z + (1 - end) * 5, { flip, a: Math.min(1, end * 1.4), sx: q.sc * (o.sx || 1) * (1 + flat * .1), sy: q.sc * (o.sy || 1) * (1 - flat * .26), ...(q.burnt ? { tint: '#0d0908', ta: Math.min(.72, .3 + t * .8) } : q.ice ? { tint: '#a9ddf2', ta: .5 } : end < 1 ? { tint: '#0d0a12', ta: (1 - end) * .8 } : {}) }); if (q.pins && end > .3) this.lain(q, k); };
      const smoulder = n => { if (q.burnt && end > .5 && R() < dt * n) this.add({ k: 'smoke', x: q.x + q.dir * rr(0, q.h * .6), y, z: q.z + rr(3, 12), vz: rr(18, 34), T: rr(.9, 1.5), s: rr(3, 6) * (q.big ? 1.7 : 1), col: '#241d22', seed: R() * 9 }); };
      switch (q.how) {
        case 'drop': { const k = clamp(t / q.fall, 0, 1); slide(k < .6 ? 3.4 : 9); if (k > .62 && !q.down) this.thud(q); const u = q.down ? t - q.at : 9, sq = u < .22 ? sin(u / .22 * PI) * (q.big ? .1 : .16) : 0; smoulder(q.big ? 14 : 7); lying(k, { sx: 1 + sq * .7, sy: 1 - sq }); return; }
        case 'fling': case 'sky': {
          if (t < q.land) { q.x += q.vx * dt; q.y += (q.vy || 0) * dt; const u = t / q.land, sky = q.how === 'sky'; q.z = Math.max(0, (q.z0 ?? (sky ? SKY : 0)) + q.vz * t - .5 * (sky ? G * .8 : G) * t * t); const s = pic(sky ? .12 + (t * 2.4 % 1) * .34 : .24 + u * .12, sky ? undefined : { flail: 1.1 - u * .7 }), m = q.h * .46, r = q.spin * (sky ? ease.in(u) : u) + (sky && !q.spin ? sin(t * 9) * .16 : 0), c = this.c; this.shade(q.x, y + 1, (q.big ? 26 : 11) * q.sc, .26); c.save(); c.translate(q.x, y - q.z - m); c.rotate(r); this.put(s, 0, m, { flip, sx: q.sc, ...(q.burnt ? { tint: '#0d0908', ta: .55 } : {}) }); c.restore(); if (R() < dt * (q.burnt ? 40 : 3)) this.add({ k: q.burnt ? 'smoke' : 'puff', x: q.x + rr(-6, 6), y, z: q.z + rr(8, 30), T: rr(.5, .9), s: rr(4, 7), col: q.burnt ? '#2a2228' : this.earth(), seed: R() * 9 }); if (q.M.wet && R() < dt * 26) this.bleed(q.x, y, q.z + m, 1, q.dir, q.M, .4); return; }
          if (!q.down) { q.z = 0; this.thud(q); q.vx *= .3; } const u = t - q.land, hop = u < .2 && !q.big ? sin(u / .2 * PI) * 6 : 0; slide(8); q.z = hop; smoulder(9); const sq = u < .2 ? sin(u / .2 * PI) * .14 : 0; lying(q.how === 'sky' ? .56 + Math.min(.43, u * 1.7) : .62 + Math.min(.37, u * 2), { sx: 1 + sq * .7, sy: 1 - sq }); q.z = 0; return;
        }
        case 'heap': { const k = 1 - clamp(t / .34, 0, 1), s = this.doll(q, 'foe', q.id).act('pile', k, dt); if (k <= 0 && !q.down) this.thud(q); if (end < 1) this.dissolve(s, q.x, y, 1 - end, { flip, sc: q.sc, tint: '#8f8568', up: 14 }); else this.put(s, q.x, y, { flip, sx: q.sc }); return; }
        case 'fade': { const p = t / q.T, own = q.stuff === 'mist', s = pic(Math.min(.36, t * .5)); this.dissolve(s, q.x, y - q.z - ease.out(p) * (own ? 10 : 16), clamp(p * 1.15 - .15, 0, 1), { flip, sc: q.sc * (own ? 1 + p * .2 : 1), tint: q.tint, up: q.up, low: own }); if (!own && R() < dt * 13) this.add({ k: 'smoke', x: q.x + rr(-12, 12), y, z: q.z + rr(10, q.h), vz: rr(40, 80), T: rr(.5, .9), s: rr(4, 7), col: '#2c1c48', seed: R() * 9 }); if (R() < dt * (own ? 40 : 18)) this.add(own ? { k: 'smoke', x: q.x + rr(-14, 14), y, z: q.z + rr(4, q.h), vz: rr(30, 70), T: rr(.5, .9), s: rr(4, 8), col: '#1a2740', seed: R() * 9 } : { k: 'star', x: q.x + rr(-12, 12), y, z: q.z + rr(6, q.h), vz: rr(30, 70), T: rr(.4, .8), s: rr(2, 4.4), vr: 4, col: pick(['#caa6ff', '#fcf6ff', '#7d47e6']) }); return; }
        case 'melt': { const m = clamp(t / 1.1, 0, 1), s = pic(Math.min(.4, t * .8)), w = ease.inOut(m); if (m < 1) { this.put(s, q.x, y + 1, { flip, sx: q.sc * (1 + w * .7), sy: q.sc * Math.max(.05, 1 - w * .95), a: 1 - ease.in(clamp((m - .7) / .3, 0, 1)), tint: q.tint, ta: Math.min(.72, .22 + m) }); if (R() < dt * 34) this.add({ k: 'drop', x: q.x + rr(-14, 14) * (1 + w * .6), y: y + rr(0, 4), z: rr(4, q.h * (1 - w) * .8 + 6), vx: rr(-16, 16), vy: rr(-4, 10), vz: rr(-30, 20), g: 640, T: 1, s: rr(1.6, 3.4), col: dark(q.tint, R() * .4), pool: q.pool }); if (R() < dt * 11) this.add({ k: 'smoke', x: q.x + rr(-14, 14), y, z: rr(2, q.h * (1 - w) * .7 + 4), vz: rr(24, 44), T: rr(.7, 1.2), s: rr(5, 9), col: dark(q.tint, .45), seed: R() * 9 }); } if (m > .5 && !q.down) { q.down = true; this.toss(q.x, y, 8, q.load, q.dir, .34, q.sc * .8); } return; }
        case 'crash': this.crash(q, t, dt, flip, pic); return;
        // without a head: it stands a moment, then it topples
        case 'stump': { const u = clamp((t - .34) / .42, 0, 1), r = q.dir * ease.in(u) * 1.42, b = q.down && t - q.at < .2 ? sin((t - q.at) / .2 * PI) * .08 * q.dir : 0, X = q.x + cos(r) * q.nx + sin(r) * q.ny, Z = Math.max(1, cos(r) * q.ny - sin(r) * q.nx); if (u >= 1 && !q.down) { q.side = q.dir * 1.6; this.thud(q); } const a = r - b, c = this.c; c.save(); c.globalAlpha *= Math.min(1, end * 1.4); this.shard({ ...q.piece, x: q.x, y: y + (1 - end) * 5, z: 0, s: q.sc, flip, r: flip ? -a : a, t: 0, T: 9 }); c.restore(); if (t < 1.1 && q.M.wet && R() < dt * 60 * (1.2 - t)) this.add({ k: 'drop', x: X, y: y + 1, z: Z, vx: sin(r) * 150 + rr(-30, 30), vy: rr(-10, 14), vz: cos(r) * rr(90, 200) * (1.2 - t), g: G, T: 2, s: rr(1.4, 3), col: pick(q.M.wet), pool: q.M.pool }); return; }
        case 'boss': this.dying(q, t, dt, flip, pic); return;
        default: { q.x += q.vx * dt; q.vz -= 560 * dt; q.z += q.vz * dt; if (q.z < 0) { q.z = 0; q.vz *= -.3; q.vx *= .4; if (!q.down) { q.down = true; this.puffs(q.x, y, 3, this.earth(), .6); } } this.put(q.spr, q.x, y - q.z, { flip, r: -1.5 * ease.out(clamp(t / .3, 0, 1)), a: end }); }
      }
    },
    /* The body meets the ground */
    thud(q) {
      q.down = true; q.at = q.t; const X = q.x + q.side * q.h * .3, col = this.earth(); if (q.big) { this.burst('dust', X, q.y + 2, 1.7, .6); this.ring(X, q.y, 80, col, .5, 7); this.quake(4.5); this.kick(0, 5); this.heavy(); } else this.puffs(X, q.y + 1, 6, col, .74, 2, true);
      if (q.M.pool && !q.burnt && !q.ice) { this.pool(X, q.y + 2, q.h * (q.big ? .62 : .42), q.M.pool, q.T - q.t + 1.6); this.bleed(X, q.y, 4, q.big ? 8 : 3, 0, q.M, .6); } if (q.burnt) this.stain(X, q.y, q.h * .5, 5);
    },
    /* The arrows somebody has died of */
    lain(q, k) { if (k < .5) { this.pins({ ...q, scale: 1 }, q.x, q.y - q.z, q.face); return; } const s = this.art('shotArt', 'stuck', 0), side = q.side || q.dir; q.pins.forEach((p, i) => this.put(s, q.x + side * p.z * .8, q.y - q.z - q.h * .14, { r: 1.1 + i * .22 + p.r * .3, flip: i % 2 > 0, sx: .84, a: clamp((q.T - q.t) * 1.4, 0, 1) })); },
    /* A balloon or a kite: down it comes, burning */
    crash(q, t, dt, flip, pic) {
      const y = q.y, big = q.id === 'balloon'; q.x += q.vx * dt; q.vz -= (big ? 190 : 330) * dt; q.z += q.vz * dt; if (q.z <= 0) { this.shatter(this.relic(q, q.id), q.x, y, 0, { face: q.face, sc: q.sc, pow: 1.1, dir: 0, cols: 4, rows: 5, T: 1.3, tint: '#0d0908', ta: .6 }); this.toss(q.x, y, 16, q.load, 0, 1.1, .9); if (big) { this.explode(q.x, y, 0, 46); this.embers(q.x, y, 6, 12, 40); this.quake(3); this.kick(0, 4); } else { this.burst('dust', q.x, y, 1.2, .5); this.puffs(q.x, y, 5, this.earth()); } this.bleed(q.x, y, 12, 7, 0, STUFF.ichor); q.t = q.T; q.x = -9999; return; }
      const c = this.c, m = q.h * .5; this.shade(q.x, y + 1, 16, .26); c.save(); c.translate(q.x, y - q.z - m); c.rotate(sin(t * 6) * .16 + q.face * t * .5); this.put(pic(Math.min(.6, t)), 0, m, { flip, sx: q.sc, tint: '#0d0908', ta: Math.min(.6, t) }); c.restore(); for (const [dx, dz, s] of [[-12, .8, 13], [8, .62, 15], [0, .95, 11], [14, .84, 9]]) this.flame(q.x + dx, y - q.z - q.h * dz, s * 1.25 * Math.min(1, t * 4) * (.8 + sin(t * 19 + dx) * .25), 1, 'fire', dx); if (R() < dt * 44) this.add({ k: 'smoke', x: q.x + rr(-14, 14), y, z: q.z + q.h * rr(.6, 1), vz: rr(20, 50), vx: rr(-10, 10), T: rr(.8, 1.4), s: rr(6, 11), col: '#241d22', seed: R() * 9 });
    },
    /* stage 0: staggering, 1: on its knees and listening, 2: going down, 3: over */
    dying(q, t, dt, flip, pic) {
      const y = q.y, M = q.M, hot = SOULS[q.id] || '#ffb257'; if (q.z > 0 && !q.sky) q.sky = true; q.clk = (q.clk || 0) + dt; const u = q.clk, next = n => { q.stage = n; q.clk = 0; }, spots = () => [q.x + rr(-.34, .34) * q.h, q.z + rr(.15, .9) * q.h];
      const shakes = q.stage < 2 && !this.calm ? sin(t * 47) * (q.stage ? .7 : 2.2) : 0; let k = 0;
      if (q.stage === 0) { if (q.sky) { q.vz -= 260 * dt; q.z = Math.max(0, q.z + q.vz * dt); k = .1 + (t * 2.2 % 1) * .36; if (q.z <= 0) { this.crushed(q, 1.5); next(1); } } else { k = Math.min(.42, u * .46 + sin(u * 11) * .05); if (u > .95) next(1); } if (q.bursts < 7 && t > q.bursts * .13) { q.bursts++; const [X, Z] = spots(); if (M.burst) this.burst(M.burst, X, y + 1, 1, .4, Z); this.burst(M.hot ? 'fire' : 'crit', X, y + 2, .7, .32, Z); this.bleed(X, y, Z, 5, X < q.x ? -1 : 1, M, 1.2); this.bits(X, y, Z, M.chips, 4, 150); this.flare(X, y, Z, 60, hot, .3); this.quake(2.4); this.kick(rr(-1, 1), 2); } }
      if (q.stage === 1) { k = q.sky ? .6 : .42; q.wait = (q.wait || 0) + dt; if (R() < dt * 7) { const [X, Z] = spots(); this.bleed(X, y, Z, 1, 0, M, .3); if (M.hot) this.embers(X, y, Z, 1, 10); } if (!q.hold && u > .16) { next(2); this.linger = this.calm ? 0 : Math.max(this.linger || 0, .25); } }
      if (q.stage === 2) { k = lerp(q.sky ? .6 : .42, 1, ease.in(clamp(u / .42, 0, 1))); if (u >= .42) { this.crushed(q, 2.4); this.toss(q.x, y, q.h * .5, q.load, q.dir, 1.4, 1.3); for (let i = 0; i < 9; i++) this.add({ k: 'bigcoin', x: q.x, y, z: q.h * .4, vx: rr(-150, 150), vy: rr(-40, 40), vz: rr(170, 330), g: 520, T: rr(1, 1.6), r: rr(0, 6) }); this.add({ k: 'soul', x: q.x + q.dir * q.h * .1, y: y + 1, z: q.h * .16, vz: 66, T: 2.1, s: q.h * .5, col: hot, face: q.face }); q.T = q.t + 2.6; next(3); } }
      if (q.stage === 3) k = 1; const end = clamp((q.T - q.t) / 1.5, 0, 1), s = pic(k), sq = q.stage === 3 && u < .3 ? sin(u / .3 * PI) * .09 : 0;
      if (q.stage < 3 && !this.calm) { this.shine(q.x, y - q.z - q.h * .45, q.h * (.5 + .2 * sin(t * 13)), hot, .5); } if (q.stage < 2) this.shade(q.x, y + 2, 30, .3);
      if (end < 1) { this.dissolve(s, q.x, y - q.z, 1 - end, { flip, sc: q.sc, tint: '#120d14', up: 52 }); if (R() < dt * 46) { const X = q.x + rr(-.5, .5) * q.h, Z = rr(2, q.h * .4); if (R() < .6) this.add({ k: 'smoke', x: X, y, z: Z, vz: rr(24, 60), vx: rr(-8, 8), T: rr(.7, 1.3), s: rr(5, 10), col: '#17121a', seed: R() * 9 }); else this.sparks(X, y, Z, 1, hot, 90); } }
      else this.put(s, q.x + shakes, y - q.z, { flip, sx: q.sc * (1 + sq), sy: q.sc * (1 - sq), flash: q.stage === 0 ? Math.max(0, sin(t * 31)) * .3 : 0 });
    },
    /* A mountain comes down */
    crushed(q, k) { const X = q.x + q.side * q.h * .25, col = this.earth(); this.burst('dust', X, q.y + 3, k, .7); this.ring(X, q.y, 70 * k, col, .6, 9); this.ring(X, q.y, 46 * k, light(col, .3), .45, 5, -.06); this.quake(3.4 * k); this.kick(0, 4 * k); this.stain(X, q.y, 30 * k, 6, 'crack'); this.puffs(X, q.y, 9, col, 1.5, 4); if (q.M.pool) this.pool(X, q.y + 3, q.h * .5, q.M.pool, 7); this.heavy(); if (LS.app && LS.app.battle === this.b && LS.audio) LS.audio.sfx('rumble'); },
    /* What leaves a boss: a skull of smoke that screams, rises, and is drawn out until nothing holds it together */
    soul(q) {
      const p = q.t / q.T, c = this.c, a = Math.min(1, p * 5) * Math.pow(1 - p, .7), s = q.s * (.66 + p * .5), y = q.y - q.z, long = 1 + p * p * 1.3; if (a <= 0) return; c.save();
      for (let i = 6; i >= 0; i--) { const u = i / 6, w = s * (.86 - u * .42) * (1 + p * .4), k = this.lump('#17101f', i % 3); c.globalAlpha = a * (.6 - u * .42); c.drawImage(k, q.x + sin(q.t * 5 - i * .8) * (4 + i * 2.4) * (1 + p) - w, y + (i - .6) * s * .34 - w, w * 2, w * 2); }
      c.globalAlpha = 1; this.shine(q.x, y, s * 1.7, q.col, a * .55); const k = this.wail(q.col), n = 16, H = k.height / n, e = s / 46, h = k.height * e * long / n; c.translate(q.x, y - 62 * e * long); if (q.face < 0) c.scale(-1, 1); c.globalAlpha = a; for (let j = 0; j < n; j++) { const v = j / n, dx = sin(j * .55 - q.t * 8) * (1.4 + p * 11) * e * (.35 + v), w = k.width * e * (1 - p * .18 * v); c.drawImage(k, 0, j * H, k.width, H, dx - w / 2, j * h, w, h + .3); } c.restore();
    },
    /* That skull, painted once for every colour: a long face with holes where something still burns */
    wail(col) {
      const key = 'wail~' + col; let k = this.glows.get(key); if (k) return k; k = canvas(124, 156); const c = k.getContext('2d'), way = (d, f) => { c.fillStyle = f; c.fill(new Path2D(d)); }; c.translate(62, 62); const g = c.createLinearGradient(0, -54, 0, 84); g.addColorStop(0, alpha(light(col, .55), .95)); g.addColorStop(.45, alpha(light(col, .16), .86)); g.addColorStop(.8, alpha(col, .5)); g.addColorStop(1, alpha(col, 0));
      way('M-31 -8 C-36 -40 -17 -54 0 -54 C17 -54 36 -40 31 -8 L36 3 L27 15 L25 34 L18 62 L9 84 L4 70 L0 88 L-5 70 L-10 86 L-18 62 L-25 34 L-27 15 L-36 3 Z', g); c.globalCompositeOperation = 'destination-out';
      way('M-29 -10 L-8 -1 L-6 8 L-15 14 L-27 7 Z M29 -10 L8 -1 L6 8 L15 14 L27 7 Z M0 10 L-6 23 L-1 20 L1 20 L6 23 Z M-14 33 L-10 28 L-7 34 L-3 28 L0 34 L3 28 L7 34 L10 28 L14 33 L15 50 L10 66 L6 58 L3 68 L-1 59 L-5 68 L-8 58 L-12 64 L-15 50 Z M-30 14 L-20 18 L-23 32 Z M30 14 L20 18 L23 32 Z', '#000'); c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = 1.6; c.stroke(new Path2D('M9 -52 L4 -39 L11 -31 L6 -20 M-22 -42 L-14 -34 L-17 -26 M4 -39 L-4 -34'));
      c.globalCompositeOperation = 'source-over'; way('M-23 -2 L-11 4 L-14 7 L-22 4 Z M23 -2 L11 4 L14 7 L22 4 Z', '#fff6dc'); this.glows.set(key, k); return k;
    },

    /* ---- Smoke ---- */
    /* A ragged lump in any colour: lit from the upper left, painted once and used a thousand times */
    lump(col, i) {
      const key = col + '~' + i; let k = this.glows.get(key); if (k) return k; k = canvas(56, 56); const c = k.getContext('2d'), r = rng(i * 41 + 7), blob = (x, y, q, f) => { c.fillStyle = f; c.beginPath(); const n = 9, a0 = r() * 6; for (let j = 0; j < n; j++) { const a = a0 + j / n * TAU, w = q * (.78 + r() * .26), b = a + PI / n, v = q * (.98 + r() * .3); if (!j) c.moveTo(x + cos(a) * w, y + sin(a) * w); c.quadraticCurveTo(x + cos(b) * v, y + sin(b) * v, x + cos(a0 + (j + 1) / n * TAU) * q * .84, y + sin(a0 + (j + 1) / n * TAU) * q * .84); } c.closePath(); c.fill(); };
      blob(28, 28, 22, dark(col, .34)); blob(26, 25, 18, col); blob(22, 20, 9.5, light(col, .2)); this.glows.set(key, k); return k;
    }
  };
})();
