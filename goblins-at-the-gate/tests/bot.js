/* Stand-in players for balancing. They only use what a person can: coins, plots, hero, spells. */
const LS = require('./load.js');
const { gdist } = LS.util;

/* Rough strength of a tower, in the same unit for all kinds: the old four by their numbers, the others by what was paid for them (they were balanced against each other per coin) */
const PAID = { frost: .14, ballista: .17, hammer: .16, flame: .17, thorn: .15, crypt: .15, griffin: .16, drum: .1 };
const worth = (type, lv, m) => {
  if (PAID[type]) { const T = LS.towers[type]; return PAID[type] * (T.lv.slice(0, lv).reduce((n, q) => n + q.cost, 0) + (m ? T.mastery[m - 1].cost * 1.15 : 0)); }
  const s = LS.towerStats(type, lv, m), avg = a => (a[0] + a[1]) / 2;
  if (type === 'archer') return avg(s.dmg) / s.rate * (m === 2 ? 3 : 1);
  if (type === 'sword') return s.hp * .16 + avg(s.dmg) * 1.8;
  if (type === 'magic') return m === 1 ? 130 : m === 2 ? avg(s.dmg) / s.rate * 2.6 : avg(s.dmg) / s.rate * 1.35;
  return avg(s.dmg) / s.rate * 2.6 * (m === 1 ? 4 : m === 2 ? 1.6 : 1);
};

/* How a sensible player spends skill points: ability, habit, own move, training. The talents are mixed, so that all of them are played. */
const plan = lv => { const up = [0, 0, 0, 0]; for (const k of [2, 0, 1, 3, 2, 1, 0, 3, 2, 3, 1, 0, 2, 0].slice(0, lv - 1)) up[k]++; return up; }, gifts = (lv, seed) => LS.talentAt.map((at, i) => lv >= at ? 1 + (seed >> i & 1) : 0);
/* What somebody owns who has this many stars and runes: spread evenly over the towers and the powers that come along, with both sides of every fork in use */
const usual = (stars, five = LS.towerFirst) => { const have = {}; let left = Math.floor(stars); LS.starCost.forEach((c, i) => five.forEach((k, j) => { if (left >= c && (have[k] || [0])[0] === i) { have[k] = [i + 1, j & 1, j + 1 & 1]; left -= c; } })); return have; };
const THREE = [LS.powerFirst, ['militia', 'bolts', 'wall'], ['meteors', 'dawn', 'gale'], ['frost', 'horn', 'bolts'], ['militia', 'meteors', 'horn'], ['wall', 'frost', 'dawn']];
const kit = (runes, seed = 0) => { let left = Math.floor(runes); const three = left < 12 ? LS.powerFirst : THREE[seed % THREE.length], have = {}; for (const id of three) { if (!LS.powerFirst.includes(id)) left -= LS.powerLearn; have[id] = [1, seed & 1, seed >> 1 & 1]; } LS.powerCost.forEach((c, i) => { if (i) for (const id of three) if (left >= c && have[id][0] === i) { have[id][0]++; left -= c; } }); return have; };
/* Which five come along: what the level card recommends */
const take = o => o.five || (o.def ? LS.dungeon.five && LS.dungeon.five(o.def, o.perks || {}) : LS.levels[o.level].five) || LS.towerFirst;
const fight = (o, lv) => new LS.Battle({ level: o.level, def: o.def, might: o.might, lives: o.lives, boon: o.boon, diff: o.diff ?? 1, hero: o.hero || 'maren', xp: o.xp || 0, up: o.up || plan(lv), tal: o.tal || gifts(lv, o.seed || 1), perks: o.perks, five: take(o), powers: o.powers, seed: o.seed || 1 });

/* The powers, used where they are of use. will: how often somebody thinks of them at all */
function cast(b, rnd, will) {
  const danger = b.foes.filter(f => f.d > 60 && !f.hidden).sort((p, q) => p.left - q.left)[0]; if (!danger) return; const walker = danger.fly ? b.foes.filter(f => f.d > 60 && !f.fly && !f.hidden).sort((p, q) => p.left - q.left)[0] : danger, near = danger.left < danger.path.len * .6;
  for (const id in b.powers) {
    if (b.powers[id].cd > 0 || rnd() >= will) continue; const thick = r => { const g = b.crowd(640, 360, 2000, r); return g && (b.near(g.x, g.y, r).length > 4 || danger.left < 260 || g.boss) ? g : null; };
    const ahead = k => { if (!walker || walker.left > walker.path.len * .6) return; const q = walker.path.at(Math.min(walker.path.len - 40, walker.d + k)); b.power(id, q.x, q.y); };
    if (id === 'militia') ahead(46); else if (id === 'wall') ahead(34);
    else if (id === 'meteors' || id === 'frost') { const g = thick(95); if (g) b.power(id, g.x, g.y); }
    else if (id === 'gale') { if (danger.left < danger.path.len * .35) b.power(id, danger.x, danger.y); }
    else if (id === 'bolts') { if (near || b.foes.some(f => f.boss)) b.power(id); }
    else if (id === 'dawn') { const u = b.units.filter(u => !u.dead && !u.wall); if (u.filter(q => q.foe).length > 1 && u.reduce((n, q) => n + q.hp / q.max, 0) < u.length * .7) b.power(id); }
    else if (b.foes.filter(f => f.d > 120).length > 6 || danger.boss) b.power(id);
  }
}

function play(o) {
  const b = fight(o, LS.heroLevel(o.xp || 0)), style = o.style || 'mix', types = style.startsWith('only:') ? [style.slice(5)] : b.five, rnd = LS.util.rng((o.seed || 1) * 97);
  const skill = style === 'casual' ? .55 : 1;
  const leaks = {}; let think = 0, heroAt = 0, waveLives = [], w = 0; const T = b.level.waves.length;
  const cov = b.plots.map(p => b.roads.map(r => r.p.reduce((n, q) => n + (gdist(p.x, p.y, q[0], q[1]) < 160 ? 1 : 0), 0) / 100));
  const act = () => {
    // Where is the gate least protected, on the ground and in the air, given the next few waves?
    const R = b.roads.length, hold = b.roads.map(() => [8, 8]), threat = b.roads.map(() => [.05, 0]); for (let i = b.wave; i < Math.min(T, b.wave + 4); i++) for (const g of b.waveInfo(i)) { const D = LS.foes[g.type]; threat[g.road][D.fly ? 1 : 0] += D.hp * g.n / (1 + (i - b.wave) * .4) / 1000; }
    const add = (type, v, i, sign) => { for (let r = 0; r < R; r++) { hold[r][0] += v * cov[i][r] * sign; if (LS.towers[type].air) hold[r][1] += v * cov[i][r] * sign; } }; for (const p of b.plots) if (p.tower) add(p.tower.type, worth(p.tower.type, p.tower.lv, p.tower.m), p.i, 1);
    const gain = (type, v, i) => { let g = 0; for (let r = 0; r < R; r++) { g += threat[r][0] * v * cov[i][r] / hold[r][0]; if (LS.towers[type].air) g += threat[r][1] * v * cov[i][r] / hold[r][1]; } return g; };
    const count = {}; b.plots.forEach(p => { if (p.tower) count[p.tower.type] = (count[p.tower.type] || 0) + 1; }); const all = Object.values(count).reduce((a, c) => a + c, 0), c = [];
    for (const p of b.plots) {
      if (!p.tower) for (const t of types) { if (LS.towers[t].tags.includes('block') && (count[t] || 0) > R && types.length > 1) continue; // nobody needs more than a few who stand in the way
        const share = (count[t] || 0) / (all + 1), cost = b.price(t); c.push({ v: gain(t, worth(t, 1, 0), p.i) * (types.length < 2 ? 1 : Math.max(.2, 1.4 - share * 2.6)) * 1.2 / cost, cost, go: () => b.build(p.i, t) }); }
      else { const t = p.tower, w0 = worth(t.type, t.lv, t.m); if (t.m) { for (const k of [0, 1]) if (t.kn[k] < 3) { const cost = b.price(t.type, 'skill', k, t); c.push({ v: gain(t.type, w0 * .16, p.i) / cost, cost, go: () => b.upgrade(p.i, k) }); } } else if (t.lv < 3) { const cost = b.price(t.type, 'up', t.lv); c.push({ v: gain(t.type, worth(t.type, t.lv + 1, 0) - w0, p.i) / cost, cost, go: () => b.upgrade(p.i) }); } else { const m = 1 + ((p.i + (o.seed || 1)) % 2), cost = b.price(t.type, 'mastery', m); c.push({ v: gain(t.type, worth(t.type, 3, m) - w0, p.i) / cost, cost, go: () => b.upgrade(p.i, m) }); } }
    }
    if (!c.length) return false; for (const q of c) q.v *= 1 + (rnd() - .5) * (style === 'casual' ? 1.7 : .2); c.sort((p, q) => q.v - p.v); const best = c[0], can = c.find(q => q.cost <= b.coins); if (!can) return false; if (can !== best && best.v > can.v * 1.5 && style !== 'casual') return false; return can.go();
  };
  if (style !== 'idle') while (act()); b.startWave(false);
  while (b.state === 'play' && b.time < 1500) {
    b.step(1 / 60); for (const e of b.events) if (e.t === 'leak') { const k = e.foe.type + ' r' + e.foe.road; leaks[k] = (leaks[k] || 0) + e.n; } b.events.length = 0; if (b.wave !== w) { waveLives.push(b.lives); w = b.wave; }
    if ((think -= 1 / 60) > 0) continue; think = style === 'casual' ? 1.2 : .5; if (style === 'idle') continue; act();
    const h = b.hero, danger = b.foes.filter(f => f.d > 60).sort((p, q) => p.left - q.left)[0];
    if (h && !h.dead && b.time - heroAt > 20 && !h.route) { heroAt = b.time; let best = null, bs = -1; for (const r of b.roads) for (let i = Math.floor(r.p.length * .35); i < r.p.length * .85; i += 12) { let n = 0; for (const p of b.plots) if (p.tower && gdist(p.x, p.y, r.p[i][0], r.p[i][1]) < 165) n += p.tower.lv + p.tower.m; if (n > bs) { bs = n; best = r.p[i]; } } if (best && gdist(best[0], best[1], h.home[0], h.home[1]) > 60) b.moveHero(best[0], best[1]); }
    if (danger && rnd() < skill) { if (b.near(h.x, h.y, 150).length > 2 || (danger.boss && b.near(h.x, h.y, 150).length)) b.ability(); cast(b, rnd, 1); }
  }
  const mix = {}; b.plots.forEach(p => { if (p.tower) { const k = p.tower.type; mix[k] = (mix[k] || 0) + Math.round(p.tower.dealt); } });
  return { leaks, state: b.state, lives: Math.max(0, b.lives), wave: b.wave, of: T, time: Math.round(b.time), lv: b.hero ? b.hero.lv : 0, coins: b.coins, waveLives, mix, hero: b.hero ? Math.round(b.hero.dealt) : 0, won: b.hero ? Math.round(b.hero.won) : 0, built: b.plots.filter(p => p.tower).length, battle: b };
}

/* Ordinary people. The players above are good: they always see the best spot. These take their time, build what comes to mind on a spot that looks right, forget the spells, leave the hero where he stands and call a wave because the skull is blinking.
   magic: how often they think of a spell, slow: seconds between two ideas, eager: how many waves they call early, up: how often they improve instead of building, eyes: how often they look at what is coming */
const FOLK = { average: { magic: .5, slow: 1.6, eager: .3, up: .45, eyes: .7 }, beginner: { magic: .2, slow: 3, eager: .4, up: .35, eyes: .3 }, plain: { magic: 0, slow: 3, eager: .4, up: .35, eyes: .3 } };
function folk(o) {
  const b = fight(o, 1 + Math.floor((LS.heroLevel(o.xp || 0) - 1) * .7)), k = { ...FOLK[o.style], ...o.like }, rnd = LS.util.rng((o.seed || 1) * 131 + 7), T = b.level.waves.length;
  const cov = b.plots.map(p => b.roads.reduce((n, r) => n + r.p.reduce((n, q) => n + (gdist(p.x, p.y, q[0], q[1]) < 160 ? 1 : 0), 0), 0)); let think = 2, press = 0, w = 1;
  const kinds = () => { if (rnd() >= k.eyes) return b.five; let sky = false; for (let i = Math.max(0, b.wave - 1); i < Math.min(T, b.wave + 2); i++) for (const g of b.waveInfo(i) || []) if (LS.foes[g.type].fly) sky = true; const mine = b.plots.filter(p => p.tower), up = mine.filter(p => LS.towers[p.tower.type].air).length; return sky && up < mine.length * .6 ? b.five.filter(t => LS.towers[t].air) : b.five; };
  const act = () => {
    const mine = b.plots.filter(p => p.tower), free = b.plots.filter(p => !p.tower); if (rnd() < k.up && mine.length) { const t = mine[Math.floor(rnd() * mine.length)].tower; if (!t.m && t.lv < 3 && b.coins >= b.price(t.type, 'up', t.lv)) return b.upgrade(t.i); }
    if (!free.length) return; const l = kinds(), type = l[Math.floor(rnd() * l.length)]; if (b.coins >= b.price(type)) b.build(free.map(p => [p.i, cov[p.i] ** .8 * (.3 + rnd())]).sort((x, y) => y[1] - x[1])[0][0], type);
  };
  for (let i = 0; i < 3; i++) act(); b.startWave(false);
  while (b.state === 'play' && b.time < 1500) {
    b.step(1 / 60); b.events.length = 0; if (b.wave !== w) { w = b.wave; press = rnd() < k.eager ? b.time + 2 + rnd() * 9 : 0; } if (press && b.time > press && b.timer && b.wave < T) { press = 0; b.startWave(true); }
    if ((think -= 1 / 60) > 0) continue; think = k.slow * (.5 + rnd()); act();
    cast(b, rnd, k.magic); if (rnd() < k.magic && b.near(b.hero.x, b.hero.y, 150).length) b.ability();
  }
  return { state: b.state, lives: Math.max(0, b.lives), wave: b.wave, of: T, coins: b.coins, time: Math.round(b.time) };
}
module.exports = { play, plan, gifts, usual, kit, take, folk, FOLK, LS };
