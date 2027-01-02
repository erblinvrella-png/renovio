/* Every screen that is not a battle. Each function fills one page, or one wooden sheet laid over it. */
(function () {
  'use strict';
  const ui = LS.ui, h = ui.h, S = LS.save, sfx = k => LS.audio.sfx(k), P = LS.pages = {};
  const plural = (n, one, many = one + 's') => n + ' ' + (n === 1 ? one : many), pct = v => Math.round(v * 100) + '%';
  const later = fn => requestAnimationFrame(() => setTimeout(fn, 0));
  const fill = (e, ...kids) => e.replaceChildren(...kids.flat(9).filter(q => q !== null && q !== undefined && q !== false));
  const drop = side => ui.quit(side);

  /* The way into the hero hall; the red number says how much the chosen hero may still learn: skill points, and talents to choose */
  const crown = app => { const q = S.hero(S.d.hero), n = q.free + q.open; return ui.token('crown', 'Heroes' + (n > 0 ? ', ' + plural(n, 'thing') + ' to learn' : ''), () => P.heroes(app), { badge: n > 0 && n }); };

  /* The way to the king’s powers; the number shows up when the runes are enough for something */
  const ripe = () => { const n = S.runes(); return LS.powerOrder.some(id => S.powerPrice(id) <= n) ? n : 0; }, runes = app => { const n = ripe(); return ui.token('rune', 'Powers' + (n ? ', ' + plural(n, 'rune') + ' to spend' : ''), () => P.powers(app), { badge: n > 0 && n }); };

  /* The way into the book; the red number says how many stories have been earned but not heard */
  const library = app => { const n = LS.story.TALES.filter(T => T.after !== null && S.won(T.after) && !S.d.tales[T.id]).length; return ui.token('book', 'Book of enemies, towers and stories' + (n ? ', ' + plural(n, 'new story', 'new stories') : ''), () => P.book(app, n ? 'story' : undefined), { badge: n > 0 && n }); };

  /* Who fights: a wide button with a face on it */
  P.kit = { plural, later, fill, chip: el => { const H = LS.heroes[S.d.hero], q = S.hero(S.d.hero); fill(el, h('span.shot', ui.heroPic(S.d.hero, 3.4)), h('span', h('b', H.name), h('small', `Level ${q.lv}, ${H.role.toLowerCase()}`)), q.free + q.open > 0 && h('span.badge', q.free > 0 ? plural(q.free, 'point') : plural(q.open, 'talent')), h('em', 'Change')); },
    /* Everybody who comes in a battle, apart from the boss */
    foes: L => LS.foeOrder.filter(t => !LS.foes[t].boss && L.waves.some(w => w.some(g => g.type === t))),
    /* What goes along into a battle: the five towers and the three powers, two buttons side by side. foes: who comes; best: the five that do well there; might: how far down the road it is */
    pack: (app, foes, best, might) => {
      const box = h('div.kitrow'), draw = () => { const five = S.five(), three = S.three(), n = ripe(), at = box.contains(document.activeElement) ? [...box.children].indexOf(document.activeElement) : -1; fill(box,
        h('button.five', { type: 'button', 'aria-label': 'Your five towers: ' + five.map(k => LS.towers[k].name).join(', ') + '. Change', onclick: () => { sfx('tap'); P.towers(app, { foes, best, done: draw }); } }, h('small', 'Five towers'), h('em', 'Change'), h('span', five.map(k => ui.towerPic(k, 3, 0, 3.1)))),
        h('button.three', { type: 'button', 'aria-label': 'Your three powers: ' + three.map(k => LS.powers[k].name).join(', ') + '. Change' + (n ? '. ' + plural(n, 'rune') + ' to spend' : ''), onclick: () => { sfx('tap'); P.powers(app, { might, done: draw }); } }, h('small', 'Powers'), h('em', 'Change'), h('span', three.map(k => ui.icon(k, 2.5))), n > 0 && h('i.badge', n))); if (at >= 0) box.children[at].focus({ preventScroll: true }); }; draw(); return box;
    },
    /* What a won battle brought, in one line */
    runes: n => n > 0 && h('p.gain', ui.icon('rune', 1.6), h('b', '+' + n), n === 1 ? ' rune for the powers' : ' runes for the powers') };

  /* ---- Title ---- */
  P.title = app => {
    const name = h('h1', { 'aria-label': 'Goblins at the Gate' });
    const root = h('div.page.title', h('div.masthead', name, h('div.sign', ui.btn(S.total() ? 'Continue' : 'Play', () => app.story(null, () => app.go('map')), { cls: 'go.huge', icon: 'play', iconSize: 2.5 }))),
      h('nav.shelf', crown(app), library(app), ui.token('gear', 'Settings', () => P.settings(app)),
        h('claude-share', { hidden: true }, ui.token('share', 'Share', () => {})))); // only on claude.ai, which shows this tag and does the sharing
    root.seat = () => { const w = app.view.w / ui.rem, hh = app.view.h / ui.rem, size = Math.round(Math.min(38, w * .5, hh * (w < 74 ? .85 : .95)) * 10) / 10; // on a phone the button is big, so the name makes room and the heroes stay in sight
      if (root.size === size + '|' + ui.rem) return; root.size = size + '|' + ui.rem; root.style.setProperty('--slack', size * .083 + 'rem'); name.replaceChildren(ui.logo(size)); }; // the chains of the sign reach up to the iron plate, which ends a little above the lower edge of the picture
    return root;
  };

  /* ---- The kingdom ---- */
  P.map = app => {
    const next = S.next(), v = app.view, free = S.points(), low = app.at >= LS.upper, seats = [], place = (e, p) => { seats.push([e, p]); return e; }, go = n => () => { LS.audio.start(); sfx('tap'); app.at = n; app.go('map'); };
    const stops = LS.stops.map((p, i) => {
      if (i >= LS.upper !== low) return null;
      const open = S.open(i), n = S.stars(i), name = LS.maps[i].name;
      return place(h('button.stop' + (open ? '' : '.locked') + (n ? '.won' : '') + (i === next && open ? '.next' : ''), { type: 'button', 'aria-label': `Level ${i + 1}, ${name}` + (open ? n ? `, ${n} of 3 stars` : '' : ', locked'), onclick: () => { LS.audio.start(); if (!open) { sfx('no'); note(`Win level ${i} first.`); return; } sfx('tap'); app.at = i; P.level(app, i); } },
        h('span.shield', ui.icon(open ? n ? 'bannerBlue' : 'bannerRed' : 'bannerGrey', 4.8), open ? h('b', i + 1) : ui.icon('lock', 1.8)), n ? ui.stars(n, 3, 1.2) : null, h('span.name', name)), p);
    });
    /* The ways down: a gap behind the beacon, and a stair under the castle that nobody has ever seen the end of */
    const door = (at, cls, name, what, fn) => place(h('button.stop.door' + cls, { type: 'button', 'aria-label': name + '. ' + what, title: what, onclick: fn }, h('i.hit'), h('span.name', name)), LS.doors[at]);
    const doors = [low ? door('up', '.up', 'Back to the light', 'The map of the kingdom', go(LS.upper - 1)) : S.open(LS.upper) && door('down', '.down' + (S.won(LS.upper) ? '' : '.new'), 'The Way Down', 'Below the mountain', () => app.story(LS.upper - 1, go(Math.max(LS.upper, Math.min(next, LS.levels.length - 1))))), door(low ? 'stair2' : 'stair', '.deep' + (S.won(0) && !S.d.tales.stair ? '.new' : ''), 'The Endless Stair' + (S.d.deep.run ? ' \u00b7 floor ' + S.d.deep.run.floor : ''), S.d.deep.best ? 'Deepest so far: floor ' + S.d.deep.best : 'Nobody has ever found the end of it', () => { LS.audio.start(); if (!S.won(0) && !S.d.all) { sfx('no'); note('Win level 1 first. The stair can wait.'); return; } sfx('tap'); P.deep(app); })];
    const say = h('div.hint', { role: 'status', hidden: true }); let timer; const note = t => { say.hidden = false; say.replaceChildren(h('span', t)); clearTimeout(timer); timer = setTimeout(() => { say.hidden = true; }, 2200); };
    const root = h('div.page.map' + (low ? '.low' : ''), stops, doors, h('div.tl', low ? ui.token('back', 'Back up to the kingdom', go(LS.upper - 1), { size: 2.1 }) : ui.token('back', 'Back to the title', () => app.go('title'), { size: 2.1 }), h('h2.place', low ? 'Below the Mountain' : 'The Kingdom of Aldermark')),
      h('div.tr', h('button.purse', { type: 'button', title: 'Upgrades: spend your stars', 'aria-label': `Upgrades. ${S.total()} of ${S.max} stars` + (free > 0 ? `, ${free} to spend` : ''), onclick: () => { LS.audio.start(); sfx('tap'); P.perks(app); } }, ui.icon('star', 2.1), h('b', S.total() + ' / ' + S.max), free > 0 && h('em', plural(free, 'star') + ' to spend')), runes(app), crown(app), library(app), ui.token('gear', 'Settings', () => P.settings(app))), h('div.tc', say));
    root.seat = () => { for (const [e, p] of seats) { const [x, y] = v.toScreen(...p), q = e.querySelector('.name'), w = q.offsetWidth / 2 + 5; e.style.transform = `translate(${x}px,${y}px)`; if (e.matches('.up')) continue; q.style.marginLeft = LS.util.clamp(0, w - x, v.w - w - x) + 'px'; q.style.marginTop = Math.min(0, v.h - 4 - y - q.offsetTop + (parseFloat(q.style.marginTop) || 0) - q.offsetHeight) + 'px'; }
      // the name of the place makes way for the flags and for the stars
      const T = root.querySelector('.place'), tl = T.parentNode, tr = root.querySelector('.tr'), R = LS.ui.rem, a = tl.offsetLeft + T.offsetLeft, b = tl.offsetTop + T.offsetTop, c = a + T.offsetWidth, d = b + T.offsetHeight, hits = (x, y, w, h) => x < c + 4 && x + w > a - 4 && y < d + 2 && y + h > b - 2;
      T.style.visibility = c > tr.offsetLeft - R || seats.some(([e, p]) => { const [x, y] = v.toScreen(...p), q = e.querySelector('.name'), s = e.querySelector('.shield'); return hits(x + q.offsetLeft - (e.matches('.up') ? 0 : q.offsetWidth / 2), y + q.offsetTop, q.offsetWidth, q.offsetHeight) || (s && hits(x + s.offsetLeft, y + s.offsetTop, s.offsetWidth, s.offsetHeight)); }) ? 'hidden' : ''; }; return root; // no name sticks out of the picture
  };

  /* ---- One level ---- */
  P.level = (app, i) => {
    const L = LS.levels[i], M = LS.maps[i], D = LS.foes[L.boss], types = P.kit.foes(L), pic = h('div.view'), hero = h('button.herochip', { type: 'button', onclick: () => { sfx('tap'); P.heroes(app, chip); } }), what = h('p.small'), seg = h('div.seg', { role: 'radiogroup', 'aria-label': 'Difficulty' });
    const chip = () => P.kit.chip(hero);
    const pick = to => { seg.replaceChildren(...LS.difficulty.map((q, k) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(k === S.d.diff), onclick: () => { sfx('tap'); S.d.diff = k; S.write(); pick(k); } }, h('b', q.name), S.stars(i, k) ? ui.stars(S.stars(i, k), 3, .78) : null))); what.textContent = LS.difficulty[S.d.diff].desc; if (to !== undefined) seg.children[to].focus({ preventScroll: true }); }; chip(); pick();
    const sheet = ui.sheet('level', `${i + 1}. ${M.name}`, [
      h('div.half', pic, h('p.lead', L.text), h('div.who', h('small', plural(L.waves.length, 'wave') + ' of'), types.map(t => h('span.cell', { title: S.d.seen[t] || S.d.all ? LS.foes[t].name : 'Not met yet' }, ui.foePic(t, 2.5, S.d.seen[t] || S.d.all ? {} : { flat: '#0c0910' }))))),
      h('div.half', h('div.bossrow', h('span.shot', ui.foePic(L.boss, 4.4)), h('div', h('small', D.last ? 'The last boss' : D.lord ? 'Boss' : 'Mini boss'), h('b', D.name), h('span', D.note))), h('div', seg, what), hero, P.kit.pack(app, [...types, L.boss], L.five || LS.fiveFor(L.waves.flat().map(g => [g.type, g.n])), i), ui.btn('To battle!', () => { sheet.close(); app.go('battle', i); }, { cls: 'go.wide', icon: 'sword', iconSize: 2 }))]);
    later(() => { if (pic.isConnected) pic.append(ui.mapPic(i, 27)); }); // painting a whole field takes a moment: the sheet opens first
  };

  const pace = v => v < 28 ? 'Slow' : v < 48 ? 'Steady' : v < 70 ? 'Fast' : 'Very fast';

  /* ---- The book: everyone who comes, and everything you can build ---- */
  P.book = (app, open = 'foes', at) => {
    const known = t => S.d.all || S.d.seen[t], tabs = h('div.seg.tabs', { role: 'tablist' }), grid = h('div.heads'), side = h('div.who-is'), from = app.name, T_ = LS.story.TALES, told = T => S.d.all || T.after === null || S.won(T.after); let tab = open;
    const facts = list => h('dl', list.filter(Boolean).map(([icon, k, v]) => [h('dt', ui.icon(icon, 1.25), k), h('dd', v)])), mark = id => { for (const c of grid.children) c.setAttribute('aria-selected', String(c.dataset.id === id)); drop(side); };
    const foe = t => {
      mark(t); const D = LS.foes[t]; if (!known(t)) { side.replaceChildren(h('div.stand', ui.foePic(t, 11, { flat: '#0c0910' })), h('div.facts', h('h3', 'Not met yet'), h('p.bio', 'You will find out further up the road.'))); return; }
      side.replaceChildren(h('div.stand', ui.puppet(LS.foeArt[t], 14, { key: t, h: 17.5, fly: D.fly, sound: 'claw' })), h('div.facts', h('h3', D.name), h('p.sub', D.boss ? D.last ? 'The last boss' : D.lord ? 'Boss' : 'Mini boss' : D.fly ? 'Flies' : D.big ? 'Giant' : 'On foot'), h('p.bio', D.note), facts([['heart', 'Health', D.hp], ['sword', 'Damage', D.dmg ? D.dmg.join('\u2013') : D.bomb ? D.bomb.join('\u2013') + ' a bomb' : 'None'], ['boot', 'Speed', pace(D.speed)], D.armour && ['shield', 'Armour', 'Stops ' + pct(D.armour) + ' of arrows and blades'], D.ward && ['ward', 'Magic armour', 'Stops ' + pct(D.ward) + ' of magic'], ['skull', 'Costs', plural(D.lives || 1, 'life', 'lives') + ' if it gets through'], D.gold && ['coin', 'Pays', plural(D.gold, 'coin')]])));
    };
    const tower = id => {
      mark(id); const [type, lv, m] = id.split('|'), T = LS.towers[type], M = +m ? T.mastery[m - 1] : null, s = LS.towerStats(type, +lv, +m, [0, 0], S.d.perks);
      side.replaceChildren(h('div.stand', ui.towerPic(type, +lv, +m, 13)), h('div.facts', h('h3', M ? M.name : T.name), h('p.sub', M ? T.name + ', mastery' : 'Level ' + lv), h('p.bio', M ? M.desc : T.role + ' ' + T.best), facts([...ui.rows(type, s).map(([k, v, icon]) => [icon, k, v]), ['coin', 'Costs', plural(M ? M.cost : T.lv[lv - 1].cost, 'coin')]]), M && M.skills.map(K => h('div.trait', ui.icon(K.icon, 2.9), h('div', h('b', K.name), h('small', 'three ranks'), h('p', K.desc(0)))))));
    };
    const tale = T => {
      mark(T.id); const on = told(T), when = T.after === null ? 'Before the first battle' : 'After level ' + (T.after + 1);
      side.replaceChildren(h('div.stand' + (on ? '' : '.shut'), on ? P.tale.cover(T, 32, 20) : ui.icon('lock', 5)), h('div.facts', h('h3', on ? T.title : 'Not told yet'), h('p.sub', when), h('p.bio', on ? T.about : `Win level ${T.after + 1}, ${LS.maps[T.after].name}, and you will hear it.`), on && ui.btn('Watch', () => app.go('tale', { id: T.id, then: () => app.go(from, null, () => P.book(app, 'story', T.id)) }), { cls: 'go', icon: 'play', iconSize: 1.8 })));
    };
    const tabsOf = [['foes', 'Enemies'], ['towers', 'Towers'], ['story', 'Story']];
    const draw = () => {
      side.className = 'who-is' + (tab === 'story' ? ' telling' : ''); tabs.replaceChildren(...tabsOf.map(([k, label]) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(tab === k), onclick: () => { if (tab === k) return; sfx('page'); tab = k; draw(); tabs.children[tabsOf.findIndex(q => q[0] === k)].focus({ preventScroll: true }); } }, h('b', label)))); grid.className = 'heads ' + { foes: 'small', towers: 'towers', story: 'tales' }[tab]; grid.scrollTop = 0;
      if (tab === 'foes') { grid.replaceChildren(...LS.foeOrder.map(t => h('button.head' + (known(t) ? '' : '.locked'), { type: 'button', 'data-id': t, 'aria-label': known(t) ? LS.foes[t].name : 'Not met yet', onclick: () => { sfx('tap'); foe(t); } }, h('span.shot', ui.foePic(t, 3.7, known(t) ? {} : { flat: '#0c0910' }))))); foe(LS.foeOrder.find(known) || LS.foeOrder[0]); }
      else if (tab === 'story') { grid.replaceChildren(...T_.map(T => { const on = told(T); return h('button.head' + (on ? '' : '.locked'), { type: 'button', 'data-id': T.id, 'aria-label': on ? T.title : 'Not told yet', onclick: () => { sfx('tap'); tale(T); } }, h('span.shot', on ? P.tale.cover(T, 9.4, 5.3) : ui.icon('lock', 2)), on && !S.d.tales[T.id] && h('em', 'New'), h('span', on ? T.title : '?')); })); tale(T_.find(T => T.id === at) || T_.find(T => told(T) && !S.d.tales[T.id]) || T_[0]); }
      else { grid.replaceChildren(...LS.towerOrder.flatMap(type => [[1, 0], [2, 0], [3, 0], [3, 1], [3, 2]].map(([lv, m]) => h('button.head', { type: 'button', 'data-id': [type, lv, m].join('|'), 'aria-label': m ? LS.towers[type].mastery[m - 1].name : LS.towers[type].name + ', level ' + lv, onclick: () => { sfx('tap'); tower([type, lv, m].join('|')); } }, h('span.shot', ui.towerPic(type, lv, m, 4.6)))))); tower('archer|1|0'); }
    }; ui.sheet('book', 'The Book', [tabs, grid, side]); draw();
  };

  /* ---- Settings, also shown while paused ---- */
  const slider = (label, key, icon) => { const i = h('input', { type: 'range', min: 0, max: 100, value: Math.round(S.d[key] * 100), 'aria-label': label, oninput: () => { S.d[key] = i.value / 100; i.style.setProperty('--v', i.value + '%'); LS.audio.start(); LS.audio.volume(); }, onchange: () => { S.write(); sfx('coin'); } }); i.style.setProperty('--v', i.value + '%'); return ui.slider(h('div.slide', ui.icon(icon, 1.9), h('span', label), i), i, () => LS.app.rot); };
  const toggle = (label, note, get, set) => { const b = h('button.toggle', { type: 'button', role: 'switch', 'aria-checked': String(!!get()), onclick: () => { LS.audio.start(); sfx('tap'); set(!get()); later(() => b.setAttribute('aria-checked', String(!!get()))); } }, h('i'), h('span', h('b', label), note && h('small', note))); return b; };
  P.settings = app => {
    const wipe = h('div.wipe'), ask = () => wipe.replaceChildren(ui.btn('Start over', () => { wipe.replaceChildren(h('p', 'This erases every star, rune, hero and upgrade in this browser.'), h('div.row', ui.btn('Yes, erase it all', () => { S.reset(); sheet.close(); app.at = 0; app.go('title'); }, { cls: 'red' }), ui.btn('Keep it', ask, { cls: 'plain' }))); }, { cls: 'plain' })); ask();
    const full = document.fullscreenEnabled && toggle('Full screen', null, () => app.full, on => { app.full = on; try { const q = on ? document.documentElement.requestFullscreen() : document.exitFullscreen(); if (q && q.catch) q.catch(() => { app.full = false; }); } catch (e) { app.full = false; /* not allowed here */ } });
    const sheet = ui.sheet('settings', 'Settings', [slider('Music', 'music', 'music'), slider('Sound', 'sound', 'sound'), full, toggle('Open every level and hero', 'For looking around. Your own progress stays as it is.', () => S.d.all, on => { S.d.all = on; S.sane(); if (!S.open(app.at)) app.at = S.next(); S.write(); }), wipe, h('p.credit', 'Lettering: Piedra by Sudtipos and Alegreya Sans by Huerta Tipogr\u00e1fica, both under the SIL Open Font License. Everything else was drawn, written and composed for this game.')], { onclose: () => app.refresh() });
  };
  P.pause = app => {
    const b = app.battle, F = b.floor, go = fn => () => { sheet.close(); fn(); }, sheet = ui.sheet('pause', F ? 'Floor ' + F.n : 'Paused', [ui.btn('Resume', () => sheet.close(), { cls: 'go.wide', icon: 'play', iconSize: 1.8 }), F && P.omen(F), F && P.bag(b.run.relics), slider('Music', 'music', 'music'), slider('Sound', 'sound', 'sound'), h('div.row', ui.btn('Restart', go(() => app.again()), { cls: 'plain' }), ui.btn('Quit', go(() => app.go('map')), { cls: 'plain' })), F && h('p.small', 'The floor starts again then. Lives you have lost stay lost.'), !ui.touch && h('p.keys', [['Space', 'pause'], ['N', 'next wave'], ['F', 'speed'], ['H', 'hero'], ['Q', 'ability'], ...Object.keys(b.powers).map((id, i) => [i + 1, LS.powers[id].name.toLowerCase()]), ['Right click', 'send hero']].map(([k, t]) => h('span', h('kbd', k), ' ' + t)))], { onclose: () => app.pause(false) });
  };

  /* ---- After the last wave ---- */
  /* What the hero took home: the bar fills up to where it stands now */
  const grown = (app, L) => {
    if (!L) return null; const { id, from, to } = L, up = to.lv - from.lv, dressed = LS.heroLook(id, from.lv) !== LS.heroLook(id, to.lv);
    return h('div.grown' + (up ? '.up' : ''), h('span.shot', ui.heroPic(id, 4.4)), h('b.lv', to.lv), h('div', h('b', up ? `${LS.heroes[id].name.replace('Brother ', '').split(' ')[0]} is level ${to.lv} now!` : LS.heroes[id].name), h('i.xpbar', { style: { '--a': up ? 0 : LS.heroPart(from.xp).toFixed(3), '--v': LS.heroPart(to.xp).toFixed(3) } }, h('i')), h('span', `+${Math.max(0, to.xp - from.xp).toLocaleString('en')} experience` + (dressed ? ', and new armour' : ''))), to.free + to.open > 0 && ui.btn('Train', () => P.heroes(app), { cls: 'plain' }));
  };
  P.kit.grown = grown;
  P.result = (app, won, info) => {
    const b = app.battle, i = b.n, last = i === LS.levels.length - 1, hard = LS.difficulty.indexOf(b.diff), other = k => ui.btn('On ' + LS.difficulty[k].name, () => { S.d.diff = k; S.write(); app.go('battle', i); }, { cls: 'plain' }); // one step up after three stars, one step down after a defeat
    if (won) {
      const n = b.stars(), row = h('div.bigstars', { role: 'img', 'aria-label': n + ' of 3 stars' }, [0, 1, 2].map(k => h('span', { style: { '--i': k } }, ui.icon('starout', k === 1 ? 6 : 4.8), k < n && ui.icon('star', k === 1 ? 6 : 4.8)))), come = info.joined;
      for (let k = 0; k < n; k++) setTimeout(() => { if (app.battle === b) sfx('star'); }, 500 + k * 380); if (info.learned && info.learned.to.lv > info.learned.from.lv) setTimeout(() => { if (app.battle === b) sfx('level'); }, 700 + n * 380);
      ui.sheet('result.won' + (come.length ? '.two' : ''), 'Victory!', [h('div.col', row, h('p.lead', `${plural(b.lives, 'life', 'lives')} left, ${plural(b.stats.kills, 'enemy', 'enemies')} beaten.` + (n < 3 ? ` Keep ${n === 1 ? LS.starAt[0] : LS.starAt[1]} or more lives for ${n === 1 ? 'two' : 'three'} stars.` : ' Not bad at all.')), info.gain > 0 && h('p.gain', ui.icon('star', 1.5), h('b', '+' + info.gain), ' to spend on upgrades'), P.kit.runes(info.runes), grown(app, info.learned)),
        h('div.col', come.map(id => h('div.newhero', h('span.shot', ui.heroPic(id, 4.8)), h('div', h('small', 'New hero'), h('b', LS.heroes[id].name), h('span', LS.heroes[id].bio)))),
          last ? ui.btn(info.first ? 'See what happened' : 'To the map', () => app.story(i, () => app.go(info.first ? 'ending' : 'map')), { cls: 'go.wide' }) : ui.btn('Next level', () => app.story(i, () => { app.at = i + 1; app.go('map', null, () => P.level(app, i + 1)); }), { cls: 'go.wide', icon: 'sword', iconSize: 2 }), h('div.row', ui.btn('Map', () => app.story(i, () => app.go('map')), { cls: 'plain' }), n === 3 && LS.difficulty[hard + 1] ? other(hard + 1) : ui.btn('Play again', () => app.go('battle', i), { cls: 'plain' })))], { stay: true });
    } else ui.sheet('result.lost', 'Defeat', [h('div.col', h('div.foerow', h('span.shot', ui.foePic(info.worst || 'goblin', 5.4))), h('p.lead', `You held out ${plural(Math.max(0, b.wave - 1), 'wave')} of ${b.level.waves.length}.`), grown(app, info.learned)), h('div.col', h('p.tip-text', info.tip), h('div.again', ui.btn('Try again', () => app.go('battle', i), { cls: 'go', icon: 'sword', iconSize: 2 }), hard > 0 && other(hard - 1)), h('div.row', ui.btn('Towers', () => P.towers(app, { foes: [...P.kit.foes(b.level), b.level.boss], best: b.level.five }), { cls: 'plain' }), S.points() > 0 ? ui.btn('Upgrades', () => P.perks(app), { cls: 'plain' }) : ui.btn('Heroes', () => P.heroes(app), { cls: 'plain' }), ui.btn('Map', () => app.go('map'), { cls: 'plain' })))], { stay: true });
  };
  /* The pictures of the towers did not come */
  P.offline = () => { const sheet = ui.sheet('settings', 'No connection', [h('p.lead', 'The towers could not be loaded. Check your connection and try again.'), ui.btn('All right', () => sheet.close(), { cls: 'go.wide' })]); };

  /* One useful sentence about what went wrong */
  const TIPS = {
    goblin: 'They came through in numbers. Gunpowder and swordsmen side by side are good against crowds.', wolf: 'Wolves are fast. Swordsmen in front of your towers buy the time you need.', kobold: 'Kobolds dig past your soldiers. Keep a strong tower near the castle for when they come up.',
    doorgob: 'A door stops arrows and blades. Magic goes straight through it.', kite: 'Shoot kite goblins down early, so that somebody is still there to meet them on the ground.', slime: 'Slimes split when they die, unless they are burning. Dragon Furnaces and Fire Mortars are made for them.', mimic: 'Put swordsmen in a mimic\u2019s way. Once it opens its lid, everything hurts it.',
    troll: 'Trolls heal all the time, unless they burn or are poisoned. One Dragon Furnace or one Thornwood on the road is enough.', ghoul: 'Ghouls eat fallen soldiers. A few strong soldiers are better than many weak ones.', skeleton: 'Skeletons get up again unless magic or a blast finishes them.', necro: 'As long as a necromancer walks freely, he calls more skeletons. A soldier at his throat stops him.',
    spider: 'Spiders are quick. A Frost Spire slows them down, and swordsmen hold them there.', brood: 'A brood mother drops her young all the way along the road. Gunpowder and dragon fire clear them away.', sporeling: 'Sporelings put your soldiers to sleep when they burst. Shoot them before they get there.', moth: 'The dust of a lantern moth slows towers down. Archers spread along the road bring it down in time.', gargoyle: 'Gargoyles turn to stone twice and nothing hurts them then. Towers further down the road get them afterwards.'
  };
  Object.assign(TIPS, { nipper: TIPS.goblin, slimelet: TIPS.slime, bonearcher: TIPS.skeleton, spiderling: TIPS.brood });
  P.advice = (app, leaks) => {
    const b = app.battle, [t] = Object.entries(leaks).sort((a, b) => b[1] - a[1])[0] || [], D = t && LS.foes[t], free = S.points(), more = free > 0 ? ` You also have ${plural(free, 'star')} to spend on upgrades.` : ''; let s = 'Two strong towers usually hold better than four small ones.';
    if (b.time > 45 && b.stats.cast < b.time / 60) s = 'Your three powers and your hero\u2019s own button are free. Press them every time they glow.'; // what helps most comes first
    else if (b.coins >= 250) s = `You still had ${b.coins} coins. A tower pays off in every wave that comes after it, so build early.`;
    else if (D) {
      if (D.boss) s = D.note.length > 20 ? `${D.name}. ${D.note}` : s; else if (TIPS[t]) s = TIPS[t]; else if (D.fly) s = ['archer', 'griffin', 'magic', 'ballista', 'frost', 'flame'].some(k => b.five.includes(k)) ? 'Most of what got through was flying. Soldiers, cannons, hammers and roots cannot reach the sky. Archers and griffins are the best up there.' : 'Most of what got through was flying, and none of your five towers reaches the sky. Take archers or griffins along.'; else if (D.armour >= .4) s = `${D.name}s wear heavy armour. Magic ignores it, and the bolts of a Ballista go straight through it.`; else if (D.ward >= .4) s = `${D.name}s shrug off magic. Arrows, bolts and blasts work better.`; else s = `${D.name}: ${D.note}`;
    } return { tip: s + more, worst: t };
  };

  /* ---- Morning ---- */
  P.ending = app => { const map = then => () => { app.at = 0; app.go('map', null, then); }; return h('div.page.ending', h('div.verse', h('h1', 'The gate still stands'), h('p', 'The mountain is quiet, every hearth in the north is burning, and the gate has a keeper who asks for your name even if you are his mother.'), h('p', 'Only under the castle, very late at night, somebody is still digging.')), h('div.row', ui.btn('Back to the kingdom', map(), { cls: 'go', icon: 'flag', iconSize: 2 }), ui.btn('Go and look', map(() => P.deep(app)), { cls: 'plain', icon: 'stair', iconSize: 2 }))); };
})();
