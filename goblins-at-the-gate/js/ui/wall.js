/* The castle's own wall around the picture. The whole field always fits into the window; where a window is taller or flatter
   than the painted land, we look out at it through a window of the castle: a lintel above and battlements below, or a tower
   on either side. Zooming in pushes the wall out of the way. */
(function () {
  'use strict';
  const { rng } = LS.util, A = LS.paint, { INK, light, dark, blend, canvas, piece, fill, line, slab, box, disc, oval, free } = A, W = LS.board.W;
  const COL = '#8a929e', CAP = '#b3bac2', LEAF = ['#5f9a2a', '#7bb53a', '#4c8322'];
  const OVER = 46, CAST = 34;                                     // how far the wall reaches over the land, and how far its shadow falls

  /* Rows of cut stone; lay: how much of the wall is lit, from the outer edge to the inner one */
  function courses(c, x, y, w, h, r) {
    const H = 34; fill(c, box(x, y, w, h), dark(COL, .5));
    for (let yy = y + h - H, j = 0; yy > y - H; yy -= H, j++) for (let xx = x - r() * 80; xx < x + w;) {
      const L = 56 + r() * 58, q = r(), col = q < .16 ? light(COL, .15) : q < .36 ? dark(COL, .12) : q < .46 ? blend(COL, '#8c8a5e', .42) : q < .56 ? blend(COL, '#7a7fa0', .4) : COL, X = xx + 1.8, Y = yy + 1.8, w1 = L - 3.6, h1 = H - 3.6, d = box(X, Y, w1, h1, 5);
      fill(c, d, dark(col, .24)); c.save(); c.clip(d); fill(c, box(X - 3, Y - 4, w1, h1, 5), col); line(c, `M${X + 4} ${Y + 2.4} L${X + w1 - 8} ${Y + 2.4}`, light(col, .34), 2.6);
      if (r() < .3) { const a = X + 10 + r() * (w1 - 26), b = Y + 8 + r() * 10; line(c, `M${a} ${b} l6 4 l-2 5 l5 4`, dark(col, .42), 2); } if (r() < .24) fill(c, oval(X + 8 + r() * (w1 - 16), Y + 9 + r() * 12, 3.4, 2.4), dark(col, .3)); c.restore(); xx += L;
    }
  }
  /* A long ledge of pale slabs along the edge */
  function ledge(c, x, y, w, h, r) { piece(c, box(x, y, w, h), CAP, { ow: 6, dx: 0, dy: 5, w: 3, in: g => { for (let xx = x + 40 + r() * 60; xx < x + w; xx += 84 + r() * 50) { line(g, `M${xx} ${y} L${xx} ${y + h}`, dark(CAP, .44), 3); line(g, `M${xx + 3} ${y + 3} L${xx + 3} ${y + h - 6}`, light(CAP, .4), 2); } } }); }
  function ivy(c, x, y, n, L, r) {
    for (let i = 0; i < n; i++) { const X = x + (i - (n - 1) / 2) * 13 + (r() - .5) * 7, len = L * (.45 + r() * .55), pts = []; for (let k = 0; k <= 6; k++) pts.push([X + Math.sin(k * .9 + i) * 4.5, y - 14 + len * k / 6]); const d = 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');
      line(c, d, INK, 5); line(c, d, '#5d6b26', 2.4); pts.forEach(([a, b], k) => { for (const m of [-1, 1]) if (k < 6 || m > 0) { const s = (1 - k * .07) * (6.4 + r() * 2.6), z = m * (.5 + r() * .5); disc(c, a + m * (k < 6 ? 6 : 0), b + (r() - .5) * 5, s, s * .74, LEAF[(r() * 3) | 0], { ow: 3.6, dx: 2, dy: 2, w: 1.6, rot: z }); } }); }
  }
  const shade = (c, x0, y0, x1, y1, x, y, w, h, a, b) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(x, y, w, h); };

  /* Every part is painted with the end of the land at 0. L: its length, G: how much wall there is beyond that end. */
  const PART = {
    top(c, L, G) {
      const r = rng(17), y1 = OVER - 24; shade(c, 0, OVER - 16, 0, OVER + CAST, 0, 0, L, OVER + CAST, 'rgba(24,12,30,.5)', 'rgba(24,12,30,0)');
      for (let x = 38; x < L; x += 86) { slab(c, x - 15, y1 - 4, 30, 15, CAP, 3, { ow: 5.4, dx: 5, dy: 2 }); piece(c, `M${x - 11} ${y1 + 11} L${x + 11} ${y1 + 11} L${x + 11} ${y1 + 15} Q${x + 10} ${y1 + 24} ${x} ${y1 + 24} Q${x - 10} ${y1 + 24} ${x - 11} ${y1 + 15} Z`, COL, { ow: 5.4, dx: 4, dy: 3 }); }
      courses(c, 0, -G, L, G + 4, r); shade(c, 0, -G, 0, 0, 0, -G, L, G + 4, 'rgba(26,14,34,.5)', 'rgba(26,14,34,.04)'); ledge(c, -8, 0, L + 16, y1 - 2, r); for (const [x, n, l] of [[118, 3, 58], [342, 2, 34], [905, 2, 40], [1148, 4, 64]]) ivy(c, x, 6, n, l, r);
    },
    bottom(c, L, G) {
      const r = rng(23), B = 64, gap = 50, n = Math.round((L + gap) / (B + gap)), step = (L + gap) / n; for (let i = 0; i <= n; i++) { const x = (i - .5) * step + gap / 2; piece(c, box(x, -OVER + 8, B, OVER + 4), COL, { ow: 6, dx: 9, dy: 0, w: 3, in: g => { line(g, `M${x} ${-13} L${x + B} ${-13} M${x + 24} ${-OVER + 10} L${x + 24} -13 M${x + 42} -13 L${x + 42} 10`, dark(COL, .42), 2.6); } }); slab(c, x - 6, -OVER, B + 12, 13, CAP, 3, { ow: 6, dx: 0, dy: 4, w: 3 }); }
      courses(c, 0, 14, L, G, r); shade(c, 0, 14, 0, G, 0, 14, L, G, 'rgba(26,14,34,.04)', 'rgba(26,14,34,.46)'); ledge(c, -8, 0, L + 16, 17, r); ivy(c, 700, 14, 3, 46, r); ivy(c, 1010, 14, 2, 30, r);
    },
    left(c, L, G) { const r = rng(31); shade(c, 24, 0, OVER + CAST, 0, 0, 0, OVER + CAST, L, 'rgba(24,12,30,.46)', 'rgba(24,12,30,0)'); tower(c, L, G, r, 1); ivy(c, -G * .5, 300, 3, 70, r); },
    right(c, L, G) { const r = rng(37); tower(c, L, G, r, -1); ivy(c, G * .5, 420, 2, 60, r); }
  };
  /* m: 1 stands on the left, -1 on the right */
  function tower(c, L, G, r, m) {
    const x0 = m > 0 ? -G : -12; courses(c, x0, 0, G + 12, L, r); if (m > 0) shade(c, -G, 0, 0, 0, x0, 0, G + 12, L, 'rgba(26,14,34,.5)', 'rgba(26,14,34,.04)'); else shade(c, 0, 0, G, 0, x0, 0, G + 12, L, 'rgba(26,14,34,.12)', 'rgba(26,14,34,.52)');
    for (let y = -14, i = 0; y < L; y += 36, i++) { const w = i % 2 ? 26 : 40, x = m > 0 ? -14 : 14 - w; slab(c, x, y, w, 36, i % 3 === 1 ? dark(CAP, .08) : CAP, 3, { ow: 6, dx: 6, dy: 4, w: 3 }); }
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
