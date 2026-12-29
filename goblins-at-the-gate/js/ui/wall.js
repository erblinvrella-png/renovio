/* The castle's own wall around the picture. The whole field always fits into the window; where a window is taller or flatter
   than the painted land, we look out at it through a window of the castle: a lintel above and battlements below, or a tower
   on either side. Zooming in pushes the wall out of the way. It has stood through many sieges, and nobody had time to clean it. */
(function () {
  'use strict';
  const { rng, TAU } = LS.util, A = LS.paint, { INK, light, dark, blend, alpha, canvas, piece, fill, line, slab, box, disc, poly, free } = A, B = LS.board, W = B.W, grim = LS.grim;
  const COL = '#4f535c', CAP = '#6d717a', LEAF = ['#33391f', '#434a28', '#292e1a', '#4a2c22'];
  const OVER = 46, CAST = 34;                                     // how far the wall reaches over the land, and how far its shadow falls

  /* Rows of rough stone. No two are the same height; some have cracked, some have lost a corner, and moss sits in the joints. */
  function courses(c, x, y, w, h, r) {
    const H = 34; c.save(); c.clip(box(x, y, w, h)); fill(c, box(x, y, w, h), '#0d0b11');
    for (let yy = y + h - H, j = 0; yy > y - H; yy -= H, j++) for (let xx = x - r() * 80; xx < x + w;) {
      const L = 46 + r() * 66, q = r(), col = q < .16 ? light(COL, .1) : q < .4 ? dark(COL, .18) : q < .5 ? blend(COL, '#4f5434', .4) : q < .58 ? blend(COL, '#5a3a30', .34) : COL, X = xx + 1.8, Y = yy + 1.8, w1 = L - 3.6, h1 = H - 3.6, j1 = () => r() * 4.6, p = [[X + j1(), Y + j1() * .6], [X + w1 * (.4 + r() * .3), Y + r() * 1.6], [X + w1 - j1(), Y + j1() * .7], [X + w1 - r() * 1.6, Y + h1 * .6], [X + w1 - j1(), Y + h1 - j1() * .6], [X + w1 * .4, Y + h1 - r() * 1.4], [X + j1(), Y + h1 - j1() * .6], [X + r() * 1.6, Y + h1 * .4]], d = poly(p);
      fill(c, d, dark(col, .42)); c.save(); c.clip(d); fill(c, poly(p.map(([a, b]) => [a - 3, b - 4])), col); line(c, poly(p.map(([a, b]) => [a + 1.4, b + 1.4])), light(col, .2), 1.6); for (let i = 0; i < 4; i++) { const a = X + r() * w1, b = Y + r() * h1, z = 3 + r() * 6; fill(c, poly([[a, b], [a + z, b + 1], [a + z * .7, b + z * .5], [a - z * .3, b + z * .4]]), r() < .5 ? dark(col, .2) : light(col, .08)); }
      if (r() < .34) B.crackAt(c, r, X + 10 + r() * (w1 - 20), Y + 6 + r() * 14, 16 + r() * 22, dark(col, .7), light(col, .1)); c.restore(); if (r() < .16) { const a = X + r() * w1; for (let i = 0; i < 7; i++) fill(c, poly([[a + i * 3 - 2, Y + h1 - 2], [a + i * 3, Y + h1 + 5 + r() * 5], [a + i * 3 + 2.4, Y + h1 - 2]]), LEAF[i % 3]); } xx += L;
    }
    for (let i = 0; i < w * h / 21000; i++) { const X = x + r() * w, L = 40 + r() * 110, Y = y + r() * h; fill(c, `M${X - 7} ${Y} L${X + 8} ${Y} L${X + 4 + r() * 3} ${Y + L * .7} L${X + (r() - .5) * 4} ${Y + L} L${X - 5} ${Y + L * .6} Z`, 'rgba(6,5,10,.3)'); } c.restore();
  }
  /* A long ledge of worn slabs along the edge */
  function ledge(c, x, y, w, h, r) { piece(c, box(x, y, w, h), CAP, { ow: 6, dx: 0, dy: 5, w: 3, l: .3, in: g => { for (let xx = x + 40 + r() * 60; xx < x + w; xx += 70 + r() * 60) { line(g, `M${xx} ${y} l${(r() - .5) * 4} ${h * .5} l${(r() - .5) * 4} ${h * .5}`, dark(CAP, .62), 3); line(g, `M${xx + 3} ${y + 3} L${xx + 3} ${y + h - 6}`, light(CAP, .16), 1.6); if (r() < .5) fill(g, poly([[xx - 7, y - 1], [xx + 9, y - 1], [xx + 3, y + 5], [xx - 1, y + 7]]), dark(CAP, .66)); if (r() < .4) B.crackAt(g, r, xx + 30, y + h * .5, 20, dark(CAP, .66), light(CAP, .1)); } } }); }
  /* Creeper that died up there. Thorns, and a few leaves nobody has swept away. */
  function vine(c, x, y, n, L, r) { for (let i = 0; i < n; i++) LS.night.bramble(c, r, x + (i - (n - 1) / 2) * 15 + (r() - .5) * 8, y - 16, Math.PI / 2 + (r() - .5) * .4, L * (.6 + r() * .6), 2.6 + r() * 1.4, '#120d10', 1); for (let i = 0; i < n * 5; i++) { const X = x + (r() - .5) * n * 19, Y = y - 12 + r() * L * .8, a = r() * TAU, z = 4 + r() * 4, q = (k, m) => [X + Math.cos(a + k) * z * m, Y + Math.sin(a + k) * z * m], d = poly([q(0, 1.2), q(.8, .5), q(2, .7), q(3.1, 1), q(4.2, .6), q(5.4, .5)]); line(c, d, INK, 2.6); fill(c, d, LEAF[(r() * 4) | 0]); } }
  /* Somebody has been left hanging there */
  function left(c, x, y, r) { grim.chain(c, x, y, x + 1, y + 34, 5, '#5c636b', 0); piece(c, `M${x - 13} ${y + 34} L${x + 13} ${y + 34} L${x + 10} ${y + 40} L${x - 10} ${y + 40} Z`, '#5a4a3e', { ow: 4 }); for (const m of [-11, -4, 4, 11]) line(c, `M${x + m} ${y + 38} L${x + m * 1.12} ${y + 82}`, INK, 5); grim.skull(c, x - 1, y + 54, 1.05, .16, { col: '#a59a80', crack: true }); line(c, `M${x - 5} ${y + 66} L${x + 5} ${y + 78} M${x + 5} ${y + 67} L${x - 4} ${y + 79}`, INK, 5.4); line(c, `M${x - 5} ${y + 66} L${x + 5} ${y + 78} M${x + 5} ${y + 67} L${x - 4} ${y + 79}`, '#a59a80', 2.8); for (const m of [-11, -4, 4, 11]) line(c, `M${x + m} ${y + 38} L${x + m * 1.12} ${y + 82}`, '#656c74', 2.2); piece(c, `M${x - 14} ${y + 80} L${x + 14} ${y + 80} L${x + 12} ${y + 87} L${x - 12} ${y + 87} Z`, '#5c636b', { ow: 4 }); }
  /* An old shield, a torn banner, an iron ring: what hangs on a wall like this */
  function rag(c, x, y, k, col, r) { const p = [[-17, 0], [17, 0]], n = 9; for (let i = 0; i <= n; i++) p.push([17 - i / n * 34, (i % 2 ? 50 : 66) + r() * 12]); c.save(); c.translate(x, y); c.scale(k, k); piece(c, poly(p), col, { ow: 5, dx: 6, dy: 3, in: g => { for (const X of [-9, 4]) fill(g, `M${X} 0 L${X + 5} 0 L${X + 3} 70 Z`, dark(col, .3)); fill(g, 'M5 26 l7 3 l-3 9 l-6 -4 Z', '#0b080c'); } }); grim.skull(c, 0, 25, .92, 0, { col: '#b7ab8e' }); A.rod(c, -22, 0, 22, 0, '#6b737b', 4, { ow: 3.4 }); c.restore(); }
  const shade = (c, x0, y0, x1, y1, x, y, w, h, a, b) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(x, y, w, h); };

  /* Every part is painted with the end of the land at 0. L: its length, G: how much wall there is beyond that end. */
  const PART = {
    top(c, L, G) {
      const r = rng(17), y1 = OVER - 24; shade(c, 0, OVER - 16, 0, OVER + CAST, 0, 0, L, OVER + CAST, 'rgba(4,3,8,.72)', 'rgba(4,3,8,0)');
      for (let x = 38, i = 0; x < L; x += 86, i++) { slab(c, x - 15, y1 - 4, 30, 15, i % 4 === 2 ? dark(CAP, .16) : CAP, 2, { ow: 5.4, dx: 5, dy: 2 }); if (i % 3 === 1) grim.skull(c, x, y1 + 20, 1.12, 0, { col: '#8d8470', crack: i % 2 }); else piece(c, `M${x - 11} ${y1 + 11} L${x + 11} ${y1 + 11} L${x + 10} ${y1 + 18} L${x + 3} ${y1 + 27} L${x - 4} ${y1 + 25} L${x - 10} ${y1 + 17} Z`, COL, { ow: 5.4, dx: 4, dy: 3 }); }
      courses(c, 0, -G, L, G + 4, r); if (G > 110) { const y = -Math.min(G - 10, 128); rag(c, 640, y, 1.15, '#5e1614', r); if (G > 260) for (const x of [400, 880]) rag(c, x, y - 90, 1, '#26304a', r); for (const x of [214, 1046]) left(c, x, y - 6, r); } shade(c, 0, -G, 0, 0, 0, -G, L, G + 4, 'rgba(4,3,8,.8)', 'rgba(4,3,8,.08)'); ledge(c, -8, 0, L + 16, y1 - 2, r); for (const [x, n, l] of [[118, 3, 58], [342, 2, 34], [905, 2, 40], [1148, 4, 64]]) vine(c, x, 6, n, l, r);
    },
    bottom(c, L, G) {
      const r = rng(23), wide = 64, gap = 50, n = Math.round((L + gap) / (wide + gap)), step = (L + gap) / n; for (let i = 0; i <= n; i++) {
        const x = (i - .5) * step + gap / 2, low = r() < .3 ? 13 + r() * 9 : 0, y = -OVER + low; piece(c, low ? poly([[x, 10], [x, y + 10], [x + 15, y + 4], [x + 24, y + 13], [x + 41, y + 7], [x + wide, y + 17], [x + wide, 10]]) : box(x, y + 8, wide, OVER + 4), COL, { ow: 6, dx: 9, dy: 0, w: 3, in: g => { line(g, `M${x} -13 L${x + wide} -13 M${x + 24} ${y + 10} L${x + 24} -13 M${x + 42} -13 L${x + 42} 10`, dark(COL, .55), 2.6); if (r() < .5) B.crackAt(g, r, x + 34, -16, 26, dark(COL, .72), light(COL, .1)); } }); if (!low) slab(c, x - 6, -OVER, wide + 12, 13, CAP, 2, { ow: 6, dx: 0, dy: 4, w: 3, l: .3 });
        if (r() < .34) { const X = x + 12 + r() * 40, a = -.5 + r(); c.save(); c.translate(X, y + 12); c.rotate(a); line(c, 'M0 4 L0 -26', INK, 5); line(c, 'M0 4 L0 -26', '#6d4a2e', 2); fill(c, 'M-5 -22 L0 -32 L5 -22 L4 -14 L0 -20 L-4 -14 Z', '#8a2a22'); c.restore(); }
      }
      courses(c, 0, 14, L, G, r); if (G > 150) for (const x of [250, 1010]) rag(c, x, 44, 1.1, '#5e1614', r); shade(c, 0, 14, 0, G, 0, 14, L, G, 'rgba(4,3,8,.08)', 'rgba(4,3,8,.8)'); ledge(c, -8, 0, L + 16, 17, r); vine(c, 700, 14, 3, 46, r); vine(c, 1110, 14, 2, 30, r);
    },
    left(c, L, G) { const r = rng(31); shade(c, 24, 0, OVER + CAST, 0, 0, 0, OVER + CAST, L, 'rgba(4,3,8,.66)', 'rgba(4,3,8,0)'); tower(c, L, G, r, 1); vine(c, -G * .5, 316, 3, 80, r); },
    right(c, L, G) { const r = rng(37); tower(c, L, G, r, -1); vine(c, G * .5, 436, 2, 70, r); }
  };
  /* m: 1 stands on the left, -1 on the right */
  function tower(c, L, G, r, m) {
    const x0 = m > 0 ? -G : -12; courses(c, x0, 0, G + 12, L, r); if (m > 0) shade(c, -G, 0, 0, 0, x0, 0, G + 12, L, 'rgba(4,3,8,.74)', 'rgba(4,3,8,.08)'); else shade(c, 0, 0, G, 0, x0, 0, G + 12, L, 'rgba(4,3,8,.12)', 'rgba(4,3,8,.74)');
    for (let y = -14, i = 0; y < L; y += 36, i++) { const w = i % 2 ? 26 : 40, x = m > 0 ? -14 : 14 - w; slab(c, x, y, w, 36, i % 3 === 1 ? dark(CAP, .16) : CAP, 2, { ow: 6, dx: 6, dy: 4, w: 3, l: .3 }); if (r() < .3) B.crackAt(c, r, x + w / 2, y + 16, 22, dark(CAP, .7), light(CAP, .1)); }
    if (G > 90) { const X = m * -G * .52, k = Math.min(1.5, G / 110); rag(c, X, 96, k, m > 0 ? '#5e1614' : '#26304a', r); left(c, X, m > 0 ? 452 : 330, r); }
  }

  let kept = null;
  function parts(v) {
    const tall = v.h * W.w > v.w * W.h, L = tall ? 1280 : 720, G = tall ? v.h / v.base / 2 - W.h / 2 : v.w / v.base / 2 - W.w / 2, K = v.base * v.dpr, key = [tall, G.toFixed(2), K.toFixed(3)].join(); if (kept && kept.key === key) return kept; if (kept) kept.pics.forEach(free);
    const make = (name, x, y, w, h) => { const k = canvas(w * K, h * K), c = k.getContext('2d'); c.scale(K, K); c.translate(-x, -y); PART[name](c, L, G); return k; }, far = OVER + CAST, deep = G + OVER;
    return kept = { key, tall, G, L, K, far, deep, pics: tall ? [make('top', 0, -G, L, G + far), make('bottom', 0, -OVER, L, deep)] : [make('left', -G, 0, G + far, L), make('right', -OVER, 0, deep, L)] };
  }
  /* How much of the window the wall takes on every side right now, in px of the page: [left and right, top and bottom] */
  const reach = v => { const x = Math.max(0, v.w - W.w * v.S) / 2, y = Math.max(0, v.h - W.h * v.S) / 2, over = g => Math.min(g + OVER * v.base, g * 2.5); return [over(x), over(y)]; };

  LS.wall = {
    reach,
    draw(v) {
      const [x, y] = reach(v); if (x < .5 && y < .5) return; const q = parts(v), c = v.c, [a, b] = q.pics, put = (k, X, Y) => c.drawImage(k, Math.round(X), Math.round(Y)); c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
      if (q.tall) { const e = y * v.dpr, d = q.deep * q.K; put(a, 0, e - d); put(b, 0, v.cv.height - e); } else { const e = x * v.dpr, d = q.deep * q.K; put(a, e - d, 0); put(b, v.cv.width - e, 0); } c.restore();
    }
  };
})();
