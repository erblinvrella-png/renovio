/* Renovio – Die Rückkehr. Effekte im Schattenspiel-Stil: Papierstruktur, Pinselstriche (Embleme, Ensō),
 * Wasserpeitsche, Fliesen, Farbbänder, Blitze, Glut, Rauch. Alles ohne inneren Zustand: Spuren und
 * Partikel werden für jedes Bild aus der Zeit neu berechnet.
 */
'use strict';
(function (RV) {
  const { W, H, U, clamp, lerp, rnd, hash, mix, rgba, canvas, ease } = RV;
  // Licht und additives Zeichnen direkt im übergebenen Kontext g
  function add(g, fn) { const p = g.globalCompositeOperation, a = g.globalAlpha; g.globalCompositeOperation = 'lighter'; fn(); g.globalCompositeOperation = p; g.globalAlpha = a; }
  function gl(g, spr, x, y, r, a) {
    if (a <= 0.003 || r <= 0) return;
    g.globalAlpha = Math.min(1, a);
    if (r > 300 && spr.stops) {
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      for (const [o, al] of spr.stops) gr.addColorStop(o, rgba(spr.rgb, al));
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); return;
    }
    g.drawImage(spr, x - r, y - r, r * 2, r * 2);
  }
  const TAU = Math.PI * 2;
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

  // ------------------------------------------------------------ Papierstruktur (einmal berechnet)
  const PAPER = (() => {
    const w = 512, h = 512, c = canvas(w, h), g = c.getContext('2d');
    const img = g.createImageData(w, h), d = img.data;
    const v = (x, y, s) => rnd(((x % s + s) % s) * 131 + ((y % s + s) % s) * 977 + s, 3);
    const vn = (x, y, s) => { // kachelbares Wertrauschen
      const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
      const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
      return lerp(lerp(v(ix, iy, s), v(ix + 1, iy, s), sx), lerp(v(ix, iy + 1, s), v(ix + 1, iy + 1, s), sx), sy);
    };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const n = 0.45 * vn(x / 64, y / 64, 8) + 0.3 * vn(x / 16, y / 16, 32) + 0.25 * vn(x / 4, y / 4, 128);
      const fib = Math.pow(Math.abs(Math.sin((x * 0.031 + vn(x / 32, y / 8, 16) * 6))), 40) * 0.25;
      const val = clamp(n + fib);
      const i = (y * w + x) * 4;
      d[i] = d[i + 1] = d[i + 2] = Math.round(val * 255); d[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    return c;
  })();
  // Papier über eine Fläche legen (overlay: hellt helle Stellen auf, dunkelt dunkle ab)
  function paper(g, a = 0.22, x = 0, y = 0, w = W, h = H) {
    g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = a;
    const pat = g.createPattern(PAPER, 'repeat');
    g.fillStyle = pat; g.translate(x, y); g.scale(1.6 * U, 1.6 * U); g.fillRect(0, 0, w / (1.6 * U), h / (1.6 * U));
    g.restore();
  }

  // ------------------------------------------------------------ Pinsel
  // Pinselspitze: Borsten als Streifen in x-Richtung (wird entlang der Zugrichtung gestempelt)
  function brushTip(seed, dry) {
    const s = 96, c = canvas(s, s), g = c.getContext('2d');
    const n = 46;
    for (let k = 0; k < n; k++) {
      const y = s / 2 + (k / (n - 1) - 0.5) * s * 0.86 + (rnd(seed + k, 1) - 0.5) * 3;
      if (rnd(seed + k, 2) < dry) continue;
      g.globalAlpha = 0.35 + 0.65 * rnd(seed + k, 3);
      g.fillStyle = '#fff';
      const th = 1 + 2.6 * rnd(seed + k, 4);
      g.fillRect(0, y - th / 2, s, th);
    }
    // runde Spitze
    g.globalCompositeOperation = 'destination-in';
    const gr = g.createRadialGradient(s / 2, s / 2, s * 0.3, s / 2, s / 2, s * 0.5);
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(s / 2, s / 2, s * 0.5, s * 0.47, 0, 0, TAU); g.fill();
    return c;
  }
  const TIPS = [brushTip(11, 0.04), brushTip(23, 0.25), brushTip(37, 0.55)];
  // farbige Kopien der Pinselspitzen (Farbe → Spitze), werden bei Bedarf angelegt
  const TINTED = new Map();
  function tinted(k, col) {
    const key = k + col;
    if (!TINTED.has(key)) {
      const s = TIPS[k], c = canvas(s.width, s.height), g = c.getContext('2d');
      g.drawImage(s, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height);
      TINTED.set(key, c);
    }
    return TINTED.get(key);
  }
  function polyLen(pl) { let L = 0; for (let i = 1; i < pl.length; i++) L += Math.hypot(pl[i][0] - pl[i - 1][0], pl[i][1] - pl[i - 1][1]); return L; }

  /**
   * Pinselstrich entlang einer Polylinie (Pixelkoordinaten). p: 0..1 wie weit gezogen, w: Breite in px,
   * col: Farbe, seed: Zufall, o.taper: Anfang/Ende spitz, o.dry: trocknet zum Ende aus
   */
  function brushStroke(g, pl, p, w, col, seed = 1, o = {}) {
    if (p <= 0 || pl.length < 2) return;
    const L = polyLen(pl), target = L * clamp(p);
    const step = Math.max(1, w * 0.12);
    g.save(); g.globalAlpha = o.alpha ?? 1;
    let acc = 0, i = 1, segAcc = 0;
    for (let s = 0; s <= target; s += step) {
      while (i < pl.length - 1 && s > acc + Math.hypot(pl[i][0] - pl[i - 1][0], pl[i][1] - pl[i - 1][1])) {
        acc += Math.hypot(pl[i][0] - pl[i - 1][0], pl[i][1] - pl[i - 1][1]); i++;
      }
      const a = pl[i - 1], b = pl[i], seg = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const f = clamp((s - acc) / seg);
      const x = lerp(a[0], b[0], f), y = lerp(a[1], b[1], f), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      const u = s / L;
      const taper = o.taper === false ? 1 : smooth(0, 0.06, u) * (0.55 + 0.45 * smooth(1.0, 0.82, u));
      const press = (o.press ?? 1) * (0.86 + 0.14 * Math.sin(u * 9 + seed)) * taper;
      const dryK = o.dry === false ? 0 : (u > 0.78 ? (u > 0.92 ? 2 : 1) : 0);
      const ww = w * press;
      g.save(); g.translate(x, y); g.rotate(ang);
      g.globalAlpha = (o.alpha ?? 1) * (dryK === 2 ? 0.75 : 0.9);
      g.drawImage(tinted(dryK, col), -ww * 0.5, -ww * 0.5, ww, ww);
      g.restore();
      segAcc++;
    }
    g.restore();
  }

  // Ensō: Pinselkreis, nicht ganz geschlossen
  function ensoPts(x, y, r, a0 = -1.9, span = 5.75, wobble = 0.03, seed = 3) {
    const pts = [];
    for (let k = 0; k <= 120; k++) {
      const u = k / 120, a = a0 + span * u;
      const rr = r * (1 + wobble * Math.sin(u * 7 + seed) + 0.02 * Math.sin(u * 17 + seed * 2) - 0.03 * u);
      pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
    }
    return pts;
  }

  // Emblem eines Gewerks als großer Pinselstrich (Symbole aus basis.js, Ensō drumherum)
  function brushEmblem(g, i, x, y, R, p, o = {}) {
    if (p <= 0) return;
    const col = o.col || '#f1e3cc';
    const pe = clamp(p * 1.6);              // erst der Kreis …
    brushStroke(g, ensoPts(x, y, R, -1.85 + i * 0.4, 5.7, 0.025, i + 1), pe, R * 0.2, col, 7 + i, { alpha: o.alpha ?? 0.95 });
    const ps = clamp((p - 0.35) / 0.65);    // … dann das Symbol
    if (ps <= 0) return;
    const s = R * 0.58, off = RV.SYM_OFF[i];
    const map = pl => pl.map(([px, py]) => [x + (px + off[0]) * s, y + (py + off[1]) * s]);
    const strokes = RV.SYM[i];
    const lens = strokes.map(polyLen);
    const tot = lens.reduce((a, b) => a + b, 0);
    let acc = 0;
    strokes.forEach((pl, j) => {
      const pp = clamp((ps * tot - acc) / lens[j]);
      acc += lens[j];
      brushStroke(g, map(pl), pp, R * (i === 3 ? 0.17 : 0.13), col, 20 + j + i * 5, { alpha: o.alpha ?? 0.95, taper: i !== 3 });
    });
  }

  // ------------------------------------------------------------ Spuren (Wasser, Farbe)
  // Spur einer Position über die letzten dur Sekunden: fn(t) liefert [x, y]
  function trail(fn, t, dur, n) {
    const pts = [];
    for (let k = 0; k <= n; k++) pts.push(fn(t - dur * k / n));
    return pts;   // pts[0] = jetzt
  }
  // Band mit Breitenverlauf entlang pts (pts[0] = Kopf). wfn(u) → Breite, u = 0 Kopf … 1 Ende
  function ribbonPath(g, pts, wfn) {
    const n = pts.length, L = [], R = [];
    for (let k = 0; k < n; k++) {
      const a = pts[Math.max(0, k - 1)], b = pts[Math.min(n - 1, k + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
      const w = wfn(k / (n - 1)) / 2;
      L.push([pts[k][0] - dy * w, pts[k][1] + dx * w]); R.push([pts[k][0] + dy * w, pts[k][1] - dx * w]);
    }
    g.beginPath(); g.moveTo(L[0][0], L[0][1]);
    for (let k = 1; k < n; k++) { const m = [(L[k - 1][0] + L[k][0]) / 2, (L[k - 1][1] + L[k][1]) / 2]; g.quadraticCurveTo(L[k - 1][0], L[k - 1][1], m[0], m[1]); }
    g.lineTo(L[n - 1][0], L[n - 1][1]); g.lineTo(R[n - 1][0], R[n - 1][1]);
    for (let k = n - 2; k >= 0; k--) { const m = [(R[k + 1][0] + R[k][0]) / 2, (R[k + 1][1] + R[k][1]) / 2]; g.quadraticCurveTo(R[k + 1][0], R[k + 1][1], m[0], m[1]); }
    g.lineTo(R[0][0], R[0][1]); g.closePath();
  }
  function centerLine(g, pts, from = 0, to = 1) {
    const n = pts.length, a = Math.floor(from * (n - 1)), b = Math.ceil(to * (n - 1));
    g.beginPath(); g.moveTo(pts[a][0], pts[a][1]);
    for (let k = a + 1; k <= b; k++) g.lineTo(pts[k][0], pts[k][1]);
  }

  // Wasserband: tiefes Blau mit hellem Kern, Glanz und Spritzern
  const WATER = [74, 168, 255];
  function water(g, pts, w0, t, o = {}) {
    if (pts.length < 3) return;
    const a = o.alpha ?? 1;
    const wf = u => w0 * Math.pow(Math.sin(Math.PI * clamp(1 - u * 0.98)), 0.55) * (0.75 + 0.25 * Math.sin(u * 18 - t * 14)) * (u < 0.08 ? smooth(0, 0.08, u) * 0.6 + 0.4 : 1);
    g.save();
    add(g, () => { g.globalAlpha = 0.25 * a; g.fillStyle = rgba(WATER); ribbonPath(g, pts, u => wf(u) * 2.4); g.fill(); });
    g.globalAlpha = 0.92 * a; g.fillStyle = 'rgb(38,112,214)'; ribbonPath(g, pts, wf); g.fill();
    g.globalAlpha = 0.85 * a; g.fillStyle = 'rgb(96,186,255)'; ribbonPath(g, pts, u => wf(u) * 0.6); g.fill();
    g.globalAlpha = 0.9 * a; g.strokeStyle = 'rgba(225,245,255,0.9)'; g.lineWidth = Math.max(1, w0 * 0.08); g.lineCap = 'round';
    // Glanzlicht leicht versetzt
    const hi = pts.map((p, k) => [p[0] - w0 * 0.12, p[1] - w0 * 0.12]);
    centerLine(g, hi, 0.04, 0.75); g.stroke();
    g.restore();
  }
  // Spritzer: Tropfen werden entlang einer Bahn ausgesandt und fallen mit Schwerkraft
  function droplets(g, posFn, velFn, t, t0, t1, n, o = {}) {
    const col = o.col || [150, 210, 255], life = o.life || 0.7, grav = (o.grav ?? 1.6) * H, size = o.size || 6 * U;
    g.save();
    for (let j = 0; j < n; j++) {
      const te = t0 + (t1 - t0) * (j + rnd(j, 1)) / n;
      const age = t - te;
      if (age < 0 || age > life) continue;
      const p = posFn(te), v = velFn(te);
      const sp = (o.spread ?? 0.35);
      const vx = v[0] * (0.35 + 0.4 * rnd(j, 2)) + (rnd(j, 3) - 0.5) * sp * H, vy = v[1] * (0.35 + 0.4 * rnd(j, 4)) + (rnd(j, 5) - 0.7) * sp * H;
      const x = p[0] + vx * age, y = p[1] + vy * age + 0.5 * grav * age * age;
      const r = size * (0.4 + rnd(j, 6)) * (1 - age / life * 0.5);
      g.globalAlpha = (o.alpha ?? 1) * (1 - Math.pow(age / life, 2));
      g.fillStyle = rgba(col);
      g.beginPath(); g.ellipse(x, y, r * 1.25, r, Math.atan2(vy + grav * age, vx), 0, TAU); g.fill();
    }
    g.restore();
  }

  // Farbband: deckende Farbe mit Streifen der Rollenstruktur und Tropfen
  function paintRibbon(g, pts, w, col, t, o = {}) {
    if (pts.length < 3) return;
    const a = o.alpha ?? 1;
    const dark = mix(col, [20, 8, 30], 0.45), light = mix(col, [255, 255, 255], 0.35);
    const wf = u => w * (u < 0.04 ? 0.6 + 0.4 * u / 0.04 : 1) * (u > 0.7 ? 1 - 0.55 * smooth(0.7, 1, u) : 1);
    g.save();
    g.globalAlpha = a; g.fillStyle = rgba(dark); ribbonPath(g, pts, u => wf(u) * 1.06); g.fill();
    g.fillStyle = rgba(col); ribbonPath(g, pts, wf); g.fill();
    // Rollenstreifen
    g.lineCap = 'round';
    for (let k = 0; k < 5; k++) {
      const off = (k / 4 - 0.5) * w * 0.7;
      const sh = pts.map((p, i) => {
        const q = pts[Math.min(pts.length - 1, i + 1)], r = pts[Math.max(0, i - 1)];
        let dx = q[0] - r[0], dy = q[1] - r[1]; const d = Math.hypot(dx, dy) || 1;
        return [p[0] - dy / d * off, p[1] + dx / d * off];
      });
      g.globalAlpha = a * (0.18 + 0.2 * rnd(k, 9)); g.strokeStyle = rgba(k % 2 ? light : dark); g.lineWidth = Math.max(1, w * 0.05);
      centerLine(g, sh, 0.03 + 0.1 * rnd(k, 3), 0.9 - 0.2 * rnd(k, 4)); g.stroke();
    }
    g.restore();
  }

  // ------------------------------------------------------------ Blitz
  function boltPts(x1, y1, x2, y2, seed, depth = 6, rough = 0.28) {
    let pts = [[x1, y1], [x2, y2]];
    let disp = Math.hypot(x2 - x1, y2 - y1) * rough;
    for (let d = 0; d < depth; d++) {
      const np = [pts[0]];
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
        const off = (rnd(seed * 31 + d * 7 + i, 1) - 0.5) * disp;
        np.push([mx - dy / l * off, my + dx / l * off], b);
      }
      pts = np; disp *= 0.52;
    }
    return pts;
  }
  const BOLT = [255, 214, 90];
  function bolt(g, x1, y1, x2, y2, seed, w, o = {}) {
    const col = o.col || BOLT, a = o.alpha ?? 1;
    const main = boltPts(x1, y1, x2, y2, seed, o.depth || 6, o.rough || 0.28);
    const branches = [];
    const nb = o.branches ?? 2;
    for (let b = 0; b < nb; b++) {
      const k = Math.floor(main.length * (0.25 + 0.5 * rnd(seed + b, 5)));
      const p = main[k], q = main[Math.min(main.length - 1, k + 3)];
      const ang = Math.atan2(q[1] - p[1], q[0] - p[0]) + (rnd(seed + b, 6) - 0.5) * 1.6;
      const len = Math.hypot(x2 - x1, y2 - y1) * (0.15 + 0.25 * rnd(seed + b, 7));
      branches.push(boltPts(p[0], p[1], p[0] + Math.cos(ang) * len, p[1] + Math.sin(ang) * len, seed * 7 + b, 4, 0.3));
    }
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    const draw = (pts, lw) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.lineWidth = lw; g.stroke(); };
    add(g, () => {
      g.strokeStyle = rgba(col); g.globalAlpha = 0.22 * a; draw(main, w * 7); branches.forEach(b => draw(b, w * 4));
      g.globalAlpha = 0.5 * a; draw(main, w * 2.6); branches.forEach(b => draw(b, w * 1.4));
    });
    g.strokeStyle = 'rgba(255,252,236,1)'; g.globalAlpha = a; draw(main, w); branches.forEach(b => draw(b, w * 0.55));
    g.restore();
  }

  // ------------------------------------------------------------ Fliese
  const TILE = [76, 205, 140];
  function tile(g, x, y, s, ang, a, o = {}) {
    if (a <= 0.003) return;
    g.save(); g.translate(x, y); g.rotate(ang); g.globalAlpha = a;
    const h = s / 2, r = s * 0.08;
    // Fliese: dunkle Glasur mit grünem Glanz und hellem Fugenrand
    g.fillStyle = 'rgb(10,24,18)'; g.beginPath(); g.roundRect(-h, -h, s, s, r); g.fill();
    const gr = g.createLinearGradient(-h, -h, h, h);
    gr.addColorStop(0, rgba(mix(TILE, [255, 255, 255], 0.25), 0.9)); gr.addColorStop(0.5, rgba(TILE, 0.55)); gr.addColorStop(1, rgba(mix(TILE, [0, 0, 0], 0.5), 0.8));
    g.fillStyle = gr; g.beginPath(); g.roundRect(-h * 0.86, -h * 0.86, s * 0.86, s * 0.86, r * 0.8); g.fill();
    g.strokeStyle = rgba([210, 255, 230], 0.75); g.lineWidth = Math.max(1, s * 0.035); g.beginPath(); g.roundRect(-h, -h, s, s, r); g.stroke();
    g.globalAlpha = a * 0.5; g.fillStyle = 'rgba(255,255,255,0.8)';
    g.beginPath(); g.moveTo(-h * 0.7, -h * 0.7); g.lineTo(-h * 0.1, -h * 0.7); g.lineTo(-h * 0.7, -h * 0.1); g.closePath(); g.fill();
    if (o.glow) add(g, () => gl(g, RV.GL[1], 0, 0, s * 1.4, 0.35 * o.glow * a));
    g.restore();
  }

  // ------------------------------------------------------------ Glut, Asche, Funken
  function embers(g, t, n, area, o = {}) {
    const [x0, y0, x1, y1] = area, col = o.col || [255, 120, 60];
    const rise = (o.rise ?? 0.08) * H, drift = (o.drift ?? 0.03) * W;
    add(g, () => {
      for (let k = 0; k < n; k++) {
        const per = 3 + 4 * rnd(k, 1), ph = (t / per + rnd(k, 2)) % 1;
        const x = lerp(x0, x1, rnd(k, 3)) + drift * ph + Math.sin(t * (0.6 + rnd(k, 4)) + k) * 12 * U;
        const y = lerp(y1, y0, ph) - rise * ph * 0.5;
        const fl = 0.5 + 0.5 * Math.sin(t * (5 + 4 * rnd(k, 5)) + k * 1.7);
        const a = (o.alpha ?? 1) * Math.sin(Math.PI * ph) * (0.35 + 0.65 * fl);
        gl(g, RV.S_WARM, x, y, (4 + 8 * rnd(k, 6)) * U * (o.size || 1), a * 0.8);
        g.globalAlpha = a; g.fillStyle = rgba(mix(col, [255, 240, 200], fl * 0.5));
        g.fillRect(x - U, y - U, 2.2 * U, 2.2 * U);
      }
    });
  }

  // Rauchschwaden: weiche dunkle Kugeln, die aufsteigen und wachsen
  function smoke(g, x, y, t, n, o = {}) {
    const col = o.col || [12, 8, 10], size = (o.size || 60) * U, rise = (o.rise || 0.25) * H, a = o.alpha ?? 0.6;
    for (let k = 0; k < n; k++) {
      const per = 4 + 3 * rnd(k, 1), ph = (t / per + rnd(k, 2)) % 1;
      const px = x + (rnd(k, 3) - 0.5) * size * 0.8 + (o.wind || 0.6) * size * 3 * ph + Math.sin(t * 0.7 + k) * size * 0.2;
      const py = y - rise * ph;
      const r = size * (0.5 + 1.6 * ph) * (0.7 + 0.6 * rnd(k, 4));
      const al = a * Math.sin(Math.PI * Math.min(1, ph * 1.4)) * (1 - ph * 0.5);
      const gr = g.createRadialGradient(px, py, 0, px, py, r);
      gr.addColorStop(0, rgba(col, al)); gr.addColorStop(0.6, rgba(col, al * 0.5)); gr.addColorStop(1, rgba(col, 0));
      g.fillStyle = gr; g.fillRect(px - r, py - r, r * 2, r * 2);
    }
  }

  RV.fx = { add, gl, PAPER, paper, brushStroke, ensoPts, brushEmblem, polyLen, trail, ribbonPath, centerLine, water, droplets, paintRibbon,
    boltPts, bolt, tile, embers, smoke, smooth, WATER, TILE, BOLT };
})(window.RV);
