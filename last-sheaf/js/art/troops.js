/* Swordsmen, militia and the crews who work the towers. */
(function () {
  'use strict';
  const { TAU, lerp } = LS.util;
  const { P, piece, fill, line, disc, dot, slab, at, limb, light, dark, oval } = LS.paint;
  const { face, skull, legs, body, hand, reach, ik } = LS.rig;
  const S = {};
  const RED = '#cf3f34', STEEL = '#b9bfca', GOLD = '#e6ad3a';

  const sword = (k, len = 34, w = 3) => { piece(k, `M${-w} 4 L${-w} ${len} L0 ${len + 8} L${w} ${len} L${w} 4 Z`, '#cfd3da', { s: .35, l: .7, dx: 2.6, dy: 0 }); slab(k, -8, 1, 16, 4.6, GOLD, 2); slab(k, -2.2, -7, 4.4, 9, '#6b3b2c', 2); };

  /* Swordsmen, three ranks of kit */
  function swordsman(rank) {
    return {
      kind: 'swingF', rest: { n: [.36, .55, 1], f: [.14, .6, 1.75] }, box: { x: -46, y: -126, w: 112, h: 134 },
      draw(c, p) {
        const skin = ['#efbf95', '#dba273', '#c98d62'][rank - 1], mail = '#9aa0ab';
        legs(c, p, { col: rank > 2 ? mail : '#7a6a5a', boot: '#5a3530', w: 10.4, gap: 6.6 });
        body(c, p, 30, () => {
          if (rank === 3) piece(c, `M-8 -60 C-24 -50 -28 ${-34 + p.sway} -30 ${-18 + p.sway * 2} C-22 -13 -12 -14 -6 -20 Z`, '#8f2734', { s: .3 });
          limb(c, 12, -56, p.armF[0], p.armF[1], 13, 12, 9.6, 8, dark(rank > 1 ? mail : RED, .16), dark(skin, .14), k => { at(k, 0, 1, p.armF[2], () => sword(k, 32 + rank * 3, 2.6 + rank * .4)); hand(k, dark(skin, .06), 4.8); });
          if (rank > 1) { piece(c, 'M-16 -40 L-20 -19 Q0 -12 20 -19 L16 -40 Z', mail, { s: .36 }); line(c, 'M-18 -27 Q0 -21 18 -27 M-19 -22 Q0 -16 19 -22', '#737a8b', 1.2); }
          piece(c, 'M-14 -61 C-19 -50 -17 -40 -19 -20 C-8 -14 8 -14 19 -20 C16 -40 17 -50 12 -61 Z', RED, { s: .32 });
          if (rank === 1) line(c, 'M-10 -58 L-13 -20 M-2 -60 L-3 -17 M6 -59 L8 -18', dark(RED, .24), 1.5);
          else { line(c, 'M1 -58 L1 -18', '#fff3d8', 6); }
          line(c, 'M-18 -36 Q0 -31 17 -37', '#5a3530', 5); slab(c, 1, -37.6, 7.4, 7, GOLD, 1.6);
          if (rank > 1) { const r = rank === 3 ? 9.4 : 7.4; disc(c, -14, -56, r, r * .85, STEEL, { l: .7 }); disc(c, 13, -57, r * .85, r * .75, dark(STEEL, .1), { l: .6 }); }
          at(c, 1, -61, p.head, () => {
            if (rank > 1) piece(c, 'M-17 -20 C-20 -6 -17 6 -9 8 C2 11 12 9 16 5 L16 -18 Z', mail, { s: .34 });
            skull(c, 1, -17, skin, { r: 16.4, ear: rank === 1 });
            face(c, 1, -14, { skin, blink: p.blink, brow: 1, browCol: '#6b3a26', mouth: p.anim === 'attack' ? 'shout' : rank === 2 ? 'grim' : 'smile' });
            if (rank === 1) { piece(c, 'M-15 -14 C-18 -8 -15 -2 -12 0 C-11 -6 -11 -11 -9 -16 Z', '#8a4a24', { w: 1 }); piece(c, 'M-19 -19 C-19 -35 -8 -39 3 -38.6 C15 -38 20 -31 20 -21 C8 -26 -8 -25 -19 -19 Z', '#9a6236', { s: .32 }); line(c, 'M-18 -21 C-6 -27 8 -27 19.6 -23', '#6b3b2c', 3); line(c, 'M2 -38 L2 -26', '#6b3b2c', 1.6); }
            else {
              if (rank === 2) piece(c, 'M-9 -7 L-14 -4 C-10 10 6 14 15 3 C8 5 2 2 -2 -2 Z', '#a8552e', { w: 1.1, l: .3 });
              piece(c, 'M-26 -21 C-14 -27 16 -29 28 -24 C24 -18 -20 -14 -26 -21 Z', STEEL, { s: .36, l: .7 });
              piece(c, 'M-17 -23 C-18 -38 -6 -44 2 -44 C13 -43 20 -36 19 -25 C8 -28 -6 -27 -17 -23 Z', STEEL, { s: .36, l: .75 }); line(c, 'M2 -43 L3 -28', '#7b8293', 1.8);
              if (rank === 3) { line(c, 'M-16.6 -26 C-6 -30 8 -31 19 -28', GOLD, 3); piece(c, `M2 -43 C-6 -56 -22 -56 ${-28 + p.sway * 2} -44 C-20 -46 -10 -42 -2 -36 Z`, '#fff3d8', { s: .26 }); piece(c, `M3 -44 C-2 -54 -14 -58 ${-20 + p.sway * 2} -54 C-12 -50 -6 -46 0 -40 Z`, RED, { s: .26 }); }
            }
          });
          limb(c, -11, -55, p.armN[0], p.armN[1], 12, 11, 10, 8.4, rank > 1 ? mail : RED, skin, k => {
            k.save(); k.rotate(p.armN[0] + p.armN[1]);
            if (rank === 1) { disc(k, 2, -1, 14, 15, '#b9803f', { s: .34 }); line(k, 'M-7 -11 L-7 9 M2 -15 L2 13 M10 -11 L10 9', '#8a5632', 1.4); disc(k, 2, -1, 4.6, 4.8, STEEL, { l: .7, w: 1.2 }); }
            else { piece(k, 'M-14 -20 C-4 -16 8 -16 18 -20 C20 -2 14 14 2 21 C-10 14 -16 -2 -14 -20 Z', RED, { s: .34, dx: 4 }); k.save(); k.clip(P('M-14 -20 C-4 -16 8 -16 18 -20 C20 -2 14 14 2 21 C-10 14 -16 -2 -14 -20 Z')); fill(k, 'M2 -22 L22 -22 L22 24 L2 24 Z', rank === 3 ? GOLD : '#fff3d8'); k.restore(); line(k, 'M-14 -20 C-4 -16 8 -16 18 -20 C20 -2 14 14 2 21 C-10 14 -16 -2 -14 -20 Z', '#6d7284', 2.4); if (rank === 3) disc(k, 2, -3, 5, 5, STEEL, { l: .7, w: 1.2 }); }
            k.restore();
          });
        });
      }
    };
  }
  S.sword1 = swordsman(1); S.sword2 = swordsman(2); S.sword3 = swordsman(3);

  /* Oaken Guard: behind a barn door */
  S.guard = {
    kind: 'swingF', rest: { n: [.5, .75, 1], f: [.14, .6, 1.75] }, box: { x: -48, y: -126, w: 118, h: 134 },
    draw(c, p) {
      const skin = '#dba273', green = '#55743a', bark = '#8a5a38';
      legs(c, p, { col: '#6d7284', boot: '#4a3a4e', w: 12, gap: 7.4 });
      body(c, p, 30, () => {
        limb(c, 14, -57, p.armF[0], p.armF[1], 13, 12, 11, 9.6, dark(STEEL, .2), dark('#6d7284', .1), k => { at(k, 0, 1, p.armF[2], () => { line(k, 'M0 -8 L0 34', '#4a2c2f', 5); line(k, 'M0 -8 L0 34', '#a56a3a', 3); piece(k, 'M-2 26 C-16 22 -20 34 -16 42 L-2 38 Z', STEEL, { l: .7 }); piece(k, 'M2 26 L10 29 L10 35 L2 37 Z', STEEL, { l: .6, w: 1 }); }); hand(k, '#6d7284', 5.4); });
        piece(c, 'M-17 -62 C-23 -48 -20 -36 -22 -17 C-8 -11 10 -11 22 -17 C20 -36 21 -48 15 -62 Z', green, { s: .34, dx: 4 }); line(c, 'M-21 -36 Q0 -30 21 -37', '#4a2c2f', 5.4);
        disc(c, -17, -57, 10.6, 9.4, STEEL, { l: .7 }); disc(c, 17, -58, 9, 8, dark(STEEL, .1), { l: .6 });
        at(c, 1, -62, p.head, () => {
          skull(c, 1, -16, skin, { r: 16 }); face(c, 1, -14, { skin, blink: p.blink, brow: 1.8, browCol: '#4a3340', browW: 2.6, mouth: 'grim' });
          piece(c, 'M-20 -4 C-24 -26 -12 -40 3 -40 C18 -40 25 -28 23 -8 L16 -4 L17 -20 L8 -22 L6 -10 L3 -22 L-7 -20 L-6 4 C-13 4 -18 2 -20 -4 Z', STEEL, { s: .36, l: .7, dx: 4 });
          for (const [x, y, a] of [[-12, -35, -.9], [-4, -40, -.4], [9, -41, .4], [17, -35, .9]]) { c.save(); c.translate(x, y); c.rotate(a); piece(c, 'M0 3 C-5 0 -3 -3 -5 -6 C-2 -7 -2 -11 0 -14 C2 -11 2 -7 5 -6 C3 -3 5 0 0 3 Z', '#7a9b3f', { w: .9, dx: 1 }); c.restore(); }
        });
        limb(c, -13, -55, p.armN[0], p.armN[1], 12, 12, 11, 9.6, STEEL, '#6d7284', k => {
          k.save(); k.rotate(p.armN[0] + p.armN[1]); k.translate(2, 6);
          piece(k, 'M-15 -29 C-6 -34 12 -34 20 -29 L20 27 L-15 27 Z', bark, { s: .36, dx: 5 }); line(k, 'M-6 -31 L-6 27 M3 -32 L3 27 M12 -31 L12 27', '#5d3526', 1.6);
          line(k, 'M-15 -18 L20 -18 M-15 16 L20 16', '#6d7284', 5); for (const x of [-11, 2, 16]) { dot(k, x, -18, 1.4, '#d7dbe2'); dot(k, x, 16, 1.4, '#d7dbe2'); }
          piece(k, 'M2 -12 C-8 -10 -6 -4 -10 -2 C-6 2 -6 8 2 11 C10 8 10 2 14 -2 C10 -4 12 -10 2 -12 Z', '#7a9b3f', { s: .28 }); line(k, 'M2 -9 L2 13', '#dbe59a', 1.6); k.restore();
        });
      });
    }
  };

  /* Reapers: scythes for the front rank */
  S.reaper = {
    kind: 'swing', rest: { n: [.5, .8, 2.35], f: [.6, .7, 1] }, box: { x: -76, y: -130, w: 164, h: 138 },
    draw(c, p) {
      const skin = '#c98d62', shirt = '#f2e7cf', blue = '#3f6d8f';
      legs(c, p, { col: blue, shin: blue, boot: '#5a3530', w: 10.6, gap: 6.6 });
      body(c, p, 30, () => {
        limb(c, 12, -56, p.armF[0], p.armF[1], 13, 12, 9.6, 8, dark(shirt, .16), dark(skin, .14), k => hand(k, dark(skin, .06), 5));
        piece(c, 'M-14 -61 C-18 -48 -16 -38 -17 -24 L17 -24 C16 -40 16 -50 12 -61 Z', shirt, { s: .26 });
        piece(c, 'M-15 -44 L15 -44 L18 -22 C8 -18 -8 -18 -18 -22 Z', blue, { s: .32 }); line(c, 'M-10 -44 L-9 -60 M9 -44 L8 -60', blue, 4); dot(c, -10, -42, 1.7, GOLD); dot(c, 9, -42, 1.7, GOLD);
        at(c, 1, -61, p.head, () => {
          skull(c, 1, -16, skin, { r: 16 }); face(c, 1, -13.6, { skin, blink: p.blink, brow: 1.4, browCol: '#4a2c2f', mouth: 'grin' });
          piece(c, 'M-15 2 C-15 -5 -6 -4 2 -3 C8 -4 14 -4 15 1 C13 8 2 8 -2 7 C-8 9 -14 8 -15 2 Z', RED, { s: .3 }); piece(c, 'M-12 4 L-22 8 L-18 12 L-20 18 L-8 9 Z', RED, { w: 1 });
          piece(c, 'M-30 -19 C-18 -29 18 -33 31 -25 C26 -17 -20 -11 -30 -19 Z', '#e8bf5a', { s: .3 }); piece(c, 'M-15 -24 C-15 -40 -4 -43 4 -42 C14 -42 18 -36 17 -27 C8 -24 -6 -22 -15 -24 Z', '#efcb6c', { s: .3 }); line(c, 'M-15 -26 C-4 -24 8 -26 17 -30', RED, 4); line(c, 'M-24 -20 L-14 -18 M20 -25 L27 -24', '#c4953a', 1.4);
        });
        limb(c, -11, -55, p.armN[0], p.armN[1], 13, 12, 10, 8.4, shirt, skin, k => {
          at(k, 0, 1, p.armN[2], () => { line(k, 'M0 -34 L0 58', '#4a2c2f', 5.4); line(k, 'M0 -34 L0 58', '#b9803f', 3.2); piece(k, 'M-3 52 L4 58 C26 60 44 48 50 28 C40 42 22 48 -1 47 Z', '#d3d7de', { s: .36, l: .8 }); line(k, 'M4 56 C24 56 38 48 47 34', '#fff', 1.4); });
          hand(k, skin, 5);
        });
      });
    }
  };

  /* Militia: the neighbours, with pitchforks */
  S.militia = {
    kind: 'thrust', rest: { n: [.3, .6, 1.95] }, box: { x: -52, y: -128, w: 124, h: 136 },
    draw(c, p) {
      const skin = '#efbf95', vest = '#7a8f42';
      legs(c, p, { col: '#8a6f5a', boot: '#5a3a2a', w: 10, gap: 6 });
      body(c, p, 30, () => {
        limb(c, 12, -55, p.armF[0], p.armF[1], 13, 12, 9, 7.6, dark('#f2e7cf', .16), dark(skin, .14), k => hand(k, dark(skin, .06), 4.8));
        piece(c, 'M-14 -60 C-18 -48 -17 -36 -18 -20 C-8 -14 8 -14 18 -20 C17 -36 16 -50 12 -60 Z', '#f2e7cf', { s: .26 }); piece(c, 'M-14 -60 C-18 -48 -17 -36 -18 -20 L-5 -17 L-3 -58 Z', vest); piece(c, 'M12 -60 C16 -50 17 -36 18 -20 L9 -17 L6 -58 Z', dark(vest, .12)); line(c, 'M-17 -32 Q0 -27 17 -33', '#6b3b2c', 4);
        at(c, 1, -60, p.head, () => {
          skull(c, 1, -16, skin, { r: 16 }); face(c, 1, -13.6, { skin, blink: p.blink, brow: -.6, browCol: '#a5692b', mouth: p.anim === 'attack' ? 'shout' : 'smile' });
          piece(c, 'M-12 -4 C-10 8 4 12 14 2 C8 4 0 2 -4 -3 Z', '#c98a3c', { w: 1 }); piece(c, 'M-16 -12 C-19 -6 -16 0 -12 2 L-9 -14 Z', '#c98a3c', { w: 1 });
          piece(c, 'M-28 -20 C-18 -27 18 -30 29 -24 C24 -16 -20 -13 -28 -20 Z', '#dcab4a', { s: .3 }); piece(c, 'M-14 -23 C-16 -38 -4 -41 3 -40 C13 -40 17 -34 16 -26 C8 -23 -6 -21 -14 -23 Z', '#e8bf5a', { s: .3 }); line(c, 'M-14 -25 C-4 -23 8 -25 16 -28', '#6d5a8a', 3.4); line(c, 'M8 -30 q4 -12 12 -12', '#dcab4a', 2);
        });
        limb(c, -11, -54, p.armN[0], p.armN[1], 13, 12, 10, 8, '#f2e7cf', skin, k => { at(k, 0, 1, p.armN[2], () => { line(k, 'M0 -36 L0 44', '#4a2c2f', 5); line(k, 'M0 -36 L0 44', '#b9803f', 3); line(k, 'M-8 58 L-8 47 Q-8 42 0 42 Q8 42 8 47 L8 58 M0 42 L0 60', '#5b6478', 4.4); line(k, 'M-8 58 L-8 47 Q-8 42 0 42 Q8 42 8 47 L8 58 M0 42 L0 60', '#cfd3da', 2.2); }); hand(k, skin, 4.8); });
      });
    }
  };

  /* ---- Tower crews: only seen from the waist, so kept simple and bright ---- */
  function bowman(hood, trim, cross) {
    return {
      kind: 'bow', box: { x: -40, y: -122, w: 100, h: 130 },
      draw(c, p) {
        const skin = '#e6b083', aim = p.aim || 0;
        legs(c, p, { col: '#6a5a4a', boot: '#4a2c2f', w: 9.6, gap: 5.6 });
        body(c, p, 30, () => {
          const ang = lerp(.3, 0, aim), a1 = .7 + aim * .85, a2 = .5 * (1 - aim), H1 = reach(10, -54, a1, a2, 13, 13);
          at(c, -9, -54, -.4, () => { for (const x of [-3, 2]) { line(c, `M${x} 0 L${x} -14`, '#c79a5b', 1.6); fill(c, `M${x - 2.6} -17 L${x} -22 L${x + 2.6} -17 L${x + 2} -10 L${x - 2} -10 Z`, trim); } slab(c, -6, -5, 12, 26, '#8a5632', 4); });
          limb(c, 10, -54, a1, a2, 13, 13, 9, 7.6, dark(hood, .18), dark(skin, .12), k => hand(k, dark(skin, .05), 4.6));
          piece(c, 'M-13 -60 C-17 -46 -15 -36 -17 -20 C-8 -15 8 -15 17 -20 C15 -36 15 -48 11 -60 Z', hood, { s: .32 }); line(c, 'M-16 -36 Q0 -31 15 -37', '#5a3530', 4.4); line(c, 'M1 -58 L1 -38', trim, 3);
          const d = p.draw, n1 = .3 + aim * (1.1 - d * 1.1), n2 = .5 + aim * (.3 + d * 1.75), H2 = reach(-9, -54, n1, n2, 13, 12);
          c.save(); c.translate(H1[0], H1[1]); c.rotate(ang);
          if (cross) { slab(c, -20, -3, 34, 6, '#7a4426', 2); line(c, 'M12 -20 Q20 0 12 20', '#4a4f66', 5); line(c, 'M12 -20 Q20 0 12 20', '#aab0bd', 2.6); line(c, `M12 -20 L${12 - 14 * d} 0 L12 20`, '#fff3d8', 1.2); }
          else { line(c, 'M-4 -31 C6 -23 6 -8 3 0 C6 8 6 23 -4 31', '#4a2c2f', 5.4); line(c, 'M-4 -31 C6 -23 6 -8 3 0 C6 8 6 23 -4 31', '#b0713c', 3.2); }
          c.restore();
          if (!cross) { const co = Math.cos(ang), si = Math.sin(ang), T = [H1[0] - 4 * co + 31 * si, H1[1] - 4 * si - 31 * co], B = [H1[0] - 4 * co - 31 * si, H1[1] - 4 * si + 31 * co], m = d * aim > .02 ? H2 : [(T[0] + B[0]) / 2, (T[1] + B[1]) / 2]; line(c, `M${T[0]} ${T[1]} L${m[0]} ${m[1]} L${B[0]} ${B[1]}`, '#fff3d8', 1.3); if (d * aim > .02) line(c, `M${H2[0]} ${H2[1]} L${H1[0] + 14} ${H1[1]}`, '#c79a5b', 2.2); }
          at(c, 0, -61, p.head, () => { skull(c, 2, -15, skin, { r: 15, ear: false }); face(c, 2, -13, { skin, s: .92, blink: p.blink, brow: .8, browCol: '#6b3a26', mouth: 'smile' }); piece(c, 'M-18 0 C-25 -18 -18 -36 -2 -38 C10 -39 19 -34 20 -26 C12 -32 2 -32 -4 -27 C-11 -21 -12 -8 -8 3 Z', hood, { s: .3 }); piece(c, 'M-17 3 C-17 -4 -6 -5 2 -3 C8 -5 13 -3 14 1 C12 7 -14 9 -17 3 Z', trim, { w: 1.2 }); });
          limb(c, -9, -54, n1, n2, 13, 12, 9, 7.6, hood, skin, k => hand(k, skin, 4.6));
        });
      }
    };
  }
  S.archer1 = bowman('#b8793a', '#f2e7cf'); S.archer2 = bowman('#8f4a2e', '#e6ad3a'); S.archer3 = bowman('#a8352f', '#f7dc8a');
  S.hawkeye = bowman('#3c4f6e', '#e6ad3a', true); S.volley = bowman('#6b3a6e', '#f7dc8a');

  S.mage = {
    kind: 'cast', rest: { n: [.5, 1, 1.75] }, box: { x: -46, y: -136, w: 112, h: 144 },
    draw(c, p) {
      const skin = '#efc6a4', robe = '#3d4f9a', trim = '#f3d98a';
      body(c, p, 20, () => {
        limb(c, 11, -54, p.armF[0], p.armF[1], 13, 12, 9, 8, dark(robe, .2), dark(robe, .2), k => hand(k, dark(skin, .06), 4.6));
        piece(c, 'M-12 -60 C-16 -44 -16 -28 -24 -1 C-10 4 10 4 24 -1 C17 -28 15 -46 11 -60 Z', robe, { s: .34 }); line(c, 'M1 -57 L2 1', trim, 3); line(c, 'M-22 -6 Q0 2 22 -6', trim, 2.4);
        for (const [x, y] of [[-10, -22], [11, -30], [-8, -42]]) fill(c, `M${x} ${y - 4} l1.2 2.8 l2.8 1.2 l-2.8 1.2 l-1.2 2.8 l-1.2 -2.8 l-2.8 -1.2 l2.8 -1.2 Z`, trim);
        at(c, 1, -60, p.head, () => { skull(c, 1, -16, skin, { r: 15.4 }); face(c, 1, -14.6, { skin, blink: p.blink, browCol: '#e8e2ee', browW: 2.6, mouth: 'none' }); piece(c, 'M-14 -10 C-16 6 -6 24 6 26 C14 22 20 6 17 -8 C12 -5 4 -6 -2 -5 C-7 -5 -11 -7 -14 -10 Z', '#ece6f2', { s: .24 }); line(c, 'M-4 2 Q0 12 5 19 M8 0 Q9 10 7 18', '#c3b8d0', 1.4); piece(c, 'M-24 -22 C-12 -29 14 -31 26 -26 C22 -19 -18 -15 -24 -22 Z', robe, { s: .32 }); piece(c, 'M-15 -25 C-14 -44 -20 -54 -30 -62 C-10 -64 10 -52 17 -28 C8 -25 -6 -23 -15 -25 Z', robe, { s: .34, dx: 4 }); line(c, 'M-15 -28 C-4 -26 8 -28 16 -32', trim, 3.4); disc(c, -30, -61, 3.6, 3.6, trim, { w: .9 }); });
        limb(c, -10, -53, p.armN[0], p.armN[1], 13, 12, 11, 9, robe, robe, k => { hand(k, skin, 4.8); const g = p.fire; if (g > .05) { const r = k.createRadialGradient(0, 6, 1, 0, 6, 16); r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(.4, 'rgba(160,200,255,.8)'); r.addColorStop(1, 'rgba(120,150,255,0)'); k.fillStyle = r; k.beginPath(); k.arc(0, 6, 16 * g, 0, TAU); k.fill(); } });
      });
    }
  };
  S.gunner = {
    kind: 'throw', rest: { n: [.5, .9, 1] }, box: { x: -42, y: -112, w: 100, h: 120 },
    draw(c, p) {
      const skin = '#d99a6c', coat = '#7a4a3a';
      legs(c, p, { col: '#57506b', boot: '#3b2a30', w: 11, gap: 7, h: 24 });
      body(c, p, 24, () => {
        limb(c, 13, -48, p.armF[0], p.armF[1], 12, 11, 10, 8.6, dark(coat, .2), dark(skin, .12), k => hand(k, dark(skin, .06), 5));
        piece(c, 'M-15 -54 C-21 -42 -19 -28 -20 -14 C-8 -9 8 -9 20 -14 C19 -28 20 -42 13 -54 Z', coat, { s: .33 }); line(c, 'M-15 -52 L13 -20', '#e6ad3a', 4.4); line(c, 'M-19 -28 Q0 -22 19 -29', '#3b2a30', 5);
        at(c, 1, -54, p.head, () => { skull(c, 1, -15, skin, { r: 16 }); face(c, 1, -13, { skin, blink: p.blink, browCol: '#c9c1b4', browW: 2.8, mouth: 'none' }); piece(c, 'M6 -6 C-2 -10 -14 -4 -20 -10 C-18 0 -4 4 6 -1 C14 4 24 0 25 -9 C20 -4 13 -9 6 -6 Z', '#e9e1d2', { s: .24 }); piece(c, 'M-20 -16 L-17 -30 C-6 -40 12 -40 19 -30 L23 -18 C10 -24 -8 -23 -20 -16 Z', '#3d4a63', { s: .34 }); piece(c, 'M-22 -15 C-8 -23 12 -24 24 -17 L23 -22 C10 -28 -10 -27 -20 -20 Z', '#e6ad3a', { w: 1 }); disc(c, 4, -31, 3.6, 3.6, '#d4392f', { w: 1 }); });
        limb(c, -13, -47, p.armN[0], p.armN[1], 12, 11, 11, 9, coat, skin, k => { line(k, 'M0 0 L2 20', '#6b3b2c', 3.4); fill(k, 'M2 28 C6 22 4 18 2 15 C0 18 -2 22 2 28 Z', '#ffb347'); hand(k, skin, 5); });
      });
    }
  };
  S.keeper = {
    kind: 'cast', rest: { n: [.5, .9, 1.4] }, box: { x: -44, y: -118, w: 104, h: 126 },
    draw(c, p) {
      const skin = '#e6b083', white = '#f4eddc', honey = '#e8a52e';
      legs(c, p, { col: '#d8c7a8', boot: '#7a5632', w: 10.6, gap: 6.6, h: 26 });
      body(c, p, 26, () => {
        limb(c, 12, -50, p.armF[0], p.armF[1], 12, 12, 9.6, 9, dark(white, .16), dark(honey, .16), k => hand(k, dark(honey, .1), 5));
        piece(c, 'M-14 -56 C-20 -44 -18 -30 -21 -13 C-8 -8 8 -8 21 -13 C18 -30 18 -44 12 -56 Z', white, { s: .26 }); line(c, 'M-19 -30 Q0 -24 19 -31', honey, 5); line(c, 'M1 -54 L1 -12', '#cdbf9f', 1.6);
        at(c, 1, -56, p.head, () => { skull(c, 1, -16, skin, { r: 15 }); face(c, 1, -14, { skin, blink: p.blink, browCol: '#8a5632', mouth: 'smile' }); fill(c, 'M-23 -26 L27 -28 L23 6 C8 12 -8 12 -19 6 Z', 'rgba(255,248,226,.42)'); line(c, 'M-22 -20 L26 -21 M-21 -10 L25 -11 M-20 0 L24 -1 M-14 -27 L-12 8 M-2 -28 L-1 10 M11 -28 L10 10 M21 -28 L18 7', 'rgba(122,96,60,.35)', 1); piece(c, 'M-29 -25 C-16 -32 18 -35 31 -29 C26 -21 -20 -18 -29 -25 Z', '#e8bf5a', { s: .3 }); piece(c, 'M-15 -28 C-16 -42 -4 -45 4 -44 C14 -44 18 -38 17 -30 C8 -27 -6 -26 -15 -28 Z', '#efcb6c', { s: .3 }); line(c, 'M-15 -30 C-4 -28 8 -30 17 -33', honey, 3.6); });
        limb(c, -12, -49, p.armN[0], p.armN[1], 12, 12, 10.6, 9.6, white, honey, k => { k.save(); k.rotate(p.armN[0] + p.armN[1]); slab(k, -3, -12, 12, 15, '#8f95a3', 2, { l: .7 }); piece(k, 'M-2 -12 L8 -12 L15 -20 L11 -22 Z', '#8f95a3', { l: .7, w: 1 }); slab(k, -8, -9, 6, 11, '#8a4a34', 1.6, { w: 1 }); k.restore(); hand(k, honey, 5); });
      });
    }
  };

  LS.troopArt = S;
})();
