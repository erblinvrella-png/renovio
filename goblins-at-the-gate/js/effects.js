/* The short-lived things of a battle: shots, bursts, smoke, words, coins and puddles. Mixed into the view. */
(function () {
  'use strict';
  const { TAU, clamp, lerp, ease, rng, TILT } = LS.util, A = LS.paint, { INK, P, light, dark } = A, SKY = LS.SKY;
  const R = Math.random, rr = (a, b) => a + (b - a) * R(), pick = a => a[(R() * a.length) | 0];
  const FONT = 'Skranji, "Alegreya Sans", sans-serif';
  /* What bits fly off whom */
  const BITS = {
    goblin: ['#7fbf3a', '#8a5a34', '#c9a14a'], orc: ['#5f8f3a', '#8a5a34', '#9aa3ae'], wolf: ['#7d7484', '#5b5464'], bat: ['#6b4f8e', '#4a3a66'], nipper: ['#8fd04a', '#9aa3ae'], barrel: ['#b5773b', '#8a5329', '#9aa3ae'], ironorc: ['#9aa3ae', '#59616c', '#5f8f3a'], cultist: ['#7a2f8a', '#f5c63a'], shaman: ['#5f8f3a', '#fff6dc', '#c9543a'], kobold: ['#c98a4a', '#8a5a34'], thrower: ['#7fbf3a', '#cfd6de', '#8a5a34'], berserk: ['#c9543a', '#5f8f3a', '#cfd6de'], imp: ['#e0492e', '#ff9a2e'], magma: ['#4a3a3a', '#ff7a1c', '#ffd23a'], boar: ['#8a5a34', '#7fbf3a', '#fff6dc'], wyvern: ['#3f8f86', '#8a5a34', '#c9543a'], balloon: ['#d23b2e', '#fff3dc', '#a86f38'], wraith: ['#9fe4ff', '#5a6f9e'], cyclops: ['#d98a4a', '#8a5a34', '#fff6dc'],
    grub: ['#7fbf3a', '#f5c63a', '#a02c4a'], drummer: ['#5f8f3a', '#d23b2e', '#fff3dc'], boulder: ['#9a9088', '#6b635c'], packmaster: ['#7d7484', '#9aa3ae', '#8a5a34'], batqueen: ['#6b4f8e', '#d23b2e', '#f5c63a'], bogbelly: ['#7a9a3a', '#a86f38'], crusher: ['#b03a2a', '#9aa3ae', '#7a4b2a'], mammoth: ['#8a5a3a', '#fff6dc', '#d23b2e'], giant: ['#a8e0f7', '#5a8fd0', '#ffffff'], king: ['#6f7787', '#cfd6de', '#8a55d6'], king2: ['#ff8a2a', '#8a5a2a', '#ffd23a']
  };
  const WORDS = { boom: [['BOOM!', 'KABOOM!', 'BLAM!'], '#ffb52e'], steel: [['CLANG!', 'WHACK!', 'SMASH!'], '#ffffff'], arrow: [['THWACK!', 'THUNK!'], '#fff3b0'], magic: [['ZAP!', 'FWOOSH!'], '#dcb8ff'], acid: [['SPLAT!', 'GLORP!'], '#b6f56a'], bash: [['BONK!', 'WHAM!'], '#ffd84a'], ice: [['BRRR!'], '#c9f0ff'] };
  const BY = { arrow: 'arrow', bolt: 'arrow', rain: 'arrow', hawk: 'arrow', falcon: 'arrow', orb: 'magic', zap: 'magic', star: 'magic', flame: 'magic', wisp: 'magic', bomb: 'boom', pot: 'boom', rocket: 'boom', big: 'boom', keg: 'boom', meteor: 'boom', shard: 'boom', slug: 'boom' };

  const F = {
    add(o) { if (this.fx.length < 560) this.fx.push(Object.assign({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, t: 0, T: .6, s: 1, r: 0, vr: 0, a: 1 }, o)); },
    burst(id, x, y, s = 1, T = .5, z = 0, r = 0) { this.add({ k: 'burst', id, x, y, z, s, T, r }); },
    bits(x, y, z, cols, n, pow = 90) { if (this.calm) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) { const a = R() * TAU, v = rr(.35, 1) * pow; this.add({ k: 'bit', x, y, z: z + rr(-6, 6), vx: Math.cos(a) * v, vy: Math.sin(a) * v * .4, vz: rr(80, 210), g: 520, T: rr(.6, 1.1), r: R() * 6, vr: rr(-14, 14), s: rr(2.2, 4.4), col: pick(cols) }); } },
    puffs(x, y, n = 6, col = '#efdcb0', s = 1, z = 4) { if (this.calm) n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = i / n * TAU + R(); this.add({ k: 'puff', x: x + Math.cos(a) * 6 * s, y: y + Math.sin(a) * 3 * s, z, vx: Math.cos(a) * 34 * s, vy: Math.sin(a) * 14 * s, vz: rr(6, 26) * s, T: rr(.35, .7), s: rr(4, 8) * s, col }); } },
    sparks(x, y, z, n, col = '#ffe08a', pow = 150) { for (let i = 0; i < n; i++) { const a = R() * TAU; this.add({ k: 'spark', x, y, z, vx: Math.cos(a) * pow * rr(.4, 1), vz: Math.sin(a) * pow * rr(.4, 1), g: 260, T: rr(.14, .32), col }); } },
    stars(x, y, z, n, col = '#ffe27a', w = 20) { for (let i = 0; i < n; i++) this.add({ k: 'star', x: x + rr(-w, w), y, z: z + rr(0, 40), vz: rr(30, 80), T: rr(.5, 1), s: rr(3, 6), vr: rr(-5, 5), col }); },
    ring(x, y, r, col = '#fff3d8', T = .5, w = 5, t = 0) { this.add({ k: 'ring', x, y, s: r, T, col, w, t }); },
    flare(x, y, z, r, col, T = .25) { this.add({ k: 'glow', x, y, z, s: r, T, col }); },
    word(x, y, str, col = '#fff', s = 16, T = .9) { this.add({ k: 'text', x, y, vz: 34, g: 30, T, str, col, s }); },
    /* A comic word now and then, never two at once */
    bang(x, y, kind, chance = 1) { if (this.t < this.wordT || R() > chance) return; const [list, col] = WORDS[kind] || WORDS.steel; this.wordT = this.t + .7; this.add({ k: 'bang', x: x + rr(-8, 8), y, vz: 16, T: .85, str: pick(list), col, s: 21, r: rr(-.2, .2) }); },
    /* A burn mark. One close to an older one renews it, so marks never pile up to black. */
    stain(x, y, r, T, k = 'scorch') { const old = this.decals.find(d => d.k === k && Math.hypot(d.x - x, (d.y - y) * 1.6) < Math.max(d.r, r) * .95); if (old) { old.t = Math.min(old.t, 1); old.r = Math.max(old.r, r); return; } this.decals.push({ x, y, r, t: 0, T, k }); if (this.decals.length > 40) this.decals.shift(); },
    quake(n) { if (!this.calm) this.shake = Math.min(8, Math.max(this.shake, n)); },
    /* Soft rings running outwards: horns, roars, songs */
    waves(x, y, r, col, w = 6) { for (let i = 0; i < 3; i++) this.ring(x, y, r, col, .6 + i * .16, w, -i * .12); },
    explode(x, y, z, r, big) { const k = r / 52; this.burst('fire', x, y, k, .52, z, rr(-.3, .3)); this.flare(x, y, 12 + z, r * 1.8, '#ffb24a', .24); if (z < 10) { this.ring(x, y, r * 1.05, '#ffe9b8', .3, 4); this.stain(x, y, r * .72, 8); } this.sparks(x, y, 10 + z, big ? 12 : 6, '#ffd27a', 250); this.bits(x, y, 8 + z, ['#6b4a3a', '#8a6a4a', '#4a4652'], big ? 9 : 5, 120); },

    /* ---- News from the battle ---- */
    on(e) {
      const b = this.b, x = e.x, y = e.y; switch (e.t) {
        case 'hit': {
          const Y = y + 10, z = 10, k = e.kind; if (k === 'steel') { if (R() < .5) this.burst('hit', x, Y, .55, .2, z); this.sparks(x, Y, z, 2, '#fff6d0', 130); this.bang(x, y - 26, 'steel', .02); } else if (k === 'claw') { if (e.big) { this.burst('crit', x, Y, .8, .24, z); this.puffs(x, y + 16, 5); this.bang(x, y - 34, 'bash', .1); } else if (R() < .4) this.burst('hit', x, Y, .45, .18, z); }
          else if (k === 'orb') { this.burst('magic', x, Y, .9, .3, z); this.flare(x, Y, z, 28, '#a673ff', .2); } else if (k === 'flame' || k === 'wisp') { this.burst('flame', x, Y, .9, .3, z); this.flare(x, Y, z, 28, '#35d6bd', .22); } else if (k === 'acid') this.burst('acid', x, Y, .55 + (e.r || 20) / 70, .42, z - 6); else if (k === 'brew') this.burst('brew', x, Y, .6, .36, z - 4);
          else if (k === 'note') this.add({ k: 'note', x, y: Y, z: z + 8, vz: 30, vx: rr(-14, 14), T: .7, col: '#ffd84a' }); else if (k === 'bolt') { this.burst(e.crit ? 'crit' : 'hit', x, Y, e.crit ? 1.1 : .8, .26, z); this.sparks(x, Y, z, 4, '#fff', 190); } else if (k === 'falcon' || k === 'hawk') { this.burst('crit', x, Y, 1.3, .3, z); this.quake(2.5); this.bang(x, y - 24, 'arrow', .8); for (let i = 0; i < 4; i++) this.add({ k: 'feather', x: x + rr(-14, 14), y: Y, z: rr(20, 50), vz: -16, T: rr(.8, 1.4), s: rr(5, 8), vr: rr(-2, 2), col: k === 'hawk' ? '#8a5a34' : '#7d9ac0' }); }
          else if (k === 'arrow') { if (e.crit) this.burst('crit', x, Y, .7, .22, z); else this.add({ k: 'spark', x, y: Y, z, vx: rr(-60, 60), vz: rr(20, 90), T: .16, col: '#fff6d0' }); } else if (k === 'axe') this.burst('hit', x, Y, .5, .2, z); else if (k === 'shard') { this.burst('hit', x, Y, .5, .18, z); this.puffs(x, Y, 2, '#8b8490', .7, z); } break;
        }
        case 'die': this.death(e); break;
        case 'boom': {
          const k = e.kind, r = e.r, z = e.z || 0; if (k === 'star') { this.burst('holy', x, y, r / 48, .55); this.flare(x, y, 10, r * 2.1, '#c9a5ff', .4); this.ring(x, y, r * 1.2, '#e9ddff', .5, 6); this.stars(x, y, 6, 9, '#ffe9a8', r * .6); this.quake(4); this.bang(x, y - 40, 'magic', .5); } else if (k === 'barrel' || k === 'debris') { this.burst('poof', x, y, 1.1, .4, 8); this.bits(x, y, 14, BITS.barrel, 14, 150); this.sparks(x, y, 14, 5); } else if (k === 'rocket' || k === 'slug') { this.explode(x, y, z, r * .8); this.bang(x, y - 30 - z, 'boom', .06); } else { const big = r > 60 || k === 'meteor'; this.explode(x, y, k === 'big' ? z : 0, r, big); this.quake(big ? 5 : 1.8); this.bang(x, y - 66, 'boom', k === 'meteor' ? .12 : big ? .4 : .14); } break;
        }
        case 'muzzle': {
          const t = e.tower, f = t.face; if (t.type === 'powder') { const a = t.v ? t.v.aim : .5, X = e.x, Z = e.z; this.flare(X, t.y, Z, 26, '#ffce5a', .16); this.burst('poof', X, t.y, e.kind === 'rocket' ? .34 : .62, .3, Z - 6); if (e.kind !== 'rocket') for (let i = 0; i < 5; i++) this.add({ k: 'puff', x: X, y: t.y, z: Z, vx: f * Math.sin(a) * rr(30, 90) + rr(-14, 14), vz: Math.cos(a) * rr(40, 90), T: rr(.4, .8), s: rr(5, 9), col: '#d9d2cc' }); }
          else if (t.type === 'magic') this.flare(e.x, e.y, e.z, 22, '#b78cff', .18); break;
        }
        case 'zap': this.add({ k: 'bolt', pts: e.pts, T: .22, seed: R() * 99, col: e.numb ? '#fff3b0' : '#aee4ff' }); this.flare(e.pts[0][0], e.pts[0][1], 0, 30, '#7fd0ff', .2); for (const p of e.pts.slice(1)) { this.burst('zap', p[0], p[1], .8, .24); this.flare(p[0], p[1], 0, 28, '#7fb8ff', .18); } this.bang(e.pts[1][0], e.pts[1][1] - 26, 'magic', .06); break;
        case 'strike': this.add({ k: 'bolt', pts: [[x + 8, y - 200], [x, y]], T: .26, seed: R() * 99, col: '#fff6c9', w: 1.8 }); this.burst('zap', x, y, 1.3, .3, 6); this.flare(x, y, 8, 84, '#ffe27a', .28); this.ring(x, y, 42, '#fff6c9', .35, 4); this.stain(x, y, 22, 5); this.quake(2.4); break;
        case 'splat': this.burst(e.kind, x, y, 1.5, .5); this.ring(x, y, 60, e.kind === 'ale' ? '#fff0c2' : '#ffd98a', .4, 4); break;
        case 'num': if (e.crit || e.n > 90) this.add({ k: 'text', x, y: y - 4, vz: 40, g: 34, T: .9, str: String(e.n), col: e.crit ? '#ffd84a' : '#fff', s: e.crit ? 19 : 18 }); break;
        case 'poof': this.burst('poof', x, y, e.hen ? 1.15 : .85, .42, 6); if (e.hen) for (let i = 0; i < 6; i++) this.add({ k: 'feather', x: x + rr(-14, 14), y, z: rr(20, 46), vz: rr(-20, 20), T: rr(.7, 1.3), s: rr(5, 8), vr: rr(-3, 3), col: '#fffaf0' }); break;
        case 'dust': this.burst('dust', x, y, 1.4, .5); this.quake(3); break;
        case 'back': { const u = e.unit; u.seen = this.t; if (u.tower) { const v = this.life(u.tower); v.door = .75; } else this.burst('poof', u.x, u.y, .8, .4, 8); break; }
        case 'fall': { const u = e.unit, s = this.sprite(u.hero ? 'hero' : 'troop', u.hero ? u.id0 : u.art, 'hurt', 0); this.add({ k: 'corpse', x: u.x, y: u.y, z: 1, vx: -u.face * 44, vz: 120, g: 520, T: u.hero ? 1.7 : 1.1, spr: s, face: u.face, fall: -u.face * 1.45 }); this.puffs(u.x, u.y, 3); if (u.hero) { this.word(u.x, u.y - 56, u.D.name.split(' ')[0] + ' is down!', '#ff9c8a', 18, 1.7); this.quake(3); } break; }
        case 'heroback': { const u = e.unit; u.seen = this.t; this.burst('gold', u.x, u.y, 1.3, .5, 20); this.ring(u.x, u.y, 44, '#ffe9a8', .7, 6); this.flare(u.x, u.y, 24, 80, '#ffe27a', .6); this.stars(u.x, u.y, 0, 8); break; }
        case 'rewind': this.word(e.unit.x, e.unit.y - 60, 'Wound up!', '#ffd84a', 19, 1.3); this.ring(e.unit.x, e.unit.y, 50, '#ffd84a', .7, 6); this.stars(e.unit.x, e.unit.y, 0, 8); break;
        case 'level': this.word(e.unit.x, e.unit.y - 62, 'Level ' + e.unit.lv + '!', '#ffd84a', 20, 1.5); this.ring(e.unit.x, e.unit.y, 44, '#ffe27a', .6, 5); this.stars(e.unit.x, e.unit.y, 0, 10); this.flare(e.unit.x, e.unit.y, 24, 60, '#ffe27a', .5); break;
        case 'cast': this.ring(e.unit.x, e.unit.y, 34, '#ffe27a', .4, 4); break;
        case 'stomp': this.burst('dust', x, y, e.small ? 1 : 1.9, .5); this.ring(x, y, e.r, '#f7dca6', .45, e.small ? 4 : 8); this.quake(e.small ? 2 : 7); this.stain(x, y, e.r * .5, 5, 'crack'); this.bits(x, y, 4, ['#a08560', '#7a6248', '#c9b088'], e.small ? 5 : 14, e.small ? 80 : 170); if (!e.small) this.bang(x, y - 70, 'bash', .8); break;
        case 'nova': this.explode(x, y, 0, e.r, true); this.ring(x, y, e.r, '#ff9a3c', .6, 12); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; this.add({ k: 'flame', x: x + Math.cos(a) * 20, y: y + Math.sin(a) * 14, z: 4, vx: Math.cos(a) * 170, vy: Math.sin(a) * 120, T: .6, s: rr(8, 14) }); } this.quake(8); break;
        case 'screech': this.waves(x, y - 30, 120, '#d8b8ff'); for (let i = 0; i < 5; i++) this.add({ k: 'batty', x, y, z: rr(30, 70), vx: rr(-170, 170), vy: rr(-50, 50), vz: rr(20, 90), T: rr(.8, 1.3), s: rr(.5, .8) }); this.quake(2); break;
        case 'horn': this.waves(x, y - 30, 110, '#ffd2a0'); break; case 'drum': this.waves(x, y, e.r, '#ff9a5a', 8); this.quake(3); break;
        case 'roar': this.waves(x, y, e.r, '#ffd9a0', 8); this.word(x, y - 70, 'ROOOAR!', '#ffb52e', 26, 1.1); this.quake(5); break;
        case 'shriek': this.waves(x, y - 20, e.r, '#ffffff', 7); this.word(x + 10, y - 66, 'SKREEE!', '#fff', 26, 1); break;
        case 'tune': this.waves(x, y, e.r, '#ffe9a8'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; this.add({ k: 'note', x, y, z: 30, vx: Math.cos(a) * 130, vy: Math.sin(a) * 86, vz: 20, T: 1.1, col: ['#ffd84a', '#ff8f7a', '#8fe0c8'][i % 3] }); } break;
        case 'freeze': this.waves(x, y, e.r, '#c9efff'); this.burst('frost', x, y, e.r / 62, .8); this.bits(x, y, 20, BITS.giant, 16, 190); this.flare(x, y, 20, 130, '#9adfff', .5); this.bang(x, y - 90, 'ice', .7); break;
        case 'hush': { const t = e.tower; if (e.by === 'ice') { this.burst('frost', t.x, t.y + 4, .62, .6); this.bits(t.x, t.y, 40, BITS.giant, 9, 90); } else for (let i = 0; i < 4; i++) this.add({ k: 'batty', x: t.x, y: t.y, z: rr(30, 80), vx: rr(-60, 60), vz: rr(-10, 30), T: .6, s: .6 }); break; }
        case 'heal': this.add({ k: 'mote', x: e.from[0], y: e.from[1], x2: x, y2: y, T: .4, col: '#9cff6a' }); this.word(x, y, '+', '#9cff6a', 20, .8); break;
        case 'mend': for (let i = 0; i < 4; i++) this.add({ k: 'text', x: x + rr(-12, 12), y: y - rr(4, 30), vz: 34, T: rr(.5, .9), str: '+', col: '#b6ff7a', s: 19 }); break;
        case 'aura': { const u = e.unit, col = e.kind === 'forge' ? '#ffa23c' : '#ffe27a'; this.waves(u.x, u.y, e.r, col, 8); this.flare(u.x, u.y, 24, 110, col, .5); this.burst('gold', u.x, u.y, 1.2, .4, 30); break; }
        case 'cone': for (let i = 0; i < 16; i++) { const a = rr(-.5, .5); this.add({ k: 'spark', x: x + e.face * 20, y, z: 24, vx: e.face * Math.cos(a) * rr(220, 440), vz: Math.sin(a) * 240, T: rr(.18, .3), col: '#ffd27a' }); } this.burst('fire', x + e.face * 34, y, .5, .3, 24); this.puffs(x + e.face * 34, y, 4, '#cfc6c0', 1, 20); break;
        case 'sweep': this.add({ k: 'slash', x, y, z: 18, s: e.r * .85, face: e.face, T: .24 }); break;
        case 'spin': this.add({ k: 'slash', x: e.unit.x, y: e.unit.y, z: 14, s: 48, face: 1, T: .4, full: 1 }); this.burst('dust', e.unit.x, e.unit.y, .8, .4); break;
        case 'chop': this.burst('crit', x, y, 1.1, .28); this.word(x, y - 14, 'EXECUTED', '#ff7a5a', 15, .9); break;
        case 'bash': this.burst('crit', x, y, e.big ? 1.4 : .9, .28, 22); this.bang(x, y - 44, 'bash', e.big ? .9 : .5); if (e.big) this.quake(4); break;
        case 'dig': this.burst('earth', x, y, 1, .45); this.bits(x, y, 4, ['#8a5a34', '#6b4426', '#b98350'], 8, 80); break;
        case 'rumble': this.quake(3); this.burst('dust', x, y, 1.2, .45); break;
        case 'steam': for (let i = 0; i < 14; i++) this.add({ k: 'puff', x: x + rr(-24, 24), y, z: rr(40, 90), vz: rr(40, 90), vx: rr(-30, 30), T: rr(.7, 1.3), s: rr(9, 16), col: '#ffffff' }); this.word(x, y - 116, 'Overheated!', '#ffb52e', 18, 1.6); break;
        case 'build': this.burst('dust', e.tower.x, e.tower.y, 1.2, .5); break;
        case 'upgrade': { const t = e.tower; if (e.how === 'skill') { this.burst('gold', t.x, t.y, 1.4, .5, 44); this.stars(t.x, t.y, 20, 8, '#ffe27a', 26); } else { this.burst('dust', t.x, t.y, 1.35, .5); this.ring(t.x, t.y, 56, '#ffe27a', .5, 6); this.stars(t.x, t.y, 10, 12, '#ffe27a', 28); this.flare(t.x, t.y, 40, 80, '#ffe27a', .4); } break; }
        case 'sell': this.burst('dust', x, y, 1.4, .5); this.bits(x, y, 20, ['#a86f38', '#aab0b4', '#7a4b23'], 12, 110); this.add({ k: 'coin', x, y, z: 40, vz: 46, g: 50, T: 1.2, str: '+' + e.n }); break;
        case 'flag': case 'order': this.ring(x, y, 22, '#ffe27a', .45, 4); this.mark = { x, y, t: 0, k: e.t }; break;
        case 'call': if (!e.fire) for (const u of b.units) if (u.kind === 'militia' && u.life > 19.9) u.seen = this.t; break;
        case 'leak': { const f = e.foe, g = b.map.goal; this.jolt = 1; this.quake(4); this.add({ k: 'enter', x: f.x, y: f.y, z: f.fly && !(f.hen > 0) ? SKY : 0, T: .45, spr: this.foeSprite(f), face: f.face, sc: f.scale, gx: g[0], gy: g[1] }); this.word(g[0] + rr(-26, 26), g[1] - 120, '\u2212' + e.n, '#ff6a52', 30, 1.4); for (let i = 0; i < Math.min(6, e.n + 1); i++) this.add({ k: 'heart', x: g[0] + rr(-22, 22), y: g[1], z: 60, vx: rr(-90, 90), vz: rr(130, 230), g: 420, T: 1.1, vr: rr(-4, 4) }); break; }
        case 'phase': this.phase = 3; this.quake(8); this.bits(x ?? e.foe.x, y ?? e.foe.y, 50, BITS.king, 34, 200); this.burst('poof', e.foe.x, e.foe.y, 1.9, .6, 20); break;
      }
    },
    death(e) {
      const f = e.foe, fly = f.fly && !(f.hen > 0), z = fly ? SKY : 0, mid = f.h * .5 * f.scale + z, by = BY[e.kind] || (e.kind ? 'steel' : 'acid'), cols = BITS[f.type] || BITS.goblin;
      if (e.kind !== 'burst') {
        const flung = by === 'boom', hen = f.hen > 0, s = hen ? this.art('bits', 'hen', 0) : this.sprite('foe', f.type, 'hurt', 0);
        this.add({ k: 'corpse', x: f.x, y: f.y, z: z + 1, vx: -f.face * (flung ? rr(50, 120) : rr(24, 60)), vy: flung ? rr(-30, 30) : 0, vz: f.big ? 70 : flung ? rr(190, 280) : fly ? 60 : rr(110, 170), g: 560, T: f.big ? 1.6 : 1.05, spr: s, face: f.face, sc: f.scale, fall: -f.face * (f.big ? 1.3 : 1.5), wild: flung && !f.big ? -f.face * rr(5, 9) : 0 });
        if (!f.big) this.bang(f.x, f.y - mid - 24, by, by === 'boom' ? .16 : .07);
      }
      if (f.big) { this.bits(f.x, f.y, mid, cols, 26, 180); this.burst('dust', f.x, f.y, 2, .6); this.quake(f.boss ? 8 : 4); this.ring(f.x, f.y, 90, '#fff3d8', .6, 7); if (f.boss) { this.stars(f.x, f.y, 20, 16, '#ffe27a', 40); this.flare(f.x, f.y, mid, 130, '#ffe27a', .6); } } else { this.bits(f.x, f.y, mid, cols, 6, 90); if (!fly) this.puffs(f.x, f.y, 3); }
      if (e.gold) this.add({ k: 'coin', x: f.x, y: f.y, z: f.h * f.scale + z + 4, vz: 48, g: 50, T: 1, str: '+' + e.gold });
    },

    /* ---- Shots ---- */
    shot(s, dt) {
      if (s.delay > 0) return; const c = this.c, k = s.kind, p = clamp(s.t / s.T, 0, 1), sw = k === 'wisp' ? Math.sin(p * Math.PI) * 34 * (s.side || 1) : 0, x = s.x, y = s.y - s.z + sw, vx = s.tx - s.sx, vy = (s.ty - s.sy) - (s.tz - s.sz) - s.arc * 4 * (1 - 2 * p), a = Math.atan2(vy, vx), D = LS.shotArt[k], n = D ? D.frames || 1 : 1;
      if (s.arc > 20 || k === 'big') { c.fillStyle = 'rgba(30,24,4,.26)'; c.beginPath(); c.ellipse(s.x, s.y + 1, 7, 3, 0, 0, TAU); c.fill(); } if (k === 'meteor' || k === 'star') { c.fillStyle = `rgba(${k === 'star' ? '120,70,220' : '200,40,10'},${.12 + p * .3})`; c.beginPath(); c.ellipse(s.tx, s.ty, 44 * p + 6, (44 * p + 6) / TILT, 0, 0, TAU); c.fill(); }
      const trail = (col, sz, rate, T = .4) => { if (R() < dt * rate) this.add({ k: 'puff', x: x + rr(-2, 2), y: s.y + sw, z: s.z + rr(-2, 2), vz: 8, vx: rr(-8, 8), T, s: sz, col }); };
      if (k === 'falcon') { const q = LS.bits.falcon; this.put(this.art('bits', 'falcon', Math.floor(this.t * 20) % q.frames), x, y, { r: a * (vx < 0 ? 1 : 1), sx: 1.2 }); trail('#ffffff', 3, 40); return; }
      if (!D) return; const spin = { bomb: 6, pot: 0, keg: 5, flask: 10, brew: 9, jug: 6, axe: 16, egg: 0 }[k], spr = this.art('shotArt', k, Math.floor((this.t * 14 + (s.wob || 0)) * 1) % n), dir = vx < 0 ? -1 : 1, r = spin === undefined ? a : k === 'pot' || k === 'egg' ? Math.sin(s.t * 9) * .2 : (s.t * spin + (s.wob || 0) * .2) * dir;
      if (k === 'orb') this.shine(x, y, 22, '#8a5bff', .8); else if (k === 'flame' || k === 'wisp') this.shine(x, y, 24, '#35d6bd', .8); else if (k === 'star') this.shine(x, y, 50, '#c9a5ff', 1); else if (k === 'meteor') this.shine(x, y, 54, '#ff8a2c', .9); else if (k === 'rocket') this.shine(x - Math.cos(a) * 12, y - Math.sin(a) * 12, 14, '#ffb24a', .8); else if (k === 'big') this.shine(x - Math.cos(a) * 26, y - Math.sin(a) * 26, 30, '#ffb24a', .9);
      const back = k === 'hawk' && vx < 0; this.put(spr, x, y, { r: back ? a - Math.PI : r, flip: back, sx: k === 'hawk' ? 1.25 : 1 });
      if (k === 'bomb' || k === 'keg' || k === 'egg') { trail('#d9d2cc', 3.4, 34); if (R() < dt * 40) this.sparks(x, s.y, s.z + 9, 1, '#ffd27a', 70); } else if (k === 'pot') { trail('#8b8490', 5, 30); if (R() < dt * 40) this.add({ k: 'flame', x, y: s.y, z: s.z + 8, vz: 20, T: .3, s: 6 }); } else if (k === 'rocket') trail('#efe8e2', 4, 60, .5); else if (k === 'big') trail('#efe8e2', 8, 80, .6); else if (k === 'meteor') { trail('#6b6470', 8, 60, .55); if (R() < dt * 60) this.add({ k: 'flame', x, y: s.y, z: s.z, vx: -30, vz: 30, T: .35, s: rr(6, 11) }); } else if (k === 'orb') { if (R() < dt * 45) this.add({ k: 'star', x, y: s.y, z: s.z, vz: 10, vx: rr(-16, 16), T: .4, s: rr(2, 4), vr: 6, col: '#dcc6ff' }); } else if (k === 'star') { if (R() < dt * 70) this.add({ k: 'star', x, y: s.y, z: s.z, vx: rr(-20, 20), vz: 30, T: .6, s: rr(3, 6), vr: 5, col: '#ffe9a8' }); } else if (k === 'flask' || k === 'glob') trail('#a6ec5a', 2.6, 24); else if (k === 'jug') trail('#ffc85a', 2.8, 24); else if (k === 'hawk') trail('#ffffff', 3, 40);
    },

    /* ---- Puddles and fires on the road ---- */
    puddle(z) {
      const c = this.c, k = Math.min(1, z.t * 5, (z.T - z.t) * 1.6); if (k <= 0) return; if (z.kind === 'cloud' || z.kind === 'rain' || z.kind === 'meteors') { if (z.kind !== 'cloud') { const a = Math.min(1, z.t * 5, (z.T - z.t) * 2); this.range(z.x, z.y, z.r, z.kind === 'rain' ? '#fff3b0' : '#ff7a3a', a); } return; }
      const r = z.r * ease.out(k), rnd = rng(Math.round(z.x * 7 + z.y)), wob = Math.sin(this.t * 2.2 + z.x); c.save(); c.translate(z.x, z.y); c.scale(1, 1 / TILT);
      const blob = (q, col) => { c.fillStyle = col; c.beginPath(); const n = 26; for (let i = 0; i <= n; i++) { const a = i / n * TAU, d = q * (.88 + Math.sin(a * 3 + z.x) * .07 + Math.sin(a * 5 + z.y + wob * .3) * .05); i ? c.lineTo(Math.cos(a) * d, Math.sin(a) * d) : c.moveTo(Math.cos(a) * d, Math.sin(a) * d); } c.closePath(); c.fill(); };
      if (z.kind === 'slime' || z.kind === 'ale') {
        const [e, m, l] = z.kind === 'slime' ? ['#a8661a', '#ffb32e', '#ffd67a'] : ['#a8792a', '#f0c25a', '#fff0c2']; c.globalAlpha = .92 * k; blob(r + 3, INK); blob(r, e); blob(r * .93, m); c.globalAlpha = .8 * k;
        for (let i = 0; i < 7; i++) { const a = rnd() * TAU, q = rnd() * r * .68, ph = (this.t * (.5 + rnd() * .5) + rnd() * 3) % 1, b = 4 + rnd() * 5; c.fillStyle = l; c.beginPath(); c.ellipse(Math.cos(a) * q, Math.sin(a) * q, b * ph + 1.4, (b * ph + 1.4) * .8, 0, 0, TAU); c.fill(); if (ph > .8) { c.strokeStyle = l; c.lineWidth = 1.4; c.beginPath(); c.ellipse(Math.cos(a) * q, Math.sin(a) * q, b * 1.3, b, 0, 0, TAU); c.stroke(); } } c.restore(); if (z.heal && R() < .06) this.add({ k: 'text', x: z.x + rr(-.6, .6) * r, y: z.y + rr(-.4, .4) * r, vz: 26, T: .8, str: '+', col: '#b6ff7a', s: 16 }); return;
      }
      c.globalAlpha = .55 * k; blob(r, z.slow ? '#1c1418' : '#4a2a18'); c.globalAlpha = .5 * k; blob(r * .8, z.slow ? '#33242c' : '#7a3a14'); c.restore(); const n = Math.round(r / 5); for (let i = 0; i < n; i++) { const a = rnd() * TAU, q = Math.sqrt(rnd()) * r * .86; this.flame(z.x + Math.cos(a) * q, z.y + Math.sin(a) * q / TILT, (8 + rnd() * 8) * k * (.8 + Math.sin(this.t * 13 + i * 2) * .25)); } this.shine(z.x, z.y, r * 1.3, '#ff8a2c', .28 * k);
    },
    flame(x, y, s, a = 1) { const c = this.c; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s / 10, s / 10); c.fillStyle = '#e8451a'; c.fill(FL[0]); c.fillStyle = '#ffa42a'; c.fill(FL[1]); c.fillStyle = '#fff2a8'; c.fill(FL[2]); c.restore(); },
    stormCloud(z) { const c = this.c, k = Math.min(1, z.t * 3, (z.T - z.t) * 3), y = z.y - 190 - (1 - ease.out(k)) * 60, s = this.art('shotArt', 'cloud', 0); c.save(); c.globalAlpha = k; c.fillStyle = 'rgba(20,16,50,.22)'; c.beginPath(); c.ellipse(z.x, z.y, z.r, z.r / TILT, 0, 0, TAU); c.fill(); this.put(s, z.x, y + Math.sin(this.t * 3) * 4, { sx: 1.7, flash: R() < .1 ? .35 : 0 }); c.restore(); if (R() < .8) this.add({ k: 'rainy', x: z.x + rr(-74, 74), y: z.y + rr(-40, 40), z: 180, vz: -560, T: .32, col: '#cfe6ff' }); },

    /* ---- Everything small that moves ---- */
    particles(dt) {
      const c = this.c, out = []; for (const q of this.fx) {
        q.t += dt; if (q.t >= q.T) continue; out.push(q); if (q.t < 0) continue; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.g) { q.vz -= q.g * dt; if (q.z < 0 && q.k !== 'text' && q.k !== 'coin') { q.z = 0; q.vz *= -.36; q.vx *= .5; q.vy *= .5; q.vr *= .4; } } q.r += q.vr * dt; const p = q.t / q.T, a = q.a * (1 - ease.in(p)), x = q.x, y = q.y - q.z;
        switch (q.k) {
          case 'burst': { const D = LS.burstArt[q.id]; this.put(this.art('burstArt', q.id, Math.min(D.frames - 1, Math.floor(p * D.frames))), x, y, { sx: q.s, r: q.r }); break; }
          case 'bit': c.save(); c.globalAlpha = Math.min(1, (1 - p) * 4); c.translate(x, y); c.rotate(q.r); c.fillStyle = INK; c.fillRect(-q.s - 1.1, -q.s * .6 - 1.1, q.s * 2 + 2.2, q.s * 1.2 + 2.2); c.fillStyle = q.col; c.fillRect(-q.s, -q.s * .6, q.s * 2, q.s * 1.2); c.restore(); break;
          case 'puff': c.globalAlpha = a * .8; c.fillStyle = q.col; c.beginPath(); c.arc(x, y, q.s * (.5 + ease.out(p) * .9), 0, TAU); c.fill(); c.globalAlpha = 1; break;
          case 'smoke': { const w = Math.sin(q.t * 1.6 + q.seed) * 5 * p; c.globalAlpha = Math.min(1, p * 5) * (1 - p) * .75; c.fillStyle = q.col; c.beginPath(); c.arc(x + w, y, q.s * (.5 + p * 1.2), 0, TAU); c.fill(); c.globalAlpha = 1; break; }
          case 'spark': c.globalAlpha = 1 - p; c.strokeStyle = q.col; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x - q.vx * .035, y + q.vz * .035); c.stroke(); c.globalAlpha = 1; break;
          case 'ring': { const r = q.s * ease.out(p); c.globalAlpha = 1 - p; c.strokeStyle = q.col; c.lineWidth = q.w * (1 - p) + .6; c.beginPath(); c.ellipse(q.x, q.y, r, r / TILT, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; break; }
          case 'glow': this.shine(x, y, q.s * (.7 + p * .5), q.col, 1 - p); break;
          case 'text': this.letters(q.str, x, y, q.s, q.col, Math.min(1, (1 - p) * 3), p < .16 ? ease.back(p / .16) : 1); break;
          case 'bang': this.letters(q.str, x, y, q.s, q.col, Math.min(1, (1 - p) * 4), (p < .14 ? lerp(.3, 1.2, p / .14) : p < .24 ? lerp(1.2, 1, (p - .14) / .1) : 1), q.r, 5.4); break;
          case 'coin': { c.save(); c.globalAlpha = Math.min(1, (1 - p) * 3); const m = this.icon('coin', .24); this.put(m, x - 11, y - 5, { sx: Math.max(.16, Math.abs(Math.cos(q.t * 7))), sy: 1 }); c.restore(); this.letters(q.str, x + 1, y, 16, '#ffd84a', Math.min(1, (1 - p) * 3), 1, 0, 4, 'left'); break; }
          case 'heart': this.put(this.icon('heart', .3), x, y, { r: q.r, a: Math.min(1, (1 - p) * 3) }); break;
          case 'star': c.globalAlpha = 1 - p; this.tinyStar(x, y, q.s, q.col, q.r); c.globalAlpha = 1; break;
          case 'note': this.put(this.art('shotArt', 'note', 0), x, y, { r: Math.sin(q.t * 8) * .3, a: Math.min(1, (1 - p) * 3), sx: .85 }); break;
          case 'flame': this.flame(x, y, q.s * (1 - p * .7), 1 - p * .6); break;
          case 'tealfire': this.shine(x, y, q.s * 1.8, '#35d6bd', 1 - p); break;
          case 'feather': c.save(); c.globalAlpha = Math.min(1, (1 - p) * 2); c.translate(x + Math.sin(q.t * 5) * 6, y); c.rotate(q.r + Math.sin(q.t * 5) * .6); c.fillStyle = INK; c.beginPath(); c.ellipse(0, 0, q.s + 1.2, q.s * .34 + 1.2, 0, 0, TAU); c.fill(); c.fillStyle = q.col; c.beginPath(); c.ellipse(0, 0, q.s, q.s * .34, 0, 0, TAU); c.fill(); c.restore(); break;
          case 'rainy': c.globalAlpha = .7; c.strokeStyle = q.col; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 2, y - 14); c.stroke(); c.globalAlpha = 1; break;
          case 'mote': { const X = lerp(q.x, q.x2, p), Y = lerp(q.y, q.y2, p) - Math.sin(p * Math.PI) * 26; this.shine(X, Y, 14, q.col, .9); this.tinyStar(X, Y, 5, '#f4ffe2', p * 6); break; }
          case 'slash': { c.save(); c.translate(x, y); c.scale(q.face, .6); const e0 = q.full ? q.t * 14 : -1.5, L = (q.full ? 4.6 : 2.6) * ease.out(Math.min(1, p * 1.6)); c.lineCap = 'round'; for (const [w, col, al] of [[10, INK, .5], [6, '#fffdf0', 1]]) { c.globalAlpha = (1 - p) * al; c.strokeStyle = col; c.lineWidth = w * (1 - p) + 1; c.beginPath(); c.arc(0, 0, q.s, e0, e0 + L); c.stroke(); } c.restore(); break; }
          case 'batty': this.put(this.sprite('foe', 'bat', 'walk', Math.floor(q.t * 22) % 12), x, y, { flip: q.vx < 0, sx: q.s, a: Math.min(1, (1 - p) * 3) }); break;
          case 'enter': { const m = ease.inOut(p); this.put(q.spr, lerp(q.x, q.gx, m), lerp(q.y - q.z, q.gy - 6, m), { flip: q.face < 0, sx: (q.sc || 1) * lerp(1, .72, p), a: 1 - ease.in(p) }); break; }
          case 'bolt': { const rnd = rng((q.seed + Math.floor(q.t * 30)) * 99); c.save(); c.globalAlpha = 1 - p * p; c.lineJoin = 'round'; for (const [w, col] of [[10, 'rgba(60,110,230,.55)'], [5, q.col], [2, '#fff']]) { c.strokeStyle = col; c.lineWidth = w * (q.w || 1); c.beginPath(); const r0 = rng(q.seed * 7 + Math.floor(q.t * 30)); q.pts.forEach((pt, i) => { if (!i) return c.moveTo(pt[0], pt[1]); const o = q.pts[i - 1], n = Math.max(3, Math.round(Math.hypot(pt[0] - o[0], pt[1] - o[1]) / 18)); for (let j = 1; j <= n; j++) { const u = j / n, m = j < n ? 9 : 0; c.lineTo(lerp(o[0], pt[0], u) + (r0() - .5) * m * 2, lerp(o[1], pt[1], u) + (r0() - .5) * m); } }); c.stroke(); } c.restore(); void rnd; break; }
        }
      } this.fx = out;
    },
    /* Chunky numbers and words with a dark edge */
    letters(str, x, y, s, col, a = 1, k = 1, r = 0, edge = 4.4, align = 'center') { const c = this.c; c.save(); c.globalAlpha = a; c.translate(x, y); if (r) c.rotate(r); if (k !== 1) c.scale(k, k); c.font = `700 ${s}px ${FONT}`; c.textAlign = align; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = edge; c.strokeText(str, 0, 0); c.fillStyle = col; c.fillText(str, 0, 0); c.restore(); },
    tinyStar(x, y, r, col, rot = 0) { const c = this.c; c.save(); c.translate(x, y); c.rotate(rot); c.scale(r / 10, r / 10); c.lineWidth = 5; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(ST); c.fillStyle = col; c.fill(ST); c.restore(); },
    corpse(q) {
      const p = q.t / q.T, z = Math.max(0, q.z), down = q.z <= 0 || q.down; if (down && !q.down) { q.down = true; q.dt = q.t; } const air = clamp(q.t / .32, 0, 1), r = q.wild ? (down ? q.fall : q.t * q.wild) : q.fall * ease.out(air), land = q.down ? clamp((q.t - q.dt) / .16, 0, 1) : 1, sq = q.down ? 1 + Math.sin(land * Math.PI) * .16 : 1;
      this.put(q.spr, q.x, q.y - z + (q.down ? 1 : 0), { flip: q.face < 0, r, a: 1 - ease.in(clamp((p - .6) / .4, 0, 1)), sx: (q.sc || 1) * sq, sy: (q.sc || 1) / sq });
    }
  };
  const FL = ['M0 -20 C7 -10 10 -4 8 2 C6 8 -6 8 -8 2 C-10 -4 -3 -9 0 -20 Z', 'M0 -13 C4 -7 7 -2 5 2 C3 6 -3 6 -5 2 C-7 -2 -1 -6 0 -13 Z', 'M0 -6 C2 -3 4 0 2 3 C1 5 -1 5 -2 3 C-4 0 -1 -3 0 -6 Z'].map(P), ST = P('M0 -10 L3 -3.2 L10 -3 L4.6 1.4 L6.4 8.4 L0 4.4 L-6.4 8.4 L-4.6 1.4 L-10 -3 L-3 -3.2 Z');
  LS.effects = F; LS.FONT = FONT;
})();
