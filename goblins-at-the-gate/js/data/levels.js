/* Ten battles, their waves, and the star upgrades.
   Wave shorthand: "type count gap @start rROAD", groups split by ";". */
(function () {
  'use strict';
  const parse = s => s.split(';').map(g => { const p = g.trim().split(/\s+/), o = { type: p[0], n: 1, gap: 1, at: 0, road: 0 }; let k = 0; for (const q of p.slice(1)) { if (q[0] === '@') o.at = +q.slice(1); else if (q[0] === 'r') o.road = +q.slice(1); else if (k++ === 0) o.n = +q; else o.gap = +q; } return o; });
  /* size scales every group of three or more, so a level can be tuned without rewriting it */
  const L = (o, waves) => ({ ...o, waves: waves.map(parse).map(w => w.map(g => g.n < 3 || !o.size ? g : { ...g, n: Math.max(2, Math.round(g.n * o.size)), gap: g.gap / Math.sqrt(o.size) })) });

  LS.levels = [
    L({ coins: 265, hp: 1.15, size: 1, rest: 15, boss: 'grub', hero: 'ottoline', text: 'The harvest is in, and the goblins have smelled it. Hold the road to the castle.' }, [
      'goblin 5 1.5', 'goblin 9 1.1', 'goblin 6 1; orc 2 2.6 @7', 'goblin 7 .9; bat 3 1.7 @5', 'orc 5 2; goblin 8 .8 @5', 'goblin 10 .6; bat 4 1.4 @5; orc 4 1.8 @9; goblin 6 .6 @16',
      'goblin 8 .9; grub @8; bat 4 1.5 @12; goblin 8 .9 @16; orc 3 2.5 @24']),
    L({ coins: 300, hp: 1.18, size: 1.1, rest: 14, boss: 'drummer', hero: 'isolde', text: 'Drums under the trees. Something big is keeping the beat.' }, [
      'goblin 8 1', 'goblin 6 .9; barrel 2 3 @7', 'wolf 5 1.4; bat 3 1.4 @6', 'goblin 10 .7; orc 4 2 @5', 'barrel 5 2.2; wolf 4 1.2 @9; bat 4 1.2 @13', 'orc 6 1.7; goblin 12 .6 @4; bat 5 1.1 @12', 'wolf 8 .9; barrel 4 2 @7; orc 4 2 @12',
      'goblin 10 .7; drummer @7; wolf 5 1.3 @10; bat 6 1.2 @14; barrel 3 2.5 @18; goblin 12 .6 @24']),
    L({ coins: 390, hp: 1.02, size: 0.9, rest: 15, boss: 'boulder', hero: 'goran', text: 'Two roads, one bridge. Hold the far side, and they have to come to you.' }, [
      'goblin 6 1; goblin 6 1 @5 r1', 'orc 4 2; wolf 4 1.2 @6 r1', 'bat 5 1.3; goblin 8 .8 @4 r1', 'ironorc 2 3; goblin 10 .7 @2 r1', 'barrel 4 2.2 r1; bat 6 1 @5', 'ironorc 4 2.6 r1; orc 5 1.8', 'wolf 8 .9; bat 7 .9 @5 r1; barrel 3 2 @10 r1', 'ironorc 5 2.2; goblin 14 .5 @3 r1; orc 5 1.6 @12 r1',
      'goblin 8 .7; boulder @6 r1; bat 6 1.1 @12; ironorc 3 2.5 @18; wolf 6 1 @24 r1']),
    L({ coins: 420, hp: 1.5, size: 1, rest: 12, boss: 'packmaster', hero: 'pip', text: 'The old wall has stood for three hundred years. Tonight it needs help.' }, [
      'goblin 10 .8', 'wolf 6 1.1; goblin 6 .8 @6', 'orc 6 1.6; shaman @5; bat 4 1.2 @9', 'thrower 4 2; goblin 10 .7 @3', 'ironorc 4 2.3; balloon 1 1 @6; bat 4 1 @8', 'orc 7 1.5; shaman 2 4 @2; wolf 6 .9 @12', 'thrower 6 1.5; barrel 5 1.8 @4; balloon 2 5 @8', 'ironorc 6 1.9; shaman 2 5 @3; goblin 12 .5 @12', 'wolf 14 .6; bat 8 .9 @6; orc 6 1.5 @10; balloon 2 4 @14',
      'ironorc 4 2; packmaster @8; thrower 5 1.6 @12; shaman 2 4 @14; balloon 2 5 @18; wolf 8 .9 @24; orc 6 1.6 @28']),
    L({ coins: 700, hp: 1.02, size: 0.56, rest: 15, boss: 'batqueen', hero: 'vesna', text: 'By day the moor is quiet. By night the sky is full of wings.' }, [
      'goblin 10 .8; bat 4 1.2 @6 r1', 'imp 10 .5; orc 5 1.6 @3', 'cultist 3 2.5; wolf 6 1 @6 r1', 'ironorc 4 2.2 r1; imp 12 .45 @4', 'cultist 5 2; shaman 2 4 @3; wraith 3 1.6 @10 r1', 'barrel 6 1.6 r1; thrower 5 1.6 @2; balloon 2 4 @8', 'imp 18 .35; bat 8 .9 @8 r1; orc 6 1.5 @6', 'ironorc 6 1.8; cultist 5 1.9 @4 r1; shaman 2 4 @8; wraith 3 1.8 @12', 'wolf 12 .6 r1; thrower 6 1.4 @4; bat 10 .8 @10', 'cultist 7 1.6; ironorc 5 1.8 @5 r1; imp 20 .3 @14; wraith 4 1.4 @20 r1',
      'bat 6 .9; batqueen @8; ironorc 4 2 @10 r1; cultist 5 1.8 @16; imp 14 .4 @26 r1; orc 8 1.3 @26']),
    L({ coins: 500, hp: 1.68, size: 1.25, rest: 9, boss: 'bogbelly', hero: 'granny', text: 'Keep to the planks. Whatever lives in the mud does not.' }, [
      'goblin 14 .6', 'kobold 4 2; orc 4 1.8 @6', 'cultist 5 1.8; imp 10 .5 @6', 'magma 2 4; goblin 12 .5 @3', 'kobold 7 1.5; wolf 6 .9 @8', 'thrower 6 1.4; shaman 2 3 @3; ironorc 5 1.8 @6', 'magma 4 2.8; cultist 5 1.6 @5; wraith 2 2 @10', 'imp 20 .35; kobold 7 1.3 @4; bat 8 .8 @12', 'ironorc 7 1.6; shaman 3 3 @3; barrel 6 1.5 @12; balloon 2 4 @14', 'magma 5 2.4; thrower 7 1.2 @5; wolf 10 .6 @15', 'cultist 9 1.3; kobold 8 1.2 @6; ironorc 6 1.6 @14; wraith 4 1.6 @18',
      'magma 3 3; bogbelly @8; kobold 6 1.6 @12; imp 16 .4 @20; shaman 3 3 @24; cultist 6 1.6 @28']),
    L({ coins: 700, hp: 1.6, size: 0.85, rest: 10, boss: 'crusher', hero: 'piper', text: 'The miners left in a hurry. The machine they left behind is still running.' }, [
      'ironorc 4 2; goblin 12 .6 @3 r1', 'boar 3 3; wolf 6 .9 @5 r1', 'kobold 7 1.4 r1; bat 8 .8 @5', 'berserk 3 3; thrower 5 1.5 @4 r1', 'boar 4 2.6 r1; cultist 6 1.5 @5', 'ironorc 8 1.5; shaman 3 3 @4; wyvern 3 2.4 @8 r1', 'barrel 8 1.3 r1; berserk 4 2.6 @5; imp 18 .35 @12 r1', 'wyvern 6 1.6; boar 5 2.2 @4 r1', 'magma 5 2.4; kobold 8 1.2 @5 r1; shaman 3 3 @6; balloon 2 4 @12', 'ironorc 9 1.3 r1; berserk 5 2.3 @6; bat 10 .7 @14', 'boar 8 1.8; thrower 8 1.1 @4 r1; wolf 14 .5 @16 r1', 'wyvern 8 1.4 r1; magma 6 2.2 @3; cultist 8 1.3 @14',
      'ironorc 6 1.6; crusher @8; berserk 4 2.6 @10 r1; shaman 3 3 @20; boar 5 2.2 @24 r1; wyvern 6 1.5 @32']),
    L({ coins: 900, hp: 1.4, size: 0.62, rest: 15, boss: 'mammoth', hero: 'bruna', text: 'This is where they all come from. Two roads lead out of the camp, and both lead to you.' }, [
      'goblin 12 .6; goblin 12 .6 r1', 'wolf 8 .8; orc 8 1.3 r1', 'wyvern 5 1.6; barrel 6 1.4 @3 r1', 'cyclops; thrower 6 1.4 @4 r1', 'boar 5 2.2 r1; cultist 7 1.4 @4; balloon 3 3 @9 r1', 'imp 20 .3; kobold 8 1.2 @4 r1; ironorc 6 1.6 @10', 'berserk 5 2.3 r1; shaman 3 3 @3 r1; bat 10 .7 @9', 'cyclops 2 6 r1; goblin 20 .35 @6', 'magma 6 2.1; wyvern 7 1.4 @5 r1; wolf 10 .6 @15', 'boar 8 1.7; ironorc 8 1.4 @4 r1; shaman 3 3 @10 r1; wraith 5 1.4 @14', 'cyclops 2 5; berserk 6 2 @5 r1; imp 24 .3 @14 r1', 'kobold 10 1 r1; thrower 9 1 @4; barrel 10 1.1 @12; wyvern 6 1.4 @20 r1',
      'boar 5 2; mammoth @8 r1; cyclops @14; cultist 8 1.3 @20 r1; shaman 3 3 @24; wyvern 8 1.3 @30; wolf 12 .6 @38 r1']),
    L({ coins: 920, hp: 1.13, size: 0.72, rest: 9, boss: 'giant', hero: 'tock', text: 'Snow in the pass, and footprints as long as a wagon.' }, [
      'cultist 6 1.5; goblin 12 .5 @3 r1', 'boar 4 2.3 r1; ironorc 6 1.6 @3', 'bat 12 .7; thrower 6 1.3 @4 r1', 'berserk 5 2.2; shaman 2 4 @4; wolf 10 .6 @9 r1', 'kobold 9 1.1 r1; magma 4 2.4 @4; balloon 2 4 @10', 'cyclops 2 5; wyvern 6 1.5 @6 r1', 'barrel 12 1 r1; cultist 8 1.3 @5; shaman 3 3 @8', 'boar 8 1.6; ironorc 8 1.3 @4 r1; wraith 6 1.3 @10', 'imp 30 .25; wyvern 8 1.2 @6 r1; berserk 5 2 @12', 'magma 8 1.8 r1; kobold 10 1 @5; thrower 8 1.1 @14 r1', 'cyclops 3 4.5 r1; shaman 4 2.6 @4 r1; wolf 16 .45 @14', 'ironorc 12 1; boar 8 1.6 @6 r1; bat 14 .6 @16 r1', 'berserk 9 1.6 r1; cultist 10 1.1 @5; wyvern 10 1.1 @16',
      'ironorc 8 1.4; giant @8; boar 6 1.9 @12 r1; cyclops 2 5 @20 r1; shaman 4 2.6 @26; berserk 6 2 @32 r1; wyvern 10 1.1 @40']),
    L({ coins: 1350, hp: 1.2, size: 0.62, rest: 15, boss: 'king', text: 'The last fire in the north. If it goes out, the Hollow King walks free.' }, [
      'goblin 20 .4; orc 8 1.2 r1', 'bat 10 .7 r1; wolf 12 .5 @4', 'ironorc 8 1.3; cultist 7 1.4 @3 r1', 'barrel 10 1.1 r1; thrower 8 1.2 @4; balloon 3 3 @8', 'cyclops 2 5; kobold 8 1.2 @5 r1', 'boar 8 1.6 r1; shaman 3 3 @4 r1; wyvern 6 1.5 @8', 'berserk 8 1.7; magma 5 2.2 @4 r1', 'imp 36 .22 r1; wraith 8 1 @5; ironorc 8 1.3 @10', 'cyclops 3 4 r1; cultist 10 1.1 @4; shaman 4 2.5 @12 r1', 'wolf 24 .35; boar 8 1.5 @6 r1; thrower 8 1 @14', 'magma 9 1.6; berserk 8 1.6 @5 r1; wyvern 10 1.1 @16 r1', 'ironorc 14 .9 r1; shaman 4 2.5 @4 r1; kobold 12 .9 @12; wraith 8 1.1 @18 r1', 'cyclops 4 3.6; boar 10 1.3 @6 r1; bat 16 .5 @18', 'berserk 12 1.3 r1; cultist 12 1 @6; wyvern 12 1 @18; magma 6 1.8 @20 r1',
      'goblin 20 .4; king @8 r1; orc 10 1.1 @14; ironorc 8 1.3 @26 r1; shaman 4 2.5 @32; cyclops 2 5 @40; boar 8 1.5 @50 r1; wyvern 10 1.1 @58'])
  ];

  /* What there is to learn in a level: every enemy counts as many points as it pays coins */
  LS.worth = l => LS.levels[l].waves.reduce((n, w) => n + w.reduce((m, g) => m + g.n * LS.foes[g.type].gold, 0), 0);

  LS.starAt = [6, 18];                                           // lives left for the second and the third star

  LS.difficulty = [
    { id: 'easy', name: 'Easy', hp: .75, gold: 1.1, desc: 'Weaker enemies and a few more coins.' },
    { id: 'normal', name: 'Normal', hp: 1, gold: 1, desc: 'The way it is meant to be.' },
    { id: 'hard', name: 'Hard', hp: 1.25, gold: 1, desc: 'Tougher enemies. Bring a plan.' }
  ];

  /* Star upgrades: spend stars, take them back whenever you like */
  LS.perks = {
    archer: { name: 'Archers', tiers: [['Keen Eyes', '8% more range'], ['Broadheads', '12% more damage'], ['Lucky Feathers', 'One arrow in ten hits twice as hard']] },
    sword: { name: 'Swordsmen', tiers: [['Better Mail', '18% more health'], ['Quick Boots', 'Fallen soldiers return 30% sooner'], ['Whetstones', '20% more damage, more armour']] },
    magic: { name: 'Magic', tiers: [['Long Staves', '8% more range'], ['Focus', '12% more damage'], ['Dazzle', 'Magic slows its target by a fifth']] },
    powder: { name: 'Gunpowder', tiers: [['Wider Blasts', '12% bigger explosions'], ['Fine Powder', '12% more damage'], ['Bulk Order', 'Costs 12% less']] },
    alch: { name: 'Alchemists', tiers: [['Slow Burn', 'Acid lasts 1 s longer'], ['Strong Brew', '15% more damage'], ['Both Hands', 'Every throw sends a second flask']] },
    hero: { name: 'Heroes', tiers: [['Hearty', '15% more health'], ['Well Rested', 'Abilities ready 20% sooner'], ['Quick Learner', '30% more experience, return 35% sooner']] },
    power: { name: 'Spells', tiers: [['Third Man', 'Three militia instead of two'], ['Hotter Fire', '30% stronger fire rain'], ['On Call', 'Both spells ready 20% sooner']] }
  };
  LS.perkOrder = ['archer', 'sword', 'magic', 'powder', 'alch', 'hero', 'power'];
})();
