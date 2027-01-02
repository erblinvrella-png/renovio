/* The pictures of the story, up to four functions for each: sky and still are painted once, live again and again, front once on top of what moves.
   clouds: sheets of cloud that pass between sky and still, shake: how much the ground trembles, pan: from which side the camera comes in.
   Units: a full page is 1000 wide and 514 high; a picture is measured from its own upper left corner. */
(function () {
  'use strict';
  const { TAU, rng, clamp, lerp } = LS.util, A = LS.paint, G = LS.grim, B = LS.board, N = LS.night, { INK, piece, fill, line, disc, dot, slab, rod, oval, box, poly, dark, light, blend, alpha, rgb, at, halo, canvas, cutout } = A, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const X = LS.panels = {}, T = LS.panelTools = {}, round1 = k => (k % 1 + 1) % 1, DICE = Array.from({ length: 509 }, rng(41)), chance = (i, k = 0) => DICE[(i * 7 + k * 101) % 509], path = pts => { const d = new Path2D(); pts.forEach(([x, y], i) => i ? d.lineTo(x, y) : d.moveTo(x, y)); return d; };

  /* ---- What a picture can ask for. u: pixels a unit; the shelf keeps what has been drawn ---- */
  const SPARE = [];
  LS.panelKit = (u, shelf, W, H, calm = false) => {
    const moving = [], keep = (key, make) => { let s = shelf.get(key); if (!s) shelf.set(key, s = make()); s.at = shelf.now || 0; return s; };
    const put = (c, s, x, y, o = {}) => { c.save(); c.translate(x, y); if (o.r) c.rotate(o.r); if (o.sk) c.transform(1, 0, o.sk, 1, 0, 0); c.scale((o.flip ? -1 : 1) * (o.sx || 1), o.sy || 1); if (o.a !== undefined) c.globalAlpha *= o.a; const U = u * (s.z || 1); c.drawImage(s.img, -s.ox / U, -s.oy / U, s.img.width / U, s.img.height / U); c.restore(); };
    /* The night on it (mul), the colour of the air in front of it (dim), light from one side (lit) or from below (under), a burning edge (edge: x, y, colour, how strong), and where it dissolves (fade: from, to, 0 is the top). v: pixels a unit of the drawing.
       Blending knows nothing of what is empty, so the outline is cut out again at the end. */
    const spare = (i, src) => { const k = SPARE[i] || (SPARE[i] = canvas(1, 1)); if (k.width < src.width || k.height < src.height) { k.width = Math.max(k.width, src.width); k.height = Math.max(k.height, src.height); } const g = k.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, src.width + 1, src.height + 1); g.drawImage(src, 0, 0); return g; };
    const dress = (s, o, v) => {
      if (!MOOD.some(k => o[k])) return s; const img = s.img, g = img.getContext('2d'), w = img.width, h = img.height, m = spare(0, img).canvas, whole = (c, k, x, y) => c.drawImage(k, 0, 0, w, h, x, y, w, h), over = (mode, a, q) => { g.globalCompositeOperation = mode; g.globalAlpha = a; g.fillStyle = q; g.fillRect(0, 0, w, h); }; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
      const light = (x0, y0, x1, y1, col, a) => { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, col); q.addColorStop(1, alpha(col, 0)); over('overlay', Math.min(1, a * 1.5), q); over('screen', a * .3, q); };
      if (o.mul) over('multiply', o.mul[1], o.mul[0]); if (o.lit) { const [side, col, a] = o.lit; light(side > 0 ? w : 0, 0, side > 0 ? w * .22 : w * .78, 0, col, a); } if (o.under) light(0, h, 0, h * .12, ...o.under); if (o.dim) over('source-over', o.dim[1], o.dim[0]);
      // where nothing was, there is nothing now either
      g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(m, 0, 0);
      if (o.edge) { const [dx, dy, col, a = 1] = o.edge, q = spare(1, img), e = q.canvas; q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, e.width, e.height); q.globalCompositeOperation = 'destination-out'; whole(q, m, -dx * v, -dy * v); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; whole(g, e, 0, 0); }
      if (o.fade) { const q = g.createLinearGradient(0, h * o.fade[0], 0, h * o.fade[1]); q.addColorStop(0, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); over('destination-in', 1, q); } g.restore(); return s;
    };
    const free = A.free, MOOD = ['mul', 'dim', 'lit', 'under', 'edge', 'fade'], mood = o => MOOD.map(k => o[k] ? k + o[k].join() : '').join('');
    /* A figure from the game, alive (LS.Solo), with the light of this picture on it. Whoever is called first in a picture is the same one the next time. Until its parts are painted it holds still, and where many of them cost too much time each takes up a new pose a little less often (shelf.share).
       o: anim, t, speed, ph, k (a fixed moment), talk (seconds it speaks), flip, a, r, sx, sy, sk, mul, dim, lit, under, edge, fade, flat, pose, res (less than 1 for what is only a shadow), n (one of a crowd: everybody who looks the same has this many pictures in common) */
    const cast = shelf.cast || (shelf.cast = new Map()), met = shelf.met || (shelf.met = new Map());
    const body = (a, v, rim) => { const pad = Math.ceil(rim * A.RIM + 2), img = canvas(a.box.w * v + pad * 2, a.box.h * v + pad * 2); return { img, ox: pad - a.box.x * v, oy: pad - a.box.y * v }; };
    const wear = (f, solo, a, v, o) => { const g = f.img.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, f.img.width, f.img.height); solo.lay(g, f.ox, f.oy, { bare: true, tint: o.flat, ta: 1 }); dress(f, o, v); if (a.over && !o.flat) { g.save(); g.setTransform(v, 0, 0, v, f.ox, f.oy); a.over(g, solo.p, 0); g.restore(); } return f; };
    const fig = (c, set, id, x, y, s, o = {}) => {
      const a = LS[set][id], anim = o.anim || 'idle', t = o.t || 0, k = o.k !== undefined ? o.k : round1(t * (o.speed || (anim === 'walk' ? 1.25 : .7)) + (o.ph || 0)), res = o.res || 1, v = s * u * res, rim = Math.max(1, v * (o.rim ?? 1.9)), speak = o.talk && t < o.talk ? .25 + .62 * Math.abs(sin(t * 10.3) * sin(t * 6.1 + 1)) : o.open, now = shelf.now || 0;
      const first = () => { const p = a.pose ? a.pose(anim, k) : LS.rig.pose(anim, k, a); if (speak !== undefined) p.open = speak; if (o.pose) Object.assign(p, o.pose); const q = LS.still(a, v, rim, p); if (o.flat) { const g = q.img.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = o.flat; g.fillRect(0, 0, q.img.width, q.img.height); g.globalCompositeOperation = 'source-over'; } dress(q, o, v); if (a.over && !o.flat) { const g = q.img.getContext('2d'); g.save(); g.setTransform(v, 0, 0, v, q.ox, q.oy); a.over(g, p, 0); g.restore(); } return q; };
      if (K.fixed) { const q = first(); q.z = res; put(c, q, x, y, o); free(q.img); return; }
      if (o.n) { // one of many
        const who = [set, id, anim, v.toFixed(2), mood(o), o.flat].join('|'), i = Math.min(o.n - 1, Math.floor(k * o.n)), key = who + '|' + i; let q = shelf.get(key), d = cast.get(who); if (!d) cast.set(who, d = { solo: new LS.Solo(a, v, rim), last: null, cost: 0 }); if (!q) { const t0 = performance.now(); if (shelf.left > 0 || !d.last) { if (d.solo.there || d.solo.act(anim, i / o.n, 0, undefined, d.last ? 5 : 0)) { d.solo.key(anim, i / o.n); q = wear(body(a, v, rim), d.solo, a, v, o); q.z = res; shelf.set(key, q); } else if (!d.last) { d.last = first(); d.last.z = res; } } shelf.left -= performance.now() - t0; }
        if (q) { q.at = now; d.last = q; } put(c, q || d.last, x, y, o); return;
      }
      const name = set + '|' + id, n = met.get(name) || 0; met.set(name, n + 1); let f = cast.get(name + n); if (f && (f.v > v * 1.5 || f.v < v * .7)) { f.solo.free(); free(f.img); f = null; } if (!f) { f = Object.assign(body(a, v, rim), { solo: new LS.Solo(a, v, rim, n * 7 + 3), v, z: res, time: now, cost: 3, due: 1, seen: false }); cast.set(name + n, f); }
      f.due += shelf.share ?? 1; if (!f.seen || f.due >= 1) {
        f.due = f.seen ? Math.min(1, f.due - 1) : 0; const t0 = performance.now(), o2 = f.solo.how; o2.loud = speak; o2.set = o.pose; const was = f.solo.there; if (f.solo.act(anim, k, clamp(now - f.time, 0, .1), o2, f.seen ? Math.max(1, shelf.left) : 0)) { wear(f, f.solo, a, f.v, o); const ms = performance.now() - t0; if (was) f.cost += (ms - f.cost) * .1; } else if (!f.seen) { const q = first(), g = f.img.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(q.img, f.ox - q.ox, f.oy - q.oy); free(q.img); } shelf.left -= performance.now() - t0; f.seen = true; f.time = now;
      }
      shelf.need += f.cost; const q = v / f.v; put(c, f, x, y, q === 1 ? o : { ...o, sx: (o.sx || 1) * q, sy: (o.sy || 1) * q });
    };
    /* Scenery from the maps: id, or 'gate:house'. Whatever moves on it there moves here as well (flags, flames, ravens, chains), unless it is flat or stiff.
       What stands in a layer that is painted once (fixed) is remembered, and its parts are drawn again with every new drawing of the picture. */
    const prop = (c, id, x, y, s, o = {}) => {
      const g = id.startsWith('gate:'), D = g ? LS.gate[id.slice(5)] : LS.props[id], v = s * u, key = ['prop', id, v.toFixed(2), o.seed, mood(o), o.flat, o.v].join('|'), spr = keep(key, () => { const q = cutout(D.box, v, 1, G => g ? D.draw(G, o.v || 0) : D.draw(G, rng(o.seed || 7), o.v || 0), { rim: Math.max(1, v * 1.7) }); if (o.flat) { const m = A.tint(q.img, o.flat); q.img.width = q.img.width; q.img.getContext('2d').drawImage(m, 0, 0); } return dress(q, o, v); });
      put(c, spr, x, y, o); const P = !o.flat && !o.stiff && D.parts ? typeof D.parts === 'function' ? D.parts(0) : D.parts : []; if (P.length) { const q = { id, P, x, y, s, o, m: o.flip ? -1 : 1, ph: (o.seed || 7) * 1.7 }; if (K.fixed) moving.push(q); else stir(c, shelf.now || 0, q); }
    };
    const stir = (c, t, q) => {
      for (const p of q.P) {
        const U = q.s, v = U * u; if (p.smoke) { T.smoke(c, K, q.x + p.x * U * q.m, q.y + p.y * U, t + q.ph, { col: q.o.smoke || p.smoke.col, s: U * .62, H: 92 * U, wind: 46 * U, n: 6, a: .4 }); continue; }
        const S = p.move({ t: t + q.ph }); if (S.a === 0) continue; const n = LS.stone.many(p), k = S.k === undefined ? 0 : round1(S.k), i = n > 1 ? Math.floor(k * n) % n : 0, x = q.x + (p.x + (S.x || 0)) * U * q.m, y = q.y + (p.y + (S.y || 0)) * U; if (p.lit) { T.glow(c, x, y, p.glow[1] * U * (1 + (S.flare || 0) * .9), p.glow[0], .36); continue; }
        const spr = keep(['part', q.id, p.key || p.id, i, v.toFixed(2), p.glow ? '' : mood(q.o)].join('|'), () => { const z = cutout(p.box, v, 1, g => p.draw(g, p.still ? i / (n - 1) : i / n), { rim: p.rim === 0 ? 0 : Math.max(1, v * 1.7) }); return p.glow ? z : dress(z, q.o, v); });
        if (p.glow) T.glow(c, x, y + (p.glow[2] || 0) * U, p.glow[1] * U * (1 + (S.flare || 0) * .9), p.glow[0], .45); put(c, spr, x, y, { flip: (S.flipBy < 0) !== (q.m < 0), r: S.r, sx: S.sx, sy: S.sy, a: S.a });
      }
    }, parts = (c, t) => { for (const q of moving) stir(c, t, q); };
    /* anything else that is drawn once and then moved about */
    const thing = (c, key, b, s, draw, x, y, o = {}) => { const v = s * u, spr = keep('own|' + key + '|' + v.toFixed(2) + mood(o), () => dress(cutout(b, v, 1, draw, { rim: o.rim === 0 ? 0 : Math.max(1, v * (o.rim ?? 1.8)) }), o, v)); put(c, spr, x, y, o); };
    const K = { u, W, H, calm, mem: {}, fixed: false, fig, prop, parts, thing, put, keep }; return K; // mem: what still has to tell live
  };

  /* ---- Air ---- */
  T.grad = (c, x0, y0, x1, y1, cols) => { const g = c.createLinearGradient(x0, y0, x1, y1); cols.forEach((q, i) => Array.isArray(q) ? g.addColorStop(q[0], q[1]) : g.addColorStop(i / (cols.length - 1), q)); return g; };
  T.sky = (c, w, h, ...cols) => { c.fillStyle = T.grad(c, 0, 0, 0, h, cols); c.fillRect(0, 0, w, h); };
  T.glow = (c, x, y, r, col, a = .6, mode = 'screen') => { if (a <= 0 || r <= 0) return; c.save(); c.globalCompositeOperation = mode; halo(c, x, y, r, col, a); c.restore(); };
  /* everything outside the light gets darker */
  T.night = (c, w, h, x, y, r0, r1, col, a, sq = 1) => { c.save(); c.translate(x, y); c.scale(1, sq); const g = c.createRadialGradient(0, 0, r0, 0, 0, r1); g.addColorStop(0, alpha(col, 0)); g.addColorStop(1, alpha(col, a)); c.fillStyle = g; c.fillRect(-x - 5, (-y - 5) / sq, w + 10, (h + 10) / sq); c.restore(); };
  T.stars = (c, r, n, w, h, col = '#c4d2e6') => { for (let i = 0; i < n; i++) { c.globalAlpha = .2 + r() * .6; dot(c, r() * w, r() * r() * h, .5 + r() * .8, col); } c.globalAlpha = 1; };
  /* a sheet of storm cloud. y,h: where it hangs, v: how fast it goes */
  T.sheet = (seed, y, h, v, o = {}) => ({ k: N.storm(o.px || 860, Math.round((o.px || 860) * h / (o.w || 760)), seed, { soft: true, ...o, big: (o.big || 120) * (o.px || 860) / (o.w || 760) }), y, h, w: o.w || 760, v, a: o.o ?? 1, x: seed * 61 });
  T.moon = (c, K, x, y, R, col, a = .5) => { T.glow(c, x, y, R * 3.4, col, a); const s = K.keep('moon' + R + col, () => ({ img: N.moon(Math.max(8, Math.round(R * K.u)), col) })); c.drawImage(s.img, x - R, y - R, R * 2, R * 2); };
  /* shafts of light, none like the other, between two directions */
  T.beams = (c, r, x, y, R, n, col, a, a0 = 0, a1 = TAU) => { c.save(); c.translate(x, y); const g = c.createRadialGradient(0, 0, R * .06, 0, 0, R); g.addColorStop(0, alpha(col, a)); g.addColorStop(1, alpha(col, 0)); c.fillStyle = g; for (let i = 0; i < n; i++) { const q = lerp(a0, a1, (i + r() * .8) / n), d = (a1 - a0) / n * (.12 + r() * .3); c.globalAlpha = .35 + r() * .65; c.beginPath(); c.moveTo(0, 0); c.lineTo(cos(q - d) * R, sin(q - d) * R); c.lineTo(cos(q + d) * R, sin(q + d) * R); c.fill(); } c.restore(); };
  /* lightning, seldom: how bright it is at a moment. every: seconds from one to the next */
  T.flash = (K, t, every = 9, first = 2.6) => { if (K.calm || t < first) return 0; const k = (t - first) % every; return k < .07 ? 1 : k < .15 ? .2 : k < .23 ? .9 : k < .75 ? .9 * (1 - (k - .23) / .52) ** 2 : 0; };
  T.glimmer = (t, ph = 0) => .86 + sin(t * 9 + ph) * .07 + sin(t * 23 + ph * 2.3) * .05 + sin(t * 3.7 + ph) * .04;

  /* ---- Land and rock ---- */
  /* patches in the colours of a ramp, painted dot by dot, twice as wide as high (sq) */
  T.wash = (c, r, x, y, w, h, ramp, o = {}) => {
    const q = o.q || 2, sq = o.sq || 1, W = Math.max(8, Math.ceil(w / q / sq)), H = Math.max(8, Math.ceil(h / q)), s = (o.size || 60) / q, n = B.noise(r, W, H, [[Math.max(3, s), 1], [Math.max(2, s / 3), .55], [Math.max(1.4, s / 8), .3]]), k = canvas(W, H), g = k.getContext('2d'), d = g.createImageData(W, H), C = ramp.map(rgb), m = o.steps || 8, z = C.length - 1;
    for (let i = 0; i < W * H; i++) { const f = Math.floor(clamp((n[i] - .24) / .52, 0, .999) * m + r() * .5) / m * z, a = Math.min(z, Math.floor(f)), b = Math.min(z, a + 1), v = f - a; for (let j = 0; j < 3; j++) d.data[i * 4 + j] = C[a][j] + (C[b][j] - C[a][j]) * v; d.data[i * 4 + 3] = 255; }
    g.putImageData(d, 0, 0); c.save(); if (o.a !== undefined) c.globalAlpha = o.a; if (o.mode) c.globalCompositeOperation = o.mode; c.drawImage(k, x, y, w, h); c.restore(); k.width = k.height = 0;
  };
  const height = (x, y, waves) => { for (const [a, l, p] of waves) y += sin(x / l + p) * a; return y; };
  T.top = height;
  T.crags = (c, r, list, col, foot, o = {}) => { for (const [x, y, w, h, lean] of list) N.crag(c, r, x, y, w, h, col, foot, lean || 0, o); };
  /* The ground from y down. o: lit (the light at its far edge: colour, how strong, how deep), stones, tufts, grass, cracks, bones, edge, deep (how dark it gets towards us), ink, ow */
  T.land = (c, r, w, h, y, waves, col, o = {}) => {
    const rag = o.rag ?? 1.3, top = []; for (let x = -30; x <= w + 30; x += 5) top.push([x, height(x, y, waves) + (r() - .5) * rag * 2]); const d = poly([[-40, h + 40], ...top, [w + 40, h + 40]]), Y = Math.min(...top.map(p => p[1])) - 2, spot = () => { const k = r(); return [r() * w, lerp(y + 7, h + 2, k), k]; };
    c.save(); c.lineJoin = 'round'; if (o.ow !== 0) { c.strokeStyle = o.ink || '#0c0810'; c.lineWidth = o.ow || 4; c.stroke(d); } c.fillStyle = col; c.fill(d); c.clip(d); T.wash(c, r, -20, Y, w + 40, h - Y + 10, [dark(col, .36), dark(col, .17), col, col, light(col, .1)], { size: o.size || 40, sq: 2.6 });
    if (o.lit) { const [q, a, deep = 40] = o.lit; c.fillStyle = T.grad(c, 0, Y, 0, Y + deep, [alpha(q, a), alpha(q, 0)]); c.fillRect(-30, Y, w + 60, deep); }
    for (let i = 0; i < (o.cracks || 0); i++) { const [x, yy, k] = spot(); B.crackAt(c, r, x, yy, 7 + k * 16, dark(col, .6), light(col, .14)); } for (let i = 0; i < (o.stones || 0); i++) { const [x, yy, k] = spot(); B.stone(c, r, x, yy, 1.2 + k * 3.2 + r() * 1.4, blend(col, '#8a857c', .34)); }
    for (let i = 0; i < (o.tufts || 0); i++) { const [x, yy, k] = spot(); B.tuftAt(c, x, yy, .7 + k * 1.3 + r() * .5, alpha(o.grass || dark(col, .46), .95), r); } for (let i = 0; i < (o.bones || 0); i++) { const [x, yy, k] = spot(); B.boneAt(c, x, yy, 3 + k * 5, r() * 3, blend('#cbbd9a', col, .3)); }
    c.fillStyle = T.grad(c, 0, y, 0, h, ['rgba(6,4,12,0)', `rgba(6,4,12,${o.deep ?? .36})`]); c.fillRect(-30, Y, w + 60, h - Y + 20); c.translate(0, 1.7); c.strokeStyle = light(col, o.edge ?? .2); c.lineWidth = 1.8; c.beginPath(); top.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.stroke(); c.restore(); return d;
  };
  T.tufts = (c, r, n, x0, x1, y0, y1, col, s = 1.6) => { for (let i = 0; i < n; i++) B.tuftAt(c, lerp(x0, x1, r()), lerp(y0, y1, r()), s * (.7 + r() * .6), alpha(col, .95), r); };
  /* a road that comes towards us: [x, y, half width] from far to near */
  T.road = (c, r, pts, col, o = {}) => {
    const L = [], R = [], j = () => (r() - .5) * 2; for (let i = 0; i <= 40; i++) { const q = i / 40 * (pts.length - 1), a = Math.min(pts.length - 2, Math.floor(q)), t = q - a, p0 = pts[Math.max(0, a - 1)], p1 = pts[a], p2 = pts[a + 1], p3 = pts[Math.min(pts.length - 1, a + 2)], f = k => .5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t); L.push([f(0) - f(2) + j(), f(1)]); R.push([f(0) + f(2) + j(), f(1)]); }
    const d = poly([...L, ...R.reverse()]), xs = pts.flatMap(p => [p[0] - p[2], p[0] + p[2]]), x0 = Math.min(...xs), y0 = pts[0][1], x1 = Math.max(...xs), y1 = pts[pts.length - 1][1]; c.save(); c.lineJoin = 'round'; c.strokeStyle = o.ink || dark(col, .6); c.lineWidth = 4; c.stroke(d); c.clip(d); T.wash(c, r, x0, y0 - 2, x1 - x0, y1 - y0 + 4, [dark(col, .34), dark(col, .14), col, light(col, .12)], { size: 24, sq: 2.4 }); c.restore(); return d;
  };
  /* A wall of rough blocks. o: d (its outline), row, ow, damp */
  T.wall = (c, r, x, y, w, h, col, o = {}) => {
    const d = o.d || box(x, y, w, h), row = o.row || 26; c.save(); c.lineJoin = 'round'; if (o.ow !== 0) { c.strokeStyle = INK; c.lineWidth = o.ow ?? 5; c.stroke(d); } c.fillStyle = dark(col, .62); c.fill(d); c.clip(d); let j = 0;
    for (let yy = y; yy < y + h; yy += row, j++) { let xx = x - r() * row - (j & 1) * row * .7; while (xx < x + w) {
      const bw = row * (1.05 + r() * 1.25), q = r(), z = q < .15 ? dark(col, .24) : q < .38 ? dark(col, .11) : q < .5 ? light(col, .07) : col, J = k => (r() - .5) * k, a = [xx + 1.3 + J(2), yy + 1.2 + J(1.6)], b = [xx + bw - 1.3 + J(2), yy + 1.2 + J(1.6)], e = [xx + bw - 1.4 + J(2), yy + row - 1.2 + J(1.6)], f = [xx + 1.4 + J(2), yy + row - 1.2 + J(1.6)], chip = r() < .3 ? [[a[0] + row * .2, a[1]], [a[0], a[1] + row * .24]] : [a], th = row * .13;
      c.fillStyle = z; c.fill(poly([...chip, b, e, f])); c.fillStyle = light(z, .15); c.fill(poly([chip[0], b, [b[0] - th, b[1] + th], [chip[0][0] + th * .6, chip[0][1] + th]])); c.fillStyle = dark(z, .27); c.fill(poly([f, e, [e[0] - th, e[1] - th * 1.4], [f[0] + th, f[1] - th * 1.4]])); if (r() < .16) { const m = xx + bw * (.3 + r() * .4); line(c, path([[m, yy + 1], [m + J(6), yy + row * .4], [m + J(9), yy + row * .75]]), dark(z, .5), 1.4, 'butt'); } xx += bw;
    } }
    for (let i = 0; i < (o.damp ?? 7); i++) { const X = x + r() * w, L = h * (.2 + r() * .6), W = 3 + r() * 12; c.fillStyle = T.grad(c, 0, y, 0, y + L, ['rgba(8,6,14,.42)', 'rgba(8,6,14,0)']); c.fillRect(X, y, W, L); } T.wash(c, r, x, y, w, h, ['#77707c', '#aaa4ae', '#d8d2dc', '#ffffff'], { size: 90, mode: 'multiply' }); c.restore();
  };
  /* bare rock: layers, set stones, cracks */
  T.rock = (c, r, x, y, w, h, col, o = {}) => {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); T.wash(c, r, x, y, w, h, [dark(col, .5), dark(col, .27), col, light(col, .09)], { size: 84, sq: 1.6 });
    for (let yy = y + 14; yy < y + h; yy += 26 + r() * 22) { const p = []; let q = yy; for (let X = x - 10; X < x + w + 20; X += 22) { q += (r() - .5) * 10; p.push([X, q]); } const d = path(p); line(c, d, alpha(dark(col, .62), .75), 1.7, 'butt'); c.save(); c.translate(0, 1.9); line(c, d, alpha(light(col, .2), .28), 1, 'butt'); c.restore(); }
    for (let i = 0; i < (o.chunks ?? Math.round(w * h / 9000)); i++) { const X = x + r() * w, Y = y + r() * h, s = 9 + r() * 20, n = 6, a0 = r() * 6, p = Array.from({ length: n }, (_, k) => { const a = a0 + (k + r() * .5) / n * TAU, q = s * (.72 + r() * .4); return [X + cos(a) * q * 1.3, Y + sin(a) * q * .8]; }); c.fillStyle = dark(col, .34); c.fill(poly(p)); c.fillStyle = alpha(light(col, .08), .8); c.fill(poly(p.map(([a, b]) => [X + (a - X) * .74 - s * .12, Y + (b - Y) * .7 - s * .14]))); line(c, poly(p), alpha(dark(col, .7), .8), 1.4); }
    for (let i = 0; i < (o.cracks ?? 9); i++) { let X = x + r() * w, Y = y + r() * h * .8; const p = [[X, Y]]; for (let k = 0; k < 4; k++) { X += (r() - .45) * 20; Y += 6 + r() * 15; p.push([X, Y]); } line(c, path(p), alpha(dark(col, .74), .8), 1.6, 'butt'); } c.restore();
  };
  /* stone teeth from above */
  T.teeth = (c, r, w, y0, len, col, n = 34, ow = 4) => {
    const p = [[-30, -40], [-30, y0]], cut = []; let x = -20; while (x < w + 20) { const tw = n * (.5 + r() * .9), q = len * (.16 + r() * r()), m = x + tw * (.4 + r() * .2); p.push([x + tw * .15, y0 + q * .14 + (r() - .5) * 4], [x + tw * .3, y0 + q * .46], [m, y0 + q], [x + tw * .66, y0 + q * .4], [x + tw * .85, y0 + q * .1]); cut.push([[m, y0 + q], [x + tw * .66, y0 + q * .4], [x + tw * .9, y0 + q * .08], [x + tw * .8, -40], [m - tw * .06, -40], [m - tw * .1, y0 + q * .3]]); x += tw; } p.push([w + 30, y0], [w + 30, -40]);
    const d = poly(p); c.save(); c.lineJoin = 'round'; if (ow) { c.strokeStyle = '#0a070d'; c.lineWidth = ow; c.stroke(d); } c.fillStyle = col; c.fill(d); c.clip(d); c.fillStyle = dark(col, .36); for (const q of cut) c.fill(poly(q)); c.fillStyle = T.grad(c, 0, y0 - 30, 0, y0 + len * .7, [alpha(dark(col, .7), .85), alpha(dark(col, .7), 0)]); c.fillRect(-30, -40, w + 60, y0 + len + 40); c.restore();
  };
  /* the inside of a mountain: a far wall, teeth in two rows, ground below */
  T.cave = (c, r, w, h, o) => { T.rock(c, r, -10, -10, w + 20, h + 20, o.far, { cracks: 12 }); if (o.ceil !== 0) { T.teeth(c, r, w, (o.ceil || 26) + 6, (o.len || 70) * .8, blend(o.near, o.far, .5), 32, 3); T.teeth(c, r, w, (o.ceil || 26) - 10, o.len || 70, o.near, 46, 4); } if (o.ground !== undefined) T.land(c, r, w, h, o.ground, [[4, 60, 1], [2.4, 23, 2]], o.floor, { stones: 26, cracks: 9, bones: o.bones || 0, ...o.on }); };
  /* black thorns in the lower corners, closer than everything else */
  T.thorns = (c, r, w, h, col = '#08050a', k = 1, sides = [1, -1]) => { for (const m of sides) for (const [dx, a, L, q] of [[-8, -.5, 90, 4], [-10, -1, 74, 4.4], [16, -.3, 84, 3.4], [34, -.8, 54, 2.8]]) N.bramble(c, r, m > 0 ? dx * k : w - dx * k, h + 6, m > 0 ? a : PI - a, L * k * (.8 + r() * .4), q * k, col, 2); };

  /* ---- Fire, embers, smoke, fog ---- */
  /* tongues of fire out of one bed; s: 1 is a camp fire */
  T.fire = (c, x, y, s, t, o = {}) => G.wild(c, x, y, 52 * s, round1(t * (o.speed || .95) + (o.ph || 0)), o.cols || G.FIRE, o.lean || 0, { n: o.n || 7, wide: o.wide ?? 1, thin: o.thin ?? .62 });
  /* A fire as high as a house: a body, tongues that are born, stretch and tear off, all in five colours. w: half its width */
  T.blaze = (c, x, y, w, h, t, o = {}) => {
    const n = o.n || 24, tongue = (X, Y, q, H, b, e) => { c.moveTo(X, Y + q * 1.5); c.quadraticCurveTo(X - q, Y + q, X - q, Y); c.bezierCurveTo(X - q * 1.1 + b, Y - H * .34, X - q * .2 + b, Y - H * .6, X + e, Y - H); c.bezierCurveTo(X + q * .55 + b, Y - H * .56, X + q * 1.1 + b, Y - H * .3, X + q, Y); c.quadraticCurveTo(X + q, Y + q, X, Y + q * 1.5); };
    (o.cols || ['#5e160b', '#b5300f', '#f2701a', '#ffb53e', '#fff0b8']).forEach((col, j) => {
      const s = [1.05, 1, .76, .5, .24][j], f = [1.12, 1, .74, .46, .22][j]; c.fillStyle = col; c.beginPath(); const L = [], R = []; for (let i = 0; i <= 12; i++) { const v = i / 12, q = w * f * (1 - v ** 1.5) * (1 + v * .3), k = (m, z) => sin(v * 8 - t * 7 + m * 1.7) * w * .07 * v * z; L.push([x - q + k(1, 1), y - v * h * s * .62]); R.push([x + q + k(-1, 1), y - v * h * s * .62]); } [...L, ...R.reverse()].forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.fill(); c.beginPath(); c.ellipse(x, y, w * f * 1.02, w * f * .2, 0, 0, TAU); c.fill(); c.beginPath();
      for (let i = 0; i < n; i++) { const p = round1(t * (o.speed || .62) * (.8 + chance(i) * .5) + chance(i, 1)), u = ((i + .5) / n * 2 - 1) * .96, v = p * .5 * (1 - u * u * .5), H = h * s * (.3 + chance(i, 2) * .34) * sin(Math.min(1, p * 1.25) * PI) ** .7 * (1 - u * u * .24); if (H < 3) continue; const q = w * f * (.13 + chance(i, 3) * .1), X = x + u * (w * f * (1 - v ** 1.4) - q * 1.1), Y = y - v * h * s; tongue(X, Y, q, H, sin(t * 5 + i * 2.1) * w * .05, sin(t * 3.4 + i * 1.3) * w * .13 + u * w * (.2 - v * .9)); } c.fill();
    });
    for (let i = 0; i < 7; i++) { const p = round1(t * .7 + i / 7), X = x + (chance(i, 5) - .5) * w * (1 - p * .3) + sin(t * 4 + i) * 5, q = w * .06 * (1 - p); if (q < .8) continue; c.fillStyle = p < .45 ? '#ff9a30' : '#b5300f'; c.beginPath(); tongue(X, y - h * (.62 + p * .5), q, q * 7, 0, sin(t * 5 + i) * q); c.fill(); }
  };
  /* embers that go up and die: short streaks, never dots */
  T.sparks = (c, t, n, x, y, w, h, o = {}) => {
    const cols = o.cols || ['#ffdc9a', '#ff9a3c', '#dd5518'], P = (i, a, b, k) => [x + (b - .5) * w * (.45 + k * .75) + sin(k * 8 + i * 2.1 + t * .6) * w * .05 * k + (o.dx || 0) * k * k, y - h * k ** .86]; c.save();
    for (let i = 0; i < n; i++) { const a = chance(i), b = chance(i, 1), k = round1(t * (o.speed || .28) * (.7 + b * .6) + a), [x1, y1] = P(i, a, b, k), [x0, y0] = P(i, a, b, Math.max(0, k - .034)); const z = (o.r || 1.5) * (1.1 - k * .7), dx = x1 - x0, dy = y1 - y0 - .4, L = Math.hypot(dx, dy) || 1, nx = -dy / L * z, ny = dx / L * z; c.globalAlpha = sin(k * PI) ** .6 * (o.a || 1); c.fillStyle = cols[k < .3 ? 0 : k < .7 ? 1 : 2] || cols[i % cols.length]; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 - dx * .3 + nx, y1 - dy * .3 + ny); c.lineTo(x1, y1 - .6); c.lineTo(x1 - dx * .3 - nx, y1 - dy * .3 - ny); c.fill(); } c.restore();
  };
  const soft = (K, col) => K.keep('puff' + col, () => ({ img: N.puff(col, 5) }));
  /* a column of smoke. o: col, H how high, wind, s, a, n */
  T.smoke = (c, K, x, y, t, o = {}) => N.column(c, soft(K, o.col && o.col[0] === '#' ? o.col : '#2c2630').img, x, y, t, { H: 120, wind: 40, s: .6, a: .5, n: 9, sp: .07, ...o });
  T.puffs = (c, K, t, n, x, y, w, h, col, s = 14, a = .5, dx = 14, sp = .2) => { const q = soft(K, col).img; for (let i = 0; i < n; i++) { const k = round1(t * sp + i / n), z = s * (.55 + k * .9); c.globalAlpha = a * sin(k * PI); c.drawImage(q, x + (((i * .618) % 1) - .5) * w + dx * k - z, y - h * k - z, z * 2, z * 2); } c.globalAlpha = 1; };
  T.dust = (c, K, t, n, x0, x1, y, col, s = 12, a = .5) => { const q = soft(K, col).img; for (let i = 0; i < n; i++) { const e = t * .7 + i * .37, k = e % 1, z = s * (.5 + k * 1.2), x = lerp(x0, x1, (i * .618 + Math.floor(e) * .31) % 1); c.globalAlpha = a * (1 - k) * Math.min(1, k * 8); c.drawImage(q, x - z, y - k * 15 - i % 3 * 3 - z * .7, z * 2, z * 1.4); } c.globalAlpha = 1; };
  T.steam = (c, K, x, y, s, t, a = .5) => T.puffs(c, K, t, 6, x, y, 16 * s, 46 * s, '#cfc8c4', 8.5 * s, a, 7 * s, .34);
  /* banks of fog that pass at a height */
  /* a picture that goes on for ever to both sides. As a pattern it has no seam, and seams show in anything you can look through */
  T.band = (c, own, k, x, y, W, h, w) => { c.save(); c.translate(x, y); c.scale(W / k.width, h / k.height); c.fillStyle = own.band || (own.band = c.createPattern(k, 'repeat-x')); c.fillRect((-20 - x) * k.width / W, 0, (w + 40) * k.width / W, k.height); c.restore(); };
  T.fog = (c, K, t, y, h, col, a = .5, v = 9, seed = 8) => { const s = K.keep('fog' + col + seed, () => ({ img: N.storm(380, 90, seed, { top: col, mid: col, low: light(col, .18), full: .6, big: 80 }) })), W = h * 4.2, x = ((t * v + seed * 37) % W + W) % W; c.save(); c.globalAlpha = a; T.band(c, s, s.img, x, y, W, h, K.W); c.restore(); };
  /* flakes of ash, tumbling down */
  T.ash = (c, t, n, w, h, o = {}) => { const cols = o.cols || ['#8a7f82', '#5d545a', '#3a3339']; for (let i = 0; i < n; i++) { const a = chance(i), b = chance(i, 1), k = round1(t * (o.speed || .07) * (.6 + b * .8) + a), x = ((((b * 1.7 + a) * w + sin(t * .9 + i) * 12 + t * (o.wind ?? 9) * (.5 + b)) % (w + 20)) + w + 20) % (w + 20) - 10, y = (o.y || 0) - 8 + k * (h + 16), s = (o.s || .8) * (.8 + b * 1.3), q = t * (.9 + b) + i * 2; c.save(); c.translate(x, y); c.rotate(q); c.scale(s, s * (.25 + .75 * Math.abs(sin(q * 1.3)))); c.globalAlpha = (o.a || .85) * Math.min(1, k * 9, (1 - k) * 7); c.fillStyle = cols[i % cols.length]; c.beginPath(); c.moveTo(-1.6, -.4); c.lineTo(-.3, -1.4); c.lineTo(1.5, -.7); c.lineTo(1.2, .9); c.lineTo(-.7, 1.2); c.fill(); c.restore(); } c.globalAlpha = 1; };

  /* ---- What lives in the dark ---- */
  T.shade = (c, x, y, w, a = .4, h = w * .24) => { c.fillStyle = `rgba(6,4,12,${Math.min(.75, a * 1.35)})`; c.beginPath(); c.ellipse(x, y, w, h, 0, 0, TAU); c.fill(); };
  /* a crow on the wing */
  T.crow = (c, x, y, s, t, col = '#0b0810', flip = false) => { const wing = (f, q) => { c.fillStyle = q; c.beginPath(); c.moveTo(4, -2); c.lineTo(1, -4 - 11 * f); c.lineTo(-5, -6 - 15 * f); c.lineTo(-5, -4 - 9 * f); c.lineTo(-10, -4 - 10 * f); c.lineTo(-7, -2.6 - 4 * f); c.lineTo(-6, -1); c.fill(); }; c.save(); c.translate(x, y); c.scale(flip ? -s : s, s); wing(sin(t * 8 - .5), light(col, .1)); c.fillStyle = col; c.beginPath(); c.moveTo(11.4, -1.4); c.lineTo(7, -3.6); c.lineTo(3.4, -3.4); c.lineTo(-6, -1.8); c.lineTo(-13, -2.4); c.lineTo(-12, 1.4); c.lineTo(-3, 2.2); c.lineTo(5, .8); c.fill(); wing(sin(t * 8), col); c.restore(); };
  T.crows = (c, t, n, x, y, w, h, s, col) => { for (let i = 0; i < n; i++) { const a = t * (.34 + i % 3 * .05) + i * 1.9, d = cos(a); T.crow(c, x + sin(a) * w * (.6 + i % 4 * .13), y + cos(a) * h + sin(t * .7 + i) * 4, s * (.82 + i % 3 * .16 + d * .1), t * (.8 + i % 3 * .12) + i * .7, col, d < 0); } };
  /* eyes that open, look and close again: [x, y, size, when] */
  T.eyes = (c, t, list, col = '#ffc23c', a = 1) => { for (const [x, y, k, ph = 0] of list) { const o = clamp(sin(t * .62 + ph * 6.3) * 3 + 1.9, 0, 1) * (round1(t * .27 + ph) > .955 ? 0 : 1) * a; if (o <= 0) continue; T.glow(c, x, y, 11 * k, col, .5 * o); c.save(); c.globalAlpha = o; c.translate(x + sin(t * .9 + ph * 9) * k * .8, y); N.slits(c, 0, 0, k, light(col, .3)); c.restore(); } };

  /* ================= The Harvest ================= */
  /* what the light of a fire does to somebody: m: the side it comes from, a: how strong, q: how deep the rest lies in the dark */
  const byFire = (m, a = .5, q = .26, col = '#ffb45a') => ({ mul: ['#2c2944', q * 1.9], lit: [m, col, a], edge: [m * 1.5, -.8, light(col, .22), .95] });
  /* ripe corn in rows, or what the scythe has left of it */
  const corn = (c, r, pts, col, cut) => {
    const d = poly(pts), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), x1 = Math.max(...xs), y1 = Math.max(...ys); c.save(); c.lineJoin = 'round'; c.strokeStyle = '#1e120c'; c.lineWidth = 4; c.stroke(d); c.clip(d); T.wash(c, r, x0, y0, x1 - x0, y1 - y0, [dark(col, .5), dark(col, .34), dark(col, .2)], { size: 30, sq: 2 });
    for (let y = y0; y < y1 + 14; y += 6 + (y - y0) * .06) for (let x = x0 + r() * 5; x < x1; x += 4.4 + (y - y0) * .02) { const q = (cut ? .45 : 1) + (y - y0) / 80, s = r(), m = (r() - .3) * 4; c.fillStyle = s < .45 ? dark(col, .3) : s < .84 ? col : light(col, .34); c.beginPath(); c.moveTo(x - .8 * q, y + 7 * q); c.lineTo(x + m * .4 - .5, y - 2 * q); if (!cut) { c.lineTo(x + m - 1.3 * q, y - 5 * q); c.lineTo(x + m * 1.3, y - 9 * q); c.lineTo(x + m + 1.2 * q, y - 4.6 * q); } else c.lineTo(x + m, y - 5 * q); c.lineTo(x + .8 * q, y + 7 * q); c.fill(); } c.restore();
  };
  X.fields = {
    pan: [1, .5],
    sky(c, w, h, r) { T.sky(c, w, h, [0, '#241a2c'], [.2, '#4e2a38'], [.4, '#9c4a2e'], [.58, '#e6903a'], [.72, '#ffd284'], [1, '#ffe2a6']); T.beams(c, r, 372, 146, 460, 17, '#ffd890', .34, -PI, 0); T.glow(c, 372, 146, 230, '#ffb04a', .85); fill(c, oval(372, 146, 47, 47), '#fff0bc', true); },
    clouds: () => [T.sheet(5, -10, 124, 5, { top: '#221826', mid: '#5e3032', low: '#f0923e', full: .54, big: 118, w: 720 }), T.sheet(12, 66, 50, 9, { top: '#5a3032', mid: '#a4562f', low: '#ffdc94', full: .36, big: 60, w: 520, o: .85 })],
    still(c, w, h, r, K) {
      T.crags(c, r, [[24, 170, 170, 92, .1], [140, 170, 140, 56, -.12], [250, 170, 130, 44, .1], [480, 170, 170, 78, -.1], [560, 170, 140, 58, .1]], '#4a2f38', '#e08a44'); for (let i = 0; i < 34; i++) K.prop(c, 'pine', 6 + i * 17 + r() * 8, 172 + r() * 5, .2 + r() * .08, { seed: i, flat: i % 2 ? '#2a1920' : '#341f22' });
      T.land(c, r, w, h, 174, [[6, 90, 1], [3, 37, .3]], '#6a4d2a', { lit: ['#ffb45a', .6, 30], tufts: 60, stones: 8 }); const back = { mul: ['#3a2434', .72], edge: [0, -1.9, '#ffdc9a', .95] };
      K.prop(c, 'cottage', 268, 194, .38, { seed: 2, ...back }); K.prop(c, 'windmill', 196, 196, .5, { seed: 6, ...back }); K.prop(c, 'keep', 372, 193, .74, { seed: 4, ...back }); K.prop(c, 'cottage', 510, 196, .44, { seed: 5, flip: true, ...back });
      T.road(c, r, [[372, 192, 5], [360, 204, 8], [322, 220, 13], [338, 242, 21], [396, 270, 34]], '#a8824e'); corn(c, r, [[-10, 206], [96, 199], [236, 207], [290, 226], [302, 270], [-10, 270]], '#c28a34'); corn(c, r, [[414, 214], [470, 207], [572, 209], [572, 270], [474, 270]], '#b98230', true);
      K.prop(c, 'hay', 524, 234, .5, { seed: 3, mul: ['#3a2434', .6], lit: [-1, '#ffc46a', .6] }); K.prop(c, 'scarecrow', 460, 242, .96, { seed: 2, mul: ['#3a2434', .66], lit: [-1, '#ffb45a', .6], edge: [-1.5, -.9, '#ffe0a0', .95] });
    },
    live(c, t, w, h, K) {
      T.crows(c, t, 6, 330, 66, 170, 24, .8, '#140c12'); T.smoke(c, K, 252, 160, t, { col: '#4a3034', s: .2, H: 60, wind: 26, a: .5 }); T.glow(c, 372, 190, 110, '#ffb04a', .14 + sin(t * 2) * .03);
      // nobody looks up to the hills
      T.eyes(c, t, [[20, 128, .62, .1], [44, 144, .55, .42], [6, 152, .6, .75], [74, 138, .5, .22], [126, 150, .55, .9], [152, 144, .5, .56], [98, 158, .5, .3], [196, 158, .46, .68]], '#ffb02c', clamp((t - 1.8) / 1.6, 0, 1));
      const sun = { mul: ['#3a2434', .6], lit: [1, '#ffb45a', .6], edge: [1.5, -.9, '#ffe6ac', .95] }, d = t * 10 % 170; T.shade(c, 106, 251, 32, .3); K.fig(c, 'heroArt', 'barley', 106, 252, 1.2, { t, ...sun }); T.dust(c, K, t, 5, 196 + d, 226 + d, 258, '#c89a5c', 8, .34); T.shade(c, 224 + d, 257, 28, .3); K.fig(c, 'heroArt', 'pip', 224 + d, 258, .92, { t, anim: 'walk', speed: .8, ...sun });
    },
    front(c, w, h, r) { for (let i = 0; i < 96; i++) { const x = i * 5.8 + r() * 6, e = Math.abs(x - w * .46) / (w * .5), q = 8 + e * e * 44 + r() * 12, m = (r() - .4) * 9; c.fillStyle = r() < .7 ? '#0f080a' : '#1c0f0c'; c.beginPath(); c.moveTo(x - 1.5, h + 8); c.lineTo(x + m * .5 - .7, h - q * .6); c.lineTo(x + m - 2.4, h - q * .82); c.lineTo(x + m * 1.2, h - q - 5); c.lineTo(x + m + 2.4, h - q * .8); c.lineTo(x + 1.5, h + 8); c.fill(); } }
  };
  /* a roof of old shingles, its lower edge at y */
  const shingles = (c, r, x0, x1, y, rows, col) => { for (let j = rows - 1; j >= 0; j--) { const yy = y - j * 14; for (let x = x0 - (j & 1) * 10; x < x1; x += 19 + r() * 4) { const q = r(), z = q < .3 ? dark(col, .2) : q < .5 ? light(col, .1) : col, d = 4 + r() * 5; piece(c, `M${x} ${yy - 17} L${x + 20} ${yy - 17} L${x + 19.4} ${yy + d - 4} L${x + 13} ${yy + d} L${x + 7} ${yy + d - 3} L${x + .6} ${yy + d - 1} Z`, z, { ow: 2.2, dx: 1.4, dy: 2.4, w: 1 }); } } };
  X.bush = {
    pan: [-1, .3],
    sky(c, w, h, r) { T.sky(c, w, h, [0, '#17111f'], [.3, '#3a1c2c'], [.56, '#863626'], [.76, '#d8742c'], [1, '#ffb45a']); T.glow(c, 120, 190, 200, '#ff9a3c', .5); },
    clouds: () => [T.sheet(21, -8, 130, 6, { top: '#130e18', mid: '#401f28', low: '#c4501f', full: .56, big: 100, w: 620 })],
    still(c, w, h, r, K) {
      for (let i = 0; i < 11; i++) K.prop(c, i % 3 ? 'pine' : 'dead', 8 + i * 28 + r() * 8, 194 + r() * 8, .56 + r() * .34, { seed: i + 3, flat: i % 2 ? '#2c1620' : '#3a1c22' }); T.land(c, r, w, h, 190, [[4, 70, 1]], '#3c3a24', { lit: ['#ff9a3c', .34, 22], tufts: 70, stones: 10 }); K.prop(c, 'crowtree', 34, 222, 1.3, { seed: 5, mul: ['#241a34', .8], lit: [1, '#ff9a3c', .5], edge: [1.2, -.6, '#ff9a4a', .7] });
      // the house with the window: the pie stands on the sill to cool
      const W = 282; T.wall(c, r, W, 26, 180, 250, '#75665a', { row: 21, damp: 9 }); T.glow(c, W + 88, 126, 130, '#ffa63e', .55); slab(c, W - 6, 12, 20, 250, '#4a3324', 1, { dx: 4, dy: 0 }); for (const y of [44, 196]) slab(c, W - 2, y, 170, 14, '#4a3324', 1, { dx: 0, dy: 4, ow: 4 }); at(c, W + 26, 262, .42, g => slab(g, -7, -76, 14, 78, '#4a3324', 1, { ow: 4, dx: 3, dy: 0 })); shingles(c, r, W - 34, W + 176, 40, 5, '#5a3430');
      slab(c, W + 38, 72, 100, 96, '#3c2a1e', 2, { dx: 4, dy: 3 }); piece(c, box(W + 47, 81, 82, 80, 1), '#ffc256', { ow: 3, s: 0, l: 0, raw: true }); fill(c, box(W + 47, 130, 82, 31, 0), '#f59a34', true); T.glow(c, W + 88, 116, 60, '#fff0b0', .9); for (const [x, y, a, b] of [[W + 85, 80, 6, 82], [W + 46, 108, 84, 6]]) slab(c, x, y, a, b, '#3c2a1e', 1, { ow: 2.6, dx: 1, dy: 1 }); slab(c, W + 26, 163, 124, 15, '#6a4a30', 1, { dx: 4, dy: 4 });
      for (const s of [-1, 1]) at(c, W + 88 + s * 74, 120, s * .03, g => { slab(g, -15, -50, 30, 100, '#33424c', 1, { dx: 4, dy: 3 }); for (const x of [-5, 5]) line(g, `M${x} -48 L${x} 48`, '#18222a', 1.8, 'butt'); for (const y of [-34, 34]) { slab(g, -15, y - 4, 26, 7, '#565d64', 1, { ow: 2.4, dx: 0, dy: 1.6 }); dot(g, -9, y - .6, 1.4, '#20262c'); } });
    },
    live(c, t, w, h, K) {
      T.glow(c, 370, 126, 150, '#ffac44', .22 * T.glimmer(t)); K.thing(c, 'pie', { x: -36, y: -26, w: 72, h: 46 }, 1.04, g => LS.folkKit.pie(g), 370, 148); T.steam(c, K, 370, 130, 1.3, t, .6);
      const up = q => Math.max(0, sin(t * 1.05 + q)) ** .7, by = byFire(1, .6, .4, '#ffab48'), H = [[80, 258, 1.32, 0, .2], [156, 262, 1.14, 2.2, .4], [236, 262, 1.5, 4, .6]].map(([x, y, s, q, ph], i) => { const u = up(q); K.fig(c, i === 1 ? 'folk' : 'foeArt', i === 1 ? 'nibplain' : 'goblin', x, y + 26 - u * 30 * s * .8, s, { t, ph, talk: i === 2 ? 99 : 0, ...by }); return u; });
      // the bushes give them away
      const leaf = { mul: ['#1c1a30', .84], lit: [1, '#ffab48', .55] }; [['bush_dark', 30, 268, 1.5, 2, 0], ['bush', 104, 270, 1.4, 4, 0], ['bush_dark', 178, 270, 1.4, 7, 1], ['bush', 250, 272, 1.36, 5, 2]].forEach(([id, x, y, s, seed, i]) => K.prop(c, id, x, y, s, { seed, ...leaf, sk: sin(t * 13 + i) * .05 * Math.max(0, cos(t * 1.05 + [0, 2.2, 4][i])) * (H[i] < .98 ? 1 : 0) + sin(t * 1.4 + x) * .02 }));
      for (let i = 0; i < 4; i++) { const a = t * (2.2 + i * .4) + i * 2, x = 366 + sin(a) * (34 + i * 9), y = 104 + cos(a * 1.3) * 26; c.fillStyle = '#1a0f12'; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 4, y - 3 - sin(t * 40 + i) * 2); c.lineTo(x - 1, y + 1.6); c.lineTo(x + 3.6, y - 2.6 - sin(t * 40 + i) * 2); c.fill(); }
    },
    front(c, w, h, r) { T.thorns(c, r, w, h, '#0a060b', 1, [1]); T.tufts(c, r, 40, 0, w, 242, 256, '#0e090d', 2.6); }
  };
  const HOUSEHOLD = ['chair', 'hen', 'bundle', 'clock', 'wash', 'chair', 'bundle', 'kid', 'hen', 'clock'];
  /* Goblins without end; rows from the back to the front: [y, size, speed, how many, how dark]. o.who: names, or name:set. o.torch: every how many carries a light */
  const stream = (c, t, K, w, rows, o = {}) => { for (const [y, s, v, n, dim] of rows) { const span = w + 170 * s; for (let i = 0; i < n; i++) {
    const who = o.who || HOUSEHOLD, [id, set = 'folk'] = who[(i * 3 + Math.round(y)) % who.length].split(':'), k = ((i + ((i * 37) % 10) / 22) / n * span + t * v) % span, x = o.back ? w + 85 * s - k : k - 85 * s, yy = y + ((i * 53) % 7) - 3, m = o.back ? -1 : 1; T.shade(c, x, yy, 22 * s, .3); K.fig(c, set, id, x, yy, s, { t, anim: 'walk', speed: o.speed || 1.7, ph: i * .27, n: 24, flip: o.back, mul: dim && [o.air || '#3a2430', dim], lit: o.lit, edge: o.edge });
    if (o.torch && (i + Math.round(y)) % o.torch === 0) { const X = x + 17 * s * m, Y = yy - 62 * s + sin(t * 11 + i) * 1.6 * s; c.fillStyle = INK; c.fillRect(X - 1.8 * s, Y, 3.6 * s, 44 * s); c.fillStyle = '#4a3324'; c.fillRect(X - .8 * s, Y, 1.6 * s, 44 * s); T.glow(c, X, Y - 8 * s, 64 * s, '#ff8a34', .5 * T.glimmer(t, i)); T.fire(c, X, Y + 1, .42 * s, t, { ph: i * .3, lean: -9 * s * m, n: 5 }); }
  } } };
  /* the ground shakes with every step */
  const march = (t, a = .3) => a * Math.max(0, sin(t * 10.7)) ** 8;
  X.exodus = {
    sound: 'rumble', shake: t => march(t, .34), pan: [1, .6],
    sky(c, w, h) { T.sky(c, w, h, [0, '#120b15'], [.24, '#35151d'], [.44, '#86281a'], [.58, '#e0622a'], [.68, '#ffb04e'], [1, '#ffb04e']); T.glow(c, 90, 150, 230, '#ff6a24', .7); },
    clouds: () => [T.sheet(31, -14, 132, 14, { top: '#0f0a12', mid: '#3a1720', low: '#c43e18', full: .64, big: 120, w: 720 }), T.sheet(8, 64, 62, 24, { top: '#2a1218', mid: '#6a2620', low: '#ff9038', full: .4, big: 64, w: 540, o: .9 })],
    still(c, w, h, r, K) {
      T.crags(c, r, [[36, 164, 180, 128, .1], [150, 164, 150, 84, -.14], [262, 164, 160, 62, .12], [372, 164, 150, 92, -.1], [476, 164, 180, 76, .12]], '#33181f', '#ff7a34'); T.land(c, r, w, h, 156, [[7, 70, 1]], '#40231e', { lit: ['#ff8a3a', .5, 22], ow: 3 }); K.mem.far = N.horde(c, r, -10, w + 10, 164, .8, '#140910', { torch: .14, eyes: .34, big: .07, up: x => height(x, 0, [[7, 70, 1]]) });
      T.land(c, r, w, h, 170, [[4, 90, 2]], '#6e4a30', { lit: ['#ff8a3a', .5, 34], tufts: 44, stones: 30, cracks: 12, bones: 5 }); const far = { mul: ['#3a1c26', .85], edge: [0, -1.2, '#ff9a4a', .7] }; K.prop(c, 'burnt', 458, 186, .8, { seed: 3, ...far }); K.prop(c, 'gibbet', 26, 190, .74, { seed: 2, ...far });
    },
    live(c, t, w, h, K) {
      const F = K.mem.far; for (const [x, y, k] of F.fires) { T.glow(c, x, y - 3, 20 * k, '#ff8a34', .7 * T.glimmer(t, x)); T.fire(c, x, y, .15 * k, t, { ph: x * .13, n: 3, lean: -2 }); } c.globalAlpha = .9; for (const [x, y, k, p] of F.eyes) if ((t * .3 + p) % 1 < .94) N.slits(c, x, y, .4 * k, '#ffc23c'); c.globalAlpha = 1;
      const o = { lit: [-1, '#ff8a3a', .55], edge: [-1.5, -.9, '#ffb066', .95], torch: 3, who: ['goblin:foeArt', 'bundle', 'chair', 'goblin:foeArt', 'hen', 'clock', 'orc:foeArt', 'bundle', 'wash', 'goblin:foeArt'] }; T.dust(c, K, t, 14, 0, w, 204, '#8a5638', 16, .4); stream(c, t, K, w, [[190, .64, 40, 8, .8], [218, .94, 56, 6, .7]], o); T.dust(c, K, t + 2, 10, 0, w, 236, '#9a6440', 20, .4); stream(c, t, K, w, [[254, 1.34, 76, 5, .56]], o); T.dust(c, K, t + 3, 12, 0, w, 262, '#a8704a', 24, .5); T.sparks(c, t, 22, w * .4, 250, w * 1.2, 250, { dx: 90, speed: .2 }); T.ash(c, t, 26, w, h, { wind: 34 });
      // and those who pass right in front of us
      for (let i = 0; i < 3; i++) { const x = (t * 130 + i * 330) % 1000 - 180; K.fig(c, i % 2 ? 'folk' : 'foeArt', i % 2 ? 'bundle' : 'goblin', x, h + 112, 1.86, { t, anim: 'walk', speed: 1.7, ph: i * .3, n: 24, flat: '#0a0509', res: .5 }); }
    }
  };
  /* The front rank of those who have come: blades and ears along the lower edge, black against the light */
  const rank = (c, r, w, h, n, col = '#070409') => {
    c.fillStyle = col; const shape = p => c.fill(poly(p));
    for (let i = 0; i < n; i++) {
      const x = (i + .2 + r() * .6) / n * w, L = 20 + r() * 44, k = 1 + r() * .45, X = x + (r() - .5) * 18, Y = h - L, q = r(); shape([[x - 2 * k, h + 8], [X - 1.3 * k, Y], [X + 1.3 * k, Y], [x + 2 * k, h + 8]]);
      if (q < .5) shape([[X - 4.4 * k, Y + 3], [X, Y - 17 * k], [X + 4.4 * k, Y + 3], [X, Y - 1]]); else if (q < .76) shape([[X - 1.6 * k, Y + 14 * k], [X - 1.6 * k, Y - 9 * k], [X + 7 * k, Y - 13 * k], [X + 12 * k, Y - 5 * k], [X + 11 * k, Y + 5 * k], [X + 6 * k, Y + 10 * k]]); else for (const m of [-1, 0, 1]) shape([[X + m * 5 * k - 1.5 * k, Y + 4], [X + m * 6 * k, Y - (m ? 11 : 15) * k], [X + m * 5 * k + 1.5 * k, Y + 4], [X, Y + 7 * k]]);
      if (i % 3 === 1) { const e = 1 + r() * .5, a = x + 14; shape([[a - 17 * e, h + 8], [a - 13 * e, h - 7 * e], [a - 33 * e, h - 17 * e], [a - 12 * e, h - 15 * e], [a - 5 * e, h - 21 * e], [a + 5 * e, h - 21 * e], [a + 12 * e, h - 15 * e], [a + 33 * e, h - 17 * e], [a + 13 * e, h - 7 * e], [a + 17 * e, h + 8]]); }
    }
  };
  X.stand = {
    sound: 'flag', pan: [-1, .4], shake: t => march(t, .14),
    sky(c, w, h) { T.sky(c, w, h, [0, '#0a0b16'], [.2, '#191628'], [.36, '#43222c'], [.5, '#8a3a24'], [1, '#c0592a']); },
    clouds: () => [T.sheet(17, -10, 96, 11, { top: '#0b0a14', mid: '#231a28', low: '#8a3a20', full: .6, big: 90, w: 600 })],
    still(c, w, h, r, K) {
      T.crags(c, r, [[70, 96, 170, 70, .1], [430, 96, 160, 60, -.1]], '#201621', '#a8431f'); for (let x = -14; x < w + 10; x += 45) { const k = r() < .3 ? .5 : 1; T.wall(c, r, x, 74 - 34 * k, 30, 40, '#5e646e', { row: 17, damp: 1 }); } T.wall(c, r, -10, 68, w + 20, 180, '#5e646e', { row: 25, damp: 14 }); K.prop(c, 'gate:house', 318, 232, 1.34, { mul: ['#5a5870', .6] });
      for (const x of [172, 462]) { slab(c, x - 3, 104, 6, 34, '#4a3626', 1, { ow: 3 }); slab(c, x - 8, 98, 16, 8, '#3f454c', 1, { ow: 3, dx: 0, dy: 2 }); T.glow(c, x, 88, 96, '#ff9a3c', .62); } for (const [x, y, a] of [[24, 120, .3], [112, 98, -.2], [140, 170, .1], [426, 150, -.3]]) at(c, x, y, a, g => { line(g, 'M0 0 L-26 -8', INK, 5, 'butt'); line(g, 'M0 0 L-26 -8', '#7a6048', 2, 'butt'); });
      T.land(c, r, w, h, 222, [[2, 60, 1]], '#6a5440', { stones: 24, tufts: 16, bones: 4, lit: ['#ff9a3c', .2, 20] }); c.fillStyle = T.grad(c, 0, 40, 0, h, ['rgba(10,8,22,.5)', 'rgba(10,8,22,.04)']); c.fillRect(0, 34, w, h);
    },
    live(c, t, w, h, K) {
      // the shadows of those who stand before the wall
      c.save(); c.beginPath(); c.rect(0, 70, w, 156); c.clip(); for (let i = 0; i < 5; i++) K.fig(c, i % 3 ? 'foeArt' : 'folk', i % 3 ? 'goblin' : 'bundle', 14 + i * 108 + sin(t * .6 + i) * 10, 268 + (i % 2) * 14, 2.1 + (i % 2) * .4, { t, ph: i * .23, speed: .5, flat: '#07050d', a: .36, flip: i % 2 > 0, res: .3 }); c.restore();
      for (const x of [172, 462]) { T.glow(c, x, 86, 120, '#ff9a3c', .3 * T.glimmer(t, x)); T.fire(c, x, 101, .66, t, { ph: x * .01, lean: 8 }); T.sparks(c, t, 7, x, 90, 26, 80, { dx: 50 }); }
      for (const [id, x, y, s, ph, m] of [['wren', 62, 246, 1.46, .3, 1], ['barley', 350, 246, 1.44, .6, -1], ['maren', 200, 250, 1.62, 0, -1]]) { T.shade(c, x, y - 1, 40, .36); K.fig(c, 'heroArt', id, x, y, s, { t, ph, ...byFire(m, .46, .2), talk: id === 'maren' ? 3.2 : 0 }); } T.sparks(c, t, 14, w * .3, 250, w, 230, { dx: 120, speed: .2 }); T.ash(c, t, 16, w, h, { wind: 40 });
    },
    front(c, w, h, r) { rank(c, r, w, h, 15); }
  };

  /* ================= The Last Barrel ================= */
  const byMoon = (m, a = .5, q = .66) => ({ mul: ['#343c60', q], lit: [m, '#9fb8dc', a], edge: [m * 1.4, -1, '#cadcf2', .9] });
  /* what is left of a wall; side: where it still stands high */
  const ruins = (c, r, x, y, w, h, side, col = '#5c626e') => { const p = [[0, 0], [.16, .02], [.2, .1], [.3, .08], [.36, .2], [.5, .24], [.54, .36], [.66, .34], [.74, .5], [.86, .54], [.92, .7], [1, .74]].map(([a, b]) => [side < 0 ? x + a * w : x + w - a * w, y + b * h + (r() - .5) * 6]); T.wall(c, r, x, y, w, h, col, { d: poly([...p, [side < 0 ? x + w : x, y + h], [side < 0 ? x : x + w, y + h]]), row: 23, damp: 5 }); };
  /* an arrow that hit something. a: which way it leans */
  const shaft = (c, x, y, a, L = 44, col = '#7a2a22') => at(c, x, y, a, g => { line(g, `M0 0 L0 ${-L}`, INK, 5, 'butt'); line(g, `M0 0 L0 ${-L}`, '#7d6448', 2.2, 'butt'); for (const m of [-1, 1]) piece(g, `M${m} ${-L + 9} L${m * 6.4} ${-L + 3} L${m * 6} ${-L - 4} L${m * 4.6} ${-L - 3} L${m * 4.4} ${-L - 8} L${m} ${-L - 2} Z`, m > 0 ? dark(col, .2) : col, { ow: 2.2, s: 0, l: 0 }); });
  /* A barrel somebody is sitting in, and wolves have been at it. Drawn from the ground up: the mouth is at -100. */
  const tun = c => {
    piece(c, 'M-34 -100 C-46 -70 -46 -28 -34 0 C-12 9 12 9 34 0 C46 -28 46 -70 34 -100 C12 -92 -12 -92 -34 -100 Z', '#7a5636', { ow: 5.4, dx: 10, dy: 4, s: .38, in: g => { for (const [x, q] of [[-27, .5], [-13, .3], [2, .46], [17, .34], [30, .5]]) line(g, `M${x * .92} -104 C${x * 1.28} -70 ${x * 1.28} -28 ${x * .92} 8`, dark('#7a5636', q), 2.6); for (const [x, y, L] of [[-20, -70, 30], [9, -60, 22], [22, -40, 26], [-32, -34, 18], [-6, -46, 16]]) line(g, `M${x} ${y} q1.6 ${L / 2} 0 ${L}`, dark('#7a5636', .3), 1.2); fill(g, 'M-60 -14 L60 -14 L60 20 L-60 20 Z', alpha('#2a2018', .4)); } });
    for (const [y, w] of [[-80, 41], [-22, 41]]) { piece(c, `M${-w} ${y - 5} C-14 ${y + 4} 14 ${y + 4} ${w} ${y - 5} L${w + .6} ${y + 6} C14 ${y + 15} -14 ${y + 15} ${-w - .6} ${y + 6} Z`, '#565c64', { ow: 3.8, dx: 5, dy: 2.4, in: g => { for (const [x, q] of [[-30, 6], [12, 9], [30, 5]]) fill(g, oval(x, y + 5, q, 4), alpha('#7a4226', .6)); } }); for (const x of [-26, 0, 26]) disc(c, x, y + 5.4 - Math.abs(x) * .08, 2.4, 2.2, '#8b939b', { ow: 1.8, dx: .8, dy: .8, w: .8 }); }
    for (let i = 0; i < 3; i++) { const x = -22 + i * 11; for (const [w, q] of [[1, '#2a180e'], [.45, '#c09a68']]) fill(c, `M${x} ${-64 + i * 4} L${x + 5 + 2.6 * w} -46 L${x + 13} ${-30 + i * 3} L${x + 5 - 2.6 * w} -44 Z`, q); } at(c, 24, -47, 1.15, g => shaft(g, 0, 0, 0, 34)); at(c, -34, -50, -1.3, g => shaft(g, 0, 0, 0, 30, '#5a5248'));
  };
  const lidD = c => { piece(c, 'M-38 0 C-38 -12 38 -12 38 0 L38 7 C38 19 -38 19 -38 7 Z', '#5f4128', { ow: 5, dx: 6, dy: 4 }); fill(c, oval(0, 0, 34, 8.4), '#83603c'); line(c, 'M-26 -4 L26 -4 M-32 1 L32 1 M-26 5 L26 5', dark('#83603c', .42), 1.8); for (const x of [-7, 0, 7]) line(c, `M${x - 3} -6 L${x + 5} 5`, '#2a180e', 2, 'butt'); };
  /* it trembles, holds its breath and trembles again */
  const fear = t => sin(t * .8) > -.4 ? 1 : .12;
  X.barrel = {
    sound: 'drop', pan: [.5, 1], shake: t => fear(t) * .1,
    sky(c, w, h, r, K) { T.sky(c, w, h, [0, '#06070d'], [.26, '#10162a'], [.48, '#28304a'], [.62, '#56536a'], [1, '#56536a']); T.stars(c, r, 70, w, 240); T.moon(c, K, 224, 122, 38, '#c8c2aa', .4); },
    clouds: () => [T.sheet(13, 96, 130, 6, { top: '#0a0c15', mid: '#1c2336', low: '#7686a6', full: .48, big: 110, w: 560 }), T.sheet(5, 196, 70, 11, { top: '#1b2133', mid: '#343a50', low: '#8a93aa', full: .42, big: 66, w: 420, o: .8 })],
    still(c, w, h, r, K) {
      T.crags(c, r, [[40, 306, 170, 92, .1], [160, 306, 140, 62, -.12], [270, 306, 180, 118, .1]], '#1a2032', '#4a556e'); for (let i = 0; i < 15; i++) K.prop(c, i % 4 ? 'pine' : 'dead', 2 + i * 22 + r() * 10, 314 + r() * 6, .34 + r() * .16, { seed: i, flat: i % 2 ? '#0f1420' : '#161c2b' }); T.land(c, r, w, h, 304, [[5, 60, 1]], '#262e36', { tufts: 40, stones: 12 });
      ruins(c, r, -18, 226, 138, 216, -1); ruins(c, r, 204, 246, 128, 196, 1); K.prop(c, 'gibbet', 262, 402, 1.02, { seed: 4, ...byMoon(-1) });
      T.land(c, r, w, h, 402, [[4, 50, .6]], '#4a5046', { tufts: 90, stones: 46, bones: 9, cracks: 8, rag: 2, deep: .5 }); for (const [x, y, q] of [[72, 452, 1], [236, 474, 1.3], [160, 482, .8]]) { c.fillStyle = 'rgba(34,8,12,.62)'; c.fill(B.splotch(r, x, y, 34 * q, 8 * q, 15, .9)); }
      K.prop(c, 'rubble', 46, 432, 1.1, { seed: 3, ...byMoon(1, .3) }); K.prop(c, 'rubble', 276, 428, 1, { seed: 5, ...byMoon(-1, .3) }); for (const [x, y, a, L] of [[34, 470, .5, 50], [66, 486, .26, 42], [272, 480, -.4, 48], [250, 440, -.2, 36], [90, 436, .14, 34]]) shaft(c, x, y, a, L); T.shade(c, 156, 466, 84, .5, 17);
    },
    live(c, t, w, h, K) {
      T.eyes(c, t, [[30, 290, .72, .1], [58, 298, .62, .42], [138, 300, .5, .8], [186, 296, .6, .24]], '#a9d0ff', .9); T.fog(c, K, t, 330, 96, '#5a6a86', .34, 11);
      const wild = fear(t), a = sin(t * 41) * .02 * wild, x = 156 + sin(t * 47) * 1.8 * wild, y = 464, up = 3 + 14 * clamp(sin(t * 1.3 + .4) * 1.6 + .5, 0, 1), s = 1.44, look = sin(t * .7) * 3.4; if (wild === 1) T.dust(c, K, t, 7, 96, 216, 470, '#5c5c66', 13, .5);
      c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); fill(c, oval(0, -101, 34, 9), '#050308', true);
      // ears, a face that is all shadow, and two eyes
      const wag = sin(t * 23) * 1.4 * wild; for (const m of [-1, 1]) { piece(c, `M${m * 17} ${-104 - up * .5} L${m * 35} ${-119 - up + wag} L${m * 52} ${-122 - up + wag} L${m * 66} ${-113 - up + wag * 2} L${m * 57} ${-107 - up + wag * 1.6} L${m * 59} ${-101 - up + wag * 1.4} L${m * 45} ${-99 - up + wag} L${m * 33} ${-95 - up * .6} L${m * 19} ${-97 - up * .5} Z`, '#66733c', { ow: 4, dx: 3 * -m, dy: 3 }); fill(c, `M${m * 27} ${-107 - up * .7} L${m * 38} ${-115 - up + wag} L${m * 55} ${-113 - up + wag * 1.8} L${m * 42} ${-103 - up + wag} L${m * 28} ${-101 - up * .6} Z`, '#5c2c24'); }
      piece(c, `M-30 -97 C-33 ${-119 - up * 1.3} 33 ${-119 - up * 1.3} 30 -97 Z`, '#141009', { ow: 0, s: 0, l: 0 }); const wink = (t * .37) % 1 > .95 ? .1 : 1, ey = -103 - up * .66; for (const m of [-1, 1]) { const ex = m * 12; T.glow(c, ex, ey, 24, '#ffa51e', .8 * wink); fill(c, `M${ex - 9} ${ey - m * 1.6} Q${ex - 2} ${ey - 7 * wink} ${ex + 9} ${ey + m * 1.6} Q${ex + 1} ${ey + 6 * wink} ${ex - 9} ${ey - m * 1.6} Z`, '#ffc534', true); if (wink === 1) fill(c, oval(ex + look, ey, 1.7, 4.4), '#1a0803', true); }
      K.put(c, K.keep('tun', () => cutout({ x: -66, y: -112, w: 132, h: 128 }, s * K.u, 1, tun, { rim: 2.4 })), 0, 0, { sx: 1 / s, sy: 1 / s });
      for (const m of [-1, 1]) for (let i = 0; i < 4; i++) { const fx = m * (17 + i * 4.6), fy = -97 - i * .5; piece(c, `M${fx - 2.3} ${fy - 5} C${fx - 2.6} ${fy + 3} ${fx - 1.8} ${fy + 7} ${fx} ${fy + 8} C${fx + 1.8} ${fy + 7} ${fx + 2.6} ${fy + 3} ${fx + 2.3} ${fy - 5} Z`, '#66733c', { ow: 2.4, dx: 1, dy: 1, w: .8 }); fill(c, `M${fx - 1.7} ${fy + 5} L${fx} ${fy + 12} L${fx + 1.7} ${fy + 5} Z`, '#cfc3a0'); }
      K.put(c, K.keep('lid', () => cutout({ x: -46, y: -18, w: 92, h: 42 }, s * K.u, 1, lidD, { rim: 2.4 })), 1, -118 - up * 1.3, { sx: 1 / s, sy: 1 / s, r: -.07 + sin(t * 1.3) * .05 + a * 2.6 }); c.restore();
      T.fog(c, K, t, 424, 90, '#6a7a96', .42, -16, 11);
    },
    front(c, w, h, r) { T.night(c, w, h, 156, 370, 130, 330, '#04050c', .72, 1.2); T.thorns(c, r, w, h, '#05050b', 1.15); T.tufts(c, r, 24, 0, w, 494, 508, '#07080e', 3.2); }
  };
  const bowl = c => { piece(c, 'M-19 -4 C-17 12 17 12 19 -4 Z', '#7a5636', { ow: 3.6, dx: 4, dy: 2 }); piece(c, oval(0, -4, 19, 6), '#5a3c24', { ow: 3, s: 0, l: 0 }); fill(c, oval(0, -3.4, 15, 4), '#b5722c'); dot(c, -5, -4, 2, '#8a3a22'); dot(c, 6, -2.8, 1.8, '#5c6a2c'); };
  X.soup = {
    sound: 'pour', pan: [-1, .4],
    sky(c, w, h, r) { T.sky(c, w, h, [0, '#06070d'], [.3, '#10162a'], [.6, '#262b40'], [1, '#3a3444']); T.stars(c, r, 80, w, 110); },
    clouds: () => [T.sheet(19, -6, 104, 7, { top: '#080a12', mid: '#1a2032', low: '#4c566e', full: .5, big: 100, w: 640 })],
    still(c, w, h, r, K) {
      T.land(c, r, w, h, 132, [[8, 80, 1]], '#141a26', { ow: 3 }); for (let i = 0; i < 27; i++) K.prop(c, i % 5 ? 'pine' : 'dead', 2 + i * 26 + r() * 10, 154 + r() * 8, .44 + r() * .26, { seed: i, flat: i % 2 ? '#0c101b' : '#121827' }); ruins(c, r, 196, 88, 330, 120, -1, '#4e525e'); T.glow(c, 352, 170, 230, '#ff8a30', .5);
      T.land(c, r, w, h, 180, [[4, 90, .3]], '#4c4a36', { tufts: 90, stones: 50, bones: 7, cracks: 10, deep: .42 }); T.glow(c, 352, 214, 330, '#ff8a30', .42); T.glow(c, 352, 220, 150, '#ffb04a', .5); const warm = m => ({ mul: ['#2c2f50', .74], lit: [m, '#ff9a3c', .7], edge: [m * 1.4, -.8, '#ffb870', .9] });
      K.prop(c, 'tent', 58, 200, 1.06, { seed: 2, ...warm(1) }); K.prop(c, 'tent', 626, 196, .96, { seed: 4, flip: true, ...warm(-1) }); K.prop(c, 'totem', 566, 186, .7, { seed: 2, ...warm(-1) }); K.prop(c, 'barrels', 596, 222, .84, { seed: 1, ...warm(-1) }); K.prop(c, 'log', 516, 246, 1.24, { seed: 3, ...warm(-1) }); K.prop(c, 'campfire', 352, 234, 1.36, { seed: 2, stiff: true });
    },
    live(c, t, w, h, K) {
      T.eyes(c, t, [[250, 140, .5, .2], [430, 146, .55, .6], [476, 138, .45, .9], [300, 150, .4, .5]], '#ffc23c', .8); const f = T.glimmer(t); T.glow(c, 352, 206, 190 * f, '#ff9a3c', .34 * f); T.smoke(c, K, 352, 140, t, { H: 170, wind: 50, s: .8, a: .4 });
      T.shade(c, 246, 226, 36, .34); K.fig(c, 'heroArt', 'barley', 246, 228, 1.26, { t, ph: .5, ...byFire(1, .6, .32) }); T.fire(c, 352, 230, 1.35, t, { n: 9, wide: 1.1 }); K.prop(c, 'cauldron', 352, 220, 1.08, { seed: 2, stiff: true, mul: ['#2c2944', .5], under: ['#ff9a3c', .9] }); T.steam(c, K, 352, 142, 1.8, t, .4); T.sparks(c, t, 20, 352, 214, 90, 190, { dx: 40 });
      T.shade(c, 136, 244, 42, .36); K.fig(c, 'heroArt', 'maren', 134, 246, 1.5, { t, talk: 2.6, ...byFire(1, .62, .3) }); T.shade(c, 516, 240, 34, .34); K.fig(c, 'folk', 'nibplain', 516, 238, 1.42, { t: Math.max(0, t - 1.4), talk: 3.4, flip: true, ...byFire(1, .62, .28) }); K.thing(c, 'bowl', { x: -26, y: -18, w: 52, h: 34 }, 1.14, bowl, 494, 196 + sin(t * 1.6) * 1.2, byFire(-1, .5, .2)); T.steam(c, K, 494, 184, .8, t, .45);
    },
    front(c, w, h, r) { T.night(c, w, h, 352, 190, 170, 430, '#04050c', .66, .6); T.thorns(c, r, w, h, '#05050b', 1); }
  };
  /* An arm of shadow with too many joints. It comes from (x, y) and its fingers open at (X, Y); k: how far they close */
  const reach = (c, x, y, X, Y, s, k, col) => {
    const a = Math.atan2(Y - y, X - x), nx = -sin(a), ny = cos(a), P = (t, w, up = 0) => [lerp(x, X, t) + nx * w * s, lerp(y, Y, t) + ny * w * s - up * s]; c.fillStyle = col; c.fill(poly([P(0, 15), P(.24, 8, 5), P(.5, 8.6, 9), P(.56, 11, 10), P(.62, 6, 8), P(.9, 4.4, 1), P(1, 7), P(1.03, 0), P(1, -7), P(.9, -4, 1), P(.62, -5, 8), P(.52, -9, 10), P(.24, -7, 5), P(0, -14)]));
    for (let i = 0; i < 5; i++) { const m = i - 2, L = (i === 0 ? 24 : 38 - Math.abs(m - .4) * 5) * s, b = a + m * .34 - (i === 0 ? .34 : 0), q = b - k * .5 * (i === 0 ? -1 : 1) - .22, p0 = P(1, m * 3.2), p1 = [p0[0] + cos(b) * L * .5, p0[1] + sin(b) * L * .5], p2 = [p1[0] + cos(q) * L * .62, p1[1] + sin(q) * L * .62], w = 2.9 * s, u = [-sin(b) * w, cos(b) * w], v = [-sin(q) * w * .9, cos(q) * w * .9]; c.beginPath(); c.moveTo(p0[0] + u[0], p0[1] + u[1]); c.lineTo(p1[0] + v[0] * 1.2, p1[1] + v[1] * 1.2); c.lineTo(p2[0], p2[1]); c.lineTo(p1[0] - v[0] * 1.2, p1[1] - v[1] * 1.2); c.lineTo(p0[0] - u[0], p0[1] - u[1]); c.fill(); }
  };
  X.shadow = {
    sound: 'rumble', pan: [1, -.3], shake: t => t > .7 ? .12 : 0,
    still(c, w, h, r, K) {
      T.rock(c, r, -10, -10, w + 20, h + 20, '#5e4438', { cracks: 20 }); T.glow(c, 420, 130, 330, '#ff8a34', .5); T.glow(c, 440, 120, 200, '#ffb45a', .5); T.night(c, w, h, 440, 130, 150, 420, '#08060c', .82, .7); T.teeth(c, r, w, 6, 46, '#2a1e24', 40);
      T.land(c, r, w, h, 210, [[4, 70, 1]], '#4e3c34', { stones: 34, bones: 8, cracks: 9 }); K.prop(c, 'skulls', 40, 236, .9, { seed: 3, ...byFire(1, .4, .5) }); K.prop(c, 'campfire', 318, 238, 1, { seed: 5, stiff: true });
    },
    live(c, t, w, h, K) {
      // it stands up on the wall, it is not the shadow of anybody here, and it has noticed him
      const f = T.glimmer(t), rise = clamp((t - .3) / 1.6, 0, 1) ** .6, grow = 1 + sin(t * 1.1) * .012, e = clamp((t - 1.4) * 1.2, 0, 1) * (.78 + .22 * sin(t * 2.4)), S = 1.2, col = '#0b060d'; T.glow(c, 440, 130, 260 * f, '#ffab4a', .26 * f);
      c.save(); c.beginPath(); c.rect(-20, -20, w + 40, 238); c.clip(); c.translate(520, 244); c.transform(1, 0, .05 + sin(t * .8) * .03, 1, 0, 0); c.scale(grow, rise * grow * 1.08); for (const [q, a] of [[1.05, .26], [1, 1]]) K.fig(c, 'foeArt', 'king', 0, 0, S * q, { t, speed: .5, flat: col, a, res: .6 });
      const go = clamp((t - 1.5) / 2.6, 0, 1) ** .7, near = 1 + sin(t * 1.7) * .05; reach(c, -52, -112, -52 - 150 * go * near, -150 + 26 * go, 1.25, sin(t * 2.1) * .5 + .5, col);
      for (const m of [0, 1]) { const x = m * 19 - 3, y = -110; T.glow(c, x, y, 26, '#3fead0', .85 * e); c.globalAlpha = e; fill(c, `M${x - 6} ${y - (m ? -.6 : 3)} L${x + 1} ${y - 2} L${x + 6} ${y - (m ? 3 : -.6)} L${x + 1} ${y + 3} Z`, '#c4fff2', true); c.globalAlpha = 1; } c.restore();
      T.fire(c, 318, 236, .92, t); T.sparks(c, t, 14, 318, 226, 60, 150, { dx: 60 }); T.shade(c, 190, 242, 36, .4); K.fig(c, 'folk', 'nibafraid', 190 + sin(t * 31) * .9, 244, 1.44, { t, talk: 4.4, ...byFire(1, .66, .32) });
    },
    front(c, w, h, r) { T.thorns(c, r, w, h, '#070409', 1, [1]); }
  };

  /* ================= Washing Day ================= */
  /* a torn hem from right to left */
  const hem = (x0, x1, y, n = 6, amp = 4) => { let d = ''; for (let i = 0; i <= n * 2; i++) d += `L${(x1 + (x0 - x1) * i / n / 2).toFixed(1)} ${(y + (i & 1 ? amp : -amp * .5) * (.6 + ((i * 37) % 7) / 9)).toFixed(1)} `; return d; };
  const patch = (g, x, y, w, h, col) => { slab(g, x, y, w, h, col, 1, { ow: 1.8, s: 0, l: 0 }); for (let i = 0; i <= 3; i++) for (const m of [0, 1]) line(g, m ? `M${x - 2} ${y + h * i / 3} l4 .6` : `M${x + w - 2} ${y + h * i / 3} l4 .6`, '#cbbd9a', 1.1, 'butt'); };
  const CLOTH = {
    shirt: g => { piece(g, `M-14 0 L-5 -2 L0 3 L6 -2 L15 0 L28 13 L23 17 L21 23 L14 16 ${hem(-14, 15, 38)} L-14 15 L-20 21 L-22 16 L-28 13 Z`, '#5b6d80', { dx: 5, dy: 3 }); patch(g, -9, 18, 9, 10, '#6d4a3a'); G.stain(g, 7, 10, 5, 7, '#2a2326', .4); },
    red: g => { piece(g, `M-14 0 L-5 -2 L0 3 L6 -2 L15 0 L28 13 L24 16 L20 23 L14 16 ${hem(-14, 15, 40, 5)} L-14 15 L-18 22 L-23 17 L-28 13 Z`, '#7f322d', { dx: 5, dy: 3 }); patch(g, 1, 20, 10, 9, '#a08a56'); },
    dress: g => { piece(g, `M-10 0 L10 0 L11 14 L23 44 ${hem(-23, 23, 47, 8)} L-23 44 L-11 14 Z`, '#643c55', { dx: 5, dy: 3 }); line(g, 'M-11 14 L11 14', '#a08a56', 2.6); G.stain(g, 8, 32, 6, 6, '#241822', .45); },
    nappy: g => piece(g, `M-20 0 L20 0 L16 12 L8 17 L3 24 L0 21 L-4 24 L-8 17 L-16 12 Z`, '#b3a892', { dx: 5, dy: 3, in: q => G.stain(q, 2, 14, 7, 5, '#6d5a34', .4) }),
    socks: g => { for (const x of [-12, 8]) piece(g, `M${x - 6} 0 L${x + 6} 0 L${x + 6} 19 L${x + 15} 23 L${x + 16} 29 L${x + 9} 33 L${x - 3} 32 L${x - 7} 26 L${x - 6} 18 Z`, '#97814c', { ow: 3.6, dx: 3, dy: 2, in: q => { line(q, `M${x - 8} 6 L${x + 8} 6 M${x - 8} 13 L${x + 8} 13`, '#7f322d', 3, 'butt'); if (x > 0) fill(q, `M${x + 9} 25 L${x + 14} 26 L${x + 12} 31 L${x + 8} 30 Z`, '#1a1216'); } }); },
    pants: g => { piece(g, `M-34 0 L34 0 L41 56 L34 60 L27 56 L20 61 L13 57 L8 59 L0 24 L-8 59 L-15 56 L-22 61 L-29 57 L-35 60 L-41 56 Z`, '#b3a68e', { dx: 8, dy: 4 }); for (const [x, y] of [[-20, 16], [16, 12], [-26, 40], [26, 42], [2, 10]]) fill(g, `M${x} ${y + 7} L${x - 7} ${y} L${x - 5.4} ${y - 4} L${x - 2} ${y - 4.4} L${x} ${y - 1.6} L${x + 2} ${y - 4.4} L${x + 5.4} ${y - 4} L${x + 7} ${y} Z`, '#8e2a26'); patch(g, 18, 24, 11, 10, '#7a6448'); },
    towel: g => piece(g, `M-15 0 L15 0 ${hem(-15, 15, 42, 5)} Z`, '#5d7263', { dx: 5, dy: 3, in: q => line(q, 'M-20 8 L20 8 M-20 33 L20 33', '#b3a892', 3.4, 'butt') })
  };
  const sag = (x0, y0, x1, y1, d, k) => [lerp(x0, x1, k), lerp(y0, y1, k) + 4 * d * k * (1 - k)];
  /* A line between two poles with washing on it. The wind comes in gusts and takes one piece after the other. */
  const washing = (c, t, K, [x0, y0, x1, y1, d], list, s = 1, o = {}) => {
    const gust = x => { const q = sin(t * .9 - x * .006); return Math.max(0, q) ** 3; }, p = path(Array.from({ length: 17 }, (_, i) => sag(x0, y0, x1, y1, d + gust(x0) * 2, i / 16))); line(c, p, INK, 3.6); line(c, p, '#8f7a50', 1.6);
    list.forEach((id, i) => { const k = (i + .7) / (list.length + .4), [x, y] = sag(x0, y0, x1, y1, d + gust(x0) * 2, k), f = gust(x), a = sin(t * 3.1 + i * 1.7) * (.05 + f * .1) - f * .3; K.thing(c, 'wash' + id, { x: -48, y: -10, w: 96, h: 80 }, s, CLOTH[id], x, y, { sk: a + sin(t * 1.7 + i) * .06, r: a * .35, sy: 1 - f * .16 + sin(t * 7 + i * 2) * .03 * (1 + f), ...o }); for (const m of [-1, 1]) at(c, x + m * (id === 'pants' ? 28 : 10) * s, y, a * .3, g => piece(g, 'M-1.8 -6 L1.8 -6 L1.4 6 L-1.4 6 Z', '#b9ad8c', { ow: 1.8, s: 0, l: 0 })); });
  };
  const pole = (c, x, y, h) => { rod(c, x, y, x, y - h, '#5f452e', 7); for (let i = 1; i < 4; i++) line(c, `M${x - 3} ${y - h * i / 4} l6 -3`, dark('#5f452e', .4), 1.6, 'butt'); G.skull(c, x, y - h - 5, .5, .05, {}); };
  /* trunks with sharpened heads, side by side */
  const fence = (c, r, x0, x1, y, h, col, lit) => { let x = x0; while (x < x1) { const w = 7 + r() * 5, q = h * (.78 + r() * .4), l = (r() - .5) * 5; c.fillStyle = '#0a070b'; c.fill(poly([[x - 1.4, y + 6], [x + l - 1.4, y - q], [x + w / 2 + l, y - q - 13], [x + w + l + 1.4, y - q], [x + w + 1.4, y + 6]])); c.fillStyle = col; c.fill(poly([[x, y + 6], [x + l, y - q], [x + w / 2 + l, y - q - 10], [x + w + l, y - q], [x + w, y + 6]])); c.fillStyle = lit; c.fill(poly([[x + l, y - q], [x + w / 2 + l, y - q - 10], [x + w * .5 + l, y - q + 2], [x + w * .24, y + 6], [x, y + 6]])); x += w + .6; } };
  X.camp = {
    sound: 'hen', pan: [-1, .1],
    sky(c, w, h, r) { T.sky(c, w, h, [0, '#17121a'], [.26, '#33232a'], [.48, '#6e3f33'], [.62, '#b1683c'], [1, '#b1683c']); T.glow(c, 700, 128, 340, '#ffb060', .5); T.beams(c, r, 700, 130, 460, 9, '#ffb870', .17, PI * 1.08, PI * 1.9); },
    clouds: () => [T.sheet(31, -16, 100, 7, { top: '#120d14', mid: '#33242c', low: '#a8603c', full: .56, big: 90, w: 700 }), T.sheet(9, 60, 46, 12, { top: '#2a1c22', mid: '#5c3a36', low: '#d08a4c', full: .4, big: 54, w: 560, o: .8 })],
    still(c, w, h, r, K) {
      T.crags(c, r, [[60, 134, 210, 78, .1], [330, 134, 200, 56, -.1], [520, 134, 190, 74, .06], [720, 134, 240, 50, -.12], [934, 134, 200, 92, .1]], '#3a2830', '#a8684a'); T.land(c, r, w, h, 124, [[6, 90, 1]], '#38292a', { ow: 3 }); fence(c, r, -10, w + 10, 138, 24, '#33241f', '#6e4a36'); for (let i = 0; i < 16; i++) { const x = 20 + i * 64 + r() * 26; if (i % 3) G.skull(c, x, 105 - r() * 6, .36, (r() - .5) * .3, {}); }
      T.land(c, r, w, h, 142, [[4, 120, .3]], '#5c4c36', { tufts: 90, stones: 60, bones: 9, cracks: 12, lit: ['#e08a48', .3, 34] }); const dusk = m => ({ mul: ['#4a3440', .62], lit: [m, '#ff9f50', .5], edge: [m * 1.2, -1, '#ffb878', .85] });
      for (const [id, x, y, s, q] of [['tent_red', 306, 156, .74, 1], ['tent', 410, 150, .62, 2], ['tent_green', 612, 152, .68, 3], ['tent', 716, 148, .6, 4], ['tent_red', 902, 156, .78, 5]]) K.prop(c, id, x, y, s, { seed: q, ...dusk(x < 700 ? 1 : -1) }); K.prop(c, 'totem', 508, 160, .74, { seed: 2, ...dusk(1) }); K.prop(c, 'totem', 806, 158, .7, { seed: 3, ...dusk(-1) }); K.prop(c, 'warflag', 236, 166, .8, { seed: 2, ...dusk(1) }); K.prop(c, 'warflag', 964, 170, .84, { seed: 5, ...dusk(-1) });
      K.prop(c, 'chevaux', 52, 204, 1, { seed: 4, ...dusk(1) }); K.prop(c, 'impaled', 122, 186, .9, { seed: 3, ...dusk(1) }); K.prop(c, 'brazier', 176, 200, .9, { seed: 2, ...dusk(1) }); K.prop(c, 'campfire', 716, 194, .9, { seed: 2, ...dusk(-1) }); for (const [x, y, q] of [[292, 208, 126], [556, 204, 120], [830, 206, 124]]) { T.shade(c, x + 4, y, 16, .3); pole(c, x, y, q); }
    },
    live(c, t, w, h, K) {
      for (const [x, y, s, q] of [[196, 120, .8, 0], [470, 118, .7, 3], [776, 120, .9, 6]]) T.smoke(c, K, x, y, t + q, { col: '#1d161b', H: 130, wind: 60, s, a: .5 }); T.crows(c, t, 6, 520, 52, 330, 20, .62, '#120c12'); const sun = { mul: ['#4a3440', .5], lit: [1, '#ff9f50', .5], edge: [1.2, -1, '#ffc088', .8] };
      washing(c, t, K, [292, 82, 556, 84, 12], ['shirt', 'socks', 'nappy', 'dress', 'towel'], .86, { mul: ['#4a3440', .4], lit: [1, '#ff9f50', .5] }); washing(c, t + 1, K, [556, 84, 830, 82, 14], ['pants', 'red', 'nappy', 'socks'], .94, { mul: ['#4a3440', .4], lit: [1, '#ff9f50', .5] });
      T.shade(c, 452, 206, 20, .3); K.fig(c, 'folk', 'glad_wash', 452, 206, .86, { t, ...sun }); const run = (t * 74) % 1300 - 160; T.shade(c, run + 78, 214, 15, .3); K.thing(c, 'runhen', { x: -28, y: -36, w: 60, h: 50 }, .86, g => LS.folkKit.hen(g), run + 78, 204 - Math.abs(sin(t * 12)) * 9, { r: sin(t * 12) * .12, ...sun }); for (const [d, s, ph] of [[0, .94, 0], [-46, .86, .4], [-92, 1, .7]]) { T.shade(c, run + d, 214, 16, .3); K.fig(c, 'folk', 'kid', run + d, 214, s, { t, anim: 'walk', speed: 2.3, ph, ...sun }); } T.dust(c, K, t, 6, run - 120, run + 90, 216, '#7a5c44', 10, .4);
      T.shade(c, 640, 206, 22, .3); K.fig(c, 'folk', 'wave', 640, 206, .92, { t, ph: .3, ...sun }); T.ash(c, t, 26, w, h, { wind: 22 });
    },
    front(c, w, h, r) { T.night(c, w, h, w * .62, h * .6, 300, 760, '#0a060a', .72, .5); T.thorns(c, r, w, h, '#070406', .9, [1]); }
  };
  /* a cradle made of whatever the war left over: a shield, a crate, the helmet of something large */
  const rockers = c => piece(c, 'M-35 7 L-20 15 L0 18 L20 15 L35 7 L41 12 L24 25 L0 30 L-24 25 L-41 12 Z', '#5a3f2a', { ow: 4, dx: 4, dy: 2 });
  const CRADLES = [
    c => { rockers(c); piece(c, 'M-45 -30 L-41 -4 L-26 13 L0 19 L26 13 L41 -4 L45 -30 C20 -20 -20 -20 -45 -30 Z', '#666d75', { dx: 10, dy: 5, in: g => { G.stain(g, 18, -2, 12, 8, '#7a4226', .5); line(g, 'M-22 -12 L-8 6 M-16 -14 L-6 -2', '#2a2e33', 2, 'butt'); } }); piece(c, 'M-49 -35 C-20 -23 20 -23 49 -35 L48 -24 C20 -12 -20 -12 -48 -24 Z', '#8c7038', { ow: 3.6, dx: 5, dy: 2 }); G.skull(c, 0, -1, .56, 0, {}); },
    c => { rockers(c); piece(c, 'M-46 -30 L-37 -33 L-28 -29 L-12 -32 L6 -29 L22 -33 L46 -30 L38 14 L-38 14 Z', '#745338', { dx: 8, dy: 4, in: g => { for (const y of [-18, -6, 5]) line(g, `M-50 ${y} L50 ${y + 1}`, dark('#745338', .42), 2.4, 'butt'); for (let x = -40; x < 48; x += 13) line(g, `M${x} -34 L${x * .84} 16`, dark('#745338', .3), 1.6, 'butt'); G.stain(g, -16, -8, 10, 8, '#2a1a14', .4); } }); for (const [x, y] of [[-36, -24], [36, -24], [-30, 8], [30, 8]]) disc(c, x, y, 3, 3, '#7d858c', { ow: 1.8, dx: 1, dy: 1, w: .8 }); },
    c => { rockers(c); for (const m of [-1, 1]) piece(c, `M${m * 36} -14 L${m * 54} -16 L${m * 66} -28 L${m * 68} -46 L${m * 60} -31 L${m * 48} -25 L${m * 38} -26 Z`, '#b9ad8c', { ow: 3.6, dx: 3 * -m, dy: 3 }); piece(c, 'M-42 -30 L-43 -10 L-30 10 L0 18 L30 10 L43 -10 L42 -30 C20 -22 -20 -22 -42 -30 Z', '#4a4f57', { dx: 9, dy: 4, in: g => G.stain(g, -14, 0, 12, 9, '#7a4226', .5) }); for (const m of [-1, 1]) fill(c, `M${m * 6} -6 L${m * 22} -12 L${m * 20} -2 L${m * 10} 1 Z`, '#120c10'); for (const x of [-34, 0, 34]) disc(c, x, -21 + (x ? 0 : 3), 2.8, 2.8, '#8b939b', { ow: 1.8, dx: 1, dy: 1, w: .8 }); }
  ];
  const baby = (skin, awake) => (c, k) => { const p = { sway: sin(k * TAU), open: 0, blink: !awake, ko: false, anim: 'idle', c: 0, k }; at(c, 0, 0, 0, g => { LS.folkKit.face(g, p, { skin, mood: -1, r: 7, pupil: .5 }); for (const [x, y, q] of [[-4, -34, -2], [0, -39, 2.6], [6, -31, 7]]) fill(g, `M${q - 1.8} -17 Q${x * .6 + q * .3} -26 ${x} ${y} Q${x * .5 + q * .6 + 2} -25 ${q + 1.8} -17 Z`, '#1a1210'); }, .82); };
  /* hides sewn together, held by the ribs of something that was very big */
  const hides = (c, r, w, h, X0, col) => {
    c.fillStyle = col; c.fillRect(-10, -10, w + 20, h + 20); T.wash(c, r, -10, -10, w + 20, h + 20, [dark(col, .46), dark(col, .2), col, light(col, .12)], { size: 70 }); for (let i = 0; i <= 8; i++) { const x = i * w / 7 - 30, d = `M${X0 + (x - X0) * .3} -10 Q${X0 + (x - X0) * .82} ${h * .34} ${x} ${h + 10}`; line(c, d, dark(col, .7), 3.4, 'butt'); for (let k = .06; k < 1; k += .075) { const a = 1 - k, px = a * a * (X0 + (x - X0) * .3) + 2 * a * k * (X0 + (x - X0) * .82) + k * k * x, py = a * a * -10 + 2 * a * k * h * .34 + k * k * (h + 10); line(c, `M${px - 6} ${py - 2} L${px + 6} ${py + 2}`, '#b39a72', 1.5, 'butt'); } }
    for (const [x, m] of [[24, 1], [w - 16, -1]]) piece(c, `M${x - m * 40} ${h + 10} C${x - m * 26} ${h * .5} ${x + m * 40} ${h * .1} ${X0 + (x - X0) * .24} -34 L${X0 + (x - X0) * .24 + m * 20} -30 C${x + m * 60} ${h * .14} ${x + m * 6} ${h * .55} ${x - m * 14} ${h + 10} Z`, '#a3967a', { ow: 5, dx: 6 * m, dy: 0 });
  };
  /* what hangs there for them to look at: a spoon, a star, a small skull, a fork */
  const TOYS = [g => { rod(g, 0, 0, 0, 15, '#7d858c', 2.6); piece(g, oval(0, 22, 6, 8), '#7d858c', { ow: 2.6, dx: 2, dy: 2 }); }, g => piece(g, 'M0 -1 L4 9 L15 10 L6.6 16.6 L9 28 L0 21.4 L-9 28 L-6.6 16.6 L-15 10 L-4 9 Z', '#a8863c', { ow: 3, dx: 2.4, dy: 2.4 }), g => G.skull(g, 0, 12, .74, 0, {}), g => { rod(g, 0, 0, 0, 14, '#6a5038', 3); piece(g, 'M-7 14 L7 14 L8 30 L5 30 L4 19 L1.6 19 L1.4 31 L-1.4 31 L-1.6 19 L-4 19 L-5 30 L-8 30 Z', '#7d858c', { ow: 2.4, dx: 1.6, dy: 1 }); }];
  X.cradles = {
    sound: 'tune', pan: [-.6, 1],
    still(c, w, h, r, K) {
      hides(c, r, w, h, 270, '#6b4634'); T.glow(c, 112, 66, 230, '#ffb45c', .55);
      // the way out, and what the evening looks like out there
      c.save(); const d = new Path2D('M462 226 L470 150 L488 84 L510 34 L534 82 L552 150 L562 226 Z'); c.fillStyle = INK; c.fill(d); c.clip(d); T.sky(c, w, h, [0, '#1c2030'], [.4, '#3a3a4e'], [.66, '#a8623e'], [1, '#a8623e']); T.crags(c, r, [[486, 176, 70, 44, .1], [552, 176, 80, 62, -.1]], '#221c26', '#7a4a3c'); fence(c, r, 450, 570, 190, 26, '#1c1518', '#4a3228'); T.land(c, r, w, h, 190, [[2, 40, 1]], '#3c3230', { stones: 5 }); T.glow(c, 536, 178, 26, '#ff9a3c', .8); c.restore(); piece(c, 'M458 230 L466 150 L484 82 L512 26 L506 60 L494 100 L486 160 L484 230 Z', '#7a523c', { ow: 4.6, dx: 5, dy: 0 }); line(c, 'M478 110 L470 160 L468 214', '#b39a72', 1.5, 'butt');
      T.land(c, r, w, h, 206, [[2, 90, 1]], '#4e382a', { stones: 14, bones: 4, cracks: 6 }); c.save(); c.fillStyle = 'rgba(6,4,12,.4)'; c.fill(oval(214, 244, 208, 27)); piece(c, B.splotch(r, 214, 238, 200, 25, 30, .16), '#6b2a28', { ow: 4, dx: 0, dy: 4, in: g => { for (let i = 0; i < 22; i++) line(g, `M${30 + i * 18} ${222 + (i % 5) * 7} l8 -3 l8 3`, '#a08a56', 2, 'butt'); } }); c.restore(); K.prop(c, 'sacks', 26, 214, .94, { seed: 4, mul: ['#4a3440', .5], lit: [1, '#ffb45c', .5] }); K.prop(c, 'skulls', 456, 208, .6, { seed: 6, mul: ['#4a3440', .6] });
    },
    live(c, t, w, h, K) {
      // the lamp swings, and the shadows of the toys grow and shrink on the hides
      const la = sin(t * 1.15) * .16, lx = 112 + sin(la) * 74, ly = -12 + cos(la) * 74, f = T.glimmer(t), sw = sin(t * 1.3) * .08, toy = (g, i) => { const x = [-56, -19, 19, 56][i], l = [26, 38, 30, 40][i], px = 206 + x * cos(sw), py = 42 + x * sin(sw), q = px + sin(t * 1.9 + i) * 4; return [px, py, q, py + l, sin(t * 1.9 + i) * .14]; }; T.glow(c, lx, ly, 200 * f, '#ffb45c', .34 * f);
      c.save(); c.globalAlpha = .34; for (let i = 0; i < 4; i++) { const [, , q, y, a] = toy(c, i), k = 2.1, X = lx + (q - lx) * k, Y = ly + (y - ly) * k; K.thing(c, 'toyshade' + i, { x: -18, y: -4, w: 36, h: 38 }, .6, g => { TOYS[i](g); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#1a0c0c'; g.fillRect(-40, -40, 90, 90); }, X, Y, { r: a, rim: 0, sx: k * 1.7, sy: k * 1.7 }); } c.restore();
      line(c, `M112 -12 L${lx} ${ly}`, INK, 4.4, 'butt'); line(c, `M112 -12 L${lx} ${ly}`, '#7d858c', 1.6, 'butt'); at(c, lx, ly, -la, g => LS.folkKit.lantern(g, t)); T.glow(c, lx, ly + 16, 40 * f, '#ffd48a', .8); const mo = t * 2.1; T.crow(c, lx + cos(mo) * 25, ly + 12 + sin(mo * 1.3) * 15, .24, t * 2.6, '#2a1c18', cos(mo * 1.02 + 1.57) < 0);
      line(c, 'M206 -4 L206 42', INK, 3.6, 'butt'); line(c, 'M206 -4 L206 42', '#8f7a50', 1.6, 'butt'); at(c, 206, 42, sw, g => piece(g, 'M-61 -2.6 L-54 -4 L54 -4 L61 -2.6 L60 3 L-60 3 Z', '#b9ad8c', { ow: 3, dx: 2, dy: 1.4 })); for (let i = 0; i < 4; i++) { const [px, py, q, y, a] = toy(c, i); line(c, `M${px} ${py} L${q} ${y}`, INK, 1.8, 'butt'); K.thing(c, 'toy' + i, { x: -18, y: -4, w: 36, h: 38 }, 1, TOYS[i], q, y, { r: a, lit: [-1, '#ffb45c', .5] }); }
      const warm = { mul: ['#4a3448', .44], lit: [-1, '#ffb45c', .55], edge: [-1.1, -.9, '#ffcf94', .8] }; [[70, 218, 0, '#7f8f49', 0], [188, 228, 1, '#6f8246', 1], [306, 218, 2, '#94955c', 0]].forEach(([x, y, i, skin, awake]) => {
        const a = sin(t * 1.7 + i * 2.1) * .11, k = Math.floor((t * .5 + i * .3) % 1 * 6) / 6; T.shade(c, x, y + 16, 46, .36, 9); c.save(); c.translate(x, y + 20); c.rotate(a); K.thing(c, 'babe' + i + k, { x: -46, y: -38, w: 92, h: 58 }, 1.1, g => baby(skin, awake)(g, k), 2, -60 - (awake ? Math.abs(sin(t * 3)) * 5 : sin(t * 1.5 + i) * 1.2), warm); K.thing(c, 'cradle' + i, { x: -74, y: -54, w: 148, h: 98 }, 1.02, CRADLES[i], 0, -20, warm);
        K.thing(c, 'quilt' + i, { x: -42, y: -58, w: 84, h: 42 }, 1, g => piece(g, `M-35 -45 C-20 -54 20 -54 35 -45 L38 -34 ${hem(-36, 36, -23, 9, 3.4)} L-38 -34 Z`, ['#4a5c70', '#7f322d', '#4f6656'][i], { ow: 3.6, dx: 6, dy: 4, in: q => patch(q, -8 + i * 6, -40, 11, 9, ['#6d4a3a', '#97814c', '#643c55'][i]) }), 0, sin(t * 1.5 + i) * 1, warm); c.restore();
      });
      T.shade(c, 430, 250, 52, .4); K.fig(c, 'heroArt', 'pip', 432, 250, 1.16, { t, talk: 3.4, flip: true, ...byFire(-1, .5, .26) });
    },
    front(c, w, h) { T.night(c, w, h, 210, 130, 170, 400, '#0a0508', .74, .8); }
  };
  X.pot = {
    sound: 'pop', pan: [.6, -1],
    sky(c, w, h, r) { T.sky(c, w, h, [0, '#1a1522'], [.3, '#3a2838'], [.52, '#8a4a38'], [.66, '#d07c40'], [1, '#d07c40']); T.glow(c, 250, 158, 220, '#ffb060', .5); },
    clouds: () => [T.sheet(17, -8, 100, 7, { top: '#171119', mid: '#3a2832', low: '#b86a40', full: .5, big: 90, w: 560 })],
    still(c, w, h, r, K) {
      T.crags(c, r, [[330, 156, 200, 84, -.1], [70, 156, 190, 66, .1]], '#3a2830', '#a8684a'); T.land(c, r, w, h, 146, [[5, 70, 1]], '#38292a', { ow: 3 }); fence(c, r, -10, w + 10, 164, 26, '#33241f', '#6e4a36'); const m = (q, a = .62) => ({ mul: ['#3c2c40', a], lit: [q, '#ff9f50', .6], edge: [q * 1.3, -.9, '#ffb878', .9] }); K.prop(c, 'tent_red', 366, 184, 1.06, { seed: 3, ...m(-1) }); K.prop(c, 'tent', 34, 182, .96, { seed: 1, ...m(1) }); K.prop(c, 'totem', 276, 172, .6, { seed: 4, ...m(-1) });
      T.land(c, r, w, h, 176, [[3, 80, .4]], '#5a4834', { tufts: 60, stones: 34, bones: 6, cracks: 8, deep: .44 }); T.glow(c, 222, 214, 210, '#ff9a3c', .5);
      // a cooking place without anything to cook in
      K.prop(c, 'campfire', 222, 216, 1.1, { seed: 6, stiff: true }); for (const [x0, y0, x1, y1] of [[172, 216, 220, 100], [272, 216, 224, 100], [214, 200, 222, 98]]) { rod(c, x0, y0, x1, y1, '#5f452e', 6); } for (let i = 0; i < 3; i++) line(c, `M214 ${106 + i * 4} L231 ${103 + i * 4}`, '#8f7a50', 2.4, 'butt'); K.prop(c, 'sacks', 402, 246, .9, { seed: 3, ...m(-1) }); K.prop(c, 'crates', 20, 244, .8, { seed: 5, ...m(1) });
    },
    live(c, t, w, h, K) {
      const f = T.glimmer(t), a = sin(t * 1.6) * .16; T.crows(c, t, 4, 330, 128, 90, 12, .5, '#120c12'); T.smoke(c, K, 222, 150, t, { col: '#241a20', H: 130, wind: 36, s: .7, a: .36 }); T.fire(c, 222, 214, .9, t); T.glow(c, 222, 196, 110 * f, '#ffab4a', .5); T.sparks(c, t, 12, 222, 200, 60, 130);
      // the chain is there, the hook is there
      c.save(); c.translate(222, 112); c.rotate(a); G.chain(c, 0, 0, 0, 30, 5, '#7d858c', 0); piece(c, 'M-2 28 L2 28 L2.6 38 L9 44 L8 53 L0 58 L-8 53 L-9 45 L-5 47 L-3 52 L1 52.6 L4 49 L3 45 L-2 40 Z', '#7d858c', { ow: 2.8, dx: 1.6, dy: 1.4 }); c.restore();
      const o = q => ({ mul: ['#2c2944', .5], lit: [q, '#ffa04a', .65], edge: [q * 1.5, -.8, '#ffc88a', .92] }); T.shade(c, 112, 250, 36, .36); K.fig(c, 'folk', 'ma', 112, 250, 1.28, { t, talk: 3, speed: 1, ...o(1) }); const start = clamp(1 - Math.abs(t - .75) * 2.4, 0, 1); T.shade(c, 330, 252, 34, .36); K.fig(c, 'folk', 'nib', 330, 252 - start * 13, 1.24, { t: Math.max(0, t - 1.6), talk: 1.1, flip: true, pose: { tilt: -.04 }, ...o(-1) });
      if (t > .5 && t < 4.4) { c.globalAlpha = clamp((4.4 - t) * 2, 0, 1); for (let i = 0; i < 3; i++) { const b = -.5 + i * .36, q = 33 + sin(t * 8) * 2, X = 318 + sin(b) * q, Y = 126 - cos(b) * q - start * 13; at(c, X, Y, b, g => fill(g, 'M-1.6 0 L-3.4 -15 L3.4 -15 L1.6 0 Z', '#d8c08a', true)); } c.globalAlpha = 1; }
    },
    front(c, w, h, r) { T.night(c, w, h, 222, 150, 130, 330, '#0a0508', .7, .8); T.thorns(c, r, w, h, '#070406', .8); }
  };

  /* ================= The Lid ================= */
  /* a weapon that goes up and down over somebody's head: a few drawings of the blow, there and back */
  const RAISE = { maren: ['special', .33, .5], wren: ['special', .3, .5], barley: ['attack', .08, .24], tock: ['attack', .08, .24], goran: ['attack', .08, .24], bruna: ['special', .34, .54] };
  const cheer = (K, c, id, x, y, s, t, o = {}) => { const [anim, a, b] = RAISE[id], q = .5 - .5 * cos(t * 3.4 + (o.ph || 0) * TAU); K.fig(c, 'heroArt', id, x, y - q * 5 * s, s, { t, anim, ...o, k: a + (b - a) * q }); };
  /* steps that go down into a hill, seen from the front: each one narrower and darker */
  const pit = (c, r, x, y, w, n, o = {}) => { const S = []; for (let i = 0; i < n; i++) { const k = i / n, q = w * (1 - k * .46); S.push([k, q, y]); y -= (o.step || 14) * (1 - k * .42); } for (const [k, q, yy] of S) { const col = blend(o.col || '#6c6470', o.deep || '#190c12', k ** .7 * .96), h = (o.step || 14) * (1 - k * .42) + 3, a = x - q / 2, b = x + q / 2, j = () => (r() - .5) * 4; const top = [[a + j(), yy - h], [x - q * .2 + j(), yy - h + j() * .5], [x + q * .24 + j(), yy - h - j() * .4], [b + j(), yy - h]]; c.fillStyle = '#0a070d'; c.fill(poly([...top.map(([u, v]) => [u, v - 2]), [b + 2, yy + 4], [a - 2, yy + 4]])); c.fillStyle = col; c.fill(poly([...top, [b, yy + 2], [a, yy + 2]])); c.fillStyle = light(col, .16); c.fill(poly([...top, [b - 2, yy - h + 4], [a + 2, yy - h + 4]])); if (k < .8) line(c, path([[x + (r() - .5) * q * .8, yy - h + 4], [x + (r() - .5) * q * .8, yy]]), dark(col, .5), 1.4, 'butt'); } };
  const bez = (P, k) => { const q = 1 - k; return [0, 1].map(i => q * q * q * P[0][i] + 3 * q * q * k * P[1][i] + 3 * q * k * k * P[2][i] + k * k * k * P[3][i]); };
  /* A river of fire along a curve. Its barbs point the way it is pulled. W: half its width on the way */
  T.torrent = (c, P, t, W, o = {}) => {
    const n = 34, M = o.n || 15, off = (k, d) => { k = clamp(k, 0, 1); const a = bez(P, Math.max(0, k - .012)), b = bez(P, Math.min(1, k + .012)), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, p = bez(P, k); return [p[0] - (b[1] - a[1]) / L * d, p[1] + (b[0] - a[0]) / L * d]; };
    (o.cols || ['#8a2410', '#e2601c', '#ffb23e', '#ffeeb4']).forEach((col, j) => {
      const s = [1.1, .8, .5, .2][j], w = k => W(k) * s * (1 + sin(k * 20 - t * 9 + j * 2) * .13), A = [], Z = []; for (let i = 0; i <= n; i++) { A.push(off(i / n, w(i / n))); Z.push(off(i / n, -w(i / n))); } c.fillStyle = col; c.fill(poly([...A, ...Z.reverse()]));
      for (let i = 0; i < M * 2; i++) { const m = i & 1 ? 1 : -1, u = round1(i / M / 2 + t * (o.speed || .36) + j * .03), z = .05 + chance(i, j) * .05, f = Math.min(1, u * 9, (1 - u) * 7), R = w(u); c.fill(poly([off(u - z * .7, m * R * .6), off(u + z * .3, m * R * (1.05 + .35 * f)), off(u + z * 1.5, m * R * (1.25 + (.5 + .4 * chance(i, j + 7)) * f)), off(u + z * .8, m * R * .9), off(u + z * .9, m * R * .5)])); }
    });
  };
  /* everything small flies towards one point. col: colours */
  T.pull = (c, t, n, x, y, R, cols, o = {}) => { c.save(); for (let i = 0; i < n; i++) { const k = round1(t * (o.speed || .42) * (.7 + chance(i) * .6) + chance(i, 1)), e = 1 - k * k, a = (o.a0 ?? -PI) + chance(i, 2) * (o.a1 ?? PI), q = R * e * (.6 + chance(i, 3) * .5), Q = Math.min(R * 1.1, q + 7 + k * 26), sq = o.sq || .7; c.globalAlpha = Math.min(1, k * 5) * (o.a || .7); c.strokeStyle = cols[i % cols.length]; c.lineWidth = .8 + chance(i, 4) * 1.5; c.beginPath(); c.moveTo(x + cos(a) * q, y + sin(a) * q * sq); c.lineTo(x + cos(a + .05) * Q, y + sin(a + .05) * Q * sq); c.stroke(); } c.restore(); };
  X.beacon = {
    sound: 'blaze', pan: [.3, 1],
    sky(c, w, h, r) { T.sky(c, w, h, [0, '#07060c'], [.3, '#160f1a'], [.52, '#3a1a1c'], [.68, '#8a3a1e'], [.72, '#b85a28'], [1, '#b85a28']); T.stars(c, r, 26, w, 120); T.glow(c, 246, 190, 330, '#ff7a24', .55); },
    clouds: () => [T.sheet(41, -20, 190, 8, { top: '#0a080d', mid: '#2c181c', low: '#c4562a', full: .62, big: 130, w: 640 }), T.sheet(23, 150, 96, 14, { top: '#1c1216', mid: '#54261f', low: '#e07a34', full: .44, big: 80, w: 480, o: .85 })],
    still(c, w, h, r, K) {
      // the sea, and the coast on the other side
      c.fillStyle = T.grad(c, 0, 356, 0, 440, ['#8a3e22', '#3a2028', '#161320']); c.fillRect(-10, 356, w + 20, 160); for (const [x, y, s, q] of [[30, 358, 74, 15], [404, 359, 80, 20], [150, 357, 60, 8]]) { c.fillStyle = '#150e15'; c.beginPath(); c.moveTo(x - s, y + 1); for (let i = 0; i <= 14; i++) c.lineTo(x - s + s * 2 * i / 14, y - sin(i / 14 * PI) * q * (.7 + r() * .5)); c.lineTo(x + s, y + 1); c.fill(); }
      T.crags(c, r, [[-4, 430, 190, 176, .12], [446, 430, 210, 196, -.14]], '#241a20', '#a04a2a'); T.land(c, r, w, h, 424, [[7, 70, .5], [3, 27, 1]], '#33272a', { stones: 20, cracks: 6, lit: ['#ff8a3a', .4, 20] }); T.land(c, r, w, h, 452, [[4, 60, 2]], '#4a3c38', { stones: 34, bones: 8, cracks: 10, tufts: 14, lit: ['#ff9a44', .4, 26], deep: .6 });
      K.prop(c, 'gate:beacon', 246, 462, 1.86, { stiff: true, mul: ['#3a2a38', .6], edge: [0, -1.4, '#ffb060', .9] }); for (const [x, y, s, q] of [[52, 470, .9, 3], [404, 472, 1, 5]]) K.prop(c, 'rock_dark', x, y, s, { seed: q, mul: ['#3a2a38', .5], lit: [x < 200 ? 1 : -1, '#ff9a44', .6] });
    },
    live(c, t, w, h, K) {
      const f = T.glimmer(t); for (let i = 0; i < 26; i++) { const y = 361 + chance(i) * 58, k = (y - 356) / 60, m = i & 1 ? 1 : -1, x = 246 + m * (64 + k * 16 + chance(i, 1) * 110) + sin(t * 1.3 + i) * 4, L = (5 + k * 20) * (.6 + .5 * sin(t * 2.4 + i * 1.7)); if (L <= 0) continue; c.fillStyle = `rgba(255,${150 + (i % 4) * 22},80,${.7 - k * .3})`; c.beginPath(); c.moveTo(x - L, y); c.lineTo(x, y - 1); c.lineTo(x + L, y); c.lineTo(x, y + 1); c.fill(); }
      // one window after the other on the coast: they see it
      [[12, 350], [44, 347], [70, 352], [140, 352], [366, 350], [398, 342], [424, 346]].forEach(([x, y], i) => { const on = clamp((t - .8 - i * .5) * 2, 0, 1); T.glow(c, x, y, 11, '#ffc860', on * (.8 + .2 * sin(t * 5 + i))); c.globalAlpha = on; c.fillStyle = '#ffe6a4'; c.fillRect(x - 1.2, y - 1.6, 2.4, 3.2); c.globalAlpha = 1; });
      T.smoke(c, K, 246, 120, t, { col: '#1a1115', H: 240, wind: 90, s: 1.9, a: .55 }); T.crows(c, t, 5, 250, 120, 190, 40, .7, '#0b070b'); T.glow(c, 246, 200, 210 * f, '#ff9a3a', .6); T.blaze(c, 246, 286, 66, 310, t); T.sparks(c, t, 44, 246, 200, 230, 260, { r: 1.9, dx: 60, speed: .24 });
      const o = m => ({ mul: ['#2a1c30', .74], lit: [m, '#ff9f44', .62], edge: [m * 1.5, -1, '#ffc27a', .95] }); T.shade(c, 80, 488, 26, .5); cheer(K, c, 'wren', 84, 486, .96, t, { ph: .1, ...o(1) }); T.shade(c, 150, 496, 28, .5); cheer(K, c, 'maren', 148, 496, 1.08, t, { ph: .45, ...o(1) }); T.shade(c, 402, 490, 28, .5); cheer(K, c, 'tock', 398, 488, .98, t, { ph: .7, flip: true, ...o(-1) }); T.shade(c, 332, 496, 28, .5); cheer(K, c, 'barley', 330, 496, 1.06, t, { ph: .25, flip: true, ...o(-1) }); T.shade(c, 214, 500, 22, .5); K.fig(c, 'folk', 'nib', 214, 502, .92, { t, ph: .3, ...o(1) });
    },
    front(c, w, h, r) { T.night(c, w, h, 240, 250, 210, 400, '#060309', .7, 1.2); T.thorns(c, r, w, h, '#060308', .8); }
  };
  const crownD = c => { piece(c, 'M-30 -8 L-37 -44 L-25 -27 L-21 -36 L-17 -26 L-11 -56 L-4 -29 L0 -40 L4 -29 L11 -58 L17 -26 L21 -37 L25 -27 L36 -46 L30 -8 L14 -3 L-14 -3 Z', '#4d545e', { ow: 4.4, dx: 6, dy: 4, in: g => { G.stain(g, 12, -20, 9, 8, '#6d3a26', .5); G.stain(g, -20, -14, 6, 6, '#6d3a26', .5); } }); piece(c, 'M-31 -13 L-14 -7 L14 -7 L31 -13 L30 0 L14 6 L-14 6 L-30 0 Z', '#666e78', { ow: 3.6, dx: 5, dy: 3 }); for (const [x, y] of [[-20, -3.4], [0, -.6], [20, -3.4]]) { disc(c, x, y, 5.4, 4.8, '#1c2226', { ow: 1.6, s: 0, l: 0 }); fill(c, `M${x - 3.6} ${y} L${x} ${y - 3.4} L${x + 3.6} ${y} L${x} ${y + 3.4} Z`, '#5ff0cf', true); } line(c, 'M-8 -26 l4 8 l-5 6 l3 5', '#14181c', 1.8, 'butt'); };
  X.crown = {
    sound: 'ghost', pan: [1, -.2],
    sky(c, w, h, r) { T.sky(c, w, h, [0, '#0a0a12'], [.4, '#1e1c2c'], [.64, '#4a2f34'], [.76, '#8a4a34'], [1, '#8a4a34']); T.stars(c, r, 30, w, 70); },
    clouds: () => [T.sheet(37, -8, 110, 8, { top: '#0c0b13', mid: '#24202e', low: '#7a4436', full: .54, big: 96, w: 600 })],
    still(c, w, h, r, K) {
      T.crags(c, r, [[60, 170, 210, 96, .1], [250, 172, 180, 60, -.1], [470, 170, 230, 112, .08]], '#1f1b27', '#7a4a40'); T.land(c, r, w, h, 158, [[5, 80, 1]], '#2a2429', { ow: 3 }); const m = { mul: ['#2a2840', .74], edge: [-1.2, -.8, '#6fd8c4', .5] }; K.prop(c, 'burnt', 470, 182, .92, { seed: 3, ...m }); K.prop(c, 'column', 522, 200, .84, { seed: 2, ...m }); K.prop(c, 'gibbet', 232, 178, .62, { seed: 3, mul: ['#2a2840', .8] });
      T.land(c, r, w, h, 186, [[3, 60, 2]], '#4c444a', { stones: 46, bones: 12, cracks: 12, tufts: 10, deep: .55 }); T.glow(c, 322, 216, 170, '#2fae98', .5);
      // what is left of him: his sword, a gauntlet, ash
      c.fillStyle = 'rgba(8,8,12,.6)'; c.fill(B.splotch(r, 322, 224, 74, 13, 22, 1)); at(c, 436, 232, -.42, g => { piece(g, 'M-6 0 L-7 -58 L-4 -66 L-7 -70 L0 -92 L7 -72 L4 -62 L7 -40 L5 0 Z', '#5a626c', { ow: 4, dx: 4, dy: 0 }); line(g, 'M0 -4 L-1 -30 L2 -48 L0 -78', '#1c2226', 2, 'butt'); }); K.prop(c, 'bones', 474, 232, .8, { seed: 5, ...m }); piece(c, 'M388 230 L384 214 L390 206 L396 213 L400 203 L406 212 L412 204 L416 214 L424 210 L422 222 L414 232 L400 235 Z', '#4d545e', { ow: 3.6, dx: 4, dy: 3 });
    },
    live(c, t, w, h, K) {
      const a = clamp((t - .2) * 1.1, 0, 1), y = 226 + sin(t * 1.2) * 3, x = 322 + sin(t * .9) * 3, s = .84, wild = .86 + sin(t * 3) * .06 + (sin(t * 19) > .93 ? -.3 : 0); T.fog(c, K, t, 170, 60, '#3a5a62', .4, 14, 6); T.glow(c, 322, 150, 130, '#3fd8bc', .5 * a);
      const teal = { cols: ['#0d3c3a', '#2a9c8a', '#9df2dc'], thin: .5 }; T.fire(c, 322, 224, 1.5 * a, t, { ...teal, n: 9, wide: 1.4, speed: .6 });
      for (const [dx, q] of [[sin(t * 2.3) * 7, .24], [0, 1]]) K.fig(c, 'foeArt', 'king', x + dx, y, s, { t, speed: .4, mul: ['#4fd0b8', .7], dim: ['#5fe0c8', .34], edge: [-1.4, -1.2, '#dcfff6', .95], fade: [.5, .9], a: wild * a * q, talk: 3.4 }); for (const m of [0, 18 * s]) { const X = x + m, Y = y - 115 * s, k = m ? 1 : -1; T.glow(c, X, Y, 16, '#8ffbe6', a); fill(c, `M${X - k * 4} ${Y + 1.4} L${X + k * 5} ${Y - 2.4} L${X + k * 2} ${Y + 2.6} Z`, '#f0fffa', true); }
      T.fire(c, 322, 228, .8 * a, t + 2, { ...teal, n: 7, wide: 1.5, speed: .8 }); T.shade(c, 322, 226, 44, .4, 7); K.thing(c, 'crown', { x: -42, y: -64, w: 84, h: 78 }, .92, crownD, 322, 222, { r: -.12 + (sin(t * 6) > .9 ? sin(t * 50) * .03 : 0), under: ['#5ff0cf', .4] }); T.sparks(c, t, 18, 322, 214, 120, 150, { cols: ['#d8fff4', '#6fe0cc', '#2a9c8a'], speed: .2 });
      const o = { mul: ['#26283e', .6], lit: [1, '#5fe6cc', .55], edge: [1.4, -.8, '#a4f8e4', .9] }; T.shade(c, 66, 234, 24, .4); K.fig(c, 'folk', 'nibafraid', 66 + sin(t * 29) * .9, 234, 1, { t, ...o }); T.shade(c, 140, 238, 36, .4); K.fig(c, 'heroArt', 'maren', 140, 238, 1.28, { t, ph: .4, ...o }); T.ash(c, t, 20, w, h, { wind: -8 });
    },
    front(c, w, h, r) { T.night(c, w, h, 300, 150, 150, 380, '#06060c', .72, .7); T.thorns(c, r, w, h, '#05060a', .8, [-1]); }
  };
  const crackD = 'M88 228 L118 214 L132 219 L150 207 L170 213 L186 200 L206 211 L226 197 L244 209 L262 199 L282 208 L306 200 L322 211 L346 213 L326 221 L334 227 L300 222 L282 231 L262 221 L240 231 L214 226 L196 235 L172 224 L148 234 L132 226 Z';
  const DEEP = ['#120609', '#5a140c', '#d8501a', '#ffb040'];
  X.breath = {
    sound: 'gust', pan: [1, 1], shake: t => .1 + .2 * Math.max(0, sin(t * 1.5)),
    sky(c, w, h, r) { T.sky(c, w, h, [0, '#08070d'], [.4, '#1a141e'], [.7, '#4a2622'], [1, '#6e3420']); T.stars(c, r, 26, w, 80); },
    clouds: () => [T.sheet(29, -20, 120, -16, { top: '#0a080d', mid: '#241820', low: '#8a4426', full: .58, big: 100, w: 560 })],
    still(c, w, h, r, K) {
      T.crags(c, r, [[60, 184, 200, 76, .1], [260, 186, 210, 58, -.1]], '#1c161d', '#7a3a28'); for (let i = 0; i < 9; i++) K.prop(c, 'burnt', 20 + i * 42 + r() * 14, 188 + r() * 4, .4 + r() * .2, { seed: i, flat: '#171118' }); T.land(c, r, w, h, 182, [[3, 80, 1]], '#453a3c', { stones: 60, bones: 8, cracks: 24, deep: .4, lit: ['#ff7a34', .2, 40] });
      const d = new Path2D(crackD); c.save(); c.lineJoin = 'miter'; c.strokeStyle = '#0c070b'; c.lineWidth = 13; c.stroke(d); c.strokeStyle = '#5a4a48'; c.lineWidth = 7; c.translate(0, -2.4); c.stroke(d); c.restore(); c.fillStyle = DEEP[0]; c.fill(d); for (const [x, y, a, L] of [[84, 230, 3.3, 40], [346, 214, -.2, 50], [170, 226, 2.2, 22], [282, 232, .9, 22]]) B.crackAt(c, r, x, y, L, '#0c070b', '#5a4a48', a); K.prop(c, 'gate:beacon', 436, 230, 1.06, { stiff: true, mul: ['#3a2a38', .6], lit: [-1, '#ff8a3a', .5] });
    },
    live(c, t, w, h, K) {
      // it breathes in: the light swells, the ground lifts, and everything loose flies to the hole
      const inh = .5 + .5 * sin(t * 1.5), d = new Path2D(crackD); T.glow(c, 220, 214, 170 + inh * 60, '#ff4a1a', .5 + inh * .3); c.save(); c.clip(d); c.fillStyle = T.grad(c, 0, 196, 0, 236, [DEEP[1], DEEP[2], DEEP[3]]); c.globalAlpha = .55 + inh * .45; c.fillRect(80, 190, 280, 50); c.restore(); T.pull(c, t, 46, 224, 212, 300, ['#8a7a78', '#ffb060', '#5a4c4e', '#c8b8ac'], { a: .6 });
      const P = [[436, 122], [446, -40 + inh * 18], [236, -30], [226, 214]]; T.glow(c, 436, 92, 90, '#ff9a3a', .5); T.fire(c, 436, 124, 1.5, t, { n: 7, wide: 1 }); T.torrent(c, P, t, k => 19 * (1 - k * .62) * Math.min(1, .45 + k * 3) * (.9 + inh * .2)); for (let i = 0; i < 26; i++) { const k = round1(t * .5 + chance(i)), [x, y] = bez(P, k), [x1, y1] = bez(P, Math.min(1, k + .035)), q = (chance(i, 1) - .5) * 86 * (1 - k); line(c, `M${x + q} ${y + q * .3} L${x1 + q * .94} ${y1 + q * .28}`, ['#ffdc9a', '#ff9a3c', '#dd5518'][i % 3], 1.8, 'butt', true); } T.glow(c, 226, 206, 60, '#ffd070', .5 + inh * .3);
      const o = m => ({ mul: ['#2a2234', .66], lit: [m, '#ff8a3a', .65], edge: [m * 1.5, -.8, '#ffb878', .95] }); T.shade(c, 506, 236, 28, .4); K.fig(c, 'heroArt', 'maren', 504 - inh * 4, 238, 1.12, { t, speed: 1.3, flip: true, sk: .1 + inh * .1, ...o(1) }); T.shade(c, 58, 236, 26, .4); K.fig(c, 'folk', 'nibafraid', 58 + inh * 5, 236, 1.08, { t, speed: 1.4, sk: -.08 - inh * .1, ...o(1) });
    },
    front(c, w, h, r) { T.night(c, w, h, 270, 150, 170, 390, '#060309', .7, .7); }
  };
  X.crack = {
    sound: 'stone', pan: [-1, .2], shake: t => .16 * Math.max(0, sin(t * 1.5)),
    sky(c, w, h, r) { T.sky(c, w, h, [0, '#08070d'], [.6, '#1f1822'], [1, '#3a2226']); T.stars(c, r, 22, w, 70); },
    clouds: () => [T.sheet(43, -14, 90, -7, { top: '#0a080d', mid: '#1f1820', low: '#4a2c2c', full: .5, big: 80, w: 460 })],
    still(c, w, h, r, K) {
      T.land(c, r, w, h, 128, [[8, 60, 1]], '#1d171e', { ow: 3 }); for (let i = 0; i < 6; i++) K.prop(c, 'burnt', 10 + i * 34, 138, .5 + r() * .2, { seed: i, flat: '#120d13' });
      // the mountain has a mouth
      const hill = poly([[150, 220], [156, 168], [148, 140], [172, 100], [168, 78], [204, 48], [226, 52], [252, 22], [290, 28], [322, 14], [352, 40], [384, 48], [398, 86], [424, 110], [430, 220]]); c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 6; c.stroke(hill); c.clip(hill); T.rock(c, r, 140, 6, 300, 220, '#4a4048', { cracks: 14, chunks: 14 }); c.fillStyle = T.grad(c, 150, 0, 430, 0, ['rgba(120,130,170,.2)', 'rgba(6,4,12,.5)']); c.fillRect(140, 0, 300, 230); c.restore();
      const maw = poly([[204, 220], [198, 176], [206, 132], [226, 100], [256, 84], [292, 78], [330, 86], [356, 108], [372, 144], [376, 184], [368, 220]]); c.save(); c.strokeStyle = '#0a070b'; c.lineWidth = 8; c.lineJoin = 'round'; c.stroke(maw); c.fillStyle = T.grad(c, 0, 78, 0, 220, ['#060306', '#12070a', '#3a100c']); c.fill(maw); c.clip(maw); pit(c, r, 288, 218, 172, 9, { step: 16 }); c.fillStyle = T.grad(c, 0, 78, 0, 220, ['rgba(5,2,6,1)', 'rgba(12,4,8,.86)', 'rgba(40,10,8,.05)']); c.fillRect(190, 70, 200, 160); c.restore();
      const fang = (x, y, L, q) => piece(c, `M${x - q} ${y - 5} L${x + q} ${y - 6} L${x + q * .5} ${y + L * .5} L${x + q * .12} ${y + L} L${x - q * .36} ${y + L * .52} Z`, '#6a5e64', { ow: 3.4, dx: 3, dy: 0 }); for (const [x, y, L, q] of [[222, 108, 30, 8], [244, 92, 46, 9], [270, 84, 30, 8], [296, 82, 54, 10], [322, 86, 34, 8], [344, 100, 42, 9], [364, 126, 26, 7]]) fang(x, y, L, q); for (const [x, y, L, q] of [[214, 222, -26, 8], [360, 222, -32, 9], [234, 224, -16, 7]]) fang(x, y, L, q);
      T.land(c, r, w, h, 210, [[3, 60, 1]], '#4a3f42', { stones: 34, bones: 12, cracks: 9, deep: .5 }); K.prop(c, 'rubble', 388, 234, .9, { seed: 4, mul: ['#2a2234', .6], lit: [-1, '#ff7a34', .5] }); K.prop(c, 'skulls', 30, 236, .74, { seed: 2, mul: ['#2a2234', .6] });
    },
    live(c, t, w, h, K) {
      const inh = .5 + .5 * sin(t * 1.5), o = clamp((t - 1.1) * 1.4, 0, 1) * (round1(t * .23) > .955 ? 0 : 1); T.glow(c, 288, 200, 90 + inh * 40, '#ff4a1a', .36 + inh * .4); T.eyes(c, t, [[238, 164, .7, .3], [340, 176, .74, .7], [262, 188, .5, .1], [318, 196, .56, .5], [352, 148, .5, .9]], '#ff7a2a', .9);
      for (const m of [-1, 1]) { const x = 288 + m * 25 + sin(t * .5) * 3, y = 136 + sin(t * .8) * 1.4; T.glow(c, x, y, 38, '#ff7a1e', .85 * o); c.save(); c.translate(x, y); c.scale(m, 1); fill(c, `M-13 ${4 * o} L-2 ${-1.5 * o} L15 ${-8 * o} L9 ${2 * o} L-1 ${7 * o} Z`, '#ffb43a', true); fill(c, `M-4 ${2.6 * o} L4 ${-2 * o} L8 ${-3 * o} L5 ${2 * o} L0 ${4.6 * o} Z`, '#fff0b4', true); c.restore(); }
      T.puffs(c, K, t, 8, 288, 214, 120, 60, '#5a4448', 20, .4, -70 * (inh > .5 ? 1 : .5)); T.pull(c, t, 16, 288, 190, 190, ['#8a7a78', '#c8b8ac'], { a: .4, a0: 2, a1: 2.4 }); T.sparks(c, t, 12, 288, 216, 130, 120, { speed: .2 });
      const shiver = sin(t * 27) * 1.1; T.shade(c, 104, 238, 34, .4); K.fig(c, 'folk', 'nibafraid', 104 + shiver, 238, 1.36, { t, talk: 3, mul: ['#2a2234', .56], lit: [1, '#ff7a34', .7], edge: [1.5, -.8, '#ffa868', .95], pose: { an: [1.62, .06, 2] } });
    },
    front(c, w, h, r) { T.night(c, w, h, 270, 150, 130, 320, '#050207', .66, .8); }
  };
  /* one glowing coal */
  const coal = (c, x, y, s, t) => { const f = T.glimmer(t); T.glow(c, x, y, 74 * s * f, '#ff7a22', .95); T.glow(c, x, y, 30 * s, '#ffd48a', .8); at(c, x, y, 0, g => { fill(g, 'M-12 2 L-8 -8 L1 -10 L10 -6 L13 3 L6 10 L-6 9 Z', '#2a0d08'); fill(g, 'M-9 2 L-6 -6 L1 -7.6 L8 -4 L10 3 L5 7.4 L-5 7 Z', '#d8461a', true); fill(g, 'M-6 1 L-3 -5 L2 -5 L0 0 L4 4 L-3 5 Z', '#ffa63c', true); fill(g, 'M4 -3 L7 0 L6 4 L3 1 Z', '#ffc860', true); fill(g, 'M-3 0 L0 -3 L1 1 L-1 3 Z', '#fff2c4', true); }, s); };
  X.ember = {
    sound: 'ember', pan: [.3, -1],
    sky(c, w, h, r) { T.sky(c, w, h, [0, '#08080f'], [.6, '#1b1826'], [1, '#33242c']); T.stars(c, r, 50, w, 110); },
    clouds: () => [T.sheet(47, 6, 84, 6, { top: '#0a0a11', mid: '#1c1924', low: '#46323a', full: .46, big: 76, w: 460 })],
    still(c, w, h, r, K) {
      T.crags(c, r, [[60, 156, 170, 70, .1], [250, 156, 190, 48, -.1]], '#15131c', '#4a3438'); T.land(c, r, w, h, 150, [[6, 70, 1]], '#1c1820', { ow: 3 }); K.prop(c, 'gate:beacon', 360, 170, .74, { stiff: true, flat: '#0f0c13' }); T.land(c, r, w, h, 200, [[3, 70, 1]], '#453a3c', { stones: 30, bones: 7, cracks: 9, tufts: 12, deep: .5 }); T.glow(c, 174, 210, 170, '#ff8a30', .5);
    },
    live(c, t, w, h, K) {
      T.fire(c, 360, 90, .8, t, { n: 5 }); T.glow(c, 360, 80, 46, '#ff8a3a', .5); T.eyes(c, t, [[34, 144, .44, .4], [300, 146, .4, .8], [226, 148, .36, .2]], '#ff7a2a', .8); const f = T.glimmer(t, 1), x = 184 + sin(t * 1.9) * .8, y = 141 + cos(t * 2.3) * .8; T.glow(c, x, y, 150 * f, '#ff8a30', .5);
      const o = m => ({ mul: ['#1c1c30', .78], lit: [m, '#ff9a3e', .95], edge: [m * 1.7, .5, '#ffc88a', .95] }); T.shade(c, 90, 240, 38, .4); K.fig(c, 'heroArt', 'maren', 92, 262, 1.36, { t, k: .1 + (.5 + .5 * sin(t * 1.4)) * .1, talk: 3.8, ...o(1) }); T.shade(c, 268, 240, 32, .4); K.fig(c, 'folk', 'nibember', 268, 240, 1.28, { t, flip: true, ...o(1) }); coal(c, x, y, 1, t); T.sparks(c, t, 20, x, y, 60, 120, { speed: .4 });
    },
    front(c, w, h, r) { T.night(c, w, h, 174, 150, 100, 290, '#040308', .8, .8); }
  };
  /* One flight of the great stair, rough blocks over broken rock. from [x, y] down to [x, y], n steps */
  const flight = (c, r, [x0, y0], [x1, y1], n, col, thick = 34) => {
    const sx = (x1 - x0) / n, sy = (y1 - y0) / n, m = Math.sign(sx), under = []; for (let i = 0; i <= n * 1.4; i++) { const k = i / (n * 1.4); under.push([lerp(x1, x0, k), lerp(y1, y0, k) + thick * (.55 + r() * .9) + (i % 3 === 1 ? thick * .5 : 0)]); } const d = poly([[x0, y0], ...Array.from({ length: n }, (_, i) => [[x0 + sx * (i + 1), y0 + sy * i], [x0 + sx * (i + 1), y0 + sy * (i + 1)]]).flat(), ...under]); c.save(); c.lineJoin = 'round'; c.strokeStyle = '#0a070b'; c.lineWidth = 6; c.stroke(d); c.fillStyle = dark(col, .5); c.fill(d); c.save(); c.clip(d); T.wash(c, r, Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0) + thick * 2, [dark(col, .66), dark(col, .5), dark(col, .34)], { size: 40 }); c.restore();
    for (let i = 0; i < n; i++) { const a = x0 + sx * i, b = a + sx, y = y0 + sy * i, z = r() < .3 ? dark(col, .14) : r() < .3 ? light(col, .06) : col, h = sy + 9 + r() * 6, j = () => (r() - .5) * 2.4, chip = r() < .34 ? 3 + r() * 5 : 0; c.fillStyle = '#0a070b'; c.fill(poly([[a - m, y - 1.6], [b + m * 1.6, y - 1.6], [b + m * 1.6, y + h + 1.6], [a - m, y + h + 1.6]])); c.fillStyle = z; c.fill(poly([[a, y + j() * .4], [b - m * chip, y + j() * .4], [b, y + chip], [b + j(), y + h], [a + j(), y + h]])); c.fillStyle = light(z, .2); c.fill(poly([[a, y], [b - m * chip, y], [b - m * (chip + 2), y + 3.6], [a, y + 3.6]])); if (r() < .4) line(c, path([[a + sx * (.2 + r() * .6), y + 4], [a + sx * (.2 + r() * .6), y + h * .7]]), dark(z, .5), 1.4, 'butt'); } c.restore();
  };
  const FLIGHTS = [[[575, 128], [118, 262]], [[88, 272], [440, 386]], [[470, 398], [180, 520]]];
  X.descent = {
    sound: 'stone', pan: [1, -1], shake: t => .08 * Math.max(0, sin(t * 1.5)),
    sky(c, w, h, r, K) { T.rock(c, r, -10, -10, w + 20, h + 20, '#3a2a34', { cracks: 18, chunks: 20 }); T.night(c, w, h, 320, 540, 160, 560, '#07040a', .86, .9); T.glow(c, 330, 530, 380, '#ff4a18', .85); T.glow(c, 330, 540, 200, '#ff9a3a', .6); },
    still(c, w, h, r, K) {
      // columns of rock, each one nearer and darker
      for (const [x, q, a] of [[146, 24, 0], [360, 26, 0], [250, 34, 1], [548, 40, 1], [36, 44, 1]]) { const L = [], R = []; for (let y = -10; y <= h + 20; y += 26) { const z = q * (.5 + .22 * (1 + cos(y / h * TAU)) + r() * .12); L.push([x - z, y]); R.push([x + z, y]); } const d = poly([...L, ...R.slice().reverse()]); c.fillStyle = a ? '#1a1018' : '#2c1b22'; c.fill(d); c.fillStyle = alpha('#ff6a2a', a ? .26 : .16); c.fill(poly([...R, ...R.slice().reverse().map(([u, v]) => [u - q * .22, v])])); }
      T.teeth(c, r, w, 14, 88, '#130c13', 52); for (const [x, y] of [[74, 262], [474, 390]]) { c.save(); const d = poly([[x - 34, y + 16], [x + 34, y + 16], [x + 22, y + 90], [x + 28, h + 20], [x - 26, h + 20], [x - 18, y + 100]]); c.lineJoin = 'round'; c.strokeStyle = '#0a070b'; c.lineWidth = 6; c.stroke(d); c.clip(d); T.rock(c, r, x - 40, y, 80, h - y + 20, '#3c2c34', { cracks: 5, chunks: 4 }); c.fillStyle = T.grad(c, x - 34, 0, x + 34, 0, ['rgba(6,4,12,.5)', 'rgba(255,110,50,.22)']); c.fillRect(x - 40, y, 80, h); c.restore(); }
      flight(c, r, ...FLIGHTS[2], 13, '#54413f'); flight(c, r, ...FLIGHTS[1], 14, '#6b5553'); flight(c, r, ...FLIGHTS[0], 17, '#857172'); for (const [x, y, q] of [[40, 258, 92], [428, 382, 96]]) { piece(c, `M${x - 6} ${y} L${x + q * .3} ${y - 4} L${x + q + 4} ${y + 1} L${x + q - 2} ${y + 24} L${x + q * .6} ${y + 32} L${x + q * .2} ${y + 26} L${x} ${y + 30} Z`, y < 300 ? '#7a6667' : '#66514f', { ow: 5, dx: 0, dy: 7 }); G.skull(c, x + q * .16, y - 4, .5, -.1, { crack: true }); }
      // what they lost on the way up
      const m = { mul: ['#3a2430', .5] }; K.thing(c, 'lostchair', { x: -26, y: -46, w: 52, h: 82 }, .56, g => LS.folkKit.chair(g), 216, 308, { r: 1.75, ...m }); K.thing(c, 'lostsock', { x: -30, y: -6, w: 64, h: 46 }, .5, CLOTH.socks, 318, 336, { r: .5, ...m }); K.thing(c, 'lostclock', { x: -24, y: -54, w: 48, h: 112 }, .5, g => LS.folkKit.clock(g), 452, 370, { r: -1.4, ...m }); G.chain(c, 150, -10, 508, 92, 34, '#4b5057', 60); G.chain(c, 20, 130, 236, -10, 22, '#4b5057', 34);
    },
    live(c, t, w, h, K) {
      // somebody down there is very big, and awake
      const inh = .5 + .5 * sin(t * 1.5), o = clamp(sin(t * .8 - .7) * 2.4, 0, 1); T.glow(c, 330, 520, 240 + inh * 70, '#ff5a1c', .34 + inh * .24); for (const m of [-1, 1]) { const x = 214 + m * 46, y = 446; T.glow(c, x, y, 62, '#ff9a2a', .8 * o); c.save(); c.translate(x, y); c.scale(m, 1); fill(c, `M-24 ${7 * o} L-4 ${-3 * o} L27 ${-15 * o} L17 ${3 * o} L-2 ${12 * o} Z`, '#ffa42e', true); fill(c, `M-2 ${5 * o} L5 ${-5 * o} L11 ${-7 * o} L9 ${3 * o} L4 ${8 * o} Z`, '#fff0b0', true); c.restore(); }
      T.crows(c, t, 5, 330, 420, 150, 40, .6, '#0a0508'); T.smoke(c, K, 420, 500, t, { col: '#1c0f12', H: 240, wind: -60, s: 1.4, a: .5 }); T.sparks(c, t, 34, 320, 516, 460, 430, { speed: .13, r: 1.7 }); at(c, 528, 176, sin(t * .9) * .1, g => { G.chain(g, 0, 0, 0, 62, 8, '#4b5057', 0); K.prop(g, 'cage', 0, 126, .72, { seed: 3, mul: ['#2a1c28', .5], lit: [-1, '#ff7a34', .6] }); });
      const walk = [['folk', 'nibember', .76], ['heroArt', 'maren', .84], ['heroArt', 'wren', .8], ['heroArt', 'barley', .84], ['heroArt', 'ottoline', .78], ['heroArt', 'tock', .78]], n = 17, [[x0, y0], [x1, y1]] = FLIGHTS[0], air = { mul: ['#2a1e30', .62], lit: [1, '#ffa04a', .6], edge: [-1.3, .4, '#ff8a4a', .8] };
      walk.forEach(([set, id, s], i) => { const p = clamp(.66 - i * .115 + (t * .018 % .34), 0, 1) * n, k = Math.floor(p), f = p - k, x = lerp(x0, x1, p / n), y = lerp(y0, y1, k / n) + Math.max(0, f - .62) / .38 * (y1 - y0) / n; if (id === 'nibember') { T.glow(c, x - 14, y - 26, 100 * T.glimmer(t), '#ff9a3a', .8); T.glow(c, x - 14, y - 20, 30, '#ffe0a0', .7); } T.shade(c, x, y + 1, 17, .5, 4); K.fig(c, set, id, x, y, s, { t, anim: 'walk', speed: .95, ph: i * .31, flip: true, ...air }); });
    },
    front(c, w, h, r) { T.night(c, w, h, 300, 270, 220, 430, '#060309', .74, .94); T.teeth(c, r, w, -10, 40, '#070408', 60, 0); }
  };

  /* ================= The Good Silk ================= */
  const SILK = '#aaa2a8', THREAD = '#6a6072', GOB = '#7f8f49';
  /* a sack of silk with a goblin in it; sometimes the feet are out, sometimes the ears */
  const silkBag = (feet, ears) => c => {
    if (feet) for (const m of [-1, 1]) { rod(c, m * 9, 0, m * 11, 20, GOB, 8); piece(c, `M${m * 11 - 7} 18 L${m * 11 + 6} 17 L${m * 11 + 15} 21 L${m * 11 + 21} 25 L${m * 11 + 14} 26 L${m * 11 + 19} 30 L${m * 11 + 9} 29 L${m * 11 - 8} 29 Z`, GOB, { ow: 4, dx: 3, dy: 2 }); } if (ears) for (const m of [-1, 1]) { piece(c, `M${m * 20} -74 L${m * 38} -87 L${m * 56} -89 L${m * 70} -80 L${m * 60} -75 L${m * 62} -69 L${m * 48} -67 L${m * 36} -62 L${m * 22} -64 Z`, GOB, { ow: 4, dx: 3, dy: 3 }); fill(c, `M${m * 30} -74 L${m * 42} -81 L${m * 58} -80 L${m * 46} -71 L${m * 30} -68 Z`, '#5c2c24'); }
    piece(c, 'M0 -122 L-7 -110 L-22 -94 L-33 -70 L-35 -40 L-29 -14 L-16 4 L0 9 L17 3 L30 -15 L35 -42 L32 -72 L21 -95 L7 -110 Z', SILK, { ow: 4.8, dx: 10, dy: 5, in: g => { for (const y of [-104, -88, -72, -56, -40, -24, -8]) { line(g, `M-44 ${y + 12} C-16 ${y + 22} 14 ${y + 14} 44 ${y - 6}`, THREAD, 1.9); line(g, `M-44 ${y - 6} C-14 ${y + 16} 16 ${y + 20} 44 ${y + 14}`, light(SILK, .2), 1.3); } G.stain(g, 10, -28, 12, 14, '#4a4252', .4); } }); for (const [x, y, L] of [[-28, -20, 26], [22, -4, 30], [32, -50, 22], [-6, 6, 24]]) line(c, `M${x} ${y} q${x > 0 ? 5 : -5} ${L * .5} ${x > 0 ? -1 : 2} ${L}`, SILK, 1.4, 'butt');
  };
  /* A torn web in a corner. Some of its threads are missing, one hangs down. */
  const webOf = (c, r, x, y, R, a0, a1, n = 6, m = 5, a = .5) => { const q = Array.from({ length: n + 1 }, (_, i) => [lerp(a0, a1, i / n) + (r() - .5) * .1, R * (.8 + r() * .36)]), P = (i, k) => [x + cos(q[i][0]) * q[i][1] * k, y + sin(q[i][0]) * q[i][1] * k], S = []; for (const i of q.keys()) S.push([[x, y], P(i, 1)]); for (let j = 1; j <= m; j++) for (let i = 0; i < n; i++) { if (r() < .2) continue; const k = j / m * .94, u = P(i, k), v = P(i + 1, k); S.push([u, [(u[0] + v[0]) / 2 * .9 + x * .1, (u[1] + v[1]) / 2 * .9 + y * .1], v]); } for (const [dy, col, w] of [[1.4, 'rgba(8,4,12,.6)', 2.6], [0, `rgba(196,188,206,${a})`, 1.3]]) for (const s of S) { const d = new Path2D(); d.moveTo(s[0][0], s[0][1] + dy); s[2] ? d.quadraticCurveTo(s[1][0], s[1][1] + dy, s[2][0], s[2][1] + dy) : d.lineTo(s[1][0], s[1][1] + dy); line(c, d, col, w, 'butt', true); } };
  const zed = (c, x, y, s, a) => { c.globalAlpha = clamp(a, 0, 1); at(c, x, y, .15, g => { fill(g, 'M-7 -8 L8 -8 L-1 4 L7 3.4 L6 8 L-9 8 L1 -4 L-6 -3.6 Z', INK, true); fill(g, 'M-5.4 -6.6 L5 -6.6 L-3.6 5 L5.2 4.6 L4.6 6.6 L-6 6.6 L3 -5 L-5 -4.8 Z', '#d8d0c0', true); }, s); c.globalAlpha = 1; };
  const VIOLET = { far: '#352c48', near: '#120d1a', floor: '#3e364c' };
  X.cocoons = {
    sound: 'web', pan: [.4, -1],
    sky(c, w, h, r) { T.rock(c, r, -10, -10, w + 20, h + 20, VIOLET.far, { cracks: 16, chunks: 14 }); T.glow(c, 200, 60, 260, '#a89cd8', .42); T.night(c, w, h, 190, 190, 120, 400, '#06040b', .82, 1.3); },
    still(c, w, h, r, K) {
      T.beams(c, r, 226, -40, 500, 6, '#b8b0e0', .3, 1.2, 2); T.teeth(c, r, w, 26, 90, blend(VIOLET.near, VIOLET.far, .4), 34, 3); T.teeth(c, r, w, 8, 110, VIOLET.near, 46, 4); webOf(c, r, 0, 0, 230, .06, 1.5, 7, 7); webOf(c, r, w, 30, 180, 1.7, 3.1, 6, 6); webOf(c, r, w, 420, 130, 3.1, 4.7, 5, 4); for (const [x, y, s] of [[108, 196, .34], [204, 176, .3], [272, 190, .36], [32, 180, .32]]) { line(c, `M${x} -10 L${x} ${y - 110 * s}`, '#1a1424', 1.6, 'butt'); at(c, x, y, 0, g => fill(g, 'M0 -122 L-7 -110 L-22 -94 L-33 -70 L-35 -40 L-29 -14 L-16 4 L0 9 L17 3 L30 -15 L35 -42 L32 -72 L21 -95 L7 -110 Z', '#1d1728'), s); }
      T.land(c, r, w, h, 408, [[5, 50, 1]], VIOLET.floor, { stones: 34, bones: 18, cracks: 8, deep: .7 }); const m = { mul: ['#3a3458', .6] }; K.prop(c, 'eggs', 268, 430, .9, { seed: 2, ...m }); K.prop(c, 'crystal_violet', 28, 428, .84, { seed: 3, ...m }); K.prop(c, 'skulls', 168, 428, .7, { seed: 5, ...m });
      for (const x of [58, 128, 214, 282]) for (let q = 0; q < 4; q++) line(c, `M${x + (q - 1) * 7 + r() * 4} -10 L${x + (q - 1) * 6} ${40 + r() * 90}`, 'rgba(190,180,204,.28)', 1.1, 'butt');
    },
    live(c, t, w, h, K) {
      // she walks behind them, and she counts them
      const X = 172 + sin(t * .55 - 1.2) * 26, S = 1.2, Y = 452; K.fig(c, 'foeArt', 'webmother', X, Y, S, { t, anim: 'walk', speed: .4, flat: '#0b0711', a: .9, res: .6 }); for (const m of [-1, 1]) { const x = X + 38 * S + m * 7, y = Y - 119 * S; T.glow(c, x, y, 26, '#ff2a1c', .8); fill(c, `M${x - m * 6} ${y + 2.4} L${x + m * 6} ${y - 3.4} L${x + m * 2} ${y + 3} Z`, '#ff7a5a', true); }
      [[84, 26, .7, 0], [240, 60, .6, 2.4]].forEach(([x, len, s, ph], i) => { const y = 118 + len + sin(t * .7 + ph) * 60, a = sin(t * 1.3 + ph) * .1; line(c, `M${x} -10 L${x + sin(a) * 20} ${y - 26 * s}`, 'rgba(200,192,210,.7)', 1.1, 'butt'); K.fig(c, 'foeArt', 'spiderling', x + sin(a) * 20, y, s, { t, anim: 'walk', speed: 1.6, ph, r: 1.5 + a, mul: ['#2a2440', .6] }); });
      const air = { mul: ['#4a4468', .42], edge: [.8, -1.4, '#dcd4f0', .7] };
      [[250, 232, .78, 1, 0, 1, .3], [62, 252, .82, 0, 1, 2, .7], [160, 292, 1.16, 1, 1, 3, 0], [284, 366, .9, 0, 1, 4, 1.4], [40, 386, .74, 1, 0, 5, 2.2]].forEach(([x, y, s, feet, ears, i, ph]) => {
        const kick = sin(t * .6 + ph * 3) > .96 ? sin(t * 26) * .04 : 0, a = sin(t * .9 + ph) * .05 + kick, snore = .5 + .5 * sin(t * 1.9 + ph); c.save(); c.translate(x, -10); c.rotate(a); const L = y + 10; line(c, `M0 0 L0 ${L - 118 * s}`, INK, 4.6, 'butt'); line(c, `M0 0 L0 ${L - 118 * s}`, SILK, 2.2, 'butt'); K.thing(c, 'silk' + feet + ears, { x: -76, y: -128, w: 152, h: 168 }, s, silkBag(feet, ears), 0, L, { sx: 1 + snore * .045, sy: 1 + snore * .015, ...air });
        if (ears) K.thing(c, 'nap' + Math.round(snore * 4), { x: -26, y: -22, w: 58, h: 46 }, s, g => { const k = Math.round(snore * 4) / 4; piece(g, 'M-19 -5 L-14 -15 L2 -19 L18 -14 L23 -4 L18 8 L4 12 L-12 9 Z', GOB, { ow: 3.4, dx: 3, dy: 3 }); fill(g, 'M-16 -10 L0 -8 L-1 -4 L-15 -5 Z', dark(GOB, .5)); fill(g, 'M20 -10 L6 -8 L7 -4 L20 -5 Z', dark(GOB, .5)); for (const m of [-1, 1]) line(g, `M${2 + m * 9 - 5.4} -3.4 L${2 + m * 9} -1.6 L${2 + m * 9 + 5.4} -3.4`, INK, 2.2); piece(g, 'M1 -3 L9 -3 L20 4 L15 8 L6 6 Z', light(GOB, .12), { ow: 2.8, dx: 2, dy: 2 }); fill(g, `M-6 ${6 - k} L4 ${8 - k * 2} L9 ${8} L3 ${9 + k * 4} L-4 ${8 + k * 3} Z`, '#1c0a0c'); fill(g, `M0 ${8.4 + k * 3} L2 ${5 + k * 2} L4 ${8.4 + k * 3} Z`, '#cbbd9a'); }, 0, L - 62 * s, air);
        c.restore(); for (let q = 0; q < 2; q++) { const z = round1(t * .33 + q * .5 + ph); zed(c, x + 34 * s + z * 18, y - 96 * s - z * 44, (.6 + z * .7) * s, sin(z * PI) * .85); }
      });
      T.fog(c, K, t, 392, 90, '#4a4262', .5, 9, 14);
    },
    front(c, w, h, r) { T.night(c, w, h, 160, 260, 150, 380, '#05030a', .66, 1.3); webOf(c, r, w + 10, h + 4, 170, 3.2, 4.6, 5, 5, .34); }
  };
  X.uncle = {
    sound: 'silk', pan: [-1, .4],
    still(c, w, h, r, K) {
      T.cave(c, r, w, h, { ...VIOLET, ground: 188, len: 66, ceil: 14, bones: 12, on: { deep: .5 } }); T.glow(c, 330, 120, 230, '#9a8cd0', .26); T.glow(c, 500, 190, 260, '#ff8a34', .34); webOf(c, r, 0, 0, 190, .06, 1.5, 7, 7); webOf(c, r, w, 0, 210, 1.64, 3.1, 7, 7); const m = { mul: ['#3a3458', .6], lit: [1, '#ff9a4a', .4] }; K.prop(c, 'eggs', 620, 210, .9, { seed: 2, ...m, lit: [-1, '#ff9a4a', .4] }); K.prop(c, 'crystal_violet', 26, 212, .84, { seed: 5, ...m }); K.prop(c, 'cocoon', 236, 150, .8, { seed: 3, ...m }); K.prop(c, 'bonepile', 60, 214, .6, { seed: 5, ...m });
      // she will not count anybody any more
      K.fig(c, 'foeArt', 'webmother', 556, 194, .84, { anim: 'die', k: .92, flip: true, mul: ['#2a2440', .84], edge: [-1, -1, '#c89a7a', .6] });
    },
    live(c, t, w, h, K) {
      const f = T.glimmer(t); T.glow(c, 470, 190, 190 * f, '#ff9a3a', .34); [[72, 40, 0], [286, 66, 2], [604, 30, 4]].forEach(([x, y, ph]) => { const Y = y + sin(t * .8 + ph) * 16; line(c, `M${x} -10 L${x} ${Y - 14}`, 'rgba(200,192,210,.5)', 1, 'butt'); K.fig(c, 'foeArt', 'spiderling', x, Y, .46, { t, anim: 'walk', speed: 1.4, ph, r: 1.5, mul: ['#2a2440', .7] }); });
      const o = m => ({ mul: ['#2a2644', .56], lit: [m, '#ffa04a', .62], edge: [m * 1.5, -.8, '#ffc88a', .92] }); T.shade(c, 142, 232, 34, .4); K.fig(c, 'folk', 'uncle', 142, 234, 1.3, { t, talk: 2.2, sy: 1 + sin(t * 1.8) * .012, ...o(1) }); T.shade(c, 300, 222, 30, .36); K.fig(c, 'heroArt', 'wren', 300, 224, 1.08, { t, ph: .3, flip: true, ...o(-1) });
      const pull = .5 + .5 * sin(t * 2.2); T.shade(c, 384, 226, 26, .36); const silk = (key, d, col) => K.thing(c, key, { x: -46, y: -70, w: 92, h: 88 }, .92, g => piece(g, d, col, { ow: 4.4, dx: 8, dy: 5, in: q => { for (const y of [-34, -20, -6, 6]) line(q, `M-44 ${y + 8} C-16 ${y + 18} 14 ${y + 10} 44 ${y - 8}`, THREAD, 1.9); } }), 384, 226, o(1)); silk('half0', 'M-34 -42 L-24 -52 L-6 -56 L14 -55 L30 -47 L35 -24 L28 0 L0 10 L-28 0 L-36 -22 Z', '#5a5262'); K.fig(c, 'folk', 'wave', 384, 194 - pull * 7, .9, { t, ph: .4, ...o(1) }); for (const m of [-1, 1]) for (let i = 0; i < 3; i++) line(c, `M${384 + m * (18 + i * 5)} ${190 + i * 4} Q${384 + m * (30 + i * 6)} ${176 - pull * 12 + i * 8} ${384 + m * (12 + i * 3)} ${166 - pull * 7 + i * 7}`, SILK, 1.3, 'butt'); silk('half1', 'M-34 -42 L-26 -30 L-14 -34 L-6 -24 L4 -29 L14 -22 L24 -34 L34 -46 L37 -20 L28 2 L0 11 L-28 2 L-37 -20 Z', SILK);
      T.glow(c, 474, 192, 70 * f, '#ffb45c', .6); T.shade(c, 506, 234, 34, .4); K.fig(c, 'folk', 'nibember', 506, 236, 1.28, { t: Math.max(0, t - 1.5), talk: 3, flip: true, pose: { tilt: -.06 }, ...o(1) }); T.fog(c, K, t, 196, 60, '#4a4262', .34, 9, 14);
    },
    front(c, w, h) { T.night(c, w, h, 370, 170, 190, 440, '#05030a', .7, .6); }
  };
  /* A root that grows. L: its way as points, k: how far it has come, w: how thick it is where it starts */
  const root = (c, L, k, w, col) => { const n = L.length - 1, m = k * n, P = []; for (let i = 0; i <= Math.min(n, Math.ceil(m)); i++) { const f = Math.min(1, m - i + 1); P.push(i === 0 || f >= 1 ? L[i] : [lerp(L[i - 1][0], L[i][0], f), lerp(L[i - 1][1], L[i][1], f)]); } if (P.length < 2) return; const e = P.length - 1, A = [], Z = []; P.forEach(([x, y], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(e, i + 1)], q = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, s = w * (1 - i / e) ** .8 * (.4 + .6 * k) * (i & 1 ? 1.12 : .92) * (i ? 1 : .3); A.push([x - (b[1] - a[1]) / q * s, y + (b[0] - a[0]) / q * s]); Z.push([x + (b[1] - a[1]) / q * s, y - (b[0] - a[0]) / q * s]); }); const d = poly([...A, ...Z.slice().reverse()]); c.lineJoin = 'round'; c.strokeStyle = '#0a070b'; c.lineWidth = 3.6; c.stroke(d); c.fillStyle = col; c.fill(d); line(c, path(Z.map(([x, y], i) => [lerp(x, P[i][0], .3), lerp(y, P[i][1], .3)])), light(col, .3), 1.3, 'butt', true); };
  const wander = (r, x, y, a, n, s, turn) => { const L = [[x, y]]; for (let i = 0; i < n; i++) { a += (r() - .5) * 1.1 + turn; x += cos(a) * s; y += sin(a) * s * .7; L.push([x, y]); } return L; };
  X.alder = {
    sound: 'grow', pan: [1, 0],
    still(c, w, h, r, K) {
      T.cave(c, r, w, h, { ...VIOLET, far: '#3a3248', ground: 192, len: 40, ceil: 2, bones: 6 }); const d = poly([[332, 212], [326, 160], [336, 104], [352, 62], [384, 30], [424, 16], [470, 8], [518, 14], [556, 34], [582, 70], [594, 118], [600, 170], [596, 212]]); c.save(); c.lineJoin = 'round'; c.strokeStyle = '#0a070d'; c.lineWidth = 8; c.stroke(d); c.clip(d); T.sky(c, w, h, [0, '#6b7a86'], [.4, '#a9b2b0'], [.7, '#d8cfb4'], [1, '#d8cfb4']); T.crags(c, r, [[380, 166, 150, 70, .1], [540, 166, 170, 92, -.1]], '#6a7680', '#a4aeb0'); for (let i = 0; i < 11; i++) K.prop(c, i % 3 ? 'pine' : 'dead', 332 + i * 26, 170 + r() * 4, .42 + r() * .16, { seed: i, flat: '#4c5660' }); T.land(c, r, w, h, 168, [[4, 50, 1]], '#56604f', { tufts: 40, stones: 12 }); c.restore();
      c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = T.grad(c, 0, 190, 0, h, ['rgba(200,206,190,.42)', 'rgba(200,206,190,0)']); c.fill(poly([[336, 196], [596, 196], [660, h], [220, h]])); c.restore(); T.beams(c, r, 466, 60, 420, 9, '#d8d4bc', .24, PI * .72, PI * 1.12); K.prop(c, 'glowfern', 36, 228, .8, { seed: 2 }); K.prop(c, 'boulder_cave', 634, 230, .9, { seed: 4, mul: ['#3a3458', .5] });
      K.mem.roots = [[470, 226, PI, 13, 26, .02, 9, 0], [440, 232, PI + .1, 11, 24, -.01, 7, .12], [420, 222, PI - .1, 9, 22, .05, 5, .3], [356, 46, PI - .2, 10, 22, -.05, 6, .05], [344, 90, PI + .2, 9, 20, -.12, 5, .2], [520, 232, .1, 7, 22, .02, 6, .16], [586, 80, .3, 5, 18, .1, 5, .25]].map(([x, y, a, n, s, turn, q, wait]) => ({ L: wander(r, x, y, a, n, s, turn), q, wait, side: [3, 5, 7].filter(i => i < n).map(i => [i, a + (r() < .5 ? .9 : -.9), 3 + Math.floor(r() * 3)]) })); for (const R of K.mem.roots) R.side = R.side.map(([i, a, n]) => [i, wander(r, ...R.L[i], a, n, 13, 0)]);
    },
    live(c, t, w, h, K) {
      // his roots come in before him
      const R = K.mem.roots || []; for (const { L, q, wait, side } of R) { const k = clamp((t - .3 - wait * 4) / 4.2, 0, 1) ** .7; if (k <= 0) continue; for (const [i, S] of side) { const z = clamp((k * L.length - i) / 5, 0, 1); if (z > 0) root(c, S, z, q * .4, '#3a2c26'); } root(c, L, k * (1 + sin(t * 1.4 + wait * 20) * .004), q, '#46362c'); }
      const o = m => ({ mul: ['#2e2a40', .56], lit: [m, '#d8dcc8', .5], edge: [m * 1.5, -1, '#eef0dc', .92] }); T.shade(c, 462, 232, 84, .42, 13); K.fig(c, 'heroArt', 'alder', 462, 236, 1.66, { t, speed: .5, talk: 5, pose: { lean: .1, tilt: .1 }, mul: ['#3a3444', .6], edge: [-1, -1.6, '#eef0dc', .95] });
      for (let i = 0; i < 13; i++) { const k = round1(t * .15 + i * .137), x = 350 + i * 19 + sin(t * 1.7 + i) * 16 - k * 60, y = 14 + k * 212; at(c, x, y, sin(t * 2 + i) * 1.4, g => fill(g, 'M0 -7 L3.6 -3 L5 2 L1.4 6 L0 9 L-2 5 L-5 1 L-3 -4 Z', ['#6a7040', '#8a7a3c', '#54603a', '#7a4a2a'][i % 4]), .8 * (.6 + .4 * Math.abs(sin(t * 2.4 + i * 2)))); }
      T.glow(c, 116, 200, 70 * T.glimmer(t), '#ff9a3a', .5); T.shade(c, 152, 234, 28, .4); K.fig(c, 'folk', 'nibember', 152, 236, 1.04, { t, pose: { tilt: -.14 }, ...o(1) }); T.shade(c, 262, 234, 30, .4); K.fig(c, 'heroArt', 'barley', 256, 236, 1.06, { t, ph: .4, ...o(1) }); T.eyes(c, t, [[70, 150, .5, .2], [212, 146, .44, .7], [300, 158, .4, .4]], '#c8a0ff', .7);
    },
    front(c, w, h, r) { T.teeth(c, r, w, -6, 54, '#0b0811', 48, 0); T.night(c, w, h, 420, 150, 210, 480, '#05030a', .66, .6); }
  };

  /* ================= The Oath ================= */
  const ripples = (c, t, w, y0, y1, n, col, a = .5) => { c.fillStyle = col; for (let i = 0; i < n; i++) { const y = lerp(y0, y1, (i + .5) / n), l = 9 + (y - y0) * .2 + chance(i) * 16, x = round1(chance(i, 1) * 3 + t * .012 * (i % 2 ? 1 : -1)) * (w + 60) - 30; c.globalAlpha = a * (.4 + .6 * Math.abs(sin(t * 1.3 + i * 1.7))); c.beginPath(); c.moveTo(x - l, y); c.lineTo(x, y - 1.3); c.lineTo(x + l, y); c.lineTo(x, y + 1.1); c.fill(); } c.globalAlpha = 1; };
  const SEA = { sky: ['#04090d', '#081c24', '#0f343d', '#0a222b'], wall: '#27444b', pale: '#8fd8d0' };
  /* the leaves of the great door, with a fire behind them that wants out. s: how far they stand open */
  const leaves = (c, r, x, y, w, h, col) => { for (let i = 0; i < 6; i++) { const a = x - w / 2 + i * w / 6; c.fillStyle = '#0a070b'; c.fillRect(a, y - h, w / 6, h); const z = [col, dark(col, .12), light(col, .05)][i % 3]; c.fillStyle = z; c.fill(poly([[a + 1.4, y - h], [a + w / 6 - 1.4, y - h], [a + w / 6 - 1.4 + (r() - .5) * 2, y], [a + 1.4, y]])); c.fillStyle = light(z, .16); c.fillRect(a + 1.4, y - h, 2.4, h); for (let q = 0; q < 3; q++) line(c, path([[a + 5 + r() * w * .1, y - r() * h], [a + 5 + r() * w * .1, y - r() * h * .8]]), dark(z, .5), 1.3, 'butt'); } };
  X.kneel = {
    sound: 'tide', pan: [.3, 1],
    sky(c, w, h, r) { T.sky(c, w, h, ...SEA.sky); T.wall(c, r, -10, -10, w + 20, 420, SEA.wall, { row: 34, ow: 0, damp: 30 }); T.night(c, w, h, 246, 250, 110, 420, '#03070b', .88, 1.1); },
    still(c, w, h, r, K) {
      // the sealed door at the far end
      const J = poly([[142, 402], [142, 210], [152, 168], [178, 134], [214, 114], [246, 108], [278, 114], [314, 134], [338, 168], [348, 210], [348, 402]]); piece(c, J, '#3a555c', { ow: 7, dx: 9, dy: 6, in: g => { for (let i = 0; i < 7; i++) { const a = PI + (i + .5) / 7 * PI; line(g, `M${245 + cos(a) * 78} ${208 + sin(a) * 74} L${245 + cos(a) * 112} ${208 + sin(a) * 106}`, '#0c1a1f', 3, 'butt'); } for (let y = 236; y < 400; y += 34) line(g, `M140 ${y} L168 ${y + 3} M322 ${y} L350 ${y - 2}`, '#0c1a1f', 3, 'butt'); } }); G.skull(c, 245, 122, 1.5, 0, { crack: true, eye: '#ff7a2a' });
      const D = poly([[166, 402], [166, 214], [176, 180], [200, 154], [226, 142], [245, 139], [264, 142], [290, 154], [314, 180], [324, 214], [324, 402]]); c.save(); c.fillStyle = '#0a070b'; c.fill(D); c.clip(D); leaves(c, r, 245, 410, 160, 280, '#453a3c'); for (const y of [196, 268, 342]) { slab(c, 160, y, 170, 15, '#4b5057', 1, { ow: 3.4, dx: 0, dy: 4 }); for (let x = 172; x < 326; x += 22) disc(c, x, y + 7, 3, 3, '#7d858c', { ow: 1.6, dx: 1, dy: 1, w: .8 }); } c.restore();
      const m = { mul: ['#1c4048', .66], edge: [0, -1.2, '#9fe0d8', .5] }; for (const [x, s] of [[30, 2], [456, 2]]) K.prop(c, 'marble', x, 428, s, { seed: 3, ...m }); K.prop(c, 'banner', 108, 300, 1.1, { seed: 2, ...m }); K.prop(c, 'banner', 392, 306, 1.06, { seed: 4, flip: true, ...m }); T.teeth(c, r, w, -14, 60, '#050c10', 40, 0);
      c.fillStyle = T.grad(c, 0, 380, 0, h, ['#17464e', '#0c2a33', '#06141b']); c.fillRect(-10, 380, w + 20, h - 370); line(c, `M-10 380 L${w + 10} 380`, '#5fa8a6', 1.6, 'butt', true);
      // the guards still stand where they were told to stand
      for (const [id, x, y, s, flip] of [['skeleton', 98, 424, 1, false], ['skeleton', 400, 420, .96, true]]) K.fig(c, 'foeArt', id, x, y, s, { k: .2, flip, mul: ['#1c4048', .86], edge: [0, -1.2, '#9fe0d8', .5] }); for (const [x, y, s] of [[64, 412, .84], [430, 440, .8]]) K.prop(c, 'amphora', x, y, s, { seed: 2, ...m });
    },
    live(c, t, w, h, K) {
      // light from far above, broken by the water
      c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < 5; i++) { const x = 60 + i * 92 + sin(t * .3 + i * 2) * 22, q = 16 + 12 * sin(t * .5 + i * 1.3); c.fillStyle = T.grad(c, 0, -10, 0, 400, [`rgba(143,216,208,${.13 + .06 * sin(t * .7 + i)})`, 'rgba(143,216,208,0)']); c.fill(poly([[x, -10], [x + q, -10], [x + q * 2.4 + 34, 410], [x + 8, 410]])); } c.restore();
      const beat = Math.max(0, sin(t * 2.1)) ** 3; T.glow(c, 246, 280, 120 + beat * 40, '#ff4a18', .5 + beat * .35); fill(c, `M244 146 L247 190 L243.6 240 L247.4 300 L244 360 L246 404 L248.6 360 L250 300 L247 240 L249.6 190 Z`, '#ff8a34', true); T.sparks(c, t, 9, 246, 330, 30, 170, { speed: .3 }); T.glow(c, 246, 396, 110, '#ff5a1c', .4 + beat * .3);
      for (const [x0, y0, x1, y1] of [[148, 176, 344, 336], [344, 176, 148, 336]]) { const m = x1 > x0 ? 1 : -1; K.thing(c, 'chains', { x: -118, y: -100, w: 236, h: 200 }, 1, g => { const n = 15; for (const odd of [1, 0]) for (let i = 0; i <= n; i++) { if (i % 2 !== odd) continue; const k = i / n, dy = cos(k * PI) * 15 * PI / 16; at(g, lerp(-98, 98, k), lerp(-80, 80, k) + sin(k * PI) * 14, Math.atan2(160 + dy * 6, 196), q => { if (odd) { line(q, 'M-12 0 L12 0', INK, 9, 'butt'); line(q, 'M-12 0 L12 0', '#626a73', 5, 'butt'); line(q, 'M-11 -1.2 L11 -1.2', '#a3abb2', 1.4, 'butt'); } else { line(q, oval(0, 0, 11.4, 6), INK, 8.4); line(q, oval(0, 0, 11.4, 6), '#6f7780', 4.6); line(q, 'M-9.4 -4.4 Q0 -8 9.4 -4.4', '#a3abb2', 1.4); } }); } }, 246 + beat * sin(t * 60) * 1.4, 256 - beat * 2, { flip: m < 0, r: beat * sin(t * 47) * .006 }); }
      const x = 250, y = 452, b = sin(t * 1.1) * 2, S = 1.5; c.save(); c.beginPath(); c.rect(0, 414, w, 100); c.clip(); K.fig(c, 'foeArt', 'tharn', x + sin(t * 2) * 3, 376, S, { t, speed: .32, sy: -.4, sk: sin(t * 1.7) * .05, flat: '#04101a', a: .5, res: .5 }); c.restore(); ripples(c, t, w, 386, 500, 30, SEA.pale, .5);
      c.save(); c.beginPath(); c.rect(-20, -20, w + 40, 440 + b); c.clip(); K.fig(c, 'foeArt', 'tharn', x, y + b, S, { t, speed: .32, talk: 4, pose: { lean: .13, tilt: .16 }, mul: ['#2a4a54', .5], lit: [1, '#8fe0d8', .4], edge: [0, -1.8, '#ff9a5a', .85] }); c.restore(); T.glow(c, x + 56, y - 142, 60, '#ffe9a0', .4 + .1 * sin(t * 3));
      c.fillStyle = '#0c2a33'; const f = [[x - 86, 440]]; for (let i = 0; i <= 28; i++) f.push([x - 86 + i * 6.2, 418 + b + sin(i * 1.1 + t * 3) * 2 + Math.abs(i - 14) * .24]); f.push([x + 88, 440]); c.fill(poly(f)); for (let i = 0; i < 3; i++) { const k = round1(t * .3 + i / 3); c.globalAlpha = .6 * (1 - k); line(c, oval(x, 422 + b, 72 + k * 100, 9 + k * 15), SEA.pale, 2.2 * (1 - k * .6), 'butt', true); } c.globalAlpha = 1;
      for (let i = 0; i < 7; i++) { const k = round1(t * .5 + i * .21), dx = [120, 206, 318, 372, 40, 446, 164][i]; if (k < .8) { c.globalAlpha = .7; fill(c, `M${dx - .9} ${50 + k * k * 540} L${dx} ${38 + k * k * 540} L${dx + .9} ${50 + k * k * 540} Z`, '#a8e4dc', true); } else { const q = (k - .8) * 5; c.globalAlpha = .8 * (1 - q); line(c, oval(dx, 404 + i * 9, 4 + q * 16, 1.6 + q * 4.4), SEA.pale, 1.6, 'butt', true); } } c.globalAlpha = 1;
      const o = { mul: ['#16303c', .7], edge: [-1.4, -.8, '#ffc08a', .9], lit: [-1, '#ff9a4a', .5] }; T.glow(c, 366, 462, 70 * T.glimmer(t), '#ff9a3a', .75); K.fig(c, 'heroArt', 'maren', 420, 492, 1.06, { t, flip: true, ...o }); K.fig(c, 'folk', 'nibember', 360, 500, .92, { t, pose: { tilt: -.12 }, flip: true, ...o }); T.fog(c, K, t, 372, 60, '#2a5a60', .4, 8, 21);
    },
    front(c, w, h) { T.night(c, w, h, 250, 290, 190, 420, '#020609', .74, 1.1); }
  };
  /* A picture made of little stones: paint it first, then lay it stone by stone. Many have fallen out. */
  const tiles = (c, r, w, h, q, gap, paint) => {
    const k = canvas(Math.ceil(w), Math.ceil(h)), g = k.getContext('2d', { willReadFrequently: true }); paint(g); const D = g.getImageData(0, 0, k.width, k.height).data, n = B.noise(r, Math.ceil(w / q) + 1, Math.ceil(h / q) + 1, [[9, 1], [3, .5]]), W = Math.ceil(w / q) + 1; c.fillStyle = '#17120f'; c.fillRect(-10, -10, w + 20, h + 20); T.wash(c, r, -10, -10, w + 20, h + 20, ['#0e0a0a', '#1c1613', '#2a211b'], { size: 50 });
    for (let y = 0, j = 0; y < h; y += q, j++) for (let x = 0, i = 0; x < w; x += q, i++) { const m = n[j * W + i]; if (m > .78 || r() < .008 || gap(x, y)) continue; const p = ((Math.min(k.height - 1, Math.floor(y + q / 2)) * k.width) + Math.min(k.width - 1, Math.floor(x + q / 2))) * 4, v = (r() - .5) * 26 - Math.max(0, m - .58) * 90, z = () => (r() - .5) * 1.7, col = e => clamp(e + v, 0, 255) | 0; c.fillStyle = `rgb(${col(D[p])},${col(D[p + 1])},${col(D[p + 2])})`; c.beginPath(); c.moveTo(x + .9 + z(), y + .9 + z()); c.lineTo(x + q - .9 + z(), y + .9 + z()); c.lineTo(x + q - .9 + z(), y + q - .9 + z()); c.lineTo(x + .9 + z(), y + q - .9 + z()); c.fill(); if (r() < .24) { c.fillStyle = 'rgba(255,240,214,.16)'; c.fillRect(x + 1.2, y + 1.2, q - 2.6, 1); } } k.width = k.height = 0;
  };
  X.mosaic = {
    sound: 'stone', pan: [-1, 0],
    still(c, w, h, r) {
      const shape = (g, col, ...p) => { g.fillStyle = col; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
      tiles(c, r, w, h, 5, (x, y) => Math.hypot((x - 296) / 1.4, y - 24) < 13 || Math.hypot(x - 60, (y - 196) / .8) < 18 || Math.hypot(x - 476, y - 66) < 15, g => {
        g.fillStyle = '#5a4526'; g.fillRect(0, 0, w, h); for (let i = 0; i < 22; i++) { const a = -PI + i / 22 * TAU; shape(g, i % 2 ? '#8a6a34' : '#6a5029', [386, 96], [386 + cos(a) * 600, 96 + sin(a) * 600], [386 + cos(a + .29) * 600, 96 + sin(a + .29) * 600]); } g.fillStyle = '#c0923e'; g.beginPath(); g.arc(390, 84, 80, 0, TAU); g.fill(); g.fillStyle = '#2c1a1c'; g.beginPath(); g.arc(390, 84, 71, 0, TAU); g.fill();
        g.fillStyle = '#1f3c46'; g.fillRect(0, 0, w, 15); g.fillRect(0, h - 15, w, 15); g.fillRect(w - 15, 0, 15, h); g.fillRect(0, 0, 15, h); for (let x = 4; x < w; x += 22) { shape(g, '#a08a5c', [x, 11], [x + 6, 4], [x + 12, 11]); shape(g, '#a08a5c', [x, h - 11], [x + 6, h - 4], [x + 12, h - 11]); }
        // hearth after hearth goes dark, and every fire goes to the same mouth
        [[56, 84], [136, 58], [216, 84]].forEach(([x, y]) => { shape(g, '#5e2a22', [x - 34, y + 3], [x, y - 32], [x + 34, y + 3]); g.fillStyle = '#7d7466'; g.fillRect(x - 26, y, 52, 38); shape(g, '#120c0c', [x - 12, y + 38], [x - 12, y + 16], [x, y + 8], [x + 12, y + 16], [x + 12, y + 38]); for (const [a, b, col] of [[9, 0, '#9c2f18'], [5, 2, '#d8691f'], [2, 3.4, '#f0b848']]) { g.strokeStyle = col; g.lineWidth = a * 1.8; g.lineCap = 'butt'; g.beginPath(); g.moveTo(x + 10, y + 28); g.bezierCurveTo(x + 66, y + 64, 296, 136, 366, 104); g.stroke(); } });
        // the king himself
        shape(g, '#1a1014', [312, h], [336, 140], [356, 128], [424, 128], [446, 140], [470, h]); shape(g, '#5a3460', [318, h], [342, 146], [438, 146], [464, h]); shape(g, '#a0302a', [338, h], [358, 136], [422, 136], [444, h]); g.fillStyle = '#b08a3c'; g.fillRect(383, 146, 12, 100); g.fillRect(350, 176, 80, 10); for (const m of [-1, 1]) shape(g, '#8a7a56', [390 + m * 40, 134], [390 + m * 66, 118], [390 + m * 60, 146]);
        shape(g, '#1a1014', [342, 74], [438, 74], [440, 116], [422, 146], [390, 156], [358, 146], [340, 116]); shape(g, '#d8bd90', [350, 76], [430, 76], [430, 114], [414, 140], [390, 148], [366, 140], [350, 114]); shape(g, '#3a2420', [350, 104], [366, 112], [386, 108], [404, 112], [430, 104], [424, 140], [404, 158], [388, 164], [370, 156], [354, 138]); shape(g, '#120808', [364, 116], [386, 112], [398, 118], [390, 132], [370, 130]); shape(g, '#e08a2c', [366, 118], [384, 115], [392, 120], [384, 128], [372, 126]);
        shape(g, '#1a1014', [352, 82], [388, 90], [424, 82], [424, 90], [390, 99], [354, 90]); for (const x of [362, 398]) shape(g, '#f0d070', [x, 92], [x + 16, 95], [x + 13, 100], [x + 2, 98]); shape(g, '#e0b040', [348, 76], [340, 26], [360, 52], [372, 14], [390, 48], [408, 14], [420, 52], [440, 26], [432, 76]); for (const x of [360, 385, 410]) { g.fillStyle = '#7a1c1c'; g.fillRect(x, 58, 9, 9); }
      });
      for (const p of [[[300, -4], [288, 34], [304, 60], [292, 96], [306, 128]], [[60, 247], [78, 206], [70, 180], [92, 160]], [[470, 60], [452, 84], [466, 112], [450, 140]], [[180, -4], [174, 30], [190, 52]]]) { line(c, path(p), '#0c0808', 3.4, 'butt'); c.save(); c.translate(1.6, .8); line(c, path(p), 'rgba(255,226,180,.16)', 1, 'butt', true); c.restore(); }
    },
    live(c, t, w, h, K) {
      // a lamp goes along the wall. The rest stays dark, only he looks back.
      const x = 236 + sin(t * .5 + .3) * 176, y = 112 + sin(t * .8) * 28, f = T.glimmer(t), e = clamp(1 - Math.abs(x - 372) / 200, 0, 1); T.night(c, w, h, x, y, 100, 360, '#050304', .86); T.glow(c, x, y, 200 * f, '#ffb45c', .3); T.glow(c, x, y, 70 * f, '#ffd9a0', .14);
      c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < 30; i++) { const px = chance(i) * w, py = chance(i, 1) * h, k = Math.max(0, sin(t * 2.4 + i * 1.9)) ** 3 * clamp(1 - Math.hypot(px - x, py - y) / 170, 0, 1); if (k > .05) { c.globalAlpha = k * .8; c.fillStyle = '#ffe9b8'; c.fillRect(px - 2.4, py - 2.4, 4.8, 4.8); } } c.restore();
      const q = .5 + .5 * sin(t * 3), k = .35 + e * .65; T.glow(c, 380, 121, 34 + q * 14, '#ff6a1c', .8 * k); for (const X of [370, 406]) { T.glow(c, X, 96, 15, '#ffd060', .9 * k); c.globalAlpha = k; fill(c, `M${X - 7} 93 L${X + 8} 96 L${X + 5} 99.6 L${X - 5} 98 Z`, '#fff0b8', true); c.globalAlpha = 1; } for (const [X, Y] of [[56, 84], [136, 58], [216, 84]]) for (let i = 0; i < 4; i++) { const z = round1(t * .28 + i / 4 + X * .01), [u, v] = bez([[X + 10, Y + 28], [X + 66, Y + 64], [296, 136], [372, 110]], z); T.glow(c, u, v, 15, '#ff9a3a', sin(z * PI) * .8 * k); }
      T.dust(c, K, t * .4, 5, 40, w - 40, 240, '#6a5a4c', 12, .3);
    },
    front(c, w, h) { T.night(c, w, h, 250, 120, 200, 360, '#040203', .5, .7); }
  };
  X.door = {
    sound: 'stone', pan: [1, .2], shake: () => .1,
    sky(c, w, h, r) { T.sky(c, w, h, ...SEA.sky); T.wall(c, r, -10, -10, w + 20, 240, '#22393f', { row: 27, ow: 0, damp: 16 }); T.night(c, w, h, 350, 130, 90, 360, '#03070b', .8, .9); },
    still(c, w, h, r, K) {
      const J = poly([[232, 228], [232, 96], [244, 50], [274, 16], [314, -4], [392, -4], [432, 16], [462, 50], [474, 96], [474, 228]]); piece(c, J, '#4a5a60', { ow: 7, dx: 9, dy: 6, in: g => { for (let i = 0; i < 9; i++) { const a = PI + (i + .5) / 9 * PI; line(g, `M${353 + cos(a) * 92} ${98 + sin(a) * 86} L${353 + cos(a) * 128} ${98 + sin(a) * 116}`, '#0c1419', 3, 'butt'); } for (let y = 128; y < 226; y += 32) line(g, `M230 ${y} L262 ${y + 3} M444 ${y} L476 ${y - 2}`, '#0c1419', 3, 'butt'); } });
      const D = poly([[256, 228], [256, 98], [266, 62], [290, 34], [322, 18], [384, 18], [416, 34], [440, 62], [450, 98], [450, 228]]); c.save(); c.lineJoin = 'round'; c.strokeStyle = '#0a070b'; c.lineWidth = 6; c.stroke(D); c.clip(D); T.sky(c, w, h, [0, '#160507'], [.3, '#5a120c'], [.62, '#c8421a'], [.92, '#ffab44'], [1, '#ffab44']); T.crags(c, r, [[286, 214, 70, 120, .1], [424, 214, 80, 134, -.1], [352, 200, 60, 50, 0]], '#1c0a0c', '#a83a1c'); pit(c, r, 353, 226, 196, 6, { step: 13, col: '#8a4a34', deep: '#d8501e' }); T.teeth(c, r, w, 22, 50, '#120608', 26, 0); c.restore();
      // the wings stand open
      for (const m of [-1, 1]) { const q = 353 + m * 98, i = 353 + m * 60, W = poly([[q, 58], [i, 28], [i, 240], [q, 228]]); c.save(); c.lineJoin = 'round'; c.strokeStyle = '#0a070b'; c.lineWidth = 6; c.stroke(W); c.clip(W); c.fillStyle = m < 0 ? '#3c3234' : '#4a3c3a'; c.fill(W); for (let k = 0; k < 4; k++) line(c, `M${lerp(q, i, k / 4)} 0 L${lerp(q, i, k / 4)} 240`, '#1a1214', 2, 'butt'); c.restore(); for (const y of [74, 132, 190]) { c.fillStyle = '#0a070b'; c.fill(poly([[q, y + 9], [i, y - 1], [i, y + 14], [q, y + 22]])); c.fillStyle = '#5a626a'; c.fill(poly([[q, y + 11], [i, y + 1.4], [i, y + 11.4], [q, y + 19.4]])); for (const k of [.22, .5, .78]) disc(c, lerp(q, i, k), lerp(y + 15, y + 6, k), 2.4, 2.8, '#8b939b', { ow: 1.4, dx: .8, dy: .8, w: .7 }); } }
      T.land(c, r, w, h, 214, [[2, 60, 1]], '#2f4348', { stones: 24, bones: 9, cracks: 8, deep: .5, lit: ['#ff7a34', .3, 20] }); T.glow(c, 353, 226, 150, '#ff7a2a', .6); for (let i = 0; i < 9; i++) at(c, 268 + i * 5 + r() * 130, 224 + r() * 12, r() * 3, g => { line(g, oval(0, 0, 7, 4.4), INK, 5.4); line(g, oval(0, 0, 7, 4.4), '#6f7780', 2.6); });
    },
    live(c, t, w, h, K) {
      T.glow(c, 353, 150, 150 + sin(t * 1.5) * 16, '#ff6a24', .5); T.smoke(c, K, 372, 150, t, { col: '#1c0a0c', H: 130, wind: -20, s: .8, a: .5 }); T.eyes(c, t, [[322, 118, .8, .2], [386, 130, .7, .6], [352, 96, .55, .9]], '#ffd060', .9); T.sparks(c, t, 26, 353, 214, 170, 180, { speed: .24, dx: -80 });
      const go = round1(t * .07), air = { mul: ['#1c2030', .66], lit: [1, '#ff8a3a', .7], edge: [1.5, -.6, '#ffb478', .95] }; [['folk', 'nibember', 0, .74], ['heroArt', 'maren', .34, .82], ['heroArt', 'alder', .7, .74]].forEach(([set, id, q, s], i) => { const k = clamp(.8 - q + go * .4, 0, 1), x = 222 + k * 150, y = 237 - k * 26, z = s * (1.12 - k * .34); T.shade(c, x, y, 18 * z, .4, 4); if (id === 'nibember') T.glow(c, x + 16, y - 24, 44, '#ffb45a', .7); K.fig(c, set, id, x, y, z, { t, anim: 'walk', speed: .9, ph: i * .27, ...air }); });
      // the water stands like a wall, because he says so
      const E = y => 74 + sin(y * .05 + t * 2.2) * 7 + sin(y * .11 - t * 3) * 3 + sin(y * .3 + t * 7) * 1.2 - y * .1, edge = []; for (let y = -14; y <= h + 14; y += 7) edge.push([E(y), y]); const d = poly([[-14, -14], ...edge, [-14, h + 14]]); c.save(); c.globalAlpha = .93; c.fillStyle = T.grad(c, 0, 0, 84, 0, ['#05161d', '#0c3a44', '#1f6a70']); c.fill(d); c.globalAlpha = 1; c.clip(d);
      for (let i = 0; i < 4; i++) { const k = round1(t * .06 + i / 4), y = h + 20 - k * (h + 40); K.fig(c, 'foeArt', 'skeleton', 18 + (i % 2) * 26 + sin(t * .7 + i) * 6, y + 30, .5, { t, speed: .3, flat: '#06222a', r: sin(t * .5 + i * 2) * .7, a: .8, res: .6 }); } for (let i = 0; i < 9; i++) { const y = round1(t * .2 + i * .117) * (h + 40) - 20, x = 8 + chance(i) * 46; fill(c, `M${x} ${y - 13} L${x + 2} ${y} L${x} ${y + 13} L${x - 1.6} ${y} Z`, 'rgba(160,232,224,.45)', true); } for (let i = 0; i < 8; i++) { const k = round1(t * .3 + chance(i)), x = 14 + chance(i, 1) * 52 + sin(t * 3 + i) * 3; line(c, oval(x, h - k * (h + 10), 1.4 + chance(i, 2) * 2.4, 1.4 + chance(i, 2) * 2.4), 'rgba(170,236,228,.7)', 1, 'butt', true); } c.restore();
      line(c, path(edge), '#04141a', 7, 'round', true); line(c, path(edge), '#9fe8de', 2.8, 'round', true); for (let i = 0; i < 26; i++) { const e = t * (1 + chance(i) * .7) + chance(i, 1), k = e % 1, y = chance(i, Math.floor(e) % 40) * h, x = E(y), q = .5 + chance(i, 2), X = x + k * 34 * q, Y = y - 10 * q * k + k * k * 30; c.globalAlpha = 1 - k; fill(c, `M${X - 3.4 * q} ${Y - .8} L${X + 3 * q} ${Y - 1 * q} L${X + 1.4 * q} ${Y + 1.4 * q} Z`, '#bff2ea', true); } c.globalAlpha = 1;
      T.shade(c, 136, 236, 50, .44); const push = sin(t * 5) * .9; K.fig(c, 'foeArt', 'tharn', 138 + push, 240, .96, { t, speed: .4, talk: 4.2, flip: true, pose: { lean: .12, an: [1.35, .35, 2.6], af: [1.7, .1, 2] }, mul: ['#26404a', .5], lit: [-1, '#ff8a3a', .5], edge: [-1.5, -.9, '#ffb478', .92] });
    },
    front(c, w, h) { T.night(c, w, h, 290, 140, 190, 380, '#020508', .66, .7); }
  };

  /* ================= Warm ================= */
  /* Burnt down to ash from the upper left: what is above the edge is gone, and the edge still glows. k: 0 whole, 1 gone */
  const crumble = (s, k, mem) => {
    const g = s.img.getContext('2d'), w = s.img.width, h = s.img.height, u = w / 100, n = mem.ash || (mem.ash = B.noise(rng(8), w, h, [[u * 17, 1], [u * 6, .8], [u * 2.2, .5], [u * .8, .3]])), D = g.getImageData(0, 0, w, h), p = D.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (!p[i + 3]) continue; const e = x / w * .56 + y / h * .44 + (n[y * w + x] - .5) * .62 - k; if (e < 0) p[i + 3] = 0; else if (e < .008) { p[i] = 255; p[i + 1] = 206; p[i + 2] = 110; } else if (e < .02) { p[i] = 226; p[i + 1] = 92; p[i + 2] = 30; } else { const a = clamp(1 - (e - .02) / .3, 0, 1) * .86, l = (p[i] * .3 + p[i + 1] * .5 + p[i + 2] * .2) * .8 + 34; p[i] += (l * 1.02 - p[i]) * a; p[i + 1] += (l * .97 - p[i + 1]) * a; p[i + 2] += (l - p[i + 2]) * a; } }
    g.putImageData(D, 0, 0); return s;
  };
  X.ash = {
    sound: 'fizz', pan: [-1, .3],
    sky(c, w, h, r) { T.rock(c, r, -10, -10, w + 20, h + 20, '#2e2832', { cracks: 12, chunks: 10 }); T.night(c, w, h, 210, 170, 90, 330, '#060409', .88, .8); },
    still(c, w, h, r, K) {
      for (const [x, q] of [[18, 20], [118, 15], [318, 16], [400, 22]]) { const L = [], R = []; for (let y = -10; y <= h; y += 26) { L.push([x - q * (.8 + r() * .3), y]); R.push([x + q * (.8 + r() * .3), y]); } c.fillStyle = '#17121b'; c.fill(poly([...L, ...R.slice().reverse()])); c.fillStyle = 'rgba(255,150,70,.1)'; c.fill(poly([...R, ...R.slice().reverse().map(([u, v]) => [u - 5, v])])); } T.teeth(c, r, w, 0, 50, '#0c090f', 34, 0);
      K.prop(c, 'throne', 206, 208, .78, { stiff: true, mul: ['#2a2234', .78], edge: [0, -1, '#ff9a5a', .4] }); T.land(c, r, w, h, 198, [[2, 60, 1]], '#453d44', { stones: 26, bones: 7, cracks: 8, deep: .5 }); T.glow(c, 230, 206, 190, '#ff9a3a', .4); for (const [x, q] of [[104, 40], [160, 26], [54, 24]]) { c.fillStyle = '#0c090d'; c.fill(poly([[x - q - 2, 242], [x - q * .5, 242 - q * .42], [x - q * .1, 242 - q * .62], [x + q * .4, 242 - q * .4], [x + q + 2, 242]])); c.fillStyle = '#6c646a'; c.fill(poly([[x - q, 242], [x - q * .5, 243 - q * .38], [x - q * .1, 243 - q * .56], [x + q * .4, 243 - q * .35], [x + q, 242]])); c.fillStyle = '#4a4249'; c.fill(poly([[x + q * .1, 242], [x - q * .1, 243 - q * .56], [x + q * .4, 243 - q * .35], [x + q, 242]])); }
    },
    live(c, t, w, h, K) {
      // he goes from the horns down, and it does not seem to trouble him
      const f = T.glimmer(t), gone = clamp((t - 1) / 9, 0, 1) * 18, i = Math.min(17, Math.floor(gone)), part = gone - i, x = 112, y = 238, s = .84, hy = y + sin(t * 1.1) * .8, sway = { sy: 1 + sin(t * 1.1) * .006 }, him = n => K.keep('him' + n, () => { const a = LS.foeArt.malgrath, p = LS.rig.pose('idle', .3, a); Object.assign(p, { lean: .12, tilt: .14, an: [1.2, .3, 2], af: [1.5, .2, 2] }); const z = cutout(a.box, s * K.u, 1, g => a.draw(g, p, 0), { rim: 2 }); return crumble(z, .27 + n / 18 * .13, K.mem); }); T.glow(c, 214, 180, 130 * f, '#ffa83a', .55); T.shade(c, x, y - 2, 56, .44); K.put(c, him(i + 1), x, hy, sway); K.put(c, him(i), x, hy, { ...sway, a: 1 - part }); // what crumbles away fades, it does not jump
      for (let i = 0; i < 60; i++) { const e = round1(t * (.15 + chance(i) * .12) + chance(i, 1)), a = chance(i, 2) * TAU, u = x - 40 + cos(a) * 66 * chance(i, 3) - e * 10, v = y - 128 + sin(a) * 60 * chance(i, 3), z = 1 + chance(i, 4) * 2.2; c.globalAlpha = sin(e * PI) * .95; at(c, u - e * e * 70 + sin(t * 1.4 + i) * 7, v - e * 84, a + t * 1.4, g => fill(g, `M${-z} ${-z * .4} L0 ${-z} L${z * 1.2} ${-z * .1} L${z * .3} ${z * .8} Z`, e < .22 ? '#ffb45a' : ['#8a8086', '#6a6068', '#a89ea2'][i % 3], true)); } c.globalAlpha = 1;
      const o = { mul: ['#26223a', .5], lit: [-1, '#ffb45a', .62], edge: [-1.5, -.8, '#ffd49a', .92] }; T.shade(c, 292, 236, 36, .4); K.fig(c, 'folk', 'nibember', 290, 239, 1.32, { t, flip: true, pose: { tilt: .03, af: [1.95, .15, PI] }, ...o }); T.glow(c, 234, 164, 46 * f, '#fff0b0', .85); T.shade(c, 380, 236, 34, .4); K.fig(c, 'heroArt', 'maren', 380, 238, 1.14, { t, flip: true, ...o });
    },
    front(c, w, h) { T.night(c, w, h, 214, 160, 130, 330, '#050307', .7, .8); }
  };
  /* A fire on its way home: a small comet with a long, thin tail. a: where it flies to */
  const comet = (c, x, y, s, a, t, i) => { const q = 1 + sin(t * 17 + i * 2) * .16, L = 40 * s, w = 4.6 * s * q; T.glow(c, x, y, 20 * s, '#ff9a3a', .8); c.save(); c.translate(x, y); c.rotate(a); for (const [k, z, col] of [[1, 1, '#c8401a'], [.72, .7, '#ff8f2a'], [.42, .42, '#ffdf8a']]) { c.fillStyle = col; c.beginPath(); c.moveTo(w * 1.3 * z, 0); c.quadraticCurveTo(0, w * 1.2 * z, -L * .3 * k, w * .7 * z); c.lineTo(-L * .55 * k, w * .9 * z * (1 + .3 * sin(t * 23 + i))); c.lineTo(-L * .6 * k, w * .2 * z); c.lineTo(-L * k, sin(t * 13 + i) * w * .5); c.lineTo(-L * .56 * k, -w * .3 * z); c.lineTo(-L * .42 * k, -w * .95 * z); c.lineTo(-L * .24 * k, -w * .7 * z); c.quadraticCurveTo(0, -w * 1.2 * z, w * 1.3 * z, 0); c.fill(); } c.restore(); };
  X.release = {
    sound: 'blaze', pan: [-1, 1], shake: () => .1,
    sky(c, w, h, r) { T.rock(c, r, -10, -10, w + 20, h + 20, '#362d3a', { cracks: 14, chunks: 14 }); T.glow(c, 480, -20, 260, '#d8dcd8', .55); T.night(c, w, h, 330, 90, 170, 420, '#060409', .8, .8); },
    still(c, w, h, r, K) {
      T.beams(c, r, 486, -40, 460, 10, '#d8dccc', .4, PI * .5, PI * .95); T.teeth(c, r, w, -4, 56, '#100c14', 38, 3); flight(c, r, [578, 44], [196, 216], 22, '#5a4f58', 54); T.land(c, r, w, h, 210, [[2, 60, 1]], '#3e363e', { stones: 30, bones: 8, cracks: 8, deep: .5, lit: ['#ff9a4a', .3, 24] }); K.prop(c, 'throne', 46, 216, .56, { stiff: true, mul: ['#2a2234', .7], lit: [1, '#ff9a4a', .5] });
    },
    live(c, t, w, h, K) {
      T.glow(c, 62, 184, 110, '#ff8a34', .55); const P = [[56, 204], [170, 40], [330, 150], [560, -60]], n = 34, S = []; for (let i = 0; i < n; i++) { const k = round1(t * (.12 + chance(i) * .06) + chance(i, 1)), z = chance(i, 2) - .5, [x, y] = bez(P, k), [x1, y1] = bez(P, Math.min(1, k + .02)), g = sin(k * PI); S.push([(.62 + chance(i, 3) * .7) * (1 - k * .5) * Math.min(1, k * 9 + .1), x + z * 60 * g + sin(t * 2 + i) * 4, y + z * 130 * g + cos(t * 2.6 + i) * 4, Math.atan2(y1 - y, x1 - x), i]); } S.sort((a, b) => a[0] - b[0]);
      for (const [s, x, y, a, i] of S) comet(c, x, y, s, a, t, i); T.sparks(c, t, 26, 90, 210, 160, 200, { dx: 190, speed: .3 });
      const o = m => ({ mul: ['#221e34', .62], lit: [m, '#ffa04a', .7], edge: [m * 1.5, -1.1, '#ffc88a', .95] }); [['heroArt', 'maren', 308, 234, 1.06, -1], ['folk', 'nibember', 364, 240, .98, 1], ['heroArt', 'wren', 422, 234, 1.04, -1], ['heroArt', 'cinder', 484, 236, .94, 1]].forEach(([set, id, x, y, s, m], i) => { T.shade(c, x, y, 24, .4); K.fig(c, set, id, x, y - Math.max(0, sin(t * 2.6 + i * 1.9)) * 2, s, { t, ph: i * .24, flip: m < 0, pose: { tilt: -.12 }, ...o(-1) }); });
    },
    front(c, w, h, r) { T.night(c, w, h, 300, 120, 200, 420, '#050307', .6, .6); T.thorns(c, r, w, h, '#060409', .7, [-1]); }
  };
  /* houses in the night, from the coast to the mountains: [scenery, x, y, size, height of its window] */
  const HOMES = [['cottage_snow', 316, 128, .42, 16], ['lodge', 392, 136, .46, 18], ['cottage', 60, 176, .56, 20], ['cabin', 150, 186, .6, 18], ['lodge', 246, 176, .5, 18], ['windmill', 470, 170, .56, 26], ['cottage', 556, 178, .5, 18], ['keep', 660, 188, .72, 34], ['cottage', 764, 184, .52, 18], ['cottage_snow', 846, 180, .5, 18], ['cabin', 934, 184, .56, 18], ['cottage_snow', 112, 228, .7, 24], ['cottage', 330, 224, .68, 24], ['cabin', 500, 230, .74, 22], ['cottage', 824, 232, .68, 24], ['lodge', 930, 234, .7, 22]];
  const NIGHT = { mul: ['#20264a', .9] };
  X.lights = {
    sound: 'star', pan: [-1, .2],
    sky(c, w, h, r, K) { T.sky(c, w, h, [0, '#05060d'], [.3, '#0e1322'], [.55, '#232a42'], [1, '#232a42']); T.stars(c, r, 150, w, 120); T.moon(c, K, 884, 36, 19, '#c8c6b4', .4); },
    clouds: () => [T.sheet(53, 0, 76, 5, { top: '#080a13', mid: '#161b2c', low: '#46506c', full: .46, big: 80, w: 760 }), T.sheet(11, 60, 40, 9, { top: '#12172a', mid: '#262d44', low: '#5a6480', full: .4, big: 50, w: 520, o: .7 })],
    still(c, w, h, r, K) {
      T.crags(c, r, [[40, 134, 220, 84, .1], [170, 136, 210, 104, -.1], [316, 136, 230, 122, .06], [470, 138, 230, 92, .1], [640, 136, 210, 74, -.1], [800, 138, 220, 82, .1], [950, 136, 200, 66, -.1]], '#1c2338', '#7a86a4', undefined, { snow: true }); T.land(c, r, w, h, 124, [[7, 90, 1]], '#28324a', { ow: 3, stones: 10 }); for (let i = 0; i < 52; i++) K.prop(c, i % 6 ? 'pine_snow' : 'dead', 4 + i * 19.4 + r() * 10, 130 + r() * 9 + sin(i) * 4, .26 + r() * .14, { seed: i % 7, flat: i % 2 ? '#111727' : '#171e30' });
      T.land(c, r, w, h, 158, [[8, 120, 2], [3, 40, 1]], '#2e3a50', { ow: 3, stones: 24, tufts: 30 }); T.land(c, r, w, h, 204, [[7, 150, .4]], '#34415a', { ow: 3, stones: 34, tufts: 50, deep: .5 }); T.road(c, r, [[660, 190, 5], [640, 208, 8], [560, 222, 10], [690, 240, 14], [700, 262, 22]], '#4a566e', { ink: '#141a2a' }); for (const [id, x, y, s] of HOMES) K.prop(c, id, x, y, s, { seed: 4, stiff: id !== 'windmill', ...NIGHT });
    },
    live(c, t, w, h, K) {
      HOMES.forEach(([id, x, y, s, wy], i) => {
        const on = 1 + ((i * 7) % HOMES.length) * .24, k = clamp((t - on) * 2.2, 0, 1); if (t > on - 1.5 && k < 1) { const at2 = q => [lerp(330, x, q), lerp(24, y - wy * s, q) - sin(q * PI) * 50], q = clamp((t - on + 1.5) / 1.5, 0, 1) ** 1.3, [px, py] = at2(q), [ax, ay] = at2(Math.max(0, q - .03)); comet(c, px, py, .9, Math.atan2(py - ay, px - ax), t, i); }
        if (k > 0) { const f = T.glimmer(t, i); K.prop(c, id, x, y, s, { seed: 4, a: k, stiff: id !== 'windmill', mul: ['#30365a', .7], under: ['#ff9f3e', .85] }); T.glow(c, x, y - wy * s, (56 * s + 14) * f * (1 + (1 - k) * 1.6), '#ffb04a', .9 * k); T.glow(c, x, y + 4, 70 * s, '#ff9a3a', .4 * k); c.globalAlpha = k; T.smoke(c, K, x + 16 * s, y - 84 * s, t + i * 2, { col: '#3a425a', H: 60 * s + 20, wind: 26, s: .34 * (s + .5), a: .42 * k, n: 6 }); c.globalAlpha = 1; }
      });
      T.ash(c, t, 90, w, h, { cols: ['#c8d0dc', '#98a2b6', '#e4e8ec'], speed: .09, wind: 14, s: .62, a: .8 });
    },
    front(c, w, h) { T.night(c, w, h, w / 2, h * .6, 330, 760, '#04050c', .66, .42); }
  };
  /* people who go home: like the march, but unhurried, and the other way round */
  const HOMEWARD = ['glad_chair', 'glad_hen', 'wave', 'glad_bundle', 'kid', 'glad_wash', 'glad_clock', 'wave', 'kid'];
  X.homeward = {
    sound: 'flag', pan: [1, .2],
    sky(c, w, h, r) { T.sky(c, w, h, [0, '#2f78b4'], [.3, '#62a2d0'], [.52, '#b4cfd4'], [.64, '#f0deac'], [1, '#f0deac']); T.glow(c, 850, 112, 260, '#ffe2a0', .7); T.beams(c, r, 850, 118, 460, 10, '#ffe6b0', .12, PI * 1.08, PI * 1.9); },
    clouds: () => [T.sheet(61, -10, 88, 6, { top: '#7f9ab4', mid: '#bccbd6', low: '#fbeccb', full: .4, big: 90, w: 720 })],
    still(c, w, h, r, K) {
      const mist = (y, a) => { c.fillStyle = T.grad(c, 0, y - 34, 0, y + 12, ['rgba(214,196,156,0)', `rgba(214,196,156,${a})`, 'rgba(214,196,156,0)']); c.fillRect(-10, y - 34, w + 20, 46); }; T.crags(c, r, [[70, 146, 260, 96, .1], [230, 146, 230, 74, -.1], [400, 144, 200, 58, .1]], '#7690a4', '#c6ccbc'); mist(146, .5); T.land(c, r, w, h, 130, [[8, 110, 1]], '#6f9448', { ow: 3 }); for (let i = 0; i < 44; i++) K.prop(c, i % 5 ? 'pine' : 'dead', 4 + i * 23 + r() * 10, 138 + r() * 7, .3 + r() * .14, { seed: i % 7, flat: i % 2 ? '#3f6a3c' : '#558444' });
      const dawn = { edge: [-1, -1, '#fff0c4', .5] }; K.prop(c, 'keep', 912, 154, .6, { seed: 4, ...dawn }); K.prop(c, 'lodge', 812, 156, .42, { seed: 2, ...dawn }); K.prop(c, 'cottage', 744, 158, .4, { seed: 5, ...dawn }); mist(152, .42); T.land(c, r, w, h, 152, [[4, 130, .3]], '#86a84a', { tufts: 80, stones: 24, lit: ['#ffe2a0', .3, 16] }); const top = T.top; c.save(); const d = poly([...Array.from({ length: 60 }, (_, i) => [i * 17.4 - 14, top(i * 17.4 - 14, 170, [[4, 130, .3]])]), [w + 20, h + 20], [-20, h + 20]]); c.lineJoin = 'round'; c.strokeStyle = '#5c4426'; c.lineWidth = 4; c.stroke(d); c.clip(d); T.wash(c, r, -20, 160, w + 40, 80, ['#b08a54', '#c49c62', '#d6b070', '#e4c284'], { size: 34, sq: 3 }); for (let i = 0; i < 16; i++) { const x = r() * w, y = 178 + r() * 40; c.fillStyle = 'rgba(226,206,160,.55)'; c.fill(oval(x, y, 14 + r() * 22, 1.6 + r() * 2.4)); } c.restore();
      K.prop(c, 'chevaux', 60, 176, .7, { seed: 4, ...dawn }); K.prop(c, 'cart', 566, 176, .7, { seed: 3, ...dawn }); T.tufts(c, r, 60, 0, w, 156, 168, '#5c7c30', 1.6);
    },
    live(c, t, w, h, K) {
      T.crows(c, t, 7, 420, 60, 300, 22, .54, '#2c2f33'); T.fog(c, K, t, 122, 54, '#d8c8a0', .42, 7, 31); const o = { lit: [1, '#fff0c4', .3], edge: [1.3, -1, '#ffefc4', .6], air: '#a8b4a8' }; stream(c, t, K, w, [[186, .64, 24, 8, .4], [214, .92, 32, 7, .3]], { back: true, speed: 1.1, who: HOMEWARD, ...o }); T.dust(c, K, t, 9, 0, w, 214, '#c8ae80', 12, .3);
    },
    front(c, w, h, r) { T.night(c, w, h, w * .62, 110, 360, 860, '#3a2418', .24, .4); T.tufts(c, r, 34, 0, w, 218, 228, '#3c5a22', 3); }
  };
  X.gatekeeper = {
    sound: 'horn', pan: [-1, -.2],
    sky(c, w, h, r) { T.sky(c, w, h, [0, '#404a56'], [.34, '#7a7f80'], [.6, '#c8b48a'], [1, '#d8be88']); T.glow(c, 40, 120, 220, '#ffe2a0', .6); },
    clouds: () => [T.sheet(67, -10, 96, 7, { top: '#3c4650', mid: '#666c70', low: '#cdb68a', full: .46, big: 90, w: 520 })],
    still(c, w, h, r, K) {
      const dawn = q => ({ mul: ['#6a6474', .5], lit: [q, '#ffd48a', .5], edge: [q * 1.3, -1, '#ffe8b8', .85] }); T.wall(c, r, -10, 106, w + 20, 150, '#7a7d82', { row: 27 }); for (let x = -14; x < w + 10; x += 45) { c.fillStyle = INK; c.fillRect(x - 2.6, 78, 34, 34); T.wall(c, r, x, 81, 29, 34, '#7f8287', { row: 17, ow: 0, damp: 1 }); } K.prop(c, 'gate:house', 236, 238, 1.24, { mul: ['#6a6474', .4] }); K.prop(c, 'brazier', 372, 232, .84, { seed: 2, ...dawn(-1) }); T.land(c, r, w, h, 226, [[2, 60, 1]], '#7a6a4c', { stones: 26, tufts: 26, cracks: 6, deep: .5 }); K.prop(c, 'chevaux', 26, 246, .8, { seed: 3, ...dawn(1) });
    },
    live(c, t, w, h, K) {
      T.crows(c, t, 4, 300, 40, 130, 16, .46, '#22242a'); const o = { mul: ['#5a5468', .4], lit: [-1, '#ffd48a', .55], edge: [-1.4, -.9, '#ffecc4', .92] }; T.shade(c, 130, 252, 36, .4); K.fig(c, 'folk', 'nibguard', 130, 254, 1.24, { t, talk: 3, ...o }); T.shade(c, 336, 236, 38, .4); K.fig(c, 'folk', 'ma', 338, 226, 1.22, { t, flip: true, ...o });
      K.thing(c, 'potback', { x: -42, y: -34, w: 84, h: 62 }, .98, g => { for (const m of [-1, 1]) { line(g, `M${m * 27} -6 L${m * 38} -5 L${m * 37} 7 L${m * 26} 8`, INK, 7.4, 'butt'); line(g, `M${m * 27} -6 L${m * 37} -4.4 L${m * 36} 6 L${m * 26} 7.4`, '#6f7780', 3.2, 'butt'); } piece(g, 'M-28 -14 L-31 4 L-22 18 L-8 24 L10 24 L23 17 L31 3 L28 -14 Z', '#4b5159', { ow: 4.4, dx: 8, dy: 4, in: q => G.stain(q, 10, 4, 10, 8, '#6d3a26', .5) }); piece(g, oval(0, -14, 29.6, 8), '#5f6770', { ow: 3.6, dx: 2, dy: 2 }); fill(g, oval(0, -13, 24, 5.6), '#7a3c18'); fill(g, oval(-2, -13.6, 19, 3.8), '#b5722c'); for (const [x, y, q] of [[-9, -13.6, '#8a2f1c'], [8, -12.4, '#5c6a2c'], [1, -15, '#d8a050']]) fill(g, `M${x - 3} ${y} L${x} ${y - 2} L${x + 3} ${y} L${x} ${y + 1.8} Z`, q); }, 274, 194 + sin(t * 4.4) * .8, o); T.steam(c, K, 270, 176, 1.2, t, .5);
    },
    front(c, w, h) { T.night(c, w, h, 210, 160, 170, 340, '#120e12', .56, .8); }
  };
  X.table = {
    sound: 'munch', pan: [1, .6],
    sky(c, w, h, r) { T.sky(c, w, h, [0, '#1a1626'], [.24, '#3a2838'], [.44, '#8a4a34'], [.58, '#e09a4a'], [1, '#e09a4a']); T.stars(c, r, 22, w, 50); T.glow(c, 470, 146, 240, '#ffca70', .6); },
    clouds: () => [T.sheet(71, -10, 96, 6, { top: '#18131f', mid: '#4a3036', low: '#d88844', full: .46, big: 90, w: 600 })],
    still(c, w, h, r, K) {
      const eve = q => ({ mul: ['#3c2c40', .66], lit: [q, '#ffb45a', .5], edge: [q * 1.1, -1, '#ffd088', .8] }); T.land(c, r, w, h, 130, [[7, 80, 1]], '#3a2c2c', { ow: 3 }); K.prop(c, 'keep', 486, 150, .62, { seed: 4, ...eve(-1) }); for (let i = 0; i < 15; i++) if (i < 11 || i > 13) K.prop(c, i % 4 ? 'oak_rust' : 'burnt', 6 + i * 39 + r() * 10, 146 + r() * 6, .5 + r() * .16, { seed: i % 5, mul: ['#2c1e30', .86] }); T.land(c, r, w, h, 156, [[3, 100, .4]], '#5a4c34', { tufts: 60, stones: 20, deep: .5 }); for (const [x, y] of [[238, 172], [560, 184]]) { T.shade(c, x, y, 12, .3); rod(c, x, y, x + 2, 52, '#4a3526', 7); }
      const L = path(Array.from({ length: 21 }, (_, i) => sag(240, 56, 562, 66, 20, i / 20))); line(c, L, INK, 3.6); line(c, L, '#8f7a50', 1.5);
    },
    live(c, t, w, h, K) {
      for (let i = 0; i < 8; i++) { const [x, y] = sag(240, 56, 562, 66, 20, (i + .5) / 8), a = sin(t * 1.4 + i * 1.3) * .14, f = T.glimmer(t, i); if (i % 2) { at(c, x, y, a, g => LS.folkKit.lantern(g, true), .62); T.glow(c, x - sin(a) * 14, y + 13, 44 * f, '#ffc060', .8); } else K.thing(c, 'pennant' + i % 4, { x: -14, y: -4, w: 28, h: 34 }, 1, g => piece(g, 'M-10 0 L10 0 L7 9 L9 17 L3 21 L0 28 L-3 20 L-8 18 L-6 9 Z', ['#7f322d', '#8a7440'][i / 2 % 2], { ow: 3, dx: 2, dy: 2 }), x, y, { r: a, sk: sin(t * 3 + i) * .12 }); }
      const warm = m => ({ mul: ['#33284a', .5], under: ['#ffa84a', .55], lit: [m, '#ffb45a', .3], edge: [m * 1.2, -.9, '#ffd494', .85] }); [['wren', 52, 1.06], ['maren', 118, 1.12], ['ottoline', 188, 1.04], ['granny', 256, 1.04], ['barley', 322, 1.1], ['bruna', 398, 1.08]].forEach(([id, x, s], i) => { const y = 228 - Math.max(0, sin(t * 3.4 + i * 1.7)) * 4; K.fig(c, 'heroArt', id, x, y, s, { t, ph: i * .21, talk: i % 2 ? 0 : 99, speed: .8, r: sin(t * 1.7 + i * 2) * .02, ...warm(i < 3 ? 1 : -1) }); });
      // the table, and everything on it
      K.thing(c, 'board', { x: -26, y: 168, w: 484, h: 90 }, 1, c => { piece(c, `M-24 192 L454 192 L448 232 ${hem(-20, 448, 236, 17, 6)} L-24 232 Z`, '#8d8068', { ow: 4.4, dx: 0, dy: 6, in: g => { for (let x = -16; x < 460; x += 34) { g.fillStyle = 'rgba(110,34,30,.55)'; g.fillRect(x, 186, 11, 64); } g.fillStyle = 'rgba(110,34,30,.4)'; g.fillRect(-30, 208, 500, 9); for (const [x, y] of [[90, 222], [240, 216], [372, 224]]) G.stain(g, x, y, 14, 8, '#3a1c1c', .5); } }); piece(c, 'M-24 175 L120 173 L300 176 L450 174 L456 194 L-24 194 Z', '#a3967a', { ow: 4.4, dx: 0, dy: 4 }); }, 0, 0, { mul: ['#4a3850', .4] });
      for (const [x, k] of [[34, .84], [156, .92], [288, .86]]) { K.thing(c, 'tablepie', { x: -40, y: -28, w: 80, h: 50 }, k, g => LS.folkKit.pie(g), x, 176, { under: ['#ffa84a', .4] }); T.steam(c, K, x, 158, .7, t + x, .45); } K.thing(c, 'plate', { x: -30, y: -10, w: 60, h: 22 }, 1, g => { piece(g, oval(0, 2, 25, 7), '#7d858c', { ow: 3.4, dx: 3, dy: 2 }); for (const [x, y] of [[-8, 1], [3, 3], [9, 0]]) fill(g, `M${x - 2} ${y} L${x} ${y - 1.6} L${x + 2} ${y + .4} L${x} ${y + 1.6} Z`, '#b0742e'); }, 392, 178); K.thing(c, 'tablejug', { x: -16, y: -34, w: 36, h: 44 }, .84, g => { piece(g, 'M-9 -26 L8 -26 L12 4 L-12 4 Z', '#7a4a2c', { ow: 3.6, dx: 3, dy: 2, in: q => line(q, 'M-14 -14 L14 -14 M-14 -8 L14 -8', '#4a2a1a', 1.6) }); line(g, 'M10 -20 L19 -17 L18 -6 L11 -4', INK, 5.6); line(g, 'M10 -20 L18 -16.6 L17 -7 L11 -5', '#7a4a2c', 2.4); }, 96, 180);
      for (const [x, y] of [[74, 176], [222, 175], [342, 177]]) { rod(c, x, y, x, y - 14, '#c9bd9c', 5); T.glow(c, x, y - 22, 60 * T.glimmer(t, x), '#ffb04a', .6); T.fire(c, x, y - 14, .24, t, { n: 3, ph: x, wide: .5 }); } T.sparks(c, t, 8, 480, 170, 90, 120);
      // almost
      const q = (t * 96) % 620 - 20, x = 250 + q; T.dust(c, K, t, 6, x - 54, x - 8, 254, '#8a7452', 9, .5); T.shade(c, x, 254, 26, .4); K.fig(c, 'folk', 'pie', x, 255, .98, { t, anim: 'walk', speed: 2.2, ...warm(-1) });
    },
    front(c, w, h) { T.night(c, w, h, 260, 150, 250, 470, '#0c070c', .66, .6); }
  };
})();
