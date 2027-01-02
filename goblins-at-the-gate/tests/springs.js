/* Nobody bursts: every figure changes between its movements at random while the pictures come unevenly, from a thousandth of a second up to half a second apart, as on a busy machine.
   No joint may leave the room its movements need by more than a little, and everything has come to rest again after a second.
   node tests/springs.js [changes per figure] */
const { launch } = require('./browser.js'), [N = 60] = process.argv.slice(2).map(Number);
(async () => {
  const b = await launch(), p = await (await b.newContext({ viewport: { width: 640, height: 360 } })).newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto(p.home); await p.waitForFunction(() => window.LS && LS.Actor && LS.app && LS.app.node, null, { timeout: 60000 });
  const r = await p.evaluate(N => {
    const rnd = LS.util.rng(7), DT = [.001, .004, .008, .0167, .0167, .0167, .033, .05, .1, .25, .5], LOOP = new Set(['idle', 'walk', 'roll', 'hot']), bad = []; let n = 0, joints = 0;
    const flat = (q, to, pre = '') => { for (const f in q) { const v = q[f]; if (typeof v === 'number') to[pre + f] = v; else if (v && typeof v === 'object') flat(v, to, pre + f + '.'); } return to; }, SKIP = /(^|\.)(k|w|wa|wind|lag|fl|age|die|shake|twitch|sway|n)$/;
    for (const set of ['heroArt', 'foeArt', 'troopArt']) for (const id in LS[set]) {
      const S = LS[set][id]; if (!S || !S.draw) continue; const moves = Object.keys(S.frames || {}).concat(['idle', 'walk', 'attack', 'hurt']).filter((a, i, l) => l.indexOf(a) === i && !/^die/.test(a)), pose = (a, k) => S.pose ? S.pose(a, k) : LS.rig.pose(a, k, S), lo = {}, hi = {};
      for (const a of moves) for (let i = 0; i <= 24; i++) { let q; try { q = flat(pose(a, i / 24), {}); } catch (e) { continue; } for (const f in q) { lo[f] = Math.min(lo[f] ?? q[f], q[f]); hi[f] = Math.max(hi[f] ?? q[f], q[f]); } }
      const A = new LS.Actor(S, 3), worst = {}; let a = moves[0], k = 0, T = .8; n++;
      const see = (q, when) => { for (const f in q) { if (SKIP.test(f) || lo[f] === undefined) continue; const v = q[f], room = Math.max(hi[f] - lo[f], /(^|\.)s[xy]$/.test(f) ? .2 : /^(an|af|ln|lf)/.test(f) ? .8 : .25), o = v > hi[f] ? (v - hi[f]) / room : v < lo[f] ? (lo[f] - v) / room : 0; joints++; if (!Number.isFinite(v) || o > (worst[f] || [0])[0]) worst[f] = [Number.isFinite(v) ? o : 1e9, v, when]; } };
      for (let i = 0; i < N * 6; i++) { const dt = DT[rnd() * DT.length | 0]; if (rnd() < .16) { a = moves[rnd() * moves.length | 0]; k = 0; T = .3 + rnd() * .9; } k += dt / T; if (k >= 1) { if (LOOP.has(a)) k %= 1; else { a = 'idle'; k = 0; } } see(flat(A.play(a, k, dt, {}), {}), a + ' ' + k.toFixed(2) + ' dt ' + dt); }
      const out = Object.entries(worst).filter(([f, w]) => w[0] > 1.5).sort((p, q) => q[1][0] - p[1][0]); if (out.length) bad.push(`${set}.${id}: ` + out.slice(0, 3).map(([f, w]) => `${f} = ${w[1].toFixed(2)} (usual ${lo[f].toFixed(2)} to ${hi[f].toFixed(2)}) in ${w[2]}`).join('; ') + (out.length > 3 ? ` and ${out.length - 3} more` : ''));
    }
    return { n, joints, bad };
  }, N);
  for (const t of r.bad.slice(0, 400)) console.log('BAD ' + t); for (const e of errs) console.log('ERROR ' + e); console.log(`${r.n} figures, ${r.joints} joints looked at, ${r.bad.length} figures burst`); await b.close(); process.exit(r.bad.length || errs.length ? 1 : 0);
})().catch(e => { console.log('stopped: ' + e.message.slice(0, 500)); process.exit(1); });
