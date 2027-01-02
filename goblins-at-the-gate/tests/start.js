/* node tests/start.js : does the game start when something around it is broken? Nothing can be stored, the letters or some pictures never arrive, there is no sound ..
   Each time the gate has to open, a battle has to begin, and all twelve towers have to be seen; without the towers' pictures there has to be a word about it, and the battle begins once they can be had. Only Chromium: the browser's own tools are taken away here. */
const { chromium } = require('playwright'), path = require('path');
/* What is taken away, before the first line of the game runs */
const WITHOUT = {
  'nothing is missing': () => {},
  'nothing may be stored': () => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('blocked', 'SecurityError'); } }),
  'the storage is full': () => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; },
  'the letters never arrive': () => { document.fonts.load = () => new Promise(() => {}); },
  'there is no sound': () => { delete window.AudioContext; delete window.webkitAudioContext; },
  'pictures are never done unpacking': () => { HTMLImageElement.prototype.decode = () => new Promise(() => {}); },
  'one picture is damaged': () => { const S = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src'); Object.defineProperty(HTMLImageElement.prototype, 'src', { ...S, set(v) { S.set.call(this, window.LS && LS.pics && String(v).endsWith(LS.pics.oak_1[2]) ? 'data:image/webp;base64,AAAA' : v); } }); },
  'a file with pictures is missing': () => {},
  'the towers cannot be loaded at first': () => {}
};
(async () => {
  const b = await chromium.launch(); let bad = 0;
  const one = async what => {
    const cx = await b.newContext({ viewport: { width: 1280, height: 720 } }), p = await cx.newPage(), errs = [], no = []; p.setDefaultTimeout(20000); p.on('pageerror', e => errs.push((e.stack || e.message).split('\n').slice(0, 2).join(' | '))); await p.addInitScript(WITHOUT[what]); if (/file/.test(what)) await p.route('**/pics-land.js', r => r.abort()); const later = /at first/.test(what); if (later) await p.route('**/pics-arsenal.js', r => r.abort());
    try {
      const t = Date.now(), open = () => p.waitForFunction(() => window.LS && LS.app && LS.app.node && !LS.app.busy && !document.getElementById('gate').classList.contains('shut')); await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await open(); const sec = (Date.now() - t) / 1000;
      await p.evaluate(() => { const S = LS.save.d; S.all = true; for (const q of LS.story.TALES) S.tales[q.id] = 1; for (const k of 'sbf') for (let i = 0; i < 15; i++) S.tales[k + i] = 1; LS.app.go('battle', 0); });
      if (later) { await p.waitForFunction(() => LS.app.name === 'map' && !LS.app.busy && document.querySelector('.sheet')); const said = await p.evaluate(() => document.querySelector('.sheet').textContent); if (!/could not be loaded/.test(said)) no.push('nothing is said about it: ' + said.slice(0, 60)); await p.click('.sheet .btn.go'); await p.unroute('**/pics-arsenal.js'); await p.evaluate(() => LS.app.go('battle', 0)); }
      await p.waitForFunction(() => LS.app.battle && LS.app.hud && !LS.app.busy);
      // the building itself, as the battle keeps it: without its picture there would be next to nothing in it
      const gone = await p.evaluate(async () => {
        const v = LS.app.view, B = LS.app.battle; B.coins = 1e5; B.five.forEach((t, i) => B.build(i, t)); await new Promise(r => setTimeout(r, 1200));
        return LS.towerOrder.filter(t => { const [key, box, draw, rim] = LS.towerSprites(t, 1, 0)[0], k = v.still(key, box, LS.TU, draw, rim).img, d = k.getContext('2d').getImageData(0, 0, k.width, k.height).data; let n = 0; for (let j = 3; j < d.length; j += 4) if (d[j] > 120) n++; return n < k.width * k.height * .4; });
      });
      if (gone.length) no.push('not to be seen: ' + gone.join(', ')); if (sec > 14) no.push('it took ' + sec.toFixed(0) + ' s');
    } catch (e) { no.push(e.message.split('\n')[0]); }
    for (const e of errs) no.push('ERROR ' + e); if (no.length) bad++; console.log((no.length ? 'FAIL ' : 'ok   ') + what + (no.length ? ': ' + no.join('; ') : '')); await cx.close();
  };
  const L = Object.keys(WITHOUT), left = L.slice(); await Promise.all([0, 1].map(async () => { while (left.length) await one(left.shift()); }));
  console.log(`${L.length - bad} of ${L.length} starts are fine`); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.stack); process.exit(1); });
