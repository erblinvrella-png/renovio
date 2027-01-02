/* Everybody who lives and moves on the screen. Mixed into the view (js/view.js).
   A figure is a Doll: an Actor (js/actor.js) says how he holds himself at this very moment, a Pen (js/art/puppet.js) lays his painted parts that way. Both happen anew on every picture of the screen.
   Where that is too much for a device, it is spared in two ways. Whoever just walks, stands or strikes the way all of his kind do borrows a finished picture from the album (borrow() below): one goblin's step is every goblin's step.
   Everybody else keeps the last picture of himself and takes up a new pose only on every second or third one. All of them still walk, turn and fall on every picture of the screen.
   How much a device can carry nobody has to say: pace() finds out while the battle runs. */
(function () {
  'use strict';
  const { clamp } = LS.util, A = LS.paint, { canvas, free } = A, { Stock, Pen, colour } = LS.puppet, { min, max, ceil, floor, abs, sin, cos } = Math;
  const SETS = { hero: 'heroArt', foe: 'foeArt', troop: 'troopArt', crew: 'troopArt', folk: 'folk' }, looks = (set, id) => set === 'seat' ? LS.sitter : LS[SETS[set]][id], BOX = 66000;      // a picture smaller than this (in dots) is not kept on the graphics card by every browser, and mixing the two is slow
  const LEAST = 50, LATE = 19, BAD = 25, FINE = 17.9;        // parts on one picture of the screen that every device must carry; how many ms a picture may take before something has to give, from when on everything has to give at once, and below which there is room for more

  const HUGE = 4096;        // no picture of one figure is ever this large (in dots); should it happen all the same, the figure is missing for a moment rather than the memory
  const CROWD = 30, AIM = .24, LOOP = new Set(['idle', 'walk', 'roll', 'hot']);      // how many pictures a second a borrowed movement has, and how finely it aims; what runs in a circle
  let born = 0;
  class Doll {
    /* v: the view he is drawn in, S: how he looks, unit: board px per drawing unit, seed: what makes him different from his brothers */
    constructor(v, S, unit, seed) { this.live = true; this.v = v; this.S = S; this.unit = unit; this.pen = new Pen(v.stock); this.actor = new LS.Actor(S, seed); this.p = null; this.anim = ''; this.k = 0; this.n = 0; this.wait = 0; this.due = born++ * .618 % 1; /* not all of them in the same moment */ this.fat = 1; this.own = true; /* never borrows */ this.com = null; this.since = 0; this.pic = null; this.old = true; this.seen = this.idle = 0; this.how = {}; }
    /* New clothes, or another shape */
    wear(S, unit) { this.back(); this.S = S; this.unit = unit; this.actor.wear(S); this.n = 0; this.anim = ''; }
    /* From a borrowed picture to a body of his own again, in the same pose */
    back() { if (!this.com) return; this.com = null; this.actor.at(this.anim, this.k); }
    /* The movement he is in, how far it has come (0 to 1), the seconds since the last picture, and what else there is to know (see Actor.play) */
    act(anim, k, dt, o) {
      const v = this.v, same = anim === this.anim; this.wait += dt; this.seen = v.tick; this.since = same ? this.since + dt : 0;
      if (this.n) {
        if (same && k === this.k && (this.com || this.actor.still) && !(o && (o.loud || o.look || o.flail || o.push))) { this.wait = 0; this.idle++; return this; } v.need += this.n; this.idle = 0; // whoever lies still needs no new pose
        if (v.thrift) { if (!this.own && this.since > v.share * .28 && !(o && (o.loud || o.flail || o.shut)) && v.borrow(this, anim, k, dt, o && o.up || 0)) return this; if (same && !this.com) { this.due += v.share * this.fat; if (this.due < 1) return this; this.due = min(1, this.due - 1); } }
      }
      this.back(); const p = this.actor.play(anim, k, this.wait, o); this.wait = 0; this.anim = anim; this.k = k; this.take(p); v.used += this.n; return this;
    }
    /* Not a finger moves: frozen, or the clock stands still */
    hold(anim = 'idle', k = 0) { if (!this.n) return this.act(anim, k, 0); this.seen = this.v.tick; this.idle++; return this; }
    /* His own parts lie the way he looks, whatever he has been shown as */
    whole() { if (this.com) { this.back(); this.take(this.actor.play(this.anim, this.k, 0)); } else if (!this.pen.fit()) this.take(this.p); }
    take(p) { this.p = p; const g = this.pen.begin(this.unit); this.S.draw(g, p, 0); this.n = g.n; this.old = true; }
    /* A blow, see Actor.hit */
    hit(n, dir) { this.actor.hit(n, dir); }
    rest() { if (this.pic) { free(this.pic.img); if (this.pic.tint) free(this.pic.tint); } this.pic = null; }
  }

  /* One figure on a canvas that is not the field: in the menus, in talks, in the picture stories. u: px of that canvas per drawing unit, rim: how thick its outline is (as in paint.js cutout), seed: as above.
     Its parts are painted a few at a time, so that no click has to wait for them; until all are there act() says no, time stands still for the figure, and whoever shows it has to show something else. */
  class Solo {
    constructor(S, u, rim, seed = 3) { this.S = S; this.u = u; this.res = rim; this.stock = new Stock(rim, 40, u < 2 ? 512 : 1024); this.pen = new Pen(this.stock); this.actor = new LS.Actor(S, seed); this.t = 0; this.there = false; this.from = null; this.how = {}; this.p = null; }
    /* As Doll.act. ms: how long painting may take right now */
    act(anim, k, dt, o, ms = 6) {
      const s = this.stock; if (!this.there) { if (LS.coat.pending(this.S)) return false; [anim, k] = this.from || (this.from = [anim, k]); dt = 0; o = undefined; } this.t += dt; s.patient = !this.there; s.short = false; s.begin(this.t, ms);
      this.p = this.actor.play(anim, k, dt, o); this.S.draw(this.pen.begin(this.u / this.res), this.p, 0); return this.there || (this.there = !s.short);
    }
    /* A moment of a movement just as the key poses have it */
    key(anim, k, ms = 6) { const S = this.S; this.stock.begin(this.t, ms); this.p = S.pose ? S.pose(anim, k) : LS.rig.pose(anim, k, S); S.draw(this.pen.begin(this.u / this.res), this.p, 0); }
    /* x, y: where its feet are, in px. o: as Pen.lay, and flip, sx, sy; bare: without the light it gives off */
    lay(c, x, y, o = {}) { const r = this.res, u = this.u, a = (o.flip ? -1 : 1) * (o.sx ?? 1), d = o.sy ?? 1; c.save(); this.pen.lay(c, [r * a, 0, 0, r * d, x, y], o); if (this.S.over && !o.bare) { c.setTransform(u * a, 0, 0, u * d, x, y); this.S.over(c, this.p, 0); } c.restore(); }
    free() { this.stock.clear(); this.there = false; }
  }
  LS.Solo = Solo;
  /* A still picture of one figure with its paint on, in the form of paint.js cutout. u: px per drawing unit, rim: how thick the outline is, p: the pose, over: with the light it gives off */
  LS.still = (S, u, rim, p, over) => {
    const s = new Stock(rim, 99, u < 2 ? 512 : 1024), g = new Pen(s), M = [rim, 0, 0, rim, 0, 0]; s.begin(0); S.draw(g.begin(u / rim), p, 0); const b = g.reach(M); if (!b) { s.clear(); return { img: canvas(1, 1), ox: 0, oy: 0, w: 1, h: 1 }; }
    const e = over && S.over ? ceil(u * 9) : 2, x = floor(b[0]) - e, y = floor(b[1]) - e, w = ceil(b[2]) + e - x, h = ceil(b[3]) + e - y, img = canvas(w, h), c = img.getContext('2d'); M[4] = -x; M[5] = -y; g.run(c, M, 1); g.run(c, M, 0); if (over && S.over) { c.setTransform(u, 0, 0, u, -x, -y); S.over(c, p, 0); c.setTransform(1, 0, 0, 1, 0, 0); } s.clear(); return { img, ox: -x, oy: -y, w, h };
  };

  LS.dolls = {
    Doll, looks,
    /* What a view needs to have figures. most: how many sheets of parts may be kept */
    troupe(touch) { this.stock = new Stock(1, touch ? 16 : 48); this.album = new Stock(1, touch ? 10 : 24); this.common = new Map(); this.hand = new Pen(this.stock); this.tick = this.need = this.used = this.spent = 0; this.fine = 1; this.quota = touch ? 1000 : 2600; this.share = 1; this.thrift = false; this.cast = new Set(); this.load_ = { sum: 0, n: 0, used: 0, state: '', from: 0, base: 0, step: 0, rest: 0, wait: 16, good: 0, hope: 5, up: 0, test: false }; },
    /* Nobody is left from the page before, and no picture either */
    vacate() { this.cache.clear(); this.stock.clear(); this.album.clear(); this.common.clear(); for (const d of this.cast) d.rest(); this.cast.clear(); },
    /* Before every picture of the screen. S: how large the field is shown, res: how finely everybody is painted */
    rise(S = this.S, res = this.res) {
      if (this.coated !== LS.coat.version) { this.coated = LS.coat.version; this.album.clear(); this.common.clear(); for (const d of this.cast) d.old = true; } // new paint has come: the finished pictures are out of date
      const s = this.stock, n = this.need; if (s.res !== res) { s.clear(); s.res = res; } this.spend(s.spent); this.tick++; s.begin(this.t, this.tight ? max(1.5, min(6, this.purse)) : Infinity); this.thrift = n > this.quota * (this.thrift ? .9 : 1); if (!this.thrift) this.share = 1; else this.share = clamp(this.share * clamp(this.quota / max(1, this.used), .85, 1.15), .04, 1); this.spent = this.used; this.need = this.used = 0;
      this.fine = min(res, ceil(S * this.dpr * 4.4) / 4); const a = this.album; a.begin(this.t); if (this.fine > a.res * 1.3 || this.fine < a.res * .5) { a.clear(); this.common.clear(); a.res = this.fine; } if (this.tick % 64 === 0) for (const d of this.cast) if (this.tick - d.seen > 90) { d.rest(); this.cast.delete(d); }
    },
    /* The figure that belongs to somebody. Whoever changes his clothes or his shape goes on moving as he did. */
    doll(q, set, id) { const S = looks(set, id), u = set === 'crew' ? LS.CREW : S.unit || .5; let d = q.doll; if (!d || d.v !== this) { d = q.doll = new Doll(this, S, u, typeof q.id === 'number' ? q.id : q.seed); d.own = set === 'hero'; } else if (d.S !== S) d.wear(S, u); return d; },

    /* Onto the canvas. o: as in put() */
    stage(d, x, y, o) {
      if (!d.n) return; const c = this.c, B = c.getTransform(); let p = 1, q = 0, r = 0, s = 1; if (d.com ? d.com.s.gone : !d.pen.fit()) d.whole();      // his parts, or the picture, had to make room meanwhile
      if (o) { if (o.sk) r = o.sk; if (o.flip) { p = -1; q = -q; } if (o.r) { const C = cos(o.r), S = sin(o.r), a = p, b = q; p = a * C + r * S; q = b * C + s * S; r = r * C - a * S; s = s * C - b * S; } const sx = o.sx ?? 1, sy = o.sy ?? sx; p *= sx; q *= sx; r *= sy; s *= sy; }
      const M = [B.a * p + B.c * q, B.b * p + B.d * q, B.a * r + B.c * s, B.b * r + B.d * s, B.a * x + B.c * y + B.e, B.b * x + B.d * y + B.f]; c.save(); if (this.thrift || d.com || d.idle > 3) this.show(d, M, o); else d.pen.lay(c, M, o), this.gleam(d, M, o); c.restore();
    },
    /* The light he gives off: eyes, glowing steel */
    gleam(d, M, o) {
      const c = this.c; if (d.S.over) { const u = d.unit; c.setTransform(M[0] * u, M[1] * u, M[2] * u, M[3] * u, M[4], M[5]); if (o && o.a !== undefined) c.globalAlpha *= clamp(o.a, 0, 1); d.S.over(c, d.p, 0); }
    },
    /* The same with the picture he keeps of himself, or has borrowed */
    show(d, M, o) {
      const b = d.com, k = b || (d.old || !d.pic ? this.keep(d) : d.pic), c = this.c; if (!k.w) return; let img = k.img, x = 0, y = 0; if (b) { img = b.s.img; x = b.x; y = b.y; b.s.used = this.album.now; }
      if (o && (o.tint || o.flash > .04)) { const g = this.stock.mix(k.pw, k.ph); g.drawImage(img, x, y, k.pw, k.ph, 0, 0, k.pw, k.ph); colour(g, k.pw, k.ph, o); img = g.canvas; x = y = 0; }
      if (o && o.a !== undefined) c.globalAlpha *= clamp(o.a, 0, 1); c.setTransform(M[0], M[1], M[2], M[3], M[4], M[5]); c.drawImage(img, x, y, k.pw, k.ph, -k.ox, -k.oy, k.w, k.h);
    },
    /* The moment k of a movement out of the album; up: how far up or down he aims meanwhile. Who cannot have exactly this picture, because there has been enough painting for now, gets the next best one. Returns false if he has to move by himself: nobody needs a picture of what is so slow that hardly anybody sees it twice. */
    borrow(d, anim, k, dt, up) {
      let m = this.common.get(d.S); if (!m) this.common.set(d.S, m = {}); const loop = LOOP.has(anim), high = Math.round(up / AIM), what = high ? anim + high : anim; let r = m[what];
      if (!r) { let w = abs(k - d.k); if (loop) w = min(w, 1 - w); if (anim !== 'hurt' && (w < dt * .45 || !dt)) return false; r = m[what] = { n: anim === 'hurt' ? 1 : clamp(ceil(CROWD * dt / w), 12, 48), l: [] }; }
      const { n, l } = r, full = this.used > this.quota, at = j => { j = loop ? (j + n) % n : clamp(j, 0, n - 1); return l[j] && !l[j].s.gone ? l[j] : null; }, i = Math.round(k * (loop ? n : n - 1)) % n; let q = at(i); if (!q && full) for (let j = 1; j < 4 && !q; j++) q = at(i - j) || at(i + j);
      if (!q) { if (full) return !!d.com; q = l[i] = this.print(d, anim, i / (loop ? n : max(1, n - 1)), high * AIM); } q.s.used = this.album.now; d.com = q; d.p = q.p; d.anim = anim; d.k = k; d.wait = 0; if (d.pic && d.since > 3) { d.rest(); this.cast.delete(d); } return true;
    },
    print(d, anim, k, up) {
      const S = d.S, a = this.album, z = a.res, g = this.hand, p = S.pose ? S.pose(anim, k) : LS.rig.pose(anim, k, S); if (up) LS.Actor.aim(p, up); S.draw(g.begin(d.unit), p, 0); this.used += g.n; const b = g.reach([z, 0, 0, z, 0, 0]); if (!b) return { s: {}, x: 0, y: 0, w: 0, h: 0, p };
      const e = S.over ? ceil(z * 7) : 1, x = floor(b[0]) - e, y = floor(b[1]) - e, w = ceil(b[2]) + e - x, h = ceil(b[3]) + e - y, r = a.room(w, h), c = r.s.c, M = [z, 0, 0, z, r.x - x, r.y - y]; g.run(c, M, 1); g.run(c, M, 0);
      if (S.over) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.rect(r.x, r.y, w, h); c.clip(); c.setTransform(z * d.unit, 0, 0, z * d.unit, M[4], M[5]); S.over(c, p, 0); c.restore(); } return { s: r.s, x: r.x, y: r.y, pw: w, ph: h, ox: -x / z, oy: -y / z, w: w / z, h: h / z, p };
    },
    keep(d) {
      const q = this.fine, b = d.pen.reach([q, 0, 0, q, 0, 0]), e = d.S.over ? ceil(q * 7) : 1; let k = d.pic; if (!k) { k = d.pic = { img: canvas(1, 1), c: null, pw: 0, ph: 0, w: 0, h: 0, ox: 0, oy: 0, tint: null }; this.cast.add(d); } d.old = false; if (!b) { k.w = 0; return k; }
      const x = floor(b[0]) - e, y = floor(b[1]) - e, w = ceil(b[2]) + e - x, h = ceil(b[3]) + e - y; if (w > HUGE || h > HUGE) { if (!this.torn) console.error('a figure has come apart', d.anim, d.k, w, h); this.torn = true; k.w = 0; return k; } if (k.img.width < w || k.img.height < h) { const W = max(k.img.width, ceil(w / 32) * 32); k.img.width = W; k.img.height = max(k.img.height, ceil(h / 32) * 32, ceil(BOX / W)); k.c = k.img.getContext('2d'); }
      const c = k.c, M = [q, 0, 0, q, -x, -y]; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, max(w, k.pw), max(h, k.ph)); d.pen.run(c, M, 1); d.pen.run(c, M, 0); if (e > 1) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.rect(0, 0, w, h); c.clip(); c.setTransform(q * d.unit, 0, 0, q * d.unit, -x, -y); d.S.over(c, d.p, 0); c.restore(); } k.pw = w; k.ph = h; k.ox = -x / q; k.oy = -y / q; k.w = w / q; k.h = h / q; return k;
    },
    /* A picture of him as he is right now, good until he moves. tint: also one in this colour */
    photo(d, tint) {
      d.whole(); const k = d.old || !d.pic ? this.keep(d) : d.pic; if (!tint || !k.w) return k; const t = k.tint || (k.tint = canvas(1, 1)); if (t.width < k.img.width || t.height < k.img.height) { t.width = k.img.width; t.height = k.img.height; }
      const c = t.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, t.width, t.height); c.drawImage(k.img, 0, 0, k.pw, k.ph, 0, 0, k.pw, k.ph); colour(c, k.pw, k.ph, { tint, ta: 1 }); return k;
    },
    /* A picture of him to keep, in the same form as all the others */
    snap(d, res = this.res) {
      if (d.whole) d.whole(); else if (!d.pen.fit()) d.take(d.p); const b = d.pen.reach([res, 0, 0, res, 0, 0]); if (!b) { const img = canvas(1, 1); return { img, ox: 0, oy: 0, w: 1 / res, h: 1 / res }; } const x = floor(b[0]) - 2, y = floor(b[1]) - 2, w = ceil(b[2]) + 2 - x, h = ceil(b[3]) + 2 - y, img = canvas(w, h), c = img.getContext('2d'), M = [res, 0, 0, res, -x, -y];
      d.pen.run(c, M, 1); d.pen.run(c, M, 0); if (d.S.over) { c.setTransform(res * d.unit, 0, 0, res * d.unit, -x, -y); d.S.over(c, d.p, 0); } return { img, ox: -x / res, oy: -y / res, w: w / res, h: h / res };
    },
    /* A picture of somebody as he was a moment ago, for when he falls to pieces. It goes when the pieces are gone. */
    relic(q, id, T = 3) { const d = q.doll; if (!d || !d.n) return this.sprite('foe', id, 'hurt', 0); const t0 = performance.now(), s = this.snap(d); this.spend(performance.now() - t0); this.add({ k: 'later', at: T, T: T + .4, fn: () => { free(s.img); for (const c in s.tint) free(s.tint[c]); } }); return s; },
    /* One key pose without anybody in it: to make its parts ahead of time, or for a still picture */
    key(set, id, anim, k, loud) { const S = looks(set, id), d = this.dummy || (this.dummy = { pen: new Pen(this.stock), take(p) { this.p = p; this.pen.begin(this.unit); this.S.draw(this.pen, p, 0); } }); d.S = S; d.unit = set === 'crew' ? LS.CREW : S.unit || .5; const p = S.pose ? S.pose(anim, k) : LS.rig.pose(anim, k, S); if (loud) p.open = loud; d.take(p); return d; },
    rehearse(set, id, anim, i) { const s = this.stock, was = s.spent, lim = s.budget; s.budget = Infinity; this.key(set, id, anim, i / this.frames(looks(set, id), anim)); this.spend(s.spent - was); s.spent = was; s.budget = lim; },

    /* ms: how long the last picture of the screen took, without what went into new parts. Returns true as long as it may still help that the figures move less often: then nothing has to be drawn coarser.
       Something gives only if that really makes the game faster: a phone that saves power shows 30 pictures a second whatever we do. */
    pace(ms) {
      const q = this.load_; q.sum += min(ms, 100); q.n++; q.used += this.spent; if (q.sum < 550) return q.state === 'try' && q.base < BAD; const mean = q.sum / q.n, used = q.used / q.n; q.sum = q.n = q.used = 0;
      if (q.state === 'try') { if (mean < q.base * .93) { q.state = ''; q.wait = 16; } else if (q.step < 2) { q.step++; this.quota = max(LEAST, this.quota * .5); return q.base < BAD; } else { q.state = ''; this.quota = q.from; q.rest = q.wait; q.wait = min(256, q.wait * 2); return false; } }
      if (q.test) { q.test = false; if (mean > FINE + .6) { this.quota = q.up; q.hope = min(64, q.hope * 2); return true; } } if (q.rest > 0) { q.rest--; return false; }
      if (mean > LATE) { q.good = 0; if (used < LEAST * 1.1) return false; q.state = 'try'; q.base = mean; q.from = this.quota; const bad = mean >= BAD; q.step = bad ? 2 : 1; this.quota = max(LEAST, used * (bad ? .3 : .55)); return !bad; }
      if (this.thrift && mean < FINE && ++q.good >= q.hope) { q.good = 0; q.up = this.quota; this.quota *= 1.35; q.test = true; } return false;
    }
  };
})();
