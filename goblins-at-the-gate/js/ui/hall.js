/* The hero hall: who fights, what they have learned, and which talents they have chosen. Drawn in Subframe first. */
(function () {
  'use strict';
  const ui = LS.ui, h = ui.h, S = LS.save, P = LS.pages, sfx = k => LS.audio.sfx(k), { plural, fill } = P.kit;
  const stride = v => v < 70 ? 'Slow' : v < 85 ? 'Steady' : v < 110 ? 'Fast' : 'Very fast', LOOKS = [1, 4, 8], short = id => LS.heroes[id].name.replace('Brother ', '').split(' ')[0];
  const dice = (n, of) => h('span.dice', { role: 'img', 'aria-label': `rank ${n} of ${of}` }, Array.from({ length: of }, (_, i) => h('i' + (i < n ? '.on' : ''))));
  const ICON = { ability: id => id, habit: id => 'h.' + id, own: id => 'o.' + id, training: () => 'training' };

  P.heroes = (app, done) => {
    let cur = S.d.hero; const grid = h('div.heads', { role: 'listbox', 'aria-label': 'Heroes' }), stage = h('div.left-side'), facts = h('div.facts');
    /* The hero in one of the three outfits */
    const stand = (id, lv) => {
      const look = LS.heroLook(id, lv), H = LS.heroes[id], q = S.hero(id), now = LS.heroLook(id, q.lv), own = S.hasHero(id); ui.quit(stage);
      fill(stage, h('div.stand', ui.puppet(LS.heroArt[look], 14, { key: look, h: 17.4, special: true, fly: H.fly, sound: H.range ? 'arrow' : 'steel' })),
        h('div.looks', LOOKS.map(n => { const l = LS.heroLook(id, n); return h('button.look' + (n > q.lv ? '.far' : ''), { type: 'button', 'aria-pressed': String(l === look), 'aria-label': `As it looks from level ${n}` + (l === now ? ', now' : ''), onclick: () => { sfx('tap'); stand(id, n); stage.querySelectorAll('.look')[LOOKS.indexOf(n)].focus({ preventScroll: true }); } }, h('span.shot', ui.heroPic(id, 3.9, { lv: n })), h('small', 'Level ' + n)); })),
        own ? S.d.hero === id ? h('p.fights', ui.icon('check', 1.6), 'Fights for you') : ui.btn('Choose', () => { S.d.hero = id; S.write(); sfx('back'); if (done) sheet.close(); else { draw(); show(id); } }, { cls: 'go.wide' }) : h('p.shutout', ui.icon('lock', 1.6), S.heroHow(id)));
    };
    const learn = id => {
      const H = LS.heroes[id], own = S.hasHero(id), q = S.hero(id), top = q.lv >= LS.heroTop, k = LS.heroPower(q.lv, q.up[3]), need = top ? 0 : LS.heroXP[q.lv] - q.xp, was = facts.scrollTop;
      const KIND = { ability: 'every ' + H.ability.cd + ' s', habit: 'always', own: 'all by itself', training: '' };
      const skills = LS.skillParts.map((part, i) => {
        const rank = q.up[i], more = own && q.free > 0 && rank < LS.ranks, idle = i > 1 && !rank, name = part === 'training' ? 'Hard Training' : H[part].name;
        return h('div.skill' + (idle ? '.idle' : '') + (more ? '.own' : ''), ui.icon(ICON[part](id), 3.1), h('div', h('div.sk', h('b', name), dice(rank, LS.ranks), h('small', idle ? 'not learned yet' : KIND[part])),
          h('p', LS.skillBits(id, part, idle ? 1 : rank, k).map(t => !Array.isArray(t) ? t : more && !idle && t[0] !== t[1] ? [h('b', t[0]), h('em', { 'aria-label': 'then ' + t[1] }, t[1])] : h('b', t[0])))),
          more ? h('button.add', { type: 'button', 'aria-label': `Learn ${name}, rank ${rank + 1}`, title: 'Learn', onclick: () => { LS.audio.start(); if (!S.train(id, i)) return; sfx('level'); draw(); learn(id); const b = facts.querySelectorAll('.skill')[i].querySelector('.add') || facts.querySelector('.add') || sheet.sheet; b.focus({ preventScroll: true }); } }) : null);
      });
      const talents = LS.heroTalents[id].map((pair, i) => {
        const at = LS.talentAt[i], open = own && q.lv >= at, pick = q.tal[i];
        return h('div.talent' + (open ? '.open' : '') + (open && !pick ? '.waits' : ''), h('b.no', { 'aria-label': 'From level ' + at }, at), pair.map((t, n) => { const T = LS.talents[t], on = pick === n + 1; return h('button.fork' + (on ? '.on' : ''), { type: 'button', role: 'radio', 'data-id': i + '.' + n, 'aria-checked': String(on), disabled: !open, onclick: () => { if (on || !S.talent(id, i, n + 1)) return; sfx(pick ? 'tap' : 'level'); draw(); learn(id); const b = facts.querySelector(`[data-id="${i}.${n}"]`); if (b) b.focus({ preventScroll: true }); } }, h('b', ui.icon(T.icon, 1.35), T.name), h('span', T.text), on && h('i.tick')); }));
      });
      fill(facts, h('div.top', h('div.whose', h('h3', H.name), h('p.sub', `${H.title}, ${H.role.toLowerCase()}`)),
          h('div.grade', h('b.lv', { 'aria-label': 'Level ' + q.lv }, q.lv), h('div', h('i.xpbar', { style: { '--v': LS.heroPart(q.xp).toFixed(3) } }, h('i')), h('small', top ? 'Fully grown' : `${need.toLocaleString('en')} to level ${q.lv + 1}`))),
          h('div.sum', [['heart', 'Health', Math.round(H.hp * k)], ['sword', 'Damage', H.dmg.map(v => Math.round(v * k)).join('\u2013')], ['ring', 'Range', H.range || 'Close'], ['boot', 'Speed', stride(H.speed)]].map(([icon, label, v]) => h('span', { title: label, 'aria-label': label + ': ' + v }, ui.icon(icon, 1.45), h('b', v))))),
        h('section.skills', h('h4', h('span', 'Skills'), own && q.free > 0 ? h('b', plural(q.free, 'point') + ' to spend') : h('span', own ? 'One point for each level' : S.heroHow(id)), q.up.some(Boolean) && ui.token('undo', 'Take the points back', () => { S.forget(id); draw(); learn(id); }, { cls: 'undo', size: 1.4, sound: 'sell' })), skills),
        h('section.talents', { role: 'group', 'aria-label': 'Talents' }, h('h4', h('span', 'Talents'), q.open > 0 && own ? h('b', plural(q.open, 'choice') + ' waiting') : h('span', 'Pick one of each two')), talents));
      facts.scrollTop = was;
    };
    const show = id => { cur = id; for (const c of grid.children) c.setAttribute('aria-selected', String(c.dataset.id === id)); stand(id, S.hero(id).lv); facts.scrollTop = 0; learn(id); };
    const draw = () => fill(grid, LS.heroOrder.map(id => {
      const own = S.hasHero(id), q = S.hero(id), todo = own && (q.free > 0 || q.open > 0);
      return h('button.head' + (own ? '' : '.locked') + (S.d.hero === id ? '.mine' : ''), { type: 'button', role: 'option', 'data-id': id, 'aria-selected': String(id === cur), 'aria-label': LS.heroes[id].name + (own ? `, level ${q.lv}` + (S.d.hero === id ? ', chosen' : '') + (q.free > 0 ? ', ' + plural(q.free, 'point') + ' to spend' : '') + (q.open > 0 ? ', a talent to choose' : '') : ', locked'), onclick: () => { sfx('tap'); show(id); } },
        ui.heroPic(id, 4.3, own ? {} : { flat: '#0c0910' }), h('b.nm2', short(id)), own ? h('i.lvl', q.lv) : ui.icon('lock', 1.5), todo && h('i.dot'));
    }));
    draw(); const sheet = ui.sheet('hall', done ? 'Who fights for you?' : 'The hero hall', [grid, stage, facts], { onclose: done || (() => app.refresh()) }); show(cur);
    const mine = grid.querySelector('.mine'); if (mine) mine.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };
})();
