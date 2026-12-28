/* The pictures of the story, one function set for each: still is painted once, live again and again, front once on top of what moves.
   Units: a full page is 1000 wide and 514 high; a picture is measured from its own upper left corner. */
(function () {
  'use strict';
  const { TAU, rng, clamp, lerp } = LS.util, A = LS.paint, { INK, piece, fill, line, disc, dot, slab, tube, rod, oval, box, poly, dark, light, blend, alpha, at, halo, cutout } = A, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const X = LS.panels = {}, T = LS.panelTools = {};

  /* ---- What a picture can ask for. u: pixels a unit; the shelf keeps what has been drawn ---- */
  LS.panelKit = (u, shelf, W, H) => {
    const keep = (key, make) => { let s = shelf.get(key); if (!s) shelf.set(key, s = make()); return s; };
    const put = (c, s, x, y, o = {}) => { c.save(); c.translate(x, y); if (o.r) c.rotate(o.r); c.scale((o.flip ? -1 : 1) * (o.sx || 1), o.sy || 1); if (o.a !== undefined) c.globalAlpha *= o.a; c.drawImage(s.img, -s.ox / u, -s.oy / u, s.img.width / u, s.img.height / u); c.restore(); };
    /* the colour of the air, and light from one side */
    const dress = (s, o) => {
      const g = s.img.getContext('2d'), w = s.img.width, h = s.img.height; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop';
      if (o.dim) { g.globalAlpha = o.dim[1]; g.fillStyle = o.dim[0]; g.fillRect(0, 0, w, h); } if (o.lit) { const [side, col, a] = o.lit, q = g.createLinearGradient(side > 0 ? w : 0, 0, side > 0 ? w * .3 : w * .7, 0); q.addColorStop(0, alpha(col, a)); q.addColorStop(1, alpha(col, 0)); g.globalAlpha = 1; g.fillStyle = q; g.fillRect(0, 0, w, h); } if (o.under) { const q = g.createLinearGradient(0, h, 0, h * .2); q.addColorStop(0, alpha(o.under[0], o.under[1])); q.addColorStop(1, alpha(o.under[0], 0)); g.globalAlpha = 1; g.fillStyle = q; g.fillRect(0, 0, w, h); } g.restore(); return s;
    };
    const mood = o => (o.dim ? o.dim.join() : '') + (o.lit ? o.lit.join() : '') + (o.under ? o.under.join() : '');
    /* a figure from the game. o: anim, t, speed, ph, k (a fixed moment), n (how many drawings), talk (seconds it speaks), flip, a, r, dim, lit, flat */
    const fig = (c, set, id, x, y, s, o = {}) => {
      const a = LS[set][id], anim = o.anim || 'idle', n = o.n || (anim === 'walk' ? 10 : 8), k = o.k !== undefined ? o.k : (((o.t || 0) * (o.speed || (anim === 'walk' ? 1.25 : .7)) + (o.ph || 0)) % 1 + 1) % 1, i = Math.min(n - 1, Math.floor(k * n)), mouth = o.talk && o.t < o.talk ? Math.abs(sin(o.t * 11)) > .5 ? .8 : .25 : o.open, v = s * u, key = [set, id, anim, o.k !== undefined ? k : i + '/' + n, v.toFixed(2), mouth, mood(o), o.flat, o.rim, o.v].join('|');
      const spr = keep(key, () => { const p = a.pose ? a.pose(anim, o.k !== undefined ? k : i / n) : LS.rig.pose(anim, o.k !== undefined ? k : i / n, a); if (mouth !== undefined) p.open = mouth; if (o.pose) Object.assign(p, o.pose); const q = cutout(a.box, v, 1, g => a.draw(g, p, 0), { rim: Math.max(1, v * (o.rim ?? 1.9)) }); if (o.flat) { const m = A.tint(q.img, o.flat); q.img.width = q.img.width; q.img.getContext('2d').drawImage(m, 0, 0); } dress(q, o); if (a.over && !o.flat) { const g = q.img.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(q.ox, q.oy); g.scale(v, v); a.over(g, p, 0); g.restore(); } return q; });
      put(c, spr, x, y, o);
    };
    /* scenery from the maps: id, or 'gate:house' */
    const prop = (c, id, x, y, s, o = {}) => { const g = id.startsWith('gate:'), D = g ? LS.gate[id.slice(5)] : LS.props[id], v = s * u, key = ['prop', id, v.toFixed(2), o.seed, mood(o), o.flat].join('|'), spr = keep(key, () => { const q = cutout(D.box, v, 1, G => g ? D.draw(G, 0) : D.draw(G, rng(o.seed || 7), o.v || 0), { rim: Math.max(1, v * 1.7) }); if (o.flat) { const m = A.tint(q.img, o.flat); q.img.width = q.img.width; q.img.getContext('2d').drawImage(m, 0, 0); } return dress(q, o); }); put(c, spr, x, y, o); };
    /* anything else that is drawn once and then moved about */
    const thing = (c, key, b, s, draw, x, y, o = {}) => { const v = s * u, spr = keep('own|' + key + '|' + v.toFixed(2) + mood(o), () => dress(cutout(b, v, 1, draw, { rim: o.rim === 0 ? 0 : Math.max(1, v * (o.rim ?? 1.8)) }), o)); put(c, spr, x, y, o); };
    return { u, fig, prop, thing, put, keep, W, H };
  };

  /* ---- Air, land and light ---- */
  T.grad = (c, x0, y0, x1, y1, cols) => { const g = c.createLinearGradient(x0, y0, x1, y1); cols.forEach((q, i) => Array.isArray(q) ? g.addColorStop(q[0], q[1]) : g.addColorStop(i / (cols.length - 1), q)); return g; };
  T.sky = (c, w, h, ...cols) => { c.fillStyle = T.grad(c, 0, 0, 0, h, cols); c.fillRect(0, 0, w, h); };
  T.glow = (c, x, y, r, col, a = .6, mode = 'screen') => { c.save(); c.globalCompositeOperation = mode; halo(c, x, y, r, col, a); c.restore(); };
  /* everything outside the light gets darker */
  T.night = (c, w, h, x, y, r0, r1, col, a, sq = 1) => { c.save(); c.translate(x, y); c.scale(1, sq); const g = c.createRadialGradient(0, 0, r0, 0, 0, r1); g.addColorStop(0, alpha(col, 0)); g.addColorStop(1, alpha(col, a)); c.fillStyle = g; c.fillRect(-x - 5, (-y - 5) / sq, w + 10, (h + 10) / sq); c.restore(); };
  T.stars = (c, r, n, w, h, col = '#ffffff') => { for (let i = 0; i < n; i++) { c.globalAlpha = .35 + r() * .65; dot(c, r() * w, r() * h, .6 + r() * 1.3, col); } c.globalAlpha = 1; };
  T.rays = (c, x, y, R, n, col, a, turn = 0) => { c.save(); c.translate(x, y); c.rotate(turn); c.fillStyle = (() => { const g = c.createRadialGradient(0, 0, R * .1, 0, 0, R); g.addColorStop(0, alpha(col, a)); g.addColorStop(1, alpha(col, 0)); return g; })(); c.beginPath(); for (let i = 0; i < n; i++) { const q = i / n * TAU, d = PI / n * .52; c.moveTo(0, 0); c.lineTo(cos(q - d) * R, sin(q - d) * R); c.lineTo(cos(q + d) * R, sin(q + d) * R); } c.fill(); c.restore(); };
  const height = (x, y, waves) => { for (const [a, l, p] of waves) y += sin(x / l + p) * a; return y; };
  T.ridge = (w, h, y, waves) => { const d = new Path2D(); d.moveTo(-30, h + 40); for (let x = -30; x <= w + 30; x += 8) d.lineTo(x, height(x, y, waves)); d.lineTo(w + 30, h + 40); d.closePath(); return d; };
  T.top = height;
  T.hill = (c, r, w, h, y, waves, col, o = {}) => { const d = T.ridge(w, h, y, waves); c.save(); c.lineJoin = 'round'; if (o.ow !== 0) { c.strokeStyle = o.ink || dark(col, .55); c.lineWidth = o.ow || 6; c.stroke(d); } c.fillStyle = col; c.fill(d); c.clip(d); for (let i = 0; i < (o.spots ?? 16); i++) { c.fillStyle = alpha(r() < .5 ? dark(col, .12) : light(col, .16), .7); c.fill(LS.board.splotch(r, r() * w, y + 6 + r() * (h - y), 30 + r() * 60, 6 + r() * 12, 10)); } c.translate(0, 3); c.strokeStyle = light(col, o.edge ?? .42); c.lineWidth = 3.4; c.stroke(d); c.restore(); return d; };
  T.tufts = (c, r, n, x0, x1, y0, y1, col, s = 1.6) => { for (let i = 0; i < n; i++) { const y = lerp(y0, y1, r()); LS.board.tuftAt(c, lerp(x0, x1, r()), y, s * (.7 + r() * .6), alpha(col, .9), r); } };
  T.cloud = (c, x, y, s, seed, col, shade) => { c.save(); c.translate(x, y); c.scale(s, s); LS.sceneKit.cloudDraw(c, seed, col, shade); c.restore(); };
  T.peaks = (c, r, list, rock, snow, ink) => { for (const [x, y, w, h] of list) LS.sceneKit.peak(c, r, x, y, w, h, rock, snow, ink || dark(rock, .35), 4); };
  /* a road that comes towards us: [x, y, half width] from far to near */
  T.road = (c, r, pts, col, o = {}) => {
    const L = [], R = []; for (let i = 0; i <= 40; i++) { const q = i / 40 * (pts.length - 1), a = Math.min(pts.length - 2, Math.floor(q)), t = q - a, p0 = pts[Math.max(0, a - 1)], p1 = pts[a], p2 = pts[a + 1], p3 = pts[Math.min(pts.length - 1, a + 2)], f = k => .5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t); L.push([f(0) - f(2), f(1)]); R.push([f(0) + f(2), f(1)]); }
    const d = poly([...L, ...R.reverse()]); c.save(); c.lineJoin = 'round'; c.strokeStyle = o.ink || dark(col, .5); c.lineWidth = 6; c.stroke(d); c.fillStyle = col; c.fill(d); c.clip(d); for (let i = 0; i < 26; i++) { c.fillStyle = alpha(r() < .5 ? light(col, .3) : dark(col, .14), .55); const [x0, y0, x1, y1] = o.area || [0, 0, 600, 300]; c.fill(LS.board.splotch(r, lerp(x0, x1, r()), lerp(y0, y1, r()), 20 + r() * 34, 4 + r() * 6, 9)); } c.restore(); return d;
  };
  /* a wall of big stones */
  T.stones = (c, r, x, y, w, h, col, o = {}) => { const d = o.d || box(x, y, w, h), row = o.row || 26; c.save(); c.lineJoin = 'round'; c.strokeStyle = o.ink || INK; c.lineWidth = o.ow ?? 6; if (o.ow !== 0) c.stroke(d); c.fillStyle = dark(col, .32); c.fill(d); c.clip(d); let j = 0; for (let yy = y; yy < y + h; yy += row, j++) { let xx = x - r() * 40 - (j & 1) * 18; while (xx < x + w) { const bw = 34 + r() * 34, q = r(); c.fillStyle = q < .3 ? light(col, .1 + r() * .08) : q < .55 ? dark(col, .07 + r() * .08) : col; c.beginPath(); c.roundRect(xx + 1.6, yy + 1.6, bw - 3.2, row - 3.2, 4); c.fill(); c.fillStyle = 'rgba(255,255,240,.2)'; c.fillRect(xx + 5, yy + 2.6, bw - 11, 2); xx += bw; } } c.restore(); };
  /* the inside of a mountain: a far wall, teeth from above, ground below */
  T.cave = (c, r, w, h, o) => {
    T.sky(c, w, h, dark(o.far, .3), o.far, light(o.far, .06), dark(o.far, .2)); for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h, s = 16 + r() * 46; c.fillStyle = alpha(r() < .5 ? light(o.far, .12) : dark(o.far, .2), .5); c.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + r() * .6; c.lineTo(x + cos(a) * s * (.6 + r() * .6), y + sin(a) * s * (.5 + r() * .5)); } c.fill(); }
    for (let i = 0; i < 12; i++) { let x = r() * w, y = r() * h * .8; const d = new Path2D(); d.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - .4) * 22; y += 6 + r() * 14; d.lineTo(x, y); } line(c, d, alpha(dark(o.far, .4), .6), 2); }
    const teeth = (y0, len, col, ow, n) => { const d = new Path2D(); d.moveTo(-20, -20); let x = -20; d.lineTo(-20, y0); while (x < w + 20) { const tw = n * (.5 + r() * .9), q = len * (.25 + r() * r()); d.quadraticCurveTo(x + tw * .32, y0 + q * .18, x + tw * .46, y0 + q); d.quadraticCurveTo(x + tw * .62, y0 + q * .18, x + tw, y0 + (r() - .5) * 8); x += tw; } d.lineTo(w + 20, -20); d.closePath(); c.save(); c.strokeStyle = INK; c.lineWidth = ow; c.lineJoin = 'round'; c.stroke(d); c.fillStyle = col; c.fill(d); c.clip(d); c.translate(-3, -4); c.strokeStyle = light(col, .24); c.lineWidth = 3; c.stroke(d); c.restore(); };
    if (o.ceil !== 0) { teeth((o.ceil || 26) + 8, (o.len || 70) * .8, blend(o.near, o.far, .5), 4, 34); teeth((o.ceil || 26) - 8, o.len || 70, o.near, 5.4, 46); } if (o.ground !== undefined) T.hill(c, r, w, h, o.ground, [[5, 60, 1], [3, 23, 2]], o.floor, { ink: INK, spots: 18, edge: .3 });
  };

  /* ---- Fire, sparks, steam ---- */
  const FL = new Map(), flameOf = (col, hot) => { const k = col + hot; let f = FL.get(k); if (!f) FL.set(k, f = LS.stone.flame('t', 0, 0, 1, 1, col, hot)); return f; };
  T.flame = (c, x, y, s, t, o = {}) => { c.save(); c.translate(x, y); if (o.r) c.rotate(o.r); c.scale(s * (o.sx || 1), s); flameOf(o.col || '#ff8a1f', o.hot || '#ffe45a').draw(c, ((t * (o.speed || 1.7) + (o.ph || 0)) % 1 + 1) % 1); c.restore(); };
  /* a big fire is many small ones */
  T.fire = (c, x, y, s, t, o = {}) => { for (const [dx, dy, k, ph] of [[-15, 1, 1.1, .3], [15, 0, 1.2, .7], [-6, -3, 1.7, .1], [7, -2, 1.55, .5], [0, 3, 1.2, .85]]) T.flame(c, x + dx * s, y + dy * s, k * s, t, { ...o, ph, speed: (o.speed || 1.7) * (.85 + ph * .3) }); };
  T.sparks = (c, t, n, x, y, w, h, o = {}) => { for (let i = 0; i < n; i++) { const a = (i * .618) % 1, b = (i * .377 + .2) % 1, k = (t * (o.speed || .28) * (.7 + b * .6) + a) % 1, q = sin(k * PI); c.globalAlpha = q * (o.a || .95); dot(c, x + (b - .5) * w * (.5 + k * .7) + sin(t * 2 + i) * 6 * k + (o.dx || 0) * k, y - h * k, (o.r || 1.8) * (1 - k * .5), o.cols ? o.cols[i % o.cols.length] : i % 3 ? '#ffb03a' : '#fff0a8'); } c.globalAlpha = 1; };
  T.puffs = (c, t, n, x, y, w, h, col, s = 10, a = .5, dx = 14) => { for (let i = 0; i < n; i++) { const k = (t * .22 + i / n) % 1; c.globalAlpha = a * sin(k * PI); dot(c, x + sin(i * 2.4 + t * .8) * w * .3 + dx * k, y - h * k, s * (.5 + k), col); } c.globalAlpha = 1; };
  T.dust = (c, t, n, x0, x1, y, col, s = 8, a = .5) => { for (let i = 0; i < n; i++) { const k = (t * .9 + i * .37) % 1; c.globalAlpha = a * (1 - k); dot(c, lerp(x0, x1, (i * .618 + Math.floor(t * .9 + i * .37) * .31) % 1), y - k * 14 - i % 3 * 3, s * (.4 + k), col); } c.globalAlpha = 1; };
  T.shade = (c, x, y, w, a = .3, h = w * .24) => { c.fillStyle = `rgba(20,10,20,${a})`; c.beginPath(); c.ellipse(x, y, w, h, 0, 0, TAU); c.fill(); };
  T.bird = (c, x, y, s, t, col = INK) => { const f = sin(t * 9) * 5; line(c, `M${x - 9 * s} ${y - f * s} Q${x - 4 * s} ${y - 5 * s} ${x} ${y} Q${x + 4 * s} ${y - 5 * s} ${x + 9 * s} ${y - f * s}`, col, 2.2 * s); };
  T.steam = (c, x, y, s, t, a = .7) => { for (const m of [-1, 0, 1]) { c.globalAlpha = a * (.55 + .45 * sin(t * 1.6 + m)); const d = new Path2D(); for (let i = 0; i <= 12; i++) { const k = i / 12, px = x + m * 9 * s + sin(k * 6 + t * 2.4 + m) * 4 * s * k, py = y - k * 34 * s; i ? d.lineTo(px, py) : d.moveTo(px, py); } line(c, d, '#ffffff', 3 * s); } c.globalAlpha = 1; };

  /* ================= The Harvest ================= */
  X.fields = {
    still(c, w, h, r, K) {
      T.sky(c, w, h, '#4fb0ea', '#9ed9f6', '#e6f6f2', '#fff0c4'); T.rays(c, 470, 40, 260, 14, '#fff6c8', .55, .1); T.glow(c, 470, 40, 90, '#fff2a8', .9); disc(c, 470, 40, 21, 21, '#ffe25a', { ow: 0, s: .08, l: .5 });
      for (const [x, y, s, i] of [[330, 48, .62, 1], [70, 128, .5, 2], [540, 96, .55, 3]]) T.cloud(c, x, y, s, i);
      T.peaks(c, r, [[60, 170, 190, 78], [190, 174, 170, 60], [330, 172, 200, 84], [520, 174, 190, 66]], '#93b4d2', '#ffffff', '#6d8fb3'); T.hill(c, r, w, h, 150, [[10, 90, 1], [5, 37, .3]], '#7fb04e', { ink: '#4c7030' });
      for (let i = 0; i < 26; i++) K.prop(c, i % 3 ? 'oak_teal' : 'pine', 8 + i * 22 + r() * 8, T.top(i * 22, 150, [[10, 90, 1], [5, 37, .3]]) + 8, .2 + r() * .06, { seed: i });
      T.hill(c, r, w, h, 176, [[9, 120, 2.2], [4, 41, 1]], '#9cc83f', { ink: '#4f7a1c' }); K.prop(c, 'keep', 362, 184, .66, { seed: 4 }); K.prop(c, 'cottage_red', 262, 190, .42, { seed: 2 }); K.prop(c, 'cottage', 456, 188, .4, { seed: 5, flip: true }); K.prop(c, 'windmill', 520, 190, .5, { seed: 6 });
      T.road(c, r, [[362, 184, 5], [350, 196, 7], [316, 212, 11], [330, 236, 19], [390, 262, 30]], '#e2c188', { area: [290, 180, 420, 262] });
      // golden fields, row by row
      const field = (pts, col) => { const d = poly(pts); c.save(); c.lineJoin = 'round'; c.strokeStyle = '#7a5a12'; c.lineWidth = 5; c.stroke(d); c.fillStyle = col; c.fill(d); c.clip(d); const [x0, y0, x1, y1] = [Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1]))]; for (let y = y0; y < y1 + 12; y += 6 + (y - y0) * .05) for (let x = x0 + r() * 5; x < x1; x += 5) { const q = 1 + (y - y0) / 70, s = r(); line(c, `M${x} ${y + 6 * q} Q${x + 1} ${y} ${x + (r() - .3) * 3} ${y - 6 * q}`, s < .4 ? dark(col, .22) : s < .8 ? light(col, .34) : '#fff0b0', 1.7 * q); } c.restore(); };
      field([[-10, 196], [96, 188], [250, 198], [290, 216], [286, 264], [-10, 264]], '#f0b93a'); field([[404, 204], [470, 198], [570, 200], [570, 264], [452, 264]], '#eeb033');
      K.prop(c, 'hay', 332, 212, .4, { seed: 3 }); K.prop(c, 'bales', 420, 222, .54, { seed: 8 });
    },
    live(c, t, w, h, K) {
      for (let i = 0; i < 5; i++) T.bird(c, (260 + i * 17 + t * 9) % 620 - 30, 74 + (i % 2 ? i * 5 : -i * 4) + sin(t + i) * 3, .62, t + i * .3, '#44607c');
      T.shade(c, 116, 236, 26, .22); K.fig(c, 'heroArt', 'barley', 116, 236, .84, { t }); const d = t * 11 % 150; T.shade(c, 232 + d, 246, 24, .2); K.fig(c, 'heroArt', 'pip', 232 + d, 246, .72, { t, anim: 'walk', speed: .8 });
    },
    front(c, w, h, r, K) { for (let i = 0; i < 70; i++) { const x = i * 8.2 + r() * 5, q = 13 + r() * 13; line(c, `M${x} ${h + 6} Q${x + 2} ${h - q * .6} ${x + (r() - .3) * 7} ${h - q}`, '#6d4c0c', 5); line(c, `M${x} ${h + 6} Q${x + 2} ${h - q * .6} ${x + (r() - .3) * 7} ${h - q}`, r() < .5 ? '#ffd258' : '#e9a92c', 2.8); } }
  };
  X.bush = {
    still(c, w, h, r, K) {
      T.sky(c, w, h, '#f2925a', '#f9bd72', '#ffdf9c'); T.glow(c, 210, 150, 200, '#ffe9a8', .7); for (let i = 0; i < 9; i++) K.prop(c, i % 2 ? 'oak_dark' : 'pine', 14 + i * 34, 186 + r() * 10, .66 + r() * .3, { seed: i + 3, flat: i % 3 ? '#7c4a4e' : '#8d5552' });
      T.hill(c, r, w, h, 180, [[5, 70, 1]], '#8fae3a', { ink: '#4c5a16' }); T.tufts(c, r, 60, 0, 300, 196, 246, '#5d7c1e', 1.7); K.prop(c, 'oak_dark', 26, 212, 1.24, { seed: 5, dim: ['#4a1f3c', .25] });
      // the house with the window: the pie stands on the sill to cool
      const W = 282; T.stones(c, r, W, 34, 180, 240, '#e9d3ac', { row: 24 }); slab(c, W - 8, 28, 22, 240, '#8a5328', 2, { dx: 5, dy: 0 }); piece(c, `M${W - 40} 40 L${W + 200} 40 L${W + 200} -24 L${W - 4} -24 Z`, '#c4502e', { dx: 0, dy: 10, in: g => { for (let y = -20; y < 40; y += 15) for (let x = W - 40 + (y / 15 & 1) * 11; x < W + 200; x += 22) piece(g, `M${x} ${y} L${x + 21} ${y} C${x + 21} ${y + 14} ${x + 14} ${y + 19} ${x + 10.5} ${y + 19} C${x + 6} ${y + 19} ${x} ${y + 14} ${x} ${y} Z`, r() < .4 ? '#d4603a' : '#c4502e', { ow: 2.4, dx: 2, dy: 3, w: 1 }); } });
      slab(c, W + 40, 74, 96, 92, '#7a4a24', 4, { dx: 4, dy: 3 }); piece(c, box(W + 48, 82, 80, 78, 2), '#ffd97a', { ow: 3, s: 0, l: 0 }); T.glow(c, W + 88, 122, 56, '#fff2b8', .8); for (const [x, y, ww, hh] of [[W + 85, 82, 6, 78], [W + 48, 106, 80, 6]]) slab(c, x, y, ww, hh, '#8a5328', 1, { ow: 2.6, dx: 1, dy: 1 }); slab(c, W + 28, 162, 120, 15, '#a8683a', 3, { dx: 4, dy: 4 });
      for (const s of [-1, 1]) at(c, W + 88 + s * 72, 120, 0, g => { slab(g, -15, -48, 30, 96, '#3f78a9', 3, { dx: 4, dy: 3 }); for (let y = -38; y < 44; y += 13) line(g, `M-10 ${y} L10 ${y}`, dark('#3f78a9', .3), 3); });
    },
    live(c, t, w, h, K) {
      K.thing(c, 'pie', { x: -36, y: -26, w: 72, h: 46 }, 1, g => LS.folkKit.pie(g), 370, 147); T.steam(c, 370, 126, .9, t, .75);
      const up = q => Math.max(0, sin(t * .9 + q)) * 12; K.fig(c, 'foeArt', 'goblin', 84, 246 - up(0), 1.16, { t, dim: ['#6a2a3c', .12], lit: [1, '#ffd98a', .3] }); K.fig(c, 'folk', 'nibplain', 152, 256 - up(2.2) * .7, 1.02, { t, ph: .4, dim: ['#6a2a3c', .12] }); K.fig(c, 'foeArt', 'goblin', 224, 252 - up(4), 1.28, { t, ph: .6, talk: 99, dim: ['#6a2a3c', .1], lit: [1, '#ffd98a', .35] });
    },
    front(c, w, h, r, K) { K.prop(c, 'bush_dark', 40, 262, 1.26, { seed: 2 }); K.prop(c, 'bush', 118, 266, 1.3, { seed: 4 }); K.prop(c, 'bush_dark', 196, 264, 1.36, { seed: 7 }); K.prop(c, 'bush', 262, 268, 1.16, { seed: 5 }); T.tufts(c, r, 26, 0, w, 240, 254, '#46600f', 2.6); }
  };
  const HOUSEHOLD = ['chair', 'hen', 'bundle', 'clock', 'wash', 'chair', 'bundle', 'kid', 'hen', 'clock'];
  /* goblins without end; rows from the back to the front: [y, size, speed, how many] */
  const stream = (c, t, K, w, rows, o = {}) => { for (const [y, s, v, n, dim] of rows) { const span = w + 170 * s; for (let i = 0; i < n; i++) { const id = (o.who || HOUSEHOLD)[(i * 3 + Math.round(y)) % (o.who || HOUSEHOLD).length], k = ((i + ((i * 37) % 10) / 22) / n * span + t * v) % span, x = o.back ? w + 85 * s - k : k - 85 * s, yy = y + ((i * 53) % 7) - 3; T.shade(c, x, yy, 22 * s, .26); K.fig(c, 'folk', id, x, yy, s, { t, anim: 'walk', speed: o.speed || 1.7, ph: i * .27, n: 8, flip: o.back, dim: dim && [o.air || '#7a2c2c', dim], lit: o.lit }); } } };
  X.exodus = {
    sound: 'rumble',
    still(c, w, h, r, K) {
      T.sky(c, w, h, '#2f2450', '#8a3a5c', '#e8703e', '#ffc266'); T.glow(c, 60, 130, 200, '#ff6a2a', .8); for (const [x, y, s, i] of [[90, 40, 1.1, 1], [250, 62, .8, 2], [420, 34, .9, 3]]) T.cloud(c, x, y, s, i, '#5a3358', '#3a2348');
      T.peaks(c, r, [[40, 146, 190, 108], [150, 150, 150, 70], [300, 150, 190, 54], [460, 150, 170, 70]], '#4a2f58', null, '#2c1c3c'); T.puffs(c, 1.7, 7, 40, 46, 30, 50, '#241833', 17, .8, 26); T.hill(c, r, w, h, 140, [[7, 70, 1]], '#6d3f4a', { ink: '#33202c' }); for (let i = 0; i < 17; i++) K.prop(c, 'pine', 6 + i * 31 + r() * 9, 148 + r() * 8, .3 + r() * .14, { seed: i, flat: '#4a2c40' });
      T.hill(c, r, w, h, 158, [[4, 90, 2]], '#a8804a', { ink: '#4c3420', spots: 26 }); T.tufts(c, r, 34, 0, w, 162, 172, '#6d5a24', 1.4);
    },
    live(c, t, w, h, K) { T.dust(c, t, 16, 0, w, 206, '#e8c894', 9, .4); stream(c, t, K, w, [[178, .52, 40, 9, .42], [206, .74, 54, 7, .24], [244, 1.06, 72, 5, .08]], { lit: [-1, '#ffa04a', .4] }); T.dust(c, t + 3, 12, 0, w, 250, '#f2d8a8', 11, .45); }
  };
  X.stand = {
    sound: 'flag',
    still(c, w, h, r, K) {
      T.sky(c, w, h, '#2b2f66', '#5a4f8c', '#c98a7c', '#ffcf8a'); T.stars(c, r, 26, w, 70); T.stones(c, r, -10, 66, 520, 200, '#a9b0b8', { row: 25 }); for (let x = -12; x < 510; x += 44) slab(c, x, 40, 28, 34, '#b8bfc6', 3, { dx: 4, dy: 3 }); K.prop(c, 'gate:house', 318, 226, 1.28); for (const x of [178, 460]) { slab(c, x - 3, 96, 6, 34, '#5a3318', 2, { ow: 3 }); T.glow(c, x, 84, 60, '#ffb84a', .6); }
      T.hill(c, r, w, h, 214, [[2, 60, 1]], '#cfa56a', { ink: '#5a3a1c', spots: 20 }); c.fillStyle = T.grad(c, 0, 60, 0, h, ['rgba(40,26,80,.34)', 'rgba(40,26,80,0)']); c.fillRect(0, 60, w, h);
    },
    live(c, t, w, h, K) {
      for (const x of [178, 460]) T.flame(c, x, 98, 1.1, t, { ph: x }); const lit = [1, '#ffd08a', .26], dim = ['#3a2a5c', .12];
      for (const [id, x, y, s, ph] of [['wren', 66, 224, 1.26, .3], ['barley', 372, 226, 1.24, .6], ['maren', 214, 232, 1.42, 0]]) { T.shade(c, x, y, 34, .3); K.fig(c, 'heroArt', id, x, y, s, { t, ph, lit, dim, talk: id === 'maren' ? 3.2 : 0 }); }
    }
  };

  /* ================= The Last Barrel ================= */
  const NIGHT = ['#0e1538', '#28316c', '#4f528f', '#8c7392'], ruins = (c, r, x, y, w, h, side, col = '#7a84a8') => { const d = new Path2D(); d.moveTo(x, y + h); if (side < 0) { d.lineTo(x, y); d.lineTo(x + w * .3, y); d.lineTo(x + w * .34, y + 18); d.lineTo(x + w * .56, y + 22); d.lineTo(x + w * .6, y + 52); d.lineTo(x + w * .8, y + 56); d.lineTo(x + w * .86, y + 92); d.lineTo(x + w, y + 98); } else { d.lineTo(x, y + 104); d.lineTo(x + w * .16, y + 96); d.lineTo(x + w * .2, y + 62); d.lineTo(x + w * .42, y + 56); d.lineTo(x + w * .48, y + 24); d.lineTo(x + w * .7, y + 18); d.lineTo(x + w * .74, y); d.lineTo(x + w, y); } d.lineTo(x + w, y + h); d.closePath(); T.stones(c, r, x, y, w, h, col, { d, row: 23 }); };
  /* A barrel somebody is sitting in. Drawn from the ground up: the mouth is at -100. */
  const tun = c => { piece(c, 'M-34 -100 C-46 -70 -46 -28 -34 0 C-12 9 12 9 34 0 C46 -28 46 -70 34 -100 C12 -92 -12 -92 -34 -100 Z', '#a8683a', { ow: 6, dx: 9, dy: 4, in: g => { for (const x of [-27, -13, 2, 17, 30]) line(g, `M${x * .92} -104 C${x * 1.28} -70 ${x * 1.28} -28 ${x * .92} 8`, dark('#a8683a', .34), 2.4); } }); for (const [y, w] of [[-80, 41], [-22, 41]]) { piece(c, `M${-w} ${y - 5} C-14 ${y + 4} 14 ${y + 4} ${w} ${y - 5} L${w + .6} ${y + 6} C14 ${y + 15} -14 ${y + 15} ${-w - .6} ${y + 6} Z`, '#8d97a4', { ow: 4, dx: 5, dy: 2 }); for (const x of [-26, 0, 26]) dot(c, x, y + 5.4 - Math.abs(x) * .08, 2, '#454d58'); } };
  const lidD = c => { piece(c, 'M-38 0 C-38 -12 38 -12 38 0 L38 7 C38 19 -38 19 -38 7 Z', '#8a5328', { ow: 5, dx: 6, dy: 4 }); fill(c, oval(0, 0, 34, 8.4), '#b97a45'); line(c, 'M-26 -4 L26 -4 M-32 1 L32 1 M-26 5 L26 5', dark('#b97a45', .3), 1.8); };
  X.barrel = {
    sound: 'drop',
    still(c, w, h, r, K) {
      T.sky(c, w, h * .86, ...NIGHT); T.stars(c, r, 50, w, 260); T.glow(c, 236, 148, 90, '#fff0c0', .5); disc(c, 236, 148, 27, 27, '#fff3cf', { ow: 0, s: .1, l: .4 }); for (const [x, y, q] of [[228, 141, 5], [243, 152, 7], [232, 160, 3]]) dot(c, x, y, q, '#eadfb4'); T.cloud(c, 74, 190, .74, 2, '#4a4f86', '#353a70');
      T.peaks(c, r, [[60, 300, 200, 76], [230, 304, 190, 96]], '#343a6e', '#8f97c4', '#20264f'); T.hill(c, r, w, h, 298, [[7, 60, 1]], '#3d4a5e', { ink: '#1c2340', edge: .2 }); for (let i = 0; i < 12; i++) K.prop(c, 'pine', 4 + i * 28 + r() * 10, 310 + r() * 8, .3 + r() * .14, { seed: i, flat: '#26305a' });
      ruins(c, r, -14, 236, 128, 190, -1); ruins(c, r, 206, 252, 120, 176, 1);
      T.hill(c, r, w, h, 402, [[4, 50, .6]], '#56684e', { ink: '#1f2a34', edge: .24 }); T.tufts(c, r, 34, 0, w, 414, 498, '#3a4a38', 2); K.prop(c, 'rubble', 52, 430, 1.1, { seed: 3, dim: ['#28306a', .34] }); K.prop(c, 'rubble', 262, 424, .96, { seed: 5, dim: ['#28306a', .34] });
      for (const [x, y, a] of [[38, 462, .5], [66, 474, .3], [270, 470, -.4]]) at(c, x, y, a, g => { line(g, 'M0 0 L0 -44', INK, 6); line(g, 'M0 0 L0 -44', '#c9955a', 2.8); piece(g, 'M-1 -34 L-8 -42 L-8 -54 L0 -46 L8 -54 L8 -42 L1 -34 Z', '#d8502e', { ow: 3, dx: 1, dy: 1 }); });
      T.shade(c, 156, 466, 82, .4, 17);
    },
    live(c, t, w, h, K) {
      const wild = sin(t * .8) > -.4 ? 1 : .15, a = sin(t * 41) * .017 * wild, x = 156 + sin(t * 47) * 1.5 * wild, y = 464, up = 3 + 13 * clamp(sin(t * 1.3 + .4) * 1.6 + .5, 0, 1), s = 1.44, look = Math.round(sin(t * .7) * 1.4) * 3.2;
      c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); fill(c, oval(0, -101, 34, 9), '#1c0f08');
      const wag = sin(t * 23) * 1.4 * wild; for (const m of [-1, 1]) { piece(c, `M${m * 17} ${-104 - up * .5} C${m * 34} ${-120 - up + wag} ${m * 50} ${-121 - up + wag} ${m * 63} ${-114 - up + wag * 2} C${m * 54} ${-102 - up + wag} ${m * 36} ${-96 - up * .5} ${m * 19} ${-97 - up * .5} Z`, '#a9d552', { ow: 4.4, dx: 3 * -m, dy: 3 }); fill(c, `M${m * 27} ${-107 - up * .7} C${m * 36} ${-115 - up + wag} ${m * 46} ${-116 - up + wag} ${m * 55} ${-112 - up + wag * 1.8} C${m * 47} ${-104 - up + wag} ${m * 36} ${-101 - up * .6} ${m * 27} ${-102 - up * .6} Z`, '#e88a68'); }
      piece(c, `M-29 -97 C-32 ${-118 - up * 1.3} 32 ${-118 - up * 1.3} 29 -97 Z`, '#8fbf45', { ow: 0, s: .3, l: 0 }); const blink = (t * .37) % 1 > .95; for (const m of [-1, 1]) { const ex = m * 11.6; if (blink) line(c, `M${ex - 8} ${-104 - up * .6} L${ex + 8} ${-104 - up * .6}`, INK, 3); else { c.save(); c.beginPath(); c.rect(-40, -140 - up, 80, 46 + up); c.clip(); dot(c, ex, -103 - up * .62, 11.4, INK); dot(c, ex, -103 - up * .62, 9.2, '#fffbe0'); dot(c, ex + look, -102.4 - up * .62, 3, '#1a0d06'); c.restore(); } }
      K.put(c, K.keep('tun', () => cutout({ x: -52, y: -110, w: 104, h: 124 }, s * K.u, 1, tun, { rim: 2.4 })), 0, 0, { sx: 1 / s, sy: 1 / s }); K.put(c, K.keep('lid', () => cutout({ x: -46, y: -18, w: 92, h: 42 }, s * K.u, 1, lidD, { rim: 2.4 })), 1, -118 - up * 1.3, { sx: 1 / s, sy: 1 / s, r: -.07 + sin(t * 1.3) * .05 + a * 2 }); c.restore();
      if (wild === 1 && Math.floor(t * 9) % 2) for (const m of [-1, 1]) for (const [dx, dy, q] of [[74, -120, 9], [84, -84, 12], [76, -46, 9]]) line(c, `M${x + m * dx} ${y + dy - q} Q${x + m * (dx + 7)} ${y + dy} ${x + m * dx} ${y + dy + q}`, '#fff3cf', 3.4);
    },
    front(c, w, h, r) { T.tufts(c, r, 16, 0, w, 488, 502, '#2a3a30', 3); T.night(c, w, h, 156, 370, 150, 330, '#070a24', .6, 1.15); }
  };
  const bowl = c => { piece(c, 'M-19 -4 C-17 12 17 12 19 -4 Z', '#b97a45', { ow: 4, dx: 4, dy: 2 }); piece(c, oval(0, -4, 19, 6), '#8a5328', { ow: 3, s: 0, l: 0 }); fill(c, oval(0, -3.4, 15, 4), '#f0a83c'); dot(c, -5, -4, 2, '#e8653a'); dot(c, 6, -2.8, 1.8, '#7bbf3a'); };
  /* a camp at night: far trees, the wall with a hole in it, warm light in the middle */
  const nightCamp = (c, w, h, r, K, x, y) => { T.sky(c, w, h, ...NIGHT.slice(0, 3)); T.stars(c, r, 60, w, 120); T.hill(c, r, w, h, 128, [[8, 80, 1]], '#2f3a5e', { ink: '#1b2246', edge: .18 }); for (let i = 0; i < 24; i++) K.prop(c, 'pine', 4 + i * 30 + r() * 10, 146 + r() * 8, .42 + r() * .22, { seed: i, flat: i % 2 ? '#232c58' : '#2b3564' }); T.hill(c, r, w, h, 168, [[4, 90, .3]], '#5d6f4a', { ink: '#1f2a34', edge: .2, spots: 22 }); T.glow(c, x, y, 330, '#ff9a3a', .5); T.glow(c, x, y + 20, 150, '#ffc05a', .45); T.tufts(c, r, 40, 0, w, 180, 238, '#3f5236', 1.7); };
  X.soup = {
    sound: 'pour',
    still(c, w, h, r, K) { nightCamp(c, w, h, r, K, 352, 176); K.prop(c, 'tent', 60, 190, .92, { seed: 2, dim: ['#28306a', .4], lit: [1, '#ffb45a', .45] }); K.prop(c, 'tent_green', 640, 186, .82, { seed: 4, dim: ['#28306a', .42], lit: [-1, '#ffb45a', .4] }); K.prop(c, 'barrels', 588, 196, .8, { seed: 1, dim: ['#28306a', .3] }); K.prop(c, 'log', 508, 238, 1.1, { seed: 3, lit: [-1, '#ffb45a', .4] }); K.prop(c, 'campfire', 352, 226, 1.3, { seed: 2 }); },
    live(c, t, w, h, K) {
      T.glow(c, 352, 200, 120 + sin(t * 9) * 5, '#ffb03a', .3); T.fire(c, 352, 222, 1.25, t); T.shade(c, 246, 218, 32, .3); K.fig(c, 'heroArt', 'barley', 252, 220, 1.12, { t, ph: .5, lit: [1, '#ffb45a', .5], dim: ['#1c2050', .2] }); K.prop(c, 'cauldron', 352, 214, .98, { seed: 2, under: ['#ffb03a', .6] }); T.steam(c, 352, 136, 1.2, t, .4); T.sparks(c, t, 12, 352, 214, 70, 150);
      T.shade(c, 142, 234, 36, .32); K.fig(c, 'heroArt', 'maren', 140, 236, 1.3, { t, talk: 2.6, lit: [1, '#ffb45a', .55], dim: ['#1c2050', .2] }); T.shade(c, 506, 232, 30, .3); K.fig(c, 'folk', 'nibplain', 506, 228, 1.26, { t: Math.max(0, t - 1.4), talk: 3.4, flip: true, lit: [1, '#ffb45a', .5], dim: ['#1c2050', .16] }); K.thing(c, 'bowl', { x: -26, y: -18, w: 52, h: 34 }, 1.06, bowl, 486, 190 + sin(t * 1.6) * 1.2, { lit: [-1, '#ffb45a', .4] }); T.steam(c, 486, 178, .55, t, .5);
    }
  };
  X.shadow = {
    sound: 'rumble',
    still(c, w, h, r, K) {
      T.sky(c, w, h, '#2b2440', '#4a3a52', '#3a2c40'); for (let i = 0; i < 60; i++) { const x = r() * w, y = r() * h * .92, q = 20 + r() * 56; c.fillStyle = alpha(r() < .5 ? '#6a5464' : '#33283c', .5); c.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + r() * .6; c.lineTo(x + cos(a) * q * (.6 + r() * .5), y + sin(a) * q * (.4 + r() * .4)); } c.fill(); } for (let i = 0; i < 16; i++) { let x = r() * w, y = r() * h * .7; const d = new Path2D(); d.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - .5) * 30; y += 8 + r() * 18; d.lineTo(x, y); } line(c, d, 'rgba(24,14,30,.6)', 2.4); }
      T.glow(c, 440, 120, 300, '#ff9a4a', .5); T.glow(c, 440, 120, 190, '#ffc878', .55); T.hill(c, r, w, h, 206, [[4, 70, 1]], '#5a4a4c', { ink: '#1e1424', edge: .22 }); K.prop(c, 'boulder_cave', 36, 232, 1.1, { seed: 3, dim: ['#2a1c3c', .3] }); K.prop(c, 'campfire', 318, 236, .92, { seed: 5 });
    },
    live(c, t, w, h, K) {
      const f = 1 + sin(t * 7) * .012 + sin(t * 11.3) * .01; T.glow(c, 440, 120, 230 * f, '#ffb45a', .2 + sin(t * 8) * .04); c.save(); c.beginPath(); c.rect(0, 0, w, 216); c.clip(); c.translate(486, 232); c.transform(f, 0, sin(t * 1.1) * .035, 1.42 * f / 1.42, 0, 0); K.fig(c, 'foeArt', 'king', 0, 0, 1.42, { t, speed: .3, flat: '#1b0e26', flip: true, a: .82 }); const e = clamp((t - .7) * 1.4, 0, 1) * (.75 + .25 * sin(t * 2.4)); for (const x of [0, -25]) { T.glow(c, x, -163, 26, '#4ff0d8', .8 * e); c.globalAlpha = e; dot(c, x, -163, 5.2, '#a8fff0'); c.globalAlpha = 1; } c.restore();
      T.fire(c, 318, 234, .72, t); T.sparks(c, t, 9, 318, 226, 46, 110); T.glow(c, 210, 180, 70, '#ffe08a', .5); T.shade(c, 188, 236, 30, .34); K.fig(c, 'folk', 'nibafraid', 188 + sin(t * 31) * .8, 236, 1.24, { t, talk: 4.4, lit: [1, '#ffb45a', .5], dim: ['#24163c', .18] });
    }
  };

  /* ================= Washing Day ================= */
  const CLOTH = {
    shirt: ['#5f9fd6', g => piece(g, 'M-14 0 L-5 -2 C-2 3 4 3 6 -2 L15 0 L27 12 L18 20 L14 15 L14 40 L-14 40 L-14 15 L-18 20 L-27 12 Z', '#5f9fd6', { dx: 5, dy: 3 })],
    red: ['#d8502e', g => { piece(g, 'M-14 0 L-5 -2 C-2 3 4 3 6 -2 L15 0 L27 12 L18 20 L14 15 L14 40 L-14 40 L-14 15 L-18 20 L-27 12 Z', '#d8502e', { dx: 5, dy: 3 }); slab(g, -2, 20, 11, 10, '#f2c14e', 2, { ow: 2, s: 0, l: 0 }); }],
    dress: ['', g => { piece(g, 'M-10 0 L10 0 L11 14 L22 46 L-22 46 L-11 14 Z', '#c4486a', { dx: 5, dy: 3 }); for (const [x, y] of [[-8, 24], [5, 20], [12, 36], [-3, 38], [-14, 40]]) dot(g, x, y, 2.4, '#fff1cf'); }],
    nappy: ['', g => piece(g, 'M-20 0 L20 0 C18 12 8 22 0 24 C-8 22 -18 12 -20 0 Z', '#ffffff', { dx: 5, dy: 3 })],
    socks: ['', g => { for (const [x, col] of [[-12, '#f2c14e'], [8, '#f2c14e']]) piece(g, `M${x - 6} 0 L${x + 6} 0 L${x + 6} 20 C${x + 16} 22 ${x + 18} 32 ${x + 8} 32 L${x - 2} 32 C${x - 7} 30 ${x - 6} 24 ${x - 6} 18 Z`, col, { ow: 4, dx: 3, dy: 2, in: q => line(q, `M${x - 8} 6 L${x + 8} 6 M${x - 8} 13 L${x + 8} 13`, '#d8502e', 3) }); }],
    pants: ['', g => { piece(g, 'M-34 0 L34 0 L40 58 L8 58 L0 24 L-8 58 L-40 58 Z', '#fff1e0', { dx: 8, dy: 4 }); for (const [x, y] of [[-20, 16], [16, 12], [-26, 40], [26, 42], [2, 10]]) piece(g, `M${x} ${y + 6} C${x - 9} ${y} ${x - 5} ${y - 6} ${x} ${y - 2} C${x + 5} ${y - 6} ${x + 9} ${y} ${x} ${y + 6} Z`, '#e0463a', { ow: 0, s: 0, l: 0 }); }],
    towel: ['', g => piece(g, 'M-15 0 L15 0 L15 40 L-15 40 Z', '#8fd0b0', { dx: 5, dy: 3, in: q => line(q, 'M-20 8 L20 8 M-20 33 L20 33', '#ffffff', 4) })]
  };
  const sag = (x0, y0, x1, y1, d, k) => [lerp(x0, x1, k), lerp(y0, y1, k) + 4 * d * k * (1 - k)];
  const washing = (c, t, K, [x0, y0, x1, y1, d], list, s = 1) => { const p = new Path2D(); for (let i = 0; i <= 16; i++) { const [x, y] = sag(x0, y0, x1, y1, d, i / 16); i ? p.lineTo(x, y) : p.moveTo(x, y); } line(c, p, INK, 4); line(c, p, '#f0dcb0', 1.8); list.forEach((id, i) => { const k = (i + .7) / (list.length + .4), [x, y] = sag(x0, y0, x1, y1, d, k), a = sin(t * 1.7 + i * 1.1 + x0) * .1 + .05; K.thing(c, 'wash' + id, { x: -48, y: -10, w: 96, h: 78 }, s, CLOTH[id][1], x, y, { r: a, sy: 1 + sin(t * 2.1 + i) * .03 }); for (const m of [-1, 1]) at(c, x, y, a, g => slab(g, m * (id === 'pants' ? 28 : 10) * s - 2, -5, 4, 10, '#e8b45a', 1.4, { ow: 2, s: 0, l: 0 })); }); };
  const pole = (c, x, y, h) => { rod(c, x, y, x, y - h, '#a8683a', 7); disc(c, x, y - h, 5.4, 5.4, '#c4804a', { ow: 3, dx: 1.6, dy: 1.6 }); };
  X.camp = {
    sound: 'hen',
    still(c, w, h, r, K) {
      T.sky(c, w, h, '#58b6e8', '#a8dff4', '#f6f0cc'); for (const [x, y, s, i] of [[330, 40, .7, 1], [560, 62, .5, 2], [900, 44, .7, 3]]) T.cloud(c, x, y, s, i); T.peaks(c, r, [[60, 132, 210, 60], [330, 130, 200, 66], [520, 134, 190, 86], [720, 132, 220, 74], [930, 132, 200, 100]], '#93b4d2', '#ffffff', '#6d8fb3'); T.hill(c, r, w, h, 122, [[6, 90, 1]], '#86b34a', { ink: '#4c7030' }); for (let i = 0; i < 30; i++) K.prop(c, 'pine', 4 + i * 34 + r() * 12, 130 + r() * 6, .3 + r() * .1, { seed: i });
      T.hill(c, r, w, h, 140, [[4, 120, .3]], '#b2c752', { ink: '#5a7424', spots: 30 }); T.tufts(c, r, 60, 0, w, 150, 214, '#7d9a30', 1.7); for (const [id, x, y, s, q] of [['tent_red', 300, 150, .66, 1], ['tent', 402, 146, .56, 2], ['tent_green', 610, 148, .62, 3], ['tent', 706, 144, .56, 4], ['tent_red', 906, 150, .7, 5]]) K.prop(c, id, x, y, s, { seed: q }); K.prop(c, 'totem', 508, 154, .62, { seed: 2 }); K.prop(c, 'totem', 806, 152, .58, { seed: 3 }); K.prop(c, 'stakes', 230, 156, .7, { seed: 4 }); K.prop(c, 'stakes', 966, 158, .7, { seed: 5 }); K.prop(c, 'campfire', 706, 190, .8, { seed: 2 }); K.prop(c, 'crates', 60, 176, .8, { seed: 3 }); K.prop(c, 'barrels', 126, 184, .8, { seed: 4 });
      for (const [x, y, q] of [[292, 206, 126], [556, 202, 120], [830, 204, 124]]) { T.shade(c, x + 4, y, 16, .25); pole(c, x, y, q); }
    },
    live(c, t, w, h, K) {
      T.steam(c, 706, 172, .9, t, .4); T.flame(c, 706, 188, .8, t); washing(c, t, K, [292, 82, 556, 84, 12], ['shirt', 'socks', 'nappy', 'dress', 'nappy'], .84); washing(c, t + 2, K, [556, 84, 830, 82, 14], ['pants', 'red', 'nappy', 'socks'], .92);
      T.shade(c, 452, 206, 20, .24); K.fig(c, 'folk', 'glad_wash', 452, 206, .84, { t }); const run = (t * 74) % 1300 - 160; T.shade(c, run + 78, 212, 15, .22); K.thing(c, 'runhen', { x: -26, y: -36, w: 60, h: 50 }, .82, g => LS.folkKit.hen(g), run + 78, 202 - Math.abs(sin(t * 12)) * 9, { r: sin(t * 12) * .12 }); for (const [d, s, ph] of [[0, .92, 0], [-46, .84, .4], [-92, 1, .7]]) { T.shade(c, run + d, 212, 16, .24); K.fig(c, 'folk', 'kid', run + d, 212, s, { t, anim: 'walk', speed: 2.3, ph }); }
      T.shade(c, 190, 204, 24, .25); K.fig(c, 'folk', 'wave', 190, 204, .9, { t, ph: .3 });
    }
  };
  /* a cradle made of whatever the war left over */
  const CRADLES = [c => { piece(c, 'M-44 -30 C-46 4 -26 18 0 18 C26 18 46 4 44 -30 C20 -20 -20 -20 -44 -30 Z', '#8d97a4', { dx: 10, dy: 5 }); piece(c, 'M-48 -34 C-20 -22 20 -22 48 -34 L47 -24 C20 -12 -20 -12 -47 -24 Z', '#f0b429', { ow: 4, dx: 5, dy: 2 }); piece(c, 'M-34 6 C-20 28 20 28 34 6 L38 12 C22 36 -22 36 -38 12 Z', '#a8683a', { ow: 4, dx: 4, dy: 2 }); }, c => { piece(c, 'M-46 -30 L46 -30 L38 14 L-38 14 Z', '#c98f4e', { dx: 8, dy: 4, in: g => { for (const y of [-20, -8, 4]) line(g, `M-50 ${y} L50 ${y}`, dark('#c98f4e', .3), 2.4); for (let x = -40; x < 48; x += 13) line(g, `M${x} -32 L${x * .84} 16`, dark('#c98f4e', .22), 2); } }); piece(c, 'M-36 14 C-20 28 20 28 36 14 L40 18 C22 36 -22 36 -40 18 Z', '#8a5328', { ow: 4, dx: 4, dy: 2 }); }, c => { piece(c, 'M-42 -30 C-48 -6 -30 14 0 18 C30 14 48 -6 42 -30 C20 -22 -20 -22 -42 -30 Z', '#b5452f', { dx: 9, dy: 4 }); disc(c, 0, -6, 11, 11, '#8d97a4', { dx: 3, dy: 3 }); for (const [x, y] of [[-30, -18], [30, -18], [-22, 2], [22, 2]]) dot(c, x, y, 3, '#f0b429'); piece(c, 'M-34 8 C-20 28 20 28 34 8 L38 14 C22 36 -22 36 -38 14 Z', '#a8683a', { ow: 4, dx: 4, dy: 2 }); }];
  const baby = (skin, awake) => (c, k) => { const p = { sway: sin(k * TAU), open: 0, blink: !awake, ko: false, anim: 'idle', c: 0, k }; at(c, 0, 0, 0, g => { LS.folkKit.face(g, p, { skin, mood: -1, r: 7, pupil: .6 }); if (!awake) { disc(g, 9, 11, 6.4, 5.4, '#f2a0a8', { ow: 3, dx: 1.6, dy: 1.6 }); disc(g, 12, 11.6, 3, 3, '#fff1cf', { ow: 2, s: 0, l: 0 }); } piece(g, 'M-3 -20 C-8 -30 2 -36 4 -28 C6 -34 14 -30 8 -20 Z', '#d97a2c', { ow: 3, dx: 1.6, dy: 1.6 }); }, .82); };
  X.cradles = {
    sound: 'tune',
    still(c, w, h, r, K) {
      T.sky(c, w, h, '#a35f34', '#cf8a50', '#dfa264'); for (let i = 0; i <= 9; i++) { const x = i * 64 - 10, d = new Path2D(); d.moveTo(270 + (x - 270) * .3, -10); d.quadraticCurveTo(270 + (x - 270) * .8, 90, x, h); line(c, d, 'rgba(90,44,18,.5)', 3.4); if (i % 2) { d.lineTo(x + 64, h); d.quadraticCurveTo(270 + (x + 64 - 270) * .8, 90, 270 + (x + 64 - 270) * .3, -10); d.closePath(); c.fillStyle = 'rgba(255,214,150,.16)'; c.fill(d); } }
      T.glow(c, 180, 60, 190, '#ffe0a0', .55); at(c, 508, 150, 0, g => { piece(g, 'M-40 60 C-34 -20 -10 -84 8 -118 C30 -84 60 -20 66 60 Z', '#bfe8f6', { ow: 6, s: 0, l: 0 }); fill(g, 'M-38 60 C-20 40 30 36 66 48 L66 60 Z', '#9cc83f'); piece(g, 'M-44 62 C-38 -20 -14 -86 8 -120 C-8 -60 -22 0 -24 62 Z', '#c4784a', { ow: 5, dx: 4, dy: 0 }); });
      T.hill(c, r, w, h, 208, [[2, 90, 1]], '#9a6a3c', { ink: '#4c2c14', edge: .2 }); piece(c, oval(214, 238, 196, 25), '#b5452f', { ow: 5, dx: 0, dy: 4 }); line(c, oval(214, 238, 176, 20), '#f2c14e', 4); K.prop(c, 'sacks', 32, 214, .9, { seed: 4 });
    },
    live(c, t, w, h, K) {
      // a string of spoons and bones to look at
      const sw = sin(t * 1.3) * .08; line(c, 'M196 -4 L196 40', INK, 4); line(c, 'M196 -4 L196 40', '#d9b46a', 2); at(c, 196, 40, sw, g => { line(g, 'M-58 0 L58 0', INK, 7); line(g, 'M-58 0 L58 0', '#a8683a', 3.6); }); [[-54, 26, 0], [-18, 38, 1], [18, 30, 2], [54, 40, 0]].forEach(([x, l, k], i) => { const px = 196 + x * cos(sw), py = 40 + x * sin(sw), q = px + sin(t * 1.9 + i) * 4; line(c, `M${px} ${py} L${q} ${py + l}`, INK, 1.8); at(c, q, py + l, sin(t * 1.9 + i) * .14, g => { if (k === 0) { piece(g, 'M-2 0 L2 0 L2.4 16 C8 18 8 30 0 31 C-8 30 -8 18 -2.4 16 Z', '#c3ccd5', { ow: 3, dx: 1.4, dy: 1.4 }); } else if (k === 1) piece(g, 'M0 0 L4 9 L14 10 L6.6 16.6 L9 27 L0 21.4 L-9 27 L-6.6 16.6 L-14 10 L-4 9 Z', '#ffd84a', { ow: 3, dx: 2, dy: 2 }); else disc(g, 0, 11, 11, 11, '#fff3cf', { ow: 3, dx: -4, dy: 0 }); }); });
      [[70, 216, 0, '#a9d552', 0], [186, 226, 1, '#8fc43a', 1], [304, 216, 2, '#b9e06a', 0]].forEach(([x, y, i, skin, awake]) => { const a = sin(t * 1.7 + i * 2.1) * .11, k = Math.floor((t * .5 + i * .3) % 1 * 6) / 6; T.shade(c, x, y + 16, 44, .32, 9); c.save(); c.translate(x, y + 20); c.rotate(a); K.thing(c, 'babe' + i + k, { x: -46, y: -34, w: 88, h: 54 }, 1.1, g => baby(skin, awake)(g, k), 2, -52 - (awake ? Math.abs(sin(t * 3)) * 5 : 0)); K.thing(c, 'cradle' + i, { x: -56, y: -42, w: 112, h: 84 }, 1.02, CRADLES[i], 0, -20); piece(c, 'M-34 -46 C-20 -56 20 -56 34 -46 C38 -34 34 -26 30 -24 C10 -18 -10 -18 -30 -24 C-34 -28 -38 -36 -34 -46 Z', ['#5f9fd6', '#f2c14e', '#8fd0b0'][i], { ow: 4, dx: 6, dy: 4 }); c.restore(); if (!awake) for (let q = 0; q < 2; q++) { const z = (t * .4 + q * .5 + i * .2) % 1; c.globalAlpha = sin(z * PI); at(c, x + 34 + z * 16, y - 50 - z * 34, .15, g => line(g, 'M-5 -5 L5 -5 L-5 6 L5 6', '#fff6dc', 3.4), .7 + z * .7); c.globalAlpha = 1; } });
      T.shade(c, 430, 250, 50, .3); K.fig(c, 'heroArt', 'pip', 432, 250, 1.16, { t, talk: 3.4, flip: true });
    }
  };
  X.pot = {
    sound: 'pop',
    still(c, w, h, r, K) {
      T.sky(c, w, h, '#ffb45e', '#ffd694', '#ffefc2'); T.peaks(c, r, [[330, 150, 200, 86], [70, 152, 190, 66]], '#c79a86', '#fff3e0', '#94685e'); T.hill(c, r, w, h, 146, [[5, 70, 1]], '#a9b84a', { ink: '#5a6a24' }); K.prop(c, 'tent_red', 352, 178, 1.02, { seed: 3 }); K.prop(c, 'tent', 34, 176, .9, { seed: 1 }); T.hill(c, r, w, h, 176, [[3, 80, .4]], '#b2c752', { ink: '#5a7424' }); T.tufts(c, r, 24, 0, w, 188, 258, '#7d9a30', 1.8);
      // a cooking place without anything to cook in
      K.prop(c, 'campfire', 222, 216, 1.1, { seed: 6 }); rod(c, 172, 214, 218, 104, '#8a5328', 6); rod(c, 272, 214, 226, 104, '#8a5328', 6); line(c, 'M222 104 L222 132', INK, 5); line(c, 'M222 104 L222 132', '#9aa3ad', 2); line(c, 'M222 132 C214 136 214 148 222 148 C228 148 230 144 229 140', INK, 6); line(c, 'M222 132 C214 136 214 148 222 148 C228 148 230 144 229 140', '#9aa3ad', 2.6);
    },
    live(c, t, w, h, K) {
      T.fire(c, 222, 212, .74, t); at(c, 222, 166, sin(t * 1.4) * .05, g => { g.setLineDash([9, 7]); g.lineDashOffset = -t * 9; g.lineCap = 'round'; const d = 'M-25 -13 C-30 6 -20 24 0 24 C20 24 30 6 25 -13 M-30 -13 C-14 -8 14 -8 30 -13 M-25 -13 C-18 -19 18 -19 25 -13 M-27 -4 C-36 -4 -36 6 -27 6 M27 -4 C36 -4 36 6 27 6'; line(g, d, '#fff3d2', 6); line(g, d, '#7a4a24', 2.8); g.setLineDash([]); });
      T.shade(c, 112, 250, 34, .3); K.fig(c, 'folk', 'ma', 112, 250, 1.24, { t, talk: 3 }); T.shade(c, 330, 252, 32, .3); K.fig(c, 'folk', 'nib', 330, 252, 1.2, { t: Math.max(0, t - 1.6), talk: 1.1, flip: true, pose: { tilt: -.04 } });
      if (t > .5) for (let i = 0; i < 3; i++) { const a = -.5 + i * .34, q = 30 + sin(t * 8) * 2; line(c, `M${318 + sin(a) * q} ${128 - cos(a) * q} L${318 + sin(a) * (q + 13)} ${128 - cos(a) * (q + 13)}`, '#d8502e', 4); }
    }
  };

  /* ================= The Lid ================= */
  /* steps going down into the dark, seen from the front: narrower and darker with every step */
  const pit = (c, x, y, w, n, o = {}) => { for (let i = 0; i < n; i++) { const k = i / n, q = w * (1 - k * .42), yy = y - i * (o.step || 13) * (1 - k * .35); slab(c, x - q / 2, yy - 4, q, 15, blend(o.col || '#8d8492', o.deep || '#2a1420', Math.pow(k, .8) * .95), 2, { ow: 3.4, dx: 0, dy: 4 }); } };
  X.beacon = {
    sound: 'blaze',
    still(c, w, h, r, K) {
      T.sky(c, w, h * .9, '#131a48', '#34458a', '#8a6a9c', '#f0956a', '#ffd08a'); T.stars(c, r, 60, w, 210); T.rays(c, 224, 200, 420, 16, '#ffd070', .5, .12); T.glow(c, 224, 200, 260, '#ff9a3a', .75);
      c.fillStyle = T.grad(c, 0, 352, 0, 440, ['#f0a070', '#5a78a8', '#2c4a80']); c.fillRect(0, 352, w, 160); for (let i = 0; i < 30; i++) { const x = r() * w, y = 356 + r() * 66; line(c, `M${x} ${y} L${x + 10 + r() * 26} ${y}`, 'rgba(255,226,170,.55)', 1.8); } for (const [x, y, s] of [[34, 356, 50], [400, 358, 60]]) fill(c, `M${x - s} ${y} C${x - s * .5} ${y - 16} ${x + s * .4} ${y - 20} ${x + s} ${y} Z`, '#3a3f6e');
      T.peaks(c, r, [[-6, 420, 190, 150], [448, 420, 200, 170]], '#5a5486', '#cfc4e6', '#2c2a55'); T.hill(c, r, w, h, 424, [[7, 70, .5], [3, 27, 1]], '#7a7078', { ink: '#2c2438', edge: .34, spots: 26 }); T.hill(c, r, w, h, 452, [[4, 60, 2]], '#94888c', { ink: '#33293a', edge: .3, spots: 22 }); K.prop(c, 'gate:beacon', 224, 462, 1.86); for (const [x, y, s, q] of [[58, 470, .9, 3], [392, 472, 1, 5]]) K.prop(c, 'rock_dark', x, y, s, { seed: q });
    },
    live(c, t, w, h, K) {
      T.rays(c, 224, 196, 330 + sin(t * 3) * 12, 9, '#ffe49a', .34, t * .1); T.glow(c, 224, 196, 170 + sin(t * 8) * 8, '#ffb84a', .55); T.fire(c, 224, 252, 3.3, t); T.fire(c, 224, 254, 2.1, t + 2, { col: '#ffb02e', hot: '#fff3a0' }); T.sparks(c, t, 34, 224, 210, 190, 200, { r: 2.6 });
      for (let i = 0; i < 5; i++) { const x = [30, 74, 352, 384, 412][i], y = [352, 354, 354, 351, 355][i]; T.glow(c, x, y, 11, '#ffd870', .7 + .3 * sin(t * 3 + i * 2)); dot(c, x, y, 1.8, '#fff6c8'); }
      const lit = [1, '#ffd070', .4], rim = [-1, '#ffd070', .4]; [['heroArt', 'wren', 88, 486, .84, lit], ['heroArt', 'maren', 140, 494, .96, lit], ['folk', 'nib', 188, 498, .84, lit], ['heroArt', 'barley', 292, 496, .92, rim, true], ['heroArt', 'tock', 350, 490, .86, rim, true]].forEach(([set, id, x, y, s, l, flip], i) => { const j = Math.max(0, sin(t * 5 + i * 1.7)) * 9; T.shade(c, x, y, 22, .3); K.fig(c, set, id, x, y - j, s, { t, ph: i * .2, lit: l, dim: ['#2a1c4c', .12], flip }); });
    }
  };
  const crownD = c => { piece(c, 'M-30 -8 L-35 -40 L-20 -24 L-11 -46 L0 -26 L11 -46 L20 -24 L35 -40 L30 -8 C14 0 -14 0 -30 -8 Z', '#6d7686', { ow: 5, dx: 7, dy: 4 }); piece(c, 'M-31 -13 C-14 -4 14 -4 31 -13 L30 0 C14 9 -14 9 -30 0 Z', '#8a94a4', { ow: 4, dx: 5, dy: 3 }); for (const [x, y] of [[-20, -1.6], [0, 1.8], [20, -1.6]]) { disc(c, x, y, 4.6, 4.6, '#4ff0c8', { ow: 2.6, dx: 1.4, dy: 1.4, l: .7 }); } line(c, 'M-8 -30 l5 9 l-6 7', '#333a46', 2.2); };
  X.crown = {
    sound: 'ghost',
    still(c, w, h, r, K) {
      T.sky(c, w, h, '#241c48', '#5a3a62', '#c0604e', '#f0a060'); T.stars(c, r, 26, w, 70); T.peaks(c, r, [[60, 160, 210, 92], [250, 164, 180, 56], [470, 162, 230, 100]], '#3c2f5a', '#8d7aa4', '#1e1838'); T.hill(c, r, w, h, 156, [[5, 80, 1]], '#5e4c5c', { ink: '#231a30', edge: .22 }); K.prop(c, 'burnt', 476, 178, .8, { seed: 3, dim: ['#241c48', .3] }); K.prop(c, 'column', 520, 196, .72, { seed: 2, dim: ['#241c48', .24] }); T.hill(c, r, w, h, 186, [[3, 60, 2]], '#8c8088', { ink: '#33283a', edge: .4, spots: 34 });
      for (let i = 0; i < 26; i++) { const x = r() * w, y = 196 + r() * 44; dot(c, x, y, 1.4 + r() * 2.4, r() < .4 ? '#5c525e' : '#b4a8ae'); } at(c, 440, 226, -.5, g => { slab(g, -5, -62, 10, 64, '#c3ccd8', 2, { ow: 4, dx: 3, dy: 0 }); slab(g, -17, -66, 34, 8, '#5f6775', 2, { ow: 4, dx: 2, dy: 2 }); slab(g, -4, -88, 8, 24, '#4a2f58', 2, { ow: 4, dx: 2, dy: 0 }); }); piece(c, 'M396 224 C396 210 420 206 430 216 L432 226 C420 232 404 232 396 224 Z', '#6d7686', { ow: 4, dx: 4, dy: 3 });
    },
    live(c, t, w, h, K) {
      const a = clamp((t - .2) * 1.2, 0, 1), y = 222 + sin(t * 1.2) * 3; T.glow(c, 322, 160, 110, '#4ff0d0', .42 * a); T.puffs(c, t, 7, 322, 222, 60, 90, '#8ff5e0', 15, .2 * a, 6); K.fig(c, 'foeArt', 'king', 318 + sin(t * .9) * 3, y, .72, { t, speed: .4, dim: ['#8ffbe6', .55], a: (.64 + sin(t * 3) * .07) * a, talk: 3.4 }); for (const x of [0, 18 * .72]) T.glow(c, 318 + x + sin(t * .9) * 3, y - 115 * .72, 9, '#b8fff2', a);
      T.glow(c, 322, 212, 54, '#4ff0c8', .34 + .1 * sin(t * 2)); T.shade(c, 322, 224, 46, .34, 8); K.thing(c, 'crown', { x: -42, y: -54, w: 84, h: 68 }, 1, crownD, 322, 218, { r: -.1 }); T.sparks(c, t, 12, 322, 214, 100, 130, { cols: ['#9ffbe8', '#e8fff8', '#6fe0cc'], speed: .2 });
      T.shade(c, 128, 236, 34, .32); K.fig(c, 'folk', 'nibafraid', 66 + sin(t * 29) * .8, 234, .96, { t, lit: [1, '#8ffbe6', .3], dim: ['#241c48', .16] }); K.fig(c, 'heroArt', 'maren', 132, 238, 1.22, { t, lit: [1, '#8ffbe6', .34], dim: ['#241c48', .14] });
    }
  };
  /* a crack with fire in it. k: how bright it is */
  const crackD = 'M96 226 L132 214 L150 220 L186 204 L214 212 L240 200 L270 210 L304 202 L340 214 L322 220 L296 214 L268 224 L240 214 L216 228 L188 218 L158 232 L136 226 Z';
  X.breath = {
    sound: 'gust',
    still(c, w, h, r, K) {
      T.sky(c, w, h, '#17153c', '#3a2a5a', '#7a3f58'); T.stars(c, r, 30, w, 90); T.peaks(c, r, [[60, 176, 200, 70], [260, 178, 210, 56]], '#2f2750', '#7d6f9c', '#171232'); T.hill(c, r, w, h, 180, [[3, 80, 1]], '#7e7478', { ink: '#2a2032', edge: .3, spots: 40 });
      for (let i = 0; i < 40; i++) { const x = r() * w, y = 190 + r() * 50; line(c, `M${x} ${y} l${6 + r() * 12} ${(r() - .5) * 5}`, 'rgba(50,38,50,.5)', 1.8); } const d = new Path2D(crackD); c.save(); c.lineJoin = 'round'; c.strokeStyle = '#2a1c26'; c.lineWidth = 11; c.stroke(d); c.fillStyle = '#ff5a1c'; c.fill(d); c.restore(); K.prop(c, 'gate:beacon', 432, 226, 1.02);
    },
    live(c, t, w, h, K) {
      const inh = .5 + .5 * sin(t * 1.5); T.glow(c, 220, 214, 150 + inh * 40, '#ff4a1a', .5 + inh * .3); c.save(); c.fillStyle = alpha('#ffe45a', .5 + inh * .5); c.fill(new Path2D(crackD)); c.restore(); T.glow(c, 432, 96, 90, '#ff9a3a', .5);
      // the fire of the beacon is drawn into the ground like water into a drain
      const P0 = [432, 112], P1 = [436, -34 + inh * 16], P2 = [240, -24], P3 = [226, 213], pt = k => { const q = 1 - k; return [0, 1].map(i => q * q * q * P0[i] + 3 * q * q * k * P1[i] + 3 * q * k * k * P2[i] + k * k * k * P3[i]); }, N = 46;
      // many tongues of fire with one outline around all of them, their tips pointing the way they are pulled
      const tongues = []; for (let i = 0; i < N; i++) { const k = (i / N + t * .3) % 1, [x, y] = pt(k), [x2, y2] = pt(Math.min(1, k + .02)), [x1, y1] = pt(Math.max(0, k - .02)), a = Math.atan2(y2 - y1, x2 - x1) + PI / 2, z = Math.round(k * N + i * 7) % 3 - 1; tongues.push([x + cos(a) * z * 11 * (1 - k * .7), y + sin(a) * z * 11 * (1 - k * .7), a + z * -.16, lerp(1.2, .5, k), k]); } tongues.sort((p, q) => p[4] - q[4]);
      const drop = (w, h) => new Path2D(`M${-w} 0 C${-w * 1.35} ${-h * .32} ${-w * .5} ${-h * .55} ${w * .15} ${-h} C${w * .4} ${-h * .55} ${w * 1.35} ${-h * .34} ${w} 0 C${w * .7} ${w * .9} ${-w * .7} ${w * .9} ${-w} 0 Z`), D0 = drop(15, 54), D1 = drop(9.6, 40), D2 = drop(4.6, 27); c.lineJoin = 'round'; for (const [x, y, a, z] of tongues) at(c, x, y, a, g => { g.strokeStyle = '#5a170c'; g.lineWidth = 7; g.stroke(D0); }, z); for (const [d, col] of [[D0, '#ff7a1c'], [D1, '#ffb52e'], [D2, '#fff2a8']]) for (const [x, y, a, z] of tongues) at(c, x, y, a, g => fill(g, d, col), z); T.fire(c, 432, 114, .9, t);
      for (let i = 0; i < 16; i++) { const k = (t * .5 + i * .23) % 1, a = i * 2.4, R = 190 * (1 - k); dot(c, 222 + cos(a) * R, 212 - Math.abs(sin(a)) * R * .7, 1 + (1 - k) * 2.2, i % 3 ? '#cbbcc0' : '#ffd070'); }
      T.shade(c, 506, 236, 26, .3); K.fig(c, 'heroArt', 'maren', 504, 238, 1.06, { t, flip: true, lit: [1, '#ff8a3a', .5], dim: ['#17153c', .2], pose: { lean: -.12 } }); K.fig(c, 'folk', 'nibafraid', 56 - inh * 3, 236, 1, { t, lit: [1, '#ff8a3a', .5], dim: ['#17153c', .2] });
    }
  };
  X.crack = {
    sound: 'stone',
    still(c, w, h, r, K) {
      T.sky(c, w, h, '#1d1a42', '#4a3260'); T.stars(c, r, 20, w, 60); T.hill(c, r, w, h, 120, [[8, 60, 1]], '#4a4058', { ink: '#1c1630', edge: .2 }); piece(c, 'M172 214 C164 150 176 92 214 60 C238 36 300 24 338 44 C386 66 410 130 420 214 Z', '#756a78', { ow: 7, dx: 12, dy: 8, in: g => { for (const d of ['M210 70 L222 104 L206 128', 'M344 52 L332 82 L350 104', 'M398 130 L376 146 L388 170', 'M184 158 L200 170 L192 196']) line(g, d, '#3c3244', 3); } });
      const d = new Path2D('M216 216 C212 158 222 112 252 92 C276 78 316 82 336 104 C358 130 364 176 362 216 Z'); c.save(); c.strokeStyle = INK; c.lineWidth = 7; c.stroke(d); c.fillStyle = T.grad(c, 0, 86, 0, 216, ['#0d0714', '#1c0a16', '#5a1a16']); c.fill(d); c.clip(d); pit(c, 290, 214, 150, 8, { step: 15 }); c.fillStyle = T.grad(c, 0, 86, 0, 220, ['rgba(10,4,16,.96)', 'rgba(26,8,18,.8)', 'rgba(60,14,14,.1)']); c.fillRect(200, 80, 180, 140); c.restore(); T.hill(c, r, w, h, 208, [[3, 60, 1]], '#867a80', { ink: '#2a2032', edge: .3, spots: 24 });
      K.prop(c, 'rubble', 380, 232, .8, { seed: 4 }); for (const [x, y] of [[196, 224], [240, 234], [330, 230]]) piece(c, `M${x - 12} ${y + 5} L${x - 8} ${y - 6} L${x + 6} ${y - 8} L${x + 13} ${y + 4} Z`, '#9a8e96', { ow: 3.4, dx: 3, dy: 2 });
    },
    live(c, t, w, h, K) {
      const inh = .5 + .5 * sin(t * 1.5); T.glow(c, 290, 176, 92 + inh * 26, '#ff4a1a', .34 + inh * .4); c.save(); c.beginPath(); c.ellipse(290, 154, 66, 64, 0, 0, TAU); c.clip(); const o = clamp(sin(t * .9 - 1.2) * 3, 0, 1); for (const m of [-1, 1]) { T.glow(c, 290 + m * 19, 132, 20 * o, '#ffb03a', .8 * o); fill(c, `M${290 + m * 30} ${132 - 3 * o} Q${290 + m * 18} ${132 - 1 * o} ${290 + m * 9} ${136} Q${290 + m * 19} ${132 + 9 * o} ${290 + m * 30} ${132 - 3 * o} Z`, alpha('#ffd84a', o)); } c.restore(); T.puffs(c, t, 6, 290, 214, 90, 60, '#d8c8d0', 13, .22, -60);
      T.shade(c, 112, 236, 32, .32); K.fig(c, 'folk', 'nibafraid', 112 + sin(t * 27), 238, 1.3, { t, talk: 3, lit: [1, '#ff7a3a', .5], dim: ['#1d1a42', .14], pose: { an: [1.62, .06, 2] } });
    }
  };
  X.ember = {
    sound: 'ember',
    still(c, w, h, r, K) { T.sky(c, w, h, '#17153c', '#3a2a5a', '#6a4058'); T.stars(c, r, 26, w, 90); T.hill(c, r, w, h, 148, [[6, 70, 1]], '#3f3658', { ink: '#1a1430', edge: .2 }); T.glow(c, 190, 150, 200, '#ff9a3a', .55); T.hill(c, r, w, h, 204, [[3, 70, 1]], '#7e7278', { ink: '#2a2032', edge: .3, spots: 24 }); K.prop(c, 'gate:beacon', 372, 226, 1.18, { dim: ['#17153c', .2] }); },
    live(c, t, w, h, K) {
      T.fire(c, 372, 90, 1.8, t); T.glow(c, 372, 70, 100, '#ff9a3a', .4); const lit = [1, '#ffb45a', .5], dim = ['#17153c', .16]; T.shade(c, 86, 238, 34, .32); K.fig(c, 'heroArt', 'maren', 84, 240, 1.3, { t, talk: 3.8, lit, dim }); T.shade(c, 262, 236, 30, .3); K.fig(c, 'folk', 'nibember', 262, 236, 1.16, { t, flip: true, lit, dim });
      const x = 170 + sin(t * .7 * TAU) * .8, y = 141 + cos(t * .7 * TAU) * 1; T.glow(c, x, y, 58 + sin(t * 7) * 5, '#ff8a2a', .95); disc(c, x, y, 9, 8, '#ff6a1c', { ow: 3, s: 0, l: 0, ink: '#7a1c0c' }); dot(c, x, y, 5.6, '#ffc93a'); dot(c, x - 1, y - 1, 2.8, '#fffbe0'); T.sparks(c, t, 14, x, y, 50, 90, { speed: .5 }); T.glow(c, 222, 206, 60, '#ff9a3a', .6 + .1 * sin(t * 6));
    }
  };
  /* One flight of the great stair. from [x, y] down to [x, y]; n steps */
  const flight = (c, r, [x0, y0], [x1, y1], n, col, thick = 34) => {
    const d = new Path2D(), sx = (x1 - x0) / n, sy = (y1 - y0) / n; d.moveTo(x0, y0); for (let i = 0; i < n; i++) { d.lineTo(x0 + sx * (i + 1), y0 + sy * i); d.lineTo(x0 + sx * (i + 1), y0 + sy * (i + 1)); } d.lineTo(x1, y1 + thick); d.lineTo(x0, y0 + thick + 6); d.closePath(); piece(c, d, col, { ow: 5, dx: 0, dy: 9, in: g => { for (let i = 0; i < n; i++) { g.fillStyle = 'rgba(255,240,230,.28)'; g.fillRect(Math.min(x0 + sx * i, x0 + sx * (i + 1)), y0 + sy * i, Math.abs(sx), 3.4); if (r() < .5) line(g, `M${x0 + sx * (i + .5)} ${y0 + sy * i + 12} l${(r() - .5) * 8} ${10 + r() * 10}`, dark(col, .34), 1.8); } } });
  };
  const FLIGHTS = [[[575, 128], [118, 262]], [[88, 272], [440, 386]], [[470, 398], [180, 520]]];
  X.descent = {
    sound: 'stone',
    still(c, w, h, r, K) {
      T.sky(c, w, h, '#1c1632', '#33213f', '#5a2636', '#a83a22'); for (let i = 0; i < 40; i++) { const x = r() * w, y = r() * h, q = 20 + r() * 60; c.fillStyle = alpha(r() < .5 ? '#4a3350' : '#150e24', .34); c.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + r() * .6; c.lineTo(x + cos(a) * q * (.6 + r() * .5), y + sin(a) * q * (.6 + r() * .6)); } c.fill(); } T.glow(c, 300, 520, 330, '#ff5a1c', .8);
      // far pillars, one behind the other
      for (const [x, q, a] of [[40, 34, .5], [150, 26, .36], [252, 30, .44], [360, 26, .36], [470, 36, .52], [548, 28, .4]]) { c.fillStyle = `rgba(20,12,32,${a})`; c.fillRect(x, 0, q, h); c.fillStyle = `rgba(255,120,70,${a * .16})`; c.fillRect(x, 0, 4, h); }
      const far = (x0, y0, x1, y1) => { for (let i = 0; i < 12; i++) { const k = i / 12; c.fillStyle = 'rgba(24,12,30,.55)'; c.fillRect(lerp(x0, x1, k), lerp(y0, y1, k), Math.abs(x1 - x0) / 12 + 1, 12); } }; far(330, 330, 480, 370); far(110, 420, 300, 470);
      for (const [x, y] of [[74, 262], [470, 388]]) { slab(c, x - 26, y + 20, 52, 300, '#3f3148', 2, { ow: 5, dx: 12, dy: 0 }); for (let q = y + 46; q < h; q += 34) line(c, `M${x - 26} ${q} L${x + 26} ${q}`, '#241a2e', 2.4); }
      flight(c, r, ...FLIGHTS[2], 13, '#54404e'); flight(c, r, ...FLIGHTS[1], 14, '#675465'); slab(c, 430, 384, 84, 30, '#675465', 3, { ow: 5, dx: 0, dy: 8 }); flight(c, r, ...FLIGHTS[0], 17, '#7f6d80'); slab(c, 40, 260, 86, 32, '#7f6d80', 3, { ow: 5, dx: 0, dy: 8 });
      // what they lost on the way up
      K.thing(c, 'lostchair', { x: -26, y: -46, w: 52, h: 82 }, .56, g => LS.folkKit.chair(g), 216, 310, { r: 1.75 }); K.thing(c, 'lostsock', { x: -30, y: -6, w: 64, h: 46 }, .5, CLOTH.socks[1], 318, 338, { r: .5 }); K.thing(c, 'lostclock', { x: -24, y: -54, w: 48, h: 112 }, .5, g => LS.folkKit.clock(g), 452, 372, { r: -1.4 });
    },
    live(c, t, w, h, K) {
      const inh = .5 + .5 * sin(t * 1.5); T.glow(c, 300, 516, 230 + inh * 60, '#ff5a1c', .34 + inh * .2); const o = clamp(sin(t * .8 - .9) * 2.4, 0, 1); for (const m of [-1, 1]) { fill(c, `M${330 + m * 34} ${470 - 5 * o} Q${330 + m * 18} ${470 - 2 * o} ${330 + m * 8} 476 Q${330 + m * 20} ${470 + 12 * o} ${330 + m * 34} ${470 - 5 * o} Z`, alpha('#ffe05a', o * .9)); T.glow(c, 330 + m * 20, 472, 26 * o + 1, '#ffb03a', .6 * o); } T.sparks(c, t, 26, 300, 516, 460, 420, { speed: .13, r: 2.2 });
      const walk = [['folk', 'nibember', .74], ['heroArt', 'maren', .8], ['heroArt', 'wren', .78], ['heroArt', 'barley', .8], ['heroArt', 'ottoline', .76], ['heroArt', 'tock', .74]], n = 17, [[x0, y0], [x1, y1]] = FLIGHTS[0];
      walk.forEach(([set, id, s], i) => { const p = clamp(.66 - i * .115 + (t * .018 % .34), 0, 1) * n, k = Math.floor(p), f = p - k, x = lerp(x0, x1, p / n), y = lerp(y0, y1, k / n) + Math.max(0, f - .62) / .38 * (y1 - y0) / n; if (id === 'nibember') T.glow(c, x - 14, y - 26, 74 + sin(t * 6) * 4, '#ffa03a', .8); else if (i % 2 === 0) T.glow(c, x, y - 40, 44, '#ffb45a', .3); T.shade(c, x, y + 1, 17, .34, 4); K.fig(c, set, id, x, y, s, { t, anim: 'walk', speed: .95, ph: i * .31, flip: true, lit: [1, '#ffb45a', .3], dim: ['#241632', .22] }); });
    },
    front(c, w, h, r) { T.night(c, w, h, 290, 250, 240, 430, '#0c0618', .62, .94); }
  };

  /* ================= The Good Silk ================= */
  const SILKY = ['#efeaf4', '#b8aecb'], silkBag = (feet, ears) => c => {
    if (feet) for (const m of [-1, 1]) { rod(c, m * 9, 0, m * 11, 20, '#8db83a', 9); piece(c, `M${m * 11 - 7} 18 L${m * 11 + 6} 17 C${m * 11 + 18} 20 ${m * 11 + 17} 30 ${m * 11 + 8} 30 L${m * 11 - 8} 29 Z`, '#8db83a', { ow: 4.4, dx: 3, dy: 2 }); } if (ears) for (const m of [-1, 1]) { piece(c, `M${m * 20} -74 C${m * 36} -90 ${m * 54} -88 ${m * 66} -80 C${m * 56} -66 ${m * 38} -60 ${m * 22} -64 Z`, '#8db83a', { ow: 4.4, dx: 3, dy: 3 }); fill(c, `M${m * 30} -74 C${m * 40} -82 ${m * 50} -82 ${m * 58} -78 C${m * 50} -70 ${m * 40} -67 ${m * 30} -68 Z`, '#e88a68'); }
    piece(c, 'M0 -122 C-10 -112 -30 -92 -33 -58 C-36 -24 -24 6 0 8 C24 6 36 -24 33 -58 C30 -92 10 -112 0 -122 Z', SILKY[0], { ow: 5.4, dx: 10, dy: 5, in: g => { for (const y of [-98, -78, -58, -38, -18]) { line(g, `M-44 ${y + 12} C-16 ${y + 22} 14 ${y + 14} 44 ${y - 6}`, SILKY[1], 2.4); line(g, `M-44 ${y - 6} C-14 ${y + 16} 16 ${y + 20} 44 ${y + 14}`, light(SILKY[1], .3), 1.8); } } });
  };
  const webOf = (c, x, y, R, a0, a1, n = 6, m = 5) => { const p = new Path2D(); for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); p.moveTo(x, y); p.lineTo(x + cos(a) * R, y + sin(a) * R); } for (let j = 1; j <= m; j++) for (let i = 0; i < n; i++) { const a = lerp(a0, a1, i / n), b = lerp(a0, a1, (i + 1) / n), q = R * j / m * .96; p.moveTo(x + cos(a) * q, y + sin(a) * q); p.quadraticCurveTo(x + cos((a + b) / 2) * q * .84, y + sin((a + b) / 2) * q * .84, x + cos(b) * q, y + sin(b) * q); } line(c, p, 'rgba(236,228,250,.75)', 2.4); };
  const zed = (c, x, y, s, a) => { c.globalAlpha = clamp(a, 0, 1); at(c, x, y, .15, g => { line(g, 'M-6 -6 L6 -6 L-6 7 L6 7', INK, 7.4); line(g, 'M-6 -6 L6 -6 L-6 7 L6 7', '#fff6dc', 3.8); }, s); c.globalAlpha = 1; };
  X.cocoons = {
    sound: 'web',
    still(c, w, h, r, K) {
      T.cave(c, r, w, h, { far: '#4a3a66', near: '#2c2142', floor: '#5a4a74', ground: 408, len: 110, ceil: 34 }); T.glow(c, 170, 230, 220, '#b89af0', .42); webOf(c, 0, 0, 220, .06, 1.5, 6, 6); webOf(c, w, 30, 170, 1.7, 3.1, 5, 5); webOf(c, w, 420, 130, 3.1, 4.7, 5, 4); K.prop(c, 'eggs', 270, 424, .8, { seed: 2 }); K.prop(c, 'crystal_violet', 34, 424, .8, { seed: 3 });
      for (const x of [58, 128, 214, 282]) for (let q = 0; q < 3; q++) { const yy = 40 + r() * 60; line(c, `M${x + (q - 1) * 7} 0 L${x + (q - 1) * 6} ${yy}`, 'rgba(236,228,250,.35)', 1.6); }
    },
    live(c, t, w, h, K) {
      [[250, 232, .78, 1, 0, 1, .3], [62, 252, .82, 0, 1, 2, .7], [160, 292, 1.16, 1, 1, 3, 0], [284, 366, .9, 0, 1, 4, 1.4], [40, 386, .74, 1, 0, 5, 2.2]].forEach(([x, y, s, feet, ears, i, ph]) => {
        const a = sin(t * .9 + ph) * .05, snore = .5 + .5 * sin(t * 1.9 + ph); c.save(); c.translate(x, -10); c.rotate(a); const L = y + 10; line(c, `M0 0 L0 ${L - 118 * s}`, INK, 5); line(c, `M0 0 L0 ${L - 118 * s}`, SILKY[0], 2.4); K.thing(c, 'silk' + feet + ears, { x: -72, y: -128, w: 144, h: 168 }, s, silkBag(feet, ears), 0, L, { sx: 1 + snore * .04, sy: 1 + snore * .015 });
        if (ears) { at(c, 0, L - 62 * s, 0, g => { piece(g, oval(2, -4, 20, 14), '#8db83a', { ow: 4, dx: 3, dy: 3 }); for (const m of [-1, 1]) line(g, `M${2 + m * 9 - 5} -6 Q${2 + m * 9} -2 ${2 + m * 9 + 5} -6`, INK, 2.8); piece(g, 'M0 -2 C6 -4 17 -1 17 4 C15 8 6 6 1 3 Z', '#a9d552', { ow: 3, dx: 2, dy: 2 }); const q = 4 + snore * 9; c.globalAlpha = .8; disc(g, 19 + q * .5, 5 + q * .5, q, q, '#c8f0ff', { ow: 2, s: .08, l: .8 }); c.globalAlpha = 1; }, s); }
        c.restore(); for (let q = 0; q < 2; q++) { const z = (t * .33 + q * .5 + ph) % 1; zed(c, x + 34 * s + z * 18, y - 96 * s - z * 44, (.6 + z * .7) * s, sin(z * PI) * .95); }
      });
    }
  };
  X.uncle = {
    sound: 'silk',
    still(c, w, h, r, K) { T.cave(c, r, w, h, { far: '#54437a', near: '#2f2446', floor: '#6a5a88', ground: 188, len: 60, ceil: 16 }); T.glow(c, 330, 120, 260, '#c8a8ff', .36); webOf(c, 0, 0, 190, .06, 1.5, 6, 6); webOf(c, w, 0, 210, 1.64, 3.1, 6, 6); K.prop(c, 'eggs', 616, 208, .9, { seed: 2 }); K.prop(c, 'crystal_violet', 30, 210, .8, { seed: 5 }); },
    live(c, t, w, h, K) {
      const lit = [1, '#e8d8ff', .22], dim = ['#2f2446', .1]; T.shade(c, 142, 232, 32, .34); K.fig(c, 'folk', 'uncle', 142, 234, 1.24, { t, talk: 2.2, lit, dim }); T.shade(c, 316, 222, 30, .3); K.fig(c, 'heroArt', 'wren', 300, 224, 1.02, { t, ph: .3, lit, dim, flip: true });
      T.shade(c, 384, 226, 24, .3); K.thing(c, 'halfopen', { x: -46, y: -70, w: 92, h: 88 }, .92, g => { piece(g, 'M-34 -44 C-20 -58 20 -58 34 -44 C40 -20 30 6 0 10 C-30 6 -40 -20 -34 -44 Z', dark(SILKY[0], .3), { ow: 5, s: 0, l: 0 }); }, 384, 222); K.fig(c, 'folk', 'wave', 384, 192 - Math.abs(sin(t * 2.2)) * 5, .86, { t, ph: .4, lit, dim }); K.thing(c, 'halfopen2', { x: -56, y: -66, w: 112, h: 84 }, .92, g => { for (const [d, k] of [['M-30 -36 C-46 -34 -44 -14 -52 -8', 1], ['M30 -34 C44 -36 42 -18 52 -14', 1], ['M-12 -26 C-16 -12 -8 -8 -14 6', 0]]) { line(g, d, INK, 5); line(g, d, SILKY[0], 2.4); } piece(g, 'M-34 -42 C-24 -28 -8 -24 4 -27 C16 -30 28 -34 34 -46 C40 -18 30 6 0 10 C-30 6 -40 -18 -34 -42 Z', SILKY[0], { ow: 5, dx: 9, dy: 5, in: q => { for (const y of [-26, -10, 4]) line(q, `M-44 ${y + 8} C-16 ${y + 18} 14 ${y + 10} 44 ${y - 8}`, SILKY[1], 2.4); } }); piece(g, 'M-36 -44 C-26 -32 -8 -28 4 -31 C16 -34 28 -38 36 -48 C38 -42 38 -38 36 -34 C26 -26 14 -22 4 -21 C-10 -20 -26 -26 -36 -36 C-38 -40 -38 -42 -36 -44 Z', SILKY[0], { ow: 3.4, dx: 3, dy: 3 }); }, 384, 226);
      T.glow(c, 474, 190, 80, '#ff9a3a', .5); T.shade(c, 506, 234, 32, .34); K.fig(c, 'folk', 'nibember', 506, 236, 1.22, { t: Math.max(0, t - 1.5), talk: 3, flip: true, lit, dim, pose: { tilt: -.06 } });
    }
  };
  X.alder = {
    sound: 'grow',
    still(c, w, h, r, K) {
      T.cave(c, r, w, h, { far: '#5c4a66', near: '#352842', floor: '#74637a', ground: 192, len: 34, ceil: 6 }); const d = new Path2D('M336 210 C326 120 346 40 400 14 C452 -4 520 0 556 36 C590 74 598 140 594 210 Z'); c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 8; c.stroke(d); c.fillStyle = T.grad(c, 0, 0, 0, 210, ['#8fd8f4', '#d8f2f0', '#fff0c0']); c.fill(d); c.clip(d); T.glow(c, 470, 60, 120, '#fff8d0', .8); T.hill(c, r, w, h, 150, [[5, 50, 1]], '#8cc044', { ink: '#4c7030' }); for (let i = 0; i < 9; i++) K.prop(c, 'pine', 340 + i * 30, 160, .32 + r() * .1, { seed: i }); for (let i = 0; i < 5; i++) slab(c, 330 - i * 5, 166 + i * 10, 290, 14, blend('#b4a4b4', '#7d6c84', i / 5), 2, { ow: 3.4, dx: 0, dy: 4 }); c.restore();
      T.rays(c, 470, 40, 330, 9, '#fff3c0', .2, .4); K.prop(c, 'glowfern', 40, 226, .8, { seed: 2 }); K.prop(c, 'boulder_cave', 624, 228, .84, { seed: 4 });
    },
    live(c, t, w, h, K) {
      T.shade(c, 462, 230, 76, .34, 13); K.fig(c, 'heroArt', 'alder', 462, 234, 1.56, { t, speed: .5, talk: 5, dim: ['#352842', .1], lit: [1, '#fff3c0', .3], pose: { lean: .1, tilt: .1 } });
      for (let i = 0; i < 9; i++) { const k = (t * .16 + i * .137) % 1, x = 360 + i * 24 + sin(t * 1.7 + i) * 14, y = 20 + k * 206; at(c, x, y, sin(t * 2 + i) * .9, g => piece(g, 'M0 -7 C6 -4 6 4 0 8 C-6 4 -6 -4 0 -7 Z', i % 3 ? '#8cc044' : '#c8d84a', { ow: 2.6, dx: 1.4, dy: 1.4 }), .9); }
      T.glow(c, 116, 200, 60, '#ff9a3a', .5); T.shade(c, 154, 234, 26, .32); K.fig(c, 'folk', 'nibember', 152, 236, .96, { t, lit: [1, '#fff3c0', .3], dim: ['#352842', .1], pose: { tilt: -.14 } }); T.shade(c, 262, 234, 28, .3); K.fig(c, 'heroArt', 'barley', 256, 236, 1, { t, ph: .4, lit: [1, '#fff3c0', .3], dim: ['#352842', .1] });
    },
    front(c, w, h, r) { piece(c, 'M250 -20 C286 4 318 22 336 58 C342 38 358 32 372 34 C384 20 408 18 422 26 C440 14 470 16 484 26 C500 14 530 18 540 28 C558 20 578 30 582 48 C592 24 620 10 656 6 L656 -20 Z', '#352842', { ow: 6, dx: 0, dy: -5 }); }
  };

  /* ================= The Oath ================= */
  const ripples = (c, t, w, y0, y1, n, col, a = .5) => { for (let i = 0; i < n; i++) { const k = (i * .618) % 1, y = lerp(y0, y1, (i + .5) / n), l = 14 + (y - y0) * .3 + k * 24, x = ((k * w * 1.7 + sin(t * .7 + i) * 12) % (w + 60)) - 30; c.globalAlpha = a * (.5 + .5 * sin(t * 1.3 + i * 1.7)); line(c, `M${x} ${y} Q${x + l / 2} ${y - 2.4} ${x + l} ${y}`, col, 2.2); } c.globalAlpha = 1; };
  X.kneel = {
    sound: 'tide',
    still(c, w, h, r, K) {
      T.sky(c, w, h, '#0d3a4a', '#14586a', '#1d7a86', '#125064'); T.glow(c, 250, 250, 300, '#6fe8dc', .4);
      // the sealed door at the far end
      T.stones(c, r, 120, 90, 250, 300, '#3f7f8c', { row: 30, ink: '#0a2c3a' }); piece(c, 'M156 400 L156 206 C156 146 200 118 244 118 C288 118 334 146 334 206 L334 400 Z', '#2f6474', { ow: 7, dx: 8, dy: 6, ink: '#0a2c3a' }); const D = new Path2D('M170 400 L170 212 C170 160 206 134 244 134 C282 134 320 160 320 212 L320 400 Z'); c.save(); c.fillStyle = '#2a1a22'; c.fill(D); c.clip(D); for (let x = 170; x < 330; x += 25) { slab(c, x + 1, 120, 23, 300, '#5a4a52', 1, { ow: 3, dx: 4, dy: 0 }); } for (const y of [190, 262, 334]) slab(c, 160, y, 180, 14, '#8a8f96', 1, { ow: 3.4, dx: 0, dy: 4 }); line(c, 'M245 120 L245 420', '#ff6a2a', 5); T.glow(c, 245, 270, 90, '#ff5a1c', .6); c.restore();
      for (const [x0, y0, x1, y1] of [[150, 172, 340, 330], [340, 172, 150, 330]]) for (let i = 0; i <= 13; i++) { const x = lerp(x0, x1, i / 13), y = lerp(y0, y1, i / 13) + sin(i / 13 * PI) * 16; at(c, x, y, Math.atan2(y1 - y0, x1 - x0) + (i % 2 ? 0 : .5), g => { line(g, oval(0, 0, 9, 5.4), INK, 6.4); line(g, oval(0, 0, 9, 5.4), '#9fb0b8', 3); }); }
      for (const [x, s] of [[34, 1.95], [452, 1.95]]) K.prop(c, 'marble', x, 426, s, { seed: 3, dim: ['#0d3a4a', .36] }); for (const [x, y0, q] of [[90, -20, 70], [230, -20, 80], [390, -20, 60]]) { const g = T.grad(c, 0, 0, 0, 420, ['rgba(190,255,240,.34)', 'rgba(190,255,240,0)']); c.fillStyle = g; c.beginPath(); c.moveTo(x, y0); c.lineTo(x + q * .5, y0); c.lineTo(x + q * 1.5, 430); c.lineTo(x + q * .3, 430); c.fill(); }
      c.fillStyle = T.grad(c, 0, 380, 0, h, ['#2f98a0', '#17687a', '#0c4256']); c.fillRect(0, 380, w, h - 380); line(c, `M0 380 L${w} 380`, '#8ff0e4', 3); for (const [x, y, s] of [[70, 398, 1], [392, 402, .9]]) K.prop(c, 'amphora', x, y + 12, s * .8, { seed: 2, dim: ['#0d4a5a', .4] });
    },
    live(c, t, w, h, K) {
      ripples(c, t, w, 386, 498, 22, '#b8fff4', .6); const x = 252, y = 448, b = sin(t * 1.1) * 2; c.save(); c.beginPath(); c.rect(0, 404, w, 110); c.clip(); K.fig(c, 'foeArt', 'tharn', x + sin(t * 2) * 3, 366, 1.42, { t, speed: .32, sy: -.42, a: .26 }); c.restore();
      c.save(); c.beginPath(); c.rect(0, 0, w, 414 + b); c.clip(); K.fig(c, 'foeArt', 'tharn', x, y + b, 1.42, { t, speed: .32, talk: 4, dim: ['#0d4a5a', .14], lit: [-1, '#a8fff0', .24], pose: { lean: .13, tilt: .16 } }); c.restore();
      for (let i = 0; i < 3; i++) { const k = (t * .3 + i / 3) % 1; c.globalAlpha = .75 * (1 - k); line(c, oval(x, 414 + b, 62 + k * 90, 9 + k * 15), '#d8fff8', 3.4 * (1 - k * .6)); } c.globalAlpha = 1; const f = new Path2D(); f.moveTo(x - 66, 414 + b); for (let i = 0; i <= 22; i++) f.lineTo(x - 66 + i * 6, 412 + b + sin(i * 1.1 + t * 3) * 2.2); f.lineTo(x + 66, 424 + b); f.lineTo(x - 66, 424 + b); f.closePath(); fill(c, f, 'rgba(60,170,176,.85)'); line(c, `M${x - 66} ${413 + b} Q${x} ${418 + b} ${x + 66} ${413 + b}`, '#d8fff8', 3);
      for (let i = 0; i < 5; i++) { const k = (t * .55 + i * .21) % 1, dx = [120, 206, 318, 372, 40][i]; if (k < .8) { c.globalAlpha = .8; line(c, `M${dx} ${60 + k * k * 540} l0 9`, '#c8fff6', 2.6); c.globalAlpha = 1; } else { const q = (k - .8) * 5; c.globalAlpha = 1 - q; line(c, oval(dx, 408 + i * 9, 4 + q * 16, 2 + q * 5), '#d8fff8', 2.2); c.globalAlpha = 1; } }
      K.fig(c, 'heroArt', 'maren', 408, 486, .98, { t, flip: true, dim: ['#0d3a4a', .2], lit: [-1, '#ffb45a', .3] }); T.glow(c, 372, 462, 58, '#ffa03a', .75); K.fig(c, 'folk', 'nibember', 362, 494, .84, { t, dim: ['#0d3a4a', .16], pose: { tilt: -.12 }, flip: true });
    },
    front(c, w, h, r) { T.night(c, w, h, 250, 280, 230, 420, '#04202c', .6, 1.05); }
  };
  /* A picture made of little stones: paint it first, then lay it stone by stone. */
  const tiles = (c, r, w, h, u, q, paint) => { const k = A.canvas(Math.ceil(w), Math.ceil(h)), g = k.getContext('2d', { willReadFrequently: true }); paint(g); const D = g.getImageData(0, 0, k.width, k.height).data; c.fillStyle = '#5c4326'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += q) for (let x = 0; x < w; x += q) { const i = ((Math.min(k.height - 1, Math.floor(y + q / 2)) * k.width) + Math.min(k.width - 1, Math.floor(x + q / 2))) * 4, v = (r() - .5) * 34, j = () => (r() - .5) * 1.5; c.fillStyle = `rgb(${clamp(D[i] + v, 0, 255) | 0},${clamp(D[i + 1] + v, 0, 255) | 0},${clamp(D[i + 2] + v * .8, 0, 255) | 0})`; c.beginPath(); c.moveTo(x + .8 + j(), y + .8 + j()); c.lineTo(x + q - .8 + j(), y + .8 + j()); c.lineTo(x + q - .8 + j(), y + q - .8 + j()); c.lineTo(x + .8 + j(), y + q - .8 + j()); c.fill(); } k.width = k.height = 0; };
  X.mosaic = {
    sound: 'stone',
    still(c, w, h, r) {
      tiles(c, r, w, h, 1, 6.4, g => {
        g.fillStyle = '#e8b84a'; g.fillRect(0, 0, w, h); g.fillStyle = '#d49a30'; for (let i = 0; i < 14; i++) { const a = -PI + i / 14 * PI * 2; g.beginPath(); g.moveTo(388, 96); g.lineTo(388 + cos(a) * 600, 96 + sin(a) * 600); g.lineTo(388 + cos(a + .2) * 600, 96 + sin(a + .2) * 600); g.fill(); } g.fillStyle = '#f7dc8a'; g.beginPath(); g.arc(388, 92, 74, 0, TAU); g.fill();
        g.fillStyle = '#1f5f7a'; g.fillRect(0, 0, w, 15); g.fillRect(0, h - 15, w, 15); g.fillRect(w - 15, 0, 15, h); g.fillRect(0, 0, 15, h); g.fillStyle = '#f3ead2'; for (let x = 4; x < w; x += 26) { g.fillRect(x, 4, 13, 7); g.fillRect(x, h - 11, 13, 7); }
        // four hearths, and every fire goes to the same mouth
        [[58, 78], [138, 58], [218, 78]].forEach(([x, y], i) => { g.fillStyle = '#7a3a2a'; g.beginPath(); g.moveTo(x - 32, y + 2); g.lineTo(x, y - 30); g.lineTo(x + 32, y + 2); g.fill(); g.fillStyle = '#a8a29a'; g.fillRect(x - 25, y, 50, 36); g.fillStyle = i === 2 ? '#2b2320' : '#2b2320'; g.fillRect(x - 11, y + 11, 22, 25); g.fillStyle = '#e0522a'; g.beginPath(); g.moveTo(x + 14, y + 30); g.bezierCurveTo(x + 70, y + 66, 300, 130, 372, 100); g.lineTo(368, 86); g.bezierCurveTo(300, 106, x + 80, y + 44, x + 14, y + 16); g.fill(); g.fillStyle = '#f7c23a'; g.beginPath(); g.moveTo(x + 14, y + 26); g.bezierCurveTo(x + 70, y + 58, 300, 122, 370, 96); g.lineTo(368, 90); g.bezierCurveTo(300, 112, x + 76, y + 50, x + 14, y + 20); g.fill(); });
        // the king himself
        g.lineJoin = 'round'; g.strokeStyle = '#33201a'; g.lineWidth = 7; const edge = () => g.stroke(); g.beginPath(); g.arc(390, 94, 41, 0, TAU); edge(); g.beginPath(); g.moveTo(319, h); g.lineTo(341, 147); g.lineTo(443, 147); g.lineTo(467, h); edge(); g.fillStyle = '#4a2a5a'; g.beginPath(); g.moveTo(322, h - 15); g.lineTo(344, 150); g.lineTo(440, 150); g.lineTo(464, h - 15); g.fill(); g.fillStyle = '#c23a2a'; g.beginPath(); g.moveTo(336, h - 15); g.lineTo(356, 138); g.lineTo(424, 138); g.lineTo(446, h - 15); g.fill(); g.fillStyle = '#f3c84a'; g.fillRect(382, 146, 13, 90); g.fillRect(348, 176, 84, 10); g.fillStyle = '#e8c49a'; g.beginPath(); g.arc(390, 94, 38, 0, TAU); g.fill(); g.fillStyle = '#5a3a2a'; g.beginPath(); g.moveTo(354, 100); g.quadraticCurveTo(364, 150, 396, 152); g.quadraticCurveTo(428, 146, 428, 100); g.quadraticCurveTo(412, 122, 392, 118); g.quadraticCurveTo(368, 122, 354, 100); edge(); g.fill(); g.fillStyle = '#2b1a14'; g.beginPath(); g.ellipse(374, 106, 14, 10, 0, 0, TAU); g.fill(); g.fillStyle = '#ffd84a'; g.beginPath(); g.ellipse(372, 106, 7, 6, 0, 0, TAU); g.fill();
        g.fillStyle = '#fff'; g.fillRect(366, 80, 13, 8); g.fillRect(392, 80, 13, 8); g.fillStyle = '#1a2a4a'; g.fillRect(366, 80, 7, 8); g.fillRect(392, 80, 7, 8); g.fillStyle = '#f0b41e'; g.beginPath(); g.moveTo(350, 72); g.lineTo(346, 32); g.lineTo(366, 52); g.lineTo(388, 24); g.lineTo(410, 52); g.lineTo(432, 32); g.lineTo(430, 72); g.closePath(); edge(); g.fill(); g.fillStyle = '#2f8a9a'; for (const x of [364, 384, 408]) g.fillRect(x, 58, 9, 9);
      });
      for (const d of ['M300 0 L288 34 L304 60 L292 92', 'M60 243 L78 206 L70 180', 'M470 60 L452 84 L466 112']) { line(c, d, '#3a2a18', 4); } c.fillStyle = '#4a3a2c'; c.fill(LS.board.splotch(r, 292, 40, 16, 12, 9)); c.fill(LS.board.splotch(r, 66, 214, 18, 12, 9));
    },
    live(c, t, w, h) {
      const x = 250 + sin(t * .5) * 170, y = 110 + sin(t * .8) * 30; T.night(c, w, h, x, y, 90, 330, '#1a0f0a', .62); T.glow(c, x, y, 170 + sin(t * 9) * 5, '#ffd890', .34);
      for (let i = 0; i < 16; i++) { const px = (i * 97 + 13) % w, py = (i * 61 + 29) % h, d = Math.hypot(px - x, py - y), k = Math.max(0, sin(t * 2.4 + i * 1.9)) * clamp(1 - d / 190, 0, 1); if (k > .05) { c.globalAlpha = k; line(c, `M${px - 7 * k} ${py} L${px + 7 * k} ${py} M${px} ${py - 7 * k} L${px} ${py + 7 * k}`, '#fffbe0', 2); c.globalAlpha = 1; } }
      const q = .5 + .5 * sin(t * 3); T.glow(c, 372, 105, 24 + q * 14, '#ff7a1c', .75);
    }
  };
  X.door = {
    sound: 'stone',
    still(c, w, h, r, K) {
      T.sky(c, w, h, '#0f4050', '#176474', '#0f4454'); T.stones(c, r, -10, -10, 520, 230, '#3a7482', { row: 27, ink: '#0a2c3a' }); piece(c, 'M236 226 L236 86 C236 24 290 -10 352 -10 C414 -10 470 24 470 86 L470 226 Z', '#8a9aa0', { ow: 7, dx: 9, dy: 6 }); for (let i = 0; i < 9; i++) { const a = PI + (i + .5) / 9 * PI, x = 353 + cos(a) * 106, y = 92 + sin(a) * 92; at(c, x, y, a + PI / 2, g => line(g, 'M-6 -5 L0 6 L6 -5 M0 6 L0 -8', '#ffb45a', 2.6)); }
      const D = new Path2D('M256 226 L256 94 C256 44 300 14 353 14 C406 14 450 44 450 94 L450 226 Z'); c.save(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(D); c.fillStyle = T.grad(c, 0, 14, 0, 226, ['#3a0c14', '#a82a16', '#ff7a2a', '#ffc860']); c.fill(D); c.clip(D); pit(c, 353, 224, 190, 7, { step: 14, col: '#a85a34', deep: '#e8602a' }); T.glow(c, 353, 120, 120, '#ffb45a', .6); c.restore();
      // the wings stand open
      for (const m of [-1, 1]) { const x = 353 + m * 97, q = x + m * 0, i = 353 + m * 58; piece(c, `M${q} ${m < 0 ? 62 : 62} L${i} 34 L${i} 236 L${q} 226 Z`, '#6a5a60', { ow: 5, dx: m * -5, dy: 0, in: g => { for (const y of [70, 130, 190]) { line(g, `M${q} ${y + 8} L${i} ${y}`, '#a8b0b6', 9, 'butt'); line(g, `M${q} ${y + 13} L${i} ${y + 5}`, '#4a3c42', 2.6, 'butt'); } } }); for (const y of [70, 130, 190]) dot(c, lerp(q, i, .5), y + 4, 3.4, '#3a2e34'); }
      T.hill(c, r, w, h, 214, [[2, 60, 1]], '#4d7e88', { ink: '#0a2c3a', edge: .3 }); for (let i = 0; i < 8; i++) at(c, 268 + i * 6 + r() * 130, 224 + r() * 12, r() * 3, g => { line(g, oval(0, 0, 7, 4.4), INK, 5.4); line(g, oval(0, 0, 7, 4.4), '#9fb0b8', 2.6); });
    },
    live(c, t, w, h, K) {
      T.glow(c, 353, 150, 150 + sin(t * 1.5) * 16, '#ff7a2a', .5); T.sparks(c, t, 14, 353, 214, 150, 170, { speed: .22 }); const lit = [1, '#ff8a3a', .6], dim = ['#0a3240', .2];
      // the water stands like a wall, because he says so
      const W = x => 66 + sin(x * .05 + t * 2.2) * 7 + sin(x * .11 - t * 3) * 3, d = new Path2D(); d.moveTo(-10, -10); for (let y = -10; y <= h + 10; y += 9) d.lineTo(W(y) - y * .1, y); d.lineTo(-10, h + 10); d.closePath(); fill(c, d, 'rgba(70,196,204,.86)'); const e = new Path2D(); for (let y = -10; y <= h + 10; y += 9) y < 0 ? e.moveTo(W(y) - y * .1, y) : e.lineTo(W(y) - y * .1, y); line(c, e, '#0a3a48', 9); line(c, e, '#d8fff8', 5); for (let i = 0; i < 6; i++) { const y = (t * 46 + i * 47) % 280 - 20; line(c, `M${14 + i % 3 * 14} ${y} q5 14 0 28`, 'rgba(216,255,248,.55)', 3); }
      T.shade(c, 136, 236, 44, .34); K.fig(c, 'foeArt', 'tharn', 138, 238, .86, { t, speed: .4, talk: 4.2, flip: true, dim: ['#0d4a5a', .1], lit: [-1, '#ff8a3a', .45], pose: { lean: .12, an: [1.35, .35, 2.6], af: [1.7, .1, 2] } });
      const go = (t * .07) % 1; [['folk', 'nibember', 0, .7], ['heroArt', 'maren', .34, .76], ['heroArt', 'alder', .7, .68]].forEach(([set, id, q, s], i) => { const k = clamp(.8 - q + go * .4, 0, 1), x = 222 + k * 150, y = 237 - k * 26, z = s * (1.12 - k * .34); T.shade(c, x, y, 18 * z, .3, 4); if (id === 'nibember') T.glow(c, x + 16, y - 24, 40, '#ffb45a', .7); K.fig(c, set, id, x, y, Math.round(z * 40) / 40, { t, anim: 'walk', speed: .9, ph: i * .27, lit, dim }); });
    }
  };

  /* ================= Warm ================= */
  X.ash = {
    sound: 'fizz',
    still(c, w, h, r, K) {
      T.sky(c, w, h, '#17122a', '#2c1f3c', '#4a2f40'); for (const x of [20, 120, 316, 396]) { c.fillStyle = 'rgba(12,8,22,.5)'; c.fillRect(x - 17, 0, 34, h); } K.prop(c, 'throne', 214, 206, .62, { dim: ['#1c1430', .5] }); T.hill(c, r, w, h, 196, [[2, 60, 1]], '#6a5a66', { ink: '#1a1226', edge: .28, spots: 34 }); for (let i = 0; i < 30; i++) dot(c, r() * w, 206 + r() * 36, 1.2 + r() * 2.6, r() < .5 ? '#8f828c' : '#4a3e4a'); T.glow(c, 210, 190, 190, '#ff9a3a', .5);
      for (const [x, q] of [[96, 22], [150, 17], [62, 13]]) piece(c, `M${x - q} 238 C${x - q * .6} ${238 - q * .7} ${x + q * .5} ${238 - q * .8} ${x + q} 238 Z`, '#8f858c', { ow: 3.6, dx: 5, dy: 3 });
    },
    live(c, t, w, h, K) {
      const f = 1 + sin(t * 7) * .04; T.glow(c, 208, 186, 120 * f, '#ffa83a', .6); T.shade(c, 118, 236, 46, .36); K.fig(c, 'foeArt', 'malgrath', 118, 236, .68, { t, speed: .25, talk: 3.4, dim: ['#a89ca2', .56], lit: [1, '#ffb45a', .75], pose: { lean: .12, tilt: .14, an: [1.2, .3, 2], af: [1.5, .2, 2] } });
      for (let i = 0; i < 34; i++) { const k = (t * (.2 + (i % 5) * .03) + i * .29) % 1, a = i * 2.39, x0 = 118 + cos(a) * 44 * ((i * .37) % 1 + .2), y0 = 120 + ((i * 53) % 100); c.globalAlpha = sin(k * PI) * .95; const s = 2 + (i % 4); at(c, x0 - k * 26 + sin(t + i) * 8, y0 - k * 96, a + t, g => { g.fillStyle = k < .25 ? '#ffb45a' : i % 3 ? '#b8aeb2' : '#8f858c'; g.fillRect(-s / 2, -s / 2, s, s); }); } c.globalAlpha = 1;
      T.shade(c, 286, 236, 32, .34); K.fig(c, 'folk', 'nibember', 286, 238, 1.24, { t, flip: true, lit: [-1, '#ffb45a', .2], dim: ['#17122a', .1], pose: { tilt: .03, af: [1.95, .15, PI] } }); T.glow(c, 236, 166, 40 * f, '#fff0b0', .8); K.fig(c, 'heroArt', 'maren', 374, 236, 1.06, { t, flip: true, lit: [-1, '#ffb45a', .3], dim: ['#17122a', .22] });
    }
  };
  /* a fire on its way home */
  const wisp = (c, x, y, s, a, t, i) => { T.glow(c, x, y, 17 * s, '#ffa83a', .8); T.flame(c, x, y + 8 * s, .55 * s, t, { r: a, ph: i * .37, col: i % 3 ? '#ff8a1f' : '#ffb02e' }); };
  X.release = {
    sound: 'blaze',
    still(c, w, h, r, K) {
      T.sky(c, w, h, '#4a4f96', '#2f2a62', '#1c1638'); T.rays(c, 470, -30, 420, 11, '#ffe6b0', .42, .3); T.glow(c, 470, -20, 220, '#fff0c8', .85); for (let i = 0; i < 34; i++) { const x = r() * w, y = r() * h, q = 20 + r() * 50; c.fillStyle = alpha(r() < .5 ? '#5a4f94' : '#120c28', .26); c.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + r() * .6; c.lineTo(x + cos(a) * q * (.6 + r() * .5), y + sin(a) * q * (.6 + r() * .6)); } c.fill(); }
      flight(c, r, [576, 44], [190, 214], 22, '#5f5488', 60); T.hill(c, r, w, h, 210, [[2, 60, 1]], '#4a3f6a', { ink: '#120c28', edge: .3 }); K.prop(c, 'throne', 46, 214, .4, { dim: ['#1c1638', .5] });
    },
    live(c, t, w, h, K) {
      T.glow(c, 60, 180, 90, '#ff9a3a', .5); for (let i = 0; i < 40; i++) { const v = .13 + (i % 5) * .012, k = (t * v + i * .0407 * 3) % 1, a = ((i * 37) % 17 / 17 - .5), x = 52 + k * 470 + sin(k * 9 + i) * 15, y = 196 - Math.pow(k, 1.35) * 236 + a * 88 * sin(k * PI) + sin(t * 3 + i) * 4, s = (.72 + (i % 4) * .2) * (1 - k * .34) * Math.min(1, k * 9 + .1); wisp(c, x, y, s, .85 - k * .2, t, i); }
      const lit = [-1, '#ffb45a', .6], dim = ['#1c1638', .24]; [['heroArt', 'maren', 300, 234, .98], ['folk', 'nibember', 356, 238, .9], ['heroArt', 'wren', 412, 234, .96], ['heroArt', 'cinder', 474, 236, .84]].forEach(([set, id, x, y, s], i) => { T.shade(c, x, y, 22, .34); K.fig(c, set, id, x, y - Math.max(0, sin(t * 4 + i * 1.9)) * 5, s, { t, ph: i * .24, lit, dim, flip: i % 2 === 0, pose: { tilt: -.1 } }); });
    }
  };
  /* houses in the night, from the coast to the mountains: [scenery, x, y, size, height of its window] */
  const HOMES = [['cottage_snow', 316, 128, .42, 16], ['lodge', 388, 136, .46, 18], ['cottage', 60, 176, .56, 20], ['farm', 150, 188, .56, 18], ['cottage_red', 246, 176, .5, 18], ['windmill', 470, 168, .56, 26], ['cottage', 556, 178, .5, 18], ['keep', 660, 186, .66, 34], ['cottage_red', 764, 184, .52, 18], ['stilthouse', 842, 190, .54, 30], ['cabin', 934, 184, .56, 18], ['cottage_red', 116, 224, .66, 24], ['cottage', 330, 222, .68, 24], ['farm', 494, 230, .66, 20], ['cottage', 824, 230, .68, 24], ['cottage_red', 926, 232, .66, 24]];
  X.lights = {
    sound: 'star',
    still(c, w, h, r, K) {
      T.sky(c, w, h * .7, '#0d1236', '#1d2a66', '#4a4d92', '#a8708a'); T.stars(c, r, 110, w, 110); T.glow(c, 880, 34, 60, '#fff0c0', .5); disc(c, 880, 34, 14, 14, '#fff3cf', { ow: 0, s: .1, l: .4 }); T.peaks(c, r, [[40, 128, 220, 70], [170, 130, 210, 92], [316, 130, 230, 112], [470, 132, 230, 84], [640, 130, 210, 66], [800, 132, 220, 72], [950, 130, 200, 58]], '#3a4684', '#b0bbea', '#1c2455');
      T.hill(c, r, w, h, 122, [[7, 90, 1]], '#34508a', { ink: '#1a2450', edge: .2, spots: 20 }); for (let i = 0; i < 46; i++) K.prop(c, 'pine', 6 + i * 22 + r() * 10, 128 + r() * 8 + sin(i) * 4, .24 + r() * .12, { seed: i, flat: '#1f2c5e' }); T.hill(c, r, w, h, 158, [[8, 120, 2], [3, 40, 1]], '#2e5a72', { ink: '#152a4a', edge: .2, spots: 30 }); T.hill(c, r, w, h, 202, [[7, 150, .4]], '#2a5a5c', { ink: '#122a3e', edge: .22, spots: 30 });
      T.road(c, r, [[660, 188, 5], [640, 206, 8], [560, 220, 10], [690, 240, 14], [700, 262, 22]], '#6a7a9a', { area: [560, 190, 720, 250], ink: '#1c2a4a' }); for (const [id, x, y, s] of HOMES) K.prop(c, id, x, y, s, { seed: 4, dim: ['#14204e', .66] });
    },
    live(c, t, w, h, K) {
      HOMES.forEach(([id, x, y, s, wy], i) => {
        const on = 1 + ((i * 7) % HOMES.length) * .2, k = clamp((t - on) * 2.2, 0, 1); if (t > on - 1.3 && k < 1) { const q = clamp((t - on + 1.3) / 1.3, 0, 1), sx = 330, sy = 30, px = lerp(sx, x, q), py = lerp(sy, y - wy, q) - sin(q * PI) * 46; wisp(c, px, py, 1.1, (x > sx ? -1 : 1) * 1.9, t, i); }
        if (k > 0) { K.prop(c, id, x, y, s, { seed: 4, dim: ['#14204e', .3], under: ['#ffb84a', .34], a: k }); T.glow(c, x, y - wy * .8, (34 + sin(t * 3 + i) * 2) * (s + .5) * k * (1 + (1 - k) * 1.4), '#ffc05a', .72 * k); for (let q = 0; q < 3; q++) { const z = (t * .24 + q / 3 + i * .1) % 1; c.globalAlpha = sin(z * PI) * .34 * k; dot(c, x + 17 * s + z * 12, y - 92 * s - z * 30, 3 + z * 6, '#c8d0f0'); c.globalAlpha = 1; } }
      });
    }
  };
  X.homeward = {
    sound: 'flag',
    still(c, w, h, r, K) {
      T.sky(c, w, h, '#7cc8f0', '#c8ecf6', '#fff3c8'); T.rays(c, 860, 60, 340, 16, '#fff6c8', .6, .06); T.glow(c, 860, 60, 110, '#fff2a8', .9); disc(c, 860, 60, 22, 22, '#ffe25a', { ow: 0, s: .08, l: .5 }); for (const [x, y, s, i] of [[430, 44, .72, 1], [640, 60, .56, 2]]) T.cloud(c, x, y, s, i); T.peaks(c, r, [[70, 142, 260, 92], [230, 142, 230, 70], [400, 140, 200, 54]], '#93b4d2', '#ffffff', '#6d8fb3'); T.hill(c, r, w, h, 130, [[8, 110, 1]], '#86b34a', { ink: '#4c7030' }); for (let i = 0; i < 34; i++) K.prop(c, i % 3 ? 'oak_lime' : 'pine', 4 + i * 30 + r() * 10, 138 + r() * 6, .24 + r() * .08, { seed: i }); K.prop(c, 'keep', 912, 150, .5, { seed: 4 }); K.prop(c, 'cottage_red', 820, 154, .38, { seed: 2 });
      T.hill(c, r, w, h, 148, [[4, 130, .3]], '#a5cf45', { ink: '#5a8424', spots: 24 }); const d = T.ridge(w, h, 168, [[4, 130, .3]]); c.save(); c.strokeStyle = '#8a6430'; c.lineWidth = 5; c.stroke(d); c.fillStyle = '#e2c188'; c.fill(d); c.clip(d); for (let i = 0; i < 40; i++) { c.fillStyle = alpha(r() < .5 ? '#f2dcb0' : '#c49f62', .5); c.fill(LS.board.splotch(r, r() * w, 172 + r() * 50, 26 + r() * 40, 4 + r() * 5, 9)); } c.restore(); T.tufts(c, r, 44, 0, w, 152, 164, '#6f9a24', 1.5); for (let i = 0; i < 46; i++) { const x = r() * w, y = 153 + r() * 12; dot(c, x, y, 2.6, INK); dot(c, x, y, 1.9, ['#ffffff', '#ffd84a', '#f28aa0'][i % 3]); }
    },
    live(c, t, w, h, K) { T.dust(c, t, 9, 0, w, 210, '#fff0d0', 8, .3); stream(c, t, K, w, [[184, .6, 24, 8], [212, .86, 32, 7]], { back: true, speed: 1.1, who: ['glad_chair', 'glad_hen', 'wave', 'glad_bundle', 'kid', 'glad_wash', 'glad_clock', 'wave', 'kid'] }); }
  };
  X.gatekeeper = {
    sound: 'horn',
    still(c, w, h, r, K) {
      T.sky(c, w, h, '#5ab8ea', '#b8e6f6', '#fff3cc'); T.cloud(c, 366, 56, .7, 2); T.stones(c, r, -10, 104, 440, 140, '#c3c9d0', { row: 25 }); for (let x = -12; x < 430; x += 44) slab(c, x, 80, 28, 34, '#cfd5db', 3, { dx: 4, dy: 3 }); K.prop(c, 'gate:house', 232, 236, 1.12); T.hill(c, r, w, h, 224, [[2, 60, 1]], '#e2c188', { ink: '#8a6430', spots: 20 }); K.prop(c, 'bush_lime', 24, 238, .8, { seed: 2 }); K.prop(c, 'pumpkin', 396, 236, .9, { seed: 4 });
    },
    live(c, t, w, h, K) {
      T.shade(c, 132, 250, 32, .3); K.fig(c, 'folk', 'nibguard', 132, 252, 1.12, { t, talk: 3 }); T.shade(c, 318, 246, 34, .3); K.fig(c, 'folk', 'ma', 326, 236, 1.16, { t, flip: true });
      K.thing(c, 'potback', { x: -40, y: -34, w: 80, h: 62 }, .92, g => { for (const m of [-1, 1]) { line(g, `M${m * 27} -4 C${m * 38} -6 ${m * 38} 8 ${m * 26} 8`, INK, 8); line(g, `M${m * 27} -4 C${m * 38} -6 ${m * 38} 8 ${m * 26} 8`, '#8d97a4', 3.4); } piece(g, 'M-27 -14 C-32 8 -20 24 0 24 C20 24 32 8 27 -14 Z', '#5f6775', { ow: 5, dx: 8, dy: 4 }); piece(g, oval(0, -14, 29, 8), '#7a8492', { ow: 4, dx: 2, dy: 2 }); fill(g, oval(0, -13, 23, 5.4), '#f0a83c'); dot(g, -8, -13, 2.4, '#e8653a'); dot(g, 9, -12, 2.2, '#7bbf3a'); }, 284, 202 + sin(t * 4.4) * .8); T.steam(c, 280, 184, .9, t, .8);
    }
  };
  X.table = {
    sound: 'munch',
    still(c, w, h, r, K) {
      T.sky(c, w, h, '#f6b060', '#ffd890', '#fff0c0'); T.glow(c, 470, 70, 170, '#fff3c0', .8); T.cloud(c, 380, 40, .6, 3); T.hill(c, r, w, h, 128, [[7, 80, 1]], '#a8a83c', { ink: '#5a5a1c' }); for (let i = 0; i < 16; i++) K.prop(c, ['oak_gold', 'oak_rust', 'oak_lime'][i % 3], 10 + i * 37 + r() * 10, 144 + r() * 6, .46 + r() * .14, { seed: i }); K.prop(c, 'keep', 486, 150, .56, { seed: 4 }); T.hill(c, r, w, h, 156, [[3, 100, .4]], '#b2c752', { ink: '#5a7424', spots: 20 }); T.tufts(c, r, 30, 0, w, 190, 256, '#7d9a30', 1.8);
      const p = new Path2D(); for (let i = 0; i <= 20; i++) { const [x, y] = sag(250, 60, 566, 74, 20, i / 20); i ? p.lineTo(x, y) : p.moveTo(x, y); } line(c, p, INK, 4); line(c, p, '#f0dcb0', 1.8); for (let i = 0; i < 9; i++) { const [x, y] = sag(250, 60, 566, 74, 20, (i + .5) / 9); piece(c, `M${x - 11} ${y} L${x + 11} ${y} L${x} ${y + 22} Z`, ['#d8502e', '#ffd84a', '#3f78c9', '#8cc044'][i % 4], { ow: 3, dx: 2, dy: 2 }); }
    },
    live(c, t, w, h, K) {
      [['wren', 52, 1.02], ['maren', 118, 1.06], ['ottoline', 186, 1], ['granny', 254, 1], ['barley', 318, 1.04], ['bruna', 392, 1.02]].forEach(([id, x, s], i) => { const y = 226 - Math.max(0, sin(t * 3.4 + i * 1.7)) * 4; K.fig(c, 'heroArt', id, x, y, s, { t, ph: i * .21, talk: i % 2 ? 0 : 99, speed: .8 }); });
      // the table, and everything on it
      piece(c, 'M-20 176 L446 176 L452 194 L-20 194 Z', '#fff6e0', { ow: 5, dx: 0, dy: 4 }); piece(c, 'M-20 192 L450 192 L444 236 C426 228 410 242 392 234 C372 226 356 242 338 234 C318 226 302 242 284 234 C264 226 248 242 230 234 C210 226 194 242 176 234 C156 226 140 242 122 234 C102 226 86 242 68 234 C48 226 32 242 14 234 L-20 234 Z', '#fff6e0', { ow: 5, dx: 0, dy: 6, in: g => { for (let x = -16; x < 460; x += 30) { g.fillStyle = 'rgba(216,80,46,.55)'; g.fillRect(x, 186, 13, 60); } g.fillStyle = 'rgba(216,80,46,.4)'; g.fillRect(-20, 206, 480, 11); } });
      for (const [x, k] of [[34, .84], [156, .92], [288, .86]]) { K.thing(c, 'tablepie', { x: -36, y: -26, w: 72, h: 46 }, k, g => LS.folkKit.pie(g), x, 176); T.steam(c, x, 158, .55, t + x, .5); } K.thing(c, 'plate', { x: -30, y: -10, w: 60, h: 22 }, 1, g => { piece(g, oval(0, 2, 25, 7), '#c9d2da', { ow: 4, dx: 3, dy: 2 }); for (const [x, y] of [[-8, 1], [3, 3], [9, 0]]) dot(g, x, y, 2, '#c98a3c'); }, 392, 176); K.thing(c, 'tablejug', { x: -16, y: -34, w: 36, h: 44 }, .8, g => { piece(g, 'M-9 -26 L8 -26 L12 4 L-12 4 Z', '#b8733f', { ow: 4, dx: 3, dy: 2 }); line(g, 'M10 -20 C20 -20 20 -4 11 -4', INK, 6); line(g, 'M10 -20 C20 -20 20 -4 11 -4', '#b8733f', 2.6); }, 96, 178); K.prop(c, 'pumpkin', 222, 184, .62, { seed: 3 }); K.prop(c, 'pumpkin', 344, 184, .5, { seed: 6 });
      const q = (t * 96) % 620 - 20, x = 250 + q; T.dust(c, t, 5, x - 50, x - 10, 250, '#f4e6b8', 6, .5); T.shade(c, x, 252, 24, .28); K.fig(c, 'folk', 'pie', x, 252, .92, { t, anim: 'walk', speed: 2.2 });
    }
  };
})();
