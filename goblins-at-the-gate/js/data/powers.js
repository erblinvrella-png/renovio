/* Eight powers of the king, and three of them come along into a battle. Runes pay for them: some of the powers have to be learned first, and each has five levels.
   The third and the fifth level are a choice between two; it may be changed whenever you like.
   base: the numbers of level one. They grow with the road the hero has come (LS.powerMight): the same call is worth more at the last gate than at the first.
   aim: road (a place on the road), spot (any place), all (it works everywhere at once); none: what is said when there is nothing to do. r: how wide it reaches. wait: seconds until it can be used for the first time. */
(function () {
  'use strict';
  const step = (name, text, fx) => ({ name, text, fx }), soon = name => step(name, 'Ready 20% sooner', { soon: .2 });
  LS.powerOrder = ['militia', 'meteors', 'frost', 'bolts', 'dawn', 'wall', 'horn', 'gale'];
  LS.powerMost = 3;                                              // so many come along
  LS.powerFirst = ['militia', 'meteors', 'frost'];               // everybody knows these, and whoever has not chosen takes them
  LS.powerTop = 5;
  LS.powerLearn = 3;                                             // runes for a new power
  LS.powerCost = [0, 2, 4, 5, 8];                                // runes for level one to five
  LS.powers = {
    militia: {
      name: 'Militia', aim: 'road', r: 30, cd: 15, wait: 0, ask: 'Pick a spot on the road for the militia.', short: 'Men who block the road',
      text: '{men!} men from the villages hold the road for {life} s.', base: { men: 2, hp: 60, dmg: [3, 6], armour: .1, life: 20 },
      steps: [
        step('Bread and Boots', '25% more health and damage', { hp: .25, dmg: .25 }),
        [step('The Neighbours', 'A third man comes along', { men: 1 }), step('Old Soldiers', '60% more health, and mail shirts', { hp: .6, armour: .2 })],
        soon('Ready and Waiting'),
        [step('The Captain', 'A captain leads them. He is twice as strong and hits three at once', { captain: 1 }), step('Until Nightfall', 'They stay 12 s longer', { life: 12 })]]
    },
    meteors: {
      name: 'Fire Rain', aim: 'spot', r: 92, cd: 62, wait: 12, ask: 'Pick a spot for the fire rain.', short: 'Burning rocks on any spot',
      text: '{n!} burning rocks fall on any spot, {dmg} damage each. Flyers are not safe either.', base: { n: 7, dmg: 54, burn: 6, burnT: 1.6, r: 92, splash: 54 },
      steps: [
        step('Bigger Rocks', '25% more damage', { dmg: .25 }),
        [step('And More of Them', 'Ten rocks instead of seven', { n: 3 }), step('Scorched Earth', 'The ground burns 4 s longer', { burnT: 4 })],
        soon('Low Clouds'),
        [step('The Last Rock', 'One huge rock comes at the end, three times as strong', { last: 3 }), step('Open Sky', '35% wider, and every rock stuns for half a second', { r: .35, stun: .5 })]]
    },
    frost: {
      name: 'Killing Frost', aim: 'spot', r: 110, cd: 45, wait: 10, ask: 'Pick a spot for the frost.', short: 'Freezes a whole crowd',
      text: 'Everyone in a wide circle freezes for {t} s. Bosses not as long.', base: { r: 110, t: 3 },
      steps: [
        step('Hard Winter', 'Freezes 0.8 s longer', { t: .8 }),
        [step('Wide Winter', 'The circle is a third wider', { r: .33 }), step('Thin Ice', 'The frozen take 25% more damage from everyone', { frail: .25 })],
        soon('Early Snow'),
        [step('Shatter', 'Whoever dies frozen bursts, and hurts everyone close', { burst: .35 }), step('Cold Feet', 'When they thaw they walk 40% slower for 5 s', { slow: .4 })]]
    },
    bolts: {
      name: 'Thunderstorm', aim: 'all', cd: 50, wait: 12, none: 'There is nobody to strike yet.', short: 'Strikes the strongest, wherever they are',
      text: 'Lightning strikes the {n#} strongest enemies, wherever they are, for {dmg} damage each.', base: { n: 5, dmg: 105 },
      steps: [
        step('Black Clouds', '25% more damage', { dmg: .25 }),
        [step('Long Storm', 'Eight bolts instead of five', { n: 3 }), step('Thunderclap', 'Every bolt stuns for 1.5 s', { stun: 1.5 })],
        soon('Heavy Air'),
        [step('Forked Lightning', 'Every bolt leaps on to two more enemies', { leap: 2 }), step('First Strike', 'The first bolt is four times as strong', { first: 4 })]]
    },
    dawn: {
      name: 'Light of Dawn', aim: 'all', cd: 40, wait: 6, none: 'Nobody is there to heal.', short: 'Heals everyone who fights for you',
      text: 'Hero and soldiers heal by {heal%}, and hit {k%} harder for {t} s.', base: { heal: .4, k: .3, t: 8 },
      steps: [
        step('Clear Morning', 'Heals by 60%', { heal: .2 }),
        [step('Stand Up!', 'Whoever has fallen comes back at once', { rise: 1 }), step('Blinding', 'Enemies close to your soldiers are stunned for 1.2 s', { stun: 1.2 })],
        soon('Early Light'),
        [step('Shelter', 'For those 8 s they take only half of the damage', { ward: .5 }), step('Hope', 'One lost life comes back, three times in a battle', { life: 1 })]]
    },
    wall: {
      name: 'Stone Wall', aim: 'road', r: 46, cd: 40, wait: 6, ask: 'Pick a spot on the road for the wall.', short: 'Closes the road for a while',
      text: 'Standing stones close the road for {t} s, or until they are broken.', base: { hp: 260, t: 10, armour: .2 },
      steps: [
        step('Thick Stones', '50% more health', { hp: .5 }),
        [step('Iron Spikes', 'Whoever strikes it takes half of the blow', { spikes: .5 }), step('Old Masonry', 'Stands 8 s longer', { t: 8 })],
        soon('Quarrymen'),
        [step('Rockfall', 'When it goes, it goes down on everyone in front of it', { fall: 130 }), step('Twice as Safe', 'A second wall behind the first', { two: 1 })]]
    },
    horn: {
      name: 'Horn of the King', aim: 'all', cd: 50, wait: 10, none: 'There is no tower to hear it yet.', short: 'All towers work faster',
      text: 'All towers work {k%} faster for {t} s.', base: { k: .4, t: 8 },
      steps: [
        step('Silver Mouthpiece', '55% faster', { k: .15 }),
        [step('Long Breath', '4 s longer', { t: 4 }), step('Open Up!', 'Towers that have been shut open again, and nobody can shut them meanwhile', { free: 1 })],
        soon('Answering Horns'),
        [step('Strike Hard', 'Towers also hit 20% harder', { brave: .2 }), step('All Together', 'Hero and soldiers fight 60% faster too', { fury: 1 })]]
    },
    gale: {
      name: 'North Wind', aim: 'spot', r: 150, cd: 40, wait: 10, ask: 'Pick a spot for the wind.', none: 'There is nobody to blow away yet.', short: 'Blows everyone back down the road',
      text: 'Blows everyone in a wide circle far back down the road. Bosses only a little.', base: { r: 150, push: 125 },
      steps: [
        step('Storm Warning', 'Blows them 40% further', { push: .4 }),
        [step('Downdraught', 'Flyers fall, and stay on the ground for 3 s', { down: 3 }), step('Headwind', 'Afterwards they walk 35% slower for 4 s', { slow: .35 })],
        soon('Changing Weather'),
        [step('Hailstones', 'And {hail} damage to each of them', { hail: 75 }), step('Everywhere', 'Reaches the whole map, but only half as far', { all: 1 })]]
    }
  };
  const PART = new Set(['hp', 'dmg', 'r', 'push']), GROW = new Set(['hp', 'dmg', 'burn', 'fall', 'hail']);
  LS.powerMight = m => 1 + .213 * m;
  /* One step of a power, with the choice made: i counts from level two */
  LS.powerStep = (id, i, pick = 0) => { const q = LS.powers[id].steps[i]; return Array.isArray(q) ? q[pick] : q; };
  /* The numbers of a power. q: [level, choice at three, choice at five]; might: how far down the road we are */
  LS.powerStats = function (id, q = [1, 0, 0], might = 0) {
    const P = LS.powers[id], v = { ...P.base, soon: 0 }, k = LS.powerMight(might), up = (a, n) => Array.isArray(a) ? a.map(x => x * n) : a * n;
    for (let i = 0; i < q[0] - 1; i++) { const fx = LS.powerStep(id, i, i === 1 ? q[1] : q[2]).fx; for (const f in fx) v[f] = PART.has(f) ? up(v[f], 1 + fx[f]) : (v[f] || 0) + fx[f]; }
    for (const f in v) if (GROW.has(f)) v[f] = up(v[f], k); v.cd = P.cd * (1 - v.soon); return v;
  };
  /* Its text, with the numbers that hold here. {t}: the number itself, {k%}: a part, {n#}: as a word, {n!}: as a word that begins a sentence */
  const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  LS.powerText = (text, v) => text.replace(/\{(\w+)([%#!]?)\}/g, (m, k, how) => { const n = v[k] || 0, word = WORDS[Math.round(n)] || String(Math.round(n)); return how === '%' ? Math.round(n * 100) + '%' : how === '#' ? word : how === '!' ? word[0].toUpperCase() + word.slice(1) : String(n < 10 ? Math.round(n * 10) / 10 : Math.round(n)); });
  /* Runes: every won level pays once, more for more stars; the rest comes from playing again and from the dungeon */
  LS.runesFor = stars => stars > 0 ? 3 + stars : 0;
  LS.powerSpent = (id, q) => (LS.powerFirst.includes(id) ? 0 : LS.powerLearn) + LS.powerCost.slice(0, q[0]).reduce((n, c) => n + c, 0);
  LS.powerAll = LS.powerOrder.reduce((n, id) => n + LS.powerSpent(id, [LS.powerTop]), 0); // for every level of every power
})();
