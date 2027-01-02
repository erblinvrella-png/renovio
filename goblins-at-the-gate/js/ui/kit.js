/* Helpers for everything made of HTML: elements, buttons, wooden sheets, and little pictures painted like the board. */
(function () {
  'use strict';
  const A = LS.paint, R = LS.rig, { INK, piece, fill, line, disc, light, dark, canvas } = A;
  const ui = LS.ui = { rem: 16, live: [], touch: typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches };
  const dpr = () => Math.min(3, window.devicePixelRatio || 1);

  /* h('div.card.big', {onclick}, child, 'text', [more]) */
  const h = ui.h = (sel, attrs, ...kids) => {
    const [tag, ...cls] = sel.split('.'), e = document.createElement(tag || 'div');
    if (cls.length) e.className = cls.join(' ');
    if (attrs && (attrs.nodeType || Array.isArray(attrs) || typeof attrs !== 'object')) { kids.unshift(attrs); attrs = null; }
    for (const k in attrs) {
      const v = attrs[k];
      if (v === undefined || v === null || v === false) continue;
      if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k === 'style') for (const p in v) e.style.setProperty(p, v[p]);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat(9)) if (c !== null && c !== undefined && c !== false) e.append(c.nodeType ? c : String(c));
    return e;
  };

  const tap = (fn, sound = 'tap') => ev => { LS.audio.start(); if (sound) LS.audio.sfx(sound); fn(ev); };
  ui.icon = (name, rem, o) => LS.icon(name, Math.max(8, Math.round(rem * ui.rem)), { css: rem + 'rem', ...o });
  /* A plank with a word on it. cls: go (green), red, plain (wood), wide, huge */
  ui.btn = (label, fn, o = {}) => h('button.btn' + (o.cls ? '.' + o.cls : ''), { type: 'button', onclick: tap(fn, o.sound), disabled: o.disabled }, h('span', o.icon && ui.icon(o.icon, o.iconSize || 2), h('b', label)));
  /* A round button with a picture on it */
  ui.token = (icon, label, fn, o = {}) => h('button.token' + (o.cls ? '.' + o.cls : ''), { type: 'button', 'aria-label': label, title: label + (o.key && !ui.touch ? ' (' + o.key + ')' : ''), onclick: tap(fn, o.sound), disabled: o.disabled }, ui.icon(icon, o.size || 2.4), o.key && h('kbd', o.key), o.badge ? h('em.badge', o.badge) : null);

  /* ---- Pictures. Each is painted once per size and then copied. ---- */
  const shelf = new Map();
  function picture(key, rem, hr, paint, cls = 'pic', who = null) {
    const d = dpr() * 1.15, w = Math.ceil(rem * ui.rem * d), hh = Math.ceil(hr * ui.rem * d), id = key + '|' + w + 'x' + hh; let src = shelf.get(id);
    if (!src) { if (shelf.size > 260) shelf.clear(); src = A.canvas(w, hh); paint(src.getContext('2d'), w, hh); shelf.set(id, src);
      const towers = key[0] === 't' && !LS.pic.full; if (towers || who && !who.every(LS.coat.has)) { const late = src.late = []; Promise.all([towers ? LS.pic.more() : 0, who ? LS.coat.need(who) : 0]).then(() => { src.late = null; if (towers) for (const q of [...tight.keys()]) if (q[0] === 't') tight.delete(q); for (const k of [src, ...late]) { const c = k.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, hh); if (k === src) paint(c, w, hh); else c.drawImage(src, 0, 0); } }); } // once more when the paint of those in the picture, or the picture of the tower, has come
    }
    const k = A.canvas(w, hh); k.getContext('2d').drawImage(src, 0, 0); if (src.late) src.late.push(k); k.className = cls; k.style.width = rem + 'rem'; k.style.height = hr + 'rem'; k.setAttribute('aria-hidden', 'true'); return k;
  }
  /* The part of a drawing that is really painted, measured once */
  const tight = new Map();
  function measure(key, box, u, draw) {
    let t = tight.get(key); if (t) return t;
    const k = A.canvas(box.w * u, box.h * u), c = k.getContext('2d', { willReadFrequently: true });
    c.scale(u, u); c.translate(-box.x, -box.y); draw(c);
    const d = c.getImageData(0, 0, k.width, k.height).data; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (let y = 0; y < k.height; y++) for (let x = 0; x < k.width; x++) if (d[(y * k.width + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    t = x1 < 0 ? box : { x: box.x + x0 / u - 1, y: box.y + y0 / u - 1, w: (x1 - x0) / u + 4, h: (y1 - y0) / u + 4 };
    tight.set(key, t); return t;
  }
  ui.measure = measure;
  const pose = ui.pose = (a, anim = 'idle', k = 0) => a.pose ? a.pose(anim, k) : R.pose(anim, k, a), count = ui.count = (a, anim) => (a.frames && a.frames[anim]) || R.FRAMES[anim];
  /* A whole figure, fitted into the square */
  function fitted(c, w, hh, key, art, p, o = {}) {
    const t = measure(key, art.box, .5, g => art.draw(g, p, 0)), pad = o.pad ?? .05, u = Math.min(w * (1 - pad * 2) / t.w, hh * (1 - pad * 2) / t.h), s = LS.still(art, u, Math.max(1, w * .022) * A.RIM, p, !o.flat), x = w / 2 - (t.x + t.w / 2) * u - s.ox, y = hh / 2 - (t.y + t.h / 2) * u - s.oy;
    const q = o.flat ? A.tint(s.img, o.flat) : s.img; c.drawImage(q, x, y); A.free(q); A.free(s.img);
  }
  const flyer = id => LS.foes[id].fly;
  ui.foePic = (id, rem, o = {}) => picture('f' + id + (o.flat || ''), rem, rem, (c, w, hh) => { const a = LS.foeArt[id], p = pose(a, flyer(id) ? 'walk' : 'idle', flyer(id) ? .1 : 0); fitted(c, w, hh, 'f' + id, a, p, o); }, 'pic', ['foeArt.' + id]);
  /* Head and shoulders: [centre x, centre y, width], in drawing units */
  const FACE = { maren: [4, -77, 74], wren: [2, -81, 78], barley: [4, -69, 72], ottoline: [3, -81, 80], isolde: [6, -77, 78], goran: [4, -69, 82], pip: [10, -72, 88], vesna: [2, -80, 78], granny: [6, -74, 88], piper: [4, -80, 84], bruna: [8, -83, 90], tock: [2, -81, 82], cinder: [18, -52, 88], cinder1: [20, -68, 96], cinder2: [22, -84, 104], sable: [4, -76, 74], alder: [2, -90, 102] };
  function bust(key, art, id, face, rem, o) {
    return picture(key + id + (o.flat || ''), rem, rem, (c, w) => { const [x, y, W] = FACE[id] || FACE[face] || [2, -66, 74], u = w / W, p = pose(art), s = LS.still(art, u, Math.max(1, w * .02) * A.RIM, p); const q = o.flat ? A.tint(s.img, o.flat) : s.img; c.drawImage(q, w / 2 - x * u - s.ox, w / 2 - y * u - s.oy); A.free(q); A.free(s.img); }, 'pic', [LS.coat.name(art)]);
  }
  /* A hero as it looks at this level; without o.lv at the level it has now */
  ui.heroPic = (id, rem, o = {}) => { const look = LS.heroLook(id, o.lv || LS.save.hero(id).lv); return bust('h', LS.heroArt[look], look, id, rem, o); };
  ui.troopPic = (id, rem, o = {}) => bust('s', LS.troopArt[id], id, id, rem, o);
  /* A tower is many parts and a crew: measured once at board size, then drawn to fit */
  function tower(c, u, x, y, type, lv, m) {
    const k = u / LS.TU, still = { t: .4, kick: 0, open: 0, load: 1, face: 1, aim: .5, beam: 0, away: 0 };
    LS.towerDraw({
      g: c, still: (key, box, unit, draw, rim) => A.cutout(box, unit, 1, draw, { rim: (rim ?? 1) * k }), put: (s, px, py, o) => LS.View.prototype.put.call({ c }, s, px, py, o),
      frame: (id, anim, i) => { const a = LS.troopArt[id], p = pose(a, anim, i / count(a, anim)); return LS.still(a, LS.CREW * k, k * A.RIM, p, true); }
    }, u, x, y, type, lv, m, still);
  }
  ui.towerPic = (type, lv, m, rem) => picture('t' + type + lv + m, rem, rem, (c, w, hh) => {
    const t = measure('t' + type + lv + m, { x: -110, y: -250, w: 220, h: 300 }, 1, g => tower(g, LS.TU, 0, 0, type, lv, m)), k = Math.min(w * .96 / t.w, hh * .96 / t.h);
    tower(c, LS.TU * k, w / 2 - (t.x + t.w / 2) * k, hh / 2 - (t.y + t.h / 2) * k, type, lv, m);
  }, 'pic', LS.towerArt[type].crew ? [...new Set(LS.towerCrew(type, lv, m).map(q => 'troopArt.' + q.art))] : null);
  /* A small picture of a whole battlefield: a level by its number, or any map */
  ui.mapPic = (n, rem) => { const M = typeof n === 'number' ? LS.maps[n] : n; return picture('m' + M.id + M.seed, rem, rem * .5625, (c, w, hh) => { const b = LS.board.paint(M, .5), W = b.W, k = b.img.width / W.w; c.drawImage(b.img, -W.x0 * k, -W.y0 * k, 1280 * k, 720 * k, 0, 0, w, hh); for (const q of b.live) { const s = q.spr, z = w / 1280; c.save(); c.translate(q.x * z, q.y * z); c.scale(q.m * z, z); c.drawImage(s.img, -s.ox, -s.oy, s.w, s.h); c.restore(); } const D = LS.gate[M.gate || (M.finale ? 'beacon' : 'house')], [x, y] = M.goal, s = A.cutout(D.box, .8 * w / 1280, 1, g => D.draw(g, 0), { rim: 1 }); c.drawImage(s.img, x * w / 1280 - s.ox, y * w / 1280 - s.oy); A.free(s.img); b.free(); }); };

  /* No more moving pictures in this part of the page, or in all of it */
  ui.quit = part => { ui.live = ui.live.filter(q => { if (part && !part.contains(q.k)) return true; if (q.free) q.free(); return false; }); };
  /* A living figure: breathes, stretches now and then, and strikes when you tap it. Until all its parts are painted a picture stands in for it. */
  ui.puppet = (a, rem, o = {}) => {
    const hr = o.h || rem, d = Math.min(2, dpr()), k = A.canvas(rem * ui.rem * d, hr * ui.rem * d), c = k.getContext('2d'), base = o.fly ? 'walk' : 'idle', t = measure('p' + o.key, a.box, .5, g => a.draw(g, pose(a, base), 0)), u = Math.min(k.height * .8 / t.h, k.width * .84 / t.w), who = new LS.Solo(a, u, 2 * d), rate = o.fly ? LS.FLAP[o.key] || 1.7 : .85;
    const x = k.width / 2 - (t.x + t.w / 2) * u, y = k.height * .9 - (o.fly ? k.height * .1 + (t.y + t.h) * u : 0); let time = 0, rest = 0, hit = -1, move = 'attack', turn = -1, was = null; const high = k.height * .09, veil = c.createLinearGradient(0, 0, 0, high); veil.addColorStop(0, '#000'); veil.addColorStop(1, 'rgba(0,0,0,0)'); // light that shines on beyond the picture fades out there
    const show = fn => { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, k.width, k.height); c.fillStyle = 'rgba(6,4,12,.46)'; c.beginPath(); c.ellipse(k.width / 2, k.height * .905, Math.min(k.width * .36, t.w * u * .4), k.height * .034, 0, 0, Math.PI * 2); c.fill(); fn(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-out'; c.fillStyle = veil; c.fillRect(0, 0, k.width, high); c.globalCompositeOperation = 'source-over'; };
    const q = { k, tick(dt) {
      if (who.there) { time += dt; if (hit >= 0) { rest = 0; if ((hit += dt / (move === 'attack' ? .62 : .95)) >= 1) hit = -1; } else if ((rest += dt) > 8) rest = 0; } const look = rest > 6.4 && !o.fly;
      if (who.act(hit >= 0 ? move : look ? 'fidget' : base, hit >= 0 ? hit : look ? (rest - 6.4) / 1.6 : time * rate % 1, dt, undefined, who.there || was ? 7 : 1)) { if (was) { A.free(was.img); was = null; } show(() => who.lay(c, x, y)); } else if (!was && !LS.coat.pending(a)) { was = LS.still(a, u, 2 * d, pose(a, base), true); show(() => c.drawImage(was.img, x - was.ox, y - was.oy)); }
    }, free() { who.free(); if (was) A.free(was.img); } };
    k.className = 'pic puppet'; k.style.width = rem + 'rem'; k.style.height = hr + 'rem'; k.addEventListener('click', () => { if (hit < 0) { hit = 0; move = !o.special ? 'attack' : ['attack', 'special', 'own'][++turn % 3]; LS.audio.sfx(o.sound || 'steel'); } }); q.tick(0); ui.live.push(q); return k;
  };

  /* ---- The name of the game ---- */
  /* Letters hewn out of iron: moonlight on the upper edges, the fire of the siege from below, blood on three of them. Where the O belongs a goblin looks through a ring of spikes. */
  ui.logo = rem => picture('logo', rem, rem * .5, (c, W) => {
    const u = W / 720, B = LS.board, r = LS.util.rng(31), set = g => { g.scale(u, u); g.translate(20, 4); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; }, sheet = () => { const k = canvas(W, W * .5); set(k.getContext('2d')); return k; }, font = px => `700 ${px}px ${LS.FONT}`; set(c);
    const word = [['G', 176], ['O', 0], ['B', 150], ['L', 146], ['I', 146], ['N', 150], ['S', 176]], gap = -3; let total = 0; for (const q of word) { c.font = font(q[1]); q[2] = q[1] ? c.measureText(q[0]).width : 116; total += q[2] + gap; }
    let x = 340 - total / 2; const at = word.map(([ch, px, w]) => { const cx = x + w / 2, k = (cx - 340) / 340; x += w + gap; return { ch, px, w, x: cx, y: 158 + k * k * 34, a: k * .13 }; }), face = at[1], ox = face.x + 3, oy = face.y - 53;
    const each = (g, fn) => { for (const q of at) if (q.px) { g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.font = font(q.px); fn(q); g.restore(); } };
    const goblin = () => { c.save(); c.translate(face.x, face.y - 52); c.rotate(face.a); c.scale(2.72, 2.72); LS.foeKit.gobFace(c, R.air({ anim: 'idle', k: 0, s: 0, c: 0, sway: 0, tilt: 0, nod: 0, open: .9, blink: 0, ko: 0 })); c.restore(); };
    // the ring, its spikes, and what waits in the dark behind it
    const spikes = (n, L, w, col) => { c.fillStyle = col; for (let i = 0; i < n; i++) { const a = (i + .5) / n * Math.PI * 2, q = w / 60; c.beginPath(); c.moveTo(ox + Math.cos(a - q) * 60, oy + Math.sin(a - q) * 56); c.lineTo(ox + Math.cos(a) * L, oy + Math.sin(a) * (L - 4)); c.lineTo(ox + Math.cos(a + q) * 60, oy + Math.sin(a + q) * 56); c.fill(); } };
    c.strokeStyle = INK; for (let d = 17; d >= 0; d -= 2) each(c, q => { c.lineWidth = 29; c.strokeText(q.ch, 0, d); }); c.fillStyle = INK; for (let d = 0; d <= 15; d += 3) { c.beginPath(); c.ellipse(ox, oy + d, 74, 68, face.a, 0, 7); c.fill(); } spikes(14, 98, 12, INK); spikes(14, 91, 7.6, '#7b838b');
    for (const [col, R0, y] of [['#6e2a12', 68, 9], ['#2c3036', 68, 3], ['#6c747c', 67, 0], ['#a4adb4', 64, -1.6], ['#3d434a', 60, .6], [INK, 55, .6]]) { c.fillStyle = col; c.beginPath(); c.ellipse(ox, oy + y, R0, R0 - 5, face.a, 0, 7); c.fill(); } const pit = c.createRadialGradient(ox, oy + 40, 4, ox, oy + 20, 74); pit.addColorStop(0, '#a83e16'); pit.addColorStop(.6, '#3a130d'); pit.addColorStop(1, '#0d0709'); c.fillStyle = pit; c.beginPath(); c.ellipse(ox, oy + .6, 53, 48, face.a, 0, 7); c.fill(); goblin();
    // the depth of the letters, glowing at the foot
    for (let d = 14; d >= 0; d--) { c.strokeStyle = d > 12 ? '#e0762c' : d > 9 ? '#9a3d17' : '#2d2024'; each(c, q => { c.lineWidth = 11; c.strokeText(q.ch, 0, d); }); } each(c, q => { c.lineWidth = 11; c.strokeStyle = INK; c.strokeText(q.ch, 0, 0); });
    // the faces of the letters on a sheet of their own: iron, dents, cracks, blood
    const iron = sheet(), g = iron.getContext('2d'), text = (k, dx, dy) => each(k, q => { k.save(); k.setTransform(u, 0, 0, u, 0, 0); k.translate(20 + dx, 4 + dy); k.translate(q.x, q.y); k.rotate(q.a); k.fillText(q.ch, 0, 0); k.restore(); });
    each(g, q => { const v = g.createLinearGradient(0, -q.px * .76, 0, 6); v.addColorStop(0, '#d3d8d9'); v.addColorStop(.34, '#a7aeb3'); v.addColorStop(.62, '#747b83'); v.addColorStop(.86, '#4f4b52'); v.addColorStop(1, '#6e4032'); g.fillStyle = v; g.fillText(q.ch, 0, 0); }); g.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 90; i++) { g.fillStyle = r() < .5 ? 'rgba(20,16,24,.13)' : 'rgba(240,244,246,.12)'; g.fill(B.splotch(r, r() * 680, 20 + r() * 180, 6 + r() * 20, 3 + r() * 10, 8, .8)); } for (let i = 0; i < 60; i++) { const px = r() * 680, py = 30 + r() * 170, L = 5 + r() * 16; g.strokeStyle = r() < .6 ? 'rgba(18,12,18,.4)' : 'rgba(244,248,250,.4)'; g.lineWidth = .8 + r(); g.beginPath(); g.moveTo(px, py); g.lineTo(px + L, py - L * (.5 + r() * .5)); g.stroke(); }
    const edge = (dx, dy, col, a) => { const k = sheet(), e = k.getContext('2d'); e.fillStyle = '#000'; text(e, 0, 0); e.globalCompositeOperation = 'destination-out'; text(e, dx, dy); e.globalCompositeOperation = 'source-in'; e.setTransform(1, 0, 0, 1, 0, 0); e.fillStyle = col; e.fillRect(0, 0, k.width, k.height); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.drawImage(k, 0, 0); g.restore(); A.free(k); };
    edge(-6, -8, '#241a22', .42); edge(5.4, 6.6, '#eef2f2', .3); edge(-2.2, -3.4, '#ff8a3a', .82); edge(2.4, 2.8, '#fbfcf8', .95);
    for (const [px, py, L, a] of [[118, 74, 62, 1.1], [150, 150, 40, -.9], [292, 70, 58, 2], [330, 138, 44, .5], [392, 88, 50, 1.4], [452, 60, 66, 1.3], [520, 116, 60, 2.2], [494, 150, 34, -.6], [600, 82, 56, .8], [622, 156, 44, 2.6]]) B.crackAt(g, r, px, py, L, '#17101a', 'rgba(236,240,242,.55)', a);
    const pool = (px, py, w, h, seed) => { const q = LS.util.rng(seed); g.fillStyle = '#5c0d10'; g.fill(B.splotch(q, px, py, w, h, 13, .7)); g.fillStyle = '#961c18'; g.fill(B.splotch(q, px - 2, py - 2, w * .74, h * .66, 11, .8)); for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(px + (q() - .5) * w * 3, py - q() * h * 2.6, 1 + q() * 2.6, 0, 7); g.fill(); } }; pool(at[2].x + 14, at[2].y - 3, 26, 17, 4); pool(at[5].x + 34, at[5].y - 8, 19, 24, 8); pool(at[0].x - 10, at[0].y - 2, 30, 14, 5); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(iron, 0, 0); c.restore(); A.free(iron);
    // it has run down over the edge
    const run = (px, py, L, w) => { const d = `M${px - w * 1.7} ${py - 5} C${px - w * .5} ${py + 1} ${px - w * .55} ${py + L * .4} ${px - w * .5} ${py + L * .66} C${px - w * 1.15} ${py + L * .86} ${px - w * .9} ${py + L} ${px} ${py + L} C${px + w * .9} ${py + L} ${px + w * 1.15} ${py + L * .86} ${px + w * .5} ${py + L * .66} C${px + w * .55} ${py + L * .4} ${px + w * .5} ${py + 1} ${px + w * 1.7} ${py - 5} Z`; line(c, d, INK, 5); fill(c, d, '#7c1414'); fill(c, `M${px - w * .5} ${py + L * .74} C${px - w * .8} ${py + L * .88} ${px - w * .4} ${py + L * .95} ${px - w * .1} ${py + L * .94} C${px - w * .4} ${py + L * .88} ${px - w * .4} ${py + L * .8} ${px - w * .5} ${py + L * .74} Z`, '#e06a52'); };
    run(at[2].x + 5, at[2].y + 1, 46, 4.6); run(at[2].x + 24, at[2].y, 28, 3.6); run(at[5].x + 42, at[5].y + 5, 38, 4.2); run(at[0].x - 20, at[0].y - 1, 34, 4.2); run(at[0].x - 3, at[0].y + 1, 21, 3.2);
    c.save(); c.beginPath(); c.ellipse(ox, oy, 66, 60, face.a, 0, 7); c.clip(); goblin(); c.restore(); c.save(); c.translate(face.x, face.y - 52); c.rotate(face.a); c.scale(2.72, 2.72); for (const m of [2, 13.2]) A.halo(c, m, -2.6, 7, '#ff8a2a', .5); c.restore();
    // the iron plate below: the words are cut through it, and behind it something burns
    for (const m of [-1, 1]) { c.save(); c.translate(340, 0); c.scale(m, 1); for (const [y, L, t] of [[222, 38, -7], [246, 56, 0], [270, 38, 7]]) piece(c, `M204 ${y - 9} L${226 + L} ${y + t} L204 ${y + 9} Z`, '#6b737b', { ow: 8, dx: 2, dy: 4 }); c.restore(); }
    const plate = 'M124 210 L140 202 L262 205 L268 209 L280 204 L424 205 L548 201 L558 212 L560 238 L554 244 L559 252 L557 282 L542 291 L410 288 L404 283 L394 289 L138 290 L123 280 L121 256 L126 250 L120 242 Z'; piece(c, plate, '#40454c', { ow: 9, dx: 3, dy: 8, w: 3.6, in: q => { q.save(); for (let i = 0; i < 46; i++) { q.fillStyle = r() < .55 ? 'rgba(10,8,14,.2)' : 'rgba(190,200,208,.09)'; q.fill(B.splotch(r, 120 + r() * 440, 200 + r() * 92, 8 + r() * 30, 3 + r() * 10, 9, .8)); } for (let i = 0; i < 26; i++) { const px = 124 + r() * 420, py = 208 + r() * 76; line(q, `M${px} ${py} l${8 + r() * 26} ${-6 + r() * 5}`, r() < .5 ? 'rgba(8,6,10,.45)' : 'rgba(210,218,224,.26)', 1 + r()); } B.crackAt(q, r, 268, 208, 44, '#0c080c', 'rgba(200,208,214,.35)', 1.2); B.crackAt(q, r, 404, 286, 38, '#0c080c', 'rgba(200,208,214,.35)', -1.8); q.restore(); } }); line(c, 'M140 212 L262 214 M282 214 L424 215 L545 211', 'rgba(206,214,220,.42)', 2); line(c, 'M140 281 L392 280 M414 279 L543 282', 'rgba(226,106,42,.5)', 2.4); for (const [px, py] of [[142, 223], [142, 269], [539, 222], [539, 270]]) disc(c, px, py, 5.4, 5.2, '#7d858d', { ow: 4, dx: 1.6, dy: 2 });
    c.save(); c.font = font(52); c.textAlign = 'left'; const line2 = [...'AT THE GATE'], adv = line2.map(q => c.measureText(q).width + 4.2), wide = adv.reduce((a, q) => a + q, 0), put = (dx, dy, how) => { let x2 = 340 - wide / 2; line2.forEach((q, i) => { how(q, x2 + 2.1 + dx, 266 + dy); x2 += adv[i]; }); };
    for (const [w, a] of [[30, .07], [20, .1], [12, .16]]) { c.lineWidth = w; c.strokeStyle = `rgba(255,118,30,${a})`; put(0, 0, (q, a2, b2) => c.strokeText(q, a2, b2)); } c.lineWidth = 7; c.strokeStyle = '#0b0609'; put(0, -1, (q, a2, b2) => c.strokeText(q, a2, b2)); const ember = c.createLinearGradient(0, 226, 0, 268); ember.addColorStop(0, '#c8481a'); ember.addColorStop(.34, '#ff8a2c'); ember.addColorStop(.78, '#ffd37a'); ember.addColorStop(1, '#fff2c4'); c.fillStyle = ember; put(0, 0, (q, a2, b2) => c.fillText(q, a2, b2)); c.restore();
  }, 'pic logo');

  /* ---- Wooden sheets laid over the scene ---- */
  const stack = ui.stack = [];
  ui.sheet = (cls, title, body, o = {}) => {
    const back = document.activeElement, id = 'sheet' + stack.length, close = () => { const i = stack.indexOf(me); if (i < 0) return; stack.splice(i, 1); veil.classList.add('out'); veil.inert = true; ui.quit(veil); setTimeout(() => veil.remove(), 180); if (o.onclose) o.onclose(); if (back && back.isConnected && back.focus) back.focus({ preventScroll: true }); };
    const sheet = h('section.sheet.' + cls, { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': title ? id : null, 'aria-label': title ? null : o.label, tabindex: '-1' }, title && h('h2.ribbon', { id }, h('span', title)), !o.stay && ui.token('close', 'Close', () => { LS.audio.sfx('page'); close(); }, { cls: 'x', size: 1.9, sound: null }), h('div.body', body));
    const veil = h('div.veil' + (o.side ? '.' + o.side : ''), { onpointerdown: e => { if (e.target === veil && !o.stay) { LS.audio.sfx('page'); close(); } } }, sheet), me = { veil, sheet, close, stay: o.stay };
    stack.push(me); ui.root.append(veil); LS.audio.sfx('page'); sheet.focus({ preventScroll: true }); return me;
  };
  ui.closeAll = () => { while (stack.length) stack[stack.length - 1].close(); };
  /* Phones hide their scroll bars, so a small arrow at the lower edge says when a page goes on. Looked at a few times a second, because pages change while they are open. */
  const arrows = new Map(); let look = 0;
  ui.below = dt => {
    if ((look -= dt) > 0) return; look = .12; for (const [box, a] of arrows) if (!box.isConnected) { a.remove(); arrows.delete(box); }
    const top = stack[stack.length - 1]; if (top) for (const box of top.sheet.querySelectorAll('.body, .heads, .facts, .scroll')) {
      let a = arrows.get(box); const more = box.scrollHeight - box.clientHeight - box.scrollTop > 8 && getComputedStyle(box).overflowY === 'auto'; box.classList.toggle('fades', more); if (!more) { if (a) a.classList.remove('on'); continue; }
      if (!a) { arrows.set(box, a = h('i.below', { 'aria-hidden': 'true' })); top.sheet.append(a); } let x = box.clientWidth / 2, y = box.clientHeight; for (let q = box; q && q !== top.sheet; q = q.offsetParent) { x += q.offsetLeft; y += q.offsetTop; }
      a.style.left = x + 'px'; a.style.top = y + 'px'; a.classList.add('on');
    }
  };
  /* A slider: the row around it listens, so that it follows a finger the same way in every browser, also in the turned picture. Arrow keys and screen readers still talk to the input itself. */
  ui.slider = (row, i, turned) => {
    let id = null; const ends = () => { const r = i.getBoundingClientRect(); return turned() ? [r.top, r.bottom] : [r.left, r.right]; }, at = e => turned() ? e.clientY : e.clientX;
    const set = e => { const [a, b] = ends(), t = ui.rem, v = Math.round(100 * Math.max(0, Math.min(1, (at(e) - a - t) / (b - a - t * 2)))); if (+i.value !== v) { i.value = v; i.dispatchEvent(new Event('input')); } };
    row.addEventListener('pointerdown', e => { if (e.button || id !== null && !e.isPrimary || at(e) < ends()[0] - ui.rem * .5) return; id = e.pointerId; try { row.setPointerCapture(id); } catch (x) { /* already gone again */ } i.focus({ preventScroll: true }); set(e); });
    row.addEventListener('pointermove', e => { if (e.pointerId === id) set(e); }); for (const t of ['pointerup', 'pointercancel']) row.addEventListener(t, e => { if (e.pointerId === id) { id = null; i.dispatchEvent(new Event('change')); } }); return row;
  };
  /* Pages that are longer than their box, in the turned picture. Browsers do not agree which way a finger scrolls there, so the page follows it by hand, and runs on a little when it lets go. */
  ui.pull = (turned, pos) => {
    let box = null, id = null, from = 0, y0 = 0, y = 0, t = 0, v = 0, on = false, run = 0;
    const longer = q => { for (; q && q !== ui.root; q = q.parentElement) if (q.scrollHeight > q.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(q).overflowY)) return q; return null; };
    const glide = (q, v) => { let was = performance.now(), at = q.scrollTop; const go = now => { const dt = Math.max(0, Math.min(50, now - was)); was = now; q.scrollTop = at += v * dt; v *= Math.exp(-dt / 325); run = Math.abs(v) > .02 && at > 0 && at < q.scrollHeight - q.clientHeight && q.isConnected ? requestAnimationFrame(go) : 0; }; run = requestAnimationFrame(go); };
    const listen = (type, f) => ui.root.addEventListener(type, f, true);
    listen('pointerdown', e => { if (!turned() || e.pointerType === 'mouse' || (id !== null && !e.isPrimary)) return; const caught = run !== 0; cancelAnimationFrame(run); run = 0; box = e.target.closest('.slide') ? null : longer(e.target); id = box ? e.pointerId : null; if (box) { from = box.scrollTop; y0 = y = pos(e)[1]; t = e.timeStamp; v = 0; on = caught; } }); // a touch that only stops the page presses nothing
    listen('pointermove', e => {
      if (e.pointerId !== id) return; const now = pos(e)[1], dt = e.timeStamp - t; if (!on) { if (Math.abs(now - y0) < 8) return; on = true; y0 = now; }
      box.scrollTop = from + y0 - now; if (dt > 0) { v = v * .5 + (y - now) / dt * .5; y = now; t = e.timeStamp; }
    });
    const up = e => { if (e.pointerId !== id) return; id = null; if (!on) return; if (e.type === 'pointerup' && e.timeStamp - t < 90 && Math.abs(v) > .05) glide(box, Math.max(-3, Math.min(3, v))); const eat = q => { q.stopPropagation(); q.preventDefault(); }; ui.root.addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => ui.root.removeEventListener('click', eat, true), 60); };
    listen('pointerup', up); listen('pointercancel', up);
  };
  ui.stars = (n, of = 3, rem = 1.1) => h('span.stars', { role: 'img', 'aria-label': n + ' of ' + of + ' stars' }, Array.from({ length: of }, (_, i) => ui.icon(i < n ? 'star' : 'starout', rem, { rim: .6 })));

  /* Iron, oak, vellum and the gauntlet pointer: painted once and handed to the stylesheet, each under its own name. The plates and frames are laid on in nine parts: their corners keep their size, the rest stretches. */
  ui.skins = () => {
    const r = LS.util.rng(8), out = {}, make = (name, w, h, draw, after = '') => { const k = A.canvas(w, h), g = k.getContext('2d'); g.lineCap = 'butt'; draw(g, w, h); out[name] = 'url(' + k.toDataURL() + ')' + after; A.free(k); };
    const path = (g, p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); }, ramp = (g, x0, y0, x1, y1, cols) => { const q = g.createLinearGradient(x0, y0, x1, y1); cols.forEach((c, i) => q.addColorStop(i / (cols.length - 1), c)); return q; };
    const bolt = (g, x, y, q, col = '#8b9198') => { for (const [dx, dy, R, c] of [[0, q * .3, q * 1.5, 'rgba(6,4,8,.75)'], [0, 0, q * 1.16, INK], [0, 0, q * .86, col], [q * .1, q * .14, q * .62, dark(col, .3)], [-q * .26, -q * .3, q * .34, light(col, .5)]]) { g.fillStyle = c; g.beginPath(); g.arc(x + dx, y + dy, R, 0, 7); g.fill(); } };
    /* One beaten plate: dark edge, light along the top, notches, scratches and rust */
    const plate = (g, p, cols, o = {}) => {
      const ys = p.map(q => q[1]), xs = p.map(q => q[0]), y0 = Math.min(...ys), y1 = Math.max(...ys), x0 = Math.min(...xs), x1 = Math.max(...xs), n = o.n ?? 7; g.save(); g.lineJoin = 'miter'; g.miterLimit = 3; path(g, p); g.strokeStyle = INK; g.lineWidth = o.ow ?? 7; g.stroke(); g.fillStyle = o.across ? ramp(g, x0, 0, x1, 0, cols) : ramp(g, 0, y0, 0, y1, cols); g.fill(); g.clip();
      for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), R = 4 + r() * 12, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, r() < .5 ? 'rgba(12,8,10,.34)' : o.rust || 'rgba(122,62,28,.3)'); q.addColorStop(1, 'rgba(12,8,10,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); }
      for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), L = 5 + r() * 13, a = (r() - .5) * .9; g.lineWidth = 1; g.strokeStyle = r() < .6 ? 'rgba(255,236,206,.2)' : 'rgba(8,5,8,.42)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
      const e = o.edge ?? 2.2; g.lineWidth = e * 2; g.save(); g.translate(e * .5, e); path(g, p); g.strokeStyle = o.glint || 'rgba(255,232,200,.36)'; g.stroke(); g.restore(); g.translate(-e * .5, -e); path(g, p); g.strokeStyle = 'rgba(6,3,8,.5)'; g.stroke(); g.restore();
    };
    const IRON = ['#79808a', '#565c65', '#363b43'], cut = (x, y, w, h, k) => [[x + k, y], [x + w - k * .8, y], [x + w, y + k * .9], [x + w, y + h - k], [x + w - k, y + h], [x + k * .9, y + h], [x, y + h - k * .8], [x, y + k]];
    /* Four planks of black oak, nailed */
    make('wood', 256, 192, c => { for (let i = 0; i < 4; i++) {
      const y = i * 48, base = ['#3f2d20', '#38271b', '#453224', '#352419'][i]; c.fillStyle = base; c.fillRect(0, y, 256, 48); c.fillStyle = light(base, .16); c.fillRect(0, y + 1, 256, 2);
      for (let k = 0; k < 13; k++) { const gy = y + 5 + r() * 36, a = r() * 6; c.strokeStyle = r() < .72 ? dark(base, .34) : light(base, .13); c.lineWidth = .7 + r() * 1.7; c.beginPath(); for (let x = -4; x <= 260; x += 8) c.lineTo(x, gy + Math.sin(x / 256 * Math.PI * 2 + a) * 2 + Math.sin(x / 128 * Math.PI * 2 + a * 2) * .9); c.stroke(); }
      if (i % 2) { const x = 60 + r() * 130, y1 = y + 24; for (const [k, col] of [[7, dark(base, .36)], [4.4, dark(base, .12)], [2, dark(base, .6)]]) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y1, k * 1.5, k * .8, 0, 0, 7); c.fill(); } } else { const x = 20 + r() * 150, y1 = y + 12 + r() * 20; c.fillStyle = '#0f0a0c'; path(c, [[x, y1], [x + 22, y1 - 2], [x + 62, y1 + 1], [x + 24, y1 + 1.6]]); c.fill(); }
      c.fillStyle = dark(base, .42); c.fillRect(0, y + 42, 256, 4); c.fillStyle = '#0c080b'; c.fillRect(0, y + 45, 256, 3); const nx = (i * 97 + 30) % 256; c.fillRect(nx, y, 2.6, 46); for (const q of [-8, 10]) bolt(c, nx + q, y + 22, 2.7, '#6c727a'); } });
    /* Old vellum: water marks, fibres, folds and a few dark drops */
    make('parch', 320, 320, p => {
      p.fillStyle = '#cbb891'; p.fillRect(0, 0, 320, 320); const all = (x, y, R, fn) => { for (const ox of [-320, 0, 320]) for (const oy of [-320, 0, 320]) if (x + ox > -R && x + ox < 320 + R && y + oy > -R && y + oy < 320 + R) fn(x + ox, y + oy); };
      for (let i = 0; i < 130; i++) { const R = 12 + r() * r() * 74, tone = ['86,54,22', '214,198,158', '64,36,16'][i % 3], a = [.13, .2, .09][i % 3], sy = .5 + r() * .7; all(r() * 320, r() * 320, R, (x, y) => { p.save(); p.translate(x, y); p.scale(1, sy); const g = p.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, `rgba(${tone},${a})`); g.addColorStop(.45, `rgba(${tone},${a * .5})`); g.addColorStop(1, `rgba(${tone},0)`); p.fillStyle = g; p.fillRect(-R, -R, R * 2, R * 2); p.restore(); }); }
      for (let i = 0; i < 520; i++) { p.fillStyle = r() < .7 ? 'rgba(70,40,18,.15)' : 'rgba(236,222,186,.2)'; p.fillRect(r() * 320, r() * 320, 1 + r() * 4, 1); }
      for (const [x, y, w, h] of [[108, 0, 1.4, 320], [0, 214, 320, 1.4]]) { p.fillStyle = 'rgba(60,34,14,.17)'; p.fillRect(x, y, w, h); p.fillStyle = 'rgba(240,228,196,.24)'; p.fillRect(x + (w < 9 ? 1.6 : 0), y + (h < 9 ? 1.6 : 0), w, h); }
    });
    /* Somebody bled on it, a while ago. It dried in the corner, where nothing is written, and it is darkest along its rim. */
    make('blot', 420, 320, g => {
      const cx = 404, cy = 304, ring = (R, q) => { const d = new Path2D(); for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 2, k = R * (1 + .09 * Math.sin(a * 3 + q) + .05 * Math.sin(a * 7 + q * 2) + .035 * Math.sin(a * 16 + q * 3)); d[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * k * 1.24, cy + Math.sin(a) * k); } return d; }, pool = ring(92, 2.2);
      const drop = (x, y, q, a, L) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(q, 0); g.bezierCurveTo(q, -q, -q * .4, -q, -L, 0); g.bezierCurveTo(-q * .4, q, q, q, q, 0); g.fill(); g.restore(); };
      g.fillStyle = 'rgba(82,18,10,.25)'; g.fill(pool); g.fillStyle = 'rgba(70,12,8,.13)'; g.fill(ring(70, 2.5)); g.strokeStyle = 'rgba(58,8,6,.3)'; g.lineWidth = 3.4; g.stroke(pool); g.lineWidth = 1.4; g.stroke(ring(97, 2.3));
      g.fillStyle = 'rgba(70,13,8,.3)'; for (let i = 0; i < 34; i++) { const a = Math.PI * (1.04 + r() * .42), d = 104 + r() * r() * 190, q = (1 + r() * r() * 5) * (1 - d / 380); drop(cx + Math.cos(a) * d * 1.2, cy + Math.sin(a) * d, q, a, q * (1.5 + r() * 3.4)); }
    });
    /* The frame around a sheet: a band of iron, bolted, with a barbed fitting on every corner */
    make('frame', 300, 300, g => {
      const N = 300, one = (c, w) => { for (const [y, q] of [[4, 0], [N - 18, 1]]) { c.fillStyle = INK; c.fillRect(0, y - 4, w, 22); c.fillStyle = ramp(c, 0, y, 0, y + 14, q ? ['#5d646d', '#464c54', '#2a2e35'] : ['#8a919a', '#565c65', '#33383f']); c.fillRect(0, y, w, 14); c.fillStyle = 'rgba(255,236,206,.3)'; c.fillRect(0, y, w, 1.6); } };
      one(g, N); g.save(); g.translate(N / 2, N / 2); g.rotate(-Math.PI / 2); g.translate(-N / 2, -N / 2); g.beginPath(); g.rect(16, 0, N - 32, N); g.clip(); one(g, N); g.restore(); for (const [x, y] of [[150, 11], [150, 289], [11, 150], [289, 150]]) bolt(g, x, y, 4.4);
      const horn = [[2, 2], [62, 2], [100, 6], [70, 19], [46, 23], [33, 24], [36, 36], [24, 33], [23, 46], [19, 70], [6, 100], [2, 62]]; for (const [mx, my] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const p = horn.map(([x, y]) => [mx > 0 ? x : N - x, my > 0 ? y : N - y]); plate(g, p, my > 0 ? ['#8d949d', '#5d646d', '#3b4149'] : ['#6b727b', '#4b5159', '#2b2f36'], { ow: 6, n: 9 }); for (const [x, y, q] of [[16, 16, 5.4], [52, 12, 3.6], [12, 52, 3.6]]) bolt(g, mx > 0 ? x : N - x, my > 0 ? y : N - y, q, '#a88a55'); }
    }, ' 104');
    /* The same for small things: a thin band, one bolt to a corner */
    make('band', 120, 120, g => {
      g.strokeStyle = INK; g.lineWidth = 15; g.strokeRect(8.5, 8.5, 103, 103); g.lineWidth = 8; g.strokeStyle = ramp(g, 0, 0, 0, 120, ['#8b929b', '#5a6069', '#5a6069', '#343940']); g.strokeRect(8.5, 8.5, 103, 103); g.lineWidth = 1.4; g.strokeStyle = 'rgba(255,236,206,.38)'; g.strokeRect(5.6, 5.8, 109, 109);
      for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const p = [[2, 2], [30, 2], [25, 14], [17, 17], [14, 25], [2, 30]].map(([a, b]) => [x ? 120 - a : a, y ? 120 - b : b]); plate(g, p, y ? ['#646b74', '#474d55', '#2d3138'] : ['#8d949d', '#646b74', '#434950'], { ow: 4, n: 2, edge: 1.6 }); bolt(g, x ? 109 : 11, y ? 109 : 11, 4, '#a88a55'); }
    }, ' 34');
    /* Plates to press: hot iron, cold iron, old blood, and a board with iron ends */
    const press = (name, cols, o = {}) => make(name, 120, 120, g => { plate(g, cut(5, 5, 110, 110, 13), cols, { n: 5, edge: 3, ...o }); if (!o.bare) for (const [x, y] of [[21, 21], [99, 21], [21, 99], [99, 99]]) bolt(g, x, y, 4.6, o.bolt); }, ' 40 fill');
    press('hot', ['#8a2a14', '#b8431b', '#e0752a'], { glint: 'rgba(255,190,120,.55)', rust: 'rgba(60,14,8,.3)', bolt: '#5d3b30' }); press('cold', ['#7d848d', '#5a6069', '#3a3f47'], {}); press('blood', ['#96251c', '#6d1510', '#420b0a'], { glint: 'rgba(255,170,140,.4)', rust: 'rgba(20,4,6,.35)', bolt: '#6d4a42' });
    make('oak', 120, 120, g => {
      plate(g, cut(5, 5, 110, 110, 10), ['#5f4633', '#483322', '#2f2016'], { n: 0, edge: 2.6 }); g.save(); path(g, cut(7, 7, 106, 106, 10)); g.clip(); for (let i = 0; i < 15; i++) { g.fillStyle = r() < .7 ? 'rgba(14,8,8,.34)' : 'rgba(226,190,146,.13)'; g.fillRect(0, 12 + i * 6.6 + r() * 3, 120, 1 + r() * 1.6); } g.restore();
      for (const m of [0, 1]) { const x = q => m ? 120 - q : q; plate(g, [[x(5), 15], [x(14), 5], [x(24), 5], [x(29), 34], [x(23), 60], [x(29), 86], [x(24), 115], [x(14), 115], [x(5), 105]], IRON, { ow: 5, n: 3 }); for (const y of [22, 98]) bolt(g, x(15.5), y, 4.2, '#8b9198'); }
    }, ' 40 fill');
    /* A round rim with eight bolts, for everything that is a coin or a shield boss */
    make('rim', 144, 144, g => { g.translate(72, 72); const band = (R, w, s) => { g.lineWidth = w; g.strokeStyle = s; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); }; band(62, 20, INK); band(62, 13, ramp(g, -50, -60, 40, 62, ['#969da6', '#5f666f', '#3a3f47'])); band(67.4, 1.6, 'rgba(255,236,206,.42)'); band(56.4, 1.6, 'rgba(6,3,8,.6)'); for (let i = 0; i < 8; i++) { const a = (i + .5) * Math.PI / 4; bolt(g, Math.cos(a) * 62, Math.sin(a) * 62, 3.9); } }, ' center / 100% 100% no-repeat');
    /* One leaf of the great gate. The other one is its mirror picture. */
    make('door', 520, 580, g => {
      for (let i = 0; i < 8; i++) { const x = i * 65, base = ['#38281d', '#30221a', '#3d2c20', '#2d2018'][i % 4]; g.fillStyle = base; g.fillRect(x, 0, 65, 580); for (let k = 0; k < 13; k++) { const gx = x + 4 + r() * 56, a = r() * 6; g.strokeStyle = r() < .74 ? dark(base, .36) : light(base, .12); g.lineWidth = .8 + r() * 1.8; g.beginPath(); for (let y = -8; y < 590; y += 14) g.lineTo(gx + Math.sin(y / 90 + a) * 2.6, y); g.stroke(); } g.fillStyle = '#0a0709'; g.fillRect(x + 61, 0, 5, 580); g.fillStyle = light(base, .16); g.fillRect(x + 1, 0, 1.8, 580); }
      for (const [x, y, L, q] of [[96, 236, 150, .5], [122, 226, 170, .5], [150, 228, 150, .5], [330, 380, 110, .64], [352, 372, 124, .64]]) { g.save(); g.translate(x, y); g.rotate(q); g.fillStyle = '#0a0709'; path(g, [[0, 0], [L * .4, -3.4], [L, 0], [L * .5, 3]]); g.fill(); g.fillStyle = 'rgba(214,176,130,.3)'; path(g, [[L * .1, 3], [L * .5, 3.4], [L * .9, 1.6], [L * .5, 6]]); g.fill(); g.restore(); }
      for (const y of [64, 270, 476]) { plate(g, [[-10, y], [392, y], [430, y - 14], [500, y + 22], [430, y + 58], [392, y + 44], [-10, y + 44]], ['#6d747d', '#4b5159', '#2c3037'], { ow: 9, n: 26, edge: 3 }); for (let x = 26; x < 430; x += 62) bolt(g, x, y + 22, 8, '#7f868e'); }
      plate(g, [[486, -10], [530, -10], [530, 590], [486, 590]], ['#565c65', '#747b84', '#383d44'], { ow: 9, n: 20, across: true }); for (let y = 30; y < 580; y += 58) bolt(g, 508, y, 7.4, '#8b9198');
      const shade = g.createLinearGradient(0, 0, 0, 580); shade.addColorStop(0, 'rgba(6,3,8,.62)'); shade.addColorStop(.34, 'rgba(6,3,8,.06)'); shade.addColorStop(.7, 'rgba(6,3,8,.12)'); shade.addColorStop(1, 'rgba(6,3,8,.74)'); g.fillStyle = shade; g.fillRect(0, 0, 520, 580); const lit = g.createRadialGradient(520, 300, 20, 520, 300, 420); lit.addColorStop(0, 'rgba(255,140,50,.2)'); lit.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = lit; g.fillRect(0, 0, 520, 580);
    }, ' 0 0 / 100% 100% no-repeat');
    /* Two links of a chain, and the dark field a figure stands on in the hall and in the book */
    make('links', 24, 42, g => { const link = (d, w, a) => { for (const [k, col] of [[w + 3.4, INK], [w, '#59606a'], [w * .4, '#a2a9b1']]) { g.lineWidth = k; g.strokeStyle = col; g.lineCap = 'round'; g.stroke(new Path2D(d)); } }; link('M12 9 L12 33', 4); for (const y of [0, 42]) link(`M12 ${y - 12} C19 ${y - 12} 19 ${y + 12} 12 ${y + 12} C5 ${y + 12} 5 ${y - 12} 12 ${y - 12} Z`, 3.4); }, '');
    make('field', 360, 440, g => {
      g.fillStyle = ramp(g, 0, 0, 0, 340, ['#0f111c', '#1f2132', '#3d2b34', '#8a4426']); g.fillRect(0, 0, 360, 440); const m = g.createRadialGradient(262, 96, 10, 262, 96, 150); m.addColorStop(0, 'rgba(224,112,62,.62)'); m.addColorStop(1, 'rgba(224,112,62,0)'); g.fillStyle = m; g.fillRect(0, 0, 360, 300); g.fillStyle = '#c4583a'; g.beginPath(); g.arc(262, 96, 34, 0, 7); g.fill(); g.fillStyle = 'rgba(92,26,22,.5)'; for (const [x, y, q] of [[250, 88, 9], [272, 106, 7], [262, 78, 5], [280, 90, 4]]) { g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); }
      for (let i = 0; i < 9; i++) { const y = 40 + i * 24 + r() * 14, x = r() * 360; g.fillStyle = i < 5 ? 'rgba(9,9,18,.42)' : 'rgba(40,20,28,.4)'; g.beginPath(); for (let k = 0; k < 7; k++) g.ellipse(x - 90 + k * 30, y + Math.sin(k * 2.1 + i) * 5, 34, 8 + r() * 8, 0, 0, 7); g.fill(); }
      const ridge = (y, h, col, n) => { g.fillStyle = col; g.beginPath(); g.moveTo(-4, 440); for (let i = 0; i <= n; i++) { const x = i / n * 368 - 4; g.lineTo(x, y - r() * h * (i % 2 ? 1 : .3)); } g.lineTo(364, 440); g.fill(); }; ridge(322, 90, '#241b27', 11); ridge(344, 40, '#17121a', 17);
      const tree = (x, y, h, lean) => { const limb = (x, y, a, L, w, d) => { const x1 = x + Math.cos(a) * L, y1 = y + Math.sin(a) * L; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke(); if (d) for (const q of [-1, 1]) limb(x1, y1, a + q * (.34 + r() * .4), L * (.56 + r() * .2), w * .56, d - 1); }; g.strokeStyle = '#0c090e'; g.lineCap = 'round'; limb(x, y, -Math.PI / 2 + lean, h * .42, h * .075, 5); }; tree(34, 392, 210, .12); tree(330, 384, 150, -.2);
      g.fillStyle = ramp(g, 0, 372, 0, 440, ['#3b3126', '#1a1512']); g.beginPath(); g.moveTo(0, 386); for (let x = 0; x <= 360; x += 12) g.lineTo(x, 382 + r() * 7 - Math.sin(x / 360 * Math.PI) * 6); g.lineTo(360, 440); g.lineTo(0, 440); g.fill(); g.fillStyle = 'rgba(214,120,60,.2)'; g.beginPath(); g.ellipse(180, 402, 130, 14, 0, 0, 7); g.fill(); g.strokeStyle = '#0c090e'; g.lineWidth = 2; for (let i = 0; i < 46; i++) { const x = r() * 360, y = 392 + r() * 46; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 9, y - 6 - r() * 11); g.stroke(); }
    });
    for (const [name, steel, after] of [['hand', '#8f979f', ' 5 3, auto'], ['point', '#e0a04a', ' 5 3, pointer']]) make(name, 38, 38, g => { g.translate(5, 3); g.scale(.74, .74); g.rotate(-.42); g.translate(-7, 3); piece(g, 'M2 24 L-1 18 L4 15 L4 1 L8 -4 L12 1 L12 12 L30 14 L34 19 L33 27 L30 35 L9 35 Z', steel, { ow: 5, dx: 4, dy: 4, in: q => line(q, 'M13 13 L13 21 M19.5 14 L19.5 21 M26 15 L26 21 M4 8 L12 8', dark(steel, .5), 2) }); piece(g, 'M7 34 L33 34 L36 44 L4 44 Z', '#7a1c16', { ow: 5, dx: 3, dy: 3 }); line(g, 'M6 39 L34 39', '#a98543', 2.6); }, after);
    return out;
  };
})();
