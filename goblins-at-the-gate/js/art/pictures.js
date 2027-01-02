/* Painted pictures: towers, trees, rocks, houses. What is in them stands in js/art/pics-*.js, one line for each: [width, height, picture as WebP].
   They are drawn into sprites like everything else, and whatever moves on them is drawn in code. Some have loose pieces, a banner or a fire:
   those are pictures of their own, name_1, name_2 .., and know where they belong: [.., x, y, width], as parts of the size of the big one. */
(function () {
  'use strict';
  const { TAU } = LS.util, { canvas, free } = LS.paint, store = {}, all = LS.pics = LS.pics || {}, names = Object.keys(all), MORE = 'js/art/pics-arsenal.js';
  /* All pictures are read before the game starts, so that they can be drawn at any time after that. They are unpacked ahead as well, but nobody waits
     forever for that: a browser may put it off as long as the page is out of sight, and then it happens when they are drawn. */
  const unpack = list => { const busy = [], read = n => new Promise(done => { const i = new Image(); i.onload = () => { store[n] = i; if (i.decode) busy.push(i.decode().catch(() => {})); done(); }; i.onerror = () => done(); i.src = 'data:image/webp;base64,' + all[n][2]; }); return Promise.all(list.map(read)).then(() => Promise.race([Promise.all(busy), new Promise(r => setTimeout(r, 4000))])); };
  const ready = unpack(names);
  /* The title and the map do without the pictures of most towers. Those come in a file of their own as soon as the game is up, and whoever shows a tower waits for them.
     more() -> true, once they are there; false, if they could not be had: then it can be asked again. */
  let coming = null, full = false; const has = n => !!all[n] || !!dyes[n];
  const more = () => coming || (coming = ready.then(() => new Promise(done => { const s = document.createElement('script'); s.src = MORE; s.onload = () => done(true); s.onerror = () => { s.remove(); done(false); }; document.head.appendChild(s); })).then(ok => { if (!ok) { coming = null; return false; } const had = new Set(names), list = Object.keys(all).filter(n => !had.has(n)); names.push(...list); return unpack(list).then(() => full = true); }));
  /* The same picture in other colours, made when it is first needed. steps: [how, colour, strength, from, to]; how: a blend mode of the canvas,
     from, to: only between these heights of the picture, 0 above .. 1 below (the leaves, but not the trunk) */
  const dyes = {}, dye = (n, from, steps) => { dyes[n] = [from, steps]; };
  const get = n => { if (store[n] || !dyes[n]) return store[n]; const [from, steps] = dyes[n], i = get(from); if (!i) return null; const [w, h] = size(from), k = canvas(w, h), g = k.getContext('2d'); g.drawImage(i, 0, 0, w, h); for (const [how, col, a = 1, v0 = 0, v1 = 1] of steps) { g.globalCompositeOperation = how; g.globalAlpha = a; g.fillStyle = col; g.fillRect(0, v0 * h, w, (v1 - v0) * h); } g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(i, 0, 0, w, h); return store[n] = k; };
  const size = n => dyes[n] ? size(dyes[n][0]) : all[n] ? all[n].slice(0, 2) : [1, 1], loose = n => { const l = []; for (let i = 1; all[n + '_' + i]; i++) l.push([n + '_' + i, ...all[n + '_' + i].slice(3)]); return l; };
  /* x, y: its upper left corner, w: how wide, h: how high, if it is to be squashed. Browsers blur or break up a picture that is made much smaller in one go, so it is halved until it nearly fits. */
  function put(c, n, x, y, w, h) {
    const i = get(n); if (!i) return; const m = c.getTransform(), need = w * Math.hypot(m.a, m.b); let k = i, kw = i.naturalWidth || i.width, kh = i.naturalHeight || i.height; h = h || w * kh / kw;
    while (kw * .5 >= need && kw > 8) { const nw = Math.round(kw / 2), nh = Math.round(kh / 2), q = canvas(nw, nh), g = q.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(k, 0, 0, nw, nh); if (k !== i) free(k); k = q; kw = nw; kh = nh; }
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(k, x, y, w, h); if (k !== i) free(k);
  }
  /* The same at the size it will have in c, on a canvas of its own; s: pixels of that canvas for one unit. in(g) paints on it before it is used. */
  function sheet(c, n, w, over) { const [pw, ph] = size(n), m = c.getTransform(), s = Math.hypot(m.a, m.b), q = canvas(Math.max(1, Math.ceil(w * s)), Math.max(1, Math.ceil(w * ph / pw * s))), g = q.getContext('2d'); g.scale(s, s); put(g, n, 0, 0, w); if (over) { g.globalCompositeOperation = 'source-atop'; over(g); } return [q, s]; }
  /* In thin stripes, each pushed aside a little: cloth in the wind, a fire that flickers. move(t) -> [dx, dy, width] for the stripe at t, 0 above .. 1 below */
  function wave(c, n, w, move, over) { const [q, s] = sheet(c, n, w, over), H = q.height, W = q.width; for (let j = 0; j < H; j++) { const [dx, dy = 0, k = 1] = move((j + .5) / H); c.drawImage(q, 0, j, W, 1, dx + w * (1 - k) / 2, j / s + dy, W / s * k, 1.7 / s); } free(q); }
  /* The same in upright stripes, for a flag on a pole. move(t) -> how far up or down, 0 at the pole .. 1 at the free end */
  function fly(c, n, w, move, over) { const [q, s] = sheet(c, n, w, over), H = q.height, W = q.width; for (let j = 0; j < W; j++) c.drawImage(q, j, 0, 1, H, j / s, move((j + .5) / W), 1.7 / s, H / s); free(q); }
  /* Light and shade that run down a piece of cloth with its folds, or along it (side) */
  const folds = (h, k, col = '12,8,26', side = false) => g => { const q = side ? g.createLinearGradient(0, 0, h, 0) : g.createLinearGradient(0, 0, 0, h); for (let i = 0; i <= 12; i++) { const t = i / 12, a = Math.sin((k - t * .9) * TAU) * (.3 + t * .7); q.addColorStop(t, a > 0 ? `rgba(${col},${.34 * a})` : `rgba(255,250,235,${-.24 * a})`); } g.fillStyle = q; g.fillRect(-9, -9, 999, 999); };
  /* The loose pieces of a picture as moving parts, as towers and scenery have them. q: { n: its name, w: how wide it is drawn, at(u, v): a point of it }.
     Banners hang from their upper edge and the wind runs down through them. Flames (kind 1) and vapour (kind 2) stand on their lower edge. What is of kind 3 swings on its upper end, and kind 4 is a flag that flies from its left edge. */
  const moving = q => loose(q.n).map(([n, u, v, k, kind]) => {
    const w = k * q.w, [pw, ph] = size(n), h = w * ph / pw, [x, y] = q.at(u, v), sin = Math.sin;
    if (!kind) return { id: n, z: 0, x, y, frames: 14, rim: 0, box: { x: -8, y: -4, w: w + 16, h: h + 10 }, draw: (c, k) => wave(c, n, w, t => [sin((k - t * .62) * TAU) * 5.2 * t, -t * (1 + sin((k - .2) * TAU)) * 1.4, 1 - Math.abs(sin((k - t * .6) * TAU)) * .05 * t], folds(h, k)), move: S => ({ k: S.t * .78 + x * .013 }) };
    if (kind === 3) return { id: n, z: 1, x: x + w / 2, y, frames: 1, rim: 0, box: { x: -w / 2 - 2, y: -2, w: w + 4, h: h + 4 }, draw: c => put(c, n, -w / 2, 0, w), move: S => ({ r: sin(S.t * 1.5 + x * .4) * .13 + sin(S.t * 2.7 + x) * .04 + (S.kick || 0) * .1 }) };
    if (kind === 4) return { id: n, z: 1, x, y, frames: 16, rim: 0, box: { x: -4, y: -h * .14 - 4, w: w + 10, h: h * 1.28 + 8 }, draw: (c, k) => fly(c, n, w, t => sin((k - t * 1.05) * TAU) * h * .13 * t * (1.2 - t * .2), folds(w, k, '12,8,26', true)), move: S => ({ k: S.t * 1.05 + x * .013, r: sin(S.t * 1.3 + x) * .03 }) };
    const hot = kind === 1; return { id: n, z: 0, x: x + w / 2, y: y + h, frames: 14, rim: 0, glow: [hot ? '#ffa23c' : '#b4f02a', (hot ? 1.5 : 1.1) * Math.max(w, h * .6), -h * .4], box: { x: -w / 2 - 7, y: -h * 1.16 - 4, w: w + 14, h: h * 1.16 + 7 }, draw(c, k) { c.translate(-w / 2, -h); wave(c, n, w, t => { const u = 1 - t; return [(sin((k * 2 + t * .9) * TAU) * 1.5 + sin((k + t * .6) * TAU) * 2.2) * u * (hot ? w / 17 : 1.5), -u * sin(k * TAU * 2) * h * .07, 1 + sin((k * 2 + t * 1.3) * TAU) * .12 * u]; }); }, move: S => ({ k: S.t * (hot ? 1.5 : .5) + x * .03, sy: hot ? 1 + sin(S.t * 8.6 + x) * .07 + (S.open || 0) * .2 + (S.kick || 0) * .12 : 1, flare: sin(S.t * 13 + x) * .14 + sin(S.t * 7.3 + x * 2) * .1 }) };
  });
  /* Nothing but light: a window, a lantern, a crystal. It is never quite still. */
  const light = (id, x, y, r, col = '#ffb13c', o = {}) => ({ id, z: o.z ?? 1, x, y, lit: true, glow: [col, r, 0], move: S => ({ flare: Math.sin(S.t * (o.v || 8) + x) * (o.beat || .14) + Math.sin(S.t * (o.v || 8) * 1.6 + y) * .08 + (S.kick || 0) * (o.wake ?? .4) + (o.charge ? ((S.load ?? 1) - .5) * o.charge : 0) + (S.beam || 0) * .5 }) });
  LS.pic = { ready, more, get full() { return full; }, has, size, loose, dye, put, sheet, wave, fly, moving, light, names };
})();
