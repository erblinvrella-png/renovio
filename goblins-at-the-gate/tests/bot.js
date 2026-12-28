/* Stand-in players for balancing. They only use what a person can: coins, plots, hero, spells. */
const LS = require('./load.js');
const { gdist } = LS.util;

const worth = (type, lv, m) => { // rough strength of a tower
  const s = LS.towerStats(type, lv, m), avg = a => (a[0] + a[1]) / 2;
  if (type === 'archer') return avg(s.dmg) / s.rate * (m === 2 ? 3 : 1);
  if (type === 'sword') return s.hp * .16 + avg(s.dmg) * 1.8;
  if (type === 'magic') return m === 1 ? 130 : m === 2 ? avg(s.dmg) / s.rate * 2.6 : avg(s.dmg) / s.rate * 1.35;
  if (type === 'powder') return avg(s.dmg) / s.rate * 2.6 * (m === 1 ? 4 : m === 2 ? 1.6 : 1);
  return m === 2 ? 95 : s.dps * s.time / s.rate * (m ? 1.6 : 1.35);
};

/* How a sensible player spends skill points: ability, habit, own move, training */
const plan = lv => { const up = [0, 0, 0, 0]; for (const k of [2, 0, 1, 3, 2, 1, 0, 3, 2, 3, 1, 0].slice(0, lv - 1)) up[k]++; return up; };

function play(o) {
  const b = new LS.Battle({ level: o.level, def: o.def, might: o.might, lives: o.lives, boon: o.boon, diff: o.diff ?? 1, hero: o.hero || 'maren', xp: o.xp || 0, up: o.up || plan(LS.heroLevel(o.xp || 0)), perks: o.perks, seed: o.seed || 1 }), style = o.style || 'mix', types = style.startsWith('only:') ? [style.slice(5)] : LS.towerOrder, rnd = LS.util.rng((o.seed || 1) * 97);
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
      if (!p.tower) for (const t of types) { const share = (count[t] || 0) / (all + 1), cost = b.price(t); c.push({ v: gain(t, worth(t, 1, 0), p.i) * (types.length < 2 ? 1 : Math.max(.2, 1.4 - share * 2.6)) * 1.2 / cost, cost, go: () => b.build(p.i, t) }); }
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
    if (danger && rnd() < skill) { if (b.near(h.x, h.y, 150).length > 2 || (danger.boss && b.near(h.x, h.y, 150).length)) b.ability(); if (danger.left < danger.path.len * .6 && !danger.fly) { const q = danger.path.at(Math.min(danger.path.len - 40, danger.d + 46)); b.callMilitia(q.x, q.y); } const g = b.crowd(640, 360, 2000, 95); if (g && (b.near(g.x, g.y, 95).length > 4 || danger.left < 260 || g.boss)) b.fireRain(g.x, g.y); }
  }
  const mix = {}; b.plots.forEach(p => { if (p.tower) { const k = p.tower.type; mix[k] = (mix[k] || 0) + Math.round(p.tower.dealt); } });
  return { leaks, state: b.state, lives: Math.max(0, b.lives), wave: b.wave, of: T, time: Math.round(b.time), lv: b.hero ? b.hero.lv : 0, coins: b.coins, waveLives, mix, hero: b.hero ? Math.round(b.hero.dealt) : 0, won: b.hero ? Math.round(b.hero.won) : 0, built: b.plots.filter(p => p.tower).length, battle: b };
}
module.exports = { play, plan, LS };
