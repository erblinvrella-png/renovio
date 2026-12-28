/* Fifteen battles, their waves, and the star upgrades. The last five are below the ground.
   Wave shorthand: "type count gap @start rROAD", groups split by ";". */
(function () {
  'use strict';
  const parse = s => s.split(';').map(g => { const p = g.trim().split(/\s+/), o = { type: p[0], n: 1, gap: 1, at: 0, road: 0 }; let k = 0; for (const q of p.slice(1)) { if (q[0] === '@') o.at = +q.slice(1); else if (q[0] === 'r') o.road = +q.slice(1); else if (k++ === 0) o.n = +q; else o.gap = +q; } return o; });
  /* size scales every group of three or more, so a level can be tuned without rewriting it */
  const L = (o, waves) => ({ ...o, waves: waves.map(parse).map(w => w.map(g => g.n < 3 || !o.size ? g : { ...g, n: Math.max(2, Math.round(g.n * o.size)), gap: g.gap / Math.sqrt(o.size) })) });

  LS.levels = [
    L({ coins: 265, hp: 1.25, size: 1, rest: 15, boss: 'grub', hero: 'ottoline', text: 'The harvest is in, and the goblins have smelled it. Hold the road to the castle.' }, [
      'goblin 5 1.5', 'goblin 9 1', 'goblin 7 1; orc 2 2.6 @7', 'goblin 8 .8; bat 3 1.7 @5', 'orc 5 2; goblin 9 .7 @5', 'goblin 10 .6; bat 5 1.3 @5; orc 4 1.8 @9; goblin 7 .6 @16',
      'goblin 8 .9; grub @8; bat 4 1.5 @12; goblin 9 .8 @16; orc 4 2.2 @24']),
    L({ coins: 300, hp: 1.14, size: 1.1, rest: 14, boss: 'drummer', hero: 'isolde', text: 'Drums under the trees. Something big is keeping the beat.' }, [
      'goblin 9 .9', 'goblin 6 .9; barrel 2 3 @7', 'wolf 5 1.4; bat 3 1.4 @6', 'doorgob 3 2.4; goblin 10 .7 @4', 'barrel 5 2.2; wolf 4 1.2 @9; bat 4 1.2 @13', 'orc 6 1.7; goblin 12 .6 @4; doorgob 3 2 @12', 'wolf 8 .9; barrel 4 2 @7; doorgob 5 1.7 @10',
      'goblin 10 .7; drummer @7; wolf 5 1.3 @10; bat 6 1.2 @14; doorgob 4 1.8 @17; barrel 3 2.5 @21; goblin 12 .6 @26']),
    L({ coins: 390, hp: 1.11, size: 0.9, rest: 15, boss: 'boulder', hero: 'goran', text: 'Two roads, one bridge. Hold the far side, and they have to come to you.' }, [
      'goblin 6 1; goblin 6 1 @5 r1', 'orc 4 2; wolf 4 1.2 @6 r1', 'bat 5 1.3; doorgob 4 1.6 @4 r1', 'ironorc 2 3; goblin 10 .7 @2 r1', 'kite 5 1.5; barrel 4 2.2 @4 r1', 'ironorc 4 2.6 r1; orc 5 1.8', 'wolf 8 .9; kite 6 1.1 @5 r1; barrel 3 2 @10 r1', 'ironorc 5 2.2; doorgob 6 1.2 @3 r1; goblin 12 .5 @10 r1', 'ogre 2 6; bat 8 .9 @4 r1; orc 5 1.6 @8 r1',
      'goblin 8 .7; boulder @6 r1; kite 6 1.2 @12; ironorc 3 2.5 @18; ogre @24 r1; wolf 6 1 @28 r1']),
    L({ coins: 420, hp: 1.5, size: 1, rest: 12, boss: 'packmaster', hero: 'pip', text: 'The old wall has stood for three hundred years. Tonight it needs help.' }, [
      'goblin 10 .8', 'wolf 6 1.1; doorgob 4 1.6 @6', 'orc 6 1.6; shaman @5; bat 4 1.2 @9', 'thrower 4 2; goblin 10 .7 @3', 'ironorc 4 2.3; balloon 1 1 @6; kite 5 1.2 @8', 'ogre 2 6; shaman 2 4 @2; wolf 6 .9 @12', 'thrower 6 1.5; barrel 5 1.8 @4; balloon 2 5 @8', 'ironorc 6 1.9; shaman 2 5 @3; doorgob 7 1 @12', 'wolf 14 .6; kite 8 .9 @6; ogre 2 5 @10; balloon 2 4 @14',
      'ironorc 4 2; packmaster @8; thrower 5 1.6 @12; shaman 2 4 @14; balloon 2 5 @18; wolf 8 .9 @24; ogre 2 4 @28; kite 6 1.1 @34']),
    L({ coins: 700, hp: 0.92, size: 0.7, rest: 15, boss: 'batqueen', hero: 'vesna', text: 'By day the moor is quiet. By night the sky is full of wings.' }, [
      'skeleton 7 1; bat 4 1.2 @6 r1', 'imp 10 .5; orc 5 1.6 @3', 'cultist 3 2.5; ghoul 5 1.2 @6 r1', 'ironorc 4 2.2 r1; imp 12 .45 @4', 'cultist 5 2; skeleton 10 .7 @3 r1; wraith 3 1.6 @10 r1', 'ghoul 8 1.1 r1; thrower 5 1.6 @2; balloon 2 4 @8', 'imp 18 .35; bat 8 .9 @8 r1; ogre 2 5 @6', 'skeleton 14 .5; cultist 5 1.9 @4 r1; shaman 2 4 @8; wraith 3 1.8 @12', 'ghoul 12 .7 r1; thrower 6 1.4 @4; bat 10 .8 @10', 'cultist 7 1.6; ironorc 5 1.8 @5 r1; imp 20 .3 @14; wraith 5 1.3 @20 r1',
      'bat 6 .9; batqueen @8; skeleton 10 .8 @10 r1; cultist 5 1.8 @16; ghoul 8 1 @22 r1; imp 14 .4 @26 r1; ogre 2 5 @30']),
    L({ coins: 500, hp: 1.59, size: 1.25, rest: 9, boss: 'bogbelly', hero: 'granny', text: 'Keep to the planks. Whatever lives in the mud does not.' }, [
      'goblin 14 .6', 'kobold 4 2; doorgob 5 1.4 @6', 'slime 3 2.4; imp 10 .5 @6', 'magma 2 4; goblin 14 .5 @3', 'kobold 7 1.5; wolf 6 .9 @8', 'slime 6 1.6; shaman 2 3 @3; thrower 6 1.4 @6', 'magma 4 2.8; cultist 5 1.6 @5; wraith 2 2 @10', 'imp 20 .35; kobold 7 1.3 @4; bat 8 .8 @12', 'ogre 4 3; slime 6 1.4 @3; barrel 6 1.5 @12; balloon 2 4 @14', 'magma 5 2.4; thrower 7 1.2 @5; ghoul 10 .7 @15', 'cultist 9 1.3; slime 9 1.1 @6; ironorc 6 1.6 @14; wraith 4 1.6 @18',
      'magma 3 3; bogbelly @8; slime 6 1.6 @12; imp 16 .4 @20; shaman 3 3 @24; ogre 3 3 @28; kobold 6 1.4 @34']),
    L({ coins: 700, hp: 1.4, size: 1.15, rest: 10, boss: 'crusher', hero: 'piper', text: 'The miners left in a hurry. The machine they left behind is still running.' }, [
      'ironorc 4 2; goblin 12 .6 @3 r1', 'boar 3 3; wolf 6 .9 @5 r1', 'kobold 7 1.4 r1; bat 8 .8 @5', 'berserk 3 3; thrower 5 1.5 @4 r1', 'boar 4 2.6 r1; mimic @6; cultist 6 1.5 @5', 'ironorc 8 1.5; shaman 3 3 @4; wyvern 3 2.4 @8 r1', 'barrel 8 1.3 r1; berserk 4 2.6 @5; imp 18 .35 @12 r1', 'wyvern 6 1.6; boar 5 2.2 @4 r1; mimic @12', 'magma 5 2.4; kobold 8 1.2 @5 r1; ogre 3 4 @6; balloon 2 4 @12', 'ironorc 9 1.3 r1; berserk 5 2.3 @6; kite 10 .7 @14', 'boar 8 1.8; thrower 8 1.1 @4 r1; ogre 4 3 @14 r1', 'wyvern 8 1.4 r1; magma 6 2.2 @3; cultist 8 1.3 @14; mimic 2 5 @18 r1',
      'ironorc 6 1.6; crusher @8; berserk 4 2.6 @10 r1; shaman 3 3 @20; boar 5 2.2 @24 r1; wyvern 6 1.5 @32; mimic 2 4 @38 r1']),
    L({ coins: 900, hp: 1.47, size: 0.8, rest: 15, boss: 'mammoth', hero: 'bruna', text: 'This is where they all come from. Two roads lead out of the camp, and both lead to you.' }, [
      'goblin 12 .6; doorgob 6 1.3 r1', 'wolf 8 .8; orc 8 1.3 r1', 'kite 8 1.1; barrel 6 1.4 @3 r1', 'cyclops; thrower 6 1.4 @4 r1', 'ogre 4 3 r1; cultist 7 1.4 @4; balloon 3 3 @9 r1', 'imp 20 .3; kobold 8 1.2 @4 r1; ironorc 6 1.6 @10', 'berserk 5 2.3 r1; shaman 3 3 @3 r1; kite 10 .7 @9', 'cyclops 2 6 r1; doorgob 10 .9 @6', 'magma 6 2.1; wyvern 7 1.4 @5 r1; wolf 10 .6 @15', 'boar 8 1.7; ogre 4 3 @4 r1; shaman 3 3 @10 r1; wraith 5 1.4 @14', 'cyclops 2 5; berserk 6 2 @5 r1; goblin 26 .3 @14 r1', 'kobold 10 1 r1; thrower 9 1 @4; barrel 10 1.1 @12; wyvern 6 1.4 @20 r1; kite 10 .7 @22',
      'boar 5 2; mammoth @8 r1; cyclops @14; doorgob 10 .9 @20 r1; shaman 3 3 @24; ogre 4 3 @26; wyvern 8 1.3 @32; wolf 12 .6 @38 r1']),
    L({ coins: 920, hp: 1.26, size: 0.85, rest: 9, boss: 'giant', hero: 'tock', text: 'Snow in the pass, and footprints as long as a wagon.' }, [
      'cultist 6 1.5; goblin 12 .5 @3 r1', 'boar 4 2.3 r1; ironorc 6 1.6 @3', 'bat 12 .7; thrower 6 1.3 @4 r1', 'berserk 5 2.2; shaman 2 4 @4; wolf 10 .6 @9 r1', 'troll 2 6 r1; magma 4 2.4 @4; balloon 2 4 @10', 'cyclops 2 5; wyvern 6 1.5 @6 r1', 'barrel 12 1 r1; ghoul 10 .9 @5; shaman 3 3 @8', 'boar 8 1.6; ironorc 8 1.3 @4 r1; wraith 6 1.3 @10', 'imp 30 .25; troll 3 4 @6 r1; berserk 5 2 @12', 'magma 8 1.8 r1; kobold 10 1 @5; thrower 8 1.1 @14 r1', 'cyclops 3 4.5 r1; shaman 4 2.6 @4 r1; wolf 16 .45 @14', 'troll 4 3; boar 8 1.6 @6 r1; bat 14 .6 @16 r1', 'berserk 9 1.6 r1; ogre 5 2.4 @5; wyvern 10 1.1 @16',
      'ironorc 8 1.4; giant @8; boar 6 1.9 @12 r1; troll 3 4 @20 r1; shaman 4 2.6 @26; berserk 6 2 @32 r1; wyvern 10 1.1 @40; cyclops 2 5 @44']),
    L({ coins: 1350, hp: 1.3, size: 0.8, rest: 15, boss: 'king', text: 'The last fire in the north. If it goes out, the Hollow King walks free.' }, [
      'goblin 20 .4; skeleton 10 .8 r1', 'bat 10 .7 r1; ghoul 9 .8 @4', 'ironorc 8 1.3; cultist 7 1.4 @3 r1', 'barrel 10 1.1 r1; bonearcher 7 1.2 @4; balloon 3 3 @8', 'cyclops 2 5; kobold 8 1.2 @5 r1', 'necro 2 5 r1; skeleton 12 .6 @3 r1; wyvern 6 1.5 @8', 'berserk 8 1.7; magma 5 2.2 @4 r1', 'imp 36 .22 r1; wraith 8 1 @5; ironorc 8 1.3 @10', 'cyclops 3 4 r1; cultist 10 1.1 @4; shaman 4 2.5 @12 r1', 'ghoul 18 .45; boar 8 1.5 @6 r1; bonearcher 8 1 @14', 'troll 3 4; berserk 8 1.6 @5 r1; wyvern 10 1.1 @16 r1', 'ironorc 14 .9 r1; necro 3 4 @4 r1; kobold 12 .9 @12; wraith 8 1.1 @18 r1', 'cyclops 4 3.6; ogre 7 1.8 @6 r1; bat 16 .5 @18', 'berserk 12 1.3 r1; skeleton 24 .35 @6; wyvern 12 1 @18; magma 6 1.8 @20 r1',
      'skeleton 18 .4; king @8 r1; ghoul 10 1.1 @14; bonearcher 8 1.3 @26 r1; necro 3 4 @32; cyclops 2 5 @40; troll 3 4 @50 r1; wyvern 10 1.1 @58']),

    /* ---- Below ---- */
    L({ coins: 900, hp: 1.42, size: 1.15, rest: 12, boss: 'webmother', hero: 'alder', text: 'Down the stairs behind the beacon. Something has hung the walls with silk.' }, [
      'goblin 14 .5; spider 3 2 @5 r1', 'spiderling 12 .4 r1; orc 8 1.2', 'moth 5 1.4; ironorc 6 1.6 @3', 'spider 7 1.2 r1; ogre 2 5', 'kobold 9 1.1; spiderling 14 .35 @6 r1; bat 8 .8 @8', 'brood 2 5 r1; troll; berserk 5 2 @5', 'moth 8 1.1; spider 8 1.1 @4 r1', 'golem; shaman 3 3 @3; ironorc 8 1.3 @6', 'brood 4 3 r1; kobold 10 1 @5; mimic @12', 'troll 2 5; moth 9 1 @6; spider 8 1 @12 r1', 'gargoyle 5 1.5; berserk 8 1.5 @4; spiderling 24 .25 @10 r1', 'golem 2 6; brood 4 2.6 @4 r1; cultist 8 1.2 @10', 'spider 14 .8 r1; troll 3 4 @3; moth 12 .8 @12',
      'spider 8 1 r1; webmother @8; brood 4 3 @14 r1; ogre 3 4 @20; moth 8 1 @30; spiderling 20 .3 @36 r1']),
    L({ coins: 1040, hp: 1.31, size: 0.9, rest: 12, boss: 'morel', text: 'It is bright down here, and everything that glows is breathing.' }, [
      'sporeling 8 1.1; goblin 12 .5 @4 r1', 'slime 4 2.4 r1; moth 5 1.4 @4', 'ironorc 8 1.3; sporeling 8 1 @4 r1', 'spider 8 1 r1; ogre 3 4 @2', 'slime 6 1.8; cultist 8 1.2 @5 r1; moth 6 1.2 @8', 'troll 2 5 r1; sporeling 12 .7 @4; shaman 3 3 @6', 'moth 8 1; berserk 7 1.6 @6 r1', 'slime 9 1.3 r1; gargoyle 4 1.8 @6; mimic @14', 'golem 2 6; sporeling 14 .6 @3 r1; kobold 9 1 @10', 'brood 5 2.2 r1; slime 8 1.4 @6; wraith 6 1.2 @12 r1', 'troll 4 3; moth 8 1 @6 r1; cultist 10 1 @12', 'gargoyle 5 1.7; golem 2 6 @4 r1; sporeling 16 .5 @14', 'slime 12 1; berserk 9 1.4 @5 r1; troll 3 3.5 @12; spider 14 .6 @18 r1',
      'sporeling 12 .7; morel @8 r1; slime 8 1.4 @14; moth 8 1 @22 r1; troll 3 4 @30; gargoyle 5 1.8 @38']),
    L({ coins: 1100, hp: 1.18, size: 1, rest: 12, boss: 'tharn', text: 'A hall for a thousand guests. The sea came instead.' }, [
      'skeleton 10 .8; skeleton 10 .8 r1', 'ghoul 6 1.2; slime 4 2 @4 r1', 'bonearcher 6 1.3 r1; skeleton 12 .6 @3', 'gargoyle 4 1.7; ghoul 8 1 @5 r1', 'necro 2 5; skeleton 12 .6 @3 r1; wraith 5 1.4 @8', 'golem 1 1 r1; bonearcher 8 1.1 @4; slime 6 1.5 @8 r1', 'ghoul 14 .6; mimic @6 r1; gargoyle 4 1.7 @9 r1', 'necro 3 4 r1; ironorc 10 1.1 @2; skeleton 16 .4 @10', 'troll 3 3.6; bonearcher 10 .9 @4 r1; wraith 8 1 @12', 'golem 2 5; ghoul 14 .6 @5 r1; gargoyle 6 1.4 @12', 'slime 12 1 r1; necro 3 4 @4; berserk 9 1.4 @10', 'skeleton 26 .3; skeleton 26 .3 @4 r1; bonearcher 10 .9 @12; wraith 8 1 @16 r1', 'golem 3 4.5 r1; gargoyle 8 1.2 @5; ghoul 16 .5 @14', 'troll 4 3; necro 4 3 @4 r1; mimic 2 4 @10; slime 14 .8 @14 r1; wraith 10 .9 @20',
      'skeleton 14 .6; tharn @8 r1; bonearcher 10 1 @14; golem 2 6 @20; ghoul 14 .6 @30 r1; gargoyle 8 1.2 @38; necro 3 4 @44']),
    L({ coins: 1000, hp: 1.93, size: 1.25, rest: 11, boss: 'vharn', text: 'The dragons came here to die. One of them has not finished.' }, [
      'skeleton 14 .5; kite 4 1.6 @4', 'ghoul 10 .8; wyvern 4 1.6 @6', 'bonearcher 8 1.1; ironorc 10 1 @6', 'drake 2 5; skeleton 18 .4 @4', 'gargoyle 8 1.1; boar 6 1.8 @5', 'necro 3 3.5; ghoul 14 .6 @4; wyvern 6 1.3 @12', 'cyclops 2 5; bonearcher 10 .9 @6; wraith 8 1 @14', 'drake 4 3; berserk 10 1.2 @6', 'golem 2 5; skeleton 24 .3 @4; kite 10 .8 @12', 'wyvern 14 .7; troll 4 3 @6; necro 3 4 @10', 'drake 5 2.6; ghoul 20 .45 @6; gargoyle 8 1 @14', 'cyclops 4 3.4; bonearcher 14 .7 @5; wraith 10 .9 @16', 'golem 4 3.6; wyvern 12 .8 @8; boar 10 1.2 @16', 'drake 7 2; troll 4 3 @6; necro 4 3 @10; ghoul 20 .4 @20',
      'skeleton 20 .4; vharn @8; drake 4 3 @16; bonearcher 12 .9 @22; golem 3 4 @30; wyvern 12 .8 @40; cyclops 3 4 @46']),
    L({ coins: 1600, hp: 0.89, size: 0.8, rest: 14, boss: 'malgrath', text: 'This is what the goblins were running from.' }, [
      'imp 20 .35; ironorc 10 1 @3 r1', 'berserk 6 1.6; ghoul 10 .8 @4 r1', 'magma 5 2 r1; gargoyle 6 1.3 @5', 'golem; skeleton 18 .4 @3 r1; necro 2 4 @6 r1', 'drake 3 3.4 r1; cultist 10 1 @4', 'troll 3 3.6; imp 30 .25 @5 r1; ogre 3 3 @10 r1', 'berserk 10 1.2 r1; slime 9 1.2 @4; wraith 8 1 @12', 'golem 2 5 r1; bonearcher 12 .8 @4; gargoyle 8 1 @12 r1', 'magma 10 1.4; ghoul 18 .5 @6 r1; shaman 4 2.5 @8', 'cyclops 4 3.2; drake 4 3 @6 r1; necro 3 4 @12', 'skeleton 30 .25 r1; troll 4 3 @4; moth 12 .7 @14', 'golem 3 4; berserk 12 1 @5 r1; imp 36 .2 @16', 'drake 6 2.2; ironorc 16 .7 @4 r1; mimic 2 4 @14; cultist 12 .9 @18', 'cyclops 4 3 r1; magma 10 1.3 @5; gargoyle 12 .8 @14; necro 4 3 @18 r1', 'golem 3 4; golem 3 4 @2 r1; ghoul 26 .35 @12; drake 5 2.4 @20 r1; wraith 12 .7 @26',
      'malgrath @6 r2; berserk 8 1.5 @14 r1; troll 3 4 @24; magma 8 1.6 @34 r1; drake 5 2.6 @46; golem 2 6 @58 r1; imp 30 .3 @66'])
  ];

  /* What there is to learn in a level: every enemy counts as many points as it pays coins */
  LS.worth = l => LS.levels[l].waves.reduce((n, w) => n + w.reduce((m, g) => m + g.n * LS.foes[g.type].gold, 0), 0);

  LS.upper = 10;                                                 // so many battles lie above the ground; the rest is below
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
