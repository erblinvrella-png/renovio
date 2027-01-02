/* Can every word be read? Photographs each page once without its words, and compares every text with what is really behind it: paper, stains, shadows and all.
     node tests/contrast.js                   a computer, a phone on its side, a phone held upright
     node tests/contrast.js 1280,720 …        only these windows; t means a touch screen
   Small words need 4.5 to 1, big ones 3 to 1. Words with an ink edge around them are left out, they can be read anywhere. Needs Playwright. */
const { launch } = require('./browser.js'), SMALL = 4.5, BIG = 3;
const RUN = 'const S = LS.save, G = S.d.deep; G.run = LS.dungeon.start(1234); G.run.floor = 4;', LEARNED = "{ id: 'maren', won: 400, from: { lv: 3, xp: 900, free: 0 }, to: { lv: 4, xp: 1500, free: 1 } }";
const PAGES = {
  title: ["LS.app.go('title')", 1200], map: ["LS.app.at = 2; LS.app.go('map')", 700], caves: ["LS.app.at = 12; LS.app.go('map')", 700], level: ['LS.pages.level(LS.app, 5)', 700], heroes: ["LS.save.d.heroes.bruna = { xp: 40000, up: [3, 2, 2, 1], tal: [1, 2, 0, 0] }; LS.pages.heroes(LS.app)", 700],
  enemies: ['LS.pages.book(LS.app)', 500], towers: ["LS.pages.book(LS.app, 'towers')", 500], stories: ["LS.pages.book(LS.app, 'story')", 700], upgrades: ['LS.pages.perks(LS.app)', 500], five: ["LS.pages.towers(LS.app, { foes: ['goblin', 'bat', 'ogre'], best: LS.towerFirst, done() {} })", 500], powers: ['LS.save.d.power.bolts = [3, 1, 0]; LS.pages.powers(LS.app, { might: 6, done() {} })', 500], settings: ['LS.pages.settings(LS.app)', 500], stair: [RUN + ' LS.pages.deep(LS.app)', 700],
  battle: ["LS.app.go('battle', 2)", 700], tip: ['LS.app.battle.coins = 9000; LS.app.hud.open(LS.app.battle.plots[2]); LS.app.hud.look(LS.app.hud.ring.opts[1], true)', 400], enemy: ["LS.app.hud.showFoe('troll')", 400], pause: ['LS.app.pause(true)', 500],
  victory: [`LS.ui.closeAll(); LS.app.battle.lives = 20; LS.pages.result(LS.app, true, { gain: 3, first: false, learned: ${LEARNED}, joined: ['bruna'] })`, 2000], defeat: [`LS.ui.closeAll(); LS.pages.result(LS.app, false, { ...LS.pages.advice(LS.app, { troll: 5 }), learned: ${LEARNED}, joined: [] })`, 700],
  cave: [RUN + " LS.ui.closeAll(); LS.app.go('battle', 'deep')", 700], treasure: [RUN + ` LS.dungeon.clear(G.run, 15); LS.app.hud.quiet(); LS.pages.loot(LS.app, { learned: ${LEARNED}, joined: [], record: true })`, 1100], over: [RUN + ` LS.ui.closeAll(); G.run.relics = { heart: 1, moon: 1 }; LS.pages.fallen(LS.app, { ...LS.pages.advice(LS.app, { ghoul: 5 }), run: G.run, cleared: 3, record: true, learned: ${LEARNED} })`, 900],
  talk: ["LS.ui.closeAll(); const A = LS.app; (A.speech = new LS.Talk(A, [['grub', 'Make way for the king!'], ['maren', 'No.']], () => { A.speech = null; A.view.release(); })).next()", 700], ending: ["if (LS.app.speech) LS.app.speech.end(); LS.app.go('ending')", 1300], tale: ["LS.app.go('tale', { id: 'harvest', then() {} })", 2400]
}, KEEP = new Set(['tip', 'enemy', 'pause']);

/* Everything that is written on the page right now, with its colour and its place */
function texts() {
  const out = [], walk = document.createTreeWalker(document.getElementById('ui'), NodeFilter.SHOW_TEXT), top = LS.ui.stack.length ? [...document.querySelectorAll('.veil')].pop() : null;
  for (let t; (t = walk.nextNode());) {
    const s = t.textContent.trim(), e = t.parentElement; if (!s || (top && !top.contains(e))) continue; const g = document.createRange(); g.selectNodeContents(t); const r = g.getBoundingClientRect(), c = getComputedStyle(e);
    let gone = c.visibility === 'hidden' || c.textShadow !== 'none' || r.width < 3 || r.height < 3 || r.x < 0 || r.y < 0 || r.right > innerWidth || r.bottom > innerHeight; for (let q = e; q && !gone; q = q.parentElement) { const v = getComputedStyle(q); gone = q.hidden || +v.opacity < .5 || q.matches('.unseen'); if (/auto|scroll|hidden/.test(v.overflowX + v.overflowY)) { const R = q.getBoundingClientRect(), fade = v.maskImage && v.maskImage !== 'none' ? 34 : 0; gone = gone || r.x < R.x - 1 || r.y < R.y + 1 - fade / 9 || r.right > R.right + 1 - (LS.app.rot ? fade : 0) || r.bottom > R.bottom + 1 - fade || (LS.app.rot && r.x < R.x + fade); } }
    if (gone) continue;
    out.push({ s: s.slice(0, 44), color: c.color, px: parseFloat(c.fontSize), bold: +c.fontWeight >= 700, r: [r.x, r.y, r.width, r.height].map(Math.round) });
  }
  return out;
}
/* How well they stand out from the photo */
async function measure([png, list]) {
  const im = new Image(); im.src = 'data:image/png;base64,' + png; await im.decode(); const k = document.createElement('canvas'), c = k.getContext('2d', { willReadFrequently: true }), u = im.width / innerWidth; k.width = im.width; k.height = im.height; c.drawImage(im, 0, 0);
  const lin = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, light = (r, g, b) => .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b);
  return list.map(q => { const [x, y, w, h] = q.r.map(v => v * u), d = c.getImageData(x, y, Math.max(1, w), Math.max(1, h)).data, l = []; for (let i = 0; i < d.length; i += 4) l.push(light(d[i], d[i + 1], d[i + 2])); l.sort((a, b) => a - b); const bg = l[l.length >> 1], ink = light(...q.color.match(/[\d.]+/g).map(Number)); return { ...q, v: (Math.max(bg, ink) + .05) / (Math.min(bg, ink) + .05) }; });
}
(async () => {
  const args = process.argv.slice(2), views = args.length ? args : ['1280,720', '844,390,t', '390,664,t'], b = await launch(), bad = [], errors = []; let n = 0;
  await Promise.all(views.map(async view => {
    const [width, height, t] = view.split(','), cx = await b.newContext({ viewport: { width: +width, height: +height }, hasTouch: !!t, isMobile: !!t, deviceScaleFactor: t ? 2 : 1 }), p = await cx.newPage(); p.on('pageerror', e => errors.push(view + ' ' + e.message)); await p.goto('file://' + require('path').join(__dirname, '..', 'index.html'));
    const free = () => p.waitForFunction(() => window.LS && LS.app && LS.app.node && !LS.app.busy && !document.getElementById('gate').classList.contains('shut'), null, { timeout: 60000 }); await free();
    await p.evaluate(() => { const S = LS.save.d; LS.app.keepPace = () => {}; S.all = true; for (const q of LS.story.TALES) S.tales[q.id] = 1; for (const k of 'sbf') for (let i = 0; i < LS.levels.length; i++) S.tales[k + i] = 1; for (let i = 0; i < 7; i++) S.stars[i] = { 1: 3 }; for (const f in LS.foes) S.seen[f] = 1; });
    for (const [name, [js, ms]] of Object.entries(PAGES)) {
      if (!KEEP.has(name) && !js.includes('closeAll')) await p.evaluate(() => LS.ui.closeAll()); await p.evaluate(`{ ${js} }`); await p.waitForTimeout(350); await free(); await p.waitForTimeout(ms);
      const list = await p.evaluate(texts), bare = await p.addStyleTag({ content: '#ui *, #ui *::before, #ui *::after { color: transparent !important; transition: none !important; }' }); await p.waitForTimeout(80); const png = (await p.screenshot()).toString('base64'); await bare.evaluate(e => e.remove());
      for (const q of await p.evaluate(measure, [png, list])) { n++; if (q.v < (q.px >= 24 || (q.px >= 18.6 && q.bold) ? BIG : SMALL)) bad.push([q.v, view, name, q]); }
    }
    await cx.close();
  }));
  bad.sort((a, c) => a[0] - c[0]); console.log(`${n} texts measured, ${bad.length} hard to read, ${errors.length} errors`); for (const e of errors) console.log('  ' + e); for (const [v, view, name, q] of bad.slice(0, 40)) console.log(`  ${v.toFixed(1)}  ${view}  ${name}: "${q.s}"  ${Math.round(q.px)} px  ${q.color}`);
  await b.close(); process.exitCode = bad.length || errors.length ? 1 : 0;
})();
