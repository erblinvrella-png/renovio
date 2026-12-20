/* Renovio – Die Rückkehr. Der Meister im Kapuzenmantel auf dem Felsvorsprung über dem Tal:
 * Hoffnung (die vier Kräfte finden zu ihm), Verschwinden (er zerfällt zu Glut), Dunkelheit mit Herzschlag,
 * Rückkehr (die Glut sammelt sich, Blitze, Einschlag) und der Ruf im Morgengrauen (die Aufträge fliegen
 * aus den Türmen zurück ins Dorf). Alles ohne inneren Zustand.
 */
'use strict';
(function (RV) {
  const { W, H, U, PORT, E, V, clamp, lerp, prog, ease, rnd, pulse, mix, rgba, hex, EL, GL,
    S_WARM, S_WHITE, S_RED, S_GOLD, text, drawEmblem, RAYS } = RV;
  const F = RV.fig, X = RV.fx;
  const TAU = Math.PI * 2, sm = X.smooth;

  // ------------------------------------------------------------ Aufbau
  const K = PORT
    ? { hz: H * 0.6, disc: [W * 0.5, H * 0.335, W * 0.38], cl: H * 0.765, x: W * 0.5, s: H * 0.355, title: H * 0.19, ts: 60 * U }
    : { hz: H * 0.68, disc: [W * 0.5, H * 0.4, H * 0.3], cl: H * 0.845, x: W * 0.5, s: H * 0.5, title: H * 0.15, ts: 70 * U };
  const PLACE = { x: K.x, y: K.cl, s: K.s, f: 1 };
  const CORE = [K.x, K.cl - K.s * 0.55];                 // Brust: hier sammelt sich die Glut
  const T_CUT = (V.v12.gaps[0][0] + V.v12.gaps[0][1]) / 2;   // Schnitt vom Felsen ins Dorf

  const PAL = {
    dusk: ['#1a0605', '#5a130e', '#c2432a', '#f29a58'],
    storm: ['#020307', '#06081a', '#110c1f', '#1d0e16'],
    blaze: ['#260504', '#7a150f', '#de472e', '#ffc670'],
    dawn: ['#1b1531', '#5a3457', '#de8569', '#ffd8a0'],
  };
  const pal = k => PAL[k].map(hex);

  // ------------------------------------------------------------ Tal: Türme am Horizont, Dorf davor
  const VT = (PORT
    ? [[0.08, 0.055, 0.1], [0.22, 0.06, 0.145], [0.79, 0.06, 0.13], [0.93, 0.05, 0.09]]
    : [[0.05, 0.03, 0.12], [0.15, 0.036, 0.19], [0.26, 0.03, 0.13], [0.75, 0.032, 0.15], [0.86, 0.036, 0.2], [0.96, 0.03, 0.12]]
  ).map(([x, w, h], k) => ({ x: x * W, w: w * W, h: h * H, k }));
  const towerMouth = T => [T.x, K.hz + 3 * U - T.h * 0.72];

  function valTowers(g, t, o) {
    const eyes = o.eyes ?? 1, crack = o.crack ?? 0;
    for (const T of VT) {
      const x = T.x + (o.shake || 0) * Math.sin(t * 57 + T.k * 3) * 2.5 * U, b = K.hz + 3 * U, top = b - T.h, w = T.w;
      const spike = T.k % 2 ? 0.12 : 0.04;
      const shape = () => {
        g.beginPath(); g.moveTo(x - w / 2, b); g.lineTo(x - w / 2, top + T.h * 0.25); g.lineTo(x - w * 0.36, top + T.h * 0.25);
        g.lineTo(x - w * 0.36, top + T.h * 0.08); g.lineTo(x - w * 0.12, top + T.h * 0.08); g.lineTo(x, top - T.h * spike);
        g.lineTo(x + w * 0.12, top + T.h * 0.08); g.lineTo(x + w * 0.36, top + T.h * 0.08); g.lineTo(x + w * 0.36, top + T.h * 0.25);
        g.lineTo(x + w / 2, top + T.h * 0.25); g.lineTo(x + w / 2, b); g.closePath();
      };
      g.globalAlpha = 1; g.fillStyle = '#130708'; shape(); g.fill();
      g.strokeStyle = 'rgba(255,90,60,0.3)'; g.lineWidth = 1.5 * U; shape(); g.stroke();
      if (eyes > 0.01) X.add(g, () => {
        const ey = top + T.h * 0.17;
        X.gl(g, S_RED, x, ey, w * 1.1, 0.75 * eyes);
        g.globalAlpha = eyes; g.fillStyle = 'rgb(255,120,80)';
        for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + s * w * 0.04, ey - w * 0.06); g.lineTo(x + s * w * 0.27, ey - w * 0.0); g.lineTo(x + s * w * 0.07, ey + w * 0.05); g.closePath(); g.fill(); }
        g.fillStyle = 'rgb(255,70,40)';
        for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) if (rnd(T.k * 50 + r * 3 + c, 1) > 0.5) {
          g.globalAlpha = eyes * (0.35 + 0.3 * rnd(T.k * 50 + r * 3 + c, 2)); g.fillRect(x - w * 0.3 + c * w * 0.22, top + T.h * (0.34 + r * 0.1), w * 0.1, T.h * 0.03);
        }
      });
      if (crack > 0.01) {
        g.save(); g.lineCap = 'round';
        for (let c = 0; c < 3; c++) {
          let cx = x + (rnd(T.k * 9 + c, 1) - 0.5) * w * 0.5, cy = top + T.h * (0.08 + 0.15 * c);
          const n = Math.max(1, Math.round(crack * 6));
          g.beginPath(); g.moveTo(cx, cy);
          for (let k = 0; k < n; k++) { cx += (rnd(T.k * 9 + c * 7 + k, 2) - 0.5) * w * 0.35; cy += T.h * 0.09; g.lineTo(cx, cy); }
          g.strokeStyle = 'rgba(255,190,120,0.85)'; g.lineWidth = 1.6 * U; g.stroke();
        }
        g.restore();
      }
    }
  }
  const VH = (() => {
    const out = []; let x = -W * 0.02, k = 0;
    while (x < W * 1.02) {
      const w = (PORT ? 0.045 : 0.026) * W * (0.7 + 0.6 * rnd(k, 1)), h = (PORT ? 0.014 : 0.024) * H * (0.6 + 0.8 * rnd(k, 2));
      out.push({ x, w, h, r: h * (0.4 + 0.4 * rnd(k, 3)), lit: rnd(k, 4), k });
      x += w * (1.05 + 0.5 * rnd(k, 5)); k++;
    }
    return out;
  })();
  function valVillage(g, t, P, lights) {
    const b = K.hz + 7 * U;
    g.globalAlpha = 1; g.fillStyle = rgba(mix(P[3], [16, 6, 6], 0.8));
    for (const v of VH) { g.beginPath(); g.moveTo(v.x, b); g.lineTo(v.x, b - v.h); g.lineTo(v.x + v.w / 2, b - v.h - v.r); g.lineTo(v.x + v.w, b - v.h); g.lineTo(v.x + v.w, b); g.closePath(); g.fill(); }
    if (lights > 0.01) X.add(g, () => {
      for (const v of VH) {
        const on = clamp(lights * 1.6 - v.lit * 0.6); if (on <= 0) continue;
        const x = v.x + v.w * 0.5, y = b - v.h * 0.45;
        X.gl(g, S_WARM, x, y, 12 * U, 0.6 * on);
        g.globalAlpha = on; g.fillStyle = 'rgb(255,214,140)'; g.fillRect(x - 1.5 * U, y - 2 * U, 3 * U, 4 * U);
      }
    });
  }

  // ------------------------------------------------------------ Himmel, Scheibe (Mond/Sonne), Wolken, Felsen
  function sky(g, P) {
    const gr = g.createLinearGradient(0, 0, 0, K.hz);
    gr.addColorStop(0, rgba(P[0])); gr.addColorStop(0.45, rgba(P[1])); gr.addColorStop(0.82, rgba(P[2])); gr.addColorStop(1, rgba(P[3]));
    g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(-W, -H, W * 3, K.hz + H + 2);
  }
  function disc(g, t, o) {
    const [x, y0, r0] = K.disc, y = y0 + (o.dy || 0), r = r0 * (o.scale || 1), a = o.a ?? 1;
    if (a <= 0.003) return;
    if ((o.rays || 0) > 0.01) X.add(g, () => {
      g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.globalAlpha = clamp(o.rays * a);
      const rr = r * (o.rayScale || 3.4); g.drawImage(RAYS, -rr, -rr, rr * 2, rr * 2); g.restore();
    });
    X.add(g, () => { X.gl(g, o.halo || S_WARM, x, y, r * 3.0, 0.4 * (o.glow ?? 1) * a); X.gl(g, S_WHITE, x, y, r * 1.5, 0.22 * (o.glow ?? 1) * a); });
    g.save(); g.globalAlpha = a; g.fillStyle = rgba(o.col);
    g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.clip();
    // Pinseltupfer als Struktur, heller Rand oben links
    g.globalAlpha = 0.055 * a; g.fillStyle = rgba(mix(o.col, [120, 50, 30], 0.7));
    for (let k = 0; k < 9; k++) { g.beginPath(); g.ellipse(x + (rnd(k, 1) - 0.5) * r * 1.3, y + (rnd(k, 2) - 0.5) * r * 1.3, r * (0.07 + 0.14 * rnd(k, 3)), r * (0.05 + 0.1 * rnd(k, 4)), rnd(k, 5) * 3, 0, TAU); g.fill(); }
    const rg = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
    rg.addColorStop(0, 'rgba(255,255,255,0.18)'); rg.addColorStop(0.7, 'rgba(255,255,255,0)'); rg.addColorStop(1, rgba(mix(o.col, [120, 40, 20], 0.6), 0.35));
    g.globalAlpha = a; g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2);
    X.paper(g, 0.25 * a);
    g.restore();
  }
  // dunkle Wolkenbänder, die über die Scheibe ziehen (beim Verschwinden)
  function discClouds(g, t, k) {
    if (k <= 0.01) return;
    const [x, y, r] = K.disc;
    for (let j = 0; j < 5; j++) {
      const yy = y - r * 0.75 + j * r * 0.38 + Math.sin(j * 2.1) * r * 0.06;
      const sx = x + r * 1.9 - (t - E.vanish + 3.2) * (0.16 + 0.05 * j) * W - j * r * 0.25;
      const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push([sx + u * r * (1.5 + 0.3 * j), yy + Math.sin(u * 3 + j) * r * 0.04]); }
      X.brushStroke(g, pts, 1, r * (0.28 + 0.08 * rnd(j, 3)), '#120707', 90 + j, { alpha: 0.85 * k, dry: true });
    }
  }
  const CLIFF = (() => {
    const base = (PORT
      ? [[0.06, 1.03], [0.14, 0.9], [0.25, 0.83], [0.34, 0.785], [0.42, 0.768], [0.58, 0.765], [0.66, 0.775], [0.75, 0.82], [0.85, 0.885], [0.95, 1.03]]
      : [[0.25, 1.03], [0.3, 0.935], [0.355, 0.885], [0.41, 0.854], [0.46, 0.846], [0.55, 0.845], [0.6, 0.851], [0.65, 0.88], [0.705, 0.93], [0.77, 1.03]]
    ).map(([x, y]) => [x * W, y * H]);
    const out = [base[0]];
    for (let i = 1; i < base.length; i++) {
      const a = base[i - 1], b = base[i];
      for (let k = 1; k <= 6; k++) {
        const u = k / 6, edge = i > 1 && i < base.length - 1 && k < 6;
        const flat = Math.abs(b[1] - K.cl) < 6 * U && Math.abs(a[1] - K.cl) < 6 * U;
        out.push([lerp(a[0], b[0], u) + (edge ? (rnd(i * 10 + k, 1) - 0.5) * 10 * U : 0), lerp(a[1], b[1], u) + (edge && !flat ? (rnd(i * 10 + k, 2) - 0.5) * 14 * U : 0)]);
      }
    }
    return out;
  })();
  function cliff(g, t, P, rimA) {
    g.globalAlpha = 1; g.fillStyle = '#0a0607';
    g.beginPath(); g.moveTo(CLIFF[0][0], CLIFF[0][1]); CLIFF.forEach(p => g.lineTo(p[0], p[1])); g.closePath(); g.fill();
    // Lichtkante oben
    g.save(); g.lineJoin = 'round'; g.strokeStyle = rgba(mix(P[3], [255, 255, 255], 0.2), 0.5 * rimA); g.lineWidth = 2.5 * U;
    g.beginPath(); CLIFF.forEach((p, i) => i ? g.lineTo(p[0], p[1] - 1.5 * U) : g.moveTo(p[0], p[1] - 1.5 * U)); g.stroke(); g.restore();
    // Grasbüschel am Rand
    g.strokeStyle = '#0a0607'; g.lineCap = 'round';
    for (let k = 0; k < 16; k++) {
      const i = 6 + Math.floor(rnd(k, 1) * (CLIFF.length - 12)), p = CLIFF[i];
      const h = (10 + 18 * rnd(k, 2)) * U, sw = Math.sin(t * 2.4 + k) * 4 * U - 4 * U;
      g.lineWidth = (1.6 + 1.4 * rnd(k, 3)) * U;
      g.beginPath(); g.moveTo(p[0], p[1] + 2 * U); g.quadraticCurveTo(p[0] + sw * 0.3, p[1] - h * 0.6, p[0] + sw, p[1] - h); g.stroke();
    }
  }
  function valley(g, P) {
    const gr = g.createLinearGradient(0, K.hz, 0, H);
    gr.addColorStop(0, rgba(mix(P[3], [20, 8, 8], 0.72))); gr.addColorStop(0.25, rgba(mix(P[2], [8, 4, 5], 0.88))); gr.addColorStop(1, '#060405');
    g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(-W, K.hz, W * 3, H * 2);
    // ferne Hügelkette auf dem Horizont
    g.fillStyle = rgba(mix(P[3], [30, 10, 10], 0.6));
    g.beginPath(); g.moveTo(-W * 0.1, K.hz + 4 * U);
    for (let i = 0; i <= 48; i++) { const x = -W * 0.1 + W * 1.2 * i / 48; g.lineTo(x, K.hz - (10 + 14 * Math.sin(i * 0.7 + 1) + 8 * Math.sin(i * 1.9)) * U * (PORT ? 0.8 : 1)); }
    g.lineTo(W * 1.1, K.hz + 4 * U); g.closePath(); g.fill();
  }
  function set(g, t, o) {
    const P = o.P;
    sky(g, P);
    disc(g, t, o.disc);
    discClouds(g, t, o.clouds || 0);
    valley(g, P);
    valTowers(g, t, o);
    valVillage(g, t, P, o.lights || 0);
    // Dunst über dem Tal
    const hz = g.createLinearGradient(0, K.hz - H * 0.05, 0, K.hz + H * 0.04);
    hz.addColorStop(0, rgba(P[3], 0)); hz.addColorStop(0.55, rgba(P[3], 0.3 * (o.haze ?? 1))); hz.addColorStop(1, rgba(P[3], 0));
    g.globalAlpha = 1; g.fillStyle = hz; g.fillRect(0, K.hz - H * 0.05, W, H * 0.09);
    cliff(g, t, P, o.rim ?? 1);
  }

  // ------------------------------------------------------------ Renovio
  const POSE = {
    stand: { h: [0, -0.5], l: 0.02, hd: 0.05, a: [[-0.03, -0.47], [0.05, -0.47]], f: [[-0.09, 0], [0.1, 0]] },
    reach: { h: [0.01, -0.5], l: -0.05, hd: -0.5, a: [[-0.04, -0.56], [0.17, -1.1]], f: [[-0.1, 0], [0.11, 0]] },
    hold: { h: [0, -0.5], l: 0.0, hd: 0.22, a: [[0.15, -0.72], [0.25, -0.78]], f: [[-0.12, 0], [0.12, 0]] },
    power: { h: [0, -0.47], l: -0.06, hd: -0.3, a: [[-0.31, -0.93], [0.31, -0.98]], f: [[-0.19, 0], [0.18, 0]] },
    sad: { h: [-0.01, -0.49], l: 0.1, hd: 0.55, a: [[-0.02, -0.46], [0.06, -0.46]], f: [[-0.09, 0], [0.09, 0]] },
    command: { h: [0.01, -0.48], l: -0.03, hd: -0.15, a: [[-0.1, -0.52], [0.36, -0.88]], f: [[-0.15, 0], [0.16, 0]] },
  };
  const HOPE = F.clip([
    [-0.3, POSE.stand], [0.85, POSE.stand, 'hold'], [1.55, POSE.reach], [1.95, POSE.reach, 'hold'], [2.55, POSE.hold], [3.7, POSE.hold, 'hold'],
    [E.glow - E.hope + 0.2, POSE.power], [5.9, POSE.power, 'hold'], [6.95, POSE.sad], [9.5, POSE.sad, 'hold'],
  ]);
  const hopePose = t => F.breathe(HOPE(t - E.hope), t);
  const handAt = (pose, k = 1) => F.joints('renovio', pose, PLACE).hands[k];

  function ren(g, t, pose, o = {}) {
    const J = F.figure(g, 'renovio', pose, PLACE, { t, wind: o.wind ?? 0.5, halo: o.halo, rim: o.rim, dissolve: o.dissolve || 0,
      dissolveTopFirst: o.topFirst ?? true, alpha: o.alpha });
    if (J && (o.eyes || 0) > 0.01 && !(o.dissolve > 0.15)) {
      X.add(g, () => {
        for (const [dx, a] of [[0.036, 1], [0.016, 0.55]]) {
          const x = J.head[0] + PLACE.f * dx * K.s, y = J.head[1] - 0.002 * K.s;
          X.gl(g, S_GOLD, x, y, 18 * U, 0.85 * o.eyes * a); X.gl(g, S_WHITE, x, y, 4.5 * U, o.eyes * a);
        }
      });
    }
    return J;
  }

  // ------------------------------------------------------------ die vier Lichter (Wasser, Fliese, Farbe, Strom)
  const A0 = [-2.4, -0.8, 0.8, 2.4];
  function orbPos(i, t) {
    const tf = E.formed, tg = E.glow;
    const hand = handAt(hopePose(Math.min(t, tg)));
    if (t < tf) {
      const u = ease.inOut(prog(t, E.hope - 0.3, tf));
      const r = lerp(Math.hypot(W, H) * 0.62, K.s * 0.07, u), a = A0[i] + u * 3.4 + t * 0.25, ys = lerp(0.85, 0.6, u);
      return [hand[0] + Math.cos(a) * r, hand[1] + Math.sin(a) * r * ys];
    }
    const aF = A0[i] + 3.4 + tf * 0.25;
    if (t < tg) {
      const r = K.s * (0.07 + 0.03 * prog(t, tf, tg)), a = aF + (t - tf) * 5.5;
      return [hand[0] + Math.cos(a) * r, hand[1] + Math.sin(a) * r * 0.6];
    }
    const ug = ease.out(prog(t, tg, tg + 0.9));
    const cx = lerp(hand[0], CORE[0], ug), cy = lerp(hand[1], CORE[1] - K.s * 0.05, ug);
    const r = lerp(K.s * 0.1, K.s * 0.46, ug), a = aF + (tg - tf) * 5.5 + (t - tg) * lerp(5.5, 1.7, ug);
    // beim Verschwinden fallen die Lichter nacheinander und erlöschen
    const fall = ease.in(sm(V.v09.on + 0.6 + i * 0.42, V.v09.on + 1.4 + i * 0.42, t));
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * lerp(0.6, 0.38, ug) + fall * K.s * 0.35];
  }
  const orbFade = (i, t) => sm(E.hope - 0.3, E.hope + 0.2, t) * (1 - sm(V.v09.on + 0.7 + i * 0.42, V.v09.on + 1.4 + i * 0.42, t));
  function orbs(g, t, side) {
    // side: -1 hinter der Figur (obere Hälfte der Bahn), 1 davor; vor dem Leuchten alles vorn
    const front = t < E.glow + 0.3;
    for (let i = 0; i < 4; i++) {
      const a = orbFade(i, t);
      if (a <= 0.01) continue;
      const pts = X.trail(tt => orbPos(i, tt), t, 0.42, 16);
      const isFront = front || pts[0][1] >= CORE[1] - K.s * 0.05;
      if ((side > 0) !== isFront) continue;
      const col = EL[i].rgb;
      X.add(g, () => {
        g.lineCap = 'round';
        for (let k = pts.length - 2; k >= 0; k--) {
          const u = k / (pts.length - 1);
          g.globalAlpha = a * 0.55 * (1 - u); g.strokeStyle = rgba(mix(col, [255, 255, 255], 0.2 * (1 - u)));
          g.lineWidth = (14 * (1 - u) + 2) * U;
          g.beginPath(); g.moveTo(pts[k + 1][0], pts[k + 1][1]); g.lineTo(pts[k][0], pts[k][1]); g.stroke();
        }
        const fl = 0.85 + 0.15 * Math.sin(t * 13 + i * 2);
        X.gl(g, GL[i], pts[0][0], pts[0][1], 70 * U * fl, 0.9 * a);
        X.gl(g, S_WHITE, pts[0][0], pts[0][1], 16 * U, a);
      });
    }
  }
  // Krone der vier Embleme über ihm (Meister aller vier Handwerke)
  const CROWN = [-2.55, -1.92, -1.22, -0.59];
  function crown(g, t, k, t0) {
    if (k <= 0.01) return;
    const [x, y, r] = K.disc;
    for (let i = 0; i < 4; i++) {
      const a = clamp(prog(t, t0 + i * 0.32, t0 + 0.4 + i * 0.32)) * k;
      if (a <= 0.01) continue;
      const R = r * 1.12, ex = x + Math.cos(CROWN[i]) * R, ey = y + Math.sin(CROWN[i]) * R * (PORT ? 1 : 0.85);
      const er = r * 0.13 * lerp(0.6, 1, ease.outBack(clamp(prog(t, t0 + i * 0.32, t0 + 0.45 + i * 0.32))));
      drawEmblem(i, ex, ey, er, { alpha: a, glow: 0.9 + 0.8 * pulse(t, E.glow, 0.6), draw: ease.out(a) });
    }
  }
  function shock(g, t, t0, x, y, rMax, col, dur = 0.9) {
    const u = prog(t, t0, t0 + dur);
    if (u <= 0 || u >= 1) return;
    X.add(g, () => {
      g.globalAlpha = (1 - u) * 0.8; g.strokeStyle = rgba(col); g.lineWidth = (30 * (1 - u) + 3) * U;
      g.beginPath(); g.ellipse(x, y, rMax * ease.out(u), rMax * ease.out(u) * 0.55, 0, 0, TAU); g.stroke();
      g.globalAlpha = (1 - u) * 0.5; g.lineWidth = 3 * U; g.strokeStyle = 'rgb(255,250,235)';
      g.beginPath(); g.ellipse(x, y, rMax * ease.out(u) * 0.97, rMax * ease.out(u) * 0.53, 0, 0, TAU); g.stroke();
    });
  }

  // ------------------------------------------------------------ Glut beim Verschwinden (vom Rand der Auflösung, vom Wind nach links)
  const EMB_N = PORT ? 150 : 190;
  const disP = t => t < E.vanish - 0.05 ? 0 : lerp(0.24, 0.96, ease.inOut(prog(t, E.vanish - 0.05, E.vanish + 1.2)));
  function vanishEmbers(g, t) {
    X.add(g, () => {
      for (let k = 0; k < EMB_N; k++) {
        const tb = E.vanish + 0.1 + 1.15 * (k + rnd(k, 1)) / EMB_N;
        const age = t - tb, life = 1.4 + 1.4 * rnd(k, 2);
        if (age < 0 || age > life) continue;
        const p = disP(tb), gy = clamp((p * 1.25 - 0.395 + (rnd(k, 8) - 0.5) * 0.25) / 0.45);
        const top = K.cl - K.s * 1.15, y0 = top + K.s * 1.2 * lerp(0.15, 0.97, gy);
        const x0 = K.x + (rnd(k, 3) - 0.5) * K.s * (0.18 + 0.12 * gy);
        const vx = -(0.1 + 0.22 * rnd(k, 4)) * W, vy = -(0.03 + 0.08 * rnd(k, 5)) * H;
        const x = x0 + vx * age - 0.04 * W * age * age + Math.sin(t * 3 + k) * 10 * U * age;
        const y = y0 + vy * age + Math.cos(t * 2.3 + k * 1.7) * 8 * U * age;
        const u = age / life, fl = 0.6 + 0.4 * Math.sin(t * 17 + k);
        const col = u < 0.3 ? mix([255, 245, 210], [255, 150, 70], u / 0.3) : mix([255, 150, 70], [200, 40, 30], (u - 0.3) / 0.7);
        const a = (1 - u) * fl;
        X.gl(g, S_WARM, x, y, (8 + 10 * rnd(k, 6)) * U * (1 - u * 0.5), 0.55 * a);
        g.globalAlpha = a; g.fillStyle = rgba(col);
        const sz = (1.6 + 2.4 * rnd(k, 7)) * U * (1 - u * 0.4);
        g.fillRect(x - sz / 2, y - sz / 2, sz, sz);
      }
    });
  }

  // ------------------------------------------------------------ Szene: die letzte Hoffnung und das Verschwinden
  function hopeScene(t) {
    const g = RV.cx();
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    const dim = sm(V.v09.on + 0.3, E.vanish + 0.2, t);            // Licht schwindet
    const out = sm(E.vanish + 0.6, E.dark + 0.35, t);             // alles versinkt im Dunkel
    const P = pal('dusk').map(c => mix(c, [6, 3, 4], 0.55 * dim));
    const glowK = pulse(t, E.glow, 1.4), power = sm(E.glow - 0.05, E.glow + 0.3, t) * (1 - sm(V.v09.on, V.v09.on + 1.6, t));
    set(g, t, {
      P, eyes: 0.9, lights: 0.12 * (1 - dim), rim: 1 - dim, clouds: sm(V.v09.on + 0.8, E.vanish - 0.3, t),
      disc: { col: mix([250, 228, 196], [120, 60, 50], dim), a: 1 - 0.65 * dim, glow: 0.8 + 1.6 * power + 1.2 * glowK, rays: 0.55 * power + 0.9 * glowK, rot: t * 0.05 },
    });
    // Krone der Embleme: ab „Meister aller vier Handwerke“
    crown(g, t, 1 - sm(V.v09.on + 0.2, V.v09.on + 1.2, t), V.v08.gaps[0][1] + 0.05);
    orbs(g, t, -1);
    const pose = hopePose(t);
    const wind = 0.45 + 0.4 * sm(V.v09.on, E.vanish, t) + 0.3 * glowK;
    ren(g, t, pose, {
      wind, halo: [[255, 200, 150], 0.55 * (1 - dim) + 0.4 * glowK, 22 * U], rim: [[255, 214, 170], 0.7 * (1 - dim), 2.5 * U, -1.5 * U],
      dissolve: disP(t), eyes: power * 0.9 + glowK * 0.5,
    });
    orbs(g, t, 1);
    // Leuchten: Schockwelle und Lichtsäule
    shock(g, t, E.glow, CORE[0], CORE[1], K.s * 1.6, [255, 214, 150], 1.1);
    if (glowK > 0.01) X.add(g, () => { X.gl(g, S_GOLD, handAt(pose)[0], handAt(pose)[1], K.s * 0.9 * glowK, 0.9 * glowK); });
    // Glut fliegt davon
    vanishEmbers(g, t);
    // Wind: Asche über das Bild
    X.embers(g, t, 26, [0, H * 0.25, W, H * 0.95], { col: [255, 140, 80], rise: 0.05, drift: -0.12, alpha: 0.4 + 0.4 * sm(V.v09.on, E.vanish, t), size: 0.8 });
    if (out > 0.003) { g.globalAlpha = out; g.fillStyle = '#030203'; g.fillRect(-W, -H, W * 3, H * 3); g.globalAlpha = 1; }
  }

  // ------------------------------------------------------------ Szene: Dunkelheit, Herzschlag, Rückkehr
  const BEATS = [E.heart1, E.heart2, E.heart2 + 0.88, E.heart2 + 1.66, E.heart2 + 2.3, E.heart2 + 2.82].filter(b => b < E.impact - 0.4);
  const GATHER_N = PORT ? 110 : 140;
  const GATHER = Array.from({ length: GATHER_N }, (_, k) => {
    const ta = E.riser + 0.35 + (E.impact - 0.3 - E.riser - 0.35) * Math.pow((k + rnd(k, 1)) / GATHER_N, 0.75);
    const ang = rnd(k, 2) * TAU, R = (0.55 + 0.45 * rnd(k, 3)) * Math.hypot(W, H) * 0.6;
    const tx = K.x + (rnd(k, 4) - 0.5) * K.s * 0.22, ty = K.cl - K.s * (0.05 + 0.9 * rnd(k, 5));
    return { ta, ang, R, tx, ty, dur: 1.1 + 0.8 * rnd(k, 6), c: k % 5 < 4 ? k % 5 : -1, spin: (rnd(k, 7) > 0.5 ? 1 : -1) * (1.2 + rnd(k, 8)) };
  });
  function gatherParticles(g, t) {
    X.add(g, () => {
      for (const p of GATHER) {
        const u = prog(t, p.ta - p.dur, p.ta);
        if (u <= 0 || u >= 1) continue;
        const e = ease.in(u), r = p.R * (1 - e), a = p.ang + p.spin * e * 2.2;
        const x = lerp(K.x + Math.cos(a) * r, p.tx, e), y = lerp(CORE[1] + Math.sin(a) * r * 0.7, p.ty, e);
        const col = p.c >= 0 ? mix(EL[p.c].rgb, [255, 255, 255], 0.2) : [255, 170, 90];
        const al = Math.min(1, u * 3) * (0.6 + 0.4 * Math.sin(t * 19 + p.ang * 10));
        X.gl(g, p.c >= 0 ? GL[p.c] : S_WARM, x, y, 16 * U, 0.6 * al);
        g.globalAlpha = al; g.fillStyle = rgba(col); g.fillRect(x - 1.6 * U, y - 1.6 * U, 3.2 * U, 3.2 * U);
        // Schweif entlang der Spiralbahn
        g.strokeStyle = rgba(col); g.lineCap = 'round';
        let px = x, py = y;
        for (let j = 1; j <= 6; j++) {
          const e2 = ease.in(Math.max(0, u - j * 0.025)), r2 = p.R * (1 - e2), a2 = p.ang + p.spin * e2 * 2.2;
          const x2 = lerp(K.x + Math.cos(a2) * r2, p.tx, e2), y2 = lerp(CORE[1] + Math.sin(a2) * r2 * 0.7, p.ty, e2);
          g.globalAlpha = al * 0.45 * (1 - j / 7); g.lineWidth = (3 - j * 0.3) * U; g.beginPath(); g.moveTo(px, py); g.lineTo(x2, y2); g.stroke();
          px = x2; py = y2;
        }
      }
    });
  }
  // Blitze bei „Aber jetzt …“ und „… ist er zurück.“
  const FLASHES = [V.v10.on - 0.35, V.v11.on - 0.3];
  const flashK = t => FLASHES.reduce((s, f, k) => s + pulse(t, f, 0.16) + 0.6 * pulse(t, f + 0.13, 0.1), 0);
  function darkScene(t) {
    const g = RV.cx();
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#030203'; g.fillRect(-W, -H, W * 3, H * 3);
    const fl = clamp(flashK(t));
    // Sturmhimmel, nur im Blitz sichtbar
    if (t > E.riser - 0.5) {
      const vis = clamp(0.1 * sm(E.riser - 0.5, E.impact, t) + 0.95 * fl);
      if (vis > 0.01) {
        RV.layer(vis, () => set(RV.cx(), t, { P: pal('storm').map((c, i) => mix(c, [200, 210, 255], fl * [0.1, 0.25, 0.45, 0.6][i])), eyes: 0.8, lights: 0, rim: fl, disc: { col: [90, 95, 120], a: 0.5, glow: 0.2 } }));
        for (const [k, f] of FLASHES.entries()) {
          const a = pulse(t, f, 0.18) + 0.7 * pulse(t, f + 0.13, 0.1);
          if (a > 0.02) X.bolt(g, W * (k ? 0.78 : 0.2), -H * 0.05, W * (k ? 0.62 : 0.36), K.hz - H * 0.02, 600 + k * 7 + Math.floor((t - f) * 25), 4 * U, { col: [190, 210, 255], alpha: clamp(a), branches: 3 });
        }
      }
    }
    // Asche
    X.embers(g, t, 30, [0, H * 0.2, W, H], { col: [180, 160, 150], rise: 0.04, drift: -0.02, alpha: 0.35 * (1 - sm(E.riser + 1.5, E.impact, t)), size: 0.7 });
    // Glut in der Mitte: schlägt wie ein Herz, wächst zum Einschlag
    let hb = 0; for (const b of BEATS) hb += pulse(t, b, 0.22);
    const grow = ease.in(prog(t, E.riser, E.impact - 0.18));
    const emberA = prog(t, E.heart1 - 0.6, E.heart1);
    X.add(g, () => {
      X.gl(g, S_RED, CORE[0], CORE[1], (16 + 50 * hb + 300 * grow) * U, (0.5 + 0.5 * hb + 0.4 * grow) * emberA);
      X.gl(g, S_WHITE, CORE[0], CORE[1], (5 + 12 * hb + 60 * grow) * U, (0.45 + 0.4 * hb) * emberA);
      for (const b of BEATS) {
        const u = prog(t, b, b + 0.9);
        if (u <= 0 || u >= 1) continue;
        g.globalAlpha = 0.35 * (1 - u) * emberA; g.strokeStyle = 'rgb(255,120,90)'; g.lineWidth = 3 * U;
        g.beginPath(); g.ellipse(CORE[0], CORE[1], K.s * 0.9 * ease.out(u), K.s * 0.5 * ease.out(u), 0, 0, TAU); g.stroke();
      }
    });
    // die Glut sammelt sich zu ihm
    if (t > E.riser - 0.2) {
      gatherParticles(g, t);
      const form = 1 - ease.inOut(prog(t, E.riser + 0.5, E.impact - 0.22));
      if (form < 0.995) ren(g, t, F.breathe(POSE.stand, t), { wind: 0.7, dissolve: Math.max(0.0, form), topFirst: false, halo: [[255, 120, 80], 0.5 + 0.5 * fl, 20 * U], eyes: 0.9 * sm(V.v11.on, V.v11.on + 0.4, t) });
    }
  }

  // Titel und Zwischentext im Bildraum (ohne Kamerafahrt)
  function titles(t) {
    const g = RV.cx();
    // „Jahre vergingen …“
    const ya = prog(t, E.dark + 0.75, E.dark + 1.55) * (1 - prog(t, E.heart2 - 0.1, E.heart2 + 0.55));
    if (ya > 0.003) text('JAHRE VERGINGEN …', W / 2, H * (PORT ? 0.48 : 0.5) + 12 * U, { family: 'Cinzel', weight: 500, size: (PORT ? 40 : 34) * U, spacing: 0.32, alpha: ya * 0.85, color: '#b3aaa2', blur: (1 - prog(t, E.dark + 0.75, E.dark + 1.35)) * 6 * U });
    // Titel
    const TY = K.title, ts = K.ts;
    const a10 = prog(t, V.v10.on - 0.05, V.v10.on + 0.3) * (1 - prog(t, V.v11.on - 0.25, V.v11.on - 0.05));
    if (a10 > 0) text('ABER JETZT …', W / 2, TY, { family: 'Cinzel', weight: 700, size: ts, spacing: 0.12, alpha: a10, blur: (1 - prog(t, V.v10.on - 0.05, V.v10.on + 0.3)) * 12 * U, shadow: 'rgba(239,74,67,0.6)', shadowBlur: 30 * U });
    const a11 = prog(t, V.v11.on - 0.05, V.v11.on + 0.25) * (t < E.impact - 0.18 ? 1 : 0);
    if (a11 > 0) text('… IST ER ZURÜCK.', W / 2, TY, { family: 'Cinzel', weight: 700, size: ts, spacing: 0.12, alpha: a11, blur: (1 - prog(t, V.v11.on - 0.05, V.v11.on + 0.25)) * 12 * U, scale: 1 + 0.06 * prog(t, V.v11.on, E.impact), shadow: 'rgba(239,74,67,0.7)', shadowBlur: 34 * U });
  }

  // ------------------------------------------------------------ Einschlag: der Meister ist zurück
  const RING = { rx: K.s * 0.5, ry: K.s * 0.13 };
  const ringPt = (a, cy, r = 1) => [CORE[0] + Math.cos(a) * RING.rx * r, cy + Math.sin(a) * RING.ry * r];
  function elementRing(g, t, side, k) {
    if (k <= 0.01) return;
    const cy = CORE[1] + K.s * 0.02, sp = 2.4, base = (t - E.impact) * sp;
    g.save();
    g.beginPath(); if (side < 0) g.rect(-W, -H, W * 3, cy + H); else g.rect(-W, cy, W * 3, H * 2); g.clip();
    // Wasser
    { const a0 = base, pts = []; for (let j = 0; j <= 24; j++) pts.push(ringPt(a0 - j / 24 * 1.6, cy, 1 + 0.04 * Math.sin(j * 0.8 + t * 9))); X.water(g, pts, K.s * 0.055 * k, t, { alpha: k }); }
    // Farbe
    { const a0 = base + Math.PI, pts = []; for (let j = 0; j <= 24; j++) pts.push(ringPt(a0 - j / 24 * 1.4, cy - K.s * 0.03, 1.08)); X.paintRibbon(g, pts, K.s * 0.05 * k, EL[2].rgb, t, { alpha: k }); }
    // Fliesen
    for (let j = 0; j < 5; j++) { const a = base + Math.PI / 2 - j * 0.3, p = ringPt(a, cy + K.s * 0.02, 0.94); X.tile(g, p[0], p[1], K.s * 0.05 * (1 - j * 0.1), t * 3 + j, k * (1 - j * 0.12), { glow: 1 }); }
    // Strom: Blitz zwischen zwei Punkten auf dem Ring
    { const a = base - Math.PI / 2, p = ringPt(a, cy), q = ringPt(a - 0.9, cy); X.bolt(g, p[0], p[1], q[0], q[1], 900 + Math.floor(t * 18), 2.6 * U, { alpha: k, branches: 1, depth: 5 }); }
    g.restore();
  }
  // Bögen zwischen seinen Händen (Strom) beim Einschlag
  function handArcs(g, t, J, k) {
    if (k <= 0.01 || !J) return;
    const [a, b] = J.hands;
    X.bolt(g, a[0], a[1], b[0], b[1], 700 + Math.floor(t * 20), 2.2 * U, { alpha: k * (0.6 + 0.4 * Math.sin(t * 31)), branches: 2, depth: 6 });
  }
  function heroScene(t) {
    const g = RV.cx();
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    const ti = t - E.impact;
    const P = pal('blaze');
    const burst = pulse(t, E.impact, 0.9);
    set(g, t, { P, eyes: 0.9, lights: 0.05, rim: 1, disc: { col: [255, 232, 180], a: 1, glow: 1.4 + 2 * burst, rays: 0.75 + 0.8 * burst, rot: t * 0.07, rayScale: 3.8, halo: S_GOLD } });
    crown(g, t, 1, E.impact + 0.05);
    const k = ease.out(prog(ti, 0.0, 0.5));
    elementRing(g, t, -1, k);
    const pose = F.breathe(POSE.power, t);
    const J = ren(g, t, pose, { wind: 0.85, halo: [[255, 210, 150], 0.7, 26 * U], rim: [[255, 230, 190], 0.85, 3 * U, -2 * U], eyes: 1 });
    elementRing(g, t, 1, k);
    handArcs(g, t, J, 0.8 * k);
    shock(g, t, E.impact, CORE[0], CORE[1], Math.max(W, H) * 0.75, [255, 210, 150], 1.0);
    X.embers(g, t, 50, [0, H * 0.3, W, H], { col: [255, 160, 90], rise: 0.16, drift: 0.02, alpha: 0.85, size: 1.1 });
  }

  // ------------------------------------------------------------ Ruf im Morgengrauen: die Aufträge kehren zurück
  const CALL_PAPERS = Array.from({ length: PORT ? 30 : 46 }, (_, k) => {
    const T = VT[k % VT.length], m = towerMouth(T);
    const vx = clamp(T.x + (rnd(k, 1) - 0.5) * W * 0.3, W * 0.02, W * 0.98);
    return { k, m, end: [vx, K.hz + 2 * U], t0: E.restore + 0.25 + 2.0 * rnd(k, 2), dur: 1.1 + 0.6 * rnd(k, 3), up: (0.06 + 0.1 * rnd(k, 4)) * H, spin: (rnd(k, 5) - 0.5) * 9 };
  });
  function callScene(t) {
    const g = RV.cx();
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    const P = pal('dawn');
    const lights = sm(E.restore + 0.7, T_CUT, t);
    set(g, t, {
      P, eyes: 1 - sm(E.restore + 1.0, E.restore + 2.2, t), crack: sm(E.restore + 0.9, T_CUT, t), shake: sm(E.restore + 0.8, E.restore + 1.2, t),
      lights, rim: 1, haze: 1.2, disc: { col: [255, 222, 170], a: 1, glow: 1.3, rays: 0.45, rot: t * 0.04, dy: K.disc[2] * 0.3, halo: S_GOLD },
    });
    // Aufträge: aus den Mäulern der Türme zurück ins Dorf
    for (const p of CALL_PAPERS) {
      const u = prog(t, p.t0, p.t0 + p.dur);
      if (u <= 0 || u >= 1) continue;
      const e = ease.inOut(u);
      const x = lerp(p.m[0], p.end[0], e), y = lerp(p.m[1], p.end[1], e) - Math.sin(Math.PI * e) * p.up;
      RV.town.paperQuad(g, x, y, (PORT ? 30 : 27) * U, p.spin * e, clamp(Math.sin(Math.PI * u) * 4), 1);
      if (u > 0.9) X.add(g, () => X.gl(g, S_WARM, p.end[0], p.end[1] - 4 * U, 30 * U, (u - 0.9) * 8));
    }
    const pose = F.breathe(F.clip([[0, POSE.stand], [0.45, POSE.command], [3, POSE.command, 'hold']])(t - E.restore + 0.1), t);
    const J = ren(g, t, pose, { wind: 0.55, halo: [[255, 220, 170], 0.65, 22 * U], rim: [[255, 236, 200], 0.8, 2.5 * U, -1.5 * U], eyes: 0.8 });
    // die vier Lichter kreisen um die ausgestreckte Hand
    if (J) X.add(g, () => {
      const h = J.hands[1];
      for (let i = 0; i < 4; i++) {
        const a = t * 4.2 + i * TAU / 4, x = h[0] + Math.cos(a) * K.s * 0.12, y = h[1] + Math.sin(a) * K.s * 0.07;
        X.gl(g, GL[i], x, y, 70 * U, 0.95); X.gl(g, S_WHITE, x, y, 14 * U, 1);
      }
      X.gl(g, S_GOLD, h[0], h[1], K.s * 0.35, 0.35 + 0.15 * Math.sin(t * 6));
    });
    X.embers(g, t, 24, [0, H * 0.3, W, H], { col: [255, 200, 140], rise: 0.12, drift: -0.02, alpha: 0.5, size: 0.8 });
  }

  RV.ren = { K, PLACE, CORE, T_CUT, FLASHES, hopeScene, darkScene, heroScene, callScene, titles, flashK, POSE, ren, set, pal };
})(window.RV);
