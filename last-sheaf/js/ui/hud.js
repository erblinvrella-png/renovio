/* Everything you touch during a battle: tags, tokens, the ring around a plot, aiming, dragging, keys. */
(function () {
  'use strict';
  const { clamp, gdist } = LS.util, ui = LS.ui, h = ui.h, S = LS.save, sfx = k => LS.audio.sfx(k);
  const num = v => String(v >= 10 ? Math.round(v) : Math.round(v * 10) / 10), pair = a => num(a[0]) + '\u2013' + num(a[1]), pct = v => Math.round(v * 100) + '%';

  /* A tower's numbers in a few rows */
  const rows = LS.ui.rows = (type, s) => {
    const r = [];
    if (type === 'sword') { r.push(['Health', num(s.hp) + ' each'], ['Damage', pair(s.dmg)]); if (s.armour) r.push(['Armour', pct(s.armour)]); r.push(['Back in', num(s.back) + ' s']); return r; }
    if (Array.isArray(s.dps)) r.push(['Damage', pair(s.dps) + ' a second']);
    else if (type === 'bee') { r.push(['Stings', num(s.dps) + ' a second'], ['Lasts', num(s.time) + ' s'], ['Slows by', pct(s.slow)]); }
    else { r.push(['Damage', pair(s.dmg) + (s.salvo ? ' \u00d7 ' + s.salvo : s.fan ? ' \u00d7 ' + s.fan : '')], ['Reload', num(s.rate) + ' s']); if (s.splash) r.push(['Blast', num(s.splash / 10) + ' paces']); if (s.chain) r.push(['Leaps', s.chain + ' enemies']); }
    r.push(['Range', num(s.range / 10) + ' paces']); return r;
  };

  class Hud {
    constructor(app) {
      this.app = app; this.b = app.battle; this.v = app.view; this.sel = null; this.mode = null; this.heroSel = false; this.hover = null; this.was = {}; this.queue = []; this.pointers = new Map(); this.mouse = null; this.ring = null; this.boss = null;
      const b = this.b, D = b.hero.D, tag = (icon, label, cls) => { const n = h('b', '0'), e = h('div.tag.' + cls, { role: 'status', 'aria-label': label }, h('div', ui.icon(icon, 1.8, { rim: 2 }), n)); e.n = n; return e; };
      this.lives = tag('sheaf', 'Sheaves left', 'lives'); this.coins = tag('coin', 'Coins', 'coins'); this.wave = tag('husk', 'Wave', 'wave');
      this.speed = h('button.token.small.speed', { type: 'button', 'aria-label': 'Speed', title: 'Speed (F)', onclick: () => { sfx('tap'); app.setSpeed(app.speed % 3 + 1); } }, h('b', app.speed + '\u00d7'));
      this.fit = ui.token('back', 'Show the whole map', () => { this.v.cam.z = 1; this.v.fit(); }, { cls: 'small.fit', size: 2.1 });
      this.heroB = h('button.hero', { type: 'button', 'aria-label': D.name + ': choose, then pick a spot on the road', title: D.name + (ui.touch ? '' : ' (H)'), onclick: () => this.pickHero() }, h('i.hp'), ui.heroPic(b.hero.id0, 4.7), h('i.cd'), h('b.lv', '1'));
      const power = (icon, label, key, fn, cls) => { const t = ui.token(icon, label, fn, { cls: 'power.' + cls, key: ui.touch ? null : key, size: 3.3, rim: 2, sound: null }); t.append(h('i.cd'), h('em')); return t; };
      this.ability = power(b.hero.id0, D.ability.name + ': ' + D.ability.desc, 'Q', () => this.cast(), 'ability'); this.militia = power('neighbours', 'Neighbours: call helpers onto the road for 20 s', '1', () => this.aimMode('militia'), 'militia'); this.thunder = power('thunder', 'Thunder: a storm cloud over any spot', '2', () => this.aimMode('thunder'), 'thunder');
      this.next = h('div.upnext'); this.go = h('button.go', { type: 'button', onclick: () => this.callWave() }, h('i.cd'), ui.icon('horn', 3.7), h('b')); this.goL = this.go.querySelector('b'); this.goBox = h('div.gobox', this.next, h('div.gowrap', this.go, this.bonus = h('span.bonus')));
      this.bossBar = h('div.boss', { hidden: true }); this.hint = h('div.hint', { role: 'status', hidden: true }); this.banner = h('div.banner', { 'aria-live': 'polite' }); this.card = h('div.newfoe'); this.spots = h('div.spots');
      b.plots.forEach(p => { const s = h('button.spot', { type: 'button', onclick: e => { if (e.detail === 0) this.open(p, true); } }); s.p = p; this.spots.append(s); });
      this.root = h('div.page.hud', this.spots, h('div.tl', this.lives, this.coins, this.wave), h('div.tr', this.fit, this.speed, ui.token('pause', 'Pause', () => app.pause(true), { cls: 'small', size: 2.1 })), this.bossBar, h('div.tc', this.banner), h('div.bl', this.heroB, h('div.powers', this.ability, this.militia, this.thunder)), h('div.br', this.goBox), this.card, this.hint);
      this.corner = { l: this.root.querySelector('.bl'), r: this.root.querySelector('.br') }; this.previewWave(); this.bind(); this.nameSpots(); this.lesson = b.n === 0 && !S.won(0) ? 0 : -1; this.lessonT = 0; this.tick(0);
    }

    /* ---- Each frame ---- */
    set(key, v, fn) { if (this.was[key] !== v) { this.was[key] = v; fn(v); } }
    tick(dt) {
      const b = this.b, u = b.hero, v = this.v;
      this.set('lives', b.lives, n => { this.lives.n.textContent = n; this.lives.classList.toggle('low', n < 7); }); this.set('coins', b.coins, n => { this.coins.n.textContent = n; if (this.ring) for (const o of this.ring.opts) this.afford(o); });
      this.set('wave', b.wave, n => { this.wave.n.textContent = n + ' / ' + b.level.waves.length; });
      const cd = (el, key, k, sec) => { this.set(key + 'cd', Math.ceil(k * 90) / 90, x => { el.style.setProperty('--cd', x); el.classList.toggle('ready', x <= 0); }); this.set(key + 't', sec > 0 ? Math.ceil(sec) : '', x => { el.lastChild.textContent = x; }); };
      cd(this.ability, 'ab', u.dead ? 1 : u.ab / u.abMax, u.dead ? 0 : u.ab); cd(this.militia, 'mi', b.powers.militia.cd / b.powers.militia.max, b.powers.militia.cd); cd(this.thunder, 'th', b.powers.thunder.cd / b.powers.thunder.max, b.powers.thunder.cd);
      this.set('hhp', Math.ceil(u.hp / u.max * 60) / 60, x => this.heroB.style.setProperty('--hp', x)); this.set('hlv', u.lv, x => { this.heroB.lastChild.textContent = x; }); this.set('hdead', u.dead ? Math.ceil(u.wait) : 0, x => { this.heroB.classList.toggle('dead', x > 0); this.heroB.querySelector('.cd').textContent = x > 0 ? x : ''; }); this.set('hsel', this.heroSel, x => this.heroB.classList.toggle('on', x));
      const left = b.wave < b.level.waves.length; this.set('goS', left ? b.wave === 0 ? 1 : 2 : 0, x => { this.goBox.hidden = !x; this.goL.textContent = x === 1 ? 'Begin' : 'Next wave'; this.go.setAttribute('aria-label', x === 1 ? 'Call the first wave' : 'Call the next wave now'); this.go.title = this.go.getAttribute('aria-label') + (ui.touch ? '' : ' (N)'); this.go.classList.toggle('first', x === 1); });
      if (left && b.timer !== null) { this.set('goT', Math.ceil(b.timer / b.waveSpan * 90) / 90, x => this.go.style.setProperty('--cd', x)); this.set('bonus', Math.round(b.timer * 1.2), x => { this.bonus.textContent = x > 0 ? '+' + x : ''; }); }
      this.set('zoom', v.cam.z > 1.04, x => this.fit.classList.toggle('show', x));
      if (this.boss) { const f = this.boss; this.set('bosshp', Math.ceil(Math.max(0, f.hp / f.max) * 200) / 200, x => this.bossBar.style.setProperty('--hp', x)); this.set('bossname', f.D.name, x => { this.bossBar.querySelector('b').textContent = x; }); if (f.dead) { this.boss = null; this.bossBar.classList.remove('show'); this.app.tune(); } }
      if (this.ring) this.place(); this.seat(); this.teach(dt);
      if (this.cardT > 0 && (this.cardT -= dt) <= 0) this.card.classList.remove('show'); if (!(this.cardT > -.4) && this.queue.length) this.showFoe(this.queue.shift()); else if (this.cardT <= 0 && this.cardT > -.4) this.cardT -= dt;
      if (this.bannerT > 0 && (this.bannerT -= dt) <= 0) this.banner.classList.remove('show'); if (this.sayT > 0 && !this.mode && (this.sayT -= dt) <= 0) this.say(null);
    }
    /* What the painter should show on the ground */
    view() {
      const b = this.b, o = { rings: [], sel: this.sel, hover: this.hover, heroSel: this.heroSel, nudge: this.lesson === 0 && !this.sel }; if (this.ring && this.ring.show) o.rings.push(...this.ring.show()); const m = this.mode;
      if (m) { const at = m.at || this.mouse; if (m.k === 'rally') { const t = b.plots[m.i].tower; o.rings.push({ x: t.x, y: t.y, r: t.r, col: '#ffe27a' }); } if (at) o.target = { at, r: m.k === 'thunder' ? 105 : 30, ok: this.valid(at) }; }
      if (b.wave < b.level.waves.length && (b.timer === null || b.timer < 7 || this.peek)) o.arrows = [...new Set(b.level.waves[b.wave].map(g => g.road))]; return o;
    }
    valid(at) { const m = this.mode, b = this.b; if (m.k === 'thunder') return true; if (m.k === 'militia') return b.closest(at[0], at[1]).dist < 70; const t = b.plots[m.i].tower; return gdist(t.x, t.y, at[0], at[1]) < t.r && b.closest(at[0], at[1]).dist < 60; }

    /* ---- Waves ---- */
    callWave() { const b = this.b; if (!b.startWave()) return; this.previewWave(); }
    previewWave() {
      const w = this.b.waveInfo(); this.next.replaceChildren(); if (!w) return; const m = new Map(); for (const g of w) m.set(g.type, (m.get(g.type) || 0) + g.n);
      const all = [...m].sort((a, b) => (LS.foes[b[0]].boss ? 1 : 0) - (LS.foes[a[0]].boss ? 1 : 0)); for (const [t, n] of all.slice(0, 5)) this.next.append(h('span' + (LS.foes[t].boss ? '.isboss' : ''), { title: LS.foes[t].name }, ui.foePic(t, LS.foes[t].boss ? 3.3 : 2.5), n > 1 && h('small', n), LS.foes[t].fly && ui.icon('wing', .95, { rim: 2 }))); if (all.length > 5) this.next.append(h('span.more', '+' + (all.length - 5)));
      this.go.onpointerenter = () => { this.peek = true; }; this.go.onpointerleave = () => { this.peek = false; };
    }

    /* ---- The ring ---- */
    afford(o) { const no = o.price > this.b.coins; o.el.classList.toggle('poor', no); }
    open(p, focus) {
      this.close(); this.heroSel = false; this.sel = { plot: p, tower: p.tower }; const t = p.tower, b = this.b, opts = t ? this.towerOpts(p, t) : this.buildOpts(p); sfx('open');
      const el = h('div.ring', { role: 'menu', 'aria-label': t ? t.name : 'Build a tower' }), info = h('div.info'); this.ring = { el, info, opts, p, armed: null, base: t ? () => this.about(t) : () => ({ title: 'Build here', text: 'Choose a tower. ' + (ui.touch ? 'Tap once to look, twice to build.' : 'Point at one to see what it does.') }), show: t ? () => this.reach(t) : null };
      opts.forEach((o, i) => { const a = o.a * Math.PI / 180; o.el = h('button.opt' + (o.cls ? '.' + o.cls : ''), { type: 'button', role: 'menuitem', 'aria-label': o.label + (o.price ? ', ' + o.price + ' coins' : ''), style: { '--x': Math.cos(a).toFixed(3), '--y': Math.sin(a).toFixed(3), '--i': i } }, h('span.disc', o.pic), o.price ? h('span.price', ui.icon('coin', .95, { rim: 0 }), String(o.price)) : o.tag && h('span.price', o.tag)); let touch = false;
        o.el.addEventListener('pointerdown', e => { touch = e.pointerType !== 'mouse'; }); o.el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') this.look(o); }); o.el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && this.ring && this.ring.armed !== o) this.look(null); }); o.el.addEventListener('focus', () => { if (o.el.matches(':focus-visible')) this.look(o); });
        o.el.addEventListener('click', () => { LS.audio.start(); const first = this.ring.armed !== o; if (first && (touch || o.twice)) { this.ring.armed = o; opts.forEach(q => q.el.classList.toggle('armed', q === o)); this.look(o, true); sfx('tap'); return; } this.act(o); }); el.append(o.el); if (o.price) this.afford(o); });
      this.root.append(el, info); this.look(null); this.place(true); requestAnimationFrame(() => el.classList.add('open')); setTimeout(() => { if (this.ring && this.ring.el === el) el.classList.add('ready'); }, 170); if (focus && opts[0]) opts[0].el.focus();
    }
    act(o) { if (o.price > this.b.coins) { sfx('no'); o.el.classList.remove('shake'); void o.el.offsetWidth; o.el.classList.add('shake'); this.look(o, true, 'You need ' + (o.price - this.b.coins) + ' more coins.'); return; } if (!o.keep) this.close(); o.act(); this.nameSpots(); }
    close() { if (this.ring) { this.corner.l.classList.remove('dim'); this.corner.r.classList.remove('dim'); const { el, info } = this.ring; el.classList.remove('open', 'ready'); info.remove(); setTimeout(() => el.remove(), 160); this.ring = null; } this.sel = null; }
    /* Fill the card beside the ring */
    look(o, armed, warn) {
      const r = this.ring; if (!r) return; const q = o ? o.info() : r.base(); r.show = o && o.show ? o.show : r.p.tower ? () => this.reach(r.p.tower) : null; r.info.replaceChildren(...[h('h3', q.title), q.sub && h('p.sub', q.sub), q.text && h('p', q.text), q.rows && h('dl', q.rows.map(([k, a, n]) => [h('dt', k), h('dd', a, n !== undefined && n !== a && [' ', h('i', '\u2192'), ' ', h('b', n)])])), warn ? h('p.warn', warn) : armed && h('p.again', o.again || 'Tap again to confirm')].filter(Boolean)); this.place();
    }
    /* Keep the ring on the stage and the card beside it */
    place(first) {
      const r = this.ring, v = this.v, R = ui.rem, [sx, sy] = v.toScreen(r.p.x, r.p.y - (r.p.tower ? 26 : 8)), rad = 5.5 * R, m = rad + 2.6 * R, x = clamp(sx, m, v.w - m), y = clamp(sy, m - .4 * R, v.h - m - .4 * R); if (!first && r.x === x && r.y === y && r.h === r.info.offsetHeight) return; r.x = x; r.y = y;
      r.el.style.transform = `translate(${x}px,${y}px)`; for (const q of [this.corner.l, this.corner.r]) { const left = q === this.corner.l, w = q.offsetWidth, hh = q.offsetHeight; q.classList.toggle('dim', y + m > v.h - hh - R && (left ? x - m < w + R : x + m > v.w - w - R)); } const iw = r.info.offsetWidth, ih = r.h = r.info.offsetHeight, right = x + m + iw + .4 * R < v.w; r.info.style.transform = `translate(${right ? x + m : x - m - iw}px,${clamp(y - ih / 2, .6 * R, v.h - ih - .6 * R)}px)`;
    }
    reach(t) { return [{ x: t.x, y: t.y, r: t.r, col: '#ffe27a' }]; }
    buildOpts(p) { const b = this.b; return LS.towerOrder.map((type, i) => { const T = LS.towers[type], s = LS.towerStats(type, 1, 0, 0, b.perks); return { a: -90 + i * 72, label: T.name, pic: ui.towerPic(type, 1, 0, 3.5), price: b.price(type), again: 'Tap again to build', info: () => ({ title: T.name, text: T.role, rows: rows(type, s) }), show: () => [{ x: p.x, y: p.y, r: s.range, col: '#fff3d8' }], act: () => b.build(p.i, type) }; }); }
    about(t) { const T = LS.towers[t.type], k = t.m && T.mastery[t.m - 1]; return { title: t.name, sub: t.m ? (t.knack ? k.knack.name + ' ' + 'I'.repeat(t.knack) : 'Mastery') : 'Level ' + t.lv, text: t.m ? (t.knack ? k.knack.desc(t.knack - 1) : k.desc) : null, rows: [...rows(t.type, t.s), ['Dealt so far', num(t.dealt)]] }; }
    towerOpts(p, t) {
      const b = this.b, T = LS.towers[t.type], out = [], now = rows(t.type, t.s), versus = s => { const n = rows(t.type, s); return n.map(([k, v]) => { const o = now.find(q => q[0] === k); return o ? [k, o[1], v] : [k, v]; }); }, two = s => () => [{ x: t.x, y: t.y, r: t.r, col: '#ffe27a' }, { x: t.x, y: t.y, r: s.range, col: '#a9e07a' }];
      if (t.m) { const K = T.mastery[t.m - 1].knack; if (t.knack < 3) out.push({ a: -90, label: K.name, pic: [ui.icon('star', 2.5, { rim: 0 }), h('span.pips', [0, 1, 2].map(i => h('i' + (i < t.knack ? '.on' : ''))))], price: b.price(t.type, 'knack', 0, t), again: 'Tap again to learn', info: () => ({ title: K.name, sub: 'Rank ' + (t.knack + 1) + ' of 3', text: K.desc(t.knack) }), act: () => b.upgrade(p.i) }); else out.push({ a: -90, cls: 'done', label: K.name + ' mastered', pic: ui.icon('check', 2.2, { rim: 0 }), tag: 'Mastered', keep: true, info: () => ({ title: K.name, sub: 'All three ranks', text: K.desc(2) }), act() {} }); }
      else if (t.lv < 3) { const s = LS.towerStats(t.type, t.lv + 1, 0, 0, b.perks); out.push({ a: -90, label: 'Upgrade to level ' + (t.lv + 1), pic: ui.icon('up', 2.6, { rim: 2 }), price: b.price(t.type, 'up', t.lv), again: 'Tap again to upgrade', info: () => ({ title: 'Upgrade', sub: 'Level ' + (t.lv + 1), rows: versus(s) }), show: two(s), act: () => b.upgrade(p.i) }); }
      else T.mastery.forEach((M, i) => { const s = LS.towerStats(t.type, 3, i + 1, 0, b.perks); out.push({ a: i ? -40 : -140, label: M.name, pic: ui.towerPic(t.type, 3, i + 1, 3.5), price: b.price(t.type, 'mastery', i + 1), again: 'Tap again to build', info: () => ({ title: M.name, sub: 'Mastery', text: M.desc, rows: rows(t.type, s) }), show: two(s), act: () => b.upgrade(p.i, i + 1) }); });
      if (t.type === 'sword') out.push({ a: 25, label: 'Move the flag', pic: ui.icon('flag', 2.3, { rim: 2 }), tag: 'Move', info: () => ({ title: 'Move the flag', text: 'Your three soldiers gather around it. Put it on any road inside the ring.' }), again: 'Tap again, then pick a spot', act: () => this.aimMode('rally', p.i) });
      out.push({ a: t.type === 'sword' ? 155 : 90, cls: 'sell', label: 'Sell for ' + b.refund(t) + ' coins', pic: ui.icon('sell', 2.3, { rim: 2 }), tag: '+' + b.refund(t), twice: true, again: ui.touch ? 'Tap again to sell' : 'Click again to sell', info: () => ({ title: 'Sell for ' + b.refund(t), text: b.wave ? 'You get back seven tenths of what it cost.' : 'Full price back until the first wave.' }), act: () => b.sell(p.i) }); return out;
    }

    /* ---- Hero, powers, aiming ---- */
    pickHero() { LS.audio.start(); if (this.b.hero.dead) { sfx('no'); return; } const on = !this.heroSel; this.cancel(); this.close(); this.heroSel = on; sfx('tap'); if (on) this.say('Now pick a spot on the road.', 6); }
    cast() { const b = this.b, u = b.hero; LS.audio.start(); if (b.ability()) { this.used = true; return; } sfx('no'); if (!u.dead && u.ab <= 0) this.say('Nobody is close enough for that.', 2.4); }
    aimMode(k, i) { LS.audio.start(); const b = this.b; if (this.mode && this.mode.k === k) { this.cancel(); return; } if (k !== 'rally' && b.powers[k].cd > 0) { sfx('no'); return; } this.cancel(); this.close(); this.heroSel = false; sfx('tap'); this.mode = { k, i }; this.root.classList.add('aiming'); if (k !== 'rally') this[k].classList.add('on'); this.say({ militia: 'Pick a spot on the road for your neighbours.', thunder: 'Pick a spot for the storm.', rally: 'Pick a spot on the road inside the ring.' }[k], 0, true); }
    cancel() { if (!this.mode) return; const { k } = this.mode; if (k !== 'rally') this[k].classList.remove('on'); this.mode = null; this.root.classList.remove('aiming'); this.say(null); }
    fire(x, y) { const m = this.mode, b = this.b; const ok = m.k === 'militia' ? b.callNeighbours(x, y) : m.k === 'thunder' ? b.thunder(x, y) : b.rally(m.i, x, y); if (ok) { this.used = true; this.cancel(); sfx(m.k === 'rally' ? 'tap' : 'wave'); } else { sfx('no'); m.at = null; this.say(m.k === 'rally' ? 'That is out of reach. Stay inside the ring, on a road.' : 'Closer to the road, please.', 0, true); } }

    /* ---- Words ---- */
    say(text, sec = 4, cancel) { this.hint.hidden = !text; this.sayT = sec; if (!text) return; this.hint.replaceChildren(h('span', text), cancel ? h('button', { type: 'button', onclick: () => { sfx('tap'); this.cancel(); } }, 'Cancel') : ''); }
    shout(text, sub, cls = '') { this.banner.className = 'banner ' + cls; this.banner.replaceChildren(h('b', text), sub ? h('span', sub.length > 75 ? sub.replace(/\. (?=[^.]+\.$)/, '.\n') : sub) : ''); void this.banner.offsetWidth; this.banner.classList.add('show'); this.bannerT = cls === 'big' ? 2.8 : 1.7; }
    showFoe(type) { const D = LS.foes[type]; this.cardT = 8; S.d.seen[type] = true; S.write(); this.card.replaceChildren(h('button', { type: 'button', 'aria-label': 'Close', onclick: () => { sfx('page'); this.card.classList.remove('show'); this.cardT = 0; } }, ui.foePic(type, 4.6), h('span', h('small', 'New enemy'), h('b', D.name), h('em', D.note)))); this.card.classList.add('show'); sfx('page'); }

    /* First level: say one thing at a time, and only when it matters */
    teach(dt) {
      if (this.lesson < 0) return; const b = this.b, built = b.stats.built, step = (n, text) => { this.lesson = n; this.lessonT = 0; if (text) this.say(text, 0); }; this.lessonT += dt; const L = this.lesson, tap = ui.touch ? 'Tap' : 'Click';
      if (L === 0) { if (this.sel && !this.hint.hidden) this.say(null); if (this.hint.hidden && !this.sel) this.say(tap + ' one of the glowing mounds to build a tower.', 0); if (built) step(1, 'Soldiers hold the road, archers shoot what they hold. Build one of each.'); }
      else if (L === 1) { if (b.wave) step(3); else if (built > 1 || b.coins < 70) step(2, 'When you are ready, blow the horn.'); }
      else if (L === 2) { this.go.classList.add('pulse'); if (b.wave) { this.go.classList.remove('pulse'); this.say(null); step(3); } }
      else if (L === 3 && this.lessonT > 5) { this.pose0 = b.hero.home.join(); step(4, ui.touch ? 'Tap your hero, then a spot on the road to send them there.' : 'Click your hero, then a spot on the road. Or just right-click the spot.'); }
      else if (L === 4 && (b.hero.home.join() !== this.pose0 || this.lessonT > 14)) { this.say(null); step(5); }
      else if (L === 5 && b.wave >= 2 && this.lessonT > 6) { this.used = false; step(6, 'The three round buttons beside your hero are free. Use them whenever they glow.'); }
      else if (L === 6 && (this.used || this.lessonT > 12)) { this.say(null); step(7); }
      else if (L === 7 && this.lessonT > 5 && b.plots.some(p => p.tower && p.tower.lv < 3 && b.price(p.tower.type, 'up', p.tower.lv) <= b.coins)) step(8, 'You can afford an upgrade. ' + tap + ' a tower.');
      else if (L === 8 && (b.plots.some(p => p.tower && p.tower.lv > 1) || this.lessonT > 12)) { this.say(null); this.lesson = -1; }
    }

    /* ---- News from the battle ---- */
    on(e) {
      const b = this.b;
      switch (e.t) {
        case 'wave': this.previewWave(); this.shout(e.last ? 'Last wave' : 'Wave ' + e.n, e.bonus ? '+' + e.bonus + ' coins for being early' : '', e.last ? 'big' : ''); break;
        case 'new': if (!S.d.seen[e.type] && !LS.foes[e.type].boss) this.queue.push(e.type); break;
        case 'boss': case 'phase': { const f = e.foe; this.boss = f; this.was.bosshp = this.was.bossname = null; S.d.seen[f.type] = true; S.write(); this.bossBar.hidden = false; this.bossBar.replaceChildren(ui.foePic(f.type, 3.4), h('div', h('b', f.D.name), h('i.bar', h('i')))); requestAnimationFrame(() => this.bossBar.classList.add('show')); this.shout(f.D.name, e.t === 'phase' ? 'He is not finished yet' : f.D.note, 'big'); break; }
        case 'leak': this.lives.classList.remove('hurt'); void this.lives.offsetWidth; this.lives.classList.add('hurt'); break;
        case 'build': case 'upgrade': case 'sell': this.nameSpots(); if (this.ring && this.ring.p === (e.tower && b.plots[e.tower.i])) this.close(); break;
      }
    }

    /* ---- Keyboard spots over the plots ---- */
    nameSpots() { for (const s of this.spots.children) s.setAttribute('aria-label', s.p.tower ? s.p.tower.name + ', ' + (s.p.tower.m ? 'mastery' : 'level ' + s.p.tower.lv) : 'Empty plot ' + (s.p.i + 1)); }
    seat() { const v = this.v, key = v.S.toFixed(4) + v.cam.x.toFixed(1) + v.cam.y.toFixed(1) + v.w; if (this.was.seat === key) return; this.was.seat = key; for (const s of this.spots.children) { const [x, y] = v.toScreen(s.p.x, s.p.y); s.style.transform = `translate(${x}px,${y}px)`; } }

    /* ---- Pointer ---- */
    bind() {
      const cv = this.app.canvas, on = (t, f, o) => { cv.addEventListener(t, f, o); this.off = this.off || []; this.off.push(() => cv.removeEventListener(t, f, o)); }, pos = e => this.app.pos(e);
      on('pointerdown', e => { LS.audio.start(); if (this.app.paused) return; cv.setPointerCapture(e.pointerId); const [x, y] = pos(e); this.pointers.set(e.pointerId, { x, y, x0: x, y0: y, moved: false, btn: e.button, touch: e.pointerType !== 'mouse' }); if (this.pointers.size === 2) { const [a, c] = [...this.pointers.values()]; this.pinch = { d: Math.hypot(a.x - c.x, a.y - c.y), x: (a.x + c.x) / 2, y: (a.y + c.y) / 2 }; a.moved = c.moved = true; if (this.mode) this.mode.at = null; } else if (this.mode && e.button === 0) this.mode.at = this.v.toBoard(x, y); });
      on('pointermove', e => {
        const [x, y] = pos(e), p = this.pointers.get(e.pointerId); if (e.pointerType === 'mouse') { this.mouse = this.v.toBoard(x, y); const q = this.pick(...this.mouse); this.hover = q && q.plot && !q.plot.tower ? q.plot : null; cv.style.cursor = this.mode ? 'crosshair' : q ? 'pointer' : this.heroSel ? 'crosshair' : 'default'; }
        if (!p) return; const dx = x - p.x, dy = y - p.y; p.x = x; p.y = y; if (Math.hypot(x - p.x0, y - p.y0) > (p.touch ? 11 : 6)) p.moved = true;
        if (this.pointers.size === 2 && this.pinch) { const [a, c] = [...this.pointers.values()], d = Math.hypot(a.x - c.x, a.y - c.y), mx = (a.x + c.x) / 2, my = (a.y + c.y) / 2; this.v.zoom(d / Math.max(20, this.pinch.d), mx, my); this.v.pan(mx - this.pinch.x, my - this.pinch.y); this.pinch = { d, x: mx, y: my }; }
        else if (this.mode && p.btn === 0) this.mode.at = this.v.toBoard(x, y); else if (p.moved && this.v.cam.z > 1.02) this.v.pan(dx, dy);
      });
      const up = e => { const p = this.pointers.get(e.pointerId); if (!p) return; this.pointers.delete(e.pointerId); if (this.pointers.size < 2) this.pinch = null; if (e.type === 'pointercancel' || this.app.paused) return; const at = this.v.toBoard(p.x, p.y); if (p.btn === 2) { if (this.mode) { this.cancel(); return; } if (!p.moved && this.b.moveHero(...at)) { this.heroSel = false; this.close(); sfx('tap'); } return; } if (p.btn !== 0) return; if (this.mode) { if (this.mode.at) this.fire(...at); return; } if (!p.moved) this.tap(...at, p.touch); };
      on('pointerup', up); on('pointercancel', up); on('pointerleave', () => { this.mouse = null; this.hover = null; }); on('contextmenu', e => e.preventDefault()); on('wheel', e => { e.preventDefault(); const [x, y] = pos(e); this.v.zoom(Math.exp(-e.deltaY * .0014), x, y); }, { passive: false });
    }
    /* What is under this spot? The nearest of hero, plots and soldiers wins. */
    pick(x, y, touch) {
      const b = this.b, u = b.hero, pad = touch ? 12 / this.v.S * .6 : 0; let best = null, bd = 1; const near = (o, dx, dy, rx, ry) => { const d = Math.hypot(dx / (rx + pad), dy / (ry + pad)); if (d < bd) { bd = d; best = o; } };
      for (const p of b.plots) if (p.tower) near({ plot: p }, x - p.x, y - (p.y - 34), 38, 54); else near({ plot: p }, x - p.x, y - (p.y - 6), 42, 27); if (!u.dead) near({ hero: true }, x - u.x, y - (u.y - 22), 21, 32); for (const q of b.units) if (q.tower && !q.dead) near({ plot: b.plots[q.tower.i] }, x - q.x, y - (q.y - 18), 15, 24); return best;
    }
    tap(x, y, touch) {
      const q = this.pick(x, y, touch); if (q && q.hero && !(this.heroSel && !touch)) { this.pickHero(); return; }
      if (q && q.plot) { if (this.sel && this.sel.plot === q.plot) this.close(); else { if (this.heroSel) this.say(null); this.open(q.plot); } return; }
      if (this.heroSel) { if (this.b.moveHero(x, y)) sfx('tap'); this.heroSel = false; this.say(null); return; } if (this.ring) { this.close(); sfx('page'); }
    }
    key(e) {
      const k = e.key.toLowerCase(), b = this.b; if (k === 'escape') { if (this.mode) this.cancel(); else if (this.ring) this.close(); else if (this.heroSel) { this.heroSel = false; this.say(null); } else this.app.pause(true); return true; }
      if (k === ' ' || k === 'p') { this.app.pause(true); return true; } if (k === '1') this.aimMode('militia'); else if (k === '2') this.aimMode('thunder'); else if (k === 'h') this.pickHero(); else if (k === 'q') this.cast(); else if (k === 'n') { if (b.wave < b.level.waves.length) this.callWave(); } else if (k === 'f') this.app.setSpeed(this.app.speed % 3 + 1); else return false; return true;
    }
    destroy() { this.close(); this.off.forEach(f => f()); this.root.remove(); }
  }
  LS.Hud = Hud;
})();
