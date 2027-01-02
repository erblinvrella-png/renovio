/* The Endless Stair: the way in, the treasure after a floor, and the end of a run. The rules are in js/data/dungeon.js. */
(function () {
  'use strict';
  const ui = LS.ui, h = ui.h, S = LS.save, D = LS.dungeon, P = LS.pages, sfx = k => LS.audio.sfx(k), { plural, later, fill, grown } = P.kit;

  /* What the walls say on the way down. One of them for every floor. */
  const TALES = {
    cavern: ['An old mine. The lamps are still burning, and nobody knows who fills them.', 'Somebody scratched a line into the wall for every day. They stopped at four hundred and six.', 'Pickaxes in a row, neatly hung up. Whoever left here meant to come back.'],
    glowcap: ['Mushrooms as tall as towers. They lean a little closer when nobody looks.', 'It smells of rain down here, and it has never rained.', 'The light is blue and friendly. That is what worries you.'],
    sunken: ['The tiles are dry. The wet footprints on them are fresh.', 'Somebody laid a floor of blue and gold here, and then let the lake in.', 'All the statues face the stair. You are fairly sure they did not a moment ago.'],
    bones: ['Every rib is as long as a barn. Whatever it was, it did not make it up the stairs.', 'The dust is ankle-deep. It is not dust.', 'There are names on the wall, thousands of them. The last one is still wet.'],
    deep: ['The forges are hot, and there is nobody at the anvils.', 'The floor is warm. Something very large is breathing down there.', 'Chains as thick as trees, and every one of them broken from the inside.']
  }, ECHO = 'The stair remembers everyone who ever climbed it. Tonight it remembers this one.';
  const tale = F => F.boss ? ECHO : TALES[F.theme][(F.n + F.map.seed) % 3];

  /* The bag: what has been found so far. A touch says what it does. */
  P.bag = relics => {
    const ids = Object.keys(D.RELICS).filter(id => relics[id]); if (!ids.length) return h('div.bagbox', h('p.small', 'Your bag is still empty. There is a treasure after every floor.'));
    const say = h('p.small', { role: 'status' }, 'Your treasures. Touch one to see what it does.'), row = h('div.bag', ids.map(id => { const R = D.RELICS[id], n = relics[id]; return h('button.find', { type: 'button', title: R.name + ': ' + R.text, 'aria-label': R.name + (n > 1 ? ', ' + n + ' times' : '') + '. ' + R.text, onclick: e => { sfx('tap'); for (const q of row.children) q.classList.toggle('on', q === e.currentTarget); fill(say, h('b', R.name + (n > 1 ? ' \u00d7 ' + n : '')), ': ' + R.text); } }, ui.icon('r.' + id, 2.4), n > 1 && h('b', n)); }));
    return h('div.bagbox', row, say);
  };
  /* How it works, for the first time down */
  const rules = () => h('ul.rules', [['stair', 'Every floor is a new cave, a little harder than the last.'], ['r.crown', 'After each floor you choose one of three treasures.'], ['heart', 'Lives you lose stay lost. Some treasures bring a few back.'], ['skull', 'On every fifth floor an echo of an old enemy is waiting.']].map(([icon, text]) => h('li', ui.icon(icon, 2.3), h('span', text))));
  /* What is special about a floor */
  P.omen = F => { const O = F.omen && D.OMENS[F.omen]; return O ? h('div.omen', ui.icon(O.icon, 2.5), h('div', h('b', O.name), h('span', O.text))) : null; };
  const count = (lives, best, fresh) => h('div.sum', h('span', ui.icon('heart', 1.5), h('b', plural(lives, 'life', 'lives'))), h('span' + (fresh ? '.fresh' : ''), ui.icon(fresh ? 'star' : 'flag', 1.5), h('b', fresh ? 'Deeper than ever before!' : best > 0 ? 'Deepest so far: floor ' + best : 'Nobody has cleared a floor yet')));

  /* ---- In front of the next floor ---- */
  P.deep = app => {
    const G = S.d.deep, old = G.run; if (old && old.stage === 'loot') return P.loot(app);
    const run = old || D.start(Math.random() * 1e6), F = D.floor(run), L = F.level, kinds = P.kit.foes(L), pic = h('div.view', h('b.deepno', 'Floor ' + F.n));
    const hero = h('button.herochip', { type: 'button', onclick: () => { sfx('tap'); P.heroes(app, chip); } }), chip = () => P.kit.chip(hero); chip();
    const down = () => { G.run = run; S.d.tales.stair = 1; S.write(); sheet.close(); app.go('battle', 'deep'); };
    const quit = h('div.quit'), ask = () => fill(quit, ui.btn('Start a new run', () => fill(quit, h('p.small', 'Give up this run? Its treasures are gone then.'), h('div.row', ui.btn('Give up', () => { G.run = null; S.write(); sheet.close(); P.deep(app); app.refresh(); }, { cls: 'red' }), ui.btn('Keep it', ask, { cls: 'plain' }))), { cls: 'plain' })); if (old) ask();
    const sheet = ui.sheet('deep', 'The Endless Stair', [
      h('div.half', pic, h('p.lead', h('b', F.name + '. '), old || S.d.tales.stair ? tale(F) : 'There is a stair under the castle that nobody dug, and nobody has ever found the end of it. Every floor is another cave, darker than the last, and after every floor there is a treasure to choose.'), h('div.who', h('small', plural(L.waves.length, 'wave') + ' of'), kinds.map(t => h('span.cell', { title: S.d.seen[t] || S.d.all ? LS.foes[t].name : 'Not met yet' }, ui.foePic(t, 2.5, S.d.seen[t] || S.d.all ? {} : { flat: '#0c0910' })))), old && quit),
      h('div.half' + (old ? '' : '.first'), count(run.lives, G.best), F.boss && h('div.bossrow', F.boss.map(t => h('span.shot', ui.foePic(t, 3.8))), h('div', h('small', F.boss.length > 1 ? 'Two echoes' : 'An echo'), F.boss.map(t => h('b', LS.foes[t].name)), F.boss.length < 2 && h('span', LS.foes[F.boss[0]].note))), P.omen(F), hero, P.kit.pack(app, [...kinds, ...F.boss || []], D.five(F, S.d.perks), D.might(F.n)), !old && rules(), ui.btn('Down to floor ' + F.n, down, { cls: 'go.wide', icon: 'stair', iconSize: 2.2 }), old && P.bag(run.relics))]);
    later(() => { if (pic.isConnected) pic.prepend(ui.mapPic(F.map, 27)); });
  };

  /* ---- After a floor: one of three. Also shown on the map, if the game was closed before anything was chosen. ---- */
  P.loot = (app, info = {}) => {
    const G = S.d.deep, run = G.run, b = app.battle, come = info.joined || []; let pick = null; if (!run || run.stage !== 'loot') return;
    const take = then => () => { if (!pick || !D.take(run, pick)) return; S.write(); sfx('coin'); sheet.close(); then(); }, down = ui.btn('Choose a treasure', take(() => app.go('battle', 'deep')), { cls: 'go', icon: 'stair', iconSize: 2.2, disabled: true }), rest = ui.btn('Rest first', take(() => { if (app.name === 'battle') app.go('map'); else { app.refresh(); P.deep(app); } }), { cls: 'plain', disabled: true });
    const cards = h('div.cards', { role: 'radiogroup', 'aria-label': 'Choose one treasure' }, D.offer(run).map((id, i) => {
      const R = D.RELICS[id], n = run.relics[id] || 0; return h('button.card' + (R.rare ? '.rare' : ''), { type: 'button', role: 'radio', 'aria-checked': 'false', 'data-id': id, style: { '--i': i }, onclick: e => { sfx('tap'); pick = id; for (const q of cards.children) q.setAttribute('aria-checked', String(q === e.currentTarget)); down.disabled = rest.disabled = false; down.querySelector('b').textContent = 'Down to floor ' + (run.floor + 1); } }, h('span.gemdisc', ui.icon('r.' + id, 4.6)), h('b', R.name), h('span', R.text), (R.rare || n > 0) && h('small', R.rare ? n > 0 ? `Rare. You carry ${n}.` : 'Rare' : `You carry ${n}.`));
    }));
    if (info.learned && info.learned.to.lv > info.learned.from.lv) setTimeout(() => { if (app.battle === b) sfx('level'); }, 800);
    // the buttons stand below the part that may have to scroll
    const sheet = ui.sheet('loot', `Floor ${run.floor} is clear`, [h('div.scroll', h('div.top' + (come.length ? '.two' : ''), count(run.lives, G.best, info.record), P.kit.runes(info.runes), grown(app, info.learned), come.map(id => h('div.newhero', h('span.shot', ui.heroPic(id, 4.2)), h('div', h('small', 'New hero'), h('b', LS.heroes[id].name), h('span', LS.heroes[id].bio))))), h('h3', 'Choose one treasure'), cards), h('div.row.foot', down, rest)], { stay: true });
    return sheet;
  };

  /* ---- The end of a run ---- */
  P.fallen = (app, info) => {
    const { run, cleared } = info, G = S.d.deep, D0 = LS.foes[info.worst], on = then => () => { sheet.close(); then(); };
    const sheet = ui.sheet('result.lost.end', `Overrun on floor ${run.floor}`, [h('div.col', h('div.foerow', h('span.shot', ui.foePic(D0 ? info.worst : 'goblin', 5.4))), h('p.lead', (cleared ? `You cleared ${plural(cleared, 'floor')}. ` : 'The first floor was the last one this time. ') + (cleared && cleared >= G.best ? 'Nobody has ever been deeper.' : G.best ? `Your deepest so far is floor ${G.best}.` : '')), grown(app, info.learned)),
      h('div.col', Object.keys(run.relics).length ? P.bag(run.relics) : null, h('p.tip-text', info.tip), ui.btn('Start a new run', on(() => { G.run = D.start(Math.random() * 1e6); S.write(); app.go('battle', 'deep'); }), { cls: 'go.wide', icon: 'stair', iconSize: 2.2 }), h('div.row', S.points() > 0 ? ui.btn('Upgrades', () => P.perks(app), { cls: 'plain' }) : ui.btn('Powers', () => P.powers(app), { cls: 'plain' }), ui.btn('Heroes', () => P.heroes(app), { cls: 'plain' }), ui.btn('Map', () => app.go('map'), { cls: 'plain' })))], { stay: true });
  };
})();
