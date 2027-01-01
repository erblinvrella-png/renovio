/* Chats: new matches, conversations, who likes you, and the conversation itself. */
(() => {
  'use strict';
  const App = window.App, CFG = window.JUHU_CONFIG, R = window.Rules, S = window.Sample;
  const { $, $$, esc, t, icon } = App;
  let root, openId = null, live = null;

  /* an interest inside a sentence */
  App.tagIn = (k) => { const x = S.tags[k]; return App.state.lang === 'de' ? x.de_in || x.de : x.en[0].toLowerCase() + x.en.slice(1); };
  App.likes = () => App.state.likes.filter((id) => App.state.filters.show.includes(App.people[id].g));
  const tone = (p) => {
    let dots = '';
    (S.tones[p.id] || '').split('').forEach((c, i) => { const r = parseInt(c, 16) / 15 * .62; if (r > .08) dots += `<circle cx="${i % 13 + .5}" cy="${Math.floor(i / 13) + .5}" r="${r.toFixed(2)}"/>`; });
    return `<span class="tone" style="background:${App.colour(p)}"><svg viewBox="0 0 13 13" fill="${CFG.ink}" aria-hidden="true">${dots}</svg></span>`;
  };

  /* ---------- the list ---------- */
  const list = () => {
    const box = R.inbox(App.state), likes = App.likes().map((id) => App.people[id]), pro = R.isPro(App.state, App.now());
    const name = (id) => App.people[id];
    return `<div class="pad"><h1 class="h1">${t('chats_title')}</h1>
      ${likes.length ? `<button class="liked" data-do="liked"><span class="dots" aria-hidden="true">${likes.slice(0, 3).map((p) => (pro ? App.disc(p) : tone(p))).join('')}</span><span class="t">${t('liked_n', { n: likes.length })}</span><span class="see">${t('liked_see')}</span></button>` : ''}
      ${box.fresh.length ? `<section class="sec"><h2 class="h3">${t('new_matches')}</h2><div class="fresh">${box.fresh.map((id) => `<button data-do="open" data-id="${id}">${App.pair(name(id))}<span>${esc(name(id).name)}</span></button>`).join('')}</div></section>` : ''}
      ${box.talks.length ? `<section class="sec"><h2 class="h3">${t('talks')}</h2>${box.talks.map((c) => { const p = name(c.id); return `<button class="talk ${c.unread ? 'new' : ''} ${c.id === openId ? 'open' : ''}" data-do="open" data-id="${c.id}" style="--m:${App.mix(p)}">${App.disc(p)}<span class="mid"><span class="who">${esc(p.name)}</span><span class="last">${esc(c.last.from === 'me' ? t('you_said', { text: c.last.text }) : c.last.text)}</span></span><span class="end"><span>${App.when(c.last.at)}</span>${c.unread ? `<span class="n" aria-label="${t('unread', { n: c.unread })}">${c.unread}</span>` : ''}</span></button>`; }).join('')}</section>` : ''}
      ${!box.fresh.length && !box.talks.length ? `<div class="none"><h2 class="h2">${t('chats_empty')}</h2><p>${t('chats_empty_text')}</p><button class="btn fit" data-do="meet" style="justify-self:start">${t('finish')}</button></div>` : ''}</div>`;
  };
  const paint = () => {
    const box = $('.list', root), y = box.scrollTop;
    box.innerHTML = list(); box.scrollTop = y;
    const pane = $('.pane', root);
    if (!openId && !pane.firstChild) pane.innerHTML = `<div class="blank">${t('pick_chat')}</div>`;
  };

  /* ---------- one conversation ---------- */
  const thread = (p, host, close) => {
    const mixed = App.mix(p), same = App.me().colour === p.colour, mine = same ? mixed : App.colour(App.me());
    R.read(App.state, p.id); App.save(); App.openChat = p.id;
    host.innerHTML = `<section class="thread" aria-label="${esc(p.name)}" style="--m:${mixed};--c:${App.colour(p)};--mine:${mine};--on:${same ? '#fff' : 'var(--ink)'}">
      <header class="head"><button class="round back" data-do="back" aria-label="${t('back')}">${icon('back')}</button><button class="open" data-do="profile">${App.pair(p)}<span class="h3">${esc(p.name)}</span></button><button class="round" data-do="menu" aria-label="${t('menu')}">${icon('more')}</button></header>
      <div class="msgs" role="log" aria-live="polite"><p class="note">${t('chat_sample', { name: esc(p.name) })}</p></div>
      <div class="write"><textarea rows="1" maxlength="${CFG.maxMessage}" enterkeyhint="send" aria-label="${t('write_to', { name: esc(p.name) })}" placeholder="${t('write_to', { name: esc(p.name) })}"></textarea><button class="round" data-do="send" aria-label="${t('send')}">${icon('send')}</button></div></section>`;
    const el = host.firstChild, msgs = $('.msgs', el), input = $('textarea', el);
    let have = 0;
    const down = () => { msgs.scrollTop = msgs.scrollHeight; };
    const sync = (first) => {
      const all = App.state.chats[p.id] || [], w = $('.wait', msgs), st = $('.starts', msgs);
      for (; have < all.length; have++) {
        if (w) w.remove();
        const m = App.el(`<p class="msg ${all[have].from} ${first ? '' : 'now'}"></p>`);
        m.textContent = all[have].text; msgs.append(m);
        if (!first) down();
      }
      const typing = App.sim.typing(p.id), now = $('.wait', msgs);
      if (typing && !now) { msgs.append(App.el(`<div class="msg them wait now" role="img" aria-label="${t('typing', { name: esc(p.name) })}"><i></i><i></i><i></i></div>`)); down(); }
      if (!typing && now) now.remove();
      const asked = App.state.line[p.id] === -1 && all.length && all[all.length - 1].from === 'them', quiet = asked || !all.some((m) => m.from === 'me');
      if (!quiet && st) st.remove();
      if (quiet && !st) {
        const both = R.shared(App.me().tags, p.tags)[0];
        const ideas = [p[App.state.lang].ask].concat(asked ? [] : both ? t('chat_open_2', { tag: App.tagIn(both) }) : t('chat_open_3', { name: p.name }));
        msgs.append(App.el(`<div class="starts">${asked ? '' : `<span class="lab">${t('chat_start')}</span>`}${ideas.map((x) => `<button class="chip" data-do="idea">${esc(x)}</button>`).join('')}</div>`));
        if (!first) down();
      } else if (quiet && st && st.nextSibling) { msgs.append(st); down(); }
    };
    const grow = () => { input.style.height = 'auto'; input.style.height = Math.min(130, input.scrollHeight) + 'px'; };
    const say = (text) => {
      if (!R.say(App.state, p.id, 'me', text, App.now())) return;
      App.sim.answer(p.id, text.trim()); App.save(); sync(); down(); paintList();
    };
    const send = () => { const text = input.value; input.value = ''; grow(); say(text); input.focus(); };
    const gone = () => { stop(); close(); };
    App.acts(el, {
      back: () => close(), send, idea: (b) => say(b.textContent), profile: () => App.profile(p, { gone }),
      menu: () => App.sheet(t('menu'), `<div>${['see_profile', 'unmatch', 'report', 'block'].map((k) => `<button class="pick ${k === 'report' || k === 'block' ? 'bad' : ''}" data-do="${k}">${t(k)}</button>`).join('')}</div><button class="btn line" data-do="close">${t('cancel')}</button>`, {
        see_profile: (b, c) => { c(); App.profile(p, { gone }); }, unmatch: (b, c) => { c(); App.unmatch(p, gone); }, report: (b, c) => { c(); App.report(p, gone); }, block: (b, c) => { c(); App.block(p, gone); }
      })
    });
    input.addEventListener('input', grow);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); } });
    const timer = setInterval(() => sync(), 300), watch = new ResizeObserver(() => down());
    watch.observe(msgs);
    const stop = () => { clearInterval(timer); watch.disconnect(); if (App.openChat === p.id) App.openChat = null; if (openId === p.id) openId = null; };
    sync(true); down();
    return { stop, el };
  };
  const paintList = () => { if (root && root.isConnected) paint(); App.badge(); };

  App.chat = (id) => {
    const p = App.people[id];
    if (!p || !App.state.matches[id]) return;
    App.hideAll();
    if (App.at !== 'chats') App.go('chats');
    if (live) { live.stop(); live = null; }
    openId = id;
    if (App.wide()) {
      const pane = $('.pane', root);
      live = thread(p, pane, () => { openId = null; live = null; pane.innerHTML = ''; paintList(); });
      paintList(); $('textarea', pane).focus();
    } else {
      const pg = App.page(p.name, 'talkpage', '<div class="host" style="height:100%;min-height:0"></div>', {}, { onclose: () => { if (live) live.stop(); live = null; openId = null; App.bar('#FFFFFF'); paintList(); } });
      live = thread(p, $('.host', pg.el), () => pg.close());
      App.bar(App.mix(p)); paintList();
    }
  };

  /* ---------- who likes you ---------- */
  App.liked = () => {
    const pro = R.isPro(App.state, App.now()), people = App.likes().map((id) => App.people[id]);
    if (!pro) {
      App.sheet(t('liked_title'), `<div class="tones" aria-hidden="true">${people.map(tone).join('')}</div><h2 class="h1">${t('liked_n', { n: people.length })}</h2><p>${t('liked_free')}</p><div class="stack"><button class="btn" data-do="pro">${t('get_pro', { price: CFG.proPrice })}</button><button class="btn text" data-do="meet">${t('keep_looking')}</button></div>`, {
        pro: (b, c) => { c(); App.pro(); }, meet: (b, c) => { c(); App.go('meet'); } });
      return;
    }
    const pg = App.page(t('liked_title'), 'likes', `<div class="scroll"><div class="pad"><h1 class="h1">${t('liked_title')}</h1><p class="lead">${t('liked_text')}</p><div class="sec">${people.map((p) => `<div class="talk" data-id="${p.id}"><button class="who2" data-do="see" data-id="${p.id}">${App.disc(p)}<span class="mid"><span class="who">${esc(p.name)}, ${p.age}</span><span class="last">${esc(p[App.state.lang].job)}</span></span></button><button class="btn low fit" data-do="send" data-id="${p.id}">${t('send_match')}</button></div>`).join('')}</div></div></div>${App.shut()}`, {
      see: (b) => App.profile(App.people[b.dataset.id], { gone: () => b.closest('.talk').remove() }),
      send: (b, c) => { c(true); App.sendTo(App.people[b.dataset.id]); }
    });
    return pg;
  };

  App.screens.chats = {
    open(el) {
      root = el; App.bar('#FFFFFF');
      el.innerHTML = '<div class="chats"><div class="list"></div><div class="pane"></div></div>';
      App.acts($('.list', el), { open: (b) => App.chat(b.dataset.id), liked: App.liked, meet: () => App.go('meet') });
      paint();
    },
    close() { if (live) { live.stop(); live = null; } openId = null; },
    refresh() { if (openId && !App.state.matches[openId]) openId = null; paint(); }
  };
})();
