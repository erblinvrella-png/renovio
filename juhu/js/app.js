/* Starts the app and switches between the four main screens. */
(() => {
  'use strict';
  const App = window.App, CFG = window.JUHU_CONFIG, R = window.Rules, S = window.Sample;
  const { $, esc, t, icon } = App;
  const MAIN = ['meet', 'rooms', 'chats', 'me'];

  App.frame = () => {
    const root = document.getElementById('app'), now = App.at && App.screens[App.at];
    if (now && now.close) now.close();
    root.className = 'app';
    root.innerHTML = `<main class="screen" id="screen"></main><nav class="nav" aria-label="${t('nav_label')}"><span class="word" aria-hidden="true">${esc(CFG.name.toUpperCase())}</span>${MAIN.map((k) => `<button data-do="go" data-k="${k}"><span class="ico"></span><span>${t('nav_' + k)}</span></button>`).join('')}</nav>`;
    App.acts($('.nav', root), { go: (b) => App.go(b.dataset.k) });
  };
  App.go = (name) => {
    const old = App.at && App.screens[App.at], screen = $('#screen');
    if (old && old.close) old.close();
    App.at = name;
    screen.innerHTML = '';
    document.getElementById('app').classList.toggle('onmeet', name === 'meet');
    App.screens[name].open(screen);
    App.badge();
  };
  App.badge = () => {
    const nav = $('.nav'), n = R.inbox(App.state);
    if (!nav) return;
    const count = n.unread + n.fresh.length;
    MAIN.forEach((k) => {
      const b = $(`[data-k=${k}]`, nav), on = k === App.at, ico = $('.ico', b);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
      ico.innerHTML = (k === 'me' ? App.disc(App.me()) : icon(k + (on ? '_on' : ''))) + (k === 'chats' && count ? `<span class="dot">${count}</span>` : '');
    });
  };
  App.refresh = (id) => { const s = App.at && App.screens[App.at]; if (s && s.refresh) s.refresh(id); App.badge(); };
  App.enter = (name) => {
    if (!App.state.seen.likes) { App.state.likes = S.people.filter((p) => p.yes === 0).map((p) => p.id); App.state.seen.likes = true; App.save(); }
    App.at = null; App.theme(); App.frame(); App.go(name);
  };
  /* phone back button: first to Meet, then out */
  App.back = () => { if (App.at && App.at !== 'meet') App.go('meet'); };

  let wait, wide;
  addEventListener('resize', () => {
    clearTimeout(wait);
    wait = setTimeout(() => {
      const now = App.wide();
      if (App.at && now !== wide) { wide = now; if (!App.top()) App.go(App.at); return; }
      const s = App.at && App.screens[App.at];
      if (s && s.resize) s.resize();
    }, 90);
  });

  const start = async () => {
    App.load(); await App.catchUp(); wide = App.wide();
    document.documentElement.lang = App.state.lang; document.title = CFG.name;
    try { await Promise.race([Promise.all([document.fonts.load('880 40px Anybody', 'Juhu'), document.fonts.load('600 16px Figtree', 'Juhu')]), new Promise((r) => setTimeout(r, 2500))]); } catch (e) { /* shows the system font */ }
    const lock = App.state.ageLock;
    if (lock && R.dayOf(App.now()) < lock) App.tooYoung(lock);
    else if (App.state.me) App.enter('meet');
    else App.hello();
    setInterval(() => { if (App.state.me && App.at) App.sim.tick(); }, 300);
    /* at midnight the 20 come back while the app is open */
    let day = R.dayOf(App.now());
    setInterval(() => { const d = R.dayOf(App.now()); if (d !== day) { day = d; if (App.at) App.refresh(); } }, 5000);
  };
  start();
})();
