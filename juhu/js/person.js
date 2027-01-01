/* Everything about one person: profile, match moment, report, block, unmatch. */
(() => {
  'use strict';
  const App = window.App, CFG = window.JUHU_CONFIG, R = window.Rules, S = window.Sample;
  const { $, esc, t, icon } = App;

  App.words = (x) => (x == null ? '' : typeof x === 'string' ? x : x[App.state.lang] || '');
  App.tagList = (p, most) => {
    const both = R.shared(App.me().tags, p.tags), rest = p.tags.filter((k) => !both.includes(k));
    const tag = (k, b) => `<li class="tag ${b ? 'both' : ''}">${esc(App.say(S.tags[k]))}</li>`;
    return both.map((k) => tag(k, 1)).concat(rest.map((k) => tag(k))).slice(0, most || 99).join('');
  };
  App.about = (p, pictures = []) => {
    const x = p[App.state.lang], both = R.shared(App.me().tags, p.tags), rest = p.tags.filter((k) => !both.includes(k));
    const list = (keys, b) => `<ul class="tags">${keys.map((k) => `<li class="tag ${b ? 'both' : ''}">${esc(App.say(S.tags[k]))}</li>`).join('')}</ul>`;
    return `<div class="about"><p class="bio">${esc(x.bio)}</p>${pictures.map((f) => `<img class="wide" src="${App.file(f)}" alt="">`).join('')}
      <dl>${p.prompts.map((q, i) => `<div><dt>${esc(App.say(S.prompts[q]))}</dt><dd>${esc(x.answers[i])}</dd></div>`).join('')}</dl>
      <div>${both.length ? `<p class="lab">${t('both_like')}</p>${list(both, 1)}` : ''}${rest.length ? `<p class="lab">${t(both.length ? 'likes_too' : 'likes')}</p>${list(rest)}` : ''}</div>
      <div><p class="small">${t('sample_person', { name: p.name })}</p><div class="safe"><button class="btn text" data-do="report">${t('report')}</button><button class="btn text" data-do="block">${t('block')}</button></div></div></div>`;
  };

  const wasSent = (id) => App.state.swipes.some((x) => x.id === id && x.dir === 'send');

  /* Sends a match from anywhere except the big cards */
  App.sendTo = (p) => {
    const r = R.send(App.state, p.id, App.now());
    if (r === 'limit') { App.limit(); return r; }
    if (r === 'sent') { App.sim.sent(p.id); App.toast(t('sent_to', { name: p.name }), { person: p }); }
    App.save(); App.refresh();
    if (r === 'match') App.match(p);
    return r;
  };
  App.sendButton = (p) => (App.state.matches[p.id] ? `<button class="btn" data-do="chat">${t('open_chat')}</button>`
    : wasSent(p.id) ? `<button class="btn" disabled>${t('already_sent')}</button>` : `<button class="btn" data-do="send">${t('send_match')}</button>`);

  /* ---------- profile: on Meet you have just seen the first photo, from anywhere else the page starts with it ---------- */
  App.profile = (p, o = {}) => {
    const foot = () => (o.decide ? `<div class="duo"><button class="round" data-do="pass" aria-label="${t('pass_label', { name: p.name })}">${icon('x')}</button><button class="btn" data-do="send">${t('send_match')}</button></div>` : App.sendButton(p));
    const pg = App.page(p.name, 'prof', `<div class="scroll"><div class="pad">${o.decide ? '' : `<img class="wide first" src="${App.file(p.photos[0])}" alt="">`}<h1 class="name big">${esc(p.name)} <i>${p.age}</i></h1><p class="meta">${esc(p[App.state.lang].job)}, ${t('km_away', { km: p.km })}</p>${App.about(p, p.photos.slice(1))}</div></div><div class="foot">${foot()}</div>${App.shut()}`, {
      pass: (b, close) => { close(); o.decide('pass'); },
      send: (b, close) => { if (o.decide) { close(); o.decide('send'); } else if (App.sendTo(p) !== 'limit') $('.foot', pg.el).innerHTML = foot(); },
      chat: (b, close) => { close(); App.chat(p.id); },
      report: (b, close) => App.report(p, () => { close(); if (o.gone) o.gone(); }),
      block: (b, close) => App.block(p, () => { close(); if (o.gone) o.gone(); })
    });
    pg.el.style.setProperty('--bg', App.colour(p)); pg.el.style.setProperty('--m', App.mix(p));
    const n = $('.name', pg.el);
    App.fit(n, n.parentNode.clientWidth - 2 * parseFloat(getComputedStyle(n.parentNode).paddingLeft) - (o.decide ? 54 : 0), 58, 74);
    return pg;
  };

  /* ---------- the moment two people match ---------- */
  App.match = (p) => {
    if (!App.state.matches[p.id]) return;
    const me = App.me(), m = App.mix(p);
    const pg = App.page(t('match_line', { name: p.name }), 'match', `<div class="wash"></div><div class="duet"></div><div class="top"><p class="big">${t('match_word')}</p></div>
      <div class="foot"><div class="lines"><h1 class="h2">${t('match_line', { name: esc(p.name) })}</h1><p>${t('match_colour')}</p></div><div class="stack"><button class="btn white" data-do="chat">${t('say_hi', { name: esc(p.name) })}</button><button class="btn line" data-do="close">${t('keep_looking')}</button></div></div>`, {
      chat: (b, close) => { close(true); App.hideAll(); App.chat(p.id); }
    });
    const el = pg.el, word = $('.big', el), foot = $('.foot', el), wash = $('.wash', el);
    el.style.setProperty('--m', m);
    let pair, size;
    const lay = () => {
      const W = el.clientWidth, H = el.clientHeight, top = $('.top', el);
      App.fit(word, Math.min(top.clientWidth, 760), Math.min(120, H * .15), H * .2);
      if (W > 760) top.style.textAlign = 'center';
      const a = top.offsetTop + word.offsetHeight + 14, b = foot.offsetTop, room = b - a;
      /* on a tall screen they meet diagonally, on a wide one side by side */
      const tall = room > W * .9, dx = tall ? .5 : .66, dy = tall ? .46 : 0;
      size = Math.round(Math.min(W * (tall ? .78 : .56), room * .96 / (1 + dy)));
      const gx = size * dx, gy = size * dy, x = (W - size - gx) / 2, y = a + (room - size - gy) / 2, cx = W / 2, cy = y + (size + gy) / 2, far = Math.hypot(W, H);
      Object.assign(wash.style, { left: cx - far + 'px', top: cy - far + 'px', width: far * 2 + 'px', height: far * 2 + 'px' });
      const old = $('.bump', el);
      pair = App.bump(me, p, m, { size, ax: x, ay: y, bx: x + gx, by: y + gy, far: x + size + 10, deep: size * .1, slope: dy / dx * .7 });
      if (old) old.replaceWith(pair.el); else $('.duet', el).append(pair.el);
      return { far };
    };
    const g = lay(), wide = word.style.fontStretch;
    const done = () => { wash.style.transform = 'none'; };
    if (App.calm || !wash.animate) done();
    else {
      word.style.opacity = foot.style.opacity = 0;
      pair.run(880).then(() => {
        if (!el.isConnected) return;
        App.buzz([18, 40, 30]);
        word.style.opacity = foot.style.opacity = '';
        wash.animate([{ transform: `scale(${size * .22 / g.far})` }, { transform: 'scale(1)' }], { duration: 620, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = done;
        word.animate([{ fontStretch: '50%', transform: 'translateY(24px)', opacity: 0 }, { opacity: 1, offset: .25 }, { fontStretch: wide, transform: 'none', opacity: 1 }], { duration: 620, easing: 'cubic-bezier(.2,1.4,.4,1)' });
        foot.animate([{ transform: 'translateY(30px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 460, delay: 240, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.2,1)' });
      });
    }
    const again = () => { if (!el.isConnected) removeEventListener('resize', again); else lay(); };
    addEventListener('resize', again);
  };

  /* ---------- safety ---------- */
  App.block = (p, after) => App.sheet(t('block_title', { name: p.name }), `<h2 class="h1">${t('block_title', { name: esc(p.name) })}</h2><p>${t('block_text', { name: esc(p.name) })}</p><div class="stack"><button class="btn" data-do="yes">${t('block')}</button><button class="btn text" data-do="close">${t('cancel')}</button></div>`, {
    yes: (b, close) => { close(); R.block(App.state, p.id); App.sim.forget(p.id); App.save(); App.toast(t('blocked', { name: p.name })); if (after) after(); App.refresh(); }
  });
  App.report = (p, after) => {
    let why = null;
    const list = ['underage', 'fake', 'rude', 'nude', 'money', 'other'];
    const sh = App.sheet(t('report_title', { name: p.name }), `<h2 class="h1">${t('report_title', { name: esc(p.name) })}</h2><p>${t('report_text', { name: esc(p.name) })}</p>
      <div role="radiogroup" aria-label="${t('report')}">${list.map((k) => `<button class="pick" role="radio" aria-checked="false" data-do="why" data-k="${k}">${t('r_' + k)}<span class="o"></span></button>`).join('')}</div>
      <div class="stack"><button class="btn" data-do="yes" disabled>${t('report_send')}</button><button class="btn text" data-do="close">${t('cancel')}</button></div>`, {
      why: (b) => { why = b.dataset.k; App.$$('.pick', sh.el).forEach((x) => x.setAttribute('aria-checked', x === b)); $('[data-do=yes]', sh.el).disabled = false; },
      yes: (b, close) => { close(); R.report(App.state, p.id, why, App.now()); App.sim.forget(p.id); App.save(); App.toast(t('reported', { name: p.name })); if (after) after(); App.refresh(); }
    });
  };
  App.unmatch = (p, after) => App.sheet(t('unmatch_title', { name: p.name }), `<h2 class="h1">${t('unmatch_title', { name: esc(p.name) })}</h2><p>${t('unmatch_text')}</p><div class="stack"><button class="btn" data-do="yes">${t('unmatch')}</button><button class="btn text" data-do="close">${t('cancel')}</button></div>`, {
    yes: (b, close) => { close(); R.unmatch(App.state, p.id); App.sim.forget(p.id); App.save(); App.toast(t('unmatched', { name: p.name })); if (after) after(); App.refresh(); }
  });
})();
