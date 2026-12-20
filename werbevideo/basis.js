/* Renovio – Die Rückkehr. Gemeinsame Grundlagen für alle Szenen: Bildgröße, Zeitplan, Helfer,
 * Lichter, Text, die vier Embleme, Medaillon und Wortmarke. Alles landet in window.RV.
 * Gezeichnet wird immer in den aktuellen Kontext RV.cx() (layer() lenkt ihn auf eine Ebene um).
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

  // ------------------------------------------------------------ Ebenen
  const LAYERS = [];
  function layerCanvas(k) { if (!LAYERS[k]) { const c = canvas(W, H); LAYERS[k] = { c, g: c.getContext('2d') }; } return LAYERS[k]; }
  let depth = 0;
  // zeichnet fn() in eine eigene Ebene und legt sie mit alpha über das Bild (für Überblendungen ganzer Szenen)
  function layer(alpha, fn, op = 'source-over') {
    if (alpha <= 0.002) return;
    if (alpha >= 0.998 && op === 'source-over') { fn(); return; }
    const prev = ctx, tr = prev.getTransform();
    const L = layerCanvas(depth++);
    ctx = L.g;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
    ctx.clearRect(0, 0, W, H);
    ctx.setTransform(tr);
    try { fn(); } finally { depth--; ctx = prev; }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alpha; ctx.globalCompositeOperation = op; ctx.filter = 'none';
    ctx.drawImage(L.c, 0, 0); ctx.restore();
  }

  window.RV = {
    P, PREVIEW, W, H, cv, MAIN, U, CX, CY, PORT, CUES, E, V, DUR, G,
    cx: () => ctx, setCx: g => { ctx = g; },
    clamp, lerp, prog, ease, hash, rnd, pulse, mix, rgba, hex,
    RED, TX, RED_RGB, TX_RGB, EL, SLOT, canvas, sprite, GL, S_RED, S_WHITE, S_WARM, S_COLD, S_GOLD, S_BLACK, S_DUST,
    glow, additive, text, measure, arcPts, rrPts, SYM, SYM_OFF, SYM_LEN, strokePoly, drawEmblem, RAYS, medallion, wordmark, layer,
  };
})();
