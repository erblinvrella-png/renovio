/* Everything you touch during a battle: the plaque, skull buttons on the roads, hero and spells, the ring around a plot,
   the info bar, aiming, dragging and keys. */
(function () {
  'use strict';
  const { clamp, gdist } = LS.util, ui = LS.ui, h = ui.h, S = LS.save, sfx = k => LS.audio.sfx(k), area = (q, P) => [q.offsetLeft + (P ? P.offsetLeft : 0), q.offsetTop + (P ? P.offsetTop : 0), q.offsetWidth, q.offsetHeight], cut = (a, b) => Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1])); /* a box on this page as left, top, width, height, and how much two of them share */
  const num = v => String(v >= 10 ? Math.round(v) : Math.round(v * 10) / 10), pair = a => num(a[0]) + '\u2013' + num(a[1]), pct = v => Math.round(v * 100) + '%';
  const BLUE = '#8fe0ff', GREEN = '#b4f57a', ROMAN = ['', 'I', 'II', 'III'];
  const SOLDIER = { sword1: 'Footman', sword2: 'Swordsman', sword3: 'Knight', guard: 'Royal Shieldguard', great: 'Greatsword', militia: 'Militia', captain: 'Captain of the militia', sapling: 'Sapling', bones1: 'Risen bones', bones2: 'Risen soldier', bones3: 'Risen knight', bonelord: 'The Bone Lord', wall: 'Stone wall' };
  const pace = v => v < 28 ? 'Slow' : v < 48 ? 'Steady' : v < 70 ? 'Fast' : 'Very fast';

  /* A tower's numbers: [label, value, icon]. Every kind tells what it is good at. */
  const rows = ui.rows = (type, s) => {
    const r = [], k = s.k || 1, hits = a => pair(a.map(v => v * k)), put = (label, value, icon) => r.push([label, value, icon]), id = s.id || type, sec = v => num(v) + ' s', each = v => num(v * k) + ' a second';
    const blow = (times = 1) => { put('Damage', hits(s.dmg) + (times > 1 ? ' \u00d7 ' + times : ''), 'sword'); put('Reload', sec(s.rate), 'clock'); }, far = () => put('Range', num(s.range / 10) + ' paces', 'ring');
    if (type === 'sword') { put('Health', num(s.hp) + ' each', 'heart'); put('Damage', hits(s.dmg), 'sword'); if (s.armour) put('Armour', pct(s.armour), 'shield'); put('Back in', sec(s.back), 'clock'); return r; }
    if (type === 'crypt' && id !== 'souls') {
      if (s.lord) { put('Bone Lord', num(s.lord.hp), 'heart'); put('His blows', hits(s.lord.dmg), 'sword'); put('His armour', pct(Math.min(.8, s.lord.armour)), 'shield'); } else { put('Health', num(s.hp) + ' each', 'heart'); put('Damage', hits(s.dmg), 'sword'); }
      put('The dead', s.n + ' at once', 'skull'); put('One every', sec(s.rate), 'clock'); return r;
    }
    if (Array.isArray(s.dps)) put('Damage', hits(s.dps) + ' a second', 'sword');
    else if (id === 'deathcap') { put('Poison', each(s.dps), 'melt'); put('Lasts', sec(s.time), 'clock'); put('Slows by', pct(s.slow), 'slow'); }
    else if (type === 'flame' && id !== 'phoenix') { put('Fire', each(s.dps), 'meteors'); put('Burns on', each(s.burn), 'tar'); }
    else {
      blow(s.salvo || s.fan || (id === 'scorpion' || type === 'griffin' ? s.n : 1)); if (s.splash && type !== 'frost') put('Blast', num(s.splash / 10) + ' paces', 'blast'); if (s.chain) put('Leaps', s.chain + ' enemies', 'static');
      if (type === 'frost') { put('Slows by', pct(s.slow), 'slow'); if (id !== 'heart') put('Freezes', sec(s.freeze), 'freeze'); }
      else if (type === 'ballista') { put('Through armour', pct(s.pierce), 'shield'); if (s.pin) put('Flyers down', sec(s.pin), 'wing'); }
      else if (type === 'hammer') { if (s.stun) put('Stuns', sec(s.stun), 'bash'); if (s.fear) put('Fear', sec(s.fear), 'skull'); }
      else if (type === 'thorn') { put('Holds', s.n + ' for ' + sec(s.hold), 'grip'); put('Poison', each(s.venom), 'melt'); }
      else if (type === 'griffin') put('To flyers', '+' + pct(s.sky), 'wing');
      else if (type === 'drum') { put('Towers', '+' + pct(s.haste), 'up'); put('Soldiers', '+' + pct(s.cheer), 'militia'); if (s.mend) put('Heals', num(s.mend) + ' a second', 'heart'); }
    }
    far(); return r;
  };
  /* Where a power goes: to a place, or everywhere at once */
  const aims = p => !p.v.all && LS.powers[p.id].aim !== 'all', reachOf = p => p.v.r || LS.powers[p.id].r || 30;

  class Hud {
    constructor(app) {
      this.app = app; this.b = app.battle; this.v = app.view; this.sel = null; this.mode = null; this.heroSel = false; this.hover = null; this.was = {}; this.queue = []; this.pointers = new Map(); this.mouse = null; this.ring = null; this.boss = null; this.calls = []; this.armed = null; this.off = []; this.talks = [];
      const b = this.b, D = b.hero.D, tag = (icon, label, cls) => { const n = h('b', '0'), e = h('div.' + cls, { role: 'status', 'aria-label': label }, ui.icon(icon, 1.9), n); e.n = n; return e; };
      this.lives = tag('heart', 'Lives', 'lives'); this.coins = tag('coin', 'Coins', 'coins'); this.wave = tag('skull', 'Wave', 'wave');
      this.speed = h('button.token.speed', { type: 'button', 'aria-label': 'Speed', title: 'Speed (F)', onclick: () => { sfx('tap'); app.setSpeed(app.speed % 3 + 1); } }, h('b', app.speed + '\u00d7'));
      this.fit = ui.token('back', 'Show the whole map', () => { this.v.hold(); this.v.glide({ x: 640, y: 360, z: 1 }, this.v.calm ? .01 : .32); }, { cls: 'fit', size: 2 });
      this.heroB = h('button.hero', { type: 'button', 'aria-label': D.name + ': choose, then pick a spot on the road', title: D.name + (ui.touch ? '' : ' (H)'), onclick: () => this.pickHero() }, h('span.face'), h('i.cd'), h('i.hp', h('i')), h('i.xp', h('i')), h('b.lv', '1'));
      const power = (icon, label, key, fn, cls) => { const t = h('button.power.' + cls, { type: 'button', 'aria-label': label, title: label + (ui.touch ? '' : ' (' + key + ')'), onclick: fn }, ui.icon(icon, 3.6), h('i.cd'), h('em'), !ui.touch && h('kbd', key)); t.sec = t.querySelector('em'); return t; }; this.powers = {};
      this.ability = power(b.hero.id0, D.ability.name, 'Q', () => this.cast(), 'ability'); Object.values(b.powers).forEach((p, i) => { const P = LS.powers[p.id]; this.powers[p.id] = power(p.id, P.name + ': ' + LS.powerText(P.text, p.v), String(i + 1), () => this.aimMode(p.id), p.id); });
      this.bossBar = h('div.boss', { hidden: true }); this.hint = h('div.hint', { role: 'status', hidden: true }); this.banner = h('div.banner', { 'aria-live': 'polite' }); this.card = h('div.newfoe'); this.spots = h('div.spots'); this.marks = h('div.calls'); this.tip = h('div.tip', { hidden: true }); this.bar = h('div.bar', { hidden: true });
      b.plots.forEach(p => { const s = h('button.spot', { type: 'button', onclick: e => { if (e.detail === 0 && !this.b.tear(p.i)) this.open(p, true); } }); s.p = p; this.spots.append(s); });
      const F = b.floor, O = F && F.omen && LS.dungeon.OMENS[F.omen]; this.greet = F ? 1.7 : 0;
      this.corner = { tl: h('div.tl', h('div.plaque', this.lives, this.coins, this.wave), O && ui.token(O.icon, O.name + ': ' + O.text, () => this.say(O.name + '. ' + O.text, 4.5), { cls: 'sign', size: 1.8 })), tr: h('div.tr', this.fit, this.speed, ui.token('pause', 'Pause', () => app.pause(true), { size: 2 })), bl: h('div.bl', this.heroB), br: h('div.br', this.ability, Object.values(this.powers)) };
      this.mood = h('div.mood', { 'aria-hidden': 'true' }, h('i'), h('i')); this.root = h('div.page.hud', this.mood, this.spots, this.marks, this.corner.tl, this.corner.tr, this.bossBar, h('div.tc', this.hint, this.banner), this.corner.bl, this.corner.br, this.bar, this.card, this.tip);
      this.signals(); this.bind(); this.nameSpots(); this.lesson = b.n === 0 && !b.run && !S.won(0) ? 0 : -1; this.lessonT = 0; this.tick(0);
    }

    /* ---- Each frame ---- */
    set(key, v, fn) { if (this.was[key] !== v) { this.was[key] = v; fn(v); } }
    tick(dt) {
      const b = this.b, u = b.hero, v = this.v;
      this.set('lives', b.lives, n => { this.lives.n.textContent = n; this.lives.classList.toggle('low', n < 6); this.mood.classList.toggle('last', n < 6 && n > 0); }); this.set('coins', b.coins, n => { this.coins.n.textContent = n; if (this.ring) for (const o of this.ring.opts) this.afford(o); });
      this.set('wave', b.wave, n => { this.wave.n.textContent = (b.floor ? 'Floor ' + b.floor.n + ' \u00b7 ' : 'Wave ') + n + ' / ' + b.level.waves.length; });
      const cd = (el, key, k, sec) => { this.set(key + 'cd', Math.ceil(k * 90) / 90, x => { el.style.setProperty('--cd', x); el.classList.toggle('ready', x <= 0); }); this.set(key + 't', sec > 0 ? Math.ceil(sec) : '', x => { el.sec.textContent = x; }); };
      cd(this.ability, 'ab', u.dead ? 1 : u.ab / u.abMax, u.dead ? 0 : u.ab); for (const k in this.powers) { const p = b.powers[k]; cd(this.powers[k], k, p.cd / p.max, p.cd); }
      this.set('hhp', Math.ceil(u.hp / u.max * 60) / 60, x => this.heroB.style.setProperty('--hp', x)); this.set('hlv', u.lv, x => { const text = u.D.ability.name + ': ' + LS.skillText(u.id0, 'ability', u.up[0], u.k); this.heroB.lastChild.textContent = x; this.heroB.firstChild.replaceChildren(ui.heroPic(u.id0, 5, { lv: x })); this.ability.setAttribute('aria-label', text); this.ability.title = text + (ui.touch ? '' : ' (Q)'); }); this.set('hxp', Math.floor(LS.heroPart(u.xp) * 80) / 80, x => this.heroB.style.setProperty('--xp', x)); this.set('hdead', u.dead ? Math.ceil(u.wait) : 0, x => { this.heroB.classList.toggle('dead', x > 0); this.heroB.querySelector('.cd').textContent = x > 0 ? x : ''; }); this.set('hsel', this.heroSel, x => this.heroB.classList.toggle('on', x));
      this.set('zoom', v.cam.z > 1.04, x => this.fit.classList.toggle('show', x)); this.set('open', this.canCall(), x => { this.marks.classList.toggle('show', x); if (x && b.wave) sfx('ready'); if (!x) this.peek(null); });
      if (b.timer !== null && b.wave < b.level.waves.length) { this.set('timer', Math.ceil(clamp(b.timer / Math.min(b.waveSpan, b.level.rest), 0, 1) * 90) / 90, x => this.marks.style.setProperty('--cd', x)); if (this.early) this.set('bonus', b.bonus(), x => { this.early.textContent = '+' + x + ' coins if you call them now'; }); }
      if (this.boss) { const f = this.boss; this.set('bosshp', Math.ceil(Math.max(0, f.hp / f.max) * 200) / 200, x => this.bossBar.style.setProperty('--hp', x)); this.set('bossname', b.title(f), x => { this.bossBar.querySelector('b').textContent = x; }); if (f.dead) { this.boss = null; this.mood.classList.remove('night'); this.bossBar.classList.remove('show'); this.app.tune(); } }
      const q = this.sel; if (q && ((q.foe && (q.foe.dead || q.foe.hidden)) || (q.unit && (q.unit.dead || q.unit.gone)))) this.sel = null; this.inform();
      if (this.ring) this.place(); this.set('room', this.v.w + 'x' + this.v.h + ' ' + ui.rem, () => this.shove()); this.seat(); this.teach(dt); this.chat(dt);
      if (this.greet > 0 && (this.greet -= dt) <= 0 && !b.wave) { const F = b.floor, O = F.omen && LS.dungeon.OMENS[F.omen]; this.shout('Floor ' + F.n, O ? O.name + '. ' + O.text : F.boss ? 'It is very quiet down here. Too quiet.' : F.name, 'big'); }
      if (this.cardT > 0 && !this.card.classList.contains('waits') && (this.cardT -= dt) <= 0) this.card.classList.remove('show'); if (!(this.cardT > -.4) && this.queue.length) this.showFoe(this.queue.shift()); else if (this.cardT <= 0 && this.cardT > -.4) this.cardT -= dt;
      if (this.bannerT > 0 && (this.bannerT -= dt) <= 0) { this.banner.classList.remove('show'); this.root.classList.remove('loud'); this.aside(); } if (this.sayT > 0 && !this.mode && (this.sayT -= dt) <= 0) this.say(null);
    }
    /* The edges of the picture: a red breath when somebody has got through, darkness for as long as a boss is about */
    dread(what) { const l = this.mood.classList; if (what === 'boss') { l.add('night'); return; } l.remove('hurt'); void this.mood.offsetWidth; l.add('hurt'); }
    /* What the painter should show on the ground */
    view() {
      const b = this.b, o = { rings: [], sel: this.sel, hover: this.hover, heroSel: this.heroSel, nudge: this.lesson === 0 && !this.sel }, m = this.mode; if (this.ring && this.ring.show) o.rings.push(...this.ring.show());
      if (m) { const at = m.at || this.mouse; if (m.k === 'rally') { const t = b.plots[m.i].tower; if (t) o.rings.push({ x: t.x, y: t.y, r: t.r, col: BLUE }); } if (at) o.target = { at, r: m.k === 'rally' ? 30 : reachOf(b.powers[m.k]), ok: this.valid(at) }; } return o;
    }
    valid(at) { const m = this.mode, b = this.b; if (m.k !== 'rally') return LS.powers[m.k].aim === 'spot' || b.closest(at[0], at[1]).dist < 70; const t = b.plots[m.i].tower; return !!t && gdist(t.x, t.y, at[0], at[1]) < t.r && b.closest(at[0], at[1]).dist < 60; }

    /* ---- Skull buttons: one on every road the next wave uses ---- */
    canCall() { const b = this.b; return b.state === 'play' && b.wave < b.level.waves.length && (b.timer === null ? b.wave === 0 : b.timer <= b.level.rest); }
    signals() {
      const b = this.b, w = b.waveInfo(); this.peek(null); this.calls = []; this.early = null; this.marks.replaceChildren(); this.marks.classList.toggle('first', b.wave === 0); if (!w) return;
      for (const r of [...new Set(w.map(g => g.road))].sort()) {
        const el = h('button.call', { type: 'button', 'aria-label': b.wave ? 'Call the next wave now' : 'Call the first wave' }, h('i.dir'), h('i.cd'), ui.icon('skull', 2.9)), q = { el, r }; let touch = false;
        el.addEventListener('pointerdown', e => { touch = e.pointerType !== 'mouse'; }); el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') this.peek(q); }); el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') this.peek(null); }); el.addEventListener('focus', () => { if (el.matches(':focus-visible')) this.peek(q); }); el.addEventListener('blur', () => { if (this.armed === q) this.peek(null); });
        el.addEventListener('click', e => { LS.audio.start(); if (touch && e.detail !== 0 && this.armed !== q) { this.close(); this.peek(q); sfx('tap'); return; } this.callWave(); }); this.marks.append(el); this.calls.push(q);
      }
      this.was.seat = null;
    }
    callWave() { if (!this.canCall()) { sfx('no'); return; } if (this.b.startWave()) this.signals(); }
    /* Who is coming, beside the skull */
    peek(q) {
      if (this.armed === q) return; if (this.armed) this.armed.el.classList.remove('armed'); this.armed = q; this.tip.hidden = !q; this.early = null; if (!q) return; const b = this.b, m = new Map(); q.el.classList.add('armed');
      for (const g of b.waveInfo()) { const k = g.type; m.set(k, (m.get(k) || 0) + (this.calls.length > 1 && g.road !== q.r ? 0 : g.n)); } const list = [...m].filter(g => g[1]).sort((a, c) => (LS.foes[c[0]].boss ? 1 : 0) - (LS.foes[a[0]].boss ? 1 : 0));
      this.was.bonus = null; if (b.wave) this.early = h('p.early', '+' + b.bonus() + ' coins if you call them now'); this.tip.replaceChildren(h('h3', 'Wave ' + (b.wave + 1)), h('ul', list.map(([t, n]) => h('li' + (LS.foes[t].boss ? '.big' : ''), ui.foePic(t, 2.3), h('b', LS.foes[t].boss ? 'Boss' : n + ' \u00d7'), h('span', LS.foes[t].name), LS.foes[t].fly && ui.icon('wing', 1.3)))), this.early || h('p.early', (ui.touch ? 'Tap again' : 'Click') + ' to call them'), this.early && ui.touch ? h('p.early', 'Tap again to call') : '');
      const R = ui.rem, x = q.x, y = q.y, w = this.tip.offsetWidth, hh = this.tip.offsetHeight, right = x + 3.4 * R + w < this.v.w - R; this.tip.style.transform = `translate(${right ? x + 3.2 * R : Math.max(R, x - 3.2 * R - w)}px,${clamp(y - hh / 2, .7 * R, this.v.h - hh - .7 * R)}px)`;
    }

    /* ---- The ring ---- */
    afford(o) { o.el.classList.toggle('poor', o.price > this.b.coins); }
    open(p, focus) {
      this.cancel(); this.close(); this.heroSel = false; this.peek(null); this.sel = { plot: p, tower: p.tower }; const t = p.tower, opts = t ? this.towerOpts(p, t) : this.buildOpts(p); sfx('open');
      const el = h('div.ring', { role: 'menu', 'aria-label': t ? t.name : 'Build a tower' }), info = h('div.info', { hidden: true }); this.ring = { el, info, opts, p, armed: null, show: t ? () => this.reach(t) : null };
      opts.forEach((o, i) => {
        const a = o.a * Math.PI / 180; o.el = h('button.opt' + (o.cls ? '.' + o.cls : ''), { type: 'button', role: 'menuitem', 'aria-label': o.label + (o.price ? ', ' + o.price + ' coins' : ''), style: { '--x': Math.cos(a).toFixed(3), '--y': Math.sin(a).toFixed(3), '--i': i } }, h('span.disc', o.pic, h('span.yes', ui.icon('check', 2.4))), o.price ? h('span.price', ui.icon('coin', 1.05), String(o.price)) : o.tag && h('span.price', o.tag)); let touch = false;
        o.el.addEventListener('pointerdown', e => { touch = e.pointerType !== 'mouse'; }); o.el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') this.look(o); }); o.el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && this.ring && this.ring.armed !== o) this.look(null); }); o.el.addEventListener('focus', () => { if (o.el.matches(':focus-visible')) this.look(o); });
        o.el.addEventListener('click', () => { if (!this.ring) return; LS.audio.start(); if (this.ring.armed !== o && (touch || o.twice)) { this.ring.armed = o; opts.forEach(q => q.el.classList.toggle('armed', q === o)); this.look(o, true); sfx('tap'); return; } this.act(o); }); el.append(o.el); if (o.price) this.afford(o);
      });
      this.root.append(el, info); this.place(true); requestAnimationFrame(() => el.classList.add('open')); setTimeout(() => { if (this.ring && this.ring.el === el) el.classList.add('ready'); }, 170); if (focus && opts[0]) opts[0].el.focus();
    }
    act(o) { if (o.price > this.b.coins) { sfx('no'); o.el.classList.remove('shake'); void o.el.offsetWidth; o.el.classList.add('shake'); this.look(o, true, 'You need ' + (o.price - this.b.coins) + ' more coins.'); return; } if (!o.keep) this.close(); o.act(); this.nameSpots(); }
    close() { if (this.ring) { const { el, info } = this.ring; el.classList.remove('open', 'ready'); info.remove(); setTimeout(() => el.remove(), 160); this.ring = null; this.aside(); } this.sel = null; }
    /* Nothing on this page may lie on top of something else.
       Words at the upper edge keep clear of the coins, and the card of a new enemy keeps clear of hints and of the buttons that call a wave. It waits outside for a banner that needs its place.
       What an open ring and the box beside it would cover steps back: bars, corners and the banner fade, the card waits until the ring is closed, and a hint moves to the lower edge if there is more room. */
    aside() {
      const r = this.ring, C = this.corner, H = this.hint, W = H.parentNode, K = this.card, R = ui.rem, words = W.classList, card = K.classList, all = r ? [r.own, r.box].filter(Boolean) : [];
      const under = (q, P, L = all) => { const A = area(q, P); return L.reduce((s, b) => s + cut(b, A), 0) / (A[2] * A[3] || 1); }, at = low => { words.toggle('low', low); return under(H, W); };
      let low = !!r && !H.hidden && words.contains('low'), dx = 0; words.remove('low'); W.style.setProperty('--dx', '0px'); for (const q of C.tl.children) if (W.offsetTop < C.tl.offsetTop + q.offsetTop + q.offsetHeight + .3 * R) dx = Math.max(dx, C.tl.offsetLeft + q.offsetLeft + q.offsetWidth + .8 * R - W.offsetLeft); W.style.setProperty('--dx', 2 * clamp(dx, 0, Math.max(0, W.offsetLeft - .6 * R)) + 'px');
      if (r && !H.hidden) { const here = at(low); if (here > .02 && at(!low) < here * .8) low = !low; } H.classList.toggle('dim', at(low) > .08 || (!!r && !!r.box && under(H, W, [r.box]) > .03));
      const [kx, ky, kw, kh] = area(K), [nx, ny] = this.free(kx, ky, kw, kh, true), mx = Math.round(nx - kx), my = Math.round(ny - ky), col = nx - .8 * R; if (mx || my) this.shove(mx, my);
      for (const q of [C.tl, C.tr, C.bl, C.br, this.bar, this.bossBar]) q.classList.toggle('dim', under(q) > 0); this.banner.classList.toggle('dim', under(this.banner, W) > 0);
      card.toggle('waits', (!!r && (card.contains('waits') || under(K) > 0)) || (this.bannerT > 0 && under(this.banner, W, [[col, ny - .5 * R, kw + 1.6 * R, kh + R]]) > 0));
    }
    /* Fill the card beside the ring */
    look(o, armed, warn) {
      const r = this.ring; if (!r) return; r.show = o && o.show ? o.show : r.p.tower ? () => this.reach(r.p.tower) : null; r.info.hidden = !o; if (!o) { r.box = null; this.aside(); return; } const q = o.info();
      r.info.replaceChildren(...[h('h3', q.title), q.sub && h('p.sub', q.sub), q.text && h('p', q.text), q.rows && h('dl', q.rows.map(([k, a, icon, n]) => [h('dt', ui.icon(icon, 1.15), k), h('dd', a, n !== undefined && n !== a && [' ', h('i', '\u25b8'), ' ', h('b', n)])])), warn ? h('p.warn', warn) : armed && h('p.again', o.again || 'Tap again to confirm')].filter(Boolean)); this.place(true);
    }
    /* Keep the ring on the stage and the card beside it */
    place(now) {
      const r = this.ring, v = this.v, R = ui.rem, [sx, sy] = v.toScreen(r.p.x, r.p.y - (r.p.tower ? 40 : 8)), m = 8.4 * R, up = 8.6 * R, down = (r.opts.some(o => o.a === 90) ? 9.5 : 8.4) * R, x = clamp(sx, m, v.w - m), y = clamp(sy, up, v.h - down); if (!now && r.x === x && r.y === y) return; r.x = x; r.y = y; r.el.style.transform = `translate(${x}px,${y}px)`; r.own = [x - 8 * R, y - up, 16 * R, up + down];
      if (r.info.hidden) r.box = null; else { const iw = r.info.offsetWidth, ih = r.info.offsetHeight, ix = x + m + iw + .4 * R < v.w ? x + m : Math.max(.4 * R, x - m - iw), iy = clamp(y - ih / 2, .6 * R, v.h - ih - .6 * R); r.box = [ix, iy, iw, ih]; r.info.style.transform = `translate(${ix}px,${iy}px)`; } this.aside();
    }
    reach(t) { return [{ x: t.x, y: t.y, r: t.r, col: BLUE }]; }
    buildOpts(p) { const b = this.b; return b.five.map((type, i) => { const T = LS.towers[type], s = b.statsOf(type, 1, 0); return { a: -90 + i * 360 / b.five.length, label: T.name, pic: ui.towerPic(type, 1, 0, 4.4), price: b.price(type), again: 'Tap again to build', info: () => ({ title: T.name, text: T.role, rows: rows(type, s) }), show: () => [{ x: p.x, y: p.y, r: s.range, col: BLUE }], act: () => b.build(p.i, type) }; }); }
    towerOpts(p, t) {
      const b = this.b, T = LS.towers[t.type], out = [], now = rows(t.type, t.s), versus = s => rows(t.type, s).map(([k, v, icon]) => { const o = now.find(q => q[0] === k); return o ? [k, o[1], icon, v] : [k, v, icon]; }), two = s => () => [{ x: t.x, y: t.y, r: t.r, col: BLUE }, { x: t.x, y: t.y, r: s.range, col: GREEN }];
      if (t.m) T.mastery[t.m - 1].skills.forEach((K, i) => {
        const n = t.kn[i], full = n >= 3; out.push({ a: i ? -38 : -142, cls: full ? 'done' : '', label: K.name + (full ? ', all ranks learned' : ', rank ' + (n + 1)), pic: [ui.icon(K.icon, 2.9), h('span.pips', [0, 1, 2].map(j => h('i' + (j < n ? '.on' : ''))))], price: full ? 0 : b.price(t.type, 'skill', i, t), tag: full ? 'Full' : null, keep: full, again: 'Tap again to learn', info: () => ({ title: K.name, sub: full ? 'All three ranks learned' : 'Rank ' + ROMAN[n + 1] + ' of III', text: K.desc(Math.min(2, n)) }), act: () => { if (!full) b.upgrade(p.i, i); } });
      });
      else if (t.lv < 3) { const s = b.statsOf(t.type, t.lv + 1, 0); out.push({ a: -90, label: 'Upgrade to level ' + (t.lv + 1), pic: ui.towerPic(t.type, t.lv + 1, 0, 4.4), badge: 1, price: b.price(t.type, 'up', t.lv), again: 'Tap again to upgrade', info: () => ({ title: 'Level ' + ROMAN[t.lv + 1], rows: versus(s) }), show: two(s), act: () => b.upgrade(p.i) }); }
      else T.mastery.forEach((M, i) => { const s = b.statsOf(t.type, 3, i + 1); out.push({ a: i ? -38 : -142, label: M.name, pic: ui.towerPic(t.type, 3, i + 1, 4.4), badge: 1, price: b.price(t.type, 'mastery', i + 1), again: 'Tap again to build', info: () => ({ title: M.name, text: M.desc, rows: rows(t.type, s) }), show: two(s), act: () => b.upgrade(p.i, i + 1) }); });
      for (const o of out) if (o.badge) o.pic = [o.pic, h('span.plus', ui.icon('up', 1.5))];
      const flag = T.flag && t.s.id !== 'souls'; if (flag) out.push({ a: 28, label: 'Move the rally flag', pic: ui.icon('flag', 2.7), tag: 'Rally', info: () => ({ title: 'Rally flag', text: (t.type === 'crypt' ? 'The dead' : 'Your soldiers') + ' gather around it. Plant it on any road inside the ring.' }), again: 'Tap again, then pick a spot', act: () => this.aimMode('rally', p.i) });
      out.push({ a: flag ? 152 : 90, cls: 'sell', label: 'Sell for ' + b.refund(t) + ' coins', pic: ui.icon('sell', 2.6), tag: '+' + b.refund(t), twice: true, again: ui.touch ? 'Tap again to sell' : 'Click again to sell', info: () => ({ title: 'Sell for ' + b.refund(t), text: b.wave ? 'You get back seven tenths of what it cost.' : 'Full price back until the first wave.' }), act: () => b.sell(p.i) }); return out;
    }

    /* ---- The info bar: whatever is selected ---- */
    inform() {
      const q = this.sel, who = q && (q.tower || q.foe || q.unit), b = this.b, key = who ? (q.tower ? 't' + q.tower.i + q.tower.lv + q.tower.m + q.tower.kn : q.foe ? 'f' + q.foe.id + q.foe.type : 'u' + q.unit.id + (q.unit.lv || 0)) : '';
      this.set('bar', key, () => {
        this.bar.hidden = !who; this.barHp = null; if (!who) return; const stat = (icon, v, label) => h('span.st', { title: label, 'aria-label': label + ': ' + v }, ui.icon(icon, 1.35), h('b', v)); let pic, name, sub, list, hp = true;
        if (q.tower) { const t = q.tower; pic = ui.towerPic(t.type, t.lv, t.m, 4.2); name = t.name; sub = t.m ? 'Mastery' : 'Level ' + ROMAN[t.lv]; list = rows(t.type, t.s).map(([l, v, icon]) => stat(icon, v.replace(' a second', '/s').replace(' paces', '').replace(' each', '').replace(' enemies', '').replace(' at once', ''), l)); hp = false; }
        else if (q.foe) { const f = q.foe, D = f.D; pic = ui.foePic(f.type, 4.2); name = b.title(f); sub = D.fly ? 'Flies' : D.boss ? 'Boss' : D.big ? 'Giant' : 'On foot'; list = [stat('sword', D.dmg ? pair(D.dmg) : D.bomb ? pair(D.bomb) : 'None', 'Damage'), D.armour > 0 && stat('shield', pct(D.armour), 'Armour'), D.ward > 0 && stat('ward', pct(D.ward), 'Magic armour'), stat('boot', pace(D.speed), 'Speed'), stat('heart', '\u2212' + (D.lives || 1), 'Lives it costs')]; }
        else { const u = q.unit; pic = u.hero ? ui.heroPic(u.id0, 4.2, { lv: u.lv }) : u.wall ? ui.icon('wall', 4.2) : ui.troopPic(u.art, 4.2); name = u.hero ? u.D.name : SOLDIER[u.art] || 'Soldier'; sub = u.hero ? 'Level ' + u.lv + ' \u00b7 ' + u.D.role : u.wall ? 'Closes the road' : u.kind === 'militia' ? 'Here for a short while' : 'Holds the road'; list = [!u.wall && stat('sword', pair(u.dmg), 'Damage'), u.armour > 0 && stat('shield', pct(u.armour), 'Armour'), u.range > 0 && stat('ring', num(u.range / 10), 'Range'), !u.wall && stat('clock', num(u.rate) + ' s', 'Seconds between hits')]; }
        this.bar.replaceChildren(h('span.shot', pic), h('div', h('p.nm', h('b', name), h('small', sub)), h('p.sts', hp && (this.barHp = h('span.st.life', ui.icon('heart', 1.35), h('i', h('i')), h('b'))), list))); this.aside();
      });
      if (this.barHp && who) { this.set('barhp', Math.max(1, Math.ceil(who.hp)) + ' / ' + Math.ceil(who.max), x => { this.barHp.lastChild.textContent = x; this.barHp.style.setProperty('--hp', clamp(who.hp / who.max, 0, 1)); }); } else this.was.barhp = null;
    }

    /* ---- Hero, spells, aiming ---- */
    pickHero() { LS.audio.start(); if (this.b.hero.dead) { sfx('no'); return; } const on = !this.heroSel; this.cancel(); this.close(); this.peek(null); this.heroSel = on; sfx('tap'); if (on) { this.sel = { unit: this.b.hero }; if (this.lesson < 0) this.say('Pick a spot on the road.', 5); } }
    cast() { const b = this.b, u = b.hero; LS.audio.start(); if (b.ability()) { this.used = true; return; } sfx('no'); if (!u.dead && u.ab <= 0 && !u.cast) this.say('Nobody is close enough for that.', 2.4); }
    aimMode(k, i) { LS.audio.start(); const b = this.b; if (this.mode && this.mode.k === k) { this.cancel(); return; } const p = b.powers[k]; if (p && p.cd > 0) { sfx('no'); return; } if (p && !aims(p)) { if (b.power(k)) { this.used = true; this.cancel(); } else { sfx('no'); this.say(LS.powers[k].none, 2.4); } return; } this.cancel(); this.close(); this.peek(null); this.heroSel = false; sfx('tap'); this.mode = { k, i }; this.root.classList.add('aiming'); this.app.canvas.style.cursor = 'crosshair'; if (p) this.powers[k].classList.add('on'); this.say(p ? LS.powers[k].ask : 'Pick a spot on the road inside the ring.', 0); }
    cancel() { if (!this.mode) return; const { k } = this.mode; if (k !== 'rally') this.powers[k].classList.remove('on'); this.mode = null; this.root.classList.remove('aiming'); this.app.canvas.style.cursor = ''; this.say(null); }
    fire(x, y) { const m = this.mode, b = this.b, ok = m.k === 'rally' ? b.rally(m.i, x, y) : b.power(m.k, x, y); if (ok) { this.used = true; this.cancel(); if (m.k === 'rally') sfx('tap'); } else { sfx('no'); m.at = null; this.say(m.k === 'rally' ? 'Too far. Stay inside the ring, on a road.' : 'Closer to the road, please.', 0); } }

    /* ---- Words ---- */
    /* Nothing chosen, nothing open */
    quiet() { this.cancel(); this.close(); this.peek(null); this.heroSel = false; this.sel = null; }
    /* A balloon over somebody's head. They wait for each other. */
    speak(who, text, delay = 0) { if (text) this.talks.push({ who, text, delay, sec: 1.5 + text.length * .05 }); }
    /* Nib always has something to say: one line after the other */
    nib() { const g = this.v.guest, N = LS.story.NIB, L = this.b.state === 'won' ? N.won : g.fear > .5 ? N.fear : N[g.id]; if (this.talks.some(q => q.who === g)) return; this.said = (this.said ?? Math.floor(Math.random() * 9)) + 1; g.hop = .45; this.speak(g, L[this.said % L.length]); }
    chat(dt) {
      const q = this.talks[0]; if (!q) return; const w = q.who, gone = w.dead || w.hidden || w.gone; if (q.delay > 0) { q.delay -= dt; return; } if (!q.el) { if (gone) { this.talks.shift(); return; } if (this.bannerT > 0 && this.banner.classList.contains('big')) return; q.el = h('div.balloon', { 'aria-live': 'polite' }, h('p', q.text)); this.root.append(q.el); q.w = q.el.offsetWidth; q.h = q.el.offsetHeight; for (let i = 0; i < Math.min(4, q.text.length / 7); i++) LS.audio.sfx('talk', i * .09, LS.voices[w.id0 || w.type] || (w === this.v.guest ? LS.voices.nib : 1)); if (w === this.v.guest) w.word = q.sec; }
      q.sec -= dt; if (q.sec <= 0 || gone) { q.el.classList.add('out'); const e = q.el; setTimeout(() => e.remove(), 200); this.talks.shift(); return; }
      const v = this.v, R = ui.rem, top = w.id0 || w.kind ? v.head(w) : w.y - (w.h || 80) * (w.scale || 1) - (w.fly && !w.low ? 56 : 0), [wx, wy] = v.spot(w), [x, y] = v.toScreen(wx, top - 12 + wy - w.y), [L, T] = this.free(clamp(x - q.w / 2, .8 * R, v.w - q.w - .8 * R), clamp(y - q.h - .7 * R, 6.2 * R, v.h - q.h - R), q.w, q.h); q.el.style.transform = `translate(${L}px,${T}px)`; q.el.style.setProperty('--t', clamp(x - L, 1.6 * R, q.w - 1.6 * R) + 'px');
    }
    /* The card of a new enemy moves over, and glides there if somebody can see it. Without numbers it goes back to its corner. */
    shove(x, y) {
      const K = this.card, was = this.at || [0, 0], at = this.at = x === undefined ? [0, 0] : [was[0] + x, was[1] + y]; K.style.setProperty('--bx', at[0] + 'px'); K.style.setProperty('--by', at[1] + 'px');
      if (x !== undefined && K.firstChild && K.classList.contains('show') && !K.classList.contains('waits') && !this.v.calm) K.firstChild.animate([{ transform: `translate(${-x}px,${-y}px)` }, { transform: 'none' }], { duration: 200, easing: 'ease-out' });
    }
    /* The nearest place where a speech bubble, or the card of a new enemy, covers nothing: left or right of what stands in its way, above or below it. If there is none, the one where it covers least. */
    free(x, y, w, h, card = false) {
      const r = this.ring, C = this.corner, W = this.hint.parentNode, R = ui.rem, G = .5 * R, on = this.root.classList, K = this.card.classList, all = [...C.tl.children].map(q => area(q, C.tl)).concat([C.tr, C.bl, C.br, this.bar, this.bossBar].map(q => area(q)), [area(this.hint, W)]);
      if (card || this.marks.classList.contains('show')) for (const q of this.calls) if (q.x !== undefined) all.push([q.x - 2.2 * R, q.y - 2.2 * R, 4.4 * R, 4.4 * R]);
      if (!card) { if (this.bannerT > 0) all.push(area(this.banner, W)); if (K.contains('show') && !K.contains('waits') && !on.contains('loud') && !on.contains('aiming')) all.push(area(this.card)); if (r) all.push(r.own); if (r && r.box) all.push(r.box); }
      const hard = all.filter(b => b[2] && b[3]).map(b => [b[0] - G, b[1] - G, b[2] + 2 * G, b[3] + 2 * G]), over = (a, b) => hard.reduce((s, q) => s + cut(q, [a, b, w, h]), 0); if (over(x, y) < 1) return [x, y];
      const X = [x], Y = [y]; for (const b of hard) { X.push(b[0] - w, b[0] + b[2]); Y.push(b[1] - h, b[1] + b[3]); } let best = [x, y], least = Infinity;
      for (const a of X) for (const b of Y) if (a >= G && b >= G && a + w <= this.v.w - G && b + h <= this.v.h - G) { const s = over(a, b), d = (s < 1 ? 0 : s * 1e3) + Math.hypot(a - x, b - y); if (d < least) { least = d; best = [a, b]; } } return best;
    }
    /* While somebody picks a spot, the way out is always there and always in the same place: that is why the hint stands above the banner. */
    say(text, sec = 4) { this.hint.hidden = !text; this.sayT = sec; if (text) this.hint.replaceChildren(h('span', text), this.mode ? h('button', { type: 'button', onclick: () => { sfx('tap'); this.cancel(); } }, 'Cancel') : ''); this.aside(); }
    shout(text, sub, cls = '') { this.root.classList.toggle('loud', cls === 'big'); this.banner.className = 'banner ' + cls + (text.length > 20 ? ' long' : ''); this.banner.replaceChildren(h('b', h('span', text)), sub ? h('p', sub) : ''); void this.banner.offsetWidth; this.banner.classList.add('show'); this.bannerT = cls === 'big' ? 2.8 : 1.5; this.aside(); }
    showFoe(type) { const D = LS.foes[type]; this.cardT = 8; S.d.seen[type] = true; S.write(); this.card.replaceChildren(h('button', { type: 'button', 'aria-label': 'Close', onclick: () => { sfx('page'); this.card.classList.remove('show'); this.cardT = 0; } }, h('span.shot', ui.foePic(type, 4.4)), h('span', h('small', 'New enemy!'), h('b', D.name), h('em', D.note)))); this.shove(); this.aside(); this.card.classList.add('show'); sfx('page'); }

    /* First level: say one thing at a time, and only when it matters */
    teach(dt) {
      if (this.lesson < 0 || this.mode) return; const b = this.b, built = b.stats.built, step = (n, text) => { this.lesson = n; this.lessonT = 0; if (text) this.say(text, 0); }; this.lessonT += dt; const L = this.lesson, tap = ui.touch ? 'Tap' : 'Click';
      if (L === 0) { if (this.sel && !this.hint.hidden) this.say(null); if (this.hint.hidden && !this.sel) this.say(tap + ' a glowing stone ring beside the road to build a tower.', 0); if (built) step(1, 'Swordsmen hold the road, archers shoot what they hold. Build one of each.'); }
      else if (L === 1) { if (b.wave) { this.say(null); step(3); } else if (built > 1 || b.coins < 70) step(2, 'Ready? ' + tap + ' the skull at the start of the road to call the first wave.'); }
      else if (L === 2) { if (b.wave) { this.say(null); step(3); } }
      else if (L === 3 && this.lessonT > 5) { this.pose0 = b.hero.home.join(); step(4, ui.touch ? 'Tap your hero, then a spot on the road to send them there.' : 'Click your hero, then a spot on the road. Or just right-click the spot.'); }
      else if (L === 4 && (b.hero.home.join() !== this.pose0 || this.lessonT > 14)) { this.say(null); step(5); }
      else if (L === 5 && b.wave >= 2 && this.lessonT > 6) { this.used = false; step(6, 'The buttons at the bottom are free: use them whenever they glow.'); }
      else if (L === 6 && (this.used || this.lessonT > 12)) { this.say(null); step(7); }
      else if (L === 7 && this.lessonT > 5 && b.plots.some(p => p.tower && p.tower.lv < 3 && b.price(p.tower.type, 'up', p.tower.lv) <= b.coins)) step(8, 'You can afford an upgrade. ' + tap + ' a tower.');
      else if (L === 8 && (b.plots.some(p => p.tower && p.tower.lv > 1) || this.lessonT > 12)) { this.say(null); this.lesson = -1; }
    }

    /* ---- News from the battle ---- */
    on(e) {
      const b = this.b;
      switch (e.t) {
        case 'wave': this.signals(); this.was.open = null; this.shout(e.last ? 'Final wave!' : 'Wave ' + e.n, e.bonus ? '+' + e.bonus + ' coins for calling early' : '', e.last ? 'big' : ''); break;
        case 'new': if (!S.d.seen[e.type] && !LS.foes[e.type].boss) this.queue.push(e.type); break;
        case 'boss': case 'phase': { const f = e.foe; this.boss = f; this.was.bosshp = this.was.bossname = null; S.d.seen[f.type] = true; S.write(); this.bossBar.hidden = false; this.bossBar.replaceChildren(h('span.shot', ui.foePic(f.type, 3.6)), h('div', h('b', b.title(f)), h('i.hpbar', h('i')))); requestAnimationFrame(() => this.bossBar.classList.add('show')); this.shout(b.title(f), e.t === 'phase' ? (f.D.last ? f.D.note : 'He is not finished yet!') : f.D.note, 'big'); break; }
        case 'phoenix': this.shout('Once more!', 'The phoenix feather burns, and you stand up again with five lives.', 'big'); break;
        case 'leak': this.lives.classList.remove('hurt'); void this.lives.offsetWidth; this.lives.classList.add('hurt'); break;
        case 'build': case 'upgrade': case 'sell': this.nameSpots(); if (this.ring && this.ring.p === (e.tower && b.plots[e.tower.i])) this.close(); break;
      }
    }

    /* ---- Buttons that sit on the map ---- */
    nameSpots() { for (const s of this.spots.children) s.setAttribute('aria-label', s.p.tower ? s.p.tower.name + ', ' + (s.p.tower.m ? 'mastery' : 'level ' + s.p.tower.lv) : 'Empty plot ' + (s.p.i + 1)); }
    seat() {
      const v = this.v, key = v.S.toFixed(4) + v.cam.x.toFixed(1) + v.cam.y.toFixed(1) + v.w + 'x' + v.h; if (this.was.seat === key || !this.corner.bl.offsetWidth) return; this.was.seat = key; for (const s of this.spots.children) { const [x, y] = v.toScreen(s.p.x, s.p.y); s.style.transform = `translate(${x}px,${y}px)`; }
      const R = ui.rem, pad = 2.5 * R, box = Object.values(this.corner).map(q => [q.offsetLeft - pad, q.offsetTop - pad, q.offsetLeft + q.offsetWidth + pad, q.offsetTop + q.offsetHeight + pad]), taken = [], plots = this.b.plots.map(p => v.toScreen(p.x, p.y));
      for (const q of this.calls) { // where the road comes into view; if a panel or a building spot is in the way, just above or below it, or further along
        const road = this.b.roads[q.r], start = v.entry(road, 2.7 * R), free = (x, y) => !box.some(z => x > z[0] && x < z[2] && y > z[1] && y < z[3]) && !taken.some(z => Math.hypot(z[0] - x, z[1] - y) < 5 * R) && !plots.some(z => Math.hypot(z[0] - x, z[1] - y) < 2.9 * R); let d = start, at = road.at(d), [x, y] = v.toScreen(at.x, at.y);
        if (!free(x, y)) { const z = box.find(w => x > w[0] && x < w[2] && y > w[1] && y < w[3]), up = z && (z[1] > v.h / 2 ? z[1] - 1 : z[3] + 1); if (z && Math.abs(up - y) < 5.5 * R && free(x, up)) y = up; else { for (d += 10; d < road.len * .6; d += 10) { at = road.at(d); [x, y] = v.toScreen(at.x, at.y); if (free(x, y)) break; } } }
        q.x = x; q.y = y; taken.push([x, y]); q.el.style.transform = `translate(${q.x}px,${q.y}px)`; q.el.style.setProperty('--a', Math.atan2(at.dy, at.dx).toFixed(2) + 'rad');
      }
      this.aside();
    }

    /* ---- Pointer ---- */
    bind() {
      const cv = this.app.canvas, on = (t, f, o) => { cv.addEventListener(t, f, o); this.off.push(() => cv.removeEventListener(t, f, o)); }, pos = e => this.app.pos(e);
      on('pointerdown', e => { LS.audio.start(); if (this.app.paused) return; this.v.hold(); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* already gone again */ } const [x, y] = pos(e); this.pointers.set(e.pointerId, { x, y, x0: x, y0: y, moved: false, btn: e.button === 0 && e.ctrlKey ? 2 : e.button, touch: e.pointerType !== 'mouse' }); if (this.pointers.size === 2) { const [a, c] = [...this.pointers.values()]; this.pinch = { d: Math.hypot(a.x - c.x, a.y - c.y), x: (a.x + c.x) / 2, y: (a.y + c.y) / 2 }; a.moved = c.moved = a.two = c.two = true; if (this.mode) this.mode.at = null; } else if (this.mode && e.button === 0) this.mode.at = this.v.toBoard(x, y); });
      on('pointermove', e => {
        const [x, y] = pos(e), p = this.pointers.get(e.pointerId); if (e.pointerType === 'mouse') { this.mouse = this.v.toBoard(x, y); const q = this.pick(...this.mouse); this.hover = q && q.plot && !q.plot.tower ? q.plot : null; cv.style.cursor = this.mode ? 'crosshair' : q ? 'var(--point)' : this.heroSel ? 'crosshair' : ''; }
        if (!p) return; const dx = x - p.x, dy = y - p.y; p.x = x; p.y = y; if (Math.hypot(x - p.x0, y - p.y0) > (p.touch ? 11 : 6)) p.moved = true;
        if (this.pointers.size === 2 && this.pinch) { const [a, c] = [...this.pointers.values()], d = Math.hypot(a.x - c.x, a.y - c.y), mx = (a.x + c.x) / 2, my = (a.y + c.y) / 2; this.v.zoom(d / Math.max(20, this.pinch.d), mx, my); this.v.pan(mx - this.pinch.x, my - this.pinch.y); this.pinch = { d, x: mx, y: my }; }
        else if (this.mode && p.btn === 0 && !p.two) this.mode.at = this.v.toBoard(x, y); else if (p.moved && this.v.cam.z > 1.02 && !this.mode) { this.v.pan(dx, dy); (p.way || (p.way = [])).push([e.timeStamp, x, y]); if (p.way.length > 8) p.way.shift(); }
      });
      const up = e => { const p = this.pointers.get(e.pointerId); if (!p) return; this.pointers.delete(e.pointerId); if (this.pointers.size < 2) this.pinch = null; if (e.type === 'pointercancel' || this.app.paused) return; const at = this.v.toBoard(p.x, p.y); if (p.btn === 2) { if (this.mode) { this.cancel(); return; } if (!p.moved && this.b.moveHero(...at)) { this.heroSel = false; this.close(); sfx('tap'); } return; } if (p.btn !== 0) return; if (this.mode) { if (this.mode.at && !p.two) this.fire(...at); return; } if (!p.moved) this.tap(...at, p.touch); else if (p.way) { const w = p.way.filter(q => e.timeStamp - q[0] < 90); if (w.length > 1) { const a = w[0], z = w[w.length - 1], t = Math.max(12, z[0] - a[0]) / 1000; this.v.fling((z[1] - a[1]) / t, (z[2] - a[2]) / t); } } };
      on('pointerup', up); on('pointercancel', up); on('pointerleave', () => { this.mouse = null; this.hover = null; }); on('contextmenu', e => e.preventDefault()); on('wheel', e => { e.preventDefault(); const [x, y] = pos(e); this.v.reach(Math.exp(-clamp(e.deltaY * (e.deltaMode ? 30 : 1), -400, 400) * .0014), x, y); }, { passive: false });
    }
    /* What is under this spot? The nearest of hero, plots, enemies and soldiers wins. */
    pick(x, y, touch) {
      const b = this.b, u = b.hero, pad = touch ? 9 / this.v.S : 0; let best = null, bd = 1; const near = (o, dx, dy, rx, ry, w = 1) => { const d = Math.hypot(dx / (rx + pad), dy / (ry + pad)) * w; if (d < bd) { bd = d; best = o; } };
      for (const p of b.plots) if (p.tower) near({ plot: p }, x - p.x, y - (p.y - 46), 44, 66, .8); else near({ plot: p }, x - p.x, y - (p.y - 8), 48, 32, .8); if (!u.dead) near({ unit: u }, x - u.x, y - (u.y - 26 - (u.fly ? LS.SKY : 0)), 21, 34, .8);
      for (const q of b.units) if (!q.hero && !q.dead) near({ unit: q }, x - q.x, y - (q.y - 20), 14, 24); for (const f of b.foes) if (!f.dead && !f.hidden) near({ foe: f }, x - f.x, y - (f.y - f.h * f.scale * .5 - (this.v.aloft(f) ? LS.SKY : 0)), f.big ? 38 : 17, f.h * f.scale * .5 + 6); return best;
    }
    /* A press on the board. A tower that is shut wants help first. */
    tap(x, y, touch) {
      const q = this.pick(x, y, touch), b = this.b; this.peek(null);
      if (this.heroSel) { if (q && q.unit && q.unit.hero) { this.heroSel = false; this.sel = null; this.say(null); return; } if (q && q.plot) { this.say(null); if (!b.tear(q.plot.i)) this.open(q.plot); return; } if (b.moveHero(x, y)) sfx('tap'); this.heroSel = false; this.sel = null; this.say(null); return; }
      if (q && q.plot) { if (b.tear(q.plot.i)) return; if (this.sel && this.sel.plot === q.plot) this.close(); else this.open(q.plot); return; } if (q && q.unit && q.unit.hero) { this.pickHero(); return; }
      if (q) { const same = this.sel && (this.sel.foe || this.sel.unit) === (q.foe || q.unit); this.close(); if (!same) { this.sel = q; sfx('tap'); } return; }
      if (this.ring || this.sel) { this.close(); sfx('page'); return; } const pet = this.v.poke(x, y); if (pet === 'nib') this.nib(); else if (pet) sfx(pet);
    }
    key(e) {
      const k = e.key.toLowerCase(), b = this.b; if (k === 'escape') { if (this.mode) this.cancel(); else if (this.ring || (this.sel && !this.heroSel)) this.close(); else if (this.heroSel) { this.heroSel = false; this.sel = null; this.say(null); } else this.app.pause(true); return true; }
      if (k === ' ' || k === 'p') { this.app.pause(true); return true; } const p = Object.keys(this.powers)[+k - 1]; if (p) this.aimMode(p); else if (k === 'h') this.pickHero(); else if (k === 'q') this.cast(); else if (k === 'n' || k === 'w') { if (b.wave < b.level.waves.length) this.callWave(); } else if (k === 'f') this.app.setSpeed(this.app.speed % 3 + 1); else return false; return true;
    }
    destroy() { this.close(); this.off.forEach(f => f()); this.root.remove(); this.app.canvas.style.cursor = ''; }
  }
  LS.Hud = Hud; Hud.SOLDIER = SOLDIER;
})();
