/* Building blocks every screen uses: saving, texts, icons, circles for people, sheets, pages, short messages. */
(() => {
  'use strict';
  const CFG = window.JUHU_CONFIG, R = window.Rules, S = window.Sample, T = window.Text;
  const App = window.App = { state: null, screens: {}, people: {}, calm: matchMedia('(prefers-reduced-motion: reduce)').matches };
  S.people.forEach((p) => { App.people[p.id] = p; });
  App.now = () => Date.now();
  App.$ = (sel, el = document) => el.querySelector(sel);
  App.$$ = (sel, el = document) => [...el.querySelectorAll(sel)];

  /* ---------- saving: on this device only ----------
     After a reload, a browser can hand a page that was opened from a file an old localStorage.
     So a second copy goes into IndexedDB, and the newer of the two counts. */
  const KEY = 'juhu-preview';
  const shelf = new Promise((ok) => {
    try {
      const r = indexedDB.open(KEY, 1);
      r.onupgradeneeded = () => r.result.createObjectStore('state');
      r.onsuccess = () => ok(r.result);
      r.onerror = (e) => { e.preventDefault(); ok(null); };
    } catch (e) { ok(null); /* not allowed in this viewer */ }
  });
  const second = (mode, run) => shelf.then((db) => db && new Promise((ok) => {
    const job = db.transaction('state', mode), r = run(job.objectStore('state'));
    job.oncomplete = () => ok(r.result); job.onabort = () => ok(null);
  })).catch(() => null);
  const read = (json) => { try { const s = JSON.parse(json); return s && s.v === 1 ? s : null; } catch (e) { return null; } };
  const use = (s) => {
    App.state = Object.assign(R.fresh(), { pending: [], line: {}, seen: {} }, s);
    if (!App.state.lang) App.state.lang = /^de/i.test(navigator.language || '') ? 'de' : 'en';
  };
  const write = (s) => {
    s.rev = Math.max((App.state.rev || 0) + 1, Date.now());
    const json = JSON.stringify(s);
    try { localStorage.setItem(KEY, json); } catch (e) { /* no storage here: everything works until the page is closed */ }
    second('readwrite', (x) => x.put(json, KEY));
  };
  App.load = () => { let s = null; try { s = read(localStorage.getItem(KEY)); } catch (e) { /* start fresh */ } use(s); };
  App.catchUp = async () => {
    const s = read(await Promise.race([second('readonly', (x) => x.get(KEY)), new Promise((r) => setTimeout(r, 900))]));
    if (s && s.rev > (App.state.rev || 0)) use(s);
  };
  App.save = () => write(App.state);
  /* an empty copy, not none: otherwise an old one could come back */
  App.wipe = () => write({ v: 1 });

  /* ---------- words ---------- */
  const esc = App.esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
  App.t = (key, v = {}) => {
    const lang = T[App.state.lang], k = v.n === 1 && lang[key + '_1'] ? key + '_1' : key;
    return (lang[k] || key).replace(/\{(\w+)\}/g, (m, name) => (name === 'app' ? CFG.name : v[name] == null ? m : v[name]));
  };
  App.say = (x) => x[App.state.lang];
  App.date = (when) => {
    const d = typeof when === 'string' ? new Date(when + 'T12:00:00') : new Date(when);
    return d.toLocaleDateString(App.state.lang === 'de' ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  };
  App.clock = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)), p = (n) => String(n).padStart(2, '0'); return `${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`; };
  App.when = (at) => {
    const d = new Date(at), loc = App.state.lang === 'de' ? 'de-DE' : 'en-GB';
    return R.dayOf(at) === R.dayOf(App.now()) ? d.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString(loc, { day: 'numeric', month: 'short' });
  };

  /* ---------- html ---------- */
  App.el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  /* One listener per area: <button data-do="send"> calls acts.send */
  App.acts = (el, acts) => el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-do]');
    if (b && el.contains(b) && acts[b.dataset.do] && !b.disabled) acts[b.dataset.do](b, e);
  });

  const shapes = {
    meet: '<circle cx="8.6" cy="12" r="6.6"/><circle cx="15.4" cy="12" r="6.6"/>',
    meet_on: '<circle cx="8.6" cy="12" r="6.6"/><circle cx="15.4" cy="12" r="6.6"/><path fill="currentColor" d="M12 6.35a6.6 6.6 0 0 1 0 11.3 6.6 6.6 0 0 1 0-11.3z"/>',
    rooms: '<circle cx="8.8" cy="8.6" r="6"/><circle cx="18.6" cy="14.6" r="3.6"/><circle cx="9.6" cy="19.4" r="2.6"/>',
    rooms_on: '<g fill="currentColor"><circle cx="8.8" cy="8.6" r="6"/><circle cx="18.6" cy="14.6" r="3.6"/><circle cx="9.6" cy="19.4" r="2.6"/></g>',
    chats: '<path d="M12.4 3.6c5 0 8.8 3.5 8.8 8s-3.8 8-8.8 8c-1.3 0-2.6-.2-3.7-.7L4 20.4l1.2-4.1a7.6 7.6 0 0 1-1.6-4.7c0-4.5 3.8-8 8.8-8z"/>',
    chats_on: '<path fill="currentColor" d="M12.4 3.6c5 0 8.8 3.5 8.8 8s-3.8 8-8.8 8c-1.3 0-2.6-.2-3.7-.7L4 20.4l1.2-4.1a7.6 7.6 0 0 1-1.6-4.7c0-4.5 3.8-8 8.8-8z"/>',
    x: '<path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/>', undo: '<path d="M8.5 4.5L4 9l4.5 4.5M4.5 9H14a5.5 5.5 0 0 1 0 11h-3"/>',
    filter: '<path d="M3.5 7.5h7M18 7.5h2.5M3.5 16.5H6M13.5 16.5h7"/><circle cx="14.2" cy="7.5" r="3.2"/><circle cx="9.8" cy="16.5" r="3.2"/>',
    back: '<path d="M14.5 5L7.5 12l7 7"/>', up: '<path d="M5 14.5l7-7 7 7"/>', send: '<path d="M12 19.5V5M5.5 11.2L12 4.7l6.5 6.5"/>',
    more: '<g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/></g>',
    check: '<path d="M4.5 12.7l5 5L19.5 7"/>', plus: '<path d="M12 4.5v15M4.5 12h15"/>'
  };
  App.icon = (n) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${shapes[n]}</svg>`;

  /* ---------- people ---------- */
  App.file = (path) => (window.JUHU_FILES && window.JUHU_FILES[path]) || path;
  App.me = () => App.state.me;
  App.colour = (p) => CFG.colours[p.colour];
  App.mix = (p) => R.mix(App.colour(App.me()), App.colour(p));
  App.age = (p) => p.age || R.ageOn(p.birth, App.now());
  App.inner = (p) => (p.disc ? `<img src="${esc(App.file(p.disc))}" alt="" draggable="false">` : `<b>${esc(Array.from(p.name)[0].toUpperCase())}</b>`);
  App.disc = (p, cls = '') => `<span class="disc ${cls}" style="--c:${App.colour(p)}">${App.inner(p)}</span>`;
  /* The other person's circle with yours on top. Where they meet, the colours mix. */
  App.pair = (p) => `<span class="pair" style="--m:${App.mix(p)}" aria-hidden="true">${App.disc(p, 'a')}${App.disc(App.me(), 'b')}<span class="lens"></span></span>`;
  App.theme = () => {
    const me = App.me(), c = me ? App.colour(me) : CFG.colours.sun;
    document.documentElement.style.setProperty('--me', c);
    return c;
  };
  App.bar = (c) => { const m = App.$('meta[name=theme-color]'); if (m) m.content = c; };

  /* A name or word exactly as wide as its column: first the letters get wider or narrower, then bigger or smaller. */
  App.fit = (el, width, size, max) => {
    const set = (px, wide) => { el.style.fontSize = px + 'px'; el.style.fontStretch = wide + '%'; };
    set(size, 150);
    let w = el.offsetWidth;
    if (!w || !width) return;
    if (w <= width) { set(Math.min(max || size, size * width / w), 150); return; }
    let lo = 50, hi = 150;
    for (let i = 0; i < 8; i++) { const mid = (lo + hi) / 2; set(size, mid); if (el.offsetWidth > width) hi = mid; else lo = mid; }
    set(size, lo);
    w = el.offsetWidth;
    if (w > width) set(size * width / w, lo);
  };

  /* Two big circles that run into each other. Returns { el, run }. */
  App.bump = (a, b, mixed, g) => {
    const circle = (p, size) => `<span class="d" style="--c:${App.colour(p)};width:${size}px;height:${size}px;font-size:${size * .5}px">${App.inner(p)}</span>`;
    const el = App.el(`<div class="bump" aria-hidden="true">${circle(a, g.size)}${circle(b, g.size)}<span class="lens" style="--m:${mixed};width:${g.size}px;height:${g.size}px"><i style="width:${g.size}px;height:${g.size}px"></i></span></div>`);
    const [da, db, lens] = el.children, hole = lens.firstChild;
    const put = (n, x, y) => { n.style.left = x + 'px'; n.style.top = y + 'px'; };
    put(da, g.ax, g.ay); put(db, g.bx, g.by); put(lens, g.bx, g.by); put(hole, g.ax - g.bx, g.ay - g.by);
    /* both come from outside, go a little too far, and settle */
    const run = (ms = 900) => {
      if (App.calm || !da.animate) return Promise.resolve();
      const far = g.far, deep = g.deep || 26, dir = { dx: Math.sign(g.bx - g.ax) || 1, dy: g.slope || 0 };
      const way = (f) => [f(far, far * dir.dy), f(-deep, -deep * dir.dy), f(deep * .3, deep * .3 * dir.dy), f(0, 0)];
      const mv = (x, y) => ({ transform: `translate(${x}px,${y}px)` });
      const time = (keys) => keys.map((k, i) => Object.assign(k, { offset: [0, .46, .72, 1][i], easing: ['cubic-bezier(.5,0,.75,.6)', 'cubic-bezier(.3,0,.3,1)', 'ease-in-out', 'linear'][i] }));
      const o = { duration: ms, fill: 'backwards' };
      da.animate(time(way((x, y) => mv(-x * dir.dx, -y))), o);
      db.animate(time(way((x, y) => mv(x * dir.dx, y))), o);
      lens.animate(time(way((x, y) => mv(x * dir.dx, y))), o);
      hole.animate(time(way((x, y) => mv(-2 * x * dir.dx, -2 * y))), o);
      return new Promise((done) => setTimeout(done, ms * .44));
    };
    return { el, run };
  };

  /* ---------- iPhones lay the keyboard over the page: keep everything inside the part that is still visible ---------- */
  const seen = window.visualViewport, html = document.documentElement;
  if (seen) {
    const fitIn = () => {
      const typing = /^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName || ''), on = typing && seen.scale < 1.02 && html.clientHeight - seen.height > 80;
      html.classList.toggle('typing', on);
      if (on) { html.style.setProperty('--off', seen.offsetTop + 'px'); html.style.setProperty('--see', seen.height + 'px'); }
    };
    seen.addEventListener('resize', fitIn); seen.addEventListener('scroll', fitIn);
  }

  /* ---------- pages and sheets on top of the app ---------- */
  const stack = [];
  const over = () => document.getElementById('over'), base = () => document.getElementById('app');
  const quiet = () => { base().inert = stack.length > 0; stack.forEach((o, i) => { o.el.inert = i < stack.length - 1; }); };
  let guard = false;
  const arm = () => { if (!guard) { try { history.pushState({ juhu: 1 }, ''); guard = true; } catch (e) { /* not possible in this viewer */ } } };
  App.show = (el, o = {}) => {
    const item = { el, was: document.activeElement, onclose: o.onclose };
    stack.push(item);
    over().append(el);
    quiet(); arm();
    if (el.tabIndex < 0) el.tabIndex = -1;
    (App.$('[data-first]', el) || el).focus({ preventScroll: true });
    return (fast) => App.hide(item, fast);
  };
  App.hide = (item, fast) => {
    const i = stack.indexOf(item);
    if (i < 0) return;
    stack.splice(i, 1);
    if (item.onclose) item.onclose();
    item.el.inert = true;
    item.el.classList.add('out');
    setTimeout(() => item.el.remove(), fast || App.calm ? 0 : 230);
    quiet();
    if (item.was && item.was.isConnected) item.was.focus({ preventScroll: true });
  };
  App.top = () => stack[stack.length - 1];
  App.hideAll = () => { while (stack.length) App.hide(stack[stack.length - 1], true); };
  addEventListener('popstate', () => { guard = false; if (stack.length) { App.hide(App.top()); if (stack.length) arm(); } else if (App.back) App.back(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && stack.length) { e.preventDefault(); App.hide(App.top()); } });

  App.sheet = (label, html, acts = {}, o = {}) => {
    const el = App.el(`<div class="veil" role="dialog" aria-modal="true" aria-label="${esc(label)}"><section class="sheet ${o.cls || ''}">${html}</section></div>`);
    const close = App.show(el, o);
    el.addEventListener('pointerdown', (e) => { if (e.target === el) close(); });
    const all = {};
    Object.keys(acts).forEach((k) => { all[k] = (b, e) => acts[k](b, close, e); });
    App.acts(el, Object.assign({ close: () => close() }, all));
    return { el, close };
  };
  App.page = (label, cls, html, acts = {}, o = {}) => {
    const el = App.el(`<section class="page ${cls}" role="dialog" aria-modal="true" aria-label="${esc(label)}">${html}</section>`);
    const close = App.show(el, o);
    const all = {};
    Object.keys(acts).forEach((k) => { all[k] = (b, e) => acts[k](b, close, e); });
    App.acts(el, Object.assign({ close: () => close() }, all));
    return { el, close };
  };
  App.shut = () => `<button class="round white shut" data-do="close" aria-label="${App.t('close')}">${App.icon('x')}</button>`;

  /* ---------- short messages at the top ---------- */
  App.toast = (text, o = {}) => {
    const box = document.getElementById('toasts'), tag = o.tap ? 'button' : 'div';
    const el = App.el(`<${tag} class="toast ${o.person ? '' : 'plain'}">${o.person ? App.pair(o.person) : ''}<span>${esc(text)}</span></${tag}>`);
    while (box.children.length > 1) box.firstChild.remove();
    box.append(el);
    const go = () => { el.classList.add('out'); setTimeout(() => el.remove(), 260); };
    const timer = setTimeout(go, o.ms || 3600);
    if (o.tap) el.addEventListener('click', () => { clearTimeout(timer); el.remove(); o.tap(); });
  };
  /* for screen readers only */
  App.tell = (text) => { const el = document.getElementById('tell'); el.textContent = ''; setTimeout(() => { el.textContent = text; }, 30); };
  App.buzz = (ms) => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* no vibration */ } };

  /* ---------- your own photo: a 4:5 picture, and a round portrait printed in your colour ---------- */
  const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  App.readPhoto = async (file) => {
    const url = await new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(file); });
    const im = await load(url), W = im.naturalWidth, H = im.naturalHeight, w = Math.min(W, H * .8), h = w / .8;
    const c = document.createElement('canvas'); c.width = Math.round(Math.min(880, w)); c.height = Math.round(c.width / .8);
    c.getContext('2d').drawImage(im, (W - w) / 2, (H - h) * .35, w, h, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', .82);
  };
  App.print = async (src, hex) => {
    const im = await load(src), n = 400, c = document.createElement('canvas'); c.width = c.height = n;
    const w = Math.min(im.naturalWidth, im.naturalHeight), x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(im, (im.naturalWidth - w) / 2, (im.naturalHeight - w) * .3, w, w, 0, 0, n, n);
    const d = x.getImageData(0, 0, n, n), px = d.data, seen = new Array(256).fill(0), g = new Uint8Array(n * n);
    for (let i = 0; i < g.length; i++) { g[i] = px[i * 4] * .299 + px[i * 4 + 1] * .587 + px[i * 4 + 2] * .114; seen[g[i]]++; }
    const at = (share) => { let sum = 0, v = 0; while (v < 255 && (sum += seen[v]) < share * g.length) v++; return v; };
    const lo = at(.015), hi = Math.max(lo + 1, at(.985)), mid = Math.min(.96, Math.max(.04, (at(.5) - lo) / (hi - lo)));
    const gam = Math.min(1.25, Math.max(.42, Math.log(.56) / Math.log(mid)));
    const rgb = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), ink = rgb(CFG.ink), col = rgb(hex);
    for (let i = 0; i < g.length; i++) {
      const t = Math.pow(Math.min(1, Math.max(0, (g[i] - lo) / (hi - lo))), gam);
      for (let k = 0; k < 3; k++) px[i * 4 + k] = t < .6 ? ink[k] + (col[k] - ink[k]) * t / .6 : col[k] + (255 - col[k]) * .55 * (t - .6) / .4;
    }
    x.putImageData(d, 0, 0);
    return c.toDataURL('image/jpeg', .84);
  };
})();
