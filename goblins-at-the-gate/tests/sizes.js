/* Does everything fit, whatever the window looks like? Opens every kind of page in each size and looks for what cannot be seen or pressed without scrolling.
     node tests/sizes.js                          all the usual sizes
     node tests/sizes.js 1280,720 390,664,t …     only these; t means a touch screen, and one that is higher than wide is a phone held upright
   (needs Playwright; other browsers: see browser.js) */
const { launch } = require('./browser.js');
const USUAL = [
  '1280,720', '1366,650', '1920,950', '1024,768', '2560,1080',  // computers
  '1200,609', '860,760', '720,900',                             // the playable page, and a window beside something else
  '1180,820,t', '820,1180,t',                                   // a tablet
  '844,390,t', '844,340,t', '932,430,t', '740,360,t', '667,331,t', '568,320,t', '844,300,t', // phones on their side, with and without the bars of the browser
  '390,664,t', '390,844,t', '375,548,t', '360,560,t'            // phones held upright
];

/* Everything below runs inside the page */
function tools() {
  const T = window.TOOLS = {}, box = e => e.getBoundingClientRect(), wait = T.wait = ms => new Promise(r => setTimeout(r, ms));
  T.free = async () => { const end = performance.now() + 60000; await wait(60); while (LS.app.busy || document.getElementById('gate').classList.contains('shut')) { if (performance.now() > end) throw Error('the page never came'); await wait(40); } await wait(260); };
  /* How much of an element is out of sight, in percent: past the edge of the window or of a box that cuts it off; and how much of it lies under something else */
  T.hidden = e => {
    const r = box(e); let a = Math.max(0, r.left), b = Math.max(0, r.top), c = Math.min(innerWidth, r.right), d = Math.min(innerHeight, r.bottom), top = 0;
    for (let q = e.parentElement; q; q = q.parentElement) { const s = getComputedStyle(q); if (/hidden|auto|scroll|clip/.test(s.overflowX + s.overflowY)) { const R = box(q); a = Math.max(a, R.left); b = Math.max(b, R.top); c = Math.min(c, R.right); d = Math.min(d, R.bottom); } }
    for (const x of [.25, .5, .75]) for (const y of [.25, .5, .75]) { const q = document.elementFromPoint(r.left + r.width * x, r.top + r.height * y); if (q && e.contains(q)) top++; }
    return [Math.round((1 - Math.max(0, c - a) * Math.max(0, d - b) / (r.width * r.height)) * 100), Math.round((1 - top / 9) * 100)];
  };
  T.see = (name, sel) => { const e = [...document.querySelectorAll(sel)].filter(e => e.offsetHeight).pop(); if (!e) return [name + ': not there']; const [cut, under] = T.hidden(e); return cut > 6 || under ? [`${name}: ${cut}% cut off, ${under}% cannot be pressed`] : []; };
  T.shut = async () => { for (const q of LS.ui.stack.slice()) q.close(); await wait(280); for (const e of document.querySelectorAll('.veil')) e.remove(); LS.ui.stack.length = 0; };
  /* The longest advice there is after a lost battle */
  T.advice = () => Object.keys(LS.foes).map(id => LS.pages.advice(LS.app, { [id]: 5 })).sort((a, b) => b.tip.length - a.tip.length)[0];
  T.seen = () => { const S = LS.save.d; S.all = true; for (const t of LS.story.TALES) S.tales[t.id] = 1; for (const k of 'sbf') for (let i = 0; i < LS.levels.length; i++) S.tales[k + i] = 1; for (const f in LS.foes) S.seen[f] = 1; LS.app.keepPace = () => {}; };
  const hit = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2;

  /* The two maps: every flag and door, and nothing on the name of the place */
  T.map = at => {
    const out = [], title = document.querySelector('.place'), badge = document.querySelector('.purse em'), shown = title.offsetWidth && getComputedStyle(title).visibility !== 'hidden';
    for (const e of document.querySelectorAll('.stop:not(.door) .shield')) { const [cut, under] = T.hidden(e), n = e.textContent; if (cut > 12 || under > 34) out.push(`flag ${n}: ${cut}% cut off, ${under}% cannot be pressed`); if (shown && hit(box(e), box(title))) out.push(`flag ${n} is on the name of the place`); if (badge && hit(box(e), box(badge))) out.push(`flag ${n} is under the stars to spend`); }
    for (const e of document.querySelectorAll('.stop.door')) { const [cut, under] = T.hidden(e.querySelector('.hit')); if (cut > 45 || under > 60) out.push(`${e.textContent}: ${cut}% cut off, ${under}% cannot be pressed`); if (shown && hit(box(e.querySelector('.name')), box(title))) out.push(e.textContent + ' is on the name of the place'); if (badge && hit(box(e.querySelector('.name')), box(badge))) out.push(e.textContent + ' is under the stars to spend'); }
    return out.map(q => (at ? 'below, ' : 'the kingdom, ') + q);
  };

  /* All levels, and every cave of the stair there is, also the mirrored ones */
  T.maps = () => { const l = LS.maps.map(m => [m.name, m]), seen = new Set(); for (let seed = 1; seed < 400; seed++) { const F = LS.dungeon.floor(LS.dungeon.start(seed * 7), 1 + seed % 9), key = F.room + F.map.plots[0]; if (!seen.has(key)) { seen.add(key); l.push([F.room, F.map]); } } return l; };

  /* The battlefield: all of it is in the window, and no button lies on a building spot. The skulls that call a wave stand somewhere else on every map: a stand-in for the page seats them. */
  T.field = () => {
    const v = LS.app.view, H = LS.app.hud, R = LS.ui.rem, out = new Set(), [x0, y0] = v.toScreen(0, 0), [x1, y1] = v.toScreen(1280, 720), glass = (x, y) => { const [a, b] = v.toScreen(x, y); return LS.app.rot ? [innerWidth - b, a] : [a, b]; };
    if (x0 < -1 || y0 < -1 || x1 > v.w + 1 || y1 > v.h + 1) out.add(`a part of the field is outside the window: ${[x0, y0, x1, y1].map(Math.round)} of ${v.w}x${v.h}`);
    for (const q of H.calls) q.el.style.display = 'none';
    for (const [name, map] of T.maps()) {
      for (const [x, y] of map.plots) { const e = document.elementFromPoint(...glass(x, y)); if (!e || e.id !== 'board') out.add(`${name}: ${e ? (e.closest('button') || e).className : 'the edge'} lies on the building spot at ${x},${y}`); }
      const b = new LS.Battle({ def: { level: { coins: 0, hp: 1, rest: 9, waves: [[]] }, map } }), I = Object.assign(Object.create(H), { b, was: {}, spots: { children: [] }, calls: b.roads.map((_, r) => ({ r, el: document.createElement('i') })) }); I.seat();
      for (const q of I.calls) {
        if (q.x < 2.2 * R || q.y < 2.2 * R || q.x > v.w - 2.2 * R || q.y > v.h - 2.2 * R) out.add(`${name}: the skull of road ${q.r + 1} is half outside the window`);
        for (const [x, y] of map.plots) { const [a, b] = v.toScreen(x, y); if (Math.hypot(a - q.x, b - q.y) < 2.4 * R) out.add(`${name}: the skull of road ${q.r + 1} lies on the building spot at ${x},${y}`); }
        for (const k in H.corner) { const c = H.corner[k], dx = Math.max(c.offsetLeft - q.x, 0, q.x - c.offsetLeft - c.offsetWidth), dy = Math.max(c.offsetTop - q.y, 0, q.y - c.offsetTop - c.offsetHeight); if (Math.hypot(dx, dy) < 2.2 * R) out.add(`${name}: the skull of road ${q.r + 1} is under the buttons in the corner (${k})`); }
      }
    }
    for (const q of H.calls) q.el.style.display = ''; return [...out];
  };

  /* The words of a skill keep clear of the button that improves it */
  T.skills = () => {
    const out = [], R = LS.ui.rem, line = document.createRange();
    for (const id of LS.heroOrder) { LS.save.hero(id).xp = 1e5; document.querySelector(`.head[data-id=${id}]`).click(); for (const row of document.querySelectorAll('.skill')) { const k = row.querySelector('.token.more:not(:disabled)'); if (!k) continue; const a = box(k), words = document.createTreeWalker(row, NodeFilter.SHOW_TEXT); while (words.nextNode()) { line.selectNodeContents(words.currentNode); for (const c of line.getClientRects()) if (Math.min(a.right, c.right) - Math.max(a.left, c.left) > 1 - .3 * R && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > -.1 * R) { out.push(`${id}: "${words.currentNode.textContent.trim().slice(0, 30)}" is under the button`); break; } } } }
    return out;
  };

  /* The ring of choices on every building spot of every map: each choice can be seen and pressed, also once the card beside it is open */
  T.rings = () => {
    const A = LS.app, b = A.battle, H = A.hud, P = b.plots[0], home = [P.x, P.y], out = new Set(), still = () => { for (const a of document.getAnimations()) try { a.finish(); } catch (e) { /* it never ends */ } }, spots = [];
    for (const [name, map] of T.maps()) for (const [x, y] of map.plots) spots.push([name, x, y]); b.coins = 1e6; H.root.classList.add('still');
    for (const [i, [name, x, y]] of spots.entries()) {
      P.x = x; P.y = y; P.tower = null; if (i % 3 === 2) { b.build(P.i, LS.towerOrder[i % 5]); if (i % 2) { b.upgrade(P.i); b.upgrade(P.i); } P.tower.x = x; P.tower.y = y; } H.open(P); H.ring.el.classList.add('open', 'ready'); still();
      const o = H.ring.opts, see = (q, when) => { const r = box(q.el), e = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2); if (r.left < -2 || r.top < -2 || r.right > innerWidth + 2 || r.bottom > innerHeight + 2) out.add(`${name}, spot ${x},${y}: "${q.label}" reaches out of the window`); else if (!e || !q.el.contains(e)) out.add(`${name}, spot ${x},${y}: "${q.label}" is covered by ${e ? e.className || e.id : 'nothing'}${when}`); };
      for (const q of o) see(q, ''); const q = o[i % o.length]; H.look(q, true); still(); see(q, ' once the card is open'); const c = box(H.ring.info); if (c.left < -1 || c.top < -1 || c.right > innerWidth + 1 || c.bottom > innerHeight + 1) out.add(`${name}, spot ${x},${y}: the card about "${q.label}" reaches out of the window`);
      const d = box(q.el), ox = Math.min(c.right, d.right) - Math.max(c.left, d.left), oy = Math.min(c.bottom, d.bottom) - Math.max(c.top, d.top); if (ox > 0 && oy > 0 && ox * oy > .34 * d.width * d.height) out.add(`${name}, spot ${x},${y}: the card lies on "${q.label}" itself`);
      const { el } = H.ring; H.close(); el.remove(); if (P.tower) { P.tower = null; }
    }
    [P.x, P.y] = home; return [...out];
  };

  /* The picture stories: on every page all words are in the window, none lies on others or under a button, and there is a way on and a way out */
  T.tales = async () => {
    const A = LS.app, out = [], still = () => { for (const a of document.getAnimations()) try { a.finish(); } catch (e) { /* it never ends */ } }, lap = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)), size = r => r.width * r.height;
    for (const Q of LS.story.TALES) {
      A.enter('tale', { id: Q.id, then() {} }); const root = A.node; await T.wait(40);
      for (let n = 0; n < Q.pages.length; n++) {
        for (let i = 0; i < 20 && root.querySelector('.panel:not(.on)'); i++) root.click(); root.querySelector('.turn .btn').classList.add('ready'); still(); await T.wait(30); still();
        const say = [...root.querySelectorAll('.cap,.say')].map(e => [e.textContent.slice(0, 34), box(e)]), press = [...root.querySelectorAll('.foot .btn')].map(e => [e.textContent, box(e)]), at = `story "${Q.title}", page ${n + 1}: `;
        for (const [i, [t, r]] of say.entries()) { if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.push(`${at}"${t}" reaches out of the window`); for (const [u, q] of say.slice(i + 1)) if (lap(r, q) > .06 * Math.min(size(r), size(q))) out.push(`${at}"${t}" and "${u}" lie on each other`); for (const [u, q] of press) if (lap(r, q) > 4) out.push(`${at}"${t}" lies under "${u}"`); }
        out.push(...T.see(at + 'on', '.tale .turn .btn'), ...T.see(at + 'Skip', '.tale .skip .btn')); if (n + 1 < Q.pages.length) { root.click(); await T.wait(430); }
      }
    } return out;
  };

  /* A talk: the longest sentences anybody says fit into their box, and the way out can be pressed whoever speaks */
  T.talk = async () => {
    const A = LS.app, out = [], all = []; for (let i = 0; i < LS.levels.length; i++) for (const when in LS.story.TALK[i]) for (const id of LS.heroOrder) all.push(...LS.story.talk(i, when, id));
    const long = who => all.filter(l => who(l[0])).sort((a, b) => b[1].length - a[1].length)[0], lines = [long(w => LS.heroes[w]), long(w => LS.foes[w]), long(w => !w || w === 'nib')].filter(Boolean); A.hud.quiet(); const t = A.speech = new LS.Talk(A, lines, () => { A.speech = null; A.view.release(); }); await T.wait(700);
    for (const [who, text] of lines) {
      if (t.text !== text) { out.push('the talk stops at: ' + t.text.slice(0, 40)); break; } t.next(); await T.wait(80); const r = box(document.querySelector('.speech .box')), p = document.querySelector('.speech p'), w = `${who || 'the storyteller'} (${text.length} letters)`;
      if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) out.push(w + ': the box reaches out of the window'); if (p.scrollHeight > p.clientHeight + 2) out.push(w + ': the words do not fit into the box'); out.push(...T.see(w + ': Skip', '.speech > .btn')); if (t.text === text && !t.gone) t.next(); await T.wait(420);
    }
    if (!t.gone) t.end(); await T.wait(700); return out;
  };

  /* What the bar at the bottom says about whoever was chosen: beside the buttons, not on them */
  T.bar = () => {
    const A = LS.app, b = A.battle, H = A.hud, wrong = {}, note = (what, name) => (wrong[what] = wrong[what] || []).push(name);
    const check = (name, sel) => {
      H.sel = sel; H.inform(); if (H.bar.hidden) { note('stays away', name); return; } for (const q of H.bar.getAnimations()) q.finish(); // it slides in
      const r = box(H.bar); if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) note('reaches out of the window', name); for (const k in H.corner) if (hit(r, box(H.corner[k]))) note(`lies on the buttons in the corner (${k})`, name);
    };
    for (const id in LS.foes) { b.spawn(id, 0, 300, 0); const f = b.foes.pop(); check(LS.foes[id].name, { foe: f }); } check('the hero', { unit: b.hero }); b.coins = 1e6; b.build(0, LS.towerOrder[0]); check('a tower', { tower: b.plots[0].tower }); H.sel = null; H.inform();
    return Object.entries(wrong).map(([what, l]) => `the bar about ${l.slice(0, 3).join(', ')}${l.length > 3 ? ` and ${l.length - 3} more` : ''} ${what}`);
  };

  /* Nobody talks over the name of a boss */
  T.boss = async () => {
    const A = LS.app, b = A.battle, H = A.hud, L = b.level.waves, g = L.flat().find(q => LS.foes[q.type].boss); b.wave = L.length; b.timer = null; b.spawn(g.type, g.road, 0, 0); let over = 0, name = 0, said = 0;
    for (const end = performance.now() + 9000; performance.now() < end && !(said && name);) { await wait(30); const e = document.querySelector('.balloon:not(.out)'), B = document.querySelector('.banner.show.big'); if (B) name++; if (e) said++; if (e && B && [...B.children].some(q => hit(box(q), box(e.firstChild)))) over++; }
    return [...name ? [] : ['the name of the boss never came'], ...over ? ['somebody talks over the name of the boss'] : []];
  };
}

(async () => {
  const b = await launch(); let bad = 0;
  for (const size of process.argv.length > 2 ? process.argv.slice(2) : USUAL) {
    const [w, h, t] = size.split(','), cx = await b.newContext({ viewport: { width: +w, height: +h }, hasTouch: !!t, isMobile: !!t, deviceScaleFactor: 1 }), p = await cx.newPage(), out = []; p.setDefaultTimeout(60000); p.on('pageerror', e => out.push('error: ' + (e.stack || e.message).slice(0, 300)));
    const ev = (f, a) => p.evaluate(f, a), add = async f => { out.push(...await f); };
    await p.goto(p.home); await p.waitForFunction(() => window.LS && LS.app && LS.app.node && !LS.app.busy); await ev(tools); await ev(() => { TOOLS.seen(); });
    await add(ev(async () => { LS.app.go('title'); await TOOLS.free(); return [...TOOLS.see('title: Play', '.page.title .sign .btn'), ...[1, 2, 3].flatMap(i => TOOLS.see('title: button ' + i, `.page.title .shelf > .token:nth-child(${i})`))]; }));
    await add(ev(async () => { LS.app.go('ending'); await TOOLS.free(); const v = document.querySelector('.ending .verse').getBoundingClientRect(), k = document.querySelector('.ending .row').getBoundingClientRect(), t = (LS.app.rot ? v.right > innerWidth + 1 || k.right > v.left + 1 : v.top < -1 || k.top < v.bottom - 1); return [...t ? ['the end: the words do not fit'] : [], ...TOOLS.see('the end: Back', '.ending .row .btn:first-child'), ...TOOLS.see('the end: Go and look', '.ending .row .btn:last-child')]; }));
    await add(ev(() => TOOLS.tales()));
    for (const at of [0, 11]) { await ev(async at => { LS.app.at = at; LS.app.go('map'); await TOOLS.free(); }, at); await add(ev(at => TOOLS.map(at), at)); }

    await add(ev(async () => { LS.pages.level(LS.app, LS.levels.length - 1); await TOOLS.wait(320); const r = [...TOOLS.see('level: To battle!', '.sheet.level .btn.go'), ...TOOLS.see('level: the hero', '.sheet.level .herochip'), ...TOOLS.see('level: how hard', '.sheet.level .seg')]; await TOOLS.shut(); return r; }));
    await add(ev(async () => { LS.pages.heroes(LS.app); await TOOLS.wait(320); document.querySelector('.head[data-id=bruna]').click(); await TOOLS.wait(120); const r = [...TOOLS.see('hall: Choose', '.sheet.heroes .left-side .btn'), ...TOOLS.see('hall: the last look', '.sheet.heroes .look:last-child .shot'), ...TOOLS.skills()]; await TOOLS.shut(); return r; }));
    await add(ev(async () => { LS.save.d.deep.run = null; LS.pages.deep(LS.app); await TOOLS.wait(320); const r = TOOLS.see('stair, the first time: Down', '.sheet.deep .btn.go'); await TOOLS.shut(); return r; }));
    await add(ev(async () => { const D = LS.dungeon; let r; for (let seed = 1; seed < 900; seed++) { r = D.start(seed); r.floor = 10; const F = D.floor(r); if (F.omen && F.boss) break; } r.relics = { heart: 1, lens: 2, moon: 1, star: 1 }; LS.save.d.deep.run = r; LS.pages.deep(LS.app); await TOOLS.wait(320); const q = TOOLS.see('stair, a boss and an omen: Down', '.sheet.deep .btn.go'); await TOOLS.shut(); return q; }));
    await add(ev(async () => { const r = []; LS.save.d.deep.run.stage = 'loot'; LS.pages.loot(LS.app, { joined: ['sable'], record: true, learned: { id: 'barley', from: { xp: 900, lv: 3 }, to: { xp: 2400, lv: 4, free: 1 } } }); await TOOLS.wait(900); for (let i = 1; i < 4; i++) r.push(...TOOLS.see('treasure ' + i, `.sheet.loot .card:nth-child(${i})`)); document.querySelector('.card').click(); r.push(...TOOLS.see('treasure: Down', '.sheet.loot .btn.go')); LS.save.d.deep.run.stage = 'fight'; await TOOLS.shut(); return r; }));
    await add(ev(async () => { LS.pages.settings(LS.app); await TOOLS.wait(320); const r = TOOLS.see('settings: the last button', '.sheet.settings .btn'); await TOOLS.shut(); return r; }));
    await add(ev(async () => { LS.pages.perks(LS.app); await TOOLS.wait(320); const r = [...TOOLS.see('upgrades: Learn', '.sheet.perks .learn .btn'), ...TOOLS.see('upgrades: the first row', '.sheet.perks .track .tier:nth-child(2)'), ...TOOLS.see('upgrades: the last row', '.sheet.perks .track .tier:last-child')]; await TOOLS.shut(); return r; }));
    await add(ev(async () => { LS.pages.book(LS.app, 'story'); await TOOLS.wait(420); const r = TOOLS.see('book: Watch', '.sheet.book .btn.go'); await TOOLS.shut(); return r; }));

    await ev(async () => { LS.app.go('battle', 4); await TOOLS.free(); LS.app.hud.lesson = -1; LS.app.hud.say(null); }); await add(ev(() => TOOLS.talk())); await add(ev(() => TOOLS.field())); await add(ev(() => TOOLS.rings())); await add(ev(() => TOOLS.bar())); await add(ev(() => TOOLS.boss()));
    await add(ev(async () => { LS.app.pause(true); await TOOLS.wait(320); const r = [...TOOLS.see('pause: Resume', '.sheet.pause .btn.go'), ...TOOLS.see('pause: Quit', '.sheet.pause .row .btn:last-child')]; LS.app.pause(false); await TOOLS.shut(); return r; }));
    await add(ev(async () => { LS.app.paused = true; LS.pages.result(LS.app, true, { joined: ['cinder', 'pip'], learned: { id: 'barley', from: { xp: 900, lv: 3 }, to: { xp: 2400, lv: 4, free: 1 } }, gain: 2, first: true }); await TOOLS.wait(320); const r = [...TOOLS.see('won: Next level', '.sheet.won .btn.go'), ...TOOLS.see('won: the last button', '.sheet.won .row .btn')]; await TOOLS.shut(); return r; }));
    await add(ev(async () => { LS.pages.result(LS.app, false, { ...TOOLS.advice(), learned: { id: 'barley', from: { xp: 900, lv: 3 }, to: { xp: 1400, lv: 3, free: 1 } } }); await TOOLS.wait(320); const r = [...TOOLS.see('lost: Try again', '.sheet.lost .btn.go'), ...TOOLS.see('lost: the last button', '.sheet.lost .row .btn:last-child')]; await TOOLS.shut(); return r; }));
    await add(ev(async () => { const run = LS.save.d.deep.run; run.floor = 12; run.relics = Object.fromEntries(Object.keys(LS.dungeon.RELICS).slice(0, 9).map(k => [k, 1])); LS.pages.fallen(LS.app, { ...TOOLS.advice(), run, cleared: 11, record: true, learned: { id: 'barley', from: { xp: 900, lv: 3 }, to: { xp: 2400, lv: 4, free: 1 } } }); await TOOLS.wait(320); const r = [...TOOLS.see('the run ends: Start a new run', '.sheet.lost .btn.go'), ...TOOLS.see('the run ends: the last button', '.sheet.lost .row .btn:last-child')]; await TOOLS.shut(); return r; }));
    const look = await ev(() => [LS.ui.rem, document.getElementById('stage').className, LS.app.view.w / LS.ui.rem, LS.app.view.h / LS.ui.rem]); console.log(`${w}x${h}${t ? ' touch' : ''}, ${look[2].toFixed(0)} x ${look[3].toFixed(0)} letters of ${look[0].toFixed(1)} px${look[1] ? ', ' + look[1] : ''}: ${out.length ? out.length + ' faults' : 'all fine'}`); for (const q of out) console.log('    ' + q); if (out.length) bad++; await cx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('the test itself broke: ' + e.stack); process.exit(2); });
