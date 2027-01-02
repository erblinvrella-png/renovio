/* Picture stories between the levels: a page of framed pictures that appear one after the other, with captions and speech balloons.
   And the talks on the field: whoever has something to say gets a face, a name and a box at the bottom. */
(function () {
  'use strict';
  const { clamp } = LS.util, ui = LS.ui, h = ui.h, S = LS.save, P = LS.pages, A = LS.paint, sfx = (k, d, p) => LS.audio.sfx(k, d, p), HIGH = 51.4, GAP = .9;

  /* ---- One picture, in layers from far to near: the sky, clouds that move along it, a still middle with everything that lives on it, and a still front.
     Every layer is painted a little larger than the frame, the near ones most, so that the camera can wander and the picture gets depth.
     The drawings are in js/art/tales.js. ---- */
  const FAR = 1.03, MID = 1.055, NEAR = 1.12;
  /* More light on a finished picture: black stays black, everything else shines by this much more */
  const SUN = { fields: .4, bush: .34, stand: .34, camp: .34, cradles: .26, pot: .3, homeward: .06, gatekeeper: .2, table: .32, shadow: .2, mosaic: .2, beacon: .2, breath: .2 };
  class Picture {
    constructor([id, , , w, hh], calm) { this.id = id; this.calm = calm; this.art = LS.panels[id]; this.w = (w - GAP) * 10; this.h = (hh - GAP) * 10; this.k = A.canvas(1, 1); this.k.className = 'pic'; this.k.setAttribute('aria-hidden', 'true'); this.t = -1; this.shelf = new Map(); this.layers = []; }
    /* u: pixels a unit */
    fit(u) {
      if (this.u === u) return; this.wipe(); this.u = u; this.k.width = Math.ceil(this.w * u); this.k.height = Math.ceil(this.h * u); const { art, w, h } = this;
      const layer = (fn, z) => { if (!fn) return null; const k = A.canvas(Math.ceil(w * u * z), Math.ceil(h * u * z)), c = k.getContext('2d'), kit = LS.panelKit(u * z, this.shelf, w, h, this.calm); c.scale(u * z, u * z); kit.fixed = true; fn(c, w, h, LS.util.rng(77), kit); kit.fixed = false; this.layers.push(k); return { k, z, kit }; };
      this.sky = layer(art.sky, FAR); this.sheets = art.clouds ? art.clouds(w, h) : []; this.layers.push(...this.sheets.map(q => q.k)); this.back = layer(art.still, MID); this.front = layer(art.front, NEAR); this.draw();
    }
    /* Where the camera looks, from -1 to 1: it comes in from one side, then it only breathes. What shakes the ground shakes the camera. */
    look(t) { if (this.calm) return [0, 0]; const [a, b] = this.art.pan || [1, .3], q = 1 - (1 - clamp(t / 6.5, 0, 1)) ** 3, s = this.art.shake ? this.art.shake(t) : 0; return [clamp(a * (q - 1) + q * .5 * Math.sin(t * .29) + s * Math.sin(t * 57), -1, 1), clamp(b * (q - 1) + q * .34 * Math.sin(t * .23 + 1) + s * Math.sin(t * 71 + 1), -1, 1)]; }
    /* share: how many of its new poses a figure may take up (1: all of them), ms: how long it may paint new parts */
    draw(share = 1, ms = 0) {
      const S = this.shelf; S.share = share; S.left = ms; S.need = 0; if (S.met) S.met.clear(); const c = this.k.getContext('2d'), { u, w, h, art } = this, t = this.shelf.now = Math.max(0, this.t), [X, Y] = this.look(t), off = z => [Math.round((1 - z + X * (z - 1)) * w * u / 2), Math.round((1 - z + Y * (z - 1)) * h * u / 2)], still = q => { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(q.k, ...off(q.z)); }, live = q => c.setTransform(u * q.z, 0, 0, u * q.z, ...off(q.z));
      if (this.sky) still(this.sky); for (const q of this.sheets) { c.setTransform(u, 0, 0, u, off(FAR)[0], 0); c.globalAlpha = q.a ?? 1; const W = q.w || q.k.width, x = ((t * q.v + (q.x || 0)) % W + W) % W; LS.panelTools.band(c, q, q.k, x, q.y, W, q.h, w); c.globalAlpha = 1; }
      still(this.back); live(this.back); this.back.kit.parts(c, t); if (art.live) art.live(c, t, w, h, this.back.kit);
      if (this.front) { still(this.front); live(this.front); this.front.kit.parts(c, t); } const k = Math.round(255 * (SUN[this.id] ?? .28)); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'color-dodge'; c.fillStyle = `rgb(${k},${k},${k})`; c.fillRect(0, 0, this.k.width, this.k.height); c.globalCompositeOperation = 'source-over'; this.sweep(t);
    }
    /* what has not been needed for a while is forgotten: a phone allows a page only so much memory for pictures */
    sweep(t) { if (t - (this.swept || 0) < 2) return; this.swept = t; for (const [k, s] of this.shelf) if (s.img && t - s.at > 5) { s.img.width = s.img.height = 0; this.shelf.delete(k); } }
    wipe() { for (const k of this.layers) k.width = k.height = 0; for (const s of this.shelf.values()) if (s.img) s.img.width = s.img.height = 0; this.layers = []; this.shelf.clear(); if (this.shelf.cast) { for (const f of this.shelf.cast.values()) { f.solo.free(); if (f.img) A.free(f.img); } this.shelf.cast.clear(); } }
    /* While it is not there yet, or nothing much is going on: the parts of its figures, for a few ms. Returns whether there was anything left to do. */
    ready(ms) { const t0 = performance.now(); for (const f of this.shelf.cast ? this.shelf.cast.values() : []) { if (f.solo.there || !f.solo.from) continue; f.solo.act('', 0, 0, undefined, ms - (performance.now() - t0)); if (performance.now() - t0 > ms) return true; } return false; }
    free() { this.wipe(); this.k.width = this.k.height = 0; this.u = 0; }
  }
  const words = q => q.at ? h('p.cap.' + q.at, { style: { '--w': q.w } }, q.text) : h('p.say.' + q.side, { style: { '--x': q.x, '--y': q.y, '--w': q.w, '--t': q.tail + '%' } }, q.text);

  /* As narrow as it can be without needing another line, so that no box has an empty end */
  const snug = e => { e.classList.add('bare'); e.style.width = ''; const size = parseFloat(getComputedStyle(e).fontSize), high = e.offsetHeight; let a = 2, b = Math.ceil(e.offsetWidth / size * 50) / 50; for (let i = 0; i < 9; i++) { const m = (a + b) / 2; e.style.width = m + 'em'; if (e.offsetHeight > high || e.scrollWidth > e.clientWidth) a = m; else b = m; } e.style.width = b + .06 + 'em'; e.classList.remove('bare'); }; // without the tail, which would count as something that sticks out

  /* The picture on the front of a story, for the book. Painted once, one after the other, when nothing else is going on. */
  const covers = new Map(); let queue = Promise.resolve();
  const cover = (T, rem, hr) => {
    const k = A.canvas(1, 1), w = Math.round(rem * ui.rem * Math.min(2, window.devicePixelRatio || 1)), hh = Math.round(w * hr / rem), key = T.id + w; k.className = 'pic'; k.setAttribute('aria-hidden', 'true'); k.style.width = rem + 'rem'; k.style.height = hr + 'rem'; k.width = w; k.height = hh; const show = c => k.getContext('2d').drawImage(c, 0, 0);
    if (covers.has(key)) { show(covers.get(key)); return k; } queue = queue.then(() => new Promise(r => setTimeout(r, 30))).then(() => { if (!covers.has(key)) { const [p, n] = T.cover, q = new Picture(T.pages[p][n], true), u = Math.max(w / q.w, hh / q.h), c = A.canvas(w, hh); q.t = 2.6; q.fit(u); c.getContext('2d').drawImage(q.k, (w - q.w * u) / 2, (hh - q.h * u) * .4); q.free(); covers.set(key, c); } show(covers.get(key)); }); return k;
  };

  /* A whole story as a page of its own. arg: { id, then } */
  P.tale = (app, arg) => {
    const T = LS.story.tale(arg.id), strip = h('div.strip'), frame = h('div.frame', strip), dots = h('div.dots', { 'aria-hidden': 'true' }), more = ui.btn('Next', () => next(), { cls: 'go', sound: false }), skip = ui.btn('Skip', () => done(), { cls: 'plain', sound: 'page' }), live = h('p.unseen', { 'aria-live': 'polite' }), name = more.querySelector('b');
    let page = -1, shown = 0, wait = 0, pics = [], left = false, turning = false, beat = 0, cost = 0;
    const root = h('div.page.tale', { onclick: e => { if (!e.target.closest('button')) next(); } }, h('h2.ribbon', h('span', T.title)), frame, h('div.foot', h('div.skip', skip), dots, h('div.turn', more)), live);
    const done = () => { if (left) return; left = true; S.d.tales[T.id] = 1; S.write(); arg.then(); };
    const open = n => {
      for (const q of pics) q.free(); page = n; shown = 0; pics = []; const L = T.pages[n], last = n + 1 === T.pages.length;
      strip.replaceChildren(...L.map((q, i) => { const pic = new Picture(q, app.view.calm); pics.push(pic); return h('figure.panel', { style: { left: q[1] + GAP / 2 + 'em', top: q[2] + GAP / 2 + 'em', width: q[3] - GAP + 'em', height: q[4] - GAP + 'em' } }, pic.k, (q[5] || []).map((w, k) => { const e = words(w); e.style.setProperty('--d', (.3 + k * .75) + 's'); return e; })); }));
      dots.replaceChildren(...T.pages.length > 1 ? T.pages.map((_, i) => h('i' + (i === n ? '.on' : ''))) : []); name.textContent = last ? 'Go on' : 'Next'; more.classList.remove('ready'); root.seat(); wait = .25;
    };
    /* the next picture; how long it stays alone depends on how much there is to read */
    const show = () => { const e = strip.children[shown], q = T.pages[page][shown], text = (q[5] || []).map(w => w.text).join(' '); e.classList.add('on'); pics[shown].t = 0; live.textContent = text; sfx(pics[shown].art.sound || 'page', .05); shown++; wait = 1.7 + text.length * .052; };
    const next = () => {
      if (left || turning) return; if (shown < pics.length) { show(); return; }
      if (page + 1 < T.pages.length) { turning = true; sfx('page'); strip.classList.add('out'); setTimeout(() => { if (left) return; strip.classList.remove('out'); turning = false; open(page + 1); }, app.view.calm ? 10 : 330); } else done();
    };
    /* the buttons go below the page or beside it, whichever leaves more room for the page */
    root.seat = () => { if (page < 0) { open(0); return; } const room = side => { root.classList.toggle('beside', side); return Math.min(frame.clientWidth, frame.clientHeight / HIGH * 100) * .985; }, a = room(false), b = room(true), W = Math.max(a, b); if (a >= b) room(false); strip.style.fontSize = (W / 100).toFixed(3) + 'px'; strip.style.setProperty('--f', clamp(2.9 - W / 660, 1.86, 2.12).toFixed(2)); // small screens get larger letters
      const u = clamp(W / 1000 * Math.min(window.devicePixelRatio || 1, 2), .5, 1.7); for (const q of pics) q.fit(Math.round(u * 50) / 50); for (const e of strip.querySelectorAll('.cap,.say')) snug(e); };
    root.key = e => { if (e.key === 'Escape') { done(); return true; } if (['Enter', ' ', 'ArrowRight'].includes(e.key)) { next(); return true; } return false; };
    root.gone = () => { left = true; for (const q of pics) q.free(); pics = []; };
    /* As often as the screen can show it; less often where that would take more than some two thirds of the time, so that the buttons never have to wait for it. The figures may have 9 ms of that for all pictures together. */
    ui.live.push({ k: root, tick(dt) { if (left || turning || !pics.length || app.busy) return; dt = Math.min(dt, .1); if (shown < pics.length) { if ((wait -= dt) <= 0) show(); } else if (!more.classList.contains('ready') && (wait -= dt) <= 0) more.classList.add('ready'); beat += dt; if (beat < clamp(cost * .0016, .004, .14)) return; const t0 = performance.now(), on = pics.filter(q => q.t >= 0), need = on.reduce((n, q) => n + q.shelf.need, 0), share = Math.min(1, 9 / Math.max(.1, need)); let ms = 6; for (const q of on) { q.t += beat; q.draw(share, ms); ms = Math.min(ms, q.shelf.left); } beat = 0; cost += (performance.now() - t0 - cost) * .2; for (const q of pics) if (ms > 0 && q.ready(ms)) break; } });
    return root;
  };
  P.tale.cover = cover;
})();
