/* Balancing report. Runs levels in parallel processes.
   node tests/balance.js lives [styles] [seeds] [hero] : lives left per level and difficulty
   node tests/balance.js break [style] [seeds]         : enemy-health multiplier at which a bot starts to lose
   node tests/balance.js mix                           : who does the damage
   node tests/balance.js heroes [seeds] [difficulty]   : every hero on the same level, average lives left and share of the damage
   By default the bots own what a usual player owns by then: about 2.3 stars a stop, spread over the star upgrades, and a hero they have met. STARS=0 plays without. */
const { play, LS } = require('./bot.js'), { fork } = require('child_process'), os = require('os');
const rate = +(process.env.STARS ?? 2.3), ORDER = ['archer', 'sword', 'powder', 'magic', 'alch', 'power', 'hero'], usual = L => { const have = {}; let left = Math.floor(L * rate); for (let t = 1; t <= 3; t++) for (const k of ORDER) if (left >= t) { have[k] = t; left -= t; } return have; };
const met = L => LS.heroOrder.slice(0, 3 + L), hero = (L, s) => { const m = met(L); return m[(s * 5 + L * 3) % m.length]; };
const jobs = {
  lives(L, a) { const styles = (a[0] || 'mix,casual').split(','), n = +(a[1] || 2), out = []; for (const style of styles) { const row = []; for (let d = 0; d < 3; d++) { const r = []; for (let s = 1; s <= n; s++) { const q = play({ level: L, diff: d, style, seed: s, hero: a[2] || hero(L, s), perks: a[3] ? JSON.parse(a[3]) : usual(L) }); r.push((q.state === 'won' ? q.lives : (q.state === 'play' ? 'STUCK' : 'x') + q.wave).toString().padStart(3)); } row.push(LS.difficulty[d].id + r.join(' ')); } out.push(style.padEnd(12) + row.join('  | ')); } return out.join('\n   '); },
  break(L, a) { const base = LS.levels[L].hp, n = +(a[1] || 2), style = a[0] || 'mix', score = m => { LS.levels[L].hp = m; let t = 0; for (let s = 1; s <= n; s++) { const q = play({ level: L, style, seed: s, hero: a[2] || hero(L, s), perks: usual(L) }); t += q.state === 'won' ? q.lives : 0; } return t / n; }; let lo = .7, hi = 2.8; for (let i = 0; i < 5; i++) { const m = Math.sqrt(lo * hi); score(m) >= 10 ? lo = m : hi = m; } LS.levels[L].hp = base; const k = Math.sqrt(lo * hi); return `breaks at x${k.toFixed(2)}   now x${base} = ${(base / k * 100).toFixed(0)}% of that`; },
  heroes(L, a) { const n = +(a[0] || 2), d = +(a[1] ?? 2); return LS.heroOrder.map(h => { let lives = 0, part = 0, won = 0; for (let s = 1; s <= n; s++) { const q = play({ level: L, diff: d, style: 'mix', seed: s, hero: h, perks: usual(L) }); if (q.state === 'won') { won++; lives += q.lives; } part += q.hero / Object.values(q.mix).reduce((x, c) => x + c, q.hero); } return `${h} ${(lives / n).toFixed(1)} ${won}/${n} ${Math.round(part / n * 100)}%`; }).join(' | '); },
  mix(L, a) { const q = play({ level: L, style: 'mix', seed: 2, hero: a[0] || hero(L, 2), perks: usual(L) }), t = Object.values(q.mix).reduce((a, c) => a + c, q.hero); return `${q.state} ${q.lives} lives, ${q.time}s, hero lv ${q.lv} ${Math.round(q.hero / t * 100)}%, ` + Object.entries(q.mix).map(([k, v]) => `${k} ${Math.round(v / t * 100)}%`).join(' ') + `, coins left ${q.coins}, towers ${q.built}, lives by wave ${q.waveLives.join(' ')}, leaks ${JSON.stringify(q.leaks).replace(/"/g, '')}`; }
};
if (process.send) process.on('message', ([k, L, a]) => { process.send([L, jobs[k](L, a)]); });
else {
  const [k = 'lives', ...a] = process.argv.slice(2), todo = (process.env.LEVELS || '1,2,3,4,5,6,7,8,9,10').split(',').map(n => n - 1).sort((p, q) => q - p), out = {}, n = Math.min(os.cpus().length, todo.length);
  const total = todo.length; for (let i = 0; i < n; i++) { const c = fork(__filename), next = () => todo.length ? c.send([k, todo.shift(), a]) : c.kill(); c.on('message', ([L, r]) => { out[L] = r; next(); if (Object.keys(out).length === total) for (const j of Object.keys(out).sort((p, q) => p - q)) console.log(String(+j + 1).padStart(2), out[j]); }); next(); }
}
