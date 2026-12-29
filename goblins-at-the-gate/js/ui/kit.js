/* Helpers for everything made of HTML: elements, buttons, wooden sheets, and little pictures painted like the board. */
(function () {
  'use strict';
  const A = LS.paint, R = LS.rig, { INK, piece, line, disc, light, dark } = A;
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
  function picture(key, rem, hr, paint, cls = 'pic') {
    const d = dpr() * 1.15, w = Math.ceil(rem * ui.rem * d), hh = Math.ceil(hr * ui.rem * d), id = key + '|' + w + 'x' + hh; let src = shelf.get(id);
    if (!src) { if (shelf.size > 260) shelf.clear(); src = A.canvas(w, hh); paint(src.getContext('2d'), w, hh); shelf.set(id, src); }
    const k = A.canvas(w, hh); k.getContext('2d').drawImage(src, 0, 0); k.className = cls; k.style.width = rem + 'rem'; k.style.height = hr + 'rem'; k.setAttribute('aria-hidden', 'true'); return k;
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
  function fitted(c, w, hh, key, box, draw, o = {}) {
    const t = measure(key, box, .5, draw), pad = o.pad ?? .05, u = Math.min(w * (1 - pad * 2) / t.w, hh * (1 - pad * 2) / t.h), s = A.cutout(t, u, 1, draw, { rim: Math.max(1, w * .022), over: o.over }), x = w / 2 - s.w / 2, y = hh / 2 - s.h / 2;
    const q = o.flat ? A.tint(s.img, o.flat) : s.img; c.drawImage(q, x, y); A.free(q); A.free(s.img);
  }
  const flyer = id => LS.foes[id].fly;
  ui.foePic = (id, rem, o = {}) => picture('f' + id + (o.flat || ''), rem, rem, (c, w, hh) => { const a = LS.foeArt[id], p = pose(a, flyer(id) ? 'walk' : 'idle', flyer(id) ? .1 : 0); fitted(c, w, hh, 'f' + id, a.box, g => a.draw(g, p, 0), { ...o, over: o.flat ? null : a.over && (g => a.over(g, p, 0)) }); });
  /* Head and shoulders: [centre x, centre y, width], in drawing units */
  const FACE = { maren: [4, -77, 74], wren: [2, -81, 78], barley: [4, -69, 72], ottoline: [3, -81, 80], isolde: [6, -77, 78], goran: [4, -69, 82], pip: [10, -72, 88], vesna: [2, -80, 78], granny: [6, -74, 88], piper: [4, -80, 84], bruna: [8, -83, 90], tock: [2, -81, 82], cinder: [18, -52, 88], cinder1: [20, -68, 96], cinder2: [22, -84, 104], sable: [4, -76, 74], alder: [2, -90, 102] };
  function bust(key, art, id, face, rem, o) {
    return picture(key + id + (o.flat || ''), rem, rem, (c, w) => { const [x, y, W] = FACE[id] || FACE[face] || [2, -66, 74], u = w / W, p = pose(art), s = A.cutout(art.box, u, 1, g => art.draw(g, p, 0), { rim: Math.max(1, w * .02) }); const q = o.flat ? A.tint(s.img, o.flat) : s.img; c.drawImage(q, w / 2 - x * u - s.ox, w / 2 - y * u - s.oy); A.free(q); A.free(s.img); });
  }
  /* A hero as it looks at this level; without o.lv at the level it has now */
  ui.heroPic = (id, rem, o = {}) => { const look = LS.heroLook(id, o.lv || LS.save.hero(id).lv); return bust('h', LS.heroArt[look], look, id, rem, o); };
  ui.troopPic = (id, rem, o = {}) => bust('s', LS.troopArt[id], id, id, rem, o);
  /* A tower is many parts and a crew: measured once at board size, then drawn to fit */
  function tower(c, u, x, y, type, lv, m) {
    const k = u / LS.TU, still = { t: .4, kick: 0, open: 0, load: 1, face: 1, aim: .5, beam: 0, away: 0 };
    LS.towerDraw({
      g: c, still: (key, box, unit, draw, rim) => A.cutout(box, unit, 1, draw, { rim: (rim ?? 1) * k }), put: (s, px, py, o) => LS.View.prototype.put.call({ c }, s, px, py, o),
      frame: (id, anim, i) => { const a = LS.troopArt[id], p = pose(a, anim, i / count(a, anim)); return A.cutout(a.box, LS.CREW * k, 1, g => a.draw(g, p, i), { rim: k, over: a.over && (g => a.over(g, p, i)) }); }
    }, u, x, y, type, lv, m, still);
  }
  ui.towerPic = (type, lv, m, rem) => picture('t' + type + lv + m, rem, rem, (c, w, hh) => {
    const t = measure('t' + type + lv + m, { x: -100, y: -214, w: 200, h: 250 }, 1, g => tower(g, LS.TU, 0, 0, type, lv, m)), k = Math.min(w * .96 / t.w, hh * .96 / t.h);
    tower(c, LS.TU * k, w / 2 - (t.x + t.w / 2) * k, hh / 2 - (t.y + t.h / 2) * k, type, lv, m);
  });
  /* A small picture of a whole battlefield: a level by its number, or any map */
  ui.mapPic = (n, rem) => { const M = typeof n === 'number' ? LS.maps[n] : n; return picture('m' + M.id + M.seed, rem, rem * .5625, (c, w, hh) => { const b = LS.board.paint(M, .5), W = b.W, k = b.img.width / W.w; c.drawImage(b.img, -W.x0 * k, -W.y0 * k, 1280 * k, 720 * k, 0, 0, w, hh); for (const q of b.live) { const s = q.spr, z = w / 1280; c.save(); c.translate(q.x * z, q.y * z); c.scale(q.m * z, z); c.drawImage(s.img, -s.ox, -s.oy, s.w, s.h); c.restore(); } const D = LS.gate[M.gate || (M.finale ? 'beacon' : 'house')], [x, y] = M.goal, s = A.cutout(D.box, .8 * w / 1280, 1, g => D.draw(g, 0), { rim: 1 }); c.drawImage(s.img, x * w / 1280 - s.ox, y * w / 1280 - s.oy); A.free(s.img); b.free(); }); };

  /* No more moving pictures in this part of the page, or in all of it */
  ui.quit = part => { ui.live = ui.live.filter(q => { if (part && !part.contains(q.k)) return true; if (q.free) q.free(); return false; }); };
  /* A living figure: breathes, and strikes when you tap it */
  ui.puppet = (a, rem, o = {}) => {
    const hr = o.h || rem, d = Math.min(2, dpr()), k = A.canvas(rem * ui.rem * d, hr * ui.rem * d), c = k.getContext('2d'), base = o.fly ? 'walk' : 'idle', t = measure('p' + o.key, a.box, .5, g => a.draw(g, pose(a, base), 0)), u = Math.min(k.height * .8 / t.h, k.width * .84 / t.w), cache = {};
    let time = 0, hit = -1, move = 'attack', turn = -1;
    const q = { k, tick(dt) {
      time += dt; if (hit >= 0 && (hit += dt / (move === 'attack' ? .62 : .95)) >= 1) hit = -1; const anim = hit >= 0 ? move : base, n = count(a, anim), i = hit >= 0 ? Math.min(n - 1, hit * n | 0) : Math.floor(time * (o.fly ? 1.7 : .85) * n) % n, key = anim + i; if (q.was === key) return; q.was = key;
      const p = pose(a, anim, i / n), s = cache[key] || (cache[key] = A.cutout((a.fit && a.fit[anim]) || a.box, u, 1, g => a.draw(g, p, i), { rim: 2 * d, over: a.over && (g => a.over(g, p, i)) })); c.clearRect(0, 0, k.width, k.height); const x = k.width / 2 - (t.x + t.w / 2) * u, y = k.height * .9 - (o.fly ? k.height * .1 + (t.y + t.h) * u : 0);
      c.fillStyle = 'rgba(43,22,7,.32)'; c.beginPath(); c.ellipse(k.width / 2, k.height * .905, Math.min(k.width * .36, t.w * u * .4), k.height * .034, 0, 0, Math.PI * 2); c.fill(); c.drawImage(s.img, x - s.ox, y - s.oy);
    }, free() { for (const i in cache) A.free(cache[i].img); } };
    k.className = 'pic puppet'; k.style.width = rem + 'rem'; k.style.height = hr + 'rem'; k.addEventListener('click', () => { if (hit < 0) { hit = 0; move = !o.special ? 'attack' : ['attack', 'special', 'own'][++turn % 3]; LS.audio.sfx(o.sound || 'steel'); } }); q.tick(0); ui.live.push(q); return k;
  };

  /* ---- The name of the game ---- */
  ui.logo = rem => picture('logo', rem, rem * .5, (c, W) => {
    const u = W / 720; c.scale(u, u); c.translate(20, 4); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    const word = [['G', 176], ['O', 0], ['B', 150], ['L', 146], ['I', 146], ['N', 150], ['S', 176]], gap = -3, font = px => `700 ${px}px ${LS.FONT}`; let total = 0; for (const q of word) { c.font = font(q[1]); q[2] = q[1] ? c.measureText(q[0]).width : 116; total += q[2] + gap; }
    let x = 340 - total / 2; const at = word.map(([ch, px, w]) => { const cx = x + w / 2, k = (cx - 340) / 340; x += w + gap; return { ch, px, x: cx, y: 158 + k * k * 34, a: k * .13 }; }), face = at[1];
    const each = fn => { for (const q of at) if (q.px) { c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.font = font(q.px); fn(q); c.restore(); } };
    const goblin = () => { c.save(); c.translate(face.x, face.y - 52); c.rotate(face.a); c.scale(2.72, 2.72); LS.foeKit.gobFace(c, { anim: 'idle', k: 0, s: 0, c: 0, sway: 0, open: .9, blink: 0, ko: 0 }); c.restore(); };
    // depth first, then ears behind the letters, then the letters, then the face in front
    c.strokeStyle = INK; for (let d = 17; d >= 0; d -= 2) each(q => { c.lineWidth = 31; c.strokeText(q.ch, 0, d); }); for (const [col, r0, y0, y1] of [[INK, 78, 0, 17], ['#3d7420', 69, 6, 13]]) { c.fillStyle = col; for (let d = y0; d <= y1; d += 2) { c.beginPath(); c.ellipse(face.x + 3, face.y - 53 + d, r0, r0 - 6, face.a, 0, 7); c.fill(); } } goblin();
    c.strokeStyle = '#a4401a'; for (let d = 13; d >= 0; d--) each(q => { c.lineWidth = 13; c.strokeText(q.ch, 0, d); }); each(q => { c.lineWidth = 13; c.strokeStyle = INK; c.strokeText(q.ch, 0, 0); });
    each(q => { const g = c.createLinearGradient(0, -q.px * .74, 0, 4); g.addColorStop(0, '#fffbd0'); g.addColorStop(.42, '#ffe04a'); g.addColorStop(.52, '#ffb81c'); g.addColorStop(1, '#f07c10'); c.fillStyle = g; c.fillText(q.ch, 0, 0); });
    c.save(); c.beginPath(); c.ellipse(face.x + 3, face.y - 53, 68, 62, face.a, 0, 7); c.clip(); goblin(); c.restore();
    // the ribbon below
    for (const m of [-1, 1]) { c.save(); c.translate(340, 0); c.scale(m, 1); piece(c, 'M150 236 L262 224 L240 258 L268 294 L150 300 Z', '#a8261c', { ow: 9, dx: 0, dy: 7, w: 3 }); piece(c, 'M158 300 L196 300 L158 282 Z', '#6e1511', { ow: 7, s: 0, l: 0 }); c.restore(); }
    piece(c, 'M136 214 Q340 196 544 214 L544 284 Q340 266 136 284 Z', '#d8402a', { ow: 9, dx: 0, dy: 9, w: 4 }); line(c, 'M150 227 Q340 210 530 227 M150 271 Q340 254 530 271', '#ffd84a', 3);
    c.save(); c.font = font(50); c.textAlign = 'left'; const line2 = [...'AT THE GATE'], adv = line2.map(q => c.measureText(q).width + 3.4), wide = adv.reduce((a, q) => a + q, 0); for (const top of [0, 1]) { let x2 = 341 - wide / 2; line2.forEach((q, i) => { const m = x2 + adv[i] / 2, k = (m - 340) / 204, y2 = 250 + k * k * 9.4; c.save(); c.translate(m, y2); c.rotate(k * .09); if (top) { c.fillStyle = '#fff6dc'; c.fillText(q, -adv[i] / 2 + 1.7, 0); } else { c.lineWidth = 12; c.strokeStyle = INK; c.strokeText(q, -adv[i] / 2 + 1.7, 2); } c.restore(); x2 += adv[i]; }); } c.restore();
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

  /* Wood, parchment and the gauntlet pointer: painted once and handed to the stylesheet */
  ui.skins = () => {
    const r = LS.util.rng(8), url = k => 'url(' + k.toDataURL() + ')', wood = A.canvas(256, 192), c = wood.getContext('2d');
    for (let i = 0; i < 4; i++) {
      const y = i * 48, base = ['#94602f', '#8a562a', '#9a6633', '#855127'][i]; c.fillStyle = base; c.fillRect(0, y, 256, 48); c.fillStyle = light(base, .2); c.fillRect(0, y + 1, 256, 3);
      for (let k = 0; k < 9; k++) { const gy = y + 7 + r() * 34, a = r() * 6, w = .8 + r() * 1.6, col = r() < .7 ? dark(base, .24) : light(base, .12); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let x = -4; x <= 260; x += 8) c.lineTo(x, gy + Math.sin(x / 256 * Math.PI * 2 + a) * 2 + Math.sin(x / 128 * Math.PI * 2 + a * 2) * .8); c.stroke(); }
      if (i % 2) { const x = 60 + r() * 130, y1 = y + 24; for (const [k, col] of [[7, dark(base, .3)], [4.4, dark(base, .12)], [2, dark(base, .45)]]) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y1, k * 1.5, k * .8, 0, 0, 7); c.fill(); } }
      c.fillStyle = dark(base, .34); c.fillRect(0, y + 42, 256, 4); c.fillStyle = '#3a1e0a'; c.fillRect(0, y + 45.4, 256, 2.6); const nx = (i * 97 + 30) % 256; c.fillRect(nx, y, 2.4, 46); for (const q of [-7, 9]) { c.fillStyle = '#3a1e0a'; c.beginPath(); c.arc(nx + q, y + 22, 2.6, 0, 7); c.fill(); c.fillStyle = '#d9b27a'; c.beginPath(); c.arc(nx + q - .7, y + 21.2, 1, 0, 7); c.fill(); }
    }
    const paper = A.canvas(220, 220), p = paper.getContext('2d'); p.fillStyle = '#f3e2b8'; p.fillRect(0, 0, 220, 220); for (let i = 0; i < 26; i++) { const x = r() * 220, y = r() * 220, R = 16 + r() * 34, tone = r() < .5 ? 'rgba(214,176,106,.16)' : 'rgba(255,248,222,.26)'; for (const ox of [-220, 0, 220]) for (const oy of [-220, 0, 220]) { const g = p.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, R); g.addColorStop(0, tone); g.addColorStop(1, 'rgba(255,248,222,0)'); p.fillStyle = g; p.fillRect(x + ox - R, y + oy - R, R * 2, R * 2); } } for (let i = 0; i < 260; i++) { p.fillStyle = 'rgba(150,104,48,.13)'; p.fillRect(r() * 220, r() * 220, 1 + r() * 2.6, 1); }
    const hand = col => { const k = A.canvas(38, 38), g = k.getContext('2d'); g.translate(5, 3); g.scale(.74, .74); g.rotate(-.42); g.translate(-7, 3); piece(g, 'M2 24 C-3 19 -1 14 4 15 L4 2 C4 -4 12 -4 12 2 L12 12 L30 14 C34 15 34 22 33 27 L30 35 L9 35 Z', col, { ow: 5, dx: 4, dy: 4, in: q => line(q, 'M13 13 L13 21 M19.5 14 L19.5 21 M26 15 L26 21', dark(col, .5), 2) }); piece(g, 'M7 34 L33 34 L35 44 L5 44 Z', '#d8402a', { ow: 5, dx: 3, dy: 3 }); line(g, 'M6 39 L34 39', '#ffd84a', 2.6); return url(k); };
    return { wood: url(wood), paper: url(paper), hand: hand('#dfe6ec') + ' 5 3, auto', point: hand('#ffe07a') + ' 5 3, pointer' };
  };
})();
