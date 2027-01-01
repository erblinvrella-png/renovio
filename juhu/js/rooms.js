/* Rooms: circles you walk into. Inside, everyone is a circle, and you drag yourself to the people you like. */
(() => {
  'use strict';
  const App = window.App, CFG = window.JUHU_CONFIG, R = window.Rules, S = window.Sample;
  const { $, $$, esc, t, icon } = App;
  let pool;

  const there = (room) => room.people.filter((id) => !App.state.blocked.includes(id) && !App.state.gone.includes(id)).map((id) => App.people[id]);
  const rooms = () => S.rooms.filter((r) => there(r).length > 1);

  App.screens.rooms = {
    open(el) {
      App.bar('#FFFFFF');
      el.innerHTML = `<div class="rooms"><div class="pad"><h1 class="h1">${t('rooms_title')}</h1><p class="lead">${t('rooms_text')}</p></div><div class="pool"><div class="area"></div></div><p class="note">${t('rooms_sample')}</p></div>`;
      const area = $('.area', el), list = rooms(), count = list.map((r) => there(r).length);
      const box = { w: area.clientWidth, h: area.clientHeight };
      const spots = window.Physics.pack(count, box);
      const bodies = list.map((r, i) => {
        const b = App.el(`<button class="bubble" style="--c:${CFG.colours[r.colour]}"><b>${esc(App.say(r))}</b> <small>${t('here', { n: count[i] })}</small></button>`);
        /* start a little apart, then bump into place */
        const s = spots[i], dx = s.x - box.w / 2, dy = s.y - box.h / 2;
        return { el: b, room: r, r: s.r, x: box.w / 2 + dx * 1.35, y: box.h / 2 + dy * 1.35, vx: -dx * 2.6, vy: -dy * 2.6, drag: true };
      });
      pool = new App.Field(area, bodies, {
        pull: { x: box.w / 2, y: box.h / 2, k: 9 }, drag: 3.2, bounce: .5, tap: (b) => enter(b.room, b.el),
        resized: (f) => { const s = window.Physics.pack(count, f.box); f.o.pull.x = f.box.w / 2; f.o.pull.y = f.box.h / 2; f.bodies.forEach((b, i) => { b.r = s[i].r; b.x = s[i].x; b.y = s[i].y; b.el.style.width = b.el.style.height = b.r * 2 + 'px'; label(b); }); }
      });
      bodies.forEach(label);
    },
    close() { if (pool) pool.end(); pool = null; }, refresh() {}
  };

  /* the longest word decides how narrow the letters get */
  const label = (b) => {
    const el = $('b', b.el), words = App.say(b.room).split(' '), probe = document.createElement('span');
    probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:inherit';
    let size = Math.min(40, b.r * .36), wide = 105;
    el.append(probe);
    const longest = () => { el.style.fontSize = size + 'px'; el.style.fontStretch = wide + '%'; return Math.max(...words.map((w) => { probe.textContent = w; return probe.offsetWidth; })); };
    while (longest() > b.r * 1.56 && (wide > 62 || size > 12)) { if (wide > 62) wide -= 6; else size -= 1; }
    probe.remove();
  };

  /* ---------- inside ---------- */
  const enter = (room, from) => {
    const people = there(room), me = App.me(), lang = App.state.lang === 'de' ? 2 : 1, hint = !App.state.seen.room;
    let field;
    const pg = App.page(App.say(room), 'room', `<header class="head"><button class="round" data-do="close" aria-label="${t('leave')}">${icon('back')}</button><h1 class="h2">${esc(App.say(room))}</h1><span class="here">${t('here', { n: people.length + 1 })}</span></header>
      <div class="floor"><div class="area"></div></div><div class="vh" role="log" aria-live="polite"></div>
      <div class="low"><div class="slotcard"></div><div class="react">${['ha', 'same', 'juhu'].map((k) => `<button class="chip" data-do="react" data-k="${k}">${t('re_' + k)}</button>`).join('')}</div>
        <div class="write"><input maxlength="140" enterkeyhint="send" autocomplete="off" aria-label="${t('room_write')}" placeholder="${t('room_write')}"><button class="round" data-do="say" aria-label="${t('send')}">${icon('send')}</button></div></div>`, {
      react: (b) => react(b.dataset.k), say: () => talk(),
      send: () => { if (near) { App.sendTo(near.p); card(); } }, chat: (b, close) => { const id = near.p.id; close(true); App.chat(id); },
      see: () => { const p = near.p; App.profile(p, { gone: () => { part(); drop(p.id); } }); }, part: () => part()
    }, { onclose: () => { if (field) field.end(); clearTimeout(next); clearTimeout(back); App.bar('#FFFFFF'); } });
    const el = pg.el, area = $('.area', el), log = $('[role=log]', el), input = $('input', el), slot = $('.slotcard', el), PAD = 9;
    el.style.setProperty('--c', CFG.colours[room.colour]); App.bar(CFG.colours[room.colour]);
    if (from && !App.calm && el.animate) {
      const r = from.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      el.animate([{ clipPath: `circle(${r.width / 2}px at ${x}px ${y}px)` }, { clipPath: `circle(${far}px at ${x}px ${y}px)` }], { duration: 460, easing: 'cubic-bezier(.5,0,.2,1)' });
    }

    const W = area.clientWidth, H = area.clientHeight, size = Math.max(29, Math.min(50, Math.sqrt(W * H * .2 / (people.length + 1) / Math.PI)));
    const spot = (i) => { const a = i * 2.39996 + .6, far = Math.sqrt((i + .6) / (people.length + 1)); return { x: W / 2 + Math.cos(a) * far * (W / 2 - size), y: H / 2 + Math.sin(a) * far * (H / 2 - size) }; };
    const body = (p, i, self) => {
      const r = (self ? size * 1.12 : size) + PAD, e = App.el(`<button class="who ${self ? 'self' : ''}" style="padding:${PAD}px" aria-label="${self ? t('you') : `${esc(p.name)}, ${p.age}`}">${App.disc(p)}<em>${self ? t('you') : esc(p.name)}</em></button>`);
      const at = self ? { x: W / 2, y: H * .84 } : spot(i);
      return { el: e, p, self, r, x: at.x, y: at.y, turn: i * 1.7, drag: self };
    };
    const bodies = people.map((p, i) => body(p, i)), self = body(me, 99, true);
    bodies.push(self);
    let near = null, skip = null, walk = null, next, back, line = 0, reply = 0;
    const bubbles = new Map();

    /* where you stand when you talk to someone: close enough that the circles overlap */
    const touch = (b, ang) => { const d = (b.r + self.r - 2 * PAD) * .76, k = (v, m, r) => Math.min(Math.max(v, r), m - r); return { x: k(b.x + Math.cos(ang) * d, field.box.w, self.r), y: k(b.y + Math.sin(ang) * d, field.box.h, self.r) }; };
    const lens = App.el('<span class="lens" hidden><i></i></span>');
    area.append(lens);
    const bump = (b) => {
      near = b; b.held = true; self.held = self.loose = self.stuck = true;
      const at = touch(b, Math.atan2(self.y - b.y, self.x - b.x));
      self.x = at.x; self.y = at.y;
      const a = self.r - PAD, c = b.r - PAD;
      lens.hidden = false; lens.style.setProperty('--m', App.mix(b.p)); lens.style.width = lens.style.height = a * 2 + 'px'; lens.firstChild.style.width = lens.firstChild.style.height = c * 2 + 'px';
      App.buzz(14); card(); field.wake();
    };
    const part = (again) => {
      if (!near) return;
      const b = near; near = null; b.held = false; lens.hidden = true; self.stuck = false;
      if (!again) { self.held = self.loose = false; }
      const d = Math.hypot(self.x - b.x, self.y - b.y) || 1; b.vx += (b.x - self.x) / d * 120; b.vy += (b.y - self.y) / d * 120;
      card(); field.wake();
    };
    const drop = (id) => { const i = bodies.findIndex((b) => b.p.id === id); if (i > -1) { bodies[i].el.remove(); bodies.splice(i, 1); } $('.here', el).textContent = t('here', { n: bodies.length }); };
    const card = () => {
      $('.react', el).hidden = !!near;
      if (!near) { slot.innerHTML = hint && !App.state.seen.room ? `<p class="roomhint">${t('room_hint')}</p>` : ''; return; }
      const p = near.p;
      slot.innerHTML = `<div class="meetcard"><button class="mid" data-do="see" style="text-align:left"><span class="h3">${esc(p.name)}, ${p.age}</span><span class="small">${esc(p[App.state.lang].job)}</span></button>${App.sendButton(p)}<button class="round" data-do="part" aria-label="${t('close')}">${icon('x')}</button></div>`;
    };
    const unhint = () => { if (!App.state.seen.room) { App.state.seen.room = true; App.save(); card(); } };

    /* ---------- speech ---------- */
    const says = (b, text) => {
      const old = bubbles.get(b);
      if (old) { clearTimeout(old.timer); old.el.remove(); }
      if (bubbles.size >= (area.clientWidth > 700 ? 4 : 2) && !old) { const first = bubbles.keys().next().value; hush(first); }
      const e = App.el(`<div class="says in ${b.self ? 'own' : ''}"><span>${esc(text)}</span></div>`);
      area.append(e);
      bubbles.set(b, { el: e, w: e.offsetWidth, h: e.offsetHeight, timer: setTimeout(() => hush(b), 2900 + text.length * 48) });
      log.append(App.el(`<p>${b.self ? t('you') : esc(b.p.name)}: ${esc(text)}</p>`));
      place(); field.wake();
    };
    const hush = (b) => { const s = bubbles.get(b); if (!s) return; clearTimeout(s.timer); bubbles.delete(b); s.el.classList.add('go'); setTimeout(() => s.el.remove(), 300); };
    const place = () => {
      /* above or below the speaker, wherever it hides fewer people, and never on top of another bubble */
      const taken = [];
      bubbles.forEach((s, b) => {
        const r = b.r - PAD, x = Math.min(Math.max(b.x - s.w / 2, 8), field.box.w - s.w - 8), up = b.y - r - s.h - 9, low = b.y + r + 15;
        const hit = (y) => taken.find((q) => x < q.x + q.w + 5 && x + s.w + 5 > q.x && y < q.y + q.h + 5 && y + s.h + 5 > q.y), fits = (y) => y > 2 && y + s.h < field.box.h && !hit(y);
        const hides = (y) => bodies.reduce((n, o) => { const a = o.r - PAD - 6; return n + (o !== b && x < o.x + a && x + s.w > o.x - a && y < o.y + a && y + s.h > o.y - a ? (o === self || o === near ? 3 : 1) : 0); }, 0);
        const mate = near && (b === self ? near : b === near && self);
        if (mate) {
          /* you two: on the side away from the other one's face, and an older bubble in the way has to go */
          const inside = (y) => y > 2 && y + s.h < field.box.h;
          s.under = inside(mate.y < b.y ? low : up) ? mate.y < b.y : mate.y >= b.y;
          for (let q = hit(s.under ? low : up); q; q = hit(s.under ? low : up)) { hush(q.b); taken.splice(taken.indexOf(q), 1); }
        } else if (s.under == null && fits(up) && fits(low)) s.under = hides(low) < hides(up);
        else if (s.under == null || !fits(s.under ? low : up)) s.under = !fits(up) && (fits(low) || up < 2);
        let y = s.under ? low : up;
        for (let n = 0, q = hit(y); q && n < 3; n++, q = hit(y)) y = s.under ? q.y + q.h + 6 : q.y - s.h - 6;
        taken.push({ x, y, w: s.w, h: s.h, b });
        s.el.classList.toggle('under', s.under);
        s.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
        s.el.style.setProperty('--tip', Math.min(Math.max(b.x - x, 22), s.w - 22) + 'px');
      });
      if (near) {
        const a = self.r - PAD, c = near.r - PAD;
        lens.style.transform = `translate(${self.x - a}px,${self.y - a}px)`;
        lens.firstChild.style.left = near.x - c - (self.x - a) + 'px'; lens.firstChild.style.top = near.y - c - (self.y - a) + 'px';
      }
    };
    const by = (id) => bodies.find((b) => b.p.id === id);
    const go = () => {
      const all = room.talk, x = all[line % all.length];
      line++;
      const b = by(x[0]);
      if (b) says(b, x[lang]);
      next = setTimeout(go, (line % all.length ? 1500 : 7000) + x[lang].length * 42);
    };
    const answer = () => {
      clearTimeout(next); clearTimeout(back);
      back = setTimeout(() => {
        for (let i = 0; i < room.replies.length; i++) { const x = room.replies[reply++ % room.replies.length], b = by(x[0]); if (b) { says(b, x[lang]); break; } }
        next = setTimeout(go, 4200);
      }, 1500);
    };
    const talk = () => { const text = input.value.trim(); if (!text) { input.focus(); return; } input.value = ''; says(self, text); answer(); };
    const react = (k) => {
      says(self, t('re_' + k));
      bodies.forEach((b, i) => {
        if (b.self || b.held) return;
        if (k === 'juhu') b.vy -= 420 + (i % 3) * 90;
        if (k === 'ha') b.vx += (i % 2 ? 1 : -1) * 260;
        if (k === 'same') { b.vx += (self.x - b.x) * 1.5; b.vy += (self.y - b.y) * 1.5; }
      });
      field.wake();
    };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); talk(); } });
    area.addEventListener('pointerdown', (e) => { if (near && !e.target.closest('.b')) part(); });
    field = new App.Field(area, bodies, {
      drag: 1.1, bounce: .6, restless: !App.calm,
      before: (dt) => {
        if (!App.calm) bodies.forEach((b) => { if (b.self || b.held) return; b.turn += dt * (.5 + (b.r % 3) * .2); b.vx += Math.cos(b.turn) * 26 * dt; b.vy += Math.sin(b.turn * 1.3) * 26 * dt; });
        if (walk) {
          walk.t = Math.min(1, walk.t + dt / .38); const k = 1 - Math.pow(1 - walk.t, 3), to = touch(walk.to, walk.ang);
          self.x = walk.x + (to.x - walk.x) * k; self.y = walk.y + (to.y - walk.y) * k;
          if (walk.t === 1) { const w = walk; walk = null; bump(w.to); }
        }
      },
      drawn: () => { place(); },
      grabbed: () => { if (near) { skip = near; part(true); } self.loose = true; walk = null; unhint(); },
      moved: () => {
        if (near) return;
        bodies.forEach((b) => {
          if (b.self) return;
          const d = Math.hypot(b.x - self.x, b.y - self.y), reach = b.r + self.r - 2 * PAD;
          if (b === skip) { if (d > reach * 1.1) skip = null; return; }
          if (!near && d < reach * .84) bump(b);
        });
      },
      dropped: () => { self.loose = false; skip = null; },
      tap: (b) => {
        if (b.self) { if (near) part(); return; }
        if (near === b) { App.profile(b.p, { gone: () => { part(); drop(b.p.id); } }); return; }
        if (near) part(true);
        unhint();
        self.held = self.loose = true; b.held = true;
        const ang = Math.atan2(self.y - b.y, self.x - b.x);
        walk = { to: b, x: self.x, y: self.y, t: 0, ang };
        if (App.calm) { walk = null; bump(b); }
        field.wake();
      }
    });
    next = setTimeout(go, 800);
    card();
  };
})();
