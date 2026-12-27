/* One mini boss for every level. */
(function () {
  'use strict';
  const { TAU, clamp } = LS.util;
  const { P, piece, fill, line, disc, dot, slab, at, limb, light, dark, oval, box } = LS.paint;
  const { legs, body, hand, ik } = LS.rig;
  const { straw, STRAW, STRAWD, weave, tallow, boar } = LS.artParts;
  const B = {};

  /* ---- 1. Big Neep ---- */
  B.bigneep = {
    kind: 'swing', rest: { n: [.3, .4, 2.35], f: [.5, .6, 0] }, box: { x: -88, y: -214, w: 200, h: 224 },
    draw(c, p) {
      const sack = '#8b6b4d', skin = '#f3e6cf';
      const foot = (k, col) => piece(k, 'M-12 -10 L11 -10 C13 -2 24 -2 24 6 L-14 6 Z', col, { w: 2 });
      limb(c, 16, -36, p.legF * .7, p.kneeF * .7, 15, 14, 21, 18, dark('#6d5647', .2), dark('#6d5647', .2), k => foot(k, '#3a2630')); limb(c, -17, -36, p.legN * .7, p.kneeN * .7, 15, 14, 23, 20, '#6d5647', '#6d5647', k => foot(k, '#4a3230'));
      body(c, p, 36, () => {
        limb(c, 38, -86, p.armF[0], p.armF[1], 23, 21, 21, 20, dark(sack, .2), dark(skin, .22), k => { disc(k, 0, 4, 15, 14, '#cbb3cf', { s: .3 }); line(k, 'M-6 10 L-5 16 M1 12 L1 17 M8 9 L9 15', '#a98bac', 2); });
        piece(c, 'M-36 -100 C-54 -76 -50 -44 -46 -24 C-20 -10 24 -10 48 -24 C52 -46 54 -78 34 -100 Z', sack, { s: .36, dx: 9, dy: 6, w: 3 });
        // barrel-hoop belt, patches, buckle made from a cart hub
        line(c, 'M-48 -46 Q0 -28 50 -47', '#4a3230', 13); line(c, 'M-48 -46 Q0 -28 50 -47', '#6d7284', 8); disc(c, 5, -37, 13, 13, '#e0a83a', { l: .7 }); disc(c, 5, -37, 5, 5, '#4a3230', { l: .2 }); for (let i = 0; i < 6; i++) line(c, `M5 -37 l${Math.cos(i * 1.047) * 11} ${Math.sin(i * 1.047) * 11}`, '#8a5a24', 2.2);
        slab(c, 14, -84, 22, 19, '#b85a3b', 1); line(c, 'M12 -86 l5 5 M38 -86 l-5 5 M12 -63 l5 -5 M38 -63 l-5 -5 M24 -87 l0 5 M24 -62 l0 -5', '#f5ead2', 2); slab(c, -36, -76, 17, 17, '#5f7d5a', 1); line(c, 'M-38 -70 l5 0 M-21 -70 l5 0 M-28 -78 l0 5 M-28 -61 l0 5', '#f5ead2', 2);
        at(c, 3, -96, p.head, () => {
          // crown of leaves
          const leaf = (a, L, col) => { c.save(); c.translate(1, -66); c.rotate(a); piece(c, `M0 6 C-15 ${-L * .35} -11 ${-L * .8} 0 ${-L} C11 ${-L * .8} 15 ${-L * .35} 0 6 Z`, col, { s: .32, w: 2 }); line(c, `M0 4 L0 ${-L * .8}`, '#cfe08a', 2); c.restore(); };
          leaf(-1.05, 36, '#4f7d34'); leaf(1.05, 36, '#4f7d34'); leaf(-.6, 44, '#6b9a41'); leaf(.62, 44, '#6b9a41'); leaf(0, 40, '#7fae48');
          piece(c, 'M-47 -30 C-51 -60 -24 -72 2 -72 C30 -72 54 -60 50 -30 C47 -6 26 2 12 4 C5 6 3 14 -2 19 C-5 11 -7 5 -16 2 C-34 -4 -45 -12 -47 -30 Z', skin, { s: .28, dx: 8, dy: 6, w: 3, in: k => { fill(k, 'M-60 -36 C-36 -26 -26 -42 -8 -36 C10 -30 26 -42 60 -32 L60 -80 L-60 -80 Z', '#9c4680'); fill(k, 'M-60 -54 C-26 -46 20 -60 60 -50 L60 -80 L-60 -80 Z', '#b85f95'); line(k, 'M-38 -56 Q-18 -70 8 -68', '#e8a9c9', 4); line(k, 'M-40 -22 q8 3 14 0 M-34 -14 q7 3 12 0', '#d8c3a4', 2.4); } });
          fill(c, 'M-10 -36 L14 -27 L5 -17 C-6 -17 -12 -27 -10 -36 Z M46 -36 L25 -27 L31 -17 C42 -17 47 -27 46 -36 Z', '#3a1d2c'); dot(c, 5, -24, 3.2, '#ffcf4d'); dot(c, 32, -24, 3.2, '#ffcf4d');
          // root moustache and carved teeth
          fill(c, 'M-4 -9 C10 -15 32 -15 44 -9 C42 5 28 10 19 10 C6 10 -4 4 -4 -9 Z', '#3a1d2c'); fill(c, 'M2 -11 L9 -12.4 L6 -4 Z M15 -13 L23 -13 L19 -4.6 Z M29 -12.6 L37 -11 L32 -4 Z M8 9 L15 10 L12 3 Z M24 10 L32 7.6 L27 2.6 Z', '#fff3d8');
          line(c, 'M18 -14 C8 -22 -8 -16 -20 -20 M18 -14 C6 -16 -8 -8 -18 -10 M21 -14 C32 -22 44 -15 54 -19 M21 -14 C34 -16 44 -8 53 -9', '#e2d0ae', 4.4); line(c, 'M18 -14 C8 -22 -8 -16 -20 -20 M21 -14 C32 -22 44 -15 54 -19', '#b99a78', 1.4);
          disc(c, -45, -20, 5, 6, '#e6ad3a', { l: .7 });
        });
        limb(c, -39, -84, p.armN[0], p.armN[1], 25, 22, 23, 22, sack, '#d8c3da', k => {
          at(k, 0, 6, p.armN[2], () => { piece(k, 'M-7 -18 L-11 40 C-20 56 -14 78 0 78 C16 78 20 58 12 40 L7 -18 Z', '#7a4a2c', { s: .38, dx: 5, w: 2.4 }); line(k, 'M-6 44 l7 7 M5 38 l5 9 M-4 62 l8 3 M-5 0 L-7 30', '#4f2c20', 2.6); for (const [x, y, a] of [[-13, 52, 1.9], [14, 46, -1.9], [-10, 68, 2.3], [12, 66, -2.3]]) { k.save(); k.translate(x, y); k.rotate(a); piece(k, 'M-4 0 L0 13 L4 0 Z', '#c9ccd6', { l: .7, w: 1.2 }); k.restore(); } });
          disc(k, 0, 5, 17, 16, '#e3cfe3', { s: .3, w: 2.4 }); line(k, 'M-8 12 L-7 18 M0 14 L0 20 M8 12 L8 18', '#a98bac', 2.4);
        });
      });
    }
  };

  /* ---- 2. The Weathercock ---- */
  B.weathercock = {
    kind: 'peck', box: { x: -98, y: -206, w: 204, h: 216 },
    draw(c, p) {
      const pat = '#3f8f86', rust = '#b5562c', iron = '#454a63', walk = p.anim === 'walk', atk = p.anim === 'attack' ? Math.sin(Math.min(1, p.k * 1.3) * Math.PI) : 0;
      const hop = walk ? Math.abs(p.sway) * 11 : 0;
      c.save(); c.translate(0, -hop);
      // pole and compass arms
      line(c, 'M0 0 L0 -58', '#2b2c42', 9); line(c, 'M0 0 L0 -58', '#767d96', 4); const t = walk ? p.k * TAU : .5 + p.sway * .12, ex = Math.cos(t), ey = Math.sin(t) * .34;
      for (const [m, ch] of [[1, 'E'], [-1, 'W']]) { line(c, `M0 -24 L${38 * ex * m} ${-24 + 38 * ey * m}`, '#2b2c42', 5); }
      for (const [m, ch] of [[1, 'S'], [-1, 'N']]) { line(c, `M0 -24 L${-34 * Math.sin(t) * m} ${-24 + 34 * Math.cos(t) * .34 * m}`, '#2b2c42', 5); }
      c.fillStyle = '#e6ad3a'; c.font = '700 17px Grenze, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('E', 38 * ex, -24 + 38 * ey); c.fillText('W', -38 * ex, -24 - 38 * ey); disc(c, 0, -24, 6, 6, '#e6ad3a', { l: .7 }); disc(c, 0, 0, 10, 4.4, '#2b2c42', { l: .4 });
      c.translate(0, -56); c.rotate(atk * .42 + (walk ? p.sway * .05 : p.sway * .02));
      // tail plates
      for (const [a, L, col] of [[-1.25, 78, iron], [-.95, 86, rust], [-.62, 88, pat], [-.3, 78, iron]]) { c.save(); c.translate(-24, -26); c.rotate(a); piece(c, `M-7 6 C-18 ${-L * .5} -14 ${-L} 6 ${-L - 4} C14 ${-L * .8} 4 ${-L * .4} 9 4 Z`, col, { s: .38, l: .6, w: 2 }); line(c, `M0 0 C-7 ${-L * .5} -4 ${-L * .8} 3 ${-L * .92}`, dark(col, .4), 1.6); c.restore(); }
      // body in riveted plates
      piece(c, 'M-40 -30 C-44 -4 -20 14 6 12 C34 10 46 -12 44 -38 C44 -54 38 -66 30 -74 L8 -58 C-4 -50 -30 -52 -40 -30 Z', pat, { s: .38, l: .6, dx: 8, dy: 6, w: 3 });
      piece(c, 'M-34 -28 C-30 -40 -8 -42 10 -36 C20 -30 16 -12 4 -4 C-12 2 -36 -6 -34 -28 Z', rust, { s: .36, l: .5, w: 2.4 }); line(c, 'M-26 -24 Q-10 -30 8 -26 M-22 -15 Q-8 -20 8 -16', dark(rust, .4), 2); for (const [x, y] of [[-28, -28], [-14, -37], [4, -33], [8, -12], [-8, -4], [-24, -12], [30, -10], [34, -30], [20, 4], [-2, 8]]) dot(c, x, y, 2, '#d7dbe2');
      // neck hackle and head
      c.save(); c.translate(26, -66); c.rotate(-atk * .1 + p.sway * .03);
      piece(c, 'M-20 14 L-14 -4 L-20 -8 L-9 -22 L10 -26 L20 -10 L14 -2 L20 6 L10 8 L10 18 L0 10 L-6 20 Z', iron, { s: .34, l: .6, w: 2 });
      piece(c, 'M-12 -46 C-26 -50 -24 -66 -14 -62 C-14 -76 2 -78 4 -64 C12 -74 26 -66 20 -52 L10 -40 Z', '#cf3f34', { s: .34, l: .5, w: 2.2 });
      piece(c, 'M-15 -24 C-20 -42 -4 -52 9 -48 C22 -46 26 -34 22 -24 C16 -14 -8 -12 -15 -24 Z', pat, { s: .36, l: .65, dx: 5, w: 2.4 });
      piece(c, 'M20 -42 L46 -33 L21 -29 Z', '#e6ad3a', { s: .34, l: .7, w: 1.8 }); if (atk > .25) piece(c, 'M19 -29 L38 -23 L18 -22 Z', '#c98a2c', { w: 1.2 }); piece(c, 'M12 -24 C20 -24 20 -10 14 -8 C8 -10 8 -20 12 -24 Z', '#cf3f34', { w: 1.6 });
      disc(c, 9, -37, 6.4, 6.4, '#2b2c42', { l: .5 }); dot(c, 10, -37, 3.6, '#ffd95e'); dot(c, 11.2, -36.6, 1.6, '#7a1f2b'); line(c, 'M0 -46 L17 -42', '#2b2c42', 3.4);
      c.restore(); c.restore();
    }
  };

  /* ---- 3. The Runaway Millstone ---- */
  B.millstone = {
    kind: 'roll', box: { x: -72, y: -140, w: 148, h: 148 },
    draw(c, p) {
      const turn = p.anim === 'walk' ? p.k * TAU : p.anim === 'attack' ? p.k * TAU * 1.5 : p.sway * .05;
      c.save(); c.translate(0, -62);
      disc(c, 9, 0, 57, 61, '#6f6675', { s: .4, l: .3 });
      piece(c, oval(0, 0, 57, 61), '#b9ae9f', { s: .34, l: .6, dx: 9, dy: 8, w: 3.4, in: k => {
        k.save(); k.rotate(turn);
        for (let i = 0; i < 12; i++) { k.save(); k.rotate(i / 12 * TAU); line(k, 'M0 -26 Q7 -40 3 -58', '#8d8279', 3); line(k, 'M2 -26 Q9 -40 5 -58', '#d7cdbb', 1.6); k.restore(); }
        disc(k, 0, 0, 27, 28, '#a89c8f', { s: .3, l: .5, w: 2.4 });
        fill(k, 'M-17 -10 L-3 -4 L-10 4 C-17 4 -20 -4 -17 -10 Z M17 -10 L4 -4 L10 4 C17 4 20 -4 17 -10 Z', '#3a2a34'); dot(k, -9, -2, 2.6, '#ff9a3c'); dot(k, 10, -2, 2.6, '#ff9a3c');
        fill(k, 'M-15 11 L-9 9 L-5 13 L0 9 L5 13 L9 9 L15 11 C10 22 -10 22 -15 11 Z', '#3a2a34'); line(k, 'M-19 -17 L-3 -11 M19 -17 L4 -11', '#6f6675', 4);
        line(k, 'M24 -34 L32 -26 L28 -18 L38 -12 M-40 18 L-30 24 L-34 34', '#6f6675', 2.4);
        k.restore();
        // moss clings to the shaded side
        fill(k, 'M-44 40 C-30 34 -18 48 0 44 C18 50 34 38 50 42 L50 70 L-50 70 Z', 'rgba(107,154,65,.55)');
      } });
      c.strokeStyle = '#565d73'; c.lineWidth = 5; c.beginPath(); c.ellipse(0, 0, 54.5, 58.5, 0, 0, TAU); c.stroke(); c.strokeStyle = '#9aa4b4'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(-1, -1, 54.5, 58.5, 0, Math.PI * .9, Math.PI * 1.7); c.stroke();
      c.restore();
    }
  };

  /* ---- 4. Baron Bramble ---- */
  B.baron = {
    kind: 'thrust', rest: { n: [.2, .55, 2.75], f: [.6, .8, 1] }, box: { x: -92, y: -212, w: 220, h: 222 },
    draw(c, p) {
      const hedge = '#4f7d3a', lit = '#77a548', rose = '#c9304f', thorn = '#6b4a34';
      const bush = (k, x, y, r, col, n = 9) => { k.save(); k.translate(x, y); const d = new Path2D(); for (let i = 0; i <= n; i++) { const a = i / n * TAU, b = (i - .5) / n * TAU; if (!i) d.moveTo(Math.cos(a) * r, Math.sin(a) * r * .92); else d.quadraticCurveTo(Math.cos(b) * r * 1.26, Math.sin(b) * r * 1.16, Math.cos(a) * r, Math.sin(a) * r * .92); } piece(k, d, col, { s: .36, l: .4, dx: r * .18, dy: r * .14, w: 2 }); for (let i = 0; i < r * .7; i++) { const a = i * 2.4, q = r * .82 * Math.sqrt((i + .5) / (r * .7)); line(k, `M${Math.cos(a) * q - 2} ${Math.sin(a) * q} q2 -3 4 0`, i % 2 ? dark(col, .28) : light(col, .3), 1.6); } k.restore(); };
      const roseAt = (k, x, y, r) => { disc(k, x, y, r, r * .94, rose, { s: .34, l: .4, w: 1.4 }); line(k, `M${x - r * .5} ${y} q${r * .5} ${-r * .8} ${r} 0 M${x - r * .3} ${y + r * .25} q${r * .3} ${-r * .5} ${r * .6} 0`, '#7d1634', 1.5); };
      const boot = (k, col) => piece(k, 'M-9 -8 L8 -8 C10 -2 19 -1 19 6 L-11 6 Z', col, { w: 1.6 });
      limb(c, 12, -46, p.legF, p.kneeF, 20, 18, 14, 13, dark(hedge, .24), dark(thorn, .2), k => boot(k, '#4a3230')); limb(c, -13, -46, p.legN, p.kneeN, 20, 18, 16, 14, hedge, thorn, k => boot(k, '#5d3a2c'));
      body(c, p, 46, () => {
        piece(c, `M-14 -116 C-46 -98 -54 ${-60 + p.sway * 3} -62 ${-26 + p.sway * 5} L-48 ${-32 + p.sway * 4} L-42 -16 L-30 -28 L-20 -14 L-6 -30 Z`, rose, { s: .38, l: .4, dx: 6, w: 2.4 });
        limb(c, 27, -106, p.armF[0], p.armF[1], 21, 18, 14, 13, dark(hedge, .24), dark(hedge, .24), k => {
          k.save(); k.rotate(p.armF[0] + p.armF[1]); k.translate(6, 2); piece(k, 'M-24 -28 C-8 -34 14 -34 28 -28 C32 0 20 24 2 38 C-16 24 -28 0 -24 -28 Z', '#7a5a3a', { s: .36, dx: 6, w: 2.4 }); line(k, 'M-24 -28 C-8 -34 14 -34 28 -28 C32 0 20 24 2 38 C-16 24 -28 0 -24 -28 Z', lit, 5);
          for (let i = 0; i < 9; i++) { const a = -2.6 + i * .66; k.save(); k.translate(2 + Math.cos(a) * 27, 0 + Math.sin(a) * 31); k.rotate(a + 1.57); fill(k, 'M-3 2 L0 -9 L3 2 Z', '#fff3d8'); k.restore(); } roseAt(k, 2, -2, 14); k.restore();
        });
        bush(c, 0, -62, 27, dark(hedge, .06), 10); bush(c, 0, -92, 31, hedge, 11); line(c, 'M-26 -106 C-10 -90 4 -104 20 -84 C28 -76 14 -66 -4 -72 C-20 -76 -26 -66 -18 -56', thorn, 5); line(c, 'M-26 -106 C-10 -90 4 -104 20 -84', light(thorn, .3), 1.5);
        for (const [x, y] of [[-14, -98], [14, -90], [-12, -70]]) { fill(c, `M${x - 3} ${y} l3 -9 l3 9 Z`, '#fff3d8'); } line(c, 'M-27 -54 Q0 -42 28 -55', '#4a3230', 7); roseAt(c, 2, -48, 7.4);
        bush(c, -28, -108, 16, lit, 8); bush(c, 28, -110, 14, hedge, 8);
        at(c, 3, -116, p.head, () => {
          piece(c, 'M-22 0 C-28 -28 -20 -46 2 -46 C24 -46 32 -28 26 0 C14 8 -12 8 -22 0 Z', '#6d7560', { s: .4, l: .6, dx: 6, w: 2.4 }); fill(c, 'M-8 -28 L28 -28 L26 -14 L4 -14 L-2 -20 Z', '#1f2a1c'); fill(c, 'M3 -25 L13 -21 L6 -17 Z M26 -25 L17 -21 L23 -17 Z', '#ff6a4d'); line(c, 'M12 -12 L12 4 M18 -12 L18 3 M6 -11 L6 4', '#3a4433', 2.4); line(c, 'M-22 -32 Q2 -40 27 -32', lit, 4);
          bush(c, -14, -46, 11, hedge, 7); bush(c, 4, -52, 13, lit, 8); bush(c, 20, -45, 10, hedge, 7); roseAt(c, 6, -62, 10); roseAt(c, -9, -56, 6.4); piece(c, 'M-2 -56 C-12 -62 -16 -70 -12 -74 C-4 -72 0 -66 0 -58 Z', lit, { w: 1.2 });
        });
        limb(c, -29, -104, p.armN[0], p.armN[1], 22, 19, 16, 15, hedge, hedge, k => {
          at(k, 0, 3, p.armN[2], () => { line(k, 'M0 -44 L0 72', '#3f2a24', 9); line(k, 'M0 -44 L0 72', thorn, 5.4); for (const y of [-30, -12, 22, 40, 56]) { fill(k, `M2 ${y} l9 -3 l-8 8 Z M-2 ${y + 7} l-9 -3 l8 8 Z`, '#fff3d8'); } piece(k, 'M-8 68 L0 100 L8 68 Z', '#c9ccd6', { s: .38, l: .8, w: 1.8 }); piece(k, 'M-14 62 C-6 70 6 70 14 62 L10 74 L-10 74 Z', '#e6ad3a', { l: .7 }); });
          disc(k, 0, 3, 10, 10, thorn, { w: 1.8 });
        });
      });
    }
  };

  /* ---- 5. The Rook Queen (flies) ---- */
  B.rookqueen = {
    kind: 'fly', fly: 1, box: { x: -132, y: -122, w: 268, h: 228 },
    draw(c, p) {
      const ink = '#2e2742', hi = '#5d4c86', f = Math.cos(p.k * TAU), wy = f * 48;
      c.save(); c.translate(0, -f * 5);
      const wing = (x, y, m, col) => { const Q = (a, b) => `${x - a * m} ${y - wy * b[0] + b[1]}`; piece(c, `M${x} ${y} C${Q(20, [.45, -14])} ${Q(56, [1, -20])} ${Q(88, [1, -4])} L${Q(76, [.95, 10])} L${Q(80, [.9, 24])} L${Q(64, [.8, 20])} L${Q(64, [.7, 36])} L${Q(47, [.6, 28])} L${Q(43, [.5, 44])} L${Q(29, [.38, 31])} L${Q(20, [.25, 42])} L${x + 10 * m} ${y + 22} Z`, col, { s: .36, l: .35, dx: 5, dy: 5, w: 2.6 }); line(c, `M${Q(14, [.3, 6])} L${Q(62, [.9, 6])} M${Q(12, [.25, 14])} L${Q(50, [.7, 16])}`, hi, 2); };
      wing(12, -10, .82, dark(ink, .3));
      // lace train
      piece(c, 'M-26 4 L-86 -20 L-78 -6 L-92 0 L-78 8 L-86 22 L-70 20 L-68 34 L-54 22 L-22 20 Z', '#4b2f63', { s: .34, l: .4, w: 2.2 }); for (const [x, y] of [[-70, -6], [-74, 8], [-58, 14], [-54, 0], [-62, 24]]) disc(c, x, y, 3.4, 3.4, ink, { l: .2, w: 1 });
      piece(c, 'M-40 4 C-34 -24 8 -32 32 -18 C44 -2 26 26 -4 28 C-26 28 -42 20 -40 4 Z', ink, { l: .3, dx: 6, dy: 6, w: 3 }); line(c, 'M-20 12 Q-8 20 6 16 M-14 2 Q2 10 16 4 M-26 2 Q-22 8 -16 10', hi, 2.4);
      line(c, 'M-6 26 L-10 40 M8 26 L6 40', '#c9803a', 4); line(c, 'M-10 40 l-7 4 M-10 40 l0 7 M-10 40 l7 4 M6 40 l-7 4 M6 40 l0 7 M6 40 l7 4', '#c9803a', 3);
      piece(c, 'M8 -14 C6 -44 32 -52 48 -40 C60 -30 56 -8 40 -2 C26 2 10 2 8 -14 Z', ink, { l: .32, dx: 5, w: 2.6 });
      // pearls, crown, veil
      for (let i = 0; i < 9; i++) { const a = 2.75 - i * .27; disc(c, 26 + Math.cos(a) * 23, -12 + Math.sin(a) * 18, 4, 4, '#f3ecdf', { s: .26, w: 1 }); } disc(c, 26, 12, 6, 7, '#c9304f', { l: .6, w: 1.4 });
      piece(c, `M10 -44 C-8 -46 -24 ${-34 + f * 3} -34 ${-14 + f * 5} L-24 ${-12 + f * 4} L-20 -2 L-10 -10 L6 -18 Z`, '#8a6bb0', { s: .26, l: .4, w: 1.6 });
      c.save(); c.translate(26, -46); c.rotate(-.18); piece(c, 'M-19 6 L-23 -18 L-11 -6 L-4 -26 L5 -7 L16 -22 L18 5 C8 10 -10 10 -19 6 Z', '#e6ad3a', { s: .36, l: .75, w: 2 }); for (const [x, y] of [[-23, -19], [-4, -27], [16, -23]]) disc(c, x, y, 3.4, 3.4, '#c9304f', { l: .6, w: 1 }); line(c, 'M-18 3 Q0 8 17.6 2', '#a8742a', 2.4); c.restore();
      piece(c, 'M50 -34 C66 -34 78 -24 84 -14 C70 -20 60 -18 50 -18 Z', '#d8b56a', { s: .36, l: .6, w: 2 }); fill(c, 'M50 -21 L72 -18 L50 -13 Z', '#8a5c2c');
      disc(c, 40, -28, 7.6, 7, '#f3ecdf', { w: 1.2 }); dot(c, 41.6, -27.4, 4, '#c9304f'); dot(c, 42.4, -27, 1.8, '#1b1022'); line(c, 'M30 -38 L49 -33', '#140c1c', 4); line(c, 'M29 -33 l-5 -4 M31 -36 l-3 -5', '#140c1c', 1.8);
      wing(-6, -8, 1, light(ink, .08)); c.restore();
    }
  };

  /* ---- 6. Old Tallow ---- */
  B.oldtallow = tallow(true);

  /* ---- 7. The Thresher ---- */
  B.thresher = {
    kind: 'machine', box: { x: -104, y: -176, w: 220, h: 186 },
    draw(c, p) {
      const wood = '#a35f34', red = '#b8392f', iron = '#5b6178', run = p.anim !== 'idle', spin = p.k * TAU * (p.anim === 'attack' ? 2 : 1), jig = run ? Math.sin(p.k * TAU * 2) * 1.6 : 0;
      const wheel = (x, r, col) => { c.save(); c.translate(x, -r); disc(c, 0, 0, r, r, '#3a2a34', { l: .2 }); disc(c, 0, 0, r - 4, r - 4, col, { s: .3, l: .5, w: 2 }); c.save(); c.rotate(p.anim === 'walk' ? p.k * TAU / 2 : 0); for (let i = 0; i < 8; i++) { c.rotate(TAU / 8); line(c, `M0 0 L0 ${-r + 5}`, '#3a2a34', 3); } c.restore(); disc(c, 0, 0, r * .28, r * .28, iron, { l: .6, w: 1.4 }); c.restore(); };
      wheel(46, 22, dark(wood, .2)); c.save(); c.translate(0, jig);
      // chimney, hopper, driver
      piece(c, 'M-62 -88 L-64 -136 L-46 -136 L-44 -88 Z', iron, { s: .4, l: .6, w: 2 }); piece(c, 'M-70 -136 L-40 -136 L-44 -147 L-66 -147 Z', dark(iron, .2), { l: .5, w: 1.8 }); for (const [x, y, r] of [[-56, -154, 6], [-64, -163, 8]]) { disc(c, x + p.sway * 2, y, r, r * .9, '#cfc5c9', { s: .2, w: 1.2 }); }
      piece(c, 'M-22 -90 L-34 -128 L22 -128 L12 -90 Z', '#c9934a', { s: .36, w: 2.2 }); line(c, 'M-31 -118 L19 -118 M-28 -106 L16 -106', '#8a5a2c', 2.4); for (let i = 0; i < 9; i++) line(c, `M${-30 + i * 6} -127 l${(i % 3 - 1) * 4} -13`, i % 2 ? STRAW : STRAWD, 3);
      c.save(); c.translate(-6, -132); piece(c, 'M-9 4 C-12 -8 -10 -16 -8 -20 L8 -20 C10 -14 11 -6 10 4 Z', STRAW, { s: .34 }); disc(c, 1, -28, 11, 10.6, '#ecc877', { s: .3 }); dot(c, 3, -29, 2.4, '#4a2430'); dot(c, 9, -29, 2.1, '#4a2430'); line(c, 'M1 -23 L10 -23.6', '#4a2430', 1.6); piece(c, 'M-13 -31 C-6 -36 8 -37 16 -33 C14 -28 -10 -27 -13 -31 Z', '#3a3048', { w: 1.2 }); piece(c, 'M-8 -33 L-6 -43 L9 -43 L10 -34 Z', '#3a3048', { w: 1.2 }); c.restore();
      // body with painted trim and a furnace mouth
      piece(c, 'M-78 -34 L-74 -92 C-40 -98 14 -98 46 -88 L58 -40 L40 -26 L-68 -24 Z', red, { s: .38, l: .4, dx: 9, dy: 6, w: 3 }); line(c, 'M-70 -84 C-40 -90 12 -90 41 -81 M-72 -33 L42 -34', '#f0c65a', 3); line(c, 'M-44 -91 L-46 -28 M-8 -93 L-9 -27', dark(red, .35), 2.4); for (const [x, y] of [[-68, -78], [-66, -40], [-38, -84], [-38, -40], [-16, -86], [-16, -40]]) dot(c, x, y, 2.2, '#f7dc8a');
      piece(c, 'M-2 -76 L36 -70 L42 -42 L2 -42 Z', '#2b1a26', { l: 0 }); for (const x of [6, 14, 22, 30, 37]) fill(c, `M${x - 4} -75 L${x} -63 L${x + 4} -73 Z M${x - 3} -42 L${x + 1} -52 L${x + 5} -42 Z`, '#e9e1d2'); fill(c, oval(20, -56, 11, 6.4), '#ff8f33'); fill(c, oval(20, -56, 5.6, 3.4), '#ffe08a');
      for (const [x, y] of [[-26, -66], [18, -88]]) { disc(c, x, y, 9.4, 9.4, '#e6ad3a', { l: .7, w: 1.8 }); disc(c, x + .6, y, 6.6, 6.6, '#fff3c0', { s: .2, w: 1.2 }); fill(c, `M${x - 4} ${y - 5} L${x + 7} ${y - 1} L${x + 7} ${y - 8} L${x - 2} ${y - 9} Z`, red); dot(c, x + 2, y + 1, 2.6, '#7a1f2b'); }
      // flail drum
      c.save(); c.translate(68, -42); for (let i = 0; i < 6; i++) { const a = spin + i / 6 * TAU, x = Math.cos(a), y = Math.sin(a); line(c, `M${x * 12} ${y * 12} L${x * 25} ${y * 25}`, '#3a2a34', 5); line(c, `M${x * 25} ${y * 25} L${Math.cos(a - .34) * 38} ${Math.sin(a - .34) * 38}`, '#c9934a', 6.4); } disc(c, 0, 0, 16, 16, iron, { s: .4, l: .65, w: 2.4 }); disc(c, 0, 0, 5.4, 5.4, '#e6ad3a', { l: .7, w: 1.2 }); c.restore(); line(c, 'M44 -40 L68 -42', '#3a2a34', 7); line(c, 'M44 -40 L68 -42', '#8f95a3', 3);
      c.restore(); wheel(-46, 29, wood);
    }
  };

  /* ---- 8. The Wicker Bull ---- */
  B.wickerbull = {
    kind: 'bite', box: { x: -98, y: -150, w: 222, h: 160 },
    draw(c, p) {
      const w1 = '#c08a48', w2 = '#8a5629';
      c.save(); c.scale(1.42, 1.42);
      boar(c, p, {
        col: w1, leg: w2, legF: dark(w2, .2),
        back(k) { line(k, `M-42 -52 C-56 -52 -58 -38 ${-55 + p.sway * 3} -26`, w2, 4); piece(k, `M${-55 + p.sway * 3} -28 l-6 12 l5 -2 l2 6 l4 -7 l4 2 Z`, '#d4392f', { w: 1 }); },
        hide(k) {
          k.save(); k.clip(P('M-44 -34 C-48 -60 -22 -72 4 -70 C28 -68 42 -56 40 -38 C38 -22 20 -16 0 -16 C-22 -15 -42 -20 -44 -34 Z')); weave(k, -46, -70, 90, 56, dark(w1, .3), 6);
          fill(k, 'M-18 -56 L12 -58 L14 -30 L-16 -28 Z', '#4a1f1c'); const g = k.createRadialGradient(-2, -43, 2, -2, -43, 17); g.addColorStop(0, '#fff0a8'); g.addColorStop(.6, '#ff9a3c'); g.addColorStop(1, 'rgba(200,70,30,.1)'); k.fillStyle = g; k.fillRect(-18, -58, 32, 30); line(k, 'M-18 -57 L-16 -28 M-8 -58 L-7 -28 M3 -58 L4 -28 M13 -58 L14 -29 M-20 -43 L16 -44', w2, 2.8); k.restore();
          piece(k, 'M22 -70 C34 -74 46 -62 44 -44 C38 -30 26 -30 20 -36 C14 -48 14 -62 22 -70 Z', light(w1, .1), { s: .34 }); weave(k, 20, -66, 22, 30, dark(w1, .26), 6);
          for (const [x, y, col] of [[-34, -62, '#d4392f'], [-10, -70, '#e6ad3a'], [14, -70, '#3f9a8f']]) { piece(k, `M${x - 6} ${y - 3} C${x - 2} ${y + 3} ${x + 4} ${y + 3} ${x + 7} ${y - 3} L${x + 6} ${y + 16 + p.sway * 2} L${x + 1} ${y + 10} L${x - 5} ${y + 17 - p.sway * 2} Z`, col, { w: 1.1 }); }
        },
        head(k, l) {
          for (const m of [1, -1]) { k.save(); k.translate(m > 0 ? 9 : -5, -16); piece(k, m > 0 ? 'M-3 2 C2 -16 14 -22 28 -20 C22 -14 12 -8 6 4 Z' : 'M3 2 C-6 -10 -4 -22 6 -28 C4 -18 6 -10 9 -2 Z', '#fff3d8', { s: .28, w: 1.2 }); k.restore(); }
          piece(k, 'M-12 0 C-14 -20 2 -26 14 -18 C22 -8 28 6 26 16 C22 24 10 24 4 16 C-4 12 -11 10 -12 0 Z', w1, { s: .36 }); k.save(); k.clip(P('M-12 0 C-14 -20 2 -26 14 -18 C22 -8 28 6 26 16 C22 24 10 24 4 16 C-4 12 -11 10 -12 0 Z')); weave(k, -14, -22, 44, 46, dark(w1, .28), 5.4); k.restore();
          piece(k, 'M10 8 C18 4 26 8 27 15 C24 24 12 24 8 17 Z', '#e0b06a', { w: 1.2 }); dot(k, 15, 13, 1.7, '#4a1f1c'); dot(k, 22, 13, 1.6, '#4a1f1c'); k.strokeStyle = '#e6ad3a'; k.lineWidth = 2.6; k.beginPath(); k.arc(19, 20, 5, -.4, Math.PI + .4); k.stroke();
          fill(k, 'M0 -10 L11 -5 L3 -1 Z', '#4a1f1c'); dot(k, 5, -5, 2, '#ffb347'); line(k, 'M-3 -13 L12 -7', w2, 3); piece(k, 'M-13 -9 C-22 -14 -26 -8 -25 -4 C-20 -2 -15 -3 -11 -4 Z', w2, { w: 1 }); for (let i = 0; i < 5; i++) disc(k, -7 + i * 5, -19 - Math.sin(i * .8) * 3, 3, 3, ['#d4392f', '#fff3d8', '#e6ad3a'][i % 3], { w: .8, dx: .8, dy: .8 });
        }
      });
      c.restore();
    }
  };

  /* ---- 9. Jack Rime ---- */
  B.jackrime = {
    kind: 'cast', rest: { n: [.3, .5, 1], f: [.9, .7, 1] }, box: { x: -84, y: -206, w: 194, h: 216 },
    draw(c, p) {
      const ice = '#a9d6ea', deep = '#4d86b4', cloth = '#32507f', snow = '#f4fbff';
      const icicle = (k, x, y, w, L, col = ice) => piece(k, `M${x - w} ${y} L${x} ${y + L} L${x + w} ${y} Z`, col, { s: .3, l: .8, w: 1.2, dx: 2 });
      const up = p.anim === 'attack' ? Math.sin(Math.min(1, p.k * 1.15) * Math.PI) : 0;
      const foot = (k, col) => { piece(k, 'M-6 -6 L6 -6 L16 5 L-8 5 Z', col, { l: .7, w: 1.6 }); };
      limb(c, 9, -56, p.legF * .8, p.kneeF * .8, 26, 23, 8, 7, dark(deep, .2), dark(deep, .2), k => foot(k, dark(ice, .2))); limb(c, -9, -56, p.legN * .8, p.kneeN * .8, 26, 23, 9, 8, deep, deep, k => foot(k, ice));
      body(c, p, 56, () => {
        piece(c, `M-14 -124 C-42 -106 -50 ${-66 + p.sway * 3} -58 ${-30 + p.sway * 4} L-46 -40 L-40 -20 L-30 -36 L-22 -18 L-14 -36 L4 -110 Z`, '#26406b', { s: .36, l: .35, dx: 6, w: 2.4 }); line(c, 'M-44 -52 l5 3 l-5 3 M-34 -74 l5 3 l-5 3 M-28 -50 l5 3 l-5 3', '#7fb4dc', 2);
        // staff in the far hand
        const px = 40 + up * 6, py = -78 - up * 24, a = ik(20, -112, px, py, 21, 20); c.save(); c.translate(px, py); c.rotate(.05 + up * .22); line(c, 'M0 80 L0 -78', '#26406b', 8); line(c, 'M0 80 L0 -78', '#9cc4dc', 4); c.save(); c.translate(0, -88); const g = c.createRadialGradient(0, 0, 3, 0, 0, 34 + up * 14); g.addColorStop(0, 'rgba(220,248,255,.85)'); g.addColorStop(1, 'rgba(140,210,250,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 34 + up * 14, 0, TAU); c.fill(); for (let i = 0; i < 6; i++) { c.rotate(TAU / 6); piece(c, 'M-3 0 L-4 -15 L0 -24 L4 -15 L3 0 Z', snow, { s: .24, w: 1.2 }); line(c, 'M0 -12 l-6 -5 M0 -12 l6 -5', deep, 1.8); } c.restore(); c.restore();
        limb(c, 20, -112, a[0], a[1], 21, 20, 10, 8, dark(cloth, .2), dark(ice, .2), k => { hand(k, dark(ice, .12), 7); icicle(k, -4, 3, 2.4, 13); icicle(k, 1, 4, 2.4, 15); });
        piece(c, 'M-18 -120 C-26 -98 -22 -74 -32 -44 L-22 -52 L-15 -36 L-6 -50 L2 -34 L10 -50 L19 -37 L25 -50 L32 -46 C22 -74 26 -98 18 -120 Z', cloth, { s: .36, l: .4, dx: 6, w: 2.4 }); line(c, 'M1 -116 L0 -52', snow, 3); for (const x of [-26, -14, -4, 8, 18, 28]) icicle(c, x, -50 + (x % 4), 3.4, 15); line(c, 'M-24 -78 Q0 -68 24 -79', '#1d2f52', 6); disc(c, 2, -73, 7, 7, ice, { l: .8, w: 1.6 });
        piece(c, 'M-28 -118 C-24 -132 24 -132 28 -119 C22 -108 12 -112 6 -104 C-2 -110 -8 -102 -14 -108 C-22 -106 -28 -110 -28 -118 Z', snow, { s: .24, l: .6, w: 2 });
        at(c, 2, -120, p.head, () => {
          for (const [x, L] of [[-10, 22], [-2, 30], [7, 34], [16, 24]]) icicle(c, x, -5, 5, L, snow);
          piece(c, 'M-20 -20 C-22 -40 -8 -46 4 -46 C18 -46 27 -36 25 -20 C23 -6 14 0 4 0 C-8 0 -18 -6 -20 -20 Z', ice, { s: .32, l: .8, dx: 6, w: 2.4 }); fill(c, 'M-3 -30 L10 -25 L2 -18 C-4 -19 -6 -26 -3 -30 Z M24 -30 L13 -25 L18 -18 C24 -19 26 -26 24 -30 Z', '#16264a'); dot(c, 3.4, -23.4, 2.4, snow); dot(c, 18.4, -23.4, 2.3, snow); line(c, 'M0 -10 L6 -7 L11 -11 L16 -7 L21 -11', '#16264a', 2.4); piece(c, 'M12 -20 L36 -14 L12 -12 Z', '#ef8a2c', { w: 1.4 });
          piece(c, 'M-38 -34 C-20 -44 26 -48 42 -38 C36 -28 -28 -24 -38 -34 Z', '#26406b', { s: .34, l: .4, w: 2 }); piece(c, 'M-19 -38 L-24 -74 C-10 -82 20 -84 28 -76 L23 -42 C10 -36 -8 -34 -19 -38 Z', '#2f4d7d', { s: .36, l: .4, dx: 6, w: 2.2 }); piece(c, 'M-26 -72 C-20 -90 22 -92 30 -76 C24 -70 18 -76 12 -70 C4 -76 -4 -68 -10 -74 C-16 -68 -22 -68 -26 -72 Z', snow, { s: .22, w: 1.8 }); piece(c, 'M-20 -46 L-19 -38 C-6 -34 12 -36 23 -42 L23.4 -50 C10 -44 -6 -42 -20 -46 Z', '#c9304f', { w: 1.4 }); for (const [x, L] of [[-30, 10], [-14, 13], [6, 9], [30, 14]]) icicle(c, x, -34, 2.8, L, snow);
        });
        limb(c, -21, -110, .2 + p.armN[0] * .5 + up * 1.2, .5, 22, 20, 11, 9, cloth, ice, k => { hand(k, ice, 7.4); for (const x of [-5, 0, 5]) icicle(k, x, 4, 2.6, 16); });
      });
    }
  };

  /* ---- 10. Rattlestraw, the Scarecrow King. alt = second wind, on fire ---- */
  function king(alt) {
    return {
      kind: 'swing', rest: { n: [.3, .5, 2.62], f: [.7, .7, 1] }, box: { x: -112, y: -262, w: 250, h: 272 },
      draw(c, p) {
        const robe = alt ? '#5a1f2c' : '#6b2440', trim = '#e6ad3a', skin = '#e8c06a', q = Math.sin(p.k * TAU * 2), ember = '#ff8a33';
        const flame = (x, y, s, r = 0) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s * (1 + q * .08)); fill(c, `M0 4 C15 -2 14 -20 ${q * 3} -42 C-6 -30 -8 -24 -11 -18 C-16 -10 -12 0 0 4 Z`, '#ff7a2c'); fill(c, `M0 2 C9 -2 8 -13 ${q * 2} -27 C-6 -17 -9 -5 0 2 Z`, '#ffc64d'); fill(c, 'M0 0 C4 -3 3 -9 0 -14 C-4 -9 -4 -3 0 0 Z', '#fff6cf'); c.restore(); };
        const foot = (k, col) => straw(k, 8, 15, 1.9, col, 3.4, 5);
        limb(c, 13, -62, p.legF * .8, p.kneeF * .8, 28, 25, 12, 10, '#4a3350', '#4a3350', k => foot(k, STRAWD)); limb(c, -13, -62, p.legN * .8, p.kneeN * .8, 28, 25, 13, 11, '#5d4166', '#5d4166', k => foot(k, STRAW));
        body(c, p, 62, () => {
          // great cloak
          piece(c, `M-20 -138 C-58 -118 -66 ${-70 + p.sway * 3} -76 ${-22 + p.sway * 5} L-60 -34 L-54 -10 L-42 -30 L-30 -8 L-20 -30 L-6 -12 L4 -34 L24 -130 Z`, '#3a2446', { s: .38, l: .35, dx: 7, w: 3 }); line(c, 'M-62 -44 l8 5 l-8 5 M-48 -76 l8 5 l-8 5 M-40 -44 l8 5 l-8 5', '#7d5a94', 2.4);
          limb(c, 30, -124, p.armF[0], p.armF[1], 27, 24, 14, 12, dark(robe, .22), dark(STRAW, .24), k => { straw(k, 9, 17, 1.9, STRAWD, 3, 8); });
          // robe, with straw spilling out
          c.save(); c.translate(0, -50); straw(c, 15, 26, 2.2, STRAW, 3.4, 21); c.restore();
          piece(c, 'M-26 -134 C-36 -108 -30 -84 -44 -48 L-32 -56 L-24 -38 L-12 -54 L-2 -36 L10 -54 L22 -38 L32 -54 L44 -48 C32 -84 36 -108 26 -134 Z', robe, { s: .38, l: .4, dx: 8, w: 3 });
          piece(c, 'M-7 -130 L9 -130 L15 -48 L3 -40 L-10 -48 Z', STRAW, { s: .3, w: 2 }); line(c, 'M-4 -124 L-6 -52 M2 -126 L2 -46 M7 -124 L10 -52', STRAWD, 2); line(c, 'M-7 -130 L-10 -48 M9 -130 L15 -48', trim, 4); line(c, 'M-36 -84 Q0 -70 36 -85', '#3a2430', 9); disc(c, 3, -77, 11, 11, trim, { l: .75, w: 2.4 }); line(c, 'M3 -70 L3 -84 M3 -76 q-6 -2 -6 -7 M3 -76 q6 -2 6 -7', '#8a5a24', 2.2);
          for (const [x, y] of [[-27, -112], [24, -104], [-26, -66]]) { slab(c, x - 6, y - 6, 13, 13, '#8a4a6a', 1, { w: 1.2 }); line(c, `M${x - 8} ${y - 2} l4 0 M${x - 8} ${y + 3} l4 0 M${x + 5} ${y} l4 0 M${x} ${y - 8} l0 4`, '#fff3d8', 1.6); }
          // raven-feather collar
          for (let i = 0; i < 11; i++) { const a = Math.PI + (i / 10 - .5) * -2.6 + Math.PI / 2; c.save(); c.translate((i - 5) * 6.4, -132 + Math.abs(i - 5) * 1.4); c.rotate((i - 5) * .27); piece(c, 'M-6 4 C-8 -10 -4 -22 1 -28 C7 -20 9 -8 6 5 Z', i % 2 ? '#3c3350' : '#2a2338', { l: .35, w: 1.4 }); c.restore(); }
          at(c, 3, -136, p.head, () => {
            c.save(); c.translate(0, 2); straw(c, 11, 17, 2.8, STRAW, 3.2, 13); c.restore();
            piece(c, 'M-25 -24 C-28 -50 -12 -60 4 -60 C22 -60 34 -48 31 -24 C28 -6 16 2 5 2 C-10 2 -22 -6 -25 -24 Z', skin, { s: .34, l: .5, dx: 7, dy: 4, w: 2.6 }); line(c, 'M-15 -50 Q-20 -26 -12 -4 M-3 -58 Q-8 -46 -6 -38', '#b98a3a', 2); line(c, 'M20 -56 L26 -40 M18 -50 l8 -2 M20 -45 l8 -2', '#8a3a2a', 1.8);
            fill(c, 'M-8 -38 L11 -30 L0 -18 C-9 -19 -12 -30 -8 -38 Z M31 -38 L16 -30 L23 -18 C31 -19 34 -30 31 -38 Z', '#2b1424'); const ec = alt ? ember : '#ffcf4d'; dot(c, 1, -27, 4, ec); dot(c, 23, -27, 3.8, ec); dot(c, 1.6, -27.6, 1.6, '#fff6cf'); dot(c, 23.4, -27.6, 1.5, '#fff6cf');
            fill(c, 'M-7 -12 C4 -5 18 -5 30 -13 C28 -2 18 3 11 3 C2 3 -6 -2 -7 -12 Z', alt ? '#b83a1c' : '#2b1424'); line(c, 'M-8 -12.6 C4 -5 18 -5 31 -13.6', '#5a2a24', 2.4); line(c, 'M-2 -13 L-1 0 M6 -10 L6 3 M14 -10 L14 3 M22 -12 L21 1', '#5a2a24', 2.2); piece(c, 'M10 -26 L17 -14 L7 -14 Z', '#a8562c', { w: 1.2 });
            // crown of wheat and pitchfork tines
            piece(c, 'M-30 -44 C-12 -54 22 -56 37 -47 L36 -58 C20 -66 -12 -64 -29 -55 Z', trim, { s: .36, l: .75, w: 2 }); for (const [x, a, L] of [[-26, -.34, 24], [-12, -.16, 32], [4, 0, 38], [20, .16, 32], [33, .32, 24]]) { c.save(); c.translate(x, -57); c.rotate(a); piece(c, `M-3.6 3 L-2.6 ${-L + 7} L0 ${-L - 3} L2.6 ${-L + 7} L3.6 3 Z`, '#aab0bd', { s: .36, l: .8, w: 1.4 }); c.restore(); } for (const x of [-18, -3, 13, 27]) { line(c, `M${x} -56 l${(x - 4) * .1} -13`, '#f3cf6a', 3); disc(c, x + (x - 4) * .1, -71, 3, 5, '#f3cf6a', { w: 1 }); } disc(c, 4, -54, 5, 5, '#c9304f', { l: .6, w: 1.4 });
            if (alt) { flame(-22, -58, .8, -.3); flame(4, -64, 1.15); flame(28, -58, .8, .3); }
          });
          if (alt) { flame(-34, -128, .9, -.3); flame(34, -126, .8, .3); }
          else { // a crow keeps him company
            c.save(); c.translate(-36, -142); piece(c, 'M-12 4 C-14 -10 -2 -16 6 -12 C14 -8 10 6 2 10 L-18 16 Z', '#2f2842', { l: .35, w: 1.4 }); disc(c, 8, -16, 7.4, 7, '#2f2842', { l: .35, w: 1.3 }); piece(c, 'M14 -18 L24 -13 L14 -12 Z', '#e8a33a', { w: .8 }); dot(c, 10, -17, 1.8, '#ffd95e'); c.restore();
          }
          limb(c, -31, -122, p.armN[0], p.armN[1], 28, 25, 16, 13, robe, STRAW, k => {
            at(k, 0, 4, p.armN[2], () => {
              line(k, 'M0 -54 L0 74', '#3a2430', 9.4); line(k, 'M0 -54 L0 74', '#9a6236', 5.4); line(k, 'M-2 -46 L-2 66', '#c98f56', 1.6);
              piece(k, 'M-5 66 L6 74 C42 78 76 56 86 20 C66 46 36 58 -1 55 Z', '#ccd1da', { s: .4, l: .85, dx: 4, w: 2.6 }); line(k, 'M6 71 C38 72 66 54 79 32', '#fff', 1.8); piece(k, 'M-8 50 L8 50 L9 72 L-9 72 Z', trim, { l: .7, w: 1.8 }); if (alt) { flame(26, 58, .8, .6); flame(54, 44, .7, .9); }
            });
            straw(k, 11, 18, 2, STRAW, 3.4, 17);
          });
        });
      }
    };
  }
  B.rattlestraw = king(false); B.rattlestraw2 = king(true);

  Object.assign(LS.foeArt, B); LS.bossIds = Object.keys(B);
})();
