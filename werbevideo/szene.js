/* Renovio – Die Rückkehr. Werbevideo als Canvas-Szene.
 * renderFrame(t) zeichnet das Bild zum Zeitpunkt t (Sekunden) – ohne inneren Zustand,
 * damit jedes Bild einzeln (und parallel) gerendert werden kann.
 * Aufruf: szene.html?w=1920&h=1080 (Rendern) oder szene.html (Vorschau mit Ton, Klick startet).
 */
'use strict';
(function () {
  const P = new URLSearchParams(location.search);
  const PREVIEW = !P.has('w');
  const W = +P.get('w') || 1920, H = +P.get('h') || 1080;
  const cv = document.getElementById('c');
  cv.width = W; cv.height = H;
  if (PREVIEW) document.body.classList.add('preview');
  const MAIN = cv.getContext('2d');
  let ctx = MAIN;

  const U = Math.min(W, H) / 1000;     // Grundeinheit
  const CX = W / 2, CY = H / 2;
  const PORT = H > W;
  const CUES = window.CUES, E = CUES.ev, V = CUES.voice;
  const DUR = CUES.duration;
  const G = [E.g1, E.g2, E.g3, E.g4];

  // ------------------------------------------------------------ Helfer
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const prog = (t, a, b) => clamp((t - a) / (b - a));
  const ease = {
    inOut: t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    out: t => 1 - Math.pow(1 - t, 3),
    in: t => t * t * t,
    out5: t => 1 - Math.pow(1 - t, 5),
    outBack: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
    smooth: t => t * t * (3 - 2 * t),
  };
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return x - Math.floor(x); };
  const rnd = (i, k = 0) => hash(i * 17.173 + k * 3.317 + 0.1234);
  const pulse = (t, t0, dec) => t >= t0 ? Math.exp(-(t - t0) / dec) : 0;
  const mix = (a, b, t) => [0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * t));
  const rgba = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

  const RED = '#ef4a43', TX = '#f4f1ee';
  const RED_RGB = hex(RED), TX_RGB = hex(TX);
  const EL = [
    { word: 'WASSER', trade: 'SANITÄR', rgb: [74, 168, 255] },
    { word: 'FLIESE', trade: 'FLIESENLEGER', rgb: [76, 205, 140] },
    { word: 'FARBE', trade: 'MALER', rgb: [186, 128, 255] },
    { word: 'STROM', trade: 'ELEKTRIKER', rgb: [247, 187, 64] },
  ];
  const SLOT = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];   // oben, rechts, unten, links

  function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
  function sprite(rgb, stops = [[0, 1], [0.18, 0.55], [0.45, 0.16], [0.75, 0.04], [1, 0]], size = 256) {
    const c = canvas(size, size), g = c.getContext('2d');
    const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    for (const [o, a] of stops) gr.addColorStop(o, rgba(rgb, a));
    g.fillStyle = gr; g.fillRect(0, 0, size, size);
    c.rgb = rgb; c.stops = stops;
    return c;
  }
  const GL = EL.map(e => sprite(e.rgb));
  const S_RED = sprite(RED_RGB), S_WHITE = sprite([255, 244, 232]), S_WARM = sprite([255, 160, 90]);
  const S_COLD = sprite([175, 195, 220]), S_GOLD = sprite([255, 200, 120]);
  const S_BLACK = sprite([4, 4, 6], [[0, 0.85], [0.4, 0.5], [0.75, 0.15], [1, 0]]);
  const S_DUST = sprite([120, 110, 100], [[0, 0.5], [0.5, 0.2], [1, 0]]);

  function glow(spr, x, y, r, a) {
    if (a <= 0.003 || r <= 0) return;
    ctx.globalAlpha = Math.min(1, a);
    if (r > 300 && spr.stops) {
      // große Lichter direkt als Verlauf zeichnen: ein hochskaliertes Sprite zeigt fleckige Stufen
      const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
      for (const [o, al] of spr.stops) gr.addColorStop(o, rgba(spr.rgb, al));
      ctx.fillStyle = gr; ctx.fillRect(x - r, y - r, r * 2, r * 2);
      return;
    }
    ctx.drawImage(spr, x - r, y - r, r * 2, r * 2);
  }
  function additive(fn) { const p = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter'; fn(); ctx.globalCompositeOperation = p; }

  function text(str, x, y, o) {
    ctx.save();
    const size = o.size;
    ctx.font = `${o.weight || 700} ${size}px ${o.family || 'Manrope'}`;
    const sp = (o.spacing || 0) * size;
    ctx.letterSpacing = sp + 'px';
    ctx.textAlign = o.align || 'center';
    ctx.textBaseline = o.baseline || 'alphabetic';
    if (o.blur > 0.3) ctx.filter = `blur(${o.blur}px)`;
    if (o.shadow) { ctx.shadowColor = o.shadow; ctx.shadowBlur = o.shadowBlur || 18 * U; ctx.shadowOffsetY = o.shadowY || 0; }
    ctx.globalAlpha = clamp(o.alpha ?? 1);
    ctx.fillStyle = o.color || TX;
    const dx = (ctx.textAlign === 'center') ? sp / 2 : 0;
    if (o.scale && o.scale !== 1) { ctx.translate(x, y); ctx.scale(o.scale, o.scale); ctx.fillText(str, dx, 0); }
    else ctx.fillText(str, x + dx, y);
    ctx.restore();
  }
  function measure(str, size, weight = 700, family = 'Manrope', spacing = 0) {
    ctx.save(); ctx.font = `${weight} ${size}px ${family}`; ctx.letterSpacing = spacing * size + 'px';
    const w = ctx.measureText(str).width; ctx.restore(); return w;
  }

  // ------------------------------------------------------------ Symbole der vier Gewerke
  function arcPts(cx, cy, r, a0, a1, n) { const p = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return p; }
  function rrPts(x0, y0, x1, y1, r) {
    const p = [...arcPts(x1 - r, y0 + r, r, -Math.PI / 2, 0, 6), ...arcPts(x1 - r, y1 - r, r, 0, Math.PI / 2, 6),
      ...arcPts(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, 6), ...arcPts(x0 + r, y0 + r, r, Math.PI, 1.5 * Math.PI, 6)];
    p.push(p[0]); return p;
  }
  const SYM = [
    (() => { // Wassertropfen mit Wellen
      const c = [0, 0.28], R = 0.6, top = [0, -1.05];
      const d = Math.hypot(top[0] - c[0], top[1] - c[1]);
      const a = Math.acos(R / d), base = Math.atan2(top[1] - c[1], top[0] - c[0]);
      const drop = [top, ...arcPts(c[0], c[1], R, base + a, base - a + 2 * Math.PI, 48), top];
      const wave = (y, x0, x1, amp) => { const p = []; for (let i = 0; i <= 24; i++) { const u = i / 24; p.push([x0 + (x1 - x0) * u, y + amp * Math.sin(u * 2 * Math.PI)]); } return p; };
      return [drop, wave(0.2, -0.34, 0.34, 0.07), wave(0.46, -0.24, 0.24, 0.06)];
    })(),
    (() => { // Raute aus vier Fliesen
      const g = 0.075, h = 0.5 - g;
      const dia = (cx, cy) => [[cx, cy - h], [cx + h, cy], [cx, cy + h], [cx - h, cy], [cx, cy - h]];
      return [dia(0, -0.5), dia(0.5, 0), dia(0, 0.5), dia(-0.5, 0)];
    })(),
    [rrPts(-0.78, -0.78, 0.42, -0.32, 0.13), // Farbroller
      [[0.42, -0.55], [0.66, -0.55], [0.66, -0.06], [-0.04, -0.06], [-0.04, 0.24]],
      rrPts(-0.15, 0.24, 0.07, 0.98, 0.09)],
    [[[0.1, -1.0], [-0.8, 0.2], [-0.1, 0.2], [-0.2, 1.0], [0.7, -0.2], [0.0, -0.2], [0.1, -1.0]]], // Blitz
  ];
  const SYM_OFF = [[0, 0.085], [0, 0], [0.06, -0.1], [0.05, 0]];
  const SYM_LEN = SYM.map(pls => pls.map(pl => { let L = 0; for (let i = 1; i < pl.length; i++) L += Math.hypot(pl[i][0] - pl[i - 1][0], pl[i][1] - pl[i - 1][1]); return L; }));

  function strokePoly(pl, len, p, map) {
    if (p <= 0) return;
    const target = len * p;
    let acc = 0;
    ctx.beginPath();
    let a = map(pl[0][0], pl[0][1]);
    ctx.moveTo(a[0], a[1]);
    for (let i = 1; i < pl.length; i++) {
      const seg = Math.hypot(pl[i][0] - pl[i - 1][0], pl[i][1] - pl[i - 1][1]);
      if (acc + seg >= target) {
        const f = seg > 0 ? (target - acc) / seg : 0;
        const b = map(lerp(pl[i - 1][0], pl[i][0], f), lerp(pl[i - 1][1], pl[i][1], f));
        ctx.lineTo(b[0], b[1]);
        break;
      }
      const b = map(pl[i][0], pl[i][1]);
      ctx.lineTo(b[0], b[1]);
      acc += seg;
    }
    ctx.stroke();
  }

  function drawEmblem(i, x, y, r, o = {}) {
    const alpha = o.alpha ?? 1;
    if (alpha <= 0.004 || r < 0.5) return;
    const draw = o.draw ?? 1, gl = o.glow ?? 0.6, gray = o.gray ?? 0, crack = o.crack ?? 0;
    const col = mix(EL[i].rgb, [120, 120, 126], gray);
    ctx.save();
    additive(() => glow(GL[i], x, y, r * 2.7, 0.55 * gl * alpha * (1 - 0.9 * gray)));
    ctx.globalAlpha = alpha * clamp(draw * 2.5);
    const gr = ctx.createRadialGradient(x, y - r * 0.35, r * 0.05, x, y, r);
    gr.addColorStop(0, rgba(mix(col, [14, 13, 15], 0.62), 0.97));
    gr.addColorStop(1, 'rgba(9,9,11,0.95)');
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const pr = clamp(draw * 1.6);
    ctx.globalAlpha = alpha; ctx.strokeStyle = rgba(col); ctx.lineWidth = Math.max(1.2, r * 0.07);
    ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pr); ctx.stroke();
    ctx.globalAlpha = alpha * 0.45; ctx.lineWidth = Math.max(0.8, r * 0.02);
    ctx.beginPath(); ctx.arc(x, y, r * 0.84, Math.PI / 2, Math.PI / 2 + Math.PI * 2 * clamp(pr * 1.2 - 0.1)); ctx.stroke();
    ctx.fillStyle = rgba(col);
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + k * Math.PI / 2;
      ctx.globalAlpha = alpha * clamp(pr * 2 - 1);
      ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 0.84, y + Math.sin(a) * r * 0.84, r * 0.035, 0, Math.PI * 2); ctx.fill();
    }
    const ps = clamp((draw - 0.2) / 0.8);
    const s = r * 0.56, off = SYM_OFF[i];
    const map = (px, py) => [x + (px + off[0]) * s, y + (py + off[1]) * s];
    additive(() => {
      ctx.globalAlpha = alpha * 0.3 * (1 - gray * 0.8); ctx.strokeStyle = rgba(col); ctx.lineWidth = r * 0.22;
      SYM[i].forEach((pl, j) => strokePoly(pl, SYM_LEN[i][j], ps, map));
    });
    ctx.globalAlpha = alpha; ctx.strokeStyle = rgba(mix(col, [255, 255, 255], 0.35 * (1 - gray))); ctx.lineWidth = Math.max(1.2, r * 0.075);
    SYM[i].forEach((pl, j) => strokePoly(pl, SYM_LEN[i][j], ps, map));
    if (crack > 0) {
      const pts = [];
      for (let k = 0; k <= 7; k++) {
        const u = k / 7;
        pts.push([x + lerp(-0.95, 0.9, u) * r + (k % 2 ? 1 : -1) * 0.12 * r * rnd(i * 10 + k, 3), y + lerp(-0.55, 0.62, u) * r + (rnd(i * 10 + k, 4) - 0.5) * 0.3 * r]);
      }
      const n = Math.max(1, Math.round(crack * 7));
      ctx.globalAlpha = alpha; ctx.strokeStyle = '#060607'; ctx.lineWidth = r * 0.09;
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let k = 1; k <= n; k++) ctx.lineTo(pts[k][0], pts[k][1]); ctx.stroke();
      ctx.globalAlpha = alpha * 0.5; ctx.strokeStyle = 'rgba(210,210,220,1)'; ctx.lineWidth = Math.max(0.7, r * 0.015);
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1] - r * 0.05); for (let k = 1; k <= n; k++) ctx.lineTo(pts[k][0], pts[k][1] - r * 0.05); ctx.stroke();
    }
    ctx.restore();
  }

  // ------------------------------------------------------------ Renovio-Medaillon und Wortmarke
  const RAYS = (() => {
    const s = 1024, c = canvas(s, s), g = c.getContext('2d');
    g.translate(s / 2, s / 2);
    for (let k = 0; k < 22; k++) {
      const a = k / 22 * Math.PI * 2 + rnd(k, 1) * 0.12;
      const wdt = 0.025 + 0.05 * rnd(k, 2);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, s / 2);
      gr.addColorStop(0, 'rgba(255,236,220,0.55)'); gr.addColorStop(0.35, 'rgba(255,150,110,0.18)'); gr.addColorStop(1, 'rgba(255,90,70,0)');
      g.fillStyle = gr;
      g.beginPath(); g.moveTo(0, 0);
      g.arc(0, 0, s / 2, a - wdt, a + wdt); g.closePath(); g.fill();
    }
    return c;
  })();

  function medallion(x, y, R, o = {}) {
    const alpha = o.alpha ?? 1;
    if (alpha <= 0.004 || R < 0.5) return;
    const arcs = o.arcs ?? 1, gl = o.glow ?? 0.6, rays = o.rays ?? 0;
    ctx.save();
    if (rays > 0) {
      additive(() => {
        ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.globalAlpha = clamp(rays * alpha);
        const rr = R * (o.rayScale || 3.6); ctx.drawImage(RAYS, -rr, -rr, rr * 2, rr * 2); ctx.restore();
      });
    }
    additive(() => { glow(S_RED, x, y, R * 3.4, 0.5 * gl * alpha); glow(S_WHITE, x, y, R * 1.7, 0.28 * gl * alpha); });
    ctx.globalAlpha = alpha;
    const gr = ctx.createRadialGradient(x, y - R * 0.3, R * 0.05, x, y, R);
    gr.addColorStop(0, '#2b1311'); gr.addColorStop(1, '#0b0909');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, R * 0.94, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = alpha * 0.35; ctx.strokeStyle = TX; ctx.lineWidth = Math.max(0.8, R * 0.015);
    ctx.beginPath(); ctx.arc(x, y, R * 0.8, 0, Math.PI * 2); ctx.stroke();
    ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const p = clamp(arcs * 4 - i * 0.6 * (o.seq ? 1 : 0));
      if (p <= 0) continue;
      const span = 0.66 * p;
      const c = SLOT[i];
      additive(() => {
        ctx.globalAlpha = alpha * 0.35 * gl; ctx.strokeStyle = rgba(EL[i].rgb); ctx.lineWidth = R * 0.32;
        ctx.beginPath(); ctx.arc(x, y, R, c - span, c + span); ctx.stroke();
      });
      ctx.globalAlpha = alpha; ctx.strokeStyle = rgba(mix(EL[i].rgb, [255, 255, 255], 0.15)); ctx.lineWidth = R * 0.12;
      ctx.beginPath(); ctx.arc(x, y, R, c - span, c + span); ctx.stroke();
    }
    text('R', x - R * 0.05, y + R * 0.4, { size: R * 1.12, weight: 800, color: TX, alpha: alpha * (o.letter ?? 1), spacing: 0 });
    ctx.globalAlpha = alpha * (o.letter ?? 1); ctx.fillStyle = RED;
    ctx.beginPath(); ctx.arc(x + R * 0.37, y + R * 0.32, R * 0.085, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function wordmark(x, y, size, alpha, o = {}) {
    if (alpha <= 0.004) return null;
    ctx.save();
    ctx.font = `800 ${size}px Manrope`; ctx.letterSpacing = (-0.03 * size) + 'px';
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    const w1 = ctx.measureText('Reno').width, w2 = ctx.measureText('vio').width;
    const x0 = x - (w1 + w2) / 2;
    if (o.glow) additive(() => { glow(S_RED, x + w1 * 0.4, y - size * 0.35, size * 2.6, 0.35 * o.glow * alpha); });
    ctx.globalAlpha = alpha;
    if (o.shadow) { ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = size * 0.25; }
    ctx.fillStyle = TX; ctx.fillText('Reno', x0, y);
    ctx.fillStyle = RED; ctx.fillText('vio', x0 + w1, y);
    ctx.restore();
    return { x0, w: w1 + w2 };
  }

  // ------------------------------------------------------------ Kamera
  function camera(t) {
    let a = 0;
    G.forEach(g => { a += 5 * pulse(t, g, 0.22); });
    a += 20 * pulse(t, E.attack, 0.45);
    const e8 = E.attack_bar / 8;
    for (let b = 0; b < 3; b++) for (const k of [0, 4]) { const th = E.attack + b * E.attack_bar + k * e8; if (th > E.attack + 0.1) a += 4 * pulse(t, th, 0.15); }
    if (t > E.rise && t < E.attack) a += 7 * prog(t, E.rise, E.attack);
    a += 28 * pulse(t, E.impact, 0.5);
    a += 12 * pulse(t, E.final, 0.4);
    if (t > E.restore && t < E.restore + 2.4) a += 3 * (1 - prog(t, E.restore, E.restore + 2.4));
    const x = a * U * (Math.sin(t * 71.3) * 0.6 + Math.sin(t * 113.7 + 1.1) * 0.4);
    const y = a * U * (Math.sin(t * 83.1 + 2.3) * 0.6 + Math.sin(t * 97.9 + 0.4) * 0.4);
    let z = 1;
    if (t < E.ring) z = 1 + 0.035 * ease.inOut(prog(t, 0, E.ring));
    else if (t < E.hope) z = 1 + 0.03 * prog(t, E.ring + 1, E.hope);
    else if (t < E.dark) z = 1 + 0.05 * ease.inOut(prog(t, E.hope, E.vanish));
    else if (t < E.impact) z = 1 + 0.16 * ease.in(prog(t, E.riser, E.impact));
    else if (t < E.restore) z = 1.04 - 0.04 * ease.out(prog(t, E.impact, E.impact + 1.2));
    else if (t < E.endcard) z = 1 + 0.025 * prog(t, E.restore, E.endcard);
    else z = 1 + 0.02 * prog(t, E.endcard, DUR);
    return { x, y, z };
  }

  // ------------------------------------------------------------ Szene 1: die vier Elemente
  const RR = 340 * U;                         // Radius des Kreises der vier Embleme
  const SKY_Y = PORT ? CY - 560 * U : CY - 300 * U;
  const SKY_S = PORT ? 0.5 : 0.42;
  const MY = PORT ? CY - 120 * U : CY - 70 * U; // Mitte des Medaillons

  function elemLayout(i, t) {
    const gi = G[i], gn = i < 3 ? G[i + 1] : E.ring - 0.85;
    const m = ease.inOut(prog(t, gn - 0.05, gn + 0.6));
    const sx = CX + Math.cos(SLOT[i]) * RR, sy = CY + Math.sin(SLOT[i]) * RR;
    return { x: lerp(CX, sx, m), y: lerp(CY - 55 * U, sy, m), r: lerp(135 * U, 60 * U, m), m, gi, gn };
  }

  function bgElements(t) {
    ctx.fillStyle = '#08080a'; ctx.fillRect(-W, -H, 3 * W, 3 * H);
    additive(() => {
      // Tuschewolken
      for (let k = 0; k < 6; k++) {
        const x = (rnd(k, 1) * 1.4 - 0.2) * W + Math.sin(t * 0.07 + k) * 60 * U;
        const y = (rnd(k, 2) * 1.2 - 0.1) * H;
        glow(S_DUST, x, y, (380 + 260 * rnd(k, 3)) * U, 0.05);
      }
      for (let i = 0; i < 4; i++) {
        if (t < G[i] - 0.05) continue;
        const next = i < 3 ? G[i + 1] : E.ring;
        const a = (0.2 + 0.4 * pulse(t, G[i], 0.45)) * (1 - 0.75 * prog(t, next, next + 0.7));
        glow(GL[i], CX, CY - 55 * U, 1000 * U, a);
      }
      if (t > E.ring - 0.6) {
        const r = prog(t, E.ring - 0.6, E.ring + 0.4);
        for (let i = 0; i < 4; i++) glow(GL[i], CX + Math.cos(SLOT[i]) * RR * 0.6, CY + Math.sin(SLOT[i]) * RR * 0.6, 700 * U, 0.1 * r);
        glow(S_WARM, CX, CY, 420 * U, 0.12 * r);
      }
    });
  }

  // 0 im Bereich von Wort und Gewerk unter dem Emblem, weich auf 1 außerhalb
  function clearOfWord(px, py) {
    const dx = Math.abs(px - CX) - 290 * U;
    const dy = Math.max(CY + 95 * U - py, py - (CY + 250 * U));
    return clamp(Math.max(dx, dy) / (40 * U));
  }

  function fxElement(i, tau, L) {
    if (tau < 0 || tau > 2.2) return;
    const { x, y, r } = L;
    const col = EL[i].rgb;
    additive(() => {
      // Blitzlicht und Schockwelle
      glow(GL[i], x, y, r * (2.6 + tau * 2.5), 0.9 * Math.exp(-tau / 0.28));
      glow(S_WHITE, x, y, r * 1.4, 0.5 * Math.exp(-tau / 0.12));
      const p = prog(tau, 0, 0.8);
      if (p < 1) {
        ctx.globalAlpha = Math.pow(1 - p, 2) * 0.9; ctx.strokeStyle = rgba(col); ctx.lineWidth = (4 * (1 - p) + 0.5) * U;
        ctx.beginPath(); ctx.arc(x, y, r * (1.05 + p * 3.2), 0, Math.PI * 2); ctx.stroke();
      }
      if (i === 0) { // Wasser: Spritzer und Wellenringe
        for (let k = 0; k < 42; k++) {
          const a = -Math.PI / 2 + (rnd(k, 1) - 0.5) * 2.8;
          const v = (380 + 620 * rnd(k, 2)) * U;
          const tt = tau - rnd(k, 3) * 0.08;
          if (tt < 0) continue;
          const px = x + Math.cos(a) * v * tt, py = y + Math.sin(a) * v * tt + 0.5 * 1500 * U * tt * tt;
          const al = clamp(1 - tt / 1.3);
          glow(GL[0], px, py, (7 + 9 * rnd(k, 4)) * U, al * 0.9);
          glow(S_WHITE, px, py, 3 * U, al * 0.7);
        }
        for (let j = 0; j < 3; j++) {
          const pp = prog(tau, j * 0.18, 1.6 + j * 0.18);
          if (pp <= 0 || pp >= 1) continue;
          ctx.globalAlpha = (1 - pp) * 0.6; ctx.strokeStyle = rgba(col); ctx.lineWidth = 2 * U;
          ctx.beginPath(); ctx.ellipse(x, y + r * 1.25, r * (0.4 + pp * 2.4), r * (0.08 + pp * 0.42), 0, 0, Math.PI * 2); ctx.stroke();
        }
      }
      if (i === 1) { // Fliesen fliegen heran
        for (let k = 0; k < 16; k++) {
          const a = rnd(k, 1) * Math.PI * 2;
          const d0 = (620 + 420 * rnd(k, 2)) * U;
          const arrive = 0.18 + k * 0.022;
          const pp = ease.out(prog(tau, 0, arrive));
          const fade = 1 - prog(tau, arrive, arrive + 0.35);
          if (fade <= 0) continue;
          const tx = x + (rnd(k, 5) - 0.5) * r * 0.9, ty = y + (rnd(k, 6) - 0.5) * r * 0.9;
          const px = lerp(x + Math.cos(a) * d0, tx, pp), py = lerp(y + Math.sin(a) * d0, ty, pp);
          const s = (20 + 10 * rnd(k, 3)) * U * lerp(1.5, 0.6, pp);
          ctx.save(); ctx.translate(px, py); ctx.rotate(lerp(rnd(k, 4) * 6, Math.PI / 4, pp));
          ctx.globalAlpha = fade * 0.85; ctx.fillStyle = rgba(mix(col, [255, 255, 255], 0.15));
          ctx.fillRect(-s / 2, -s / 2, s, s);
          ctx.globalAlpha = fade; ctx.strokeStyle = 'rgba(230,255,240,0.9)'; ctx.lineWidth = 1.2 * U; ctx.strokeRect(-s / 2, -s / 2, s, s);
          ctx.restore();
          if (tau > arrive - 0.02) glow(GL[1], tx, ty, 30 * U, fade * 0.8);
        }
        for (let k = 0; k < 24; k++) {
          const tt = tau - 0.35;
          if (tt < 0) continue;
          const a = rnd(k, 7) * Math.PI * 2, v = (60 + 160 * rnd(k, 8)) * U;
          glow(GL[1], x + Math.cos(a) * (r * 0.9 + v * tt), y + Math.sin(a) * (r * 0.9 + v * tt), 6 * U, clamp(1 - tt / 1.2) * 0.8);
        }
      }
      if (i === 2) { // Farbe: Pinselschwung und Spritzer
        const sw = ease.out(prog(tau, 0, 0.45));
        const fade = 1 - prog(tau, 1.0, 1.9);
        if (fade > 0) {
          ctx.globalAlpha = 0.5 * fade; ctx.strokeStyle = rgba(col); ctx.lineCap = 'round'; ctx.lineWidth = r * 0.24;
          ctx.beginPath(); ctx.arc(x, y, r * 1.38, Math.PI * 0.8, Math.PI * 0.8 + Math.PI * 1.4 * sw); ctx.stroke();
          ctx.globalAlpha = 0.25 * fade; ctx.lineWidth = r * 0.08;
          ctx.beginPath(); ctx.arc(x, y, r * 1.62, Math.PI * 0.9, Math.PI * 0.9 + Math.PI * 1.2 * sw); ctx.stroke();
        }
        for (let k = 0; k < 34; k++) {
          const a = -Math.PI / 2 + (rnd(k, 1) - 0.5) * Math.PI * 1.45;   // nach oben und zur Seite, nicht ins Wort
          const v = (250 + 700 * rnd(k, 2)) * U;
          const tt = Math.max(0, tau - 0.3);
          if (tau < 0.3) continue;
          const d = v * (1 - Math.exp(-tt * 5)) / 5;
          const px = x + Math.cos(a) * (r * 0.8 + d), py = y + Math.sin(a) * (r * 0.8 + d) + 120 * U * tt * tt;
          const al = clamp(1 - tt / 1.5) * clearOfWord(px, py);
          const s = (6 + 14 * rnd(k, 3)) * U;
          ctx.globalAlpha = al * 0.85; ctx.fillStyle = rgba(rnd(k, 4) < 0.2 ? [255, 210, 250] : col);
          ctx.beginPath(); ctx.ellipse(px, py, s, s * 0.6, a, 0, Math.PI * 2); ctx.fill();
        }
      }
      if (i === 3) { // Strom: Blitze und Funken
        const frame = Math.floor(tau * 22);
        for (let b = 0; b < 6; b++) {
          const on = rnd(frame * 7 + b, 9) > 0.35 && tau < 0.9 + 0.2 * rnd(b, 2);
          if (!on) continue;
          const a = -Math.PI / 2 + (rnd(b, 1) - 0.5) * Math.PI * 1.3 + (rnd(frame, b) - 0.5) * 0.4;
          const L0 = r * 1.05, L1 = r * (1.9 + 1.2 * rnd(b * 3 + frame, 4));
          ctx.beginPath();
          for (let s = 0; s <= 8; s++) {
            const u = s / 8, d = lerp(L0, L1, u);
            const j = (s === 0 || s === 8) ? 0 : (rnd(frame * 31 + b * 9 + s, 5) - 0.5) * r * 0.35;
            const px = x + Math.cos(a) * d + Math.cos(a + Math.PI / 2) * j, py = y + Math.sin(a) * d + Math.sin(a + Math.PI / 2) * j;
            s ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
          }
          ctx.globalAlpha = 0.35; ctx.strokeStyle = rgba(col); ctx.lineWidth = 12 * U; ctx.stroke();
          ctx.globalAlpha = 0.95; ctx.strokeStyle = 'rgba(255,248,225,1)'; ctx.lineWidth = 2.6 * U; ctx.stroke();
        }
        for (let k = 0; k < 36; k++) {
          const tt = tau - rnd(k, 3) * 0.3;
          if (tt < 0) continue;
          const a = rnd(k, 1) * Math.PI * 2, v = (500 + 900 * rnd(k, 2)) * U;
          const px = x + Math.cos(a) * (r + v * tt), py = y + Math.sin(a) * (r + v * tt) + 900 * U * tt * tt;
          const al = clamp(1 - tt / 0.8) * clearOfWord(px, py);
          glow(GL[3], px, py, 9 * U, al);
          glow(S_WHITE, px, py, 3 * U, al);
        }
      }
    });
  }

  function drawElements(t) {
    for (let i = 0; i < 4; i++) {
      const L = elemLayout(i, t);
      if (t < L.gi - 0.06) continue;
      const tau = t - L.gi;
      fxElement(i, tau, L);
      const draw = ease.out(prog(t, L.gi - 0.04, L.gi + 0.75));
      drawEmblem(i, L.x, L.y, L.r, { draw, glow: 0.65 + 0.8 * pulse(t, L.gi, 0.4) });
      // Wort und Gewerk
      const ta = prog(t, L.gi + 0.1, L.gi + 0.5) * (1 - prog(t, L.gn - 0.12, L.gn + 0.2));
      if (ta > 0.003) {
        const rise = (1 - ease.out(prog(t, L.gi + 0.1, L.gi + 0.7))) * 18 * U;
        const blur = (1 - prog(t, L.gi + 0.1, L.gi + 0.45)) * 10 * U;
        additive(() => glow(GL[i], CX, CY + 150 * U, 360 * U, 0.16 * ta));
        text(EL[i].word, CX, CY + 175 * U + rise, { family: 'Cinzel', weight: 700, size: 92 * U, spacing: 0.2, alpha: ta, blur, shadow: rgba(EL[i].rgb, 0.65), shadowBlur: 28 * U });
        text(EL[i].trade, CX, CY + 232 * U + rise * 0.5, { weight: 700, size: 26 * U, spacing: 0.42, alpha: ta * 0.95, color: rgba(mix(EL[i].rgb, [255, 255, 255], 0.25)) });
      }
    }
  }

  // ------------------------------------------------------------ Der Kreis der vier (über alle Szenen)
  function ringState(t) {
    const m = ease.inOut(prog(t, E.ring + 0.6, E.ring + 2.4));
    return {
      cy: lerp(CY, SKY_Y, m), R: lerp(RR, RR * SKY_S, m), er: lerp(60 * U, 60 * U * SKY_S, m),
      rot: 0.05 * Math.max(0, t - E.ring) * (1 - 0.8 * prog(t, E.attack, E.attack + 1)),
      gray: 0.75 * prog(t, E.turn, E.attack),
      crack: ease.out(prog(t, E.attack, E.attack + 0.6)),
      alpha: 1 - 0.5 * prog(t, E.attack, E.hope - 0.6),
      line: prog(t, E.ring - 0.45, E.ring + 0.5),
    };
  }
  function drawRing(t, mul = 1) {
    const s = ringState(t);
    if (mul <= 0.003) return;
    const jit = s.crack > 0 ? 1.5 * U * s.crack : 0;
    ctx.save();
    if (s.line > 0) {
      ctx.globalAlpha = 0.4 * s.alpha * mul * (1 - s.gray * 0.6);
      ctx.strokeStyle = rgba(mix([240, 220, 205], [120, 120, 126], s.gray)); ctx.lineWidth = 2 * U * (s.er / (60 * U)) + 0.6;
      ctx.beginPath(); ctx.arc(CX, s.cy, s.R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ease.inOut(s.line)); ctx.stroke();
      additive(() => glow(S_WARM, CX, s.cy, s.R * 0.9, 0.1 * s.line * mul * (1 - s.gray)));
    }
    for (let i = 0; i < 4; i++) {
      const a = SLOT[i] + s.rot;
      const jx = jit * Math.sin(t * 40 + i * 3), jy = jit * Math.cos(t * 37 + i * 5);
      drawEmblem(i, CX + Math.cos(a) * s.R + jx, s.cy + Math.sin(a) * s.R + jy, s.er, { alpha: s.alpha * mul, gray: s.gray, crack: s.crack, glow: 0.75 * (1 - s.gray) + 0.3 * pulse(t, E.ring, 0.6) });
    }
    ctx.restore();
  }

  // ------------------------------------------------------------ Die Stadt
  const GY = PORT ? H * 0.70 : H * 0.80;
  function genRow(seed, base, wMin, wMax, hMin, hMax, gMin, gMax) {
    const arr = [];
    let x = -70 * U, k = 0;
    while (x < W + 70 * U) {
      const r = j => rnd(seed + k * 13, j);
      const w = lerp(wMin, wMax, r(1)) * U, h = lerp(hMin, hMax, r(2)) * U;
      const gable = r(3) < 0.72;
      const house = { x, w, h, base, gable, rh: gable ? w * (0.3 + 0.22 * r(4)) : 0, chimney: r(5) < 0.5, chx: 0.15 + 0.5 * r(6), k, wins: [] };
      const ww = 15 * U, wh = 21 * U;
      const cols = Math.max(1, Math.floor((w - 30 * U) / (ww + 17 * U)));
      const rows = Math.max(1, Math.floor((h - 52 * U) / (wh + 26 * U)));
      const gx = (w - cols * ww) / (cols + 1);
      for (let rr = 0; rr < rows; rr++) for (let c = 0; c < cols; c++) {
        const id = seed * 7 + k * 101 + rr * 11 + c;
        house.wins.push({
          x: x + gx + c * (ww + gx), y: base - h + 22 * U + rr * (wh + 26 * U), w: ww, h: wh,
          lit: rnd(id, 1) < 0.78, b: 0.55 + 0.45 * rnd(id, 2),
          on: E.ring + 0.9 + rnd(id, 3) * 2.6, off: E.papers + rnd(id, 4) * (E.hope - E.papers - 1.2),
          back: E.restore + 0.5 + rnd(id, 5) * 3.0,
        });
      }
      house.door = { x: x + w * (0.2 + 0.5 * r(8)), w: 20 * U, h: 34 * U };
      arr.push(house);
      x += w + lerp(gMin, gMax, r(7)) * U;
      k++;
    }
    return arr;
  }
  const BACK = genRow(500, GY - 26 * U, 70, 130, 120, 220, 4, 16);
  const FRONT = genRow(900, GY, 105, 185, 120, 240, 14, 40);
  const TREES = Array.from({ length: PORT ? 4 : 7 }, (_, k) => ({ x: (0.06 + 0.88 * (k + rnd(k, 1) * 0.6) / (PORT ? 4 : 7)) * W, r: (26 + 18 * rnd(k, 2)) * U, h: (40 + 20 * rnd(k, 3)) * U }));
  const nearest = fx => FRONT.reduce((b, h) => Math.abs(h.x + h.w / 2 - fx * W) < Math.abs(b.x + b.w / 2 - fx * W) ? h : b, FRONT[0]);
  const PAINT_H = nearest(PORT ? 0.22 : 0.27);
  const FEST = (() => {
    // Lichterkette quer über die Gasse, von Haus zu übernächstem Haus, waagerecht aufgehängt
    const i = Math.min(FRONT.indexOf(nearest(PORT ? 0.5 : 0.47)), FRONT.length - 3);
    const a = FRONT[i], c = FRONT[i + 2];
    const y = GY - Math.min(a.h, c.h) * 0.66;
    return { x1: a.x + a.w * 0.55, y1: y, x2: c.x + c.w * 0.45, y2: y };
  })();
  const FOUNT = { x: (PORT ? 0.76 : 0.74) * W, y: GY + (PORT ? 52 : 62) * U };
  const PINS = (() => {
    const cand = FRONT.filter(h => h.x > 0.03 * W && h.x + h.w < 0.97 * W);
    const n = PORT ? 5 : 7;
    const out = [];
    for (let k = 0; k < n; k++) {
      const h = cand[Math.floor((k + 0.5) / n * cand.length)];
      out.push({ x: h.x + h.w / 2, y: GY - h.h - h.rh - 46 * U, t: E.restore + 0.35 + k * 0.5 });
    }
    return out;
  })();

  const TOWERS = (PORT
    ? [[0.17, 230, 1000], [0.5, 280, 1250], [0.83, 220, 1050]]
    : [[0.1, 170, 640], [0.29, 215, 770], [0.5, 255, 880], [0.71, 205, 750], [0.9, 175, 630]]
  ).map(([fx, w, h], k) => {
    const tw = w * U, th = h * U;
    const c = canvas(tw, th), g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, tw, 0);
    gr.addColorStop(0, '#121318'); gr.addColorStop(0.45, '#23262d'); gr.addColorStop(0.55, '#1b1d23'); gr.addColorStop(1, '#0e0f12');
    g.fillStyle = gr; g.fillRect(0, 0, tw, th);
    const cols = Math.floor(tw / (22 * U)), rows = Math.floor((th - 90 * U) / (30 * U));
    const cw = tw / cols;
    for (let r = 0; r < rows; r++) for (let cc = 0; cc < cols; cc++) {
      const id = k * 997 + r * 31 + cc;
      const lit = rnd(id, 1);
      g.fillStyle = lit > 0.55 ? `rgba(190,208,230,${0.25 + 0.5 * rnd(id, 2)})` : 'rgba(60,66,78,0.35)';
      g.fillRect(cc * cw + cw * 0.25, 80 * U + r * 30 * U, cw * 0.5, 17 * U);
    }
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, 0, tw, 60 * U);
    g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(tw * 0.46, 0, 2 * U, th);
    return { x: fx * W, w: tw, h: th, img: c, k, logo: ['bars', 'euro', 'tri', 'euro', 'bars'][k % 5] };
  });

  const PAPERS = Array.from({ length: PORT ? 30 : 42 }, (_, k) => {
    const h = FRONT[Math.floor(rnd(k, 1) * FRONT.length)];
    const tw = TOWERS[Math.floor(rnd(k, 2) * TOWERS.length)];
    const big = k % 10 === 3;
    return {
      k, h, tw, big,
      sx: h.x + h.w * (0.2 + 0.6 * rnd(k, 3)), sy: GY - h.h * (0.3 + 0.6 * rnd(k, 4)),
      ex: tw.x + (rnd(k, 5) - 0.5) * tw.w * 0.6, eyOff: (90 + 120 * rnd(k, 6)) * U,
      cx: (rnd(k, 7) - 0.5) * 420 * U, cyUp: (200 + 260 * rnd(k, 8)) * U,
      t0: E.papers + rnd(k, 9) * (E.hope - E.papers - 2.1), dur: 1.3 + 0.9 * rnd(k, 10),
      r0: E.restore + 0.1 + rnd(k, 11) * 2.6, rdur: 1.1 + 0.6 * rnd(k, 12),
      size: (big ? 64 : 16 + 12 * rnd(k, 13)) * U, spin: (rnd(k, 14) - 0.5) * 9, ph: rnd(k, 15) * 6,
    };
  });

  const CRACKS = Array.from({ length: 11 }, (_, k) => {
    const a = k / 11 * Math.PI * 2 + rnd(k, 1) * 0.4;
    const pts = [[0, 0]];
    let x = 0, y = 0, dir = a;
    for (let s = 1; s <= 12; s++) {
      dir += (rnd(k * 31 + s, 2) - 0.5) * 0.9;
      const st = (55 + 40 * rnd(k * 31 + s, 3)) * U;
      x += Math.cos(dir) * st; y += Math.sin(dir) * st;
      pts.push([x, y]);
    }
    return pts;
  });

  function towerTop(T, t) {
    let up = ease.inOut(prog(t, E.rise + T.k * 0.12, E.attack - 0.02));
    let sink = 0;
    if (t >= E.restore - 0.5) { up = 1; sink = ease.in(prog(t, E.restore + 0.15 + T.k * 0.18, E.restore + 2.4 + T.k * 0.18)); }
    const off = (1 - up + sink) * (T.h + 60 * U);
    return { y: GY - T.h + off, up, sink, off };
  }

  function drawTowers(t, mode) {
    const lit = mode === 'attack' ? pulse(t, E.attack, 0.6) : 0;
    ctx.save();
    ctx.beginPath(); ctx.rect(-W, -H, 3 * W, GY + H - 2 * U); ctx.clip();
    for (const T of TOWERS) {
      const tp = towerTop(T, t);
      if (tp.off >= T.h + 50 * U) continue;
      const x0 = T.x - T.w / 2;
      const shakeX = mode === 'restore' ? Math.sin(t * 50 + T.k) * 3 * U * tp.sink : 0;
      ctx.globalAlpha = 1;
      ctx.drawImage(T.img, x0 + shakeX, tp.y);
      // Antenne und Warnlicht
      ctx.fillStyle = '#0d0e11';
      ctx.fillRect(T.x - 2 * U + shakeX, tp.y - 70 * U, 4 * U, 70 * U);
      const blink = (Math.sin(t * 5.2 + T.k * 1.7) > 0.2) ? 1 : 0.15;
      additive(() => { glow(S_RED, T.x + shakeX, tp.y - 72 * U, 26 * U, 0.9 * blink); glow(S_WHITE, T.x + shakeX, tp.y - 72 * U, 6 * U, 0.8 * blink); });
      // Firmenzeichen
      const ly = tp.y + 120 * U, lx = T.x + shakeX;
      const la = (mode === 'attack' ? 0.55 + 0.45 * prog(t, E.attack - 0.2, E.attack + 0.2) : 1 - tp.sink) * (0.85 + 0.15 * Math.sin(t * 9 + T.k));
      additive(() => {
        glow(S_COLD, lx, ly, 110 * U, 0.25 * la + 0.5 * lit);
        ctx.globalAlpha = 0.75 * la; ctx.strokeStyle = 'rgba(215,228,245,1)'; ctx.fillStyle = 'rgba(215,228,245,1)'; ctx.lineWidth = 6 * U;
        const s = Math.min(T.w * 0.28, 48 * U);
        if (T.logo === 'euro') {
          ctx.beginPath(); ctx.arc(lx + s * 0.15, ly, s * 0.8, Math.PI * 0.28, Math.PI * 1.72); ctx.stroke();
          ctx.fillRect(lx - s * 0.95, ly - s * 0.28, s * 1.1, 5 * U); ctx.fillRect(lx - s * 0.95, ly + s * 0.12, s * 1.1, 5 * U);
        } else if (T.logo === 'bars') {
          for (let j = 0; j < 3; j++) ctx.fillRect(lx - s * (0.9 - j * 0.15), ly - s * 0.6 + j * s * 0.5, s * (1.8 - j * 0.3), s * 0.28);
        } else {
          ctx.beginPath(); ctx.moveTo(lx, ly - s * 0.85); ctx.lineTo(lx + s * 0.9, ly + s * 0.65); ctx.lineTo(lx - s * 0.9, ly + s * 0.65); ctx.closePath(); ctx.stroke();
        }
      });
      if (lit > 0.01) additive(() => { ctx.globalAlpha = lit * 0.35; ctx.fillStyle = 'rgba(200,215,240,1)'; ctx.fillRect(x0, tp.y, T.w, T.h); });
      // Risse beim Einsinken
      if (tp.sink > 0) {
        ctx.globalAlpha = 0.8 * clamp(tp.sink * 3); ctx.strokeStyle = '#050506'; ctx.lineWidth = 4 * U;
        ctx.beginPath();
        let cx = x0 + T.w * 0.3, cy = tp.y + 40 * U; ctx.moveTo(cx, cy);
        for (let s = 1; s < 10; s++) { cx = x0 + T.w * (0.3 + 0.4 * rnd(T.k * 50 + s, 1)); cy += 70 * U; ctx.lineTo(cx, cy); }
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function searchlights(t, a) {
    if (a <= 0.01) return;
    additive(() => {
      for (const T of TOWERS) {
        if (T.k % 2) continue;
        const tp = towerTop(T, t);
        const ang = -Math.PI / 2 + 0.6 * Math.sin(t * 0.8 + T.k * 1.9);
        const L = 1600 * U, sp = 0.07;
        const x = T.x, y = tp.y - 10 * U;
        const gr = ctx.createLinearGradient(x, y, x + Math.cos(ang) * L, y + Math.sin(ang) * L);
        gr.addColorStop(0, 'rgba(200,215,235,0.28)'); gr.addColorStop(1, 'rgba(200,215,235,0)');
        ctx.globalAlpha = a; ctx.fillStyle = gr;
        ctx.beginPath(); ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(ang - sp) * L, y + Math.sin(ang - sp) * L);
        ctx.lineTo(x + Math.cos(ang + sp) * L, y + Math.sin(ang + sp) * L);
        ctx.closePath(); ctx.fill();
      }
    });
  }

  function houseShape(h, y0) {
    ctx.beginPath();
    ctx.moveTo(h.x, y0); ctx.lineTo(h.x, y0 - h.h);
    if (h.gable) { ctx.lineTo(h.x + h.w / 2, y0 - h.h - h.rh); }
    ctx.lineTo(h.x + h.w, y0 - h.h); ctx.lineTo(h.x + h.w, y0); ctx.closePath();
  }

  function drawHouses(row, t, o) {
    // o: { color, lightOf(win) -> 0..1, warm rgb }
    for (const h of row) {
      ctx.globalAlpha = 1; ctx.fillStyle = o.color;
      houseShape(h, h.base); ctx.fill();
      if (h.chimney) {
        const cx = h.x + h.w * h.chx;
        const top = h.gable ? h.base - h.h - h.rh * (1 - Math.abs(cx - (h.x + h.w / 2)) / (h.w / 2)) : h.base - h.h;
        ctx.fillRect(cx - 9 * U, top - 26 * U, 18 * U, 40 * U);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(h.door.x, h.base - h.door.h, h.door.w, h.door.h);
      for (const wv of h.wins) {
        const l = o.lightOf(wv);
        ctx.globalAlpha = 1;
        ctx.fillStyle = l > 0.02 ? rgba(mix([24, 20, 20], o.warm, l)) : 'rgba(22,20,22,1)';
        ctx.fillRect(wv.x, wv.y, wv.w, wv.h);
        if (l > 0.05 && o.glowWin) additive(() => glow(S_GOLD, wv.x + wv.w / 2, wv.y + wv.h / 2, 26 * U, 0.16 * l));
      }
    }
  }

  function plaza(t, o) {
    const top = GY, bot = H + 40 * U;
    ctx.globalAlpha = 1; ctx.fillStyle = '#0a090a'; ctx.fillRect(-W, top, 3 * W, bot - top + H);
    const vpX = CX, vpY = GY - 520 * U;
    const rows = 7, cols = 26;
    const yAt = j => top + (bot - top) * Math.pow(j / rows, 1.6);
    const xAt = (c, y) => vpX + ((c / cols) * 3.2 - 1.6) * W * ((y - vpY) / (bot - vpY));
    for (let j = 0; j < rows; j++) {
      for (let c = 0; c <= cols; c++) {
        const lit = o.tileLit(j, c);
        if (lit <= 0.01) continue;
        const y0 = yAt(j), y1 = yAt(j + 1);
        ctx.globalAlpha = lit * 0.22 * (0.6 + 0.4 * rnd(j * 40 + c, 1));
        ctx.fillStyle = rgba(o.tileColor);
        ctx.beginPath(); ctx.moveTo(xAt(c, y0), y0); ctx.lineTo(xAt(c + 1, y0), y0); ctx.lineTo(xAt(c + 1, y1), y1); ctx.lineTo(xAt(c, y1), y1); ctx.closePath(); ctx.fill();
      }
    }
    ctx.globalAlpha = 0.55; ctx.strokeStyle = 'rgba(60,58,62,0.6)'; ctx.lineWidth = 1 * U;
    ctx.beginPath();
    for (let j = 1; j <= rows; j++) { const y = yAt(j); ctx.moveTo(-W, y); ctx.lineTo(2 * W, y); }
    for (let c = 0; c <= cols; c++) { ctx.moveTo(xAt(c, top), top); ctx.lineTo(xAt(c, bot), bot); }
    ctx.stroke();
    ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(-W, GY - 1 * U, 3 * W, 2 * U);
  }

  function fountain(t, a) {
    const { x, y } = FOUNT;
    ctx.globalAlpha = 1; ctx.fillStyle = '#151317';
    ctx.beginPath(); ctx.ellipse(x, y, 70 * U, 16 * U, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(120,115,125,0.5)'; ctx.lineWidth = 2 * U; ctx.stroke();
    ctx.fillStyle = '#121014'; ctx.fillRect(x - 6 * U, y - 46 * U, 12 * U, 46 * U);
    if (a <= 0.01) return;
    additive(() => {
      for (let k = 0; k < 46; k++) {
        const ph = (t * 0.85 + k / 46) % 1;
        const side = k % 2 ? 1 : -1;
        const px = x + side * ph * (52 + 10 * rnd(k, 1)) * U;
        const py = y - 46 * U - (ph * (1 - ph)) * 4 * (60 + 20 * rnd(k, 2)) * U + ph * 40 * U;
        glow(GL[0], px, py, 6 * U, a * 0.9);
      }
      glow(GL[0], x, y, 80 * U, 0.25 * a);
    });
  }

  function festoon(t, l) {
    const { x1, y1, x2, y2 } = FEST;
    const sag = 42 * U, N = 16;
    const at = u => [lerp(x1, x2, u), lerp(y1, y2, u) + sag * 4 * u * (1 - u)];
    ctx.globalAlpha = 0.9; ctx.strokeStyle = '#1d1a1e'; ctx.lineWidth = 1.6 * U;
    ctx.beginPath();
    for (let s = 0; s <= 24; s++) { const [x, y] = at(s / 24); s ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke();
    for (let k = 1; k < N; k++) {   // Fassungen
      const [x, y] = at(k / N);
      ctx.fillStyle = '#1d1a1e'; ctx.fillRect(x - 2 * U, y, 4 * U, 5 * U);
    }
    additive(() => {
      for (let k = 1; k < N; k++) {
        const on = l(k);
        if (on <= 0.01) continue;
        const [x, y0] = at(k / N), y = y0 + 9 * U;
        const tw = 0.85 + 0.15 * Math.sin(t * 5 + k * 1.7);
        glow(k % 3 === 1 ? S_RED : GL[3], x, y, 17 * U, 0.75 * on * tw);
        glow(S_WHITE, x, y, 4.5 * U, on);
      }
    });
  }

  function drawPaper(x, y, s, rot, flip, a, warm, big) {
    if (a <= 0.01) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, flip);
    ctx.globalAlpha = a;
    ctx.fillStyle = warm ? '#fff1dc' : '#dfdcd8';
    ctx.fillRect(-s * 0.38, -s * 0.5, s * 0.76, s);
    ctx.fillStyle = 'rgba(40,38,42,0.55)';
    for (let j = 0; j < 4; j++) ctx.fillRect(-s * 0.27, -s * 0.18 + j * s * 0.15, s * 0.54 * (j === 3 ? 0.55 : 1), s * 0.04);
    if (big) {
      ctx.font = `800 ${s * 0.13}px Manrope`; ctx.letterSpacing = (s * 0.012) + 'px'; ctx.textAlign = 'center';
      ctx.fillStyle = '#2a2628'; ctx.fillText('AUFTRAG', 0, -s * 0.3);
      ctx.strokeStyle = warm ? RED : 'rgba(120,120,128,1)'; ctx.lineWidth = s * 0.02;
      ctx.beginPath(); ctx.arc(s * 0.18, s * 0.3, s * 0.1, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  function papers(t, mode) {
    for (const p of PAPERS) {
      let u, warm;
      if (mode === 'attack') { u = prog(t, p.t0, p.t0 + p.dur); if (u <= 0 || u >= 1) continue; u = ease.in(u); warm = false; }
      else { u = prog(t, p.r0, p.r0 + p.rdur); if (u <= 0 || u >= 1) continue; u = 1 - ease.out(u); warm = true; }
      const tp = towerTop(p.tw, mode === 'attack' ? Math.max(t, E.attack) : E.restore);
      const ex = p.ex, ey = tp.y + p.eyOff;
      const cx = (p.sx + ex) / 2 + p.cx, cy = Math.min(p.sy, ey) - p.cyUp;
      const bx = (1 - u) * (1 - u) * p.sx + 2 * (1 - u) * u * cx + u * u * ex;
      const by = (1 - u) * (1 - u) * p.sy + 2 * (1 - u) * u * cy + u * u * ey;
      let s = p.size * lerp(1, 0.35, u);
      let x = bx, y = by;
      if (p.big) { // nah an der Kamera vorbei
        x = lerp(p.sx, ex, u) + Math.sin(u * 3 + p.ph) * 120 * U; y = lerp(H * 0.95, ey, u) - Math.sin(u * Math.PI) * 200 * U; s = p.size * lerp(1.3, 0.3, u);
      }
      const tt = mode === 'attack' ? t - p.t0 : t - p.r0;
      const rot = p.ph + p.spin * tt;
      const flip = 0.3 + 0.7 * Math.abs(Math.cos(tt * 7 + p.ph));
      const a = Math.min(prog(u, 0, 0.08), 1 - prog(u, 0.82, 1));
      if (warm) additive(() => glow(S_GOLD, x, y, s * 1.4, 0.35 * a));
      drawPaper(x, y, s, rot, flip, a * (mode === 'attack' ? 0.92 : 1), warm, p.big);
    }
  }

  function pin(x, y, s, a) {
    if (a <= 0.01 || s <= 0.01) return;
    additive(() => glow(S_RED, x, y, 70 * U * s, 0.5 * a));
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a;
    ctx.fillStyle = RED;
    const r = 20 * U;
    ctx.beginPath();
    ctx.moveTo(0, r * 1.9);
    ctx.bezierCurveTo(-r * 0.4, r * 1.2, -r, r * 0.6, -r, 0);
    ctx.arc(0, 0, r, Math.PI, 0);
    ctx.bezierCurveTo(r, r * 0.6, r * 0.4, r * 1.2, 0, r * 1.9);
    ctx.fill();
    ctx.fillStyle = TX; ctx.beginPath(); ctx.arc(0, 0, r * 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function particlesAsh(t, a, rgb = [150, 150, 158], n = 70, up = false) {
    if (a <= 0.01) return;
    ctx.fillStyle = rgba(rgb);
    for (let k = 0; k < n; k++) {
      const sp = (20 + 30 * rnd(k, 1)) * U;
      const x = ((rnd(k, 2) * W + t * sp * 1.6 + Math.sin(t * 0.7 + k) * 30 * U) % (W + 40 * U)) - 20 * U;
      let y = (rnd(k, 3) * H + (up ? -1 : 1) * t * sp) % (H + 40 * U);
      if (y < 0) y += H + 40 * U;
      y -= 20 * U;
      ctx.globalAlpha = a * (0.25 + 0.45 * rnd(k, 4));
      const s = (1.5 + 2.5 * rnd(k, 5)) * U;
      ctx.fillRect(x, y, s, s);
    }
  }

  function townScene(t, mode) {
    const att = mode === 'attack';
    // Himmel
    const cool = att ? prog(t, E.turn, E.attack) : 0;
    let top, midC, hor;
    if (att) {
      top = mix([22, 13, 20], [8, 9, 12], cool); midC = mix([62, 27, 28], [20, 22, 27], cool); hor = mix([150, 66, 40], [44, 47, 55], cool);
    } else {
      top = [20, 11, 13]; midC = [74, 26, 23]; hor = [196, 72, 47];
    }
    const sky = ctx.createLinearGradient(0, 0, 0, GY);
    sky.addColorStop(0, rgba(top)); sky.addColorStop(0.55, rgba(midC)); sky.addColorStop(1, rgba(hor));
    ctx.globalAlpha = 1; ctx.fillStyle = sky; ctx.fillRect(-W, -H, 3 * W, GY + H);
    // Sterne
    ctx.fillStyle = '#fff';
    for (let k = 0; k < 70; k++) {
      const a = (att ? 1 - cool : 0.5) * (0.25 + 0.5 * (0.5 + 0.5 * Math.sin(t * (1 + rnd(k, 3) * 2) + k)));
      ctx.globalAlpha = a * 0.7;
      const s = (1 + 1.5 * rnd(k, 4)) * U;
      ctx.fillRect(rnd(k, 1) * W, rnd(k, 2) * GY * 0.6, s, s);
    }
    additive(() => {
      if (att) {
        glow(S_WARM, CX, GY, 900 * U, 0.35 * (1 - cool));
        glow(S_COLD, CX, GY - 100 * U, 1100 * U, 0.12 * cool + 0.25 * pulse(t, E.attack, 0.5));
      } else {
        glow(S_RED, CX, SKY_Y, 900 * U, 0.55);
        glow(S_WARM, CX, GY, 1000 * U, 0.5);
      }
    });
    // Kreis der vier am Himmel (hinter den Türmen)
    if (att) drawRing(t);
    // Hochhäuser der Konzerne
    if (att ? t > E.rise - 0.1 : t < E.restore + 3.2) drawTowers(t, mode);
    searchlights(t, att ? prog(t, E.attack - 0.1, E.attack + 0.4) : 1 - prog(t, E.restore, E.restore + 1.2));
    // Renovio als Sonne vor den versinkenden Türmen
    if (!att) {
      const rp = prog(t, E.restore - 0.4, E.restore + 0.6);
      medallion(CX, lerp(LOGO_Y, SKY_Y, ease.inOut(rp)), lerp(LOGO_R, 70 * U, ease.inOut(rp)), { glow: 1.1, rays: 0.5, rot: t * 0.06, rayScale: 5.5 });
    }
    // Rauch
    const smoke = att ? prog(t, E.rise, E.attack + 1) : 1 - prog(t, E.restore, E.restore + 3);
    if (smoke > 0.01) {
      for (let k = 0; k < 14; k++) {
        const x = (k / 13) * W + Math.sin(t * 0.3 + k) * 40 * U;
        glow(S_BLACK, x, GY - 60 * U, (220 + 120 * rnd(k, 1)) * U, 0.55 * smoke);
      }
    }
    if (!att) { // Staubwolken der versinkenden Türme
      for (const T of TOWERS) {
        const tp = towerTop(T, t);
        const d = Math.sin(Math.PI * clamp(tp.sink * 1.2));
        if (d <= 0.01) continue;
        for (let j = 0; j < 4; j++) glow(S_DUST, T.x + (j - 1.5) * 60 * U, GY - 40 * U, (150 + 40 * j) * U, 0.5 * d);
      }
    }
    // Hintere Häuserreihe
    const warmL = att ? 1 - cool : 1;
    drawHouses(BACK, t, {
      color: rgba(mix(att ? mix([30, 20, 24], [22, 23, 28], cool) : [36, 20, 22], [0, 0, 0], 0.0)),
      warm: [215, 160, 90], glowWin: false,
      lightOf: w => {
        if (!w.lit) return 0;
        if (att) return 0.35 * w.b * prog(t, w.on, w.on + 0.3) * (1 - prog(t, w.off, w.off + 0.25)) * warmL;
        return 0.4 * w.b * prog(t, w.back, w.back + 0.3);
      },
    });
    // Bäume
    for (const tr of TREES) {
      ctx.globalAlpha = 1; ctx.fillStyle = '#0b0a0b';
      ctx.fillRect(tr.x - 4 * U, GY - tr.h, 8 * U, tr.h);
      ctx.beginPath(); ctx.arc(tr.x, GY - tr.h - tr.r * 0.6, tr.r, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(tr.x - tr.r * 0.6, GY - tr.h - tr.r * 0.1, tr.r * 0.7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(tr.x + tr.r * 0.6, GY - tr.h - tr.r * 0.15, tr.r * 0.72, 0, Math.PI * 2); ctx.fill();
    }
    // Vordere Häuserreihe
    drawHouses(FRONT, t, {
      color: '#0d0b0c', warm: [255, 196, 112], glowWin: true,
      lightOf: w => {
        if (!w.lit) return 0;
        if (att) return w.b * prog(t, w.on, w.on + 0.25) * (1 - prog(t, w.off, w.off + 0.2));
        return w.b * prog(t, w.back, w.back + 0.25);
      },
    });
    // Maler: Fassade wird gestrichen
    const ph = PAINT_H;
    const paintP = att ? ease.inOut(prog(t, E.ring + 1.6, E.ring + 3.8)) : ease.inOut(prog(t, E.restore + 1.0, E.restore + 3.0));
    const paintA = att ? 1 - cool * 0.85 : 1;
    if (paintP > 0) {
      ctx.save(); houseShape(ph, GY); ctx.clip();
      ctx.globalAlpha = 0.38 * paintA; ctx.fillStyle = rgba(EL[2].rgb);
      ctx.fillRect(ph.x, GY - ph.h - ph.rh, ph.w * paintP, ph.h + ph.rh);
      ctx.restore();
      if (paintP < 1) additive(() => glow(GL[2], ph.x + ph.w * paintP, GY - ph.h * 0.5, 60 * U, 0.8 * paintA));
    }
    // Elektriker: Lichterkette
    festoon(t, k => att ? prog(t, E.ring + 2.2 + k * 0.08, E.ring + 2.4 + k * 0.08) * (1 - prog(t, E.papers + 0.5 + k * 0.05, E.papers + 0.7 + k * 0.05))
      : prog(t, E.restore + 1.4 + k * 0.08, E.restore + 1.6 + k * 0.08));
    // Fliesenleger: Platz, Sanitär: Brunnen
    plaza(t, {
      tileColor: att ? mix(EL[1].rgb, [110, 110, 116], cool) : EL[1].rgb,
      tileLit: (j, c) => att ? prog(t, E.ring + 1.2 + (c * 0.035 + j * 0.08), E.ring + 1.5 + (c * 0.035 + j * 0.08)) * (1 - 0.8 * cool)
        : prog(t, E.restore + 0.8 + (c * 0.03 + j * 0.06), E.restore + 1.1 + (c * 0.03 + j * 0.06)),
    });
    fountain(t, att ? prog(t, E.ring + 0.8, E.ring + 1.6) * (1 - prog(t, E.attack - 0.5, E.attack + 0.5)) : prog(t, E.restore + 0.6, E.restore + 1.4));
    // Papiere / Aufträge
    if (att) papers(t, 'attack'); else papers(t, 'restore');
    // Pins
    if (!att) for (const p of PINS) {
      const s = ease.outBack(prog(t, p.t, p.t + 0.35));
      pin(p.x, p.y + Math.sin(t * 2 + p.x) * 3 * U, s, prog(t, p.t, p.t + 0.1));
    }
    // Verdunkelung durch die Konzerne
    if (att) {
      const shade = 0.4 * prog(t, E.attack - 0.4, E.attack + 1.2);
      ctx.globalAlpha = shade; ctx.fillStyle = '#05060a'; ctx.fillRect(-W, -H, 3 * W, 3 * H);
      particlesAsh(t, prog(t, E.attack, E.attack + 1), [160, 160, 170], 80);
    } else {
      particlesAsh(t, 0.6, [255, 170, 120], 40, true);
    }
  }

  // ------------------------------------------------------------ Hoffnung, Verschwinden, Dunkelheit, Rückkehr
  const LOGO_Y = PORT ? CY - 250 * U : CY - 150 * U;
  const LOGO_R = 105 * U;
  const WM_Y = PORT ? CY + 60 * U : CY + 130 * U;
  const WM_SIZE = PORT ? 170 * U : 190 * U;
  const MR = 150 * U;
  const HOPE_WM_Y = MY + MR + 150 * U;

  function hopeStatic(t, g) {
    // Medaillon + Texte, wie sie vor dem Verschwinden stehen
    const f = prog(t, E.formed - 0.05, E.formed + 0.35);
    const flick = t > E.vanish - 2.2 ? 1 - 0.35 * prog(t, E.vanish - 2.2, E.vanish) * (0.5 + 0.5 * Math.sin(t * 37) * Math.sin(t * 23)) : 1;
    medallion(CX, MY, MR, { alpha: f * flick, arcs: f, glow: g * flick, rays: 0.65 * g * flick, rot: t * 0.08 });
    const wa = prog(t, E.formed + 0.35, E.formed + 1.0) * flick;
    wordmark(CX, HOPE_WM_Y, 110 * U, wa, { glow: 0.6 * g });
    const ha = prog(t, E.glow - 0.2, E.glow + 0.6) * flick;
    text('DIE LETZTE HOFFNUNG', CX, MY - MR - 70 * U, { family: 'Cinzel', weight: 700, size: 30 * U, spacing: 0.38, alpha: ha, color: '#e9d8c8', blur: (1 - prog(t, E.glow - 0.2, E.glow + 0.4)) * 8 * U });
  }

  let DIS = null; // Partikel für das Verschwinden
  function prepareDissolve() {
    const c = canvas(W, H), g = c.getContext('2d');
    const prev = ctx; ctx = g;
    hopeStatic(E.vanish - 0.6, 1.0);
    ctx = prev;
    const img = g.getImageData(0, 0, W, H).data;
    const pts = [];
    let minX = W, maxX = 0, tries = 0;
    const N = PORT ? 1500 : 1800;
    while (pts.length < N && tries < 400000) {
      tries++;
      const x = Math.floor(rnd(tries, 1) * W), y = Math.floor(rnd(tries, 2) * H);
      const i = (y * W + x) * 4;
      if (img[i + 3] > 150 && (img[i] + img[i + 1] + img[i + 2]) > 120) {
        pts.push({ x, y, c: `rgb(${img[i]},${img[i + 1]},${img[i + 2]})`, k: pts.length });
        minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      }
    }
    DIS = { pts, minX, maxX };
  }

  function hopeScene(t) {
    ctx.globalAlpha = 1; ctx.fillStyle = '#070606'; ctx.fillRect(-W, -H, 3 * W, 3 * H);
    const warm = prog(t, E.hope, E.converge + 0.8) * (1 - prog(t, E.vanish, E.vanish + 1.4));
    const g = 0.55 + 0.9 * ease.out(prog(t, E.glow - 0.6, E.glow + 0.3)) - 0.45 * prog(t, E.vanish - 2.4, E.vanish);
    additive(() => {
      glow(S_RED, CX, MY, 1000 * U, 0.2 * warm * g);
      glow(S_WARM, CX, MY, 520 * U, 0.1 * warm * g);
    });
    particlesAsh(t, 0.5 * warm, [255, 190, 150], 50, true);
    // Phase A: die vier kehren zurück und wirbeln zusammen
    if (t < E.formed + 0.1) {
      const ain = prog(t, E.hope, E.hope + 0.45);
      for (let i = 0; i < 4; i++) {
        const lit = ease.out(prog(t, E.converge - 0.3 + i * 0.12, E.converge + 0.15 + i * 0.12));
        const pos = tt => {
          const m = ease.inOut(prog(tt, E.converge + 0.25, E.formed));
          const ang = SLOT[i] + m * Math.PI * 2;
          const rad = lerp(RR, MR, m);
          return [CX + Math.cos(ang) * rad, MY + Math.sin(ang) * rad, m];
        };
        const [x, y, m] = pos(t);
        additive(() => {
          for (let k = 1; k <= 12; k++) {
            const [px, py, pm] = pos(t - k * 0.03);
            if (pm <= 0.001) break;
            glow(GL[i], px, py, (26 - k) * U, 0.5 * lit * (1 - k / 13));
          }
        });
        const fadeOut = 1 - prog(t, E.formed - 0.12, E.formed + 0.05);
        drawEmblem(i, x, y, lerp(60 * U, 20 * U, m), { gray: 1 - lit, glow: 0.4 + lit, alpha: ain * fadeOut });
      }
    }
    // Phase B: das Medaillon
    if (t >= E.formed - 0.05) {
      additive(() => { glow(S_WHITE, CX, MY, 600 * U, 0.8 * pulse(t, E.formed, 0.25)); glow(S_WHITE, CX, MY, 900 * U, 0.35 * pulse(t, E.glow, 0.5)); });
      if (t < E.vanish) hopeStatic(t, g);
      else dissolve(t, g);
    }
  }

  function dissolve(t, g) {
    const span = 1.3;
    const sweep = ease.in(prog(t, E.vanish, E.vanish + span));
    const xs = lerp(DIS.minX - 30 * U, DIS.maxX + 30 * U, sweep);
    if (sweep < 1) {
      ctx.save();
      ctx.beginPath(); ctx.rect(xs, -H, 3 * W, 3 * H); ctx.clip();
      hopeStatic(t, g * (1 - sweep));
      ctx.restore();
    }
    additive(() => {
      for (const p of DIS.pts) {
        const tr = E.vanish + span * Math.pow(clamp((p.x - DIS.minX + 30 * U) / (DIS.maxX - DIS.minX + 60 * U)), 1 / 3);
        const a = t - tr;
        if (a < 0 || a > 2.0) continue;
        const vx = (70 + 160 * rnd(p.k, 1)) * U, vy = -(60 + 150 * rnd(p.k, 2)) * U;
        const x = p.x + vx * a + 60 * U * a * a, y = p.y + vy * a - 45 * U * a * a + Math.sin(a * 4 + p.k) * 8 * U;
        const al = clamp(1 - a / 1.85) * (0.6 + 0.4 * rnd(p.k, 3));
        ctx.globalAlpha = al; ctx.fillStyle = p.c;
        const s = (1.6 + 2.4 * rnd(p.k, 4)) * U;
        ctx.fillRect(x, y, s, s);
        if (p.k % 6 === 0) glow(S_WARM, x, y, 9 * U, al * 0.6);
      }
    });
  }

  function darkScene(t) {
    // Asche, "Jahre vergingen …", Glut, Herzschlag, Risse, Titel
    particlesAsh(t, 0.35 * (1 - prog(t, E.riser + 1.5, E.impact)), [170, 165, 160], 50);
    const ya = prog(t, E.dark + 0.75, E.dark + 1.55) * (1 - prog(t, E.heart2 - 0.1, E.heart2 + 0.55));
    text('JAHRE VERGINGEN …', CX, CY + 20 * U, { family: 'Cinzel', weight: 500, size: 34 * U, spacing: 0.32, alpha: ya * 0.85, color: '#b3aaa2', blur: (1 - prog(t, E.dark + 0.75, E.dark + 1.35)) * 6 * U });
    const beats = [E.heart1, E.heart2, E.heart2 + 0.88, E.heart2 + 1.66, E.heart2 + 2.3, E.heart2 + 2.82];
    let pl = 0;
    for (const b of beats) pl += pulse(t, b, 0.22);
    const grow = ease.in(prog(t, E.riser, E.impact - 0.18));
    const emberA = prog(t, E.heart1 - 0.6, E.heart1) * (t < E.impact - 0.18 ? 1 : 0);
    additive(() => {
      glow(S_RED, CX, MY, (14 + 40 * pl + 380 * grow) * U, (0.5 + 0.5 * pl + 0.5 * grow) * emberA);
      glow(S_WHITE, CX, MY, (5 + 10 * pl + 140 * grow) * U, (0.45 + 0.4 * pl) * emberA);
      // Risse aus Licht
      const cl = ease.in(prog(t, E.riser + 0.5, E.impact - 0.18));
      if (cl > 0 && t < E.impact - 0.18) {
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (const pts of CRACKS) {
          const n = Math.max(1, Math.floor(cl * (pts.length - 1)));
          ctx.beginPath(); ctx.moveTo(CX, MY);
          for (let s = 1; s <= n; s++) ctx.lineTo(CX + pts[s][0], MY + pts[s][1]);
          ctx.globalAlpha = 0.25; ctx.strokeStyle = RED; ctx.lineWidth = 16 * U; ctx.stroke();
          ctx.globalAlpha = 0.9; ctx.strokeStyle = 'rgba(255,190,150,1)'; ctx.lineWidth = 2.5 * U; ctx.stroke();
        }
      }
      // die vier Farben kehren als Lichter zurück
      for (let i = 0; i < 4; i++) {
        const a = prog(t, E.riser + 0.7 + i * 0.3, E.riser + 1.1 + i * 0.3) * (t < E.impact - 0.18 ? 1 : 0);
        const x = CX + Math.cos(SLOT[i]) * RR * 0.9, y = MY + Math.sin(SLOT[i]) * RR * 0.9;
        glow(GL[i], x, y, (60 + 30 * Math.sin(t * 9 + i)) * U, 0.6 * a);
        glow(S_WHITE, x, y, 8 * U, 0.8 * a);
      }
    });
    // Titel
    const TY = PORT ? CY + 330 * U : CY + 300 * U;
    // Hochformat: kleiner, damit „… IST ER ZURÜCK.“ nicht unter die Buttons am rechten Rand (TikTok/Reels) läuft
    const ts = PORT ? 60 * U : 70 * U;
    const a10 = prog(t, V.v10.on - 0.05, V.v10.on + 0.3) * (1 - prog(t, V.v11.on - 0.25, V.v11.on - 0.05));
    if (a10 > 0) text('ABER JETZT …', CX, TY, { family: 'Cinzel', weight: 700, size: ts, spacing: 0.12, alpha: a10, blur: (1 - prog(t, V.v10.on - 0.05, V.v10.on + 0.3)) * 12 * U, shadow: 'rgba(239,74,67,0.6)', shadowBlur: 30 * U });
    const a11 = prog(t, V.v11.on - 0.05, V.v11.on + 0.25) * (t < E.impact - 0.18 ? 1 : 0);
    if (a11 > 0) text('… IST ER ZURÜCK.', CX, TY, { family: 'Cinzel', weight: 700, size: ts, spacing: 0.12, alpha: a11, blur: (1 - prog(t, V.v11.on - 0.05, V.v11.on + 0.25)) * 12 * U, scale: 1 + 0.06 * prog(t, V.v11.on, E.impact), shadow: 'rgba(239,74,67,0.7)', shadowBlur: 34 * U });
  }

  const BURST = Array.from({ length: 180 }, (_, k) => ({
    a: rnd(k, 1) * Math.PI * 2, v: (300 + 1100 * rnd(k, 2)) * U, s: (2 + 5 * rnd(k, 3)) * U,
    c: k % 5 === 4 ? null : k % 5, d: rnd(k, 4) * 0.08,
  }));

  function returnScene(t) {
    const ti = t - E.impact;
    ctx.globalAlpha = 1; ctx.fillStyle = '#070505'; ctx.fillRect(-W, -H, 3 * W, 3 * H);
    const toSky = ease.inOut(prog(t, E.restore - 0.4, E.restore + 0.6));
    const ly = lerp(LOGO_Y, SKY_Y, toSky), lr = lerp(LOGO_R, 70 * U, toSky);
    additive(() => {
      glow(S_RED, CX, ly, 1100 * U, 0.45 + 0.4 * pulse(t, E.impact, 0.6));
      glow(S_WARM, CX, ly, 600 * U, 0.2);
      // Energiestrahlen aus den vier Ecken
      const bp = pulse(t, E.impact, 0.18);
      if (bp > 0.02) {
        const corners = [[0, 0], [W, 0], [W, H], [0, H]];
        for (let i = 0; i < 4; i++) {
          ctx.globalAlpha = bp; ctx.strokeStyle = rgba(EL[i].rgb); ctx.lineWidth = 18 * U;
          ctx.beginPath(); ctx.moveTo(corners[i][0], corners[i][1]); ctx.lineTo(CX, ly); ctx.stroke();
        }
      }
      // Schockwellen
      for (let k = 0; k < 3; k++) {
        const p = prog(ti - k * 0.09, 0, 1.1);
        if (p <= 0 || p >= 1) continue;
        ctx.globalAlpha = Math.pow(1 - p, 2) * 0.9; ctx.strokeStyle = k === 1 ? RED : (k === 0 ? '#fff4ea' : '#ffb27a');
        ctx.lineWidth = (14 * (1 - p) + 1) * U;
        ctx.beginPath(); ctx.arc(CX, ly, LOGO_R * 1.1 + p * 1500 * U, 0, Math.PI * 2); ctx.stroke();
      }
      // Funken
      for (const b of BURST) {
        const tt = ti - b.d;
        if (tt < 0 || tt > 2.0) continue;
        const d = b.v * (1 - Math.exp(-tt * 2.6)) / 2.6;
        const x = CX + Math.cos(b.a) * (LOGO_R + d), y = ly + Math.sin(b.a) * (LOGO_R + d) + 60 * U * tt * tt;
        const al = clamp(1 - tt / 1.9);
        glow(b.c === null ? S_RED : GL[b.c], x, y, b.s * 4, al);
        glow(S_WHITE, x, y, b.s, al * 0.8);
      }
    });
    particlesAsh(t, 0.6, [255, 160, 120], 50, true);
    const s = lerp(1.7, 1, ease.outBack(prog(ti, 0, 0.5)));
    medallion(CX, ly, lr * s, { alpha: prog(ti, 0, 0.06), glow: 1.2 + 0.8 * pulse(t, E.impact, 0.5), rays: 0.85 - 0.3 * prog(ti, 0, 2.5), rot: t * 0.1, rayScale: 5 });
    const wa = prog(ti, 0.12, 0.5) * (1 - prog(t, E.restore - 0.5, E.restore + 0.1));
    const wsz = WM_SIZE * lerp(0.86, 1, ease.out(prog(ti, 0.12, 0.7)));
    wordmark(CX, WM_Y, wsz, wa, { glow: 0.9, shadow: true });
  }

  // ------------------------------------------------------------ Abspann
  const END = PORT
    ? { med: CY - 470 * U, medR: 78 * U, wm: CY - 190 * U, wmS: 150 * U, sl1: CY - 70 * U, sl2: CY + 2 * U, slS: 50 * U, btn: CY + 130 * U, line: CY + 236 * U, row: CY + 380 * U, rowR: 40 * U }
    : { med: CY - 310 * U, medR: 66 * U, wm: CY - 50 * U, wmS: 150 * U, sl1: CY + 45 * U, sl2: null, slS: 46 * U, btn: CY + 145 * U, line: CY + 238 * U, row: CY + 345 * U, rowR: 30 * U };

  function endScene(t) {
    const te = t - E.endcard;
    const bg = ctx.createRadialGradient(CX, END.wm - 60 * U, 0, CX, END.wm - 60 * U, Math.hypot(W, H) * 0.62);
    bg.addColorStop(0, '#45201b'); bg.addColorStop(0.55, '#1c1311'); bg.addColorStop(1, '#0f1012');
    ctx.globalAlpha = 1; ctx.fillStyle = bg; ctx.fillRect(-W, -H, 3 * W, 3 * H);
    additive(() => { glow(S_RED, CX, END.wm - 40 * U, 900 * U, 0.22 + 0.25 * pulse(t, E.final, 0.6)); });
    particlesAsh(t, 0.5, [255, 150, 110], 45, true);
    // Medaillon
    const mA = prog(te, 0.05, 0.45);
    medallion(CX, END.med, END.medR * lerp(0.8, 1, ease.outBack(prog(te, 0.05, 0.5))), { alpha: mA, glow: 0.8 + 0.8 * pulse(t, E.final, 0.5), rays: 0.3 + 0.4 * pulse(t, E.final, 0.8), rot: t * 0.08, rayScale: 4 });
    // Wortmarke mit Lichtkante beim Schlussakkord
    const wA = prog(te, 0.2, 0.7);
    const wy = END.wm + (1 - ease.out(prog(te, 0.2, 0.9))) * 26 * U;
    const r = wordmark(CX, wy, END.wmS, wA, { glow: 0.5 + 0.6 * pulse(t, E.final, 0.5) });
    const sw = prog(t, E.final - 0.05, E.final + 0.9);
    if (r && sw > 0 && sw < 1) {
      ctx.save();
      ctx.font = `800 ${END.wmS}px Manrope`; ctx.letterSpacing = (-0.03 * END.wmS) + 'px'; ctx.textAlign = 'left';
      ctx.beginPath(); ctx.rect(r.x0, wy - END.wmS, r.w, END.wmS * 1.3);
      const sx = lerp(r.x0 - 200 * U, r.x0 + r.w + 200 * U, sw);
      const gr = ctx.createLinearGradient(sx - 90 * U, 0, sx + 90 * U, 0);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gr; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.7;
      ctx.fillText('Renovio', r.x0, wy);
      ctx.restore();
    }
    // Slogan (synchron zur Stimme)
    const p1 = V.v13.gaps[0][1], p2 = V.v13.gaps[1][1];
    const s1 = prog(t, p1 - 0.1, p1 + 0.3), s2 = prog(t, p2 - 0.1, p2 + 0.3);
    if (END.sl2 === null) {
      ctx.save();
      ctx.font = `700 ${END.slS}px Manrope`; ctx.letterSpacing = '0px';
      const a = 'Lokales Handwerk.', b = ' Direkter Kontakt.';
      const wa = ctx.measureText(a).width, wb = ctx.measureText(b).width;
      ctx.restore();
      const x0 = CX - (wa + wb) / 2;
      text(a, x0, END.sl1 + (1 - ease.out(s1)) * 14 * U, { size: END.slS, weight: 700, align: 'left', alpha: s1 });
      text(b, x0 + wa, END.sl1 + (1 - ease.out(s2)) * 14 * U, { size: END.slS, weight: 700, align: 'left', alpha: s2, color: '#f3a597' });
    } else {
      text('Lokales Handwerk.', CX, END.sl1 + (1 - ease.out(s1)) * 14 * U, { size: END.slS, weight: 700, alpha: s1 });
      text('Direkter Kontakt.', CX, END.sl2 + (1 - ease.out(s2)) * 14 * U, { size: END.slS, weight: 700, alpha: s2, color: '#f3a597' });
    }
    // Knopf renovio.net
    const bp = prog(t, V.v13.off - 0.1, V.v13.off + 0.35);
    if (bp > 0) {
      const bs = ease.outBack(bp);
      const label = 'renovio.net';
      const fs = (PORT ? 46 : 42) * U;
      const bw = measure(label, fs, 800) + 84 * U, bh = fs * 1.85;
      ctx.save(); ctx.translate(CX, END.btn); ctx.scale(bs, bs);
      additive(() => glow(S_RED, 0, 0, bw * 0.9, 0.35 * bp));
      ctx.globalAlpha = clamp(bp * 2); ctx.fillStyle = RED;
      ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 16 * U); ctx.fill();
      ctx.restore();
      ctx.save(); ctx.translate(CX, END.btn); ctx.scale(bs, bs);
      text(label, 0, fs * 0.36, { size: fs, weight: 800, color: '#fff', alpha: clamp(bp * 2) });
      ctx.restore();
    }
    const la = prog(t, E.final + 0.2, E.final + 0.9);
    const line = PORT ? ['Aufträge kostenlos einstellen.', 'Geprüfte Betriebe aus deiner Region.'] : ['Aufträge kostenlos einstellen – geprüfte Betriebe aus deiner Region.'];
    line.forEach((l, j) => text(l, CX, END.line + j * 36 * U, { size: (PORT ? 30 : 25) * U, weight: 600, color: '#c9c3be', alpha: la }));
    // Die vier Gewerke
    const gap = PORT ? 220 * U : 230 * U;
    for (let i = 0; i < 4; i++) {
      const a = prog(te, 0.5 + i * 0.12, 0.9 + i * 0.12);
      const x = CX + (i - 1.5) * gap;
      drawEmblem(i, x, END.row, END.rowR, { alpha: a, glow: 0.6 + 0.9 * pulse(t, E.final + i * 0.08, 0.5), draw: ease.out(a) });
      text(EL[i].trade, x, END.row + END.rowR + (PORT ? 44 : 36) * U, { size: (PORT ? 21 : 17) * U, weight: 700, spacing: 0.25, alpha: a * 0.9, color: rgba(mix(EL[i].rgb, [255, 255, 255], 0.35)) });
    }
  }

  // ------------------------------------------------------------ Untertitel, Vignette, Blenden
  const CAP = CUES.captions.filter(c => !['v10', 'v11', 'v13'].includes(c.id));
  const VIG = (() => {
    const c = canvas(W, H), g = c.getContext('2d');
    const gr = g.createRadialGradient(CX, CY, Math.min(W, H) * 0.35, CX, CY, Math.hypot(W, H) * 0.62);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.62)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    return c;
  })();

  function wrap(str, size, maxW) {
    const words = str.split(' ');
    if (measure(str, size, 600) <= maxW) return [str];
    // zwei ausgewogene Zeilen, bevorzugt nach einem Satzzeichen umbrechen
    let best = null;
    for (let i = 1; i < words.length; i++) {
      const a = words.slice(0, i).join(' '), b = words.slice(i).join(' ');
      const wa = measure(a, size, 600), wb = measure(b, size, 600);
      if (wa > maxW || wb > maxW) continue;
      const score = Math.abs(wa - wb) - (/[,:;.–]$/.test(a) ? 0.35 * maxW : 0);
      if (!best || score < best.score) best = { score, lines: [a, b] };
    }
    if (best) return best.lines;
    const lines = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? cur + ' ' + w : w;
      if (measure(test, size, 600) > maxW && cur) { lines.push(cur); cur = w; } else cur = test;
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function captions(t) {
    const size = (PORT ? 44 : 34) * U;
    const maxW = PORT ? W * 0.84 : W * 0.8;
    const baseY = PORT ? H * 0.80 : H - 68 * U;
    let shown = 0;
    for (const c of CAP) {
      const a = prog(t, c.t0, c.t0 + 0.2) * (1 - prog(t, c.t1 - 0.2, c.t1));
      if (a <= 0.003) continue;
      shown = Math.max(shown, a);
      const lines = wrap(c.text, size, maxW);
      const lh = size * 1.28;
      lines.forEach((l, j) => {
        const y = baseY - (lines.length - 1 - j) * lh;
        text(l, CX, y, { size, weight: 600, alpha: a, color: '#f7f3ef', shadow: 'rgba(0,0,0,0.95)', shadowBlur: 14 * U, shadowY: 2 * U });
      });
    }
    return shown;
  }

  // ------------------------------------------------------------ Hauptfunktion
  const LAYER = canvas(W, H);
  const LCTX = LAYER.getContext('2d');
  function layer(alpha, fn) {
    if (alpha <= 0.002) return;
    if (alpha >= 0.998) { fn(); return; }
    const prev = ctx;
    const tr = prev.getTransform();
    ctx = LCTX;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, W, H);
    ctx.setTransform(tr);
    fn();
    ctx = prev;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alpha; ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(LAYER, 0, 0); ctx.restore();
  }

  function renderFrame(t) {
    ctx = MAIN;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const cam = camera(t);
    ctx.save();
    ctx.translate(CX + cam.x, CY + cam.y); ctx.scale(cam.z, cam.z); ctx.translate(-CX, -CY);

    // 1) Elemente
    if (t < E.ring + 1.6) bgElements(t);
    // 2) Stadt in Frieden und im Angriff
    if (t >= E.ring - 0.05 && t < E.hope + 0.05) {
      const a = ease.inOut(prog(t, E.ring, E.ring + 1.5)) * (1 - prog(t, E.hope - 0.3, E.hope));
      layer(a, () => townScene(t, 'attack'));
      const ringOnTop = 1 - ease.inOut(prog(t, E.ring, E.ring + 1.5));
      if (ringOnTop > 0.002 && t < E.hope - 0.3) drawRing(t, ringOnTop);
    }
    if (t < E.ring) drawElements(t);
    // 3) Hoffnung, Verschwinden, Dunkelheit, Rückkehr
    if (t >= E.hope - 0.02 && t < E.impact) {
      hopeScene(t);
      if (t >= E.dark - 1.0) darkScene(t);
    }
    if (t >= E.impact && t < E.restore + 1.0) {
      returnScene(t);
    }
    // 4) Stadt erwacht
    if (t >= E.restore - 0.3 && t < E.endcard + 0.8) {
      layer(ease.inOut(prog(t, E.restore - 0.3, E.restore + 0.7)), () => townScene(t, 'restore'));
    }
    // 5) Abspann
    if (t >= E.endcard - 0.5) layer(ease.inOut(prog(t, E.endcard - 0.5, E.endcard + 0.3)), () => endScene(t));
    ctx.restore();

    // Überlagerungen (ohne Kamera)
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1; ctx.drawImage(VIG, 0, 0);
    // Blackout vor dem Einschlag
    if (t >= E.impact - 0.18 && t < E.impact) { ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }
    // Blitze
    const fl = 0.95 * pulse(t, E.impact, 0.14) + 0.35 * pulse(t, E.attack, 0.12) + 0.25 * pulse(t, E.final, 0.15) + 0.5 * pulse(t, E.formed, 0.12);
    if (fl > 0.003) { ctx.globalAlpha = clamp(fl); ctx.fillStyle = '#fff6ee'; ctx.fillRect(0, 0, W, H); }
    // Untertitel mit Lesehilfe
    const capA = Math.max(...CAP.map(c => prog(t, c.t0 - 0.1, c.t0 + 0.2) * (1 - prog(t, c.t1 - 0.1, c.t1 + 0.2))));
    if (capA > 0.003) {
      const h0 = PORT ? H * 0.68 : H - 260 * U, h1 = PORT ? H * 0.88 : H;
      const gr = ctx.createLinearGradient(0, h0, 0, h1);
      gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(PORT ? 0.5 : 1, 'rgba(0,0,0,0.5)'); gr.addColorStop(1, PORT ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,0.5)');
      ctx.globalAlpha = capA; ctx.fillStyle = gr; ctx.fillRect(0, h0, W, h1 - h0);
    }
    captions(t);
    // Ein- und Ausblenden
    const fade = Math.max(1 - prog(t, 0, 0.9), prog(t, DUR - 0.8, DUR));
    if (fade > 0.003) { ctx.globalAlpha = fade; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }
    ctx.globalAlpha = 1;
  }

  window.renderFrame = renderFrame;
  window.ready = (async () => {
    await Promise.all([document.fonts.load(`800 40px Manrope`), document.fonts.load(`600 40px Manrope`), document.fonts.load(`700 40px Cinzel`), document.fonts.load(`500 40px Cinzel`)]);
    await document.fonts.ready;
    prepareDissolve();
    renderFrame(0);
    return true;
  })();

  // Vorschau mit Ton
  if (PREVIEW) {
    const audio = new Audio(P.get('audio') || 'build/ton.wav');
    let started = false;
    window.ready.then(() => renderFrame(Math.min(12.5, DUR)));
    cv.addEventListener('click', () => {
      if (!started) { started = true; audio.currentTime = 0; audio.play(); const loop = () => { renderFrame(audio.currentTime); if (!audio.paused) requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
      else if (audio.paused) { audio.play(); const loop = () => { renderFrame(audio.currentTime); if (!audio.paused) requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
      else audio.pause();
    });
  }
})();
