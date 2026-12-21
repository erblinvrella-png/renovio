/* Telefonbildschirme und bedruckte Flächen. Grundlage sind Aufnahmen der echten Renovio-App (Beispieldaten). */
'use strict';
const UI = {
  S: 2, W: 390, SB: 44, H: 888, cardAspect: 480 / 351,
  async load(e) {
    const img = async n => createImageBitmap(await (await fetch('cap/' + n)).blob()); this.I = {};
    const names = ['view_all', 'view_f', 'long_all', 'long_f', 'chips_all', 'chips_f', 'sent', 'card0', 'card1', 'card2', 'card3', ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => 'sheet_' + i), ...[0, 1, 2, 3, 4, 5].map(i => 'chat_' + i)];
    await Promise.all(names.map(async n => { this.I[n] = await img(n + '.webp'); })); this.meta = await (await fetch('cap/meta_chat.json')).json();
    const f = new FontFace('Man', 'url(fonts/Manrope-200_800-latin.woff2)', { weight: '200 800' }); await f.load(); document.fonts.add(f);
    this.c1 = this.canvas(); this.c2 = this.canvas(); this.t1 = e.texImage(this.c1.canvas); this.t2 = e.texImage(this.c2.canvas);
  },
  canvas() { const c = document.createElement('canvas'); c.width = this.W * this.S; c.height = this.H * this.S; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; return x; },
  /* Ausschnitt einer 3x-Aufnahme (CSS-Pixel) zeichnen */
  part(x, im, sx, sy, sw, sh, dx, dy, dw = sw, dh = sh) { x.drawImage(im, sx * 3, sy * 3, sw * 3, sh * 3, dx, dy, dw, dh); },
  rr(x, a, b, w, h, r) { x.beginPath(); x.roundRect(a, b, w, h, r); },
  status(x, bg = '#101113', uhr = '10:24') {
    x.fillStyle = bg; x.fillRect(0, 0, this.W, this.SB); x.fillStyle = '#f4f1ee'; x.font = '700 15px Man'; x.textBaseline = 'middle'; x.fillText(uhr, 30, 23); x.beginPath(); x.arc(195, 21, 10.5, 0, 7); x.fillStyle = '#000'; x.fill();
    x.fillStyle = '#f4f1ee'; for (let i = 0; i < 4; i++) { this.rr(x, 300 + i * 5, 26 - i * 2.6, 3.4, 3 + i * 2.6, 1); x.fill(); } x.lineWidth = 1.2; x.strokeStyle = 'rgba(244,241,238,.55)'; this.rr(x, 332, 17, 23, 11.5, 3.4); x.stroke(); this.rr(x, 334, 19, 15.5, 7.5, 1.8); x.fill(); this.rr(x, 356.2, 20.8, 1.8, 4, .8); x.fill();
  },
  tap(x, px, py, t, a) { const k = lin(t, a - .16, a + .34); if (k <= 0 || k >= 1) return; const r = k < .34 ? mix(30, 20, k / .34) : mix(20, 36, (k - .34) / .66), o = k < .34 ? k / .34 * .42 : .42 * (1 - (k - .34) / .66); x.beginPath(); x.arc(px, py, r, 0, 7); x.fillStyle = `rgba(255,255,255,${o})`; x.fill(); x.lineWidth = 1.5; x.strokeStyle = `rgba(255,255,255,${o * 1.4})`; x.stroke(); },
  begin(x) { x.setTransform(this.S, 0, 0, this.S, 0, 0); x.globalAlpha = 1; x.fillStyle = '#101113'; x.fillRect(0, 0, this.W, this.H); },

  /* Auftragsliste -> Filter -> Anfrage */
  phone1(t, F) {
    const x = this.c1, I = this.I, SB = this.SB, wt = i => F.wt('07', i), v = F.vs('07'), send = F.c.send, vis = 844; this.begin(x);
    const flick = wt(4) - .02, tapF = wt(7) + .02, tapA = wt(10) - .06;
    // Scrollstand
    let sc = 1240 * E.io(lin(t, v - .25, flick)); if (t > flick) sc = 1240 * (1 - E.out5(lin(t, flick, flick + .5))); const f = lin(t, tapF + .10, tapF + .24), sf = 335 * E.io(lin(t, tapF + .30, tapA - .16));
    x.save(); x.beginPath(); x.rect(0, SB, this.W, vis); x.clip();
    const chipRow = (im, off, sy) => { x.save(); x.beginPath(); x.rect(19.5, SB + 281 - sy, 351, 56); x.clip(); x.fillStyle = '#101113'; x.fillRect(0, SB + 281 - sy, 390, 56); x.drawImage(im, 19.5 - off, SB + 287.75 - sy, im.width / 3, im.height / 3); x.restore(); };
    if (f < 1) { this.part(x, I.long_all, 0, sc, 390, vis, 0, SB); chipRow(I.chips_all, 485 * E.io(lin(t, flick + .30, flick + .72)), sc); }
    if (f > 0) { x.globalAlpha = f; this.part(x, I.long_f, 0, sf, 390, vis, 0, SB); chipRow(I.chips_f, 485, sf); x.globalAlpha = 1; }
    this.part(x, I.view_f, 0, 0, 390, 65, 0, SB); this.part(x, I.view_f, 0, 777, 390, 67, 0, SB + 777);
    this.tap(x, 194.6, SB + 308.7, t, tapF); this.tap(x, 117.4, SB + 955 - 335, t, tapA);
    /* Blatt „Anfrage senden“ */
    const up = E.out5(lin(t, tapA + .08, tapA + .48)) * (1 - E.io(lin(t, send + .02, send + .26)));
    if (up > 0) { x.fillStyle = `rgba(5,5,6,${.66 * up})`; x.fillRect(0, SB, 390, vis); let i = 0; const ty = lin(t, tapA + .50, send - .62); if (ty > 0) i = Math.min(6, 1 + Math.floor(ty * 6)); if (t > send - .46) i = 7; const y0 = 249.66, y = SB + y0 + (844 - y0) * (1 - up); x.save(); x.beginPath(); x.roundRect(0, y, 390, 844 - y0 + 4, [24, 24, 0, 0]); x.clip(); this.part(x, I['sheet_' + i], 0, y0, 390, 844 - y0, 0, y); if (t > send - .10 && t < send + .1) { x.fillStyle = 'rgba(0,0,0,.18)'; this.rr(x, 20.5, y + 774 - y0, 349, 50, 14); x.fill(); } x.restore(); this.tap(x, 195, SB + 799, t, send - .06); }
    const to = E.out(lin(t, send + .12, send + .34)); if (to > 0) { x.save(); x.globalAlpha = to; const y = SB + 723 + 14 * (1 - to); this.rr(x, 116.3, y, 157.4, 43, 12); x.clip(); this.part(x, I.sent, 116.3, 723, 157.4, 43, 116.3, y); x.restore(); }
    x.restore(); this.status(x);
  },

  /* Chat */
  phone2(t, F) {
    const x = this.c2, I = this.I, SB = this.SB, ev = F.chat; this.begin(x); let k = 0; while (k < ev.length && t >= ev[k]) k++;
    const at = k ? ev[k - 1] : 0, u = lin(t, at, at + .30), st = [0, 1, 2, 3, 4, 5]; const cur = I['chat_' + st[k]], prev = I['chat_' + st[Math.max(0, k - 1)]];
    if (u < 1 && k) {
      if (k === 4) { this.part(x, prev, 0, 0, 390, 844, 0, SB); x.globalAlpha = E.io(u); this.part(x, cur, 0, 0, 390, 844, 0, SB); x.globalAlpha = 1; }
      else { this.part(x, prev, 0, 0, 390, 844, 0, SB); if (k === 1) { x.fillStyle = '#101113'; x.fillRect(0, SB + 122, 390, 110); this.part(x, cur, 0, 122, 390, 45, 0, SB + 122); } const L = this.meta['chat' + st[k]].filter(r => /bub/.test(r[4])), r = L[L.length - 1], me = /me/.test(r[4]), q = E.back(u), s = mix(.72, 1, q), ox = me ? r[0] + r[2] : r[0], oy = r[1] + r[3]; x.save(); x.globalAlpha = E.out(lin(u, 0, .6)); x.translate(ox, SB + oy); x.scale(s, s); x.translate(-ox, -oy); this.part(x, cur, r[0] - 1, r[1] - 1, r[2] + 2, r[3] + 2, r[0] - 1, r[1] - 1); x.restore(); }
    } else this.part(x, cur, 0, 0, 390, 844, 0, SB);
    if (F.zusagen) this.tap(x, 72, SB + F.zusagenY, t, F.zusagen); this.status(x, undefined, ['10:30', '10:31', '10:33', '10:36', '10:37', '10:39'][k]);
  },
  update(e, t, F) {
    const c = F.c, v7 = F.vs('07'), v8 = F.vs('08'); if (t > v7 - 1 && t < c.send + 1.4) { this.phone1(t, F); e.texImage(this.c1.canvas, { tex: this.t1 }); } if (t > v8 - 1.2 && t < F.vs('09') + .6) { this.phone2(t, F); e.texImage(this.c2.canvas, { tex: this.t2 }); }
  },

  /* Auftragskarte: echte Karte der App, ohne die Knöpfe darunter */
  async cardCanvas(k) {
    const im = this.I[k], c = document.createElement('canvas'), h = { card0: 474, card1: 436, card2: 436, card3: 436 }[k]; c.width = 1053; c.height = 1440; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.fillStyle = '#18191d'; x.fillRect(0, 0, 1053, 1440); x.drawImage(im, 0, 0, im.width, h * 4, 0, 0, 1053, h * 3); x.strokeStyle = '#3a3b43'; x.lineWidth = 6; x.beginPath(); x.roundRect(0, 0, 1053, 1440, 46); x.stroke(); return c;
  },
  levelCanvas() { const c = document.createElement('canvas'); c.width = 640; c.height = 174; const x = c.getContext('2d'); x.font = '800 124px Man'; x.letterSpacing = '-4px'; x.fillStyle = '#f4f1ee'; x.textBaseline = 'middle'; x.fillText('Renovio', 40, 92); return c; },
  /* Gliedermaßstab: Glied i zeigt i*20 … (i+1)*20 cm, Millimeterteilung */
  ruleCanvas(i) {
    const c = document.createElement('canvas'); c.width = 2260; c.height = 166; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 166); g.addColorStop(0, '#e2c48b'); g.addColorStop(.5, '#edd3a0'); g.addColorStop(1, '#dcbc80'); x.fillStyle = g; x.fillRect(0, 0, 2260, 166); const r = rng(i + 5);
    for (let k = 0; k < 70; k++) { x.strokeStyle = `rgba(120,80,30,${.04 + .07 * r()})`; x.lineWidth = 1 + 2 * r(); const y = r() * 166; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(700, y + (r() - .5) * 26, 1500, y + (r() - .5) * 26, 2260, y + (r() - .5) * 20); x.stroke(); }
    x.fillStyle = '#17120c'; for (let mm = 0; mm <= 200; mm++) { const X = 130 + mm * 10, h = mm % 10 === 0 ? 62 : mm % 5 === 0 ? 46 : 30, w = mm % 10 === 0 ? 3.4 : 2.2; x.fillRect(X - w / 2, 0, w, h); x.fillRect(X - w / 2, 166 - h * .62, w, h * .62); }
    x.textAlign = 'center'; x.textBaseline = 'middle'; for (let cm = 1; cm <= 20; cm++) { const n = i * 20 + cm; if (cm === 20 && i < 4) continue; const X = 130 + cm * 100; x.font = (n % 10 ? '700 40px' : '800 50px') + ' Man'; x.fillStyle = n % 10 ? '#17120c' : '#c8231c'; x.fillText(String(n), X - (n % 10 ? 0 : 0), 88); }
    return c;
  }
};
