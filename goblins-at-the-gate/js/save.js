/* Progress and settings, kept in this browser only. Works without storage too: then it lasts until the page closes. */
(function () {
  'use strict';
  const KEY = 'goblins-at-the-gate-v1', OLD = 'last-sheaf-save-v1', N = LS.levels.length, NONE = [0, 0, 0, 0];
  const fresh = () => ({ stars: {}, perks: {}, five: [], power: {}, three: [], runes: 0, hero: 'maren', heroes: {}, learned: 0, diff: 1, music: .6, sound: .8, all: false, seen: {}, tales: {}, speed: 1, ended: false, deep: { best: 0, run: null } });
  const count = (v, max) => Number.isInteger(v) && v > 0 ? Math.min(v, max) : 0, unit = (v, or) => typeof v === 'number' && v >= 0 && v <= 1 ? v : or, amount = v => typeof v === 'number' && v > 0 && v < 1e9 ? v : 0, sum = a => a.reduce((n, q) => n + q, 0);
  /* A line of steps with its two choices: [steps, 0 or 1, 0 or 1]. Older versions kept a plain number. */
  const line = (q, top) => { const a = Array.isArray(q) ? q : [q], n = count(a[0], top); return n ? [n, a[1] === 1 ? 1 : 0, a[2] === 1 ? 1 : 0] : null; };
  /* A choice out of a list: everything in it is known, and nothing twice */
  const some = (q, from, most) => Array.isArray(q) ? q.filter((k, i) => from.includes(k) && q.indexOf(k) === i).slice(0, most) : [];
  /* Whatever a damaged or hand-edited file holds, only sensible values get through */
  function read(s) {
    const d = fresh(); if (s && typeof s === 'object') for (const k in d) if (s[k] !== null && typeof s[k] === typeof d[k] && Array.isArray(s[k]) === false) d[k] = s[k];
    const f = fresh(), stars = {}, perks = {}, power = {}, heroes = {};
    for (let l = 0; l < N; l++) { const q = d.stars[l]; if (q && typeof q === 'object') for (let k = 0; k < 3; k++) { const n = count(q[k], 3); if (n) (stars[l] = stars[l] || {})[k] = n; } }
    // what older versions had learned for the towers still counts; the stars for everything that is no longer there come back
    for (const k of LS.towerOrder) { const q = line(d.perks[k], LS.starCost.length); if (q) perks[k] = q; } for (const k of LS.powerOrder) { const q = line(d.power[k], LS.powerTop); if (q) power[k] = q; }
    d.five = some(s && s.five, LS.towerOrder, LS.towerMost); if (d.five.length < LS.towerMost) d.five = []; d.power = power; d.three = some(s && s.three, LS.powerOrder, LS.powerMost); d.runes = count(d.runes, 9999);
    d.stars = stars; d.perks = perks; if (!LS.difficulty[d.diff]) d.diff = f.diff; if (!LS.heroOrder.includes(d.hero)) d.hero = f.hero; if (![1, 2, 3].includes(d.speed)) d.speed = 1; d.music = unit(d.music, f.music); d.sound = unit(d.sound, f.sound);
    for (const id of LS.heroOrder) { const q = d.heroes[id]; if (q && typeof q === 'object') heroes[id] = { xp: amount(q.xp), up: NONE.map((_, k) => count(Array.isArray(q.up) ? q.up[k] : 0, LS.ranks)), tal: NONE.map((_, k) => count(Array.isArray(q.tal) ? q.tal[k] : 0, 9)).map(v => v > 2 ? 0 : v) }; }
    d.ended = !!stars[N - 1]; d.heroes = heroes; d.learned = amount(d.learned); d.deep = { best: count(d.deep.best, 999), run: LS.dungeon.mend(d.deep.run) };
    // saved before heroes kept what they learned: the battles that were won count now
    if (s && s.learned === undefined) { let n = 0; for (const l in stars) n += LS.worth(+l) * .85; if (n) { d.learned = n; d.heroes[d.hero] = blank(n); } }
    return d;
  }
  const blank = (xp = 0) => ({ xp, up: [...NONE], tal: [...NONE] });
  let d = fresh();
  try {
    let s = JSON.parse(localStorage.getItem(KEY));
    // the first version of this game had another name; its stars and upgrades still count
    if (!s) { s = JSON.parse(localStorage.getItem(OLD)); if (s && typeof s === 'object') s.seen = {}; }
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
    /* Stars pay for the steps of the towers; each step can be given back, and the choices in between are free */
    spent() { let n = 0; for (const k in d.perks) n += LS.starSpent(d.perks[k]); return n; },
    points() { return (d.all ? Math.max(N * 3, S.total()) : S.total()) - S.spent(); },
    step(k) { const q = LS.starLine(d.perks, k), c = LS.starCost[q[0]]; if (c === undefined || S.points() < c) return false; d.perks[k] = [q[0] + 1, q[1], q[2]]; S.write(); return true; },
    unstep(k) { const q = d.perks[k]; if (!q) return false; if (q[0] > 1) d.perks[k] = [q[0] - 1, q[1], q[2]]; else delete d.perks[k]; S.write(); return true; },
    /* One of the two at a fork: fork 0 is the third step, fork 1 the fifth */
    fork(k, fork, pick) { const q = LS.starLine(d.perks, k); d.perks[k] = [q[0], ...[q[1], q[2]].map((v, i) => i === fork ? pick : v)]; if (!q[0]) delete d.perks[k]; S.write(); },

    /* ---- The five kinds of tower that come along ---- */
    five() { return d.five.length === LS.towerMost ? [...d.five] : [...LS.towerFirst]; },
    setFive(q) { q = some(q, LS.towerOrder, LS.towerMost); if (q.length !== LS.towerMost) return false; d.five = LS.towerOrder.filter(k => q.includes(k)); S.write(); return true; },

    /* ---- Powers. Runes come from levels (once, and more for more stars), from playing again and from the dungeon; they can be moved around as often as you like ---- */
    runesAll() { let n = d.runes; for (let l = 0; l < N; l++) n += LS.runesFor(S.stars(l)); return d.all ? Math.max(LS.powerAll, n) : n; },
    runes() { let n = S.runesAll(); for (const k in d.power) n -= LS.powerSpent(k, d.power[k]); return n; },
    power(id) { return d.power[id] || (LS.powerFirst.includes(id) ? [1, 0, 0] : null); },
    /* What the next level of a power costs; undefined when there is none */
    powerPrice(id) { const q = S.power(id); return q ? LS.powerCost[q[0]] : LS.powerLearn; },
    raise(id) { const q = S.power(id), c = S.powerPrice(id); if (c === undefined || S.runes() < c) return false; d.power[id] = q ? [q[0] + 1, q[1], q[2]] : [1, 0, 0]; S.write(); return true; },
    lower(id) { const q = d.power[id]; if (!q) return false; if (q[0] > (LS.powerFirst.includes(id) ? 2 : 1)) d.power[id] = [q[0] - 1, q[1], q[2]]; else delete d.power[id]; S.write(); return true; },
    bend(id, fork, pick) { const q = S.power(id); if (!q) return; d.power[id] = [q[0], ...[q[1], q[2]].map((v, i) => i === fork ? pick : v)]; S.write(); },
    /* The three that come along: the chosen ones as far as they are known, filled up with others */
    three() { const can = LS.powerOrder.filter(S.power), q = d.three.filter(k => can.includes(k)); for (const k of can) if (q.length < LS.powerMost && !q.includes(k)) q.push(k); return q; },
    /* Takes one along; the slot says for which of the three */
    carry(id, slot) { const q = S.three(), at = q.indexOf(id); if (!S.power(id)) return false; if (at >= 0) [q[at], q[slot]] = [q[slot], q[at]]; else q[slot] = id; d.three = q.filter(Boolean); S.write(); return true; },
    kit() { return Object.fromEntries(S.three().map(id => [id, S.power(id)])); },

    /* ---- Heroes. Whoever fights learns from everything that falls; the others hear about it at home and learn a part.
       So a hero's experience is that part of all battles, plus the rest of its own ones, and newcomers never start from nothing. ---- */
    hasHero(id) { if (d.all || LS.heroStart.includes(id)) return true; const k = LS.heroKey[id]; if (k) return k.stars ? S.total() >= k.stars : d.deep.best >= k.floor; const l = LS.levels.findIndex(v => v.hero === id); return l >= 0 && S.won(l); },
    heroes() { return LS.heroOrder.filter(S.hasHero); },
    /* What has to be done to get this hero */
    heroHow(id) { const k = LS.heroKey[id]; return k ? k.stars ? `Earn ${k.stars} stars` : `Clear floor ${k.floor} of the dungeon` : `Win level ${LS.levels.findIndex(v => v.hero === id) + 1}`; },
    hero(id) {
      const q = d.heroes[id], own = q ? q.xp : 0, xp = Math.floor(Math.max(d.all ? LS.heroXP[LS.heroTop - 1] : 0, LS.bench * d.learned + (1 - LS.bench) * own)), lv = LS.heroLevel(xp);
      if (q && sum(q.up) > lv - 1) q.up = [...NONE]; const up = q ? [...q.up] : [...NONE], tal = LS.talentAt.map((at, i) => q && lv >= at ? q.tal[i] : 0);
      return { xp, lv, up, tal, free: lv - 1 - sum(up), open: LS.talentAt.filter((at, i) => lv >= at && !tal[i]).length };
    },
    learn(id, n) { n = Math.round(amount(n)); if (!n) return; d.learned += n; (d.heroes[id] = d.heroes[id] || blank()).xp += n; S.write(); },
    /* One skill point into skill k (0 ability, 1 habit, 2 own move, 3 training) */
    train(id, k) { const h = S.hero(id); if (h.free < 1 || !(h.up[k] < LS.ranks)) return false; const q = d.heroes[id] = d.heroes[id] || blank(); q.up[k]++; S.write(); return true; },
    /* Talent i of four: 1 the first of the two, 2 the second. Free, and as often as you like. */
    talent(id, i, pick) { if (S.hero(id).lv < LS.talentAt[i] || pick !== 1 && pick !== 2) return false; const q = d.heroes[id] = d.heroes[id] || blank(); q.tal[i] = pick; S.write(); return true; },
    forget(id) { if (d.heroes[id]) { d.heroes[id].up = [...NONE]; S.write(); } },

    /* The game is open twice, and the other page has saved: what was won there counts here too, instead of being overwritten the next time this one saves.
       How loud and how fast stays as it is here, and so does the floor of the dungeon that is being fought for. */
    hear(text) {
      let q; try { q = read(JSON.parse(text)); } catch (e) { return; } const { music, sound, speed, deep } = d, b = LS.app && LS.app.battle; if (b && b.run && b.state !== 'lost') q.deep.run = b.run;
      for (const k in d) delete d[k]; Object.assign(d, q, { music, sound, speed, deep: Object.assign(deep, q.deep) }); sane(); if (LS.app) LS.app.news();
    }
  }, sane = () => { if (S.points() < 0) d.perks = {}; if (S.runes() < 0) d.power = {}; if (!S.hasHero(d.hero)) d.hero = 'maren'; };
  sane(); if (typeof addEventListener === 'function') addEventListener('storage', e => { if (e.key === KEY && e.newValue) S.hear(e.newValue); });
})();
