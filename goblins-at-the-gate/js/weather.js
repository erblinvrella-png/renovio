/* What falls, drifts and looks out of the dark around a battle: rain, snow, ash, fog, lightning, crows and bats, rats, and somebody behind the stones.
   Mixed into the view (js/view.js). The battle never notices any of it. */
(function () {
  'use strict';
  const { TAU, clamp, lerp, ease, rng } = LS.util, A = LS.paint, { INK, alpha, canvas, fill, line, light, dark } = A, W = LS.board.W, R = Math.random, rr = (a, b) => a + (b - a) * R(), sin = Math.sin, cos = Math.cos;
  const hash = (a, b) => { const q = sin(a * 127.1 + b * 311.7) * 43758.5453; return q - Math.floor(q); };

  /* fog: colour, strength, how many banks, how fast; storm: seconds between two flashes; birds: seconds between two flocks, how many in one;
     eyes: the colour of whoever looks out from behind something; runs: what scurries across; howl: seconds between two voices from far away */
  const SKYS = {
    meadow:  { fog: ['#8790b4', .3, 5, 9],  birds: [11, 8], eyes: '#ffb43c', runs: 'rat' },
    forest:  { fog: ['#7f98a6', .42, 7, 6], birds: [16, 5], eyes: '#ffd23c', runs: 'rat', howl: 46 },
    river:   { fog: ['#7d97ae', .3, 5, 16], storm: 19, birds: [24, 4], eyes: '#ffb43c', runs: 'toad' },
    rampart: { fog: ['#8b91ac', .28, 5, 13], birds: [9, 9], eyes: '#ff9a3c', runs: 'rat', howl: 62 },
    moor:    { fog: ['#9a92bc', .5, 8, 7],  storm: 15, birds: [14, 7], eyes: '#b48cff', runs: 'rat', howl: 44 },
    swamp:   { fog: ['#80a68c', .46, 8, 5], birds: [26, 4], eyes: '#b6ff4a', runs: 'toad' },
    canyon:  { fog: ['#c09468', .26, 6, 44], birds: [15, 3], eyes: '#ffb43c', runs: 'lizard', rolls: true },
    camp:    { fog: ['#8f7866', .34, 6, 12], birds: [10, 8], eyes: '#ff7a3c', runs: 'rat' },
    snow:    { fog: ['#cfdeee', .4, 7, 52], birds: [30, 3], eyes: '#8fdcff', howl: 38 },
    ashen:   { fog: ['#5f4844', .46, 7, 10], storm: 24, red: true, birds: [18, 6], eyes: '#ff5a2c', runs: 'lizard' },
    cavern:  { fog: ['#6c58a8', .34, 5, 4], birds: [8, 7], eyes: '#ff5a3a', runs: 'rat', grit: 15 },
    glowcap: { fog: ['#3f9c8c', .3, 5, 4],  birds: [14, 5], eyes: '#7df5e0', runs: 'newt', grit: 24 },
    sunken:  { fog: ['#4c9cb4', .28, 5, 5], eyes: '#5fe0ff', runs: 'crab', grit: 20 },
    bones:   { fog: ['#4a9c80', .4, 6, 6],  birds: [12, 6], eyes: '#4fffb0', runs: 'rat', grit: 18 },
    deep:    { fog: ['#8c3c20', .34, 6, 8], birds: [16, 6], eyes: '#ff7a24', runs: 'salamander', grit: 9, quake: 26 }
  };
  const MANY = { rain: 260, snow: 190, ember: 60, spark: 26, leaf: 34, dust: 44, drip: 34, spore: 44, bubble: 34, wisp: 30, fly: 30 };
  /* Behind what somebody can hide */
  const HIDE = /^(bush|rock|stump|log|crates|barrels|sacks|hay|bales|grave|rubble|ruin|cart|boat|statue|stalag|eggs|puffball|hoard|relics|bonepile|crystal|marble|clam|basalt|spire_low|chevaux|minecart|camp_goods|skulls|ox|cauldron)/;

  /* One bank of fog: torn, never round */
  /* The dark a road comes out of: so thick that nothing is seen in it but eyes, and torn at its edge */
  const pit = (col, n) => { const w = 220, h = 180, k = canvas(w, h), g = k.getContext('2d'), z = LS.board.noise(rng(n * 53 + 9), w, h, [[52, 1], [21, .8], [8, .3]]), d = g.createImageData(w, h), q = A.rgb(col); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const u = Math.hypot((x - w / 2) / (w / 2), (y - h / 2) / (h / 2)); d.data[i * 4] = q[0]; d.data[i * 4 + 1] = q[1]; d.data[i * 4 + 2] = q[2]; d.data[i * 4 + 3] = 255 * clamp((1 - u) * 2.5 + (z[i] - .56) * 2.1, 0, 1) * clamp((1 - u) * 6, 0, 1); } g.putImageData(d, 0, 0); return k; };
  const bank = (col, n) => { const w = 200, h = 76, k = canvas(w, h), g = k.getContext('2d'), z = LS.board.noise(rng(n * 71 + 5), w, h, [[46, 1], [18, .7], [7, .34]]), d = g.createImageData(w, h), q = A.rgb(col); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const u = Math.min(1, Math.hypot((x - w / 2) / (w / 2), (y - h / 2) / (h / 2))), a = clamp((z[i] - .3) * 2.6, 0, 1) * (1 - u * u) ** 1.2; d.data[i * 4] = q[0]; d.data[i * 4 + 1] = q[1]; d.data[i * 4 + 2] = q[2]; d.data[i * 4 + 3] = 255 * a; } g.putImageData(d, 0, 0); return k; };

  /* Whoever looks out: only an outline and two eyes. Head at (0, 0), shoulders below. k 0: awake, 1: blinking */
  const RIMS = '#46566c', BODY = '#0c0a11';
  const eyes = (c, col, k, list) => { for (const [x, y, w, a] of list) A.at(c, x, y, a, g => { if (k) { line(g, `M${-w} 0 L${w} 0`, alpha(col, .5), 1, 'butt', true); return; } fill(g, `M${-w - 1.4} -1 L0 ${-w * .8 - 1} L${w + 1.4} 1 L0 ${w * .6 + 1} Z`, alpha(col, .4), true); fill(g, `M${-w} -.6 L0 ${-w * .62} L${w} .8 L0 ${w * .46} Z`, col, true); fill(g, `M${-w * .3} -.8 L${w * .24} -.8 L${w * .1} .8 L${-w * .1} .8 Z`, '#fff8dc', true); }); };
  const shape = (c, d) => { c.save(); c.translate(-1.7, -1.9); fill(c, d, RIMS, true); c.restore(); fill(c, d, BODY, true); };
  const PEEP = [
    (c, k, col) => { shape(c, 'M-40 44 L-34 22 L-18 14 L-12 9 L-15 1 L-30 -4 L-45 -16 L-26 -13 L-14 -14 L-8 -21 L2 -23 L10 -20 L14 -13 L27 -14 L45 -19 L31 -3 L15 2 L12 10 L20 14 L35 21 L41 44 Z'); eyes(c, col, k, [[-6, -6, 5, .24], [7, -6, 5, -.24]]); },
    (c, k, col) => { shape(c, 'M-34 44 L-27 16 L-16 4 L-18 -10 L-22 -36 L-9 -21 L6 -20 L16 -35 L16 -12 L26 -3 L38 4 L36 10 L22 12 L12 14 L20 26 L25 44 Z'); eyes(c, col, k, [[1, -8, 4.4, .16], [14, -8, 3.4, -.1]]); },
    (c, k, col) => { shape(c, 'M-38 44 L-33 12 L-22 -10 L-12 -25 L2 -34 L10 -24 L20 -10 L31 14 L36 44 Z'); for (const m of [-1, 1]) for (let i = 0; i < 4; i++) { const x = m * (25 + i * 3.4) - 1; fill(c, `M${x - 2} 20 L${x - m} ${8 + i * 1.4} L${x + 2} 20 Z`, i % 2 ? BODY : RIMS, true); } eyes(c, col, k, [[-6, -9, 4.6, .3], [6, -9, 4.6, -.3]]); },
    (c, k, col) => { shape(c, 'M-36 44 L-31 18 L-14 10 L-11 2 L-13 -10 L-24 -20 L-28 -40 L-17 -26 L-6 -20 L7 -20 L17 -27 L29 -41 L24 -19 L13 -9 L12 3 L15 10 L31 17 L37 44 Z'); eyes(c, col, k, [[-6, -8, 4.8, .34], [6.4, -8, 4.8, -.34]]); }
  ];
  const SPIDER = (c, k, col) => { shape(c, 'M-46 30 L-36 2 L-28 -4 L-32 8 L-38 34 L-26 40 L-22 6 L-12 -8 L0 -14 L12 -8 L22 6 L26 40 L38 34 L32 8 L28 -4 L36 2 L46 30 L42 46 L-42 46 Z'); eyes(c, col, k, [[-7, 0, 3.6, .2], [7, 0, 3.6, -.2], [-3, -6, 2, 0], [3, -6, 2, 0], [-12, -3, 2, .3], [12, -3, 2, -.3]]); };
  const PBOX = { x: -50, y: -46, w: 100, h: 92 };

  /* A ball of dead twigs that the wind has let go of */
  const tangle = c => { const r = rng(4); for (let i = 0; i < 26; i++) { const a = r() * TAU, b = a + 1.6 + r() * 2.4, q = 15 + r() * 4; line(c, `M${cos(a) * q} ${sin(a) * q} Q${(r() - .5) * 18} ${(r() - .5) * 18} ${cos(b) * q} ${sin(b) * q}`, INK, 3.4, 'butt'); line(c, `M${cos(a) * q} ${sin(a) * q} Q${(r() - .5) * 18} ${(r() - .5) * 18} ${cos(b) * q} ${sin(b) * q}`, i % 3 ? '#7d6242' : '#a5845a', 1.7, 'butt'); } };

  LS.weather = {
    /* A new place: fill the air, find the stones to hide behind and the spots where lightning may strike */
    gather() {
      const b = this.b, B = this.board.biome, S = this.sky = SKYS[b.map.biome] || {}, calm = this.calm, n = calm ? 10 : MANY[B.air] || 34; this.wind = 1; this.blow = 0; this.windAt = R() * 9;
      this.air = Array.from({ length: n }, (_, i) => ({ x: rr(W.x0, W.x0 + W.w), y: rr(W.y0, W.y0 + W.h), p: R() * 9, v: rr(.6, 1.4), i }));
      const F = S.fog, N = F ? (calm ? 3 : F[2]) : 0; this.banks = Array.from({ length: N + (N ? 3 : 0) }, (_, i) => { const near = i >= N, w = near ? rr(620, 900) : rr(420, 760); return { near, i, x: rr(W.x0 - 200, W.x0 + W.w + 200), y: near ? (i % 3 ? W.y0 + W.h - rr(4, 40) : W.y0 + rr(10, 40)) : W.y0 + (i + .5) * W.h / N + rr(-40, 40), w, h: w * rr(.26, .34), v: rr(.6, 1.4), p: R() * 9 }; });
      this.mouths = []; this.mouthKey = null; this.flock = { wait: rr(3, 9), list: [] }; this.bolt = { wait: S.storm ? rr(4, 9) : 1e9, t: 9 }; this.peeps = []; this.peepT = rr(1, 4); this.runner = { wait: rr(4, 9) }; this.roll = { wait: S.rolls ? rr(2, 6) : 1e9 }; this.gritT = S.grit ? rr(3, 9) : 1e9; this.voiceT = S.howl ? S.howl * rr(.3, .8) : 1e9; this.quakeT = S.quake ? rr(9, 18) : 1e9;
      const far = (x, y, r) => { const q = b.closest(x, y); return Math.hypot(q.x - x, q.y - y) > r && b.plots.every(p => Math.hypot(p.x - x, p.y - y) > r + 14) && Math.hypot(b.map.goal[0] - x, b.map.goal[1] - y) > 130; };
      this.hides = this.board.live.filter(q => q.spr && HIDE.test(q.id) && q.spr.oy > 13 && q.x > W.x0 + 60 && q.x < W.x0 + W.w - 60 && q.y > W.y0 + 90 && far(q.x, q.y, 34)).map(q => ({ x: q.x, y: q.y, top: q.spr.oy, w: q.spr.w }));
      this.spots = []; for (let i = 0; i < 90 && this.spots.length < 14; i++) { const x = rr(60, 1220), y = rr(70, 640); if (far(x, y, 74)) this.spots.push([x, y]); }
    },
    /* The wind comes in gusts: everything leans, leaves race, the snow lies flat */
    blowing(dt) { const u = (this.t * .11 + this.windAt) % 1, g = this.calm ? 0 : Math.max(0, sin(u * TAU)) ** 7; this.blow += (g - this.blow) * Math.min(1, dt * 2.4); this.wind = 1 + this.blow * 2.6; },

    /* Under everybody's feet: fog, rings of rain, the light of a flash */
    haze(dt) {
      this.blowing(dt); const c = this.c, S = this.sky, B = this.board.biome; if (S.fog) { for (const q of this.banks) if (!q.near) this.bankAt(q, dt); c.globalAlpha = 1; }
      if (B.air === 'rain' && !this.calm) { c.lineWidth = 1.3; for (let k = 0; k < 3; k++) { c.strokeStyle = `rgba(190,212,236,${.6 - k * .18})`; c.beginPath(); for (let i = 0; i < 90; i++) { const u = this.t * 1.7 + i * .377, n = Math.floor(u), p = u - n; if ((p * 3 | 0) !== k) continue; const x = W.x0 + hash(i, n) * W.w, y = W.y0 + hash(n + .5, i + 7) * W.h, r = 1.5 + p * 9; c.moveTo(x + r, y); c.ellipse(x, y, r, r * .42, 0, 0, TAU); } c.stroke(); } }
      if (S.quake && !this.calm && (this.quakeT -= dt) <= 0) { this.quakeT = S.quake * rr(.7, 1.4); this.quake(3.4); this.gritT = 0; if (LS.audio) LS.audio.sfx('rumble'); }
    },
    bankAt(q, dt) { const [col, a, , v] = this.sky.fog; q.x += v * q.v * this.wind * dt; if (q.x - q.w / 2 > W.x0 + W.w) { q.x = W.x0 - q.w / 2; if (!q.near) q.y = rr(W.y0 + 30, W.y0 + W.h - 30); } this.c.globalAlpha = a * (.62 + .38 * sin(this.t * .23 * q.v + q.p)) * (q.near ? 1.15 : 1); this.c.drawImage(this.mist(col, q.i), q.x - q.w / 2, q.y - q.h / 2 + sin(this.t * .3 + q.p) * 6, q.w, q.h); },
    mist(col, i) { if (!this.mists || this.mists.col !== col) { if (this.mists) this.mists.pics.forEach(A.free); this.mists = { col, pics: [0, 1, 2].map(n => bank(col, n)) }; } return this.mists.pics[i % 3]; },

    /* ---- Somebody behind the stones ---- */
    crowded(x, y, r) { const b = this.b, n = l => l.some(q => !q.dead && !q.hidden && Math.abs(q.x - x) < r && Math.abs(q.y - y) < r * .7); return n(b.foes) || n(b.units); },
    lurkers(dt, list) {
      const H = this.hides, S = this.sky; if (!H.length || !S.eyes) return; if ((this.peepT -= dt) <= 0) { this.peepT = this.calm ? rr(8, 16) : rr(1.4, 4.6); const q = H[R() * H.length | 0]; if (this.peeps.length < 4 && !this.peeps.some(e => e.q === q) && !this.crowded(q.x, q.y, 84)) this.peeps.push({ q, t: 0, T: rr(3.6, 7.5), n: this.board.biome.cave && R() < .5 ? 4 : R() * 4 | 0, x: q.x + rr(-.16, .16) * q.w, m: R() < .5 ? -1 : 1, p: R() * 9, s: clamp(q.w / 74, .55, 1) }); }
      this.peeps = this.peeps.filter(e => (e.t += dt) < e.T); for (const e of this.peeps) { if (e.t < e.T - .3 && this.crowded(e.q.x, e.q.y, 64)) e.t = e.T - .3; list.push([e.q.y - .6, () => this.peep(e)]); }
    },
    peep(e) {
      const up = ease.out(clamp(e.t / .7, 0, 1)) * clamp((e.T - e.t) / .28, 0, 1), blink = sin(e.t * 1.9 + e.p) > .965 || e.t < .5, col = this.sky.eyes, s = this.still(`peep.${e.n}.${blink ? 1 : 0}.${col}`, PBOX, .5, c => (e.n === 4 ? SPIDER : PEEP[e.n])(c, blink, col), 0), look = sin(e.t * .8 + e.p), x = e.x + look * 3 * e.s, y = e.q.y - e.q.top + 5 + (1 - up) * 34 * e.s + sin(e.t * 2.2 + e.p) * .8;
      this.put(s, x, y, { flip: e.m < 0, sx: e.s, a: Math.min(1, up * 3), r: look * .05 }); if (!blink) this.shine(x, y - 3 * e.s, 17 * e.s, col, .34 * up);
    },

    /* ---- Small things that run, big twigs that roll ---- */
    vermin(dt, list) {
      const q = this.runner, H = this.hides, id = this.sky.runs, D = LS.critters[id]; if (D && H.length > 3) {
        if (!q.to) { if ((q.wait -= dt) <= 0) { const a = H[R() * H.length | 0], e = H.filter(o => { const d = Math.hypot(o.x - a.x, o.y - a.y); return d > 60 && d < 300; }); q.wait = rr(3, 9); if (e.length) { const z = e[R() * e.length | 0]; Object.assign(q, { x: a.x, y: a.y + 5, to: [z.x, z.y + 5], pace: 0, p: R() * 9 }); } } }
        else { const dx = q.to[0] - q.x, dy = q.to[1] - q.y, d = Math.hypot(dx, dy), go = sin(this.t * 3.1 + q.p) > -.45, s = (go ? 128 : 0) * dt; if (d < s + 3) q.to = null; else { q.x += dx / d * s; q.y += dy / d * s; q.pace += s; const i = Math.floor(q.pace / 9) % 8, f = dx < 0; list.push([q.y, () => { this.shade(q.x, q.y + 1, 7, .24); this.put(this.still(`pet.${id}.${go ? i : 'x'}`, D.box, .5, g => D.draw(g, i / 8, go)), q.x, q.y, { flip: f, sx: .62, r: 0 }); }]); } }
      }
      const w = this.roll; if (w.x === undefined) { if ((w.wait -= dt) <= 0) Object.assign(w, { x: W.x0 - 30, y: rr(90, 640), p: 0, v: rr(70, 130) }); } else { const v = w.v * (.6 + this.wind * .5); w.x += v * dt; w.p += v * dt; w.y += sin(this.t * .7) * 9 * dt; const z = Math.abs(sin(w.p / 46)) * 15; if (w.x > W.x0 + W.w + 40) { w.x = undefined; w.wait = rr(5, 14); } else list.push([w.y, () => { this.shade(w.x, w.y + 1, 11 - z * .2, .26); this.put(this.still('tangle', { x: -24, y: -24, w: 48, h: 48 }, .5, tangle), w.x, w.y - 10 - z, { r: w.p / 11 }); }]); }
    },

    /* ---- Lightning ---- */
    storm(dt) {
      const S = this.sky, q = this.bolt, c = this.c; if (!S.storm || this.calm) return; const col = S.red ? '#ff6a4a' : '#bcd0ff';
      if ((q.wait -= dt) <= 0) { q.wait = S.storm * rr(.6, 1.5); q.t = 0; q.near = this.spots.length && R() < .62; const [x, y] = q.near ? this.spots[R() * this.spots.length | 0] : [rr(100, 1180), W.y0 - 30]; q.x = x; q.y = y; const r = rng(R() * 1e6 | 0), leg = (x, y, X, Y, n, amp) => { const p = [[x, y]]; for (let i = 1; i < n; i++) p.push([lerp(x, X, i / n) + (r() - .5) * amp, lerp(y, Y, i / n) + (r() - .5) * amp * .3]); p.push([X, Y]); return p; }; if (q.near) { const m = leg(x + rr(-120, 120), W.y0 - 20, x, y, 6 + (y - W.y0) / 44 | 0, 46), k = Math.max(1, m.length * .45 | 0), a = m[k], e = m[Math.min(m.length - 1, k + 2)]; q.legs = [m, leg(...a, a[0] + rr(40, 110) * (R() < .5 ? -1 : 1), a[1] + rr(50, 110), 5, 26), leg(...e, e[0] + rr(-70, 70), e[1] + rr(30, 70), 4, 20)]; this.sparks(x, y, 4, 12, '#dfe8ff', 210); this.puffs(x, y, 6, '#5a5a66', 1.1); this.decals.push({ k: 'burn', x, y, r: 17, t: 0, T: 9 }); } if (LS.audio) LS.audio.sfx('thunder', q.near ? .08 : rr(.5, 1.2)); this.startle(); }
      if (q.t > .75) return; q.t += dt; const a = q.t < .06 ? 1 : q.t < .13 ? .24 : q.t < .2 ? .85 : Math.max(0, 1 - (q.t - .2) / .5) * .5; c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = alpha(S.red ? '#6a2418' : '#4c5a86', a * .62); c.fillRect(W.x0, W.y0, W.w, W.h); c.restore();
      if (q.near && q.t < .34) { c.save(); c.lineJoin = 'miter'; for (const [w, k, o] of [[13, col, .2], [5.4, col, .6], [2.2, '#ffffff', 1]]) { c.strokeStyle = k; c.globalAlpha = a * o; q.legs.forEach((l, i) => { c.lineWidth = w * (i ? .5 : 1); c.beginPath(); l.forEach((p, j) => j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }); } c.restore(); this.shine(q.x, q.y, 130, col, a); }
    },
    /* A bang: everything with wings takes off, everything else ducks */
    startle(x, y, r = 1e9) { for (const q of this.pets) if (LS.critters[q.id] && LS.critters[q.id].flee && !q.away && (r > 1e8 || Math.hypot(q.x - x, q.y - y) < r) && R() < .7) { q.away = .01; q.go = null; } for (const e of this.peeps) if (r > 1e8 || Math.hypot(e.q.x - x, e.q.y - y) < r) e.t = Math.max(e.t, e.T - .3); },

    /* ---- Where the roads come in: it is darkest there, and before a wave more and more eyes are waiting. A road that begins in the middle of the picture has a hole or a throne of its own to come from. ---- */
    throats() {
      const key = this.w + 'x' + this.h; if (this.mouthKey === key || this.cam.z > 1.001) return this.mouths; this.mouthKey = key; this.mouths = []; const seen = [];
      this.b.roads.forEach((road, i) => { if (road.door < 13) return; const d = this.entry(road, 0), a = road.at(d), e = road.at(d + 60), L = Math.hypot(e.x - a.x, e.y - a.y) || 1, old = seen.find(m => Math.hypot(m.x - a.x, m.y - a.y) < 70); if (old) { old.roads.push(i); return; } const ux = (e.x - a.x) / L, uy = (e.y - a.y) / L;
        // back: it leaves the building spots beside the road alone
        const back = Math.max(0, ...this.b.plots.map(q => { const X = q.x - a.x, Y = q.y - a.y; return Math.abs(X * uy - Y * ux) < 120 ? (110 - X * ux - Y * uy) * .7 : 0; })), m = { x: a.x, y: a.y, ux, uy, roads: [i], road, d, back, off: 0, eyes: [], wait: rr(1, 4), p: R() * 9 }; seen.push(m); this.mouths.push(m); }); return this.mouths;
    },
    swallow(dt) {
      const b = this.b, c = this.c, G = this.gloom || (this.gloom = [pit('#150c22', 11), pit('#150c22', 14)]), info = b.wave < b.level.waves.length && b.state === 'play' ? b.waveInfo() : null, soon = info ? b.timer === null ? .45 : clamp(1 - b.timer / 14, 0, 1) : 0, col = this.sky.eyes || '#ffb43c';
      for (const m of this.throats()) {
        const k = info && info.some(g => m.roads.includes(g.road)) ? soon : 0, side = Math.abs(m.ux) > Math.abs(m.uy), w = side ? 190 : 260, h = side ? 210 : 140; m.k = lerp(m.k || 0, k, Math.min(1, dt * .8));
        // It draws back from a boss as he steps out of it, and from the player's own people. A closer camera sees more of the road outside: there it stays at the edge of the picture.
        const near = (q, r) => Math.hypot(q.x - m.x, q.y - m.y) < r, open = b.foes.some(f => f.boss && !f.dead && !f.hidden && f.d > m.d - 30 && near(f, 270)) || this.fx.some(q => q.hold && near(q, 270)) || b.units.some(u => !u.dead && near(u, 130));
        m.off = lerp(m.off, (open ? 110 : 0) + (this.cam.z > 1.001 ? Math.max(0, m.d - this.entry(m.road, 0)) : 0), Math.min(1, dt * 3.4));
        // three shreds that breathe against each other; the nearer the wave, the further they reach in
        for (let i = 0; i < 3; i++) { const s = 1 + sin(this.t * .5 + m.p + i * 2) * .08 + m.k * .1, far = i * 20 - 52 + m.k * 44 - m.off - m.back, X = m.x + m.ux * far + sin(this.t * .37 + i * 2.4 + m.p) * 11, Y = m.y - 14 + m.uy * far + cos(this.t * .43 + i * 1.7 + m.p) * 8; c.globalAlpha = [.66, .4, .24][i] + m.k * .24; c.drawImage(G[i % 2], X - w * s / 2, Y - h * s / 2, w * s, h * s); } c.globalAlpha = 1;
        if ((m.wait -= dt) <= 0) { m.wait = (this.calm ? 3 : 1) * lerp(rr(4, 9), rr(.25, .7), k); if (m.eyes.length < 1 + k * 7 && !this.crowded(m.x, m.y, 70)) { const far = rr(4, 84), off = (far < 62 ? rr(44, 78) : rr(6, 62)) * (R() < .5 ? -1 : 1); m.eyes.push({ x: m.x + m.ux * far - m.uy * off, y: m.y + m.uy * far + m.ux * off - 14, t: 0, T: rr(1.6, 4.4), s: rr(.55, 1.15), p: R() * 9, m: m.ux < 0 ? -1 : 1 }); } }
        if (!m.eyes.length) continue; m.eyes = m.eyes.filter(e => (e.t += dt) < e.T); for (const e of m.eyes) { const a = Math.min(1, e.t * 4, (e.T - e.t) * 5), shut = sin(e.t * 2.6 + e.p) > .93, s = this.still('glare.' + (shut ? 1 : 0) + col, { x: -20, y: -10, w: 40, h: 20 }, .5, g => eyes(g, col, shut ? 1 : 0, [[-7, 0, 5.4, .3], [7.4, 0, 4.8, -.3]]), 0), X = e.x + sin(e.t * 1.1 + e.p) * 2.4, Y = e.y + sin(e.t * 2.3 + e.p) * 1.2; this.put(s, X, Y, { flip: e.m < 0, sx: e.s, a }); if (!shut) this.shine(X, Y, 19 * e.s, col, .42 * a); }
      }
    },

    /* ---- What is in the air, in front of everybody ---- */
    climate(dt) {
      this.swallow(dt); const c = this.c, k = this.board.biome.air, S = this.sky; c.save(); if (k === 'rain') this.rain(); else if (k === 'snow') this.snow(dt); else this.motes(dt, k); if (k === 'ember' || k === 'spark') this.ash(dt); c.restore();
      if (S.fog) { for (const q of this.banks) if (q.near) this.bankAt(q, dt); c.globalAlpha = 1; } this.storm(dt);
      if ((this.voiceT -= dt) <= 0) { this.voiceT = S.howl * rr(.7, 1.5); if (LS.audio) LS.audio.sfx('howl'); this.startle(); }
      if ((this.gritT -= dt) <= 0) { this.gritT = S.grit * rr(.5, 1.5); const x = rr(80, 1200), y = rr(80, 640), q = this.board.biome.cliff; for (let i = 0; i < (this.calm ? 3 : 11); i++) this.add({ k: 'bit', x: x + rr(-34, 34), y: y + rr(-16, 16), z: rr(210, 330), vx: rr(-6, 6), vz: 0, g: 620, T: rr(.8, 1.1), s: rr(2, 5), r: R() * 6, vr: rr(-9, 9), col: i % 2 ? dark(q, .2) : light(q, .16) }); }
    },
    rain() { const c = this.c, t = this.t, H = W.h + 80, L = W.w + 240, s = .16 + .5 * this.blow, n = this.air.length; for (const [from, to, v, len, col, w] of [[0, .8, 640, 17, 'rgba(158,186,220,.4)', 1.2], [.8, 1, 930, 30, 'rgba(204,222,244,.42)', 1.8]]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'butt'; c.beginPath(); for (let i = from * n | 0; i < (to * n | 0); i++) { const q = this.air[i], y = (q.y - W.y0 + t * v * q.v) % H, x = (q.x - W.x0 + 400 - y * s) % L, l = len * q.v; c.moveTo(W.x0 - 60 + x, W.y0 - 40 + y); c.lineTo(W.x0 - 60 + x + l * s, W.y0 - 40 + y - l); } c.stroke(); } },
    snow(dt) { const c = this.c, n = this.air.length, g = this.wind; for (const [from, to, v, w, col] of [[0, .8, 1, 2.5, 'rgba(226,236,248,.82)'], [.8, 1, 1.9, 4.2, 'rgba(240,246,255,.5)']]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); for (let i = from * n | 0; i < (to * n | 0); i++) { const q = this.air[i], vx = (34 + 74 * g * v) * q.v + sin(this.t * q.v * 1.7 + q.p) * 16, vy = (30 + 26 * v) * q.v; q.x += vx * dt; q.y += vy * dt; if (q.x > W.x0 + W.w) q.x -= W.w; if (q.y > W.y0 + W.h) q.y -= W.h; c.moveTo(q.x, q.y); c.lineTo(q.x - vx * .011 * g, q.y - vy * .011 * g); } c.stroke(); } },
    /* Flakes of ash between the sparks */
    ash(dt) { const c = this.c; if (this.calm) return; for (const [m, col] of [[0, 'rgba(150,140,136,.6)'], [1, 'rgba(26,20,24,.6)']]) { c.fillStyle = col; c.beginPath(); for (let i = m; i < 44; i += 2) { const v = .6 + hash(i, 3) * .8, x = W.x0 + ((hash(i, 1) * W.w + this.t * (13 + 7 * v)) % W.w), y = W.y0 + ((hash(i, 2) * W.h + this.t * 19 * v) % W.h), a = this.t * v * 1.6 + i, s = 1.5 + hash(i, 5) * 2.1, X = x + sin(this.t * .8 + i) * 12, p = cos(a) * s, q = sin(a) * s; c.moveTo(X + p, y + q * .7); c.lineTo(X - q * .8, y + p * .5); c.lineTo(X - p, y - q * .7); c.lineTo(X + q * .6, y - p * .5); } c.fill(); } },
    motes(dt, k) {
      const c = this.c, g = this.wind; for (const q of this.air) {
        const t = this.t * q.v + q.p; if (k === 'ember' || k === 'spark') { q.y -= dt * 30 * q.v; q.x += dt * (sin(t) * 18 + 16 * (g - 1)); } else if (k === 'fly') { q.x += cos(t * .7) * dt * 22; q.y += sin(t * .9) * dt * 16; } else if (k === 'drip') { if (q.z === undefined) q.z = R() * 300; q.z -= dt * (q.z > 250 ? 6 : 420); if (q.z < -26) { q.z = 250 + R() * 60 * q.v; q.x = rr(W.x0, W.x0 + W.w); q.y = rr(40, W.y0 + W.h); } } else if (k === 'spore' || k === 'bubble') { q.y -= dt * (k === 'bubble' ? 30 : 11) * q.v; q.x += dt * sin(t * .8) * 16; } else if (k === 'wisp') { q.x += cos(t * .5) * dt * 30; q.y += (sin(t * .7) * 14 - 5) * dt; } else if (k === 'leaf') { q.x += dt * 30 * q.v * g * g; q.y += dt * (sin(t) * 14 + 17); } else { q.x += dt * (k === 'dust' ? 210 : 26) * q.v * g; q.y += dt * sin(t) * 9; }
        if (q.x > W.x0 + W.w) q.x = W.x0; if (q.x < W.x0) q.x = W.x0 + W.w; if (q.y > W.y0 + W.h) q.y = W.y0; if (q.y < W.y0) q.y = W.y0 + W.h;
        if (k === 'drip') { if (q.p > 3) continue; if (q.z > 0) { c.strokeStyle = 'rgba(168,190,222,.7)'; c.lineWidth = 1.7; c.lineCap = 'round'; c.beginPath(); c.moveTo(q.x, q.y - q.z); c.lineTo(q.x, q.y - q.z - (q.z > 250 ? 3 : 11)); c.stroke(); } else { const e = -q.z / 26; c.strokeStyle = `rgba(180,204,232,${.7 * (1 - e)})`; c.lineWidth = 1.5; c.beginPath(); c.ellipse(q.x, q.y, 3 + e * 12, 1.4 + e * 5, 0, 0, TAU); c.stroke(); } }
        else if (k === 'spore' || k === 'wisp') { if (k === 'wisp' && q.p > 4) continue; const a = .35 + sin(t * 1.7) * .3, col = k === 'wisp' ? '#5fe0a8' : ['#5fd8c4', '#a784e0', '#d8a850'][(q.p * 9 | 0) % 3]; if (a > .05) { this.shine(q.x, q.y, k === 'wisp' ? 26 : 11, col, a * .8); c.fillStyle = alpha('#f4fff8', a); c.beginPath(); c.arc(q.x, q.y, k === 'wisp' ? 2.4 : 1.4, 0, TAU); c.fill(); } }
        else if (k === 'bubble') { if (q.p > 5) continue; const s = 2 + q.v * 2.4; c.strokeStyle = 'rgba(180,220,232,.5)'; c.lineWidth = 1.3; c.beginPath(); c.arc(q.x, q.y, s, 0, TAU); c.stroke(); c.fillStyle = 'rgba(230,246,250,.5)'; c.beginPath(); c.arc(q.x - s * .35, q.y - s * .35, s * .24, 0, TAU); c.fill(); }
        else if (k === 'fly') { const a = Math.max(0, sin(t * 1.9)); if (a > .05) { this.shine(q.x, q.y, q.i < 5 ? 34 : 12, q.i < 5 ? '#6fd08a' : '#c4d85a', a * .7); c.fillStyle = `rgba(236,250,190,${a})`; c.beginPath(); c.arc(q.x, q.y, q.i < 5 ? 2.6 : 1.4, 0, TAU); c.fill(); } }
        else if (k === 'ember' || k === 'spark') { const a = .55 + sin(t * 5) * .35; c.strokeStyle = `rgba(255,${120 + (q.p * 12 | 0)},50,${a})`; c.lineWidth = 1.2 + q.v; c.lineCap = 'round'; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x - sin(t) * 2 - (g - 1) * 3, q.y + 3.4 * q.v); c.stroke(); }
        else if (k === 'leaf') { if (q.p > 7) continue; const l = this.board.biome.leaves || ['#6a4424']; c.save(); c.translate(q.x, q.y); c.rotate(t * 1.6); c.scale(1, .3 + Math.abs(cos(t * 1.3)) * .7); c.fillStyle = l[(q.p * 9 | 0) % l.length]; c.beginPath(); c.moveTo(-5.4, 0); c.lineTo(-1.6, -2.6); c.lineTo(1, -1.6); c.lineTo(5.6, -.2); c.lineTo(1.4, 1.4); c.lineTo(-1.2, 2.6); c.fill(); c.restore(); }
        else if (k === 'dust') { c.strokeStyle = `rgba(236,196,140,${.1 + .16 * this.blow})`; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x - 26 * q.v * g, q.y - sin(t) * 3); c.stroke(); }
      }
    },

    /* Crows over the fields, vultures that circle, bats below. A flock is startled up, turns, and is gone. */
    birds(dt) {
      const f = this.flock, S = this.sky, bat = this.board.biome.cave; if (this.calm || !S.birds) return; if (!f.list.length) { if ((f.wait -= dt) <= 0) { const m = R() < .5 ? 1 : -1, y = rr(60, 520), n = S.birds[1] + (R() * 4 | 0); f.list = Array.from({ length: n }, () => ({ x: (m > 0 ? W.x0 - 20 : W.x0 + W.w + 20) - m * rr(0, 150), y: y + rr(-52, 52), m, p: R(), v: rr(92, 150), w: rr(3, 6), s: rr(.8, 1.24) })); f.wait = S.birds[0] * rr(.6, 1.4); f.p = R() * 9; if (LS.audio && !bat && R() < .5) LS.audio.sfx('crow', rr(.2, 1.4)); } return; }
      for (const q of f.list) { q.x += q.m * q.v * dt; q.p += dt * (2.2 + q.w * .2); const y = q.y + sin(this.t * .9 + f.p + q.v * .01) * 34 + sin(this.t * q.w + q.v) * (bat ? 9 : 4), s = this.art('shotArt', bat ? 'flutter' : 'bird', Math.floor(q.p * 8) % 8); this.shade(q.x + 26, y + 120, 6 * q.s, .14); this.put(s, q.x, y, { flip: q.m < 0, sx: q.s, r: sin(this.t * q.w + q.v) * .12 }); } f.list = f.list.filter(q => q.m > 0 ? q.x < W.x0 + W.w + 60 : q.x > W.x0 - 60);
    }
  };
})();
