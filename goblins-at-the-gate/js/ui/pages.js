/* Every screen that is not a battle. Each function fills one page, or one wooden sheet laid over it. */
(function () {
  'use strict';
  const ui = LS.ui, h = ui.h, S = LS.save, sfx = k => LS.audio.sfx(k), P = LS.pages = {};
  const plural = (n, one, many = one + 's') => n + ' ' + (n === 1 ? one : many), pct = v => Math.round(v * 100) + '%';
  const later = fn => requestAnimationFrame(() => setTimeout(fn, 0));
  const drop = side => { ui.live = ui.live.filter(q => !side.contains(q.k)); };

  /* ---- Title ---- */
  P.title = app => {
    const name = h('h1', { 'aria-label': 'Goblins at the Gate' });
    const root = h('div.page.title', h('div.masthead', name, h('div.sign', ui.btn(S.total() ? 'Continue' : 'Play', () => app.go('map'), { cls: 'go.huge', icon: 'play', iconSize: 2.5 }))),
      h('nav.shelf', ui.token('crown', 'Heroes', () => P.heroes(app)), ui.token('book', 'Book of enemies and towers', () => P.book(app)), ui.token('gear', 'Settings', () => P.settings(app)),
        h('claude-share', { hidden: true }, ui.token('share', 'Share', () => {})))); // only on claude.ai, which shows this tag and does the sharing
    root.seat = () => { const w = app.view.w / ui.rem, hh = app.view.h / ui.rem, size = Math.round(Math.min(38, w * .5, hh * .95) * 10) / 10; if (root.size === size + '|' + ui.rem) return; root.size = size + '|' + ui.rem; name.replaceChildren(ui.logo(size)); };
    return root;
  };

  /* ---- The kingdom ---- */
  P.map = app => {
    const next = S.next(), v = app.view, free = S.points();
    const stops = LS.stops.map((p, i) => {
      const open = S.open(i), n = S.stars(i), name = LS.maps[i].name;
      return h('button.stop' + (open ? '' : '.locked') + (n ? '.won' : '') + (i === next && open ? '.next' : ''), { type: 'button', 'aria-label': `Level ${i + 1}, ${name}` + (open ? n ? `, ${n} of 3 stars` : '' : ', locked'), onclick: () => { LS.audio.start(); if (!open) { sfx('no'); note(`Win level ${i} first.`); return; } sfx('tap'); app.at = i; P.level(app, i); } },
        h('span.shield', ui.icon(open ? n ? 'bannerBlue' : 'bannerRed' : 'bannerGrey', 4.8), open ? h('b', i + 1) : ui.icon('lock', 1.8)), n ? ui.stars(n, 3, 1.2) : null, h('span.name', name));
    });
    const say = h('div.hint', { role: 'status', hidden: true }); let timer; const note = t => { say.hidden = false; say.replaceChildren(h('span', t)); clearTimeout(timer); timer = setTimeout(() => { say.hidden = true; }, 2200); };
    const root = h('div.page.map', stops, h('div.tl', ui.token('back', 'Back to the title', () => app.go('title'), { size: 2.1 }), h('h2.place', 'The Kingdom of Aldermark')),
      h('div.tr', h('button.purse', { type: 'button', title: 'Upgrades: spend your stars', 'aria-label': `Upgrades. ${S.total()} of 30 stars` + (free > 0 ? `, ${free} to spend` : ''), onclick: () => { LS.audio.start(); sfx('tap'); P.perks(app); } }, ui.icon('star', 2.1), h('b', S.total() + ' / 30'), free > 0 && h('em', plural(free, 'star') + ' to spend')), ui.token('crown', 'Heroes', () => P.heroes(app)), ui.token('book', 'Book of enemies and towers', () => P.book(app)), ui.token('gear', 'Settings', () => P.settings(app))), h('div.tc', say));
    root.seat = () => stops.forEach((s, i) => { const [x, y] = v.toScreen(...LS.stops[i]); s.style.transform = `translate(${x}px,${y}px)`; }); return root;
  };

  /* ---- One level ---- */
  P.level = (app, i) => {
    const L = LS.levels[i], M = LS.maps[i], D = LS.foes[L.boss], types = LS.foeOrder.filter(t => !LS.foes[t].boss && L.waves.some(w => w.some(g => g.type === t))), pic = h('div.view'), hero = h('button.herochip', { type: 'button', onclick: () => { sfx('tap'); P.heroes(app, fill); } }), what = h('p.small'), seg = h('div.seg', { role: 'radiogroup', 'aria-label': 'Difficulty' });
    const fill = () => { const H = LS.heroes[S.d.hero]; hero.replaceChildren(h('span.shot', ui.heroPic(S.d.hero, 3.4)), h('span', h('b', H.name), h('small', H.role)), h('em', 'Change')); };
    const pick = to => { seg.replaceChildren(...LS.difficulty.map((q, k) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(k === S.d.diff), onclick: () => { sfx('tap'); S.d.diff = k; S.write(); pick(k); } }, h('b', q.name), S.stars(i, k) ? ui.stars(S.stars(i, k), 3, .78) : null))); what.textContent = LS.difficulty[S.d.diff].desc; if (to !== undefined) seg.children[to].focus({ preventScroll: true }); }; fill(); pick();
    const sheet = ui.sheet('level', `${i + 1}. ${M.name}`, [
      h('div.half', pic, h('p.lead', L.text), h('div.who', h('small', plural(L.waves.length, 'wave') + ' of'), types.map(t => h('span.cell', { title: S.d.seen[t] || S.d.all ? LS.foes[t].name : 'Not met yet' }, ui.foePic(t, 2.5, S.d.seen[t] || S.d.all ? {} : { flat: '#b48f5e' }))))),
      h('div.half', h('div.bossrow', h('span.shot', ui.foePic(L.boss, 4.4)), h('div', h('small', i === 9 ? 'The last boss' : 'Mini boss'), h('b', D.name), h('span', D.note))), h('div', seg, what), hero, ui.btn('To battle!', () => { sheet.close(); app.go('battle', i); }, { cls: 'go.wide', icon: 'sword', iconSize: 2 }))]);
    later(() => { if (pic.isConnected) pic.append(ui.mapPic(i, 27)); }); // painting a whole field takes a moment: the sheet opens first
  };

  /* ---- Heroes ---- */
  const bar = (icon, label, k) => h('div.stat', ui.icon(icon, 1.35), h('span', label), h('i', { style: { '--v': Math.max(.08, Math.min(1, k)).toFixed(2) } }));
  P.heroes = (app, done) => {
    let cur = S.d.hero; const grid = h('div.heads', { role: 'listbox', 'aria-label': 'Heroes' }), side = h('div.who-is');
    const show = id => {
      cur = id; const H = LS.heroes[id], own = S.hasHero(id), art = LS.heroArt[id]; for (const c of grid.children) c.setAttribute('aria-selected', String(c.dataset.id === id)); drop(side);
      side.replaceChildren(
        h('div.left-side', h('div.stand', ui.puppet(art, 14, { key: id, h: 18, special: true, sound: H.range ? 'arrow' : 'steel' })),
          own ? S.d.hero === id ? h('p.chosen', ui.icon('check', 1.6), 'Fights for you') : ui.btn('Choose', () => { S.d.hero = id; S.write(); sfx('back'); if (done) { done(); sheet.close(); } else { draw(); show(id); } }, { cls: 'go.wide' }) : h('p.shutout', ui.icon('lock', 1.6), `Win level ${S.heroLevel(id)}`)),
        h('div.facts', h('h3', H.name), h('p.sub', H.title + ' \u00b7 ' + H.role), h('p.bio', H.bio),
          h('div.stats', bar('heart', 'Health', H.hp / 340), bar('sword', 'Damage', (H.dmg[0] + H.dmg[1]) / 2 / H.rate / 30), bar('ring', 'Range', (H.range || 34) / 200), bar('boot', 'Speed', H.speed / 150)),
          h('div.trait', ui.icon(id, 3), h('div', h('b', H.ability.name), h('small', 'every ' + H.ability.cd + ' s'), h('p', H.ability.desc))), h('div.trait', ui.icon('up', 2.4), h('div', h('b', H.passive.name), h('small', 'always'), h('p', H.passive.desc)))));
    };
    const draw = () => grid.replaceChildren(...LS.heroOrder.map(id => { const own = S.hasHero(id), short = LS.heroes[id].name.replace('Brother ', '').split(' ')[0]; return h('button.head' + (own ? '' : '.locked') + (S.d.hero === id ? '.mine' : ''), { type: 'button', role: 'option', 'data-id': id, 'aria-selected': String(id === cur), 'aria-label': LS.heroes[id].name + (own ? S.d.hero === id ? ', chosen' : '' : ', locked'), onclick: () => { sfx('tap'); show(id); } }, h('span.shot', ui.heroPic(id, 5.5, own ? {} : { flat: '#4c4238' })), !own && ui.icon('lock', 2.2), h('span', short)); }));
    draw(); const sheet = ui.sheet('heroes', done ? 'Who fights for you?' : 'Heroes', [grid, side], { onclose: done ? null : () => app.refresh() }); show(cur);
  };

  /* ---- Upgrades: stars buy small, lasting gains ---- */
  const PERK = { archer: ['mark', 'barb', 'rain'], sword: ['shield', 'boot', 'sword'], magic: ['light', 'star2', 'slow'], powder: ['blast', 'big', 'coin'], alch: ['clock', 'melt', 'draught'], hero: ['heart', 'clock', 'crown'], power: ['militia', 'meteors', 'clock'] };
  P.perks = app => {
    const list = h('div.tracks'), left = h('p.left'), learn = h('div.learn'), undo = h('div.foot'), first = LS.perkOrder.find(k => (S.d.perks[k] || 0) < 3); let cur = first ? [first, S.d.perks[first] || 0] : ['archer', 2];
    const draw = to => {
      const free = S.points(), [ck, ci] = cur; left.replaceChildren(ui.icon('star', 1.7), h('b', free), ' ' + (free === 1 ? 'star' : 'stars') + ' to spend. Win levels with more lives left to earn more.');
      list.replaceChildren(...LS.perkOrder.map(k => {
        const T = LS.perks[k], have = S.d.perks[k] || 0, pic = k === 'hero' ? ui.heroPic(S.d.hero, 3.4) : k === 'power' ? ui.icon('meteors', 3.4) : ui.towerPic(k, 3, 0, 3.4);
        return h('div.track', h('div.tname', pic, h('span', T.name)), T.tiers.map(([name, desc], i) => { const got = i < have, can = i === have && free > i, on = ck === k && ci === i; return h('button.tier' + (got ? '.got' : i === have ? can ? '.can' : '.open' : '.shut'), { type: 'button', 'data-id': k + i, 'aria-pressed': String(on), 'aria-label': `${name}: ${desc}. ` + (got ? 'Learned' : plural(i + 1, 'star')), onclick: () => { sfx('tap'); cur = [k, i]; draw(k + i); } }, ui.icon(PERK[k][i], 2.9), h('span.cost', got ? ui.icon('check', 1.15) : [ui.icon('star', 1.1), i + 1])); }));
      }));
      const [name, desc] = LS.perks[ck].tiers[ci], have = S.d.perks[ck] || 0, need = ci < have ? null : ci > have ? 'Learn the one below it first.' : free <= ci ? `Costs ${plural(ci + 1, 'star')}.` : null;
      learn.replaceChildren(h('div', h('b', name), h('p', LS.perks[ck].name + ': ' + desc + '.' + (need ? ' ' + need : ''))), ci < have ? h('p.chosen', ui.icon('check', 1.6), 'Learned') : ui.btn('Learn', () => { S.d.perks[ck] = ci + 1; S.write(); sfx('up'); if (ci < 2) cur = [ck, ci + 1]; draw(ck + cur[1]); }, { cls: 'go', icon: 'star', disabled: !!need, sound: null }));
      undo.replaceChildren(S.spent() ? ui.btn('Take all stars back', () => { S.d.perks = {}; S.write(); cur = ['archer', 0]; draw('archer0'); }, { cls: 'plain', sound: 'sell' }) : '');
      if (to) { const b = list.querySelector(`[data-id="${to}"]`); if (b) b.focus({ preventScroll: true }); }
    }; draw(); ui.sheet('perks', 'Upgrades', [left, list, learn, undo], { onclose: () => app.refresh() });
  };

  /* ---- The book: everyone who comes, and everything you can build ---- */
  const pace = v => v < 28 ? 'Slow' : v < 48 ? 'Steady' : v < 70 ? 'Fast' : 'Very fast';
  P.book = () => {
    const known = t => S.d.all || S.d.seen[t], tabs = h('div.seg.tabs', { role: 'tablist' }), grid = h('div.heads'), side = h('div.who-is'); let tab = 'foes';
    const facts = list => h('dl', list.filter(Boolean).map(([icon, k, v]) => [h('dt', ui.icon(icon, 1.25), k), h('dd', v)])), mark = id => { for (const c of grid.children) c.setAttribute('aria-selected', String(c.dataset.id === id)); drop(side); };
    const foe = t => {
      mark(t); const D = LS.foes[t]; if (!known(t)) { side.replaceChildren(h('div.stand', ui.foePic(t, 11, { flat: '#3a4a5a' })), h('div.facts', h('h3', 'Not met yet'), h('p.bio', 'You will find out further up the road.'))); return; }
      side.replaceChildren(h('div.stand', ui.puppet(LS.foeArt[t], 14, { key: t, h: 17.5, fly: D.fly, sound: 'claw' })), h('div.facts', h('h3', D.name), h('p.sub', D.boss ? t.startsWith('king') ? 'The last boss' : 'Mini boss' : D.fly ? 'Flies' : D.big ? 'Giant' : 'On foot'), h('p.bio', D.note), facts([['heart', 'Health', D.hp], ['sword', 'Damage', D.dmg ? D.dmg.join('\u2013') : D.bomb ? D.bomb.join('\u2013') + ' a bomb' : 'None'], ['boot', 'Speed', pace(D.speed)], D.armour && ['shield', 'Armour', 'Stops ' + pct(D.armour) + ' of arrows and blades'], D.ward && ['ward', 'Magic armour', 'Stops ' + pct(D.ward) + ' of magic'], ['skull', 'Costs', plural(D.lives || 1, 'life', 'lives') + ' if it gets through'], D.gold && ['coin', 'Pays', plural(D.gold, 'coin')]])));
    };
    const tower = id => {
      mark(id); const [type, lv, m] = id.split('|'), T = LS.towers[type], M = +m ? T.mastery[m - 1] : null, s = LS.towerStats(type, +lv, +m, [0, 0], S.d.perks);
      side.replaceChildren(h('div.stand', ui.towerPic(type, +lv, +m, 13)), h('div.facts', h('h3', M ? M.name : T.name), h('p.sub', M ? T.name + ', mastery' : 'Level ' + lv), h('p.bio', M ? M.desc : T.role), facts([...ui.rows(type, s).map(([k, v, icon]) => [icon, k, v]), ['coin', 'Costs', plural(M ? M.cost : T.lv[lv - 1].cost, 'coin')]]), M && M.skills.map(K => h('div.trait', ui.icon(K.icon, 2.9), h('div', h('b', K.name), h('small', 'three ranks'), h('p', K.desc(0)))))));
    };
    const draw = () => {
      tabs.replaceChildren(...[['foes', 'Enemies'], ['towers', 'Towers']].map(([k, label]) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(tab === k), onclick: () => { if (tab === k) return; sfx('page'); tab = k; draw(); tabs.children[k === 'foes' ? 0 : 1].focus({ preventScroll: true }); } }, h('b', label)))); grid.className = 'heads ' + (tab === 'foes' ? 'small' : 'towers'); grid.scrollTop = 0;
      if (tab === 'foes') { grid.replaceChildren(...LS.foeOrder.map(t => h('button.head' + (known(t) ? '' : '.locked'), { type: 'button', 'data-id': t, 'aria-label': known(t) ? LS.foes[t].name : 'Not met yet', onclick: () => { sfx('tap'); foe(t); } }, h('span.shot', ui.foePic(t, 3.7, known(t) ? {} : { flat: '#4c4238' }))))); foe(LS.foeOrder.find(known) || LS.foeOrder[0]); }
      else { grid.replaceChildren(...[[1, 0], [2, 0], [3, 0], [3, 1], [3, 2]].flatMap(([lv, m]) => LS.towerOrder.map(type => h('button.head', { type: 'button', 'data-id': [type, lv, m].join('|'), 'aria-label': m ? LS.towers[type].mastery[m - 1].name : LS.towers[type].name + ', level ' + lv, onclick: () => { sfx('tap'); tower([type, lv, m].join('|')); } }, h('span.shot', ui.towerPic(type, lv, m, 4.6)))))); tower('archer|1|0'); }
    }; ui.sheet('book', 'The Book', [tabs, grid, side]); draw();
  };

  /* ---- Settings, also shown while paused ---- */
  const slider = (label, key, icon) => { const i = h('input', { type: 'range', min: 0, max: 100, value: Math.round(S.d[key] * 100), 'aria-label': label, oninput: () => { S.d[key] = i.value / 100; i.style.setProperty('--v', i.value + '%'); LS.audio.start(); LS.audio.volume(); }, onchange: () => { S.write(); sfx('coin'); } }); i.style.setProperty('--v', i.value + '%'); return h('label.slide', ui.icon(icon, 1.9), h('span', label), i); };
  const toggle = (label, note, get, set) => { const b = h('button.toggle', { type: 'button', role: 'switch', 'aria-checked': String(!!get()), onclick: () => { LS.audio.start(); sfx('tap'); set(!get()); later(() => b.setAttribute('aria-checked', String(!!get()))); } }, h('i'), h('span', h('b', label), note && h('small', note))); return b; };
  P.settings = app => {
    const wipe = h('div.wipe'), ask = () => wipe.replaceChildren(ui.btn('Start over', () => { wipe.replaceChildren(h('p', 'This erases every star, hero and upgrade in this browser.'), h('div.row', ui.btn('Yes, erase it all', () => { S.reset(); sheet.close(); app.at = 0; app.go('title'); }, { cls: 'red' }), ui.btn('Keep it', ask, { cls: 'plain' }))); }, { cls: 'plain' })); ask();
    const full = document.fullscreenEnabled && toggle('Full screen', null, () => app.full, on => { app.full = on; try { const q = on ? document.documentElement.requestFullscreen() : document.exitFullscreen(); if (q && q.catch) q.catch(() => { app.full = false; }); } catch (e) { app.full = false; /* not allowed here */ } });
    const sheet = ui.sheet('settings', 'Settings', [slider('Music', 'music', 'music'), slider('Sound', 'sound', 'sound'), full, toggle('Open every level and hero', 'For looking around. Your own progress stays as it is.', () => S.d.all, on => { S.d.all = on; if (!on && !S.hasHero(S.d.hero)) S.d.hero = 'maren'; if (!on && S.points() < 0) S.d.perks = {}; if (!S.open(app.at)) app.at = S.next(); S.write(); }), wipe, h('p.credit', 'Lettering: Skranji by Font Diner and Alegreya Sans by Huerta Tipogr\u00e1fica, both under the SIL Open Font License. Everything else was drawn, written and composed for this game.')], { onclose: () => app.refresh() });
  };
  P.pause = app => {
    const go = fn => () => { sheet.close(); fn(); }, sheet = ui.sheet('pause', 'Paused', [ui.btn('Resume', () => sheet.close(), { cls: 'go.wide', icon: 'play', iconSize: 1.8 }), slider('Music', 'music', 'music'), slider('Sound', 'sound', 'sound'), h('div.row', ui.btn('Restart', go(() => app.go('battle', app.battle.n)), { cls: 'plain' }), ui.btn('Quit', go(() => app.go('map')), { cls: 'plain' })), !ui.touch && h('p.keys', [['Space', 'pause'], ['N', 'next wave'], ['F', 'speed'], ['H', 'hero'], ['Q', 'ability'], ['1', 'fire rain'], ['2', 'militia'], ['Right click', 'send hero']].map(([k, t]) => h('span', h('kbd', k), ' ' + t)))], { onclose: () => app.pause(false) });
  };

  /* ---- After the last wave ---- */
  P.result = (app, won, info) => {
    const b = app.battle, i = b.n, last = i === 9;
    if (won) {
      const n = b.stars(), row = h('div.bigstars', { role: 'img', 'aria-label': n + ' of 3 stars' }, [0, 1, 2].map(k => h('span', { style: { '--i': k } }, ui.icon('starout', k === 1 ? 6 : 4.8), k < n && ui.icon('star', k === 1 ? 6 : 4.8)))), H = info.hero && LS.heroes[info.hero];
      for (let k = 0; k < n; k++) setTimeout(() => { if (app.battle === b) sfx('star'); }, 500 + k * 380);
      ui.sheet('result.won' + (H ? '.two' : ''), 'Victory!', [row, h('p.lead', `${plural(b.lives, 'life', 'lives')} left, ${plural(b.stats.kills, 'enemy', 'enemies')} beaten.` + (n < 3 ? ` Keep ${n === 1 ? LS.starAt[0] : LS.starAt[1]} or more lives for ${n === 1 ? 'two' : 'three'} stars.` : ' Not bad at all.')), H && h('div.newhero', h('span.shot', ui.heroPic(info.hero, 4.8)), h('div', h('small', 'New hero'), h('b', H.name), h('span', H.bio))), info.gain > 0 && h('p.gain', ui.icon('star', 1.5), h('b', '+' + info.gain), ' to spend on upgrades'),
        last ? ui.btn(info.first ? 'See the morning' : 'To the map', () => app.go(info.first ? 'ending' : 'map'), { cls: 'go.wide' }) : ui.btn('Next level', () => { app.at = i + 1; app.go('map', null, () => P.level(app, i + 1)); }, { cls: 'go.wide', icon: 'sword', iconSize: 2 }), h('div.row', ui.btn('Map', () => app.go('map'), { cls: 'plain' }), ui.btn('Play again', () => app.go('battle', i), { cls: 'plain' }))], { stay: true });
    } else ui.sheet('result.lost', 'Defeat', [h('div.foerow', h('span.shot', ui.foePic(info.worst || 'goblin', 6))), h('p.lead', `You held out ${plural(Math.max(0, b.wave - 1), 'wave')} of ${b.level.waves.length}.`), h('p.tip-text', info.tip), ui.btn('Try again', () => app.go('battle', i), { cls: 'go.wide', icon: 'sword', iconSize: 2 }), h('div.row', S.points() > 0 && ui.btn('Upgrades', () => P.perks(app), { cls: 'plain', icon: 'star', iconSize: 1.5 }), ui.btn('Heroes', () => P.heroes(app), { cls: 'plain' }), ui.btn('Map', () => app.go('map'), { cls: 'plain' }))], { stay: true });
  };
  /* One useful sentence about what went wrong */
  P.advice = (app, leaks) => {
    const [t] = Object.entries(leaks).sort((a, b) => b[1] - a[1])[0] || [], D = t && LS.foes[t], free = S.points(), more = free > 0 ? ` You also have ${plural(free, 'star')} to spend on upgrades.` : ''; let s = 'Two strong towers usually hold better than four small ones.';
    if (D) {
      if (D.boss) s = D.note.length > 20 ? `${D.name}. ${D.note}` : s; else if (D.fly) s = 'Most of what got through was flying. Arrows, magic, acid and rockets reach the sky. Soldiers and cannons do not.'; else if (D.armour >= .4) s = `${D.name}s wear heavy armour. Magic ignores it, and acid eats it away.`; else if (D.ward >= .4) s = `${D.name}s shrug off magic. Arrows, acid and blasts work better.`; else if (t === 'kobold') s = 'Kobolds dig past your soldiers. Keep a strong tower near the castle for when they come up.'; else if (D.speed > 70) s = t === 'wolf' ? 'Wolves are fast. Swordsmen in front of your towers buy the time you need.' : s; else if (t === 'goblin' || t === 'nipper') s = 'They came through in numbers. Gunpowder and swordsmen side by side are good against crowds.'; else s = `${D.name}: ${D.note}`;
    } return { tip: s + more, worst: t };
  };

  /* ---- Morning ---- */
  P.ending = app => h('div.page.ending', h('div.verse', h('h1', 'The gate still stands'), h('p', 'The Hollow King is gone, and the beacon burns so high they can see it from the coast.'), h('p', 'The goblins went home. A few stayed, asked very politely about the job of gatekeeper, and got it.')), ui.btn('Back to the kingdom', () => app.go('map'), { cls: 'go', icon: 'flag', iconSize: 2 }));
})();
