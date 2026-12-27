/* Plays with real clicks, keys and taps in a real browser and checks what the game does.
   node tests/hands.js mouse | touch | upright     (needs Playwright) */
const { chromium } = require('playwright'), path = require('path');
const mode = process.argv[2] || 'mouse', touch = mode !== 'mouse', size = { mouse: [1280, 720], touch: [844, 390], upright: [390, 844] }[mode];
const shots = process.env.SHOTS, report = {};
(async () => {
  const browser = await chromium.launch(), cx = await browser.newContext({ viewport: { width: size[0], height: size[1] }, hasTouch: touch, isMobile: touch, deviceScaleFactor: touch ? 2 : 1 }), p = await cx.newPage(); p.setDefaultTimeout(3500);
  const errs = [], bad = report.bad = []; let n = 0; p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push((e.stack || e.message).slice(0, 500)));
  const is = (what, ok, got) => { n++; if (!ok) bad.push(what + (got !== undefined ? '   got ' + JSON.stringify(got) : '')); }, ev = (f, a) => p.evaluate(f, a), wait = ms => p.waitForTimeout(ms), snap = async k => { if (shots) await p.screenshot({ path: shots + '/hands-' + mode + '-' + k + '.png' }); };
  const settled = () => p.waitForFunction(() => window.LS && LS.app && LS.app.node && !LS.app.busy && !document.getElementById('curtain').classList.contains('shut'));
  // where a board spot is on the glass, also when the stage is turned
  const spot = (x, y) => ev(([x, y]) => { const [a, b] = LS.app.view.toScreen(x, y); return LS.app.rot ? [innerWidth - b, a] : [a, b]; }, [x, y]);
  const at = async (x, y, o) => { const [a, b] = await spot(x, y); if (touch) await p.touchscreen.tap(a, b); else await p.mouse.click(a, b, o); await wait(90); };
  const press = async sel => { const q = p.locator(sel).first(); const r = await q.boundingBox(); if (!r) { bad.push('nothing to press: ' + sel); return; } const x = r.x + r.width / 2, y = r.y + r.height / 2; if (touch) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); await wait(120); };
  const opt = async (k, twice) => { await wait(260); await press(`.opt >> nth=${k}`); if (touch || twice) await press(`.opt >> nth=${k}`); await wait(120); };
  const S = () => ev(() => { const b = LS.app.battle; return { coins: b.coins, lives: b.lives, wave: b.wave, timer: b.timer, towers: b.plots.map(q => q.tower && { type: q.tower.type, lv: q.tower.lv, m: q.tower.m, knack: q.tower.knack, rally: q.tower.flag }), home: b.hero.home.slice(), route: !!b.hero.route, units: b.units.filter(u => u.kind === 'militia').length, zones: b.zones.filter(z => z.kind === 'cloud').length, ring: !!LS.app.hud.ring, mode: LS.app.hud.mode && LS.app.hud.mode.k, sel: LS.app.hud.heroSel, zoom: LS.app.view.cam.z, speed: LS.app.speed, paused: LS.app.paused, sheet: LS.ui.stack.length, hint: LS.app.hud.hint.hidden ? '' : LS.app.hud.hint.textContent, foes: b.foes.length }; });
  let s;

  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await settled(); await wait(300);
  is('title shows', await ev(() => LS.app.name === 'title'));
  await press('.btn.huge'); await settled(); is('Play opens the valley', await ev(() => LS.app.name === 'map')); is('sound runs after the first click', await ev(() => LS.audio.ready));
  // a closed stop explains itself, the first one opens
  await press('.stop >> nth=3 >> .seal'); is('closed stop stays closed', await ev(() => LS.ui.stack.length === 0 && !document.querySelector('.map .hint').hidden));
  await press('.stop >> nth=0 >> .seal'); is('stop card opens', await ev(() => LS.ui.stack.length === 1)); await wait(300);
  { const v = await ev(() => { const g = [...document.querySelectorAll('.sheet.level .btn')].pop().getBoundingClientRect(); return g.bottom <= innerHeight + 1 && g.right <= innerWidth + 1 && g.top >= 0 && g.left >= 0; }); is('Go is on screen', v); }
  await press('.seg button >> nth=0'); is('difficulty changes', await ev(() => LS.save.d.diff === 0)); await press('.seg button >> nth=1');
  await press('.herochip'); await wait(300); await press('.head[data-id=barley]'); await press('.left-side .btn'); await wait(300); is('hero changes', await ev(() => LS.save.d.hero === 'barley'), await ev(() => LS.save.d.hero));
  is('back on the stop card', await ev(() => LS.ui.stack.length === 1)); await press('.sheet.level .btn'); await settled(); is('battle opens', await ev(() => LS.app.name === 'battle' && LS.app.battle.n === 0 && LS.app.battle.hero.id0 === 'barley'));
  s = await S(); is('270 coins', s.coins === 270, s.coins); is('first lesson', /mounds/.test(s.hint), s.hint); await snap('start');

  // build all five kinds, by hand
  const P = await ev(() => LS.app.battle.plots.map(q => [q.x, q.y]));
  await at(...P[2]); s = await S(); is('ring opens on a plot', s.ring); await at(...P[2]); s = await S(); is('second press closes the ring', !s.ring);
  await at(...P[2]); await opt(0); s = await S(); is('archers built', s.towers[2] && s.towers[2].type === 'archer', s.towers[2]); is('70 coins paid', s.coins === 200, s.coins);
  await at(...P[3]); await opt(1); s = await S(); is('swordsmen built', s.towers[3] && s.towers[3].type === 'sword', s.towers[3]); is('75 coins paid', s.coins === 125, s.coins); await wait(300);
  await at(...P[6]); await opt(3); s = await S(); is('too dear is refused', !s.towers[6] || s.coins >= 0, s); await ev(() => { LS.app.battle.coins = 6000; }); if (!s.towers[6]) { await opt(3); s = await S(); } is('gunpowder built', s.towers[6] && s.towers[6].type === 'powder', s.towers[6]);
  await at(...P[4]); await opt(2); await at(...P[5]); await opt(4); s = await S(); is('magic built', s.towers[4] && s.towers[4].type === 'magic', s.towers[4]); is('bees built', s.towers[5] && s.towers[5].type === 'bee', s.towers[5]);
  // upgrades, both masteries, a knack
  for (const [i, k] of [[2, 0], [4, 1]]) { for (let j = 0; j < 2; j++) { await at(P[i][0], P[i][1] - 24); await opt(0); } s = await S(); is('level 3', s.towers[i].lv === 3, s.towers[i]); await at(P[i][0], P[i][1] - 24); if (!k) await snap('mastery'); await opt(k); s = await S(); is('mastery ' + (k + 1), s.towers[i].m === k + 1, s.towers[i]); await at(P[i][0], P[i][1] - 24); await opt(0); s = await S(); is('knack learned', s.towers[i].knack === 1, s.towers[i]); }
  // the flag
  s = await S(); const r0 = s.towers[3].rally; await at(P[3][0], P[3][1] - 24); await opt(1); s = await S(); is('flag mode', s.mode === 'rally', s.mode); const near = await ev(() => { const b = LS.app.battle, t = b.plots[3].tower, q = b.roads[0].near(t.x, t.y); for (let d = 0; d < b.roads[0].len; d += 6) { const z = b.roads[0].at(d); if (LS.util.gdist(t.x, t.y, z.x, z.y) < t.r * .8 && Math.hypot(z.x - t.flag[0], z.y - t.flag[1]) > 40) return [z.x, z.y]; } return [q.x, q.y]; }); await at(...near); s = await S(); is('flag moved', JSON.stringify(s.towers[3].rally) !== JSON.stringify(r0) && !s.mode, [r0, s.towers[3].rally, s.mode]);
  // selling asks twice
  await at(P[5][0], P[5][1] - 24); await wait(260); const c0 = (await S()).coins, sell = await p.locator('.opt').count() - 1; await press(`.opt >> nth=${sell}`); s = await S(); is('one press does not sell', !!s.towers[5]); await press(`.opt >> nth=${sell}`); s = await S(); is('sold for full price before the first wave', !s.towers[5] && s.coins === c0 + 90, [c0, s.coins]);
  // hero: by portrait and by himself
  await press('.hero'); s = await S(); is('hero chosen', s.sel); const road = d => ev(d => { const q = LS.app.battle.roads[0].at(LS.app.battle.roads[0].len * d); return [q.x, q.y]; }, d); let to = await road(.42); await at(...to); s = await S(); is('hero sent', !s.sel && Math.hypot(s.home[0] - to[0], s.home[1] - to[1]) < 45, [to, s.home]);
  if (!touch) { to = await road(.62); await at(...to, { button: 'right' }); s = await S(); is('right click sends the hero', Math.hypot(s.home[0] - to[0], s.home[1] - to[1]) < 45, [to, s.home]); }
  await ev(() => { const b = LS.app.battle; for (let i = 0; i < 900; i++) b.step(1 / 60); }); await wait(100); const u = await ev(() => { const h = LS.app.battle.hero; return [h.x, h.y - 18]; }); await at(...u); s = await S(); is('press on the hero chooses the hero', s.sel); await press('.hero'); s = await S(); is('press again lets go', !s.sel);
  // waves and powers
  await press('.go'); s = await S(); is('first wave', s.wave === 1, s.wave); await wait(400); const early = s.coins; await press('.go'); s = await S(); is('early call pays', s.wave === 2 && s.coins > early, [early, s.coins, s.wave]);
  await ev(() => { const b = LS.app.battle; for (let i = 0; i < 500; i++) b.step(1 / 60); b.powers.militia.cd = 0; b.powers.thunder.cd = 0; }); await wait(200);
  await press('.militia'); s = await S(); is('neighbours: aiming', s.mode === 'militia', s.mode); await at(60, 90); s = await S(); is('neighbours refuse a field', s.mode === 'militia' && s.units === 0, [s.mode, s.units, s.hint]); await press('.hint button'); s = await S(); is('cancel', !s.mode, s.mode); await press('.militia'); to = await road(.5); await at(...to); s = await S(); is('neighbours come', s.units === 2 && !s.mode, [s.units, s.mode]);
  await press('.thunder'); await at(...to); s = await S(); is('cloud comes', s.zones === 1, s.zones); await press('.thunder'); s = await S(); is('thunder needs a rest', !s.mode, s.mode); await wait(900); await snap('fight');
  // speed, pause, zoom
  await press('.speed'); s = await S(); is('speed 2', s.speed === 2, s.speed); await press('.speed'); await press('.speed'); s = await S(); is('speed back to 1', s.speed === 1, s.speed);
  await press('.tr .token >> nth=2'); s = await S(); is('pause', s.paused && s.sheet === 1, [s.paused, s.sheet]); const t0 = await ev(() => LS.app.battle.time); await wait(400); is('time stands still', t0 === await ev(() => LS.app.battle.time)); await snap('pause'); await press('.sheet.pause .btn'); await wait(250); s = await S(); is('carry on', !s.paused && !s.sheet, [s.paused, s.sheet]);
  if (!touch) {
    const [mx, my] = await spot(400, 300); await p.mouse.move(mx, my); await p.mouse.wheel(0, -500); await wait(150); s = await S(); is('wheel zooms', s.zoom > 1.2, s.zoom); await snap('zoom'); await p.mouse.down(); await p.mouse.move(mx + 80, my + 40, { steps: 4 }); await p.mouse.up(); s = await S(); is('drag does not open anything', !s.ring); await press('.fit'); s = await S(); is('whole map again', s.zoom === 1, s.zoom);
    for (const [k, test] of [['1', q => q.mode === 'militia'], ['Escape', q => !q.mode], ['h', q => q.sel], ['Escape', q => !q.sel], ['f', q => q.speed === 2], ['f', q => q.speed === 3], ['f', q => q.speed === 1], ['p', q => q.paused], ['Escape', q => !q.paused]]) { await ev(() => { LS.app.battle.powers.militia.cd = 0; }); await p.keyboard.press(k); await wait(230); s = await S(); is('key ' + k, test(s), [s.mode, s.sel, s.speed, s.paused]); }
    // keyboard only: tab to a plot, open, build
    await ev(() => document.querySelectorAll('.spot')[8].focus()); await p.keyboard.press('Enter'); await wait(300); s = await S(); is('Enter opens a plot', s.ring); await p.keyboard.press('Enter'); await wait(200); s = await S(); is('Enter builds', s.towers[8] && s.towers[8].type === 'archer', s.towers[8]);
  } else {
    // two fingers
    const c = await cx.newCDPSession(p), [ax, ay] = await spot(560, 360), [bx, by] = await spot(720, 360), T = (type, pts) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) }); await T('touchStart', [[ax, ay], [bx, by]]); for (let i = 1; i <= 6; i++) { const k = i * .12; await T('touchMove', [[ax - (bx - ax) * k, ay - (by - ay) * k], [bx + (bx - ax) * k, by + (by - ay) * k]]); } await T('touchEnd', []); await wait(200); s = await S(); is('two fingers zoom', s.zoom > 1.3, s.zoom); is('pinch opens nothing', !s.ring); await snap('zoom'); await press('.fit'); s = await S(); is('whole map again', s.zoom === 1, s.zoom);
  }
  // lose, try again, win, next stop
  await ev(() => { LS.app.battle.lives = 0; }); await wait(1900); is('empty wagon sheet', await ev(() => !!document.querySelector('.sheet.lost'))); await snap('lost'); await press('.sheet.lost .btn'); await settled(); s = await S(); is('try again starts fresh', s.coins === 270 && s.wave === 0 && s.lives === 20, s);
  await ev(() => { const b = LS.app.battle; b.wave = b.level.waves.length; b.timer = null; b.lives = 14; }); await wait(4200); is('win sheet', await ev(() => !!document.querySelector('.sheet.won'))); is('two stars saved', await ev(() => LS.save.stars(0) === 2), await ev(() => LS.save.stars(0))); is('a hero joins', await ev(() => !!document.querySelector('.newhero') && LS.save.hasHero('ottoline'))); await snap('won');
  { const v = await ev(() => [...document.querySelectorAll('.sheet.won .btn')].every(b => { const g = b.getBoundingClientRect(); return g.bottom <= innerHeight + 1 && g.right <= innerWidth + 1 && g.top >= 0 && g.left >= 0; })); is('win buttons on screen', v); }
  await press('.sheet.won .btn.wide'); await settled(); await wait(400); is('next stop card', await ev(() => LS.app.name === 'map' && document.querySelector('.sheet.level').dataset.n === '2')); await press('.sheet.level > .x'); await wait(250);
  // almanac: spend, take back
  await press('.purse'); await wait(300); await press('.tier.can'); is('a star is spent', await ev(() => LS.save.spent() === 1), await ev(() => LS.save.spent())); await press('.sheet.almanac > .x'); await wait(250);
  // everything is still there after closing the page
  await p.reload(); await settled(); is('progress survives a reload', await ev(() => LS.save.stars(0) === 2 && LS.save.spent() === 1 && LS.save.d.hero === 'barley' && LS.save.hasHero('ottoline'))); is('title says Continue', await ev(() => document.querySelector('.btn.huge').textContent === 'Continue'));
  // start over asks first
  await press('.hung .token >> nth=2'); await wait(300); await press('.wipe .btn'); is('start over asks', await ev(() => LS.save.stars(0) === 2 && document.querySelectorAll('.wipe .btn').length === 2)); await press('.wipe .btn >> nth=0'); await settled(); is('start over forgets', await ev(() => LS.save.stars(0) === 0));
  console.log(`${mode}: ${n - bad.length} of ${n} checks pass` + (bad.length ? '\n  ' + bad.join('\n  ') : '') + (errs.length ? '\nERRORS\n' + errs.join('\n') : ', no errors')); await browser.close(); process.exit(bad.length || errs.length ? 1 : 0);
})().catch(e => { console.log(mode + ' stopped: ' + e.stack.slice(0, 500) + '\n  before that: ' + (report.bad || []).join('\n  ')); process.exit(2); });
