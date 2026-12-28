/* Picture stories between the levels: a page of framed pictures that appear one after the other, with captions and speech balloons.
   And the talks on the field: whoever has something to say gets a face, a name and a box at the bottom. */
(function () {
  'use strict';
  const { clamp } = LS.util, ui = LS.ui, h = ui.h, S = LS.save, P = LS.pages, A = LS.paint, sfx = (k, d, p) => LS.audio.sfx(k, d, p), HIGH = 51.4, GAP = .9;

  /* ---- One picture: a still back, whatever moves, and a still front. The drawings are in js/art/tales.js. ---- */
  class Picture {
    constructor([id, , , w, hh]) { this.id = id; this.art = LS.panels[id]; this.w = (w - GAP) * 10; this.h = (hh - GAP) * 10; this.k = A.canvas(1, 1); this.k.className = 'pic'; this.k.setAttribute('aria-hidden', 'true'); this.t = -1; this.shelf = new Map(); }
    /* u: pixels a unit */
    fit(u) {
      if (this.u === u) return; this.u = u; this.shelf.clear(); this.k.width = Math.ceil(this.w * u); this.k.height = Math.ceil(this.h * u); this.kit = LS.panelKit(u, this.shelf, this.w, this.h);
      const layer = fn => { if (!fn) return null; const k = A.canvas(this.k.width, this.k.height), c = k.getContext('2d'); c.scale(u, u); fn(c, this.w, this.h, LS.util.rng(77), this.kit); return k; }; this.back = layer(this.art.still); this.front = layer(this.art.front); this.draw();
    }
    draw() { const c = this.k.getContext('2d'), u = this.u, t = Math.max(0, this.t); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(this.back, 0, 0); c.setTransform(u, 0, 0, u, 0, 0); if (this.art.live) this.art.live(c, t, this.w, this.h, this.kit); c.setTransform(1, 0, 0, 1, 0, 0); if (this.front) c.drawImage(this.front, 0, 0); }
    free() { for (const k of [this.k, this.back, this.front]) if (k) k.width = k.height = 0; for (const s of this.shelf.values()) if (s.img) s.img.width = s.img.height = 0; this.shelf.clear(); }
  }
  const words = q => q.at ? h('p.cap.' + q.at, { style: { '--w': q.w } }, q.text) : h('p.say.' + q.side, { style: { '--x': q.x, '--y': q.y, '--w': q.w, '--t': q.tail + '%' } }, q.text);

  /* As narrow as it can be without needing another line, so that no box has an empty end */
  const snug = e => { e.classList.add('bare'); e.style.width = ''; const size = parseFloat(getComputedStyle(e).fontSize), high = e.offsetHeight; let a = 2, b = Math.ceil(e.offsetWidth / size * 50) / 50; for (let i = 0; i < 9; i++) { const m = (a + b) / 2; e.style.width = m + 'em'; if (e.offsetHeight > high || e.scrollWidth > e.clientWidth) a = m; else b = m; } e.style.width = b + .06 + 'em'; e.classList.remove('bare'); }; // without the tail, which would count as something that sticks out

  /* The picture on the front of a story, for the book. Painted once, one after the other, when nothing else is going on. */
  const covers = new Map(); let queue = Promise.resolve();
  const cover = (T, rem, hr) => {
    const k = A.canvas(1, 1), w = Math.round(rem * ui.rem * Math.min(2, window.devicePixelRatio || 1)), hh = Math.round(w * hr / rem), key = T.id + w; k.className = 'pic'; k.setAttribute('aria-hidden', 'true'); k.style.width = rem + 'rem'; k.style.height = hr + 'rem'; k.width = w; k.height = hh; const show = c => k.getContext('2d').drawImage(c, 0, 0);
    if (covers.has(key)) { show(covers.get(key)); return k; } queue = queue.then(() => new Promise(r => setTimeout(r, 30))).then(() => { if (!covers.has(key)) { const [p, n] = T.cover, q = new Picture(T.pages[p][n]), u = Math.max(w / q.w, hh / q.h), c = A.canvas(w, hh); q.t = 2.6; q.fit(u); c.getContext('2d').drawImage(q.k, (w - q.w * u) / 2, (hh - q.h * u) * .4); q.free(); covers.set(key, c); } show(covers.get(key)); }); return k;
  };

  /* A whole story as a page of its own. arg: { id, then } */
  P.tale = (app, arg) => {
    const T = LS.story.tale(arg.id), strip = h('div.strip'), frame = h('div.frame', strip), dots = h('div.dots', { 'aria-hidden': 'true' }), more = ui.btn('Next', () => next(), { cls: 'go', sound: false }), skip = ui.btn('Skip', () => done(), { cls: 'plain', sound: 'page' }), live = h('p.unseen', { 'aria-live': 'polite' }), name = more.querySelector('b');
    let page = -1, shown = 0, wait = 0, pics = [], left = false, turning = false, beat = 0, cost = 0;
    const root = h('div.page.tale', { onclick: e => { if (!e.target.closest('button')) next(); } }, h('h2.ribbon', h('span', T.title)), frame, h('div.foot', h('div.skip', skip), dots, h('div.turn', more)), live);
    const done = () => { if (left) return; left = true; S.d.tales[T.id] = 1; S.write(); arg.then(); };
    const open = n => {
      for (const q of pics) q.free(); page = n; shown = 0; pics = []; const L = T.pages[n], last = n + 1 === T.pages.length;
      strip.replaceChildren(...L.map((q, i) => { const pic = new Picture(q); pics.push(pic); return h('figure.panel', { style: { left: q[1] + GAP / 2 + 'em', top: q[2] + GAP / 2 + 'em', width: q[3] - GAP + 'em', height: q[4] - GAP + 'em' } }, pic.k, (q[5] || []).map((w, k) => { const e = words(w); e.style.setProperty('--d', (.3 + k * .75) + 's'); return e; })); }));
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
    // thirty pictures a second are plenty for a painting, and fewer on a slow device, so that the buttons never have to wait for it
    ui.live.push({ k: root, tick(dt) { if (left || turning || !pics.length || app.busy) return; dt = Math.min(dt, .1); if (shown < pics.length) { if ((wait -= dt) <= 0) show(); } else if (!more.classList.contains('ready') && (wait -= dt) <= 0) more.classList.add('ready'); beat += dt; if (beat < clamp(cost * .0025, .03, .14)) return; const t0 = performance.now(); for (const q of pics) if (q.t >= 0) { q.t += beat; q.draw(); } beat = 0; cost += (performance.now() - t0 - cost) * .2; } });
    return root;
  };
  P.tale.cover = cover;
})();
