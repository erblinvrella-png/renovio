/* Renovio – „Die Linie“. Der ganze Film spielt an einer einzigen, 47 m langen Wand. Einheit Meter, Zeit in Sekunden. */
'use strict';
const RED = srgb('#ef4a43'), WHITE = srgb('#f4f1ee'), BASE = srgb('#55565c');
const HX = 25.3, HS = .50;                       // Haus vom Nikolaus: linke untere Ecke, Breite
const PH = { w: .29, h: .66, x: 30.98, y: .165 }; // Telefon 1
const P2 = { x: 34.0, y: .155, s: 1.25 };                // Telefon 2 (Chat)
const smooth = (t, a, b) => E.io(lin(t, a, b));
// Umkehrung der Kreisflächen-Verteilung: k in 0…1 -> Höhe -1…1, so dass gleich breite k-Schritte gleich viel Linsenfläche bedeuten
const halbkreis = k => { let a = -1, b = 1; for (let i = 0; i < 24; i++) { const y = (a + b) / 2; if (.5 + (y * Math.sqrt(1 - y * y) + Math.asin(y)) / Math.PI < k) a = y; else b = y; } return (a + b) / 2; };

const Film = {
  async load(e) {
    this.e = e;
    const bmp = async u => createImageBitmap(await (await fetch(u)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none', imageOrientation: 'none' });
    const [wall, fine, T, tm] = await Promise.all([bmp('tex/wall.png'), bmp('tex/fine.png'), fetch('tex/text.json').then(r => r.json()), fetch('timing.json').then(r => r.json())]);
    this.wall = e.texImage(wall, { srgb: false, repeat: true, flip: false }); this.fine = e.texImage(fine, { srgb: false, repeat: true, flip: false });
    this.T = {}; for (const k in T) this.T[k] = e.text(T[k]);
    this.tm = tm; this.setup(tm);
    await UI.load(e);
    this.build(e);
    this.cards = {}; for (const k of ['card0', 'card1', 'card3', 'card2']) this.cards[k] = e.texImage(await UI.cardCanvas(k), { srgb: true });
  },

  /* ---------- Zeiten ---------- */
  vs(id) { return this.tm.vo[id].t; }, ve(id) { const v = this.tm.vo[id]; return v.t + v.d; },
  wt(id, i) { const v = this.tm.vo[id]; return v.t + v.w[i][1]; }, we(id, i) { const v = this.tm.vo[id]; return v.t + v.w[i][2]; },
  /* Wie weit ist der Satz gesprochen? -> Wischposition in em */
  front(T, id, i0, t, lead = .09, sp = 1) {
    const ws = T.t.split(' '), v = this.tm.vo[id]; let ci = 0, x = -1;
    for (let j = 0; j < ws.length; j++) {
      let x0 = 1e9, x1 = -1e9; for (const l of T.let) if (l[2] >= ci && l[2] < ci + ws[j].length) { x0 = Math.min(x0, l[0]); x1 = Math.max(x1, l[1]); }
      const w = v.w[i0 + j], a = v.t + w[1] - lead, b = a + (Math.max(w[2], w[1] + .16) - w[1]) * sp; ci += ws[j].length + 1;
      if (t >= b) x = x1 + .5; else if (t > a) { x = x0 + (x1 + .5 - x0) * (t - a) / (b - a); break; } else break;
    } return x;
  },
  say(k, id, i0, t, x, y, size, o = {}) { const T = this.T[k], f = this.front(T, id, i0, t, o.lead == null ? .09 : o.lead, o.sp || 1); if (f <= -.9) return false; this.e.write(T, x, y, size, Object.assign({ ch: 'W', wx: f, ws: .7 }, o)); return f >= T.w; },
  /* Text, der ab Zeit a in dauer d erscheint */
  show(k, t, a, d, x, y, size, o = {}) { if (t < a) return; const T = this.T[k], f = lin(t, a, a + d) * (T.w + .9); this.e.write(T, x, y, size, Object.assign({ ch: 'W', wx: f, ws: .8 }, o)); },
  dot(k, x, y, size, t, a, o = {}) { if (t < a) return; const w = (this.T[k].w - .03) * size, s = E.back(lin(t, a, a + .22)); this.e.write(this.T.dot, x + w + .16 * size * (1 - s), y, size * s, Object.assign({ ch: 'R' }, o)); },

  setup(tm) {
    const c = this.c = {}, vs = i => this.vs(i), ve = i => this.ve(i), wt = (i, k) => this.wt(i, k);
    c.lamp = tm.lamp; c.sn1 = tm.snap1; c.sn2 = tm.snap2; c.hs = tm.house; c.hb = tm.beat / 2;
    c.ge = wt('02', 5); c.sa = wt('02', 6); c.mm = wt('02', 7); c.mmE = ve('02');
    c.tg = wt('05', 1); c.fo = wt('06', 7); c.or = wt('06', 8); c.bu = wt('06', 10);
    c.send = tm.send; c.stamp = tm.stamp; c.price = wt('09', 5); c.tick0 = tm.tick0; c.tick1 = tm.tick1; c.kv = wt('09', 12);
    c.roll = tm.roll; c.peel = tm.peel; c.lg2 = vs('10'); c.end = tm.dur;
    /* Chat: Nachrichten und Impulse in der Leitung */
    const z = wt('08', 6) + .56; this.chat = [wt('08', 3) - .05, wt('08', 5) + .06, wt('08', 6) - .02, z + .05, wt('08', 7) + .06]; this.zusagen = z; this.zusagenY = 466; const q = this.chat; tm.pulses = [[1, q[0] - .27], [-1, q[1] - .02], [1, q[2] - .27], [-1, q[3]], [1, q[4] - .27]];
    /* Kamera: t, Auge xyz, Ziel xyz, Öffnungswinkel, Rollwinkel, Blende */
    const K = [
      [0.0, -1.32, .050, .300, -.72, .006, .012, .62, .02, .0100],
      [c.lamp + .2, -1.29, .050, .300, -.69, .006, .012, .62, .02, .0100],
      [2.38, -.42, -.09, 1.62, -.10, .06, 0, .54, .004, .0080],
      [3.2, -.17, -.085, 2.20, .01, .07, 0, .50, 0, .0060],
      [c.sn1, -.07, -.05, 2.12, .02, .065, 0, .50, 0, .0060],
      [c.sn1 + .90, .02, -.02, 2.02, .07, .06, 0, .50, 0, .0060],
      [vs('02') - .15, .75, .0, 1.75, 1.0, .03, 0, .50, .0, .005],
      [vs('02') + .55, 1.90, -.01, 1.52, 2.0, .015, 0, .50, 0, .005],
      [c.ge - .62, 2.00, .0, 1.56, 2.07, .018, 0, .50, 0, .005],
      [c.ge - .10, 4.02, .10, 1.44, 4.10, .125, 0, .50, 0, .005],
      [c.ge + .66, 4.10, .10, 1.37, 4.13, .125, 0, .50, 0, .005],
      [c.sa - .08, 5.86, .12, 1.50, 5.94, .145, 0, .50, 0, .005],
      [c.sa + .68, 5.98, .12, 1.43, 6.0, .145, 0, .50, 0, .005],
      [c.mm + .04, 7.74, .05, 1.54, 7.85, .045, 0, .50, 0, .005],
      [c.mm + .70, 7.86, .045, 1.47, 7.90, .042, 0, .50, 0, .005],
      [c.mmE + .30, 8.22, .012, .54, 8.285, .006, 0, .50, .0, .008],
      [c.mmE + .64, 8.27, .012, .52, 8.305, .006, 0, .50, .0, .008],
      [vs('03') + .15, 10.35, .06, 1.72, 10.45, .06, 0, .50, 0, .005],
      [wt('03', 5), 11.35, .06, 1.84, 11.45, .06, 0, .50, 0, .005],
      [wt('03', 8), 12.72, .10, 2.05, 12.80, .10, 0, .50, -.025, .005],
      [ve('03') + .10, 13.6, .05, 2.9, 13.75, .06, 0, .51, -.035, .005],
      [ve('03') + .95, 16.35, -.02, 5.0, 16.55, .0, 0, .52, .03, .004],
      [c.sn2 - .10, 16.52, -.02, 4.72, 16.62, .0, 0, .52, .012, .004],
      [c.sn2 + .10, 16.56, .0, 4.78, 16.64, .0, 0, .52, 0, .004],
      [c.sn2 + .62, 16.9, .02, 4.55, 17.1, .02, 0, .52, 0, .004],
      [vs('05') - .02, 21.75, .12, 3.25, 22.05, .10, 0, .50, 0, .005],
      [c.tg + .3, 22.02, .10, 3.12, 22.16, .09, 0, .50, 0, .005],
      [ve('05') - .06, 22.25, .10, 2.98, 22.27, .09, 0, .50, 0, .005],
      [c.hs + .10, 25.12, .33, 2.30, 25.36, .34, 0, .50, 0, .005],
      [c.hs + 8 * c.hb - .1, 25.54, .33, 2.16, 25.62, .34, 0, .50, 0, .005],
      [wt('06', 4), 26.18, .245, 2.76, 26.32, .24, 0, .50, 0, .005],
      [c.fo - .1, 26.30, .24, 2.72, 26.35, .235, 0, .50, 0, .005],
      [ve('06') + .34, 26.40, .235, 2.66, 26.37, .23, 0, .50, 0, .005],
      [vs('07') + .02, 30.40, .16, 1.66, 30.60, .165, 0, .50, 0, .005],
      [wt('07', 7), 30.60, .16, 1.55, 30.655, .165, 0, .50, 0, .005],
      [c.send + .10, 30.72, .165, 1.47, 30.70, .165, 0, .50, 0, .005],
      [c.send + .48, 30.88, .165, 1.50, 30.98, .165, 0, .50, 0, .005],
      [vs('08') + .38, 33.26, .135, 2.06, 33.42, .135, 0, .50, 0, .005],
      [wt('08', 6), 33.42, .135, 1.98, 33.43, .135, 0, .50, 0, .005],
      [ve('08') + .30, 33.54, .135, 1.93, 33.44, .135, 0, .50, 0, .005],
      [vs('09') + .10, 37.14, .12, 2.42, 37.32, .12, 0, .50, 0, .005],
      [c.stamp - .02, 37.31, .12, 2.36, 37.36, .12, 0, .50, 0, .005],
      [c.price - .52, 37.40, .12, 2.31, 37.38, .12, 0, .50, 0, .005],
      [c.price + .28, 39.80, .11, 2.26, 39.92, .10, 0, .50, 0, .005],
      [c.kv - .35, 39.91, .105, 2.25, 39.94, .095, 0, .50, 0, .005],
      [c.kv + .55, 41.12, .06, 2.12, 41.22, .05, 0, .50, 0, .005],
      [ve('09') + .10, 41.34, .05, 2.00, 41.38, .045, 0, .50, 0, .005],
      [c.roll - .02, 45.05, -.02, 2.72, 45.20, -.02, 0, .50, 0, .004],
      [c.roll + 1.5, 45.18, -.03, 2.74, 45.20, -.03, 0, .50, 0, .004],
      [c.end + .5, 45.21, -.035, 2.58, 45.20, -.035, 0, .50, 0, .004]
    ];
    this.K = K;
    /* monotone kubische Interpolation: weich, ohne Überschwingen */
    const n = K.length, m = K[0].length; this.M = K.map(() => new Array(m).fill(0));
    for (let j = 1; j < m; j++) { const d = []; for (let i = 0; i < n - 1; i++) d.push((K[i + 1][j] - K[i][j]) / (K[i + 1][0] - K[i][0])); for (let i = 1; i < n - 1; i++) { if (d[i - 1] * d[i] <= 0) this.M[i][j] = 0; else { const h0 = K[i][0] - K[i - 1][0], h1 = K[i + 1][0] - K[i][0], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; this.M[i][j] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); } } }
    for (let i = 1; i < n; i++) if (K[i][0] <= K[i - 1][0]) console.error('Kamera-Schlüssel nicht aufsteigend: ' + i + ' ' + K[i - 1][0].toFixed(2) + ' ' + K[i][0].toFixed(2));
    this.shakes = [[c.sn1, .011, 13], [c.sn2, .034, 11], [c.stamp, .012, 14], [c.ge + .02, .004, 16]];
  },
  cam(t) {
    const K = this.K; let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1], h = b[0] - a[0], s = clamp((t - a[0]) / h), s2 = s * s, s3 = s2 * s, v = [];
    for (let j = 1; j < a.length; j++) v.push((2 * s3 - 3 * s2 + 1) * a[j] + (s3 - 2 * s2 + s) * h * this.M[i][j] + (-2 * s3 + 3 * s2) * b[j] + (s3 - s2) * h * this.M[i + 1][j]);
    const d = v[2]; let ox = 0, oy = 0, ro = 0; const q = .0011 * d; ox += q * (Math.sin(t * 1.31) + .6 * Math.sin(t * 2.17 + 1)); oy += q * (Math.sin(t * 1.07 + 2) + .6 * Math.sin(t * 1.93)); ro += .0012 * Math.sin(t * .83 + .5);
    for (const [t0, A, f] of this.shakes) if (t > t0 && t < t0 + .8) { const u = t - t0, k = A * Math.exp(-u * 8.5); ox += k * Math.sin(u * f * 6.28) * .6; oy += k * Math.sin(u * f * 5.1 + .6); ro += k * .35 * Math.sin(u * f * 4.3); }
    return { eye: [v[0] + ox, v[1] + oy, v[2]], at: [v[3] + ox * .7, v[4] + oy * .7, v[5]], fov: v[6], roll: v[7] + ro, ap: v[8], focus: null };
  },
  lamp(t, cam) {
    const c = this.c, k = Math.max(.55, cam.eye[2] / 2.2), macro = smooth(cam.eye[2], .9, .4) * (t < 4 ? 1 : 0), X = cam.at[0], Y = cam.at[1];
    let on = 1, tint = [1, .90, .76];
    if (t < c.lamp) on = 0; else if (t < c.lamp + .07) on = .55; else if (t < c.lamp + .15) on = .05; else if (t < c.lamp + .20) on = .8; else if (t < c.lamp + .24) on = .25; else on = mix(.62, 1, smooth(t, c.lamp + .24, c.lamp + 1.0));
    const chaos = smooth(t, this.wt('03', 6), this.ve('03') + .7) * (1 - lin(t, c.sn2 - .02, c.sn2 + .05)), home = smooth(t, c.hs - .5, c.hs + .5) * (1 - smooth(t, this.vs('06') + .1, this.vs('06') + 1.3)), fin = smooth(t, c.roll - .4, c.roll + .3);
    if (chaos > 0) { on *= mix(1, .72 + .10 * Math.sin(t * 31) * Math.sin(t * 7.7), chaos); tint = [mix(1, .80, chaos), mix(.90, .88, chaos), mix(.76, .98, chaos)]; }
    if (t > c.sn2 && t < c.sn2 + .9) on *= 1 + .5 * Math.exp(-(t - c.sn2) * 7);
    if (t > c.sn1 && t < c.sn1 + .7) on *= 1 + .35 * Math.exp(-(t - c.sn1) * 8);
    on *= mix(1, .74, home); on *= mix(1, .90, fin); if (fin > 0) tint = [1, mix(tint[1], .95, fin), mix(tint[2], .88, fin)];
    // Baustrahler oben links, dicht an der Wand
    const ev = smooth(t, c.sn2 - .02, c.sn2 + .55), ek = mix(1, 1.85, ev), off = [mix(-1.25 * ek, -.55, macro), mix(1.15 * ek, .62, macro), mix(.62 * ek, .40, macro)], kk = mix(k, 1, macro);
    const pos = [X + off[0] * kk * mix(1, .92, fin), Y + off[1] * kk, off[2] * kk * mix(1, 1.42, fin)];
    const pow = mix(mix(5.9, 8.0, ev) * ek * ek, 1.5, macro) * kk * kk * on * mix(1, .92, fin);
    const am = Math.max(on > .02 ? 1 : 0, 0) * mix(1, .55, Math.max(home, chaos * .4)) * mix(1, 1.5, fin);
    return { pos, at: [X + .15 * kk, Y - .10 * kk, 0], in: .40, out: 1.10, pow, col: tint, fill: V.mul([.040, .052, .078], am * smooth(t, c.lamp, c.lamp + 1.2)), fillDir: [.7, -.2, .8], amb: V.mul([.018, .021, .028], am * smooth(t, c.lamp, c.lamp + 1.2)), size: .028 * kk, sfov: 1.75, even: [X, Y, .34 * ev / kk, .16 * ev / kk], haze: .0062 / kk / mix(1, 2.3, ev) * mix(1, .5, fin) };
  },

  /* ---------- Requisiten ---------- */
  build(e) {
    const m = d => e.mesh(d), c = this.c; this.m = {};
    Object.assign(this.m, {
      str: m(Mesh.rod(-2.2, 2.4, .0021, 320, 8)), lvl: m(Mesh.rbox(.62, .052, .024, .004, .0012)), cap: m(Mesh.rbox(.018, .056, .028, .004, .0012)), win: m(Mesh.rplane(.074, .034, .005)), vial: m(Mesh.rplane(.060, .0185, .009)), win2: m(Mesh.rplane(.034, .034, .017)), logo: m(Mesh.rplane(.125, .034, .0001)),
      blade: m(Mesh.rbox(.30, .135, .0014, .004, .0004)), grip: m(Mesh.cyl(.135, .0165, 28)), post: m(Mesh.cyl(.045, .006, 14)), rail: m(Mesh.rbox(.21, .024, .006, .003, .001)),
      seg: m(Mesh.rbox(.226, .0165, .0032, .0075, .0005)), rivet: m(Mesh.cyl(.0016, .0036, 16)),
      phone: m(Mesh.rbox(PH.w + .017, PH.h + .017, .021, .045, .0028, 14)), glass: m(Mesh.rplane(PH.w + .009, PH.h + .009, .041, 14)), scr: m(Mesh.rplane(PH.w, PH.h, .0375, 14)),
      card: m(Mesh.rbox(.46, .46 * UI.cardAspect, .008, .0207, .0009, 10)), cardF: m(Mesh.rplane(.4583, .4583 * UI.cardAspect, .0201, 10)),
      roll: m(Mesh.cyl(.51, .048, 56)), rcap: m(Mesh.cyl(.012, .034, 32)), wire: m(Mesh.tube([[.25, 0, 0], [.285, 0, 0], [.302, -.012, .004], [.306, -.04, .012], [.304, -.17, .052], [.292, -.196, .062], [.26, -.206, .068], [.05, -.225, .088], [.018, -.235, .094], [.004, -.26, .10], [0, -.36, .112]].map(p => p), .0055, 12)), hand: m(Mesh.tube([[0, -.33, .108], [0, -.36, .112], [0, -.50, .128], [0, -.56, .135]], .0185, 20)), pole: m(Mesh.tube([[0, -.55, .134], [0, -3.4, .52]], .0125, 16)),
      tape: m(Mesh.strip(2.9, .031, 420)), stampB: m(Mesh.cyl(.045, .205, 64)), stampH: m(Mesh.cyl(.16, .030, 32)), stampK: m(Mesh.cyl(.05, .047, 32))
    });
    this.lv = e.texImage(UI.levelCanvas(), { srgb: true }); this.rul = [0, 1, 2, 3, 4].map(i => e.texImage(UI.ruleCanvas(i), { srgb: true }));
    /* Linien */
    const seg = (a, b, n) => { const p = []; for (let i = 0; i <= n; i++) p.push([mix(a, b, i / n), 0]); return p; };
    this.L1 = e.path(seg(-3, 9.55, 60));
    // Weg wird krumm, dann Knäuel
    this.wob = x => { const A = .23 * E.io(lin(x, 11.75, 13.7)) + .010 * E.io(lin(x, 10.6, 11.6)); return A * Math.sin((x - 11.72) * 4.05) * mix(1, .8, lin(x, 13.6, 14.2)); };
    const W = []; for (let x = 9.55; x < 14.12; x += .02) W.push([x, this.wob(x)]);
    { // Knäuel: Wegpunkte anlaufen und unterwegs Schlaufen drehen
      const WP = [[14.78, .60, .15, 1], [15.30, -.55, .20, 1], [15.95, .42, .13, -1], [15.02, -.02, .24, -1], [15.75, -.74, .11, 1], [16.62, .62, .19, 1], [16.10, -.16, .27, -1], [17.10, -.62, .14, 1], [16.75, .12, .20, 1], [17.72, .60, .16, -1], [17.28, -.12, .24, 1], [18.25, -.50, .17, 1], [17.85, .14, .12, -1], [18.62, .44, .19, -1], [18.80, -.18, .10, 1], [19.12, .0, 0, 0], [19.3, 0, 0, 0]];
      let [x, y] = W[W.length - 1]; const q = W[W.length - 4]; let h = Math.atan2(y - q[1], x - q[0]), k = 0, loop = 0, dir = 0, R = .2; const ds = .021, r = rng(4), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)); let wob = 0;
      for (let i = 0; i < 2400 && k < WP.length; i++) { wob = wob * .97 + (r() - .5) * .05; if (loop > 0) { const d = ds / R * (1 + .35 * Math.sin(loop * 1.7)); h += dir * d; loop -= d; if (loop <= 0) k++; } else { const T = WP[k], dx = T[0] - x, dy = T[1] - y, d = Math.hypot(dx, dy), a = wrap(Math.atan2(dy, dx) - h), m = ds / (k > 14 ? .16 : .13); h += clamp(a * .14, -m, m) + wob * .10; if (d < (k > 14 ? .05 : .10) || (k > 14 && x > T[0] - .02)) { if (T[2]) { loop = 2 * Math.PI * (.92 + .3 * r()); dir = T[3]; R = T[2]; } else k++; } } x += ds * Math.cos(h); y += ds * Math.sin(h); W.push([x, y]); }
      const z = W[W.length - 1]; for (let i = 1; i <= 8; i++) W.push([mix(z[0], 19.32, i / 8), z[1] * (1 - i / 8)]); }
    this.W = W; this.L3 = e.path(W, true); this.L3b = e.path(W, true); this.Wl = []; { let s = 0; W.forEach((p, i) => { if (i) s += Math.hypot(p[0] - W[i - 1][0], p[1] - W[i - 1][1]); this.Wl.push(s); }); } this.WL = this.Wl[this.Wl.length - 1];
    this.ls = x => { let i = 0; while (i < 228 && W[i][0] < x) i++; return this.Wl[i]; };
    { // Textbogen: im Tal rücken die Buchstaben auseinander, damit sich ihre Köpfe nicht berühren
      const L = this.Wl, ang = i => { const a = W[Math.max(0, i - 3)], b = W[i + 3]; return Math.atan2(b[1] - a[1], b[0] - a[0]); }, tb = this.wmap = []; let u = 0; const i0 = 11; for (let i = i0; i < 300; i++) { tb.push([u, i]); const k = (ang(i + 2) - ang(i - 2)) / Math.max(1e-4, L[i + 2] - L[i - 2]), h = .095; u += (L[i + 1] - L[i]) * (1 - clamp(k * h, -.12, .62)); } }
    this.L4 = e.path(seg(19.3, HX, 24));
    const B = [HX, 0], C = [HX + HS, 0], D = [HX, HS], G = [HX + HS, HS], A = [HX + HS / 2, HS * 1.5]; const ho = [B, D, G, C, B, G, A, D, C]; this.hp = ho;
    const sub = pts => { const o = []; const r = rng(5); for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 12; k++) { const u = k / 12, j = k ? .0016 : 0; o.push([mix(pts[i][0], pts[i + 1][0], u) + (r() - .5) * j, mix(pts[i][1], pts[i + 1][1], u) + (r() - .5) * j]); } o.push(pts[pts.length - 1]); return o; };
    this.house = e.path(sub(ho)); this.hl = [0]; for (let i = 1; i < ho.length; i++) this.hl.push(this.hl[i - 1] + Math.hypot(ho[i][0] - ho[i - 1][0], ho[i][1] - ho[i - 1][1]));
    this.L6 = e.path(seg(HX + HS, 32.70, 40));
    const h2 = .23, q = 32.70, hs2 = [[q, 0], [q, h2], [q + h2, h2], [q + h2, 0], [q, 0], [q + h2, h2], [q + h2 / 2, h2 * 1.5], [q, h2], [q + h2, 0]]; this.house2 = e.path(sub(hs2)); this.L7 = e.path(seg(q + h2, 40.86, 50));
    const w = .115, wx = HX + HS / 2, wy = HS * 1.17; this.win = [e.path([[wx - w / 2, wy - w / 2], [wx - w / 2, wy + w / 2], [wx + w / 2, wy + w / 2], [wx + w / 2, wy - w / 2], [wx - w / 2, wy - w / 2]]), e.path([[wx, wy - w / 2], [wx, wy + w / 2]]), e.path([[wx - w / 2, wy], [wx + w / 2, wy]])];
    /* Strichliste */
    { const r = rng(21); this.tal = []; let x = 1.50; for (let g = 0; g < 4; g++) { for (let i = 0; i < 4; i++) { const a = x + i * .042, j = () => (r() - .5) * .008; this.tal.push(e.path([[a + j() + .004, -.075 + j()], [a + j(), -.13], [a + j() - .004, -.185 + j()]])); } this.tal.push(e.path([[x - .026, -.168], [x + .06, -.13], [x + .152, -.088]])); x += .245; } }
    this.mark = e.path([[8.302, .046], [8.3, -.05]]); this.ticks = []; for (let i = 0; i <= 30; i++) this.ticks.push(e.path([[0, -.012], [0, i % 5 ? -.040 : -.066]]));
    this.lead = { fo: e.path([[26.60, .452], [26.75, .455], [26.90, .462]]), bu: e.path([[26.60, .133], [26.75, .190], [26.90, .252]]), or: e.path([[26.60, .083], [26.75, .072], [26.90, .064]]) };
    { const ci = (x, y, R, n = 90, a0 = 0, a1 = 2 * Math.PI) => { const p = []; for (let i = 0; i <= n; i++) { const a = mix(a0, a1, i / n); p.push([x + R * Math.cos(a), y + R * Math.sin(a)]); } return e.path(p); }; const [x, y] = this.sp = [36.61, .222]; this.stR = [ci(x, y, .196), ci(x, y, .128)]; this.stC = e.path([[x - .055, y + .002], [x - .015, y - .040], [x + .062, y + .048]]); }
    { const [x0, y0, x1, y1, r] = [44.289, -.463, 45.177, -.345, .059], p = []; const arc = (cx, cy, a) => { for (let i = 0; i <= 10; i++) { const b = a + i / 10 * Math.PI / 2; p.push([cx + r * Math.cos(b), cy + r * Math.sin(b)]); } }; p.push([(x0 + x1) / 2, y1]); arc(x0 + r, y1 - r, Math.PI / 2); arc(x0 + r, y0 + r, Math.PI); arc(x1 - r, y0 + r, 1.5 * Math.PI); arc(x1 - r, y1 - r, 0); p.push([(x0 + x1) / 2, y1]); this.btn = e.path(p); }
    /* Staub */
    this.d1 = dustCloud(e, { x0: -1.9, x1: 2.1, n: 5200, puffs: 760, v: 1.0, seed: 3 });
    this.d2 = dustCloud(e, { x0: 14.0, x1: 19.3, n: 7000, puffs: 900, v: 1.9, seed: 8, ps: 1.9, gs: 1.7 });
    this.dn = NOTES.map((q, i) => dustCloud(e, { x0: q[1], x1: q[1] + this.T[q[0]].w * q[3], y: (x, r) => q[2] + (r() * .7) * q[3] + (x - q[1]) * Math.tan(q[4]), n: 500, puffs: 46, v: .5, seed: 50 + i, ps: 1.2, gs: 1.7 }));
    this.dh = [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = ho[i], b = ho[i + 1]; return dustCloud(e, { x0: Math.min(a[0], b[0]) - .001, x1: Math.max(a[0], b[0]) + .001, y: (x, r) => Math.abs(b[0] - a[0]) < .01 ? mix(a[1], b[1], r()) : mix(a[1], b[1], (x - a[0]) / (b[0] - a[0])), n: 420, puffs: 12, v: .34, seed: 70 + i, ps: .7 }); });
    this.ds = dustCloud(e, { x0: 36.42, x1: 36.80, y: (x, r) => { const s = Math.sqrt(Math.max(0, .196 ** 2 - (x - 36.61) ** 2)); return .222 + (r() < .5 ? -1 : 1) * s; }, n: 1300, puffs: 34, v: .62, seed: 90, ps: .8 });
    this.dr = [0, 1, 2, 3, 4].map(i => dustCloud(e, { x0: 43.95 + i * .5, x1: 44.45 + i * .5, y: (x, r) => (r() - .5) * 1.3, n: 260, puffs: 0, v: .5, seed: 120 + i, gs: 1.3 }));
  },

  /* ---------- Szenen: alles, was auf der Wand steht ---------- */
  s1(t) {
    const e = this.e, T = this.T, c = this.c; if (t < c.sn1 + 2.6) {
      this.say('s1a', '01', 0, t, -.83, .235, .135); this.say('s1b', '01', 3, t, -.83, .085, .135); this.dot('s1b', -.83, .085, .135, t, c.sn1, {});
      if (t < c.sn1 + .46) { const pull = E.io(lin(t, 1.0, c.sn1 - .25)), rel = t < c.sn1 - .034 ? 1 : 1 - lin(t, c.sn1 - .034, c.sn1), tr = pull * .0011 * Math.sin(t * 83) * lin(t, 2.2, c.sn1), u = Math.max(0, t - c.sn1), vb = t > c.sn1 ? Math.exp(-u * 11) : 0; const sk = 1 - E.io(lin(t, c.sn1 + .18, c.sn1 + .46)); e.obj(this.m.str, M4.sc(1, sk, sk), { kv: 2, mat: 1, col: srgb('#ee7f76'), rough: .85, d0: [(.012 + .125 * pull) * rel + tr + .004, 1.55, .022 * vb * Math.sin(u * 190), .010 * vb * Math.sin(u * 170 + 1)], d1: [-2.05, 2.3, .003, 0] }); }
      if (t > c.sn1) e.dust(this.d1, { t: t - c.sn1, drag: 6.2, grav: .22, swirl: .05 });
    }
    if (t >= c.sn1) { const fr = t < c.sn1 + .9 ? 2.4 : Math.max(2.4, Math.min(9.55, this.cam(t).at[0] + 1.35 + 1.2 * lin(t, c.sn1 + .9, c.sn1 + 2))); e.stroke(this.L1, { ch: 'r', w: .0062, halo: .022, haloA: .9, cord: 150, rag: .5, to: fr + 3 }); }
  },
  s2(t) {
    const e = this.e, c = this.c, v2 = this.vs('02'), I = M4; if (t < v2 - .6) return;
    this.say('jt', '02', 0, t, 1.47, .085, .105); this.dot('jt', 1.47, .085, .105, t, this.we('02', 4) - .06);
    const ts = v2 - .02; this.tal.forEach((p, i) => { const a = ts + i * .075; e.stroke(p, { ch: 'w', w: .0085, rag: .9, to: p.len * E.out(lin(t, a, a + .07)), halo: .006, haloA: 0 }); });
    /* Gerade. – Wasserwaage */
    if (t > c.ge - .9 && t < c.mm + .6) {
      const X = 4.10, k = E.io3(lin(t, c.ge - .42, c.ge - .02)), u = t - (c.ge - .02), osc = u > 0 ? Math.exp(-u * 5.2) * Math.cos(u * 15) : 1; const rot = -.075 * (1 - k), y = .0275 + .075 * (1 - k), bub = .5 + .235 * (u > 0 ? osc * .9 : 1); const M = I.chain(I.tr(X, y, .0135 + .05 * (1 - k)), I.rz(rot));
      e.obj(this.m.lvl, M, { col: srgb('#d8342e'), rough: .28 }); for (const s of [-1, 1]) e.obj(this.m.cap, I.mul(M, I.tr(s * .307, 0, 0)), { col: [.012, .012, .014], rough: .5 });
      e.obj(this.m.win, I.mul(M, I.tr(0, 0, .0123)), { col: [.010, .010, .011], rough: .35, cast: 0 }); e.obj(this.m.vial, I.mul(M, I.tr(0, 0, .0128)), { mat: 5, d0: [bub, 0, 0, 0], emit: 1.15, cast: 0 }); e.obj(this.m.logo, I.mul(M, I.tr(-.165, 0, .0123)), { mat: 3, tex: this.lv, rough: .4, cast: 0 });
      for (const s of [.215]) { e.obj(this.m.win2, I.mul(M, I.tr(s, 0, .0123)), { col: [.010, .010, .011], rough: .3, cast: 0 }); }
    }
    this.say('ge', '02', 5, t, 3.545, .092, .30, { sp: .55, lead: .11 }); this.dot('ge', 3.545, .092, .30, t, this.wt('02', 5) + .30);
    /* Sauber. – Glättkelle */
    if (t > c.sa - .7) {
      const a = c.sa - .20, b = c.sa + .56, k = E.io(lin(t, a, b)), xf = mix(5.16, 6.92, k), fx = Math.min(6.62, xf - .05); if (k > 0) e.area([5.27, .024, fx, .372], { ch: 'S', kind: 1, edge: .012, seed: 4 });
      if (k < 1) { const lift = lin(t, b - .12, b), Y = .20, M = I.chain(I.tr(xf + .06, Y + .05 * lift, .014 + .22 * E.in2(lift)), I.rz(1.5708 + .10 * Math.sin(k * 5)), I.rx(-.12 - .35 * lift)); this.trowel(M); }
      const T = this.T.sa, f = (fx - .02 - 5.39) / .30; if (k > 0) { e.write(T, 5.39, .068, .30, { ch: 'W', wx: f, ws: .25 }); if (fx > 6.50) this.dot('sa', 5.39, .068, .30, t, c.sa + .42); }
    }
    /* Auf den Millimeter. – Zollstock */
    if (t > c.mm - .75) {
      const L = .2, x0 = 7.3, y0 = -.0165; let P = [x0, y0]; const st = c.mm - .22;
      for (let i = 0; i < 5; i++) { const k = E.back(lin(t, st + i * .055, st + i * .055 + .36)), th = (i % 2 ? -1 : 1) * (1 - k) * 1.50, z = .0036 + (i % 2 ? .0034 : 0), cx = P[0] + Math.cos(th) * L / 2, cy = P[1] + Math.sin(th) * L / 2, M = I.chain(I.tr(cx, cy, z), I.rz(th)); e.obj(this.m.seg, M, { mat: 4, tex: this.rul[i], rough: .42 }); P = [P[0] + Math.cos(th) * L, P[1] + Math.sin(th) * L]; if (i < 4) e.obj(this.m.rivet, I.chain(I.tr(P[0], P[1], .0068 + .0008), I.ry(1.5708)), { col: [.75, .62, .30], metal: 1, rough: .3, cast: 0 }); }
      this.say('mm', '02', 7, t, 7.3, .062, .128); this.dot('mm', 7.3, .062, .128, t, this.we('02', 9) - .02);
      e.stroke(this.mark, { ch: 'w', w: .0030, rag: .5, to: this.mark.len * lin(t, c.mmE + .02, c.mmE + .12) });
    }
  },
  trowel(M) {
    const e = this.e, I = M4; e.obj(this.m.blade, M, { col: [.60, .61, .63], metal: 1, rough: .30, mat: 2 }); e.obj(this.m.rail, I.mul(M, I.tr(0, 0, .0035)), { col: [.30, .31, .33], metal: 1, rough: .4 });
    for (const s of [-1, 1]) e.obj(this.m.post, I.chain(M, I.tr(s * .058, 0, .028), I.ry(1.5708)), { col: [.40, .41, .43], metal: 1, rough: .35 }); e.obj(this.m.grip, I.mul(M, I.tr(0, 0, .056)), { mat: 8, col: srgb('#a9642c'), rough: .45 });
  },
  s3(t) {
    const e = this.e, c = this.c, v3 = this.vs('03'), e3 = this.ve('03'); if (t < c.mmE - .3) return; const k = t < c.sn2 ? 0 : lin(t, c.sn2, c.sn2 + .115);
    const frz = c.fz = e3 + .92; let to; // wie weit ist der Weg schon „gegangen“
    if (t < e3 - .15) { const x = this.cam(t).at[0] + 1.0; to = this.ls(clamp(x, 9.6, 14.1)); } else { const a = this.ls(clamp(this.cam(e3 - .15).at[0] + 1.0, 9.6, 14.1)); to = mix(a, this.WL, E.io(lin(t, e3 - .15, frz))); }
    if (k > 0) { // Schnur strafft sich
      const q = E.in2(k), u = t - c.sn2 - .115, vb = u > 0 ? .03 * Math.exp(-u * 12) : 0, W = this.W, L = this.Wl, P = [], X0 = 9.55, X1 = 19.3; for (let i = 0; i < W.length; i += 2) { const s = L[i] / this.WL, a = [mix(X0, X1, s), vb * Math.sin(s * Math.PI * 7) * Math.sin(u * 150)]; P.push([mix(W[i][0], a[0], q), mix(W[i][1], a[1], q)]); } P.push([X1, 0]); e.repath(this.L3b, P); e.stroke(this.L3b, { ch: 'r', w: .0085, halo: .030, haloA: .95 * lin(k, .7, 1), cord: 150, rag: .5 });
    } else e.stroke(this.L3, { ch: 'r', w: .0085, halo: .014, haloA: .35, cord: 150, rag: .55, to });
    /* Satz fährt auf der krummen Linie */
    if (t < e3 + 1.6) { const T = this.T.wg, sz = .15, f = this.front(T, '03', 0, t), W = this.W, tb = this.wmap; e.writeOn(T, s => { let j = 0; while (j < tb.length - 2 && tb[j + 1][0] < s) j++; const q = clamp((s - tb[j][0]) / (tb[j + 1][0] - tb[j][0])), i = tb[j][1], a = W[Math.max(0, i - 3)], b = W[i + 3], u = W[i], v = W[i + 1]; return [mix(u[0], v[0], q), mix(u[1], v[1], q), Math.atan2(b[1] - a[1], b[0] - a[0])]; }, sz, { ch: 'W', dy: .034, ws: .07, la: (k, xc) => clamp((f - xc) / .5) }); }
    /* Zettelwirtschaft */
    NOTES.forEach((q, i) => { const a = e3 - .30 + i * .125, f = lin(t, a, a + .34); if (f <= 0) return; const o = t > c.sn2 ? 1 - lin(t, c.sn2 + .01, c.sn2 + .07) : 1; if (o > 0) e.write(this.T[q[0]], q[1], q[2], q[3], { ch: 'w', rot: q[4], wx: f * (this.T[q[0]].w + .6), ws: .5, a: o }); if (t > c.sn2 && t < c.sn2 + 1.3) e.dust(this.dn[i], { t: t - c.sn2, col: [.62, .60, .58], drag: 4.6, grav: 1.1, fade: .55 * (1 - smooth(t, c.sn2 + .25, c.sn2 + 1.25)) }); });
    if (t > c.sn2 + .10 && t < c.sn2 + 3) e.dust(this.d2, { t: t - c.sn2 - .10, drag: 5, grav: .25, swirl: .08 });
    /* Zeit, das geradezuziehen. */
    if (t > this.vs('04') - .3 && t < c.sn2 + 1.6) { const q = E.out5(lin(t, c.sn2, c.sn2 + .17)), u = Math.max(0, t - c.sn2), ro = mix(.115, 0, q) + .012 * Math.exp(-u * 9) * Math.sin(u * 60) * (u > 0 ? 1 : 0), sz = .30, w = this.T.zg.w * sz, X = 16.62, y = mix(.03, .10, q), f = this.front(this.T.zg, '04', 0, t); e.area([X - w / 2 - .22, -.13, X + w / 2 + .30, .42], { ch: 'S', kind: 1, edge: .03, seed: 9, a: 0 }); e.write(this.T.zg, X - Math.cos(ro) * w / 2, y - Math.sin(ro) * w / 2, sz, { ch: 'W', rot: ro, wx: f, ws: .7 }); if (t > c.sn2 + .02) { const s = E.back(lin(t, c.sn2 + .02, c.sn2 + .2)); e.write(this.T.dot, X + w / 2 - .01, y, sz * s, { ch: 'R', rot: ro }); } }
  },
  s4(t) {
    const e = this.e, c = this.c; if (t < c.sn2 + .1) return; const fr = Math.max(19.35, Math.min(HX, this.cam(t).at[0] + 1.9)); e.stroke(this.L4, { ch: 'r', w: .0085, halo: .028, haloA: .8, cord: 150, rag: .5, to: t > c.hs - .25 ? this.L4.len : Math.min(fr - 19.3, 24.4 - 19.3) });
    const sz = .62, x = 21.02, y = .030, a = this.vs('05') - .26, T = this.T; if (t > a) { const h = i => ({ wy: lin(t, a + i * .055, a + i * .055 + .42) * 1.35 - .35, wsy: .30 }); // Buchstaben wachsen aus der Linie
      let i = 0; for (const [k, ch, ox] of [['lgA', 'W', 0], ['lgB', 'R', this.T.lgA.w - .03]]) { const q = T[k]; for (let j = 0; j < q.k; j++, i++) { const o = h(i); this.letter(q, j, x + ox * sz, y, sz, { ch, wy: o.wy, wsy: o.wsy }); } } }
    this.say('tg', '05', 1, t, 21.052, -.175, .126, { lead: .34 }); this.dot('tg', 21.052, -.175, .126, t, this.ve('05') - .31);
  },
  letter(T, j, x, y, size, o) { const e = this.e, g = e.g, [c0, c1] = e.chan(o.ch, o.k || 1), P = e.use('txt', { uVP: e.vp, uT: [x, y, size, 0], uCS: [1, 0], uP: 1, uStag: 0, uRise: 0, uN: 1, uJit: 0, uC0: c0, uC1: c1, uA: 1, uWipe: [1e3, .5, o.wy, o.wsy] }); if (!T.R[j]) return; e.clearAttr(); e.attr(P, 'v', T.b, 3); g.drawArrays(g.TRIANGLES, T.R[j][0], T.R[j][1]); },
  s5(t) {
    const e = this.e, c = this.c, I = M4; if (t < c.hs - .3 || t > this.vs('07') + 1.2) return;
    // acht Striche in einem Zug
    let L = 0; const hb = c.hb; for (let i = 0; i < 8; i++) { const a = c.hs + i * hb; L += (this.hl[i + 1] - this.hl[i]) * E.io3(lin(t, a, a + hb * .82)); if (t > a + hb * .3 && t < a + 2.6) e.dust(this.dh[i], { t: t - a - hb * .45, drag: 6, grav: .3 }); } e.stroke(this.house, { ch: 'r', w: .0085, halo: .020, haloA: .6, cord: 150, rag: .5, to: L });
    const wl = c.hs + 8 * hb - .02; for (const p of this.win) e.stroke(p, { ch: 'w', w: .0065, rag: .8, to: p.len * lin(t, wl - .28, wl - .06) }); if (t > wl) { const f = t < wl + .05 ? .5 : t < wl + .10 ? .12 : 1; e.warm.push([HX + HS / 2, HS * 1.17, .030 * f, 1]); e.area([HX + HS / 2 - .054, HS * 1.17 - .054, HX + HS / 2 + .054, HS * 1.17 + .054], { ch: 'S', edge: .002, a: .5 }); }
    this.show('fk', t, wl + .15, .4, HX - .03, HS * 1.60, .105, { ch: 'w', rot: .05 });
    this.say('kd1', '06', 0, t, HX, -.165, .122); this.say('kd2', '06', 3, t, HX, -.302, .122); this.dot('kd2', HX, -.302, .122, t, this.we('06', 5) - .04);
    /* Karten aus dem Haus */
    const fly = (key, a, d, end, bend, o = {}) => { const k = lin(t, a, a + d); if (k <= 0 || (o.gone && k >= 1)) return; const q = o.gone ? E.in2(k) * .5 + k * .5 : E.out(k), A = [HX + HS * .5, HS * .62, .01], P = [0, 1, 2].map(j => mix(mix(A[j], bend[j], q), mix(bend[j], end[j], q), q)), s = mix(.10, o.s || 1, E.out(Math.min(1, k * 1.6))), r = o.rot || [0, 0, 0], w = o.gone ? k : 1 - q; const M = I.chain(I.tr(P[0], P[1], P[2]), I.rz(r[2] * w + (o.rz || 0)), I.ry(r[1] * w), I.rx(r[0] * w), I.sc(s, s, s)); e.obj(this.m.card, M, { col: srgb('#1b1c21'), rough: .45 }); e.obj(this.m.cardF, I.mul(M, I.tr(0, 0, .0042)), { mat: 3, tex: this.cards[key], emit: .80, rough: .32, cast: 0 }); };
    const b0 = c.hs + 8 * hb + .10; fly('card3', b0, 1.15, [27.35, .95, 2.1], [26.1, .75, .55], { gone: 1, s: 1.05, rot: [.5, .9, .5] }); fly('card1', b0 + .22, 1.15, [25.3, -.55, 2.15], [26.4, .15, .75], { gone: 1, s: 1.05, rot: [-.7, -.8, -.6] }); fly('card2', b0 + .44, 1.15, [28.0, -.10, 1.95], [26.6, .5, .5], { gone: 1, s: 1.05, rot: [.3, 1.1, .3] });
    fly('card0', this.wt('06', 3) - .1, .85, [26.42, .300, .015], [26.1, .85, .60], { rot: [.5, -1.0, .55] });
    /* Fotos, Ort und Budget */
    for (const [k, a, y] of [['fo', c.fo, .420], ['bu', c.bu, .210], ['or', c.or, .022]]) { e.stroke(this.lead[k], { ch: 'r', w: .006, halo: .010, haloA: .6, cord: 150, to: this.lead[k].len * E.out(lin(t, a - .22, a + .02)) }); this.show(k, t, a - .06, .26, 26.94, y, .125); this.dot(k, 26.94, y, .125, t, a + .20); }
  },
  s6(t) { // Linie weiter zum Telefon
    const e = this.e, c = this.c, I = M4, v7 = this.vs('07'); const st = c.hs + 8 * c.hb; if (t < st) return; const fr = Math.max(HX + HS + .02, Math.min(32.7, this.cam(t).at[0] + 1.35)); if (t < this.vs('09') + 1) e.stroke(this.L6, { ch: 'r', w: .0068, halo: .022, haloA: .8, cord: 150, rag: .5, to: ((t > c.send ? 32.7 : fr) - HX - HS) * E.io(lin(t, st, st + .42)) });
    if (t > v7 - .9 && t < c.send + 1.3) {
      [['a1', 0, .312], ['a2', 4, .182], ['a3', 9, .052]].forEach(([k, i, y], n) => { const a = this.wt('07', i); this.show(k, t, a - .02, .34, 30.145, y, .112); this.dot(k, 30.145, y, .112, t, a + .30); });
      const k = E.out5(lin(t, v7 - .62, v7 + .10)), M = I.chain(I.tr(PH.x, PH.y - .10 * (1 - k), .030 + .30 * (1 - k)), I.ry(-.10 + .06 * smooth(t, v7, c.send) + .8 * (1 - k)), I.rx(-.03)); this.phone(M, UI.t1); this.show('bd', t, v7 + .35, .5, 30.147, -.196, .021, { k: .80 }); if (t > c.send) this.pulse(PH.x + .1, 32.70, c.send + .02, .55, t); }
  },
  phone(M, tex) { const e = this.e, I = M4; e.obj(this.m.phone, M, { col: [.055, .056, .062], metal: .85, rough: .32 }); e.obj(this.m.glass, I.mul(M, I.tr(0, 0, .0107)), { mat: 9, col: [.004, .004, .005], rough: .12, cast: 0 }); e.obj(this.m.scr, I.mul(M, I.tr(0, 0, .0111)), { mat: 3, tex, emit: .98, rough: .16, cast: 0 }); },
  /* Lichtimpuls, der durch die Linie läuft */
  pulse(x0, x1, a, d, t) { const k = lin(t, a, a + d), h = lin(t, a, a + .05) * (1 - E.io(lin(t, a + d * .92, a + d + .16))); if (h <= 0) return; const x = mix(x0, x1, E.io(k)), e = this.e; e.warm.push([x, 0, .010 * h, 2]); e.puls = (e.puls || []); e.puls.push(x); },
  s7(t) {
    const e = this.e, c = this.c, I = M4, v8 = this.vs('08'); if (t < c.send + .1 || t > c.price + 1.5) { if (t < c.send) return; }
    const a0 = c.send + .16; if (t < this.vs('09') + 1) { e.stroke(this.house2, { ch: 'r', w: .0062, halo: .014, haloA: .7, cord: 150, to: this.house2.len * E.io(lin(t, a0, a0 + .75)) }); this.show('fk', t, a0 + .55, .35, 32.66, .385, .072, { ch: 'w', rot: .03 }); if (t > a0 + .75) e.warm.push([32.70 + .115, .23 * 1.17, .0075, 1]); }
    const fr = t < this.vs('09') - .9 ? Math.max(32.95, Math.min(34.9, this.cam(t).at[0] + 1.3)) : Math.min(40.86, this.cam(t).at[0] + 1.35); const stop = t < c.tick0 ? Math.min(fr, 39.275) : mix(39.275, 40.86, lin(t, c.tick0, c.tick1)); if (t > a0 + .5) e.stroke(this.L7, { ch: 'r', w: .0068, halo: .022, haloA: .8, cord: 150, rag: .5, to: Math.min(fr, stop) - 32.93 });
    if (t > v8 - 1.0 && t < this.vs('09') + .4) {
      this.say('dm', '08', 3, t, 32.70, -.125, .096); this.dot('dm', 32.70, -.125, .096, t, this.we('08', 4) - .05); this.say('ec', '08', 8, t, 32.70, -.240, .096); this.dot('ec', 32.70, -.240, .096, t, this.we('08', 11) - .05);
      [['p1', 5, .345], ['p2', 6, .210], ['p3', 7, .075]].forEach(([k, i, y]) => { const a = this.wt('08', i); this.show(k, t, a - .04, .26, 33.08, y, .118); this.dot(k, 33.08, y, .118, t, a + .22); });
      const k = E.out5(lin(t, v8 - .75, v8 + .05)), M = I.chain(I.tr(P2.x, P2.y, .030 + .30 * (1 - k)), I.ry(-.11 + .05 * smooth(t, v8, this.ve('08')) + .7 * (1 - k)), I.rx(-.02), I.sc(P2.s, P2.s, P2.s)); this.phone(M, UI.t2); this.show('bd', t, v8 + .30, .5, 32.702, -.322, .026, { k: .80 });
      for (const [dir, a] of this.tm.pulses) dir > 0 ? this.pulse(32.93, P2.x - .19, a, .30, t) : this.pulse(P2.x - .19, 32.93, a, .30, t); }
  },
  s8(t) {
    const e = this.e, c = this.c, I = M4; if (t < this.vs('09') - .8 || t > c.roll + .6) return; const [x, y] = this.sp;
    /* Stempel: Gewerbeschein geprüft */
    if (t > c.stamp) { const k = .60; for (const p of this.stR) e.stroke(p, { ch: 'R', k, w: p === this.stR[0] ? .015 : .006, rag: .3 }); e.stroke(this.stC, { ch: 'R', k: .72, w: .030, rag: .2 });
      const arc = (T, R, mid, dir, size) => { const w = T.w * size; e.writeOn(T, s => { const a = mid - dir * (s - w / 2) / R; return [x + R * Math.cos(a), y + R * Math.sin(a), a - dir * Math.PI / 2]; }, size, { ch: 'R', k: .66 }); }; arc(this.T.st1, .144, Math.PI / 2, 1, .046); arc(this.T.st2, .178, -Math.PI / 2, -1, .046); e.dust(this.ds, { t: t - c.stamp, drag: 6.5, grav: .5, scale: .9, fade: .8 }); }
    { const a = c.stamp - .42, u = t < c.stamp ? 1 - E.in(lin(t, a, c.stamp)) : E.io(lin(t, c.stamp + .09, c.stamp + .48)); if (t > a - .1 && t < c.stamp + .5) { const z = .0235 + 1.5 * u, M = I.chain(I.tr(x - .25 * u, y - .16 * u, z), I.rx(.35 * u), I.ry(1.5708 - .3 * u)); e.obj(this.m.stampB, M, { mat: 8, col: srgb('#b97b45'), rough: .45 }); e.obj(this.m.stampH, I.mul(M, I.tr(-.10, 0, 0)), { mat: 8, col: srgb('#7c4526'), rough: .35 }); e.obj(this.m.stampK, I.mul(M, I.tr(-.185, 0, 0)), { mat: 8, col: srgb('#7c4526'), rough: .35 }); } }
    this.say('g1', '09', 0, t, 36.96, .226, .142); this.say('g2', '09', 3, t, 36.96, .078, .142); this.dot('g2', 36.96, .078, .142, t, this.we('09', 4) - .06);
    /* Preis */
    this.show('ab', t, c.price - .06, .2, 38.99, .100, .175); this.show('pr', t, c.price + .06, .62, 39.25, .100, .470); this.show('ft', t, this.wt('09', 9) - .06, .5, 39.27, -.215, .130); this.dot('ft', 39.27, -.215, .130, t, this.we('09', 11) - .04);
    for (let i = 0; i <= 30; i++) { const a = mix(c.tick0, c.tick1, i / 30); if (t > a) e.stroke(this.ticks[i], { ch: 'w', w: .0050, rag: .6, off: [39.275 + 1.582 * i / 30, 0], to: 1 }); }
    this.say('kv1', '09', 12, t, 41.05, .040, .120, { lead: .24 }); this.say('kv2', '09', 14, t, 41.05, -.095, .120, { lead: .24 }); this.dot('kv2', 41.05, -.095, .120, t, this.ve('09') - .20);
  },
  s9(t) {
    const e = this.e, c = this.c, I = M4; if (t < c.roll - 1.4) return; const X0 = 43.90, bw = .52, n = 5, bt = this.tm.beat / 2 * .98, yT = .78, yB = -.84, tapeY = -.062; let px = 43.0;
    for (let i = 0; i < n; i++) { const a = c.roll + i * bt, k = E.io(lin(t, a, a + bt * 1.04)), up = i % 2 === 0, x0 = X0 + i * bw - .012, x1 = x0 + bw + .024; if (k <= 0) continue; const y = up ? mix(yB, yT, k) : mix(yT, yB, k); e.area(up ? [x0, yB - .1, x1, y] : [x0, y, x1, yT + .1], { ch: 'R', kind: 2, edge: .006, seed: i * 7.3 }); if (k > .1) e.dust(this.dr[i], { t: t - a - .05, drag: 5, grav: 1.6, fade: .8 }); if (k > .5) px = x1; else px = Math.max(px, x0); }
    e.area([X0 - 1, tapeY - .0155, 47.4, tapeY + .0155], { ch: 'M', edge: .0005 });
    { const i = clamp(Math.floor((t - c.roll) / bt), 0, n - 1), a = c.roll + i * bt, k = E.io(lin(t, a, a + bt * 1.04)), up = i % 2 === 0, yy = up ? mix(yB, yT, k) : mix(yT, yB, k), out = lin(t, c.roll + n * bt - .02, c.roll + n * bt + .45); const next = E.io(lin(t, a + bt * .86, a + bt)), xx = X0 + (i + .5) * bw + (i < n - 1 ? next * bw * .5 : 0); if (out < 1 && t > c.roll - .5) { const pre = 1 - E.io(lin(t, c.roll - .45, c.roll)); const M0 = I.chain(I.tr(xx, yy - .5 * pre + (up ? 1 : -1) * .9 * E.in2(out), .050 + .15 * pre + .3 * out), I.rx(-.05)); e.obj(this.m.roll, I.mul(M0, I.rx(-yy / .048)), { mat: 6, col: V.mul(RED, .92), rough: .4 }); for (const s of [-1, 1]) e.obj(this.m.rcap, I.mul(M0, I.tr(s * .256, 0, 0)), { col: [.03, .03, .033], rough: .4 }); e.obj(this.m.wire, M0, { col: [.42, .43, .45], metal: 1, rough: .35 }); e.obj(this.m.hand, M0, { col: [.02, .02, .023], rough: .45 }); e.obj(this.m.pole, M0, { col: [.45, .46, .48], metal: 1, rough: .35 }); } }
    /* Kreppband */
    { const p = E.io(lin(t, c.peel, c.peel + .95)), ex = p * 3.6; if (p < 1) { const M = I.tr(43.75, tapeY, .0006); e.obj(this.m.tape, M, { kv: 1, mat: 7, col: srgb('#d9c08a'), rough: .8, d0: [ex, .020, 2.55, px - 43.75], d1: [...RED, 1] }); } }
    const x = 44.255, T = this.T; e.write(T.lg, x, .030, .50, { ch: 'W' });
    if (t > c.roll + n * bt) { this.say('ga', '10', 1, t, x + .029, -.232, .1245); this.dot('ga', x + .029, -.232, .1245, t, this.ve('10') - .05, { ch: 'W' }); const q = this.ve('10') + .20; e.stroke(this.btn, { ch: 'W', w: .0058, rag: .1, to: this.btn.len * E.io(lin(t, q, q + .55)) }); this.show('jr', t, q + .16, .45, x + .097, -.418, .066); this.show('url', t, q + .42, .4, x + 1.885 - this.T.url.w * .105, -.426, .105); }
  },

  draw(t, cam) {
    const x = cam.at[0], w = cam.eye[2] * .95 + .8, vis = (a, b) => x + w > a && x - w < b; const e = this.e; e.puls = [];
    if (vis(-3, 9.6)) this.s1(t); if (vis(1.3, 8.8)) this.s2(t); if (vis(9.4, 19.4)) this.s3(t); if (vis(19, 25.4)) this.s4(t); if (vis(25, 28)) this.s5(t); if (vis(25.8, 32.8)) this.s6(t); if (vis(32.4, 40.9)) this.s7(t); if (vis(36, 42.4)) this.s8(t); if (vis(43.4, 47.4)) this.s9(t);
  },
  frame(t, Nmin, o = {}) {
    const e = this.e, sh = o.shutter == null ? this.shutter(t) : o.shutter; UI.update(e, t, this);
    // so viele Teilbilder, dass auch schnelle Fahrten nicht stroboskopisch werden
    const a = this.cam(t), b = this.cam(t + sh), pr = (c, p) => { const v = M4.mul(M4.persp(c.fov, e.W / e.H, .02, 80), M4.look(c.eye, c.at, [Math.sin(c.roll), Math.cos(c.roll), 0])); const q = M4.pt(v, p); return [q[0] * e.W / 2, q[1] * e.H / 2]; }; let mv = 0; for (const p of [[a.at[0], a.at[1], 0], [a.at[0] - .3 * a.eye[2], a.at[1] + .15 * a.eye[2], 0], [a.at[0] + .3 * a.eye[2], a.at[1] - .15 * a.eye[2], 0]]) { const u = pr(a, p), v = pr(b, p); mv = Math.max(mv, Math.hypot(u[0] - v[0], u[1] - v[1])); }
    let N = Math.round(clamp(mv * (1920 / e.W) / (o.step || 2.2), Nmin, o.max || 99)); for (const [t0, t1, n] of this.busy()) if (t >= t0 && t <= t1) N = Math.max(N, Math.min(n, o.max || 99)); this.lastN = N;
    for (let s = 0; s < N; s++) {
      const tt = t + sh * (s + .5) / N, i = s + 1, sub = { jx: halton(i, 2) - .5, jy: halton(i, 3) - .5, l0: halton(i, 5), l1: halton(i, 7), s0: halton(i, 3), s1: halton(i, 2) }, cam = this.cam(tt), lamp = this.lamp(tt, cam); if (cam.eye[2] < .8 && tt < 3) {
        cam.focus = [mix(-1.02, cam.at[0], lin(tt, 1.2, 2.4)), .004, .02];
        // Nahaufnahme der Schnur: Linsenpunkte gleichmäßig quer zur Schnur verteilt, sonst zerfällt ihre Unschärfe in einzelne Fäden
        const p = pr(cam, [cam.at[0], 0, .02]), q = pr(cam, [cam.at[0] + .5, 0, .02]), w = Math.atan2(q[1] - p[1], q[0] - p[0]), k = (this.rang(N)[s] + .5) / N, y = halbkreis(k), x = Math.sqrt(1 - y * y) * (2 * halton(i, 2) - 1);
        sub.lx = x * Math.cos(w) - y * Math.sin(w); sub.ly = x * Math.sin(w) + y * Math.cos(w);
      } else cam.focus = [cam.at[0], cam.at[1], .015];
      e.begin(cam, lamp, sub); this.draw(tt, cam);
      if (e.puls.length) { e.g.blendEquation(e.g.MAX); }
      const c = this.c, fin = tt > c.roll - 1.2; e.finishSub({ t: tt, wall: this.wall, fine: this.fine, base: BASE, red: RED, white: WHITE, relief: 1.1, wet: fin ? mix(1, .35, lin(tt, c.roll + 1.6, c.roll + 3.4)) : 0, onRed: fin ? 43.4 : 1e6, /* rechts davon erscheint Weiß nur auf Rot (Rolle deckt das Logo auf) */ warmCol: [1, .60, .27], motes: { c: [cam.at[0], cam.at[1]], box: [.62 * cam.eye[2], .36 * cam.eye[2], cam.eye[2] * .55, .55 / Math.max(1, cam.eye[2] / 2.2) ** 2], n: 420 } }, 1 / N, s === 0);
    }
    const c = this.c, f = o.nofade ? 1 : (1 - E.io(lin(t, c.end - .55, c.end - .03))); e.post({ frame: Math.round(t * 30), bloom: mix(.30, .20, smooth(t, c.roll, c.roll + .5)), vig: mix(.70, .45, smooth(t, c.roll, c.roll + .5)), exp: 1.04, fade: f });
  },
  shutter(t) { let s = 1 / 60; for (const [a, b, v] of [[this.vs('03') - .5, this.ve('03') + .5, 1 / 125], [this.c.mm + .25, this.c.mmE + .25, 1 / 110], [this.vs('01') - .2, this.c.sn1 - .1, 1 / 90]]) { const k = smooth(t, a - .15, a + .15) * (1 - smooth(t, b - .15, b + .15)); s = mix(s, v, k); } return s; },
  /* Zeiten mit schnellen Gegenständen: mehr Teilbilder */
  /* Reihenfolge der n Linsenstreifen, unabhängig von der Zeit gemischt */
  rang(n) { this._r = this._r || {}; return this._r[n] || (this._r[n] = Array.from({ length: n }, (_, i) => i).sort((a, b) => a * .6180339887 % 1 - b * .6180339887 % 1)); },
  busy() { const c = this.c; return [[c.lamp - .05, 1.75, 44], [1.75, 2.05, 30], [2.05, 2.5, 20], [c.sn1 - .05, c.sn1 + .40, 14], [c.ge - .45, c.ge + .1, 12], [c.sa - .25, c.sa + .65, 20], [c.mm - .25, c.mm + .4, 14], [c.sn2 - .02, c.sn2 + .45, 22], [c.hs, c.hs + 8 * c.hb, 9], [c.hs + 8 * c.hb + .05, this.wt('06', 3) + .62, 30], [this.vs('07') - .7, this.vs('07') + .1, 20], [this.vs('08') - .8, this.vs('08') + .1, 20], [c.stamp - .45, c.stamp + .5, 22], [c.roll - .4, c.roll + 5 * this.tm.beat / 2 + .5, 60], [c.peel, c.peel + 1, 20]]; }
};
/* Notizen: Text, x, y, Größe, Drehung */
const NOTES = [['n1', 14.50, .74, .20, .10], ['n2', 15.55, .96, .165, -.05], ['n5', 17.35, .82, .175, .09], ['n3', 14.42, -.62, .165, -.07], ['n7', 17.55, -.88, .185, .05], ['n4', 16.05, -1.02, .165, .03], ['n6', 17.85, .53, .150, -.10], ['n8', 14.62, .42, .135, .12], ['n9', 14.60, -1.00, .140, .06], ['n10', 17.42, -.50, .150, -.06], ['n11', 16.72, .62, .26, .15]];
