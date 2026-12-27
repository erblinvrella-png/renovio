/* Puppet rig: poses for paper people, plus faces and shared body parts.
   Drawing space: feet at (0,0), about 100 units tall, always facing right. */
(function () {
  'use strict';
  const { TAU, clamp, lerp, ease } = LS.util;
  const A = LS.paint;
  const { P, piece, fill, line, disc, dot, slab, at, limb, light, dark, oval } = A;

  const seg = (k, a, b) => clamp((k - a) / (b - a), 0, 1);

  /* anim: idle | walk | attack | cast ; k: 0..1 ; kind: how this puppet attacks */
  function pose(anim, k, kind = 'swing', rest) {
    const s = Math.sin(k * TAU), c = Math.cos(k * TAU);
    const p = { anim, k, bob: 0, lean: 0, legN: 0, legF: 0, kneeN: 0, kneeF: 0, armN: [.28, .5, 1.75], armF: [.1, .55, 1.7], head: 0, draw: 0, fire: 0, sway: s, blink: false, open: 0 };
    if (rest) { if (rest.n) p.armN = rest.n.slice(); if (rest.f) p.armF = rest.f.slice(); }
    const rn = p.armN.slice(), rf = p.armF.slice();
    if (anim === 'idle') {
      p.bob = s * .9; p.head = s * .025; p.armN[0] += s * .05; p.armF[0] -= s * .05; p.blink = k > .86 && k < .95;
      return p;
    }
    if (anim === 'walk') {
      p.legN = s * .62; p.legF = -s * .62;
      p.kneeN = -Math.max(0, c) * .85; p.kneeF = -Math.max(0, -c) * .85;
      p.bob = -Math.abs(c) * 3 + 1; p.lean = .07; p.head = -s * .04;
      p.armN[0] = rn[0] - s * .4; p.armF[0] = rf[0] + .1 + s * .4;
      return p;
    }
    /* attack */
    const up = ease.out(seg(k, 0, .38)), hit = ease.in(seg(k, .38, .52)), back = ease.inOut(seg(k, .66, 1));
    const mixr = (r, u, h) => lerp(lerp(lerp(r, u, up), h, hit), r, back);
    p.legN = mixr(0, .12, -.35); p.legF = mixr(0, -.15, .45);
    p.kneeF = mixr(0, -.1, -.35);
    if (kind === 'swing') {
      p.lean = mixr(0, -.14, .2); p.armN = [mixr(rn[0], 2.9, 1.0), mixr(rn[1], .7, .15), mixr(rn[2], 1.7, .75)];
      p.armF = [mixr(rf[0], .5, -.3), rf[1], rf[2]]; p.open = up * (1 - back);
    } else if (kind === 'swingF') {            // weapon in the far hand, shield on the near arm
      p.lean = mixr(0, -.12, .2); p.armF = [mixr(rf[0], 2.8, 1.25), mixr(rf[1], .6, .1), mixr(rf[2], 1.5, .7)];
      p.armN = [mixr(rn[0], .6, .15), rn[1], rn[2]];
    } else if (kind === 'thrust') {
      p.lean = mixr(0, -.1, .24); p.armN = [mixr(rn[0], -.5, 1.35), mixr(rn[1], 1.5, .1), mixr(rn[2], .75, .15)];
      p.armF = [mixr(rf[0], .2, 1.1), rf[1], rf[2]];
    } else if (kind === 'bow') {
      const d = ease.out(seg(k, .05, .45)), rel = seg(k, .5, .54);
      p.draw = d * (1 - rel); p.fire = rel * (1 - seg(k, .54, .8)); p.lean = -.05 * d * (1 - back);
      p.aim = Math.min(1, seg(k, 0, .18)) * (1 - back);
      p.legN = -.14 * p.aim; p.legF = .2 * p.aim; p.kneeF = 0;
    } else if (kind === 'gun') {
      const rec = seg(k, .5, .55) * (1 - seg(k, .55, .85));
      p.aim = Math.min(1, seg(k, 0, .22)) * (1 - back); p.fire = rec; p.lean = -.16 * rec; p.bob = rec * 1.5;
      p.legN = -.18 * p.aim; p.legF = .24 * p.aim; p.kneeF = 0;
    } else if (kind === 'cast') {
      p.lean = mixr(0, -.08, .1); p.armN = [mixr(rn[0], 2.0, 1.55), mixr(rn[1], .5, .2), mixr(rn[2], 1.1, 1.3)];
      p.armF = [mixr(rf[0], 1.2, 1.9), rf[1], rf[2]]; p.fire = hit * (1 - back); p.legN = p.legF = p.kneeF = 0; p.bob = -up * 2 * (1 - back);
    } else if (kind === 'throw') {
      p.lean = mixr(0, -.18, .2); p.armN = [mixr(rn[0], -2.6, 1.5), mixr(rn[1], -.6, .2), rn[2]]; p.fire = hit * (1 - back);
    } else if (kind === 'claw') {
      p.lean = mixr(0, -.12, .22); p.armN = [mixr(rn[0], 2.7, .7), mixr(rn[1], .5, .3), 0]; p.armF = [mixr(rf[0], .5, 1.4), .4, 0]; p.open = up * (1 - back);
    } else if (kind === 'flute') {
      p.lean = s * .05; p.bob = -Math.abs(s) * 2; p.legN = p.legF = p.kneeF = 0; p.fire = up * (1 - back);
    }
    p.head = -p.lean * .5;
    return p;
  }

  /* Where a two-part limb ends, in the same space as its shoulder */
  function reach(x, y, a1, a2, l1, l2) {
    const ex = x + Math.sin(a1) * l1, ey = y + Math.cos(a1) * l1;
    return [ex + Math.sin(a1 + a2) * l2, ey + Math.cos(a1 + a2) * l2];
  }

  /* Two-bone solver: angles that put the end of a limb on (tx,ty) */
  function ik(x, y, tx, ty, l1, l2, dir = 1) {
    const dx = tx - x, dy = ty - y, d = clamp(Math.hypot(dx, dy), .01, l1 + l2 - .01);
    const a1 = Math.atan2(dx, dy) - dir * Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
    const ex = x + Math.sin(a1) * l1, ey = y + Math.cos(a1) * l1;
    return [a1, Math.atan2(tx - ex, ty - ey) - a1];
  }

  /* Three-quarter face looking right. (x,y) is the middle of the head. */
  function face(c, x, y, o = {}) {
    const s = o.s || 1, ink = o.ink || '#3a1d2c';
    c.save(); c.translate(x, y); c.scale(s, s);
    if (o.cheek !== false) { c.fillStyle = o.cheekCol || 'rgba(214,76,58,.34)'; c.beginPath(); c.ellipse(-2.5, 6, 4, 2.9, 0, 0, TAU); c.ellipse(13.5, 5.4, 2.4, 2.6, 0, 0, TAU); c.fill(); }
    const eye = (ex, rx) => {
      if (o.blink) { line(c, `M${ex - rx} .6 Q${ex} 2.4 ${ex + rx} .6`, ink, 1.5); return; }
      c.fillStyle = ink; c.beginPath(); c.ellipse(ex, 0, rx, 3.5, 0, 0, TAU); c.fill();
      dot(c, ex + .7, -1.3, .95, '#fff8e6');
    };
    if (!o.noEyes) { eye(1.6, 2.4); eye(11, 2); }
    const b = o.brow ?? 0, bc = o.browCol || ink, bw = o.browW || 1.8;
    line(c, `M-2 ${-5.6 - b * .4} Q1.6 ${-7.6 - b} 5 ${-5.2 + b * .9}`, bc, bw);
    line(c, `M8.8 ${-5 + b * .9} Q11.4 ${-7.2 - b * .5} 14 ${-5.4 - b * .3}`, bc, bw);
    if (o.nose !== false) piece(c, o.nosePath || 'M6.4 .4 C10.6 1.6 10.8 5.4 6.8 5.2 C5.2 5 5.4 1.6 6.4 .4 Z', o.noseCol || dark(o.skin || '#f0b98d', .12), { s: .2, l: .3, w: 1, dx: 1, dy: 1 });
    const m = o.mouth || 'smile';
    if (m === 'smile') line(c, 'M2.6 8.6 Q6.6 11.6 10.6 8.2', ink, 1.6);
    else if (m === 'grin') { fill(c, 'M1.6 7.6 Q7 9 12 7.2 Q10.4 13.4 6.4 13.2 Q2.6 12.8 1.6 7.6 Z', '#7a1f2b'); fill(c, 'M2.4 7.9 Q7 9.2 11.4 7.5 L10.8 9.4 Q6.6 10.6 3 9.6 Z', '#fff8e6'); }
    else if (m === 'grim') line(c, 'M2.8 10 Q6.6 8.2 10.8 9.6', ink, 1.7);
    else if (m === 'shout') fill(c, 'M3 7.6 Q7 6.4 10.8 7.6 Q11 13.6 6.8 13.8 Q2.8 13.4 3 7.6 Z', '#7a1f2b');
    c.restore();
  }

  /* Head shape with ear, facing right */
  function skull(c, x, y, skin, o = {}) {
    const r = o.r || 18;
    c.save(); c.translate(x, y);
    piece(c, `M${-r} -1 C${-r} ${-r * .78} ${-r * .55} ${-r} 1 ${-r} C${r * .72} ${-r} ${r} ${-r * .66} ${r} 0 C${r} ${r * .6} ${r * .56} ${r * .94} 2 ${r * .94} C${-r * .62} ${r * .94} ${-r} ${r * .5} ${-r} -1 Z`, skin, { s: .22, l: .35, dx: 4, dy: 3 });
    if (o.ear !== false) piece(c, 'M-8 -1 C-13 -4 -14.5 4 -9 6.5 Z', dark(skin, .08), { s: .2, l: .25, dx: 1, dy: 1, w: 1 });
    c.restore();
  }

  /* Legs with boots; hip height h */
  function legs(c, p, o = {}) {
    const h = o.h ?? 30, l1 = h * .46, l2 = h * .4, w = o.w ?? 10, col = o.col || '#6b4a3a', boot = o.boot || '#4a2c2f', gap = o.gap ?? 6;
    const foot = big => k => {
      piece(k, big ? 'M-5.4 -5 L4.6 -5 C6 -1 11.4 -1.6 11.8 3 L11.8 4.6 L-5.6 4.6 Z' : 'M-4.8 -5 L4.4 -5 C5.6 -1 10 -1.6 10.4 3 L10.4 4.4 L-5 4.4 Z', boot, { dx: 2, dy: 1.4, w: 1.2 });
    };
    limb(c, gap, -h - p.bob * .4, p.legF, p.kneeF, l1, l2, w, w - 1, dark(col, .18), dark(o.shin || col, .18), foot(false));
    limb(c, -gap, -h - p.bob * .4, p.legN, p.kneeN, l1, l2, w, w - 1, col, o.shin || col, foot(true));
  }

  /* Body frame: bob and lean from the hips */
  function body(c, p, hip, fn) { c.save(); c.translate(0, p.bob); c.translate(0, -hip); c.rotate(p.lean); c.translate(0, hip); fn(c); c.restore(); }

  const hand = (c, skin, r = 5) => disc(c, 0, 0, r, r, skin, { s: .22, l: .3, dx: 1.4, dy: 1.2, w: 1.1 });

  LS.rig = { pose, reach, ik, face, skull, legs, body, hand, seg };
})();
