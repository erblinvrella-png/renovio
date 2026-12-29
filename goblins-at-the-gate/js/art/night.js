/* What stands behind a picture: storm clouds lit by burning land, crags, a blood moon, smoke, and the horde itself, far away and in the dark.
   The title page, the maps and the picture stories all take their skies from here. */
(function () {
  'use strict';
  const { TAU, rng, clamp } = LS.util, A = LS.paint, { light, dark, alpha, rgb, canvas, poly } = A, B = LS.board;
  const mix = (a, b, t) => a + (b - a) * t, step = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  /* pushes a field about with another one, so that nothing in it runs along straight lines */
  function stir(n, m, w, h, amp) { const z = new Float32Array(n.length); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const X = Math.floor(x + (m[i] - .5) * amp * .62 + w * 2) % w, Y = clamp(Math.floor(y + (m[y * w + (x + (w >> 1)) % w] - .5) * amp * .3), 0, h - 1); z[i] = n[Y * w + X]; } return z; }
  /* A sheet of storm clouds that joins itself from left to right. top: what the night leaves of them, low: the light on their bellies. full: how much of the sky they cover. soft: without grain, for pictures that are looked at closely. */
  function storm(w, h, seed, { top = '#12111c', mid = '#2c2432', low = '#9a3f22', full = .56, big = 120, a = 1, down = .55, soft } = {}) {
    const k = canvas(w, h), g = k.getContext('2d'), n0 = B.noise(rng(seed), w, h, [[w / Math.round(w / big), 1], [w / Math.round(w / big * 2.4), .52], [w / Math.round(w / big * 6), .26], [w / Math.round(w / big * 14), .12]], true), n = soft ? stir(n0, B.noise(rng(seed + 7), w, h, [[w / Math.round(w / big * 1.7), 1], [w / Math.round(w / big * 4), .5]], true), w, h, big) : n0, d = g.createImageData(w, h), px = d.data, T = rgb(top), M = rgb(mid), L = rgb(low), D = Math.max(3, Math.round(big / 15)), cut = 1 - full, r = rng(seed + 1);
    for (let y = 0, i = 0; y < h; y++) {
      const v = y / h, edge = step(0, .16, v) * (1 - step(.7, 1, v)), y1 = Math.min(h - 1, y + D);
      for (let x = 0; x < w; x++, i++) {
        const q = n[i] * (.62 + edge * .38), z = step(cut - .06, cut + .13, q), under = clamp((n[i] - n[y1 * w + x]) * 5.2 + .08, 0, 1) * mix(1 - down, 1, v), body = clamp((q - cut) * 3.4, 0, 1), s = soft ? under : Math.floor(under * 7 + r() * .8) / 7, p = i * 4;
        for (let j = 0; j < 3; j++) px[p + j] = mix(mix(M[j], T[j], body), L[j], s); px[p + 3] = 255 * a * z * edge;
      }
    }
    g.putImageData(d, 0, 0); return k;
  }

  /* A crag: a crooked fang of rock. x,y: middle of its foot. lit: the light at its foot. ow: an outline of that width, snow: the colour of its cap */
  function crag(c, r, x, y, w, h, col, lit, lean = 0, { ow = 0, snow } = {}) {
    const n = 8, side = m => { const p = []; for (let i = 0; i <= n; i++) { const u = i / n, hw = w * .5 * (1 - u) ** (1.25 + r() * .2); p.push([x + lean * w * u * u + m * (hw + (i && i < n ? (r() - .35) * w * .07 : 0)), y - h * (u + (i && i < n ? (r() - .5) * .06 : 0))]); } return p; }, L = side(-1), Q = side(1).reverse(), top = L[n], split = [top]; for (let i = 1; i <= 6; i++) { const u = i / 6; split.push([top[0] + (x + w * .06 - top[0]) * u + (r() - .5) * w * .16 * u, top[1] + (y - top[1]) * u]); }
    const foot = ow ? Array.from({ length: 9 }, (_, i) => [x + w * (.46 - i * .115), y + (i % 2 ? 1 : -1) * h * (.015 + r() * .03) + h * .02]) : [], d = poly([...L, ...Q, ...foot]); if (ow) { c.lineJoin = 'round'; c.strokeStyle = A.INK; c.lineWidth = ow; c.beginPath(); [...L, ...Q].forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.stroke(); c.lineWidth = ow * .5; c.stroke(d); } c.fillStyle = col; c.fill(d); c.save(); c.clip(d); c.fillStyle = dark(col, .34); c.fill(poly([...split, [x + w, y], [x + w, y - h * 1.2]]));
    for (let i = 0; i < 6; i++) { const u = .1 + r() * .7, px = x + lean * w * u * u + (r() - .7) * w * .5 * (1 - u), py = y - h * u, q = w * (.04 + r() * .06); c.fillStyle = r() < .5 ? light(col, .1) : dark(col, .24); c.fill(poly([[px, py], [px + q, py + q * 1.6], [px + q * .2, py + q * 3.4], [px - q * .5, py + q * 1.4]])); }
    if (snow) { const cap = [[x - w, y - h * 1.3], [x - w, y - h * .5]]; for (let i = 0; i <= 10; i++) cap.push([x - w * .5 + w * i / 10 + lean * w * .3, y - h * (.46 + (i % 2 ? .2 : 0) + r() * .1)]); cap.push([x + w, y - h * .5], [x + w, y - h * 1.3]); c.fillStyle = snow; c.fill(poly(cap)); c.save(); c.clip(poly([...split, [x + w, y], [x + w, y - h * 1.2]])); c.fillStyle = dark(snow, .36); c.fill(poly(cap)); c.restore(); }
    if (lit) { const g = c.createLinearGradient(0, y - h * .72, 0, y); g.addColorStop(0, alpha(lit, 0)); g.addColorStop(1, alpha(lit, .62)); c.fillStyle = g; c.fillRect(x - w, y - h, w * 2, h); } c.restore();
    c.lineJoin = 'miter'; c.strokeStyle = light(col, .2); c.lineWidth = 1.6; c.beginPath(); L.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.stroke();
  }

  /* The moon, on a night like this. Returns a picture; its middle is the middle of the disc, its radius is .5 of k.r */
  function moon(R, col = '#c65233', seed = 5) {
    const k = canvas(R * 2 + 4, R * 2 + 4), g = k.getContext('2d'), n = B.noise(rng(seed), k.width, k.height, [[R * .5, 1], [R * .2, .6], [R * .08, .3]]), d = g.createImageData(k.width, k.height), C = rgb(col), S = rgb(dark(col, .56));
    for (let y = 0, i = 0; y < k.height; y++) for (let x = 0; x < k.width; x++, i++) { const u = (x - R - 2) / R, v = (y - R - 2) / R, q = Math.hypot(u, v), sea = step(.46, .62, n[i]) * .72, rim = q * q * .42 + clamp(-u * .24 - v * .16, 0, .3), t = clamp(sea + rim, 0, 1); for (let j = 0; j < 3; j++) d.data[i * 4 + j] = mix(C[j], S[j], Math.floor(t * 9) / 9); d.data[i * 4 + 3] = 255 * clamp((1 - q) * R * .8, 0, 1); }
    g.putImageData(d, 0, 0); k.r = R; return k;
  }

  /* A soft ball of smoke; many of them make a column */
  function puff(col, seed = 3) { const n = 64, k = canvas(n, n), g = k.getContext('2d'), z = B.noise(rng(seed), n, n, [[20, 1], [9, .6], [4, .3]]), d = g.createImageData(n, n), C = rgb(col); for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i++) { const q = Math.hypot(x - 32, y - 32) / 32, a = clamp((1 - q) * 1.7 + (z[i] - .5) * 1.9 - .1, 0, 1) * clamp((1 - q) * 5, 0, 1); d.data[i * 4] = C[0]; d.data[i * 4 + 1] = C[1]; d.data[i * 4 + 2] = C[2]; d.data[i * 4 + 3] = 255 * a; } g.putImageData(d, 0, 0); return k; }
  /* The column at a moment. wind: how far it leans, H: how high it climbs */
  function column(c, k, x, y, t, { H = 230, wind = 90, s = 1, a = .5, n = 13, sp = .05 } = {}) { for (let i = 0; i < n; i++) { const u = ((i / n + t * sp) % 1 + 1) % 1, z = (9 + u * 52) * s, X = x + wind * u * u + Math.sin(u * 9 + i + t * .3) * 6 * s; c.globalAlpha = a * Math.min(1, u * 7) * (1 - u) ** .8; c.drawImage(k, X - z, y - H * u - z, z * 2, z * 2); } c.globalAlpha = 1; }

  /* A row of the horde: hunched backs, ears, horns, spears and rags on poles. Returns where torches burn and where eyes shine. */
  function horde(c, r, x0, x1, y, s, col, { torch = .07, eyes = .3, big = .05, up = () => 0 } = {}) {
    const out = { fires: [], eyes: [] }; c.fillStyle = col; const shape = p => { c.beginPath(); p.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](a, b)); c.fill(); };
    for (let x = x0; x < x1; x += (8 + r() * 8) * s) {
      const giant = r() < big, k = s * (giant ? 2.2 + r() * .9 : .8 + r() * .45), Y = y + up(x) + (r() - .5) * 7 * s, at = (a, b) => [x + a * k, Y + b * k], kind = r(), lean = (r() - .4) * 5;
      shape([at(-7, 4), at(-7.4, -8), at(-4, -13), at(-3.2, -15), ...(kind < .5 ? [at(-8.6, -18.4), at(-2.8, -18.6), at(0, -20.4), at(2.8, -18.6), at(8.6, -18.4)] : kind < .76 ? [at(-4.4, -22.6), at(-2.4, -18.8), at(0, -19.6), at(2.4, -18.8), at(4.4, -22.6)] : [at(-3, -19), at(-1, -24), at(1.6, -19.4), at(3.2, -18)]), at(3.2, -15), at(4, -13), at(7.4, -8), at(7, 4)]);
      const pole = (L, w = 1) => shape([at(5, 0), at(5 + w, 0), at(5 + w + lean, -L), at(5 + lean, -L)]), tip = (L, q = 1.9) => shape([at(5.4 + lean - q, -L), at(5.4 + lean, -L - 7), at(5.4 + lean + q, -L)]), w = r();
      if (giant) shape([at(5.6, -4), at(7.4, -5), at(9.4, -15), at(12.6, -16.4), at(11.6, -18.6), at(15.4, -20.4), at(12.8, -22.4), at(15.8, -26), at(12.4, -26.4), at(12.6, -30.4), at(9.6, -27.8), at(7.2, -29.6), at(7.6, -25.4), at(4.8, -24.6), at(7.6, -21.6), at(7.8, -16)]); else if (w < torch) { pole(24); out.fires.push([x + (5.4 + lean) * k, Y - 26 * k, k]); } else if (w < torch + .06) { const L = 38 + r() * 14; pole(L, 1.2); tip(L); shape([at(5 + lean, -L), at(18 + lean, -L + 2), at(15 + lean, -L + 7), at(19 + lean, -L + 12), at(13 + lean, -L + 13), at(14 + lean, -L + 19), at(5 + lean * .7, -L + 16)]); } else if (w < .62) { const L = 25 + r() * 9; pole(L, .9); tip(L, 1.7); } else if (w < .74) shape([at(5, -4), at(6.4, -4), at(9, -20), at(13, -21), at(10, -27), at(6, -24), at(7, -19)]);
      if (r() < eyes || giant) out.eyes.push([x, Y - 16.6 * k, k, r() * 9]);
    }
    return out;
  }
  /* A siege tower on its way, and the thing that throws fire */
  function engine(c, x, y, k, col) { const shape = p => { c.fillStyle = col; c.beginPath(); p.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](x + a * k, y + b * k)); c.fill(); }; shape([[-24, 0], [-19, -92], [-25, -94], [-25, -104], [-18, -104], [-18, -98], [-11, -98], [-11, -104], [-4, -104], [-4, -98], [3, -98], [3, -104], [10, -104], [10, -98], [17, -98], [17, -104], [24, -104], [24, -94], [18, -92], [23, 0]]); for (const m of [-15, 14]) { c.beginPath(); c.arc(x + m * k, y, 9 * k, 0, TAU); c.fill(); } shape([[-6, -104], [-4.4, -104], [-4.4, -132], [14, -127], [9, -120], [15, -114], [-4.4, -112]]); for (let i = 0; i < 6; i++) shape([[-26, -14 - i * 15], [-36, -17 - i * 14], [-25, -19 - i * 15]]); }

  /* Black brambles for the corners of a picture */
  function bramble(c, r, x, y, a, L, w, col, deep = 2) {
    const n = 12, up = [], lo = [], bend = (r() - .5) * .3; let X = x, Y = y; const thorns = []; for (let i = 0; i <= n; i++) { const u = i / n, z = w * (1 - u) ** .8 + .3, nx = -Math.sin(a), ny = Math.cos(a); up.push([X + nx * z, Y + ny * z]); lo.push([X - nx * z, Y - ny * z]); if (i > 0 && i < n && r() < .8) thorns.push([X, Y, a + (i % 2 ? 1 : -1) * (1.1 + r() * .5), z * 1.6 + 5 * (1 - u) + 3]); if (deep && i > 2 && i < n - 1 && r() < .26) bramble(c, r, X, Y, a + (r() < .5 ? 1 : -1) * (.5 + r() * .7), L * .5 * (1 - u * .5), z * .7, col, deep - 1); a += bend + (r() - .5) * .34; X += Math.cos(a) * L / n; Y += Math.sin(a) * L / n; }
    c.fillStyle = col; c.fill(poly([...up, ...lo.reverse()])); for (const [px, py, q, s] of thorns) c.fill(poly([[px - Math.sin(q) * s * .24, py + Math.cos(q) * s * .24], [px + Math.cos(q) * s * 1.5, py + Math.sin(q) * s * 1.5], [px + Math.sin(q) * s * .24, py - Math.cos(q) * s * .24]]));
  }

  /* Lightning from x,y to X,Y: the main stroke first, then its branches */
  function bolt(r, x, y, X, Y) { const leg = (x, y, X, Y, n, amp) => { const p = [[x, y]]; for (let i = 1; i < n; i++) p.push([mix(x, X, i / n) + (r() - .5) * amp, mix(y, Y, i / n) + (r() - .5) * amp * .4]); p.push([X, Y]); return p; }, m = leg(x, y, X, Y, 10, 74), out = [m]; for (const [i, s] of [[3, 1], [5, -1], [7, 1]]) { const [a, b] = m[i], L = 60 + r() * 90; out.push(leg(a, b, a + s * L * (.7 + r() * .5), b + L * .8, 5, 28)); } return out; }
  function strike(c, legs, a, col = '#bcd0ff') { c.save(); c.lineJoin = 'miter'; c.lineCap = 'butt'; for (const [w, k, o] of [[15, col, .16], [6, col, .5], [2.4, '#ffffff', 1]]) { c.strokeStyle = k; c.globalAlpha = a * o; legs.forEach((l, i) => { c.lineWidth = w * (i ? .46 : 1); c.beginPath(); l.forEach((p, j) => c[j ? 'lineTo' : 'moveTo'](p[0], p[1])); c.stroke(); }); } c.restore(); }

  /* A pair of eyes in the dark, seen from afar: two slits that slant towards each other. k: size */
  function slits(c, x, y, k, col) { c.fillStyle = col; for (const m of [-1, 1]) { c.beginPath(); c.moveTo(x + m * 1.7 * k, y + 1.2 * k); c.lineTo(x + m * 7 * k, y - 2.4 * k); c.lineTo(x + m * 5.2 * k, y + 2 * k); c.fill(); } }

  LS.night = { slits, storm, crag, moon, puff, column, horde, engine, bramble, bolt, strike };
})();
