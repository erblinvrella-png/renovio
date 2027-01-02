/* Does everything fit, whatever the window looks like? Opens every kind of page in each size and looks for what cannot be seen or pressed without scrolling.
     node tests/sizes.js                          all the usual sizes, everything
     node tests/sizes.js 1280,720 390,664,t …     only these; t means a touch screen, and one that is higher than wide is a phone held upright
     node tests/sizes.js sweep [1/3]              hundreds of sizes, only the sheets, the maps and the fields: finds the gaps between the steps of the layout; 1/3 is the first of three parts
     node tests/sizes.js turn [390,664-750,340 …] opens everything on a phone, turns it, looks again, and turns it back
   (needs Playwright; other browsers: see browser.js) */
const { launch } = require('./browser.js');
const USUAL = [
  '1280,720', '1366,650', '1920,950', '1024,768', '2560,1080',  // computers
  '1200,609', '860,760', '720,900', '1366,480',                 // the playable page, a window beside something else, a very low one
  '1180,820,t', '820,1180,t',                                   // a tablet
  '844,390,t', '844,340,t', '932,430,t', '956,440,t', '956,390,t', '812,375,t', '740,360,t', '667,331,t', '568,320,t', '844,300,t', // phones on their side, with and without the bars of the browser
  '390,664,t', '390,844,t', '375,548,t', '360,560,t', '440,830,t' // phones held upright
], WIDE = [480, 520, 568, 600, 640, 667, 700, 740, 780, 812, 844, 874, 896, 932, 956, 990, 1024, 1100, 1200, 1366, 1600, 1920, 2560], HIGH = [300, 320, 331, 340, 360, 375, 384, 390, 402, 412, 430, 440, 460, 480, 500, 520, 540, 552, 560, 580, 620, 680, 760];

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
  const still = () => { for (const a of document.getAnimations()) try { a.finish(); } catch (e) { /* it never ends */ } }; T.still = still;
  T.see = (name, sel) => { const e = [...document.querySelectorAll(sel)].filter(e => e.offsetHeight).pop(); if (!e) return [name + ': not there']; const [cut, under] = T.hidden(e); return cut > 6 || under ? [`${name}: ${cut}% cut off, ${under}% cannot be pressed`] : []; };
  T.shut = async () => { for (const q of LS.ui.stack.slice()) q.close(); await wait(280); for (const e of document.querySelectorAll('.veil')) e.remove(); LS.ui.stack.length = 0; };
  T.title = () => [...T.see('title: Play', '.page.title .sign .btn'), ...[1, 2, 3].flatMap(i => T.see('title: button ' + i, `.page.title .shelf > .token:nth-child(${i})`))];
  T.end = () => { const v = box(document.querySelector('.ending .verse')), k = box(document.querySelector('.ending .row')), t = LS.app.rot ? v.right > innerWidth + 1 || k.right > v.left + 1 : v.top < -1 || k.top < v.bottom - 1; return [...t ? ['the end: the words do not fit'] : [], ...T.see('the end: Back', '.ending .row .btn:first-child'), ...T.see('the end: Go and look', '.ending .row .btn:last-child')]; };
  /* The longest advice there is after a lost battle */
  T.advice = () => Object.keys(LS.foes).map(id => LS.pages.advice(LS.app, { [id]: 5 })).sort((a, b) => b.tip.length - a.tip.length)[0];
  T.seen = () => { const S = LS.save.d; S.all = true; for (const t of LS.story.TALES) S.tales[t.id] = 1; for (const k of 'sbf') for (let i = 0; i < LS.levels.length; i++) S.tales[k + i] = 1; for (const f in LS.foes) S.seen[f] = 1; LS.app.keepPace = () => {}; };
  const hit = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2;

  /* Every sheet in its fullest form, and what has to be in reach on it */
  const SHEETS = () => {
    const A = LS.app, P = LS.pages, D = LS.dungeon, S = LS.save.d, learned = { id: 'barley', from: { xp: 900, lv: 3 }, to: { xp: 2400, lv: 4, free: 1 } };
    const deep = (floor, stage) => { let r; for (let seed = 1; seed < 900; seed++) { r = D.start(seed); r.floor = floor; const F = D.floor(r); if (F.omen && F.boss) break; } r.relics = { heart: 1, lens: 2, moon: 1, star: 1 }; r.stage = stage; return S.deep.run = r; };
    return {
      map: {
        level: [() => P.level(A, LS.levels.length - 1), { 'To battle!': '.btn.go', 'the hero': '.herochip', 'how hard': '.seg' }],
        hall: [() => { P.heroes(A); document.querySelector('.head[data-id=bruna]').click(); }, { Choose: '.left-side .btn', 'the last look': '.look:last-child .shot' }],
        'stair, the first time': [() => { S.deep.run = null; P.deep(A); }, { Down: '.btn.go' }],
        'stair, a boss and an omen': [() => { deep(10, 'fight'); P.deep(A); }, { Down: '.btn.go', 'the hero': '.herochip' }],
        treasure: [() => { deep(10, 'loot'); P.loot(A, { joined: ['sable'], record: true, learned }); document.querySelector('.card').click(); }, { Down: '.btn.go', 'Rest first': '.btn.plain', 'treasure 1': '.card:nth-child(1)', 'treasure 2': '.card:nth-child(2)', 'treasure 3': '.card:nth-child(3)' }],
        settings: [() => P.settings(A), { 'the last button': '.wipe .btn', 'the first slider': '.slide' }],
        'five towers': [() => P.towers(A, { foes: ['goblin', 'bat', 'ogre'], best: LS.towerFirst, done() {} }), { Ready: '.deal .btn.go', Recommended: '.deal .btn:first-child', 'the first tower': '.tile:first-child', 'the last tower': '.tile:last-child', 'the last place': '.berth:last-child' }],
        'the powers': [() => P.powers(A, { might: 12, done() {} }), { Learn: '.deal .btn.go', 'the first power': '.tile:first-child', 'the last power': '.tile:last-child', 'the last place': '.berth:last-child' }],
        upgrades: [() => P.perks(A), { Learn: '.deal .btn.go', 'the first tower': '.tile:first-child', 'the last tower': '.tile:last-child' }],
        'book, enemies': [() => P.book(A, 'foes'), { 'the first one': '.head:first-child', 'its picture': '.stand' }],
        'book, story': [() => P.book(A, 'story'), { Watch: '.btn.go' }]
      },
      battle: {
        pause: [() => P.pause(A), { Resume: '.btn.go', Quit: '.row .btn:last-child' }],
        won: [() => P.result(A, true, { joined: ['cinder', 'pip'], learned, gain: 2, first: true }), { 'Next level': '.btn.go', 'the last button': '.row .btn:last-child' }],
        lost: [() => P.result(A, false, { ...T.advice(), learned: { ...learned, to: { xp: 1400, lv: 3, free: 1 } } }), { 'Try again': '.btn.go', 'On Easy': '.again .plain', 'the last button': '.row .btn:last-child' }],
        'the run ends': [() => { const run = deep(12, 'fight'); run.relics = Object.fromEntries(Object.keys(D.RELICS).slice(0, 9).map(k => [k, 1])); P.fallen(A, { ...T.advice(), run, cleared: 11, record: true, learned }); }, { 'Start a new run': '.btn.go', 'the last button': '.row .btn:last-child' }]
      }
    };
  };
  /* Nothing in a sheet is wider than its place: it would be cut off, or move sideways under the finger */
  T.wide = name => [...document.querySelectorAll('.veil:last-child .sheet .body, .veil:last-child .sheet .heads, .veil:last-child .sheet .facts, .veil:last-child .sheet .scroll')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => `${name}: ${e.className.split(' ')[0]} is ${e.scrollWidth - e.clientWidth} px too wide inside`);
  T.sheets = async (page, quick) => {
    const out = [], clear = () => { LS.ui.stack.length = 0; for (const e of document.querySelectorAll('.veil')) { LS.ui.quit(e); e.remove(); } };
    for (const [name, [open, look]] of Object.entries(SHEETS()[page])) {
      open(); await wait(30); still(); await wait(10);
      for (const [what, sel] of Object.entries(look)) out.push(...T.see(`${name}: ${what}`, '.veil:last-child .sheet ' + sel)); out.push(...T.wide(name)); if (name === 'hall' && !quick) out.push(...T.skills()); clear();
    }
    return out;
  };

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
    for (const id of LS.heroOrder) { LS.save.hero(id).xp = 1e5; document.querySelector(`.head[data-id=${id}]`).click(); for (const row of document.querySelectorAll('.skill')) { const k = row.querySelector('.add:not(:disabled)'); if (!k) continue; const a = box(k), words = document.createTreeWalker(row, NodeFilter.SHOW_TEXT); while (words.nextNode()) { line.selectNodeContents(words.currentNode); for (const c of line.getClientRects()) if (Math.min(a.right, c.right) - Math.max(a.left, c.left) > 1 - .3 * R && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > -.1 * R) { out.push(`${id}: "${words.currentNode.textContent.trim().slice(0, 30)}" is under the button`); break; } } } }
    return out;
  };

  /* The ring of choices on every building spot of every map: each choice can be seen and pressed, also once the card beside it is open */
  T.rings = () => {
    const A = LS.app, b = A.battle, H = A.hud, P = b.plots[0], home = [P.x, P.y], out = new Set(), spots = [], five = b.five;
    for (const [name, map] of T.maps()) for (const [x, y] of map.plots) spots.push([name, x, y]); b.coins = 1e6; H.root.classList.add('still');
    for (const [i, [name, x, y]] of spots.entries()) {
      P.x = x; P.y = y; P.tower = null; if (i % 3 === 2) { b.five = [LS.towerOrder[i % 12]]; b.build(P.i, b.five[0]); b.five = five; if (i % 2) { b.upgrade(P.i); b.upgrade(P.i); } P.tower.x = x; P.tower.y = y; } H.open(P); H.ring.el.classList.add('open', 'ready'); still();
      const o = H.ring.opts, see = (q, when) => { const r = box(q.el), e = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2); if (r.left < -2 || r.top < -2 || r.right > innerWidth + 2 || r.bottom > innerHeight + 2) out.add(`${name}, spot ${x},${y}: "${q.label}" reaches out of the window`); else if (!e || !q.el.contains(e)) out.add(`${name}, spot ${x},${y}: "${q.label}" is covered by ${e ? e.className || e.id : 'nothing'}${when}`); };
      for (const q of o) see(q, ''); const q = o[i % o.length]; H.look(q, true); still(); see(q, ' once the card is open'); const c = box(H.ring.info); if (c.left < -1 || c.top < -1 || c.right > innerWidth + 1 || c.bottom > innerHeight + 1) out.add(`${name}, spot ${x},${y}: the card about "${q.label}" reaches out of the window`);
      const d = box(q.el), ox = Math.min(c.right, d.right) - Math.max(c.left, d.left), oy = Math.min(c.bottom, d.bottom) - Math.max(c.top, d.top); if (ox > 0 && oy > 0 && ox * oy > .34 * d.width * d.height) out.add(`${name}, spot ${x},${y}: the card lies on "${q.label}" itself`);
      const { el } = H.ring; H.close(); el.remove(); if (P.tower) { P.tower = null; }
    }
    [P.x, P.y] = home; return [...out];
  };

  /* The picture stories: on every page all words are in the window, none lies on others or under a button, and there is a way on and a way out */
  const lap = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)), whole = () => { const root = LS.app.node; for (let i = 0; i < 20 && root.querySelector('.panel:not(.on)'); i++) root.click(); root.querySelector('.turn .btn').classList.add('ready'); };
  T.leaf = at => {
    const root = LS.app.node, out = [], size = r => r.width * r.height, over = r => r.left < -2 || r.top < -2 || r.right > innerWidth + 2 || r.bottom > innerHeight + 2, say = [...root.querySelectorAll('.cap,.say')].map(e => [e.textContent.slice(0, 34), box(e)]), press = [...root.querySelectorAll('.foot .btn')].map(e => [e.textContent, box(e)]);
    for (const [i, [t, r]] of say.entries()) { if (over(r)) out.push(`${at}"${t}" reaches out of the window`); for (const [u, q] of say.slice(i + 1)) if (lap(r, q) > .06 * Math.min(size(r), size(q))) out.push(`${at}"${t}" and "${u}" lie on each other`); for (const [u, q] of press) if (lap(r, q) > 4) out.push(`${at}"${t}" lies under "${u}"`); }
    if ([...root.querySelectorAll('.panel')].some(e => over(box(e)))) out.push(at + 'a picture reaches out of the window');
    for (const e of root.querySelectorAll('.cap')) { const c = e.classList, a = box(e), b = box(e.closest('.panel')), em = parseFloat(getComputedStyle(e).fontSize), gap = LS.app.rot ? [a.top - b.top, a.bottom - b.bottom, a.right - b.right, a.left - b.left] : [a.left - b.left, a.right - b.right, a.top - b.top, a.bottom - b.bottom], far = Math.max(Math.abs(gap[c.contains('tl') || c.contains('bl') ? 0 : 1]), Math.abs(gap[c.contains('tl') || c.contains('tr') ? 2 : 3])); if (far > em) out.push(at + `the caption "${e.textContent.slice(0, 24)}" is ${Math.round(far)} px away from its corner`); } return [...out, ...T.see(at + 'on', '.tale .turn .btn'), ...T.see(at + 'Skip', '.tale .skip .btn')];
  };
  T.story = async (id, k) => { LS.app.enter('tale', { id, then() {} }); await wait(40); for (let n = 0; n < k; n++) { whole(); LS.app.node.click(); await wait(430); } whole(); };
  T.tales = async () => { const out = []; for (const Q of LS.story.TALES) for (let n = 0; n < Q.pages.length; n++) { if (n) { LS.app.node.click(); await wait(430); whole(); } else await T.story(Q.id, 0); still(); await wait(30); still(); out.push(...T.leaf(`story "${Q.title}", page ${n + 1}: `)); } return out; };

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
    for (const id in LS.foes) { b.spawn(id, 0, 300, 0); const f = b.foes.pop(); check(LS.foes[id].name, { foe: f }); } check('the hero', { unit: b.hero }); for (const art in LS.Hud.SOLDIER) check(LS.Hud.SOLDIER[art], { unit: { id: art, art, kind: art, wall: art === 'wall', dmg: [10, 20], rate: 1, armour: .2, range: 0, hp: 900, max: 1200 } }); b.coins = 1e6; b.build(0, LS.towerOrder[0]); check('a tower', { tower: b.plots[0].tower }); H.sel = null; H.inform();
    return Object.entries(wrong).map(([what, l]) => `the bar about ${l.slice(0, 3).join(', ')}${l.length > 3 ? ` and ${l.length - 3} more` : ''} ${what}`);
  };

  /* For a phone that is turned while something is open: [name, how to open it, what has to be right, how to put it away] */
  T.TURNS = {
    title: () => [['title', () => {}, T.title]], ending: () => [['the end', () => {}, T.end]],
    tale: () => LS.story.TALES.flatMap(Q => Q.pages.map((_, k) => [`story "${Q.title}", page ${k + 1}`, () => T.story(Q.id, k), () => T.leaf('')])),
    map: () => [['the map', () => {}, () => T.map(LS.app.at)], ...LS.app.at ? [] : sheeted('map')],
    battle: () => [['the field', () => {}, () => [...T.field(), ...T.bar()]], ...LS.app.battle.plots.map(p => ['the ring on spot ' + (p.i + 1), () => { const H = LS.app.hud; H.open(p); H.ring.el.classList.add('open', 'ready'); H.look(H.ring.opts[p.i % H.ring.opts.length], true); }, ring, () => { const H = LS.app.hud; if (H.ring) { const { el } = H.ring; H.close(); el.remove(); } }]),
      ['a talk', () => { const A = LS.app; A.hud.quiet(); (A.speech = new LS.Talk(A, LS.story.talk(4, 'boss', 'maren'), () => { A.speech = null; A.view.release(); })).next(); }, () => { const r = box(document.querySelector('.speech .box')); return [...r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight ? ['the box reaches out of the window'] : [], ...T.see('Skip', '.speech > .btn')]; }, () => { const t = LS.app.speech; if (t && !t.gone) t.end(); return wait(700); }], ...sheeted('battle')]
  };
  const clear = () => { LS.ui.stack.length = 0; for (const e of document.querySelectorAll('.veil')) { LS.ui.quit(e); e.remove(); } LS.app.paused = false; };
  const sheeted = page => Object.entries(SHEETS()[page]).map(([name, [open, look]]) => [name, () => { LS.app.paused = page === 'battle'; open(); }, () => Object.entries(look).flatMap(([what, sel]) => T.see(what, '.veil:last-child .sheet ' + sel)), clear]);
  const ring = () => { const H = LS.app.hud, out = [], over = r => r.left < -2 || r.top < -2 || r.right > innerWidth + 2 || r.bottom > innerHeight + 2; if (!H.ring) return ['it is gone']; for (const q of H.ring.opts) { const r = box(q.el), e = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2); if (over(r)) out.push(`"${q.label}" reaches out of the window`); else if (!e || !q.el.contains(e)) out.push(`"${q.label}" is covered`); } if (over(box(H.ring.info))) out.push('the card reaches out of the window'); return out; };

  /* Nobody talks over the name of a boss */
  T.boss = async () => {
    const A = LS.app, b = A.battle, H = A.hud, L = b.level.waves, g = L.flat().find(q => LS.foes[q.type].boss); b.wave = L.length; b.timer = null; b.spawn(g.type, g.road, 0, 0); let over = 0, name = 0, said = 0;
    for (const end = performance.now() + 9000; performance.now() < end && !(said && name);) { await wait(30); const e = document.querySelector('.balloon:not(.out)'), B = document.querySelector('.banner.show.big'); if (B) name++; if (e) said++; if (e && B && [...B.children].some(q => hit(box(q), box(e.firstChild)))) over++; }
    return [...name ? [] : ['the name of the boss never came'], ...over ? ['somebody talks over the name of the boss'] : []];
  };
}

/* One window, pulled into hundreds of sizes */
async function sweep(b, part, of) {
  const all = HIGH.flatMap(h => WIDE.filter(w => w > h * 1.12).map(w => [w, h])), mine = all.filter((_, i) => i % of === part - 1), faults = new Map(), cx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }), p = await cx.newPage(); p.setDefaultTimeout(60000);
  const note = (what, size) => { if (!faults.has(what)) faults.set(what, []); faults.get(what).push(size); }; p.on('pageerror', e => note('error: ' + (e.stack || e.message).slice(0, 300), ''));
  await p.goto(p.home); await p.waitForFunction(() => window.LS && LS.app && LS.app.node && !LS.app.busy); await p.evaluate(tools); await p.evaluate(() => TOOLS.seen());
  for (const page of ['kingdom', 'below', 'battle']) {
    await p.evaluate(async page => { if (page === 'battle') LS.app.go('battle', 4); else { LS.app.at = page === 'below' ? 11 : 0; LS.app.go('map'); } await TOOLS.free(); if (page === 'battle') { LS.app.hud.lesson = -1; LS.app.hud.say(null); LS.app.paused = true; } }, page);
    for (const [w, h] of mine) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(60); const [out, look] = await p.evaluate(async page => { const out = page === 'battle' ? [...TOOLS.field(), ...TOOLS.bar(), ...await TOOLS.sheets('battle', true)] : [...TOOLS.map(page === 'below' ? 11 : 0), ...page === 'below' ? [] : await TOOLS.sheets('map', true)]; if (page === 'battle') LS.app.paused = true; return [out, document.getElementById('stage').className]; }, page); for (const q of out) note(q.replace(/\d+% cut off, \d+% cannot/, 'cut off or cannot'), `${w}x${h}${look ? ' (' + look + ')' : ''}`); }
  }
  console.log(`${mine.length} sizes: ${faults.size ? faults.size + ' faults' : 'all fine'}`); for (const [what, l] of faults) console.log(`    ${what}: in ${l.length} sizes, ${l.slice(0, 4).join(', ')}`); await cx.close(); await b.close(); process.exit(faults.size ? 1 : 0);
}

/* One phone, turned while something is open: from upright to its side, and back */
async function turn(b, pairs) {
  let n = 0, bad = 0;
  for (const pair of pairs.length ? pairs : ['390,664-750,340', '390,844-844,390', '360,560-640,280', '440,830-956,380']) {
    const [up, side] = pair.split('-').map(q => q.split(',').map(Number)), cx = await b.newContext({ viewport: { width: up[0], height: up[1] }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }), p = await cx.newPage(), errs = []; p.setDefaultTimeout(60000); p.on('pageerror', e => errs.push('error: ' + (e.stack || e.message).slice(0, 300)));
    await p.goto(p.home); await p.waitForFunction(() => window.LS && LS.app && LS.app.node && !LS.app.busy); await p.evaluate(tools); await p.evaluate(() => TOOLS.seen()); const size = async ([width, height]) => { await p.setViewportSize({ width, height }); await p.waitForTimeout(120); };
    for (const [page, arg] of [['title'], ['ending'], ['tale'], ['map', 0], ['map', 11], ['battle', 4]]) {
      await p.evaluate(async ([page, arg]) => { if (page === 'map') LS.app.at = arg; if (page !== 'tale') { LS.app.go(page, arg); await TOOLS.free(); } if (page === 'battle') { LS.app.hud.lesson = -1; LS.app.hud.say(null); } window.TURN = TOOLS.TURNS[page](); }, [page, arg]);
      for (const [i, name] of (await p.evaluate(() => TURN.map(q => q[0]))).entries()) for (const [from, to] of [[up, side], [side, up]]) {
        n++; await size(from); await p.evaluate(async i => { await TURN[i][1](); await TOOLS.wait(60); }, i); await size(to); const out = await p.evaluate(async i => { TOOLS.still(); await TOOLS.wait(30); const out = TURN[i][2](); if (TURN[i][3]) await TURN[i][3](); return out; }, i); out.push(...errs.splice(0)); if (out.length) { bad++; console.log(`${name}, ${from.join('x')} turned to ${to.join('x')}: ${out.slice(0, 4).join('; ')}`); }
      }
    }
    await cx.close();
  }
  console.log(`${n} turns of the phone: ${bad ? bad + ' with faults' : 'all fine'}`); await b.close(); process.exit(bad ? 1 : 0);
}

(async () => {
  const b = await launch(); let bad = 0; if (process.argv[2] === 'sweep') return sweep(b, ...(process.argv[3] || '1/1').split('/').map(Number)); if (process.argv[2] === 'turn') return turn(b, process.argv.slice(3));
  for (const size of process.argv.length > 2 ? process.argv.slice(2) : USUAL) {
    const [w, h, t] = size.split(','), cx = await b.newContext({ viewport: { width: +w, height: +h }, hasTouch: !!t, isMobile: !!t, deviceScaleFactor: 1 }), p = await cx.newPage(), out = []; p.setDefaultTimeout(60000); p.on('pageerror', e => out.push('error: ' + (e.stack || e.message).slice(0, 300)));
    const ev = (f, a) => p.evaluate(f, a), add = async f => { out.push(...await f); };
    await p.goto(p.home); await p.waitForFunction(() => window.LS && LS.app && LS.app.node && !LS.app.busy); await ev(tools); await ev(() => { TOOLS.seen(); });
    await add(ev(async () => { LS.app.go('title'); await TOOLS.free(); return TOOLS.title(); }));
    await add(ev(async () => { LS.app.go('ending'); await TOOLS.free(); return TOOLS.end(); }));
    await add(ev(() => TOOLS.tales()));
    for (const at of [0, 11]) { await ev(async at => { LS.app.at = at; LS.app.go('map'); await TOOLS.free(); }, at); await add(ev(at => TOOLS.map(at), at)); }

    await add(ev(() => TOOLS.sheets('map')));
    await ev(async () => { LS.app.go('battle', 4); await TOOLS.free(); LS.app.hud.lesson = -1; LS.app.hud.say(null); }); await add(ev(() => TOOLS.talk())); await add(ev(() => TOOLS.field())); await add(ev(() => TOOLS.rings())); await add(ev(() => TOOLS.bar())); await add(ev(() => TOOLS.boss()));
    await add(ev(async () => { LS.app.pause(true); const r = await TOOLS.sheets('battle'); LS.app.pause(false); return r; }));
    const look = await ev(() => [LS.ui.rem, document.getElementById('stage').className, LS.app.view.w / LS.ui.rem, LS.app.view.h / LS.ui.rem]); console.log(`${w}x${h}${t ? ' touch' : ''}, ${look[2].toFixed(0)} x ${look[3].toFixed(0)} letters of ${look[0].toFixed(1)} px${look[1] ? ', ' + look[1] : ''}: ${out.length ? out.length + ' faults' : 'all fine'}`); for (const q of out) console.log('    ' + q); if (out.length) bad++; await cx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('the test itself broke: ' + e.stack); process.exit(2); });
