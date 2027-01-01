/* Me: your profile as others see it, your plan, settings, safety, and the tools that exist only in this preview. Also the Pro page. */
(() => {
  'use strict';
  const App = window.App, CFG = window.JUHU_CONFIG, R = window.Rules, S = window.Sample;
  const { $, $$, esc, t, icon } = App;
  let root;
  const isPro = () => R.isPro(App.state, App.now());

  const poster = () => {
    const me = App.me(), pic = me.photos[0], job = App.words(me.job);
    return `<div class="poster" style="--c:${App.colour(me)}"><div class="photo ${pic ? '' : 'letter'}">${pic ? `<img src="${esc(App.file(pic))}" alt="">` : `<b aria-hidden="true">${esc(Array.from(me.name)[0].toUpperCase())}</b>`}</div>
      <div class="panel"><h1 class="name big">${esc(me.name)} <i>${App.age(me)}</i></h1>${job ? `<p class="meta">${esc(job)}</p>` : ''}</div></div>`;
  };
  const row = (act, title, text, right) => `<button class="row" data-do="${act}"><span class="mid"><b>${title}</b>${text ? `<small>${text}</small>` : ''}</span>${right || ''}</button>`;
  const rows = () => {
    const now = App.now(), pro = isPro(), left = R.left(App.state, now), on = R.boostLeft(App.state, now), again = R.nextBoost(App.state), ready = pro && !on && now >= again;
    const boost = on ? t('boost_on', { time: App.clock(on) }) : !pro ? t('boost_text') : ready ? t('boost_ready') : t('boost_wait', { date: App.date(again) });
    return `<div class="rows">
      ${App.me().guest ? row('join', t('me_guest_go'), t('me_guest')) : ''}
      ${row('edit', t('me_edit'))}
      ${row('pro', t('me_plan'), pro ? t('plan_pro', { date: App.date(App.state.proUntil) }) : t('plan_free', { n: left }), pro ? '' : `<span class="chip">${t('me_get')}</span>`)}
      ${row('boost', t('boost'), `<span class="boost">${boost}</span>`, ready ? `<span class="chip">${t('boost_start')}</span>` : '')}
      ${row('safety', t('safety'))}
      ${row('blocked', t('blocked_list'))}
      <div class="row"><span class="mid"><b>${t('language')}</b></span><span class="chips" role="group" aria-label="${t('language')}">${[['en', 'English'], ['de', 'Deutsch']].map(([k, n]) => `<button class="chip" lang="${k}" data-do="lang" data-k="${k}" aria-pressed="${App.state.lang === k}">${n}</button>`).join('')}</span></div>
      <section class="tools"><h2 class="h3">${t('tools')}</h2><p class="small">${t('tools_text')}</p>
        <button class="btn line low" data-do="refill">${t('tool_refill', { n: CFG.freePerDay })}</button><button class="btn line low" data-do="toggle">${t(pro ? 'tool_pro_off' : 'tool_pro_on')}</button><button class="btn line low" data-do="reset">${t('tool_reset')}</button></section></div>`;
  };
  const fit = () => { const n = $('.name', root), p = n.parentNode, w = p.clientWidth - 2 * parseFloat(getComputedStyle(p).paddingLeft), s = Math.min(w * .235, innerHeight * .11); App.fit(n, w, s, s * 1.38); };
  const paint = () => {
    const box = $('.scroll', root), y = box ? box.scrollTop : 0;
    root.innerHTML = `<div class="scroll"><div class="mine">${poster()}${rows()}</div></div>`;
    App.acts(root.firstChild, acts); fit(); $('.scroll', root).scrollTop = y;
  };
  let ticking;
  const acts = {
    join: () => App.join(), edit: () => App.edit(), pro: () => App.pro(), safety: () => App.safety(), blocked: () => App.blockedList(),
    lang: (b) => { App.state.lang = b.dataset.k; App.save(); document.documentElement.lang = App.state.lang; App.frame(); App.go('me'); },
    boost: () => {
      const r = R.boost(App.state, App.now());
      if (r.ok) { App.save(); App.toast(t('boost_started')); paint(); } else if (r.why === 'pro') App.pro();
    },
    refill: () => { App.state.sent = 0; App.save(); App.toast(t('tool_refilled', { n: CFG.freePerDay })); App.refresh(); },
    toggle: () => { if (isPro()) { App.state.proUntil = 0; App.toast(t('tool_pro_is_off')); } else startPro(); App.save(); App.refresh(); },
    reset: () => App.sheet(t('tool_reset_title'), `<h2 class="h1">${t('tool_reset_title')}</h2><p>${t('tool_reset_text')}</p><div class="stack"><button class="btn" data-do="yes">${t('tool_reset')}</button><button class="btn text" data-do="close">${t('cancel')}</button></div>`, {
      yes: (b, close) => { const lang = App.state.lang; close(true); App.screens.me.close(); App.wipe(); App.load(); App.state.lang = lang; App.at = null; App.hello(); } })
  };
  const startPro = () => { const until = R.startPro(App.state, App.now()); App.save(); App.toast(t('pro_started', { date: App.date(until) })); };

  App.screens.me = {
    open(el) { root = el; App.bar(App.colour(App.me())); paint(); ticking = setInterval(() => { const on = R.boostLeft(App.state, App.now()), b = $('.boost', root); if (on && b) b.textContent = t('boost_on', { time: App.clock(on) }); }, 1000); },
    close() { clearInterval(ticking); }, refresh: () => paint(), resize: () => fit()
  };

  /* ---------- Pro ---------- */
  App.pro = () => {
    const pro = isPro(), v = { price: CFG.proPrice, days: CFG.proDays, n: CFG.freePerDay };
    const pg = App.page('Pro', 'pro', `<div class="scroll"><div class="pile"><div class="area"></div></div><div class="in"><h1 class="h1">${t(pro ? 'pro_on' : 'pro_title')}</h1>
      <div><p class="price">${pro ? t('pro_until', { date: App.date(App.state.proUntil) }) : t('pro_line', v)}</p><p>${t('pro_ends')}</p></div>
      <ul>${[1, 2, 3, 4].map((i) => `<li>${icon('check')}<span>${t('pro_' + i)}</span></li>`).join('')}</ul><p class="small">${t('pro_free', v)}</p></div></div>
      <div class="foot"><button class="btn" data-do="buy">${t(pro ? 'pro_more' : 'pro_try', v)}</button><p class="small">${t('pro_note')}</p></div>${App.shut()}`, {
      buy: (b, close) => { startPro(); close(); App.refresh(); }
    }, { onclose: () => field.end() });
    /* everyone you could meet, falling into a heap */
    const area = $('.area', pg.el), W = area.clientWidth, H = area.clientHeight, r0 = Math.sqrt(W * H * .5 / 20 / Math.PI);
    const bodies = S.people.slice(0, 20).map((p, i) => ({ el: App.el(App.disc(p)), r: r0 * (.82 + ((i * 7) % 5) * .1), x: W * (.12 + ((i * 37) % 76) / 100), y: -40 - i * 34, vx: ((i * 13) % 7 - 3) * 18, drag: true }));
    const field = new App.Field(area, bodies, { gravity: 1900, drag: .5, bounce: .28, open: true });
  };

  /* ---------- edit ---------- */
  App.edit = () => {
    const me = App.me(), d = { job: App.words(me.job), bio: App.words(me.bio), colour: me.colour, tags: me.tags.slice(), photos: me.photos.slice(), name: me.name };
    const MAX = 160, MIN = 3, SLOTS = 3;
    const slots = () => [0, 1, 2].slice(0, Math.min(SLOTS, d.photos.length + 1)).map((i) => (d.photos[i] ? `<div class="slot"><img src="${esc(App.file(d.photos[i]))}" alt=""><button class="round ink" data-do="cut" data-i="${i}" aria-label="${t('photo_remove', { n: i + 1 })}">${icon('x')}</button></div>` : `<button class="slot" data-do="pick" aria-label="${t('photo_add')}">${icon('plus')}</button>`)).join('');
    const pg = App.page(t('me_edit'), 'edit', `<div class="scroll"><div class="pad"><h1 class="h1">${t('me_edit')}</h1>
      <div><p class="lab">${t('photos')}</p><div class="slots">${slots()}</div><p class="wrong" role="alert"></p><input type="file" accept="image/*" hidden></div>
      <div><p class="lab">${t('your_colour')}</p><div class="swatches" role="radiogroup" aria-label="${t('your_colour')}">${App.swatches(d.colour)}</div></div>
      <div><label class="field"><span>${t('name_field')}</span><input class="nm" maxlength="14" value="${esc(d.name)}"></label>
      <label class="field"><span>${t('job')}</span><input class="jb" maxlength="40" value="${esc(d.job)}" placeholder="${t('job_hint')}"></label>
      <label class="field"><span>${t('bio')}</span><textarea class="bi" rows="3" maxlength="${MAX}" placeholder="${t('bio_hint')}">${esc(d.bio)}</textarea></label><p class="small quiet left"></p></div>
      <div><p class="lab">${t('your_likes')}</p><div class="chips">${App.tagChips(d.tags)}</div></div></div></div>
      <div class="foot"><button class="btn" data-do="save">${t('save')}</button></div>${App.shut()}`, {
      pick: () => file.click(), cut: (b) => { d.photos.splice(+b.dataset.i, 1); $('.slots', el).innerHTML = slots(); },
      colour: (b) => { d.colour = b.dataset.k; $$('[data-do=colour]', el).forEach((x) => x.setAttribute('aria-checked', x === b)); },
      tag: (b) => { const k = b.dataset.k, on = !d.tags.includes(k); d.tags = on ? d.tags.concat(k) : d.tags.filter((x) => x !== k); b.setAttribute('aria-pressed', on); },
      save: async (b, close) => {
        if (d.tags.length < MIN) { App.toast(t('tags_min', { n: MIN })); return; }
        const first = d.photos[0], same = first === me.photos[0] && d.colour === me.colour;
        const disc = !first ? null : same ? me.disc : await App.print(App.file(first), CFG.colours[d.colour]).catch(() => null);
        const text = (now, old) => (now === App.words(old) ? old : now);
        Object.assign(me, { name: $('.nm', el).value.trim().replace(/\s+/g, ' ') || me.name, job: text($('.jb', el).value.trim(), me.job), bio: text($('.bi', el).value.trim(), me.bio), colour: d.colour, tags: d.tags, photos: d.photos, disc });
        App.save(); App.theme(); close(); App.frame(); App.go(App.at || 'me'); App.toast(t('saved'));
      }
    });
    const el = pg.el, file = $('input[type=file]', el), bio = $('.bi', el), left = () => { $('.left', el).textContent = t('bio_left', { n: MAX - bio.value.length }); };
    file.addEventListener('change', async () => { const f = file.files[0]; file.value = ''; if (!f) return; try { d.photos.push(await App.readPhoto(f)); $('.slots', el).innerHTML = slots(); $('.wrong', el).textContent = ''; } catch (e) { $('.wrong', el).textContent = t('photo_bad'); } });
    bio.addEventListener('input', left); left();
  };

  /* ---------- safety and blocked people ---------- */
  App.safety = () => App.page(t('safety'), 'safe', `<div class="scroll"><div class="pad"><h1 class="h1">${t('safety')}</h1><div class="sec">${[1, 2, 3, 4, 5].map((i) => `<div class="tip"><h2 class="h3">${t('s' + i)}</h2><p>${t('s' + i + '_text')}</p></div>`).join('')}</div></div></div>${App.shut()}`);
  App.blockedList = () => {
    const list = () => (App.state.blocked.length ? App.state.blocked.map((id) => { const p = App.people[id]; return `<div class="talk">${App.disc(p)}<span class="mid"><span class="who">${esc(p.name)}, ${p.age}</span></span><button class="btn line low fit" data-do="free" data-id="${id}">${t('unblock')}</button></div>`; }).join('') : `<p>${t('blocked_none')}</p>`);
    const pg = App.page(t('blocked_list'), 'blocked', `<div class="scroll"><div class="pad"><h1 class="h1">${t('blocked_list')}</h1><div class="sec">${list()}</div></div></div>${App.shut()}`, {
      free: (b) => { App.state.blocked = App.state.blocked.filter((x) => x !== b.dataset.id); App.save(); $('.sec', pg.el).innerHTML = list(); App.refresh(); } });
  };
})();
