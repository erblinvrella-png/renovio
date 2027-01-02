/* Talks on the field. Everybody stands still and listens, the camera goes to whoever speaks, and the box below has a face, a name
   and the words. A talk is shown once; the next time the same words only pop up in a balloon. */
(function () {
  'use strict';
  const { clamp } = LS.util, ui = LS.ui, h = ui.h, S = LS.save, A = LS.paint, sfx = (k, d, p) => LS.audio.sfx(k, d, p);
  /* How high a voice is. Everybody else speaks at 1. */
  const VOICE = { nib: 1.75, wren: 1.35, barley: .72, ottoline: 1.5, isolde: 1.2, goran: .6, pip: 1.45, vesna: 1.3, granny: 1.1, piper: 1.15, bruna: .8, tock: .95, cinder: 2, sable: 1.15, alder: .5, maren: 1.15, grub: 1.05, drummer: .66, boulder: .5, packmaster: .8, batqueen: 1.4, bogbelly: .52, crusher: .45, mammoth: 1.6, giant: .4, king: .55, king2: .5, webmother: 1.25, morel: .7, tharn: .5, vharn: .46, malgrath: .36, malgrath2: .34, malgrath3: .32 };
  /* A figure stands behind the box, which hides everything below this height (in drawing units). [height, how much of the room it takes] */
  const CUT = { nib: [16], cinder: [0, .8], cinder1: [0, .9], cinder2: [0], pip: [12], granny: [14], isolde: [28], alder: [38], bruna: [36], boulder: [0], bogbelly: [6], crusher: [22], mammoth: [24], giant: [52], batqueen: [10], webmother: [6], morel: [18], vharn: [12], king: [44], tharn: [40], malgrath: [56], grub: [30], drummer: [30], packmaster: [34] };
  const GREEN = ['nib', 'goblin'], flies = (who, art) => !!((LS.foes[who] && LS.foes[who].fly) || (LS.heroes[who] && LS.heroes[who].fly));
  const artOf = (who, app) => who === 'nib' ? LS.folk[app.battle && app.battle.n >= LS.upper ? 'nibember' : 'nib'] : LS.foeArt[who] || LS.heroArt[LS.heroLook(who, app.battle && app.battle.hero.id0 === who ? app.battle.hero.lv : S.hero(who).lv)];
  const nameOf = who => who === 'nib' ? 'Nib' : (LS.heroes[who] || LS.foes[who]).name;

  /* Head and shoulders, alive: breathes, speaks, and means what it says. w, hh: the room it takes, in rem; around that there is some more for lanterns and other light to fade out in. */
  const GLOW = 6;
  class Mug {
    constructor(w, hh) { this.w = w; this.h = hh; this.k = A.canvas(1, 1); this.k.className = 'pic mug'; this.k.setAttribute('aria-hidden', 'true'); this.k.style.width = w + 2 * GLOW + 'rem'; this.k.style.height = hh + GLOW + 'rem'; this.k.style.margin = `0 -${GLOW}rem`; this.cast = new Map(); this.t = this.mouth = 0; }
    show(who, app, flip) {
      const d = Math.min(2, window.devicePixelRatio || 1), W = Math.round(this.w * ui.rem * d), H = Math.round(this.h * ui.rem * d), a = this.art = artOf(who, app), base = this.base = flies(who) ? 'walk' : 'idle', look = who in LS.heroes ? LS.heroLook(who, S.hero(who).lv) : who, [cut = 34, room = 1] = CUT[look] || CUT[who] || [], t = ui.measure('mug' + look + (a === LS.folk.nibember ? 'e' : ''), a.box, .5, g => a.draw(g, ui.pose(a, base), 0));
      const m = Math.round(GLOW * ui.rem * d); this.k.width = W + 2 * m; this.k.height = H + m; this.flip = flip; this.who = who; this.pace = base === 'walk' ? LS.FLAP[look] || 1.4 : .8; this.mouth = 0; const top = t.y - 5, bottom = Math.min(-cut, t.y + t.h), u = this.u = Math.min(H / (bottom - top), W * .98 / (t.w + 8)) * room; this.x = m - (t.x - 5) * u; this.y = this.k.height - bottom * u; // its back is in line with the edge of the box
      const key = look + u.toFixed(2); this.solo = this.cast.get(key); if (!this.solo) this.cast.set(key, this.solo = new LS.Solo(a, u, Math.max(1.5, u * 1.9))); this.still = null; this.tick(0, 0);
    }
    /* The beginning of a sentence goes through the whole body */
    stress(n) { if (this.solo) this.solo.actor.hit(-n); }
    /* open: whether there is a sound coming out just now */
    tick(dt, open) {
      const a = this.art, q = this.solo; if (!a) return; const t = this.t += dt, o = q.how, c = this.k.getContext('2d'), W = this.k.width; this.mouth += ((open ? .3 + .65 * Math.abs(Math.sin(t * 10.3) * Math.sin(t * 6.1 + 1)) : 0) - this.mouth) * (1 - Math.exp(-dt * 24)); o.loud = this.mouth > .07 ? this.mouth : 0; o.look = Math.sin(t * 1.3) * .03 + (open ? Math.sin(t * 4.1) * .05 : 0); o.lean = open ? .05 + Math.sin(t * 2.3) * .02 : 0;
      const there = q.act(this.base, t * this.pace % 1, dt, o, q.there || this.still ? 7 : 1); if (!there && this.still) return; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, this.k.height); if (there) { q.lay(c, this.flip ? W - this.x : this.x, this.y, { flip: this.flip }); return; }
      // the first moment, painted in one go
      const p = ui.pose(a, this.base), s = A.cutout(a.box, this.u, 1, g => a.draw(g, p, 0), { rim: Math.max(1.5, this.u * 1.9), flat: true, over: a.over && (g => a.over(g, p, 0)) }); this.still = true; if (this.flip) c.setTransform(-1, 0, 0, 1, W, 0); c.drawImage(s.img, this.x - s.ox, this.y - s.oy); A.free(s.img);
    }
    free() { for (const q of this.cast.values()) q.free(); this.cast.clear(); this.k.width = this.k.height = 0; this.art = this.solo = null; }
  }

  class Talk {
    /* lines: [who, words, the chosen hero?]; who is null for the storyteller */
    constructor(app, lines, done) {
      this.app = app; this.lines = lines; this.done = done; this.i = -1; this.t = this.wait = 0; this.gone = false; const v = app.view, b = app.battle, lord = this.lord = lines.map(l => l[0]).find(w => w && LS.foes[w]) || null;
      this.said = h('span'); this.rest = h('span.rest'); this.words = h('p', { 'aria-hidden': 'true' }, this.said, this.rest); this.name = h('h3'); this.live = h('p.unseen', { 'aria-live': 'polite' }); const flat = this.flat = app.stage.classList.contains('flat'); this.mug = new Mug(flat ? 21 : 27, flat ? 13.2 : 17); this.box = h('div.box', this.name, this.words, h('i.more'));
      this.root = h('div.speech', { onclick: e => { if (!e.target.closest('button')) this.next(); } }, h('i.dusk'), h('div.desk', this.mug.k, this.box), ui.btn('Skip', () => this.end(), { cls: 'plain', sound: 'page' }), this.live); app.hud.root.append(this.root); app.hud.root.classList.add('talking');
      // whoever is on the field turns to the other one
      v.hold(); this.home = { ...v.cam }; this.cast = new Map(); this.on = who => who === lord && lord ? b.foes.find(f => f.type === who && !f.dead) || v.fx.find(q => q.hold) : who === b.hero.id0 ? (b.hero.dead ? null : b.hero) : who === 'nib' ? v.guest : null; const f = this.on(lord), u = b.hero; if (f && !f.hold && !u.dead) { const s = Math.sign(u.x - f.x) || 1; f.toward = s; u.toward = -s; } v.act = this; this.open = false; requestAnimationFrame(() => this.root.classList.add('on')); this.turn(0);
    }
    side(who) { if (this.lord) return who === this.lord ? 'right' : 'left'; const seen = [...new Set(this.lines.map(l => l[0]).filter(Boolean))]; return seen.indexOf(who) % 2 ? 'right' : 'left'; }
    turn(i) {
      const [who, text] = this.lines[this.i = i], act = /^\(.*\)$/.test(text), side = who ? this.side(who) : 'none', new_ = this.who !== who; this.who = who; this.text = text; this.n = 0; this.pause = i ? .12 : .42; this.act = act; this.live.textContent = (who ? nameOf(who) + ': ' : '') + text;
      this.root.classList.remove('from-left', 'from-right', 'from-none', 'ready'); this.root.classList.add('from-' + side); this.words.className = act || !who ? 'act' : ''; this.said.textContent = ''; this.rest.textContent = text; this.name.hidden = !who; if (who) { this.name.textContent = nameOf(who); this.name.className = LS.heroes[who] ? 'blue' : GREEN.includes(who) ? 'green' : 'red'; }
      if (new_) { this.mug.k.classList.remove('in'); if (who) { this.mug.show(who, this.app, side === 'right'); void this.mug.k.offsetWidth; this.mug.k.classList.add('in'); } this.look(who, side); } if (who && !act) this.mug.stress(/!/.test(text) ? .7 : .3);
    }
    /* The camera goes to whoever speaks, if they are here */
    look(who, side) {
      const v = this.app.view, q = who && this.on(who); if (v.calm) return; if (!q) { if (!this.moved) { const u = this.app.battle.hero, g = v.guest || u; this.moved = 1; v.glide({ x: g.x, y: g.y - 30, z: 1.3 }, 1.1); this.bars(1.3); } return; }
      this.moved = 1; const tall = (q.h || (q.hold ? 50 : 90)) * (q.scale || 1), up = q.fly ? 56 : 0, z = clamp(200 / (tall + 40), 1.25, 1.6), S = v.base * z; v.glide({ x: q.x + (side === 'right' ? 1 : -1) * v.w * .06 / S, y: q.y - up - tall * .5 + v.h * .13 / S, z }, this.i ? .75 : .95); this.bars(z);
    }
    /* Where no more than the lower edge of the castle's wall would still show from under the black bars, they reach over it */
    bars(z) { const v = this.app.view, bar = (this.flat ? 1.6 : 3.2) * ui.rem, y = LS.wall.reach({ w: v.w, h: v.h, base: v.base, S: v.base * z })[1]; this.root.style.setProperty('--bar', (y > bar - 3 && y < bar + 46 * v.base ? y + 3 : bar).toFixed(1) + 'px'); }
    tick(dt) {
      this.t += dt; if (this.gone) { if ((this.wait -= dt) <= 0) this.close(); return; } let open = 0; const N = this.text.length;
      if (this.n < N) {
        if ((this.pause -= dt) <= 0) { const was = Math.floor(this.n); this.n = Math.min(N, this.n + dt * 44); const now = Math.floor(this.n); if (now > was) { this.said.textContent = this.text.slice(0, now); this.rest.textContent = this.text.slice(now); const c = this.text[now - 1]; if (/[.!?\u2026]/.test(c) && now < N) this.pause = .24; else if (c === ',') this.pause = .1; else if (this.who && !this.act && now % 3 === 1 && /[a-z]/i.test(c)) sfx('talk', 0, (VOICE[this.who] || 1) * (/[A-Z]/.test(c) ? 1.12 : 1)); } if (this.n >= N) this.root.classList.add('ready'); }
        if (this.pause <= 0 && this.who && !this.act) open = Math.sin(this.t * 26) > -.25 ? 1 : 0;
      }
      this.open = open; if (open && !this.loud && /!/.test(this.text.slice(this.n | 0, (this.n | 0) + 40))) this.mug.stress(.25); this.loud = open; this.mug.tick(dt, open);
    }
    /* The one on the field moves its mouth as well */
    speaks(q) { return !!this.open && this.on(this.who) === q; }
    next() { if (this.gone) return; LS.audio.start(); if (this.n < this.text.length) { this.n = this.text.length; this.pause = 0; this.said.textContent = this.text; this.rest.textContent = ''; this.root.classList.add('ready'); return; } sfx('page'); if (this.i + 1 < this.lines.length) this.turn(this.i + 1); else this.end(); }
    key(e) { if (e.key === 'Escape') { this.end(); return true; } if (['Enter', ' ', 'ArrowRight'].includes(e.key)) { this.next(); return true; } return e.key !== 'Tab'; }
    end() { if (this.gone) return; this.gone = true; this.open = 0; const v = this.app.view; this.wait = v.calm ? .05 : .5; if (this.moved) v.glide(this.home, .5); this.root.classList.remove('on'); this.app.hud.root.classList.remove('talking'); }
    /* off: the page is going away, so nothing more is to happen */
    close(off) { const v = this.app.view, b = this.app.battle; for (const q of [...b.foes, ...b.units]) delete q.toward; v.act = null; v.trip = null; if (this.moved) { Object.assign(v.cam, this.home); v.fit(); } this.mug.free(); this.root.remove(); this.gone = true; if (!off) this.done(); }
  }
  Object.assign(LS, { Talk, Mug }); LS.voices = VOICE;
})();
