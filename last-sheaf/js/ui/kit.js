/* Helpers for everything made of HTML: elements, buttons, sheets, and little portraits painted like the board. */
(function () {
  'use strict';
  const A = LS.paint;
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
  /* A ribbon with a word on it */
  ui.btn = (label, fn, o = {}) => h('button.btn' + (o.cls ? '.' + o.cls : ''), { type: 'button', onclick: tap(fn, o.sound), disabled: o.disabled }, h('span', o.icon && ui.icon(o.icon, o.iconSize || 1.9, { rim: o.iconRim ?? 0 }), h('b', label)));
  /* A round token with a picture on it */
  ui.token = (icon, label, fn, o = {}) => h('button.token' + (o.cls ? '.' + o.cls : ''), { type: 'button', 'aria-label': label, title: label + (o.key && !ui.touch ? ' (' + o.key + ')' : ''), onclick: tap(fn, o.sound) }, ui.icon(icon, o.size || 2.6, { rim: o.rim ?? 0 }), o.key && h('kbd', o.key));

  /* ---- Portraits ---- */
  const canvas = (rem, hr, paint, cls = 'pic') => { const d = dpr() * 1.15, k = A.canvas(rem * ui.rem * d, hr * ui.rem * d); paint(k.getContext('2d'), k.width, k.height); k.className = cls; k.style.width = rem + 'rem'; k.style.height = hr + 'rem'; k.setAttribute('aria-hidden', 'true'); return k; };
  /* The part of a drawing that is really painted, measured once */
  const tight = new Map();
  function bounds(key, box, draw) {
    let t = tight.get(key); if (t) return t;
    const u = .5, k = A.canvas(box.w * u, box.h * u), c = k.getContext('2d', { willReadFrequently: true });
    c.scale(u, u); c.translate(-box.x, -box.y); draw(c);
    const d = c.getImageData(0, 0, k.width, k.height).data; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (let y = 0; y < k.height; y++) for (let x = 0; x < k.width; x++) if (d[(y * k.width + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    t = x1 < 0 ? box : { x: box.x + x0 / u - 1, y: box.y + y0 / u - 1, w: (x1 - x0) / u + 4, h: (y1 - y0) / u + 4 };
    tight.set(key, t); return t;
  }
  const pose = (art, anim = 'idle', k = 0) => LS.rig.pose(anim, k, art.kind, art.rest);
  /* Whole figure, fitted into the square */
  function fitted(c, w, hh, key, box, draw, o = {}) {
    const t = bounds(key, box, draw), pad = o.pad ?? .06, u = Math.min(w * (1 - pad * 2) / t.w, hh * (1 - pad * 2) / t.h), s = A.cutout(t, u, 1, draw, { rim: o.rim ?? Math.max(1, w * .026), shadow: false }), x = w / 2 - s.w / 2, y = (o.foot ? hh * (1 - pad) - s.h : hh / 2 - s.h / 2);
    if (o.flat) { c.drawImage(A.tint(s.img, o.flat), x, y); return; } c.drawImage(s.img, x, y);
  }
  ui.foePic = (id, rem, o = {}) => canvas(rem, rem, (c, w, hh) => { const a = LS.foeArt[id]; fitted(c, w, hh, 'f' + id, a.box, g => a.draw(g, pose(a)), o); });
  /* Head and shoulders: [centre x, centre y, width], in puppet units */
  const FACE = { maren: [2, -70, 62], wren: [2, -68, 62], barley: [2, -66, 64], ottoline: [2, -70, 66], isolde: [2, -78, 68], goran: [2, -74, 64], pip: [2, -74, 84], vesna: [2, -72, 64], granny: [2, -72, 74], piper: [2, -76, 76], bruna: [6, -78, 78], tock: [0, -74, 66] };
  ui.heroPic = (id, rem, o = {}) => canvas(rem, rem, (c, w) => { const a = LS.heroArt[id], [x, y, W] = FACE[id], u = w / W, draw = g => a.draw(g, pose(a)), s = A.cutout(a.box, u, 1, draw, { rim: Math.max(1, w * .024), shadow: false }); c.drawImage(o.flat ? A.tint(s.img, o.flat) : s.img, w / 2 - x * u - s.ox, w / 2 - y * u - s.oy); });
  ui.towerPic = (type, lv, m, rem, o = {}) => canvas(rem, rem, (c, w, hh) => {
    const a = LS.towerArt[type], draw = g => {
      const crew = () => { for (const q of a.crew(lv, m)) { const t = LS.troopArt[q.art]; g.save(); g.translate(q.x, q.y); const k = .58 * (q.s || 1); g.scale(k, k); t.draw(g, pose(t)); g.restore(); } };
      a.back(g, lv, m); if (type === 'powder' || type === 'bee') { if (a.front) a.front(g, lv, m); if (a.top) a.top(g, lv, m); crew(); } else { crew(); if (a.front) a.front(g, lv, m); if (a.top) a.top(g, lv, m); }
    };
    fitted(c, w, hh, 't' + type + lv + m, a.box, draw, { pad: .03, ...o });
  });
  /* A living puppet: breathes, and strikes when tapped */
  ui.puppet = (art, rem, o = {}) => {
    const hr = o.h || rem, d = dpr(), k = A.canvas(rem * ui.rem * d, hr * ui.rem * d), c = k.getContext('2d'), t = bounds('p' + o.key, art.box, g => art.draw(g, pose(art))), u = Math.min(k.height * .74 / t.h, k.width * .62 / t.w), cache = {}, N = { idle: 6, walk: 8, attack: 10 };
    let time = 0, hit = -1; const q = { k, tick(dt) { time += dt; if (hit >= 0 && (hit += dt / .6) >= 1) hit = -1; const anim = hit >= 0 ? 'attack' : art.kind === 'fly' || o.walk ? 'walk' : 'idle', i = anim === 'attack' ? Math.min(9, hit * 10 | 0) : Math.floor(time * (anim === 'walk' ? 12 : 3.6)) % N[anim], key = anim + i; if (q.was === key) return; q.was = key;
      const s = cache[key] || (cache[key] = A.cutout(art.box, u, 1, g => art.draw(g, pose(art, anim, i / N[anim])), { rim: 2.4 * d })); c.clearRect(0, 0, k.width, k.height); const x = k.width / 2 - (t.x + t.w / 2) * u, y = k.height * .93 - (t.y + t.h) * u; c.save(); c.globalAlpha = .26; c.transform(1, 0, -.7, .26, x, y); c.drawImage(s.sh, -s.ox, -s.oy, s.w, s.h); c.restore(); c.drawImage(s.img, x - s.ox, y - s.oy); } };
    k.className = 'pic puppet'; k.style.width = rem + 'rem'; k.style.height = hr + 'rem'; k.addEventListener('click', () => { hit = 0; LS.audio.sfx('steel'); }); q.tick(0); ui.live.push(q); return k;
  };

  ui.logo = () => canvas(30, 16.4, (c, w) => {
    const u = w / 600; c.scale(u, u); c.textAlign = 'center'; c.lineJoin = 'round';
    const ear = (x, y, a, m) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(m * 1.5, 1.5); A.line(c, 'M0 60 C2 30 2 10 0 -8', '#5a2245', 9); A.line(c, 'M0 60 C2 30 2 10 0 -8', '#c98f2f', 4); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const g = A.oval(s * 7, 20 - i * 11, 6, 10, s * .5); c.fillStyle = '#5a2245'; c.lineWidth = 5; c.strokeStyle = '#5a2245'; c.stroke(g); A.piece(c, g, '#f0c14e', { s: .24 }); } A.piece(c, A.oval(0, -50, 6, 11), '#f7d777', { s: .2 }); c.restore(); };
    const word = (t, x, y, px, rim, edge) => { c.font = `800 ${px}px "Grenze Gotisch", serif`; c.save(); c.shadowColor = 'rgba(46,18,54,.55)'; c.shadowBlur = 14 * u; c.shadowOffsetY = 9 * u; c.strokeStyle = '#fff6e2'; c.lineWidth = rim; c.strokeText(t, x, y); c.restore(); c.strokeStyle = '#5a2245'; c.lineWidth = edge; c.strokeText(t, x, y); const g = c.createLinearGradient(0, y - px * .7, 0, y + px * .08); g.addColorStop(0, '#fff3bf'); g.addColorStop(.5, '#ffd262'); g.addColorStop(1, '#e09a2b'); c.fillStyle = '#8a3b22'; c.fillText(t, x + 2, y + 3); c.fillStyle = g; c.fillText(t, x, y); };
    word('Sheaf', 300, 268, 216, 36, 17); word('The Last', 300, 92, 88, 26, 12); ear(68, 216, -.42, 1); ear(532, 216, .42, -1);
  });

  /* ---- Sheets of paper laid over the scene ---- */
  const stack = ui.stack = [];
  ui.sheet = (cls, title, body, o = {}) => {
    const back = document.activeElement, id = 'sheet' + stack.length, close = () => { const i = stack.indexOf(me); if (i < 0) return; stack.splice(i, 1); veil.classList.add('out'); ui.live = ui.live.filter(q => !veil.contains(q.k)); setTimeout(() => veil.remove(), 180); if (o.onclose) o.onclose(); if (back && back.isConnected && back.focus) back.focus({ preventScroll: true }); };
    const sheet = h('section.sheet.' + cls, { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': title ? id : null, 'aria-label': title ? null : o.label, tabindex: '-1' }, title && h('h2.ribbon', { id }, h('span', title)), !o.stay && ui.token('close', 'Close', () => { LS.audio.sfx('page'); close(); }, { cls: 'x', size: 2, sound: null }), h('div.body', body));
    const veil = h('div.veil' + (o.side ? '.' + o.side : ''), { onpointerdown: e => { if (e.target === veil && !o.stay) { LS.audio.sfx('page'); close(); } } }, sheet), me = { veil, sheet, close, stay: o.stay, esc: o.esc };
    stack.push(me); ui.root.append(veil); LS.audio.sfx('page'); sheet.focus({ preventScroll: true }); return me;
  };
  ui.closeAll = () => { while (stack.length) stack[stack.length - 1].close(); };
  ui.stars = (n, of = 3, rem = 1.1) => h('span.stars', { role: 'img', 'aria-label': n + ' of ' + of + ' stars' }, Array.from({ length: of }, (_, i) => ui.icon(i < n ? 'star' : 'starout', rem, { rim: 0 })));

  /* Paper grain, painted once and handed to the stylesheet */
  ui.grain = () => { const k = A.canvas(160, 160), c = k.getContext('2d'), r = LS.util.rng(8); for (let i = 0; i < 2600; i++) { c.fillStyle = r() < .5 ? 'rgba(122,72,30,.05)' : 'rgba(255,255,255,.12)'; c.fillRect(r() * 160, r() * 160, 1 + r() * 2.4, 1); } for (let i = 0; i < 60; i++) { c.strokeStyle = 'rgba(122,72,30,.07)'; c.lineWidth = .7; const x = r() * 160, y = r() * 160; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 6, y + r() * 6 - 3, x + 13, y + r() * 8 - 4); c.stroke(); } return 'url(' + k.toDataURL() + ')'; };
})();
