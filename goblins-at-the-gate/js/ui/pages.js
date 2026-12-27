/* Every screen that is not a battle. Each function fills one page or one sheet of paper. */
(function () {
  'use strict';
  const ui = LS.ui, h = ui.h, S = LS.save, sfx = k => LS.audio.sfx(k), P = LS.pages = {};
  const plural = (n, one, many = one + 's') => n + ' ' + (n === 1 ? one : many);

  /* ---- Title ---- */
  P.title = app => h('div.page.title',
    h('header.logo', h('h1', { 'aria-label': 'The Last Sheaf' }, ui.logo()), h('p', 'Bring the harvest home.')),
    h('nav.menu', ui.btn(S.total() ? 'Continue' : 'Play', () => app.go('map'), { cls: 'huge', icon: 'play', iconSize: 2.2 })),
    h('div.hung', ui.token('heart', 'Heroes', () => P.heroes(app), { rim: 2 }), ui.token('book', 'Book of Husks', () => P.book(app), { rim: 2 }), ui.token('gear', 'Settings', () => P.settings(app)),
      h('claude-share', { hidden: true }, ui.token('share', 'Share', () => {})))); // only on claude.ai, which shows this tag and does the sharing

  /* ---- The valley ---- */
  P.map = app => {
    const next = S.next(), v = app.view;
    const stops = LS.stops.map((p, i) => { const open = S.open(i), n = S.stars(i), name = LS.maps[i].name; return h('button.stop' + (open ? '' : '.locked') + (n ? '.won' : '') + (i === next && open ? '.next' : ''), { type: 'button', 'aria-label': `Stop ${i + 1}, ${name}` + (open ? n ? `, ${n} of 3 stars` : '' : ', still closed'), onclick: () => { LS.audio.start(); if (!open) { sfx('no'); note(`Win stop ${i} first.`); return; } sfx('tap'); app.at = i; P.level(app, i); } }, h('span.seal', open ? h('b', i + 1) : ui.icon('lock', 2.3, { rim: 0 })), n ? ui.stars(n, 3, 1.25) : null, h('span.name', name)); });
    const say = h('div.hint', { role: 'status', hidden: true }); let timer; const note = t => { say.hidden = false; say.replaceChildren(h('span', t)); clearTimeout(timer); timer = setTimeout(() => { say.hidden = true; }, 2200); };
    const free = S.points(), root = h('div.page.map', stops, h('div.tl', ui.token('back', 'Back to the title', () => app.go('title'), { cls: 'small', size: 2.1 }), h('h2.place', 'The valley')),
      h('div.tr', h('button.purse', { type: 'button', title: 'Almanac: spend your stars', onclick: () => { sfx('tap'); P.almanac(app); } }, ui.icon('star', 2.1, { rim: 0 }), h('b', S.total() + ' / 30'), free > 0 && h('em', plural(free, 'star') + ' to spend')), ui.token('heart', 'Heroes', () => P.heroes(app), { cls: 'small', size: 2.4, rim: 2 }), ui.token('book', 'Book of Husks', () => P.book(app), { cls: 'small', size: 2.4, rim: 2 }), ui.token('gear', 'Settings', () => P.settings(app), { cls: 'small', size: 2.4 })), say);
    root.seat = () => stops.forEach((s, i) => { const [x, y] = v.toScreen(...LS.stops[i]); s.style.transform = `translate(${x}px,${y}px)`; }); return root;
  };

  /* ---- One stop ---- */
  P.level = (app, i) => {
    const L = LS.levels[i], M = LS.maps[i], B = LS.foes[L.boss], types = [...new Set(L.waves.flatMap(w => w.map(g => g.type)))].filter(t => !LS.foes[t].boss), hero = h('button.herochip', { type: 'button', onclick: () => { sfx('tap'); P.heroes(app, fill); } }), what = h('p.small'), seg = h('div.seg', { role: 'radiogroup', 'aria-label': 'Difficulty' });
    const fill = () => { const H = LS.heroes[S.d.hero]; hero.replaceChildren(ui.heroPic(S.d.hero, 3.3), h('span', h('b', H.name), h('small', H.role)), h('em', 'Change')); };
    const pick = () => { seg.replaceChildren(...LS.difficulty.map((d, k) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(k === S.d.diff), onclick: () => { sfx('tap'); S.d.diff = k; S.write(); pick(); } }, h('b', d.name), S.stars(i, k) ? ui.stars(S.stars(i, k), 3, .72) : null))); what.textContent = LS.difficulty[S.d.diff].desc; }; fill(); pick();
    const sheet = ui.sheet('level', M.name, [h('div.half', h('p.lead', L.text), h('div.bossrow', ui.foePic(L.boss, 5), h('div', h('small', i === 9 ? 'The last boss' : 'Mini boss'), h('b', B.name), h('span', B.note))), h('div.who', h('small', 'Also coming'), types.map(t => h('span', { title: S.d.seen[t] ? LS.foes[t].name : 'Not met yet' }, ui.foePic(t, 2.3, S.d.seen[t] ? {} : { flat: '#c9ad86' }))))), h('div.half', seg, what, hero, ui.btn('Go', () => { sheet.close(); app.go('battle', i); }, { cls: 'wide', icon: 'flag', iconSize: 2.2, iconRim: 3 }))], { side: LS.stops[i][0] > 640 ? 'left' : 'right' });
    sheet.sheet.dataset.n = i + 1;
  };

  /* ---- Heroes ---- */
  const bar = (label, k) => h('div.stat', h('span', label), h('i', { style: { '--v': Math.max(.06, Math.min(1, k)) } }));
  P.heroes = (app, done) => {
    let cur = S.d.hero; const grid = h('div.heads', { role: 'listbox', 'aria-label': 'Heroes' }), side = h('div.who-is');
    const show = id => {
      cur = id; const H = LS.heroes[id], own = S.hasHero(id), art = LS.heroArt[id]; for (const c of grid.children) c.setAttribute('aria-selected', String(c.dataset.id === id)); ui.live = ui.live.filter(q => !side.contains(q.k));
      side.replaceChildren(h('div.left-side', h('div.stand', ui.puppet(art, 15, { key: id, h: 17 })), own ? S.d.hero === id ? h('p.chosen', ui.icon('check', 1.6, { rim: 0 }), 'Riding with you') : ui.btn('Take along', () => { S.d.hero = id; S.write(); sfx('back'); if (done) { done(); sheet.close(); } else { draw(); show(id); } }, { cls: 'wide' }) : h('p.shutout', ui.icon('lock', 1.7, { rim: 0 }), `Win stop ${S.heroLevel(id)} to unlock`)), h('div.facts', h('h3', H.name), h('p.sub', H.title + ' \u00b7 ' + H.role), h('p.bio', H.bio), h('div.stats', bar('Health', H.hp / 340), bar('Damage', (H.dmg[0] + H.dmg[1]) / 2 / H.rate / 22), bar('Reach', (H.range || 40) / 200), bar('Speed', H.speed / 150)), h('div.trait', ui.icon(id, 3, { rim: 2 }), h('div', h('b', H.ability.name), h('small', H.ability.cd + ' s'), h('p', H.ability.desc))), h('div.trait', ui.icon('heart', 2.4, { rim: 2 }), h('div', h('b', H.passive.name), h('small', 'always'), h('p', H.passive.desc)))));
    };
    const draw = () => grid.replaceChildren(...LS.heroOrder.map(id => { const own = S.hasHero(id); return h('button.head' + (own ? '' : '.locked') + (S.d.hero === id ? '.mine' : ''), { type: 'button', role: 'option', 'data-id': id, 'aria-label': LS.heroes[id].name + (own ? '' : ', locked'), onclick: () => { sfx('tap'); show(id); } }, ui.heroPic(id, 5.6), !own && ui.icon('lock', 2.7, { rim: 2 }), h('span', LS.heroes[id].name.replace('Brother ', '').split(' ')[0])); }));
    draw(); const sheet = ui.sheet('heroes', done ? 'Who rides along?' : 'Heroes', [grid, side]); show(cur);
  };

  /* ---- Almanac: stars buy small, lasting upgrades ---- */
  P.almanac = app => {
    const list = h('div.tracks'), left = h('p.left'), undo = h('div.foot');
    const draw = () => {
      const free = S.points(); left.replaceChildren(ui.icon('star', 1.5, { rim: 0 }), h('b', free), ' ' + (free === 1 ? 'star' : 'stars') + ' to spend. Win stops with more sheaves left to earn more.');
      list.replaceChildren(...LS.perkOrder.map(k => { const T = LS.perks[k], have = S.d.perks[k] || 0, pic = k === 'hero' ? ui.heroPic(S.d.hero, 3) : k === 'power' ? ui.icon('thunder', 2.8, { rim: 2 }) : ui.towerPic(k, 2, 0, 3); return h('div.track', h('div.tname', pic, h('b', T.name)), T.tiers.map(([name, desc], i) => { const got = i < have, open = i === have, can = open && free > i; return h('button.tier' + (got ? '.got' : open ? can ? '.can' : '.open' : '.shut'), { type: 'button', disabled: !can, 'aria-label': `${name}: ${desc}. ` + (got ? 'Learned' : plural(i + 1, 'star')), onclick: () => { S.d.perks[k] = i + 1; S.write(); sfx('up'); draw(); } }, h('b', name), h('small', desc), h('span.cost', got ? ui.icon('check', 1, { rim: 0 }) : [ui.icon('star', .95, { rim: 0 }), i + 1])); })); }));
      undo.replaceChildren(S.spent() ? ui.btn('Take all stars back', () => { S.d.perks = {}; S.write(); sfx('sell'); draw(); }, { cls: 'plain' }) : '');
    }; draw(); ui.sheet('almanac', 'Almanac', [left, list, undo], { onclose: () => app.refresh() });
  };

  /* ---- Book of Husks ---- */
  P.book = () => {
    const list = LS.foeOrder, known = t => S.d.all || S.d.seen[t], grid = h('div.heads.small', { role: 'listbox', 'aria-label': 'Husks' }), side = h('div.who-is');
    const show = t => { for (const c of grid.children) c.setAttribute('aria-selected', String(c.dataset.id === t)); ui.live = ui.live.filter(q => !side.contains(q.k)); if (!known(t)) { side.replaceChildren(h('div.stand', h('div.shade', ui.foePic(t, 9, { flat: '#5a3556' }))), h('div.facts', h('h3', 'Not met yet'), h('p', 'You will find it further down the road.'))); return; }
      const D = LS.foes[t], pc = v => Math.round(v * 100) + '%', f = [['Health', D.hp], ['Speed', D.speed < 28 ? 'Slow' : D.speed < 48 ? 'Steady' : D.speed < 70 ? 'Quick' : 'Very quick'], ['Damage', D.dmg ? D.dmg.join('\u2013') : 'None'], D.armour && ['Armour', pc(D.armour) + ' off arrows and blades'], D.ward && ['Ward', pc(D.ward) + ' off magic'], D.fly && ['Flies', 'Out of reach for blades and cannons'], ['Costs', plural(D.lives || 1, 'sheaf', 'sheaves') + ' if it gets through'], D.gold && ['Pays', plural(D.gold, 'coin')]].filter(Boolean);
      side.replaceChildren(h('div.stand', ui.puppet(LS.foeArt[t], 14, { key: t, h: 12.5, walk: false })), h('div.facts', h('h3', D.name), D.boss && h('p.sub', t.startsWith('rattle') ? 'The Scarecrow King' : 'Mini boss'), h('p.bio', D.note), h('dl', f.map(([k, v]) => [h('dt', k), h('dd', v)])))); };
    grid.append(...list.map(t => h('button.head' + (known(t) ? '' : '.locked'), { type: 'button', role: 'option', 'data-id': t, 'aria-label': known(t) ? LS.foes[t].name : 'Not met yet', onclick: () => { sfx('tap'); show(t); } }, ui.foePic(t, 3.4, known(t) ? {} : { flat: '#6d4a68' })))); const first = list.find(known) || list[0]; ui.sheet('book', 'Book of Husks', [grid, side]); show(first);
  };

  /* ---- Settings, also shown while paused ---- */
  const slider = (label, key, icon) => { const i = h('input', { type: 'range', min: 0, max: 100, value: Math.round(S.d[key] * 100), 'aria-label': label, oninput: () => { S.d[key] = i.value / 100; i.style.setProperty('--v', i.value + '%'); LS.audio.start(); LS.audio.volume(); }, onchange: () => { S.write(); sfx('coin'); } }); i.style.setProperty('--v', i.value + '%'); return h('label.slide', ui.icon(icon, 1.5, { rim: 0 }), h('span', label), i); };
  const toggle = (label, note, get, set) => { const b = h('button.toggle', { type: 'button', role: 'switch', 'aria-checked': String(!!get()), onclick: () => { sfx('tap'); set(!get()); b.setAttribute('aria-checked', String(!!get())); } }, h('i'), h('span', h('b', label), note && h('small', note))); return b; };
  P.settings = app => {
    const wipe = h('div.wipe'), ask = () => wipe.replaceChildren(ui.btn('Start over', () => { wipe.replaceChildren(h('p', 'This forgets every star, hero and upgrade in this browser.'), h('div.row', ui.btn('Yes, forget it all', () => { S.reset(); sheet.close(); app.go('title'); }), ui.btn('Keep it', ask, { cls: 'plain' }))); }, { cls: 'plain' })); ask();
    const fs = document.fullscreenEnabled && toggle('Full screen', null, () => document.fullscreenElement, on => { try { const q = on ? document.documentElement.requestFullscreen() : document.exitFullscreen(); if (q && q.catch) q.catch(() => {}); } catch (e) { /* not allowed here */ } });
    const sheet = ui.sheet('settings', 'Settings', [slider('Music', 'music', 'music'), slider('Sound', 'sound', 'sound'), fs, toggle('Open every stop and hero', 'For looking around. Your own progress stays as it is.', () => S.d.all, on => { S.d.all = on; if (!on && !S.hasHero(S.d.hero)) S.d.hero = 'maren'; if (!on && S.points() < 0) S.d.perks = {}; S.write(); }), wipe, h('p.credit', 'Lettering: Grenze and Grenze Gotisch by Omnibus-Type, SIL Open Font License. Everything else was drawn, written and composed for this game.')], { onclose: () => app.refresh() });
  };
  P.pause = app => {
    const go = fn => () => { sheet.close(); fn(); }, sheet = ui.sheet('pause', 'Paused', [ui.btn('Carry on', () => sheet.close(), { cls: 'wide', icon: 'play', iconSize: 1.8 }), slider('Music', 'music', 'music'), slider('Sound', 'sound', 'sound'), h('div.row', ui.btn('Start again', go(() => app.go('battle', app.battle.n)), { cls: 'plain' }), ui.btn('Leave', go(() => app.go('map')), { cls: 'plain' })), !ui.touch && h('p.keys', [['Space', 'pause'], ['N', 'next wave'], ['F', 'speed'], ['H', 'hero'], ['Q', 'ability'], ['1', 'neighbours'], ['2', 'thunder'], ['Right click', 'send hero']].map(([k, t]) => h('span', h('kbd', k), ' ' + t)))], { onclose: () => app.pause(false) });
  };

  /* ---- After the last wave ---- */
  P.result = (app, won, info) => {
    const b = app.battle, i = b.n, st = b.stats, last = i === 9;
    if (won) {
      const n = b.stars(), row = h('div.bigstars', { role: 'img', 'aria-label': n + ' of 3 stars' }, [0, 1, 2].map(k => h('span', { style: { '--i': k } }, ui.icon('starout', k === 1 ? 5.4 : 4.4, { rim: 0 }), k < n && ui.icon('star', k === 1 ? 5.4 : 4.4, { rim: 3 })))), H = info.hero && LS.heroes[info.hero];
      [0, 1, 2].slice(0, n).forEach(k => setTimeout(() => sfx('star'), 500 + k * 380));
      ui.sheet('result.won', last ? 'The field is full again' : 'The wagon rolls on', [row, h('p.lead', `${plural(b.lives, 'sheaf', 'sheaves')} still on board, ${plural(st.kills, 'husk')} back to straw.` + (n < 3 ? ` Keep ${n === 1 ? 9 : 17} or more for ${n === 1 ? 'two' : 'three'} stars.` : '')), H && h('div.newhero', ui.heroPic(info.hero, 5), h('div', h('small', 'Joins the wagon'), h('b', H.name), h('span', H.bio))), info.gain > 0 && h('p.gain', ui.icon('star', 1.2, { rim: 0 }), h('b', '+' + info.gain), ' to spend in the Almanac'), h('div.row', last ? ui.btn(info.first ? 'Watch the morning' : 'To the map', () => app.go(info.first ? 'ending' : 'map'), { cls: 'wide' }) : ui.btn('Next stop', () => { app.at = i + 1; app.go('map', null, () => P.level(app, i + 1)); }, { cls: 'wide', icon: 'flag', iconSize: 2.1, iconRim: 3 })), h('div.row', ui.btn('Map', () => app.go('map'), { cls: 'plain' }), ui.btn('Play again', () => app.go('battle', i), { cls: 'plain' }))], { stay: true });
    } else ui.sheet('result.lost', 'The wagon is empty', [h('div.crowrow', ui.foePic(info.worst || 'crow', 5.6)), h('p.lead', `You held ${plural(Math.max(0, b.wave - 1), 'wave')} of ${b.level.waves.length}.`), h('p.tip', info.tip), ui.btn('Try again', () => app.go('battle', i), { cls: 'wide', icon: 'flag', iconSize: 2.1, iconRim: 3 }), h('div.row', S.points() > 0 && ui.btn('Almanac', () => P.almanac(app), { cls: 'plain', icon: 'star', iconSize: 1.6 }), ui.btn('Heroes', () => P.heroes(app), { cls: 'plain' }), ui.btn('Map', () => app.go('map'), { cls: 'plain' }))], { stay: true });
  };
  /* One useful sentence about what went wrong */
  P.advice = (app, leaks) => {
    const [t] = Object.entries(leaks).sort((a, b) => b[1] - a[1])[0] || [], D = t && LS.foes[t], free = S.points(), more = free > 0 ? ` You also have ${plural(free, 'star')} to spend in the Almanac.` : ''; let s = 'Two strong towers usually hold better than four small ones.';
    if (D) { if (D.boss) s = `${D.name}: ${D.note}`; else if (D.fly) s = `Most of what got through was flying. Arrows, magic, bees and rockets reach the sky; blades and cannons do not.`; else if (D.armour >= .4) s = `${D.name}: arrows ping off that armour. Magic and bees go straight through it.`; else if (D.ward >= .4) s = `${D.name} soaks up magic. Arrows, bees and blasts work better.`; else if (D.speed > 70) s = `${D.name}s are quick. Swordsmen in front of your towers buy the time you need.`; else if (t === 'mole') s = 'Mouldiwarps dig past your soldiers. Keep a strong tower near the wagon for when they come up.'; else if (t === 'strawling' || t === 'neep') s = 'They came through in numbers. Gunpowder and swordsmen side by side are good against crowds.'; else s = `${D.name}: ${D.note}`; } return { tip: s + more, worst: t };
  };

  /* ---- Morning ---- */
  P.ending = app => h('div.page.ending', h('div.verse', h('p', 'They put the last sheaf back where it was cut.'), h('p', 'By morning there was a green haze over the whole acre, and the scarecrow stood on his pole again, facing the right way.'), h('p', 'Nobody has ever found out who sold it. Granny Thistle says she knows.')), h('nav', ui.btn('Back to the valley', () => app.go('map'), { cls: 'huge' })));
})();
