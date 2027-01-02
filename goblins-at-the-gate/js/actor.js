/* How somebody gets from one movement into the next. The key poses in js/art/rig.js say where every joint is at each moment of a movement; on their own, one movement would cut to the next like slides.
   An Actor remembers where every joint just was and how fast it was going. When the movement changes, that difference fades away while the new movement is already under way: an arm that is flying on flies on for a moment,
   then it is caught. Bodies swing a little past their goal, limbs do not. Cloth and hair have a mind of their own: they stay behind, blow about, and keep swinging when everything else has come to rest.
   On top come things no key pose knows: the kick of a blow, the lean into a run, the eye on the target, and the way each single goblin holds himself. */
(function () {
  'use strict';
  const { TAU, clamp } = LS.util, R = LS.rig, { sin, cos, exp, sqrt, abs, min, max, PI } = Math;
  /* Numbers that run on their own, or only say what a movement is called: never mixed */
  const RAW = new Set(['k', 'w', 'wa', 'wind', 'lag', 'fl', 'age', 'die', 'shake', 'twitch']);
  /* What swings past its goal, what has to be there at once. Everything else is a limb: quick and firm. */
  const SOFT = new Set(['y', 'sx', 'sy', 'lean', 'tilt', 'nod', 'pitch', 'tail', 'sway', 'hop', 'wob', 'back', 'rock', 'x', 's', 'c', 'swing', 'hit', 'reach', 'turn', 'spin']), FAST = new Set(['fx', 'gone', 'draw', 'bite', 'open']);
  /* How quickly a movement takes over, in 1/s: a blow is no time to hesitate, and whoever comes to rest takes his time */
  const HASTE = { idle: 11, walk: 15, attack: 25, special: 22, own: 24, fidget: 8, hurt: 38, die: 24, die2: 24, roll: 20, hot: 14, pile: 18, order: 9 };
  const LOOP = new Set(['idle', 'walk', 'roll', 'hot']);      // what runs in a circle
  const WHEEL = new Set(['turn', 'spin']), ONE = new Set(['sx', 'sy']), round = a => a - TAU * Math.round(a / TAU), LAG = { w: 17, z: .42 }, WIND = { w: 8, z: .3 };

  /* What a pose is made of, found out once for every figure and movement: one: plain numbers, three: joints of several numbers, many: lists of joints, kids: whoever rides along. Every number has a place of its own in the memory of the actor. */
  function shape(q, B) {
    const sh = { one: [], three: [], many: [], kids: [], at: [], turns: [], gap: B.all.filter(f => q[f] === undefined) }; for (const f of sh.gap) q[f] = ONE.has(f) ? 1 : 0; const place = (n, bend) => { sh.at.push(index(B, n)); sh.turns.push(bend); };
    for (const f in q) { const v = q[f]; if (typeof v === 'number') { if (!RAW.has(f)) { sh.one.push(f); place(f, WHEEL.has(f)); } } }
    for (const f in q) { const v = q[f]; if (Array.isArray(v) && typeof v[0] === 'number') { sh.three.push(f); v.forEach((_, j) => place(f + j, (f === 'an' || f === 'af') && j !== 1)); } }
    for (const f in q) { const v = q[f]; if (Array.isArray(v) && Array.isArray(v[0])) { sh.many.push(f); v.forEach((l, i) => l.forEach((_, j) => place(f + i + '.' + j, false))); } else if (Array.isArray(v) && v[0] && typeof v[0] === 'object') sh.kids.push([f, v.length]); else if (v && typeof v === 'object' && !Array.isArray(v)) sh.kids.push([f, 0]); }
    return sh;
  }
  /* The same for everybody who looks like this. all: every plain number that turns up in one of his movements; where it is missing it is at rest. */
  const KNOWN = new WeakMap(), act = (S, a, k) => S.pose ? S.pose(a, k) : R.pose(a, k, S), book = all => ({ names: new Map(), shapes: {}, all: [...all], kind: [], room: [], span: new Map() }), plain = (q, s) => { for (const f in q) if (typeof q[f] === 'number' && !RAW.has(f)) s.add(f); };
  /* The place of a number in the memory, what kind of spring it hangs on, and how much room it takes up in all movements together */
  const index = (B, n) => { let i = B.names.get(n); if (i === undefined) { B.names.set(n, i = B.names.size); B.kind[i] = kind(n); const s = B.span.get(n); B.room[i] = max(s ? s[1] - s[0] : 0, ONE.has(n) ? .1 : .3); } return i; };
  const span = (q, B) => { const see = (n, v) => { const s = B.span.get(n); if (!s) B.span.set(n, [v, v]); else if (v < s[0]) s[0] = v; else if (v > s[1]) s[1] = v; }; for (const f in q) { const v = q[f]; if (typeof v === 'number') { if (!RAW.has(f)) see(f, v); } else if (Array.isArray(v)) v.forEach((z, i) => { if (typeof z === 'number') see(f + i, z); else if (Array.isArray(z)) z.forEach((w, j) => see(f + i + '.' + j, w)); }); } };
  function know(S) {
    let k = KNOWN.get(S); if (k) return k; const top = new Set(), kids = {}; for (const a of new Set([...Object.keys(R.FRAMES), ...Object.keys(S.frames || {})])) { const q = act(S, a, .5); plain(q, top); for (const f in q) { const v = q[f]; if (v && typeof v === 'object' && (!Array.isArray(v) || v[0] && typeof v[0] === 'object' && !Array.isArray(v[0]))) (Array.isArray(v) ? v : [v]).forEach((z, i) => plain(z, kids[f + i] || (kids[f + i] = new Set()))); } }
    k = { top: book(top), kids: {} }; for (const f in kids) k.kids[f] = book(kids[f]);
    for (const a of new Set([...Object.keys(R.FRAMES), ...Object.keys(S.frames || {})])) for (let i = 0; i < 7; i++) { const q = act(S, a, i / 6); span(q, k.top); for (const f in q) { const v = q[f]; if (v && typeof v === 'object' && (!Array.isArray(v) || v[0] && typeof v[0] === 'object' && !Array.isArray(v[0]))) (Array.isArray(v) ? v : [v]).forEach((z, i) => { if (k.kids[f + i]) span(z, k.kids[f + i]); }); } }
    KNOWN.set(S, k); return k;
  }
  const kind = n => { const f = n.replace(/[\d.]+$/, ''); return SOFT.has(f) ? 1 : FAST.has(f) ? 2 : 0; };

  /* One body: whoever is drawn, or a rider on top of it */
  class Part {
    constructor(book) { this.book = book; this.anim = null; this.n = 0; this.off = []; this.v = []; this.out = []; this.ov = []; this.seen = []; this.turn = 0; this.on = false; this.k = 0; this.w = Math.random() * TAU; this.wa = -1; this.wind = 0; this.wv = 0; this.l = 0; this.lv = 0; this.fl = Math.random(); this.now = []; }
    /* Goes on where another one is just now: every joint that both have keeps its place and its speed */
    inherit(o) { for (const [f, i] of o.book.names) { if (o.seen[i] !== o.turn) continue; const j = index(this.book, f); this.out[j] = o.out[i]; this.ov[j] = o.ov[i]; this.seen[j] = o.turn; } this.turn = o.turn; this.anim = ''; for (const f of ['w', 'wa', 'wind', 'wv', 'l', 'lv', 'fl']) this[f] = o[f]; return this; }
    /* q: the pose its key poses say; comes back as the pose that is drawn. fast: how quickly a new movement takes over */
    flow(q, dt, fast, t, push) {
      const B = this.book, sh = B.shapes[q.anim + (q.fall ? '+' : '')] || (B.shapes[q.anim + (q.fall ? '+' : '')] = shape(q, B)), { at, turns } = sh, { kind, room } = B, now = this.now, { off, v, out, ov, seen } = this, was = this.turn++; let n = 0; for (const f of sh.gap) q[f] = ONE.has(f) ? 1 : 0;
      for (const f of sh.one) now[n++] = q[f]; for (const f of sh.three) for (const z of q[f]) now[n++] = z; for (const f of sh.many) for (const l of q[f]) for (const z of l) now[n++] = z;
      // another movement, or the same one all over again: a second stroke right after the first
      let jump = q.anim !== this.anim; if (q.k !== undefined) { if (!jump && dt > 0) { let d = q.k - this.k; if (LOOP.has(q.anim)) d -= Math.round(d); jump = abs(d) > .1 + 4 * dt; } this.k = q.k; }
      if (jump) {
        // joints that were not there a moment ago start where the new movement has them
        for (let i = 0; i < n; i++) { const j = at[i]; if (!was || seen[j] !== was) off[j] = v[j] = 0; else { let d = out[j] - now[i], m = fast * .8 * room[j]; if (turns[i]) d = round(d); off[j] = d; v[j] = clamp(ov[j], -m, m); } } // the swing he still has carries him on, but never far past what his body can do
        this.anim = q.anim; this.on = was > 0;
      }
      if (this.kick) { const k = this.kick; this.kick = null; for (const f in k) { const j = B.names.get(f); if (j !== undefined && v[j] !== undefined) v[j] += k[f]; } this.on = true; }
      if (this.on && dt > 0) {
        // three kinds of spring, each solved exactly, however long a picture takes: firm, swinging, at once
        const a = fast, e0 = exp(-a * dt), z = .6, b = a * .92, wd = b * sqrt(1 - z * z), e1 = exp(-z * b * dt), C = cos(wd * dt), S = sin(wd * dt), u = z * b / wd, c = max(40, a * 1.6), e2 = exp(-c * dt); let live = false;
        for (let i = 0; i < n; i++) { const j = at[i], x = off[j], y = v[j]; if (!x && !y) continue; switch (kind[j]) { case 1: off[j] = e1 * (x * (C + u * S) + y * S / wd); v[j] = e1 * (y * (C - u * S) - x * b * b / wd * S); break; case 2: { const q = y + c * x; off[j] = (x + q * dt) * e2; v[j] = (y - c * q * dt) * e2; break; } default: { const q = y + a * x; off[j] = (x + q * dt) * e0; v[j] = (y - a * q * dt) * e0; } } if (abs(off[j]) < 1e-3 && abs(v[j]) < 1e-2) off[j] = v[j] = 0; else live = true; }
        this.on = live;
      }
      for (let i = 0; i < n; i++) { const j = at[i], x = now[i] + (off[j] || 0); if (dt > 0) { let d = seen[j] !== was ? 0 : x - out[j]; if (turns[i]) d = round(d); const most = min(400, room[j] * 16); ov[j] = clamp(d / dt, -most, most); } out[j] = now[i] = x; seen[j] = was + 1; }
      n = 0; for (const f of sh.one) q[f] = now[n++]; for (const f of sh.three) { const l = new Array(q[f].length); for (let j = 0; j < l.length; j++) l[j] = now[n++]; q[f] = l; } for (const f of sh.many) q[f] = q[f].map(l => { const z = new Array(l.length); for (let j = 0; j < z.length; j++) z[j] = now[n++]; return z; }); // lists of their own: the ones a pose comes with may belong to everybody
      this.cloth(q, dt, t, push); return sh;
    }
    /* Cloth, hair, flames: everything that hangs from somebody */
    cloth(q, dt, t, push) {
      const lean = (q.lean || 0) + (q.pitch || 0), from = q.lag || 0; if (this.wa < 0) { this.wa = q.wa; this.wind = q.wind; this.l = lean; }
      if (dt > 0) {
        this.wa += (q.wa - this.wa) * (1 - exp(-dt * 7)); this.w = (this.w + dt * (4.4 + 8.6 * clamp(this.wind, 0, 1.3))) % TAU; this.fl = (this.fl + dt * (1.5 + .5 * this.wa)) % 1;
        for (let n = Math.ceil(dt / .012), h = dt / n, i = 0; i < n; i++) { this.wv += ((q.wind - this.wind) * WIND.w * WIND.w - 2 * WIND.z * WIND.w * this.wv) * h; this.wind += this.wv * h; this.lv += ((lean - this.l) * LAG.w * LAG.w - 2 * LAG.z * LAG.w * this.lv) * h; this.l += this.lv * h; }
        this.l = clamp(this.l - push * .016, lean - .75, lean + .75);
      }
      q.w = this.w; q.wa = this.wa; q.wind = this.wind; q.fl = this.fl; q.age = t * 1.6; q.lag = clamp(this.l - lean, -.6, .6); q.sway = clamp((q.sway || 0) + (q.lag - (q.anim === 'walk' ? 0 : from)) * 4.5, -2.4, 2.4);
    }
  }

  /* Aims up or down with the whole upper body */
  const aim = (p, up) => { p.up = (p.up || 0) + up; if (p.aim) { p.lean -= up * .2 * p.aim; p.tilt -= up * .3 * p.aim; } return p; };
  const thrown = b => { const n = abs(b); return { lean: -5.2 * b, tilt: -7.5 * b, pitch: -4 * b, sy: -1.5 * n, sx: 1.2 * n, an0: 5 * n, af0: 6.5 * n, open: 9 * n, y: 26 * n, tail: 7 * n, flap: -12 * n, rock: -2 * b, hit: 4 * n }; };
  class Actor {
    /* S: the figure, seed: what makes this one different from the others that look the same */
    constructor(S, seed = Math.random() * 99) { this.S = S; const k = know(S); this.top = new Part(k.top); this.kids = new Map(); this.t = seed * 7.3 % 50; this.book = k; const h = n => { const q = sin(seed * 12.9898 + n * 78.233) * 43758.5453; return (q - Math.floor(q)) * 2 - 1; }; this.own = { lean: h(1) * .03, tilt: h(2) * .045, an: h(3) * .07, af: h(4) * .09, nod: h(5) * .6 }; this.lean = this.head = this.up = this.blow = 0; }
    /* Another drawing, the same body: a hero in new armour, a king that is no longer one */
    wear(S) { if (S === this.S) return; this.S = S; const k = know(S); this.book = k; this.top = new Part(k.top).inherit(this.top); this.kids.clear(); }
    /* Stands all at once the way the key pose says, whatever he did before */
    at(anim, k) { for (const q of [this.top, ...this.kids.values()]) { q.turn = 0; q.anim = null; q.on = false; q.ov.fill(0); } this.play(anim, k, 0); }
    /* A blow. n: how hard (1: an ordinary one), dir: 1 when it comes from the front */
    hit(n, dir = 1) { this.blow = clamp(this.blow + n * dir, -2, 2); }
    /* anim, k: the movement and how far it has come, dt: seconds since the last time.
       o: set (joints of the key pose that are to be elsewhere), loud (how far the mouth is open at least), shut (the eyes are closed), flail (how wildly arms and legs look for something to hold on to), lean (into a run), look (where the head turns), up (how far up the thing it aims with points), push (how far the whole body has just been moved ahead, in units of the drawing), fast (how quickly a new movement takes over) */
    play(anim, k, dt, o = {}) {
      const S = this.S, p = act(S, anim, k), T = this.top; this.t += dt; if (o.set) for (const f in o.set) p[f] = Array.isArray(o.set[f]) ? o.set[f].slice() : o.set[f]; if (p.w === undefined) R.air(p); const fast = (o.fast || HASTE[anim] || 16), alive = !p.fall && !p.ko && anim !== 'pile';
      if (o.loud) p.open = max(p.open || 0, o.loud); const blow = this.blow; if (blow) { this.blow = 0; if (alive) T.kick = thrown(blow); } const sh = T.flow(p, dt, fast, this.t, o.push || 0);
      for (const [f, n] of sh.kids) { const l = n ? p[f] : [p[f]]; l.forEach((q, i) => { const id = f + i; let K = this.kids.get(id); if (!K) this.kids.set(id, K = new Part(this.book.kids[id] || (this.book.kids[id] = book([])))); if (blow && alive) K.kick = thrown(blow * .7); K.flow(q, dt, HASTE[q.anim] || 16, this.t + i * .37, o.push || 0); }); }
      // what no key pose knows
      const s = 1 - exp(-dt * 14), w = this.own, live = alive ? 1 : 0; this.lean += ((o.lean || 0) * live - this.lean) * s; this.head += ((o.look || 0) * live - this.head) * (1 - exp(-dt * 9)); this.up += ((o.up || 0) - this.up) * (1 - exp(-dt * 12));
      if (p.pitch !== undefined) p.pitch += this.lean * .6; else p.lean += this.lean + w.lean * live; p.tilt += this.head - this.lean * .5 + w.tilt * live; if (p.nod !== undefined) p.nod += w.nod * live; if (p.an && alive) { p.an[0] += w.an; p.af[0] += w.af; } if (this.up) aim(p, this.up);
      if (o.shut) p.blink = true; if (o.flail) { const q = this.t * 19, z = o.flail; if (p.an) { p.an[0] += sin(q) * .55 * z; p.af[0] += sin(q + 2.2) * .55 * z; } if (p.fn) { p.fn[0] += sin(q * .9 + 1) * 7 * z; p.fn[1] -= (4 + 4 * cos(q * .9 + 1)) * z; p.ff[0] -= sin(q * .9 + 1) * 7 * z; p.ff[1] -= (4 - 4 * cos(q * .9 + 1)) * z; } if (p.legs) p.legs.forEach((l, i) => { l[0] += sin(q + i * 1.7) * 7 * z; l[1] -= (4 + 4 * cos(q + i * 1.7)) * z; }); }
      return p;
    }
    /* Nothing moves any more: the last movement has come to its end and nothing swings on */
    get still() { const T = this.top; if (T.on || abs(T.lv) > .02 || abs(T.wv) > .02) return false; for (const K of this.kids.values()) if (K.on) return false; return true; }
  }
  Actor.aim = aim; Actor.know = know; LS.Actor = Actor;
})();
