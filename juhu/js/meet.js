/* Meet: one person per screen. Drag right sends a match, left moves on. */
(() => {
  'use strict';
  const App = window.App, CFG = window.JUHU_CONFIG, R = window.Rules, S = window.Sample;
  const { $, $$, esc, t, icon } = App;
  App.wide = () => matchMedia('(min-width: 900px), (min-width: 700px) and (max-height: 520px)').matches;

  let el, top, under, drag, swallow;

  /* ---------- the ring: one dot for every match you can still send today ---------- */
  App.ring = () => {
    const n = R.left(App.state, App.now()), all = CFG.freePerDay;
    if (n === Infinity) return '<svg class="ring" viewBox="0 0 50 50" aria-hidden="true"><circle class="lens" cx="19.5" cy="25" r="9.5"/><circle class="lens" cx="30.5" cy="25" r="9.5"/></svg>';
    let dots = '';
    for (let i = 0; i < all; i++) { const a = (i / all) * Math.PI * 2 - Math.PI / 2; dots += `<circle cx="${(25 + 20.5 * Math.cos(a)).toFixed(2)}" cy="${(25 + 20.5 * Math.sin(a)).toFixed(2)}" r="2.3" class="${i < n ? '' : 'used'}"/>`; }
    return `<svg class="ring" viewBox="0 0 50 50" aria-hidden="true">${dots}<text x="25" y="31" text-anchor="middle">${n}</text></svg>`;
  };
  const ring = (hit) => {
    const b = $('.send', el);
    if (!b) return;
    const old = $('.ring', b), fresh = App.el(App.ring());
    /* keep the old dots so that the one you just used fades out */
    if (old && old.children.length === fresh.children.length) [...fresh.children].forEach((c, i) => { const o = old.children[i]; if (c.tagName === 'text') o.textContent = c.textContent; else o.setAttribute('class', c.getAttribute('class') || ''); });
    else if (old) old.replaceWith(fresh); else b.prepend(fresh);
    if (hit) { b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); }
    if (top) { const n = R.left(App.state, App.now()); $('.vh', b).textContent = t(n === Infinity ? 'send_to_pro' : 'send_to', { name: top.person.name, n }); $('.pass', el).setAttribute('aria-label', t('pass_label', { name: top.person.name })); }
  };

  /* ---------- cards ---------- */
  const make = (p) => {
    const card = App.el(`<article class="card" style="--c:${App.colour(p)};--m:${App.mix(p)}" aria-label="${esc(p.name)}, ${t('years', { n: p.age })}">
      <div class="photo"><img src="${App.file(p.photos[0])}" alt="" draggable="false">${p.photos.length > 1 ? `<div class="bars">${p.photos.map((x, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>` : ''}<ul class="stickers">${App.tagList(p, 3)}</ul></div>
      <div class="panel"><button class="open" data-do="profile"><span class="name big">${esc(p.name)} <i>${p.age}</i></span><span class="meta"><span>${esc(p[App.state.lang].job)}, ${t('km_away', { km: p.km })}</span>${icon('up')}</span><span class="vh">${t('open_profile', { name: esc(p.name) })}</span></button>
        <div class="more">${App.about(p)}</div></div></article>`);
    card.person = p; card.photo = 0;
    return card;
  };
  const fit = (card) => {
    const n = $('.name', card), panel = $('.panel', card), pad = 2 * parseFloat(getComputedStyle(panel).paddingLeft), w = panel.clientWidth - pad;
    const size = Math.min(w * .235, innerHeight * (App.wide() ? .19 : .108));
    App.fit(n, w, size, size * 1.38);
  };
  const show = (p) => { const c = make(p); el.prepend(c); fit(c); return c; };
  const draw = () => {
    $$('.card, .empty', el).forEach((n) => n.remove());
    const list = R.deck(App.state, S.people);
    top = under = null;
    const none = !list.length;
    $('.acts', el).hidden = none;
    el.classList.toggle('over', none);
    if (none) { empty(); return; }
    top = show(list[0]);
    if (list[1]) { under = show(list[1]); under.inert = true; }
    App.bar(CFG.ink);
    $('.yes', el).style.setProperty('--m', App.mix(top.person));
    ring(); ahead(list);
  };
  const ahead = (list) => list.slice(1, 4).forEach((p) => p.photos.forEach((f) => { const i = new Image(); i.src = App.file(f); }));

  const empty = () => {
    App.bar(App.colour(App.me()));
    const open = App.state.swipes.filter((x) => !App.state.matches[x.id] && !App.state.blocked.includes(x.id)).slice(-10).map((x) => App.people[x.id]);
    el.prepend(App.el(`<div class="empty"><div class="crowd" aria-hidden="true">${open.map((p) => App.disc(p)).join('')}</div><h1 class="h1">${t('empty_title')}</h1><p>${t('empty_text')}</p><div class="stack"><button class="btn" data-do="again" ${open.length ? '' : 'hidden'}>${t('empty_again')}</button><button class="btn line" data-do="filters">${t('empty_filters')}</button></div></div>`));
  };

  /* ---------- dragging ---------- */
  const place = (dx, dy) => {
    const W = el.clientWidth, far = dx / (W * (App.wide() ? .2 : .32));
    top.style.transform = `translate(${dx}px,${dy * .35}px) rotate(${dx / W * 9}deg)`;
    const grow = (x) => (x <= .08 ? 0 : Math.min(1.14, .25 + x * .75) * (x >= 1 ? 1.1 : 1));
    $('.yes', el).style.transform = `scale(${grow(far)})`;
    $('.no', el).style.transform = `scale(${grow(-far)})`;
    if (Math.abs(far) >= 1 && !drag.over) { drag.over = true; App.buzz(8); } else if (Math.abs(far) < 1) drag.over = false;
  };
  const calmDown = () => $$('.swell', el).forEach((s) => { s.classList.add('rest'); s.style.transform = ''; });
  const settle = () => { if (top) { top.classList.remove('held'); top.classList.add('back'); top.style.transform = ''; } calmDown(); };

  const down = (e) => {
    if (!top || e.button || !top.contains(e.target) || App.top()) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, on: e.target, trail: [] };
    swallow = false;
  };
  const move = (e) => {
    if (!drag || e.pointerId !== drag.id || !top) return;
    drag.dx = e.clientX - drag.x; drag.dy = e.clientY - drag.y;
    if (!drag.moved) {
      if (Math.hypot(drag.dx, drag.dy) < 8) return;
      if (App.wide() && e.pointerType === 'touch' && Math.abs(drag.dy) > Math.abs(drag.dx)) { drag = null; return; }
      drag.moved = true;
      try { el.setPointerCapture(drag.id); } catch (err) { /* fine without */ }
      top.classList.remove('back'); top.classList.add('held');
      $$('.swell', el).forEach((s) => s.classList.remove('rest'));
      unhint();
    }
    drag.trail.push([e.clientX, e.timeStamp]); if (drag.trail.length > 6) drag.trail.shift();
    place(drag.dx, drag.dy);
  };
  const up = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    if (!d.moved) { if (e.type === 'pointerup' && d.on.closest('.photo')) nextPhoto(e.clientX); return; }
    swallow = true; setTimeout(() => { swallow = false; }, 60);
    const a = d.trail[0], z = d.trail[d.trail.length - 1], v = a && z && z[1] > a[1] ? (z[0] - a[0]) / (z[1] - a[1]) : 0;
    const far = el.clientWidth * (App.wide() ? .2 : .32);
    if (e.type === 'pointercancel') settle();
    else if (d.dy < -90 && Math.abs(d.dx) < 70 && !App.wide()) { settle(); open(); }
    else if (Math.abs(d.dx) > far || (Math.abs(v) > .55 && v * d.dx > 0 && Math.abs(d.dx) > 36)) decide(d.dx > 0 ? 'send' : 'pass', d.dy);
    else settle();
  };
  const nextPhoto = (x) => {
    const p = top.person, n = p.photos.length;
    if (n < 2) { if (!App.wide()) open(); return; }
    const r = $('.photo', top).getBoundingClientRect(), step = x < r.left + r.width * .3 ? n - 1 : 1;
    top.photo = (top.photo + step) % n;
    $('.photo > img', top).src = App.file(p.photos[top.photo]);
    $$('.bars i', top).forEach((b, i) => b.classList.toggle('on', i === top.photo));
  };

  /* ---------- deciding ---------- */
  const decide = (dir, dy = 0) => {
    if (!top) return;
    const card = top, p = card.person, now = App.now(), side = dir === 'send' ? 1 : -1;
    let result = 'pass';
    if (dir === 'send') {
      result = R.send(App.state, p.id, now);
      if (result === 'limit') { settle(); App.limit(); return; }
      if (result === 'sent') App.sim.sent(p.id);
    } else R.pass(App.state, p.id, now);
    App.save(); unhint();
    /* the card leaves, the next one is ready at once */
    const s = $(dir === 'send' ? '.yes' : '.no', el);
    s.classList.add('rest'); s.style.transform = 'scale(1.25)';
    setTimeout(calmDown, 170);
    card.classList.remove('held', 'back'); card.classList.add('going'); card.inert = true;
    void card.offsetWidth;
    card.style.transform = `translate(${side * el.clientWidth * 1.2}px,${dy * .5 + 30}px) rotate(${side * 13}deg)`;
    setTimeout(() => card.remove(), 360);
    top = under; under = null;
    if (!top) setTimeout(() => { if (!top) draw(); }, 200);
    else {
      top.inert = false;
      const mixNext = App.mix(top.person);
      setTimeout(() => $('.yes', el) && $('.yes', el).style.setProperty('--m', mixNext), 400);
      const list = R.deck(App.state, S.people), at = list.indexOf(top.person);
      if (list[at + 1]) setTimeout(() => { if (top && !under) { under = show(list[at + 1]); under.inert = true; ahead(list.slice(at + 1)); } }, 30);
    }
    ring(dir === 'send');
    App.badge();
    if (result !== 'match') App.tell((dir === 'send' ? t('sent_to', { name: p.name }) + '. ' : '') + (top ? t('now_showing', { name: top.person.name, age: top.person.age }) : ''));
    if (result === 'match') { setTimeout(() => App.match(p), 260); return; }
    const n = R.left(App.state, now);
    if (dir === 'send' && (n === 5 || n === 1)) App.toast(t('left_toast', { n }));
  };
  const undo = () => {
    const last = App.state.swipes[App.state.swipes.length - 1], r = R.undo(App.state, App.now());
    if (r.ok) {
      App.sim.forget(r.id); App.save(); draw();
      if (top && top.person.id === r.id && top.animate && !App.calm) { const side = last.dir === 'send' ? 1 : -1; top.animate([{ transform: `translate(${side * 110}%,20px) rotate(${side * 12}deg)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,1.2,.4,1)' }); }
    } else if (r.why === 'match') App.toast(t('undo_match', { name: App.people[last.id].name }));
    else if (r.why === 'none' || !last) App.toast(t('undo_none'));
    else {
      const p = App.people[last.id];
      App.sheet(t('undo_title', { name: p.name }), `<div class="center">${App.disc(p)}</div><h2 class="h1">${t('undo_title', { name: esc(p.name) })}</h2><p>${t('undo_text')}</p><div class="stack"><button class="btn" data-do="pro">${t('get_pro', { price: CFG.proPrice })}</button><button class="btn text" data-do="close">${t('keep_looking')}</button></div>`, { pro: (b, close) => { close(); App.pro(); } });
    }
  };
  const open = () => { if (top) App.profile(top.person, { decide: (dir) => decide(dir) }); };
  const unhint = () => { const h = $('.hint', el); if (h) { h.remove(); App.state.seen.hint = true; App.save(); } };

  /* ---------- today's 20 are used up ---------- */
  App.limit = () => {
    const now = App.now(), today = R.dayOf(now), n = CFG.freePerDay;
    const sent = App.state.swipes.filter((x) => x.dir === 'send' && R.dayOf(x.at) === today).slice(-n);
    const grid = sent.map((x) => App.disc(App.people[x.id], App.state.matches[x.id] ? 'yes' : '')).join('') + '<i></i>'.repeat(n - sent.length);
    let timer;
    const sh = App.sheet(t('limit_title', { n }), `<div class="twenty" aria-hidden="true">${grid}</div><h2 class="h1">${t('limit_title', { n })}</h2><div><p>${t('limit_next', { n })}</p><p class="clock" role="timer"></p></div><p>${t('limit_note')}</p>
      <div class="stack"><button class="btn" data-do="pro">${t('get_pro', { price: CFG.proPrice })}</button><button class="btn line" data-do="rooms">${t('go_rooms')}</button><button class="btn text" data-do="close">${t('keep_looking')}</button></div>`, {
      pro: (b, close) => { close(); App.pro(); }, rooms: (b, close) => { close(); App.hideAll(); App.go('rooms'); }
    }, { cls: 'own', onclose: () => clearInterval(timer) });
    const tick = () => { const c = $('.clock', sh.el); c.textContent = App.clock(R.untilMidnight(App.now())); if (R.left(App.state, App.now()) > 0) { sh.close(); App.refresh(); } };
    tick(); timer = setInterval(tick, 500);
  };

  /* ---------- filters ---------- */
  App.filters = () => {
    const f = App.state.filters, KM = 100, OLD = 60;
    const sh = App.sheet(t('filters'), `<h2 class="h1">${t('filters')}</h2>
      <div><p class="lab" id="f1">${t('f_show')}</p><div class="chips" role="group" aria-labelledby="f1" style="margin-top:8px">${[['w', 'women'], ['m', 'men'], ['x', 'nonbinary']].map(([k, w]) => `<button class="chip" data-do="show" data-k="${k}" aria-pressed="${f.show.includes(k)}">${t(w)}</button>`).join('')}</div></div>
      <div><p class="lab age"></p><div class="rng" id="ages"><input type="range" min="${CFG.minAge}" max="${OLD}" value="${f.min}" aria-label="${t('f_min')}"><input type="range" min="${CFG.minAge}" max="${OLD}" value="${f.max}" aria-label="${t('f_max')}"></div></div>
      <div><p class="lab km"></p><div class="rng" id="kms"><input type="range" min="1" max="${KM}" value="${f.km}" aria-label="${t('f_km', { km: '' }).trim()}"></div></div>
      <button class="switch" role="switch" data-do="common" aria-checked="${f.common}"><span>${t('f_common')}</span><i></i></button>
      <button class="btn" data-do="close"></button>`, {
      show: (b) => { const k = b.dataset.k, on = !f.show.includes(k); f.show = on ? f.show.concat(k) : f.show.filter((x) => x !== k); b.setAttribute('aria-pressed', on); paint(); },
      common: (b) => { f.common = !f.common; b.setAttribute('aria-checked', f.common); paint(); }
    }, { onclose: () => { App.save(); App.refresh(); if (el && el.isConnected) draw(); } });
    const [a, b] = $$('#ages input', sh.el), km = $('#kms input', sh.el);
    const paint = () => {
      const pc = (v, lo, hi) => (v - lo) / (hi - lo) * 100 + '%', n = R.deck(App.state, S.people).length, go = $('.btn[data-do=close]', sh.el);
      $('#ages', sh.el).style.setProperty('--a', pc(f.min, CFG.minAge, OLD)); $('#ages', sh.el).style.setProperty('--b', pc(f.max, CFG.minAge, OLD));
      $('#kms', sh.el).style.setProperty('--a', '0%'); $('#kms', sh.el).style.setProperty('--b', pc(f.km, 1, KM));
      $('.age', sh.el).textContent = f.max >= OLD ? t('f_age_open', { a: f.min }) : t('f_age', { a: f.min, b: f.max });
      $('.km', sh.el).textContent = f.km >= KM ? t('f_km_any') : t('f_km', { km: f.km });
      go.textContent = n ? t('f_result', { n }) : t('f_none');
    };
    a.addEventListener('input', () => { f.min = Math.min(+a.value, f.max - 1); a.value = f.min; paint(); });
    b.addEventListener('input', () => { f.max = Math.max(+b.value, f.min + 1); b.value = f.max; paint(); });
    km.addEventListener('input', () => { f.km = +km.value; paint(); });
    paint();
  };

  const key = (e) => {
    if (App.top() || !el || !el.isConnected || e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    const k = e.key;
    if (k === 'ArrowRight') decide('send'); else if (k === 'ArrowLeft') decide('pass'); else if (k === 'ArrowUp' && !App.wide()) open(); else if (k === 'z' || k === 'Z') undo(); else return;
    e.preventDefault();
  };
  addEventListener('keydown', key);

  App.screens.meet = {
    open(root) {
      root.innerHTML = `<section class="meet" aria-label="${t('nav_meet')}"><div class="top"><span class="word">${esc(CFG.name.toUpperCase())}</span><button class="round white" data-do="filters" aria-label="${t('filters')}">${icon('filter')}</button></div>
        <div class="swell yes" aria-hidden="true"><span>${t('send_short')}</span></div><div class="swell no" aria-hidden="true"><span>${t('pass_short')}</span></div>
        <div class="acts"><button class="round pass" data-do="pass">${icon('x')}</button><button class="round" data-do="undo" aria-label="${t('undo_label')}">${icon('undo')}</button><button class="btn send" data-do="send"><span>${t('send_match')}</span> <span class="vh"></span></button></div></section>`;
      el = root.firstChild;
      App.acts(el, {
        filters: App.filters, undo, again: () => { R.resetDeck(App.state); App.save(); draw(); },
        pass: () => decide('pass'), send: () => decide('send'), hint: () => { unhint(); if (top && !App.calm && top.animate) top.animate([{ transform: 'none' }, { transform: 'translateX(70px) rotate(2deg)', offset: .35 }, { transform: 'translateX(-26px) rotate(-1deg)', offset: .7 }, { transform: 'none' }], { duration: 800, easing: 'ease-in-out' }); },
        profile: () => { if (!swallow && !App.wide()) open(); },
        report: () => App.report(top.person, draw), block: () => App.block(top.person, draw)
      });
      el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move);
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      draw();
      if (!App.state.seen.hint && top) el.append(App.el(`<div class="hint" role="note"><p class="h2">${t('hint_title')}</p><p>${t('hint_text', { n: CFG.freePerDay })}</p><button class="btn low" data-do="hint">${t('hint_ok')}</button></div>`));
    },
    refresh() { ring(); if (top && !R.deck(App.state, S.people).includes(top.person)) draw(); },
    resize() { [top, under].forEach((c) => c && fit(c)); }
  };
})();
