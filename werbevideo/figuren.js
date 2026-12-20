/* Renovio – Die Rückkehr. Schattenfiguren: ein 2D-Skelett mit IK für Arme und Beine, gezeichnet als
 * schwarze Silhouette mit Kostüm und Werkzeug (Klempner, Fliesenleger, Maler, Elektriker) und
 * Renovio im Kapuzenumhang. Posen werden als Schlüsselbilder angegeben und weich interpoliert.
 *
 * Figurenmaße in Einheiten der Körpergröße (1 = Sohle bis Scheitel), x nach vorn, y nach unten,
 * Ursprung auf dem Boden unter dem Becken. place = { x, y, s, f }: Bodenpunkt, Größe in Pixeln, Blickrichtung ±1.
 */
'use strict';
(function (RV) {
  const { clamp, lerp, rnd, W, H, canvas } = RV;
  const TAU = Math.PI * 2;

  // ------------------------------------------------------------ Körper
  const B = {
    thigh: 0.245, shin: 0.235, ankle: 0.035,
    torso: 0.29, neck: 0.035, headRx: 0.05, headRy: 0.06,
    upper: 0.168, fore: 0.152,
    rThigh: [0.05, 0.036], rShin: [0.035, 0.025], rUpper: [0.037, 0.028], rFore: [0.03, 0.021], rHand: 0.026,
  };

  // ------------------------------------------------------------ Grundformen
  function capsule(g, x1, y1, r1, x2, y2, r2) {
    const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy);
    g.beginPath();
    if (d <= Math.abs(r1 - r2) + 1e-6) {
      const [x, y, r] = r1 > r2 ? [x1, y1, r1] : [x2, y2, r2];
      g.arc(x, y, r, 0, TAU); g.fill(); return;
    }
    const th = Math.atan2(dy, dx), a = Math.acos(clamp((r1 - r2) / d, -1, 1));
    g.arc(x1, y1, r1, th + a, th - a + TAU);
    g.arc(x2, y2, r2, th - a, th + a);
    g.closePath(); g.fill();
  }
  // geschlossene, weiche Form durch Punkte (Mittelpunkt-Glättung)
  function blob(g, pts) {
    const n = pts.length;
    g.beginPath();
    const m0 = [(pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2];
    g.moveTo(m0[0], m0[1]);
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
    }
    g.closePath(); g.fill();
  }
  function poly(g, pts) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); g.fill(); }
  const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

  // Zwei-Gelenk-IK. bend wählt die Seite des Mittelgelenks (+1 / -1).
  function ik(ax, ay, tx, ty, l1, l2, bend) {
    let dx = tx - ax, dy = ty - ay, d = Math.hypot(dx, dy);
    if (d < 1e-6) { dx = 0; dy = 1; d = 1; }
    const dd = clamp(d, Math.abs(l1 - l2) + 1e-4, (l1 + l2) * 0.9995);
    const ux = dx / d, uy = dy / d;
    const a = Math.acos(clamp((l1 * l1 + dd * dd - l2 * l2) / (2 * l1 * dd), -1, 1)) * bend;
    const [rx, ry] = rot(ux, uy, a);
    return { j: [ax + l1 * rx, ay + l1 * ry], e: [ax + ux * dd, ay + uy * dd] };
  }

  // ------------------------------------------------------------ Posen und Interpolation
  // Pose: h Becken [x,y], l Neigung des Oberkörpers (+ nach vorn), hd Kopfneigung, a Hände [[hinten],[vorn]],
  // f Füße [[hinten],[vorn]], ta Werkzeugwinkel [hinten, vorn] (0 = nach vorn, + nach unten), fa Fußwinkel,
  // eb Ellbogen-Seite, kb Knie-Seite (je ±1, aus dem nächsten Schlüsselbild).
  const NUM = ['hx', 'hy', 'l', 'hd', 'a0x', 'a0y', 'a1x', 'a1y', 'f0x', 'f0y', 'f1x', 'f1y', 'ta0', 'ta1', 'fa0', 'fa1', 'x0', 'x1', 'x2', 'x3'];
  function flat(p) {
    return [p.h[0], p.h[1], p.l || 0, p.hd || 0, p.a[0][0], p.a[0][1], p.a[1][0], p.a[1][1], p.f[0][0], p.f[0][1], p.f[1][0], p.f[1][1],
      (p.ta || [0, 0])[0], (p.ta || [0, 0])[1], (p.fa || [0, 0])[0], (p.fa || [0, 0])[1], ...(p.x || [0, 0, 0, 0]).concat([0, 0, 0, 0]).slice(0, 4)];
  }
  function unflat(v, src) {
    return { h: [v[0], v[1]], l: v[2], hd: v[3], a: [[v[4], v[5]], [v[6], v[7]]], f: [[v[8], Math.min(0, v[9])], [v[10], Math.min(0, v[11])]],
      ta: [v[12], v[13]], fa: [v[14], v[15]], x: [v[16], v[17], v[18], v[19]], eb: src.eb || [1, 1], kb: src.kb || [-1, -1], _n: true };
  }
  // Schlüsselbilder [[t, pose, {e: 'ease'|'lin'}?], ...] → Funktion t ↦ Pose (Hermite mit Zeit-Tangenten)
  function clip(keys, tension = 0.85) {
    const T = keys.map(k => k[0]), P = keys.map(k => flat(k[1])), n = keys.length;
    const M = P.map((p, i) => {
      if (keys[i][2] === 'hold' || i === 0 || i === n - 1) return p.map(() => 0);
      return p.map((_, j) => tension * (P[i + 1][j] - P[i - 1][j]) / (T[i + 1] - T[i - 1]));
    });
    const f = t => {
      if (t <= T[0]) return unflat(P[0], keys[0][1]);
      if (t >= T[n - 1]) return unflat(P[n - 1], keys[n - 1][1]);
      let i = 0; while (t > T[i + 1]) i++;
      const h = T[i + 1] - T[i], s = (t - T[i]) / h;
      const s2 = s * s, s3 = s2 * s;
      const h00 = 2 * s3 - 3 * s2 + 1, h10 = s3 - 2 * s2 + s, h01 = -2 * s3 + 3 * s2, h11 = s3 - s2;
      const v = P[i].map((a, j) => h00 * a + h10 * h * M[i][j] + h01 * P[i + 1][j] + h11 * h * M[i + 1][j]);
      return unflat(v, keys[s < 0.5 ? i : i + 1][1]);
    };
    f.t0 = T[0]; f.t1 = T[n - 1];
    return f;
  }
  // fehlende Felder einer Pose ergänzen (für Posen, die nicht aus clip() kommen)
  function norm(p) {
    if (p._n) return p;
    return { h: p.h, l: p.l || 0, hd: p.hd || 0, a: p.a, f: p.f.map(q => [q[0], Math.min(0, q[1])]), ta: p.ta || [0, 0], fa: p.fa || [0, 0],
      x: p.x || [0, 0, 0, 0], eb: p.eb || [1, 1], kb: p.kb || [-1, -1], _n: true };
  }
  // Pose um kleine Bewegungen ergänzen (Atmen, Wind) – ohne inneren Zustand
  function breathe(p, t, amp = 1) {
    const b = Math.sin(t * 2.1) * 0.004 * amp;
    p = norm(p);
    return { ...p, h: [p.h[0], p.h[1] + b], a: p.a.map(q => [q[0], q[1] + b * 0.6]) };
  }

  // ------------------------------------------------------------ Skelett in Figurenkoordinaten
  function skeleton(pose) {
    const [hx, hy] = pose.h, l = pose.l;
    const up = [Math.sin(l), -Math.cos(l)], fw = [Math.cos(l), Math.sin(l)];
    const at = (u, v) => [hx + fw[0] * u + up[0] * v, hy + fw[1] * u + up[1] * v];   // u nach vorn, v nach oben (Rumpf)
    const sh = [at(-0.018, B.torso * 0.9), at(0.012, B.torso * 0.9)];
    const hips = [at(-0.012, 0.0), at(0.016, 0.0)];
    const neck = at(0.01, B.torso);
    const ha = l + (pose.hd || 0);
    const hup = [Math.sin(ha), -Math.cos(ha)];
    const head = [neck[0] + hup[0] * (B.neck + B.headRy * 0.9), neck[1] + hup[1] * (B.neck + B.headRy * 0.9)];
    const arms = [0, 1].map(k => ik(sh[k][0], sh[k][1], pose.a[k][0], pose.a[k][1], B.upper, B.fore, pose.eb[k]));
    const legs = [0, 1].map(k => ik(hips[k][0], hips[k][1], pose.f[k][0], pose.f[k][1] - B.ankle, B.thigh, B.shin, pose.kb[k]));
    return { at, up, fw, sh, hips, neck, head, ha, arms, legs, l };
  }

  // ------------------------------------------------------------ Werkzeuge (Griff im Ursprung, zeigt nach +x)
  const TOOLS = {
    zange(g) {   // Rohrzange
      capsule(g, -0.035, 0, 0.012, 0.17, 0, 0.014);
      poly(g, [[0.15, -0.018], [0.215, -0.03], [0.235, -0.012], [0.2, 0.0], [0.235, 0.018], [0.21, 0.03], [0.15, 0.02]]);
    },
    kelle(g) {   // Glättkelle / Maurerkelle
      capsule(g, -0.035, 0, 0.013, 0.03, 0, 0.011);
      capsule(g, 0.03, 0, 0.006, 0.05, -0.02, 0.006);
      poly(g, [[0.04, -0.022], [0.15, -0.05], [0.16, -0.02], [0.05, -0.012]]);
    },
    roller(g) {  // Farbroller an der Verlängerungsstange
      capsule(g, -0.14, 0, 0.009, 0.4, 0, 0.008);
      capsule(g, 0.4, 0, 0.006, 0.44, -0.04, 0.006);
      capsule(g, 0.44, -0.04, 0.006, 0.47, -0.04, 0.006);
      capsule(g, 0.47, -0.11, 0.026, 0.47, 0.03, 0.026);
    },
    pinsel(g) {
      capsule(g, -0.04, 0, 0.011, 0.06, 0, 0.012);
      poly(g, [[0.06, -0.022], [0.085, -0.026], [0.13, -0.03], [0.13, 0.03], [0.085, 0.026], [0.06, 0.022]]);
    },
    fliese(g) {  // eine Fliese in der Hand
      poly(g, [[-0.01, -0.06], [0.1, -0.06], [0.1, 0.05], [-0.01, 0.05]]);
    },
  };
  // Spitze des Werkzeugs (für Effekte), in Werkzeugkoordinaten
  const TOOL_TIP = { zange: [0.22, 0], kelle: [0.15, -0.035], roller: [0.47, -0.04], pinsel: [0.13, 0], fliese: [0.05, 0] };

  // ------------------------------------------------------------ Kopfbedeckungen (im Kopfsystem: x nach vorn, y nach unten)
  function headShape(g, kind, t, wind) {
    const rx = B.headRx, ry = B.headRy;
    // Kopf im Profil: Ellipse, Nase, Kinn
    g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); g.fill();
    if (kind !== 'kapuze') {
      poly(g, [[rx * 0.75, -ry * 0.15], [rx * 1.28, ry * 0.12], [rx * 0.86, ry * 0.3]]);     // Nase
      blob(g, [[rx * 0.35, ry * 0.55], [rx * 0.95, ry * 0.62], [rx * 0.8, ry * 1.0], [rx * 0.1, ry * 1.0]]);   // Kinn
    }
    switch (kind) {
      case 'muetze':   // Strickmütze
        blob(g, [[-rx * 1.12, -ry * 0.05], [-rx * 1.05, -ry * 1.05], [0, -ry * 1.45], [rx * 1.0, -ry * 1.0], [rx * 1.1, -ry * 0.25]]);
        capsule(g, -rx * 1.1, -ry * 0.2, ry * 0.2, rx * 1.05, -ry * 0.32, ry * 0.2);
        break;
      case 'tuch': {   // Kopftuch mit Knoten und flatternden Enden
        blob(g, [[-rx * 1.08, -ry * 0.1], [-rx * 0.95, -ry * 1.05], [0, -ry * 1.22], [rx * 0.95, -ry * 0.95], [rx * 1.08, -ry * 0.35]]);
        const kx = -rx * 1.05, ky = -ry * 0.35;
        g.beginPath(); g.arc(kx, ky, ry * 0.2, 0, TAU); g.fill();
        for (let k = 0; k < 2; k++) {
          const ph = t * (9 + k * 2.3) + k;
          const L = ry * (1.2 + 0.25 * k), sw = (0.35 + 0.25 * wind) * Math.sin(ph) * ry;
          const ex = kx - L * (0.75 + 0.4 * wind), ey = ky + L * (0.55 - 0.45 * wind) + sw;
          g.beginPath(); g.moveTo(kx, ky - ry * 0.1);
          g.quadraticCurveTo(kx - L * 0.5, ky + sw * 0.5 - ry * 0.12, ex, ey);
          g.quadraticCurveTo(kx - L * 0.45, ky + sw * 0.4 + ry * 0.12, kx, ky + ry * 0.12);
          g.closePath(); g.fill();
        }
        break;
      }
      case 'kappe':    // Malerkappe mit kurzem Schirm
        blob(g, [[-rx * 1.06, -ry * 0.2], [-rx * 0.95, -ry * 1.05], [0, -ry * 1.25], [rx * 0.95, -ry * 1.0], [rx * 1.05, -ry * 0.35]]);
        poly(g, [[rx * 0.6, -ry * 0.45], [rx * 1.85, -ry * 0.28], [rx * 1.85, -ry * 0.18], [rx * 0.6, -ry * 0.25]]);
        break;
      case 'helm':     // Bauhelm mit Krempe
        blob(g, [[-rx * 1.18, -ry * 0.25], [-rx * 1.1, -ry * 1.1], [0, -ry * 1.55], [rx * 1.1, -ry * 1.1], [rx * 1.2, -ry * 0.25]]);
        capsule(g, -rx * 1.45, -ry * 0.32, ry * 0.09, rx * 1.65, -ry * 0.36, ry * 0.09);
        break;
      case 'kapuze': { // tiefe Kapuze, Spitze fällt nach hinten
        const fl = Math.sin(t * 2.3) * 0.06 + wind * 0.2;
        poly(g, [[rx * 1.2, ry * 1.05], [rx * 1.38, ry * 0.2], [rx * 1.48, -ry * 0.55], [rx * 1.05, -ry * 1.1], [rx * 0.2, -ry * 1.42],
          [-rx * 0.8, -ry * 1.38], [-rx * (1.75 + fl), -ry * (1.55 + fl * 0.5)], [-rx * (1.45 + fl * 0.6), -ry * 0.7], [-rx * 1.55, ry * 0.3],
          [-rx * 1.45, ry * 1.55], [-rx * 0.4, ry * 1.75], [rx * 0.5, ry * 1.45]]);
        blob(g, [[rx * 1.3, -ry * 0.6], [rx * 0.4, -ry * 1.35], [-rx * 0.9, -ry * 1.3], [-rx * 1.45, -ry * 0.2], [-rx * 1.3, ry * 1.2], [rx * 0.3, ry * 1.4], [rx * 1.25, ry * 0.6]]);
        break;
      }
    }
  }

  // ------------------------------------------------------------ Figuren
  const CH = {
    klempner: { hat: 'muetze', tools: [null, 'zange'], bulk: 1.08, belt: 'tasche' },
    fliesenleger: { hat: 'tuch', tools: [null, 'kelle'], bulk: 1.04, pads: true },
    maler: { hat: 'kappe', tools: [null, 'roller'], bulk: 1.0, rag: true },
    elektriker: { hat: 'helm', tools: [null, null], bulk: 1.03, belt: 'werkzeug', coil: true },
    renovio: { hat: 'kapuze', tools: [null, null], bulk: 0.98, cloak: true },
  };

  function drawLimb(g, a, j, e, r1, rj, r2) {
    capsule(g, a[0], a[1], r1, j[0], j[1], rj);
    capsule(g, j[0], j[1], rj * 0.98, e[0], e[1], r2);
  }

  // Umhang (Renovio): Rückenteil im Wind und vorderer Mantel bis zu den Schienbeinen
  function cloak(g, S, pose, t, wind, part) {
    const sw = [S.sh[0][0] - 0.02, S.sh[0][1] - 0.01];
    const k0 = S.legs[0].j, k1 = S.legs[1].j;
    if (part === 'back') {
      const n = 9, top = S.at(-0.07, B.torso * 0.97);
      const hemY = -0.05;
      const pts = [[S.neck[0] + 0.02, S.neck[1] + 0.01]];
      // Hinterkante: hängt nach unten, weht nach hinten
      for (let i = 1; i <= n; i++) {
        const u = i / n;
        const flap = Math.sin(t * 3.1 - u * 3.2) * 0.035 * u + Math.sin(t * 5.3 - u * 5.1 + 1.3) * 0.015 * u;
        const x = top[0] - (0.035 + 0.24 * wind) * u - 0.02 * u * u + flap * (0.6 + wind);
        const y = lerp(top[1], hemY, u) + (wind * 0.12) * u * u * -1;
        pts.push([x, y]);
      }
      // Saum
      const bx = pts[pts.length - 1][0], by = pts[pts.length - 1][1];
      const fx = Math.min(k0[0], k1[0]) - 0.02;
      for (let i = 1; i <= 6; i++) {
        const u = i / 6;
        pts.push([lerp(bx, fx, u), by + Math.sin(u * 7 + t * 4) * 0.012 - 0.012 * Math.sin(u * Math.PI)]);
      }
      pts.push([fx, S.hips[1][1] - 0.05], sw);
      blob(g, pts);
    } else {
      // vorderer Mantel: zwei Schöße, die den Oberschenkeln folgen (offen, wenn die Beine auseinandergehen)
      const fl = Math.sin(t * 3.7) * 0.012;
      poly(g, [S.at(-0.07, B.torso * 0.95), S.at(-0.088, 0.05), [k0[0] - 0.075 - 0.05 * wind + fl, k0[1] + 0.12], [k0[0] + 0.035, k0[1] + 0.13], S.hips[0]]);
      poly(g, [S.at(0.07, B.torso * 0.95), S.at(0.092, 0.02), [k1[0] + 0.075 + fl, k1[1] + 0.11], [k1[0] - 0.04, k1[1] + 0.13], S.hips[1]]);
      blob(g, [S.at(-0.08, B.torso * 0.98), S.at(-0.09, 0.0), S.at(0.0, -0.06), S.at(0.095, 0.0), S.at(0.085, B.torso * 0.98)]);
    }
  }

  function torsoShape(g, S, bulk) {
    const k = bulk;
    const pts = [[-0.07, -0.025], [-0.085, 0.06], [-0.062, 0.15], [-0.072, 0.24], [-0.05, 0.292], [0.0, 0.305],
      [0.06, 0.285], [0.086 * k, 0.215], [0.07 * k, 0.15], [0.074 * k, 0.07], [0.066, -0.025], [0.0, -0.05]].map(([u, v]) => S.at(u * k, v));
    blob(g, pts);
  }

  // Figur in Figurenkoordinaten zeichnen (Kontext ist bereits transformiert)
  function drawBody(g, ch, pose, t, o) {
    const S = skeleton(pose);
    const bulk = ch.bulk || 1, wind = o.wind ?? 0.3;
    const [far, near] = [0, 1];
    const legR = (r, i) => r * bulk * (ch.cloak && i === 0 ? 1 : 1);
    // Umhang hinten
    if (ch.cloak) cloak(g, S, pose, t, wind, 'back');
    // hinterer Arm mit Werkzeug
    const arm = k => {
      const A = S.arms[k], sh = S.sh[k];
      drawLimb(g, sh, A.j, A.e, B.rUpper[0] * bulk, B.rUpper[1] * bulk, B.rFore[1] * bulk);
      const ta = pose.ta[k];
      g.beginPath(); g.ellipse(A.e[0], A.e[1], B.rHand * 1.15, B.rHand * 0.95, ta, 0, TAU); g.fill();
      const tool = (o.tools || ch.tools)[k];
      if (tool) { g.save(); g.translate(A.e[0], A.e[1]); g.rotate(ta); TOOLS[tool](g); g.restore(); }
    };
    const leg = k => {
      const L = S.legs[k], hp = S.hips[k];
      drawLimb(g, hp, L.j, L.e, legR(B.rThigh[0], k), legR(B.rThigh[1], k), legR(B.rShin[1], k));
      // Schuh
      const fa = pose.fa[k];
      g.save(); g.translate(L.e[0], L.e[1]); g.rotate(fa);
      blob(g, [[-0.035, -0.02], [-0.03, 0.028], [0.08, 0.032], [0.1, 0.012], [0.06, -0.012], [0.01, -0.03]]);
      g.restore();
      if (ch.pads) { g.beginPath(); g.ellipse(L.j[0] + 0.022, L.j[1] + 0.005, 0.03, 0.038, 0, 0, TAU); g.fill(); }
    };
    arm(far); leg(far);
    // Rumpf, Hals, Kopf
    torsoShape(g, S, bulk);
    capsule(g, S.neck[0] - 0.012, S.neck[1] + 0.01, 0.03, S.head[0] - 0.008, S.head[1] + 0.02, 0.026);
    g.save(); g.translate(S.head[0], S.head[1]); g.rotate(S.ha); headShape(g, ch.hat, t, wind); g.restore();
    // Gürtel, Tasche, Kabelrolle, Lappen
    if (ch.belt) {
      const b0 = S.at(-0.08, 0.02), b1 = S.at(0.08, 0.035);
      capsule(g, b0[0], b0[1], 0.018, b1[0], b1[1], 0.018);
      if (ch.belt === 'tasche') { const p = S.at(-0.1, -0.02); blob(g, [[p[0] - 0.035, p[1] - 0.05], [p[0] + 0.03, p[1] - 0.05], [p[0] + 0.035, p[1] + 0.04], [p[0] - 0.04, p[1] + 0.045]]); }
      else { const p = S.at(-0.06, -0.01); capsule(g, p[0], p[1], 0.012, p[0] - 0.02, p[1] + 0.1, 0.008); const q = S.at(0.05, 0.0); capsule(g, q[0], q[1], 0.01, q[0] + 0.012, q[1] + 0.085, 0.006); }
    }
    if (ch.coil) { const c = S.at(-0.035, B.torso * 0.78); g.save(); g.lineWidth = 0.016; g.strokeStyle = g.fillStyle; g.beginPath(); g.ellipse(c[0], c[1], 0.07, 0.05, S.l + 0.5, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(c[0] + 0.005, c[1] + 0.004, 0.06, 0.042, S.l + 0.5, 0, TAU); g.stroke(); g.restore(); }
    if (ch.rag) { const p = S.at(-0.075, 0.0), sw = Math.sin(t * 4.2) * 0.012; blob(g, [[p[0], p[1] - 0.02], [p[0] - 0.035 + sw, p[1] + 0.04], [p[0] - 0.02 + sw, p[1] + 0.11], [p[0] + 0.01, p[1] + 0.03]]); }
    if (ch.cloak) cloak(g, S, pose, t, wind, 'front');
    leg(near); arm(near);
    return S;
  }

  // ------------------------------------------------------------ Weltkoordinaten der Gelenke (für Effekte)
  function toWorld(place, p) { return [place.x + place.f * p[0] * place.s, place.y + p[1] * place.s]; }
  function joints(ch, pose, place) {
    if (typeof ch === 'string') ch = CH[ch];
    pose = norm(pose);
    const S = skeleton(pose), w = p => toWorld(place, p);
    const tip = k => {
      const tool = ch.tools[k];
      if (!tool) return w(S.arms[k].e);
      const [tx, ty] = TOOL_TIP[tool], [rx, ry] = rot(tx, ty, pose.ta[k]);
      return w([S.arms[k].e[0] + rx, S.arms[k].e[1] + ry]);
    };
    return {
      hip: w(pose.h), chest: w(S.at(0.02, B.torso * 0.72)), neck: w(S.neck), head: w(S.head),
      hands: [w(S.arms[0].e), w(S.arms[1].e)], elbows: [w(S.arms[0].j), w(S.arms[1].j)],
      feet: [w(S.legs[0].e), w(S.legs[1].e)], knees: [w(S.legs[0].j), w(S.legs[1].j)], tips: [tip(0), tip(1)],
    };
  }

  // ------------------------------------------------------------ Zeichnen mit Lichtsaum und Auflösen
  const POOL = [];
  function off(k) { if (!POOL[k]) { const c = canvas(W, H); POOL[k] = { c, g: c.getContext('2d', { willReadFrequently: false }) }; } return POOL[k]; }
  let poolDepth = 0;
  // Rauschfeld fürs Auflösen (fest, damit jedes Bild für sich berechnet werden kann)
  const NOISE = (() => {
    const n = 256, a = new Float32Array(n * n);
    const v = (x, y) => rnd(((x & 63) * 73 + (y & 63) * 151) % 9973, 7);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      let s = 0, amp = 0.5, f = 1 / 32;
      for (let o = 0; o < 4; o++) {
        const fx = x * f, fy = y * f, ix = Math.floor(fx), iy = Math.floor(fy), ux = fx - ix, uy = fy - iy;
        const sx = ux * ux * (3 - 2 * ux), sy = uy * uy * (3 - 2 * uy);
        const a00 = v(ix, iy), a10 = v(ix + 1, iy), a01 = v(ix, iy + 1), a11 = v(ix + 1, iy + 1);
        s += amp * lerp(lerp(a00, a10, sx), lerp(a01, a11, sx), sy);
        amp *= 0.5; f *= 2;
      }
      a[y * n + x] = s / 0.9375;
    }
    return { n, a };
  })();

  /**
   * figure(g, ch, pose, place, o)
   * o.color: Füllfarbe (Standard fast schwarz), o.halo: [rgb, alpha, blur in px], o.t: Zeit (Wind, Flattern),
   * o.wind: 0..1, o.dissolve: 0..1 (zerfällt in Glut; o.dissolveTopFirst: Kopf zuerst, Standard), o.alpha
   */
  function figure(g, chName, pose, place, o = {}) {
    const ch = typeof chName === 'string' ? CH[chName] : chName;
    pose = norm(pose);
    const alpha = o.alpha ?? 1;
    if (alpha <= 0.003) return null;
    const s = place.s;
    // Begrenzungsrechteck in Pixeln
    const bx0 = Math.floor(place.x - s * 1.35), by0 = Math.floor(place.y - s * 1.8), bw = Math.ceil(s * 2.7), bh = Math.ceil(s * 2.0);
    const x0 = clamp(bx0, 0, W), y0 = clamp(by0, 0, H), x1 = clamp(bx0 + bw, 0, W), y1 = clamp(by0 + bh, 0, H);
    if (x1 <= x0 || y1 <= y0) return null;
    const L = off(poolDepth++);
    try {
      const q = L.g;
      q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.filter = 'none'; q.shadowColor = 'transparent';
      q.clearRect(x0, y0, x1 - x0, y1 - y0);
      q.setTransform(place.f * s, 0, 0, s, place.x, place.y);
      q.fillStyle = o.color || '#0b0709'; q.strokeStyle = q.fillStyle; q.lineJoin = 'round'; q.lineCap = 'round';
      drawBody(q, ch, pose, o.t || 0, o);
      q.setTransform(1, 0, 0, 1, 0, 0);
      if (o.dissolve > 0) dissolveMask(q, x0, y0, x1, y1, o.dissolve, place, o.dissolveTopFirst ?? true);
      if (o.rim) rimLight(q, L, x0, y0, x1, y1, o.rim);
      g.save();
      g.globalAlpha = alpha;
      if (o.halo && o.halo[1] > 0.003) {
        const [rgb, a, blur] = o.halo;
        g.shadowColor = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${clamp(a)})`; g.shadowBlur = blur;
      }
      g.drawImage(L.c, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0);
      g.restore();
    } finally { poolDepth--; }
    return joints(ch, pose, place);
  }

  // farbiger Lichtsaum auf der Seite zur Lichtquelle: Kopie der Figur, verschoben, mit der Figur ausgestanzt
  function rimLight(q, L, x0, y0, x1, y1, rim) {
    const [rgb, a, dx, dy] = rim;
    const R = off(poolDepth++);
    try {
      const r = R.g;
      r.setTransform(1, 0, 0, 1, 0, 0); r.globalAlpha = 1; r.globalCompositeOperation = 'source-over';
      r.clearRect(x0, y0, x1 - x0, y1 - y0);
      r.drawImage(L.c, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0);
      r.globalCompositeOperation = 'source-in'; r.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},1)`; r.fillRect(x0, y0, x1 - x0, y1 - y0);
      r.globalCompositeOperation = 'destination-out';
      r.drawImage(L.c, x0, y0, x1 - x0, y1 - y0, x0 - dx, y0 - dy, x1 - x0, y1 - y0);
      r.globalCompositeOperation = 'source-over';
      q.save(); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = a;
      q.drawImage(R.c, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0);
      q.restore();
    } finally { poolDepth--; }
  }

  // Auflösen: Pixel verschwinden nach Rauschen und Höhe, am Rand glühen sie rot
  function dissolveMask(q, x0, y0, x1, y1, p, place, topFirst = true) {
    const w = x1 - x0, h = y1 - y0;
    const img = q.getImageData(x0, y0, w, h), d = img.data;
    const N = NOISE, sc = 256 / Math.max(48, place.s * 0.6);
    const top = place.y - place.s * 1.15, span = place.s * 1.2;
    for (let y = 0; y < h; y++) {
      const gy = clamp(((y0 + y) - top) / span);            // 0 oben, 1 unten
      const row = (Math.floor((y0 + y) * sc) & 255) * 256;
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (d[i + 3] === 0) continue;
        const nz = N.a[row + (Math.floor((x0 + x) * sc) & 255)];
        const v = nz * 0.55 + (topFirst ? gy : 1 - gy) * 0.45;   // oben (oder unten) zuerst
        const th = p * 1.25 - 0.1;
        if (v < th - 0.02) { d[i + 3] = 0; continue; }
        if (v < th + 0.05) {                                 // glühender Rand
          const k = 1 - (v - (th - 0.02)) / 0.07;
          d[i] = Math.round(lerp(d[i], 255, k)); d[i + 1] = Math.round(lerp(d[i + 1], 96, k)); d[i + 2] = Math.round(lerp(d[i + 2], 64, k));
        }
      }
    }
    q.putImageData(img, x0, y0);
  }

  RV.fig = { B, CH, TOOLS, TOOL_TIP, capsule, blob, poly, rot, ik, clip, breathe, norm, skeleton, figure, joints, toWorld, NOISE };
})(window.RV);
