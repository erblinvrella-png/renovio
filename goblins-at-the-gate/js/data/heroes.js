/* Fifteen heroes. Each has one ability to press, one habit that always works, and one move of their own to learn.
   Heroes keep what they learn: every battle brings experience, every level a skill point, and every skill has four ranks. At some levels they choose a talent (data/talents.js).
   v holds the numbers by rank (first entry: not improved yet), and the texts take them from there, so both always agree:
   {t} is the number, {t%} the same as a percentage, {dmg*} a number that grows with the hero, {n:rat} "1 rat" or "3 rats". */
(function () {
  'use strict';
  LS.heroOrder = ['maren', 'wren', 'barley', 'ottoline', 'isolde', 'goran', 'pip', 'vesna', 'granny', 'piper', 'bruna', 'tock', 'cinder', 'sable', 'alder'];
  LS.heroes = {
    maren: { name: 'Maren Oakhand', title: 'Shield of Aldermark', role: 'Guardian', hp: 260, armour: .4, dmg: [14, 20], rate: 1.0, speed: 82, kind: 'phys', diff: 1,
      ability: { name: 'Hold the Line', cd: 22, v: { t: [6, 7, 8, 10, 12], heal: [.25, .3, .35, .45, .6] }, desc: 'For {t} s Maren and every soldier near her take 70% less damage. She heals {heal%} of her health.' },
      habit: { name: 'Shield Bash', v: { n: [4, 4, 3, 3, 2], stun: [1.4, 1.8, 1.8, 2.2, 2.4] }, desc: 'Every {n} hits, one stuns for {stun} s.' },
      own: { name: 'Flying Shield', v: { every: [0, 10, 9, 8, 7], n: [0, 3, 4, 5, 6], dmg: [0, 30, 48, 72, 105] }, desc: 'Every {every} s she throws her shield. It bounces through {n} enemies for {dmg*} damage each.' },
      bio: 'Turned down a knighthood twice. The helmet did not fit.' },
    wren: { name: 'Wren Fletcher', title: 'Eyes of the Elderwood', role: 'Archer', hp: 150, armour: .05, dmg: [11, 16], rate: .85, range: 185, speed: 92, kind: 'phys', diff: 1,
      ability: { name: 'Arrow Rain', cd: 18, v: { n: [18, 21, 25, 30, 36], dmg: [15, 18, 21, 25, 30] }, desc: '{n} arrows pour onto the thickest crowd nearby, {dmg*} damage each.' },
      habit: { name: 'Hobbling Shot', v: { slow: [.25, .3, .36, .44, .52] }, desc: 'Every arrow slows by {slow%}.' },
      own: { name: 'Split Shot', v: { every: [0, 7, 6.5, 6, 5.5], n: [0, 3, 4, 6, 8], k: [0, 1.2, 1.4, 1.6, 1.8] }, desc: 'Every {every} s she looses {n} arrows at once, each {k} times as strong.' },
      bio: 'Can take an apple off a branch without waking the bird on it.' },
    barley: { name: 'Brother Barley', title: 'Keeper of the cask', role: 'Healer', hp: 230, armour: .2, dmg: [13, 19], rate: 1.15, speed: 76, kind: 'phys', diff: 1,
      ability: { name: 'Open the Cask', cd: 20, v: { heal: [.5, .6, .75, 1, 1], slow: [.45, .5, .55, .62, .72] }, desc: 'Heals everyone near him by {heal%}, and spills an ale puddle that slows enemies by {slow%}.' },
      habit: { name: 'Good Company', v: { heal: [5, 8, 11, 15, 20] }, desc: 'Soldiers near him heal {heal*} health a second, even while fighting.' },
      own: { name: 'Last Round', v: { every: [0, 10, 9, 8, 7], dmg: [0, 38, 60, 90, 130], slow: [0, .35, .4, .5, .6] }, desc: 'Every {every} s he slams the cask down: {dmg*} damage to everyone around, and {slow%} slower for a while.' },
      bio: 'Took a vow of silence once. It lasted until lunch.' },
    ottoline: { name: 'Ottoline Spark', title: 'Mostly fireproof', role: 'Gunner', hp: 160, armour: .1, dmg: [14, 22], rate: 1.2, range: 150, speed: 84, kind: 'blast', diff: 2,
      ability: { name: 'Powder Keg', cd: 16, v: { dmg: [125, 155, 190, 240, 305], stun: [1, 1.2, 1.5, 1.8, 2.2] }, desc: 'Rolls a keg into the crowd: {dmg*} damage in a very large bang, and {stun} s of seeing stars.' },
      habit: { name: 'Double Load', v: { n: [5, 5, 4, 4, 3], k: [1.7, 2.1, 2.1, 2.6, 2.9] }, desc: 'Every {n} shots, one sprays everything in front of her, {k} times as strong.' },
      own: { name: 'Hot Potato', v: { every: [0, 9, 8, 7, 6], n: [0, 3, 4, 5, 6], dmg: [0, 34, 50, 72, 102] }, desc: 'Every {every} s she tosses a small bomb that hops on and goes off {n} times, {dmg*} damage each.' },
      bio: 'Her eyebrows are drawn on. Please don\u2019t mention it.' },
    isolde: { name: 'Isolde Lampwright', title: 'Lighter of marsh lamps', role: 'Mage', hp: 145, armour: 0, dmg: [13, 19], rate: 1.25, range: 165, speed: 80, kind: 'magic', diff: 2,
      ability: { name: 'Will-o\u2019-Wisps', cd: 17, v: { n: [6, 7, 8, 10, 12], dmg: [42, 48, 55, 64, 76] }, desc: '{n} wisps fly out, find their own enemies and set them alight, {dmg*} damage each.' },
      habit: { name: 'Kindle', v: { dps: [6, 9, 12, 16, 21] }, desc: 'Her hits keep burning for 3 s, {dps*} damage a second.' },
      own: { name: 'Ring of Fire', v: { every: [0, 10, 9, 8, 7], dmg: [0, 34, 54, 82, 120] }, desc: 'Every {every} s, when enemies come close, a ring of fire rolls out from her: {dmg*} damage to all of them.' },
      bio: 'Keeps a flame that has never gone out. It has opinions.' },
    goran: { name: 'Goran Anvil', title: 'Smith of Twinford', role: 'Tower smith', hp: 280, armour: .3, dmg: [22, 33], rate: 1.45, speed: 68, kind: 'phys', diff: 2,
      ability: { name: 'Stoke the Forges', cd: 28, v: { t: [8, 9, 10, 12, 14], k: [.55, .6, .65, .75, .9] }, desc: 'Every tower around him works {k%} faster for {t} s.' },
      habit: { name: 'Anvil Blow', v: { k: [1.3, 1.5, 1.8, 2.2, 2.7], stun: [.8, 1, 1.2, 1.5, 1.8] }, desc: 'Every third hit shakes the ground: {k} times the damage to everyone close, and {stun} s of stun.' },
      own: { name: 'Crack in the Road', v: { every: [0, 11, 10, 9, 8], dmg: [0, 55, 85, 130, 190] }, desc: 'Every {every} s he splits the road open in front of him: {dmg*} damage to everyone standing there.' },
      bio: 'Says little. Fixes everything.' },
    pip: { name: 'Pip Gosling', title: 'And Duchess, a young griffin', role: 'Skirmisher', hp: 190, armour: .15, dmg: [15, 21], rate: .7, speed: 150, kind: 'phys', glide: true, diff: 2,
      ability: { name: 'Screech!', cd: 18, v: { t: [1.9, 2.3, 2.7, 3.3, 4], dmg: [22, 32, 44, 60, 82] }, desc: 'Duchess screeches: {dmg*} damage, and enemies around them run back down the road for {t} s.' },
      habit: { name: 'Off the Path', v: { k: [2, 2.3, 2.6, 3.1, 3.8] }, desc: 'Goes straight over any ground, and hits wounded enemies {k} times as hard.' },
      own: { name: 'Pounce', v: { every: [0, 9, 8, 7, 6], k: [0, 2.4, 3, 3.8, 4.8] }, desc: 'Every {every} s Duchess leaps on an enemy up to 170 paces away, even a flying one, and hits {k} times as hard.' },
      bio: 'Pip is nine. Duchess is in charge.' },
    vesna: { name: 'Vesna Skye', title: 'Falconer of Gravemoor', role: 'Falconer', hp: 155, armour: .05, dmg: [12, 18], rate: .95, range: 195, speed: 88, kind: 'phys', diff: 2,
      ability: { name: 'Stoop', cd: 20, v: { dmg: [270, 330, 400, 500, 640] }, desc: 'Her falcon dives on the strongest enemy anywhere on the map for {dmg*} damage.' },
      habit: { name: 'Sharp Eyes', v: { far: [.12, .15, .19, .24, .3], k: [1.7, 1.9, 2.2, 2.6, 3.1] }, desc: 'Towers near her see {far%} farther. She hits flyers {k} times as hard.' },
      own: { name: 'Frost Arrow', v: { every: [0, 8, 7, 6, 5.5], dmg: [0, 40, 60, 92, 136], t: [0, 1.2, 1.5, 2, 2.5] }, desc: 'Every {every} s one arrow brings the winter: {dmg*} damage, and everyone near the target freezes for {t} s.' },
      bio: 'The falcon\u2019s name is a secret between the two of them.' },
    granny: { name: 'Granny Thistle', title: 'Herbs, cures, grudges', role: 'Hex-weaver', hp: 165, armour: 0, dmg: [13, 19], rate: 1.2, range: 150, speed: 66, kind: 'magic', diff: 3,
      ability: { name: 'Hen Hex', cd: 24, v: { n: [4, 5, 6, 8, 11], t: [7, 7.5, 8, 9, 10] }, desc: 'Up to {n} enemies become harmless hens for {t} s, and take half as much damage again.' },
      habit: { name: 'Nettle Brew', v: { dps: [9, 12, 16, 21, 27] }, desc: 'Her flasks leave a poison that ignores armour, {dps*} damage a second.' },
      own: { name: 'Bramble Patch', v: { every: [0, 12, 11, 10, 9], dps: [0, 13, 20, 30, 43] }, desc: 'Every {every} s brambles shoot up under the thickest crowd. They hold on and scratch for {dps*} damage a second.' },
      bio: 'Knows what you did. Has soup on.' },
    piper: { name: 'Corvin Reed', title: 'The piper', role: 'Trickster', hp: 160, armour: .05, dmg: [16, 23], rate: 1.0, range: 160, speed: 92, kind: 'magic', diff: 3,
      ability: { name: 'Backwards Tune', cd: 26, v: { t: [3.5, 4, 4.6, 5.5, 6.6] }, desc: 'Everyone in earshot walks backwards for {t} s, wondering why.' },
      habit: { name: 'Lullaby', v: { p: [.2, .25, .3, .37, .45], t: [2, 2.2, 2.5, 3, 3.5] }, desc: '{p%} of his hits put the enemy to sleep for {t} s.' },
      own: { name: 'Old Friends', v: { every: [0, 11, 10, 9, 8], n: [0, 4, 5, 7, 9], dmg: [0, 24, 34, 46, 62] }, desc: 'Every {every} s he whistles for {n} rats. Each one bites somebody for {dmg*} damage.' },
      bio: 'Paid once to lead the rats away. They write to him.' },
    bruna: { name: 'Bruna', title: 'Retired dancing bear', role: 'Brawler', hp: 340, armour: .15, dmg: [22, 32], rate: 1.15, speed: 80, kind: 'phys', diff: 2,
      ability: { name: 'Roar', cd: 22, v: { stun: [2, 2.3, 2.6, 3.2, 3.9], t: [6, 7, 8, 10, 12] }, desc: 'Stuns everyone around her for {stun} s, then she fights 60% faster for {t} s.' },
      habit: { name: 'Big Paws', v: { n: [3, 3, 4, 5, 6], heal: [.014, .019, .024, .03, .038] }, desc: 'Swipes up to {n} enemies at once, and heals {heal%} of her health every second.' },
      own: { name: 'Belly Flop', v: { every: [0, 11, 10, 9, 8], dmg: [0, 55, 85, 125, 180] }, desc: 'Every {every} s she jumps right into the crowd and lands on it: {dmg*} damage to everyone underneath.' },
      bio: 'Left the circus. Kept the hat.' },
    tock: { name: 'Tock', title: 'The clockwork guard', role: 'Timekeeper', hp: 290, armour: .5, dmg: [27, 39], rate: 1.2, speed: 64, kind: 'phys', diff: 3,
      ability: { name: 'Stop the Clock', cd: 32, v: { t: [4, 4.6, 5.3, 6.2, 7.3] }, desc: 'Every enemy on the map freezes for {t} s.' },
      habit: { name: 'Wound Up', v: { wait: [60, 50, 40, 30, 22], heal: [.5, .6, .7, .85, 1] }, desc: 'When he falls, he winds himself up and rises again with {heal%} of his health. Works every {wait} s.' },
      own: { name: 'Quarter Past', v: { every: [0, 9, 8, 7, 6], dmg: [0, 44, 68, 100, 145] }, desc: 'Every {every} s he spins once around with the lance out: {dmg*} damage to everyone in reach.' },
      bio: 'Struck twelve for a hundred years. Now he strikes goblins.' },
    cinder: { name: 'Cinder', title: 'Hatched in the castle kitchen', role: 'Dragon', hp: 165, armour: .15, dmg: [13, 19], rate: 1.15, range: 150, speed: 128, kind: 'magic', glide: true, fly: true, diff: 2,
      ability: { name: 'Bonfire', cd: 19, v: { dmg: [75, 95, 120, 155, 200], dps: [18, 24, 31, 40, 52] }, desc: 'Sets the road on fire: {dmg*} damage at once, and {dps*} a second to everyone who walks through the flames.' },
      habit: { name: 'Hot Breath', v: { r: [30, 34, 39, 46, 54], k: [.5, .6, .7, .85, 1] }, desc: 'Flies above it all, so only thrown things can hurt it. Every flame also hurts whoever stands beside the target, {k%} as much.' },
      own: { name: 'Fireball', v: { every: [0, 8, 7, 6, 5], dmg: [0, 60, 92, 140, 205] }, desc: 'Every {every} s it coughs up a real fireball: {dmg*} damage to a whole group.' },
      bio: 'Was meant to be an omelette. Everyone is glad it isn\u2019t.' },
    sable: { name: 'Sable Nightfall', title: 'Nobody saw a thing', role: 'Shadow blade', hp: 185, armour: .1, dmg: [11, 16], rate: .55, speed: 122, kind: 'phys', diff: 3,
      ability: { name: 'Lights Out', cd: 21, v: { n: [6, 7, 9, 12, 15], dmg: [55, 65, 78, 95, 116] }, desc: 'She vanishes and strikes {n} times out of the dark, {dmg*} damage a strike. Nothing can touch her meanwhile.' },
      habit: { name: 'First Cut', v: { k: [2.5, 3, 3.6, 4.5, 5.6] }, desc: 'Hits {k} times as hard on an enemy nobody has hurt yet.' },
      own: { name: 'Handful of Knives', v: { every: [0, 6.5, 6, 5.5, 5], n: [0, 3, 4, 5, 7], dmg: [0, 22, 32, 45, 61] }, desc: 'Every {every} s she throws {n} knives, flyers included, {dmg*} damage each.' },
      bio: 'Used to steal from the king. Found the pay was better inside.' },
    alder: { name: 'Alder', title: 'Oldest guard in the kingdom', role: 'Warden', hp: 420, armour: .25, dmg: [28, 42], rate: 1.7, speed: 54, kind: 'phys', diff: 2,
      ability: { name: 'Deep Roots', cd: 26, v: { t: [2.6, 3.1, 3.7, 4.6, 5.6], dmg: [40, 58, 78, 105, 140] }, desc: 'Roots break out of the ground and hold everyone around him for {t} s, {dmg*} damage each.' },
      habit: { name: 'Old Bark', v: { heal: [.01, .014, .018, .024, .031], back: [.3, .4, .5, .7, .95] }, desc: 'Heals {heal%} of his health every second. Whoever hits him gets {back%} of it back.' },
      own: { name: 'Saplings', v: { every: [0, 15, 14, 13, 12], n: [0, 1, 2, 3, 4] }, desc: 'Every {every} s he plants {n:sapling} to hold the road beside him for a while.' },
      bio: 'Stood still for four hundred years. Then he changed his mind.' }
  };
  LS.heroStart = ['maren', 'wren', 'barley'];
  LS.heroKey = { cinder: { stars: 12 }, sable: { floor: 4 } };     // the others join after a won level, see levels.js

  /* ---- Getting stronger ---- */
  LS.heroXP = [0, 450, 1200, 2400, 4200, 7000, 11000, 16500, 24000, 34000, 46000, 61000, 80000, 104000, 134000];
  LS.bench = .35;                                               // what the heroes who stayed at home learn from every battle
  LS.heroTop = LS.heroXP.length;                                // the last level
  LS.trainings = [0, .09, .18, .3, .44];                             // the fourth skill: more health, harder hits
  LS.ranks = 4;                                                 // how often a skill can be improved
  LS.heroPower = (lv, training = 0) => (1 + .13 * Math.min(9, lv - 1) + .08 * Math.max(0, lv - 10)) * (1 + LS.trainings[training]);
  LS.heroLevel = xp => { let l = 1; while (l < LS.heroTop && xp >= LS.heroXP[l]) l++; return l; };
  /* How much of the way to the next level is done, 0 to 1 */
  LS.heroPart = xp => { const l = LS.heroLevel(xp); return l >= LS.heroTop ? 1 : (xp - LS.heroXP[l - 1]) / (LS.heroXP[l] - LS.heroXP[l - 1]); };
  /* Gear gets better twice: which drawing goes with a level */
  LS.heroLook = (id, lv) => id + (lv >= 8 ? 2 : lv >= 4 ? 1 : '');
  LS.skillParts = ['ability', 'habit', 'own', 'training'];
  /* The numbers of one skill at one rank */
  LS.skill = (id, part, rank) => { const v = LS.heroes[id][part].v, o = {}; for (const k in v) o[k] = v[k][rank]; return o; };
  const plain = n => String(Math.round(n * 100) / 100), shown = (n, p, k) => p[0] === ':' ? plain(n) + ' ' + p.slice(1) + (n === 1 ? '' : 's') : p === '%' ? Math.round(n * 1000) / 10 + '%' : p === '*' ? plain(Math.round(n * k)) : plain(n);
  /* The text of a skill in pieces, for a hero of strength k (see heroPower): words, and pairs [the number now, the number one rank further up].
     A * marks the numbers that grow with the hero. */
  LS.skillBits = (id, part, rank, k = 1) => {
    const S = part === 'training' ? { desc: '+{all%} health and damage.', v: { all: LS.trainings } } : LS.heroes[id][part], up = Math.min(LS.ranks, rank + 1), out = []; let i = 0;
    S.desc.replace(/\{(\w+)([%*]|:\w+|)\}/g, (m, q, p, at) => { out.push(S.desc.slice(i, at), [shown(S.v[q][rank], p, k), shown(S.v[q][up], p, k)]); i = at + m.length; }); out.push(S.desc.slice(i)); return out;
  };
  LS.skillText = (id, part, rank, k = 1) => LS.skillBits(id, part, rank, k).map(q => Array.isArray(q) ? q[0] : q).join('');
})();
