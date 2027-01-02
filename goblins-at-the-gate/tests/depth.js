/* How deep do they get? Whole runs down the Endless Stair, played by stand-in players in parallel processes.
   node tests/depth.js runs [seeds] [who,who]     : the floor where the run ended, for a good player after level 2 (new), half way (half) and with everything (full),
                                                    and for ordinary people: somebody new to such games after level 1 (first) and somebody average after level 5 (steady)
   node tests/depth.js wall [who] [floors] [seeds] : how much tougher a floor could be before half of the lives are gone
   Every floor is played with the five towers the game recommends there. JOBS=2 leaves some of the computer for others. */
const { play, folk, usual, kit, FOLK, LS } = require('./bot.js'), { fork } = require('child_process'), os = require('os'), D = LS.dungeon;
const taught = LS.levels.map((l, i) => LS.worth(i)), knows = L => Math.round(taught.slice(0, L).reduce((a, c) => a + c, 0) * .78);
const WHO = { new: { won: 2, stars: 5, style: 'casual' }, half: { won: 10, stars: 23, style: 'mix' }, full: { won: 15, stars: 40, style: 'mix' }, first: { won: 1, stars: 2, style: 'beginner' }, steady: { won: 5, stars: 9, style: 'average' } };
const TASTE = ['ember', 'masons', 'moon', 'powder', 'purse', 'feathers', 'kettle', 'banner', 'nails', 'tooth', 'lens', 'feast', 'phoenix', 'glass', 'cold', 'star', 'crown', 'spring', 'heart', 'thorns', 'roll', 'bell'], SAFE = ['phoenix', 'heart', 'spring'];
const pick = (run, three) => { const list = run.lives < 11 ? [...SAFE, ...TASTE] : TASTE; return three.slice().sort((a, b) => list.indexOf(a) - list.indexOf(b))[0]; };
const heroes = w => LS.heroOrder.filter(h => LS.heroStart.includes(h) || LS.levels.slice(0, w.won).some(l => l.hero === h));
const one = (who, run, seed, n = run.floor, m = 1) => { const w = WHO[who], h = heroes(w), f = D.floor(run, n); f.level.hp *= m; return (FOLK[w.style] ? folk : play)({ def: f, might: D.might(n), lives: run.lives, boon: D.boons(run.relics), style: w.style, seed: seed * 7 + n, hero: h[(seed * 5 + n) % h.length], xp: knows(w.won), perks: usual(w.stars), powers: kit(w.won * 3 + w.stars, seed + n) }); };
const jobs = {
  runs([who, seed]) { const run = D.start(seed * 7919), path = []; let sec = 0; for (;;) { const q = one(who, run, seed); sec += q.time; if (q.state !== 'won') return { who, seed, floor: run.floor, sec, path: path.join(' ') + (q.state === 'play' ? ' STUCK' : ''), relics: Object.entries(run.relics).map(([k, v]) => k + (v > 1 ? v : '')).join(' ') }; D.clear(run, q.lives); path.push(q.lives); if (run.floor >= 45) return { who, seed, floor: 45, sec, path: path.join(' ') }; D.take(run, pick(run, D.offer(run))); } },
  wall([who, n, seeds]) { const row = []; for (let s = 1; s <= seeds; s++) { const run = D.start(s * 7919); while (run.floor < n) { D.clear(run, 20); D.take(run, pick(run, D.offer(run))); } run.lives = 20; let lo = .4, hi = 5; for (let i = 0; i < 5; i++) { const m = Math.sqrt(lo * hi), q = one(who, run, s, n, m); q.state === 'won' && q.lives >= 10 ? lo = m : hi = m; } row.push(Math.sqrt(lo * hi)); } row.sort((a, b) => a - b); return { n, row }; }
};
if (process.send) process.on('message', ([k, a]) => process.send(jobs[k](a)));
else {
  const [k = 'runs', a, b, c] = process.argv.slice(2), todo = [], got = [];
  if (k === 'runs') for (const who of (b || 'new,half,full').split(',')) for (let s = 1; s <= +(a || 4); s++) todo.push([who, s]); else for (const n of (b || '1,3,5,8,10,13,15,18,20,25').split(',').map(Number)) todo.push([a || 'half', n, +(c || 3)]);
  const total = todo.length, end = () => { if (k === 'runs') for (const who of Object.keys(WHO)) { const r = got.filter(q => q.who === who).sort((p, q) => p.seed - q.seed); if (!r.length) continue; const f = r.map(q => q.floor).sort((p, q) => p - q); console.log(`${who.padEnd(5)} floors ${f.join(' ')}   middle ${f[f.length >> 1]}   minutes a floor ${(r.reduce((n, q) => n + q.sec, 0) / 60 / r.reduce((n, q) => n + q.floor, 0)).toFixed(1)}`); for (const q of r) console.log(`   ${q.seed}: ${q.floor} | lives ${q.path} | ${q.relics || ''}`); } else for (const q of got.sort((p, r) => p.n - r.n)) console.log(`floor ${String(q.n).padStart(2)}  x${q.row.map(v => v.toFixed(2)).join(' ')}   middle ${q.row[q.row.length >> 1].toFixed(2)}`); };
  for (let i = 0; i < Math.min(+process.env.JOBS || os.cpus().length, total); i++) { const p = fork(__filename), next = () => todo.length ? p.send([k, todo.shift()]) : p.kill(); p.on('message', r => { got.push(r); next(); if (got.length === total) end(); }); next(); }
}
