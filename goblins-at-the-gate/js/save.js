/* Progress and settings, kept in this browser only. Works without storage too: then it lasts until the page closes. */
(function () {
  'use strict';
  const KEY = 'goblins-at-the-gate-v1', OLD = 'last-sheaf-save-v1', fresh = () => ({ stars: {}, perks: {}, hero: 'maren', diff: 1, music: .6, sound: .8, all: false, seen: {}, speed: 1, ended: false });
  const count = (v, max) => Number.isInteger(v) && v > 0 ? Math.min(v, max) : 0, unit = (v, or) => typeof v === 'number' && v >= 0 && v <= 1 ? v : or;
  let d = fresh();
  try {
    let s = JSON.parse(localStorage.getItem(KEY));
    // the first version of this game had another name; its stars and upgrades still count
    if (!s) { s = JSON.parse(localStorage.getItem(OLD)); if (s && typeof s === 'object') { s.seen = {}; if (s.perks && s.perks.bee) { s.perks.alch = s.perks.bee; delete s.perks.bee; } } }
    if (s && typeof s === 'object') for (const k in d) if (s[k] !== null && typeof s[k] === typeof d[k] && Array.isArray(s[k]) === false) d[k] = s[k];
    // whatever a damaged or hand-edited file holds, only sensible values get through
    const f = fresh(), stars = {}, perks = {};
    for (let l = 0; l < 10; l++) { const q = d.stars[l]; if (q && typeof q === 'object') for (let k = 0; k < 3; k++) { const n = count(q[k], 3); if (n) (stars[l] = stars[l] || {})[k] = n; } }
    for (const k of LS.perkOrder) { const n = count(d.perks[k], 3); if (n) perks[k] = n; }
    d.stars = stars; d.perks = perks; if (!LS.difficulty[d.diff]) d.diff = f.diff; if (!LS.heroes[d.hero]) d.hero = f.hero; if (![1, 2, 3].includes(d.speed)) d.speed = 1; d.music = unit(d.music, f.music); d.sound = unit(d.sound, f.sound);
  } catch (e) { d = Object.assign(fresh(), { stars: {} }); /* no storage, or nothing readable in it: carry on */ }
  const S = LS.save = {
    d, write() { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* ignore */ } },
    reset() { const keep = { music: d.music, sound: d.sound }; for (const k in d) delete d[k]; Object.assign(d, fresh(), keep); S.write(); },
    /* Best stars on a level, over all difficulties or on one */
    stars(l, diff) { const s = d.stars[l] || {}; return diff === undefined ? Math.max(0, ...Object.values(s)) : s[diff] || 0; },
    total() { let n = 0; for (let l = 0; l < 10; l++) n += S.stars(l); return n; },
    won(l) { return S.stars(l) > 0; },
    record(l, diff, n) { const s = d.stars[l] || (d.stars[l] = {}); const first = !S.won(l); s[diff] = Math.max(s[diff] || 0, n); S.write(); return first; },
    open(l) { return d.all || l === 0 || S.won(l - 1); },
    next() { for (let l = 0; l < 10; l++) if (!S.won(l)) return l; return 9; },
    hasHero(id) { if (d.all || LS.heroStart.includes(id)) return true; const l = LS.levels.findIndex(v => v.hero === id); return l >= 0 && S.won(l); },
    heroLevel(id) { return LS.levels.findIndex(v => v.hero === id) + 1; },
    spent() { let n = 0; for (const k in d.perks) for (let i = 1; i <= d.perks[k]; i++) n += i; return n; },
    points() { return (d.all ? Math.max(30, S.total()) : S.total()) - S.spent(); }
  };
  if (S.points() < 0) d.perks = {}; if (!S.hasHero(d.hero)) d.hero = 'maren';
})();
