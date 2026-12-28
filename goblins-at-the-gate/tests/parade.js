/* Plays in a real browser, fast, with drawing, interface and sound switched on, and reports errors, timing and what was missing.
   node tests/parade.js levels 1 4 7      whole levels with a hasty player: builds, sells, upgrades, aims, opens rings, calls waves early
   node tests/parade.js stair 1 5         floors 1 to 5 of the endless dungeon with the same player, SEED=another dungeon
   node tests/parade.js cast 0 6          heroes 0 to 5: all ten masteries with their abilities, every enemy, every hero with the ability and the move of their own, on many maps
   node tests/parade.js talks 1 3 5       the talks of whole levels: before the first wave, when the boss has come, when it has fallen; every line, face, name and camera trip
   SHOTS=folder also saves pictures */
const { chromium } = require('playwright'), path = require('path'), [what = 'levels', ...args] = process.argv.slice(2), nums = args.map(Number), shots = process.env.SHOTS;
(async () => {
  const browser = await chromium.launch(), p = await browser.newPage({ viewport: { width: 1280, height: 720 } }), errs = new Map(); p.setDefaultTimeout(60000);
  const note = t => errs.set(t, (errs.get(t) || 0) + 1); p.on('console', m => { if (m.type() === 'error') note(m.text()); }); p.on('pageerror', e => note((e.stack || e.message).slice(0, 420)));
  await p.addInitScript(() => localStorage.setItem('goblins-at-the-gate-v1', JSON.stringify({ all: true, stars: {}, perks: {}, tales: Object.fromEntries(['harvest', 'barrel', 'washing', 'lid', 'silk', 'oath', 'warm', ...[...'sbf'].flatMap(k => Array.from({ length: 15 }, (_, i) => k + i))].map(k => [k, 1])) })));
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); const ready = () => p.waitForFunction(() => window.LS && LS.app && LS.app.node && !LS.app.busy && !document.getElementById('gate').classList.contains('shut')); await ready(); await p.mouse.click(700, 300);
  await p.evaluate(() => {
    window.news = new Set(); window.mark = ''; window.go = true; const app = LS.app, hear = app.hear; app.hear = function (e) { news.add(e.t); if (e.t === 'sfx') news.add('sound ' + e.k); return hear.call(app, e); };
    window.watch = (b, o) => { const v = app.view, draw = v.draw, cost = []; o.most = 0; v.draw = function (...a) { const t = performance.now(); draw.apply(v, a); cost.push(performance.now() - t); o.most = Math.max(o.most, b.foes.length); if (b.foes.concat(b.units, b.shots).some(f => isNaN(f.x) || isNaN(f.y) || f.hp !== undefined && isNaN(f.hp))) o.nan = true; }; return () => { delete v.draw; cost.sort((x, y) => x - y); o.frames = cost.length; o.mid = cost[cost.length >> 1]; o.slow = cost[cost.length * .98 | 0]; }; };
  });
  const deep = what === 'stair', seed = +(process.env.SEED || 2024), enter = async (n, hero, xp, up) => { p.evaluate(([n, hero, xp, up, seed]) => { LS.save.d.hero = hero; LS.save.d.diff = 1; LS.save.d.heroes[hero] = { xp, up }; if (seed) { const D = LS.dungeon, r = LS.save.d.deep.run = D.start(seed); while (r.floor <= n) { D.clear(r, 20); D.take(r, D.offer(r)[r.floor % 3]); } } LS.app.go('battle', seed ? 'deep' : n); }, [n, hero, xp, up, deep && seed]); await p.waitForTimeout(500); await ready(); };
  let bad = 0; const start = Date.now();

  if (what === 'levels' || deep) for (const n of deep ? Array.from({ length: nums[1] - nums[0] + 1 }, (_, i) => nums[0] + i - 1) : nums.map(k => k - 1)) {
    const hero = await p.evaluate(n => LS.heroOrder[(n * 4 + 3) % LS.heroOrder.length], n); await enter(n, hero, n * 900, [0, 0, n ? 1 : 0, 0]); // a hero who has seen the levels before this one
    const run = p.evaluate(n => new Promise(done => {
      const app = LS.app, b = app.battle, hud = app.hud, T = LS.towerOrder, R = LS.util.rng(n + 5), o = {}, stop = watch(b, o); let k = 0, seen = 0; b.coins = 900; b.plots.forEach((q, i) => { if (i % 3) b.build(i, T[(i + n) % 5]); }); hud.callWave();
      const act = () => {
        b.coins += 80; const i = R() * b.plots.length | 0, q = b.plots[i], f = b.foes[b.foes.length >> 1], x = R();
        if (!q.tower) b.build(i, T[R() * 5 | 0]); else if (q.tower.m) b.upgrade(i, R() * 2 | 0); else b.upgrade(i, 1 + (R() * 2 | 0)); b.ability(); if (f && R() < .5) b.fireRain(f.x, f.y); if (f && R() < .7) { const c = b.closest(f.x, f.y); b.callMilitia(c.x, c.y); }
        if (x < .1) { const r = b.roads[0], z = r.at(r.len * (.3 + R() * .5)); b.moveHero(z.x, z.y); } else if (x < .13 && q.tower) b.sell(i); else if (x < .3) hud.open(b.plots[R() * b.plots.length | 0]); else if (x < .4) hud.aimMode('meteors'); else if (x < .5) hud.aimMode('militia'); else if (x < .6 && q.tower && q.tower.flag) hud.aimMode('rally', i); else if (x < .7 && hud.canCall()) hud.callWave(); else { hud.close(); hud.cancel(); if (f && x < .85) hud.tap(f.x, f.y); }
      };
      const tick = () => {
        if (b.state !== 'play') { stop(); done(Object.assign(o, { state: b.state, lives: b.lives, time: Math.round(b.time), hero: b.hero.id0 + ' lv ' + b.hero.lv, met: b.seen.size })); return; } if (!window.go) { setTimeout(tick, 30); return; }
        for (let j = 0; j < 36 && b.state === 'play'; j++) { b.step(1 / 60); if (++k % 150 === 0) act(); }
        if (b.time > 1500) { stop(); done(Object.assign(o, { state: 'endless', lives: b.lives, time: 1500, hero: b.hero.id0, met: 0 })); return; }
        const boss = b.foes.find(f => f.boss); if (!seen && b.wave >= Math.ceil(b.level.waves.length * .7) && b.foes.length > 9) { seen = 1; window.go = false; window.mark = 'fight'; } else if (boss && seen < 2 && boss.d > 330) { seen = 2; window.go = false; window.mark = 'boss'; } requestAnimationFrame(tick);
      }; tick();
    }), n);
    let over = false; run.then(() => { over = true; }); for (const m of ['fight', 'boss']) { while (!over && await p.evaluate(() => window.mark) !== m) await p.waitForTimeout(100); if (over) break; await p.waitForTimeout(260); if (shots) await p.screenshot({ path: `${shots}/level${n + 1}-${m}.png` }); await p.evaluate(() => { window.mark = ''; window.go = true; }); }
    const r = await run; await p.waitForTimeout(1900); const sheet = await p.evaluate(() => { const q = document.querySelector('.sheet .ribbon'); return q ? q.textContent : 'none'; }), fine = (deep ? sheet === (r.state === 'won' ? `Floor ${n + 1} is clear` : `Overrun on floor ${n + 1}`) : r.state === 'won' && sheet === 'Victory!' || r.state === 'lost' && sheet === 'Defeat') && !r.nan; if (!fine) bad++;
    console.log(`${fine ? 'ok ' : 'BAD'} ${deep ? 'floor' : 'level'} ${String(n + 1).padStart(2)} ${deep ? await p.evaluate(() => { const F = LS.app.battle.floor; return `${F.theme} ${F.room}${F.omen ? ' ' + F.omen : ''}${F.boss ? ' ' + F.boss : ''} `; }) : ''}${r.state} with ${r.lives}, ${r.time} s, ${r.hero}, met ${r.met} kinds, drawing ${r.mid.toFixed(1)} ms, slowest 2% ${r.slow.toFixed(1)} ms, up to ${r.most} enemies, sheet "${sheet}"${r.nan ? ' NaN!' : ''}`);
  } else if (what === 'talks') for (const n of nums.map(k => k - 1)) {
    const hero = await p.evaluate(n => LS.heroOrder[(n * 7 + 2) % LS.heroOrder.length], n), out = []; let lines = 0; await p.evaluate(n => { for (const k of 'sbf') delete LS.save.d.tales[k + n]; LS.save.d.speed = LS.app.speed = 3; }, n); await enter(n, hero, 9000, [0, 0, 1, 0]);
    const talk = async (when, act) => {
      const want = await p.evaluate(([n, when, hero]) => LS.story.talk(n, when, hero), [n, when, hero]); if (!want.length) { if (act) await act(); return; } if (act) await act(); if (!await p.waitForFunction(() => LS.app.speech && document.querySelector('.speech.on'), null, { timeout: 16000 }).then(() => true, () => false)) { out.push(when + ': nobody spoke'); return; } await p.waitForTimeout(when === 'start' ? 500 : 1000);
      if (when !== 'start') { const q = await p.evaluate(boss => { const v = LS.app.view, f = LS.app.battle.foes.find(f => f.boss && !f.dead) || v.fx.find(q => q.hold); if (!f) return null; const [x, y] = v.toScreen(f.x, f.y - (f.fly ? 56 : 0) - 20); return x > 0 && x < v.w && y > 0 && y < v.h; }); if (!q) out.push(when + ': the boss is not in the picture'); }
      for (let i = 0; i < want.length; i++) {
        const r = await p.evaluate(() => { const s = LS.app.speech; if (!s) return null; if (s.n < s.text.length) s.next(); const w = document.querySelector('.speech p'), b = document.querySelector('.speech .box').getBoundingClientRect(), k = document.querySelector('.speech .mug'); let ink = 0; if (s.who) { const d = k.getContext('2d').getImageData(0, 0, k.width, k.height).data; for (let j = 3; j < d.length; j += 400) if (d[j] > 200) ink++; ink /= d.length / 400; } return { who: s.who, text: w.textContent, name: document.querySelector('.speech h3').textContent, ink, fits: b.bottom <= innerHeight && b.height < innerHeight * .42 && w.scrollWidth <= w.clientWidth + 1 }; });
        if (!r) { out.push(`${when} ${i}: over too early`); break; } lines++; if (r.text !== want[i][1] || r.who !== want[i][0]) out.push(`${when} ${i}: ${JSON.stringify(r)}`); if (!r.fits) out.push(`${when} ${i}: too long: ${r.text}`); if (r.who && (r.ink < .12 || !r.name || /undefined/.test(r.name))) out.push(`${when} ${i}: no face or no name: ${r.who} ${r.name} ${r.ink.toFixed(2)}`); if (shots && !i) await p.screenshot({ path: `${shots}/talk${n + 1}-${when}.png` }); await p.waitForTimeout(i % 2 ? 60 : 350); await p.evaluate(() => LS.app.speech && LS.app.speech.next());
      }
      if (!await p.waitForFunction(() => !LS.app.speech && !document.querySelector('.speech'), null, { timeout: 4000 }).then(() => true, () => false)) out.push(when + ': does not end'); const c = await p.evaluate(k => { const { x, y, z } = LS.app.view.cam; return x === 640 && y === 360 && z === 1 && !LS.app.view.act && !!LS.save.d.tales[k]; }, when[0] + n); if (!c) out.push(when + ': the camera did not come back');
    };
    await talk('start'); await talk('boss', () => p.evaluate(() => { const b = LS.app.battle, L = b.level.waves, w = L[L.length - 1].find(g => g.type === b.level.boss) || L.flat().find(g => g.type === b.level.boss); b.wave = L.length; b.timer = null; b.lives = 20; b.hero.hp = b.hero.max = 1e6; b.spawn(b.level.boss, w.road, 0, 0); b.spawn('goblin', w.road, 0, 20); })); await p.waitForTimeout(500);
    await talk('fall', () => p.evaluate(() => { for (let i = 0, f; i < 6 && (f = LS.app.battle.foes.find(q => q.boss && !q.dead)); i++) { f.hp = 1; LS.app.battle.kill(f); } })); await p.evaluate(() => { const b = LS.app.battle; for (const f of [...b.foes]) if (!f.dead) b.kill(f); }); if (!await p.waitForSelector('.sheet.won', { timeout: 9000 }).then(() => true, () => false)) out.push('no victory afterwards'); if (out.length) bad++;
    console.log(`${out.length ? 'BAD' : 'ok '} level ${String(n + 1).padStart(2)}, ${hero}: ${lines} lines${out.map(q => '\n      ' + q).join('')}`);
  } else for (let n = nums[0] || 0; n < (nums[1] || 15); n++) {
    const hero = await p.evaluate(n => LS.heroOrder[n], n); const maps = await p.evaluate(() => LS.levels.length); await enter(n % maps, hero, 40000, [3, 3, 3, 0]);
    const r = await p.evaluate(n => new Promise(done => {
      const app = LS.app, b = app.battle, T = LS.towerOrder, o = {}, stop = watch(b, o), all = LS.foeOrder; b.timer = null; b.startWave = () => false; b.lives = 9999; let k = 0, cast = 0, own = 0;
      b.plots.forEach((q, i) => { b.coins = 1e6; const j = (i + n) % 10, t = T[j % 5]; b.build(i, t); b.upgrade(i); b.upgrade(i); b.upgrade(i, 1 + (j / 5 | 0)); for (let a = 0; a < 6; a++) b.upgrade(i, a % 2); });
      const mid = b.roads[0].at(b.roads[0].len * .5), H = b.hero; H.x = mid.x; H.y = mid.y; H.home = [mid.x, mid.y]; H.max = H.hp = 6000;
      for (let i = 0; i < all.length; i++) { const f = b.spawn(all[(i * 7 + n * 3) % all.length], i % b.roads.length, 60 + i / all.length * b.roads[i % b.roads.length].len * .8); f.max = f.hp = f.D.boss ? f.hp * .5 : f.hp * 1.6; }
      for (const d of [-30, 24]) { const f = b.spawn('orc', 0, b.roads[0].len * .5 + d); f.max = f.hp = 60000; f.D = { ...f.D, speed: 0 }; } // two sturdy ones who stay, so that everybody has somebody to show the own move to, also those who fly and hold nobody up
      // the giants, the mini bosses and both shapes of the king together
      const tick = () => {
        for (let j = 0; j < 7; j++) { b.step(1 / 60); k++; for (const e of b.events) if (e.t === 'own') own++; for (const q of b.plots) if (q.tower && q.tower.stop <= 0 && q.tower.type !== 'sword' && b.near(q.x, q.y, q.tower.r * .95, f => !f.fly || q.tower.s.air).length) q.had = (q.had || 0) + 1; if (k % 200 === 30) { H.ab = 0; if (b.ability()) cast++; }
          if (k % 60 === 30) { for (const q of Object.values(b.powers)) q.cd = 0; const f = b.foes[b.foes.length >> 1]; if (f) { b.fireRain(f.x, f.y); const c = b.closest(f.x, f.y); b.callMilitia(c.x, c.y); } } }
        if (k < 1300) requestAnimationFrame(tick); else { stop(); done(Object.assign(o, { cast, own, look: H.look, hero: H.id0, left: b.foes.length, idle: b.plots.filter(q => q.tower && !q.tower.dealt && q.had > 240).map(q => q.tower.name), kings: b.seen.has('king2') })); }
      }; tick();
    }), n);
    if (shots) await p.screenshot({ path: `${shots}/cast-${r.hero}.png` }); const fine = r.cast > 0 && r.own > 0 && r.look === r.hero + '2' && !r.nan && !r.idle.length; if (!fine) bad++;
    console.log(`${fine ? 'ok ' : 'BAD'} ${r.hero.padEnd(8)} map ${n % maps + 1}, ability used ${r.cast} times, own move ${r.own} times, drawing ${r.mid.toFixed(1)} ms, slowest 2% ${r.slow.toFixed(1)} ms, up to ${r.most} enemies, ${r.left} left${r.kings ? ', king fell once' : ''}${r.idle.length ? ', never hit anything: ' + r.idle.join(', ') : ''}${r.nan ? ' NaN!' : ''}`);
  }
  console.log('news: ' + await p.evaluate(() => [...news].sort().join(' '))); if (errs.size) { console.log('ERRORS'); for (const [t, k] of errs) console.log(k + 'x ' + t); } console.log(`${((Date.now() - start) / 1000).toFixed(0)} s, ${errs.size ? errs.size + ' kinds of error' : 'no errors'}, ${bad} bad`); await browser.close(); process.exit(errs.size || bad ? 1 : 0);
})().catch(e => { console.log('stopped: ' + e.stack.slice(0, 700)); process.exit(2); });
