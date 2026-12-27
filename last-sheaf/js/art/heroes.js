/* The twelve heroes, painted as paper puppets. Each entry: attack kind, sprite box, draw(c, pose). */
(function () {
  'use strict';
  const { TAU, lerp } = LS.util;
  const { P, piece, fill, line, disc, dot, slab, at, limb, light, dark, oval, box, poly, alpha } = LS.paint;
  const { face, skull, legs, body, hand, reach, ik } = LS.rig;

  const H = {};

  /* ---- Maren Oakhand: round oak shield, short sword, wheat-green tabard ---- */
  H.maren = {
    kind: 'swingF', box: { x: -46, y: -128, w: 112, h: 136 },
    draw(c, p) {
      const skin = '#e9a878', hair = '#a8432a', green = '#5d7f3a', steel = '#c9ccd0', gold = '#e6ad3a';
      legs(c, p, { col: '#7a5a48', boot: '#4b2a30', w: 11, gap: 7 });
      body(c, p, 30, () => {
        // far arm with sword
        limb(c, 12, -57, p.armF[0], p.armF[1], 14, 12, 10, 8, dark('#d9c9a4', .15), dark(skin, .15), k => {
          at(k, 0, 1, p.armF[2], () => {
            piece(k, 'M-3.4 4 L-3.2 38 L0 46 L3.4 38 L3.4 4 Z', steel, { s: .35, l: .7, dx: 3, dy: 0 });
            line(k, 'M0 8 L0 36', '#8f95a3', 1.2);
            slab(k, -9, 1, 18, 5, gold, 2.4); slab(k, -2.4, -8, 4.8, 10, '#6b3b2c', 2);
          });
          hand(k, skin);
        });
        // braid behind
        piece(c, 'M-15 -84 C-27 -80 -28 -62 -23 -50 C-22 -45 -27 -42 -24 -38 C-17 -40 -14 -46 -16 -54 C-18 -64 -14 -72 -8 -76 Z', hair);
        line(c, 'M-24 -70 L-16 -66 M-25 -61 L-17 -59 M-24 -53 L-17 -51', dark(hair, .3), 1.5);
        slab(c, -27, -45, 9, 4.6, '#d4392f', 2);
        // mail skirt, tabard, belt
        piece(c, 'M-17 -40 L-22 -21 Q0 -14 22 -21 L16 -40 Z', '#9aa0ab', { s: .35 });
        line(c, 'M-18 -29 Q0 -23 18 -29 M-20 -24 Q0 -18 20 -24', '#737a8b', 1.3);
        piece(c, 'M-15 -62 C-20 -52 -18 -42 -18 -34 L-12 -15 L12 -15 L16 -36 C16 -46 16 -54 12 -62 Z', green, { s: .32 });
        line(c, 'M0 -58 L0 -18', dark(green, .25), 1.4);
        slab(c, -18, -38, 35, 6, '#6b3b2c', 2); slab(c, 1, -39.4, 9, 8.6, gold, 2);
        piece(c, 'M-17 -60 C-22 -56 -21 -48 -16 -46 L-8 -50 L-6 -62 Z', steel, { s: .35, l: .7 });
        piece(c, 'M8 -62 L18 -58 C20 -52 18 -48 14 -47 L8 -52 Z', steel, { s: .35, l: .7 });
        // head
        at(c, 1, -62, p.head, () => {
          skull(c, 1, -17, skin);
          face(c, 1, -16, { skin, blink: p.blink, brow: 1.4, browCol: '#7c2d1c', browW: 2.3, mouth: p.anim === 'attack' ? 'shout' : 'smile' });
          piece(c, 'M-18 -13 C-22 -34 -8 -40 4 -38 C17 -37 22 -27 20 -19 C15 -26 9 -28 4 -28 C-2 -24 -9 -24 -12 -20 C-13 -14 -13 -10 -14 -6 C-17 -7 -18 -10 -18 -13 Z', hair);
          line(c, 'M-14 -22 C-10 -32 2 -35 12 -33', light(hair, .35), 1.8);
          slab(c, -19, -27.5, 40, 5, gold, 2.4, { s: .3 }); disc(c, 8, -25, 3.4, 3.4, '#d4392f', { w: 1 });
        });
        // near arm with shield
        limb(c, -12, -56, p.armN[0] + .12, p.armN[1] + .1, 13, 12, 10, 9, '#d9c9a4', skin, k => {
          c.save(); k.rotate(p.armN[0] + .12 + p.armN[1] + .1);
          disc(k, 2, 0, 20, 23, '#9a6236', { s: .34, dx: 5, dy: 4 });
          line(k, 'M-11 -17 L-11 17 M-3 -21 L-3 21 M6 -21 L6 21 M14 -16 L14 16', '#75452a', 1.5);
          k.strokeStyle = gold; k.lineWidth = 4.2; k.beginPath(); k.ellipse(2, 0, 18.4, 21.4, 0, 0, TAU); k.stroke();
          line(k, 'M2 16 L2 -8', '#f7dc8a', 2.6);
          for (const [y, d] of [[-8, 5], [-3, 6], [2, 6]]) { line(k, `M2 ${y + 6} Q${2 - d} ${y + 3} ${2 - d} ${y - 3} M2 ${y + 6} Q${2 + d} ${y + 3} ${2 + d} ${y - 3}`, '#f7dc8a', 2.8); }
          disc(k, 2, -12, 2.6, 4, '#f7dc8a', { w: .8 });
          c.restore();
        });
      });
    }
  };

  /* ---- Wren Fletcher: green hood, fox collar, longbow ---- */
  H.wren = {
    kind: 'bow', box: { x: -48, y: -122, w: 112, h: 130 },
    draw(c, p) {
      const skin = '#d99a6c', hood = '#3f7a5b', leather = '#8a5632', aim = p.aim || 0;
      legs(c, p, { col: '#5a4a52', shin: '#8a5632', boot: '#5d3526', w: 9, gap: 5 });
      body(c, p, 30, () => {
        // quiver
        at(c, -10, -56, -.45, () => {
          for (const x of [-4, 0, 4]) { line(c, `M${x} 0 L${x} -16`, '#c79a5b', 1.6); piece(c, `M${x - 2.6} -19 L${x} -24 L${x + 2.6} -19 L${x + 2.2} -11 L${x - 2.2} -11 Z`, x ? '#f5ead2' : '#d4392f', { w: .8, dx: 1, dy: 1 }); }
          slab(c, -7, -6, 14, 30, leather, 5); slab(c, -7.6, -5, 15.2, 5, '#d9a441', 2);
        });
        // cape
        piece(c, 'M-10 -62 C-22 -50 -25 -32 -27 -17 C-18 -14 -10 -16 -4 -20 L6 -58 Z', dark(hood, .1));
        // tunic
        piece(c, 'M-13 -61 C-16 -48 -15 -38 -17 -21 C-6 -16 8 -16 17 -21 C15 -38 14 -50 11 -61 Z', '#c98a3c', { s: .32 });
        line(c, 'M1 -58 L2 -40', '#8a5632', 1.6); line(c, 'M-2 -54 L5 -52 M-2 -49 L5 -47 M-1 -44 L5 -42', '#f5ead2', 1.3);
        slab(c, -16, -38, 31, 5, leather, 2); disc(c, 5, -35.5, 3.6, 3.6, '#e6ad3a', { w: 1 });
        slab(c, -13, -33, 8, 8, dark(leather, .1), 2);
        // bow arm (far)
        const bx = 11, by = -55, a1 = .55 + aim * 1.02, a2 = .5 * (1 - aim) + .02;
        const H1 = reach(bx, by, a1, a2, 14, 14);
        limb(c, bx, by, a1, a2, 14, 14, 9, 7.6, dark('#c98a3c', .15), dark(skin, .12), k => hand(k, skin, 4.6));
        const nx = -9, ny = -55, d = p.draw, n1 = .3 + aim * (1.1 - d * 1.1), n2 = .5 + aim * (.3 + d * 1.75);
        const H2 = reach(nx, ny, n1, n2, 13, 13);
        c.save(); c.translate(H1[0], H1[1]); c.rotate(aim ? -.02 : .3);
        const pull = aim * d;
        line(c, `M-4 -35 C6 -26 7 -10 3 0 C7 10 6 26 -4 35`, '#5d3526', 6); line(c, `M-4 -35 C6 -26 7 -10 3 0 C7 10 6 26 -4 35`, '#a56a3a', 3.6);
        slab(c, 1, -6, 5.4, 12, '#d4392f', 2);
        c.restore();
        // string and arrow follow the pulling hand
        const co = Math.cos(aim ? -.02 : .3), si = Math.sin(aim ? -.02 : .3);
        const T = [H1[0] - 4 * co + 35 * si, H1[1] - 4 * si - 35 * co], B = [H1[0] - 4 * co - 35 * si, H1[1] - 4 * si + 35 * co];
        const mid = pull > .02 ? H2 : [(T[0] + B[0]) / 2, (T[1] + B[1]) / 2];
        line(c, `M${T[0]} ${T[1]} L${mid[0]} ${mid[1]} L${B[0]} ${B[1]}`, '#fff3d8', 1.3);
        if (pull > .02) { line(c, `M${H2[0]} ${H2[1]} L${H1[0] + 14} ${H1[1]}`, '#c79a5b', 2); fill(c, `M${H1[0] + 21} ${H1[1]} l-9 -3.6 l2 3.6 l-2 3.6 Z`, '#8f95a3'); }
        // head and hood
        at(c, 0, -62, p.head, () => {
          piece(c, 'M-20 -2 C-28 -20 -20 -40 -2 -41 C6 -46 16 -42 24 -44 C20 -38 22 -34 21 -28 C24 -16 20 -4 12 2 Z', hood);
          skull(c, 3, -16, skin, { r: 15.5, ear: false });
          piece(c, 'M-11 -13 C-12 -28 0 -33 12 -30 C9 -27 6 -26 7 -22 C2 -26 -2 -22 -4 -18 C-7 -16 -8 -12 -9 -8 Z', '#5b3324', { w: 1.2 });
          face(c, 3, -14.5, { skin, s: .92, blink: p.blink, brow: .8, browCol: '#5b3324', mouth: 'smile' });
          for (const [x, y] of [[-1, -10], [2, -8.6], [11, -10]]) dot(c, x, y, .8, 'rgba(140,60,30,.6)');
          piece(c, 'M-20 -2 C-26 -18 -20 -38 -3 -40 C8 -41 18 -36 21 -28 C12 -35 2 -35 -5 -30 C-13 -24 -14 -10 -9 1 Z', hood);
          // fox collar
          piece(c, 'M-17 3 C-19 -4 -10 -6 -5 -2 C2 -6 12 -5 15 0 C18 6 10 9 5 6 C-1 10 -14 11 -17 3 Z', '#d9682b', { s: .25 });
          piece(c, 'M8 1 C14 0 18 5 15 9 C11 9 8 6 8 1 Z', '#fff3d8', { w: 1 });
        });
        limb(c, nx, ny, n1, n2, 13, 13, 9, 7.6, '#c98a3c', skin, k => { slab(k, -4.4, -9, 8.8, 7, leather, 2); hand(k, skin, 4.6); });
      });
    }
  };

  /* ---- Brother Barley: round monk with a keg on his back and a ladle ---- */
  H.barley = {
    kind: 'swing', rest: { n: [.2, .4, 3.05] }, box: { x: -62, y: -118, w: 126, h: 126 },
    draw(c, p) {
      const skin = '#f0b48a', robe = '#8c5a3a', beer = '#e8a52e';
      legs(c, p, { h: 20, col: '#7a4c33', boot: '#5a3a2a', w: 11, gap: 8 });
      body(c, p, 22, () => {
        // keg
        c.save(); c.translate(-23, -46); c.rotate(-.12);
        disc(c, 0, 0, 17, 21, '#a8692f', { s: .35, dx: 4 });
        line(c, 'M-9 -17 L-9 17 M0 -21 L0 21 M9 -17 L9 17', '#7d4a22', 1.4);
        line(c, 'M-15 -9 Q0 -13 15 -9 M-15 9 Q0 13 15 9', '#6f7482', 3.4);
        slab(c, -23, -3, 9, 4, '#e6ad3a', 1.6); slab(c, -23, -3, 3.4, 9, '#e6ad3a', 1.4);
        c.restore();
        limb(c, 17, -46, .55 + p.armF[0] * .5, .9, 11, 11, 11, 8, dark(robe, .16), dark(skin, .12), k => {
          c.save(); k.rotate(.55 + p.armF[0] * .5 + .9);
          slab(k, -3, -11, 13, 15, '#b9803f', 2); line(k, 'M10 -8 Q16 -6 15 -1 Q14 3 10 2', '#8a5632', 2.4);
          line(k, 'M-3 -6 L10 -6 M-3 0 L10 0', '#7d4a22', 1.2);
          disc(k, 0, -12, 4, 3.6, '#fff8e6', { w: 1 }); disc(k, 6, -13, 5, 4, '#fff8e6', { w: 1 }); disc(k, 3, -14.5, 4, 3.4, '#fff8e6', { w: 1 });
          c.restore(); hand(k, skin, 4.8);
        });
        // belly robe
        piece(c, 'M-16 -56 C-31 -44 -32 -26 -28 -10 C-14 -4 14 -4 28 -10 C33 -28 29 -46 14 -56 Z', robe, { s: .34, dx: 5, dy: 3 });
        line(c, 'M-20 -14 C-17 -10 -10 -8 -6 -8 M12 -9 C18 -10 22 -12 24 -16', dark(robe, .3), 1.8);
        line(c, 'M-28 -24 Q0 -14 29 -25', '#f0dcae', 4); line(c, 'M-28 -24 Q0 -14 29 -25', '#c9a96b', 1.2);
        line(c, 'M12 -19 C14 -12 11 -8 13 -2', '#f0dcae', 3.2); dot(c, 13, -1, 2.8, '#f0dcae');
        line(c, 'M6 -52 Q9 -38 5 -31', '#d9a441', 1.5); piece(c, 'M1 -32 l9 0 l-4.5 9 Z', '#e6ad3a', { w: .9, dx: 1, dy: 1 });
        // head
        at(c, 2, -54, p.head, () => {
          piece(c, 'M-20 -2 C-20 -14 18 -14 21 -3 C16 5 -14 6 -20 -2 Z', dark(robe, .12));
          skull(c, 2, -20, skin, { r: 18.5 });
          face(c, 2, -19, { skin, blink: p.blink, browCol: '#8a4a24', browW: 2.6, mouth: 'grin', nosePath: 'M5 -1 C12 0 13 7 6.6 6.8 C3 6.4 3.4 1 5 -1 Z', noseCol: '#e0825c' });
          // tonsure: hair ring, shiny crown
          piece(c, 'M-17 -25 C-23 -18 -22 -6 -15 -3 C-13 -8 -13 -14 -10 -18 C-2 -26 10 -26 15 -21 C18 -18 19 -14 20 -11 C25 -18 23 -26 17 -29 C6 -34 -9 -33 -17 -25 Z', '#a5492b');
          line(c, 'M-15 -22 C-8 -29 6 -30 15 -26', '#c96f42', 1.6); line(c, 'M-6 -36.5 Q-1 -38.6 5 -37.6', '#fff1c9', 2);
        });
        // near arm with ladle
        limb(c, -15, -46, p.armN[0], p.armN[1], 12, 11, 12, 9, robe, skin, k => {
          at(k, 0, 1, p.armN[2], () => {
            line(k, 'M0 -6 L0 34', '#5d3526', 5); line(k, 'M0 -6 L0 34', '#b9803f', 3);
            disc(k, 2, 40, 10, 9, '#8f95a3', { s: .35, l: .7 }); fill(k, oval(0, 38, 6, 4.4, .3), beer);
          });
          hand(k, skin, 5.2);
        });
      });
    }
  };

  /* ---- Ottoline Spark: singed orange hair, goggles, brass blunderbuss ---- */
  H.ottoline = {
    kind: 'gun', box: { x: -52, y: -124, w: 128, h: 132 },
    draw(c, p) {
      const skin = '#f2c39b', hair = '#e4642b', coat = '#2f6c78', leather = '#8a5632', brass = '#e6ad3a', aim = p.aim || 0;
      legs(c, p, { h: 28, col: '#57506b', boot: '#6b3b2c', w: 10, gap: 6 });
      body(c, p, 28, () => {
        piece(c, 'M-6 -98 L-20 -108 L-18 -97 L-32 -98 L-25 -88 L-38 -82 L-26 -77 L-35 -66 L-21 -67 L-22 -56 L-10 -62 L4 -74 Z', hair);
        fill(c, 'M-20 -108 L-18 -97 L-13 -102 Z M-32 -98 L-25 -88 L-22 -96 Z M-38 -82 L-26 -77 L-28 -86 Z M-35 -66 L-21 -67 L-27 -74 Z', '#5a2a2a');
        const ang = lerp(.62, 0, aim) - p.fire * .4, gx = 0 - p.fire * 6, gy = -40 - aim * 5;
        const on = (x, y) => [gx + Math.cos(ang) * x - Math.sin(ang) * y, gy + Math.sin(ang) * x + Math.cos(ang) * y];
        const hf = on(17, 4), hn = on(-7, 5), af = ik(11, -53, hf[0], hf[1], 13, 13), an = ik(-10, -53, hn[0], hn[1], 13, 13);
        piece(c, 'M-14 -60 C-19 -48 -18 -34 -22 -17 C-8 -11 10 -11 21 -17 C18 -34 17 -48 12 -60 Z', coat, { s: .32 });
        piece(c, 'M-7 -55 L11 -55 C12 -44 15 -30 16 -16 C6 -11 -4 -11 -11 -15 C-10 -30 -8 -44 -7 -55 Z', leather, { s: .3 });
        line(c, 'M-7 -54 L-12 -60 M11 -54 L12 -60', '#5d3526', 2.6); slab(c, -5, -32, 17, 11, dark(leather, .12), 2);
        for (const x of [-2, 3, 8]) { slab(c, x - 1.8, -39, 3.8, 11, '#d4392f', 1.2, { w: .8, dx: 1 }); line(c, `M${x} -39 q1 -4 3 -4`, '#f5ead2', 1); }
        line(c, 'M-5 -32 L12 -32', '#e6ad3a', 1.4);
        limb(c, 11, -53, af[0], af[1], 13, 13, 9.6, 8, dark(coat, .18), dark('#e8d3ac', .16), k => disc(k, 0, 0, 5, 5, '#7a4b30'));
        at(c, 1, -60, p.head, () => {
          skull(c, 1, -17, skin, { r: 17 });
          face(c, 1, -15.5, { skin, blink: p.blink, brow: -.8, browCol: '#a8431c', mouth: 'grin' });
          c.fillStyle = 'rgba(70,40,50,.35)'; c.beginPath(); c.ellipse(-3, -5, 5, 2.6, -.4, 0, TAU); c.fill();
          piece(c, 'M-18 -12 C-24 -30 -14 -40 -16 -48 C-8 -44 -4 -46 -2 -53 C3 -46 8 -45 14 -49 C14 -42 20 -40 25 -40 C21 -34 21 -28 19 -23 C14 -27 7 -28 2 -26 C-6 -27 -11 -22 -13 -15 Z', hair);
          fill(c, 'M-16 -48 C-13 -46 -11 -45 -9 -45.4 L-14 -40 Z M-2 -53 C0 -49 2 -47.4 4 -47 L-4 -46 Z M14 -49 L13.6 -44 L8 -46.6 Z M25 -40 L20 -41 L21 -35 Z', '#5a2a2a');
          line(c, 'M-18 -22 L20 -25', '#5d3526', 4);
          for (const x of [0, 13]) { disc(c, x, -26, 7, 6.6, brass, { s: .3 }); disc(c, x, -26, 4.4, 4.2, '#7fd0cf', { s: .35, l: .8, w: 1.2 }); }
        });
        c.save(); c.translate(gx, gy); c.rotate(ang);
        piece(c, 'M-15 -4 L-31 0 C-34 5 -32 11 -28 12 L-12 6 L12 5 L12 -4 Z', '#8a4f2c', { s: .32 });
        slab(c, 8, -4.6, 26, 9, '#8f95a3', 2, { l: .7 }); slab(c, 12, -5.6, 5, 11, brass, 1.6); slab(c, 26, -5.6, 5, 11, brass, 1.6);
        piece(c, 'M32 -5 C39 -6 44 -10 47 -14 C50 -8 50 8 47 14 C44 9 39 5 32 5 Z', brass, { s: .34, l: .7 }); fill(c, oval(47.6, 0, 3, 11.4), '#4a2430');
        piece(c, 'M-4 -4 L-7 -11 L0 -10 L3 -4 Z', '#6d7284', { w: 1 }); line(c, 'M-3 6 q3 6 7 0', '#6d7284', 1.8);
        c.restore();
        limb(c, -10, -53, an[0], an[1], 13, 13, 10, 8.4, coat, '#e8d3ac', k => disc(k, 0, 0, 5.4, 5.4, '#9a6236'));
      });
    }
  };

  /* ---- Goran Anvil: a wall of a smith with a glowing hammer ---- */
  H.goran = {
    kind: 'swing', rest: { n: [.14, .3, 2.75], f: [.16, .3, 1.6] }, box: { x: -64, y: -122, w: 144, h: 130 },
    draw(c, p) {
      const skin = '#b9774b', beard = '#3a2c3a', apron = '#80492e', glow = '#ff9a3c';
      legs(c, p, { h: 23, col: '#555a75', boot: '#3b2a30', w: 13, gap: 9 });
      body(c, p, 23, () => {
        limb(c, 23, -55, p.armF[0], p.armF[1], 15, 13, 15, 13, dark(skin, .2), dark(skin, .2), k => { slab(k, -7.4, -12, 14.8, 9, '#4a4f66', 3); hand(k, dark(skin, .14), 7); });
        piece(c, 'M-22 -64 C-34 -56 -29 -36 -24 -18 C-8 -11 10 -11 24 -18 C29 -36 33 -56 20 -64 Z', '#dccaa6', { s: .32, dx: 5 });
        piece(c, 'M-13 -56 L15 -56 C16 -42 20 -28 21 -15 C6 -8 -8 -8 -18 -14 C-17 -28 -14 -42 -13 -56 Z', apron, { s: .32 });
        line(c, 'M-13 -56 L-20 -63 M15 -56 L18 -63', '#5a3222', 4); slab(c, -21, -34, 43, 6, '#5a3222', 2); slab(c, 3, -35.6, 10, 9, '#e6ad3a', 2);
        line(c, 'M-9 -28 L-9 -16 M-5 -28 L-5 -18', '#8f95a3', 2.6);
        at(c, 1, -61, p.head, () => {
          skull(c, 2, -16, skin, { r: 17 }); dot(c, -8, -8, 2.4, '#e6ad3a');
          line(c, 'M-6 -31 Q0 -34 8 -32', '#eab98e', 2.2);
          face(c, 2, -17, { skin, blink: p.blink, brow: 1.6, browCol: beard, browW: 3.6, mouth: 'none', nosePath: 'M5 0 C12 1 13 8 6.6 7.8 C3 7.4 3.4 2 5 0 Z', noseCol: '#a86540' });
          piece(c, 'M-16 -14 C-22 6 -13 24 -1 30 C2 33 6 33 9 30 C21 24 26 8 20 -12 C18 -6 14 -5 11 -7 C8 -9 4 -9 1 -7 C-5 -4 -12 -6 -16 -14 Z', beard, { s: .3, l: .22 });
          line(c, 'M-9 2 Q-7 14 0 22 M2 4 Q2 16 5 25 M13 2 Q14 14 9 22', '#5d4a5c', 1.6);
          piece(c, 'M8 -6 C3 -9 -5 -6 -8 -1 C-2 1 4 0 8 -3 C12 0 18 0 23 -2 C20 -7 13 -9 8 -6 Z', light(beard, .12), { w: 1 });
          slab(c, 1, 18, 7, 4.4, '#e6ad3a', 1.6, { w: 1 });
        });
        limb(c, -21, -56, p.armN[0], p.armN[1], 15, 14, 16, 14, skin, skin, k => {
          at(k, 0, 2, p.armN[2], () => {
            line(k, 'M0 -10 L0 34', '#4a2c2f', 6.4); line(k, 'M0 -10 L0 34', '#9a6236', 4);
            piece(k, 'M-17 30 L17 30 L19 48 L-19 48 Z', '#666b80', { s: .4, l: .6 }); fill(k, 'M-19 41 L19 41 L19 48 L-19 48 Z', glow); line(k, 'M-17 45 L17 45', '#ffe08a', 2.4);
            slab(k, -5, 27, 10, 24, '#4a4f66', 2);
          });
          slab(k, -8, -13, 16, 9, '#4a4f66', 3); hand(k, skin, 7.6);
        });
      });
    }
  };

  /* ---- Pip Gosling riding Duchess the goose ---- */
  H.pip = {
    kind: 'mount', fly: 0, box: { x: -66, y: -132, w: 156, h: 140 },
    draw(c, p) {
      const white = '#f6efe2', shade = '#c9bcd0', orange = '#ef8a2c', skin = '#e9b184';
      const walk = p.anim === 'walk', atk = p.anim === 'attack' ? Math.sin(Math.min(1, p.k * 1.25) * Math.PI) : 0;
      const wob = walk ? p.sway * .06 : p.sway * .012, flap = walk ? p.sway * .22 : atk * .9;
      const foot = k => piece(k, 'M-4 -3 L4 -3 L12 3 L6 4 L1 3 L-4 5 L-7 3 Z', orange, { w: 1, dx: 1, dy: 1 });
      limb(c, 4, -22, p.legF * .9, p.kneeF, 10, 9, 6, 5, dark(orange, .2), dark(orange, .2), foot);
      limb(c, -8, -22, p.legN * .9, p.kneeN, 10, 9, 6, 5, orange, orange, foot);
      c.save(); c.translate(0, p.bob); c.rotate(wob);
      // neck and head
      const nx = atk * 15, ny = atk * 16;
      line(c, `M18 -44 C36 -50 24 -74 ${32 + nx} ${-88 + ny}`, dark(shade, .1), 18); line(c, `M17 -45 C35 -51 23 -74 ${31 + nx} ${-88 + ny}`, white, 15);
      c.save(); c.translate(34 + nx, -90 + ny); c.rotate(atk * .35);
      piece(c, 'M8 -6 L31 -1 C33 2 31 5 28 5 L8 7 Z', orange, { s: .3 }); if (atk > .3) fill(c, 'M12 2 L30 3 L12 7 Z', '#7a1f2b'); else line(c, 'M11 2 L29 2.6', dark(orange, .4), 1.4);
      piece(c, 'M-13 0 C-14 -13 -2 -17 7 -13 C14 -9 14 7 5 10 C-4 12 -12 9 -13 0 Z', white, { s: .22 });
      dot(c, 3, -4, 2.7, '#3a1d2c'); dot(c, 3.8, -5, .9, '#fff'); line(c, 'M-2 -9 L7 -8', '#3a1d2c', 1.8);
      // bonnet ribbon
      line(c, 'M-10 -10 Q-4 -18 6 -15', '#d4392f', 3.6); piece(c, 'M-10 -8 L-21 -13 L-18 -5 L-22 2 L-10 -2 Z', '#d4392f', { w: 1 });
      c.restore();
      // body
      piece(c, 'M-40 -50 C-54 -56 -58 -64 -56 -70 C-48 -66 -40 -64 -30 -60 Z', white, { s: .26 });
      piece(c, 'M-44 -46 C-46 -64 -20 -68 2 -64 C24 -62 36 -50 32 -36 C28 -20 8 -14 -8 -16 C-28 -17 -42 -28 -44 -46 Z', white, { s: .24, dx: 6, dy: 5 });
      // saddle cloth
      piece(c, 'M-22 -65 C-14 -68 2 -68 10 -64 L14 -38 C4 -33 -14 -33 -24 -38 Z', '#d4392f', { s: .3 }); line(c, 'M-23 -42 Q-5 -36 13.4 -42', '#f7dc8a', 2.6); line(c, 'M-20 -46 Q-5 -41 12.6 -46', '#f7dc8a', 1.1);
      // rider
      piece(c, 'M-15 -86 C-19 -76 -17 -66 -18 -60 L8 -60 C8 -70 7 -80 4 -86 Z', '#3f79a8', { s: .3 }); line(c, 'M-11 -84 L-9 -62 M1 -84 L-1 -62', '#8a5632', 3);
      limb(c, 0, -62, .9, -.9, 9, 11, 8.6, 7, '#8a5632', '#f6efe2', k => piece(k, 'M-4 -3 L4 -3 L9 3 L-4 3 Z', '#5a3222', { w: 1 }));
      c.save(); c.translate(-6, -86); c.rotate(-wob);
      skull(c, 1, -14, skin, { r: 14 });
      face(c, 1, -12, { skin, s: .84, blink: p.blink, mouth: atk > .2 ? 'shout' : 'grin', browCol: '#7c4a24' });
      piece(c, 'M-13 -13 C-16 -8 -13 -4 -11 -2 L-8 -14 Z', '#c98a3c', { w: 1 });
      line(c, 'M-12 -21 L-32 -17', '#4a4f66', 5); line(c, 'M-12 -21 L-31 -17', '#8f95a3', 2.6); dot(c, -31, -17, 1.6, '#3a1d2c');
      piece(c, 'M-15 -15 L-14 -28 C-12 -32 13 -33 15 -29 L17 -17 C8 -13 -6 -12 -15 -15 Z', '#9aa0ab', { s: .36, l: .7 }); line(c, 'M-14.6 -17.4 Q0 -13.4 16.6 -19', '#6d7284', 2.2);
      c.restore();
      // lance
      const L = ik(-10, -80, 7 + atk * 8, -70 + atk * 3, 9, 9); 
      c.save(); c.translate(7 + atk * 8, -70 + atk * 3); c.rotate(.02 - atk * .06 + wob * .5);
      line(c, 'M-34 6 L52 -9', '#5a3222', 5); line(c, 'M-34 6 L52 -9', '#d99a4a', 3); fill(c, 'M50 -12.6 L64 -11 L51 -5 Z', '#c9ccd0');
      piece(c, `M42 -7 C36 ${2 + p.sway * 2} 30 ${-2 - p.sway * 2} 21 ${3 + p.sway} L23 ${12 + p.sway} C31 8 36 ${12 + p.sway} 43 2 Z`, '#e6ad3a', { w: 1 });
      c.restore();
      limb(c, -10, -80, L[0], L[1], 9, 9, 8, 7, '#f6efe2', skin, k => hand(k, skin, 4.2));
      // near wing
      c.save(); c.translate(-14, -46); c.rotate(-flap);
      piece(c, 'M8 -6 C-4 -14 -24 -10 -40 2 L-31 4 L-39 11 L-28 11 L-33 18 L-18 16 C-4 18 10 10 8 -6 Z', white, { s: .26 }); line(c, 'M-24 5 Q-14 2 -4 3 M-20 11 Q-10 8 -1 8', shade, 1.8);
      c.restore(); c.restore();
    }
  };

  /* ---- Isolde Lampwright: stovepipe hat, plum coat, teal flame on a pole ---- */
  H.isolde = {
    kind: 'cast', box: { x: -50, y: -142, w: 124, h: 150 },
    draw(c, p) {
      const skin = '#8a5638', coat = '#5b3566', teal = '#3fc4b4', hair = '#e9dff0';
      legs(c, p, { h: 24, col: '#3a2a4a', boot: '#2f2238', w: 9, gap: 5 });
      body(c, p, 26, () => {
        piece(c, `M-8 -58 C-20 -56 -30 ${-50 + p.sway * 2} -40 ${-54 + p.sway * 3} L-37 ${-46 + p.sway * 3} L-42 ${-40 + p.sway * 2} C-30 -40 -18 -46 -6 -50 Z`, teal, { s: .3 });
        const up = p.anim === 'attack' ? Math.sin(Math.min(1, p.k * 1.15) * Math.PI) : 0;
        const px = 27 + up * 5, py = -40 - up * 17, ia = ik(11, -55, px, py, 13, 12);
        c.save(); c.translate(px, py); c.rotate(.04 + up * .2);
        line(c, 'M0 41 L0 -58', '#2f2238', 5.4); line(c, 'M0 41 L0 -58', '#8a5f45', 3);
        line(c, 'M0 -57 C1 -69 13 -70 14 -60', '#2f2238', 3.2);
        c.save(); c.translate(14, -40); c.rotate(-.04 - up * .2 + p.sway * .06);
        const g = c.createRadialGradient(0, -8, 2, 0, -8, 24 + up * 8); g.addColorStop(0, 'rgba(150,255,235,.8)'); g.addColorStop(1, 'rgba(80,220,200,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, -8, 24 + up * 8, 0, TAU); c.fill();
        slab(c, -7, -18, 14, 17, '#b9f5ea', 3, { s: .2 });
        fill(c, 'M0 -2 C5 -6 4 -11 0 -17 C-4 -11 -5 -6 0 -2 Z', '#22a596'); fill(c, 'M0 -3 C2.4 -6 2 -8 0 -11 C-2 -8 -2.4 -6 0 -3 Z', '#fff');
        slab(c, -8.4, -3, 16.8, 4, '#2f2238', 1.4); piece(c, 'M-8.4 -17 L8.4 -17 L4 -23 L-4 -23 Z', '#2f2238', { w: .8 });
        c.restore(); c.restore();
        limb(c, 11, -55, ia[0], ia[1], 13, 12, 9, 7.4, dark(coat, .22), dark(coat, .22), k => hand(k, dark(skin, .06), 4.8));
        piece(c, 'M-13 -61 C-17 -46 -16 -34 -25 -9 C-10 -3 12 -3 25 -9 C17 -34 16 -48 11 -61 Z', coat, { s: .36, dx: 4 });
        piece(c, 'M3 -58 C5 -40 6 -20 9 -5 L15 -6 C12 -24 10 -42 9 -58 Z', dark(coat, .28), { l: 0 });
        for (const y of [-50, -41, -32]) dot(c, 0, y, 1.9, '#e6ad3a');
        line(c, 'M-15 -33 Q0 -28 16 -34', '#2f2238', 4); line(c, 'M-22 -14 Q0 -6 22 -14', '#8f6a9e', 1.6);
        at(c, 0, -61, p.head, () => {
          piece(c, 'M-17 -24 C-23 -12 -21 2 -15 7 C-9 6 -6 0 -7 -6 Z', hair, { s: .26 });
          skull(c, 1, -16, skin, { r: 16 });
          face(c, 1, -14.5, { skin, blink: p.blink, brow: .4, browCol: '#d9cde2', ink: '#2a1526', cheekCol: 'rgba(200,70,60,.3)', noseCol: '#7a4a30' });
          piece(c, 'M-16 -22 C-19 -12 -16 -3 -12 3 C-9 -4 -10 -12 -6 -20 C0 -22 8 -21 13 -25 L-8 -30 Z', hair, { s: .24 });
          piece(c, 'M12 -27 C18 -20 18 -12 17 -5 C14 -10 13 -18 8 -23 Z', hair, { w: 1 });
          piece(c, 'M-24 -25 C-12 -32 14 -34 26 -29 C24 -22 -20 -18 -24 -25 Z', '#40264e', { s: .3 });
          piece(c, 'M-14 -28 L-18 -55 C-10 -60 12 -62 18 -58 L16 -31 C6 -27 -6 -26 -14 -28 Z', '#4a2c58', { s: .36, dx: 4 });
          piece(c, 'M-14.6 -32 L-13.8 -27 C-4 -25 8 -26 16 -30 L16.4 -35 C6 -31 -6 -30 -14.6 -32 Z', teal, { w: 1 });
          slab(c, 7, -40, 7, 8, '#fff3d8', 2, { w: 1 }); line(c, 'M10.5 -40 L10.5 -42.6', '#3a1d2c', 1); fill(c, 'M10.5 -50 C14 -46 13 -42.4 10.5 -42.4 C8 -42.4 7 -46 10.5 -50 Z', '#ffd36b');
        });
        limb(c, -11, -55, .1 + p.armN[0] * .4, .5, 13, 12, 10, 8, coat, coat, k => hand(k, skin, 4.8));
      });
    }
  };

  /* ---- Corvin Reed, the Piper: two-colour motley and a long flute ---- */
  H.piper = {
    kind: 'flute', box: { x: -50, y: -134, w: 118, h: 142 },
    draw(c, p) {
      const skin = '#e3a678', red = '#cf3f34', gold = '#e8b23c', aim = p.anim === 'attack' ? 1 : .55;
      const curl = k => { piece(k, 'M-5 -5 L4.6 -5 C6 0 13 -1 17 -7 C19 -1 14 5 8 5 L-5 5 Z', '#6a3b6e', { w: 1.1, dx: 1.6, dy: 1.2 }); dot(k, 17, -7.6, 1.8, gold); };
      const L = (x, a, b, col) => limb(c, x, -32, a, b, 15, 13, 8.4, 7.4, col, col, curl);
      L(5, p.legF, p.kneeF, dark(red, .16)); L(-5, p.legN, p.kneeN, gold);
      body(c, p, 32, () => {
        piece(c, 'M-8 -60 C-20 -50 -26 -36 -27 -22 L-20 -26 L-16 -18 L-10 -26 L2 -56 Z', '#6a3b6e', { s: .3 });
        const tx = 27, ty = -58 + (1 - aim) * 12, af = ik(9, -56, tx - 2, ty, 13, 14), an = ik(-9, -56, 16, ty - 6, 13, 14);
        limb(c, 9, -56, af[0], af[1], 13, 14, 8.6, 7, dark(gold, .16), dark(gold, .16), k => hand(k, dark(skin, .1), 4.2));
        piece(c, 'M-11 -62 C-14 -50 -12 -42 -16 -26 L-9 -30 L-5 -21 L0 -29 L6 -21 L10 -30 L16 -25 C13 -40 13 -50 9 -62 Z', red, { s: .3 });
        c.save(); c.clip(P('M-11 -62 C-14 -50 -12 -42 -16 -26 L-9 -30 L-5 -21 L0 -29 L6 -21 L10 -30 L16 -25 C13 -40 13 -50 9 -62 Z')); fill(c, 'M1 -64 L20 -64 L20 -18 L0 -18 Z', gold); c.restore();
        line(c, 'M1 -60 L0 -30', '#7a2a2a', 1.4); line(c, 'M-14 -39 Q0 -34 14 -40', '#6a3b6e', 4); 
        for (const [x, y] of [[-9, -30], [-5, -21], [6, -21], [15.6, -25]]) dot(c, x, y, 2, '#fff3d8');
        at(c, 0, -61, p.head, () => {
          skull(c, 1, -16, skin, { r: 15.6 });
          face(c, 1, -15, { skin, blink: p.blink || p.anim === 'attack', brow: -.6, browCol: '#3a2238', mouth: 'none' });
          line(c, 'M3 -7.6 Q6.6 -9 8 -7.6 Q10 -9 13 -7.8', '#3a2238', 2); piece(c, 'M5 -2.6 L10 -2.8 L7.6 4 Z', '#3a2238', { w: .7 });
          piece(c, 'M-15 -18 C-19 -8 -16 0 -11 2 C-9 -6 -10 -12 -6 -18 Z', '#3a2238', { w: 1.1 });
          // two-peaked cap with a long feather
          piece(c, 'M-20 -22 C-22 -38 -8 -44 2 -42 C-10 -50 -24 -50 -32 -40 C-34 -34 -28 -34 -26 -32 Z', gold, { s: .3 }); dot(c, -31, -37, 3, '#fff3d8');
          piece(c, 'M-20 -21 C-18 -38 -4 -45 8 -42 C18 -40 24 -34 30 -26 C22 -24 -10 -18 -20 -21 Z', red, { s: .32 });
          piece(c, 'M-20 -22 C-8 -20 18 -23 30 -26 L31 -22 C18 -17 -8 -15 -20 -17 Z', gold, { w: 1.2 });
          c.save(); c.translate(-2, -36); c.rotate(-.55 + p.sway * .04); piece(c, 'M0 4 C-7 -10 -4 -30 10 -40 C14 -26 12 -8 4 5 Z', '#3f9a8f', { s: .28 }); line(c, 'M2 3 C2 -10 4 -24 9 -36', '#bfeee2', 1.5); c.restore();
        });
        c.save(); c.translate(9, -70 + (1 - aim) * 9); c.rotate(.34 + (1 - aim) * .5); line(c, 'M0 0 L46 0', '#4a2c2f', 6.6); line(c, 'M0 0 L46 0', '#e9c98f', 4.4); for (const x of [14, 20, 26, 32]) dot(c, x, -.6, 1.2, '#4a2c2f'); slab(c, 42, -4.6, 5, 9.2, gold, 1.4, { w: 1 }); slab(c, 5, -4, 3.6, 8, gold, 1.2, { w: 1 }); c.restore();
        limb(c, -9, -56, an[0], an[1], 13, 14, 9, 7.4, red, red, k => { slab(k, -4.6, -8, 9.2, 5, '#fff3d8', 2, { w: 1 }); hand(k, skin, 4.4); });
      });
    }
  };

  /* ---- Granny Thistle: herb basket, big spectacles, bubbling flask ---- */
  H.granny = {
    kind: 'throw', rest: { n: [.5, 1.1, 1.2], f: [.45, .35, 1] }, box: { x: -54, y: -112, w: 112, h: 120 },
    draw(c, p) {
      const skin = '#eab796', shawl = '#3f6f5a', skirt = '#7a4a86';
      legs(c, p, { h: 14, col: '#d8c7b0', boot: '#4a2c2f', w: 9, gap: 6 });
      body(c, p, 16, () => {
        // basket of herbs
        c.save(); c.translate(-22, -40); c.rotate(-.2);
        for (const [x, a, col] of [[-7, -.4, '#6b9a41'], [0, 0, '#8a5aa8'], [7, .3, '#77a545'], [3, .15, '#c96fa0']]) { c.save(); c.translate(x, -10); c.rotate(a); line(c, 'M0 0 L0 -16', '#4f7a3a', 2); disc(c, 0, -18, 4.6, 5.4, col, { w: 1, dx: 1.4 }); c.restore(); }
        piece(c, 'M-13 -12 L13 -12 L9 14 L-9 14 Z', '#c9934a', { s: .34 }); line(c, 'M-12 -5 L12 -5 M-11 2 L11 2 M-10 9 L10 9 M-5 -12 L-4 14 M4 -12 L4 14', '#94602f', 1.4); line(c, 'M-14 -12 L14 -12', '#e6b86a', 3.4);
        c.restore();
        limb(c, 13, -42, p.armF[0], p.armF[1], 10, 10, 9, 7, dark(shawl, .2), dark(skin, .12), k => { k.save(); k.rotate(p.armF[0] + p.armF[1]); line(k, 'M0 -8 L2 30', '#5a3222', 4.8); line(k, 'M0 -8 L2 30', '#a56a3a', 2.8); disc(k, 0, -9, 4, 3.6, '#a56a3a', { w: 1 }); k.restore(); hand(k, dark(skin, .08), 4.4); });
        piece(c, 'M-14 -34 C-24 -24 -26 -14 -25 -4 C-12 2 12 2 25 -4 C26 -16 22 -26 14 -34 Z', skirt, { s: .34 }); line(c, 'M-24 -9 Q0 -1 25 -9', '#e6ad3a', 2.2); line(c, 'M-10 -30 L-13 -6 M2 -30 L2 -3 M11 -30 L15 -6', dark(skirt, .25), 1.5);
        piece(c, 'M-6 -33 L11 -33 L13 -8 C6 -5 -2 -5 -8 -8 Z', '#f0e2c6', { s: .2 });
        piece(c, 'M-10 -54 C-26 -48 -27 -34 -22 -25 L-10 -30 L2 -20 L14 -29 L22 -27 C24 -38 20 -50 10 -54 Z', shawl, { s: .32 });
        for (const [x, y] of [[-17, -36], [-8, -42], [4, -30], [15, -36]]) { disc(c, x, y, 2.8, 2.8, '#d4392f', { w: .7, dx: .8, dy: .8 }); dot(c, x, y, 1, '#ffd95e'); }
        at(c, 5, -51, p.head + .06, () => {
          disc(c, -14, -21, 8, 8, '#d9d3de', { s: .28 });
          skull(c, 1, -15, skin, { r: 15 });
          face(c, 1.5, -13, { skin, noEyes: true, browCol: '#c9c1d2', browW: 2.4, brow: -.8, mouth: 'smile', nosePath: 'M6 -1 C14 1 16 9 10 8.6 C5 8 4 2 6 -1 Z', noseCol: '#dc9c7c' });
          piece(c, 'M-14 -17 C-15 -28 0 -33 14 -26 C10 -22 -4 -22 -9 -12 Z', '#e4dee8', { s: .22 });
          for (const [x, r] of [[2.4, 6], [13, 5.2]]) { fill(c, oval(x, -14, r, r), 'rgba(220,250,245,.75)'); c.strokeStyle = '#a8762e'; c.lineWidth = 1.8; c.stroke(oval(x, -14, r, r)); if (p.blink) line(c, `M${x - 2} -13.4 L${x + 2} -13.4`, '#3a1d2c', 1.5); else { dot(c, x + .4, -13.6, 2, '#3a1d2c'); dot(c, x + 1, -14.4, .7, '#fff'); } }
          // crooked straw hat with thistles
          piece(c, 'M-26 -20 C-16 -31 14 -36 27 -28 C22 -21 -16 -14 -26 -20 Z', '#dfb155', { s: .3 });
          piece(c, 'M-14 -24 C-14 -40 -8 -46 -14 -54 C-4 -54 8 -46 13 -29 C6 -25 -8 -23 -14 -24 Z', '#e8bf66', { s: .32 }); line(c, 'M-13 -29 Q0 -26 12.6 -33', '#7a4a86', 4);
          for (const [x, y] of [[4, -34], [11, -37]]) { piece(c, `M${x - 4} ${y} C${x - 4} ${y + 6} ${x + 4} ${y + 6} ${x + 4} ${y} Z`, '#6b9a41', { w: .8 }); fill(c, `M${x - 4.4} ${y} L${x - 5} ${y - 7} L${x - 2} ${y - 4} L${x} ${y - 9} L${x + 2} ${y - 4} L${x + 5} ${y - 7} L${x + 4.4} ${y} Z`, '#b064b8'); }
        });
        if (!(p.anim === 'attack' && p.k > .5 && p.k < .92)) p.flask = 1; else p.flask = 0;
        limb(c, -13, -42, p.armN[0], p.armN[1], 10, 10, 10, 7.6, shawl, skin, k => {
          if (p.flask) { k.save(); k.rotate(p.armN[0] + p.armN[1]); piece(k, 'M-3 -14 L3 -14 L3 -8 C10 -5 10 5 0 5 C-10 5 -10 -5 -3 -8 Z', '#e88fc0', { s: .3, l: .8 }); line(k, 'M-5.5 -3 Q0 -5 5.5 -3', '#ffe3f2', 1.6); slab(k, -3.6, -17, 7.2, 4, '#a56a3a', 1.4, { w: .8 }); dot(k, -2, -20, 1.7, '#f5b3d7'); dot(k, 2.4, -23, 1.2, '#f5b3d7'); k.restore(); }
          hand(k, skin, 4.6);
        });
      });
    }
  };

  /* ---- Bruna: dancing bear in a ruff and a small red hat ---- */
  H.bruna = {
    kind: 'claw', rest: { n: [.35, .5, 0], f: [.35, .45, 0] }, box: { x: -62, y: -136, w: 140, h: 144 },
    draw(c, p) {
      const fur = '#8d5a3c', pale = '#d6a574', d = dark(fur, .18);
      const paw = (k, r, col) => { disc(k, 0, 3, r, r * .95, col, { s: .28 }); for (const x of [-4.4, 0, 4.4]) fill(k, `M${x - 1.7} ${r + 1} L${x} ${r + 8} L${x + 1.7} ${r + 1} Z`, '#fff3d8'); };
      const foot = (k, col) => piece(k, 'M-9 -8 L8 -8 C10 -2 16 -2 16 4 L-9 5 Z', col, { w: 1.4 });
      limb(c, 11, -24, p.legF * .8, p.kneeF * .7, 10, 9, 18, 15, d, d, k => foot(k, d)); limb(c, -11, -24, p.legN * .8, p.kneeN * .7, 10, 9, 19, 16, fur, fur, k => foot(k, fur));
      body(c, p, 24, () => {
        limb(c, 23, -66, p.armF[0], p.armF[1], 17, 14, 17, 15, d, d, k => paw(k, 9, d));
        disc(c, -29, -28, 7, 7, fur);
        piece(c, 'M-20 -74 C-37 -60 -37 -32 -26 -18 C-12 -8 14 -8 27 -18 C38 -34 36 -62 20 -74 Z', fur, { s: .34, dx: 6, dy: 4 });
        piece(c, 'M-8 -62 C-19 -50 -17 -26 -6 -18 C4 -14 18 -18 21 -28 C26 -44 20 -58 12 -63 Z', pale, { s: .22 }); line(c, 'M0 -50 l4 4 M8 -44 l4 4 M-4 -36 l4 4 M8 -30 l4 3', '#b98552', 1.6);
        at(c, 2, -72, p.head, () => {
          // ruff
          c.save(); c.translate(1, 1); for (let i = 0; i < 9; i++) { const a = -.35 + i / 8 * (Math.PI + .7); disc(c, Math.cos(a) * 21, Math.sin(a) * 8 + 2, 6.4, 6, i % 2 ? '#fff3d8' : '#e6594a', { s: .22, w: 1.1 }); } c.restore();
          disc(c, -15, -34, 8, 8, fur); disc(c, -15, -34, 4.4, 4.4, pale, { w: 1 }); disc(c, 18, -36, 7.4, 7.4, d); 
          piece(c, 'M-22 -18 C-24 -36 -8 -42 4 -41 C18 -40 26 -30 25 -18 C24 -4 12 2 1 2 C-12 2 -21 -4 -22 -18 Z', fur, { s: .3, dx: 5, dy: 4 });
          piece(c, 'M4 -20 C10 -25 26 -23 30 -15 C32 -7 24 -1 15 -1 C6 -1 0 -10 4 -20 Z', pale, { s: .22 }); piece(c, 'M18 -22 C23 -25 31 -22 30 -17 C28 -13 20 -14 18 -22 Z', '#3a1d2c', { l: .5, w: 1.2 });
          if (p.open > .15) { fill(c, 'M9 -9 C15 -7 22 -7 27 -10 C27 -1 20 5 14 3 C10 1 8 -4 9 -9 Z', '#7a1f2b'); fill(c, 'M11 -8.6 l3 4 l2.6 -3.4 Z M20 -8 l2.4 3.6 l2.4 -4.6 Z', '#fff8e6'); } else line(c, 'M24 -13 Q22 -7 15 -7 Q11 -7 9 -9', '#3a1d2c', 1.9);
          if (p.blink) line(c, 'M-2 -23 L4 -23 M13 -25 L18 -25', '#3a1d2c', 1.8); else { dot(c, 1, -24, 2.9, '#3a1d2c'); dot(c, 1.9, -25, 1, '#fff'); dot(c, 15.4, -26, 2.6, '#3a1d2c'); dot(c, 16.2, -27, .9, '#fff'); }
          line(c, 'M-4 -30 L4 -29 M12 -31 L19 -31.6', '#5d3526', 2.4);
          c.save(); c.translate(1, -39); c.rotate(-.12); piece(c, 'M-10 2 L-7 -14 C-2 -17 6 -17 10 -14 L12 2 C6 5 -4 5 -10 2 Z', '#d4392f', { s: .32 }); line(c, 'M-9.4 -1 Q1 2 11.6 -1', '#f7dc8a', 2.6); line(c, 'M1 -16 C-6 -20 -12 -14 -13 -7', '#e6ad3a', 2); disc(c, -13, -5, 2.6, 3.6, '#e6ad3a', { w: .8 }); c.restore();
        });
        limb(c, -23, -66, p.armN[0], p.armN[1], 18, 15, 18, 16, fur, fur, k => paw(k, 10, fur));
      });
    }
  };

  /* ---- Vesna Skye: falconer in blue with a white falcon ---- */
  H.vesna = {
    kind: 'cast', rest: { n: [.12, .35, 1.2], f: [1.25, .35, 0] }, box: { x: -52, y: -128, w: 118, h: 136 },
    draw(c, p) {
      const skin = '#e6b48e', coat = '#33639a', hair = '#d3d6e4', trim = '#f3ecdc';
      legs(c, p, { col: '#cbb394', shin: '#5a3a34', boot: '#5a3a34', w: 9.4, gap: 6 });
      body(c, p, 30, () => {
        piece(c, `M-8 -62 C-24 -52 -32 ${-34 + p.sway} -36 ${-20 + p.sway * 2} L-28 -22 L-27 -13 L-19 -19 L-15 -12 L-8 -20 L2 -56 Z`, '#24486f', { s: .3 });
        line(c, 'M-27 -26 q5 3 7 -2 M-21 -36 q5 3 7 -2 M-15 -46 q4 3 6 -2', '#5a86b4', 1.8);
        // gauntlet arm and falcon
        const f0 = p.anim === 'attack' ? 1.25 + Math.sin(p.k * Math.PI) * .5 : p.armF[0] < .6 ? 1.25 : p.armF[0], away = p.anim === 'attack' && p.k > .42 && p.k < .94;
        limb(c, 11, -56, f0, .35, 12, 13, 9, 9, dark(coat, .2), '#9a6236', k => {
          k.save(); k.rotate(f0 + .35); disc(k, 0, 0, 5.4, 5, '#7a4b30');
          if (!away) { k.translate(1, -5);
            line(k, 'M-2 0 L-3 5 M3 0 L3 5', '#e6ad3a', 2); piece(k, 'M-7 -14 C-12 -2 -13 8 -14 17 L-8 14 L-6 18 C0 8 8 0 8 -12 C6 -20 -4 -21 -7 -14 Z', '#f3f0ea', { s: .28 });
            piece(k, 'M-6 -12 C-13 -4 -14 6 -13 13 C-6 8 -1 -2 -1 -10 Z', '#8d97ad', { s: .28 }); line(k, 'M2 -6 l3 1 M1 -1 l3 1 M0 4 l2 1', '#8d97ad', 1.3);
            disc(k, 3, -21, 7, 6.8, '#f3f0ea', { s: .24 }); piece(k, 'M9 -23 C14 -23 15 -19 12 -16 L8 -18 Z', '#e6ad3a', { w: .8 }); dot(k, 5.6, -22.4, 1.8, '#3a1d2c'); line(k, 'M2 -25.4 L9 -24.6', '#5b6478', 1.8); }
          k.restore();
        });
        piece(c, 'M-12 -62 C-16 -48 -15 -38 -21 -16 C-8 -11 10 -11 20 -16 C15 -36 15 -50 10 -62 Z', coat, { s: .33 });
        line(c, 'M2 -60 L4 -14', trim, 3); line(c, 'M-20 -18 Q0 -10 19 -18', trim, 3.6); line(c, 'M-15 -38 Q0 -33 15 -39', '#7a4b30', 5); slab(c, 2, -39.6, 7, 7, '#e6ad3a', 1.6);
        at(c, 0, -62, p.head, () => {
          piece(c, `M-14 -28 C-28 -24 -32 -6 ${-38 + p.sway * 2} 4 C-32 4 -30 8 -34 16 C-22 14 -13 4 -8 -4 Z`, hair, { s: .26 }); line(c, 'M-18 -20 Q-26 -8 -30 4', '#aab0c6', 1.5);
          skull(c, 1, -16, skin, { r: 15.6 });
          face(c, 1, -14.6, { skin, blink: p.blink, brow: .8, browCol: '#8c90a6', mouth: 'smile' }); 
          piece(c, 'M-15 -16 C-18 -30 -6 -37 5 -35 C15 -34 19 -26 17 -17 C13 -24 7 -26 0 -25 C-5 -22 -9 -16 -10 -8 C-13 -9 -15 -12 -15 -16 Z', hair, { s: .24 });
          piece(c, 'M-17 3 C-17 -5 -8 -6 -2 -3 C5 -6 12 -4 14 1 C14 7 6 8 1 6 C-7 10 -16 9 -17 3 Z', trim, { s: .22 });
          line(c, 'M-16 -23 Q0 -32 17 -24', '#c23a4e', 3);
          const plume = (x, y, a, L, col) => { c.save(); c.translate(x, y); c.rotate(a); piece(c, `M0 3 C-5 -4 -5 ${-L * .6} 1 ${-L} C5 ${-L * .6} 5 -4 0 3 Z`, col, { w: 1.1 }); line(c, `M0 5 L.6 ${-L * .8}`, '#fff3d8', 1); fill(c, `M-5 ${-L * .42} l4 2 l-3.6 2.4 Z M5 ${-L * .5} l-3.6 2 l3.4 2 Z`, dark(col, .4)); c.restore(); };
          plume(-13, -24, -1.75, 24, '#5a86b4'); plume(-13, -25, -1.4, 21, '#c23a4e');
        });
        limb(c, -11, -56, p.armN[0], p.armN[1], 13, 12, 9.6, 8, coat, coat, k => { slab(k, -5, -8, 10, 5, trim, 2, { w: 1 }); hand(k, skin, 4.6); });
      });
    }
  };

  /* ---- Tock: clockwork guard with a clock-hand halberd ---- */
  H.tock = {
    kind: 'swing', rest: { n: [.3, .6, 2.72], f: [.05, .4, 1.6] }, box: { x: -70, y: -142, w: 160, h: 150 },
    draw(c, p) {
      const brass = '#d99f3a', copper = '#b8683c', steel = '#8e96a8', dk = '#4a3a4e';
      const foot = (k, col) => piece(k, 'M-7 -5 L6 -5 L14 2 L14 5 L-7 5 Z', col, { w: 1.2, l: .6 });
      limb(c, 9, -30, p.legF, p.kneeF, 13, 11, 8, 11, dark(steel, .2), dark(copper, .16), k => foot(k, dark(brass, .2))); limb(c, -9, -30, p.legN, p.kneeN, 13, 11, 8, 12, steel, copper, k => foot(k, brass));
      disc(c, -9, -15 - p.bob * .2, 0.1, .1, brass);
      body(c, p, 30, () => {
        // wind-up key turns as he moves
        c.save(); c.translate(-29, -52); const kw = Math.cos(p.k * TAU); line(c, 'M0 0 L10 0', dk, 5); c.scale(1, .35 + Math.abs(kw) * .65);
        piece(c, 'M-2 -3 C-8 -18 -22 -14 -18 -4 C-16 0 -8 0 -2 0 C-8 0 -16 0 -18 5 C-22 15 -8 18 -2 4 Z', brass, { l: .7 }); c.restore();
        limb(c, 19, -58, p.armF[0], p.armF[1], 14, 13, 8, 10, dark(steel, .2), dark(copper, .16), k => disc(k, 0, 1, 6, 6, dark(brass, .18), { l: .5 }));
        slab(c, -11, -33, 22, 8, dk, 3);
        piece(c, 'M-22 -58 C-26 -42 -20 -30 -12 -28 L13 -28 C22 -31 26 -44 21 -58 C14 -66 -14 -66 -22 -58 Z', copper, { s: .36, l: .6, dx: 5 });
        for (const [x, y] of [[-19, -53], [-18, -37], [19, -37], [18, -54]]) dot(c, x, y, 1.6, '#ffe3a8');
        // clock face
        disc(c, 1, -46, 14.6, 14.6, brass, { l: .7 }); fill(c, oval(1, -46, 11.4, 11.4), '#fff6df');
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; dot(c, 1 + Math.cos(a) * 9.2, -46 + Math.sin(a) * 9.2, i % 3 ? .7 : 1.4, dk); }
        const ha = p.k * TAU; line(c, `M1 -46 L${1 + Math.sin(ha) * 8} ${-46 - Math.cos(ha) * 8}`, '#c23a30', 1.8); line(c, `M1 -46 L${1 + Math.sin(ha / 3 + 2) * 5.4} ${-46 - Math.cos(ha / 3 + 2) * 5.4}`, dk, 2.2); dot(c, 1, -46, 1.7, dk);
        disc(c, -21, -58, 8, 7, brass, { l: .7 }); disc(c, 20, -58, 7, 6.4, dark(brass, .1), { l: .6 });
        at(c, 0, -63, p.head, () => {
          slab(c, -7, -5, 14, 8, dk, 2);
          piece(c, 'M-17 -4 C-20 -24 -10 -36 2 -36 C15 -36 22 -24 20 -4 C12 0 -8 0 -17 -4 Z', brass, { s: .36, l: .75, dx: 5, dy: 3 });
          line(c, 'M2 -36 L2 -22', dark(brass, .3), 1.6); slab(c, -2, -44, 7, 9, copper, 2, { l: .6 }); disc(c, 1.6, -46, 4, 4, '#d4392f', { l: .7, w: 1.1 });
          piece(c, 'M-9 -23 L20 -23 L20 -9 L-9 -9 Z', dk, { l: 0 });
          const on = p.blink ? .25 : 1; for (const x of [2, 13]) { disc(c, x, -16, 5, 5, '#ffb347', { s: .15, w: 1 }); fill(c, oval(x, -16, 3, 3 * on), '#fff6cf'); }
          line(c, 'M0 -4.6 L17 -4.6 M4 -6.6 L4 -2.6 M9 -6.6 L9 -2.6 M14 -6.6 L14 -2.6', dark(brass, .42), 1.4); dot(c, -13, -14, 3.4, copper); dot(c, -13, -14, 1.4, dk);
        });
        limb(c, -21, -57, p.armN[0], p.armN[1], 14, 13, 9, 11, steel, copper, k => {
          at(k, 0, 1, p.armN[2], () => {
            line(k, 'M0 -30 L0 52', dk, 5.4); line(k, 'M0 -30 L0 52', '#7a5a78', 2.6);
            piece(k, 'M0 82 L-7 62 L-2.6 60 C-15 60 -17 48 -8 45 C-4 48 -2 50 0 50 C2 50 4 48 8 45 C17 48 15 60 2.6 60 L7 62 Z', '#c9ccd6', { s: .38, l: .8 }); disc(k, 0, 54, 4, 4, brass, { l: .7, w: 1 });
          });
          disc(k, 0, 1, 6.6, 6.4, brass, { l: .7 });
        });
      });
    }
  };

  LS.heroArt = H;
})();
