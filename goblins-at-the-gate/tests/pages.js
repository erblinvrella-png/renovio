/* Chooses, learns and forgets on the pages as a person does: with real clicks (or taps), and a little with the keyboard.
   node tests/pages.js [chromium|firefox|webkit] [1280x720,844x390] */
const path = require('path'), T = require('./browser.js'), sizes = (process.argv[3] || '1280x720,844x390').split(',').map(s => s.split('x').map(Number));
const SAVE = { stars: { 0: [3, 2], 1: [3, 2], 2: [3], 3: [2], 4: [2], 5: [1] }, runes: 30, hero: 'maren', heroes: { maren: { xp: 4000 }, wren: { xp: 900 } }, learned: 99, tales: Object.fromEntries(['harvest', 'barrel', 'washing', 'lid', 'silk', 'oath', 'warm', 'stair', ...[...'sbfe'].flatMap(k => Array.from({ length: 15 }, (_, i) => k + i))].map(k => [k, 1])) };
(async () => {
  const b = await T.launch(); let all = 0, good = 0; const bad = [];
  for (const [W, H] of sizes) {
    const touch = W < 1000, c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: touch }), p = await c.newPage(), at = `${W}x${H}`, ok = (v, what) => { all++; if (v) good++; else bad.push(at + ' ' + what); };
    p.on('pageerror', e => ok(false, 'error: ' + (e.stack || e.message).slice(0, 300))); p.on('console', m => m.type() === 'error' && ok(false, 'console: ' + m.text().slice(0, 200)));
    await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.evaluate(s => localStorage.setItem('goblins-at-the-gate-v1', s), JSON.stringify(SAVE)); await p.reload(); // no start script: with one, the browser forgets what a local file has saved
    const idle = () => p.waitForFunction(() => window.LS && LS.app && LS.app.node && !LS.app.busy, null, { timeout: 60000 }); await idle(); await p.evaluate(() => LS.app.go('map')); await p.waitForTimeout(300); await idle();
    const tap = async (s, n = 0) => { const q = p.locator(s).nth(n); await q.scrollIntoViewIfNeeded({ timeout: 4000 }); await (touch ? q.tap({ timeout: 4000 }) : q.click({ timeout: 4000 })); await p.waitForTimeout(60); }, text = s => p.locator(s).first().innerText(), S = (f, a) => p.evaluate(`(${f})(${JSON.stringify(a ?? null)})`), open = async s => p.waitForSelector(s, { timeout: 4000 }), gone = async s => p.waitForFunction(q => !document.querySelector(q), s, { timeout: 4000 }).then(() => true, () => false);
    const step = async (name, f) => { try { await f(); } catch (e) { ok(false, name + ': ' + e.message.split('\n')[0].slice(0, 200)); await p.evaluate(() => { document.querySelectorAll('.veil .x, .veil [aria-label="Close"]').forEach(x => x.click()); }); await p.waitForTimeout(300); } };

    /* Five towers for a battle */
    await step('towers', async () => {
      await S('() => LS.pages.level(LS.app, 4)'); await open('.kitrow .five'); await tap('.kitrow .five'); await open('.choose.towers'); const five = () => S('() => LS.save.five()'), had = await five();
      const out = await S('() => LS.towerOrder.filter(k => !LS.save.five().includes(k))'), [a, z] = out; ok(had.length === 5 && out.length === 7, 'five towers come along, seven stay at home');
      await tap(`.tile[data-id=${a}]`); ok(await text('.about h3') === await S('k => LS.towers[k].name', a), 'the tower that was tapped is shown'); await tap('.model .btn'); ok(await p.locator('.rack.ask').count() === 1, 'a full beam asks who stays at home'); ok((await five()).join() === had.join(), 'nothing has changed yet');
      await tap('.berth', 1); let now = await five(); ok(now.includes(a) && now.length === 5 && had.filter(k => now.includes(k)).length === 4, 'the newcomer takes one place'); ok(await p.locator('.rack.ask').count() === 0, 'and the beam is calm again');
      await tap(`.tile[data-id=${a}]`); await tap('.model .btn'); ok((await five()).join() === now.join(), 'an unfinished choice is not saved'); ok(await p.locator('.deal .btn.go').isDisabled(), 'and nobody is ready yet'); await tap(`.tile[data-id=${z}]`); await tap('.model .btn'); now = await five(); ok(now.includes(z) && !now.includes(a) && now.length === 5, 'an empty place is filled at once');
      await tap('.deal .btn', 0); now = await five(); const best = await S('() => LS.levels[4].five'); ok([...now].sort().join() === [...best].sort().join(), 'the recommended five: ' + now + ' / ' + best); await tap('.deal .btn.go'); ok(await gone('.choose.towers'), 'Ready closes the page');
      const say = await p.locator('.kitrow .five').getAttribute('aria-label'), names = await S('() => LS.save.five().map(k => LS.towers[k].name)'); ok(names.every(n => say.includes(n)), 'the level card shows the new five');
    });
    /* Powers */
    await step('powers', async () => {
      await tap('.kitrow .three'); await open('.choose.powers'); const pw = id => S('k => LS.save.power(k)', id), runes = () => S('() => LS.save.runes()'), r0 = await runes(), three = () => S('() => LS.save.three()');
      await tap('.tile[data-id=bolts]'); ok(!await pw('bolts') || !(await pw('bolts'))[0], 'a new power is not known'); await tap('.deal .btn.go'); ok((await pw('bolts'))[0] === 1 && await runes() === r0 - await S('() => LS.powerLearn'), 'learning costs runes'); await tap('.deal .btn.go'); ok((await pw('bolts'))[0] === 2, 'a second step');
      await tap('.rung.next .fork', 1); await tap('.deal .btn.go'); const q = await pw('bolts'); ok(q[0] === 3 && q[1] === 1, 'the chosen side of the fork is learned: ' + q); await tap('.rung.got .fork', 0); ok((await pw('bolts'))[1] === 0, 'and may be changed later'); const r1 = await runes(); await tap('.about .undo'); ok((await pw('bolts'))[0] === 2 && await runes() > r1, 'a step back gives the runes back');
      const had = await three(); await tap('.deal .btn', 0); ok(await p.locator('.rack.ask').count() === 1, 'the beam asks'); await tap('.berth', 0); const now = await three(); ok(now.includes('bolts') && !now.includes(had[0]) && now.length === 3, 'it takes the first place: ' + now); await p.keyboard.press('Escape'); ok(await gone('.choose.powers'), 'Escape closes the page'); await p.keyboard.press('Escape'); await gone('.level');
    });
    /* Stars */
    await step('stars', async () => {
      await S('() => LS.pages.perks(LS.app)'); await open('.choose.stars'); const pts = () => S('() => LS.save.points()'), line = k => S('k => LS.starLine(LS.save.d.perks, k)', k), p0 = await pts(); ok(p0 > 5, 'there are stars to spend: ' + p0);
      await tap('.tile[data-id=thorn]'); for (let i = 0; i < 2; i++) await tap('.deal .btn.go'); await tap('.rung.next .fork', 1); await tap('.deal .btn.go'); const l = await line('thorn'); ok(l[0] === 3 && l[1] === 1, 'three steps, and the second side of the fork: ' + l); ok(await pts() === p0 - 4, 'they cost 1, 1 and 2 stars'); await tap('.about .undo'); ok((await line('thorn'))[0] === 2 && await pts() === p0 - 2, 'a step back');
      await tap('.foot2 .btn'); ok(await pts() === p0 && (await line('thorn'))[0] === 0, 'all stars back'); await tap('.sheet .x, .sheet [aria-label="Close"]'); ok(await gone('.choose.stars'), 'the cross closes the page');
    });
    /* Heroes */
    await step('heroes', async () => {
      await S('() => LS.pages.heroes(LS.app)'); await open('.sheet.hall'); const q = id => S('k => LS.save.hero(k)', id), h0 = await q('maren'); ok(h0.free > 2, 'Maren has points: ' + h0.free); await tap('.skill .add', 0); await tap('.skill .add', 1); let h = await q('maren'); ok(h.free === h0.free - 2 && h.up[0] + h.up[1] === h0.up[0] + h0.up[1] + 2, 'two points are spent');
      if (h0.open > 0) { await tap('.talent.open .fork', 0); ok((await q('maren')).tal[0] === 1, 'a talent'); await tap('.talent.open .fork', 1); ok((await q('maren')).tal[0] === 2, 'the other one instead'); } await tap('.skills .undo'); h = await q('maren'); ok(h.free === h0.free + h0.up.reduce((a, c) => a + c, 0), 'the points come back');
      await tap('.look', 2); ok(await p.locator('.look[aria-pressed=true]').count() === 1, 'one look is shown'); await tap('.head[data-id=wren]'); ok((await text('.facts h3')).startsWith('Wren'), 'another hero is shown'); await tap('.left-side .btn'); ok(await S('() => LS.save.d.hero') === 'wren' && await p.locator('.left-side .fights').count() === 1, 'she fights now');
      const shut = p.locator('.head.locked').first(); if (await shut.count()) { const id = await shut.getAttribute('data-id'); await tap(`.head[data-id=${id}]`); ok(await p.locator('.left-side .shutout').count() === 1 && await p.locator('.left-side .btn').count() === 0, 'a hero not met yet cannot be chosen'); } await p.keyboard.press('Escape'); ok(await gone('.sheet.hall'), 'Escape closes the hall');
    });
    /* The keyboard alone */
    if (!touch) await step('keyboard', async () => {
      await S('() => LS.pages.powers(LS.app)'); await open('.choose.powers'); await p.locator('.tile[data-id=wall]').focus(); await p.keyboard.press('Enter'); ok(await text('.about h3') === 'Stone Wall', 'Enter shows a card'); ok(await p.evaluate(() => document.activeElement.dataset.id) === 'wall', 'the card keeps the focus'); await p.locator('.deal .btn.go').focus(); await p.keyboard.press('Enter'); ok(await S('() => (LS.save.power("wall") || [0])[0]') === 1, 'Enter learns'); ok(await p.evaluate(() => !!document.activeElement.closest('.sheet')), 'the focus stays on the page'); await p.keyboard.press('Escape'); await gone('.choose.powers');
    });
    /* Everything is still there after the page has been opened again */
    await step('again', async () => { const a = await S('() => JSON.stringify([LS.save.five(), LS.save.three(), LS.save.power("bolts"), LS.save.d.hero])'); await p.reload(); await idle(); const z = await S('() => JSON.stringify([LS.save.five(), LS.save.three(), LS.save.power("bolts"), LS.save.d.hero])'); ok(z === a, 'all of it is saved: ' + a + ' / ' + z); });
    await c.close();
  }
  await b.close(); for (const t of bad) console.log('  ' + t); console.log(`${good} of ${all} things on the pages work`); process.exit(good === all ? 0 : 1);
})().catch(e => { console.log('stopped ' + e.stack.slice(0, 900)); process.exit(1); });
