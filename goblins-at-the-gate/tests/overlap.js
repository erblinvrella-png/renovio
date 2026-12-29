/* Does anything on the battle page lie on top of something else?
     node tests/overlap.js                      the 15 levels, on a computer and on phones
     node tests/overlap.js floors               floors of the dungeon, some of them very deep
     node tests/overlap.js 1280,720 844,390,t   only these windows; t means a touch screen
   First without a tower menu: hints, banners, the card of a new enemy, the boss bar and the stats all at once, and somebody who walks down every road and talks. Then every menu on every building spot, pointing at every choice in it.
   Menu and box have to be whole on the screen, and what they would cover has to step back: bars, corners and the banner fade, the card slides out, a hint moves away. Needs Playwright. */
const { launch } = require('./browser.js'), args = process.argv.slice(2), deep = args[0] === 'floors', views = args.length > +deep ? args.slice(+deep) : ['1280,720', '1200,609', '844,390,t', '667,331,t', '390,844,t'], FIELDS = deep ? [1, 3, 4, 5, 8, 10, 13, 25, 37, 128] : Array.from({ length: 15 }, (_, i) => i);

function visit() {
  const H = LS.app.hud, b = LS.app.battle, ui = LS.ui, C = H.corner, S = document.getElementById('stage').getBoundingClientRect(), bad = [], HINT = 'Swordsmen hold the road, archers shoot what they hold. Build one of each.'; let n = 0; b.step = () => {}; b.coins = 1e6; b.lives = 20; H.lesson = -1;
  const names = Object.keys(LS.foes).sort((x, y) => LS.foes[y].note.length - LS.foes[x].note.length), chief = names.filter(k => LS.foes[k].boss).sort((x, y) => LS.foes[y].name.length - LS.foes[x].name.length)[0], shown = (e, on) => on && e && e.offsetWidth && getComputedStyle(e).visibility !== 'hidden' && !e.classList.contains('dim') ? e.getBoundingClientRect() : null;
  const parts = () => { const say = H.banner.classList.contains('show') && !H.banner.classList.contains('dim'); return { 'card of a new enemy': shown(H.card.querySelector('button'), H.card.classList.contains('show')), hint: shown(H.hint, 1), banner: shown(H.banner.querySelector('b'), say), 'line under the banner': shown(H.banner.querySelector('p'), say), stats: shown(H.bar, 1), 'boss bar': shown(H.bossBar, 1), coins: shown(C.tl, 1) && C.tl.firstChild.getBoundingClientRect(), sign: shown(C.tl.children[1], !C.tl.classList.contains('dim')), pause: shown(C.tr, 1), hero: shown(C.bl, 1), spells: shown(C.br, 1) }; }, skulls = () => H.calls.map(q => q.el.getBoundingClientRect());
  const share = (a, c) => { if (!a || !c) return 0; const w = Math.min(a.right, c.right) - Math.max(a.left, c.left), h = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top); return w > 1.5 && h > 1.5 ? w * h / Math.min(a.width * a.height, c.width * c.height) : 0; }, beyond = m => Math.max(S.left - m.left, S.top - m.top, m.right - S.right, m.bottom - S.bottom);
  const boss = on => { H.bossBar.hidden = !on; H.bossBar.classList.toggle('show', !!on); if (on) H.bossBar.replaceChildren(ui.h('span.shot', ui.foePic(chief, 3.6)), ui.h('div', ui.h('b', LS.foes[chief].name), ui.h('i.hpbar', ui.h('i')))); }, quiet = () => { H.cancel(); H.say(null); H.banner.classList.remove('show'); H.bannerT = 0; H.root.classList.remove('loud'); H.card.classList.remove('show'); H.sel = null; H.inform(); boss(false); H.aside(); };

  const look = what => { n++; const P = parts(), K = Object.keys(P).filter(k => P[k]), Q = P['card of a new enemy']; for (const s of Q ? skulls() : []) { const v = share(Q, s); if (v) bad.push(['card of a new enemy and a button that calls a wave (share)', what, v]); } K.forEach((k, i) => { const out = beyond(P[k]); if (out > 1.5 && P[k].right > S.left && P[k].left < S.right && P[k].bottom > S.top && P[k].top < S.bottom) bad.push([k + ' cut off at the edge (pixels)', what, out]); for (const l of K.slice(i + 1)) { const v = share(P[k], P[l]); if (v) bad.push([k + ' and ' + l + ' (share)', what, v]); } }); };
  const texts = [HINT, 'Click your hero, then a spot on the road. Or just right-click the spot.', 'The three buttons at the bottom are free: use them whenever they glow.', 'You can afford an upgrade. Click a tower.', ...Object.values(LS.dungeon.OMENS).map(q => q.name + '. ' + q.text)], wave = () => H.shout('Wave 12', '+15 coins for calling early');
  quiet(); look('nothing'); for (const t of texts) { quiet(); H.say(t, 0); H.showFoe(names[0]); look('hint and card'); wave(); look('hint, card and wave'); } quiet(); wave(); H.showFoe(names[0]); look('wave and card');
  if (!C.tl.children[1]) { boss(true); look('boss, wave and card'); H.shout(LS.foes[chief].name, LS.foes[chief].note, 'big'); look('banner of a boss'); H.say(HINT, 0); look('banner of a boss and hint'); } for (const type of [...names.slice(0, 3), chief]) { quiet(); H.showFoe(names[0]); b.spawn(type, 0, 200); H.sel = { foe: b.foes[b.foes.length - 1] }; H.inform(); look('stats of ' + type); H.say(HINT, 0); look('hint and stats of ' + type); } quiet(); H.sel = { unit: b.hero }; H.inform(); look('stats of the hero'); quiet(); H.aimMode('meteors'); wave(); look('aiming'); quiet();

  /* Speech bubbles, all the way down every road, while there is a lot to read */
  const me = b.hero, home = [me.x, me.y], words = [...Object.values(LS.story.SHOUT), ...LS.story.ECHO, ...Object.values(LS.story.BACK)].sort((x, y) => y.length - x.length), hush = () => { H.talks.length = 0; for (const e of H.root.querySelectorAll('.balloon')) e.remove(); };
  for (const [text, fight] of [[words[0], 0], [words[0], 1], [words[words.length >> 1], 0], [words[words.length >> 1], 1]]) { quiet(); H.showFoe(names[0]); H.sel = { unit: me }; H.inform(); if (!fight) H.say(HINT, 0); else if (!C.tl.children[1]) boss(true); H.aside(); b.roads.forEach((road, i) => { for (let d = road.door; d < road.len; d += 90) {
    const q = road.at(d); me.x = q.x; me.y = q.y; hush(); H.talks.push({ who: me, text, delay: 0, sec: 9 }); H.chat(.001); H.chat(.001); const B = H.root.querySelector('.balloon p').getBoundingClientRect(), P = parts(), where = (fight ? 'boss bar' : 'hint') + ', road ' + (i + 1) + ' at ' + Math.round(d); n++;
    for (const k in P) { const v = share(B, P[k]); if (v) bad.push(['speech bubble and ' + k + ' (share)', where, v]); } if (H.marks.classList.contains('show')) for (const s of skulls()) { const v = share(B, s); if (v) bad.push(['speech bubble and a button that calls a wave (share)', where, v]); } if (beyond(B) > 1) bad.push(['speech bubble cut off at the edge (pixels)', where, beyond(B)]);
  } }); } hush(); [me.x, me.y] = home; quiet();

  const open = (q, what) => {
    H.showFoe('troll'); H.shout('The Siege Mammoth', 'Charges. Goblins jump off its back when it is hurt.', 'big'); H.root.classList.remove('loud'); H.say(HINT, 0); boss(!C.tl.children[1]); H.open(q); H.inform(); const r = H.ring; r.el.classList.add('open', 'ready');
    for (const o of [null, ...r.opts]) {
      H.look(o); n++; const mine = [...r.el.querySelectorAll('.disc, .price, .plus')].map(e => e.getBoundingClientRect()); if (!r.info.hidden) mine.push(r.info.getBoundingClientRect()); const P = parts(), tell = (kind, v) => bad.push([kind, 'spot ' + q.i + ', ' + what + (o ? ', ' + o.label : ''), v]);
      const out = Math.max(...mine.map(beyond)); if (out > 1) tell('menu cut off at the edge (pixels)', out); for (const k in P) { const v = Math.max(...mine.map(m => k === 'hint' && P[k] ? share(m, P[k]) * Math.min(m.width * m.height / (P[k].width * P[k].height), 1) : share(m, P[k]))); if (v > (k === 'hint' ? .05 : 0)) tell('menu and ' + k + ' (share)', v); } const v = share(P.hint, P.stats); if (v) tell('hint and stats (share)', v);
    }
    H.close(); H.banner.classList.remove('show'); H.bannerT = 0; H.aside(); if (H.card.classList.contains('waits') || H.hint.parentNode.classList.contains('low') || [H.hint, H.bar, H.banner, H.bossBar, C.tl, C.tr, C.bl, C.br].some(e => e.classList.contains('dim'))) bad.push(['something does not come back', 'spot ' + q.i + ', ' + what, 1]);
  };
  for (const q of b.plots) { open(q, 'empty'); b.build(q.i, 'magic'); open(q, 'level 1'); b.upgrade(q.i); b.upgrade(q.i); open(q, 'level 3'); b.upgrade(q.i, 1); open(q, 'mastery'); b.sell(q.i); b.build(q.i, 'sword'); open(q, 'swordsmen'); b.sell(q.i); } return { n, bad };
}
(async () => {
  const b = await launch(), bad = [], errors = []; let n = 0;
  await Promise.all(views.map(async view => {
    const [width, height, t] = view.split(','), cx = await b.newContext({ viewport: { width: +width, height: +height }, hasTouch: !!t, isMobile: !!t, deviceScaleFactor: 1 }), p = await cx.newPage(); p.on('pageerror', e => errors.push(view + ' ' + e.message)); await p.goto(p.home || 'file://' + require('path').join(__dirname, '..', 'index.html'));
    const free = () => p.waitForFunction(() => window.LS && LS.app && LS.app.node && !LS.app.busy && !document.getElementById('gate').classList.contains('shut'), null, { timeout: 60000 }); await free();
    await p.evaluate(() => { const S = LS.save.d; S.all = true; for (const q of LS.story.TALES) S.tales[q.id] = 1; for (const k of 'sbf') for (let i = 0; i < LS.levels.length; i++) S.tales[k + i] = 1; const s = document.createElement('style'); s.textContent = '*, *::before, *::after { transition: none !important; animation: none !important; }'; document.head.append(s); Element.prototype.animate = () => {}; });
    for (const i of FIELDS) {
      await p.evaluate(([i, deep]) => { window.last = LS.app.battle; if (deep) { const G = LS.save.d.deep; G.run = LS.dungeon.start(77); G.run.floor = i; } LS.app.go('battle', deep ? 'deep' : i); }, [i, deep]); await p.waitForFunction(() => LS.app.battle && LS.app.battle !== window.last && LS.app.hud && !LS.app.busy, null, { timeout: 60000 });
      const got = await p.evaluate(visit); n += got.n; for (const [kind, where, v] of got.bad) bad.push([kind, view, (deep ? 'floor ' + i : 'level ' + (i + 1)) + ', ' + where, v]);
    }
    await cx.close();
  }));
  const kinds = {}; for (const q of bad) (kinds[q[0]] = kinds[q[0]] || []).push(q); for (const e of errors) console.log('  ' + e); for (const k in kinds) { const w = kinds[k].sort((a, c) => c[3] - a[3])[0]; console.log(`  ${kinds[k].length} times ${k}, most ${w[3].toFixed(2)}: ${w[1]}, ${w[2]}`); }
  console.log(`${n} views on ${views.length} screens, ${bad.length} on top of each other, ${errors.length} errors`); await b.close(); process.exitCode = bad.length || errors.length ? 1 : 0;
})();
