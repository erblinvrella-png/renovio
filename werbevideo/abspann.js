/* Renovio – Die Rückkehr. Abspann (Medaillon, Wortmarke, Slogan, renovio.net, die vier Gewerke)
 * und Untertitel. Zeichnet in den aktuellen Kontext RV.cx().
 */
'use strict';
(function (RV) {
  const { W, H, U, CX, CY, PORT, CUES, E, V, clamp, lerp, prog, ease, pulse, mix, rgba, RED, EL, S_RED,
    text, measure, glow, additive, medallion, wordmark, drawEmblem } = RV;
  const X = RV.fx;

  // ------------------------------------------------------------ Abspann
  const END = PORT
    ? { med: CY - 470 * U, medR: 78 * U, wm: CY - 190 * U, wmS: 150 * U, sl1: CY - 70 * U, sl2: CY + 2 * U, slS: 50 * U, btn: CY + 130 * U, line: CY + 236 * U, row: CY + 380 * U, rowR: 40 * U }
    : { med: CY - 310 * U, medR: 66 * U, wm: CY - 50 * U, wmS: 150 * U, sl1: CY + 45 * U, sl2: null, slS: 46 * U, btn: CY + 145 * U, line: CY + 238 * U, row: CY + 345 * U, rowR: 30 * U };

  function endScene(t) {
    const g = RV.cx();
    const te = t - E.endcard;
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    const bg = g.createRadialGradient(CX, END.wm - 60 * U, 0, CX, END.wm - 60 * U, Math.hypot(W, H) * 0.62);
    bg.addColorStop(0, '#45201b'); bg.addColorStop(0.55, '#1c1311'); bg.addColorStop(1, '#0f1012');
    g.fillStyle = bg; g.fillRect(-W, -H, 3 * W, 3 * H);
    X.paper(g, 0.18);
    additive(() => { glow(S_RED, CX, END.wm - 40 * U, 900 * U, 0.22 + 0.25 * pulse(t, E.final, 0.6)); });
    X.embers(g, t, 45, [0, H * 0.2, W, H], { col: [255, 150, 110], rise: 0.12, drift: 0.01, alpha: 0.5, size: 0.9 });
    // Medaillon
    const mA = prog(te, 0.05, 0.45);
    medallion(CX, END.med, END.medR * lerp(0.8, 1, ease.outBack(prog(te, 0.05, 0.5))), { alpha: mA, glow: 0.8 + 0.8 * pulse(t, E.final, 0.5), rays: 0.3 + 0.4 * pulse(t, E.final, 0.8), rot: t * 0.08, rayScale: 4 });
    // Wortmarke mit Lichtkante beim Schlussakkord
    const wA = prog(te, 0.2, 0.7);
    const wy = END.wm + (1 - ease.out(prog(te, 0.2, 0.9))) * 26 * U;
    const r = wordmark(CX, wy, END.wmS, wA, { glow: 0.5 + 0.6 * pulse(t, E.final, 0.5) });
    const sw = prog(t, E.final - 0.05, E.final + 0.9);
    if (r && sw > 0 && sw < 1) {
      g.save();
      g.font = `800 ${END.wmS}px Manrope`; g.letterSpacing = (-0.03 * END.wmS) + 'px'; g.textAlign = 'left';
      g.beginPath(); g.rect(r.x0, wy - END.wmS, r.w, END.wmS * 1.3); g.clip();
      const sx = lerp(r.x0 - 200 * U, r.x0 + r.w + 200 * U, sw);
      const gr = g.createLinearGradient(sx - 90 * U, 0, sx + 90 * U, 0);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.7;
      g.fillText('Renovio', r.x0, wy);
      g.restore();
    }
    // Slogan (synchron zur Stimme)
    const p1 = V.v13.gaps[0][1], p2 = V.v13.gaps[1][1];
    const s1 = prog(t, p1 - 0.1, p1 + 0.3), s2 = prog(t, p2 - 0.1, p2 + 0.3);
    if (END.sl2 === null) {
      g.save();
      g.font = `700 ${END.slS}px Manrope`; g.letterSpacing = '0px';
      const a = 'Lokales Handwerk.', b = ' Direkter Kontakt.';
      const wa = g.measureText(a).width, wb = g.measureText(b).width;
      g.restore();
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
      g.save(); g.translate(CX, END.btn); g.scale(bs, bs);
      additive(() => glow(S_RED, 0, 0, bw * 0.9, 0.35 * bp));
      g.globalAlpha = clamp(bp * 2); g.fillStyle = RED;
      g.beginPath(); g.roundRect(-bw / 2, -bh / 2, bw, bh, 16 * U); g.fill();
      g.restore();
      g.save(); g.translate(CX, END.btn); g.scale(bs, bs);
      text(label, 0, fs * 0.36, { size: fs, weight: 800, color: '#fff', alpha: clamp(bp * 2) });
      g.restore();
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

  // ------------------------------------------------------------ Untertitel
  const CAP = CUES.captions.filter(c => !['v10', 'v11', 'v13'].includes(c.id));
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
  function captionAlpha(t) {
    return Math.max(0, ...CAP.map(c => prog(t, c.t0 - 0.1, c.t0 + 0.2) * (1 - prog(t, c.t1 - 0.1, c.t1 + 0.2))));
  }
  function captions(t) {
    const g = RV.cx();
    const capA = captionAlpha(t);
    if (capA > 0.003) {
      const h0 = PORT ? H * 0.68 : H - 260 * U, h1 = PORT ? H * 0.88 : H;
      const gr = g.createLinearGradient(0, h0, 0, h1);
      gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(PORT ? 0.5 : 1, 'rgba(0,0,0,0.5)'); gr.addColorStop(1, PORT ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,0.5)');
      g.globalAlpha = capA; g.fillStyle = gr; g.fillRect(0, h0, W, h1 - h0); g.globalAlpha = 1;
    }
    const size = (PORT ? 44 : 34) * U;
    const maxW = PORT ? W * 0.84 : W * 0.8;
    const baseY = PORT ? H * 0.80 : H - 68 * U;
    for (const c of CAP) {
      const a = prog(t, c.t0, c.t0 + 0.2) * (1 - prog(t, c.t1 - 0.2, c.t1));
      if (a <= 0.003) continue;
      const lines = wrap(c.text, size, maxW);
      const lh = size * 1.28;
      lines.forEach((l, j) => {
        const y = baseY - (lines.length - 1 - j) * lh;
        text(l, CX, y, { size, weight: 600, alpha: a, color: '#f7f3ef', shadow: 'rgba(0,0,0,0.95)', shadowBlur: 14 * U, shadowY: 2 * U });
      });
    }
  }

  RV.end = { END, endScene, captions, captionAlpha };
})(window.RV);
