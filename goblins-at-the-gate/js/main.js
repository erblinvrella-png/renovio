/* The running game: which page is open, the frame loop, and who hears about what. */
(function () {
  'use strict';
  const { clamp } = LS.util, ui = LS.ui, h = ui.h, S = LS.save, audio = LS.audio, P = LS.pages, $ = id => document.getElementById(id);
  const wait = ms => new Promise(r => setTimeout(r, ms)), frame = () => new Promise(r => { let done = false; const go = () => { if (!done) { done = true; r(); } }; requestAnimationFrame(go); setTimeout(go, 120); });
  /* What a piece of news sounds like. The rest is decided in hear(). */
  const SOUND = { zap: 'zap', strike: 'thunder', leak: 'leak', build: 'build', upgrade: 'up', sell: 'sell', wave: 'wave', level: 'level', rewind: 'back', roar: 'roar', tune: 'tune', clock: 'clock', horn: 'horn', freeze: 'ice', steam: 'steam', stomp: 'stomp', dig: 'dig', bash: 'thump', nova: 'boom', cone: 'slug', sweep: 'swish', spin: 'swish', own: 'own', pounce: 'thump', blaze: 'blaze', crack: 'rumble', sprout: 'grow', roots: 'grow', slash: 'slash', cut: 'slash', drum: 'drum', screech: 'screech', shriek: 'shriek', rumble: 'rumble', chop: 'chop', heal: 'heal', mend: 'heal', flag: 'flag', break: 'crack', snap: 'snap', pile: 'bones', feast: 'munch', grave: 'dark', spores: 'spores', stone: 'stone', unstone: 'crack', tide: 'tide', gust: 'gust', soar: 'roar', steal: 'sell', tear: 'tear', edict: 'edict',
    pulse: 'chill', shatter: 'crack', stuck: 'thump', quake: 'stomp', toll: 'bell', breath: 'breath', firering: 'blaze', snare: 'grow', raise: 'bones', wisp: 'wisp', pyre: 'blaze', grab: 'swoosh', firefall: 'fireball', reborn: 'phoenix', beat: 'beat', warhorn: 'horn', down: 'thump', up: 'swish', last: 'snarl', secondwind: 'back', echo: 'note', winter: 'winter', storm: 'gust', daybreak: 'dawn', hope: 'level', wall: 'stone', crumble: 'rumble', kingshorn: 'muster', wind: 'gust' };
  const SHOT = { big: 'rocket', keg: 'lob', ice: 'chill', harpoon: 'spear', root: 'grow' }, HIT = { ice: 'ice', lance: 'ice', spear: 'thump', harpoon: 'chop', ghost: 'ghost', steel: 'steel', axe: 'steel', bone: 'claw', knife: 'steel', shield: 'clang', claw: 'claw', rat: 'claw', acid: 'fizz', frost: 'ice' }, BLAST = { ghost: 'pop', ember: 'pop', rocket: 'pop', egg: 'pop', shard: 'pop', slug: 'pop', barrel: 'crack', debris: 'crack' };
  /* How deep a voice an enemy has */
  const VOICE = { goblin: 1.35, nipper: 1.8, bat: 2, imp: 2.2, wolf: 1.2, barrel: 1, kobold: 1.5, orc: .75, ironorc: .65, thrower: .8, shaman: 1.1, cultist: .95, wraith: 1.6, berserk: .7, boar: .8, magma: .6, wyvern: 1.4, balloon: 1.2, doorgob: 1.3, kite: 1.6, mimic: .8, ghoul: .9, necro: .7, spider: 1.5, spiderling: 2.2, sporeling: 1.7, moth: 2, gargoyle: .6, drake: .8 }, NIGHT = ['moor', 'swamp', 'snow', 'ashen', 'cavern', 'glowcap', 'sunken', 'bones', 'deep'];
  /* Some do not cry out at the end. They clatter or splash. */
  const ENDS = { skeleton: 'bones', bonearcher: 'bones', slime: 'splat', slimelet: 'fizz', gargoyle: 'stone' }, HUSH = { ice: 'ice', web: 'web', fire: 'pop', wind: 'swoosh', quake: 'rumble' };

  class App {
    constructor() { this.stage = $('stage'); this.canvas = $('board'); ui.root = $('ui'); this.gate = $('gate'); this.view = new LS.View(this.canvas); this.name = null; this.node = null; this.speed = clamp(S.d.speed, 1, 3); this.quality = 1; this.paces = {}; this.at = S.next(); this.full = false; this.titleScene = new LS.scenes.Title(this.view); this.kingdom = new LS.scenes.Kingdom(this.view); this.below = new LS.scenes.Below(this.view); this.last = performance.now(); }

    async start() {
      const skin = ui.skins(), css = document.documentElement.style; for (const k in skin) css.setProperty('--' + k, skin[k]);
      this.resize(); addEventListener('resize', () => this.resize()); addEventListener('keydown', e => this.key(e)); addEventListener('pagehide', () => this.settle()); document.addEventListener('fullscreenchange', () => { this.full = !!document.fullscreenElement; });
      // the Tab key must not pull the page after something that is still outside, and whatever is fading away no longer listens
      addEventListener('scroll', () => { for (const e of [document.documentElement, document.body, this.stage, ui.root]) if (e.scrollTop || e.scrollLeft) e.scrollTop = e.scrollLeft = 0; }, true);
      ui.root.addEventListener('click', e => { if (e.target.closest('.out')) { e.stopPropagation(); e.preventDefault(); } }, true);
      ui.pull(() => this.rot, e => this.pos(e));
      document.addEventListener('visibilitychange', () => { if (document.hidden) { if (this.name === 'battle' && !this.paused && this.battle.state === 'play' && !this.busy) this.pause(true); audio.pause(true); } else { audio.pause(false); this.last = performance.now(); } });
      // the name of the game is painted with this lettering, so it has to be here first
      if (document.fonts && document.fonts.load) await Promise.race([Promise.all(['700 20px Piedra', '500 16px "Alegreya Sans"', '800 16px "Alegreya Sans"'].map(f => document.fonts.load(f))), wait(2500)]).catch(() => {});
      await LS.pic.ready; // the painted pictures are unpacked before anything is drawn; those of most towers follow when the title is up
      this.view.rush = true; this.enter('title'); requestAnimationFrame(t => this.frame(t)); await frame(); await frame(); await this.painted(2500); await this.drawn(900); this.view.rush = false; this.gate.classList.remove('shut'); setTimeout(() => $('turn').classList.remove('show'), 3400); this.fetch();
    }

    /* A phone held upright gets the whole stage turned on its side */
    resize() {
      const W = innerWidth, H = innerHeight, rot = this.rot = ui.touch && H > W * 1.05, w = rot ? H : W, hh = rot ? W : H; this.stage.classList.toggle('rot', rot); this.stage.style.width = w + 'px'; this.stage.style.height = hh + 'px'; if (rot && !this.turned) { this.turned = true; $('turn').classList.add('show'); }
      // words and buttons keep a size that thumbs can hit and eyes can read, unless the screen is so small that they would not fit
      const rem = ui.rem = Math.min(16 * clamp(Math.min(w / 1280, hh / 720), .8, 2), w / 50, hh / 24), wide = w / rem, high = hh / rem; document.documentElement.style.fontSize = rem + 'px';
      // four steps of a smaller layout. narrow: little room to the sides, or below; tight: even less to the sides; snug and flat: hardly any height
      for (const [k, on] of [['narrow', wide < 74 || high < 43], ['tight', wide < 60], ['snug', high < 33], ['flat', high < 28]]) this.stage.classList.toggle(k, on);
      this.view.resize(w, hh, Math.min(window.devicePixelRatio || 1, 2) * this.quality); this.still = false; if (this.node && this.node.seat) this.node.seat(); clearTimeout(this.later); this.later = setTimeout(() => { if (this.name === 'battle') { this.view.paint(true); this.still = false; } }, 400);
    }
    pos(e) { return this.rot ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY]; }

    /* ---- Pages. The gate falls shut, the page changes behind it, the gate opens. ---- */
    async go(name, arg, then) {
      if (this.busy) return; if (arg === 'deep' && !S.d.deep.run) { name = 'map'; arg = then = null; } this.busy = true; const battle = name === 'battle'; let stuck = false;
      try {
        const F = battle && arg === 'deep' && LS.dungeon.floor(S.d.deep.run), T = name === 'tale' && LS.story.tale(arg.id); $('act').replaceChildren(...T ? [h('small', T.after === null ? 'Once upon a time' : 'Meanwhile'), h('b', T.title)] : battle ? [h('small', F ? 'Floor ' + F.n : arg === LS.levels.length - 1 ? 'The last battle' : 'Level ' + (arg + 1)), h('b', F ? F.name : LS.maps[arg].name)] : []);
        audio.sfx('gate'); this.gate.classList.add('shut'); await wait(this.view.calm ? 200 : 560); ui.closeAll(); stuck = battle && !LS.pic.full && !await this.fetch(); if (stuck) { name = 'map'; arg = then = null; }
        try { this.enter(name, arg); if (then) then(); } catch (e) { console.error(e); ui.closeAll(); this.enter('title'); } // better the title page than a gate that never opens again
        this.view.rush = true; await frame(); await frame(); if (battle) await wait(this.view.calm ? 300 : 700); await this.painted(3000); await this.drawn(700); } finally { this.view.rush = false; audio.sfx('gate'); this.gate.classList.remove('shut'); this.last = performance.now(); this.busy = false; } if (stuck) P.offline();
    }
    /* The pictures of the towers. A bad connection gets a few more tries; without them no battle begins. */
    async fetch(tries = 5) { while (!await LS.pic.more()) { if (--tries <= 0) return false; await wait(1400); } return true; }
    /* Until the paint of everybody on the page has come, or the time is up */
    painted(ms) { return LS.coat.busy ? Promise.race([LS.coat.idle(), wait(ms)]) : null; }
    /* Until everybody on the page has a picture for every step, or the time is up */
    async drawn(ms) { const end = performance.now() + ms; while (this.view.warm.length > this.view.later && performance.now() < end) await frame(); }
    /* The picture story that belongs after a level (null: before the first one), if it has not been told yet; then whatever comes next */
    story(l, then) { const T = LS.story.after(l); if (T && !S.d.tales[T.id]) this.go('tale', { id: T.id, then }); else then(); }
    /* What the hero has learned so far is kept, however the battle ends: won, lost, left or closed. Lives lost on a floor of the dungeon stay lost. */
    settle() {
      const b = this.battle, u = b && b.hero; if (!u) return null; if (b.run && b.state === 'play' && b.lives !== b.run.lives) { b.run.lives = Math.max(1, b.lives); S.write(); } const n = u.won - (b.kept || 0), from = b.from || (b.from = S.hero(u.id0)); if (n > 0) { b.kept = u.won; S.learn(u.id0, n); } return { id: u.id0, won: Math.round(u.won), from, to: S.hero(u.id0) };
    }
    enter(name, arg) {
      if (this.speech) this.speech.close(true); this.speech = this.due = this.after = null; this.settle(); if (this.hud) { this.hud.destroy(); this.hud = null; } if (this.node) { this.node.remove(); if (this.node.gone) this.node.gone(); } this.node = null; ui.quit(); this.view.fx.length = 0; this.canvas.style.cursor = ''; this.name = name; this.paused = this.still = false; this.stage.dataset.page = name; if (name !== 'title' && name !== 'ending' || this.titleScene.dawn !== (name === 'ending')) this.titleScene.free(); this.titleScene.dawn = name === 'ending'; if (name !== 'battle') this.battle = null;
      const p = this.pace = this.paces[name] || (this.paces[name] = { q: 1, sum: 0, n: 0, first: 0, done: false }); if (!p.done) p.q = Math.min(1, p.q + .15); if (this.quality !== p.q) { this.quality = p.q; this.resize(); }
      if (ui.touch && name === 'battle') { this.kingdom.free(); this.below.free(); } // phones are short of memory, and painting the maps again takes a blink behind the closed gate
      if (name === 'battle') { const id = S.hasHero(S.d.hero) ? S.d.hero : 'maren', H = S.hero(id), run = arg === 'deep' ? S.d.deep.run : null, D = LS.dungeon, F = run && D.floor(run), b = this.battle = new LS.Battle({ ...(run ? { def: F, diff: 1, lives: run.lives, boon: D.boons(run.relics), might: D.might(run.floor) } : { level: arg, diff: S.d.diff }), hero: id, xp: H.xp, up: H.up, tal: H.tal, perks: S.d.perks, five: S.five(), powers: S.kit(), seed: (Date.now() & 0xffff) + 1 }); b.from = H; b.run = run; b.floor = F; this.leaks = {}; if (!run) this.at = arg; this.view.load(b); this.hud = new LS.Hud(this); this.node = this.hud.root; }
      else { if (name === 'tale') this.telling = arg.id; this.view.cam = { x: 640, y: 360, z: 1 }; this.view.vacate(); this.view.warm = []; this.view.extra = []; this.view.later = 0; this.view.fit(); this.node = P[name](this, arg); if (name === 'map') this.kingdom.d = this.below.d = undefined; }
      ui.root.prepend(this.node); if (this.node.seat) this.node.seat(); this.tune(); if (name === 'battle') this.plan('start', .5);
    }
    /* A sheet changed something the page behind it shows */
    refresh() { if (this.name !== 'map' && this.name !== 'title') return; const n = P[this.name](this); this.node.replaceWith(n); this.node = n; if (n.seat) n.seat(); }
    /* The same game in another tab has won something */
    news() { if (this.name === 'map' || this.name === 'title') { ui.closeAll(); this.refresh(); } }
    tune() { const b = this.battle; if (this.name === 'tale') { audio.play(LS.story.tale(this.telling).tune); return; } if (!b) { audio.play(this.name === 'ending' ? 'day' : 'title'); return; } if (b.state !== 'play') return; audio.play(b.foes.some(f => f.boss && !f.dead) ? 'boss' : NIGHT.includes(b.map.biome) ? 'dusk' : 'day'); }
    setSpeed(n) { this.speed = S.d.speed = n; S.write(); if (this.hud) this.hud.speed.firstChild.textContent = n + '\u00d7'; }
    pause(on) { if (this.name !== 'battle' || this.busy || this.speech) return; if (on) { if (this.paused || this.battle.state !== 'play' || ui.stack.length) return; this.hud.cancel(); this.paused = true; this.still = false; P.pause(this); } else { this.paused = false; this.last = performance.now(); } }

    /* ---- Talks: once before the first wave, once when the boss has come into view, once when it has fallen ---- */
    plan(when, sec, on) {
      const b = this.battle, mark = when[0] + b.n; if (b.run || S.d.tales[mark]) return false; const lines = LS.story.talk(b.n, when, b.hero.id0); if (!lines.length) return false; this.due = { lines, mark, sec, on, late: sec + 16 }; return true;
    }
    /* Waits until the boss stands on the road like everybody else, or somebody has stopped him */
    cue(dt) { const q = this.due, f = q.on; if (f && f.dead) { this.due = null; return; } q.late -= dt; if ((q.sec -= dt) > 0 || f && q.late > 0 && (f.leap || f.rising > 0 || f.sink > 0 || !f.blockers.length && (f.d < 60 || f.x < 36 || f.x > 1244 || f.y < 70 || f.y > 690))) return; this.due = null; this.hud.quiet(); this.speech = new LS.Talk(this, q.lines, () => { this.speech = null; S.d.tales[q.mark] = 1; S.write(); this.view.release(); const then = this.after; this.after = null; if (then) then(); }); }

    /* ---- News from the battle ---- */
    hear(e) {
      const b = this.battle, T = LS.story, me = b.hero.id0; if (e.t === 'die' && e.foe.boss && !b.run && b.level.boss === this.first(e.foe.type) && this.plan('fall', 1.05)) e.hold = true; this.view.on(e); this.hud.on(e);
      switch (e.t) {
        case 'sfx': audio.sfx(SHOT[e.k] || e.k, (e.d || 0) / this.speed); break;
        case 'hit': if (HIT[e.kind]) audio.sfx(HIT[e.kind]); break;
        case 'die': if (e.foe.big) audio.sfx('big'); else if (ENDS[e.foe.type] && !(e.foe.hen > 0)) audio.sfx(ENDS[e.foe.type]); else audio.sfx('die', 0, VOICE[e.foe.type]); if (e.gold) audio.sfx('coin', .06); break;
        case 'boom': audio.sfx(BLAST[e.kind] || 'boom'); break;
        case 'fall': audio.sfx(e.unit.hero ? 'down' : 'fall'); break;
        case 'poof': audio.sfx(e.hen ? 'hen' : e.dark ? 'dark' : 'poof'); break;
        case 'aura': audio.sfx(e.kind); break;
        case 'splat': audio.sfx(e.kind === 'ale' ? 'pour' : 'splat'); break;
        case 'hush': audio.sfx(HUSH[e.by] || 'screech'); break;
        case 'cast': if (e.unit.id0 === 'vesna') audio.sfx('falcon'); break;
        case 'call': audio.sfx(e.fire ? 'swoosh' : 'muster'); break;
        case 'boss': audio.sfx('boss'); audio.play('boss'); if (b.run) this.hud.speak(e.foe, T.ECHO[Math.floor(Math.random() * T.ECHO.length)], 1.4); else if (e.foe.type === b.level.boss && !this.plan('boss', 2.1, e.foe)) T.talk(b.n, 'boss', me).slice(0, 2).forEach(([who, text], i) => this.hud.speak(i ? b.hero : e.foe, text, i ? .2 : 1.6)); break;
        case 'phase': audio.sfx('roar'); if (T.SHOUT[e.foe.type]) this.hud.speak(e.foe, T.SHOUT[e.foe.type], .9); break;
        case 'heroback': audio.sfx('back'); if (!this.hud.told) { this.hud.told = true; this.hud.speak(b.hero, T.BACK[me], .3); } break;
        case 'win': case 'lose': this.finish(e.t === 'win'); break;
        case 'phoenix': audio.sfx('blaze'); audio.sfx('back', .2); if (b.run) { delete b.run.relics.phoenix; S.write(); } break;
        default: if (SOUND[e.t]) audio.sfx(SOUND[e.t]);
      }
      if (e.t === 'leak') this.leaks[e.foe.type] = (this.leaks[e.foe.type] || 0) + e.n;
    }
    /* Now and then one of them snarls, the big ones deep down */
    snarl(dt) { if ((this.snarlT = (this.snarlT ?? 6) - dt) > 0) return; this.snarlT = 3 + Math.random() * 8; const l = this.battle.foes.filter(f => !f.dead && !f.hidden && !(f.hen > 0) && !(f.rising > 0)); if (!l.length) return; const f = l[Math.random() * l.length | 0]; audio.sfx(f.big ? 'snarl' : 'growl', 0, VOICE[f.type]); }
    /* What a boss was before it changed */
    first(type) { for (let k; (k = Object.keys(LS.foes).find(q => LS.foes[q].next === type));) type = k; return type; }
    /* The same battle once more */
    again() { this.go('battle', this.battle.run ? 'deep' : this.battle.n); }
    finish(won) {
      const b = this.battle, i = b.n, run = b.run; if (!won) this.due = null; const had = S.heroes(), last = i === LS.levels.length - 1; let info;
      if (run) { const q = S.d.deep, cleared = won ? run.floor : run.floor - 1; info = { ...P.advice(this, this.leaks), run, cleared, record: won && cleared > q.best }; if (won) { LS.dungeon.clear(run, b.lives); q.best = Math.max(q.best, cleared); S.d.runes += info.runes = b.floor.boss ? 2 : 1; } else q.run = null; S.write(); }
      else if (won) { const before = S.total(), runes = S.runesAll(); S.record(i, S.d.diff, b.stars()); if (S.runesAll() === runes) S.d.runes++; info = { gain: S.total() - before, runes: S.runesAll() - runes, first: last && !S.d.ended }; if (last) S.d.ended = true; S.write(); } // no battle that was won goes without a rune
      else info = P.advice(this, this.leaks);
      info.learned = this.settle(); info.joined = S.heroes().filter(q => !had.includes(q));
      // kept already; the boss may finish speaking first
      const show = () => {
        const q = won && this.view.fx.find(o => o.how === 'boss' && o.stage < 3), wait = q ? q.stage ? 2300 : 3300 : won ? 1300 : 1100; // nobody covers up the fall of a boss
        this.hud.quiet(); this.hud.root.classList.add('over'); setTimeout(() => { if (this.battle === b) audio.jingle(won ? 'win' : 'lose'); }, q ? wait - 1300 : 0); setTimeout(() => { if (this.battle === b) (run ? won ? P.loot : P.fallen : P.result)(this, run ? info : won, info); }, wait);
      }; if (this.due) this.after = show; else show();
    }

    key(e) {
      if (e.ctrlKey || e.metaKey || e.altKey || this.busy) return; if (this.speech) { if (!(e.key !== 'Escape' && e.target.closest && e.target.closest('button')) && this.speech.key(e)) e.preventDefault(); return; } if (this.name === 'tale' && !(e.key !== 'Escape' && e.target.closest && e.target.closest('button'))) { if (this.node.key(e)) e.preventDefault(); return; } const top = ui.stack[ui.stack.length - 1], t = e.target;
      if (top) { if (e.key === 'Escape' && !top.stay || this.paused && ui.stack.length === 1 && (e.key.toLowerCase() === 'p' || e.key === ' ' && !(t && t.closest && t.closest('button')))) { e.preventDefault(); top.close(); } else if (e.key === 'Tab') { const f = [...top.sheet.querySelectorAll('button:not(:disabled),input')]; if (f.length) { const a = document.activeElement, i = f.indexOf(a); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } } } return; }
      if ((e.key === ' ' || e.key === 'Enter') && t && t.closest && t.closest('button')) return; if (this.name === 'battle' && this.battle.state === 'play') { if (this.hud.key(e)) e.preventDefault(); } else if (e.key === 'Escape' && this.name === 'map') this.go('title');
    }

    /* Every page is drawn as sharp as this device can keep up with; the time that went into new pictures does not count. First the figures take up new poses a little less often, if that helps (pace() in js/dolls.js).
       If coarser drawing makes nothing faster either, the drawing was not what held it up (a phone saving power shows 30 pictures a second whatever we do), so it goes back to sharp and stays there, unless that turns out slower after all. */
    keepPace(real) {
      const p = this.pace, made = this.view.made / 1000; this.view.made = 0; if (real > 1 || this.busy) return; const took = Math.max(0, Math.min(real, .3) - made); if (this.view.pace(took * 1000)) { p.sum = p.n = 0; return; } if (p.done) return; p.sum += took; p.n++; if (p.sum < 1.6) return; const mean = p.sum / p.n; p.sum = p.n = 0;
      if (p.coarse) { p.done = true; if (mean < p.coarse * 1.2) return; p.q = p.low; } else {
        if (mean < .026) { p.first = 0; return; } if (!p.first) { p.first = mean; p.from = p.q; }
        if (p.q > .56) p.q -= .15; else if (mean > p.first * .88) { p.coarse = mean; p.low = p.q; p.q = p.from; } else return;
      }
      this.quality = p.q; this.resize();
    }

    /* ---- Every frame ---- */
    frame(now) {
      requestAnimationFrame(t => this.frame(t)); const real = (now - this.last) / 1000, dt = clamp(real, 0, .05); this.last = now; if (document.hidden) return; for (const q of ui.live) q.tick(dt); ui.below(real);
      this.keepPace(real); this.view.wake(now); // before the drawing: a new size wipes the canvas
      if (this.name === 'battle') {
        if (this.paused) { if (!this.still) { this.view.draw(0, this.hud.view()); this.still = true; } return; }
        const b = this.battle, v = this.view; if (this.speech) { v.direct(dt); this.speech.tick(dt); v.draw(dt, this.speech ? {} : this.hud.view()); return; } if (this.due && !this.busy && !ui.stack.length) this.cue(dt); let d = dt * this.speed; if (v.pause > 0) { v.pause -= dt; d *= .05; } else if (v.linger > 0) { v.linger -= dt; d *= .38; } b.update(d); this.snarl(d); if (b.events.length) { const l = b.events; b.events = []; for (const e of l) this.hear(e); } v.drift(dt); this.hud.tick(dt); v.draw(d, this.hud.view());
      } else if (this.name === 'tale') { /* its pictures draw themselves */ } else if (this.name === 'map') (this.at < LS.upper ? this.kingdom : this.below).draw(dt, this.at); else this.titleScene.draw(dt);
    }
  }
  const app = LS.app = new App(); app.start();
})();
