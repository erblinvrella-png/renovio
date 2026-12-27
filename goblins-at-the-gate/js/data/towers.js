/* Five kinds of tower: three levels, then one of two masteries, each with two abilities of three ranks. */
(function () {
  'use strict';
  const C = [130, 110, 110], pct = v => Math.round(v * 100) + '%';
  /* An ability: numbers per rank, and the sentence that shows them */
  const skill = (name, icon, cost, nums, desc) => ({ name, icon, cost, ...nums, desc: r => desc(r, nums) });
  LS.towerOrder = ['archer', 'sword', 'magic', 'powder', 'alch'];
  LS.towers = {
    archer: {
      name: 'Archer Tower', short: 'Archers', role: 'Fast arrows. Hits ground and air.', air: true,
      lv: [
        { cost: 70, range: 158, dmg: [5, 8], rate: .60 },
        { cost: 105, range: 170, dmg: [9, 13], rate: .54 },
        { cost: 155, range: 184, dmg: [15, 21], rate: .48 }],
      mastery: [
        { id: 'hawk', name: 'Hawk\u2019s Nest', cost: 250, range: 250, dmg: [62, 88], rate: 1.12, pierce: .5, crit: .22, desc: 'One sharp-eyed marksman. Very long reach, and bolts that punch through half of any armour.',
          skills: [skill('Hunter\u2019s Mark', 'mark', C, { v: [.12, .22, .32] }, (r, n) => `Every hit marks the enemy for 4 s. It takes ${pct(n.v[r])} more damage from everyone.`),
            skill('Hawk Strike', 'hawk', [140, 120, 120], { v: [120, 200, 300], every: [12, 10, 8] }, (r, n) => `Every ${n.every[r]} s the hawk dives on the strongest enemy in range for ${n.v[r]} damage.`)] },
        { id: 'volley', name: 'Volley Tower', cost: 240, range: 192, dmg: [15, 21], rate: .82, fan: 5, desc: 'Three crossbows loose five bolts at once, spread over the crowd.',
          skills: [skill('Barbed Bolts', 'barb', [120, 100, 100], { v: [6, 10, 15] }, (r, n) => `Bolts leave barbs that hurt for ${n.v[r]} a second, for 3 s.`),
            skill('Arrow Storm', 'rain', [140, 120, 120], { v: [14, 22, 32], every: [14, 12, 10] }, (r, n) => `Every ${n.every[r]} s arrows pour onto the thickest crowd, ${n.v[r]} damage each.`)] }]
    },
    sword: {
      name: 'Barracks', short: 'Swordsmen', role: 'Three swordsmen who block the road.', air: false,
      lv: [
        { cost: 70, range: 165, hp: 52, dmg: [2, 4], rate: 1.0, armour: 0, back: 10 },
        { cost: 110, range: 165, hp: 88, dmg: [5, 8], rate: 1.0, armour: .15, back: 10 },
        { cost: 160, range: 170, hp: 135, dmg: [9, 13], rate: 1.0, armour: .3, back: 10 }],
      mastery: [
        { id: 'guard', name: 'Royal Shieldguard', cost: 230, range: 175, hp: 235, dmg: [13, 18], rate: 1.1, armour: .55, back: 11, reflect: .2, desc: 'Tower shields and heavy plate. They stand like walls, and attackers hurt themselves.',
          skills: [skill('Spiked Shields', 'spikes', [110, 100, 100], { v: [.4, .6, .8], heal: [4, 7, 11] }, (r, n) => `Shields throw back ${pct(n.v[r])} of every blow, and guards mend ${n.heal[r]} health a second.`),
            skill('Shield Bash', 'bash', [120, 110, 110], { v: [.1, .16, .22] }, (r, n) => `${pct(n.v[r])} of their hits stun the enemy for 1.5 s.`)] },
        { id: 'great', name: 'Greatswords', cost: 240, range: 175, hp: 165, dmg: [20, 28], rate: 1.05, armour: .2, back: 9, sweep: 3, desc: 'Two-handed blades that cut up to three enemies with one stroke.',
          skills: [skill('Whirlwind', 'whirl', C, { v: [45, 70, 95], every: [6, 5, 4] }, (r, n) => `Every ${n.every[r]} s a swordsman spins and hits everything close for ${n.v[r]}.`),
            skill('Executioner', 'axe', [120, 110, 110], { v: [.12, .16, .2] }, (r, n) => `Any enemy they hit below ${pct(n.v[r])} health falls at once. Not bosses.`)] }]
    },
    magic: {
      name: 'Magic Tower', short: 'Magic', role: 'Bolts that ignore armour. Hits ground and air.', air: true,
      lv: [
        { cost: 100, range: 148, dmg: [15, 23], rate: 1.45 },
        { cost: 155, range: 160, dmg: [33, 47], rate: 1.38 },
        { cost: 220, range: 172, dmg: [60, 82], rate: 1.3 }],
      mastery: [
        { id: 'star', name: 'Star-Caller', cost: 330, range: 205, dps: [45, 205], ramp: 3, desc: 'A steady beam that burns hotter the longer it holds one target. Made for bosses.',
          skills: [skill('Falling Star', 'star2', [150, 130, 130], { v: [150, 240, 340], every: [13, 10, 8] }, (r, n) => `Every ${n.every[r]} s a star falls on the crowd for ${n.v[r]} damage.`),
            skill('Starlight', 'light', [140, 120, 120], { v: [.06, .1, .15] }, (r, n) => `All towers nearby work ${pct(n.v[r])} faster.`)] },
        { id: 'storm', name: 'Storm Spire', cost: 320, range: 188, dmg: [58, 82], rate: 1.25, chain: 5, desc: 'Lightning that leaps through five enemies.',
          skills: [skill('Static', 'static', [140, 120, 120], { v: [.5, .8, 1.1] }, (r, n) => `One strike in three stuns everything it touches for ${n.v[r]} s.`),
            skill('Thunderhead', 'cloud', [150, 130, 130], { v: [60, 95, 135], every: [15, 12, 9] }, (r, n) => `Every ${n.every[r]} s a storm cloud drops five bolts of ${n.v[r]} damage.`)] }]
    },
    powder: {
      name: 'Gunpowder Tower', short: 'Gunpowder', role: 'Big blasts on the ground. Cannot hit flyers.', air: false,
      lv: [
        { cost: 125, range: 162, dmg: [17, 25], rate: 2.35, splash: 50 },
        { cost: 185, range: 172, dmg: [36, 52], rate: 2.25, splash: 54 },
        { cost: 260, range: 182, dmg: [64, 90], rate: 2.15, splash: 59 }],
      mastery: [
        { id: 'rocket', name: 'Rocket Battery', cost: 350, range: 215, dmg: [34, 48], rate: 2.6, salvo: 5, splash: 40, air: true, desc: 'Five whistling rockets that hunt their own targets, in the air as well.',
          skills: [skill('Grand Finale', 'finale', [150, 130, 130], { v: [3, 5, 8] }, (r, n) => `Every third salvo has ${n.v[r]} extra rockets.`),
            skill('The Big One', 'big', [150, 130, 130], { v: [140, 220, 320], every: [16, 13, 10] }, (r, n) => `Every ${n.every[r]} s one huge rocket blasts the crowd for ${n.v[r]}.`)] },
        { id: 'mortar', name: 'Fire Mortar', cost: 340, range: 205, dmg: [92, 128], rate: 2.9, splash: 68, burn: 26, burnT: 4, desc: 'Heavy fire-pots that leave the road burning.',
          skills: [skill('Burning Tar', 'tar', [140, 120, 120], { v: [.25, .35, .45], t: [1, 2, 3] }, (r, n) => `Fire on the road lasts ${n.t[r]} s longer and slows by ${pct(n.v[r])}.`),
            skill('Shrapnel', 'shard', [140, 120, 120], { v: [25, 35, 45], n: [3, 5, 7] }, (r, n) => `Every shell throws ${n.n[r]} splinters at other enemies, ${n.v[r]} damage each.`)] }]
    },
    alch: {
      name: 'Alchemist Tower', short: 'Alchemists', role: 'Acid that eats through armour, and slows. Hits ground and air.', air: true,
      lv: [
        { cost: 90, range: 150, dps: 6, time: 3, rate: 1.7, slow: .2, splash: 24 },
        { cost: 135, range: 160, dps: 11, time: 3, rate: 1.6, slow: .25, splash: 26 },
        { cost: 195, range: 172, dps: 19, time: 3.2, rate: 1.5, slow: .3, splash: 28 }],
      mastery: [
        { id: 'plague', name: 'Plague Vats', cost: 300, range: 195, dps: 29, time: 3.6, rate: 1.25, slow: .35, splash: 30, hop: 1, desc: 'When a poisoned enemy falls, the plague leaps on to the next one.',
          skills: [skill('Contagion', 'skull', C, { v: [.2, .35, .5], hop: [2, 3, 4] }, (r, n) => `Poison hurts ${pct(n.v[r])} more and leaps onto ${n.hop[r]} new targets.`),
            skill('Corrosion', 'melt', [130, 120, 120], { v: [.15, .25, .35] }, (r, n) => `Poisoned enemies lose ${pct(n.v[r])} of their armour and magic ward.`)] },
        { id: 'elixir', name: 'Elixir Works', cost: 280, range: 190, rate: 3, slow: .5, dps: 20, splash: 62, time: 5, desc: 'Floods the road with sticky slime. Enemies wade through it at half speed.',
          skills: [skill('Golden Touch', 'gold', [110, 100, 100], { coin: [2, 4, 6] }, (r, n) => `Enemies that fall in the slime pay ${n.coin[r]} extra coins.`),
            skill('Healing Draught', 'draught', [110, 100, 100], { v: [8, 13, 19] }, (r, n) => `The slime heals your soldiers for ${n.v[r]} a second.`)] }]
    }
  };
})();
