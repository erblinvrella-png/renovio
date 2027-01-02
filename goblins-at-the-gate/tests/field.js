/* What the rule tests share: a small field with one road, somebody to hit, and a clock */
const LS = require('./load.js'), { gdist } = LS.util; let n = 0; const bad = [];
const show = v => JSON.stringify(v, (k, q) => k && q && typeof q === 'object' && (q.type || q.kind || q.id) ? '<' + (q.type || q.kind || q.id) + '>' : q);   // whoever stands on the field knows everybody else: only their names
const is = (what, ok, got) => { n++; if (!ok) bad.push(what + (got === undefined ? '' : '   got ' + show(got))); }, close = (a, b, k = .02) => Math.abs(a - b) <= Math.abs(b) * k + 1e-9;
/* A straight road from left to right with three building spots above it */
const field = (o = {}) => {
  const b = new LS.Battle({ def: { level: { coins: 1e6, hp: 1, size: 1, rest: 20, waves: [[{ type: 'goblin', road: 0, n: 3, at: 0, gap: 1 }], [{ type: 'orc', road: 0, n: 1, at: 0, gap: 1 }]], ...o.level }, map: { r: 90, roads: [[[-40, 360], [1320, 360]]], plots: [[640, 290], [760, 290], [240, 290]], start: { x: 640, y: 360 } } }, level: 0, diff: o.diff ?? 1, hero: o.hero, xp: o.xp, up: o.up, tal: o.tal, perks: o.perks, powers: o.powers, five: o.five, boon: o.boon, might: o.might, seed: o.seed || 3 });
  b.log = []; if (!o.waves) { b.timer = null; b.startWave = () => false; } return b;
};
const nowhere = new Set(), real = (q, what, ...v) => { if (!v.every(Number.isFinite)) nowhere.add(what + ' ' + (q.kind || q.type || q.id0)); }; // whatever flies, walks or stands must be at a real place at any time: looked at in every scene below
const run = (b, sec, each) => { for (let k = 1; k <= sec * 60; k++) { b.step(1 / 60); for (const q of b.shots) real(q, 'shot', q.x, q.y, q.z); for (const q of b.foes) real(q, 'enemy', q.x, q.y, q.hp); for (const q of b.units) real(q, 'ally', q.x, q.y, q.hp); b.log.push(...b.events); b.events.length = 0; if (each) each(k / 60); } return b; };
const foe = (b, type = 'orc', d = 680, hp = 1e6, o = {}) => { const f = b.spawn(type, 0, d, o.off || 0); if (hp) f.hp = f.max = hp; if (o.still) f.D = { ...f.D, speed: 0 }; if (o.meek) f.D = { ...f.D, dmg: [0, 0] }; Object.assign(f, o.set); return f; };
const tower = (b, type, lv = 1, m = 0, kn = [0, 0], i = 0) => { b.build(i, type); for (let k = 1; k < lv; k++) b.upgrade(i); if (m) b.upgrade(i, m); kn.forEach((q, a) => { for (let k = 0; k < q; k++) b.upgrade(i, a); }); return b.plots[i].tower; };
const had = (b, t, ok = () => true) => b.log.filter(e => e.t === t && ok(e)).length, still = { still: 1, meek: 1 };

/* The last word of a test file */
const done = what => { is('whatever flies, walks or stands is always at a real place', !nowhere.size, [...nowhere]); console.log(`${n - bad.length} of ${n} ${what} hold`); for (const t of bad) console.log('  ' + t); process.exit(bad.length ? 1 : 0); };
module.exports = { LS, gdist, is, close, field, run, foe, tower, had, still, nowhere, done };
