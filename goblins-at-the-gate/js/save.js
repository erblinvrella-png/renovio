/* Progress and settings, kept in this browser only. Works without storage too: then it lasts until the page closes. */
(function () {
  'use strict';
  const KEY = 'last-sheaf-save-v1', fresh = () => ({ stars: {}, perks: {}, hero: 'maren', diff: 1, music: .6, sound: .8, all: false, seen: {}, speed: 1, ended: false });
  let d = fresh();
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s === 'object') for (const k in d) if (s[k] !== null && typeof s[k] === typeof d[k]) d[k] = s[k]; if (!LS.difficulty[d.diff]) d.diff = 1; if (!LS.heroes[d.hero]) d.hero = 'maren'; } catch (e) { /* no storage: carry on */ }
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
})();
