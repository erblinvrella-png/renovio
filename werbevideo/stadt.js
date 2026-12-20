/* Renovio – Die Rückkehr. Das Dorf auf dem Hügel: Himmel, Sonne, Berge, Dorf im Tal, das Haus der vier
 * Handwerker mit Brunnen, Lichterkette, frischer Farbe und Fliesenweg; die Türme der Konzerne mit
 * glühenden Augen, Greifarmen und Rauch; die Aufträge, die davonfliegen und zurückkehren.
 */
'use strict';
(function (RV) {
  const { W, H, U, PORT, E, V, clamp, lerp, prog, ease, rnd, pulse, mix, rgba, EL, GL, S_WARM, S_WHITE, S_RED } = RV;
  const F = RV.fig, X = RV.fx;
  const TAU = Math.PI * 2;
  const sm = X.smooth;

  // ------------------------------------------------------------ Aufbau
  const L = PORT ? {
    hor: H * 0.52, vil: H * 0.575, ridge: H * 0.685, sun: [W * 0.5, H * 0.475, H * 0.11],
    house: { x: W * 0.5, w: W * 0.27, wall: H * 0.075, roof: H * 0.052 }, S: H * 0.122,
    plumber: W * 0.1, fountain: W * 0.2, painter: W * 0.255, pole: W * 0.745, tiler: W * 0.905, tilesTo: -1,
  } : {
    hor: H * 0.635, vil: H * 0.705, ridge: H * 0.81, sun: [W * 0.5, H * 0.6, H * 0.165],
    house: { x: W * 0.475, w: W * 0.15, wall: H * 0.15, roof: H * 0.095 }, S: H * 0.2,
    plumber: W * 0.105, fountain: W * 0.175, painter: W * 0.33, pole: W * 0.66, tiler: W * 0.79, tilesTo: 1,
  };
  // Hügelkante (leicht gewellt)
  const ridgeY = x => L.ridge + Math.sin(x / W * 5.1 + 0.4) * 7 * U + Math.sin(x / W * 13.7 + 1.9) * 3 * U - (PORT ? 0 : 10 * U * Math.exp(-Math.pow((x - L.house.x) / (W * 0.18), 2)));

  // Phasen über die Zeit: Frieden → Angriff → Leere; Rückkehr (dawn) ab E.restore
  function phase(t) {
    const dark = sm(E.turn - 0.2, E.rise + 0.4, t);                 // Himmel kippt
    const attack = sm(E.rise, E.attack, t);                          // Türme steigen
    const empty = sm(V.v07.gaps[0][1] - 0.2, V.v07.off - 0.3, t);    // „nichts übrig“
    const back = sm(E.restore - 0.6, E.restore + 2.2, t);            // Morgen
    return { dark: dark * (1 - back), attack: attack * (1 - sm(E.restore + 0.5, V.v12.gaps[0][1] + 1.2, t)), empty: empty * (1 - sm(V.v12.gaps[0][1] - 0.4, V.v12.gaps[0][1] + 1.0, t)), back };
  }

  // ------------------------------------------------------------ Himmel, Sonne, Wolken, Berge
  const SKY = {
    peace: ['#4b140e', '#b9432a', '#f08a45', '#ffc670'],
    dark: ['#0d0303', '#4a0907', '#9a1a12', '#d9452a'],
    dawn: ['#2a1a2e', '#9a4a4a', '#f2a06a', '#ffe2a4'],
  };
  const hexRgb = h => RV.hex(h);
  function skyCols(ph) {
    return [0, 1, 2, 3].map(i => {
      let c = mix(hexRgb(SKY.peace[i]), hexRgb(SKY.dark[i]), ph.dark);
      c = mix(c, hexRgb(SKY.dawn[i]), ph.back);
      return c;
    });
  }
  function sky(g, t, ph) {
    const c = skyCols(ph);
    const gr = g.createLinearGradient(0, 0, 0, L.ridge);
    gr.addColorStop(0, rgba(c[0])); gr.addColorStop(0.45, rgba(c[1])); gr.addColorStop(0.8, rgba(c[2])); gr.addColorStop(1, rgba(c[3]));
    g.fillStyle = gr; g.fillRect(-W, -H, W * 3, H * 3);
  }
  function sun(g, t, ph) {
    const [x, y0, r] = L.sun;
    const y = y0 + ph.dark * r * 0.25 - ph.back * r * 0.55;
    const col = mix(mix([255, 226, 160], [190, 30, 24], ph.dark), [255, 236, 190], ph.back);
    X.add(g, () => { X.gl(g, S_WARM, x, y, r * 5.5, 0.45 * (1 - 0.5 * ph.dark)); X.gl(g, S_WHITE, x, y, r * 2.2, 0.35 * (1 - 0.7 * ph.dark)); });
    g.globalAlpha = 1; g.fillStyle = rgba(col);
    g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    g.globalAlpha = 0.25; g.fillStyle = rgba(mix(col, [255, 255, 255], 0.5));
    g.beginPath(); g.arc(x - r * 0.15, y - r * 0.15, r * 0.82, 0, TAU); g.fill();
    g.globalAlpha = 1;
  }
  // Wolkenbänder als dunkle Pinselstriche, ziehen langsam
  const CLOUDS = Array.from({ length: PORT ? 7 : 6 }, (_, k) => ({
    y: (PORT ? 0.12 : 0.1) * H + k * (PORT ? 0.055 : 0.07) * H + rnd(k, 1) * 0.03 * H,
    x0: (rnd(k, 2) - 0.3) * W, len: (0.35 + 0.35 * rnd(k, 3)) * W, w: (18 + 22 * rnd(k, 4)) * U, sp: (6 + 10 * rnd(k, 5)) * U,
  }));
  function clouds(g, t, ph) {
    const col = rgba(mix(mix([120, 32, 22], [20, 4, 4], ph.dark), [150, 80, 90], ph.back).map(v => Math.round(v / 10) * 10));
    for (const [k, c] of CLOUDS.entries()) {
      const x = c.x0 + ((t * c.sp) % (W * 1.6)) - W * 0.3 + ph.dark * 40 * U * Math.sin(k);
      const pts = []; for (let j = 0; j <= 20; j++) { const u = j / 20; pts.push([x + u * c.len, c.y + Math.sin(u * 4 + k) * 6 * U]); }
      X.brushStroke(g, pts, 1, c.w, col, 40 + k, { alpha: 0.55 + 0.25 * ph.dark, dry: true });
    }
  }
  function mountainPts(seed, base, amp, n = 64) {
    const pts = [[-W * 0.1, H]];
    for (let i = 0; i <= n; i++) {
      const x = -W * 0.1 + W * 1.2 * i / n;
      const u = x / W;
      const y = base - amp * (0.55 + 0.25 * Math.sin(u * 6.3 + seed) + 0.15 * Math.sin(u * 15.1 + seed * 2.3) + 0.08 * Math.sin(u * 41 + seed * 5.1)) * (0.6 + 0.4 * Math.sin(u * 2.2 + seed * 0.7));
      pts.push([x, y]);
    }
    pts.push([W * 1.1, H]);
    return pts;
  }
  const MOUNT_FAR = mountainPts(1.3, L.hor, H * (PORT ? 0.09 : 0.15));
  const MOUNT_NEAR = mountainPts(4.1, L.vil + H * 0.005, H * (PORT ? 0.05 : 0.08));
  function fillPts(g, pts) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); g.fill(); }
  function mountains(g, which, ph) {
    const c = skyCols(ph);
    if (which === 'far') { g.fillStyle = rgba(mix(c[2], [40, 10, 10], 0.45)); fillPts(g, MOUNT_FAR); }
    else { g.fillStyle = rgba(mix(c[2], [20, 5, 5], 0.68)); fillPts(g, MOUNT_NEAR); }
  }

  // ------------------------------------------------------------ Dorf im Tal (fern, dunstig, mit Fenstern)
  const VILLAGE = (() => {
    const out = []; let x = -W * 0.02;
    let k = 0;
    while (x < W * 1.02) {
      const w = (PORT ? 0.05 : 0.032) * W * (0.7 + 0.6 * rnd(k, 1)), h = (PORT ? 0.022 : 0.04) * H * (0.6 + 0.8 * rnd(k, 2));
      const roof = h * (0.35 + 0.4 * rnd(k, 3)), gap = w * (0.05 + 0.4 * rnd(k, 4));
      const win = [];
      const nw = Math.max(1, Math.round(w / (14 * U)));
      for (let j = 0; j < nw; j++) for (let r = 0; r < (h > 0.035 * H ? 2 : 1); r++) if (rnd(k * 13 + j * 3 + r, 5) > 0.3) win.push([x + w * (j + 0.5) / nw, L.vil - h * (0.35 + 0.35 * r), rnd(k * 7 + j + r * 5, 6)]);
      out.push({ x, w, h, roof, win, tower: rnd(k, 7) > 0.88 });
      x += w + gap; k++;
    }
    return out;
  })();
  function village(g, t, ph, lights) {
    const c = skyCols(ph);
    g.fillStyle = rgba(mix(c[2], [25, 6, 6], 0.75));
    for (const v of VILLAGE) {
      g.beginPath(); g.moveTo(v.x, L.vil + 4 * U); g.lineTo(v.x, L.vil - v.h); g.lineTo(v.x + v.w / 2, L.vil - v.h - v.roof); g.lineTo(v.x + v.w, L.vil - v.h); g.lineTo(v.x + v.w, L.vil + 4 * U); g.closePath(); g.fill();
      if (v.tower) g.fillRect(v.x + v.w * 0.35, L.vil - v.h - v.roof * 2.6, v.w * 0.3, v.roof * 2);
    }
    if (lights > 0.01) X.add(g, () => {
      for (const v of VILLAGE) for (const [x, y, r] of v.win) {
        const on = clamp(lights * 1.4 - r * 0.4);
        if (on <= 0) continue;
        const fl = 0.85 + 0.15 * Math.sin(t * (3 + r * 4) + r * 20);
        X.gl(g, S_WARM, x, y, 9 * U, 0.5 * on * fl);
        g.globalAlpha = on * fl; g.fillStyle = 'rgb(255,214,140)'; g.fillRect(x - 1.6 * U, y - 2.2 * U, 3.2 * U, 4.4 * U);
      }
    });
    // Dunst über dem Tal
    const hz = g.createLinearGradient(0, L.vil - H * 0.06, 0, L.ridge);
    hz.addColorStop(0, rgba(c[3], 0)); hz.addColorStop(0.5, rgba(mix(c[3], c[2], 0.5), 0.35)); hz.addColorStop(1, rgba(c[2], 0.15));
    g.globalAlpha = 1; g.fillStyle = hz; g.fillRect(0, L.vil - H * 0.06, W, L.ridge - L.vil + H * 0.06);
  }

  // ------------------------------------------------------------ Hügel, Haus, Brunnen, Mast, Fliesenweg
  function ridge(g, t) {
    g.fillStyle = '#0b0709';
    g.beginPath(); g.moveTo(-W * 0.1, H * 1.1);
    for (let i = 0; i <= 80; i++) { const x = -W * 0.1 + W * 1.2 * i / 80; g.lineTo(x, ridgeY(x)); }
    g.lineTo(W * 1.1, H * 1.1); g.closePath(); g.fill();
    // Grashalme im Wind
    g.strokeStyle = '#0b0709'; g.lineCap = 'round';
    for (let k = 0; k < (PORT ? 40 : 70); k++) {
      const x = rnd(k, 1) * W, y = ridgeY(x) + 2 * U, h = (8 + 16 * rnd(k, 2)) * U;
      const sw = Math.sin(t * 2.2 + k * 0.7) * 3 * U + 2 * U;
      g.lineWidth = (1.5 + 1.5 * rnd(k, 3)) * U;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + sw * 0.3, y - h * 0.6, x + sw, y - h); g.stroke();
    }
    // Baum am Rand
    const tx = PORT ? W * 0.03 : W * 0.015, ty = ridgeY(tx);
    const th = PORT ? H * 0.2 : H * 0.36;
    g.lineWidth = th * 0.06; g.beginPath(); g.moveTo(tx, ty + 10 * U); g.quadraticCurveTo(tx + th * 0.08, ty - th * 0.5, tx + th * 0.02, ty - th); g.stroke();
    for (let b = 0; b < 9; b++) {
      const by = ty - th * (0.45 + 0.07 * b), len = th * (0.35 - 0.025 * b) * (b % 2 ? 1 : 0.8), dir = b % 2 ? 1 : -0.4;
      g.lineWidth = th * 0.022 * (1 - b / 12);
      g.beginPath(); g.moveTo(tx + th * 0.04, by); g.quadraticCurveTo(tx + dir * len * 0.5, by - len * 0.25, tx + dir * len, by - len * 0.1 + Math.sin(t * 1.3 + b) * 3 * U); g.stroke();
      for (let l = 0; l < 6; l++) {
        const u = (l + 1) / 7, lx = tx + dir * len * u, ly = by - len * 0.2 * u + Math.sin(t * 1.6 + b + l) * 2 * U;
        g.beginPath(); g.ellipse(lx, ly, th * 0.028, th * 0.013, dir * 0.4 + Math.sin(t + l) * 0.2, 0, TAU); g.fill();
      }
    }
  }

  const HS = L.house;
  const houseBase = () => ridgeY(HS.x) + 2 * U;
  function house(g, t, ph, lit, paintK) {
    const b = houseBase(), x0 = HS.x - HS.w / 2, x1 = HS.x + HS.w / 2, top = b - HS.wall;
    g.fillStyle = '#0b0709';
    g.beginPath(); g.moveTo(x0, b + 6 * U); g.lineTo(x0, top); g.lineTo(x0 - HS.w * 0.06, top);
    g.lineTo(HS.x, top - HS.roof); g.lineTo(x1 + HS.w * 0.06, top); g.lineTo(x1, top); g.lineTo(x1, b + 6 * U); g.closePath(); g.fill();
    g.fillRect(x0 + HS.w * 0.68, top - HS.roof * 0.95, HS.w * 0.09, HS.roof * 0.7);          // Schornstein
    // Rauch aus dem Schornstein (nur im Frieden und am Morgen)
    const cs = 1 - ph.dark * 0.9;
    if (cs > 0.05) X.smoke(g, x0 + HS.w * 0.725, top - HS.roof * 0.95, t, 6, { col: [70, 40, 36], size: (PORT ? 12 : 18), rise: 0.12, alpha: 0.35 * cs, wind: 0.8 });
    // frische Farbe auf der linken Wandhälfte
    if (paintK.h > 0.001) {
      const px0 = x0 + HS.w * 0.05, pw = HS.w * 0.42, py1 = b - HS.wall * 0.04, ph0 = HS.wall * 0.9;
      const pc = EL[2].rgb, gl = paintK.glow, n = 7, bw = pw / n;
      // Bahnen des Rollers: jede Bahn hat ihre eigene Höhe, oben weich ausgefranst, darunter Tropfen
      const path = () => {
        g.beginPath(); g.moveTo(px0, py1);
        for (let j = 0; j < n; j++) {
          const hj = clamp(paintK.h * 1.25 - j * 0.035) * (0.9 + 0.1 * rnd(j, 31));
          const yt = py1 - ph0 * hj, xa = px0 + j * bw, xb = xa + bw;
          g.lineTo(xa, yt + bw * 0.18); g.quadraticCurveTo(xa + bw * 0.5, yt - bw * 0.22, xb, yt + bw * 0.18);
        }
        g.lineTo(px0 + pw, py1); g.closePath();
      };
      g.save(); g.beginPath(); g.rect(x0, top, HS.w, b - top); g.clip();
      g.globalAlpha = 0.92; g.fillStyle = rgba(mix(pc, [36, 16, 56], 0.5)); path(); g.fill();
      X.add(g, () => { g.globalAlpha = 0.5 * gl; g.fillStyle = rgba(pc); path(); g.fill(); });
      // Tropfen und Rollerstruktur
      g.globalAlpha = 0.85; g.fillStyle = rgba(mix(pc, [36, 16, 56], 0.5));
      for (let j = 0; j < n; j++) {
        const hj = clamp(paintK.h * 1.25 - j * 0.035) * (0.9 + 0.1 * rnd(j, 31));
        if (hj < 0.05) continue;
        const yt = py1 - ph0 * hj, xd = px0 + (j + 0.25 + 0.5 * rnd(j, 32)) * bw, dl = bw * (0.4 + 0.9 * rnd(j, 33)) * clamp(paintK.h * 2);
        g.beginPath(); g.moveTo(xd - bw * 0.06, yt + bw * 0.1); g.lineTo(xd + bw * 0.06, yt + bw * 0.1); g.lineTo(xd + bw * 0.04, yt + dl); g.arc(xd, yt + dl, bw * 0.05, 0, Math.PI); g.closePath(); g.fill();
      }
      g.globalAlpha = 0.18; g.strokeStyle = rgba(mix(pc, [255, 255, 255], 0.5)); g.lineWidth = 1.5 * U;
      for (let j = 1; j < n; j++) { const xx = px0 + j * bw; g.beginPath(); g.moveTo(xx, py1); g.lineTo(xx, py1 - ph0 * clamp(paintK.h * 1.25 - j * 0.035) * 0.92); g.stroke(); }
      g.restore();
    }
    // Fenster und Tür
    const win = [[0.22, 0.32], [0.78, 0.32], [0.78, 0.68]];
    const ww = HS.w * 0.13, wh = HS.wall * 0.2;
    for (const [u, v] of win) {
      const x = x0 + HS.w * u - ww / 2, y = top + HS.wall * v - wh / 2;
      if (lit > 0.01) {
        const fl = 0.9 + 0.1 * Math.sin(t * 5 + u * 9);
        X.add(g, () => X.gl(g, S_WARM, x + ww / 2, y + wh / 2, ww * 2.2, 0.55 * lit * fl));
        g.globalAlpha = lit * fl; g.fillStyle = 'rgb(255,206,128)'; g.fillRect(x, y, ww, wh);
        g.globalAlpha = 1; g.fillStyle = '#0b0709'; g.fillRect(x + ww * 0.46, y, ww * 0.08, wh); g.fillRect(x, y + wh * 0.46, ww, wh * 0.08);
      }
    }
    g.globalAlpha = 1;
    if (lit > 0.01) {
      const dx = HS.x + HS.w * 0.02, dw = HS.w * 0.14, dh = HS.wall * 0.42;
      g.globalAlpha = 0.5 * lit; g.fillStyle = 'rgb(255,170,90)'; g.fillRect(dx - dw / 2, b - dh, dw, dh);
      g.globalAlpha = 1;
    }
  }
  // Brunnen mit Wasserbogen
  function fountain(g, t, on) {
    const x = L.fountain, y = ridgeY(x) + 2 * U, s = L.S;
    g.fillStyle = '#0b0709';
    g.beginPath(); g.roundRect(x - s * 0.18, y - s * 0.16, s * 0.36, s * 0.18, s * 0.02); g.fill();
    g.fillRect(x - s * 0.21, y - s * 0.18, s * 0.42, s * 0.04);
    g.fillRect(x + s * 0.1, y - s * 0.42, s * 0.04, s * 0.27);                     // Rohr
    g.fillRect(x + s * 0.02, y - s * 0.44, s * 0.12, s * 0.035);
    if (on > 0.01) {
      const sx = x + s * 0.03, sy = y - s * 0.425, ex = x - s * 0.08, ey = y - s * 0.17;
      const pts = [];
      for (let j = 0; j <= 30; j++) { const u = 1 - j / 30; pts.push([lerp(sx, ex, u) - Math.sin(u * Math.PI) * s * 0.06, lerp(sy, ey, u * u) - Math.sin(u * Math.PI) * s * 0.12]); }
      X.water(g, pts, s * 0.045 * on, t, { alpha: on });
      X.add(g, () => X.gl(g, GL[0], ex, ey, s * 0.4, 0.5 * on));
    }
  }
  // Strommast mit Lichterkette zum Haus
  const POLE = { x: L.pole, h: PORT ? H * 0.17 : H * 0.3 };
  function poleTop() { return [POLE.x, ridgeY(POLE.x) - POLE.h]; }
  function pole(g, t, lights) {
    const [x, top] = poleTop(), b = ridgeY(x) + 4 * U, s = L.S;
    g.fillStyle = '#0b0709';
    g.fillRect(x - s * 0.025, top, s * 0.05, b - top);
    g.fillRect(x - s * 0.2, top + s * 0.06, s * 0.4, s * 0.03);
    for (let k = 0; k < 5; k++) g.fillRect(x - s * (k % 2 ? 0.07 : -0.02), b - (k + 1) * (b - top) / 6.2, s * 0.05, s * 0.018);   // Steigeisen
    // Lichterkette vom Mast zum Dachrand
    const hx = HS.x + HS.w * 0.56, hy = houseBase() - HS.wall;
    const ax = x - s * 0.18, ay = top + s * 0.075;
    const n = 9, pts = [];
    for (let k = 0; k <= 24; k++) { const u = k / 24; pts.push([lerp(ax, hx, u), lerp(ay, hy, u) + Math.sin(u * Math.PI) * s * 0.18]); }
    g.strokeStyle = '#0b0709'; g.lineWidth = 2 * U; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); pts.forEach(p => g.lineTo(p[0], p[1])); g.stroke();
    for (let k = 1; k < n; k++) {
      const u = k / n, x2 = lerp(ax, hx, u), y2 = lerp(ay, hy, u) + Math.sin(u * Math.PI) * s * 0.18 + s * 0.03;
      const on = clamp(lights * (n + 2) - k) * (0.8 + 0.2 * Math.sin(t * 7 + k * 3));
      g.globalAlpha = 1; g.fillStyle = '#0b0709'; g.beginPath(); g.arc(x2, y2 - s * 0.012, s * 0.014, 0, TAU); g.fill();
      if (on > 0.01) X.add(g, () => { X.gl(g, GL[3], x2, y2, s * 0.25, 0.55 * on); X.gl(g, S_WHITE, x2, y2, s * 0.06, 0.7 * on); });
      g.globalAlpha = 1; g.fillStyle = on > 0.01 ? rgba(mix([60, 40, 20], [255, 230, 150], on)) : '#151010';
      g.beginPath(); g.arc(x2, y2, s * 0.022, 0, TAU); g.fill();
    }
  }
  // Fliesenweg: Fliesen liegen flach auf dem Hügel
  function tilePath(g, t, n, glowK) {
    const x0 = L.tiler + L.tilesTo * L.S * 0.32, s = L.S * 0.11;
    for (let k = 0; k < Math.floor(n); k++) {
      const x = x0 + L.tilesTo * k * s * 1.25, y = ridgeY(x) + 1 * U;
      const a = Math.min(1, n - k);
      g.save(); g.translate(x, y); g.globalAlpha = a;
      g.fillStyle = 'rgb(12,30,22)'; g.beginPath(); g.moveTo(-s * 0.6, 0); g.lineTo(s * 0.45, 0); g.lineTo(s * 0.62, -s * 0.22); g.lineTo(-s * 0.43, -s * 0.22); g.closePath(); g.fill();
      g.strokeStyle = rgba(mix(EL[1].rgb, [255, 255, 255], 0.3), 0.9); g.lineWidth = Math.max(1, 1.6 * U); g.stroke();
      if (glowK > 0.01) X.add(g, () => X.gl(g, GL[1], 0, -s * 0.1, s * 1.1, 0.4 * glowK * a));
      g.restore();
    }
  }

  // ------------------------------------------------------------ Die vier im Dorf: Arbeit, Schreck, Trauer, Jubel
  function lerpPose(a, b, k) {
    a = F.norm(a); b = F.norm(b);
    const l2 = (p, q) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];
    return { h: l2(a.h, b.h), l: lerp(a.l, b.l, k), hd: lerp(a.hd, b.hd, k), a: [l2(a.a[0], b.a[0]), l2(a.a[1], b.a[1])], f: [l2(a.f[0], b.f[0]), l2(a.f[1], b.f[1])],
      ta: [lerp(a.ta[0], b.ta[0], k), lerp(a.ta[1], b.ta[1], k)], fa: [lerp(a.fa[0], b.fa[0], k), lerp(a.fa[1], b.fa[1], k)], x: a.x, eb: k < 0.5 ? a.eb : b.eb, kb: k < 0.5 ? a.kb : b.kb, _n: true };
  }
  // Abfolge: [[t0, dauer, poseFn], …] → Pose zur Zeit t (weiche Übergänge)
  function seq(stages, t) {
    let p = stages[0][2](t);
    for (let i = 1; i < stages.length; i++) {
      const [t0, d, fn] = stages[i];
      const k = ease.inOut(clamp((t - t0) / d));
      if (k <= 0) break;
      p = k >= 1 ? fn(t) : lerpPose(p, fn(t), k);
    }
    return p;
  }
  const cyc = (t, per) => (t / per) % 1;
  const look = p => () => p;
  const POSES = {
    stand: { h: [0, -0.5], l: 0.0, hd: -0.3, a: [[-0.06, -0.46], [0.05, -0.46]], f: [[-0.1, 0], [0.1, 0]], ta: [1.3, 1.4] },
    recoil: { h: [-0.07, -0.45], l: -0.22, hd: -0.3, a: [[-0.2, -0.58], [0.1, -0.92]], f: [[-0.3, 0], [0.08, 0]], ta: [1.0, -1.6], fa: [0.3, 0] },
    reach: { h: [0.04, -0.5], l: 0.08, hd: -0.55, a: [[-0.05, -0.62], [0.22, -1.12]], f: [[-0.14, 0], [0.16, 0]], ta: [1.2, -1.2] },
    sad: { h: [-0.02, -0.28], l: 0.5, hd: 0.55, a: [[0.06, -0.08], [0.16, -0.06]], f: [[-0.22, 0], [0.14, 0]], ta: [1.5, 1.6], fa: [0.9, 0] },
    cheer: { h: [0, -0.52], l: -0.12, hd: -0.4, a: [[-0.16, -1.08], [0.2, -1.1]], f: [[-0.14, 0], [0.14, 0]], ta: [-1.6, -1.4] },
  };
  const R0 = E.restore;
  const tPapersBack = V.v12.gaps[0][1] - 0.35, tStand = V.v12.gaps[0][1] - 0.3, tCheer = V.v12.gaps[0][1] + 0.4, tWork = V.v12.gaps[0][1] + 1.6;
  function reactions(work, t, off = 0) {
    return seq([
      [0, 1, work],
      [E.turn + 0.5 + off, 0.7, look(POSES.stand)],
      [E.attack - 0.05, 0.25, look(POSES.recoil)],
      [E.papers + 0.6 + off, 0.6, look(POSES.reach)],
      [V.v07.gaps[0][1] + 0.3 + off, 1.2, look(POSES.sad)],
      [tPapersBack + off, 0.9, look({ ...POSES.sad, hd: -0.2, l: 0.25 })],
      [tStand + off, 0.7, look(POSES.stand)],
      [tCheer + off, 0.45, look(POSES.cheer)],
      [tWork + off, 0.8, work],
    ], t);
  }
  // Arbeitsschleifen
  const work = {
    klempner: t => { const c = cyc(t, 1.3) * TAU; return { h: [-0.02, -0.3], l: 0.32, hd: 0.2, a: [[0.17, -0.24], [0.27 + 0.035 * Math.cos(c), -0.31 + 0.035 * Math.sin(c)]], f: [[-0.22, 0], [0.12, 0]], ta: [0, 0.2 + 0.5 * Math.sin(c)], fa: [0.9, 0] }; },
    maler: t => { const c = Math.sin(cyc(t, 1.5) * TAU); return { h: [0, -0.49], l: 0.06, hd: -0.1 - 0.15 * c, a: [[0.04, -0.6], [0.18, -0.68 + 0.12 * c]], f: [[-0.14, 0], [0.14, 0]], ta: [0, -1.25 - 0.28 * c] }; },
    elektriker: t => { const c = Math.sin(cyc(t, 0.9) * TAU); return { h: [0, -0.52], l: -0.05, hd: -0.35, a: [[-0.07, -0.72], [0.18 + 0.02 * c, -1.02 + 0.02 * c]], f: [[0.0, 0], [0.06, -0.13]], ta: [0, -1.4] }; },
    fliesenleger: t => { const c = cyc(t, 1.4), s = Math.sin(c * TAU); return { h: [0, -0.3], l: 0.4 + 0.1 * s, hd: 0.3, a: [[0.05, -0.12], [lerp(0.08, 0.36, 0.5 + 0.5 * s), -0.05 - 0.08 * Math.max(0, Math.cos(c * TAU))]], f: [[-0.22, 0], [0.12, 0]], ta: [0, 0.3], fa: [0.9, 0] }; },
  };
  const CREW = [
    { ch: 'klempner', x: L.plumber, f: 1, off: 0.0 },
    { ch: 'maler', x: L.painter, f: 1, off: 0.12, two: true },
    { ch: 'elektriker', x: L.pole + L.S * 0.12, f: -1, off: 0.06, up: PORT ? H * 0.06 : H * 0.11 },
    { ch: 'fliesenleger', x: L.tiler, f: L.tilesTo, off: 0.18 },
  ];
  function crewPose(c, t) {
    let p = reactions(work[c.ch], t, c.off);
    if (c.two) { const a = p.ta[1]; p = { ...p, a: [[p.a[1][0] - Math.cos(a) * 0.17, p.a[1][1] - Math.sin(a) * 0.17], p.a[1]] }; }
    return F.breathe(p, t + c.off * 10);
  }
  function crewPlace(c, t) {
    // der Elektriker steht oben auf dem Mast und klettert für Schreck und Trauer herunter
    let y = ridgeY(c.x) + 2 * U;
    if (c.up) { const down = sm(E.turn + 0.4, E.turn + 1.2, t) * (1 - sm(tWork, tWork + 0.8, t)); y -= c.up * (1 - down); }
    return { x: c.x, y, s: L.S, f: c.f };
  }

  // ------------------------------------------------------------ Türme der Konzerne
  const TOWERS = (PORT ? [
    { x: 0.16, w: 0.2, h: 0.5, top: 'spire', d: 0.15 }, { x: 0.5, w: 0.26, h: 0.62, top: 'blade', d: 0.0 },
    { x: 0.84, w: 0.2, h: 0.46, top: 'crown', d: 0.25 },
  ] : [
    { x: 0.12, w: 0.1, h: 0.48, top: 'crown', d: 0.2 }, { x: 0.3, w: 0.12, h: 0.66, top: 'spire', d: 0.08 },
    { x: 0.52, w: 0.15, h: 0.78, top: 'blade', d: 0.0 }, { x: 0.72, w: 0.12, h: 0.62, top: 'spire', d: 0.14 },
    { x: 0.9, w: 0.1, h: 0.5, top: 'crown', d: 0.26 },
  ]).map((T, k) => {
    const w = T.w * W, h = T.h * H * (PORT ? 1 : 1), x = T.x * W;
    // Fenstergitter
    const cols = Math.max(4, Math.round(w / (16 * U))), rows = Math.round(h / (22 * U));
    const win = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (rnd(k * 1000 + r * 37 + c, 1) > 0.55) win.push([c, r, rnd(k * 1000 + r * 37 + c, 2)]);
    return { ...T, x, w, h, cols, rows, win, k };
  });
  function towerShape(g, T, by) {
    const { x, w, h } = T, top = by - h;
    g.beginPath();
    g.moveTo(x - w / 2, by + 10);
    g.lineTo(x - w / 2, top + h * 0.38); g.lineTo(x - w * 0.42, top + h * 0.38); g.lineTo(x - w * 0.42, top + h * 0.16); g.lineTo(x - w * 0.32, top + h * 0.16);
    if (T.top === 'blade') { g.lineTo(x - w * 0.32, top + h * 0.06); g.lineTo(x + w * 0.1, top - h * 0.06); g.lineTo(x + w * 0.32, top + h * 0.02); }
    else if (T.top === 'spire') { g.lineTo(x - w * 0.32, top + h * 0.04); g.lineTo(x - w * 0.05, top); g.lineTo(x, top - h * 0.16); g.lineTo(x + w * 0.05, top); g.lineTo(x + w * 0.32, top + h * 0.04); }
    else { for (let k = 0; k < 4; k++) { const u = -0.32 + k * 0.16; g.lineTo(x + w * u, top - h * 0.03); g.lineTo(x + w * (u + 0.08), top - h * 0.03); g.lineTo(x + w * (u + 0.08), top + h * 0.02); g.lineTo(x + w * (u + 0.16), top + h * 0.02); } }
    g.lineTo(x + w * 0.32, top + h * 0.16); g.lineTo(x + w * 0.42, top + h * 0.16); g.lineTo(x + w * 0.42, top + h * 0.38); g.lineTo(x + w / 2, top + h * 0.38);
    g.lineTo(x + w / 2, by + 10); g.closePath();
  }
  // Höhe über dem Horizont: steigen bei E.rise … E.attack, sinken bei der Rückkehr
  function towerLift(T, t) {
    const up = ease.out(sm(E.rise + T.d * 0.6, E.attack - 0.1 + T.d * 0.3, t));
    const sink = ease.in(sm(V.v12.gaps[0][1] - 0.6 + T.d, V.v12.gaps[0][1] + 2.2 + T.d, t));
    const shake = (sm(E.rise, E.rise + 0.2, t) * (1 - sm(E.attack + 0.2, E.attack + 0.6, t)) + sm(V.v12.gaps[0][1] - 0.6, V.v12.gaps[0][1], t) * (1 - sink)) * Math.sin(t * 61 + T.k) * 3 * U;
    return { up: up * (1 - sink), sink, shake };
  }
  function towers(g, t, ph) {
    const eyes = sm(E.attack - 0.05, E.attack + 0.12, t) * (1 - sm(V.v12.gaps[0][1] - 0.8, V.v12.gaps[0][1] + 0.2, t));
    const base = L.hor + H * 0.02;
    for (const T of TOWERS) {
      const lift = towerLift(T, t);
      if (lift.up <= 0.002) continue;
      const by = base + T.h * (1 - lift.up) * 1.02;
      g.save(); g.translate(lift.shake, 0);
      // Körper
      const gr = g.createLinearGradient(T.x - T.w / 2, 0, T.x + T.w / 2, 0);
      gr.addColorStop(0, '#120607'); gr.addColorStop(0.5, '#1d0a0a'); gr.addColorStop(1, '#0c0405');
      g.fillStyle = gr; towerShape(g, T, by); g.fill();
      // roter Kantenschein von der Sonne
      g.strokeStyle = rgba([255, 70, 40], 0.35 + 0.2 * ph.dark); g.lineWidth = 2 * U; towerShape(g, T, by); g.stroke();
      // Fenster
      const top = by - T.h, cw = T.w * 0.84 / T.cols, rh = T.h * 0.6 / T.rows;
      const wx0 = T.x - T.w * 0.42 + cw * 0.2;
      g.save(); towerShape(g, T, by); g.clip();
      X.add(g, () => {
        for (const [c, r, rr] of T.win) {
          const fl = 0.6 + 0.4 * Math.sin(t * (1 + rr * 3) + rr * 40);
          const on = clamp(eyes * 1.5 - rr) * fl * (rr > 0.6 ? 1 : 0.55);
          if (on <= 0.02) continue;
          g.globalAlpha = on * 0.8; g.fillStyle = 'rgb(255,60,40)';
          g.fillRect(wx0 + c * cw, top + T.h * 0.4 + r * rh, cw * 0.55, rh * 0.45);
        }
      });
      g.restore();
      // Augen und Maul (glühend)
      if (eyes > 0.01) {
        const ey = top + T.h * 0.22, ew = T.w * 0.16, eh = T.w * 0.07, gap = T.w * 0.13;
        const pul = 0.85 + 0.15 * Math.sin(t * 6 + T.k);
        X.add(g, () => {
          X.gl(g, S_RED, T.x, ey, T.w * 0.7, 0.8 * eyes * pul);
          for (const s of [-1, 1]) {
            const ex = T.x + s * gap;
            g.globalAlpha = eyes * pul; g.fillStyle = 'rgb(255,90,50)';
            g.beginPath(); g.moveTo(ex - s * ew * 0.6, ey - eh * 0.9); g.lineTo(ex + s * ew * 0.55, ey + eh * 0.1); g.lineTo(ex - s * ew * 0.35, ey + eh * 0.55); g.closePath(); g.fill();
            g.fillStyle = 'rgb(255,220,170)';
            g.beginPath(); g.moveTo(ex - s * ew * 0.25, ey - eh * 0.25); g.lineTo(ex + s * ew * 0.25, ey + eh * 0.12); g.lineTo(ex - s * ew * 0.1, ey + eh * 0.3); g.closePath(); g.fill();
          }
          // Maul: Fensterband mit Zähnen
          const my = top + T.h * 0.31, mw = T.w * 0.5, mh = T.w * 0.05;
          g.globalAlpha = eyes * pul * 0.9; g.fillStyle = 'rgb(255,70,40)'; g.fillRect(T.x - mw / 2, my, mw, mh);
          X.gl(g, S_RED, T.x, my + mh / 2, mw * 0.8, 0.5 * eyes);
        });
        g.globalAlpha = 1; g.fillStyle = '#120607';
        const my = top + T.h * 0.31, mw = T.w * 0.5, mh = T.w * 0.05;
        for (let k = 0; k <= 8; k++) { const xx = T.x - mw / 2 + mw * k / 8; g.beginPath(); g.moveTo(xx - mw * 0.025, my - 1); g.lineTo(xx + mw * 0.025, my - 1); g.lineTo(xx, my + mh * (k % 2 ? 0.7 : 0.45)); g.closePath(); g.fill(); }
      }
      // Antenne mit Warnlicht
      const ax = T.x + (T.top === 'blade' ? T.w * 0.1 : 0), ay = top - (T.top === 'blade' ? T.h * 0.06 : T.top === 'spire' ? T.h * 0.16 : T.h * 0.03);
      g.fillStyle = '#120607'; g.fillRect(ax - 1.5 * U, ay - T.h * 0.08, 3 * U, T.h * 0.08);
      const bl = (Math.sin(t * 3 + T.k * 1.7) > 0.6 ? 1 : 0.15) * (0.3 + 0.7 * ph.dark);
      X.add(g, () => X.gl(g, S_RED, ax, ay - T.h * 0.08, 22 * U, 0.8 * bl));
      // Risse beim Einsturz
      if (lift.sink > 0.01) {
        g.strokeStyle = rgba([255, 150, 90], 0.8 * (1 - lift.sink)); g.lineWidth = 2.5 * U;
        for (let c = 0; c < 4; c++) {
          let x = T.x + (rnd(T.k * 9 + c, 1) - 0.5) * T.w * 0.6, y = top + T.h * (0.1 + 0.2 * c);
          g.beginPath(); g.moveTo(x, y);
          for (let s = 0; s < 6; s++) { x += (rnd(T.k * 9 + c * 7 + s, 2) - 0.5) * T.w * 0.25; y += T.h * 0.06; g.lineTo(x, y); }
          g.stroke();
        }
      }
      g.restore();
      // Staub, während sie aus dem Boden steigen
      const rising = sm(E.rise + T.d * 0.6, E.rise + T.d * 0.6 + 0.3, t) * (1 - sm(E.attack + 0.3, E.attack + 2.0, t));
      if (rising > 0.01) X.smoke(g, T.x, base + H * 0.01, t * 1.6 + T.k * 5, 9, { col: [70, 22, 16], size: PORT ? 70 : 90, rise: 0.12, alpha: 0.75 * rising, wind: (T.k % 2 ? 0.5 : -0.5) });
      // Rauch aus den Türmen
      if (T.k % 2 === 0) X.smoke(g, T.x - T.w * 0.3, top + T.h * 0.16, t + T.k, 7, { col: [20, 8, 8], size: PORT ? 40 : 55, rise: 0.25, alpha: 0.5 * lift.up * (1 - lift.sink), wind: -0.4 });
      if (lift.sink > 0.01) X.smoke(g, T.x, base, t + T.k * 3, 10, { col: [90, 50, 40], size: PORT ? 60 : 80, rise: 0.18, alpha: 0.6 * Math.sin(Math.PI * Math.min(1, lift.sink * 1.2)), wind: 0.2 });
    }
  }
  // Suchscheinwerfer von den Türmen
  function searchlights(g, t, a) {
    if (a <= 0.01) return;
    X.add(g, () => {
      for (const T of TOWERS) {
        const lift = towerLift(T, t);
        const by = L.hor + H * 0.02 + T.h * (1 - lift.up) * 1.02, top = by - T.h;
        const ang = Math.PI / 2 + Math.sin(t * 0.7 + T.k * 1.9) * 0.55;
        const len = H * 1.1, sp = 0.07;
        const x = T.x, y = top + T.h * 0.12;
        const gr = g.createRadialGradient(x, y, 0, x, y, len);
        gr.addColorStop(0, 'rgba(255,120,90,0.35)'); gr.addColorStop(1, 'rgba(255,120,90,0)');
        g.globalAlpha = a * lift.up; g.fillStyle = gr;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ang - sp) * len, y + Math.sin(ang - sp) * len); g.lineTo(x + Math.cos(ang + sp) * len, y + Math.sin(ang + sp) * len); g.closePath(); g.fill();
      }
    });
  }

  // ------------------------------------------------------------ Greifarme
  const ARMS = (PORT ? [{ tw: 0, side: 1, tgt: 'house', d: 0 }, { tw: 2, side: -1, tgt: 'pole', d: 0.5 }]
    : [{ tw: 1, side: 1, tgt: 'house', d: 0 }, { tw: 3, side: -1, tgt: 'pole', d: 0.45 }, { tw: 0, side: 1, tgt: 'fountain', d: 0.9 }]);
  function armTarget(A) {
    if (A.tgt === 'house') return [HS.x - HS.w * 0.1, houseBase() - HS.wall - HS.roof * 0.4];
    if (A.tgt === 'pole') return [L.pole - L.S * 0.1, ridgeY(L.pole) - POLE.h * 0.75];
    return [L.fountain, ridgeY(L.fountain) - L.S * 0.3];
  }
  function claw(g, x, y, ang, open, s) {
    g.save(); g.translate(x, y); g.rotate(ang);
    const finger = (k, fill) => {
      const a = k * (0.3 + 0.6 * open), b = -(k || 0.6) * (0.5 - 0.35 * open);
      const cb = Math.cos(b), sb = Math.sin(b), j = s * 0.2;
      const P = (qx, qy) => [j + qx * cb - qy * sb, qx * sb + qy * cb];
      g.save(); g.rotate(a);
      // zwei Glieder, das zweite zur Mitte gekrümmt, spitze Kralle
      g.beginPath(); g.moveTo(0, -s * 0.035); g.lineTo(j, -s * 0.03);
      for (const [qx, qy] of [[s * 0.13, -s * 0.022], [s * 0.24, 0], [s * 0.12, s * 0.022]]) { const q = P(qx, qy); g.lineTo(q[0], q[1]); }
      g.lineTo(j, s * 0.03); g.lineTo(0, s * 0.035); g.closePath();
      g.fillStyle = fill; g.fill();
      g.restore();
    };
    for (const k of [-1, 0, 1]) { g.save(); g.translate(-s * 0.01, -s * 0.01); finger(k, 'rgba(255,80,50,0.55)'); g.restore(); finger(k, '#0d0405'); }
    g.fillStyle = '#0d0405'; g.beginPath(); g.ellipse(0, 0, s * 0.1, s * 0.08, 0, 0, TAU); g.fill();
    X.add(g, () => X.gl(g, S_RED, s * 0.02, 0, s * 0.22, 0.6 + 0.3 * open));
    g.restore();
  }
  function arms(g, t) {
    for (const A of ARMS) {
      const T = TOWERS[A.tw]; if (!T) continue;
      const lift = towerLift(T, t);
      const t0 = E.papers + A.d, tGrab = t0 + 1.0, tPull = tGrab + 0.35, tGone = V.v07.off - 0.3 + A.d * 0.3;
      const out = ease.inOut(sm(t0, tGrab, t)) * (1 - ease.inOut(sm(tPull, tPull + 1.4, t)) * 0.65) * (1 - sm(tGone, tGone + 1.2, t));
      if (out <= 0.01 || lift.up < 0.5) continue;
      const by = L.hor + H * 0.02 + T.h * (1 - lift.up) * 1.02, top = by - T.h;
      const root = [T.x + A.side * T.w * 0.42, top + T.h * 0.42];
      const tgt = armTarget(A);
      const rest = [root[0] + A.side * W * 0.04, root[1] + H * 0.02];
      const tx = lerp(rest[0], tgt[0], out), ty = lerp(rest[1], tgt[1], out) + Math.sin(t * 2.3 + A.d) * 6 * U;
      const l1 = Math.hypot(tgt[0] - root[0], tgt[1] - root[1]) * 0.62, l2 = l1;
      const J = F.ik(root[0], root[1], tx, ty, l1, l2, -A.side);
      const k = PORT ? 1.2 : 1;
      const seg = (a, b, w0, w1) => {
        const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(ang), ny = Math.cos(ang);
        g.beginPath(); g.moveTo(a[0] + nx * w0, a[1] + ny * w0); g.lineTo(b[0] + nx * w1, b[1] + ny * w1);
        g.lineTo(b[0] - nx * w1, b[1] - ny * w1); g.lineTo(a[0] - nx * w0, a[1] - ny * w0); g.closePath();
      };
      // rote Kante (Gegenlicht), dann der dunkle Arm
      g.globalAlpha = 1; g.fillStyle = 'rgba(255,80,50,0.55)';
      seg(root, J.j, 17 * U * k, 13 * U * k); g.fill(); seg(J.j, J.e, 13 * U * k, 9 * U * k); g.fill();
      g.fillStyle = '#0d0405';
      seg(root, J.j, 14 * U * k, 10.5 * U * k); g.fill(); seg(J.j, J.e, 10.5 * U * k, 7 * U * k); g.fill();
      // Kolben entlang des Oberarms
      g.strokeStyle = '#0d0405'; g.lineWidth = 5 * U * k; g.lineCap = 'round';
      g.beginPath(); g.moveTo(lerp(root[0], J.j[0], 0.15), lerp(root[1], J.j[1], 0.15) - 22 * U * k); g.lineTo(lerp(J.j[0], J.e[0], 0.25), lerp(J.j[1], J.e[1], 0.25) - 16 * U * k); g.stroke();
      g.fillStyle = '#0d0405'; g.beginPath(); g.arc(J.j[0], J.j[1], 20 * U * k, 0, TAU); g.fill();
      g.beginPath(); g.arc(root[0], root[1], 22 * U * k, 0, TAU); g.fill();
      // rote Lämpchen an den Gelenken
      X.add(g, () => { X.gl(g, S_RED, J.j[0], J.j[1], 34 * U * k, 0.8); X.gl(g, S_RED, root[0], root[1], 34 * U * k, 0.8); });
      const ang = Math.atan2(J.e[1] - J.j[1], J.e[0] - J.j[0]);
      const open = 1 - sm(tGrab - 0.15, tGrab + 0.1, t);
      claw(g, J.e[0], J.e[1], ang, open, 190 * U * k);
    }
  }

  // ------------------------------------------------------------ Aufträge (Papiere)
  const PAPER_N = PORT ? 26 : 38;
  const PAPERS = Array.from({ length: PAPER_N }, (_, k) => {
    const src = k % 4 === 0 ? [HS.x + (rnd(k, 1) - 0.5) * HS.w, houseBase() - HS.wall * rnd(k, 2)]
      : [rnd(k, 3) * W, L.vil - rnd(k, 4) * 0.03 * H];
    const tw = TOWERS[Math.floor(rnd(k, 5) * TOWERS.length)];
    return { k, src, tw, d: rnd(k, 6), spin: (rnd(k, 7) - 0.5) * 8, side: rnd(k, 8) > 0.5 ? 1 : -1 };
  });
  function paperQuad(g, x, y, s, ang, a, glowK) {
    g.save(); g.translate(x, y); g.rotate(ang); g.globalAlpha = a;
    if (glowK > 0.01) X.add(g, () => X.gl(g, S_WARM, 0, 0, s * 2.2, 0.45 * glowK * a));
    g.fillStyle = 'rgb(250,240,222)'; g.fillRect(-s * 0.36, -s * 0.5, s * 0.72, s);
    g.fillStyle = 'rgba(80,60,50,0.6)';
    for (let r = 0; r < 4; r++) g.fillRect(-s * 0.26, -s * 0.34 + r * s * 0.17, s * (r === 0 ? 0.36 : 0.52), s * 0.05);
    g.fillStyle = 'rgba(239,74,67,0.9)'; g.fillRect(-s * 0.26, s * 0.3, s * 0.14, s * 0.06);
    g.restore();
  }
  function papers(g, t) {
    const s = (PORT ? 40 : 44) * U;
    for (const p of PAPERS) {
      const T = p.tw, lift = towerLift(T, t);
      const by = L.hor + H * 0.02 + T.h * (1 - Math.max(lift.up, 0.98)) * 1.02, mouth = [T.x, by - T.h * 0.69];
      // weg: E.papers … v07-Pause; zurück: ab tPapersBack
      const t0 = E.papers + 0.3 + p.d * 2.2, t1 = t0 + 1.4;
      const r0 = tPapersBack + p.d * 2.0, r1 = r0 + 1.5;
      let u, a;
      if (t < r0 - 0.01) { u = sm(t0, t1, t); a = u > 0 && u < 1 ? 1 : 0; }
      else { u = 1 - sm(r0, r1, t); a = u > 0 && u < 1 ? 1 : 0; }
      if (a === 0) continue;
      const ctl = [lerp(p.src[0], mouth[0], 0.5) + p.side * W * 0.12, Math.min(p.src[1], mouth[1]) - H * 0.12];
      const e = ease.inOut(u);
      const x = (1 - e) * (1 - e) * p.src[0] + 2 * (1 - e) * e * ctl[0] + e * e * mouth[0] + Math.sin(t * 3 + p.k) * 8 * U;
      const y = (1 - e) * (1 - e) * p.src[1] + 2 * (1 - e) * e * ctl[1] + e * e * mouth[1];
      const sz = s * (1 - 0.55 * e) * (0.8 + 0.4 * rnd(p.k, 9));
      // Spur: zwei blasse Kopien an früheren Stellen der Bahn
      const back = t > r0 ? 1 : -1;
      for (const [du, al] of [[0.07, 0.18], [0.035, 0.32]]) {
        const e2 = ease.inOut(clamp(u + back * du));
        const x2 = (1 - e2) * (1 - e2) * p.src[0] + 2 * (1 - e2) * e2 * ctl[0] + e2 * e2 * mouth[0], y2 = (1 - e2) * (1 - e2) * p.src[1] + 2 * (1 - e2) * e2 * ctl[1] + e2 * e2 * mouth[1];
        paperQuad(g, x2, y2, sz, p.spin * e2, al * clamp(Math.sin(Math.PI * u) * 3), 0);
      }
      paperQuad(g, x, y, sz, p.spin * e + Math.sin(t * 4 + p.k) * 0.4, clamp(Math.sin(Math.PI * u) * 3), t > r0 ? 1 : 0.6);
    }
  }

  // ------------------------------------------------------------ Szene
  function townScene(t) {
    const g = RV.cx();
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    const ph = phase(t);
    sky(g, t, ph);
    sun(g, t, ph);
    clouds(g, t, ph);
    mountains(g, 'far', ph);
    searchlights(g, t, ph.attack);
    towers(g, t, ph);
    mountains(g, 'near', ph);
    const lights = (1 - ph.empty) * (1 - 0.35 * ph.attack) * sm(E.ring, E.ring + 2, t) + ph.back * sm(tStand, tCheer + 1, t);
    village(g, t, ph, Math.min(1, lights));
    // Dunst/Rauch zwischen Türmen und Hügel, damit die Figuren lesbar bleiben
    if (ph.attack > 0.01) {
      const hz = g.createLinearGradient(0, L.hor - H * 0.12, 0, L.ridge);
      hz.addColorStop(0, 'rgba(160,30,20,0)'); hz.addColorStop(0.6, `rgba(170,40,24,${0.45 * ph.attack})`); hz.addColorStop(1, `rgba(120,20,14,${0.3 * ph.attack})`);
      g.globalAlpha = 1; g.fillStyle = hz; g.fillRect(0, L.hor - H * 0.12, W, L.ridge - L.hor + H * 0.12);
    }
    ridge(g, t);
    // Handwerk: Zustand der vier Arbeiten
    const workOn = sm(E.ring + 0.3, E.ring + 1.5, t) * (1 - sm(E.turn + 0.3, E.turn + 1.2, t)) + sm(tWork, tWork + 1, t);
    const glowOn = (1 - ph.empty * 0.85) * (1 - ph.attack * 0.4);
    const paintH = sm(E.ring + 0.5, V.v05.off, t);
    house(g, t, ph, lights, { h: paintH, w: 0.4 + 0.6 * paintH, glow: glowOn * 0.8 });
    fountain(g, t, workOn * (1 - ph.empty));
    pole(g, t, sm(E.ring + 0.8, V.v05.off - 0.5, t) * (1 - ph.empty) * (0.7 + 0.3 * (1 - ph.attack)) + sm(tCheer, tCheer + 1.2, t) * ph.back);
    tilePath(g, t, 1 + 6 * sm(E.ring + 0.5, E.turn + 0.2, t), glowOn);
    g.globalAlpha = 1;
    arms(g, t);
    g.globalAlpha = 1;
    // die vier
    for (const c of CREW) {
      const pose = crewPose(c, t), pl = crewPlace(c, t);
      F.figure(g, c.ch, pose, pl, { t, halo: [[255, 190, 120], 0.35 * (1 - ph.dark) + 0.25, 14 * U], wind: 0.25 + 0.5 * ph.dark,
        rim: ph.attack > 0.05 ? [[255, 80, 50], 0.85 * ph.attack, 2.5 * U, -1.5 * U] : null });
    }
    papers(g, t);
    // Schockwelle beim Angriff
    const sw = pulse(t, E.attack, 0.5);
    if (sw > 0.01) X.add(g, () => X.gl(g, S_RED, W / 2, L.hor - H * 0.2, Math.max(W, H) * (0.4 + 0.8 * (1 - sw)), 0.5 * sw));
  }

  RV.town = { L, ridgeY, phase, townScene, TOWERS, towerLift, sky, sun, clouds, mountains, village, ridge, paperQuad, lerpPose, seq, POSES };
})(window.RV);
