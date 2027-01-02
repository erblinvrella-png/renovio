/* Choosing and learning: the five towers that come along, the king's powers, and what stars buy for each kind of tower.
   Three pages out of the same parts: cards on the left, and on the right the one that is being looked at. Drawn in Subframe first, and built here out of the game's own wood and iron. */
(function () {
  'use strict';
  const ui = LS.ui, h = ui.h, S = LS.save, P = LS.pages, sfx = k => LS.audio.sfx(k), { plural, fill } = P.kit;
  const reach = r => r < 130 ? 'Short' : r < 170 ? 'Middling' : r < 215 ? 'Long' : 'Very long', NUM = ['No', 'One', 'Two', 'Three', 'Four', 'Five'];
  const price = (n, icon, rem = 1.5) => h('span.cost2', h('b', n), ui.icon(icon, rem));

  /* The cards. state(id) tells how one of them stands: on (comes along), shut (not learned), wish (recommended), low (a line under the name), say (the same for the ear) */
  const deck = (ids, cls, label, pic, name, state, look) => {
    const box = h('div.deck.' + cls, { role: 'listbox', 'aria-label': label }), cards = ids.map(id => { const low = h('span.low'), b = h('button.tile', { type: 'button', role: 'option', 'data-id': id, onclick: () => { sfx('tap'); look(id); } }, h('span.wish', ui.icon('star', 1.5)), pic(id), h(name(id).length > 14 ? 'b.long' : 'b', name(id)), low, h('i.tick'), h('span.bolted', ui.icon('lock', 1.6))); b.low = low; box.append(b); return [id, b]; });
    box.tell = (cur, ask) => { for (const [id, b] of cards) { const q = state(id); for (const k of ['on', 'shut', 'wish']) b.classList.toggle(k === 'wish' ? 'good' : k, !!q[k]); b.classList.toggle('ask', !!ask && !q.on && !q.shut); b.setAttribute('aria-selected', String(id === cur)); b.setAttribute('aria-label', name(id) + (q.say ? ', ' + q.say : '') + (q.on ? ', comes along' : '') + (q.wish ? ', recommended' : '')); fill(b.low, q.low); } };
    return box;
  };

  /* The beam under the cards. Whoever stands on it comes along; an empty place can be filled, and a newcomer can take the place of somebody else. save is called whenever the beam is full. */
  const beam = (list, most, words, pic, name, save, changed) => {
    const row = h('div.berths'), say = h('p.beam', { role: 'status' }), box = h('div.rack', { style: { '--n': most } }, row, say), B = { box, list: [...list], guest: null, fresh: null };
    const full = () => B.list.filter(Boolean).length === most, done = () => { if (full()) save([...B.list]); changed(); };
    B.full = full; B.has = id => B.list.includes(id); B.free = () => most - B.list.filter(Boolean).length;
    B.take = id => { const i = B.list.findIndex(q => !q); if (i < 0) { B.guest = id; sfx('open'); changed(); return; } B.list[i] = B.fresh = id; sfx('build'); done(); };
    B.leave = id => { B.guest = null; B.list[B.list.indexOf(id)] = null; sfx('back'); done(); };
    B.all = ids => { B.guest = null; B.fresh = '*'; B.list = [...ids]; sfx('build'); done(); };
    B.tell = (cur, look) => {
      box.classList.toggle('ask', !!B.guest); const n = B.free();
      fill(row, Array.from({ length: most }, (_, i) => { const id = B.list[i]; return h('button.berth' + (id ? '' : '.empty') + (id && (B.fresh === id || B.fresh === '*') ? '.fresh' : '') + (id && id === cur ? '.cur' : ''), { type: 'button', disabled: !id, 'aria-label': id ? B.guest ? `${name(id)} stays at home, ${name(B.guest)} comes along` : name(id) : 'An empty place', style: { '--i': i }, onclick: () => { if (B.guest) { B.list[i] = B.fresh = B.guest; B.guest = null; sfx('build'); done(); } else { sfx('tap'); look(id); } } }, id && pic(id)); }));
      B.fresh = null; say.textContent = B.guest ? words.swap : n ? (n === 1 ? 'One place is' : NUM[n] + ' places are') + ' still free' : words.full;
    };
    return B;
  };

  /* Steps one above the other, held by a chain. q: one step, or two to choose from; n: so many are learned; picks: the choice at each fork. cost: what the next one costs; bend(fork, pick); back: takes the last one back */
  const rungs = (steps, n, picks, cost, bend, back) => { let f = -1; return h('ol.rungs', steps.map((q, i) => {
    const got = i < n, next = i === n, two = Array.isArray(q), fork = two ? ++f : 0, pick = picks[fork];
    return h('li.rung' + (got ? '.got' : next ? '.next' : ''), h('b.no', { 'aria-label': `Step ${i + 1}` + (got ? ', learned' : '') }, i + 1),
      two ? h('div.forks', { role: 'radiogroup', 'aria-label': 'One of these two' }, q.map((s, k) => h('button.fork', { type: 'button', role: 'radio', 'aria-checked': String(pick === k), disabled: !got && !next, onclick: () => { if (pick === k) return; sfx('tap'); bend(fork, k); } }, h('b', s.name), h('span', s.text), got && pick === k && h('i.tick'))))
        : h('div.what', h('b', q.name), h('span', q.text)),
      next ? cost : got && i === n - 1 && back ? ui.token('undo', 'Take this step back', back, { cls: 'undo', size: 1.45, sound: 'sell' }) : h('i'));
  })); };
  
  /* Whoever had the focus keeps it, although everything around it has been made anew */
  const again = (box, draw) => { const a = document.activeElement, at = a && box.contains(a) ? [...box.querySelectorAll('button')].indexOf(a) : -1, id = at >= 0 && a.dataset.id; draw(); if (at >= 0 && !a.isConnected) { const l = [...box.querySelectorAll('button')], b = id && l.find(q => q.dataset.id === id) || l[at] && !l[at].disabled && l[at] || l.find(q => !q.disabled); if (b) b.focus({ preventScroll: true }); } };

  /* ---- Five of twelve towers. o.foes: who comes in this battle; o.best: the five that do well there; o.done: afterwards ---- */
  P.towers = (app, o = {}) => {
    const foes = o.foes || [], best = o.best || LS.towerFirst, pic = (id, rem) => ui.towerPic(id, 3, 0, rem), name = id => LS.towers[id].short, known = t => S.d.seen[t] || S.d.all;
    let cur = S.five()[0]; const look = id => { cur = id; if (B.guest && id !== B.guest) B.guest = null; draw(); }, side = h('div.about');
    const B = beam(S.five(), LS.towerMost, { full: 'These five go with you', swap: 'Tap the one that stays at home' }, id => pic(id, 5.9), name, S.setFive, () => draw()), cards = deck(LS.towerOrder, 't', 'Towers', id => pic(id, 6), name, id => ({ on: B.has(id), wish: best.includes(id) }), look);
    const draw = () => again(sheet ? sheet.sheet : side, () => {
      const T = LS.towers[cur], s = LS.towerStats(cur, 1, 0, [0, 0], S.d.perks), on = B.has(cur), prey = foes.filter(f => LS.suits(cur, f)), n = B.free(); cards.tell(cur, n > 0); B.tell(cur, look);
      fill(side, h('div.scroll', h('div.model', h('div.stand', pic(cur, 11.5)), h('div', h('h3', T.name), h('p', T.role), h('p.three', h('span', { title: 'Costs' }, ui.icon('coin', 1.4), h('b', s.cost)), h('span', { title: 'Reach' }, ui.icon('ring', 1.4), h('b', reach(s.range))), cur === 'sword' ? h('span', { title: 'Health' }, ui.icon('heart', 1.4), h('b', s.hp)) : h('span', { title: 'Every' }, ui.icon('clock', 1.4), h('b', Math.round(s.rate * 10) / 10 + ' s'))),
        ui.btn(on ? 'Leave it at home' : 'Take it along', () => on ? B.leave(cur) : B.take(cur), { cls: 'wide', sound: null }))),
        h('div.suits', h('p', h('b', T.best), foes.length && T.good.length ? prey.length ? ' In this battle:' : ' None of them in this battle.' : ''), prey.length > 0 && h('div.who', prey.map(t => h('span.cell', { title: known(t) ? LS.foes[t].name : 'Not met yet' }, ui.foePic(t, 2.7, known(t) ? {} : { flat: '#0c0910' }))))),
        h('div.ends', h('p', h('b', 'At its last step it becomes one of these two')), h('div', T.mastery.map((M, i) => h('div.end2', ui.towerPic(cur, 3, i + 1, 4.5), h('span', h('b', M.name), h('span', M.line))))))),
        h('div.deal', ui.btn([h('span', 'Recommended'), h('i', ' five')], () => { B.all(best); }, { icon: 'star', iconSize: 1.5, sound: null, disabled: best.every(B.has) }), ui.btn(n ? plural(n, 'place') + ' free' : 'Ready', () => sheet.close(), { cls: 'go', disabled: n > 0 })));
    });
    let sheet = null; draw(); sheet = ui.sheet('choose.towers', 'Choose five towers', [h('div.deckside', cards, B.box), side], { onclose: o.done });
  };

  /* ---- The king's powers: three of eight come along, and runes make them stronger ---- */
  P.powers = (app, o = {}) => {
    const pic = (id, rem) => ui.icon(id, rem), name = id => LS.powers[id].name, lv = id => (S.power(id) || [0])[0], rune = rem => ui.icon('rune', rem), pips = n => h('span.dice', { role: 'img', 'aria-label': `Step ${n} of ${LS.powerTop}` }, Array.from({ length: LS.powerTop }, (_, i) => h('i' + (i < n ? '.on' : ''))));
    let cur = S.three()[0]; const top = h('p.have'), look = id => { cur = id; if (B.guest && id !== B.guest) B.guest = null; draw(); }, side = h('div.about');
    const B = beam(S.three(), LS.powerMost, { full: 'These three go with you', swap: 'Tap the one that stays at home' }, id => pic(id, 5.2), name, S.setThree, () => draw()), cards = deck(LS.powerOrder, 'p', 'Powers', id => pic(id, 5.6), name, id => { const n = lv(id); return { on: B.has(id), shut: !n, low: n ? pips(n) : `Learn for ${LS.powerLearn}`, say: n ? `step ${n} of ${LS.powerTop}` : 'not learned yet' }; }, look);
    const draw = () => again(sheet ? sheet.sheet : side, () => {
      const D = LS.powers[cur], q = S.power(cur), n = lv(cur), on = B.has(cur), c = S.powerPrice(cur), have = S.runes(), v = LS.powerStats(cur, q || [1, 0, 0], o.might === undefined ? S.next() : o.might), spare = LS.powerOrder.some(id => S.power(id) && !B.has(id)), first = LS.powerFirst.includes(cur); cards.tell(cur, B.free() > 0); B.tell(cur, look);
      fill(top, rune(2.2), h('b', plural(have, 'rune')), h('span', 'Every battle you win brings more.'));
      fill(side, h('div.scroll', h('div.model.lean', h('div.stand', pic(cur, 5.6)), h('div', h('h3', D.name), h('p', LS.powerText(D.text, v)), h('p.three', h('span', ui.icon('clock', 1.4), 'Ready again after ', h('b', Math.round(v.cd * 10) / 10 + ' s'))))),
        rungs([{ name: D.name, text: D.short }, ...D.steps], n, q ? [q[1], q[2]] : [0, 0], c !== undefined && price(c, 'rune'), (f, k) => { S.bend(cur, f, k); draw(); }, n > (first ? 1 : 0) && (() => { if (B.has(cur) && n === 1) { S.lower(cur); B.list = S.three(); } else S.lower(cur); draw(); }))),
        h('div.deal', n > 0 && (on && !spare && B.full() ? h('p.chosen', ui.icon('check', 1.6), 'Goes with you') : ui.btn(on ? 'Leave it at home' : 'Take it along', () => on ? B.leave(cur) : B.take(cur), { sound: null })),
          c === undefined ? h('p.chosen', ui.icon('check', 1.6), 'Nothing left to learn') : ui.btn(have < c ? `Needs ${plural(c, 'rune')}` : `Learn for ${c}`, () => { if (!S.raise(cur)) return; sfx('up'); draw(); }, { cls: 'go', icon: 'rune', iconSize: 1.9, sound: null, disabled: have < c })));
    });
    let sheet = null; draw(); sheet = ui.sheet('choose.powers', 'The king\u2019s powers', [h('div.deckside', top, cards, B.box), side], { onclose: o.done || (() => app.refresh()) });
  };

  /* ---- Stars: five steps for every kind of tower ---- */
  P.perks = app => {
    const name = id => LS.towers[id].short, line = id => LS.starLine(S.d.perks, id), top = LS.starCost.length, pips = n => h('span.dice', { role: 'img', 'aria-label': `Step ${n} of ${top}` }, Array.from({ length: top }, (_, i) => h('i' + (i < n ? '.on' : ''))));
    let cur = S.five().find(k => line(k)[0] < top) || 'archer'; const have = h('p.have'), undo = h('div.foot2'), side = h('div.about'), look = id => { cur = id; draw(); };
    const cards = deck(LS.towerOrder, 's', 'Towers', id => ui.towerPic(id, 3, 0, 5.8), name, id => { const n = line(id)[0]; return { on: n > 0, low: pips(n), say: `step ${n} of ${top}` }; }, look);
    const draw = () => again(sheet ? sheet.sheet : side, () => {
      const T = LS.towers[cur], [n, a, b] = line(cur), c = LS.starCost[n], free = S.points(); cards.tell(cur);
      fill(have, ui.icon('star', 2.2), h('b', plural(free, 'star')), h('span', free > 0 ? 'to spend' : 'Win levels with more lives left to earn more.'));
      fill(side, h('div.scroll', h('div.model.lean', h('div.stand', ui.towerPic(cur, 3, 0, 6.2)), h('div', h('h3', T.name), h('p', T.role), h('p', h('b', T.best)))),
        rungs(LS.starLines[cur], n, [a, b], c !== undefined && price(c, 'star'), (f, k) => { S.fork(cur, f, k); draw(); }, n > 0 && (() => { S.unstep(cur); draw(); }))),
        h('div.deal', c === undefined ? h('p.chosen', ui.icon('check', 1.6), 'Everything learned') : ui.btn(free < c ? `Needs ${plural(c, 'star')}` : `Learn for ${c}`, () => { if (!S.step(cur)) return; sfx('up'); draw(); }, { cls: 'go', icon: 'star', iconSize: 1.9, sound: null, disabled: free < c })));
      fill(undo, S.spent() > 0 && ui.btn('Take all stars back', () => { S.d.perks = {}; S.write(); draw(); }, { cls: 'plain', sound: 'sell' }), h('span', 'You can take them back and try something else, as often as you like.'));
    });
    let sheet = null; draw(); sheet = ui.sheet('choose.stars', 'Upgrades', [h('div.deckside', have, cards, undo), side], { onclose: () => app.refresh() });
  };
})();
