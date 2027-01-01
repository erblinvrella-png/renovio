/* node tests/cover.js : does any scenery stand in front of a road or a building spot? Looks at the painted pixels of all battlefields and 90 floors of the stair.
   Archways span the road on purpose, and a lamp post may cross its edge. */
const { chromium } = require('playwright'), { INK } = require('./browser.js'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errors = []; p.on('pageerror', e => errors.push((e.stack || e.message).split('\n').slice(0, 3).join(' | '))); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); await p.addInitScript(INK);
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.LS && LS.app && LS.app.node, null, { timeout: 60000 });
  const out = await p.evaluate(() => {
    // the game lets go of pictures it has used (their size becomes 0); this test still wants to look at them
    for (const k of ['width', 'height']) { const D = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, k); Object.defineProperty(HTMLCanvasElement.prototype, k, { ...D, set(v) { if (v) D.set.call(this, v); } }); }
    window.requestAnimationFrame = () => 0; const P = CanvasRenderingContext2D.prototype, draw = P.drawImage, list = LS.maps.map(m => [m.name, m]).concat(Array.from({ length: 90 }, (_, i) => { const seed = 11 + (i / 15 | 0) * 1237, n = i % 15 + 1, F = LS.dungeon.floor(LS.dungeon.start(seed), n); return [`Stair, run ${seed}, floor ${n} (${F.room}, ${F.theme})`, F.map]; })), res = [];
    const mask = new Map(), alphaOf = img => { let k = mask.get(img); if (!k) { const c = img.getContext('2d'); k = { w: img.width, h: img.height, d: c.getImageData(0, 0, img.width, img.height).data }; mask.set(img, k); } return k; };
    for (const [name, map] of list) {
      const seen = []; P.drawImage = function (img, ...a) { if (img && img.getContext && a.length === 4) { const t = this.getTransform(); seen.push({ img, x: t.e, y: t.f, m: Math.sign(t.a) || 1, k: Math.abs(t.a), ox: -a[0], oy: -a[1], w: a[2], h: a[3] }); } return draw.call(this, img, ...a); };
      let B; try { B = LS.board.paint(map, 1); } finally { P.drawImage = draw; } const W = B.W, all = seen.map(q => ({ ...q, x: q.x + W.x0, y: q.y + W.y0, still: true })).concat(B.live.map(q => ({ id: q.id, img: q.spr.img, x: q.x, y: q.y, m: q.m, k: 1, ox: q.spr.ox, oy: q.spr.oy, w: q.spr.w, h: q.spr.h })));
      const hit = (q, x, y) => { const u = ((x - q.x) / q.m + q.ox) / q.w, v = (y - q.y + q.oy) / q.h; if (u < 0 || v < 0 || u >= 1 || v >= 1) return false; const a = alphaOf(q.img); return a.d[((v * a.h | 0) * a.w + (u * a.w | 0)) * 4 + 3] > 120; };
      const road = [], spots = []; for (const z of B.roads) for (let d = 0; d < z.len; d += 8) { const s = z.at(d, 0); if (s.x < 0 || s.x > 1280 || s.y < 0 || s.y > 720) continue; for (const o of [-19, 0, 19]) { const t = z.at(d, o); road.push([t.x, t.y, o]); } } map.plots.forEach((s, i) => { for (let a = 0; a < 16; a++) for (const k of [.4, .9]) spots.push([s[0] + Math.cos(a / 16 * Math.PI * 2) * 45 * k, s[1] + Math.sin(a / 16 * Math.PI * 2) * 17 * k, i]); });
      for (const q of all) { let r = 0, mid = 0; const s = {}; for (const [x, y, o] of road) if (q.y > y - 2 && hit(q, x, y)) { r++; if (!o) mid++; } for (const [x, y, i] of spots) if (q.y > map.plots[i][1] && hit(q, x, y)) s[i] = (s[i] || 0) + 1; const S = Object.entries(s).filter(e => e[1] > 2); const arch = /^(support|hallway|ribgate)$/.test(q.id), lamp = /lamp/.test(q.id); if (arch ? S.some(e => e[1] > 4) : (lamp ? mid > 3 : mid > 0) || r > (lamp ? 5 : 3) || S.some(e => e[1] > 3)) res.push([name, q.id || 'still', Math.round(q.x), Math.round(q.y), 'road ' + r + '/' + mid, S.map(e => 'spot ' + e[0] + ' ' + map.plots[e[0]].slice(0, 2) + ' x' + e[1]).join(', ')].join('  ')); }
      mask.clear();
    } return { n: list.length, res };
  });
  for (const l of out.res) console.log('covers: ' + l); for (const e of errors) console.log('ERROR ' + e); console.log(`${out.n} battlefields, ${out.res.length} pieces of scenery in the way, ${errors.length} errors`); await b.close(); process.exit(out.res.length || errors.length ? 1 : 0);
})();
