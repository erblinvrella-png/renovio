/* Talents. At level 3, 6, 9 and 12 a hero chooses one of two; the choice may be changed between two battles, as often as you like.
   fx is added up by LS.talentFx: armour, hp, dmg, rate, speed, range: a part more; ready, own, back: a part sooner; the rest is read where it happens (sim/battle.js, sim/heroes.js). */
(function () {
  'use strict';
  const t = (name, icon, text, fx) => ({ name, icon, text, fx });
  LS.talentAt = [3, 6, 9, 12];
  LS.talents = {
    armour: t('Iron Skin', 'shield', '12% more armour', { armour: .12 }),
    hp: t('Stout Heart', 'heart', '20% more health', { hp: .2 }),
    rate: t('Quick Hands', 'whirl', 'Attacks 18% faster', { rate: .18 }),
    speed: t('Long Stride', 'boot', '30% faster on the road', { speed: .3 }),
    wind: t('Second Wind', 'gale', 'Badly wounded, once a minute: half of the health comes back', { wind: .5 }),
    rage: t('Battle Rage', 'axe', 'Below half of the health hits 45% harder', { rage: .45 }),
    mentor: t('Born Leader', 'flag', 'Soldiers nearby hit 30% harder', { mentor: .3 }),
    mason: t('Friend of Towers', 'up', 'Towers nearby work 10% faster', { mason: .1 }),
    bounty: t('Bounty Hunter', 'coin', 'Whoever this hero brings down pays 3 coins more', { bounty: 3 }),
    giant: t('Giant Slayer', 'giant', '40% more damage to giants and bosses', { giant: .4 }),
    sky: t('Sky Watch', 'wing', '45% more damage to flyers', { sky: .45 }),
    back: t('Tough as Boots', 'clock', 'Back on the road 40% sooner after a fall', { back: .4 }),
    crit: t('Lucky Hand', 'mark', 'One hit in seven counts double', { crit: .143 }),
    leech: t('Grim Harvest', 'hungry', 'Heals by 12% of all damage done', { leech: .12 }),
    range: t('Long Sight', 'ring', '15% more range', { range: .15 }),
    ready: t('Always Ready', 'light', 'The ability is ready 18% sooner', { ready: .18 }),
    echo: t('Once More', 'undo', 'One time in four the ability is ready again at once', { echo: .25 }),
    thorns: t('Thorny', 'spikes', 'Throws back 30% of every blow', { thorns: .3 }),
    learn: t('Good Memory', 'book', '25% more experience', { learn: .25 }),
    chill: t('Cold Touch', 'slow', 'Hits slow by 20%', { chill: .2 }),
    sunder: t('Armour Breaker', 'melt', 'Hits break 20% of armour and ward for 3 s', { sunder: .2 }),
    last: t('Last Word', 'blast', 'Whoever brings this hero down regrets it: a blow to everyone close', { last: 4 }),
    own: t('Restless', 'star2', 'The skill that works by itself comes 25% sooner', { own: .25 })
  };
  LS.heroTalents = {
    maren: [['armour', 'mentor'], ['speed', 'wind'], ['thorns', 'own'], ['hp', 'last']],
    wren: [['range', 'crit'], ['speed', 'sky'], ['own', 'bounty'], ['ready', 'sunder']],
    barley: [['mentor', 'hp'], ['mason', 'wind'], ['ready', 'thorns'], ['echo', 'back']],
    ottoline: [['range', 'sunder'], ['bounty', 'speed'], ['own', 'giant'], ['echo', 'last']],
    isolde: [['range', 'rage'], ['ready', 'learn'], ['own', 'leech'], ['echo', 'giant']],
    goran: [['mason', 'armour'], ['speed', 'hp'], ['giant', 'thorns'], ['ready', 'last']],
    pip: [['crit', 'sky'], ['bounty', 'leech'], ['own', 'rage'], ['echo', 'back']],
    vesna: [['sky', 'range'], ['bounty', 'mason'], ['own', 'crit'], ['ready', 'giant']],
    granny: [['range', 'leech'], ['chill', 'learn'], ['own', 'ready'], ['echo', 'sunder']],
    piper: [['range', 'chill'], ['speed', 'bounty'], ['own', 'rate'], ['echo', 'ready']],
    bruna: [['rage', 'hp'], ['leech', 'speed'], ['own', 'thorns'], ['ready', 'last']],
    tock: [['armour', 'rate'], ['speed', 'giant'], ['own', 'mentor'], ['ready', 'echo']],
    cinder: [['range', 'crit'], ['sky', 'sunder'], ['own', 'leech'], ['ready', 'giant']],
    sable: [['crit', 'leech'], ['bounty', 'rage'], ['own', 'giant'], ['echo', 'back']],
    alder: [['thorns', 'mentor'], ['speed', 'armour'], ['own', 'wind'], ['ready', 'last']]
  };
  /* What a hero of this level has chosen, added up. tal: for each of the four, 0 nothing yet, 1 the first, 2 the second */
  LS.talentFx = (id, tal = [], lv = 99) => { const fx = {}; LS.heroTalents[id].forEach((q, i) => { const k = q[(tal[i] || 0) - 1]; if (k && lv >= LS.talentAt[i]) for (const f in LS.talents[k].fx) fx[f] = (fx[f] || 0) + LS.talents[k].fx[f]; }); return fx; };
})();
