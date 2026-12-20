/* Renovio – Die Rückkehr. Werbevideo im Schattenspiel-Stil als Canvas-Szene.
 * renderFrame(t) zeichnet das Bild zum Zeitpunkt t (Sekunden) – ohne inneren Zustand,
 * damit jedes Bild einzeln (und parallel) gerendert werden kann.
 * Aufruf: szene.html?w=1920&h=1080 (Rendern) oder szene.html (Vorschau mit Ton, Klick startet).
 * Bausteine: basis.js (Helfer), figuren.js (Schattenfiguren), effekte.js (Pinsel, Wasser, Blitze …).
 */
'use strict';
(function (RV) {
  const { P, PREVIEW, W, H, U, CX, CY, PORT, CUES, E, V, DUR, G, MAIN, clamp, lerp, prog, ease, rnd, pulse, mix, rgba,
    RED, TX, EL, text, measure, layer, medallion, wordmark, drawEmblem, S_RED, S_WHITE, S_WARM, GL } = RV;
  const F = RV.fig, X = RV.fx;
  const cx = () => RV.cx();
  const TAU = Math.PI * 2;

  // ------------------------------------------------------------ Kamera: Wackeln für das ganze Bild, Zoom je Szene
  function shake(t) {
    let a = 0;
    G.forEach(g => { a += 6 * pulse(t, g, 0.22); });
    a += 4 * pulse(t, G[1] + 0.35, 0.2);                       // Stampfer des Fliesenlegers
    a += 5 * pulse(t, G[3] + 0.95, 0.18);                      // Blitz des Elektrikers
    a += 20 * pulse(t, E.attack, 0.45);
    for (let b = 0; b < 3; b++) for (const k of [0, 4]) { const th = E.attack + b * E.attack_bar + k * E.attack_bar / 8; if (th > E.attack + 0.1) a += 4 * pulse(t, th, 0.15); }
    if (t > E.rise && t < E.attack) a += 6 * prog(t, E.rise, E.attack);
    a += 8 * pulse(t, E.glow, 0.35);
    for (const f of RV.ren.FLASHES) a += 4 * pulse(t, f + 0.02, 0.25);   // Donner
    for (const b of [E.heart1, E.heart2, E.heart2 + 0.88, E.heart2 + 1.66, E.heart2 + 2.3, E.heart2 + 2.82]) if (b < E.impact - 0.4) a += 3 * pulse(t, b, 0.12);
    if (t > E.riser && t < E.impact) a += 5 * prog(t, E.riser, E.impact);
    a += 28 * pulse(t, E.impact, 0.5);
    a += 6 * pulse(t, V.v12.gaps[0][1], 0.4);
    a += 12 * pulse(t, E.final, 0.4);
    const x = a * U * (Math.sin(t * 71.3) * 0.6 + Math.sin(t * 113.7 + 1.1) * 0.4);
    const y = a * U * (Math.sin(t * 83.1 + 2.3) * 0.6 + Math.sin(t * 97.9 + 0.4) * 0.4);
    return { x, y };
  }
  // Zoom um einen Brennpunkt; fn zeichnet die Szene
  function withCam(z, fx, fy, fn) {
    const g = cx();
    g.save(); g.translate(fx, fy); g.scale(z, z); g.translate(-fx, -fy);
    try { fn(); } finally { g.restore(); }
  }
  const introZoom = t => { const i = G.findLastIndex(g => t >= g); const t0 = i < 0 ? 0 : G[i]; return 1.0 + 0.035 * ease.out(prog(t, t0, t0 + 2.4)); };
  function townZoom(t) {
    if (t < E.hope + 1) return 1.12 - 0.1 * ease.inOut(prog(t, E.ring, E.turn + 1.2)) - 0.02 * ease.inOut(prog(t, E.rise, E.attack)) + 0.05 * ease.inOut(prog(t, E.attack + 0.8, E.hope));
    return 1.0 + 0.06 * ease.inOut(prog(t, RV.ren.T_CUT, E.endcard + 0.5));
  }

  // ============================================================ Szene 1: die vier Gewerke im Schattenspiel
  const FLOOR = PORT ? H * 0.835 : H * 0.865;
  const IN = PORT
    ? { ex: W * 0.5, ey: H * 0.3, er: H * 0.15, fx: W * 0.5, fs: H * 0.37, wy: H * 0.112, ty: H * 0.137, ws: 0.05 * H }
    : { ex: W * 0.37, ey: H * 0.44, er: H * 0.3, fx: W * 0.6, fs: H * 0.6, wy: H * 0.947, ty: H * 0.978, ws: 0.058 * H };

  // Bühne: rotes Papier, Licht hinter dem Emblem, dunkler Boden
  function redStage(g, t, i, flash) {
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#4a0907'); gr.addColorStop(0.38, '#b72a24'); gr.addColorStop(FLOOR / H - 0.002, '#c3322b');
    gr.addColorStop(FLOOR / H, '#3a0806'); gr.addColorStop(1, '#1d0403');
    g.fillStyle = gr; g.fillRect(-W, -H, W * 3, H * 3);
    // warmes Licht hinter dem Emblem
    const lr = Math.max(W, H) * 0.62;
    const rg = g.createRadialGradient(IN.ex, IN.ey, 0, IN.ex, IN.ey, lr);
    rg.addColorStop(0, 'rgba(255,150,110,0.55)'); rg.addColorStop(0.35, 'rgba(240,80,60,0.25)'); rg.addColorStop(1, 'rgba(120,10,10,0)');
    g.fillStyle = rg; g.fillRect(0, 0, W, FLOOR);
    // Farbe des Elements als leichter Schimmer
    if (i >= 0) {
      const c = EL[i].rgb;
      const eg = g.createRadialGradient(IN.fx, FLOOR - IN.fs * 0.5, 0, IN.fx, FLOOR - IN.fs * 0.5, IN.fs * 1.3);
      eg.addColorStop(0, rgba(c, 0.16 + 0.25 * flash)); eg.addColorStop(1, rgba(c, 0));
      X.add(g, () => { g.globalAlpha = 1; g.fillStyle = eg; g.fillRect(0, 0, W, H); });
    }
    // Bodenkante
    const fe = g.createLinearGradient(0, FLOOR - 6 * U, 0, FLOOR + 30 * U);
    fe.addColorStop(0, 'rgba(255,140,110,0)'); fe.addColorStop(0.18, 'rgba(255,140,110,0.18)'); fe.addColorStop(0.3, 'rgba(0,0,0,0.25)'); fe.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalAlpha = 1; g.fillStyle = fe; g.fillRect(0, FLOOR - 6 * U, W, 36 * U);
    // Tuschewolken: dunkle Pinselbahnen, die langsam ziehen
    for (let k = 0; k < (PORT ? 5 : 4); k++) {
      const y = (PORT ? [0.05, 0.19, 0.5, 0.64, 0.76] : [0.07, 0.2, 0.7, 0.8])[k] * H;
      const x0 = -0.25 * W + ((t * (10 + 6 * k) * U) % (0.3 * W)) + (k % 2 ? 0.45 * W : 0);
      const len = (0.45 + 0.2 * rnd(k, 11)) * W, pts = [];
      for (let j = 0; j <= 18; j++) { const u = j / 18; pts.push([x0 + u * len, y + Math.sin(u * 3.4 + k * 1.3) * 14 * U]); }
      X.brushStroke(g, pts, 1, (60 + 30 * rnd(k, 12)) * U, '#5a0c09', 300 + k, { alpha: 0.3, dry: true });
    }
    X.paper(g, 0.3);
    // dunkle Bänder oben und unten wie bei einer Bühne
    const bt = g.createLinearGradient(0, 0, 0, H * 0.14);
    bt.addColorStop(0, 'rgba(10,0,0,0.55)'); bt.addColorStop(1, 'rgba(10,0,0,0)');
    g.fillStyle = bt; g.fillRect(0, 0, W, H * 0.14);
  }

  // Wort und Gewerk
  function craftWord(g, i, a) {
    if (a <= 0.003) return;
    text(EL[i].word, IN.ex + (PORT ? 0 : 0) + (PORT ? 0 : (IN.fx - IN.ex) * 0.45), IN.wy, { family: 'Cinzel', weight: 700, size: IN.ws, spacing: 0.24, alpha: a, color: '#f6e7d0', shadow: 'rgba(40,0,0,0.6)', shadowBlur: 10 * U });
    text(EL[i].trade, IN.ex + (PORT ? 0 : (IN.fx - IN.ex) * 0.45), IN.ty, { size: IN.ws * 0.32, weight: 700, spacing: 0.4, alpha: a * 0.85, color: rgba(mix(EL[i].rgb, [255, 240, 220], 0.55)) });
  }

  const PL = (s = IN.fs, x = IN.fx, f = 1) => ({ x, y: FLOOR, s, f });

  // ---------- Klempner: Wasser folgt der Rohrzange
  const K_CLIP = F.clip([
    [-1.4, { h: [-0.02, -0.45], l: 0.16, hd: 0.12, a: [[0.1, -0.44], [0.17, -0.4]], f: [[-0.2, 0], [0.15, 0]], ta: [0, 0.9] }],
    [-0.05, { h: [-0.03, -0.42], l: 0.22, hd: 0.2, a: [[0.12, -0.32], [0.2, -0.28]], f: [[-0.2, 0], [0.15, 0]], ta: [0, 1.1] }],
    [0.32, { h: [0, -0.5], l: -0.06, hd: -0.25, a: [[-0.16, -0.94], [0.05, -1.08]], f: [[-0.18, 0], [0.15, 0]], ta: [0, -1.9] }],
    [0.78, { h: [0.08, -0.42], l: 0.3, hd: -0.06, a: [[-0.33, -0.7], [0.43, -0.84]], f: [[-0.27, 0], [0.26, 0]], ta: [0, -0.45], fa: [0.25, 0] }],
    [1.3, { h: [0.02, -0.46], l: 0.04, hd: -0.15, a: [[-0.22, -0.5], [-0.12, -0.98]], f: [[-0.22, 0], [0.2, 0]], ta: [0, -2.7] }],
    [1.85, { h: [0.11, -0.4], l: 0.36, hd: -0.02, a: [[-0.3, -0.66], [0.46, -0.62]], f: [[-0.3, 0], [0.28, 0]], ta: [0, 0.05], fa: [0.3, 0] }],
    [2.5, { h: [0.1, -0.41], l: 0.32, hd: 0, a: [[-0.28, -0.64], [0.44, -0.6]], f: [[-0.3, 0], [0.28, 0]], ta: [0, 0.15], fa: [0.3, 0] }],
  ]);
  function shotWater(g, t, tau) {
    const pl = PL();
    const pose = F.breathe(K_CLIP(tau), t);
    const tipAt = tt => F.joints('klempner', K_CLIP(tt - G[0]), pl).tips[1];
    // Wasser steigt aus dem Boden, dann folgt es der Zange
    const src = [pl.x + 0.32 * pl.s, FLOOR];
    if (tau > -0.35 && tau < 0.5) {
      const tip = tipAt(t), k = X.smooth(-0.35, 0.05, tau) * (1 - X.smooth(0.3, 0.5, tau));
      const pts = [];
      for (let j = 0; j <= 24; j++) {
        const u = j / 24;
        const x = lerp(tip[0], src[0], u) + Math.sin(u * Math.PI) * 0.1 * pl.s;
        const y = lerp(tip[1], src[1], u) + Math.sin(u * 9 - t * 20) * 3 * U;
        pts.push([lerp(src[0], x, k), lerp(src[1], y, k)]);
      }
      X.water(g, pts, 26 * U * (0.4 + 0.6 * k), t, { alpha: clamp(k * 3) });
    }
    if (tau > 0.05) {
      const dur = Math.min(0.72, tau - 0.05);
      const pts = X.trail(tipAt, t, dur, 48);
      const fade = 1 - X.smooth(2.0, 2.45, tau);
      X.water(g, pts, 42 * U * (0.5 + 0.5 * X.smooth(0.05, 0.4, tau)), t, { alpha: fade });
      const vel = tt => { const a = tipAt(tt), b = tipAt(tt - 0.02); return [(a[0] - b[0]) / 0.02, (a[1] - b[1]) / 0.02]; };
      X.droplets(g, tipAt, vel, t, G[0] + 0.1, G[0] + 2.1, 70, { col: [150, 210, 255], size: 7 * U, life: 0.65, spread: 0.25 });
    }
    // Pfütze am Boden
    X.add(g, () => RV.fx.gl(g, GL[0], src[0], FLOOR, 90 * U, 0.35 * X.smooth(-0.4, 0.1, tau) * (1 - X.smooth(1.5, 2.3, tau))));
    F.figure(g, 'klempner', pose, pl, { t, halo: [[120, 190, 255], 0.55, 22 * U], wind: 0.2 });
  }

  // ---------- Fliesenleger: Stampfen, Fliesen steigen auf und fügen sich zum Rautenmuster
  const T_CLIP = F.clip([
    [-1.0, { h: [0, -0.47], l: 0.08, hd: 0.05, a: [[0.05, -0.66], [0.15, -0.62]], f: [[-0.16, 0], [0.14, 0]], ta: [0, -0.5] }],
    [0.12, { h: [0.03, -0.53], l: -0.04, hd: -0.1, a: [[-0.1, -0.92], [0.2, -0.86]], f: [[-0.02, -0.26], [0.14, 0]], ta: [0, -1.4], kb: [-1, -1] }],
    [0.36, { h: [0.04, -0.38], l: 0.2, hd: 0.15, a: [[-0.26, -0.34], [0.3, -0.3]], f: [[-0.24, 0], [0.2, 0]], ta: [0, 0.9] }, 'hold'],
    [0.85, { h: [0.02, -0.48], l: -0.06, hd: -0.2, a: [[-0.2, -0.96], [0.24, -1.0]], f: [[-0.22, 0], [0.2, 0]], ta: [0, -1.6] }],
    [1.45, { h: [0.09, -0.43], l: 0.26, hd: -0.05, a: [[0.26, -0.78], [0.44, -0.8]], f: [[-0.26, 0], [0.25, 0]], ta: [0, -0.2], fa: [0.25, 0] }],
    [2.45, { h: [0.08, -0.44], l: 0.22, hd: 0, a: [[0.24, -0.76], [0.42, -0.78]], f: [[-0.26, 0], [0.25, 0]], ta: [0, -0.1], fa: [0.25, 0] }],
  ]);
  const TILES = (() => {
    // 4×4 Fliesen: Ziel ist eine große Raute (um 45° gedreht) über dem Emblem
    const out = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      const k = r * 4 + c;
      out.push({ r, c, k, d: rnd(k, 1), sx: (c - 1.5) * 0.22 + (rnd(k, 2) - 0.5) * 0.12, spin: (rnd(k, 3) - 0.5) * 4 });
    }
    return out;
  })();
  function shotTile(g, t, tau) {
    const pl = PL();
    const pose = F.breathe(T_CLIP(tau), t);
    const ts = (PORT ? 0.056 : 0.06) * H;                 // Kantenlänge
    const cxT = PORT ? W * 0.5 : IN.ex, cyT = IN.ey + (PORT ? 0.012 * H : 0);
    // Staub beim Stampfen
    const st = pulse(tau, 0.36, 0.35);
    if (st > 0.01) X.smoke(g, pl.x - 0.05 * pl.s, FLOOR, t, 8, { col: [60, 14, 10], size: 50, rise: 0.06, alpha: 0.5 * st, wind: 0 });
    // Fliesen hinter der Figur
    for (const T of TILES) {
      const t0 = 0.38 + T.d * 0.22;                        // bricht aus dem Boden
      const p1 = clamp((tau - t0) / 0.45);
      if (p1 <= 0) continue;
      const p2 = ease.inOut(clamp((tau - (1.35 + T.k * 0.018)) / 0.55));   // fügt sich zur Raute
      // Startpunkt: Boden vor dem Fliesenleger; Zwischenstand: schwebendes Gitter; Ziel: Raute
      const bx = pl.x + (T.sx + 0.25) * pl.s * (PORT ? 0.9 : 1), by = FLOOR;
      const gx = (PORT ? W * 0.5 : IN.ex + 0.06 * W) + (T.c - 1.5) * ts * 1.25, gy = cyT + (T.r - 1.5) * ts * 1.25 + (PORT ? 0.03 : -0.04) * H;
      const dd = ts * 1.06 / Math.SQRT2;
      const rx = cxT + (T.c - T.r) * dd, ry = cyT + (T.c + T.r - 3) * dd;
      const up = ease.outBack(p1);
      let x = lerp(bx, gx, up), y = lerp(by, gy, up) - Math.sin(Math.PI * p1) * 0.08 * H;
      x = lerp(x, rx, p2); y = lerp(y, ry, p2) + Math.sin(t * 2 + T.k) * 3 * U * (1 - p2);
      const ang = lerp(T.spin * (1 - up) + Math.sin(t * 1.7 + T.k) * 0.08, Math.PI / 4, p2);
      X.tile(g, x, y, ts * lerp(0.75, 1, up), ang, clamp(p1 * 4), { glow: 0.6 + 1.2 * pulse(tau, 1.35 + 0.55 + T.k * 0.018, 0.3) });
    }
    F.figure(g, 'fliesenleger', pose, pl, { t, halo: [[120, 230, 170], 0.5, 22 * U], wind: 0.3 });
  }

  // ---------- Maler: Farbroller wirbelt, Farbbänder in der Luft
  const M_CLIP = F.clip([
    [-1.0, { h: [0, -0.48], l: 0.05, hd: 0, a: [[0.0, -0.6], [0.12, -0.66]], f: [[-0.15, 0], [0.15, 0]], ta: [0, -1.0] }],
    [0.0, { h: [-0.02, -0.46], l: -0.04, hd: -0.1, a: [[-0.05, -0.62], [0.06, -0.72]], f: [[-0.18, 0], [0.16, 0]], ta: [0, -1.7] }],
    [0.45, { h: [0.04, -0.45], l: 0.15, hd: -0.05, a: [[0.05, -0.7], [0.2, -0.76]], f: [[-0.22, 0], [0.2, 0]], ta: [0, -3.4] }],
    [0.9, { h: [0.06, -0.43], l: 0.25, hd: 0.0, a: [[0.1, -0.62], [0.26, -0.66]], f: [[-0.25, 0], [0.22, 0]], ta: [0, -5.3] }],
    [1.35, { h: [0.0, -0.47], l: 0.0, hd: -0.15, a: [[-0.05, -0.8], [0.12, -0.9]], f: [[-0.22, 0], [0.2, 0]], ta: [0, -7.4] }],
    [1.8, { h: [0.1, -0.42], l: 0.32, hd: -0.05, a: [[0.15, -0.66], [0.36, -0.7]], f: [[-0.28, 0], [0.26, 0]], ta: [0, -8.9], fa: [0.25, 0] }],
    [2.45, { h: [0.1, -0.43], l: 0.3, hd: 0, a: [[0.14, -0.66], [0.34, -0.7]], f: [[-0.28, 0], [0.26, 0]], ta: [0, -9.0], fa: [0.25, 0] }],
  ]);
  // beide Hände an der Stange: hintere Hand sitzt 0.17 hinter der vorderen auf der Stange
  function twoHands(p, k = 0.17) {
    const a = p.ta[1];
    return { ...p, a: [[p.a[1][0] - Math.cos(a) * k, p.a[1][1] - Math.sin(a) * k], p.a[1]] };
  }
  const PAINT = [186, 128, 255];
  function shotPaint(g, t, tau) {
    const pl = PL();
    const poseAt = tt => twoHands(M_CLIP(tt));
    const pose = F.breathe(poseAt(tau), t);
    const headAt = tt => F.joints('maler', poseAt(tt - G[2]), pl).tips[1];
    if (tau > 0.0) {
      // zwei Bänder: der erste Schwung bleibt als Bogen in der Luft stehen, der zweite folgt der Rolle
      const fadeAll = 1 - X.smooth(2.05, 2.45, tau);
      const s1 = X.trail(headAt, G[2] + Math.min(tau, 0.95), Math.min(0.9, Math.min(tau, 0.95)), 46);
      X.paintRibbon(g, s1, 50 * U * (PORT ? 1.1 : 1), PAINT, t, { alpha: fadeAll * (1 - X.smooth(1.3, 1.9, tau) * 0.5) });
      if (tau > 0.95) {
        const s2 = X.trail(headAt, t, Math.min(0.8, tau - 0.95), 40);
        X.paintRibbon(g, s2, 50 * U * (PORT ? 1.1 : 1), mix(PAINT, [255, 120, 200], 0.25), t, { alpha: fadeAll });
      }
      const vel = tt => { const a = headAt(tt), b = headAt(tt - 0.02); return [(a[0] - b[0]) / 0.02, (a[1] - b[1]) / 0.02]; };
      X.droplets(g, headAt, vel, t, G[2] + 0.2, G[2] + 2.0, 60, { col: [200, 150, 255], size: 8 * U, life: 0.8, spread: 0.2, grav: 1.4 });
    }
    F.figure(g, 'maler', pose, pl, { t, halo: [[200, 150, 255], 0.5, 22 * U], wind: 0.3 });
  }

  // ---------- Elektriker: Blitze zwischen den Händen, dann ein Schlag in die Glühbirne
  const E_CLIP = F.clip([
    [-1.0, { h: [-0.02, -0.46], l: 0.0, hd: 0.05, a: [[-0.13, -0.52], [-0.04, -0.5]], f: [[-0.18, 0], [0.16, 0]] }],
    [0.22, { h: [0.0, -0.47], l: 0.1, hd: 0.1, a: [[0.17, -0.7], [0.25, -0.72]], f: [[-0.18, 0], [0.16, 0]] }],
    [0.6, { h: [-0.02, -0.48], l: -0.04, hd: -0.12, a: [[-0.14, -0.88], [0.32, -0.92]], f: [[-0.2, 0], [0.18, 0]] }],
    [0.95, { h: [0.09, -0.43], l: 0.24, hd: -0.2, a: [[-0.32, -0.6], [0.44, -1.0]], f: [[-0.27, 0], [0.26, 0]], fa: [0.25, 0] }, 'hold'],
    [2.2, { h: [0.08, -0.44], l: 0.2, hd: -0.18, a: [[-0.3, -0.62], [0.43, -0.98]], f: [[-0.27, 0], [0.26, 0]], fa: [0.25, 0] }],
  ]);
  const BULB = PORT ? { x: W * 0.78, y: H * 0.47 } : { x: W * 0.86, y: H * 0.2 };
  function bulb(g, t, on) {
    const { x, y } = BULB, r = (PORT ? 34 : 30) * U;
    g.save();
    g.strokeStyle = '#0b0709'; g.lineWidth = 3 * U;
    g.beginPath(); g.moveTo(x, -10); g.lineTo(x, y - r * 1.5); g.stroke();
    g.fillStyle = '#0b0709'; g.fillRect(x - r * 0.42, y - r * 1.6, r * 0.84, r * 0.6);
    if (on > 0.01) X.add(g, () => { RV.fx.gl(g, S_WARM, x, y, r * 9, 0.5 * on); RV.fx.gl(g, GL[3], x, y, r * 5, 0.7 * on); RV.fx.gl(g, S_WHITE, x, y, r * 2, 0.8 * on); });
    g.globalAlpha = 1; g.fillStyle = on > 0.01 ? rgba(mix([40, 20, 12], [255, 236, 170], on)) : '#120a0a';
    g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    g.restore();
  }
  function shotPower(g, t, tau) {
    const pl = PL();
    const pose = F.breathe(E_CLIP(tau), t);
    const fr = Math.floor(t * 24);                         // Blitze springen 24-mal pro Sekunde
    const on = X.smooth(0.95, 1.05, tau) * (0.85 + 0.15 * Math.sin(t * 50));
    bulb(g, t, on);
    const J = F.joints('elektriker', pose, pl);
    const [h0, h1] = J.hands;
    // Funken zwischen den Händen
    if (tau > 0.05 && tau < 1.0) {
      const k = X.smooth(0.05, 0.3, tau);
      for (let b = 0; b < 3; b++) X.bolt(g, h0[0], h0[1], h1[0], h1[1], fr * 3 + b, (2.2 - b * 0.5) * U, { alpha: k * (0.9 - b * 0.2), branches: 1, rough: 0.45 });
      X.add(g, () => { RV.fx.gl(g, GL[3], (h0[0] + h1[0]) / 2, (h0[1] + h1[1]) / 2, 120 * U, 0.5 * k); });
    }
    // der große Blitz
    if (tau >= 0.93) {
      const a = 1 - X.smooth(1.25, 2.0, tau) * 0.75;
      X.bolt(g, h1[0], h1[1], BULB.x, BULB.y, fr + 99, 6 * U, { alpha: a, branches: 4 });
      if (tau < 1.6) X.bolt(g, h1[0], h1[1], BULB.x, BULB.y, fr + 7, 3.5 * U, { alpha: a * 0.7, branches: 2 });
      const hit = pulse(tau, 0.95, 0.22);
      X.add(g, () => { RV.fx.gl(g, S_WHITE, h1[0], h1[1], 160 * U, 0.8 * hit); RV.fx.gl(g, GL[3], BULB.x, BULB.y, 420 * U, 0.6 * hit); });
      if (hit > 0.01) { g.save(); g.globalAlpha = 0.28 * hit; g.fillStyle = 'rgb(255,230,160)'; g.fillRect(-W, -H, W * 3, H * 3); g.restore(); }
    }
    // kleine Funken um die Hände
    if (tau > 0.0) X.droplets(g, tt => F.joints('elektriker', E_CLIP(tt - G[3]), pl).hands[1], () => [0, -0.2 * H], t, G[3] + 0.1, G[3] + 1.9, 50,
      { col: [255, 230, 140], size: 3.5 * U, life: 0.45, spread: 0.9, grav: 1.2 });
    F.figure(g, 'elektriker', pose, pl, { t, halo: [[255, 220, 120], 0.6 + 0.3 * pulse(tau, 0.95, 0.3), 24 * U], wind: 0.2 });
  }

  const SHOTS = [shotWater, shotTile, shotPaint, shotPower];
  function introScene(t) {
    const g = cx();
    const i = t < G[1] ? 0 : t < G[2] ? 1 : t < G[3] ? 2 : 3;
    const tau = t - G[i];
    const flash = pulse(t, G[i], 0.35);
    redStage(g, t, i, flash);
    // Emblem als Pinselstrich (zieht sich in 0.45 s)
    const pe = i === 0 ? X.smooth(G[0] - 0.15, G[0] + 0.45, t) : X.smooth(-0.1, 0.42, tau);
    X.brushEmblem(g, i, IN.ex, IN.ey, IN.er, pe, { alpha: 0.9 });
    // Wort zur Stimme
    const va = X.smooth(V['v0' + (i + 1)].on - 0.12, V['v0' + (i + 1)].on + 0.25, t);
    craftWord(g, i, va);
    SHOTS[i](g, t, tau);
    // kurzer Farbblitz beim Schnitt
    if (flash > 0.01 && t >= G[0]) { g.save(); g.globalAlpha = 0.35 * flash; g.fillStyle = rgba(mix(EL[i].rgb, [255, 255, 255], 0.4)); g.fillRect(0, 0, W, H); g.restore(); }
  }

  // ------------------------------------------------------------ Hauptfunktion
  const VIG = (() => {
    const c = RV.canvas(W, H), q = c.getContext('2d');
    const gr = q.createRadialGradient(CX, CY, Math.min(W, H) * 0.35, CX, CY, Math.hypot(W, H) * 0.62);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.55)');
    q.fillStyle = gr; q.fillRect(0, 0, W, H);
    return c;
  })();

  // Pinselwischer: die neue Szene erscheint unter breiten Pinselstrichen
  const WIPE = RV.canvas(W, H), WG = WIPE.getContext('2d');
  const MASK = RV.canvas(W, H), MG = MASK.getContext('2d');
  function wipe(p, fn) {
    if (p <= 0.001) return;
    if (p >= 0.999) { fn(); return; }
    const prev = cx(), tr = prev.getTransform();
    WG.setTransform(1, 0, 0, 1, 0, 0); WG.globalAlpha = 1; WG.globalCompositeOperation = 'source-over'; WG.filter = 'none';
    WG.clearRect(0, 0, W, H); WG.setTransform(tr);
    RV.setCx(WG);
    try { fn(); } finally { RV.setCx(prev); }
    MG.setTransform(1, 0, 0, 1, 0, 0); MG.globalAlpha = 1; MG.globalCompositeOperation = 'source-over'; MG.clearRect(0, 0, W, H);
    const n = PORT ? 5 : 4, bh = H / n;
    for (let k = 0; k < n; k++) {
      const pk = clamp((p - k * 0.1) / 0.62), dir = k % 2 ? -1 : 1, y = bh * (k + 0.5);
      const pts = [];
      for (let j = 0; j <= 16; j++) { const u = j / 16; pts.push([dir > 0 ? lerp(-0.15 * W, 1.15 * W, u) : lerp(1.15 * W, -0.15 * W, u), y + Math.sin(u * 3.1 + k) * bh * 0.12]); }
      X.brushStroke(MG, pts, pk, bh * 1.9, '#fff', 50 + k, { alpha: 1, taper: false });
    }
    const fill = X.smooth(0.78, 1, p);
    if (fill > 0) { MG.globalAlpha = fill; MG.fillStyle = '#fff'; MG.fillRect(0, 0, W, H); MG.globalAlpha = 1; }
    WG.save(); WG.setTransform(1, 0, 0, 1, 0, 0); WG.globalCompositeOperation = 'destination-in'; WG.drawImage(MASK, 0, 0); WG.restore();
    prev.save(); prev.setTransform(1, 0, 0, 1, 0, 0); prev.globalAlpha = 1; prev.globalCompositeOperation = 'source-over'; prev.drawImage(WIPE, 0, 0); prev.restore();
  }

  function renderFrame(t) {
    RV.setCx(MAIN);
    const g = MAIN;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none';
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    const sh = shake(t), R = RV.ren, TW = RV.town;
    g.save();
    g.translate(sh.x, sh.y);
    const town = () => withCam(townZoom(t), TW.L.house.x, TW.ridgeY(TW.L.house.x) - H * 0.12, () => TW.townScene(t));
    const atCore = (z, fn) => withCam(z, R.CORE[0], R.CORE[1], fn);
    // 1) Intro: die vier Gewerke
    if (t < E.ring + 0.9) withCam(introZoom(t), CX, CY, () => introScene(t));
    // 2) Dorf: Frieden, Angriff, nichts bleibt übrig (Pinselwischer aus dem Intro)
    if (t > E.ring - 0.1 && t < E.hope + 0.3) wipe(prog(t, E.ring - 0.1, E.ring + 0.8), town);
    // 3) die letzte Hoffnung – und das Verschwinden
    if (t > E.hope - 0.3 && t < E.dark + 0.5) layer(ease.inOut(prog(t, E.hope - 0.3, E.hope + 0.25)), () => atCore(1 + 0.1 * ease.inOut(prog(t, E.hope, E.dark)), () => R.hopeScene(t)));
    // 4) Dunkelheit, Herzschlag, die Glut sammelt sich
    if (t > E.dark - 0.2 && t < E.impact) layer(prog(t, E.dark - 0.2, E.dark + 0.4), () => atCore(1.12 + 0.06 * prog(t, E.dark, E.impact), () => R.darkScene(t)));
    // 5) Einschlag: der Meister ist zurück
    if (t >= E.impact && t < E.restore + 0.2) atCore(1.0 + 0.08 * ease.out(prog(t, E.impact, E.restore + 0.2)), () => R.heroScene(t));
    // 6) Ruf im Morgengrauen: die Aufträge kehren zurück
    if (t > E.restore - 0.35 && t < R.T_CUT) layer(ease.inOut(prog(t, E.restore - 0.35, E.restore + 0.15)), () => atCore(1.02 + 0.04 * prog(t, E.restore, R.T_CUT), () => R.callScene(t)));
    // 7) das Dorf am Morgen
    if (t >= R.T_CUT && t < E.endcard + 0.8) town();
    // 8) Abspann
    if (t > E.endcard - 0.5) layer(ease.inOut(prog(t, E.endcard - 0.5, E.endcard + 0.3)), () => RV.end.endScene(t));
    g.restore();

    // Überlagerungen im Bildraum
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1; g.drawImage(VIG, 0, 0);
    R.titles(t);
    // Schwarz kurz vor dem Einschlag
    if (t >= E.impact - 0.18 && t < E.impact) { g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); }
    // Blitze
    const fl = 0.95 * pulse(t, E.impact, 0.14) + 0.35 * pulse(t, E.attack, 0.12) + 0.25 * pulse(t, E.final, 0.15) + 0.45 * pulse(t, E.glow, 0.16) + 0.2 * pulse(t, E.formed, 0.12);
    if (fl > 0.003) { g.globalAlpha = clamp(fl); g.fillStyle = '#fff6ee'; g.fillRect(0, 0, W, H); }
    const lf = 0.3 * R.flashK(t) * (t > E.riser && t < E.impact ? 1 : 0);
    if (lf > 0.003) { g.globalAlpha = clamp(lf); g.fillStyle = '#dfe6ff'; g.fillRect(0, 0, W, H); }
    g.globalAlpha = 1;
    RV.end.captions(t);
    // Ein- und Ausblenden
    const fade = Math.max(1 - prog(t, 0, 0.9), prog(t, DUR - 0.8, DUR));
    if (fade > 0.003) { g.globalAlpha = fade; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); }
    g.globalAlpha = 1;
  }

  window.renderFrame = renderFrame;
  window.ready = (async () => {
    await Promise.all([document.fonts.load(`800 40px Manrope`), document.fonts.load(`600 40px Manrope`), document.fonts.load(`700 40px Cinzel`), document.fonts.load(`500 40px Cinzel`)]);
    await document.fonts.ready;
    renderFrame(0);
    return true;
  })();

  // Vorschau mit Ton
  if (PREVIEW) {
    const audio = new Audio(P.get('audio') || 'build/ton.wav');
    let started = false;
    window.ready.then(() => renderFrame(Math.min(2.5, DUR)));
    const cv = RV.cv;
    cv.addEventListener('click', () => {
      const loop = () => { renderFrame(audio.currentTime); if (!audio.paused) requestAnimationFrame(loop); };
      if (!started) { started = true; audio.currentTime = 0; audio.play(); requestAnimationFrame(loop); }
      else if (audio.paused) { audio.play(); requestAnimationFrame(loop); }
      else audio.pause();
    });
  }
})(window.RV);
