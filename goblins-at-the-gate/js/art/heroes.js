/* The heroes. Every one is a head taller than a soldier and comes in three looks, because gear gets better with experience:
   heroArt.maren is a beginner, heroArt.maren1 a veteran, heroArt.maren2 a legend. */
(function () {
  'use strict';
  const { TAU, lerp, clamp } = LS.util, A = LS.paint, R = LS.rig, K = LS.troopKit, HK = LS.heroKit, { INK, P, piece, fill, line, disc, dot, slab, tube, rod, oval, box, dark, light, at, halo } = A, { person, beast, flyer, eyes } = R;
  const { T, GOLD, STEEL, IRON, SKIN, wave, wind, flow, cape, chain, lock, braid, mug, plate, boots, sabaton, blade, oak, star, fire, neck, strap, buckle, shine, BODY } = HK, sin = Math.sin, cos = Math.cos, H = LS.heroArt = {}, make = {};

  /* Maren Oakhand: guardian. Mail and a wooden shield, then steel, then the golden oak */
  make.maren = t => {
    const PL = T(t, '#b4c0cc', '#cbd8e3', '#f2ead6'), RD = T(t, '#c9382c', '#c42f2a', '#b3212c'), TR = T(t, '#8d96a1', GOLD, GOLD), HAIR = '#b9461f', HL = '#d9662f';
    return person({
      ...BODY, kind: 'swingF', special: 'rally', own: 'throw', sweep: T(t, 40, 44, 48), smear: T(t, '#ffe9b0', '#ffe08a', '#ffd24a'), box: { x: -104, y: -178, w: 224, h: 200 }, rest: { an: [.3, .9, 1], af: [.45, .95, 2.35] }, armN: .14, armF: .34, skin: SKIN.fair, sleeve: T(t, '#8f9caa', PL, PL), fore: PL, glove: T(t, '#7a4b2a', PL, '#e6d9b4'), pants: T(t, '#6d5a48', '#7d8894', '#cfc4a4'), shin: PL, knee: T(t, null, TR, GOLD), boot: PL, foot: T(t, boots('#7a4b2a', '#8f9caa'), sabaton(PL, TR), sabaton(PL, GOLD)),
      back: (c, p) => { cape(c, p, RD, { lining: dark(RD, .4), trim: T(t, null, GOLD, GOLD), len: T(t, 46, 50, 52), w1: T(t, 14, 17, 19), mark: t > 1 ? g => oak(g, 0, 0, 1.15, GOLD, '#fff3b0') : null }); neck(c, SKIN.fair); },
      capF: (c) => plate(c, .84, dark(PL, .12), { trim: TR }),
      torso: (c, p) => {
        const w = p.sway * 2; piece(c, `M-12 -34 L13 -34 L${17 + w} -18 C${9 + w} -14 ${3 + w} -18 ${1 + w} -19 C${-3 + w} -14 ${-9 + w} -14 ${-15 + w} -18 Z`, RD, { dx: 5, dy: 2, in: g => { line(g, `M1 -32 L${1 + w} -17`, dark(RD, .4), 2.2); if (t) line(g, `M${-16 + w} -20 L${18 + w} -20`, GOLD, 3); } });
        if (t) for (const [x, m] of [[-8, -1], [9, 1]]) piece(c, `M${x - 6} -35 L${x + 6} -35 L${x + 6 + m} -23 Q${x + m} -18 ${x - 6 + m} -23 Z`, PL, { ow: 3.4, dx: 3, dy: 2, in: g => line(g, `M${x - 7} -29 L${x + 8} -29`, dark(PL, .34), 1.8) });
        piece(c, 'M-12 -60 C-18 -50 -15 -40 -11 -32 L12 -32 C16 -41 17 -51 12 -60 C6 -64 -6 -64 -12 -60 Z', t ? PL : '#efe6d2', { dx: 6, dy: 4, w: 2.6, in: g => { if (!t) { fill(g, 'M1 -66 L20 -66 L20 -28 L1 -28 Z', RD); for (let y = -58; y < -40; y += 4) line(g, `M-17 ${y} L-11 ${y}`, '#8f9caa', 2); } else { line(g, 'M1 -60 L2 -33', dark(PL, .3), 1.8); line(g, 'M-14 -44 C-6 -39 8 -39 15 -44', dark(PL, .3), 1.8); } } });
        oak(c, 1.4, -49, T(t, .74, .84, .98), T(t, '#4f8a34', '#5f9a3c', GOLD), T(t, '#b9d67a', '#cfe08a', '#fff3b0')); buckle(c, -35.6, 12.6, '#5a3318', { gem: t > 1 ? '#4fc06a' : null }); if (t) { line(c, 'M-10 -61 C-5 -57 7 -57 11 -61', INK, 6); line(c, 'M-10 -61 C-5 -57 7 -57 11 -61', TR, 3.2); }
      },
      cap: (c) => plate(c, T(t, .92, 1.12, 1.24), PL, { trim: TR, lames: T(t, 0, 1, 2), gem: t > 1 ? '#4fc06a' : null }),
      off: c => blade(c, T(t, { len: 34, w: 4.2, guard: '#a9864a' }, { len: 38, w: 4.8, gem: '#5fc06a' }, { len: 42, w: 5.4, wings: 1, gem: '#5fc06a', rune: '#ffd24a', steel: '#fff6dc' })),
      shield: c => {
        c.translate(-1, 4); c.scale(.9, .9); const d = 'M-16 -25 C-6 -30 9 -30 19 -25 C22 -2 16 17 1.5 29 C-13 17 -19 -2 -16 -25 Z', W = '#a2632d';
        piece(c, d, T(t, W, '#3f78c9', '#fff0c4'), { dx: 6, dy: 5, in: g => { if (!t) { line(g, 'M-8 -32 L-8 30 M2 -32 L2 32 M12 -32 L12 28', dark(W, .42), 2); line(g, 'M-15 -8 L-10 -8 M4 10 L9 10', dark(W, .3), 1.6); } else fill(g, 'M1.5 -34 L26 -34 L26 34 L1.5 34 Z', T(t, 0, '#28539a', '#f5d98a')); if (t > 1) for (let i = 0; i < 12; i++) at(g, 1.5, -2, i / 12 * TAU, q => fill(q, 'M-2 -12 L0 -34 L2 -12 Z', 'rgba(255,196,60,.55)')); } });
        line(c, d, INK, 8); line(c, d, T(t, '#9aa6b3', '#dfe7ee', GOLD), 4.6); line(c, d, T(t, '#c3ced8', '#ffffff', '#fff3b0'), 1.3); oak(c, 1.5, -3, T(t, 1.42, 1.5, 1.62), T(t, '#5f9a3c', GOLD, '#4f9a3a'), T(t, '#cfe08a', '#fff3b0', '#d9f29a')); for (const [x, y] of [[-12, -22], [15, -22], [1.5, 24]]) disc(c, x, y, 2, 2, T(t, '#c3ced8', GOLD, '#4fc06a'), { ow: 2.2, dx: .8, dy: .8, w: .8 });
      },
      face: (c, p) => {
        braid(c, p, -12, 3, T(t, 30, 34, 38), 5.6, HAIR, { a: -.5, tie: T(t, '#c9382c', GOLD, GOLD) }); mug(c, p, { skin: SKIN.fair, eye: '#3f8a4a', brow: 1.2, browCol: '#8f3416', mouth: 'grim', lash: 1, lips: '#d9685a', jaw: .45 });
        piece(c, 'M-15 5 C-19 -8 -15 -20 0 -21.4 C12 -22 18 -14 16.6 -5 C13 -12 9 -14 4 -13.4 C-2 -12.6 -6 -10 -7.4 -4 C-8 2 -10 6 -12 9 C-14 9 -15 7 -15 5 Z', HL, { dx: 4, dy: 3, in: g => { line(g, 'M-12 -4 C-10 -13 -4 -17 5 -17.4', HAIR, 2); line(g, 'M-13 2 C-12 -4 -10 -9 -6 -12', HAIR, 1.8); } }); piece(c, 'M12 -11 C16 -7 17 0 15 6 C12.6 3 12.6 -4 10 -9 Z', HL, { ow: 2.8, dx: 1.4, dy: 1.4 });
        const band = 'M-16 -8 C-8 -16.6 8 -17.4 17 -9.4'; line(c, band, INK, T(t, 6, 6.6, 7.4)); line(c, band, T(t, '#8a5a34', '#dfe7ee', GOLD), T(t, 3.2, 3.6, 4.2));
        if (t) for (const [x, y, r, s, far] of [[13, -13, .5, .7, 1], [-11, -13, -.62, T(t, 0, .84, 1.16), 0]]) for (let i = 0; i < 3; i++) at(c, x, y, r - (far ? -i : i) * .34, g => piece(g, `M-3 1 C-5 -8 -3 ${-18 + i * 3} 0 ${-24 + i * 4} C4 -15 4 -6 3 1 Z`, T(t, 0, '#eef4f8', '#fff0c4'), { ow: 3, dx: 1.6, dy: 1 }), s); if (t) disc(c, 5, -16.4, T(t, 0, 2.8, 3.8), T(t, 0, 2.8, 3.8), T(t, 0, '#e8463a', '#4fc06a'), { ow: 2.4, dx: 1, dy: 1, l: .8 });
      },
      glow: (c, p, n, f) => { if (t > 1) { shine(c, f, 10, 58, '#ffe27a', 10); halo(c, f[4] + Math.sin(f[6]) * 30, f[5] + Math.cos(f[6]) * 30, 26, '#ffd24a', .3 + p.fx * .4); } }
    });
  };

  /* Wren Fletcher: a hunter under a cloak of leaves. The bow grows with her, until it shoots light */
  make.wren = t => {
    const GR = T(t, '#5aa53e', '#2f9150', '#1c8a6e'), CL = T(t, '#3c7a35', '#1f6e46', '#125f58'), LE = T(t, '#8a5a34', '#7a4b2a', '#5b3a26'), SK = SKIN.brown, TR = T(t, '#c9a45a', GOLD, GOLD), HAIR = '#38200f', BOW = T(t, '#9c5f2c', '#7a4320', '#e9d9a8'), glow = '#8dffcf';
    return person({
      ...BODY, box: { x: -98, y: -158, w: 214, h: 182 }, kind: 'bow', special: 'skyshot', own: 'bow', rest: { an: [.3, .95, 1.6], af: [.62, .62, 2.15] }, skin: SK, sleeve: T(t, '#efe2c2', '#efe2c2', '#fff1cf'), fore: LE, glove: LE, pants: T(t, '#7a6844', '#5f6b46', '#3f5a4c'), shin: LE, boot: LE, foot: boots(LE, TR), knee: t > 1 ? GOLD : null,
      back: (c, p) => {
        cape(c, p, CL, { hem: 'leaf', len: T(t, 48, 52, 54), w1: T(t, 15, 18, 20), lining: T(t, null, '#f3c53c', '#7dffd0'), trim: null }); neck(c, SK);
        at(c, -15, -50, -.46, g => { for (const [x, col] of [[-4, '#d8412c'], [1, '#fff3d8'], [6, T(t, '#d8412c', GOLD, glow)]]) { line(g, `M${x} -10 L${x} -20`, INK, 3.4); piece(g, `M${x - 3.4} -17 L${x} -27 L${x + 3.4} -17 L${x} -14 Z`, col, { ow: 2.2, s: .14, l: .3 }); } piece(g, 'M-8 -13 L10 -13 L7.4 20 L-5.4 20 Z', LE, { ow: 3.6, dx: 3.4, dy: 2 }); line(g, 'M-7 -7 L9 -7 M-5.4 13 L7.6 13', TR, 2.8); });
      },
      capF: c => plate(c, .66, t > 1 ? '#d9e6c0' : LE, { trim: t ? TR : null }),
      torso: (c, p) => {
        const w = p.sway * 2; for (const [x, r, k] of [[-11, .16, 1], [12, -.16, 1], [-3.6, .05, 1.08], [5, -.06, 1.08]]) at(c, x + w * .5, -33, r - w * .02, g => { piece(g, 'M-6.4 0 L6.4 0 C8 8 5 15 0 20 C-5 15 -8 8 -6.4 0 Z', k > 1 ? GR : dark(GR, .12), { ow: 3.4, dx: 2.4, dy: 1.6 }); line(g, 'M0 2 L0 15', light(GR, .3), 1.4); }, k);
        piece(c, 'M-11.6 -60 C-16 -50 -13.4 -40 -10.6 -31 L11.6 -31 C14.6 -40 15.6 -50 11.6 -60 C6 -64 -6 -64 -11.6 -60 Z', GR, { dx: 6, dy: 4, w: 2.4 });
        piece(c, 'M-11 -52 C-13 -44 -12 -38 -10.4 -31 L11.4 -31 C13.4 -38 14 -45 12.6 -52 L4 -46 L-1 -46 Z', LE, { ow: 3, dx: 4, dy: 3, in: g => { line(g, 'M-2 -44 L5 -40 M5 -44 L-2 -40 M-2 -39 L5 -35 M5 -39 L-2 -35', TR, 1.6); if (t) line(g, 'M-14 -34 C-6 -31.6 8 -31.6 15 -34', TR, 2.4); } });
        strap(c, 'M-12 -57 L12 -34', dark(LE, .3), 4); if (t) disc(c, -1, -46.4, 4, 4, T(t, 0, GOLD, '#7dffd0'), { ow: 2.6, dx: 1.2, dy: 1.2 }); buckle(c, -34.6, 11.6, dark(LE, .35), { gem: t > 1 ? glow : null });
        piece(c, 'M-14 -61 C-10 -53 6 -52 13 -61 C10 -66 -9 -66 -14 -61 Z', CL, { ow: 3, dx: 2, dy: 2 });
      },
      cap: c => { if (t) { for (const [x, y, r] of [[-7, 7, .4], [0, 9, 0], [7, 7, -.4]]) at(c, x, y, r, g => piece(g, 'M-4 -4 C-5 3 -3 8 0 12 C3 8 5 3 4 -4 Z', GR, { ow: 2.8, dx: 1.4, dy: 1.4 })); plate(c, .84, T(t, 0, LE, '#d9e6c0'), { trim: TR, gem: t > 1 ? glow : null }); } else plate(c, .72, LE); },
      off: (c, p) => {
        const s = T(t, 1.24, 1.38, 1.5), q = 7 + p.draw * 19, ex = 27 * s, d = `M${-ex} 9 C${-26 * s} 2 ${-20 * s} -7 ${-10 * s} -7 C${-5 * s} -7 -4 -4 0 -4 C4 -4 ${5 * s} -7 ${10 * s} -7 C${20 * s} -7 ${26 * s} 2 ${ex} 9`; line(c, `M${-ex} 9 L0 ${p.aim > .5 ? q : 9} L${ex} 9`, t > 1 ? glow : '#fff6dc', t > 1 ? 2.2 : 1.7); tube(c, d, BOW, T(t, 4, 4.6, 5), { ow: 3.8, l: .5 });
        for (const m of [-1, 1]) { at(c, m * ex, 9, m * -.5, g => piece(g, 'M-3 1 L-1 -8 L3 1 Z', T(t, '#fff3d8', GOLD, GOLD), { ow: 2.6, dx: 1, dy: 0 })); if (t) slab(c, m * 11 * s - 3, -10.6, 6, 7, t > 1 ? GOLD : GOLD, 2, { ow: 2.6, dx: 1, dy: 1 }); if (t > 1) at(c, m * 17 * s, -7, m * .5, g => piece(g, 'M-5 2 C-6 -5 -2 -10 3 -13 C5 -7 5 -1 4 2 Z', '#4fc99a', { ow: 2.6, dx: 1.4, dy: 1 })); } slab(c, -4, -7.4, 8, 7, '#5a3318', 2, { ow: 2.6, dx: 1, dy: 1 });
        if (p.aim > .6 && p.k < .53 && p.anim !== 'walk') { const col = t > 1 ? glow : '#e9d3a2'; line(c, `M0 ${q} L0 -20`, INK, 4.4); line(c, `M0 ${q} L0 -20`, col, 2.2); piece(c, 'M-4.6 -18 L0 -31 L4.6 -18 L0 -21 Z', t > 1 ? '#eafff6' : STEEL, { ow: 2.6, dx: 1.2, dy: 0 }); piece(c, `M-3.6 ${q + 1} L0 ${q - 6} L3.6 ${q + 1} L3 ${q + 6} L-3 ${q + 6} Z`, '#d8412c', { ow: 2, s: 0, l: 0 }); }
      },
      face: (c, p) => {
        braid(c, p, -9, 7, T(t, 24, 28, 32), 4.8, HAIR, { a: -.1, tie: TR, fly: .8 }); mug(c, p, { skin: SK, eye: '#5fae3a', brow: 1.5, browCol: HAIR, mouth: 'smirk', lash: 1, jaw: .3, ear: 0 });
        c.save(); c.globalAlpha = .9; line(c, 'M-3 5.6 L5 4 M7.6 3.6 L14 4.2', T(t, '#8ed14e', '#f7d34a', glow), 2.2); c.restore();
        piece(c, 'M-10 -4 C-10 -13 0 -16 7 -14 C13 -13 16 -8 15.6 -3 C12 -7 8 -10 4 -9 C1 -5 -4 -4 -10 -4 Z', HAIR, { ow: 2.6, dx: 1.6, dy: 1.6 });
        const w = p.sway * 1.6; piece(c, `M-6 15 C-15 12 -20 2 -18.6 -8 C-22 -11 ${-27 - w} -10 ${-33 - w * 1.4} -4 C${-31 - w} -14 -24 -21 -15 -22 C-6 -28 10 -26 16 -16 C18.6 -12 18.6 -6 17.4 -2 C14 -11 6 -14.6 -1 -12 C-8 -9 -9 0 -6 15 Z`, CL, { dx: 4.4, dy: 3, in: g => line(g, 'M-14 -6 C-12 -14 -4 -19 6 -19 M-15 3 C-14 -2 -13 -6 -10 -9', dark(CL, .36), 2) }); line(c, 'M-6 14 C-9 0 -8 -9 -1 -12 C6 -14.6 14 -11 17.4 -2', TR, 2);
        at(c, -10, -20, -1.02 + p.sway * .08, g => { piece(g, 'M-2 0 C-11 -9 -9 -25 -1 -34 C8 -25 8 -10 3 0 Z', T(t, '#ffd84a', '#ff9a3a', '#7dffd0'), { ow: 3.2, dx: 2.4, dy: 1.4 }); line(g, 'M0 -1 L-.5 -26', '#8a5a14', 1.5); line(g, 'M-6 -12 L-1 -8 M5 -14 L0 -10', '#8a5a14', 1.2); }, T(t, .8, .95, 1.1)); if (t > 1) at(c, -7, -19, -.6 + p.sway * .06, g => { piece(g, 'M-2 0 C-9 -8 -8 -20 -1 -28 C6 -20 7 -9 3 0 Z', GOLD, { ow: 3, dx: 2, dy: 1.4 }); }, .8);
        if (t) for (const [x, y, r, k] of [[-9, -20, -.7, .5], [0, -23, -.2, .56], [9, -21, .3, .5]]) oak(c, x, y, k * T(t, 0, .7, .92), t > 1 ? GOLD : '#a8d23a', '#fff3b0', r);
      },
      glow: (c, p, n, f) => { if (t > 1) { halo(c, f[4], f[5], 34, glow, .2 + (p.draw > 0 ? p.draw * .5 : 0)); } }
    });
  };

  /* Brother Barley: a mountain of a monk with a hammer made from a cask */
  make.barley = t => {
    const RB = T(t, '#8f5f38', '#7a4a2c', '#6b3c26'), HAIR = '#cf7a2a', SK = SKIN.rosy, HOOP = T(t, '#7a838f', '#d08a4a', GOLD), KEG = T(t, '#b5773b', '#a5622c', '#8a4a24'), ROPE = T(t, '#efe2c2', '#efe2c2', '#fff3d8'), hops = '#8fc63f';
    const hop = (c, x, y, s, r = 0) => at(c, x, y, r, g => { piece(g, 'M0 -7 C6 -6 7 0 5 4 C4 8 1 10 0 11 C-1 10 -4 8 -5 4 C-7 0 -6 -6 0 -7 Z', hops, { ow: 2.6, dx: 1.6, dy: 1.6 }); line(g, 'M-4 0 Q0 4 4 0 M-3.6 5 Q0 8.4 3.6 5', dark(hops, .4), 1.4); }, s);
    const foam = (c, k) => { for (const [x, y, r] of [[-12, -46, 6], [-3, -49, 7.4], [7, -47, 6.6], [14, -44, 4.6]]) disc(c, x, y - k * 3, r + k * 1.4, r + k * 1.2, '#fffaf0', { ow: 3, dx: 1.8, dy: 2 }); };
    return person({
      ...BODY, box: { x: -112, y: -164, w: 238, h: 188 }, kind: 'swing', special: 'horn', own: 'slam', sweep: 36, smear: T(t, '#ffe2a6', '#ffd37a', '#ffd24a'), step: 34, stride: 15, lift: 9, bounce: 4.6, hip: 24, sh: 54, sw: 17, al: [14.6, 14], aw: 13.6, lw: 13, gap: 8.6, hx: 5, hh: 70, hand: 7, hw: 6.4, armN: .14, armF: .26, rest: { an: [.3, .62, 1.12], af: [.3, .85, 1.4], lean: .02 }, skin: SK, fore: T(t, null, '#c98a4a', GOLD), pants: '#6b4426', boot: '#a5703c', foot: (g, b, far) => { const q = far ? dark(SK, .14) : SK, l = far ? dark('#8a5a34', .16) : '#8a5a34'; piece(g, 'M-6.4 -9 L5.4 -9 C6 -4 13 -4 13.6 2 L13.4 4.8 L-6.6 4.8 Z', q, { dx: 2.6, dy: 2, w: 1.6 }); line(g, 'M-6 -4 L5 -4 M2 -8 L9 3', l, 3); line(g, 'M-6.4 3.8 L13.6 3.8', INK, 4, 'butt'); line(g, 'M-6.4 3.4 L13.6 3.4', l, 1.8, 'butt'); },
      back: (c, p) => { at(c, -24, -42, -.14, g => { piece(g, 'M-14 -20 C-19 -9 -19 9 -14 20 L14 20 C19 9 19 -9 14 -20 Z', KEG, { dx: 5, dy: 3, in: q => line(q, 'M-7 -22 C-9 -8 -9 8 -7 22 M4 -22 C5 -8 5 8 4 22', dark(KEG, .36), 1.8) }); for (const y of [-11, 11]) { line(g, `M-17.4 ${y} L17.4 ${y}`, INK, 7, 'butt'); line(g, `M-17.4 ${y} L17.4 ${y}`, HOOP, 4.2, 'butt'); } rod(g, -17, 3, -23, 3, '#d9a43f', 4, { ow: 3 }); slab(g, -24, -2, 4, 6, '#d9a43f', 1.6, { ow: 2.6, dx: 1, dy: 1 }); if (t) for (const x of [-7, 2, 9]) disc(g, x, -21, 4.4, 4, '#fffaf0', { ow: 2.6, dx: 1.4, dy: 1.4 }); }); },
      torso: (c, p) => {
        const w = p.sway * 2; piece(c, `M-16 -60 C-29 -42 -30 -20 ${-23 + w} -10 C${-10 + w} -4 ${12 + w} -4 ${25 + w} -10 C31 -20 30 -44 16 -60 C8 -65 -8 -65 -16 -60 Z`, RB, { dx: 8, dy: 5, w: 3, in: g => { line(g, `M5 -28 L${7 + w} -6 M-12 -26 L${-14 + w} -8 M18 -26 L${20 + w} -9`, dark(RB, .4), 2.4); line(g, `M${-25 + w} -13 C${-10 + w} -7 ${12 + w} -7 ${27 + w} -13`, T(t, dark(RB, .3), '#e0a94e', GOLD), 3.4); } });
        if (t) piece(c, `M-9 -60 L-3 -60 L${-5 + w} -13 L${-14 + w} -14 Z M10 -60 L15 -58 L${19 + w} -15 L${9 + w} -13 Z`, T(t, 0, '#e8d7ae', '#fff3d8'), { ow: 3, dx: 3, dy: 1, in: g => { for (const y of [-46, -36]) { hop(g, -8, y, .5); hop(g, 13, y, .5); } } });
        tube(c, 'M-26 -27 Q2 -17 29 -27', ROPE, 5, { ow: 3.8 }); line(c, 'M-20 -26 l3 3 M-10 -23.6 l3 3 M2 -22.6 l3 3 M13 -24 l3 2', dark(ROPE, .3), 1.4); line(c, 'M12 -21 L13 -8 M16 -22 L19 -10', INK, 6); line(c, 'M12 -21 L13 -8 M16 -22 L19 -10', ROPE, 3.2); for (const [x, y] of [[13, -8], [19, -10]]) disc(c, x, y, 3, 3, ROPE, { ow: 2.4, dx: 1, dy: 1 }); if (t) hop(c, -14, -17, .95, .2);
        piece(c, 'M-18 -61 C-23 -52 -11 -45 1 -45 C13 -45 23 -52 17 -61 C10 -66 -9 -66 -18 -61 Z', dark(RB, .22), { ow: 3.2, dx: 3, dy: 3 });
      },
      cap: c => { if (t > 1) plate(c, 1.1, GOLD, { trim: '#fff3b0', gem: hops }); else piece(c, 'M-13 8 C-15 -7 -7 -11 1 -11 C10 -11 14 -4 13 8 C6 12 -6 12 -13 8 Z', RB, { ow: 3.6, dx: 3, dy: 3 }); },
      item: (c, p) => {
        if (p.anim === 'special') { piece(c, 'M-10 9 L-11 -15 L11 -15 L10 9 Z', KEG, { dx: 3, dy: 1 }); line(c, 'M-10 3 L10 3 M-11 -9 L11 -9', HOOP, 3); tube(c, 'M11 -10 C20 -10 20 4 10 4', HOOP, 3.4, { ow: 3.2 }); for (const [x, y, r] of [[-7, -17, 5.6], [1, -20, 6.8], [8, -16, 5]]) disc(c, x, y, r, r, '#fffaf0', { ow: 3, dx: 1.6, dy: 1.6 }); return; }
        rod(c, 0, 24, 0, -24, '#8a5a34', 6); line(c, 'M-3 20 L3 16 M-3 14 L3 10 M-3 8 L3 4', '#5a3318', 2); disc(c, 0, 25, 4.4, 4.4, HOOP, { ow: 3.2, dx: 1.4, dy: 1.4 }); const s = T(t, 1.12, 1.24, 1.36); c.save(); c.translate(0, -34); c.scale(s, s); c.translate(0, 34); if (t) foam(c, p.fx);
        piece(c, 'M-20 -46 C-24 -38 -24 -28 -20 -20 L20 -20 C24 -28 24 -38 20 -46 Z', KEG, { dx: 4, dy: 5, w: 2.6, in: g => line(g, 'M-26 -38 L26 -38 M-26 -29 L26 -29', dark(KEG, .34), 1.8) }); for (const x of [-12, 12]) { line(c, `M${x} -47 C${x * 1.1} -38 ${x * 1.1} -28 ${x} -19`, INK, 7.4, 'butt'); line(c, `M${x} -47 C${x * 1.1} -38 ${x * 1.1} -28 ${x} -19`, HOOP, 4.4, 'butt'); } for (const x of [-20.6, 20.6]) { disc(c, x, -33, 4.4, 12, light(KEG, .3), { ow: 3.6, s: .15, l: 0 }); if (t) disc(c, x, -33, 2.4, 6, HOOP, { ow: 2.4, s: 0, l: .4 }); } if (t > 1) hop(c, 0, -34, 1.05); c.restore();
      },
      face: (c, p) => {
        mug(c, p, { skin: SK, eye: '#4a7a9c', brow: -.6, browCol: '#a5561a', browW: 3.4, mouth: 'none', jaw: 1.6, y: -2 }); const B = (d, col, o) => piece(c, d, col, { ow: 3.6, dx: 3.4, dy: 3.4, ...o }), w = p.sway * 1.6, L = T(t, 26, 31, 36);
        B(`M-15 0 C-20 10 -16 ${L - 6} ${-5 + w} ${L} C${-1 + w} ${L + 5} ${3 + w * 1.4} ${L + 6} ${6 + w * 1.4} ${L + 7} C${10 + w} ${L + 3} 20 ${L - 8} 20 9 C20 5 19 2 17 1 C15 5 12 6.6 7.4 6 C2 7 -6 6 -9 1 Z`, HAIR, { in: g => line(g, `M-9 8 C-8 16 -4 ${L - 8} ${1 + w} ${L - 2} M3 10 C4 18 5 ${L - 8} ${6 + w} ${L} M14 9 C14 16 11 ${L - 9} ${9 + w} ${L - 3}`, dark(HAIR, .28), 1.9) });
        if (p.open > .45) piece(c, oval(8, 9.4, 4.6, 4.6), '#7c1f1c', { ow: 2, s: 0, l: 0 }); else line(c, 'M2 9 Q8 13.6 14 8.4', dark(HAIR, .55), 2.4); piece(c, 'M8 4 C3 2 -4 4 -8 10 C-3 11 3 10 8 7.6 C12 10 17 10 20 8 C17 3 12 2 8 4 Z', light(HAIR, .14), { ow: 2.6, dx: 1.6, dy: 1.6 });
        if (t) for (const [x, y, s] of [[1, L - 6, 1], [9, L - 7, .8]]) slab(c, x + w - 3.6 * s, y, 7.2 * s, 5.4, HOOP, 2, { ow: 2.6, dx: 1.2, dy: 1.2 });
        piece(c, 'M-16 2 C-20 -4 -20 -13 -13 -16 C-10 -11 -8 -5 -10 1 C-11 5 -14 5 -16 2 Z', HAIR, { ow: 3.2, dx: 2, dy: 2 }); piece(c, 'M12 -15 C17 -13 18.6 -7 17 -3 C14.6 -5 12.6 -9 12 -15 Z', HAIR, { ow: 2.8, dx: 1.2, dy: 1.2 });
        if (t < 1) { line(c, 'M-15 -10 C-6 -15 9 -15.4 16.4 -10', INK, 6.6); line(c, 'M-15 -10 C-6 -15 9 -15.4 16.4 -10', ROPE, 3.6); } else { line(c, 'M-16 -9 C-6 -16 9 -16.4 17.4 -9', '#4f7a24', 5); for (const [x, y, r] of [[-14, -11, -.5], [-7, -14.6, -.2], [1, -16, 0], [9, -14.8, .2], [15, -11, .5]]) hop(c, x, y - 2, T(t, 0, .6, .78), r); }
      },
      glow: (c, p, n) => { if (t > 1) halo(c, n[4] + sin(n[6]) * 34, n[5] + cos(n[6]) * 34, 40, '#ffd86a', .22 + p.fx * .4); }
    });
  };

  /* Ottoline Spark: first a very large blunderbuss, then a larger one, then one with a boiler */
  make.ottoline = t => {
    const CO = T(t, '#a5522e', '#8f3b34', '#5a3a72'), YE = '#efbd3f', HAIR = '#ea6f22', BR = T(t, '#cf8f3e', '#dda247', '#f2c14a'), ST = T(t, '#5b6472', '#4d5a70', '#3d4766'), hot = t > 1 ? '#7fe9ff' : '#ff9a2a', SK = SKIN.fair;
    const lens = (c, x, y, r) => { disc(c, x, y, r, r, BR, { ow: 3, dx: 1.4, dy: 1.4 }); disc(c, x, y, r * .62, r * .62, t > 1 ? '#8dffe0' : '#8fe0ff', { ow: 2, s: .2, l: .6, dx: 1, dy: 1 }); dot(c, x - r * .22, y - r * .26, r * .2, '#fff'); };
    return person({
      ...BODY, box: { x: -100, y: -150, w: 232, h: 172 }, kind: 'gun', special: 'throw', own: 'throw', gun: { x: 6, y: 11, grip: 19 }, rest: { an: [.42, 1.08, 2.12], af: [.5, .9, 2] }, skin: SK, sleeve: T(t, '#fff1cf', '#fff1cf', '#fff6e2'), fore: LE_(t), glove: '#6a4024', pants: T(t, '#4a5670', '#46506a', '#3a3f5c'), shin: '#6a4024', knee: t ? BR : null, boot: '#6a4024', foot: boots('#5a3a24', BR),
      back: (c, p) => {
        cape(c, p, CO, { w0: 9, w1: 13, len: 44, back: 9, fly: 15, amp: 4, lining: YE, trim: t ? YE : null }); neck(c, SK);
        // a satchel of powder at first, a boiler with a chimney later
        if (!t) at(c, -17, -44, -.2, g => { piece(g, 'M-9 -12 L9 -12 L10 12 L-10 12 Z', '#7a4b2a', { ow: 3.6, dx: 3, dy: 2 }); line(g, 'M-9 -3 L9 -3', dark('#7a4b2a', .4), 2.4); slab(g, -3, -6, 6, 7, BR, 1.6, { ow: 2.6, dx: 1, dy: 1 }); rod(g, -4, -12, -5, -22, '#d8412c', 5, { ow: 3 }); rod(g, 4, -12, 4, -20, '#d8412c', 5, { ow: 3 }); });
        else at(c, -19, -46, -.08, g => { for (const [x, h] of T(t, 0, [[-6, 20]], [[-9, 26], [0, 20]])) { rod(g, x, -14, x, -14 - h, ST, 6, { ow: 3.6 }); slab(g, x - 5.4, -17 - h, 10.8, 5, BR, 1.6, { ow: 3, dx: 1.4, dy: 1.4 }); } piece(g, 'M-13 -14 C-17 -6 -17 8 -13 16 L10 16 C14 8 14 -6 10 -14 Z', BR, { dx: 5, dy: 3, in: q => line(q, 'M-18 -6 L16 -6 M-18 8 L16 8', dark(BR, .34), 2.4) }); disc(g, -3, 1, 6, 6, '#2a1c2a', { ow: 3, s: 0, l: 0 }); disc(g, -3, 1, 3.8, 3.8, hot, { ow: 0, s: 0, l: .5 }); });
      },
      torso: (c, p) => {
        const w = p.sway * 2; piece(c, `M-11 -34 L12 -34 L${14 + w} -17 L${2 + w} -19 L${-12 + w} -17 Z`, T(t, '#4a5670', '#46506a', '#3a3f5c'), { ow: 3.4, dx: 3, dy: 2 }); piece(c, 'M-11 -60 C-15 -50 -12.4 -40 -10 -31 L11 -31 C14 -40 15 -50 11.4 -60 C6 -64 -5 -64 -11 -60 Z', YE, { dx: 5, dy: 4, w: 2.4, in: g => { line(g, 'M2 -62 L2 -30', dark(YE, .36), 1.8); for (const y of [-52, -45, -38]) dot(g, 4.6, y, 1.4, INK); } });
        for (const [d, k] of [[`M-12 -61 C-17 -48 -16 -36 ${-17 + w} -18 L${-7 + w} -15 L-3.6 -45 L-3 -62 Z`, 0], [`M11 -61 C17 -48 16 -36 ${18 + w} -18 L${10 + w} -15 L8 -45 L7 -62 Z`, 1]]) piece(c, d, CO, { ow: 3.4, dx: 3, dy: 2, in: g => { if (t) line(g, k ? 'M9.6 -62 L9.6 -10' : 'M-5.6 -62 L-6.6 -10', YE, 2.2); } });
        strap(c, 'M-12 -56 L12 -36', '#5a3318', 5); for (const [x, y] of [[-6.6, -52], [-.6, -47], [5.4, -42]]) at(c, x, y, -.88, g => slab(g, -2.2, -5, 4.4, 9, '#d8412c', 1.6, { ow: 2.2, dx: 1, dy: 1 })); buckle(c, -34.4, 11.4, '#5a3318', { metal: BR, gem: t > 1 ? hot : null });
      },
      cap: c => { if (t) plate(c, T(t, 0, .98, 1.16), T(t, 0, ST, BR), { trim: T(t, 0, BR, '#fff0c0'), gem: t > 1 ? hot : null, lames: 1 }); else piece(c, 'M-11 8 C-13 -6 -6 -9.6 1 -9.6 C8 -9.6 12 -4 11 8 C5 11 -5 11 -11 8 Z', CO, { ow: 3.4, dx: 3, dy: 3 }); },
      item: (c, p) => {
        if (p.anim === 'special' || p.anim === 'own') { if (p.gone > .5) return; if (p.anim === 'own') { disc(c, 0, -8, 11, 10, '#c98a4a', { ow: 3.6, dx: 3, dy: 3 }); line(c, 'M-4 -12 l2 2 M4 -6 l2 2 M-3 -3 l2 1', '#7a4b2a', 1.8); tube(c, 'M2 -17 C2 -22 7 -22 7 -27', '#fff3d8', 2, { ow: 2.4 }); fire(c, 7, -27, .34, p.k * 20); return; } piece(c, 'M-13 -17 C-17 -7 -17 5 -13 14 L13 14 C17 5 17 -7 13 -17 Z', '#a5522e', { dx: 4, dy: 3, in: g => line(g, 'M-5 -18 L-5 16 M5 -18 L5 16', dark('#a5522e', .36), 1.8) }); line(c, 'M-15.6 -9 L15.6 -9 M-15.6 6 L15.6 6', ST, 4, 'butt'); tube(c, 'M0 -17 C0 -23 6 -23 6 -29', '#fff3d8', 2, { ow: 2.4 }); fire(c, 6, -29, .4, p.k * 20); return; }
        const s = T(t, 1.14, 1.26, 1.36); c.save(); c.scale(s, s); piece(c, 'M-4 14 L-5 -2 L5 -2 L5 11 L11 25 L-6 26 Z', '#8a4f22', { dx: 3, dy: 0 }); line(c, 'M-3 20 L7 19', '#5a3318', 2);
        if (t > 1) for (const x of [-8.6, 8.6]) { piece(c, `M${x - 4} -4 L${x - 4} -29 L${x - 6} -36 L${x + 6} -36 L${x + 4} -29 L${x + 4} -4 Z`, ST, { ow: 3.4, dx: 3, dy: 0 }); slab(c, x - 6.6, -40, 13.2, 5, BR, 2, { ow: 3, dx: 1.4, dy: 1 }); }
        piece(c, 'M-5.4 -1 L-5.4 -28 L-13 -42 L13 -42 L5.4 -28 L5.4 -1 Z', T(t, BR, ST, BR), { dx: 4.4, dy: 0, in: g => line(g, 'M-9 -34 L9 -34', dark(BR, .4), 2) }); for (const y of [-8, -24]) { line(c, `M-5.6 ${y} L5.6 ${y}`, INK, 6, 'butt'); line(c, `M-5.6 ${y} L5.6 ${y}`, T(t, ST, BR, ST), 3.4, 'butt'); } slab(c, -15, -47, 30, 6.6, T(t, light(BR, .2), BR, light(BR, .3)), 3, { ow: 3.6, dx: 2, dy: 1.4 });
        if (t) { disc(c, 0, -15, 6.4, 6.4, BR, { ow: 3.2, dx: 1.6, dy: 1.6 }); disc(c, 0, -15, 3.2, 3.2, hot, { ow: 2, s: 0, l: .6 }); } rod(c, 5.4, 2, 10.6, -6, ST, 3, { ow: 2.8 }); rod(c, 0, -30, 0, -39, dark(BR, .3), 1.6, { ow: 0 });
        if (p.fx > .5) { for (let i = 0; i < 9; i++) at(c, 0, -48, (i - 4) * .3, g => piece(g, `M-6 0 L0 ${-24 - (i % 2) * 13} L6 0 Z`, i % 2 ? T(t, '#ff8a1f', '#ff8a1f', '#46c8ff') : T(t, '#ffe45a', '#ffe45a', '#d8fbff'), { ow: 2.8, s: 0, l: 0 })); disc(c, 0, -48, 9, 8, '#fffbe0', { ow: 0, s: 0, l: 0 }); } c.restore();
      },
      face: (c, p) => {
        for (const [a, L, w, y] of [[-1.35, 27, 8, -4], [-.95, 30, 8.6, 0], [-.55, 25, 7.6, 4]]) lock(c, p, -11, y, L, w, HAIR, { a, curl: .5, fly: .4, amp: 1.2 }); slab(c, -16, -6, 6, 11, YE, 2.4, { ow: 3, dx: 1.4, dy: 1.4 });
        mug(c, p, { skin: SK, eye: '#2f8fae', brow: .2, browCol: '#b8480f', mouth: 'grin', lash: 1, jaw: .3 }); for (const [x, y] of [[0, 4.6], [3, 6], [12.4, 4.8]]) dot(c, x, y, .8, '#c9743c'); c.fillStyle = 'rgba(50,34,26,.34)'; c.beginPath(); c.ellipse(-4, 8, 3.4, 2, .3, 0, TAU); c.fill();
        piece(c, 'M-16 -1 C-19 -13 -11 -21 0 -21 C12 -21 18 -14 17 -5 C14 -8 13 -11 10 -13 C9 -9 5 -7 1 -8 C2 -10 2 -11 2 -12 C-3 -10 -8 -8 -9 -3 C-11 1 -14 2 -16 -1 Z', HAIR, { ow: 3.4, dx: 3, dy: 3 });
        // a hat that has been too close to the work: brass goggles, a feather, later a small chimney
        const H1 = T(t, '#7a4b2a', '#5a2f3a', '#3f2a56'); c.save(); c.translate(0, -15); c.rotate(-.1 + p.sway * .02); if (t > 1) { rod(c, -6, -20, -8, -32, BR, 5, { ow: 3.2 }); slab(c, -13, -35, 10, 4.4, BR, 1.4, { ow: 2.8, dx: 1, dy: 1 }); } piece(c, 'M-12 0 L-14 -20 C-6 -25 10 -25 15.6 -20 L13 0 Z', H1, { ow: 3.8, dx: 4, dy: 2 }); line(c, 'M-12.6 -5 L13.4 -5', INK, 7.4, 'butt'); line(c, 'M-12.6 -5 L13.4 -5', T(t, '#d8412c', YE, YE), 4.6, 'butt'); piece(c, 'M-20 1 C-12 -5 12 -5 21 1 C14 6 -13 6 -20 1 Z', H1, { ow: 3.6, dx: 3, dy: 1.6 }); lens(c, -1.6, -10.6, 7); lens(c, 11, -10.6, 6.2); line(c, 'M-8.6 -10.6 L-13.4 -12', '#5a3318', 2.6); c.restore();
      },
      glow: (c, p, n) => { if (t) halo(c, n[4] + sin(n[6]) * 18, n[5] + cos(n[6]) * 18, 14 + t * 5, hot, .3 + .5 * p.fx); }
    });
  };
  function LE_(t) { return T(t, '#8a5a34', '#7a4b2a', '#5a3a72'); }

  /* Isolde Lampwright: she carries the lantern, or the lantern carries her. Her hair is fire at the ends, later all the way */
  make.isolde = t => {
    const RB = T(t, '#d23a26', '#c12f3a', '#a81f4a'), DK = T(t, '#8a1f1c', '#7a1a2c', '#5a1238'), OR = '#ff9422', YE = '#ffe14e', SK = SKIN.deep, HAIR = T(t, '#2a1520', '#3a1420', '#ff7a1a'), TR = T(t, '#ffb53a', GOLD, '#ffe27a');
    const flameHem = (c, w) => { const n = 7; let d = `M${-24 + w} -10`; for (let i = 0; i < n; i++) { const x0 = -24 + i * 50 / n + w, x1 = -24 + (i + 1) * 50 / n + w; d += ` Q${(x0 + x1) / 2 - 3} ${-14 - (i % 2 ? 13 : 8)} ${(x0 + x1) / 2} ${-16 - (i % 2 ? 15 : 9)} Q${x1 - 2} -16 ${x1} -9`; } return d + ` C${14 + w} -1 ${-12 + w} -1 ${-24 + w} -10 Z`; };
    return person({
      ...BODY, box: { x: -108, y: -176, w: 232, h: 198 }, kind: 'castF', special: 'cast', own: 'cast', aw: 10.4, armN: .16, armF: .1, rest: { an: [.55, .95, 1.6], af: [.98, .5, 3.02] }, skin: SK, sleeve: RB, fore: T(t, DK, TR, TR), pants: DK, boot: DK, foot: boots(DK, TR),
      back: (c, p) => { cape(c, p, DK, { w0: 8, w1: T(t, 13, 17, 20), len: T(t, 46, 50, 54), lining: OR, trim: T(t, null, TR, YE), hem: t > 1 ? 'rag' : null }); neck(c, SK); },
      torso: (c, p) => {
        const w = p.sway * 2.4; piece(c, `M-11 -60 C-15 -50 -13 -42 -10 -35 C-17 -26 -21 -18 ${-24 + w} -8 C${-10 + w} -2 ${12 + w} -2 ${25 + w} -8 C22 -20 18 -28 11 -35 C14 -42 15 -50 11 -60 C6 -64 -6 -64 -11 -60 Z`, RB, { dx: 6, dy: 3, w: 2.6, in: g => { line(g, `M-6 -30 L${-12 + w} -8 M8 -30 L${13 + w} -8`, dark(RB, .4), 2.2); } });
        piece(c, flameHem(c, w), OR, { ow: 3, s: .16, l: .4, dx: 2, dy: 2 }); c.save(); c.translate(w * .4, -3); c.scale(.92, .62); fill(c, flameHem(c, w), YE); c.restore();
        piece(c, 'M-9 -61 L10 -61 L2.4 -42 Z', T(t, YE, OR, '#fff0c0'), { ow: 2.8, s: .12, l: .3 }); piece(c, 'M-11.4 -38 C-4 -34 6 -34 12.4 -38 L13 -30 C6 -26.6 -5 -26.6 -12 -30 Z', T(t, DK, TR, TR), { ow: 3.2, dx: 2, dy: 2 }); disc(c, 1.4, -32.6, 4.4, 4.4, YE, { ow: 2.8, dx: 1.4, dy: 1.4 }); if (t) for (const m of [-1, 1]) line(c, `M${m * 5 + 1.4} -56 C${m * 9 + 1} -50 ${m * 8 + 1} -44 ${m * 4 + 1.4} -40`, TR, 2.2);
        // a high collar like an open flame
        for (const m of [-1, 1]) piece(c, m < 0 ? 'M-6 -60 C-12 -62 -17 -68 -18 -78 C-10 -74 -4 -70 -1 -63 Z' : 'M7 -60 C13 -62 16 -67 18 -76 C11 -73 6 -69 4 -63 Z', RB, { ow: 3.2, dx: 2, dy: 2 });
      },
      cap: (c, p) => { if (t) plate(c, T(t, 0, .82, 1.06), TR, { trim: '#fff3b0', gem: t > 1 ? '#ff5a2a' : null }); if (t > 1) fire(c, -4, -9, .74, p.k * TAU * 2); },
      off: (c, p) => {
        const s = T(t, 1.06, 1.2, 1.32); rod(c, 0, 34, 0, -26, T(t, '#6a3f1e', '#5a2f1c', '#3a1a24'), 5, { ow: 4 }); if (t) for (const y of [12, -6]) slab(c, -4, y, 8, 5, TR, 1.6, { ow: 2.8, dx: 1.2, dy: 1 }); c.save(); c.translate(0, -24); c.scale(s, s); tube(c, 'M0 0 C-1 -19 17 -23 19 -9', T(t, '#6a3f1e', TR, TR), 4, { ow: 3.8 }); if (t > 1) { piece(c, 'M-2 -6 C-9 -12 -8 -20 -3 -25 C-3 -18 2 -14 4 -11 Z', TR, { ow: 3, dx: 1.6, dy: 1 }); }
        at(c, 19, -8, -.2 + p.sway * .16, g => { if (t > 1) { for (let i = 0; i < 10; i++) at(g, 0, 13, i / 10 * TAU + p.k * TAU * .2, q => piece(q, `M-3.4 -9 L0 ${-17 - (i % 2) * 5} L3.4 -9 Z`, i % 2 ? OR : YE, { ow: 2.6, s: 0, l: 0 })); disc(g, 0, 13, 10, 10, YE, { ow: 3.4, s: 0, l: .7, dx: 2.4, dy: 2.4 }); fire(g, 0, 20, .5, p.k * TAU * 2, '#ff6a1a', '#fff6c0', { ow: 0 }); return; } slab(g, -7.6, 3, 15.2, 20, '#fff0b0', 3, { ow: 3.6, s: 0, l: 0 }); fire(g, 0, 21, .62, p.k * TAU * 2, '#ff8a1f', '#ffe45a', { ow: 0 }); line(g, 'M-7.6 3 L-7.6 23 M7.6 3 L7.6 23 M0 3 L0 23', INK, 2.2); piece(g, 'M-10.6 4 L0 -8 L10.6 4 Z', T(t, '#8d96a1', TR), { ow: 3.4, dx: 2.4, dy: 1.4 }); slab(g, -9.6, 22, 19.2, 5, T(t, '#8d96a1', TR), 2, { ow: 3.2, dx: 1.4, dy: 1.2 }); }); c.restore();
      },
      face: (c, p) => {
        const tip = (a, L, w, y, x = -9) => { const q = lock(c, p, x, y, L, w, HAIR, { a, curl: -.15, fly: .5, amp: 1.3, line: 0 }), [ex, ey] = q[q.length - 3]; const [fx, fy, fa] = q[q.length - 1]; at(c, ex, ey, Math.atan2(fx - ex, -(fy - ey)), g => fire(g, 0, 2, .46 + w * .03, p.k * TAU * 2 + y, OR, YE, { ow: 2.8 })); void fa; };
        tip(-1.7, 34, 9, -8); tip(-1.25, 40, 10, -3); tip(-.8, 40, 9.4, 3); tip(-.42, 32, 8, 7); mug(c, p, { skin: SK, eye: '#ff9a2a', brow: 1.3, browCol: '#1c0d0a', mouth: 'smirk', lash: 1, lips: '#b8433a', jaw: .2, cheek: 0 }); if (t) fill(c, 'M7 -10.6 l1.8 2.6 l-1.8 2.6 l-1.8 -2.6 Z', YE);
        piece(c, 'M-15 6 C-20 -8 -14 -21 1 -22 C13 -22.4 18.6 -13 16.6 -2 C15 -8 12 -12.6 7 -14 C2 -11 -5 -10 -7.6 -3 C-9 3 -11 8 -15 6 Z', HAIR, { dx: 4, dy: 3, in: g => { line(g, 'M-13 -2 C-12 -11 -5 -17 4 -18', t > 1 ? YE : '#7a2a24', 2); } });
        const cr = T(t, [[1, -20, .5]], [[-7, -18, .46], [2, -21, .62], [10, -18, .46]], [[-11, -15, .5], [-5, -19, .66], [2, -21, .9], [9, -19, .66], [14, -15, .46]]); line(c, 'M-15 -9 C-7 -17 9 -18 17 -9', INK, 6.6); line(c, 'M-15 -9 C-7 -17 9 -18 17 -9', TR, 3.8); for (const [x, y, s] of cr) fire(c, x, y + 4, s, p.k * TAU * 2 + x, OR, YE, { r: x * .03 }); if (t) disc(c, 3.6, -15.4, 3.2, 3.2, '#ff4a2a', { ow: 2.4, dx: 1, dy: 1, l: .8 });
      },
      glow: (c, p, n, f) => { const a = f[6], s = T(t, 1.06, 1.2, 1.32), d = 26 + 9 * s; halo(c, f[4] + sin(a) * d + 15 * s, f[5] + cos(a) * d + 3, T(t, 30, 38, 50) + p.fx * 28, '#ffb23a', .5 + p.fx * .35); if (t > 1) halo(c, -6, -86, 34, '#ff8a2a', .28); }
    });
  };

  /* Goran Anvil: as wide as a door, and the hammer is wider. From cold iron to one that never cools */
  make.goran = t => {
    const SK = SKIN.tan, HAIR = T(t, '#5a2f1c', '#5a2f1c', '#7a3a1c'), IR = T(t, '#68717e', '#55606f', '#3b404d'), TR = T(t, '#a9b3bd', GOLD, GOLD), AP = T(t, '#7a4b2a', '#6a3a22', '#4f2a1f'), HOT = '#ff8a1f';
    const horn = (c, x, y, m, s, r) => { c.save(); c.translate(x, y); c.scale(m * s, s); c.rotate(r); piece(c, 'M-6 6 C-16 2 -22 -8 -20 -24 C-16 -14 -9 -10 0 -8 C4 -7 6 -4 5 1 Z', '#f6ead0', { ow: 3.6 / s, dx: 3, dy: 3 }); piece(c, 'M-7 7 C-12 4 -12 -4 -6 -9 L5 -8 C8 -3 7 4 3 8 Z', TR, { ow: 3 / s, dx: 2, dy: 2 }); c.restore(); };
    return person({
      ...BODY, unit: .57, box: { x: -112, y: -168, w: 234, h: 200 }, kind: 'swing', special: 'slam', own: 'slam', sweep: 44, smear: T(t, '#ffe2a6', '#ffd37a', '#ff9a2a'), core: T(t, '#fffdf2', '#fffdf2', '#fff0a0'), step: 32, stride: 14.6, lift: 9, bounce: 4.4, swag: 1.2, hip: 21, sh: 50, sw: 20.6, al: [15.6, 15], aw: 16, lw: 15, gap: 10.4, hx: 5, hh: 64, hand: 8.2, hw: 8.4, armN: .1, armF: .3, rest: { an: [.42, 1.85, 3.98], af: [.32, .75, 1.4], lean: .03 }, skin: SK, fore: T(t, AP, IR, IR), pants: '#4a4f5a', shin: T(t, null, IR, IR), boot: '#43301f', foot: T(t, boots('#5a3a24', '#7a838f'), sabaton(IR, TR), sabaton(IR, TR)),
      torso: (c, p) => {
        const w = p.sway * 1.6; piece(c, 'M-20 -56 C-30 -42 -29 -20 -21 -9 L23 -9 C31 -21 31 -43 20 -56 C10 -61 -9 -61 -20 -56 Z', SK, { dx: 7, dy: 5, w: 3 }); line(c, 'M-22 -40 C-19 -34 -19 -28 -23 -23 M-18 -44 C-14 -36 -14 -27 -18 -19', '#3f86c4', 2.6);
        piece(c, `M-14 -46 L17 -46 L${23 + w} -3 C${8 + w} 2 ${-8 + w} 2 ${-20 + w} -3 Z`, AP, { ow: 3.8, dx: 5, dy: 3, in: g => { line(g, `M${-19 + w} -8 C${-6 + w} -4 ${8 + w} -4 ${23 + w} -8`, dark(AP, .4), 2); if (t) line(g, 'M-15 -42 L18 -42', TR, 2.6); if (t > 1) line(g, `M-8 -20 L-4 -14 L-7 -8 M10 -22 L7 -15 L12 -8`, HOT, 2.4); } });
        for (const [x, m] of [[-14, -1], [17, 1]]) { line(c, `M${x} -45 L${x + m * 3} -55`, INK, 9); line(c, `M${x} -45 L${x + m * 3} -55`, AP, 5); disc(c, x, -44, 3, 3, TR, { ow: 2.6, dx: 1, dy: 1 }); }
        if (t) piece(c, 'M-10 -44 L13 -44 L10 -30 L2 -25 L-7 -30 Z', IR, { ow: 3.4, dx: 3, dy: 3, in: g => line(g, 'M1.6 -46 L1.6 -24', dark(IR, .4), 2) }); slab(c, -23, -21, 47, 7.4, '#43301f', 2.4, { ow: 3.4, dx: 1.4, dy: 2 }); slab(c, -6, -23, 14, 11.4, TR, 2.6, { ow: 3.2, dx: 2.4, dy: 2.4 }); if (t) disc(c, 1, -17.4, 3, 3, HOT, { ow: 2.2, dx: 1, dy: 1, l: .8 });
      },
      capF: c => plate(c, T(t, 1, 1.2, 1.36), dark(IR, .1), { trim: TR }),
      cap: (c, p) => { plate(c, T(t, 1.14, 1.44, 1.62), IR, { trim: TR, lames: T(t, 0, 1, 1), spike: T(t, null, '#dfe5ea', '#ffd24a') }); if (t > 1) line(c, 'M-14 -6 L-8 -1 L-11 5 M3 -14 L6 -7 L2 -2', HOT, 2.6); void p; },
      item: (c, p) => {
        const s = T(t, 1.06, 1.2, 1.36); rod(c, 0, 22, 0, -30, T(t, '#a86f38', '#7a4b2a', '#4a2a20'), 7); line(c, 'M-3.4 18 L3.4 13 M-3.4 11 L3.4 6 M-3.4 4 L3.4 -1', '#43301f', 2.4); disc(c, 0, 24, 5, 5, TR, { ow: 3.4, dx: 1.6, dy: 1.6 }); c.save(); c.translate(0, -40); c.scale(s, s);
        slab(c, -22, -15, 44, 28, IR, 4, { dx: 6, dy: 6, w: 3, in: g => { if (t > 1) line(g, 'M-20 -6 L-12 -2 L-16 5 L-8 12 M8 -15 L12 -6 L6 1 L14 13 M-6 -14 L-2 -8', HOT, 3); } }); slab(c, -28, -12, 10, 22, light(IR, .2), 3, { ow: 3.8, dx: 2.4, dy: 3 }); slab(c, 18, -12, 10, 22, IR, 3, { ow: 3.8, dx: 2.4, dy: 3 }); slab(c, -6, -17, 12, 32, TR, 2.4, { ow: 3.4, dx: 2.6, dy: 1 });
        if (t) { disc(c, 0, -1, 6, 6, T(t, 0, '#4aa3e0', HOT), { ow: 3, dx: 2, dy: 2, l: .8 }); line(c, 'M-2.6 -3 L2.6 1 M2.6 -3 L-2.6 1', '#fff6dc', 1.6); } if (t > 1) for (const m of [-1, 1]) piece(c, `M${m * 28} -12 L${m * 35} -6 L${m * 35} 4 L${m * 28} 10 Z`, GOLD, { ow: 3.4, dx: 2, dy: 2 }); c.restore();
      },
      face: (c, p) => {
        const w = p.sway * 2; mug(c, p, { skin: SK, y: -3, eye: '#5f7a8f', brow: 2.2, browCol: HAIR, browW: 4.4, mouth: 'none', jaw: 1.7 });
        const L = T(t, 27, 32, 37); piece(c, `M-16 -4 C-23 8 -20 ${L - 9} ${-10 + w} ${L - 4} L${4 + w} ${L} L${17 + w} ${L - 5} C25 ${L - 14} 24 6 19 -2 C16 5 12 5 8 4.4 C2 6 -7 5 -10 -3 Z`, HAIR, { dx: 5, dy: 4, w: 2.6, in: g => line(g, `M-12 6 C-11 14 -10 ${L - 14} -6 ${L} M-3 9 C-2 16 -1 ${L - 8} 1 ${L} M9 9 C9 16 8 ${L - 8} 9 ${L} M17 5 C17 14 16 ${L - 14} 14 ${L}`, dark(HAIR, .3), 2) });
        for (const [x, k] of [[-5, 1], [11, .92]]) { braid(c, p, x + w * .8, L - 9, 13 + t * 3, 5.4 * k, HAIR, { a: x * .01, fly: .2, tie: TR }); }
        if (p.open > .45) piece(c, oval(8.6, 8.4, 5, 4.6), '#7c1f1c', { ow: 2, s: 0, l: 0 }); piece(c, 'M8 1.6 C2 -1 -7 2 -13 10 C-5 11 2 9 8 5.6 C14 9 20 10 26 7 C21 1 14 -1 8 1.6 Z', light(HAIR, .12), { ow: 3, dx: 2, dy: 2 });
        horn(c, -14, -15, 1, T(t, .8, 1.02, 1.24), T(t, .1, -.1, -.2)); piece(c, 'M-18 -6 C-20 -22 -9 -28 1 -28 C14 -28 21 -20 20 -7 C10 -13 -8 -13 -18 -6 Z', IR, { dx: 5, dy: 4, w: 2.8, in: g => { if (t > 1) line(g, 'M-12 -24 L-7 -19 L-10 -13 M10 -26 L8 -20', HOT, 2.4); } }); line(c, 'M1 -28 C2 -22 3 -17 3.4 -11', INK, 7.4, 'butt'); line(c, 'M1 -28 C2 -22 3 -17 3.4 -11', TR, 4.2, 'butt'); line(c, 'M-18 -8 C-8 -15 10 -15 20 -8', INK, 7.4); line(c, 'M-18 -8 C-8 -15 10 -15 20 -8', TR, 4.4); piece(c, 'M1 -11 L6.6 -11 L6 .6 L3 .6 Z', TR, { ow: 2.8, dx: 1.4, dy: 0 }); horn(c, 16, -15, -1, T(t, .74, .94, 1.14), T(t, .1, -.1, -.2)); if (t) disc(c, 2.6, -18, 3.8, 3.8, T(t, 0, '#4aa3e0', HOT), { ow: 2.6, dx: 1.2, dy: 1.2, l: .8 });
      },
      glow: (c, p, n) => { if (t > 1) { const x = n[4] + sin(n[6]) * 40, y = n[5] + cos(n[6]) * 40; halo(c, x, y, 48, HOT, .34 + p.fx * .4); halo(c, 0, -30, 40, HOT, .12); } }
    });
  };

  /* Pip Gosling rides Duchess, a young griffin with opinions. She grows into her wings, and into armour */
  make.pip = t => {
    const FUR = T(t, '#dd9c3e', '#d08a34', '#f0c060'), WH = '#fff6e0', TIP = T(t, '#8a4f22', '#6d3a1c', '#fff0c4'), WING = T(t, '#c47a30', '#a85f28', '#f7d98a'), AR = T(t, '#8a5a34', '#b9c6d2', GOLD), TR = T(t, '#d8412c', GOLD, '#fff3b0'), CL = T(t, '#3f8fd0', '#c42f3a', '#6a3fb0'), SK = SKIN.deep, BK = T(t, '#ffb02e', '#ffb02e', '#ffc53a');
    const wing = (c, f, near) => {
      const k = near ? 1 : .86, spread = .34 + (1 - f) * .62; c.save(); c.scale(near ? 1 : .9, 1);
      for (let i = 6; i >= 0; i--) { const a = -PI_ / 2 - spread - i * .2 * (.5 + f * .55), L = (T(t, 46, 52, 58) - Math.abs(i - 1.6) * 5.2) * k; at(c, -4 - i * 2, i * 1.1, a, g => { piece(g, `M0 -6 C${L * .5} -10 ${L * .9} -8 ${L + 6} 1 C${L * .9} 7 ${L * .5} 8 0 6 Z`, near ? WING : dark(WING, .24), { ow: 3.4, dx: 2, dy: 2.6, in: q => { fill(q, `M${L * .66} -14 L${L + 10} -14 L${L + 10} 14 L${L * .74} 14 Z`, near ? TIP : dark(TIP, .2)); line(q, `M4 1 L${L * .8} 1`, dark(WING, .3), 1.4); } }); }); }
      for (let i = 4; i >= 0; i--) { const a = -PI_ / 2 - spread * .9 - i * .26 * (.5 + f * .5), L = 24 * k; at(c, -2 - i * 2, i * 1.2, a, g => piece(g, `M0 -5 C${L * .5} -8 ${L} -6 ${L + 3} 0 C${L} 6 ${L * .5} 7 0 5 Z`, near ? light(WING, .16) : dark(WING, .1), { ow: 3, dx: 1.8, dy: 2 })); }
      disc(c, -2, 1, 11, 10, near ? T(t, FUR, AR, AR) : dark(FUR, .2), { ow: 3.8, dx: 3.4, dy: 3.4 }); if (near && t) { line(c, oval(-2, 1, 7, 6), TR, 2.2); disc(c, -2, 1, 2.6, 2.6, TR, { ow: 2, dx: .8, dy: .8 }); } c.restore();
    }, PI_ = Math.PI;
    const KID = person({ ...BODY, hip: 17, sh: 37, sw: 8.4, al: [9.4, 9], aw: 7.6, lw: 8, gap: 5.4, hh: 53, hand: 4.6, sweep: 24, kind: 'swing', rest: { an: [.7, .8, 2.1], af: [1.15, .35, 1.5], lean: .06 }, skin: SK, sleeve: T(t, '#fff1cf', '#fff1cf', '#fff6e2'), fore: T(t, '#8a5a34', AR, AR), pants: '#4a5670', boot: '#6a4024',
      torso: (c, p) => { piece(c, 'M-9.4 -40 C-13 -31 -13 -20 -10.6 -12 L11.6 -12 C13.6 -21 13.6 -32 9.4 -40 Z', CL, { dx: 4, dy: 2.6, in: g => line(g, 'M1 -42 L1 -10', dark(CL, .34), 1.8) }); if (t) piece(c, 'M-10 -39 L10 -39 L9 -27 L1 -23 L-8 -27 Z', AR, { ow: 3, dx: 2.4, dy: 2 }); const q = chain(p, -8, -39, 27, { a: -1.45, curl: .3, fly: .3, amp: 1.7, n: 6 }); for (const k of [0, 1]) line(c, flow(new Path2D(), q), k ? TR : INK, k ? 6 : 9.6); slab(c, -11.6, -43.6, 22, 7, TR, 3, { ow: 3, dx: 1.6, dy: 1.6 }); },
      item: c => { rod(c, 0, 14, 0, -24, '#a86f38', 4.4); if (!t) { piece(c, 'M-4 -22 C-11 -33 -5 -41 0 -41 C5 -41 11 -33 4 -22 Z', '#c98f52', { ow: 3.4, dx: 2, dy: 2 }); line(c, 'M-2 -28 L2 -31', '#7a4b2a', 1.6); } else { piece(c, 'M-6 -22 L-3 -42 L0 -50 L3 -42 L6 -22 L0 -25 Z', T(t, 0, '#e4ebf1', '#fff6dc'), { ow: 3.2, dx: 3, dy: 0 }); slab(c, -7, -25, 14, 5, GOLD, 2, { ow: 2.8, dx: 1, dy: 1 }); } },
      face: (c, p) => { mug(c, p, { skin: SK, eye: '#6b4426', brow: .6, browCol: '#1c110a', mouth: 'grin', jaw: 0 }); piece(c, 'M-15 0 C-18 -15 -8 -20.6 1 -20.6 C11 -20.6 18 -14 16 -4 C8 -9 -7 -9 -15 0 Z', T(t, '#8a5a34', '#7a3a24', '#5a3a8a'), { dx: 3.4, dy: 3 }); piece(c, 'M-15 -3 C-20 4 -18 11 -12 13 L-8 -3 Z', T(t, '#8a5a34', '#7a3a24', '#5a3a8a'), { ow: 3, dx: 1.6, dy: 1.6 }); for (const [x, r] of [[2, 5.4], [11.6, 4.8]]) { disc(c, x, -11, r, r, T(t, '#c3ced8', GOLD, GOLD), { ow: 2.8, dx: 1, dy: 1 }); disc(c, x, -11, r * .6, r * .6, '#8fe6ff', { ow: 0, s: .2, l: .6, dx: 1, dy: 1 }); } line(c, 'M-4 -11 L-15 -8', '#5a3318', 3); if (t) at(c, -8, -17, -.9 + p.sway * .1, g => piece(g, 'M-2 0 C-8 -7 -7 -16 -1 -22 C5 -16 6 -8 3 0 Z', TR, { ow: 2.8, dx: 1.6, dy: 1 })); }
    });
    const b = beast({
      unit: .58, box: { x: -118, y: -150, w: 224, h: 174 }, step: 58, stride: 23, lift: 14, bounce: 10, hip: 29, len: 22, lw: 9.4, leg: FUR, fleg: BK, pads: FUR, special: 'roar', own: 'roar', sweep: 0, tailAt: [-29, -40], headAt: [33, -60],
      hoof: (g, far, i) => { if (i < 2) { const q = far ? dark(BK, .22) : BK; for (const [x, y] of [[-6, 1], [3, 2], [9, 0]]) piece(g, `M${x - 3} -3 C${x + 1} -5 ${x + 6} -2 ${x + 8} 4 C${x + 4} 3 ${x} 4 ${x - 3} 3 Z`, q, { ow: 2.8, dx: 1.2, dy: 1 }); for (const x of [2, 11, 17]) line(g, `M${x - 1} 2 l2 2.4`, '#3a2114', 2); } else piece(g, 'M-6 -5 C0 -8.6 9 -6 11 .4 C11.4 3 11 5 10 5 L-5.6 5 C-8 2 -8 -2.6 -6 -5 Z', far ? dark(FUR, .22) : FUR, { dx: 2, dy: 1.6 }); },
      tailD: (c, p) => { const q = chain(p, 0, 0, 38, { a: -1.7, curl: 1.3, fly: .2, amp: 1.5, n: 7 }), e = q[q.length - 1]; for (const k of [0, 1]) line(c, flow(new Path2D(), q), k ? FUR : INK, k ? 6 : 10); at(c, e[0], e[1], -e[2], g => piece(g, 'M-3 -2 C-10 4 -9 13 0 19 C9 13 10 4 3 -2 Z', TIP, { ow: 3.4, dx: 2, dy: 2 })); },
      body(c, p) {
        piece(c, 'M-33 -36 C-36 -51 -22 -54 -9 -51 C6 -53 16 -62 29 -64 C40 -60 41 -39 31 -25 C19 -15 4 -20 -7 -21 C-18 -16 -33 -20 -33 -36 Z', FUR, { dx: 6, dy: 6, w: 3 });
        // a ruff of feathers, row over row
        for (const [y, n, x0, x1, l] of [[-27, 5, 14, 35, 9], [-37, 5, 13, 38, 10], [-48, 5, 14, 39, 11]]) for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * i / (n - 1); piece(c, `M${x - 4.6} ${y} C${x - 5} ${y + l * .7} ${x - 2} ${y + l} ${x} ${y + l + 3} C${x + 2} ${y + l} ${x + 5} ${y + l * .7} ${x + 4.6} ${y} Z`, WH, { ow: 2.6, dx: 1.4, dy: 1.6, w: 1.2 }); } piece(c, 'M15 -64 C11 -56 12 -47 15 -42 L38 -42 C41 -50 40 -60 36 -64 Z', WH, { ow: 0, s: .1, l: 0 });
        if (t) { piece(c, 'M16 -40 C22 -34 34 -34 39 -41 L38 -28 C32 -21 22 -21 15 -28 Z', AR, { ow: 3.4, dx: 3, dy: 3 }); disc(c, 28, -31, 4, 4, TR, { ow: 2.6, dx: 1.2, dy: 1.2 }); }
        const w = p.sway * 1.4; piece(c, `M-22 -53 C-12 -56 -2 -56 8 -54 L${9 + w} -25 C${2 + w} -20 ${-12 + w} -20 ${-20 + w} -25 Z`, CL, { ow: 3.4, dx: 3, dy: 2, in: g => { line(g, `M${-21 + w} -30 C${-12 + w} -25 ${2 + w} -25 ${10 + w} -30`, TR, 3); } });
      },
      head(c, p) {
        const m = p.open; for (const [a, l] of [[-2.05, 22], [-1.72, 26], [-1.36, 24]]) at(c, -9, -10, a + 1.57 + p.sway * .06, g => piece(g, `M-4 2 C-7 -7 -4 ${-l + 6} 1 ${-l} C5 ${-l + 8} 6 -6 4 2 Z`, T(t, WH, WH, GOLD), { ow: 3, dx: 1.8, dy: 1 }));
        piece(c, `M8 7 C15 ${13 + m * 9} 22 ${14 + m * 9} 28 ${12 + m * 10} L24 5 L9 3 Z`, dark(BK, .1), { ow: 3.2, dx: 1, dy: 1 }); if (m > .3) fill(c, `M11 7 C16 ${10 + m * 6} 20 ${10 + m * 6} 24 ${9 + m * 6} L22 5 Z`, '#d8412c');
        piece(c, 'M-17 2 C-19 -14 -9 -21 3 -21 C14 -21 21 -14 21 -5 C21 8 12 14 1 14 C-10 14 -16 10 -17 2 Z', WH, { dx: 5, dy: 5, w: 2.6 }); piece(c, 'M-17 3 C-20 10 -18 17 -13 21 C-11 16 -8 15 -5 20 C-3 15 1 15 4 18 C6 13 9 11 12 9 Z', WH, { ow: 3, dx: 2, dy: 2 });
        piece(c, 'M13 -9 C25 -14 37 -7 36 8 C36 15 31 17 29 13 C27 6 18 6 12 5 Z', BK, { ow: 3.8, dx: 2.6, dy: 3.4 }); dot(c, 22, -3.4, 1.5, dark(BK, .5));
        if (p.ko) line(c, 'M2 -9 L10 -1 M10 -9 L2 -1', INK, 2.6); else if (p.blink) line(c, 'M1 -4 Q6 -1 11 -4.6', INK, 2.6); else { piece(c, oval(6, -5, 5.6, 6), '#ffe9a0', { ow: 2.8, s: 0, l: 0 }); disc(c, 7.6, -4.6, 3, 3.8, INK, { ow: 0, s: 0, l: 0 }); dot(c, 6.6, -6.4, 1.3, '#fff'); line(c, 'M-2 -13 L14 -9', INK, 3.8); }
        if (t) { piece(c, 'M-15 -10 C-13 -23 -3 -26 6 -24 C14 -23 19 -17 20 -10 L13 -12 C8 -14 0 -14 -5 -10 L-9 -3 Z', AR, { ow: 3.6, dx: 3, dy: 3 }); line(c, 'M-12 -10 C-6 -17 8 -19 18 -12', TR, 2.4); if (t > 1) { disc(c, 6, -19, 3.6, 3.6, '#b98cff', { ow: 2.4, dx: 1, dy: 1, l: .8 }); at(c, -4, -23, -.5 + p.sway * .08, g => { for (const a of [-.5, 0, .5]) at(g, 0, 0, a, q => piece(q, 'M-3 0 C-7 -8 -6 -18 0 -25 C6 -18 7 -8 3 0 Z', '#b98cff', { ow: 2.8, dx: 1.6, dy: 1 })); }); } }
      },
      rider(c, p) { const f = p.flap ?? .5; at(c, 0, -49, 0, g => wing(g, f, false)); c.save(); c.translate(-8, -39); c.scale(.78, .78); KID.draw(c, p.ko ? R.pose('hurt', 0, KID) : { ...R.pose(p.anim === 'attack' ? 'attack' : p.anim === 'special' || p.anim === 'own' ? 'attack' : 'idle', p.k, KID), fn: [7, 0, 0], ff: [6, 0, 0], y: p.anim === 'walk' ? (p.c || 0) * 4 : 0, lean: .06 + (p.pitch || 0) * .6, tilt: 0 }); c.restore(); at(c, -11, -46, 0, g => wing(g, f, true)); },
      glow(c, p) { if (t > 1) halo(c, -8, -56, 60, '#ffe28a', .12 + (p.fx || 0) * .3); }
    }), base = b.pose;
    b.pose = (a, k) => { const p = base(a === 'own' ? 'special' : a === 'fidget' ? 'idle' : a, k); p.anim = a; p.flap = a === 'walk' ? sin(k * TAU * 2) : a === 'idle' ? -.75 + sin(k * TAU) * .08 : a === 'fidget' ? -.7 + Math.max(0, sin(k * TAU * 1.5)) * 1.5 : a === 'attack' ? sin(k * Math.PI) * 1.6 - .6 : a === 'special' || a === 'own' ? -.6 + p.fx * 1.6 + sin(k * TAU * 5) * .25 * p.fx : .6; if (a === 'fidget') p.tilt = sin(k * TAU) * .16; return p; }; return b;
  };

  /* Vesna Skye: white hair, winter furs, and a falcon who has seen it first */
  make.vesna = t => {
    const CO = T(t, '#2f8f9c', '#2a7fae', '#3f6fd0'), CL = T(t, '#1f6472', '#1f5a8a', '#2f4fa8'), FU = '#fff8ea', HAIR = T(t, '#eadfbf', '#eef0ea', '#f7fbff'), SK = SKIN.rosy, TR = T(t, '#dfe7ee', '#eef4f8', '#bff0ff'), BOW = T(t, '#5f4a72', '#e9dfc6', '#a8e8ff'), ice = '#a8f0ff', LE = '#5a4632';
    const falcon = (c, p, s) => { c.save(); c.scale(s, s); const F = T(t, '#6f86a8', '#5a78a8', '#e6f2fb'), F2 = dark(F, .2), b = p.anim === 'walk' ? Math.abs(p.sway) * 2 : 0; c.translate(0, -b); piece(c, 'M-8 -8 L-18 15 L-9 12 L-5 18 L3 -2 Z', F2, { ow: 3.4, dx: 2, dy: 2 }); piece(c, 'M-10 -20 C-15 -6 -8 7 4 7 C13 5 15 -9 9 -20 Z', '#fff4dc', { dx: 3, dy: 3, in: g => line(g, 'M2 -9 l3 3 l3 -3 M0 -2 l3 3 l3 -3', '#a08a6a', 1.8) }); piece(c, 'M-9 -20 C-18 -9 -17 6 -8 15 C-3 7 -1 -7 -2 -17 Z', F, { ow: 3.4, dx: 2, dy: 2, in: g => line(g, 'M-12 -6 C-9 -2 -6 -1 -3 -2 M-12 2 C-9 5 -7 6 -5 5', F2, 1.6) }); piece(c, 'M-10 -23 C-10 -35 11 -37 13 -24 C13 -16 5 -14 0 -14 C-6 -14 -10 -17 -10 -23 Z', F, { dx: 3, dy: 3 }); piece(c, 'M10 -27 C20 -27 20 -18 15 -14 C15 -19 12 -20 8 -20 Z', '#ffb53a', { ow: 3, dx: 1, dy: 1.4 }); if (p.blink) line(c, 'M1 -24 l5 0', INK, 2); else { disc(c, 4, -25, 3.4, 3.4, '#ffe45a', { ow: 2, s: 0, l: 0 }); dot(c, 4.8, -25, 1.8, INK); } line(c, 'M-1 -29.6 L9 -27.6', INK, 2.4); if (t) { piece(c, 'M-8 -28 C-6 -36 8 -37 11 -29 C5 -32 -2 -32 -8 -28 Z', TR, { ow: 2.6, dx: 1.4, dy: 1.4 }); } c.restore(); };
    return person({
      ...BODY, box: { x: -108, y: -162, w: 226, h: 186 }, kind: 'bow', special: 'rally', own: 'bow', rest: { an: [.3, .95, 1.6], af: [.62, .62, 2.15] }, skin: SK, sleeve: CO, fore: T(t, LE, TR, TR), glove: LE, pants: '#8a94a4', shin: T(t, LE, TR, TR), boot: LE, foot: (g, b, far) => { boots(LE)(g, b, far); for (const x of [-5, 0, 5]) disc(g, x, -11, 4.4, 4, far ? dark(FU, .1) : FU, { ow: 2.8, dx: 1.2, dy: 1.4, w: 1.2 }); },
      back: (c, p) => { cape(c, p, CL, { hem: 'feather', len: T(t, 48, 52, 55), w1: T(t, 15, 18, 21), lining: T(t, null, '#a9d6ea', ice), trim: T(t, null, TR, TR) }); neck(c, SK); },
      torso: (c, p) => {
        const w = p.sway * 2; piece(c, `M-10 -36 L11 -36 C14 -28 17 -22 ${19 + w} -14 C${8 + w} -9 ${-6 + w} -9 ${-17 + w} -14 C-15 -22 -13 -28 -10 -36 Z`, CO, { dx: 5, dy: 2.6, in: g => line(g, `M1 -34 L${2 + w} -8`, dark(CO, .36), 2.2) }); for (let i = 0; i < 6; i++) disc(c, -14 + i * 6.2 + w, -12.6 + (i === 0 || i === 5 ? -1 : .6), 4.4, 4, FU, { ow: 2.8, dx: 1.4, dy: 1.6, w: 1.2 });
        piece(c, 'M-11 -60 C-15 -50 -12.6 -41 -10 -33 L11 -33 C14 -41 15 -50 11 -60 C6 -64 -6 -64 -11 -60 Z', T(t, CO, TR, TR), { dx: 5, dy: 4, w: 2.4, in: g => { line(g, 'M-13 -45 C-5 -40 7 -40 14 -45', dark(T(t, CO, TR, TR), .3), 2); if (!t) line(g, 'M-3 -46 L5 -40 M5 -46 L-3 -40', FU, 1.8); } }); if (t) star(c, 1.4, -49, T(t, 0, .8, 1.05), CL); buckle(c, -36, 11, LE, { metal: TR, gem: T(t, null, '#4aa3e0', ice) });
        for (const [x, y, r] of [[-14, -58, 7], [-8, -54, 7], [-1, -52.6, 7], [6, -53.6, 7], [12.6, -57, 6.4]]) disc(c, x, y, r, r * .92, FU, { ow: 3.2, dx: 1.8, dy: 2.2, w: 1.6 });
      },
      cap: (c, p) => { if (t) plate(c, T(t, 0, .8, 1.02), TR, { gem: T(t, 0, '#4aa3e0', ice), wing: t > 1 ? '#f2fbff' : null }); falconAt(c, p); },
      off: (c, p) => {
        const s = T(t, 1.24, 1.36, 1.5), q = 7 + p.draw * 19, ex = 27 * s, d = `M${-ex} 10 C${-25 * s} -2 ${-15 * s} -10 0 -4 C${15 * s} -10 ${25 * s} -2 ${ex} 10`; line(c, `M${-ex} 10 L0 ${p.aim > .5 ? q : 10} L${ex} 10`, t > 1 ? '#eafcff' : '#fff6dc', 1.8);
        if (t) for (const m of [-1, 1]) for (const [u, h, r] of [[.42, 13, .5], [.72, 11, .8]]) { const x = m * ex * u; at(c, x, -5 + u * 5, m * r, g => piece(g, `M-3 2 L-1 ${-h} L3 1 Z`, BOW, { ow: 2.8, dx: 1.2, dy: 0 })); }
        tube(c, d, BOW, T(t, 4.2, 4.8, 5.4), { ow: 3.8, l: .6 }); slab(c, -4, -8, 8, 8, LE, 2, { ow: 2.6, dx: 1, dy: 1 }); if (t) disc(c, 0, -5, 3, 3, T(t, 0, '#4aa3e0', '#fff'), { ow: 2.2, dx: 1, dy: 1, l: .8 });
        if (p.aim > .6 && p.k < .53 && p.anim !== 'walk') { const cold = p.anim === 'own' || t > 1; line(c, `M0 ${q} L0 -20`, INK, 4.4); line(c, `M0 ${q} L0 -20`, cold ? ice : '#d9e2ea', 2.2); piece(c, 'M-4.6 -18 L0 -31 L4.6 -18 L0 -21 Z', cold ? '#f4feff' : STEEL, { ow: 2.6, dx: 1.2, dy: 0 }); piece(c, `M-3.6 ${q + 1} L0 ${q - 6} L3.6 ${q + 1} L3 ${q + 6} L-3 ${q + 6} Z`, '#fff8ea', { ow: 2, s: 0, l: 0 }); }
      },
      face: (c, p) => {
        lock(c, p, -11, 2, T(t, 34, 40, 46), 9, HAIR, { a: -.35, fly: .7 }); lock(c, p, -8, 8, T(t, 28, 32, 36), 7, HAIR, { a: -.1, fly: .6, ph: .2 }); mug(c, p, { skin: SK, eye: '#2f8fd0', brow: .9, browCol: '#a99a78', mouth: 'smile', lash: 1, lips: '#d2685e', jaw: .2 }); if (t) line(c, 'M-3 6.6 l4 1.4 M10 6.6 l3.4 -.8', T(t, 0, '#4aa3e0', '#5fd6ff'), 2);
        piece(c, 'M-15 8 C-20 -6 -15 -21.6 1 -22 C13 -22 19 -13 17 -1 C15.6 -7 12 -11 8 -13 C2 -8 -5 -9 -8 -2 C-9 4 -11 10 -15 8 Z', HAIR, { dx: 4, dy: 3, in: g => line(g, 'M-13 2 C-13 -8 -7 -15 3 -17 M-9 -5 C-6 -10 0 -12 5 -13', dark(HAIR, .22), 1.8) }); braid(c, p, 14, -4, T(t, 18, 21, 24), 3.6, HAIR, { a: .16, fly: .5, tie: T(t, CO, '#4aa3e0', ice) });
        line(c, 'M-16 -8 C-8 -17 9 -18 17.4 -9', INK, 6.6); line(c, 'M-16 -8 C-8 -17 9 -18 17.4 -9', T(t, CO, TR, TR), 3.8); disc(c, 4, -15.6, 3.4, 3.4, T(t, '#dfe7ee', '#4aa3e0', ice), { ow: 2.6, dx: 1, dy: 1, l: .8 });
        if (t) for (const [x, y, m, k] of [[-10, -17, -1, 1], [12, -17, 1, .84]]) { c.save(); c.translate(x, y); c.scale(m * k * T(t, 0, .84, 1.16), k * T(t, 0, .84, 1.16)); const d = 'M0 2 C2 -8 8 -12 9 -26 M4 -9 C0 -13 -1 -17 0 -22 M7.6 -15 C12 -17 14 -20 15 -26'; line(c, d, INK, 7.4); line(c, d, T(t, 0, '#efe0c0', '#c8f4ff'), 4); c.restore(); }
      },
      glow: (c, p, n, f) => { if (t > 1) halo(c, f[4], f[5], 40, '#8fe6ff', .22 + Math.max(0, p.draw) * .4); }
    });
    function falconAt(c, p) { if (p.anim === 'special' && p.k > .3 && p.k < .95) return; c.save(); c.translate(T(t, -4, -5, -7), T(t, -14, -17, -19)); c.rotate(-.06 + p.sway * .04); falcon(c, p, T(t, .78, .86, .96)); c.restore(); }
  };

  /* Granny Thistle: the hat has opinions, the cat has more */
  make.granny = t => {
    const RB = T(t, '#6a43a0', '#5a3a9c', '#3f2f86'), HT = T(t, '#4f2f80', '#432a78', '#2c2262'), AP = '#8cc63f', LQ = T(t, '#c24ee0', '#7bd13a', '#5affc0'), HAIR = '#f3f0ea', SK = '#e9b98a', TR = T(t, '#a7e05a', GOLD, '#8dffcf'), WD = T(t, '#6b4426', '#5a3a2c', '#3a2a3c');
    const cat = (c, p) => { const F = '#2a2030', w = p.sway * 3; tube(c, `M-7 3 C-20 5 ${-24 + w} -6 ${-17 + w} -14`, F, 4.6, { ow: 3.2 }); piece(c, 'M-10 5 C-13 -8 -5 -14 3 -13 C9 -12 10 -2 9 5 Z', F, { ow: 3.4, dx: 2.4, dy: 2 }); piece(c, 'M-6 -13 L-7 -25 L0 -20 L6 -20 L12 -25 L12 -13 C12 -6 -6 -6 -6 -13 Z', F, { ow: 3.4, dx: 2.4, dy: 2 }); if (p.blink || p.ko) line(c, 'M-2 -14 l4 0 M6 -14 l4 0', '#ffe45a', 1.8); else for (const x of [0, 8]) { disc(c, x, -14, 2.8, 3, '#ffe45a', { ow: 0, s: 0, l: 0 }); line(c, `M${x + .4} -16.4 L${x + .4} -11.6`, INK, 1.6); } fill(c, 'M3 -11 L5.6 -11 L4.3 -9.4 Z', '#e8839a'); };
    return person({
      ...BODY, box: { x: -108, y: -168, w: 222, h: 192 }, kind: 'throw', special: 'castF', own: 'castF', step: 28, stride: 13, lift: 8, bounce: 4, hip: 23, sh: 47, sw: 12.4, al: [13, 12.4], aw: 10.6, lw: 10, hx: 7, hh: 62, armF: .1, rest: { an: [.3, .85, 2.62], af: [.95, .45, 3.02], lean: .12 }, skin: SK, sleeve: RB, fore: T(t, null, null, TR), pants: '#4a3a5a', boot: '#3a2a3c', foot: (g, b, far) => { const q = far ? dark('#5a3a4c', .16) : '#5a3a4c'; piece(g, 'M-6 -9 L5 -9 C6 -4 12 -3 16 -6 C18 -2 15 4.8 10 4.8 L-6.4 4.8 Z', q, { dx: 2.4, dy: 2 }); slab(g, 1, -3, 5, 5, far ? dark(TR, .2) : TR, 1.4, { ow: 2.4, dx: 1, dy: 1 }); },
      back: (c, p) => { cape(c, p, HT, { y: -50, len: T(t, 38, 42, 44), w0: 10, w1: T(t, 16, 19, 22), hem: 'rag', lining: T(t, null, '#7bd13a', LQ) }); },
      torso: (c, p) => {
        const w = p.sway * 2.2; piece(c, `M-12 -51 C-18 -38 -21 -20 ${-24 + w} -5 C${-10 + w} 2 ${12 + w} 2 ${25 + w} -5 C22 -22 18 -38 12 -51 C6 -55 -6 -55 -12 -51 Z`, RB, { dx: 6, dy: 4, w: 2.8, in: g => { line(g, `M-10 -26 L${-15 + w} -4 M14 -26 L${18 + w} -4`, dark(RB, .36), 2.2); line(g, `M${-26 + w} -8 C${-10 + w} -1 ${12 + w} -1 ${27 + w} -8`, TR, 3); } });
        piece(c, `M-8 -31 L11 -31 L${15 + w} -6 C${6 + w} -3 ${-4 + w} -3 ${-11 + w} -6 Z`, AP, { ow: 3.2, dx: 3, dy: 2, in: g => { slab(g, -3 + w * .6, -22, 10, 9, light(AP, .3), 2, { ow: 2.4, dx: 1, dy: 1 }); if (t) star(g, 2 + w * .6, -18, .5, HT); } }); slab(c, -14, -34.6, 28, 6, dark(HT, .1), 2, { ow: 3, dx: 1, dy: 1.6 }); for (const [x, col] of T(t, [[-9, '#e8839a']], [[-9, '#e8839a'], [10, '#4aa3e0']], [[-9, '#e8839a'], [-2, '#ffd24a'], [10, '#5affc0']])) { slab(c, x - 2, -31, 4, 4, '#d9f2f4', 1, { ow: 2.2, dx: 1, dy: 0 }); disc(c, x, -24.6, 4, 4.2, col, { ow: 2.6, dx: 1.2, dy: 1.2 }); }
        piece(c, 'M-15 -52 C-20 -42 -10 -36 1 -35 C12 -36 20 -42 15 -52 C9 -57 -8 -57 -15 -52 Z', T(t, '#b98cd8', '#9a6ad0', '#5a4ab8'), { ow: 3.4, dx: 3, dy: 3, in: g => line(g, 'M-14 -45 C-6 -39 8 -39 16 -45', TR, 2) });
      },
      cap: (c, p) => { c.save(); c.translate(-9, -8); c.scale(T(t, .76, .84, .92), T(t, .76, .84, .92)); cat(c, p); c.restore(); },
      off: (c, p) => {
        const gl = T(t, 0, 0, 1), d = 'M0 30 C-3 14 4 0 0 -16 C-2 -28 4 -36 13 -35 C21 -33 20 -22 12 -23'; line(c, d, INK, 9.6); line(c, d, WD, 5.8); line(c, 'M-1 20 C-2 12 2 4 1 -6', light(WD, .3), 1.6); if (!t) { piece(c, 'M1 -12 C7 -18 14 -16 17 -11 C12 -6 5 -7 1 -12 Z', AP, { ow: 2.6, dx: 1.4, dy: 1.4 }); return; }
        at(c, 15, -14 + p.sway, p.sway * .12, g => { line(g, 'M-2 -12 L0 -5', INK, 3); if (t < 2) { slab(g, -5, -5, 10, 5, GOLD, 1.6, { ow: 2.6, dx: 1, dy: 1 }); disc(g, 0, 5, 7.6, 7.6, LQ, { ow: 3, dx: 2, dy: 2, l: .7 }); dot(g, -2.4, 2.6, 1.7, '#fff'); } else { piece(g, 'M-9 0 C-9 -10 9 -10 9 0 C9 5 6 6 6 10 L-5 10 C-5 6 -9 5 -9 0 Z', '#f7f0dc', { ow: 3.2, dx: 2.4, dy: 2.4 }); for (const x of [-3, 4]) disc(g, x, 1, 2.8, 3.2, LQ, { ow: 2, s: 0, l: 0 }); line(g, 'M-1.6 9.6 L-1.6 6.6 M2 9.6 L2 6.6', INK, 1.5); } }); void gl;
      },
      item: (c, p) => { if (p.gone > .5) return; c.save(); c.scale(T(t, 1.1, 1.22, 1.36), T(t, 1.1, 1.22, 1.36)); K.flask(c, LQ, 1); if (t) for (const [x, y, r] of [[-2, -17, 2.2], [3, -21, 1.6]]) disc(c, x, y - (p.k * 6 % 5), r, r, LQ, { ow: 2, dx: .8, dy: .8, l: .7 }); c.restore(); },
      face: (c, p) => {
        lock(c, p, -11, 0, 26, 8.6, HAIR, { a: -.6, fly: .5 }); lock(c, p, -9, 5, 24, 7.4, HAIR, { a: -.25, fly: .5 }); mug(c, p, { skin: SK, eye: T(t, '#6a43a0', '#5fae3a', '#12b87a'), brow: .4, browCol: '#d9d2c6', browW: 3.2, mouth: 'none', nose: 0, jaw: 1, white: t > 1 ? '#d6ffe9' : undefined }); line(c, 'M-6 6 q2 2 1 4 M14.6 6 q1 2 0 3.6', dark(SK, .3), 1.4);
        if (p.open > .45) piece(c, oval(6.4, 11, 4.4, 4.2), '#7c1f1c', { ow: 2, s: 0, l: 0 }); else { line(c, 'M0 9.4 Q6 14.6 13 9', INK, 2); piece(c, 'M4.4 11.6 L7.4 11.8 L7 15 L4.8 14.8 Z', '#fffdf2', { ow: 1.5, s: 0, l: 0 }); }
        piece(c, 'M7 -2 C15 -1 21 4 20 10 C16 8 9 9 6.4 6.6 C4.6 4 5 0 7 -2 Z', light(SK, .06), { ow: 2.6, ink: dark(SK, .6), dx: 1.6, dy: 1.8 }); dot(c, 14, 3, 1.6, dark(SK, .3)); for (const [x, r] of [[2, 5.6], [12, 5]]) { line(c, oval(x, -1, r, r), INK, 3.4); line(c, oval(x, -1, r, r), T(t, '#c3ced8', GOLD, TR), 1.6); }
        // the hat: tall, bent, and older than she is
        const w = p.sway * 3, H1 = T(t, 1, 1.12, 1.24); c.save(); c.translate(-1, -13.5 - t * 1.4); c.rotate(-.1); c.scale(H1, H1); piece(c, `M-15 2 C-13 -14 -8 -26 ${-9 + w * .3} -38 C${-12 + w} -46 ${-20 + w} -48 ${-27 + w * 1.3} -43 C${-24 + w} -56 ${-6 + w} -58 ${2 + w * .6} -46 C8 -32 13 -14 17 1 Z`, HT, { dx: 5, dy: 3, w: 2.8, in: g => { line(g, `M-10 -22 C-3 -18 5 -18 11 -21 M${-8 + w * .3} -36 C-3 -33 2 -33 6 -35`, dark(HT, .4), 2.2); if (t) for (const [x, y, s] of [[-2, -28, .5], [6, -17, .4], [-6, -14, .36]]) star(g, x, y, s, TR); } }); line(c, 'M-14 -3 C-6 2 9 2 16 -4', INK, 9.6, 'butt'); line(c, 'M-14 -3 C-6 2 9 2 16 -4', TR, 6, 'butt'); piece(c, 'M-30 5 C-22 -2 -16 -2 -14 0 C-4 6 8 6 17 0 C22 -3 29 -1 33 5 C22 12 -20 12 -30 5 Z', HT, { ow: 4, dx: 4, dy: 2 }); slab(c, 1, -6, 9, 9, T(t, '#e8839a', GOLD, GOLD), 2.4, { ow: 3, dx: 1.6, dy: 1.6 }); if (t) disc(c, 5.4, -1.4, 2.6, 2.6, LQ, { ow: 2, dx: 1, dy: 1, l: .8 }); if (t > 1) piece(c, `M${-31 + w * 1.3} -43 l3 -6 l3 5 l6 0 l-4 5 l2 6 l-6 -3 l-5 4 l1 -6 l-6 -4 Z`, TR, { ow: 2.8, dx: 1, dy: 1 }); c.restore();
      },
      glow: (c, p, n, f) => { if (p.gone < .5) halo(c, n[4], n[5], 16 + t * 6, LQ, .22 + t * .08); if (t) halo(c, f[4] + 16, f[5] - 12, 18 + t * 6 + p.fx * 26, LQ, .3 + p.fx * .4); }
    });
  };

  /* Corvin Reed: striped trousers, coat tails, half a mask, and a tune you cannot refuse */
  make.piper = t => {
    const CO = T(t, '#a8327c', '#8a2f8f', '#4a2a86'), DK = dark(CO, .34), YE = T(t, '#f2c33c', GOLD, '#ffe27a'), ST = T(t, '#fff3d8', '#ffe9b0', '#7df0e6'), HAIR = '#241a2c', SK = SKIN.tan, FE = T(t, '#3fc4b4', '#46d3e0', '#8dffe6'), LE = '#43301f', GL = T(t, '#c98f3e', GOLD, '#fff0c0');
    const hem = p => { const w = p.sway * 3; return [w, wind(p) * 9]; };
    return person({
      ...BODY, box: { x: -108, y: -156, w: 216, h: 180 }, kind: 'pipe', special: 'pipe', own: 'pipe', swag: 1.4, bounce: 7, rest: { an: [.62, 1.35, 2.3], af: [.2, .9, 1.5] }, skin: SK, sleeve: ST, fore: CO, glove: T(t, SK, '#fff3d8', '#fff3d8'), pants: T(t, '#7a2f6a', '#5a2a72', '#2f2260'), shin: LE, boot: LE, foot: (g, b, far) => { const q = far ? dark(LE, .16) : LE; piece(g, 'M-6 -11 L5.2 -11 C6 -5 12 -3.6 17 -7 C19 -2 15 4.8 10 4.8 L-6.4 4.8 Z', q, { dx: 2.8, dy: 2, w: 1.6 }); slab(g, -7.4, -14, 14, 5, far ? dark(YE, .16) : YE, 2, { ow: 3, dx: 1.4, dy: 1.4 }); if (t) disc(g, 17, -7, 2.6, 2.6, YE, { ow: 2.4, dx: 1, dy: 1 }); },
      back: (c, p) => {
        const [w, W] = hem(p); for (const m of [0, 1]) piece(c, `M${-10 + m * 9} -40 C${-16 + m * 10 - W * .4} -26 ${-22 + m * 11 - W} -14 ${-27 + m * 12 - W * 1.5 + w} ${-4 - W * .7} L${-17 + m * 13 - W * 1.4 + w} ${-7 - W * .5} C${-10 + m * 10 - W * .6} -18 ${-3 + m * 9} -28 ${0 + m * 8} -40 Z`, m ? CO : DK, { dx: 3, dy: 2, in: g => { if (t) line(g, `M${-27 + m * 12 - W * 1.5 + w} ${-7 - W * .7} L${-15 + m * 13 - W * 1.4 + w} ${-10 - W * .5}`, YE, 3); } }); cape(c, p, T(t, '#e8b23a', '#d8412c', '#2fb0a8'), { len: T(t, 24, 30, 36), w0: 9, w1: T(t, 13, 16, 18), back: 10, fly: 16, amp: 5, lift: 8, trim: t ? YE : null }); neck(c, SK);
      },
      torso: (c, p) => {
        piece(c, 'M-10.6 -60 C-14 -50 -11.6 -40 -9.4 -30 L10.6 -30 C13 -40 14 -50 10.6 -60 C6 -64 -5 -64 -10.6 -60 Z', ST, { dx: 5, dy: 3 }); for (const [d, x] of [['M-11.4 -61 C-16 -49 -14 -38 -13.6 -27 L-1.4 -30 L-3 -45 L-6 -62 Z', 0], ['M10.6 -61 C15 -49 14 -38 14.6 -27 L4.6 -30 L5.4 -45 L7.4 -62 Z', 1]]) piece(c, d, CO, { ow: 3.4, dx: 3, dy: 3, in: g => { if (t) line(g, x ? 'M7 -62 L6.4 -45 L5.6 -28' : 'M-5.4 -62 L-2.6 -45 L-1.2 -28', YE, 2.8); } });
        for (const y of [-41, -35]) for (const x of [-4.4, 7]) disc(c, x, y, 1.7, 1.7, YE, { ow: 2, dx: .6, dy: .6, w: .8 }); buckle(c, -33.4, 11.6, LE, { gem: t > 1 ? FE : null }); // ruffles at the throat
        for (const [x, y, r] of [[-3, -57, 5.6], [5, -57, 5.6], [1, -51.6, 5.4], [1.4, -46.6, 4]]) disc(c, x, y + p.sway * .5, r, r * .74, '#fffaf0', { ow: 2.8, dx: 1.4, dy: 1.6, w: 1.2 }); if (t) disc(c, 1, -56, 3, 3, T(t, 0, '#d8412c', FE), { ow: 2.4, dx: 1, dy: 1, l: .8 });
      },
      cap: c => { if (t) { plate(c, T(t, 0, .74, .86), CO, { trim: YE, gem: t > 1 ? FE : null }); for (const x of [-9, -4.6, 0, 4.6, 9]) line(c, `M${x * .8} 6 l0 6`, YE, 2.2); } else piece(c, 'M-10 9 C-14 -5 -6 -9.6 1 -9.6 C9 -9.6 13 -3 11 9 C5 12 -5 12 -10 9 Z', ST, { ow: 3.4, dx: 3, dy: 3, in: g => line(g, 'M-6 -9 L-7 11 M1 -10 L1 12 M8 -9 L8 11', CO, 2.6) }); },
      item: (c, p) => { const s = T(t, 1.14, 1.26, 1.4); c.save(); c.scale(s, s); rod(c, 0, 10, 0, -32, GL, 5); for (const y of [2, -5, -12, -19]) { line(c, `M-2.6 ${y + 3.4} L2.6 ${y + 3.4}`, dark(GL, .34), 1.2); dot(c, -.4, y, 1.5, INK); } slab(c, -4.4, -36, 8.8, 6, T(t, '#8a5a34', '#d8412c', FE), 2, { ow: 3, dx: 1.4, dy: 1.4 }); slab(c, -4, 8, 8, 5, T(t, '#8a5a34', '#d8412c', FE), 2, { ow: 3, dx: 1.4, dy: 1.4 }); const q = chain(p, 2, 12, 14 + t * 5, { a: .2, curl: -.6, n: 5, amp: 1.6 }); line(c, flow(new Path2D(), q), INK, 4.6); line(c, flow(new Path2D(), q), FE, 2.4); c.restore(); },
      face: (c, p) => {
        lock(c, p, -10, 2, 22, 7.4, HAIR, { a: -.5, fly: .6 }); mug(c, p, { skin: SK, eye: T(t, '#3fa0a0', '#3fa0a0', '#1fd0b8'), brow: -.4, browCol: HAIR, mouth: 'smirk', jaw: .3 });
        // half a mask, a thin moustache, a pointed beard
        piece(c, 'M4.6 -8 C10 -9.6 15.6 -8.6 17.4 -5 C17 .4 13.4 4.6 9.6 3 C7 1.6 5 1 4.4 -1.4 Z', T(t, '#fff3d8', '#2c2036', '#fff6e0'), { ow: 2.4, dx: 1.4, dy: 1.4 }); if (!p.blink && !p.ko) { piece(c, oval(11.2, -2.6, 2.6, 2.3), t === 1 ? '#fffdf2' : '#3a2a4a', { ow: 1.4, s: 0, l: 0 }); dot(c, 12, -2.6, 1.3, t === 1 ? INK : FE); } line(c, 'M14 -6 q4 -3 4 -7', T(t, YE, YE, FE), 1.8);
        line(c, 'M7.6 8 C4 7 2 9.4 -.6 7.6 M7.6 8 C10 7 12.6 9.2 15.4 6.6', HAIR, 2); piece(c, 'M4.6 13 C7 12.4 9.4 12.6 10.6 13.4 L7.6 20 Z', HAIR, { ow: 1.8, s: 0, l: 0 }); piece(c, 'M-15 4 C-18 -4 -15 -12 -9 -14 L-7 -5 C-8 0 -10 3 -10 8 C-13 8 -14.4 6.6 -15 4 Z', HAIR, { ow: 3, dx: 2, dy: 2 });
        // the hat first, then the plume over it
        piece(c, 'M-24 -8 C-26 -25 -8 -32 6 -30 C20 -28 28 -18 27 -10 C17 -17 -10 -17 -24 -8 Z', CO, { dx: 5, dy: 4, w: 2.6, in: g => line(g, 'M-16 -20 C-6 -26 8 -26 18 -20', dark(CO, .34), 2) }); line(c, 'M-23 -9.6 C-9 -18 16 -18 26 -11.6', INK, 6.6); line(c, 'M-23 -9.6 C-9 -18 16 -18 26 -11.6', YE, 3.8);
        for (const [a, L, col] of T(t, [[-1.75, 34, FE]], [[-1.95, 36, '#d8412c'], [-1.62, 40, FE]], [[-2.15, 36, '#ff7ac0'], [-1.86, 44, FE], [-1.5, 38, YE]])) { const q = chain(p, -7, -21, L, { a: a, curl: .55, n: 7, fly: .16, amp: 1 }), l = [], r = []; q.forEach(([x, y, b], i) => { const v = i / 7, k = sin(Math.min(1, v * 1.25 + .1) * Math.PI) * 8.6 + 1.4; l.push([x - cos(b) * k, y + sin(b) * k]); r.push([x + cos(b) * k, y - sin(b) * k]); }); const d = flow(new Path2D(), l); flow(d, r.reverse(), false); d.closePath(); piece(c, d, col, { ow: 3.2, dx: 2.4, dy: 1.6 }); line(c, flow(new Path2D(), q), dark(col, .4), 1.6); } disc(c, -7, -19, 4, 4, YE, { ow: 2.8, dx: 1.4, dy: 1.4 });
      },
      glow: (c, p, n) => { const x = n[4] + sin(n[6]) * 30, y = n[5] + cos(n[6]) * 30; if (t > 1 || p.fx > .3) halo(c, x, y, 24 + p.fx * 22, FE, .18 + p.fx * .4); }
    });
  };

  /* Bruna: she left the circus and kept the hat. Then somebody gave her armour */
  make.bruna = t => {
    const FU = T(t, '#96592f', '#8a4e2a', '#7a4226'), LF = light(FU, .36), AR = T(t, '#8a5a34', '#98a5b2', '#f0c23c'), TR = T(t, '#d8412c', GOLD, '#fff3b0'), CR = '#fff6e0', RD = T(t, '#d8412c', '#c42f3a', '#7a2fa8'), GL = '#ffb52a';
    const tuft = (c, pts, k = 1) => { for (const [x, y, r] of pts) at(c, x, y, r, g => piece(g, 'M-5 0 L-3 8 L-1 3 L2 9 L3 2 L6 5 L5 -2 Z', FU, { ow: 2.6, dx: 1, dy: 1 }), k); };
    const claws = (c, p) => { for (const x of [-7, 0, 7]) piece(c, `M${x - 3.2} -7 C${x - 3} -13 ${x - 1} -18 ${x + 2} ${-20 - t * 2} C${x + 3} -14 ${x + 3.4} -10 ${x + 3.2} -7 Z`, T(t, CR, '#e9f0f5', '#ffe27a'), { ow: 3, dx: 1.4, dy: 0, w: 1.2 }); void p; };
    return person({
      ...BODY, unit: .56, box: { x: -112, y: -168, w: 230, h: 192 }, kind: 'twin', special: 'roar', own: 'stomp', sweep: 26, smear: T(t, '#fff0d0', '#ffe9b0', '#ffc23a'), step: 38, stride: 17, lift: 10, bounce: 5.4, hip: 23, sh: 64, sw: 23.4, al: [18.4, 16.6], aw: 17.4, lw: 17, gap: 12.4, hx: 10, hh: 84, hand: 9.4, hw: 10, rest: { an: [.45, .65, 1.85], af: [.4, .62, 1.55], lean: .1 }, skin: FU, pants: T(t, '#d8412c', FU, FU), boot: dark(FU, .1), fore: T(t, null, AR, AR),
      foot: (g, b, far) => { piece(g, 'M-10 -8 C-2 -12.6 10 -10 13.6 -2 L14.4 5 L-10 5 C-12 1 -12 -4 -10 -8 Z', far ? dark(FU, .24) : dark(FU, .1), { dx: 3, dy: 2.2 }); for (const x of [4, 8.6, 13]) piece(g, `M${x - 2} 2 L${x + 3.4} 5.4 L${x - 2.4} 5.4 Z`, far ? dark(CR, .16) : CR, { ow: 2, s: 0, l: 0 }); },
      back: (c, p) => { piece(c, `M-24 -26 C-32 -28 ${-35 + p.sway} -20 -28 -17 C-24 -16 -21 -20 -20 -24 Z`, FU, { ow: 3.4, dx: 2, dy: 2 }); if (t) cape(c, p, RD, { x: -10, y: -68, w0: 14, w1: T(t, 0, 20, 25), len: T(t, 0, 48, 54), back: 14, trim: TR, hem: 'rag' }); },
      torso: (c, p) => {
        piece(c, 'M-24 -74 C-37 -54 -35 -24 -22 -11 L25 -11 C37 -26 39 -56 24 -74 C12 -80 -12 -80 -24 -74 Z', FU, { dx: 8, dy: 6, w: 3 }); piece(c, 'M-6 -50 C-16 -38 -14 -22 -4 -14 L20 -14 C27 -26 25 -42 16 -52 Z', LF, { ow: 0, s: .14, l: 0 }); tuft(c, [[2, -44, .1], [9, -36, -.1], [0, -30, .1]], .8);
        if (!t) { piece(c, 'M-26 -66 C-14 -56 14 -56 27 -66 L25 -53 C12 -46 -10 -46 -26 -54 Z', RD, { ow: 3.4, dx: 3, dy: 3, in: g => { for (const [x, y] of [[-16, -57], [-5, -52.4], [7, -52], [18, -56]]) star(g, x, y, .5, '#ffd84a'); } }); disc(c, 3, -50, 6.6, 6.6, GOLD, { ow: 3, dx: 2, dy: 2 }); line(c, 'M0 -49 l6 0', dark(GOLD, .4), 1.6); }
        else { piece(c, 'M-25 -73 C-31 -58 -28 -46 -18 -41 C-4 -36 12 -36 23 -41 C32 -48 33 -61 25 -73 Z', AR, { dx: 6, dy: 5, in: g => { line(g, 'M2 -72 L3 -38', dark(AR, .34), 2.2); line(g, 'M-30 -52 C-12 -44 16 -44 33 -52', dark(AR, .3), 2); } }); for (const [x, y] of [[-21, -66], [24, -66], [-14, -45], [19, -45]]) disc(c, x, y, 2.4, 2.4, TR, { ow: 2, dx: .8, dy: .8 }); at(c, 3, -57, 0, g => { disc(g, 0, 0, T(t, 0, 9, 11), T(t, 0, 9, 11), T(t, 0, RD, '#4a2a86'), { ow: 3.4, dx: 2, dy: 2 }); const q = t > 1 ? GL : TR; disc(g, 0, 2.4, 4, 3.4, q, { ow: 0, s: 0, l: 0 }); for (const x of [-4.4, 0, 4.4]) disc(g, x, -3 - (x ? 0 : 1.6), 1.7, 2, q, { ow: 0, s: 0, l: 0 }); }); }
        slab(c, -26, -25, 53, 8, '#5a3318', 2.6, { ow: 3.4, dx: 1.4, dy: 2.2 }); slab(c, -5, -27, 14, 12, T(t, '#c3ced8', TR, TR), 3, { ow: 3.2, dx: 2.4, dy: 2.4 }); if (t > 1) disc(c, 2, -21, 3.2, 3.2, GL, { ow: 2.2, dx: 1, dy: 1, l: .8 });
      },
      capF: c => { if (t) plate(c, T(t, 0, 1.4, 1.58), dark(AR, .12), { trim: TR }); },
      cap: (c, p) => { if (t) { for (const [x, r] of T(t, 0, [[-7, -.55], [4, .1]], [[-10, -.75], [-1, -.2], [8, .35]])) at(c, x, -14, r, g => piece(g, `M-4.6 4 L0 ${-17 - t * 3} L4.6 4 Z`, T(t, 0, '#e9f0f5', '#fff3b0'), { ow: 3.4, dx: 2, dy: 0 })); plate(c, T(t, 0, 1.62, 1.84), AR, { trim: TR, lames: 1 }); if (t > 1) disc(c, -1, -4, 5.4, 5.4, GL, { ow: 3, dx: 2, dy: 2, l: .8 }); } else tuft(c, [[-8, 6, .5], [2, 9, .1], [10, 6, -.4]], 1.05); void p; },
      item: claws, off: claws,
      face: (c, p) => {
        const m = p.open; for (const [x, y] of [[-14, -19], [17, -20]]) { disc(c, x, y, 8, 8, FU, { ow: 3.8, dx: 2, dy: 2 }); disc(c, x + .6, y + 1, 4.2, 4.2, '#e0a07c', { ow: 0, s: 0, l: 0 }); }
        piece(c, 'M-23 -2 C-24 -17 -12 -23 2 -23 C16 -23 26 -15 26 -2 C26 11 15 19 3 19 C-2 19 -6 18 -9 21 L-10 15 L-16 18 L-16 11 L-22 12 C-23 8 -23 3 -23 -2 Z', FU, { dx: 5.6, dy: 5.4, w: 2.8 }); if (t) line(c, 'M-4 -17 L-9 -3 M-1 -16 L-5 -5', light(FU, .5), 2.2);
        piece(c, `M6 ${11 + m * 4} C10 ${17 + m * 10} 23 ${17 + m * 10} 29 ${10 + m * 7} L27 4 L8 4 Z`, '#7c1f1c', { ow: 3, s: 0, l: 0 }); if (m > .3) { fill(c, oval(18, 13 + m * 7, 6, 3.6), '#e2685a'); for (const x of [12, 25]) piece(c, `M${x - 2.4} ${14 + m * 8} L${x} ${8 + m * 7} L${x + 2.4} ${14 + m * 8} Z`, '#fffbe6', { ow: 2, s: 0, l: 0 }); }
        piece(c, 'M3 2 C4 -8 17 -9 26 -7 C35 -5 37 4 33 10 C26 14 10 13 5 10 C3 8 3 5 3 2 Z', LF, { ow: 3.6, dx: 3.4, dy: 3.4 }); piece(c, 'M24 -8 C28 -10 36 -9 36 -4 C36 1 31 3 28 1 C25 -1 23 -5 24 -8 Z', '#2c1a14', { ow: 2.2, s: 0, l: .6, w: 1.2 }); line(c, 'M29 2 L28 8 M12 10 Q20 13 28 8', dark(FU, .4), 1.8); if (m > .3) for (const x of [13, 27]) piece(c, `M${x - 2.8} 10 L${x} 18 L${x + 2.8} 10 Z`, '#fffbe6', { ow: 2.2, s: 0, l: 0 });
        for (const [x, s] of [[-1, 1], [13, .9]]) { if (p.ko) line(c, `M${x - 3} -11 l6 6 M${x + 3} -11 l-6 6`, INK, 2.4); else if (p.blink) line(c, `M${x - 4} -7 Q${x} -4 ${x + 4} -7`, INK, 2.4); else { disc(c, x, -8, 4.4 * s, 4.8 * s, t > 1 ? '#ffe07a' : '#fffdf2', { ow: 2.6, s: 0, l: 0 }); disc(c, x + 1.2, -7.6, 2.4 * s, 3 * s, '#2b1607', { ow: 0, s: 0, l: 0 }); dot(c, x + .4, -9.4, 1.1, '#fff'); } } line(c, 'M-7 -16 L4 -12.6 M9 -12.4 L19 -16', dark(FU, .5), 4);
        // a tiny hat, a helmet, a war crown
        if (!t) { c.save(); c.translate(1, -20); c.rotate(-.16 + p.sway * .03); piece(c, 'M-9 0 L-10 -17 C-4 -20 7 -20 12 -17 L10 0 Z', RD, { ow: 3.6, dx: 3, dy: 2 }); line(c, 'M-9.4 -4 L10.4 -4', INK, 7, 'butt'); line(c, 'M-9.4 -4 L10.4 -4', '#ffd84a', 4.4, 'butt'); piece(c, 'M-17 2 C-9 -3 10 -3 19 2 C12 6 -10 6 -17 2 Z', RD, { ow: 3.4, dx: 2, dy: 1.4 }); star(c, 1, -11, .6, '#ffd84a'); line(c, 'M-12 4 C-14 16 -6 26 4 28', '#ffd84a', 1.8); c.restore(); }
        else { piece(c, 'M-21 -9 C-22 -26 -10 -31 3 -31 C16 -31 26 -24 25 -10 L19 -14 C10 -19 -4 -19 -12 -14 L-16 0 L-21 0 Z', AR, { ow: 3.8, dx: 5, dy: 4, in: g => line(g, 'M2 -32 L3 -16', dark(AR, .3), 2) }); line(c, 'M-19 -8 C-8 -20 14 -21 24 -11', INK, 6.6); line(c, 'M-19 -8 C-8 -20 14 -21 24 -11', TR, 3.8); if (t < 2) piece(c, 'M-3 -30 L3 -47 L10 -30 Z', TR, { ow: 3.4, dx: 3, dy: 1 }); else { for (const [x, h, r] of [[-12, 13, -.5], [-5, 17, -.2], [3, 21, 0], [11, 17, .2], [18, 13, .5]]) at(c, x, -28 + Math.abs(x - 3) * .24, r, g => piece(g, `M-4.6 3 L0 ${-h} L4.6 3 Z`, GOLD, { ow: 3.2, dx: 2, dy: 0 })); disc(c, 3.6, -22, 4.6, 4.6, '#b04ae0', { ow: 2.8, dx: 1.4, dy: 1.4, l: .8 }); } }
      },
      glow: (c, p, n, f) => { if (t > 1) { halo(c, n[4], n[5], 26 + p.fx * 16, GL, .26 + p.fx * .4); halo(c, f[4], f[5], 26 + p.fx * 16, GL, .22 + p.fx * .4); } }
    });
  };

  /* Tock: a clock that got up and left the tower. He has been adding parts ever since */
  make.tock = t => {
    const BR = T(t, '#d9a040', '#d69a4a', '#f3ead4'), TE = T(t, '#3f8f94', '#2f7fae', '#2f5fc0'), GD = T(t, '#b9803a', GOLD, GOLD), DK = '#4a4458', EY = T(t, '#8fe6ff', '#8fe6ff', '#6ff0ff'), RD = '#d8412c';
    const gear = (c, x, y, r, a, col, n = 8) => at(c, x, y, a, g => { let d = ''; for (let i = 0; i < n * 2; i++) { const q0 = i / (n * 2) * TAU - .12, q1 = (i + 1) / (n * 2) * TAU - .12, R1 = i % 2 ? r : r * 1.3; d += `${i ? 'L' : 'M'}${cos(q0) * R1} ${sin(q0) * R1} L${cos(q1) * R1} ${sin(q1) * R1} `; } piece(g, d + 'Z', col, { ow: 3.4, dx: 2, dy: 2 }); disc(g, 0, 0, r * .5, r * .5, dark(col, .3), { ow: 2.8, s: 0, l: 0 }); for (let i = 0; i < 4; i++) line(g, `M0 0 L${cos(i * TAU / 4) * r * .8} ${sin(i * TAU / 4) * r * .8}`, dark(col, .3), 2.2); disc(g, 0, 0, r * .22, r * .22, col, { ow: 2, dx: .6, dy: .6 }); });
    const turn = p => (p.k || 0) * (p.anim === 'idle' || p.anim === 'walk' ? TAU / 8 * 2 : TAU);
    return person({
      ...BODY, box: { x: -110, y: -172, w: 232, h: 196 }, kind: 'swing', special: 'rally', own: 'whirl', sweep: 50, smear: T(t, '#dff6ff', '#bff0ff', '#8ff4ff'), step: 30, stride: 14, lift: 9, bounce: 3.4, swag: .8, hip: 26, sh: 58, sw: 19.4, al: [15.4, 14.4], aw: 11, lw: 11.6, gap: 9.6, hx: 4, hh: 82, hand: 7.4, hw: 7.4, armN: .1, rest: { an: [.4, .85, 2.35], af: [.4, .8, 1.7] }, skin: BR, sleeve: dark(BR, .16), fore: TE, glove: BR, pants: DK, shin: BR, knee: GD, boot: BR, foot: sabaton(BR, GD),
      back: (c, p) => {
        const a = turn(p); if (t) { gear(c, -25, -64, T(t, 0, 13, 15), a, GD); gear(c, -34, -42, T(t, 0, 9, 11), -a * 1.4, TE); } if (t > 1) { gear(c, 26, -70, 9, -a, GD); for (const [x, h] of [[-15, 22], [-7, 17]]) { rod(c, x, -72, x - 2, -72 - h, '#8a94a4', 6, { ow: 3.4 }); slab(c, x - 7, -76 - h, 10, 5, GD, 1.6, { ow: 2.8, dx: 1, dy: 1 }); } }
        at(c, -27, -46, 0, g => { rod(g, 0, 0, 12, 0, '#8d96a1', 5); const s = cos((p.k || 0) * TAU); g.scale(1, Math.abs(s) * .8 + .2); for (const y of [-10, 10]) { disc(g, -7, y, 9, 9, GOLD, { ow: 4, dx: 2.4, dy: 2.4 }); disc(g, -7, y, 3.6, 3.6, '#7a4b1c', { ow: 0, s: 0, l: 0 }); } });
        if (t) cape(c, p, TE, { x: 2, y: -66, len: 50, w0: 12, w1: T(t, 0, 16, 19), back: 12, trim: GD });
      },
      torso: (c, p) => {
        slab(c, -16, -25, 34, 13, DK, 4, { in: g => line(g, 'M-8 -28 L-8 -10 M1 -28 L1 -10 M10 -28 L10 -10', dark(DK, .4), 2) }); piece(c, 'M-21 -68 C-27 -52 -26 -32 -19 -21 L21 -21 C28 -32 29 -52 22 -68 C11 -74 -10 -74 -21 -68 Z', BR, { dx: 7, dy: 5, w: 3, in: g => { if (t > 1) line(g, 'M-24 -28 C-10 -20 12 -20 27 -28 M-26 -62 C-12 -70 14 -70 28 -62', GOLD, 3.4); } }); for (const [x, y] of [[-17, -62], [18.6, -62], [-16, -27], [18.6, -27]]) disc(c, x, y, 2.6, 2.6, GD, { ow: 2, dx: .8, dy: .8 });
        const X = 1.6, Y = -45, R0 = 17.6; disc(c, X, Y, R0, R0, GD, { ow: 4.2, dx: 3, dy: 3, w: 2.4 }); disc(c, X, Y, R0 - 4.4, R0 - 4.4, t > 1 ? '#13365a' : '#fffaf0', { ow: 2.8, s: .1, l: 0 }); const ink = t > 1 ? EY : INK; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r0 = R0 - (i % 3 ? 7.6 : 9.4); line(c, `M${X + cos(a) * r0} ${Y + sin(a) * r0} L${X + cos(a) * (R0 - 6)} ${Y + sin(a) * (R0 - 6)}`, ink, i % 3 ? 1.2 : 2.4); }
        const a = (p.k || 0) * TAU, h = 1.1 + a / 12; line(c, `M${X} ${Y} L${X + sin(a) * 10.4} ${Y - cos(a) * 10.4}`, ink, 2.2); line(c, `M${X} ${Y} L${X + sin(h) * 6.8} ${Y - cos(h) * 6.8}`, RD, 3); disc(c, X, Y, 2.4, 2.4, GD, { ow: 1.8, dx: .6, dy: .6 }); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.beginPath(); c.arc(X, Y, R0 - 7, 3.6, 4.6); c.stroke();
      },
      capF: c => plate(c, T(t, 1, 1.14, 1.3), dark(TE, .12), { trim: GD }),
      cap: c => { plate(c, T(t, 1.24, 1.42, 1.6), TE, { trim: GD, lames: 1 }); disc(c, -1, -5, 4.6, 4.6, GD, { ow: 2.8, dx: 1.4, dy: 1.4 }); line(c, 'M-3 -5 l4 0 M-1 -7 l0 4', dark(GD, .4), 1.4); },
      item: c => { // the minute hand
        const s = T(t, 1, 1.12, 1.24); c.save(); c.scale(s, s); rod(c, 0, 20, 0, -14, '#59616e', 5); disc(c, 0, 23, 4.6, 4.6, GD, { ow: 3.2, dx: 1.4, dy: 1.4 }); if (t) for (const m of [-1, 1]) { c.save(); c.scale(m, 1); piece(c, 'M4 -40 C14 -38 20 -46 19 -58 C14 -52 9 -50 4 -50 Z', GD, { ow: 3.2, dx: 1.6, dy: 1.6 }); c.restore(); } piece(c, 'M-4.4 -12 L-6 -42 L-14.6 -42 L0 -72 L14.6 -42 L6 -42 L4.4 -12 Z', T(t, '#55648a', '#3f5a9c', '#e9f6ff'), { dx: 6, dy: 0, w: 2.6 }); line(c, 'M0 -18 L0 -58', T(t, '#9fb4dc', '#8fe6ff', EY), 2.8); disc(c, 0, -13, 8, 8, GD, { ow: 3.6, dx: 2.4, dy: 2.4 }); disc(c, 0, -13, 3.2, 3.2, t ? EY : dark(GD, .3), { ow: 2, s: 0, l: t ? .7 : 0 }); c.restore();
      },
      face: (c, p) => {
        const bell = c => { rod(c, 1.6, -22, 1.6, -30, DK, 5, { ow: 3.4 }); const q = p.anim === 'special' || p.anim === 'own' ? sin(p.k * TAU * 7) * 3 : 0; piece(c, `M${-12 + q} -29 C${-11 + q} -43 ${14 + q} -43 ${15 + q} -29 Z`, T(t, RD, GD, GOLD), { ow: 3.6, dx: 3, dy: 3 }); disc(c, 1.6 + q, -42, 3, 3, T(t, GD, RD, EY), { ow: 2.6, dx: 1, dy: 1 }); }; bell(c);
        piece(c, 'M-19 5 C-22 -16 -11 -25 2 -25 C15 -25 24 -16 23 5 L20 17 C11 21.4 -8 21.4 -17 17 Z', BR, { dx: 5, dy: 4, w: 2.8, in: g => { if (t > 1) line(g, 'M2 -26 L2 -12', GOLD, 4); } }); if (t) { for (const [x, m] of [[-18, -1], [22, 1]]) at(c, x, -10, m * .5, g => { for (const i of [0, 1]) piece(g, `M-3 ${2 - i * 4} C${m * 6} ${-6 - i * 5} ${m * 10} ${-15 - i * 6} ${m * 7} ${-25 - i * 4} C${m * 2} ${-18 - i * 4} -3 ${-10 - i * 4} 3 ${2 - i * 4} Z`, T(t, 0, '#dfe7ee', '#fff6dc'), { ow: 3, dx: 1.4, dy: 1.4 }); }); }
        piece(c, 'M-8 -10 L22 -10 C23 -5 22 0 20.6 3.6 L-6 3.6 C-8.6 -1 -9 -6 -8 -10 Z', '#17121c', { ow: 3, s: 0, l: 0 }); if (p.ko) line(c, 'M-1 -6 l5 5 m0 -5 l-5 5 M11 -6 l5 5 m0 -5 l-5 5', EY, 2.4); else { const h = p.blink ? 1 : p.open > .5 ? 4.8 : 3.9; for (const x of [2, 13.6]) { disc(c, x, -3.2, 3.9, h, EY, { ow: 0, s: 0, l: 0 }); dot(c, x + 1, -4, 1.4, '#fff'); } }
        line(c, 'M-9 -11.6 L22.6 -11.6', INK, 5, 'butt'); line(c, 'M-9 -11.6 L22.6 -11.6', GD, 2.6, 'butt'); piece(c, 'M8 8 C2 3 -7 6 -12 12.6 C-6 17 3 16 9 12 C15 16 22 15 26 9.6 C21 4 13 4 8 8 Z', '#fff3d8', { ow: 3, dx: 2, dy: 2 }); disc(c, -17, -1, 5, 6.2, TE, { ow: 3.2, dx: 1.8, dy: 1.8 });
      },
      glow: (c, p, n) => { halo(c, 9, -86, 15, EY, .3); if (p.anim === 'special' && p.fx > .1) halo(c, 2, -45, 70 * p.fx + 10, EY, .7 * p.fx); if (t > 1) { halo(c, 2, -45, 26, EY, .3); halo(c, n[4] + sin(n[6]) * 50, n[5] + cos(n[6]) * 50, 26, EY, .3 + .3 * p.fx); } }
    });
  };

  /* Sable Nightfall: two short blades, one long scarf, and no footsteps */
  make.sable = t => {
    const CO = T(t, '#3d3a52', '#2c2a4a', '#231c3e'), CL = T(t, '#57506e', '#3b3568', '#3a2370'), SC = T(t, '#d13b3b', '#b22f6a', '#a13bf0'), TR = T(t, '#a9b3bd', '#c9a6ff', '#ff9ae8'), SK = SKIN.tan, EY = T(t, '#b06bff', '#b06bff', '#ff7af0'), LE = '#2a2030', ST = T(t, '#cfd8e2', '#dfe4f6', '#efe0ff');
    const dagger = c => { const s = T(t, 1.06, 1.2, 1.36); c.save(); c.scale(s, s); rod(c, 0, 8, 0, -3, LE, 4.4, { ow: 3.6 }); disc(c, 0, 10, 3, 3, TR, { ow: 2.8, dx: 1, dy: 1 }); const d = 'M-4 -6 C-6 -18 -4 -30 5 -42 C6 -30 7 -18 4 -6 Z'; piece(c, d, ST, { ow: 3.6, dx: 3.4, dy: 0, w: 1.4 }); line(c, 'M0 -9 C-1 -18 0 -26 3.6 -34', t ? EY : dark(ST, .25), t ? 2.2 : 1.6); piece(c, 'M-8 -5 C-3 -9 4 -9 9 -4 L7 -1 C2 -4 -3 -4 -7 -1 Z', TR, { ow: 3, dx: 1.4, dy: 1.4 }); c.restore(); };
    return person({
      ...BODY, box: { x: -112, y: -152, w: 226, h: 176 }, kind: 'flurry', special: 'whirl', own: 'throw', step: 42, stride: 20, lift: 13, bounce: 5, sw: 11.4, aw: 9, lw: 9.8, gap: 7, hand: 5, sweep: 40, smear: T(t, '#d9c6ff', '#c79aff', '#ff8af4'), rest: { an: [-.5, 1.35, 2.5], af: [.55, .95, 1.75], lean: .1 }, armN: .34, armF: .34, skin: SK, sleeve: CO, fore: T(t, LE, TR, TR), glove: LE, pants: dark(CO, .1), shin: LE, knee: t ? TR : null, boot: LE, foot: (g, b, far) => { const q = far ? dark(LE, .16) : LE; piece(g, 'M-5.4 -10 L4.8 -10 C6 -5 12 -5.4 15 -1 C15 2 14 4.6 12.6 4.6 L-5.8 4.6 Z', q, { dx: 2.4, dy: 2 }); line(g, 'M-6 -7 L5.4 -5 M-6 -3 L5 -1.4', far ? dark(SC, .2) : SC, 2); },
      back: (c, p) => {
        // the scarf: two long tails that never quite catch up with her
        for (const [a, L, w, y, ph] of T(t, [[-1.5, 46, 6.4, -60, 0], [-1.15, 36, 5.4, -57, .25]], [[-1.55, 52, 7, -60, 0], [-1.2, 42, 6, -57, .25]], [[-1.6, 58, 7.6, -61, 0], [-1.25, 50, 6.8, -57, .25], [-.9, 40, 6, -54, .5]])) lock(c, p, -7, y, L, w, SC, { a, curl: .7, amp: 1.7, fly: .32, ph, fork: 1, even: 1 });
        cape(c, p, CL, { hem: 'feather', len: T(t, 40, 46, 52), w1: T(t, 13, 17, 21), back: 12, fly: 22, amp: 6, lining: T(t, null, '#6b3fa8', '#c23bf0') }); neck(c, SK);
      },
      capF: c => { if (t) plate(c, T(t, 0, .7, .84), dark(CO, .1), { trim: TR }); },
      torso: (c, p) => {
        const w = p.sway * 2; for (const [x, r] of [[-9, .14], [10, -.14]]) at(c, x + w * .4, -33, r - w * .02, g => piece(g, 'M-6 0 L6 0 L4.6 15 L0 20 L-4.6 15 Z', CO, { ow: 3.2, dx: 2.4, dy: 1.6, in: q => line(q, 'M-6 11 L6 11', TR, 2) })); piece(c, 'M-10.6 -60 C-14 -50 -11 -40 -8.8 -31 L9.8 -31 C12.4 -40 14 -50 10.6 -60 C6 -64 -5 -64 -10.6 -60 Z', CO, { dx: 5, dy: 4, w: 2.4, in: g => { line(g, 'M2 -60 L2 -30', dark(CO, .4), 1.8); line(g, 'M-14 -46 L2 -41 L16 -46', T(t, dark(CO, .4), TR, TR), 2); } }); strap(c, 'M-11 -57 L10 -36', LE, 4.4); strap(c, 'M11 -57 L-9 -36', LE, 4.4); disc(c, .6, -46.6, 4, 4, T(t, TR, EY, EY), { ow: 2.6, dx: 1.2, dy: 1.2, l: .7 }); for (const x of [-7, 7]) at(c, x, -31, x * .03, g => { slab(g, -1.6, -1, 3.2, 10, ST, 1.2, { ow: 2.2, dx: 1, dy: 0 }); }); buckle(c, -35, 10.6, LE, { metal: TR });
        piece(c, 'M-15 -63 C-12 -54 8 -52 15 -61 C17 -66 13 -70 8 -69 L-10 -69 C-15 -69 -17 -67 -15 -63 Z', SC, { ow: 3.4, dx: 3, dy: 3, in: g => line(g, 'M-14 -61 C-5 -56 7 -56 15 -62', dark(SC, .36), 2) });
      },
      cap: c => { if (t) plate(c, T(t, 0, .86, 1.02), CO, { trim: TR, spike: t > 1 ? '#efe0ff' : null, gem: t > 1 ? null : EY }); else plate(c, .68, LE); },
      item: (c, p) => { if (p.gone > .5) return; dagger(c, p); }, off: dagger,
      face: (c, p) => {
        mug(c, p, { skin: SK, eye: EY, brow: 1.7, browCol: '#1c1424', mouth: 'none', lash: 1, jaw: .1, ear: 0, nose: 0, cheek: 0, white: t > 1 ? '#ffe6fb' : undefined }); piece(c, 'M-10 2 C-2 5 9 5 15.6 1 C16 8 11 15 4 15.6 C-4 15.6 -10 10 -10 2 Z', T(t, '#57506e', '#3b3568', '#3a2370'), { ow: 2.6, dx: 2, dy: 2, in: g => line(g, 'M-6 8 C0 10 8 10 13 7', 'rgba(0,0,0,.28)', 1.6) });
        piece(c, 'M-6 -5 C-6 -13 2 -16 9 -13 C14 -11 16 -7 15 -3 C12 -7 8 -9 4 -8.6 L1 -3.6 L-1 -7.6 Z', '#1c1424', { ow: 2.4, dx: 1.4, dy: 1.4 });
        const w = p.sway * 1.6; piece(c, `M-7 15 C-16 12 -21 2 -19 -9 C-22 -14 ${-24 - w} -20 ${-21 - w} -28 C-16 -24 -12 -22 -8 -23.4 C-2 -26 6 -26 11 -23 C13 -27 17 -30 20 -31 C22 -24 20 -18 17.6 -13 C19 -9 18.6 -5 17.4 -1 C14 -10 6 -14 -1 -11.4 C-8 -8 -10 1 -7 15 Z`, CL, { dx: 4.6, dy: 3, w: 2.6, in: g => { line(g, 'M-14 -4 C-13 -13 -4 -19 7 -18.6', dark(CL, .36), 2); fill(g, 'M-20 -26 L-14 -22 L-17 -16 Z M19 -29 L18 -20 L14 -22 Z', SC); } }); line(c, 'M-7 14 C-10 0 -8 -8 -1 -11.4 C6 -14 14 -10 17.4 -1', TR, 2); if (t > 1) star(c, 4, -18, .8, EY);
      },
      glow: (c, p, n, f) => { if (!p.ko && !p.blink) { halo(c, 5, -78, 9, EY, .5); } if (t > 1) { for (const a of [n, f]) if (!(a === n && p.gone > .5)) { shine(c, a, 10, 56, '#e06bff', 11); halo(c, a[4] + sin(a[6]) * 30, a[5] + cos(a[6]) * 30, 24, EY, .24 + .3 * p.fx); } } }
    });
  };

  /* Cinder: hatched in the castle kitchen. First she fits in a pot, later she wears one, in the end nobody asks */
  make.cinder = t => {
    const SC = T(t, '#e8552c', '#dc3f2a', '#b82a3a'), BE = T(t, '#ffd98a', '#ffcf6a', '#ffd24a'), WG = T(t, '#ffab3a', '#ff9a2a', '#ffb52a'), HO = T(t, '#fff3d8', '#ffeec4', '#fff0c0'), DK = dark(SC, .3), AR = T(t, null, '#b9c6d2', GOLD), EY = T(t, '#3a8f4a', '#3fae5a', '#ffe45a');
    const B = T(t, { x: -2, y: -44, rx: 18, ry: 16, hx: 15, hy: -72, hs: 1.04, w: .74, tail: 34 }, { x: -4, y: -47, rx: 22, ry: 17, hx: 25, hy: -86, hs: 1.06, w: 1.04, tail: 46 }, { x: -6, y: -50, rx: 26, ry: 19.6, hx: 33, hy: -99, hs: 1.18, w: 1.36, tail: 58 });
    const wing = (c, p, near) => { const f = p.flap, s = B.w * (near ? 1 : .88); c.save(); c.translate(B.x + (near ? -5 : 4), B.y - B.ry * .7); c.scale(s, s); c.rotate(-.24 - f * .95); const Y = near ? 1 : .94, col = near ? WG : dark(WG, .2), bone = near ? SC : dark(SC, .22), fold = .62 + (f + 1) * .19;
      piece(c, `M0 0 L-6 ${-34 * Y} L-28 ${-52 * Y * fold - 6} C-27 -40 -34 -34 -40 ${-36 * fold} C-37 -26 -42 -20 -47 ${-18 * fold} C-40 -11 -40 -5 -42 2 C-32 -3 -20 -2 -4 10 Z`, col, { dx: 5, dy: 4, w: 2.4, in: g => { line(g, `M-5 -33 C-16 -30 -28 -30 -40 ${-35 * fold} M-5 -32 C-18 -22 -34 -16 -46 ${-17 * fold} M-4 -30 C-14 -14 -28 -4 -41 2`, dark(WG, .36), 2.4); } });
      line(c, `M0 0 L-6 ${-34 * Y} L-28 ${-52 * Y * fold - 6}`, INK, 9.4); line(c, `M0 0 L-6 ${-34 * Y} L-28 ${-52 * Y * fold - 6}`, bone, 5.6); at(c, -6, -34 * Y, .3, g => piece(g, 'M-3 2 L1 -10 L4 1 Z', HO, { ow: 2.6, dx: 1, dy: 0 })); disc(c, 0, 0, 6.4, 6.4, near && AR ? AR : bone, { ow: 3.4, dx: 2, dy: 2 }); c.restore(); };
    const leg = (c, x, y, s, a, far) => at(c, x, y, a, g => { piece(g, 'M-6 -6 C-8 2 -5 10 -3 13 L-5 17 C0 20 8 20 11 17 C10 12 6 12 4 11 C7 6 8 -1 6 -6 Z', far ? dark(SC, .2) : SC, { ow: 3.6, dx: 2.4, dy: 2 }); for (const q of [-2, 3, 8]) line(g, `M${q} 17 l2.4 2.4`, HO, 2.6); }, s);
    const D = {
      unit: T(t, .6, .6, .62), box: { x: -114, y: -162, w: 262, h: 180 }, step: 60, frames: R.FRAMES, special: 'special',
      pose(anim, k) {
        const p = LS.rig.flyPose(anim === 'own' ? 'attack' : anim === 'fidget' ? 'idle' : anim, k, { bob: 5 }); p.anim = anim; if (anim === 'idle' || anim === 'walk' || anim === 'fidget') { p.flap = cos(k * TAU * (anim === 'walk' ? 2 : 1)); p.y = -sin(k * TAU * (anim === 'walk' ? 2 : 1) - .5) * 4; p.lean = anim === 'walk' ? .2 : 0; p.sway = sin(k * TAU * (anim === 'walk' ? 2 : 1) - 1); p.blink = anim === 'idle' && k > .8 && k < .92; p.tilt = anim === 'fidget' ? sin(k * TAU) * .3 : p.tilt; if (anim === 'fidget') p.open = Math.max(0, sin(k * TAU)); }
        if (anim === 'special' || anim === 'own' || anim === 'attack') { const w = R.seg(k, .1, .34) * (1 - R.seg(k, .72, 1)), out = R.seg(k, .34, .46) * (1 - R.seg(k, .74, 1)); p.lean = lerp(0, -.26, w) + out * .5; p.open = Math.max(w * .4, out); p.fx = out; p.flap = lerp(cos(k * TAU), .9, w); p.reach = out * 8 - w * 4; } p.lag = 0; return p;
      },
      draw(c, p) {
        c.save(); c.translate(0, p.y); c.translate(B.x, B.y); c.rotate(p.lean); c.translate(-B.x, -B.y); wing(c, p, false); leg(c, B.x + B.rx * .5, B.y + B.ry * .5, .8 + t * .08, .36, true); leg(c, B.x - B.rx * .5, B.y + B.ry * .56, .9 + t * .08, .5, true);
        // the tail and its flame
        const q = chain({ ...p, anim: 'idle', k: p.k }, B.x - B.rx * .7, B.y + 4, B.tail, { a: -1.05, curl: -.9, n: 9, fly: 0, amp: 1.7 }), l = [], r = []; q.forEach(([x, y, a], i) => { const w = lerp(B.ry * .6, 2.2, i / 9); l.push([x - cos(a) * w, y + sin(a) * w]); r.push([x + cos(a) * w, y - sin(a) * w]); }); const e = q[9]; fire(c, e[0], e[1], .62 + t * .22, p.k * TAU * 2, '#ff8a1f', '#ffe45a', { r: e[2] * -.35 - .5 }); const d = flow(new Path2D(), l); flow(d, r.reverse(), false); d.closePath(); piece(c, d, SC, { dx: 3, dy: 3 }); for (let i = 2; i < 8; i += T(t, 3, 2, 1)) { const [x, y, a] = q[i]; at(c, x + cos(a) * lerp(B.ry * .5, 2, i / 9), y - sin(a) * lerp(B.ry * .5, 2, i / 9), 1.5 - a, g => piece(g, 'M-3.4 1 L0 -8 L3.4 1 Z', HO, { ow: 2.4, dx: 1, dy: 0 }), T(t, .7, .9, 1.1) * (1 - i * .06)); }
        piece(c, oval(B.x, B.y, B.rx, B.ry), SC, { dx: 5, dy: 5, w: 2.8 });
        // the neck, then the belly plates over both
        const nx = B.hx - 5 + (p.reach || 0), ny = B.hy + 8, sx = B.x + B.rx * .52, sy = B.y - B.ry * .3; const N = new Path2D(); N.moveTo(sx, sy); N.bezierCurveTo(sx + 14, sy - 10, nx - 12, ny + 16, nx, ny); tube(c, N, SC, T(t, 15, 16, 19), { ow: 4.2, s: .2 }); if (t) for (const v of [.24, .48, .72]) { const x = lerp(sx, nx, v) + sin(v * 3.1) * -1 - 5, y = lerp(sy, ny, v) - 6; at(c, x - 2, y, -.62, g => piece(g, 'M-4 3 L-1 -9 L4 2 Z', HO, { ow: 2.6, dx: 1, dy: 0 }), .8 + t * .16); }
        c.save(); c.beginPath(); c.ellipse(B.x + 6, B.y + 3, B.rx * .76, B.ry * .82, -.2, 0, TAU); c.clip(); fill(c, oval(B.x + 6, B.y + 3, B.rx * .76, B.ry * .82), BE); for (let i = -2; i < 4; i++) line(c, `M${B.x - B.rx} ${B.y + i * 6.4 - 6} C${B.x} ${B.y + i * 6.4 + 1} ${B.x + 12} ${B.y + i * 6.4 - 2} ${B.x + B.rx + 6} ${B.y + i * 6.4 - 12}`, dark(BE, .28), 1.8); c.restore();
        if (AR) { piece(c, `M${sx - 13} ${sy - 7} C${sx - 4} ${sy + 5} ${sx + 9} ${sy + 5} ${sx + 15} ${sy - 7} L${sx + 13} ${sy + 5} C${sx + 6} ${sy + 15} ${sx - 6} ${sy + 15} ${sx - 13} ${sy + 5} Z`, AR, { ow: 3.4, dx: 3, dy: 3 }); disc(c, sx + 1, sy + 5, 4.4, 4.4, T(t, 0, '#4aa3e0', '#6ff0ff'), { ow: 2.8, dx: 1.2, dy: 1.2, l: .8 }); }
        leg(c, B.x + B.rx * .22, B.y + B.ry * .66, .92 + t * .1, .3, false); leg(c, B.x - B.rx * .72, B.y + B.ry * .62, 1.04 + t * .12, .5, false);
        c.save(); c.translate(B.hx + (p.reach || 0), B.hy); c.rotate(p.tilt - p.lean * .7); c.scale(B.hs, B.hs); D.head(c, p); c.restore(); wing(c, p, true); c.restore();
      },
      head(c, p) {
        const m = Math.max(0, p.open - .15), L = T(t, 21, 26, 29); for (const [x, y, k] of [[3, -12, .84], [-6, -11, 1]]) at(c, x, y, -.9, g => piece(g, `M-4.4 3 C-6 -6 -4 ${-10 - t * 8} ${4 + t * 3} ${-14 - t * 12} C${5 + t} ${-8 - t * 6} 6 -4 4.6 2 Z`, HO, { ow: 3.2, dx: 2, dy: 1 }), k); if (t) for (const [x, y, r] of [[-13, 0, -1.6], [-12, 7, -2]]) at(c, x, y, r, g => piece(g, `M-4 2 L0 ${-9 - t * 3} L4 2 Z`, WG, { ow: 2.8, dx: 1.4, dy: 0 }));
        piece(c, `M3 ${7 + m * 3} C10 ${13 + m * 12} ${L - 6} ${12 + m * 13} ${L - 1} ${8 + m * 12} L${L - 4} 3 L6 1 Z`, dark(SC, .1), { ow: 3.4, dx: 1, dy: 1 }); if (m > .2) { fill(c, `M6 5 C12 ${10 + m * 9} ${L - 8} ${9 + m * 10} ${L - 4} ${7 + m * 9} L${L - 5} 3 Z`, '#7c1f1c'); piece(c, `M${L - 7} ${8 + m * 9} l1.6 -6 l2 5.6 Z`, HO, { ow: 1.8, s: 0, l: 0 }); }
        piece(c, `M-14 0 C-16 -12 -7 -17 3 -16 C10 -15 13 -11 17 -8 C${L - 2} -7 ${L + 3} -3 ${L + 2} 3 C${L} 8 ${L - 8} 8 12 7 C6 13 -3 14 -8 11 C-12 9 -14 5 -14 0 Z`, SC, { dx: 4.6, dy: 4.4, w: 2.6 }); dot(c, L - 2, -2.6, 1.6, INK); line(c, `M6 6.6 C12 8.6 ${L - 7} 8.4 ${L} 5.4`, INK, 1.8); if (m > .2) for (const x of [L - 9, L - 3]) piece(c, `M${x - 2} 6 l2 5.4 l2 -5.4 Z`, HO, { ow: 1.8, s: 0, l: 0 });
        const R1 = T(t, 6.4, 5.8, 5.6); if (p.ko) line(c, 'M0 -8 L8 0 M8 -8 L0 0', INK, 2.6); else if (p.blink) line(c, 'M-1 -3 Q4 0 9 -3', INK, 2.6); else { piece(c, oval(4, -4, R1, R1 * 1.1), '#fffdf2', { ow: 2.8, s: 0, l: 0 }); disc(c, 5.6, -3.6, R1 * .64, R1 * .84, EY, { ow: 0, s: 0, l: 0 }); disc(c, 6, -3.6, T(t, R1 * .4, 1.6, 1.4), R1 * .66, INK, { ow: 0, s: 0, l: 0 }); dot(c, 4, -6, 1.6, '#fff'); } if (t) line(c, 'M-2 -11.4 L11 -8.6', DK, 3.8); else { c.fillStyle = 'rgba(255,190,120,.6)'; c.beginPath(); c.ellipse(3, 5, 4, 2.4, 0, 0, TAU); c.fill(); } if (t > 1) { piece(c, 'M-9 -14 C-3 -20 8 -19 14 -11 L9 -9 C4 -13 -2 -13 -7 -9 Z', AR, { ow: 3, dx: 2, dy: 2 }); disc(c, 3.4, -14, 2.8, 2.8, '#6ff0ff', { ow: 2.2, dx: 1, dy: 1, l: .8 }); }
      },
      over(c, p) { const a = p.lean, x0 = B.hx + 26 * B.hs + (p.reach || 0) - B.x, y0 = B.hy + 8 - B.y, x = B.x + x0 * cos(a) - y0 * sin(a), y = B.y + p.y + x0 * sin(a) + y0 * cos(a); if (p.fx > .05) { const big = p.anim === 'special' ? 1.5 : 1; for (let i = 0; i < 5; i++) at(c, x, y, 1.57 + (i - 2) * .24, g => fire(g, 0, 2, (.62 + t * .16 + (i === 2 ? .4 : 0)) * p.fx * big, p.k * 30 + i, '#ff7a1a', '#ffe98a', { ow: 0 })); halo(c, x + 14, y, 34 * p.fx * big, '#ffb23a', .6); } else if (t > 1) halo(c, x - 4, y, 12, '#ff9a2a', .4); }
    };
    return D;
  };

  /* Alder: the oldest guard in the kingdom. He stood still for four hundred years and then changed his mind */
  make.alder = t => {
    const BK = T(t, '#9a6b3e', '#80552f', '#6b4a3a'), LV = T(t, '#7cc242', '#5da637', '#f0b02e'), LV2 = T(t, '#5a9e35', '#418a38', '#d9702a'), MO = T(t, '#a5d95a', '#8fc84a', '#ffd85a'), EY = T(t, '#ffe45a', '#ffe45a', '#8dffb0'), RU = '#8dffb0', FL = T(t, '#fff6dc', '#ff9ac0', '#fff3b0');
    const grain = (g, d) => { line(g, d, dark(BK, .34), 2.2); }, leafy = (c, pts, p, k = 1) => { for (const [x, y, r, col] of pts) { const w = p.sway * (1.2 + r * .04); let d = ''; const n = 9; for (let i = 0; i <= n; i++) { const a = i / n * TAU - .4, R = r * k, x1 = x + w + cos(a) * R, y1 = y + sin(a) * R * .92, a2 = a - TAU / n / 2; d += i ? `Q${x + w + cos(a2) * R * 1.3} ${y + sin(a2) * R * 1.2} ${x1} ${y1} ` : `M${x1} ${y1} `; } piece(c, d + 'Z', col, { ow: 3.8, dx: 4, dy: 4.4, w: 2.2, in: g => { for (const [a, b] of [[-.35, -.2], [.2, .1], [-.1, .4]]) line(g, `M${x + w + a * r - 3} ${y + b * r} q3 -4 6 0`, light(col, .4), 1.8); } }); } };
    const twig = c => { for (const [a, L] of [[-.7, 15], [-.12, 20], [.45, 16], [1, 11]]) at(c, 0, -3, a, g => { line(g, `M0 0 L0 ${-L}`, INK, 8); line(g, `M0 0 L0 ${-L}`, BK, 4.6); line(g, `M-1 -2 L-1 ${-L + 2}`, light(BK, .24), 1.2); if (a === -.12) at(g, 1, -L, .5, q => piece(q, 'M0 0 C-5 -3 -5 -9 0 -13 C5 -9 5 -3 0 0 Z', LV, { ow: 2.6, dx: 1.4, dy: 1 })); }); };
    return person({
      ...BODY, unit: .58, box: { x: -116, y: -178, w: 234, h: 202 }, kind: 'slam', special: 'stomp', own: 'stomp', sweep: 24, smear: T(t, '#dff0a8', '#c8f09a', '#ffe07a'), step: 34, stride: 16, lift: 11, bounce: 4, swag: .9, hip: 27, sh: 64, sw: 18, al: [18, 18], aw: 12, lw: 14, gap: 9.6, hx: 3, hh: 78, hand: 7, hw: 7, rest: { an: [.32, .5, 1], af: [.36, .55, 1.1], lean: .04 }, skin: BK, pants: BK, boot: BK,
      foot: (g, b, far) => { const q = far ? dark(BK, .16) : BK; for (const d of ['M-3 -8 C-6 -3 -12 -1 -17 4.6 L-8 5 C-4 2 0 1 2 1 Z', 'M2 -8 C5 -2 14 -2 20 4.8 L10 5 C6 2 2 2 0 1 Z']) piece(g, d, q, { ow: 3.4, dx: 2, dy: 1.6 }); piece(g, 'M-6.6 -10 L6 -10 C6 -4 9 0 9 5 L-8 5 C-8 0 -6.4 -5 -6.6 -10 Z', q, { dx: 2.6, dy: 1.6, in: h => line(h, 'M-2 -8 L-3 4 M2.6 -8 L3.6 4', dark(q, .34), 1.7) }); },
      torso: (c, p) => {
        piece(c, 'M-17 -72 C-24 -56 -18 -44 -19 -34 C-20 -24 -24 -20 -26 -13 L-15 -17 L-10 -9 L-3 -16 L5 -8 L10 -16 L20 -10 L19 -18 L28 -15 C23 -22 21 -30 22 -38 C22 -50 27 -58 20 -72 C10 -80 -8 -80 -17 -72 Z', BK, { dx: 7, dy: 5, w: 3, in: g => { grain(g, 'M-11 -66 C-14 -52 -9 -42 -12 -22 M-3 -60 C-5 -48 0 -38 -3 -18 M12 -66 C16 -52 11 -42 15 -22 M5 -40 C3 -32 7 -26 5 -16'); if (t > 1) line(g, 'M-14 -46 L-8 -40 L-13 -34 M14 -48 L9 -41 L14 -34 M-2 -30 L3 -26 L-1 -21', RU, 2.8); } });
        disc(c, 4, -46, 7, 9, dark(BK, .5), { ow: 3, s: 0, l: 0 }); if (t) { disc(c, 4, -45, 4.6, 5.6, '#ffe45a', { ow: 0, s: 0, l: 0 }); } else { dot(c, 2, -46, 1.6, '#fff'); dot(c, 6.6, -46, 1.6, '#fff'); dot(c, 2.4, -46, .8, INK); dot(c, 7, -46, .8, INK); }
        piece(c, `M-19 -70 C-24 -62 -16 -56 -11 -58 C-7 -52 0 -54 3 -58 C8 -53 15 -54 17 -60 C24 -60 25 -67 20 -73 Z`, MO, { ow: 3.2, dx: 3, dy: 3 }); for (const [x, y, s] of T(t, [[-15, -28, .8]], [[-15, -30, 1], [17, -26, .8]], [[-16, -30, 1.1], [17, -28, .9]])) { at(c, x, y, 0, g => { slab(g, -2, -1, 4, 6, '#fff3d8', 1.4, { ow: 2.4, dx: 1, dy: 0 }); piece(g, 'M-7 0 C-6 -8 6 -8 7 0 Z', T(t, '#d8412c', '#d8412c', '#b04ae0'), { ow: 2.6, dx: 1.6, dy: 1.4 }); dot(g, -2, -3.4, 1, '#fff'); dot(g, 2.6, -2.6, .9, '#fff'); }, s); }
      },
      capF: (c, p) => leafy(c, [[1, -3, T(t, 8, 10, 12), LV2]], p),
      cap: (c, p) => { leafy(c, T(t, [[-2, -3, 10, LV]], [[-5, 0, 9, LV2], [-1, -6, 11, LV]], [[-7, 1, 10, LV2], [5, -1, 9, LV2], [-2, -8, 13, LV]]), p); if (t) at(c, -4, T(t, 0, -17, -21), 0, g => { // a bird that has moved in
        const b = p.anim === 'walk' ? Math.abs(p.sway) * 3 : p.blink ? 1 : 0; piece(g, 'M-11 4 C-8 9 8 9 11 4 L8 -1 L-8 -1 Z', '#b98a4a', { ow: 3, dx: 1.6, dy: 1.6 }); g.translate(0, -b); piece(g, 'M-9 -2 C-10 -10 -2 -13 3 -12 C9 -12 10 -5 7 0 L-6 1 Z', T(t, 0, '#5fb4e8', '#ff7ab0'), { ow: 3, dx: 2, dy: 2 }); piece(g, 'M7 -8 L13 -6 L7 -4 Z', '#ffb53a', { ow: 2.2, s: 0, l: 0 }); dot(g, 4, -8, 1.4, INK); piece(g, 'M-6 -6 L-14 -9 L-9 -1 Z', T(t, 0, '#3f8fd0', '#e0508a'), { ow: 2.6, dx: 1, dy: 1 }); }); },
      item: twig, off: twig,
      face: (c, p) => {
        const w = p.sway * 1.6, m = p.open;
        // branches and the crown behind the face
        for (const [x, y, a, L] of [[-10, -12, -.75, 22 + t * 5], [4, -16, .02, 20 + t * 6], [14, -12, .66, 18 + t * 5]]) at(c, x, y, a + p.sway * .02, g => { line(g, `M0 4 L0 ${-L} M0 ${-L * .5} l${a < 0 ? -7 : 7} -8`, INK, 9); line(g, `M0 4 L0 ${-L} M0 ${-L * .5} l${a < 0 ? -7 : 7} -8`, BK, 5.2); });
        leafy(c, T(t, [[-14, -24, 11, LV2], [13, -25, 11, LV2], [-1, -32, 14, LV]], [[-24, -20, 12, LV2], [22, -22, 12, LV2], [-13, -33, 15, LV], [13, -34, 14, LV], [0, -41, 13, LV2], [0, -28, 13, LV]], [[-28, -20, 13, LV2], [26, -22, 13, LV2], [-20, -34, 15, LV], [19, -36, 15, LV], [0, -47, 16, LV2], [-6, -34, 15, LV], [9, -33, 13, '#ffd85a']]), p);
        for (const [x, y] of T(t, [[2, -36]], [[-16, -36], [14, -30], [1, -45], [-3, -28]], [[-22, -34], [20, -38], [2, -52], [-7, -36], [10, -28]])) at(c, x + w, y, 0, g => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; disc(g, cos(a) * 3.4, sin(a) * 3.4, 2.7, 2.7, FL, { ow: 2, s: 0, l: 0 }); } for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; disc(g, cos(a) * 3.4, sin(a) * 3.4, 2.7, 2.7, FL, { ow: 0, s: .1, l: 0 }); } disc(g, 0, 0, 2, 2, '#f0b02e', { ow: 0, s: 0, l: 0 }); });
        piece(c, 'M-17 -8 C-19 -18 -8 -21 2 -20 C14 -20 20 -14 19 -5 C20 4 17 12 13 18 L5 14 L-3 19 L-10 13 C-16 8 -16 0 -17 -8 Z', BK, { dx: 5, dy: 4, w: 2.8, in: g => grain(g, 'M-12 -14 C-9 -10 -12 -4 -11 4 M-2 -19 C0 -15 6 -15 8 -19') });
        const B = (d, col) => piece(c, d, col, { ow: 3.2, dx: 3, dy: 3 }); B(`M-15 6 C-18 16 ${-12 + w} 26 ${-6 + w} ${31 + t * 5} L${-2 + w} 25 L${3 + w} ${35 + t * 6} L${8 + w} 26 L${13 + w} ${30 + t * 4} C20 22 21 13 19 5 C14 10 10 11 5 10 C-2 12 -10 11 -15 6 Z`, MO); if (m > .45) piece(c, oval(6, 11, 5, 5), '#4a1f14', { ow: 2.4, s: 0, l: 0 }); else line(c, 'M-1 11 Q6 14.6 13 10.4', dark(BK, .6), 2.6);
        for (const [x, s] of [[0, 1], [12, .86]]) { if (p.ko) line(c, `M${x - 3} -7 l6 6 M${x + 3} -7 l-6 6`, INK, 2.4); else if (p.blink) line(c, `M${x - 4} -3 q4 3 8 0`, INK, 2.4); else { disc(c, x, -4, 4.6 * s, 4.4 * s, '#2a160a', { ow: 2.4, s: 0, l: 0 }); disc(c, x + .6, -3.8, 3 * s, 3 * s, EY, { ow: 0, s: 0, l: 0 }); dot(c, x + 1.4, -4.6, 1, '#fff'); } } B('M-7 -12 C-3 -14 3 -12 6 -7 L-6 -8 Z', MO); B('M9 -7 C11 -12 16 -13 19 -11 L17 -7 Z', MO); piece(c, 'M6 -3 L13 5 C11 8 6 8 4.6 5 Z', light(BK, .12), { ow: 2.6, dx: 1.6, dy: 1.6 });
      },
      glow: (c, p) => { if (!p.ko) { halo(c, 3, -82, 10, EY, .4); halo(c, 15, -82, 9, EY, .4); } if (t > 1) halo(c, 0, -40, 40, RU, .2 + p.fx * .3); }
    });
  };

  for (const id in make) for (let t = 0; t < 3; t++) H[id + (t || '')] = make[id](t);
  /* The room every look needs, measured over all its frames: x, y, width, height */
  const FIT = {
    maren: [-73, -153, 173, 177], maren1: [-73, -157, 179, 185], maren2: [-73, -173, 189, 213],
    wren: [-69, -131, 143, 149], wren1: [-75, -133, 149, 151], wren2: [-79, -137, 161, 157],
    barley: [-91, -153, 167, 181], barley1: [-91, -159, 177, 193], barley2: [-95, -161, 185, 197],
    ottoline: [-91, -133, 199, 151], ottoline1: [-91, -135, 209, 153], ottoline2: [-91, -143, 217, 161],
    isolde: [-75, -163, 223, 181], isolde1: [-75, -171, 231, 189], isolde2: [-75, -181, 245, 201],
    goran: [-103, -159, 185, 197], goran1: [-103, -163, 187, 203], goran2: [-103, -169, 193, 213],
    pip: [-93, -117, 187, 141], pip1: [-93, -123, 187, 147], pip2: [-93, -123, 187, 147],
    vesna: [-59, -121, 133, 139], vesna1: [-67, -143, 145, 161], vesna2: [-77, -153, 157, 175],
    granny: [-77, -143, 165, 161], granny1: [-85, -151, 183, 169], granny2: [-95, -159, 197, 177],
    piper: [-63, -127, 133, 145], piper1: [-69, -129, 139, 147], piper2: [-73, -131, 143, 149],
    bruna: [-95, -169, 203, 189], bruna1: [-95, -175, 203, 195], bruna2: [-95, -177, 203, 197],
    tock: [-109, -149, 201, 189], tock1: [-113, -157, 215, 205], tock2: [-121, -167, 231, 223],
    sable: [-95, -131, 187, 155], sable1: [-101, -139, 201, 169], sable2: [-113, -149, 225, 189],
    cinder: [-63, -109, 163, 107], cinder1: [-85, -135, 201, 133], cinder2: [-109, -167, 245, 167],
    alder: [-85, -179, 189, 201], alder1: [-85, -179, 189, 201], alder2: [-85, -189, 189, 211],
  };
  for (const id in FIT) if (H[id]) { const [x, y, w, h] = FIT[id]; H[id].box = { x, y, w, h }; }

  const FALC = '#6f86a8', RED = '#cc3a2e';
  /* Small creatures that other things need */
  LS.bits = {
    falcon: { box: { x: -46, y: -44, w: 92, h: 78 }, frames: 8, draw(c, k) { const f = Math.sin(k * TAU); c.save(); c.translate(0, -4 - f * 3); piece(c, 'M-14 4 L-32 10 L-26 2 L-33 -3 L-14 -3 Z', dark(FALC, .15), { ow: 3.4, dx: 2, dy: 2 }); at(c, 4, -4, 0, g => { g.scale(.8, 1); piece(g, `M-8 0 C-10 ${-16 * f - 4} -4 ${-30 * f - 4} 10 ${-34 * f - 2} C8 ${-20 * f + 2} 10 ${-8 * f + 6} 10 4 Z`, dark(FALC, .3), { ow: 3.4, dx: 2, dy: 2 }); }); piece(c, 'M-18 0 C-14 -10 6 -12 18 -8 C22 -2 16 8 2 9 C-8 10 -16 6 -18 0 Z', '#f6ecd8', { dx: 3, dy: 3 }); piece(c, 'M8 -8 C10 -17 24 -18 28 -10 C28 -4 22 0 16 0 Z', FALC, { ow: 3.6, dx: 2, dy: 2 }); piece(c, 'M26 -11 C34 -10 35 -4 31 0 C30 -4 27 -5 24 -5 Z', '#ffb53a', { ow: 2.8, dx: 1, dy: 1 }); dot(c, 22, -10, 2, INK); piece(c, `M-12 -2 C-16 ${-20 * f - 6} -10 ${-36 * f - 6} 4 ${-40 * f - 4} C2 ${-24 * f + 2} 8 ${-8 * f + 6} 8 4 Z`, FALC, { dx: 3, dy: 3 }); c.restore(); } },
    hen: { box: { x: -34, y: -58, w: 72, h: 68 }, frames: 8, draw(c, k) { const s = Math.sin(k * TAU), b = Math.abs(s) * 3; for (const [x, m] of [[-4, 1], [6, -1]]) { line(c, `M${x} -13 L${x + s * 6 * m} 0 l5 0`, INK, 5); line(c, `M${x} -13 L${x + s * 6 * m} 0 l5 0`, '#ffb53a', 2.4); } c.save(); c.translate(0, -b); c.rotate(s * .06); piece(c, 'M-14 -22 L-30 -38 L-25 -25 L-32 -22 L-18 -12 Z', '#efe6d2', { ow: 3.4, dx: 2, dy: 2 }); piece(c, 'M-20 -20 C-22 -34 -6 -32 2 -34 C6 -44 14 -50 20 -46 C27 -42 24 -32 21 -24 C19 -10 6 -7 -4 -8 C-14 -9 -19 -14 -20 -20 Z', '#fffaf0', { dx: 4, dy: 4 }); piece(c, 'M-12 -22 C-6 -28 4 -26 7 -19 C2 -12 -8 -12 -12 -22 Z', '#efe6d2', { ow: 2.8, dx: 2, dy: 2 }); piece(c, 'M11 -46 C8 -54 13 -56 15 -51 C17 -57 22 -55 21 -50 C26 -52 26 -46 22 -44 Z', RED, { ow: 2.8, dx: 1, dy: 1 }); piece(c, 'M23 -41 L33 -37 L23 -34 Z', '#ffb53a', { ow: 2.8, dx: 1, dy: 1 }); piece(c, 'M22 -34 C26 -33 26 -26 22 -26 C19 -27 19 -33 22 -34 Z', RED, { ow: 2.4, dx: 1, dy: 1 }); dot(c, 18, -40, 2.4, INK); dot(c, 18.8, -40.9, .9, '#fff'); c.restore(); } }
  };
})();
