/* Five kinds of tower: three levels, then one of two masteries, each with a three-rank knack. */
(function () {
  'use strict';
  LS.towerOrder = ['archer', 'sword', 'magic', 'powder', 'bee'];
  LS.towers = {
    archer: {
      name: 'Archers', role: 'Fast arrows. Reaches flyers.', hits: 'Arrows', air: true,
      lv: [
        { cost: 70, range: 158, dmg: [5, 8], rate: .60 },
        { cost: 105, range: 170, dmg: [9, 13], rate: .54 },
        { cost: 155, range: 184, dmg: [15, 21], rate: .48 }],
      mastery: [
        { id: 'hawk', name: 'Hawk\u2019s Nest', cost: 250, range: 250, dmg: [62, 88], rate: 1.12, pierce: .5, crit: .22, desc: 'One sharp-eyed archer. Very long reach, and shots that punch through half of any armour.',
          knack: { name: 'Marked Quarry', cost: [130, 110, 110], desc: r => `Every hit marks the enemy for 4 s: it takes ${[12, 22, 32][r]}% more damage from everyone.`, v: [.12, .22, .32] } },
        { id: 'volley', name: 'Volley Loft', cost: 240, range: 192, dmg: [15, 21], rate: .82, fan: 5, desc: 'Three archers loose five arrows at once, spread over the crowd.',
          knack: { name: 'Barbed Arrows', cost: [120, 100, 100], desc: r => `Arrows leave barbs that hurt for ${[6, 10, 15][r]} a second, for 3 s.`, v: [6, 10, 15] } }]
    },
    sword: {
      name: 'Swordsmen', role: 'Three soldiers who block the road.', hits: 'Blades', air: false,
      lv: [
        { cost: 75, range: 165, hp: 52, dmg: [2, 4], rate: 1.0, armour: 0, back: 10 },
        { cost: 110, range: 165, hp: 88, dmg: [5, 8], rate: 1.0, armour: .15, back: 10 },
        { cost: 160, range: 170, hp: 135, dmg: [9, 13], rate: 1.0, armour: .3, back: 10 }],
      mastery: [
        { id: 'guard', name: 'Oaken Guard', cost: 230, range: 175, hp: 235, dmg: [13, 18], rate: 1.1, armour: .55, back: 11, reflect: .2, desc: 'They carry barn doors and stand like walls. Attackers hurt themselves.',
          knack: { name: 'Iron Hinges', cost: [110, 100, 100], desc: r => `Doors throw back ${[40, 60, 80][r]}% of every blow, and the guards mend ${[4, 7, 11][r]} health a second.`, v: [.4, .6, .8], heal: [4, 7, 11] } },
        { id: 'reaper', name: 'Reapers', cost: 240, range: 175, hp: 165, dmg: [20, 28], rate: 1.05, armour: .2, back: 9, sweep: 3, desc: 'Wide scythes that cut up to three enemies with one stroke.',
          knack: { name: 'Harvest Dance', cost: [130, 110, 110], desc: r => `Every ${[6, 5, 4][r]} s a reaper spins and hits everything close for ${[45, 70, 95][r]}.`, v: [45, 70, 95], every: [6, 5, 4] } }]
    },
    magic: {
      name: 'Magic Tower', role: 'Bolts that ignore armour. Reaches flyers.', hits: 'Magic', air: true,
      lv: [
        { cost: 105, range: 148, dmg: [15, 23], rate: 1.45 },
        { cost: 155, range: 160, dmg: [33, 47], rate: 1.38 },
        { cost: 220, range: 172, dmg: [60, 82], rate: 1.3 }],
      mastery: [
        { id: 'star', name: 'Star-Caller', cost: 330, range: 205, dps: [45, 205], ramp: 3, desc: 'A steady beam that burns hotter the longer it holds one target. A boss-breaker.',
          knack: { name: 'Falling Star', cost: [150, 130, 130], desc: r => `Every ${[13, 10, 8][r]} s a star falls on the crowd for ${[150, 240, 340][r]} damage.`, v: [150, 240, 340], every: [13, 10, 8] } },
        { id: 'storm', name: 'Storm Lantern', cost: 320, range: 188, dmg: [58, 82], rate: 1.25, chain: 5, desc: 'Lightning that leaps through five enemies.',
          knack: { name: 'Static', cost: [140, 120, 120], desc: r => `One strike in three stuns everything it touches for ${[.5, .8, 1.1][r]} s.`, v: [.5, .8, 1.1] } }]
    },
    powder: {
      name: 'Gunpowder Tower', role: 'Big blasts on the ground.', hits: 'Blast', air: false,
      lv: [
        { cost: 125, range: 162, dmg: [17, 25], rate: 2.35, splash: 50 },
        { cost: 185, range: 172, dmg: [36, 52], rate: 2.25, splash: 54 },
        { cost: 260, range: 182, dmg: [64, 90], rate: 2.15, splash: 59 }],
      mastery: [
        { id: 'rocket', name: 'Rocket Rack', cost: 350, range: 215, dmg: [34, 48], rate: 2.6, salvo: 5, splash: 40, air: true, desc: 'Five whistling rockets that hunt their own targets, in the air as well.',
          knack: { name: 'Grand Finale', cost: [150, 130, 130], desc: r => `Every third salvo has ${[3, 5, 8][r]} extra rockets.`, v: [3, 5, 8] } },
        { id: 'ember', name: 'Ember Mortar', cost: 340, range: 205, dmg: [92, 128], rate: 2.9, splash: 68, burn: 26, burnT: 4, desc: 'Heavy fire-pots that leave the road burning.',
          knack: { name: 'Pitch and Tar', cost: [140, 120, 120], desc: r => `Burning ground lasts ${[1, 2, 3][r]} s longer and slows by ${[25, 35, 45][r]}%.`, v: [.25, .35, .45], t: [1, 2, 3] } }]
    },
    bee: {
      name: 'Beehive Tower', role: 'Stings that ignore armour, and slow. Reaches flyers.', hits: 'Stings', air: true,
      lv: [
        { cost: 90, range: 150, dps: 7, time: 3, rate: 1.7, slow: .2 },
        { cost: 135, range: 160, dps: 13, time: 3, rate: 1.6, slow: .25 },
        { cost: 195, range: 172, dps: 22, time: 3.2, rate: 1.5, slow: .3 }],
      mastery: [
        { id: 'royal', name: 'Royal Hive', cost: 300, range: 195, dps: 33, time: 3.6, rate: 1.25, slow: .35, hop: 1, desc: 'When a stung enemy falls, its swarm flies on to the next one.',
          knack: { name: 'Queen\u2019s Fury', cost: [130, 120, 120], desc: r => `Stings hurt ${[20, 35, 50][r]}% more and swarms split onto ${[1, 2, 3][r]} new target${r ? 's' : ''}.`, v: [.2, .35, .5], hop: [1, 2, 3] } },
        { id: 'honey', name: 'Honey Press', cost: 280, range: 190, rate: 3, slow: .5, dps: 20, splash: 62, time: 5, desc: 'Flings honey over the road. Husks wade through it while the bees sting them.',
          knack: { name: 'Golden Honey', cost: [110, 100, 100], desc: r => `Honey heals your soldiers ${[8, 13, 19][r]} a second, and husks that fall in it pay ${[2, 4, 6][r]} extra coins.`, v: [8, 13, 19], coin: [2, 4, 6] } }]
    }
  };
})();
