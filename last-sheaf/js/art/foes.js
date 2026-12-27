/* The Husks: everything that was ever stuffed, stacked, planted or carved. */
(function () {
  'use strict';
  const { TAU, rng } = LS.util;
  const { P, piece, fill, line, disc, dot, slab, at, limb, light, dark, oval, box, poly, alpha, hatch } = LS.paint;
  const { face, skull, legs, body, hand, reach, ik } = LS.rig;

  const F = {};
  const STRAW = '#e2b04a', STRAWD = '#b47a2c';

  /* A bundle of straw stalks fanning from (0,0) downwards */
  function straw(c, n, len, spread, col = STRAW, w = 2.2, seed = 3) {
    const r = rng(seed);
    for (let i = 0; i < n; i++) {
      const a = (i / (n - 1) - .5) * spread + (r() - .5) * .15, L = len * (.75 + r() * .4);
      line(c, `M0 0 Q${Math.sin(a) * L * .4} ${L * .55} ${Math.sin(a) * L} ${Math.cos(a) * L}`, i % 3 ? col : dark(col, .22), w);
    }
  }

  /* ---- Strawling: little straw doll with a sharpened stick ---- */
  F.strawling = {
    kind: 'thrust', box: { x: -40, y: -92, w: 100, h: 98 },
    draw(c, p) {
      const step = (x, a, dk) => at(c, x, -20 - p.bob * .3, a, () => { line(c, 'M0 0 L0 15', dk ? '#7d4a22' : '#94602f', 4); at(c, 0, 13, 0, () => straw(c, 5, 8, 1.5, dk ? STRAWD : STRAW, 2.4, 5)); });
      step(5, p.legF, 1); step(-4, p.legN);
      body(c, p, 20, () => {
        limb(c, 9, -40, p.armF[0], p.armF[1], 9, 8, 4, 4, '#7d4a22', '#7d4a22', k => straw(k, 5, 8, 1.4, STRAWD, 2, 8));
        piece(c, 'M-11 -44 C-15 -34 -14 -24 -17 -15 L-11 -17 L-8 -11 L-3 -16 L2 -10 L6 -16 L11 -12 L15 -16 C12 -26 13 -36 9 -44 Z', STRAW, { s: .34 });
        line(c, 'M-9 -38 L-11 -20 M-4 -40 L-4 -18 M2 -40 L3 -16 M7 -38 L9 -18', STRAWD, 1.5);
        line(c, 'M-13 -27 Q0 -23 13 -28', '#7a3b2a', 3.4);
        at(c, 0, -44, p.head - .04, () => {
          c.save(); c.translate(-3, -30); c.rotate(-.25); c.scale(1, -1); straw(c, 7, 13, 1.7, STRAW, 2.6, 11); c.restore();
          disc(c, 1, -16, 16, 15.5, '#ecc877', { s: .3, dx: 4, dy: 3 });
          line(c, 'M-10 -26 Q-14 -16 -9 -6 M-2 -31 Q-6 -17 -2 -2', '#cf9f48', 1.3);
          // stitched face
          dot(c, 4, -18, 3.4, '#4a2430'); dot(c, 12.6, -18, 3, '#4a2430'); dot(c, 5, -19.2, 1.1, '#ffd95e'); dot(c, 13.2, -19.2, 1, '#ffd95e');
          line(c, 'M1 -24.5 L7.6 -22 M10 -22 L15.4 -24', '#4a2430', 1.9);
          line(c, 'M1.5 -9 L14 -9.6', '#4a2430', 1.6); line(c, 'M4 -11.4 L4.4 -6.8 M8 -11.6 L8.4 -7 M12 -11.8 L12 -7.4', '#4a2430', 1.3);
          piece(c, 'M-13 -4 C-5 2 9 2 14 -4 C16 0 14 5 9 5 C2 8 -10 7 -13 2 Z', '#d4392f', { s: .3 });
          piece(c, 'M-11 1 L-24 6 L-19 9 L-22 15 L-9 7 Z', '#b52d2a', { w: 1.2 });
        });
        limb(c, -9, -39, p.armN[0], p.armN[1], 9, 9, 4.4, 4.4, '#94602f', '#94602f', k => {
          at(k, 0, 2, p.armN[2], () => { line(k, 'M0 -14 L0 30', '#5d3526', 4.6); line(k, 'M0 -14 L0 30', '#a56a3a', 2.8); fill(k, 'M-2.4 28 L0 40 L2.4 28 Z', '#fff3d8'); });
          straw(k, 5, 7, 1.6, STRAW, 2.2, 7);
        });
      });
    }
  };

  /* ---- Neep Lout: a turnip with fists and a bad temper ---- */
  F.neep = {
    kind: 'swing', box: { x: -56, y: -122, w: 122, h: 130 },
    draw(c, p) {
      const sack = '#8b6b4d';
      legs(c, p, { h: 22, col: '#6d5647', boot: '#4a3230', w: 12, gap: 9 });
      body(c, p, 22, () => {
        limb(c, 19, -44, p.armF[0] + .15, p.armF[1], 12, 12, 11, 11, dark(sack, .2), '#b9a3bd', k => disc(k, 0, 2, 8, 7.6, '#c9b1cc', { s: .3 }));
        piece(c, 'M-19 -52 C-26 -38 -25 -26 -24 -14 C-10 -7 12 -7 25 -14 C26 -28 25 -40 17 -52 Z', sack, { s: .34, dx: 5, dy: 3 });
        line(c, 'M-16 -28 l6 0 m-3 -3 l0 6 M8 -20 l7 1 M9 -24 l6 9', '#5f4632', 1.6);
        slab(c, 2, -42, 13, 11, '#b85a3b', 1, { w: 1 }); line(c, 'M1 -43 l3 3 M16 -43 l-3 3 M1 -30 l3 -3 M16 -30 l-3 -3', '#f5ead2', 1.3);
        line(c, 'M-25 -20 Q0 -11 26 -21', '#d9b779', 3.4);
        at(c, 1, -50, p.head, () => {
          // leaves
          piece(c, 'M-3 -44 C-22 -52 -22 -66 -14 -70 C-8 -64 -2 -56 0 -46 Z', '#5f8f3c');
          piece(c, 'M1 -45 C2 -60 12 -70 21 -66 C22 -56 12 -48 4 -43 Z', '#77a545');
          piece(c, 'M-2 -44 C-6 -58 -1 -70 5 -73 C10 -64 7 -52 3 -43 Z', '#6b9a41');
          line(c, 'M-14 -66 Q-8 -56 -1 -46 M19 -63 Q9 -56 3 -46 M4 -69 Q3 -56 1 -46', '#cfe08a', 1.4);
          // turnip head
          piece(c, 'M-27 -22 C-29 -40 -14 -47 1 -47 C17 -47 30 -39 28 -22 C26 -7 14 -1 6 1 C2 2 1 6 -1 9 C-3 5 -4 2 -9 0 C-19 -4 -26 -10 -27 -22 Z', '#f3e6cf', { s: .26, dx: 5, dy: 4, in: k => {
            fill(k, 'M-34 -24 C-20 -18 -14 -28 -4 -24 C6 -20 14 -28 34 -22 L34 -54 L-34 -54 Z', '#a9548a');
            fill(k, 'M-34 -36 C-14 -32 10 -40 34 -34 L34 -54 L-34 -54 Z', '#c06a9d');
            line(k, 'M-22 -38 Q-10 -46 4 -45', '#e8a9c9', 2.6);
          } });
          // carved scowl
          fill(c, 'M-5 -22 L8 -17 L3 -12 C-3 -12 -6 -17 -5 -22 Z', '#3a1d2c'); fill(c, 'M25 -22 L14 -17 L17 -12 C23 -12 25 -17 25 -22 Z', '#3a1d2c');
          dot(c, 3, -15.6, 1.7, '#ffcf4d'); dot(c, 18.4, -15.6, 1.7, '#ffcf4d');
          fill(c, 'M-3 -8 L3 -9 L6 -5 L10 -9 L14 -5 L18 -9 L23 -8 C19 0 3 1 -3 -8 Z', '#3a1d2c');
        });
        limb(c, -20, -43, p.armN[0], p.armN[1], 13, 12, 12, 12, sack, '#d8c3da', k => {
          at(k, 0, 3, p.armN[2] - .2, () => {
            piece(k, 'M-4 -10 L-6 26 C-10 34 -8 42 0 43 C9 43 11 34 7 26 L4 -10 Z', '#8a5632', { s: .34 });
            line(k, 'M-3 32 l4 4 M3 28 l3 5', '#5d3526', 1.6);
          });
          disc(k, 0, 2, 9, 8.6, '#e3cfe3', { s: .28 }); line(k, 'M-4 6 L-3 9 M0 7 L0 10 M4 6 L4 9', '#a98bac', 1.4);
        });
      });
    }
  };

  /* ---- Gallow Crow: flyer ---- */
  F.crow = {
    kind: 'fly', fly: 1, box: { x: -66, y: -58, w: 132, h: 112 },
    draw(c, p) {
      const ink = '#3c3350', hi = '#6a5a86', f = Math.cos(p.k * TAU), wy = f * 30;
      c.save(); c.translate(0, -f * 3);
      const wing = (x, y, m, col) => piece(c, `M${x} ${y} C${x - 12 * m} ${y - wy * .5 - 6} ${x - 30 * m} ${y - wy - 8} ${x - 44 * m} ${y - wy} L${x - 38 * m} ${y - wy + 8} L${x - 34 * m} ${y - wy * .8 + 14} L${x - 27 * m} ${y - wy * .7 + 13} L${x - 22 * m} ${y - wy * .5 + 18} L${x - 14 * m} ${y - wy * .35 + 15} L${x + 6 * m} ${y + 12} Z`, col);
      wing(6, -6, .82, dark(ink, .25));
      piece(c, 'M-18 0 L-46 -7 L-41 0 L-47 5 L-39 7 L-41 14 L-16 9 Z', dark(ink, .1));
      piece(c, 'M-24 2 C-20 -14 4 -18 18 -11 C24 -2 14 14 -4 15 C-16 15 -24 11 -24 2 Z', ink, { l: .25 });
      line(c, 'M-12 6 Q-6 11 2 9 M-6 1 Q2 6 9 3', hi, 1.6);
      piece(c, 'M6 -8 C6 -24 20 -28 28 -21 C34 -15 31 -4 22 -1 C14 1 7 0 6 -8 Z', ink, { l: .28 });
      line(c, 'M14 -26 L10 -33 M18 -27 L17 -35 M22 -26 L24 -32', ink, 2.6);
      piece(c, 'M29 -18 C38 -18 44 -13 47 -8 C40 -10 34 -9 29 -9 Z', '#e8a33a', { s: .3 }); fill(c, 'M29 -10 L41 -8 L29 -6 Z', '#b8732a');
      dot(c, 23, -15, 4.2, '#ffd95e'); dot(c, 24.2, -14.6, 2, '#3a1d2c'); line(c, 'M17.6 -21 L27 -18', dark(ink, .3), 2.4);
      // noose scrap round the neck
      line(c, 'M8 -5 Q14 3 23 -1', '#d9b779', 3.2); line(c, 'M12 0 L8 13', '#d9b779', 2.6);
      line(c, 'M-2 14 L-4 22 M4 14 L4 22', '#c9803a', 2.4);
      wing(-2, -5, 1, light(ink, .08));
      c.restore();
    }
  };

  /* ---- Bramble Hound: a fast dog of thorny vines ---- */
  F.hound = {
    kind: 'bite', box: { x: -62, y: -72, w: 132, h: 80 },
    draw(c, p) {
      const vine = '#5b7a3a', vd = '#3f5a33', run = p.anim === 'walk', s = Math.sin(p.k * TAU), q = Math.cos(p.k * TAU);
      const lunge = p.anim === 'attack' ? Math.max(0, Math.sin(p.k * Math.PI)) : 0;
      const leg = (x, y, a, b, col) => limb(c, x, y, a, b, 13, 13, 7, 5, col, col, k => piece(k, 'M-3 -2 L4 -2 L8 3 L-3 3 Z', dark(col, .3), { w: .8, dx: 1, dy: 1 }));
      const S = run ? 1 : 0;
      c.save(); c.translate(lunge * 10, run ? -Math.abs(q) * 5 : p.bob * .5); c.rotate(run ? s * .07 : -lunge * .1);
      leg(-18, -28, S * -s * .9 - .1, S * -.5, vd); leg(20, -27, S * s * .9 + .1, S * -.3, vd);
      // tail
      line(c, `M-28 -34 C-42 -38 -46 -50 ${-40 + s * 3} ${-60}`, vd, 6); line(c, `M-28 -34 C-42 -38 -46 -50 ${-40 + s * 3} ${-60}`, vine, 3);
      piece(c, 'M-32 -30 C-34 -46 -16 -50 0 -46 C14 -50 28 -46 30 -34 C30 -22 16 -18 4 -21 C-8 -16 -30 -16 -32 -30 Z', vine, { s: .36, dx: 4, dy: 4 });
      line(c, 'M-28 -34 C-18 -46 -6 -30 6 -42 C14 -48 22 -40 28 -34 M-26 -24 C-14 -34 -2 -18 10 -30 C16 -34 24 -30 27 -27', vd, 3); line(c, 'M-28 -34 C-18 -46 -6 -30 6 -42 C14 -48 22 -40 28 -34', light(vine, .25), 1.2);
      for (const [x, y, a] of [[-24, -45, -.5], [-12, -49, -.1], [0, -47, .1], [12, -49, .2], [-30, -36, -1.2]]) { c.save(); c.translate(x, y); c.rotate(a); fill(c, 'M-3 2 L0 -9 L3 2 Z', '#fff3d8'); c.restore(); }
      for (const [x, y] of [[-14, -24], [8, -36], [-4, -40]]) disc(c, x, y, 3.6, 3.6, '#8d2f55', { l: .5, w: 1, dx: 1, dy: 1 });
      leg(-24, -28, S * s * .9 - .05, S * -.5, vine); leg(14, -27, S * -s * .9 + .1, S * -.3, vine);
      // head
      c.save(); c.translate(30, -42); c.rotate(-lunge * .3 + (run ? -s * .06 : 0));
      piece(c, 'M-8 -10 L-14 -26 L0 -17 Z', vd); piece(c, 'M2 -12 L4 -29 L13 -14 Z', vine);
      piece(c, 'M-12 0 C-14 -14 0 -20 12 -14 L29 -7 C33 -4 31 1 27 2 L10 3 C0 12 -11 10 -12 0 Z', vine, { s: .32 });
      const j = 3 + lunge * 8; piece(c, `M4 4 L25 ${j - 1} C27 ${j + 3} 24 ${j + 5} 20 ${j + 5} L4 10 Z`, vd, { w: 1 });
      line(c, `M12 2.4 l2 4 l2 -4 l2 4 l2 -4 l2 4 l2 -4`, '#fff8e6', 1.8);
      fill(c, 'M3 -8 L13 -5.4 L5 -2.6 Z', '#ffcf4d'); dot(c, 7.6, -5.4, 1.4, '#7a1f2b'); disc(c, 29, -5, 3, 2.6, '#8d2f55', { w: .8, dx: .8, dy: .8 });
      c.restore(); c.restore();
    }
  };

  /* ---- Pips: what a burst gourd leaves behind ---- */
  F.pips = {
    kind: 'swing', box: { x: -26, y: -58, w: 54, h: 64 },
    draw(c, p) {
      const st = (x, a, col) => at(c, x, -10, a, () => { line(c, 'M0 0 L0 8', col, 3); line(c, 'M0 8 L4 8', col, 3); });
      st(4, p.legF, '#5a7d38'); st(-4, p.legN, '#6b9a41');
      c.save(); c.translate(0, p.bob);
      piece(c, 'M-14 -20 C-14 -34 -4 -40 1 -42 C8 -38 16 -32 15 -19 C14 -9 6 -6 0 -6 C-8 -6 -14 -10 -14 -20 Z', '#f0dba4', { s: .3 }); line(c, 'M-8 -30 Q-10 -20 -6 -11', '#cfae66', 1.4);
      piece(c, 'M0 -41 C-12 -44 -16 -52 -12 -56 C-4 -56 0 -50 1 -42 Z', '#7fae48', { w: 1 }); piece(c, 'M1 -41 C4 -52 12 -56 17 -52 C16 -44 10 -40 2 -40 Z', '#6b9a41', { w: 1 });
      dot(c, 3, -23, 2.4, '#3a1d2c'); dot(c, 10, -23, 2.1, '#3a1d2c'); fill(c, 'M1 -16 L12 -16.6 L10 -11.6 L8 -14 L6 -11 L4 -14 Z', '#7a1f2b');
      c.restore();
    }
  };

  /* ---- Gourd Roller: rolls in, bursts on the first shield it meets ---- */
  F.gourd = {
    kind: 'roll', box: { x: -40, y: -80, w: 84, h: 88 },
    draw(c, p) {
      const turn = p.anim === 'walk' ? p.k * TAU : p.anim === 'attack' ? p.k * TAU * 2 : p.sway * .1;
      c.save(); c.translate(0, -31 + (p.anim === 'walk' ? -Math.abs(p.sway) * 2 : 0));
      const body = oval(0, 0, 33, 31); piece(c, body, '#e07a2c', { s: .36, dx: 6, dy: 5, in: k => {
        k.rotate(turn);
        for (const x of [-26, -12, 2, 16, 29]) line(k, `M${x} -34 Q${x * 1.5} 0 ${x} 34`, '#b4551f', 3);
        for (const x of [-19, -5, 9, 23]) line(k, `M${x} -30 Q${x * 1.4} -6 ${x} 20`, '#f3a04c', 3);
        piece(k, 'M-14 -8 L-3 -4 L-10 3 C-15 2 -17 -4 -14 -8 Z', '#3a1d2c', { l: 0 }); piece(k, 'M15 -8 L5 -4 L11 3 C16 2 18 -4 15 -8 Z', '#3a1d2c', { l: 0 }); dot(k, -9, -2, 2, '#ffd95e'); dot(k, 10, -2, 2, '#ffd95e');
        fill(k, 'M-14 9 L-9 11 L-6 7 L-1 12 L4 7 L8 11 L14 8 C10 20 -10 20 -14 9 Z', '#3a1d2c');
        piece(k, 'M-5 -30 L-4 -40 L4 -40 L6 -30 Z', '#6b7d3a', { w: 1 });
      } });
      c.restore();
    }
  };

  /* ---- Kettle Knight: armoured in kitchenware ---- */
  F.kettle = {
    kind: 'swing', rest: { n: [.2, .5, 2.75], f: [.5, .7, 1] }, box: { x: -62, y: -130, w: 136, h: 138 },
    draw(c, p) {
      const tin = '#9aa4b4', copper = '#c47a44', iron = '#565d73';
      const step = k => { slab(k, -6, -7, 12, 10, copper, 3, { l: .6 }); slab(k, -6, 0, 16, 5, dark(copper, .2), 2, { w: 1 }); };
      limb(c, 7, -28, p.legF, p.kneeF, 12, 10, 7, 7, STRAWD, STRAWD, step); limb(c, -8, -28, p.legN, p.kneeN, 12, 10, 8, 8, STRAW, STRAW, step);
      body(c, p, 28, () => {
        limb(c, 14, -53, p.armF[0], p.armF[1], 12, 12, 7, 7, STRAWD, STRAWD, k => { k.save(); k.rotate(p.armF[0] + p.armF[1]); disc(k, 3, 0, 14, 15, iron, { s: .4, l: .6 }); disc(k, 3, 0, 9, 10, dark(iron, .14), { l: .3 }); line(k, 'M3 14 L4 32', '#6b3b2c', 5); k.restore(); });
        piece(c, 'M-15 -36 C-22 -26 -20 -20 -22 -14 L-14 -18 L-8 -11 L-2 -17 L4 -11 L10 -18 L20 -14 C19 -22 20 -28 15 -36 Z', STRAW, { s: .34 });
        // washboard breastplate
        slab(c, -17, -62, 34, 36, '#9a6236', 4, { s: .34 }); slab(c, -12, -57, 24, 27, tin, 2, { s: .3, l: .7 }); line(c, 'M-11 -52 L11 -52 M-11 -47 L11 -47 M-11 -42 L11 -42 M-11 -37 L11 -37 M-11 -33 L11 -33', '#6a7388', 2);
        disc(c, -18, -56, 10, 8.6, copper, { s: .34, l: .7 }); disc(c, 18, -57, 8.6, 7.6, dark(copper, .1), { l: .6 });
        at(c, 1, -60, p.head, () => {
          piece(c, 'M-15 -20 C-16 -4 -8 4 1 4 C10 4 17 -4 16 -20 Z', '#ecc877', { s: .3 });
          c.save(); c.translate(-2, 2); straw(c, 6, 8, 2.4, STRAW, 2.2, 4); c.restore();
          fill(c, 'M-7 -16 L20 -16 L18 -7 L-6 -7 Z', '#2f1c30'); dot(c, 4, -11.6, 2.7, '#ffcf4d'); dot(c, 13, -11.6, 2.4, '#ffcf4d'); line(c, 'M4 -2 L14 -2.6 M6.6 -4 L7 0 M11 -4.4 L11 -.6', '#4a2430', 1.4);
          // the kettle
          piece(c, 'M-22 -14 C-26 -38 -12 -46 1 -46 C15 -46 27 -38 24 -14 C10 -20 -8 -20 -22 -14 Z', copper, { s: .38, l: .75, dx: 5, dy: 3 });
          piece(c, 'M21 -30 C30 -30 32 -38 38 -40 L42 -35 C36 -32 34 -22 23 -20 Z', copper, { s: .34, l: .6 }); line(c, 'M-22 -15 C-8 -21 10 -21 24 -15', dark(copper, .3), 3);
          line(c, 'M-14 -42 C-18 -62 20 -62 16 -42', '#3a2c3a', 4.4); disc(c, 1, -47, 5, 4, dark(copper, .2), { l: .6, w: 1 }); line(c, 'M-15 -30 Q-13 -39 -4 -42', '#ffe0b0', 2.4);
        });
        limb(c, -15, -52, p.armN[0], p.armN[1], 12, 12, 8, 8, STRAW, STRAW, k => {
          at(k, 0, 2, p.armN[2], () => { line(k, 'M0 -10 L0 40', '#3a2c3a', 5.4); line(k, 'M0 -10 L0 40', '#7b8498', 3); line(k, 'M0 40 L0 50 M0 42 Q9 42 9 52', '#3a2c3a', 5); line(k, 'M0 40 L0 50 M0 42 Q9 42 9 52', '#7b8498', 2.6); });
          slab(k, -6, -7, 12, 10, copper, 3, { l: .6 }); straw(k, 5, 6, 1.6, STRAW, 2.2, 6);
        });
      });
    }
  };

  /* ---- Lantern Wight: a sheet, a candle and a carved gourd ---- */
  F.wight = {
    kind: 'cast', rest: { n: [.9, .7, 1], f: [1.1, .5, 1] }, box: { x: -52, y: -122, w: 116, h: 128 },
    draw(c, p) {
      const veil = '#b7c4e4', fl = p.sway;
      c.save(); c.translate(0, -6 + p.bob * 2 + (p.anim === 'walk' ? fl * 2 : 0)); c.rotate(p.lean);
      limb(c, 12, -52, p.armF[0], p.armF[1], 13, 12, 10, 12, dark(veil, .2), dark(veil, .2), k => { fill(k, 'M-7 -2 L-9 12 L-3 6 L1 13 L5 5 L9 9 L6 -3 Z', dark(veil, .2)); });
      piece(c, `M-14 -60 C-24 -44 -22 -26 ${-30 + fl * 3} -6 L${-20 + fl * 2} -12 L${-15 + fl * 3} 0 L${-7 + fl} -10 L${0 + fl * 3} 2 L${7 + fl} -10 L${15 + fl * 3} 0 L${19 + fl * 2} -11 L${28 + fl * 2} -5 C22 -26 24 -44 14 -60 Z`, veil, { s: .36, l: .7, dx: 5 });
      line(c, 'M-12 -48 Q-16 -30 -18 -16 M0 -50 Q0 -30 -3 -14 M11 -48 Q14 -32 13 -14', '#8d9bc6', 1.6); line(c, 'M-17 -46 Q0 -38 17 -47', '#7a8abf', 3);
      const g = c.createRadialGradient(4, -78, 6, 4, -78, 40); g.addColorStop(0, 'rgba(255,190,90,.55)'); g.addColorStop(1, 'rgba(255,170,60,0)'); c.fillStyle = g; c.beginPath(); c.arc(4, -78, 40, 0, TAU); c.fill();
      at(c, 1, -60, p.head, () => {
        disc(c, 1, -19, 21, 19, '#d8863a', { s: .38, dx: 5, dy: 4 }); line(c, 'M-10 -35 Q-18 -19 -10 -2 M-2 -38 Q-6 -19 -2 0 M8 -38 Q12 -19 8 0 M15 -33 Q22 -19 15 -5', '#a85a24', 2);
        piece(c, 'M-4 -36 C-4 -44 -10 -46 -8 -50 L0 -50 C2 -46 4 -42 4 -36 Z', '#5f7d3a', { w: 1 });
        fill(c, 'M-5 -26 L6 -23 L0 -16 Z M20 -26 L11 -23 L16 -16 Z', '#fff0a8'); fill(c, 'M-4 -11 L1 -12 L3 -9 L7 -12.4 L11 -9 L14 -12 L20 -11 C16 -2 1 -1 -4 -11 Z', '#fff0a8'); fill(c, 'M-3 -25 L5 -22.6 L0.4 -17.4 Z', '#ffd25e');
      });
      limb(c, -12, -52, p.armN[0], p.armN[1], 13, 12, 11, 13, veil, veil, k => {
        k.save(); k.rotate(p.armN[0] + p.armN[1]); slab(k, -2.6, -16, 6, 15, '#fff3d8', 1.6, { w: 1 }); const f = 1 + p.fire * .9; fill(k, `M.4 ${-17} C5 ${-21 * f} 3 ${-25 * f} .4 ${-29 * f} C-3 ${-25 * f} -4 ${-21 * f} .4 -17 Z`, '#ffb347'); fill(k, 'M.4 -18 C2 -20 2 -22 .4 -24 C-1.4 -22 -1.4 -20 .4 -18 Z', '#fff6cf'); k.restore();
        fill(k, 'M-8 -4 L-10 11 L-4 5 L0 13 L4 5 L9 9 L7 -4 Z', veil);
      });
      c.restore();
    }
  };

  /* ---- Burlap Hag: stitches her friends back together ---- */
  F.hag = {
    kind: 'cast', rest: { n: [1.0, .75, 1.15], f: [.4, .7, 1] }, box: { x: -54, y: -128, w: 128, h: 136 },
    draw(c, p) {
      const sack = '#b08a55', plum = '#7c3550';
      legs(c, p, { h: 14, col: STRAWD, boot: '#4a2c2f', w: 8, gap: 6 });
      body(c, p, 16, () => {
        limb(c, 13, -44, p.armF[0], p.armF[1], 12, 11, 9, 7, dark(plum, .2), dark(sack, .16), k => straw(k, 5, 8, 1.6, STRAWD, 2.2, 5));
        piece(c, 'M-12 -56 C-26 -46 -28 -20 -30 -4 L-20 -7 L-14 1 L-6 -6 L2 2 L9 -6 L17 1 L21 -7 L29 -4 C26 -22 26 -46 12 -56 Z', plum, { s: .36, dx: 5 });
        slab(c, -19, -26, 12, 12, '#d9a441', 1, { w: 1 }); slab(c, 7, -36, 11, 13, '#5f7d5a', 1, { w: 1 }); line(c, 'M-20 -22 l3 0 M-20 -18 l3 0 M-15 -27 l0 3 M-11 -27 l0 3 M6 -32 l3 0 M6 -28 l3 0 M17 -32 l3 0 M11 -24 l0 3', '#fff3d8', 1.4);
        at(c, 3, -52, p.head + .05, () => {
          c.save(); c.translate(-12, -8); c.rotate(.5); straw(c, 9, 24, 1.1, STRAW, 2.6, 12); c.restore();
          piece(c, 'M-17 -16 C-18 -32 -6 -37 3 -36 C15 -35 21 -26 20 -14 C22 -4 12 4 4 5 C-6 5 -16 -2 -17 -16 Z', sack, { s: .32, dx: 4 }); line(c, 'M-10 -30 Q-12 -14 -7 0 M-1 -34 Q-3 -26 -2 -20', '#8b6838', 1.3);
          for (const [x, r] of [[3, 5.4], [14, 4.6]]) { disc(c, x, -18, r, r, '#c0392f', { s: .3, l: .6, w: 1.1 }); dot(c, x - 1.4, -18.8, .9, '#3a1d2c'); dot(c, x + 1.4, -17.4, .9, '#3a1d2c'); }
          piece(c, 'M8 -14 C20 -14 26 -6 24 0 C18 -2 10 -4 7 -9 Z', dark(sack, .06), { w: 1 }); line(c, 'M0 -3 Q8 2 15 -2', '#4a2430', 1.8); line(c, 'M3 -4.6 L2.6 -.4 M8 -3 L8 1.4 M12.6 -3.6 L13 .4', '#4a2430', 1.4);
          piece(c, 'M-20 -14 C-26 -36 -12 -48 4 -46 C18 -45 26 -34 23 -22 C14 -34 -4 -34 -12 -20 C-13 -10 -12 -2 -10 6 C-17 2 -19 -6 -20 -14 Z', plum, { s: .34 }); line(c, 'M-15 -26 l4 3 M-9 -34 l3 4 M0 -38 l1 5 M10 -37 l-1 5 M18 -32 l-3 4', '#fff3d8', 1.5);
        });
        limb(c, -13, -43, p.armN[0], p.armN[1], 12, 11, 10, 8, plum, sack, k => {
          at(k, 0, 1, p.armN[2], () => { piece(k, 'M-3 -30 L3 -30 L1.6 46 L0 56 L-1.6 46 Z', '#c9ccd6', { s: .36, l: .8 }); fill(k, oval(0, -23, 1.3, 4), '#4a2430'); line(k, 'M0 -23 C16 -34 24 -14 14 -2 C8 6 20 14 26 8', '#d4392f', 1.7); });
          straw(k, 5, 8, 1.6, STRAW, 2.4, 9);
        });
      });
    }
  };

  /* ---- Mouldiwarp: a mole with a candle helmet ---- */
  F.mole = {
    kind: 'claw', rest: { n: [.5, .6, 0], f: [.7, .5, 0] }, box: { x: -48, y: -118, w: 106, h: 126 },
    draw(c, p) {
      const fur = '#5c4a63', pale = '#c98d8d';
      const claw = (k, col) => { disc(k, 0, 2, 7, 6.6, col, { s: .26, w: 1.2 }); for (const x of [-4.4, 0, 4.4]) piece(k, `M${x - 2} 5 L${x + .6} 17 L${x + 2.2} 5 Z`, '#f5ead2', { w: .8, dx: 1 }); };
      legs(c, p, { h: 12, col: fur, boot: pale, w: 11, gap: 8 });
      body(c, p, 13, () => {
        limb(c, 16, -38, p.armF[0], p.armF[1], 9, 8, 11, 10, dark(fur, .2), dark(fur, .2), k => claw(k, dark(pale, .16)));
        piece(c, 'M-14 -58 C-30 -46 -29 -18 -22 -8 C-10 -2 12 -2 22 -8 C30 -22 28 -46 14 -58 Z', fur, { s: .36, dx: 6, dy: 4 }); piece(c, 'M-6 -38 C-13 -26 -10 -12 0 -9 C10 -9 16 -18 14 -30 C10 -40 0 -44 -6 -38 Z', light(fur, .22), { s: .2, l: .2 });
        line(c, 'M-22 -42 L20 -14', '#8a5632', 4.4); slab(c, 2, -28, 11, 10, '#a56a3a', 2);
        at(c, 3, -50, p.head, () => {
          piece(c, 'M-18 -14 C-19 -30 -6 -35 4 -34 C15 -33 22 -25 23 -17 L37 -10 C40 -7 39 -3 35 -2 C24 2 10 4 2 3 C-10 3 -18 -4 -18 -14 Z', fur, { s: .32, dx: 5 }); disc(c, 36, -7.4, 5.4, 5, '#e88a8f', { l: .6, w: 1.2 });
          line(c, 'M24 -4 L33 4 M26 -5 L38 2 M22 -3 L28 6', '#a893b0', 1.1); fill(c, 'M14 -1 L17 5 L19.6 -1.6 L22 4 L24 -2.6 Z', '#fff8e6');
          disc(c, 6, -17, 6.4, 6, '#2f2238', { l: .3 }); disc(c, 18, -17, 5.6, 5.4, '#2f2238', { l: .3 }); line(c, 'M-17 -20 L1 -18 M12 -18 L13 -18', '#8a5632', 2.6); fill(c, 'M3 -20 L7 -20 L4 -15 Z M15.6 -20 L19 -20 L16.4 -15 Z', '#c9b8e0');
          piece(c, 'M-20 -23 C-22 -40 -4 -44 5 -42 C16 -41 22 -34 21 -25 C8 -30 -8 -29 -20 -23 Z', '#a7793c', { s: .36, l: .6 }); line(c, 'M-20 -23 C-8 -29 8 -30 22 -25', '#6b4a24', 3);
          slab(c, 9, -50, 7, 13, '#fff3d8', 2, { w: 1 }); fill(c, 'M12.6 -62 C17 -56 15.6 -51 12.6 -51 C9.6 -51 8.2 -56 12.6 -62 Z', '#ffb347'); fill(c, 'M12.6 -57 C14.4 -54.6 14 -52 12.6 -52 C11.2 -52 10.8 -54.6 12.6 -57 Z', '#fff6cf');
        });
        limb(c, -17, -38, p.armN[0], p.armN[1], 9, 9, 12, 11, fur, fur, k => claw(k, pale));
      });
    }
  };

  /* ---- Chestnut Slinger: hits soldiers from a distance ---- */
  F.slinger = {
    kind: 'bow', box: { x: -44, y: -96, w: 100, h: 102 },
    draw(c, p) {
      const step = (x, a, dk) => at(c, x, -20 - p.bob * .3, a, () => { line(c, 'M0 0 L0 15', dk ? '#7d4a22' : '#94602f', 4); at(c, 0, 13, 0, () => straw(c, 5, 8, 1.5, dk ? STRAWD : STRAW, 2.4, 5)); });
      const aim = p.aim || 0; step(5, p.legF, 1); step(-4, p.legN);
      body(c, p, 20, () => {
        const h = [9 + 17 * (.5 + aim * .5), -34 - aim * 6], n = [h[0] - 5 - p.draw * 25, h[1] - 1], af = ik(8, -39, h[0], h[1], 10, 10), an = ik(-8, -39, n[0], n[1], 10, 10);
        limb(c, 8, -39, af[0], af[1], 10, 10, 4, 4, '#7d4a22', '#7d4a22');
        piece(c, 'M-11 -44 C-15 -34 -14 -24 -17 -15 L-11 -17 L-8 -11 L-3 -16 L2 -10 L6 -16 L11 -12 L15 -16 C12 -26 13 -36 9 -44 Z', '#a9b356', { s: .34 }); line(c, 'M-9 -38 L-11 -20 M-3 -40 L-4 -18 M4 -39 L5 -16', '#7a8438', 1.5);
        line(c, 'M-12 -42 L10 -20', '#6b3b2c', 3.4); disc(c, 10, -17, 8, 7.4, '#8a5632', { s: .34 }); for (const [x, y] of [[7, -22], [12, -23]]) disc(c, x, y, 3.4, 3.2, '#7a2f1f', { l: .6, w: .9 });
        at(c, 0, -44, p.head, () => {
          disc(c, 1, -15, 15.4, 15, '#ecc877', { s: .3, dx: 4, dy: 3 }); dot(c, 4, -16, 3.2, '#4a2430'); dot(c, 12.4, -16, 2.8, '#4a2430'); dot(c, 5, -17, 1, '#ffd95e'); dot(c, 13, -17, .9, '#ffd95e'); line(c, 'M1 -22 L7 -20.6 M10 -20.6 L15 -22', '#4a2430', 1.8); line(c, 'M3 -8 L13 -8.6 M5.4 -10 L5.8 -6 M10 -10.2 L10 -6.6', '#4a2430', 1.4);
          piece(c, 'M-17 -17 C-19 -34 -4 -39 4 -37 C15 -36 20 -28 18 -19 C8 -24 -6 -23 -17 -17 Z', '#8a5632', { s: .36 }); line(c, 'M-13 -24 q4 -4 8 -3 M-3 -29 q4 -3 8 -1 M6 -25 q4 -2 8 0 M-6 -21 q4 -3 8 -2', '#5d3526', 1.5); line(c, 'M2 -37 L0 -44', '#5d3526', 3.4);
        });
        c.save(); c.translate(h[0], h[1]); line(c, 'M0 7 L0 -2 Q-6 -6 -5 -13 M0 -2 Q7 -6 6 -13', '#4a2c2f', 5); line(c, 'M0 7 L0 -2 Q-6 -6 -5 -13 M0 -2 Q7 -6 6 -13', '#a56a3a', 3); c.restore();
        line(c, `M${h[0] - 5} ${h[1] - 13} L${n[0]} ${n[1]} L${h[0] + 6} ${h[1] - 13}`, '#d4392f', 1.8); if (p.draw > .05) disc(c, n[0], n[1], 4, 3.8, '#7a2f1f', { l: .6, w: .9 });
        limb(c, -8, -39, an[0], an[1], 10, 10, 4.4, 4.4, '#94602f', '#94602f');
      });
    }
  };

  /* ---- Scythe-hand: tall, with a blade where each hand should be ---- */
  F.scythe = {
    kind: 'swing', rest: { n: [.5, 1.1, .2], f: [.9, 1, .2] }, box: { x: -72, y: -146, w: 156, h: 154 },
    draw(c, p) {
      const coat = '#4f5a78', blade = k => { piece(k, 'M-4 -2 C-2 16 8 32 30 38 C16 26 8 14 6 -2 Z', '#d5d9e0', { s: .38, l: .8 }); line(k, 'M3 4 C6 18 14 28 24 34', '#fff', 1.3); slab(k, -5, -6, 11, 6, '#6b3b2c', 2, { w: 1 }); };
      const leg = (x, a, b, col) => limb(c, x, -44, a, b, 21, 18, 6, 5, col, col, k => straw(k, 6, 9, 1.8, STRAW, 2.4, 5));
      leg(6, p.legF * .8, p.kneeF * .8, '#3c4560'); leg(-6, p.legN * .8, p.kneeN * .8, coat);
      body(c, p, 44, () => {
        limb(c, 13, -80, p.armF[0], p.armF[1], 17, 15, 7, 6, dark(coat, .2), '#7d4a22', k => { k.rotate(-p.armF[2]); blade(k); });
        piece(c, 'M-13 -86 C-18 -70 -15 -58 -22 -30 L-14 -36 L-10 -26 L-3 -35 L3 -25 L9 -35 L15 -27 L21 -34 C15 -58 18 -70 12 -86 Z', coat, { s: .36, dx: 4 }); line(c, 'M0 -82 L-1 -34', '#2f3448', 1.6); for (const y of [-74, -64, -54]) dot(c, 4, y, 1.8, '#d9a441'); slab(c, -14, -56, 9, 9, '#b85a3b', 1, { w: 1 });
        c.save(); c.translate(0, -84); straw(c, 9, 11, 2.6, STRAW, 2.6, 9); c.restore();
        at(c, 1, -86, p.head, () => {
          disc(c, 1, -15, 15, 16, '#e6be68', { s: .32, dx: 4 }); line(c, 'M-8 -26 Q-11 -14 -7 -3', '#c4923e', 1.3);
          fill(c, 'M0 -20 L8 -17 L2 -12 C-1 -13 -1 -17 0 -20 Z M17 -20 L10 -17 L14 -12 C17 -13 18 -17 17 -20 Z', '#3a1d2c'); dot(c, 3.6, -16, 1.5, '#ff7a4d'); dot(c, 13.8, -16, 1.4, '#ff7a4d'); line(c, 'M0 -6 Q7 -1 15 -7', '#4a2430', 1.8); line(c, 'M3 -7 L3 -2 M7.4 -6 L7.4 -1 M12 -7 L12.4 -2.4', '#4a2430', 1.4);
          piece(c, 'M-30 -24 C-14 -30 14 -34 32 -25 C24 -19 -20 -15 -30 -24 Z', '#3a3048', { s: .34 }); piece(c, 'M-14 -26 C-12 -42 -2 -46 -8 -60 C6 -58 16 -44 17 -29 C8 -26 -6 -24 -14 -26 Z', '#463a56', { s: .36 }); line(c, 'M-14 -29 C-4 -27 8 -28 16 -32', '#d4392f', 3.6);
        });
        limb(c, -13, -79, p.armN[0], p.armN[1], 17, 15, 8, 7, coat, '#94602f', k => { k.rotate(-p.armN[2]); blade(k); });
      });
    }
  };

  /* ---- Grain Moth ---- */
  F.moth = {
    kind: 'fly', fly: 1, box: { x: -40, y: -44, w: 80, h: 78 },
    draw(c, p) {
      const f = .35 + .65 * Math.abs(Math.cos(p.k * TAU)), tan = '#dcc08a', br = '#8b5a3c';
      const wing = (m, col) => { c.save(); c.translate(2 * m, -2); c.scale(m * f, 1); piece(c, 'M0 -2 C8 -28 28 -36 36 -26 C40 -12 26 2 4 4 Z', col, { s: .3 }); piece(c, 'M2 3 C18 2 28 10 24 22 C16 30 6 18 0 6 Z', dark(col, .08), { s: .3 }); disc(c, 24, -20, 6, 6, br, { w: 1 }); dot(c, 24, -20, 2.4, '#ffd95e'); line(c, 'M6 -4 L20 -8 M8 0 L22 -2', br, 1.4); c.restore(); };
      c.save(); c.translate(0, Math.sin(p.k * TAU) * 2.4); wing(-1, tan); wing(1, tan);
      piece(c, 'M-5 -8 C-7 4 -5 18 0 26 C5 18 7 4 5 -8 Z', br, { s: .32 }); line(c, 'M-5 2 L5 2 M-5 8 L5 8 M-4 14 L4 14', tan, 1.7); disc(c, 1, -12, 7.6, 7, '#f0dfc0', { s: .24 }); dot(c, 0, -13, 2, '#3a1d2c'); dot(c, 5.4, -13, 1.9, '#3a1d2c'); line(c, 'M-2 -18 Q-6 -28 -12 -30 M4 -18 Q8 -28 14 -30', br, 1.8);
      c.restore();
    }
  };

  /* ---- Tallow Man: burns anyone standing close ---- */
  function tallow(big) {
    return {
      kind: 'claw', rest: { n: [.4, .5, 0], f: [.5, .5, 0] }, box: big ? { x: -72, y: -172, w: 156, h: 182 } : { x: -50, y: -142, w: 110, h: 150 },
      draw(c, p) {
        const wax = big ? '#f1dfb6' : '#f3e3bf', drip = '#fff6df', q = Math.sin(p.k * TAU * 2);
        const flame = (x, y, s) => { const g = c.createRadialGradient(x, y - 8 * s, 1, x, y - 8 * s, 26 * s); g.addColorStop(0, 'rgba(255,200,90,.6)'); g.addColorStop(1, 'rgba(255,150,40,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y - 8 * s, 26 * s, 0, TAU); c.fill(); line(c, `M${x} ${y + 3} L${x} ${y - 4}`, '#3a1d2c', 2.4); c.save(); c.translate(x, y); c.scale(s, s * (1 + q * .07)); fill(c, `M0 0 C9 -4 9 -14 ${q * 2} -27 C-8 -16 -10 -5 0 0 Z`, '#ff8f33'); fill(c, `M0 -1 C5 -4 5 -10 ${q} -18 C-5 -11 -5 -4 0 -1 Z`, '#ffd95e'); fill(c, 'M0 -2 C2.4 -4 2 -7 0 -10 C-2 -7 -2.4 -4 0 -2 Z', '#fff'); c.restore(); };
        const foot = (k, col) => piece(k, 'M-8 -6 L8 -6 C9 0 15 0 15 5 L-10 5 C-12 1 -8 -1 -8 -6 Z', col, { w: 1.4 });
        limb(c, 8, -20, p.legF * .7, p.kneeF * .5, 9, 7, 14, 13, dark(wax, .16), dark(wax, .16), k => foot(k, dark(wax, .16))); limb(c, -8, -20, p.legN * .7, p.kneeN * .5, 9, 7, 15, 14, wax, wax, k => foot(k, wax));
        body(c, p, 20, () => {
          limb(c, 20, -62, p.armF[0], p.armF[1], 14, 13, 11, 12, dark(wax, .16), dark(wax, .16), k => { disc(k, 0, 2, 7, 7, dark(wax, .1)); if (big) flame(0, -3, .55); });
          piece(c, 'M-21 -98 C-23 -70 -25 -40 -24 -14 C-12 -8 12 -8 24 -14 C25 -40 24 -70 22 -98 C10 -104 -10 -104 -21 -98 Z', wax, { s: .28, l: .8, dx: 6 });
          // wax runs
          piece(c, 'M-22 -98 C-10 -106 12 -106 23 -98 L23 -76 C20 -70 17 -74 16 -82 C14 -90 10 -88 10 -78 C10 -64 3 -64 3 -78 C2 -88 -3 -88 -4 -80 C-5 -58 -13 -58 -13 -78 C-14 -86 -18 -84 -18 -74 C-20 -68 -23 -72 -22 -98 Z', drip, { s: .16, l: .6 });
          for (const [x, y] of [[-17, -34], [14, -28], [-6, -22]]) piece(c, `M${x - 3} ${y - 9} C${x - 5} ${y} ${x - 3} ${y + 4} ${x} ${y + 4} C${x + 3} ${y + 4} ${x + 4} ${y} ${x + 3} ${y - 9} Z`, drip, { s: .16, w: 1 });
          line(c, 'M-24 -40 Q0 -33 25 -41', '#a8352f', 4.4); disc(c, 2, -37, 5, 5, '#c0392f', { w: 1.2 }); line(c, 'M0 -37 L4 -37 M2 -39 L2 -35', '#ffd9a0', 1.2);
          // face
          fill(c, 'M-4 -66 C-2 -72 6 -71 6 -65 C6 -60 -3 -60 -4 -66 Z M12 -66 C13 -72 20 -71 20 -65 C20 -60 12 -60 12 -66 Z', '#4a2430'); dot(c, 2.6, -65, 2, '#ff9a3c'); dot(c, 16.6, -65, 1.8, '#ff9a3c'); line(c, 'M-5 -75 L6 -72 M12 -72 L21 -75', '#b99a66', 3); fill(c, 'M0 -54 C5 -57 13 -57 18 -54 C19 -45 14 -42 9 -42 C3 -42 -1 -46 0 -54 Z', '#4a2430'); line(c, 'M5 -56 L5 -49 M12 -56.6 L12 -51', drip, 2.6);
          flame(1, -101, big ? 1.35 : 1.1);
          if (big) { for (const [x, y, s] of [[-17, -99, .75], [18, -99, .75]]) flame(x, y, s); piece(c, 'M-25 -92 L-22 -103 L-12 -96 L1 -104 L13 -96 L23 -103 L26 -92 C12 -87 -12 -87 -25 -92 Z', '#e0a83a', { s: .34, l: .7 }); }
          limb(c, -20, -62, p.armN[0], p.armN[1], 15, 14, 12, 13, wax, wax, k => { disc(k, 0, 2, 8, 7.6, wax); if (big) flame(0, -3, .6); });
        });
      }
    };
  }
  F.tallow = tallow(false);

  /* ---- Sod Boar: turf on the hoof ---- */
  function boar(c, p, o) {
    const run = p.anim === 'walk', s = Math.sin(p.k * TAU), q = Math.cos(p.k * TAU), S = run ? 1 : 0, lunge = p.anim === 'attack' ? Math.max(0, Math.sin(p.k * Math.PI)) : 0;
    const leg = (x, a, b, col) => limb(c, x, -26, a, b, 12, 11, 12, 9, col, col, k => slab(k, -5, -3, 11, 7, '#3a2a34', 2, { w: 1 }));
    c.save(); c.translate(lunge * 12, run ? -Math.abs(q) * 3 : p.bob * .4); c.rotate(lunge * .08 + (run ? s * .03 : 0));
    leg(-20, S * -s * .7, S * -.4, o.legF); leg(22, S * s * .7, S * -.3, o.legF);
    o.back && o.back(c); piece(c, 'M-44 -34 C-48 -60 -22 -72 4 -70 C28 -68 42 -56 40 -38 C38 -22 20 -16 0 -16 C-22 -15 -42 -20 -44 -34 Z', o.col, { s: .36, dx: 6, dy: 5 }); o.hide(c);
    leg(-27, S * s * .7, S * -.4, o.leg); leg(14, S * -s * .7, S * -.3, o.leg);
    c.save(); c.translate(38, -46); c.rotate(lunge * .35 - S * s * .05); o.head(c, lunge); c.restore(); c.restore();
  }
  F.boar = {
    kind: 'bite', box: { x: -64, y: -98, w: 148, h: 106 },
    draw(c, p) {
      boar(c, p, {
        col: '#6f4d3c', leg: '#5d3f35', legF: '#48303a',
        hide(k) {
          line(k, 'M-34 -28 Q-26 -24 -18 -27 M4 -24 Q12 -21 20 -26 M-12 -38 Q-6 -35 0 -38', '#4b3230', 2);
          piece(k, 'M-46 -40 C-50 -62 -40 -70 -36 -76 L-31 -70 L-24 -82 L-17 -73 L-8 -86 L0 -74 L9 -84 L14 -72 L24 -78 L28 -66 L36 -68 C42 -58 42 -52 38 -48 C30 -54 26 -48 20 -52 C12 -46 6 -52 0 -48 C-8 -44 -14 -52 -22 -46 C-30 -42 -36 -48 -46 -40 Z', '#6b9a41', { s: .34 });
          line(k, 'M-30 -62 L-32 -72 M-14 -64 L-10 -76 M4 -64 L8 -75 M20 -62 L24 -70', '#a4c85c', 1.8); for (const [x, y] of [[-22, -60], [12, -60]]) { for (let i = 0; i < 5; i++) dot(k, x + Math.cos(i * 1.256) * 3.4, y + Math.sin(i * 1.256) * 3.4, 2, '#fff3d8'); dot(k, x, y, 1.9, '#e6ad3a'); }
        },
        head(k, l) {
          piece(k, 'M-6 -20 L-10 -38 L6 -24 Z', '#5d3f35'); piece(k, 'M-14 0 C-16 -22 0 -28 14 -20 L32 -8 C37 -3 36 8 30 10 L12 14 C-2 18 -14 12 -14 0 Z', '#7d5843', { s: .34 }); piece(k, 'M26 -10 C34 -10 39 -2 37 6 C34 12 28 10 26 6 Z', '#d99a8a', { w: 1.2 }); dot(k, 32, -2, 1.5, '#4a2430'); dot(k, 33, 4, 1.4, '#4a2430');
          piece(k, 'M14 10 C18 12 26 6 27 -8 C33 4 28 18 16 17 Z', '#fff3d8', { s: .24 }); fill(k, 'M2 -12 L13 -8 L4 -4 Z', '#ffcf4d'); dot(k, 7, -8, 1.6, '#7a1f2b'); line(k, 'M-1 -15 L14 -9', '#4b3230', 2.6); piece(k, 'M-14 -14 C-8 -32 6 -30 12 -24 C4 -22 -2 -18 -4 -8 Z', '#6b9a41', { w: 1.2 });
        }
      });
    }
  };

  /* ---- Wicker Giant ---- */
  const weave = (k, x, y, w, h, col, st = 7) => { for (let j = 0, yy = y; yy < y + h; yy += st, j++) for (let i = 0, xx = x + (j % 2 ? st : 0); xx < x + w; xx += st * 2, i++) line(k, `M${xx} ${yy} q${st * .7} ${-st * .5} ${st * 1.4} 0`, col, st * .36); };
  F.wicker = {
    kind: 'claw', rest: { n: [.25, .35, 0], f: [.3, .35, 0] }, box: { x: -82, y: -178, w: 176, h: 186 },
    draw(c, p) {
      const w1 = '#b9803f', w2 = '#8a5629', lit = '#ffb347';
      const wk = (d, col, bx) => piece(c, d, col, { s: .38, dx: 6, dy: 5, in: k => weave(k, bx[0], bx[1], bx[2], bx[3], dark(col, .3)) });
      const foot = (k, col) => piece(k, 'M-12 -8 L12 -8 L18 5 L-14 5 Z', col, { w: 1.6 });
      limb(c, 14, -40, p.legF * .6, p.kneeF * .6, 18, 14, 20, 18, dark(w1, .2), dark(w1, .2), k => foot(k, w2)); limb(c, -15, -40, p.legN * .6, p.kneeN * .6, 18, 14, 22, 20, w1, w1, k => foot(k, w2));
      body(c, p, 40, () => {
        limb(c, 33, -98, p.armF[0], p.armF[1], 26, 22, 18, 17, dark(w1, .2), dark(w1, .2), k => { disc(k, 0, 4, 13, 12, dark(w1, .14)); });
        // glow inside the ribs
        fill(c, 'M-30 -108 L30 -108 L26 -40 L-26 -40 Z', '#5b2a20'); const g = c.createRadialGradient(0, -72, 4, 0, -72, 34); g.addColorStop(0, '#fff0a8'); g.addColorStop(.5, lit); g.addColorStop(1, 'rgba(200,70,30,.2)'); c.fillStyle = g; c.fillRect(-28, -104, 56, 62);
        for (const x of [-26, -14, 0, 14, 26]) line(c, `M${x * 1.15} -110 Q${x * 1.5} -74 ${x} -38`, w1, 5.4); for (const y of [-100, -86, -58, -46]) line(c, `M-33 ${y} Q0 ${y + 8} 33 ${y}`, w2, 5);
        wk('M-40 -116 C-30 -128 30 -128 40 -116 L37 -96 C20 -90 -20 -90 -37 -96 Z', w1, [-42, -122, 84, 34]); wk('M-32 -48 C-10 -42 10 -42 32 -48 L28 -30 C10 -25 -10 -25 -28 -30 Z', w1, [-34, -50, 70, 26]);
        at(c, 2, -118, p.head, () => {
          wk('M-20 -4 C-24 -30 -12 -38 2 -38 C16 -38 26 -30 22 -4 C12 2 -12 2 -20 -4 Z', '#c9934a', [-24, -40, 50, 44]); fill(c, 'M-6 -24 L6 -20 L0 -13 C-6 -14 -8 -20 -6 -24 Z M21 -24 L11 -20 L15 -13 C20 -14 22 -20 21 -24 Z', '#4a1f1c'); dot(c, 0, -18.6, 2.6, lit); dot(c, 16, -18.6, 2.4, lit); line(c, 'M-4 -6 Q8 0 18 -7', '#4a1f1c', 3.4);
          for (const [x, a] of [[-14, -.7], [-5, -.25], [6, .15], [16, .6]]) { c.save(); c.translate(x, -35); c.rotate(a); line(c, 'M0 4 L0 -13 M0 -5 L5 -11', w2, 3.4); c.restore(); }
        });
        limb(c, -34, -98, p.armN[0], p.armN[1], 27, 23, 20, 19, w1, w1, k => { disc(k, 0, 5, 15, 14, w1, { s: .34 }); line(k, 'M-8 12 L-6 18 M0 14 L0 20 M8 12 L7 18', w2, 4); });
      });
    }
  };

  /* ---- Rook Rider: a strawling with ideas above its station ---- */
  F.rider = {
    kind: 'fly', fly: 1, box: { x: -80, y: -92, w: 164, h: 152 },
    draw(c, p) {
      c.save(); c.translate(0, 6); c.scale(1.18, 1.18);
      const ink = '#2f3a52', f = Math.cos(p.k * TAU), wy = f * 30;
      c.translate(0, -f * 3);
      const wing = (x, y, m, col) => piece(c, `M${x} ${y} C${x - 12 * m} ${y - wy * .5 - 6} ${x - 30 * m} ${y - wy - 8} ${x - 46 * m} ${y - wy} L${x - 40 * m} ${y - wy + 8} L${x - 36 * m} ${y - wy * .8 + 14} L${x - 28 * m} ${y - wy * .7 + 13} L${x - 22 * m} ${y - wy * .5 + 18} L${x - 14 * m} ${y - wy * .35 + 15} L${x + 6 * m} ${y + 12} Z`, col);
      wing(6, -6, .82, dark(ink, .25)); piece(c, 'M-18 0 L-46 -7 L-41 0 L-47 5 L-39 7 L-41 14 L-16 9 Z', dark(ink, .1));
      piece(c, 'M-24 2 C-20 -14 4 -18 18 -11 C24 -2 14 14 -4 15 C-16 15 -24 11 -24 2 Z', ink, { l: .25 });
      // rider
      piece(c, 'M-10 -30 C-14 -22 -13 -14 -14 -8 L6 -8 C6 -16 6 -24 4 -30 Z', STRAW, { s: .34 }); line(c, 'M-12 -17 L5 -18', '#a8352f', 2.8); disc(c, -1, -40, 11, 10.6, '#ecc877', { s: .3 }); dot(c, 2, -41, 2.3, '#4a2430'); dot(c, 7.6, -41, 2, '#4a2430'); line(c, 'M0 -35.6 L8 -36', '#4a2430', 1.4); line(c, 'M-1 -46 L4 -44 M6 -44 L10 -46', '#4a2430', 1.5);
      piece(c, 'M-13 -41 C-14 -54 -2 -56 3 -55 C10 -54 13 -48 11 -43 C3 -48 -6 -47 -13 -41 Z', '#7b8498', { s: .36, l: .7 }); line(c, 'M0 -55 L-2 -62', '#d4392f', 3);
      line(c, 'M-20 -14 L40 -30', '#4a2c2f', 4.4); line(c, 'M-20 -14 L40 -30', '#b9803f', 2.4); fill(c, 'M38 -33 L50 -33 L40 -27 Z', '#d5d9e0'); limb(c, -4, -27, .9, .5, 7, 7, 3.6, 3.6, '#94602f', '#94602f');
      piece(c, 'M6 -8 C6 -24 20 -28 28 -21 C34 -15 31 -4 22 -1 C14 1 7 0 6 -8 Z', ink, { l: .28 }); piece(c, 'M29 -18 C38 -18 44 -13 47 -8 C40 -10 34 -9 29 -9 Z', '#c9c2b0', { s: .3 }); piece(c, 'M12 -24 C18 -28 28 -24 30 -17 L20 -14 Z', '#9aa4b4', { l: .7, w: 1.2 }); dot(c, 23, -14, 3.6, '#ff8a5c'); dot(c, 24, -13.6, 1.7, '#3a1d2c'); line(c, 'M26 -8 Q10 0 0 -20', '#a56a3a', 1.8);
      wing(-3, -4, 1, light(ink, .1)); c.restore();
    }
  };

  LS.foeArt = F; LS.artParts = { straw, STRAW, STRAWD, weave, tallow, boar };
})();
