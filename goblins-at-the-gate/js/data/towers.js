/* Twelve kinds of tower, and five of them come along into a battle. Each has three levels, then one of two masteries with two abilities of three ranks.
   best: what it is good against; good: the same as traits of the enemies (LS.suits), or their names; tags: what it does, in one word each; line: a mastery in a few words; flag: its men have a place to stand. */
(function () {
  'use strict';
  const C = [130, 110, 110], pct = v => Math.round(v * 100) + '%';
  /* An ability: numbers per rank, and the sentence that shows them */
  const skill = (name, icon, cost, nums, desc) => ({ name, icon, cost, ...nums, desc: r => desc(r, nums) });
  LS.towerOrder = ['archer', 'sword', 'magic', 'powder', 'frost', 'ballista', 'hammer', 'flame', 'thorn', 'crypt', 'griffin', 'drum'];
  LS.towerMost = 5;                                              // so many kinds come along
  LS.towerFirst = ['archer', 'sword', 'magic', 'powder', 'frost']; // whoever has not chosen yet takes these
  LS.towers = {
    archer: {
      name: 'Archer Tower', short: 'Archers', role: 'Fast arrows. Hits ground and air.', best: 'Good against small, quick enemies and flyers.', good: ['small', 'quick', 'wing'], tags: ['single', 'air'], air: true,
      lv: [
        { cost: 70, range: 158, dmg: [5, 8], rate: .60 },
        { cost: 105, range: 170, dmg: [9, 13], rate: .54 },
        { cost: 155, range: 184, dmg: [15, 21], rate: .48 }],
      mastery: [
        { id: 'hawk', name: 'Hawk\u2019s Nest', line: 'One marksman who sees very far', cost: 250, range: 250, dmg: [62, 88], rate: 1.12, pierce: .5, crit: .22, desc: 'One sharp-eyed marksman. Very long reach, and bolts that punch through half of any armour.',
          skills: [skill('Hunter\u2019s Mark', 'mark', C, { v: [.12, .22, .32] }, (r, n) => `Every hit marks the enemy for 4 s. It takes ${pct(n.v[r])} more damage from everyone.`),
            skill('Hawk Strike', 'hawk', [140, 120, 120], { v: [120, 200, 300], every: [12, 10, 8] }, (r, n) => `Every ${n.every[r]} s the hawk dives on the strongest enemy in range for ${n.v[r]} damage.`)] },
        { id: 'volley', name: 'Volley Tower', line: 'Five bolts at once', cost: 240, range: 192, dmg: [15, 21], rate: .82, fan: 5, desc: 'Three crossbows loose five bolts at once, spread over the crowd.',
          skills: [skill('Barbed Bolts', 'barb', [120, 100, 100], { v: [6, 10, 15] }, (r, n) => `Bolts leave barbs that hurt for ${n.v[r]} a second, for 3 s.`),
            skill('Arrow Storm', 'rain', [140, 120, 120], { v: [14, 22, 32], every: [14, 12, 10] }, (r, n) => `Every ${n.every[r]} s arrows pour onto the thickest crowd, ${n.v[r]} damage each.`)] }]
    },
    sword: {
      name: 'Barracks', short: 'Swordsmen', role: 'Three swordsmen who block the road.', best: 'Good at holding enemies where your towers can reach them.', good: ['fast', 'mimic', 'necro'], tags: ['block', 'ground'], air: false, flag: true,
      lv: [
        { cost: 70, range: 165, hp: 58, dmg: [3, 5], rate: 1.0, armour: 0, back: 10 },
        { cost: 110, range: 165, hp: 100, dmg: [6, 9], rate: 1.0, armour: .15, back: 10 },
        { cost: 160, range: 170, hp: 155, dmg: [10, 15], rate: 1.0, armour: .3, back: 10 }],
      mastery: [
        { id: 'guard', name: 'Royal Shieldguard', line: 'They stand like walls', cost: 230, range: 175, hp: 265, dmg: [15, 20], rate: 1.1, armour: .55, back: 11, reflect: .2, desc: 'Tower shields and heavy plate. They stand like walls, and attackers hurt themselves.',
          skills: [skill('Spiked Shields', 'spikes', [110, 100, 100], { v: [.4, .6, .8], heal: [4, 7, 11] }, (r, n) => `Shields throw back ${pct(n.v[r])} of every blow, and guards mend ${n.heal[r]} health a second.`),
            skill('Shield Bash', 'bash', [120, 110, 110], { v: [.1, .16, .22] }, (r, n) => `${pct(n.v[r])} of their hits stun the enemy for 1.5 s.`)] },
        { id: 'great', name: 'Greatswords', line: 'Cut three with one stroke', cost: 240, range: 175, hp: 188, dmg: [23, 32], rate: 1.05, armour: .2, back: 9, sweep: 3, desc: 'Two-handed blades that cut up to three enemies with one stroke.',
          skills: [skill('Whirlwind', 'whirl', C, { v: [45, 70, 95], every: [6, 5, 4] }, (r, n) => `Every ${n.every[r]} s a swordsman spins and hits everything close for ${n.v[r]}.`),
            skill('Executioner', 'axe', [120, 110, 110], { v: [.12, .16, .2] }, (r, n) => `Any enemy they hit below ${pct(n.v[r])} health falls at once. Not bosses.`)] }]
    },
    magic: {
      name: 'Magic Tower', short: 'Magic', role: 'Bolts that ignore armour. Hits ground and air.', best: 'Good against armour.', good: ['armour'], tags: ['single', 'pierce', 'air'], air: true,
      lv: [
        { cost: 100, range: 148, dmg: [15, 23], rate: 1.45 },
        { cost: 155, range: 160, dmg: [33, 47], rate: 1.38 },
        { cost: 220, range: 172, dmg: [60, 82], rate: 1.3 }],
      mastery: [
        { id: 'star', name: 'Star-Caller', line: 'A beam made for bosses', cost: 330, range: 205, dps: [45, 205], ramp: 3, desc: 'A steady beam that burns hotter the longer it holds one target. Made for bosses.',
          skills: [skill('Falling Star', 'star2', [150, 130, 130], { v: [150, 240, 340], every: [13, 10, 8] }, (r, n) => `Every ${n.every[r]} s a star falls on the crowd for ${n.v[r]} damage.`),
            skill('Starlight', 'light', [140, 120, 120], { v: [.06, .1, .15] }, (r, n) => `All towers nearby work ${pct(n.v[r])} faster.`)] },
        { id: 'storm', name: 'Storm Spire', line: 'Lightning through five enemies', cost: 320, range: 188, dmg: [58, 82], rate: 1.25, chain: 5, desc: 'Lightning that leaps through five enemies.',
          skills: [skill('Static', 'static', [140, 120, 120], { v: [.5, .8, 1.1] }, (r, n) => `One strike in three stuns everything it touches for ${n.v[r]} s.`),
            skill('Thunderhead', 'cloud', [150, 130, 130], { v: [60, 95, 135], every: [15, 12, 9] }, (r, n) => `Every ${n.every[r]} s a storm cloud drops five bolts of ${n.v[r]} damage.`)] }]
    },
    powder: {
      name: 'Gunpowder Tower', short: 'Gunpowder', role: 'Big blasts on the ground. Cannot hit flyers.', best: 'Good against crowds on the road.', good: ['crowd'], tags: ['splash', 'ground'], air: false,
      lv: [
        { cost: 125, range: 162, dmg: [19, 28], rate: 2.35, splash: 50 },
        { cost: 185, range: 172, dmg: [42, 60], rate: 2.25, splash: 54 },
        { cost: 260, range: 182, dmg: [74, 104], rate: 2.15, splash: 59 }],
      mastery: [
        { id: 'rocket', name: 'Rocket Battery', line: 'Rockets that hunt flyers too', cost: 350, range: 215, dmg: [39, 55], rate: 2.6, salvo: 5, splash: 40, air: true, desc: 'Five whistling rockets that hunt their own targets, in the air as well.',
          skills: [skill('Grand Finale', 'finale', [150, 130, 130], { v: [3, 5, 8] }, (r, n) => `Every third salvo has ${n.v[r]} extra rockets.`),
            skill('The Big One', 'big', [150, 130, 130], { v: [140, 220, 320], every: [16, 13, 10] }, (r, n) => `Every ${n.every[r]} s one huge rocket blasts the crowd for ${n.v[r]}.`)] },
        { id: 'mortar', name: 'Fire Mortar', line: 'Leaves the road burning', cost: 340, range: 205, dmg: [105, 146], rate: 2.9, splash: 68, burn: 26, burnT: 4, desc: 'Heavy fire-pots that leave the road burning.',
          skills: [skill('Burning Tar', 'tar', [140, 120, 120], { v: [.25, .35, .45], t: [1, 2, 3] }, (r, n) => `Fire on the road lasts ${n.t[r]} s longer and slows by ${pct(n.v[r])}.`),
            skill('Shrapnel', 'shard', [140, 120, 120], { v: [25, 35, 45], n: [3, 5, 7] }, (r, n) => `Every shell throws ${n.n[r]} splinters at other enemies, ${n.v[r]} damage each.`)] }]
    },
    frost: {
      name: 'Frost Spire', short: 'Frost', role: 'Slows everyone it hits, and freezes some. Hits ground and air.', best: 'Good against fast enemies and big crowds.', good: ['quick', 'small'], tags: ['slow', 'air'], air: true,
      lv: [
        { cost: 90, range: 150, dmg: [6, 10], rate: 1.5, splash: 30, slow: .3, slowT: 1.8, nth: 5, freeze: .8 },
        { cost: 140, range: 161, dmg: [13, 19], rate: 1.42, splash: 33, slow: .36, slowT: 2, nth: 4, freeze: 1 },
        { cost: 200, range: 173, dmg: [24, 34], rate: 1.35, splash: 36, slow: .42, slowT: 2.2, nth: 4, freeze: 1.2 }],
      mastery: [
        { id: 'heart', name: 'Winter\u2019s Heart', line: 'A storm that never stops', cost: 310, range: 168, dmg: [15, 21], rate: 1.5, slow: .5, slowT: 1.8, desc: 'A heart of old ice. Its storm never stops, and everything within reach wades through snow at half speed.',
          skills: [skill('Deep Freeze', 'freeze', [150, 130, 130], { v: [1.2, 1.7, 2.2], every: [13, 11, 9] }, (r, n) => `Every ${n.every[r]} s everyone within reach freezes for ${n.v[r]} s.`),
            skill('Brittle', 'brittle', [140, 120, 120], { v: [.1, .17, .25] }, (r, n) => `Whoever stands in the storm takes ${pct(n.v[r])} more damage from everyone.`)] },
        { id: 'lance', name: 'Ice Lance', line: 'Freezes whom it strikes', cost: 330, range: 220, dmg: [105, 145], rate: 1.9, slow: .4, slowT: 2.6, freeze: .9, desc: 'Spears of ice as long as a man. One strikes at a time, and it freezes whom it strikes.',
          skills: [skill('Shatter', 'shatter', [150, 130, 130], { v: [.35, .5, .7] }, (r, n) => `A lance that strikes somebody who is already cold bursts: ${pct(n.v[r])} of its damage to everyone close by.`),
            skill('Long Winter', 'winter', [130, 110, 110], { v: [.4, .7, 1.1] }, (r, n) => `The frozen stay frozen ${n.v[r]} s longer.`)] }]
    },
    ballista: {
      name: 'Ballista', short: 'Ballista', role: 'Giant bolts that fly through everyone in their way. Very far. Hits ground and air.', best: 'Good against giants and armour, best along a straight road.', good: ['giant', 'armour'], tags: ['far', 'line', 'air'], air: true,
      lv: [
        { cost: 110, range: 205, dmg: [17, 25], rate: 2.6, pierce: .3, giant: .5 },
        { cost: 165, range: 218, dmg: [38, 51], rate: 2.5, pierce: .35, giant: .5 },
        { cost: 235, range: 232, dmg: [65, 87], rate: 2.4, pierce: .4, giant: .5 }],
      mastery: [
        { id: 'harpoon', name: 'Dragonslayer', line: 'Drags flyers down to the ground', cost: 340, range: 270, dmg: [190, 250], rate: 2.9, pierce: .5, giant: .5, pin: 2.2, desc: 'A harpoon on a chain for the strongest enemy in reach. It drags flyers down to the ground.',
          skills: [skill('Barbed Chain', 'chain', [140, 120, 120], { v: [12, 22, 34], pin: [.5, 1, 1.5] }, (r, n) => `Flyers stay down ${n.pin[r]} s longer, and the wound bleeds for ${n.v[r]} a second, for 4 s.`),
            skill('Giant Killer', 'giant', [150, 130, 130], { v: [.15, .3, .45] }, (r, n) => `Another ${pct(n.v[r])} more damage to giants and bosses.`)] },
        { id: 'scorpion', name: 'Scorpion Battery', line: 'Three bolts at once', cost: 330, range: 228, dmg: [48, 64], rate: 2.2, pierce: .35, giant: .25, n: 3, desc: 'Three bows on one stand. Each bolt finds its own line through the crowd.',
          skills: [skill('More Strings', 'strings', [150, 130, 130], { n: [1, 2, 3] }, (r, n) => `${n.n[r]} more ${n.n[r] > 1 ? 'bolts' : 'bolt'} with every shot.`),
            skill('Razor Heads', 'razor', [130, 110, 110], { v: [8, 13, 19] }, (r, n) => `Everyone a bolt touches bleeds for ${n.v[r]} a second, for 3 s.`)] }]
    },
    hammer: {
      name: 'Quake Hammer', short: 'Hammer', role: 'Shakes the ground all around it and stuns. Short reach, ground only.', best: 'Good against crowds, best in a narrow bend.', good: ['crowd'], tags: ['all', 'stun', 'ground'], air: false,
      lv: [
        { cost: 115, range: 114, dmg: [23, 33], rate: 2.4, stun: .3 },
        { cost: 175, range: 121, dmg: [48, 67], rate: 2.3, stun: .4 },
        { cost: 245, range: 128, dmg: [83, 115], rate: 2.2, stun: .5 }],
      mastery: [
        { id: 'titan', name: 'Earthshaker', line: 'Nobody keeps their feet', cost: 350, range: 143, dmg: [129, 174], rate: 2.2, stun: .65, desc: 'The fist of a buried titan. When it comes down, nobody within reach keeps their feet.',
          skills: [skill('Fissure', 'fissure', [150, 130, 130], { v: [110, 180, 265], every: [11, 9.5, 8] }, (r, n) => `Every ${n.every[r]} s the ground splits under the crowd for ${n.v[r]} damage and 1 s of stun.`),
            skill('Aftershock', 'after', [150, 130, 130], { n: [1, 2, 3] }, (r, n) => `Every blow is followed by ${n.n[r]} smaller ${n.n[r] > 1 ? 'ones' : 'one'}, a third as strong.`)] },
        { id: 'bell', name: 'Doom Bell', line: 'They turn and run from it', cost: 330, range: 160, dmg: [75, 102], rate: 2.5, stun: 0, nth: 4, fear: 1.2, desc: 'Armour does not stop its sound. At every fourth stroke everyone within earshot turns and runs.',
          skills: [skill('Terror', 'terror', [140, 120, 120], { v: [.5, .9, 1.4] }, (r, n) => `They run ${n.v[r]} s longer.`),
            skill('Dread', 'dread', [130, 110, 110], { v: [.15, .25, .35] }, (r, n) => `Whoever has heard it hits ${pct(n.v[r])} softer.`)] }]
    },
    flame: {
      name: 'Dragon Furnace', short: 'Furnace', role: 'A breath of fire over everyone in front of it. Short reach. Hits ground and air.', best: 'Good against thick crowds right beside it.', good: ['small', 'troll', 'slime', 'moth'], tags: ['cone', 'burn', 'air'], air: true,
      lv: [
        { cost: 110, range: 120, dps: 12, rate: 1.2, blow: 1.5, wide: .42, burn: 4, burnT: 3 },
        { cost: 165, range: 128, dps: 24, rate: 1.2, blow: 1.5, wide: .42, burn: 7, burnT: 3 },
        { cost: 230, range: 136, dps: 42, rate: 1.2, blow: 1.6, wide: .42, burn: 12, burnT: 3 }],
      mastery: [
        { id: 'maw', name: 'Hellmouth', line: 'Hot enough to run iron', cost: 350, range: 146, dps: 85, rate: 1, blow: 2, wide: .5, burn: 22, burnT: 3, desc: 'Something answered from below. Its breath is wider, longer, and hot enough to run iron.',
          skills: [skill('White Heat', 'heat', [140, 120, 120], { v: [.15, .25, .35] }, (r, n) => `Whoever burns loses ${pct(n.v[r])} of their armour and magic ward.`),
            skill('Hellfire', 'hellfire', [150, 130, 130], { v: [130, 210, 300], every: [13, 11, 9] }, (r, n) => `Every ${n.every[r]} s a wall of fire rolls out from it for ${n.v[r]} damage.`)] },
        { id: 'phoenix', name: 'Phoenix Nest', line: 'A firebird that hunts far away', cost: 340, range: 235, dmg: [50, 71], rate: 1.25, splash: 46, burn: 15, burnT: 3, n: 1, desc: 'A firebird that circles far and wide and falls on the thickest crowd it can find.',
          skills: [skill('Rebirth', 'rebirth', [150, 130, 130], { v: [150, 240, 340], every: [15, 13, 11] }, (r, n) => `Every ${n.every[r]} s it goes up in flames over the crowd for ${n.v[r]} damage, and rises again.`),
            skill('Ash Trail', 'ash', [140, 120, 120], { v: [16, 25, 36] }, (r, n) => `Where it strikes the road burns for 3 s, ${n.v[r]} damage a second.`)] }]
    },
    thorn: {
      name: 'Thornwood', short: 'Thorns', role: 'Roots hold enemies fast, and thorns poison them. Ground only.', best: 'Good against single strong enemies.', good: ['strong'], tags: ['hold', 'poison', 'ground'], air: false,
      lv: [
        { cost: 90, range: 150, dmg: [16, 22], rate: 2.6, n: 1, hold: 1.5, venom: 5 },
        { cost: 135, range: 160, dmg: [24, 33], rate: 2.5, n: 2, hold: 1.6, venom: 7 },
        { cost: 190, range: 170, dmg: [33, 46], rate: 2.4, n: 3, hold: 1.7, venom: 10 }],
      mastery: [
        { id: 'strangler', name: 'Strangler', line: 'Holds four at once', cost: 310, range: 186, dmg: [46, 62], rate: 2.3, n: 4, hold: 2, venom: 14, desc: 'The old tree that grew around a castle, and did not stop. It holds four at once.',
          skills: [skill('Crushing Grip', 'grip', [150, 130, 130], { v: [.02, .035, .05] }, (r, n) => `Whoever is held loses ${pct(n.v[r])} of their full health every second. Bosses a fifth of that.`),
            skill('Long Roots', 'roots', [130, 110, 110], { n: [1, 2, 3], far: [.07, .13, .2] }, (r, n) => `${n.n[r]} more ${n.n[r] > 1 ? 'enemies' : 'enemy'} at once, and ${pct(n.far[r])} more reach.`)] },
        { id: 'deathcap', name: 'Deathcap Ring', line: 'Clouds of poison', cost: 300, range: 182, rate: 2.7, splash: 62, dps: 23, time: 5, slow: .25, desc: 'It throws pods that burst into clouds of spores. Armour is no help against breathing in.',
          skills: [skill('Sleeping Cap', 'sleepcap', [130, 110, 110], { v: [1.4, 2, 2.6] }, (r, n) => `Every third cloud puts everyone in it to sleep for ${n.v[r]} s.`),
            skill('Rot', 'rot', [140, 120, 120], { wide: [38, 46, 54] }, (r, n) => `Whoever dies in the spores bursts into another cloud, ${Math.round(n.wide[r] / 62 * 100)}% as wide.`)] }]
    },
    crypt: {
      name: 'Bone Crypt', short: 'Crypt', role: 'Whoever falls near it gets up again and fights for you. Blocks the road.', best: 'Good against long waves of small enemies.', good: ['crowd'], tags: ['block', 'ground'], air: false, flag: true,
      lv: [
        { cost: 80, range: 160, hp: 42, dmg: [4, 6], rate: 6, n: 3, life: 14, armour: 0 },
        { cost: 125, range: 168, hp: 72, dmg: [7, 11], rate: 5.4, n: 4, life: 15, armour: .1 },
        { cost: 180, range: 178, hp: 112, dmg: [12, 18], rate: 4.8, n: 5, life: 16, armour: .2 }],
      mastery: [
        { id: 'bonelord', name: 'Bone Lord', line: 'A dead king on the road', cost: 320, range: 182, hp: 112, dmg: [12, 18], rate: 6, n: 3, life: 16, armour: .2, lord: { hp: 700, dmg: [54, 76], rate: 1.5, armour: .3, sweep: 3, back: 16 }, desc: 'A king whose name was scratched from every stone. He stands on the road and does not step aside.',
          skills: [skill('Bone Armour', 'bonearmour', [140, 120, 120], { v: [.1, .2, .3], hp: [.2, .4, .6] }, (r, n) => `The Bone Lord has ${pct(n.hp[r])} more health and ${pct(n.v[r])} more armour.`),
            skill('Grave Call', 'gravecall', [140, 120, 120], { n: [2, 3, 4], every: [15, 13, 11] }, (r, n) => `Every ${n.every[r]} s ${n.n[r]} more dead climb out of the road at once.`)] },
        { id: 'souls', name: 'Soul Well', line: 'Ghosts that go through armour', cost: 320, range: 200, dmg: [104, 140], rate: 1.7, air: true, desc: 'Ghosts rise from it and from everyone who falls nearby. They go through armour, and up into the air.',
          skills: [skill('Hungry Souls', 'hungry', [150, 130, 130], { n: [1, 2, 3] }, (r, n) => `Every ghost goes on to ${n.n[r]} more ${n.n[r] > 1 ? 'enemies' : 'enemy'}.`),
            skill('Haunting', 'haunt', [140, 120, 120], { v: [.5, .8, 1.2] }, (r, n) => `Whoever a ghost touches runs back for ${n.v[r]} s.`)] }]
    },
    griffin: {
      name: 'Griffin Roost', short: 'Griffins', role: 'Griffins that hunt far and wide. They tear flyers apart.', best: 'Good against flyers, and whoever slips through.', good: ['fly'], tags: ['far', 'hunt', 'air'], air: true,
      lv: [
        { cost: 120, range: 222, dmg: [11, 16], rate: 1, n: 1, sky: .6 },
        { cost: 175, range: 234, dmg: [24, 31], rate: 1, n: 1, sky: .6 },
        { cost: 245, range: 245, dmg: [21, 30], rate: .9, n: 2, sky: .6 }],
      mastery: [
        { id: 'riders', name: 'Storm Riders', line: 'Lightning that leaps on', cost: 350, range: 276, dmg: [43, 60], rate: 1.5, n: 2, sky: .3, chain: 2, desc: 'Two knights in the saddle. Their spears are lightning, and leap on to a second enemy.',
          skills: [skill('Thunder Spear', 'thunderspear', [150, 130, 130], { v: [.5, .8, 1.1] }, (r, n) => `One spear in three stuns everyone it touches for ${n.v[r]} s.`),
            skill('Tail Wind', 'tailwind', [140, 120, 120], { v: [.15, .28, .4] }, (r, n) => `They throw ${pct(n.v[r])} faster.`)] },
        { id: 'king', name: 'Griffin King', line: 'Carries them back down the road', cost: 360, range: 274, dmg: [118, 161], rate: 1.4, n: 1, sky: .4, grab: 150, desc: 'He takes his prey up into the sky and lets go of it far back down the road.',
          skills: [skill('Deep Talons', 'talons', [140, 120, 120], { v: [14, 24, 36] }, (r, n) => `His wounds bleed for ${n.v[r]} a second, for 4 s.`),
            skill('King\u2019s Cry', 'kingscry', [150, 130, 130], { v: [1, 1.5, 2], every: [15, 13, 11] }, (r, n) => `Every ${n.every[r]} s his cry stuns everyone below him for ${n.v[r]} s.`)] }]
    },
    drum: {
      name: 'War Drums', short: 'Drums', role: 'Towers nearby work faster, and soldiers hit harder. Every beat hurts a little.', best: 'Best in the middle of your other towers.', good: [], tags: ['help', 'ground'], air: false,
      lv: [
        { cost: 85, range: 155, dmg: [7, 10], rate: 2, haste: .14, cheer: .2 },
        { cost: 125, range: 167, dmg: [13, 18], rate: 2, haste: .2, cheer: .3 },
        { cost: 175, range: 180, dmg: [21, 30], rate: 2, haste: .25, cheer: .4 }],
      mastery: [
        { id: 'horn', name: 'War Horn', line: 'Calls everyone to attack', cost: 320, range: 200, dmg: [34, 47], rate: 2.2, haste: .3, cheer: .5, call: 14, desc: 'Every 14 s it calls to attack: soldiers and hero nearby fight 60% faster for 5 s.',
          skills: [skill('Charge!', 'charge', [150, 130, 130], { v: [.3, .45, .6] }, (r, n) => `Its call also makes every tower nearby ${pct(n.v[r])} faster for 5 s.`),
            skill('Call to Arms', 'arms', [130, 110, 110], { n: [1, 2, 3], every: [20, 20, 20] }, (r, n) => `Every 20 s ${n.n[r] > 1 ? n.n[r] + ' militiamen' : 'one militiaman'} will come running.`)] },
        { id: 'dawn', name: 'Banner of Dawn', line: 'Heals the soldiers nearby', cost: 330, range: 200, dmg: [40, 56], rate: 2.4, haste: .25, cheer: .4, mend: 6, desc: 'Where this banner stands it is never quite night. Soldiers nearby heal 6 health a second.',
          skills: [skill('Holy Light', 'holy', [130, 110, 110], { v: [5, 10, 16] }, (r, n) => `Soldiers and hero heal ${n.v[r]} more health a second.`),
            skill('Courage', 'courage', [150, 130, 130], { v: [.06, .1, .15] }, (r, n) => `Towers nearby hit ${pct(n.v[r])} harder.`)] }]
    }
  };
  /* What an enemy is like, and whether a tower is made for it */
  const TRAITS = {
    fly: D => D.fly, wing: D => D.fly && !(D.armour >= .5), armour: D => D.armour >= .3 && !(D.ward >= .3), giant: D => D.big, strong: D => !D.fly && D.hp >= 240,
    quick: D => D.speed >= 54 && !(D.armour >= .5), fast: D => !D.fly && D.speed >= 54, small: D => D.hp <= 62 && !(D.armour >= .5), crowd: D => !D.fly && D.hp <= 130 && !(D.armour >= .5)
  };
  /* Five that do well against these enemies. list: [enemy, how many]. First somebody who stands in the way, then always the one
     who is made for most of what the others leave over; and enough of them that reach the sky. perks: the star upgrades; every step
     makes a tower worth an eighth more, also where nobody it is made for comes along. */
  LS.fiveFor = (list, perks = {}) => {
    const mass = list.map(([t, n]) => n * Math.pow(LS.foes[t].hp, .85)), sum = mass.reduce((a, c) => a + c, 0) || 1, left = mass.map(m => m / sum), sky = list.reduce((a, [t], i) => a + (LS.foes[t].fly ? left[i] : 0), 0), wings = sky > .25 ? 3 : sky > .03 ? 2 : 1, out = [];
    const worth = k => (.25 + list.reduce((a, [t], i) => a + (LS.suits(k, t) ? left[i] : 0), k === 'drum' ? .09 : k === 'sword' ? .2 : LS.towers[k].air ? sky * .2 : 0)) * (1 + .12 * ((perks[k] || [0])[0] || 0));
    const pick = from => { const k = from.reduce((a, c) => worth(c) > worth(a) + 1e-9 ? c : a); out.push(k); list.forEach(([t], i) => { if (LS.suits(k, t)) left[i] *= .4; }); };
    pick(['sword', 'crypt']);
    while (out.length < LS.towerMost) { const need = wings - out.filter(k => LS.towers[k].air).length, rest = LS.towerOrder.filter(k => !out.includes(k) && k !== 'sword' && k !== 'crypt'); pick(need >= LS.towerMost - out.length ? rest.filter(k => LS.towers[k].air) : rest); }
    return LS.towerOrder.filter(k => out.includes(k));
  };
  LS.suits = (type, foe) => LS.towers[type].good.some(g => g === foe || (TRAITS[g] && TRAITS[g](LS.foes[foe])));
})();
