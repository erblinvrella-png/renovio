/* Progress and settings, kept in this browser only. Works without storage too: then it lasts until the page closes. */
(function () {
  'use strict';
  const KEY = 'goblins-at-the-gate-v1', OLD = 'last-sheaf-save-v1', N = LS.levels.length, NONE = [0, 0, 0, 0];
  const fresh = () => ({ stars: {}, perks: {}, hero: 'maren', heroes: {}, learned: 0, diff: 1, music: .6, sound: .8, all: false, seen: {}, tales: {}, speed: 1, ended: false, deep: { best: 0, run: null } });
  const count = (v, max) => Number.isInteger(v) && v > 0 ? Math.min(v, max) : 0, unit = (v, or) => typeof v === 'number' && v >= 0 && v <= 1 ? v : or, amount = v => typeof v === 'number' && v > 0 && v < 1e9 ? v : 0, sum = a => a.reduce((n, q) => n + q, 0);
  /* Whatever a damaged or hand-edited file holds, only sensible values get through */
  function read(s) {
    const d = fresh(); if (s && typeof s === 'object') for (const k in d) if (s[k] !== null && typeof s[k] === typeof d[k] && Array.isArray(s[k]) === false) d[k] = s[k];
    const f = fresh(), stars = {}, perks = {}, heroes = {};
    for (let l = 0; l < N; l++) { const q = d.stars[l]; if (q && typeof q === 'object') for (let k = 0; k < 3; k++) { const n = count(q[k], 3); if (n) (stars[l] = stars[l] || {})[k] = n; } }
    for (const k of LS.perkOrder) { const n = count(d.perks[k], 3); if (n) perks[k] = n; }
    d.stars = stars; d.perks = perks; if (!LS.difficulty[d.diff]) d.diff = f.diff; if (!LS.heroOrder.includes(d.hero)) d.hero = f.hero; if (![1, 2, 3].includes(d.speed)) d.speed = 1; d.music = unit(d.music, f.music); d.sound = unit(d.sound, f.sound);
    for (const id of LS.heroOrder) { const q = d.heroes[id]; if (q && typeof q === 'object') heroes[id] = { xp: amount(q.xp), up: NONE.map((_, k) => count(Array.isArray(q.up) ? q.up[k] : 0, 3)) }; }
    d.ended = !!stars[N - 1]; d.heroes = heroes; d.learned = amount(d.learned); d.deep = { best: count(d.deep.best, 999), run: LS.dungeon.mend(d.deep.run) };
    // saved before heroes kept what they learned: the battles that were won count now
    if (s && s.learned === undefined) { let n = 0; for (const l in stars) n += LS.worth(+l) * .85; if (n) { d.learned = n; d.heroes[d.hero] = { xp: n, up: [...NONE] }; } }
    return d;
  }
  let d = fresh();
  try {
    let s = JSON.parse(localStorage.getItem(KEY));
    // the first version of this game had another name; its stars and upgrades still count
    if (!s) { s = JSON.parse(localStorage.getItem(OLD)); if (s && typeof s === 'object') { s.seen = {}; if (s.perks && s.perks.bee) { s.perks.alch = s.perks.bee; delete s.perks.bee; } } }
    d = read(s);
  } catch (e) { d = fresh(); /* no storage, or nothing readable in it: carry on */ }
  const S = LS.save = {
    d, write() { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* ignore */ } },
    reset() { const keep = { music: d.music, sound: d.sound }; for (const k in d) delete d[k]; Object.assign(d, fresh(), keep); S.write(); },
    /* Best stars on a level, over all difficulties or on one */
    stars(l, diff) { const s = d.stars[l] || {}; return diff === undefined ? Math.max(0, ...Object.values(s)) : s[diff] || 0; },
    max: N * 3,
    total() { let n = 0; for (let l = 0; l < N; l++) n += S.stars(l); return n; },
    won(l) { return S.stars(l) > 0; },
    record(l, diff, n) { const s = d.stars[l] || (d.stars[l] = {}); const first = !S.won(l); s[diff] = Math.max(s[diff] || 0, n); S.write(); return first; },
    open(l) { return d.all || l === 0 || S.won(l - 1); },
    next() { for (let l = 0; l < N; l++) if (!S.won(l)) return l; return N - 1; },
    spent() { let n = 0; for (const k in d.perks) for (let i = 1; i <= d.perks[k]; i++) n += i; return n; },
    points() { return (d.all ? Math.max(N * 3, S.total()) : S.total()) - S.spent(); },

    /* ---- Heroes. Whoever fights learns from everything that falls; the others hear about it at home and learn a part.
       So a hero's experience is that part of all battles, plus the rest of its own ones, and newcomers never start from nothing. ---- */
    hasHero(id) { if (d.all || LS.heroStart.includes(id)) return true; const k = LS.heroKey[id]; if (k) return k.stars ? S.total() >= k.stars : d.deep.best >= k.floor; const l = LS.levels.findIndex(v => v.hero === id); return l >= 0 && S.won(l); },
    heroes() { return LS.heroOrder.filter(S.hasHero); },
    /* What has to be done to get this hero */
    heroHow(id) { const k = LS.heroKey[id]; return k ? k.stars ? `Earn ${k.stars} stars` : `Clear floor ${k.floor} of the dungeon` : `Win level ${LS.levels.findIndex(v => v.hero === id) + 1}`; },
    hero(id) {
      const q = d.heroes[id], own = q ? q.xp : 0, xp = Math.floor(Math.max(d.all ? LS.heroXP[LS.heroTop - 1] : 0, LS.bench * d.learned + (1 - LS.bench) * own)), lv = LS.heroLevel(xp);
      if (q && sum(q.up) > lv - 1) q.up = [...NONE]; const up = q ? [...q.up] : [...NONE]; return { xp, lv, up, free: Math.min(lv - 1, 12) - sum(up) };
    },
    learn(id, n) { n = Math.round(amount(n)); if (!n) return; d.learned += n; (d.heroes[id] = d.heroes[id] || { xp: 0, up: [...NONE] }).xp += n; S.write(); },
    /* One skill point into skill k (0 ability, 1 habit, 2 own move, 3 training) */
    train(id, k) { const h = S.hero(id); if (h.free < 1 || !(h.up[k] < 3)) return false; const q = d.heroes[id] = d.heroes[id] || { xp: 0, up: [...NONE] }; q.up[k]++; S.write(); return true; },
    forget(id) { if (d.heroes[id]) { d.heroes[id].up = [...NONE]; S.write(); } },

    /* The game is open twice, and the other page has saved: what was won there counts here too, instead of being overwritten the next time this one saves.
       How loud and how fast stays as it is here, and so does the floor of the dungeon that is being fought for. */
    hear(text) {
      let q; try { q = read(JSON.parse(text)); } catch (e) { return; } const { music, sound, speed, deep } = d, b = LS.app && LS.app.battle; if (b && b.run && b.state !== 'lost') q.deep.run = b.run;
      for (const k in d) delete d[k]; Object.assign(d, q, { music, sound, speed, deep: Object.assign(deep, q.deep) }); sane(); if (LS.app) LS.app.news();
    }
  }, sane = () => { if (S.points() < 0) d.perks = {}; if (!S.hasHero(d.hero)) d.hero = 'maren'; };
  sane(); if (typeof addEventListener === 'function') addEventListener('storage', e => { if (e.key === KEY && e.newValue) S.hear(e.newValue); });
})();
