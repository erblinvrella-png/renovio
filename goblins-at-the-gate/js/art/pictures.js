/* Painted pictures: towers, trees, rocks, houses. What is in them stands in js/art/pics-*.js, one line for each: [width, height, picture as WebP].
   They are drawn into sprites like everything else, and whatever moves on them is drawn in code. Some have loose pieces, a banner or a fire:
   those are pictures of their own, name_1, name_2 .., and know where they belong: [.., x, y, width], as parts of the size of the big one. */
(function () {
  'use strict';
  const { TAU } = LS.util, { canvas, free } = LS.paint, store = {}, all = LS.pics || {}, names = Object.keys(all);
  /* Every picture is unpacked once before the game starts, so that it can be drawn at any time after that */
  const ready = Promise.all(names.map(n => new Promise(done => { const i = new Image(); i.onload = () => { store[n] = i; const p = i.decode ? i.decode() : null; p ? p.then(done, done) : done(); }; i.onerror = () => done(); i.src = 'data:image/webp;base64,' + all[n][2]; })));
  const size = n => all[n] ? all[n].slice(0, 2) : [1, 1], loose = n => { const l = []; for (let i = 1; all[n + '_' + i]; i++) l.push([n + '_' + i, ...all[n + '_' + i].slice(3)]); return l; };
  /* x, y: its upper left corner, w: how wide. Browsers blur or break up a picture that is made much smaller in one go, so it is halved until it nearly fits. */
  function put(c, n, x, y, w) {
    const i = store[n]; if (!i) return; const m = c.getTransform(), need = w * Math.hypot(m.a, m.b), h = w * i.naturalHeight / i.naturalWidth; let k = i, kw = i.naturalWidth, kh = i.naturalHeight;
    while (kw * .5 >= need && kw > 8) { const nw = Math.round(kw / 2), nh = Math.round(kh / 2), q = canvas(nw, nh), g = q.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(k, 0, 0, nw, nh); if (k !== i) free(k); k = q; kw = nw; kh = nh; }
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(k, x, y, w, h); if (k !== i) free(k);
  }
  /* The same at the size it will have in c, on a canvas of its own; s: pixels of that canvas for one unit. in(g) paints on it before it is used. */
  function sheet(c, n, w, over) { const [pw, ph] = size(n), m = c.getTransform(), s = Math.hypot(m.a, m.b), q = canvas(Math.max(1, Math.ceil(w * s)), Math.max(1, Math.ceil(w * ph / pw * s))), g = q.getContext('2d'); g.scale(s, s); put(g, n, 0, 0, w); if (over) { g.globalCompositeOperation = 'source-atop'; over(g); } return [q, s]; }
  /* In thin stripes, each pushed aside a little: cloth in the wind, a fire that flickers. move(t) -> [dx, dy, width] for the stripe at t, 0 above .. 1 below */
  function wave(c, n, w, move, over) { const [q, s] = sheet(c, n, w, over), H = q.height, W = q.width; for (let j = 0; j < H; j++) { const [dx, dy = 0, k = 1] = move((j + .5) / H); c.drawImage(q, 0, j, W, 1, dx + w * (1 - k) / 2, j / s + dy, W / s * k, 1.7 / s); } free(q); }
  /* light and shade that run down a piece of cloth with its folds */
  const folds = (h, k, col = '12,8,26') => g => { const q = g.createLinearGradient(0, 0, 0, h); for (let i = 0; i <= 12; i++) { const t = i / 12, a = Math.sin((k - t * .9) * TAU) * (.3 + t * .7); q.addColorStop(t, a > 0 ? `rgba(${col},${.34 * a})` : `rgba(255,250,235,${-.24 * a})`); } g.fillStyle = q; g.fillRect(-9, -9, 999, h + 18); };
  LS.pic = { ready, size, loose, put, sheet, wave, folds, names };
})();
