/* Ten stops on the road home, their waves, and the star upgrades.
   Wave shorthand: "type count gap @start rROAD", groups split by ";". */
(function () {
  'use strict';
  const parse = s => s.split(';').map(g => { const p = g.trim().split(/\s+/), o = { type: p[0], n: 1, gap: 1, at: 0, road: 0 }; let k = 0; for (const q of p.slice(1)) { if (q[0] === '@') o.at = +q.slice(1); else if (q[0] === 'r') o.road = +q.slice(1); else if (k++ === 0) o.n = +q; else o.gap = +q; } return o; });
  /* size scales every group of three or more, so a level can be tuned without rewriting it */
  const L = (o, waves) => ({ ...o, waves: waves.map(parse).map(w => w.map(g => g.n < 3 || !o.size ? g : { ...g, n: Math.max(2, Math.round(g.n * o.size)), gap: g.gap / Math.sqrt(o.size) })) });

  LS.levels = [
    L({ coins: 270, hp: 1.1, size: 1, rest: 15, boss: 'bigneep', hero: 'ottoline', text: 'The wagon is packed and the last sheaf is on top. Something in the stubble is standing up.' }, [
      'strawling 5 1.5', 'strawling 9 1.1', 'strawling 6 1; neep 2 2.6 @7', 'strawling 12 .8', 'neep 5 2; strawling 8 .8 @5', 'strawling 10 .6; neep 4 1.8 @6; strawling 8 .6 @14',
      'strawling 8 .9; bigneep @8; strawling 8 .9 @12; neep 3 2.5 @20']),
    L({ coins: 300, hp: 1.1, size: 1.2, rest: 14, boss: 'weathercock', hero: 'isolde', text: 'Nobody has picked the windfalls. The windfalls have started picking themselves.' }, [
      'strawling 8 1', 'strawling 6 .9; gourd 2 3 @7', 'hound 5 1.4', 'strawling 10 .7; neep 4 2 @5', 'gourd 5 2.2; hound 4 1.2 @9', 'neep 6 1.7; strawling 12 .6 @4', 'hound 8 .9; gourd 4 2 @7; neep 4 2 @12',
      'strawling 10 .7; weathercock @7; hound 5 1.3 @10; gourd 3 2.5 @16; strawling 12 .6 @22']),
    L({ coins: 390, hp: 1, size: 0.9, rest: 15, boss: 'millstone', hero: 'goran', text: 'Two roads, one bridge. The mill has lost its stone, and it is not lost any more.' }, [
      'strawling 6 1; strawling 6 1 @5 r1', 'neep 4 2; hound 4 1.2 @6 r1', 'crow 5 1.3; strawling 8 .8 @4 r1', 'kettle 2 3; strawling 10 .7 @2 r1', 'gourd 4 2.2 r1; crow 6 1 @5', 'kettle 4 2.6 r1; neep 5 1.8', 'hound 8 .9; crow 7 .9 @5 r1; gourd 3 2 @10 r1', 'kettle 5 2.2; strawling 14 .5 @3 r1; neep 5 1.6 @12 r1',
      'strawling 8 .7; millstone @6 r1; crow 6 1.1 @12; kettle 3 2.5 @18; hound 6 1 @24 r1']),
    L({ coins: 420, hp: 1.25, size: 1, rest: 12, boss: 'baron', hero: 'pip', text: 'The Baron\u2019s garden was always overgrown. Now the Baron is, too.' }, [
      'strawling 10 .8', 'hound 6 1.1; strawling 6 .8 @6', 'neep 6 1.6; hag @5', 'slinger 4 2; strawling 10 .7 @3', 'kettle 4 2.3; crow 6 1 @6', 'neep 7 1.5; hag 2 4 @2; hound 6 .9 @12', 'slinger 6 1.5; gourd 5 1.8 @4', 'kettle 6 1.9; hag 2 5 @3; strawling 12 .5 @12', 'hound 14 .6; crow 8 .9 @6; neep 6 1.5 @10',
      'kettle 4 2; baron @8; slinger 5 1.6 @12; hag 2 4 @14; hound 8 .9 @24; neep 6 1.6 @28']),
    L({ coins: 700, hp: 1.1, size: 0.56, rest: 15, boss: 'rookqueen', hero: 'vesna', text: 'The moor belongs to the birds. Look up, and build something that can reach.' }, [
      'strawling 10 .8; crow 4 1.2 @6 r1', 'moth 10 .5; neep 5 1.6 @3', 'wight 3 2.5; hound 6 1 @6 r1', 'kettle 4 2.2 r1; moth 12 .45 @4', 'wight 5 2; hag 2 4 @3; crow 6 1 @10 r1', 'gourd 6 1.6 r1; slinger 5 1.6 @2', 'moth 18 .35; crow 8 .9 @8 r1; neep 6 1.5 @6', 'kettle 6 1.8; wight 5 1.9 @4 r1; hag 2 4 @8', 'hound 12 .6 r1; slinger 6 1.4 @4; crow 10 .8 @10', 'wight 7 1.6; kettle 5 1.8 @5 r1; moth 20 .3 @14',
      'crow 6 .9; rookqueen @8; kettle 4 2 @10 r1; wight 5 1.8 @16; moth 14 .4 @26 r1; neep 8 1.3 @26']),
    L({ coins: 500, hp: 1.35, size: 1.25, rest: 9, boss: 'oldtallow', hero: 'granny', text: 'The lamps in the fen are lit. Nobody in the fen lit them.' }, [
      'strawling 14 .6', 'mole 4 2; neep 4 1.8 @6', 'wight 5 1.8; moth 10 .5 @6', 'tallow 2 4; strawling 12 .5 @3', 'mole 7 1.5; hound 6 .9 @8', 'slinger 6 1.4; hag 2 3 @3; kettle 5 1.8 @6', 'tallow 4 2.8; wight 5 1.6 @5', 'moth 20 .35; mole 7 1.3 @4; crow 8 .8 @12', 'kettle 7 1.6; hag 3 3 @3; gourd 6 1.5 @12', 'tallow 5 2.4; slinger 7 1.2 @5; hound 10 .6 @15', 'wight 9 1.3; mole 8 1.2 @6; kettle 6 1.6 @14',
      'tallow 3 3; oldtallow @8; mole 6 1.6 @12; moth 16 .4 @20; hag 3 3 @24; wight 6 1.6 @28']),
    L({ coins: 700, hp: 1.35, size: 0.85, rest: 10, boss: 'thresher', hero: 'piper', text: 'Chalk dust, loud machines, and one machine that nobody switched on.' }, [
      'kettle 4 2; strawling 12 .6 @3 r1', 'boar 3 3; hound 6 .9 @5 r1', 'mole 7 1.4 r1; crow 8 .8 @5', 'scythe 3 3; slinger 5 1.5 @4 r1', 'boar 4 2.6 r1; wight 6 1.5 @5', 'kettle 8 1.5; hag 3 3 @4; rider 3 2.4 @8 r1', 'gourd 8 1.3 r1; scythe 4 2.6 @5; moth 18 .35 @12 r1', 'rider 6 1.6; boar 5 2.2 @4 r1', 'tallow 5 2.4; mole 8 1.2 @5 r1; hag 3 3 @6', 'kettle 9 1.3 r1; scythe 5 2.3 @6; crow 10 .7 @14', 'boar 8 1.8; slinger 8 1.1 @4 r1; hound 14 .5 @16 r1', 'rider 8 1.4 r1; tallow 6 2.2 @3; wight 8 1.3 @14',
      'kettle 6 1.6; thresher @8; scythe 4 2.6 @10 r1; hag 3 3 @20; boar 5 2.2 @24 r1; rider 6 1.5 @32']),
    L({ coins: 900, hp: 1.05, size: 0.5, rest: 15, boss: 'wickerbull', hero: 'bruna', text: 'The fair is still turning, and the rides are full. Not with children.' }, [
      'strawling 12 .6; strawling 12 .6 r1', 'hound 8 .8; neep 8 1.3 r1', 'rider 5 1.6; gourd 6 1.4 @3 r1', 'wicker; slinger 6 1.4 @4 r1', 'boar 5 2.2 r1; wight 7 1.4 @4', 'moth 20 .3; mole 8 1.2 @4 r1; kettle 6 1.6 @10', 'scythe 5 2.3 r1; hag 3 3 @3 r1; crow 10 .7 @9', 'wicker 2 6 r1; strawling 20 .35 @6', 'tallow 6 2.1; rider 7 1.4 @5 r1; hound 10 .6 @15', 'boar 8 1.7; kettle 8 1.4 @4 r1; hag 3 3 @10 r1', 'wicker 2 5; scythe 6 2 @5 r1; moth 24 .3 @14 r1', 'mole 10 1 r1; slinger 9 1 @4; gourd 10 1.1 @12; rider 6 1.4 @20 r1',
      'boar 5 2; wickerbull @8 r1; wicker @14; wight 8 1.3 @20 r1; hag 3 3 @24; rider 8 1.3 @30; hound 12 .6 @38 r1']),
    L({ coins: 920, hp: 1.22, size: 0.72, rest: 9, boss: 'jackrime', hero: 'tock', text: 'The first snow should be weeks away. Somebody has brought it early.' }, [
      'wight 6 1.5; strawling 12 .5 @3 r1', 'boar 4 2.3 r1; kettle 6 1.6 @3', 'crow 12 .7; slinger 6 1.3 @4 r1', 'scythe 5 2.2; hag 2 4 @4; hound 10 .6 @9 r1', 'mole 9 1.1 r1; tallow 4 2.4 @4', 'wicker 2 5; rider 6 1.5 @6 r1', 'gourd 12 1 r1; wight 8 1.3 @5; hag 3 3 @8', 'boar 8 1.6; kettle 8 1.3 @4 r1', 'moth 30 .25; rider 8 1.2 @6 r1; scythe 5 2 @12', 'tallow 8 1.8 r1; mole 10 1 @5; slinger 8 1.1 @14 r1', 'wicker 3 4.5 r1; hag 4 2.6 @4 r1; hound 16 .45 @14', 'kettle 12 1; boar 8 1.6 @6 r1; crow 14 .6 @16 r1', 'scythe 9 1.6 r1; wight 10 1.1 @5; rider 10 1.1 @16',
      'kettle 8 1.4; jackrime @8; boar 6 1.9 @12 r1; wicker 2 5 @20 r1; hag 4 2.6 @26; scythe 6 2 @32 r1; rider 10 1.1 @40']),
    L({ coins: 1350, hp: 1.2, size: 0.62, rest: 15, boss: 'rattlestraw', text: 'The last acre. Plant the sheaf where it was cut, and hold until morning.' }, [
      'strawling 20 .4; neep 8 1.2 r1', 'crow 10 .7 r1; hound 12 .5 @4', 'kettle 8 1.3; wight 7 1.4 @3 r1', 'gourd 10 1.1 r1; slinger 8 1.2 @4', 'wicker 2 5; mole 8 1.2 @5 r1', 'boar 8 1.6 r1; hag 3 3 @4 r1; rider 6 1.5 @8', 'scythe 8 1.7; tallow 5 2.2 @4 r1', 'moth 36 .22 r1; crow 12 .6 @5; kettle 8 1.3 @10', 'wicker 3 4 r1; wight 10 1.1 @4; hag 4 2.5 @12 r1', 'hound 24 .35; boar 8 1.5 @6 r1; slinger 8 1 @14', 'tallow 9 1.6; scythe 8 1.6 @5 r1; rider 10 1.1 @16 r1', 'kettle 14 .9 r1; hag 4 2.5 @4 r1; mole 12 .9 @12', 'wicker 4 3.6; boar 10 1.3 @6 r1; crow 16 .5 @18', 'scythe 12 1.3 r1; wight 12 1 @6; rider 12 1 @18; tallow 6 1.8 @20 r1',
      'strawling 20 .4; rattlestraw @8 r1; neep 10 1.1 @14; kettle 8 1.3 @26 r1; hag 4 2.5 @32; wicker 2 5 @40; boar 8 1.5 @50 r1; rider 10 1.1 @58'])
  ];

  LS.difficulty = [
    { id: 'easy', name: 'Easy', hp: .75, gold: 1.1, desc: 'Weaker enemies and a few more coins.' },
    { id: 'normal', name: 'Normal', hp: 1, gold: 1, desc: 'The way it is meant to be.' },
    { id: 'hard', name: 'Hard', hp: 1.25, gold: 1, desc: 'Tougher enemies. Bring a plan.' }
  ];

  /* The Almanac: spend stars, take them back whenever you like */
  LS.perks = {
    archer: { name: 'Archers', tiers: [['Keen Eyes', '8% more range'], ['Broadheads', '12% more damage'], ['Lucky Feathers', 'One arrow in ten hits twice as hard']] },
    sword: { name: 'Swordsmen', tiers: [['Thick Coats', '18% more health'], ['Quick Boots', 'Fallen soldiers return 30% sooner'], ['Whetstones', '20% more damage, more armour']] },
    magic: { name: 'Magic', tiers: [['Long Staves', '8% more range'], ['Focus', '12% more damage'], ['Dazzle', 'Magic slows its target by a fifth']] },
    powder: { name: 'Gunpowder', tiers: [['Wider Blasts', '12% bigger explosions'], ['Fine Powder', '12% more damage'], ['Bulk Order', 'Costs 12% less']] },
    bee: { name: 'Beehives', tiers: [['Stubborn Bees', 'Stings last 1 s longer'], ['Sharp Stings', '15% more damage'], ['Second Swarm', 'Every swarm also stings a neighbour']] },
    hero: { name: 'Heroes', tiers: [['Hearty', '15% more health'], ['Well Rested', 'Abilities ready 20% sooner'], ['Head Start', 'Begin at level 3, return 35% sooner']] },
    power: { name: 'Powers', tiers: [['Good Neighbours', 'Three neighbours instead of two'], ['Angry Cloud', '30% stronger lightning'], ['On Call', 'Both powers ready 20% sooner']] }
  };
  LS.perkOrder = ['archer', 'sword', 'magic', 'powder', 'bee', 'hero', 'power'];
})();
