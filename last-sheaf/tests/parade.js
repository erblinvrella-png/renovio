/* Runs whole levels in a real browser, fast, with drawing, interface and sound switched on, and reports errors and timing.
   node tests/parade.js 1 4 7 [hero=pip] [diff=1]     (SHOTS=folder also saves pictures) */
const { chromium } = require('playwright'), path = require('path'), args = process.argv.slice(2), levels = args.filter(a => /^\d+$/.test(a)).map(a => a - 1), opt = k => (args.find(a => a.startsWith(k + '=')) || '').split('=')[1], shots = process.env.SHOTS;
(async () => {
  const browser = await chromium.launch(), p = await browser.newPage({ viewport: { width: 1280, height: 720 } }), errs = new Map(); p.setDefaultTimeout(60000);
  const note = t => errs.set(t, (errs.get(t) || 0) + 1); p.on('console', m => { if (m.type() === 'error') note(m.text()); }); p.on('pageerror', e => note((e.stack || e.message).slice(0, 420)));
  await p.addInitScript(() => localStorage.setItem('last-sheaf-save-v1', JSON.stringify({ all: true, stars: {}, perks: {} })));
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); const ready = () => p.waitForFunction(() => window.LS && LS.app && LS.app.node && !LS.app.busy && !document.getElementById('curtain').classList.contains('shut')); await ready(); await p.mouse.click(700, 300);
  let bad = 0;
  for (const n of levels) {
    const hero = opt('hero') || await p.evaluate(n => LS.heroOrder[(n + 3) % 12], n); p.evaluate(([n, hero, d]) => { LS.save.d.hero = hero; LS.save.d.diff = d; LS.app.go('battle', n); }, [n, hero, +(opt('diff') || 1)]); await p.waitForTimeout(500); await ready();
    const run = p.evaluate(n => new Promise(done => {
      const app = LS.app, b = app.battle, v = app.view, T = LS.towerOrder, R = LS.util.rng(n + 5), draw = v.draw, cost = []; let k = 0, seen = 0, most = 0, bossAt = 0; window.mark = ''; window.go = true;
      v.draw = function (...a) { const t = performance.now(); draw.apply(v, a); cost.push(performance.now() - t); most = Math.max(most, b.foes.length); }; b.coins = 1200; b.plots.forEach((q, i) => { if (i % 4) b.build(i, T[(i + n) % 5]); }); b.startWave();
      const tick = () => {
        if (b.state !== 'play') { v.draw = draw; cost.sort((x, y) => x - y); done({ state: b.state, lives: b.lives, time: Math.round(b.time), hero: b.hero.id0 + ' lv ' + b.hero.lv, frames: cost.length, mid: cost[cost.length >> 1], slow: cost[cost.length * .98 | 0], most, bad: b.foes.concat(b.units).some(f => isNaN(f.x)) }); return; }
        if (!window.go) { setTimeout(tick, 30); return; }
        for (let j = 0; j < 34 && b.state === 'play'; j++) { b.step(1 / 60); k++; if (k % 150 === 0) { b.coins += 95; const i = R() * b.plots.length | 0, q = b.plots[i]; if (!q.tower) b.build(i, T[R() * 5 | 0]); else b.upgrade(i, 1 + (R() * 2 | 0)); b.ability(); const f = b.foes[b.foes.length >> 1]; if (f && R() < .4) b.thunder(f.x, f.y); else if (f && R() < .5) b.callNeighbours(f.x, f.y); if (R() < .05) { const r = b.roads[0], z = r.at(r.len * (.3 + R() * .5)); b.moveHero(z.x, z.y); } if (R() < .02 && q.tower) b.sell(i); if (R() < .1) { const z = b.plots[R() * b.plots.length | 0]; app.hud.open(z); } else app.hud.close(); } }
        if (!seen && b.wave >= Math.ceil(b.level.waves.length * .7) && b.foes.length > 9) { seen = 1; app.hud.close(); window.go = false; window.mark = 'fight'; } const boss = b.foes.find(f => f.boss); if (boss && seen < 2 && boss.d > 330) { seen = 2; app.hud.close(); window.go = false; window.mark = 'boss'; }
        requestAnimationFrame(tick);
      }; tick();
    }), n);
    let over = false; run.then(() => { over = true; }); for (const m of ['fight', 'boss']) { while (!over && await p.evaluate(() => window.mark) !== m) await p.waitForTimeout(120); if (over) break; await p.waitForTimeout(260); if (shots) await p.screenshot({ path: `${shots}/level${n + 1}-${m}.png` }); await p.evaluate(() => { window.mark = ''; window.go = true; }); }
    const r = await run; await p.waitForTimeout(1900); const sheet = await p.evaluate(() => document.querySelector('.sheet .ribbon') ? document.querySelector('.sheet .ribbon').textContent : 'none'); if (r.state !== 'won' && r.state !== 'lost' || r.bad || sheet === 'none') bad++;
    console.log(`${String(n + 1).padStart(2)} ${r.state} with ${r.lives}, ${r.time} s, ${r.hero}, drawing ${r.mid.toFixed(1)} ms, slowest 2% ${r.slow.toFixed(1)} ms, up to ${r.most} husks, sheet "${sheet}"${r.bad ? ' NaN!' : ''}`);
  }
  if (errs.size) { console.log('ERRORS'); for (const [t, k] of errs) console.log(k + 'x ' + t); } await browser.close(); process.exit(errs.size || bad ? 1 : 0);
})().catch(e => { console.log('stopped: ' + e.stack.slice(0, 600)); process.exit(2); });
