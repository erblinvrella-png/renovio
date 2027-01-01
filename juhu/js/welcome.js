/* The first screen and the sign-up, including the 18+ check. */
(() => {
  'use strict';
  const App = window.App, CFG = window.JUHU_CONFIG, R = window.Rules, S = window.Sample;
  const { $, $$, esc, t } = App;
  const LIKES = 3;

  /* ---------- first screen ---------- */
  App.hello = () => {
    App.theme(); App.bar('#FFCB2E');
    const pink = { colour: 'pink', disc: 'img/hero-a.webp', name: 'A' }, sky = { colour: 'sky', disc: 'img/hero-b.webp', name: 'B' };
    const root = document.getElementById('app');
    root.className = 'app';
    root.innerHTML = `<main class="hello">
      <button class="lang" data-do="lang" lang="${App.state.lang === 'de' ? 'en' : 'de'}">${t('switch_lang')}</button>
      <div class="stage"></div>
      <div class="foot">
        <h1 class="mark big">${esc(CFG.name.toUpperCase())}</h1>
        <p class="h2 tag-line">${t('tagline')}</p>
        <div class="stack"><button class="btn" data-do="create">${t('create')}</button>${CFG.guest ? `<button class="btn line" data-do="look">${t('look')}</button>` : ''}</div>
        <p class="adults">${t('adults')}</p>
      </div></main>`;
    const el = root.firstChild, stage = $('.stage', el), mark = $('.mark', el);
    App.acts(el, {
      lang: () => { App.state.lang = App.state.lang === 'de' ? 'en' : 'de'; App.save(); document.documentElement.lang = App.state.lang; App.hello(); },
      create: () => App.join(), look: () => App.asGuest()
    });
    let first = !App.greeted; App.greeted = true;
    const lay = () => {
      if (!el.isConnected) { removeEventListener('resize', lay); return; }
      const foot = $('.foot', el), pad = parseFloat(getComputedStyle(foot).paddingLeft) + parseFloat(getComputedStyle(foot).paddingRight);
      App.fit(mark, foot.clientWidth - pad, Math.min(96, innerHeight * .12), 190);
      const W = stage.clientWidth, H = stage.clientHeight, size = Math.round(Math.min(W * .8, H * .6)), dx = size * .5, dy = size * .56;
      const ax = (W - size - dx) / 2, ay = Math.max(4, (H - size - dy) * .55);
      stage.innerHTML = '';
      const pair = App.bump(pink, sky, R.mix(CFG.colours.pink, CFG.colours.sky), { size, ax, ay, bx: ax + dx, by: ay + dy, far: W + 60, slope: .35 });
      stage.append(pair.el);
      if (first) {
        first = false;
        const wide = mark.style.fontStretch;
        pair.run(1050);
        if (!App.calm && mark.animate) mark.animate([{ fontStretch: '50%', offset: 0 }, { fontStretch: '50%', offset: .4, easing: 'cubic-bezier(.2,1.5,.4,1)' }, { fontStretch: wide, offset: 1 }], { duration: 1150 });
      }
    };
    lay(); addEventListener('resize', lay);
  };

  App.asGuest = () => {
    const g = S.guest;
    App.state.me = { guest: true, name: g.name, birth: g.birth, g: g.g, colour: g.colour, tags: g.tags.slice(), photos: g.photos.slice(), disc: g.disc, job: g.job, bio: g.bio };
    App.save(); App.enter('meet');
  };

  /* ---------- too young ---------- */
  App.tooYoung = (from) => {
    document.documentElement.style.setProperty('--me', CFG.colours.lilac); App.bar(CFG.colours.lilac);
    const root = document.getElementById('app');
    root.className = 'app';
    root.innerHTML = `<main class="join"><div class="bar"></div><div class="body"><h1 class="h1" tabindex="-1">${t('young_title', { date: App.date(from) })}</h1><p class="lead">${t('young_text')}</p></div>
      <div class="end"><span class="big eighteen" aria-hidden="true">${CFG.minAge}</span><button class="btn text" data-do="retry">${t('young_retry')}</button></div></main>`;
    const n = $('.eighteen', root), w = Math.min(520, innerWidth - 40);
    App.fit(n, w, innerHeight * .34, innerHeight * .44); n.style.marginLeft = 0;
    App.acts(root.firstChild, { retry: () => { App.state.ageLock = null; App.save(); App.join(); } });
    $('h1', root).focus();
  };

  /* ---------- sign-up, one question per screen ---------- */
  App.swatches = (now) => Object.keys(CFG.colours).map((k) => `<button role="radio" data-do="colour" data-k="${k}" style="--c:${CFG.colours[k]}" aria-checked="${k === now}" aria-label="${t('c_' + k)}"></button>`).join('');
  App.tagChips = (mine) => Object.keys(S.tags).map((k) => `<button class="chip" data-do="tag" data-k="${k}" aria-pressed="${mine.includes(k)}">${esc(App.say(S.tags[k]))}</button>`).join('');

  App.join = () => {
    const now = App.at && App.screens[App.at];
    if (now && now.close) now.close();
    App.at = null;
    const me = { name: '', birth: '', g: '', colour: 'sun', tags: [], photos: [], disc: null, job: '', bio: '' };
    const date = ['', '', ''];
    let show = [], at = 0;
    const root = document.getElementById('app');
    root.className = 'app';
    root.innerHTML = `<main class="join"><div class="bar"><button class="round" data-do="back" aria-label="${t('back')}">${App.icon('back')}</button><div class="steps" role="img"></div></div><div class="body"></div><div class="end"><button class="btn" data-do="next">${t('go_on')}</button></div></main>`;
    const el = root.firstChild, body = $('.body', el), end = $('.end', el);
    const wrong = (text) => { const box = $('input:not([type=file])', body); $('.wrong', body).textContent = text; App.buzz(30); if (box && document.activeElement.tagName !== 'INPUT') box.focus(); };
    const paint = () => { document.documentElement.style.setProperty('--me', CFG.colours[me.colour]); App.bar(CFG.colours[me.colour]); };

    const steps = [
      { /* birthday */
        html: () => `<h1 class="h1">${t('bday_title')}</h1><p class="lead">${t('bday_help')}</p>
          <div class="date">${['day', 'month', 'year'].map((k, i) => `<label class="field"><span>${t(k)}</span><input class="giant" inputmode="numeric" autocomplete="${['bday-day', 'bday-month', 'bday-year'][i]}" maxlength="${i < 2 ? 2 : 4}" placeholder="${['24', '08', '1999'][i]}" value="${date[i]}"></label>`).join('')}</div><p class="wrong" role="alert"></p>`,
        ready: () => {
          const boxes = $$('input', body);
          boxes.forEach((b, i) => {
            b.addEventListener('input', () => { b.value = b.value.replace(/\D/g, ''); date[i] = b.value; $('.wrong', body).textContent = ''; if (b.value.length === b.maxLength && boxes[i + 1]) boxes[i + 1].focus(); });
            b.addEventListener('keydown', (e) => { if (e.key === 'Backspace' && !b.value && boxes[i - 1]) boxes[i - 1].focus(); });
          });
        },
        check: () => {
          const r = R.checkBirth(date[0], date[1], date[2], App.now());
          if (r.ok) { me.birth = r.birth; return true; }
          if (r.why === 'young') { App.state.ageLock = r.from; App.save(); App.tooYoung(r.from); return false; }
          wrong(t('bday_bad')); return false;
        }
      },
      { /* name */
        html: () => `<h1 class="h1">${t('name_title')}</h1><label class="field" style="margin-top:30px"><span>${t('name_field')}</span><input class="giant" maxlength="14" autocomplete="given-name" autocapitalize="words" spellcheck="false" value="${esc(me.name)}"></label><p class="wrong" role="alert"></p>`,
        ready: () => $('input', body).addEventListener('input', (e) => { me.name = e.target.value; $('.wrong', body).textContent = ''; }),
        check: () => { me.name = me.name.trim().replace(/\s+/g, ' '); if (me.name) return true; wrong(t('name_missing')); return false; }
      },
      { /* colour */
        html: () => `<h1 class="h1">${t('colour_title')}</h1><p class="lead">${t('colour_help')}</p><div class="swatches" role="radiogroup" aria-label="${t('colour_title')}">${App.swatches(me.colour)}</div>`,
        check: async () => { if (me.photos[0]) me.disc = await App.print(me.photos[0], CFG.colours[me.colour]).catch(() => null); return true; }
      },
      { /* photo */
        html: () => `<h1 class="h1">${t('photo_title')}</h1><p class="lead">${t('photo_help')}</p><div class="face"><span class="rim">${App.disc(me, me.disc ? 'print' : '')}</span></div><p class="wrong" role="alert" style="text-align:center"></p><input type="file" accept="image/*" hidden>`,
        end: () => (me.disc ? `<div class="stack"><button class="btn" data-do="next">${t('go_on')}</button><button class="btn text" data-do="pick">${t('photo_change')}</button></div>`
          : `<div class="stack"><button class="btn" data-do="pick">${t('photo_pick')}</button><button class="btn text" data-do="next">${t('photo_skip')}</button></div>`),
        ready: () => $('input', body).addEventListener('change', async (e) => {
          const f = e.target.files[0];
          if (!f) return;
          try { const url = await App.readPhoto(f); me.photos = [url]; me.disc = await App.print(url, CFG.colours[me.colour]); draw(); } catch (err) { wrong(t('photo_bad')); }
        }),
        check: () => true
      },
      { /* interests */
        html: () => `<h1 class="h1">${t('tags_title')}</h1><p class="lead">${t('tags_help', { n: LIKES })}</p><div class="chips">${App.tagChips(me.tags)}</div>`,
        ready: () => count(), check: () => me.tags.length >= LIKES
      },
      { /* who */
        html: () => `<h1 class="h1">${t('who_title')}</h1><div class="chips" role="group">${[['w', 'women'], ['m', 'men'], ['x', 'nonbinary']].map(([k, w]) => `<button class="chip" data-do="show" data-k="${k}" aria-pressed="${show.includes(k)}">${t(w)}</button>`).join('')}</div>
          <h2 class="h2" style="margin-top:38px">${t('who_am')}</h2><div class="chips" role="group">${[['w', 'i_woman'], ['m', 'i_man'], ['x', 'i_nonbinary']].map(([k, w]) => `<button class="chip" data-do="am" data-k="${k}" aria-pressed="${me.g === k}">${t(w)}</button>`).join('')}</div><p class="wrong" role="alert"></p>`,
        end: () => `<button class="btn" data-do="next">${t('finish')}</button>`,
        check: () => { if (show.length && me.g) return true; wrong(t('who_missing')); return false; }
      }
    ];

    const count = () => { const b = $('[data-do=next]', end), miss = LIKES - me.tags.length; b.disabled = miss > 0; b.textContent = miss > 0 ? t('tags_more', { n: miss }) : t('go_on'); };
    const draw = () => {
      const s = steps[at];
      $('.steps', el).innerHTML = steps.map((x, i) => `<i class="${i < at ? 'done' : i === at ? 'now' : ''}"></i>`).join('');
      $('.steps', el).setAttribute('aria-label', t('step', { n: at + 1, of: steps.length }));
      end.innerHTML = s.end ? s.end() : `<button class="btn" data-do="next">${t('go_on')}</button>`;
      body.innerHTML = s.html(); body.scrollTop = 0;
      if (s.ready) s.ready();
      const first = $('input:not([type=file])', body);
      if (first) first.focus(); else { const h = $('h1', body); h.tabIndex = -1; h.focus(); }
    };
    const next = async () => {
      if (!await steps[at].check()) return;
      if (at < steps.length - 1) { at++; draw(); return; }
      /* whoever looked around as Sam starts with a clean slate, but today's count stays */
      if (App.state.me) Object.assign(App.state, { swipes: [], likes: [], matches: {}, chats: {}, unread: {}, gone: [], pending: [], line: {} }, { seen: Object.assign(App.state.seen, { likes: false }) });
      App.state.me = me; App.state.filters.show = show;
      App.save(); App.enter('meet');
    };
    App.acts(el, {
      next, back: () => { if (at) { at--; draw(); } else if (App.state.me) App.enter('me'); else App.hello(); },
      pick: () => $('input[type=file]', body).click(),
      tag: (b) => { const k = b.dataset.k, on = !me.tags.includes(k); me.tags = on ? me.tags.concat(k) : me.tags.filter((x) => x !== k); b.setAttribute('aria-pressed', on); count(); },
      show: (b) => { const k = b.dataset.k, on = !show.includes(k); show = on ? show.concat(k) : show.filter((x) => x !== k); b.setAttribute('aria-pressed', on); $('.wrong', body).textContent = ''; },
      am: (b) => { me.g = b.dataset.k; $$('[data-do=am]', body).forEach((x) => x.setAttribute('aria-pressed', x === b)); $('.wrong', body).textContent = ''; },
      colour: (b) => {
        me.colour = b.dataset.k;
        $$('[data-do=colour]', body).forEach((x) => x.setAttribute('aria-checked', x === b));
        /* your colour floods the screen from where you touched it */
        const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
        const f = App.el(`<span class="flood" style="left:${x - far}px;top:${y - far}px;width:${far * 2}px;height:${far * 2}px;background:${CFG.colours[me.colour]}"></span>`);
        if (App.calm || !f.animate) { paint(); return; }
        el.prepend(f);
        f.animate([{ transform: `scale(${r.width / 2 / far})` }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'forwards' }).onfinish = () => { paint(); f.remove(); };
      }
    });
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); next(); } });
    paint(); draw();
  };
})();
