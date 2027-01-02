/* Star upgrades: a line of five steps for every kind of tower. The third and the fifth step are a choice between two; it may be changed whenever you like.
   There are 45 stars in the game, and a whole line costs nine: enough for exactly the five towers you like best.
   A step holds its numbers (fx), and LS.towerStats adds them up. What they mean:
   range, dmg, rate, cost, hp, back, splash, hold, venom, wide: a part more (or less) of what is there; armour, crit, pierce, slow, slowT, stun, burnT, life, time, n, haste, cheer: so much on top;
   sky: more damage to flyers; giant: to giants and bosses; mark: whoever is hit takes more from everyone; eat: loses armour; heavy: blasts slow; twice: now and then a shot goes off twice; the rest belongs to one tower. */
(function () {
  'use strict';
  const step = (name, text, fx) => ({ name, text, fx });
  LS.starCost = [1, 1, 2, 2, 3];
  LS.starLines = {
    archer: [
      step('Keen Eyes', '8% more range', { range: .08 }),
      step('Broadheads', '10% more damage', { dmg: .1 }),
      [step('Lucky Feathers', 'One arrow in ten hits twice as hard', { crit: .1 }), step('Quick Fingers', '10% faster', { rate: .1 })],
      step('Fletchers\u2019 Guild', 'Costs 10% less', { cost: .1 }),
      [step('Double Shot', 'One shot in five goes off twice', { twice: .2 }), step('Sky Hunters', '30% more damage to flyers', { sky: .3 })]],
    sword: [
      step('Better Mail', '15% more health', { hp: .15 }),
      step('Quick Boots', 'Fallen soldiers return 30% sooner', { back: .3 }),
      [step('Whetstones', '20% more damage', { dmg: .2 }), step('Heavy Plate', '10% more armour', { armour: .1 })],
      step('Field Surgeon', 'Soldiers mend 2% of their health a second, even in a fight', { mend: .02 }),
      [step('The Fourth Man', 'Four soldiers instead of three', { men: 1 }), step('Last Stand', 'A soldier who falls strikes everyone around him, three times as hard', { last: 3 })]],
    magic: [
      step('Long Staves', '8% more range', { range: .08 }),
      step('Focus', '10% more damage', { dmg: .1 }),
      [step('Dazzle', 'Magic slows whom it hits by a fifth', { dazzle: .2 }), step('Quick Tongue', '10% faster', { rate: .1 })],
      step('Silver Thread', 'Costs 10% less', { cost: .1 }),
      [step('Ward Breaker', 'Goes through half of every magic ward', { breach: .5 }), step('Afterglow', 'Whoever it hits takes 7% more damage from everyone', { mark: .07 })]],
    powder: [
      step('Wider Blasts', '12% bigger explosions', { splash: .12 }),
      step('Fine Powder', '10% more damage', { dmg: .1 }),
      [step('Bulk Order', 'Costs 12% less', { cost: .12 }), step('Short Fuses', '10% faster', { rate: .1 })],
      step('Shock Wave', 'Every blast slows by 20% for a second', { heavy: .2 }),
      [step('Double Charge', 'Every fourth shot is twice as strong', { fourth: 1 }), step('Ringing Ears', 'Every blast stuns for a third of a second', { numb: .34 })]],
    frost: [
      step('Long Winter', 'Cold lasts 1 s longer', { slowT: 1 }),
      step('Deep Cold', 'Slows by 6% more', { slow: .06 }),
      [step('Sharp Ice', '20% more damage', { dmg: .2 }), step('Cold Hands', '12% faster', { rate: .12 })],
      step('Cold Front', '8% more range', { range: .08 }),
      [step('Frostbite', 'Whoever it hits takes 8% more damage from everyone', { mark: .08 }), step('Ice Age', 'The frozen stay frozen 40% longer', { ice: .4 })]],
    ballista: [
      step('Long Arms', '8% more range', { range: .08 }),
      step('Heavy Heads', '10% more damage', { dmg: .1 }),
      [step('Fast Winch', '12% faster', { rate: .12 }), step('Tempered Steel', 'Goes through 20% more armour', { pierce: .2 })],
      step('Ship\u2019s Timber', 'Costs 10% less', { cost: .1 }),
      [step('Deep Wounds', 'Whoever it hits loses a third of the damage again within 3 s', { wound: .33 }), step('Big Game', '25% more damage to giants and bosses', { giant: .25 })]],
    hammer: [
      step('Heavier Weight', '10% more damage', { dmg: .1 }),
      step('Deep Footing', '8% more range', { range: .08 }),
      [step('Concussion', 'Stuns for 0.2 s more', { stun: .2 }), step('Oiled Chain', '12% faster', { rate: .12 })],
      step('Scrap Iron', 'Costs 10% less', { cost: .1 }),
      [step('The Third Blow', 'Every third blow is twice as strong', { third: 1 }), step('Cracked Plates', 'Whoever it hits loses 15% of their armour for 3 s', { eat: .15 })]],
    flame: [
      step('Bigger Bellows', '10% more range', { range: .1 }),
      step('Hot Coals', '10% more damage', { dmg: .1 }),
      [step('Wide Mouth', 'The fire spreads 25% wider', { wide: .25 }), step('Pitch', 'Burns 2 s longer', { burnT: 2 })],
      step('Charcoal Yard', 'Costs 10% less', { cost: .1 }),
      [step('Melting Point', 'Whoever burns loses 12% of their armour', { eat: .12 }), step('Tinder', 'Whoever dies burning goes up in flames, and burns everyone close', { pyre: .14 })]],
    thorn: [
      step('Deep Roots', '8% more range', { range: .08 }),
      step('Bitter Sap', 'Poison hurts 30% more', { venom: .3 }),
      [step('Firm Grip', 'Roots hold 20% longer, spores stay 1 s longer', { hold: .2, time: 1 }), step('Spring Growth', '12% faster', { rate: .12 })],
      step('Seedlings', 'Costs 10% less', { cost: .1 }),
      [step('One More Root', 'Holds one enemy more, and spores spread 20% wider', { n: 1, splash: .2 }), step('Weak Knees', 'Whoever it hits takes 10% more damage from everyone', { mark: .1 })]],
    crypt: [
      step('Wide Graveyard', '8% more range', { range: .08 }),
      step('Sharp Fingers', '15% more damage', { dmg: .15 }),
      [step('Thick Skulls', '25% more health', { hp: .25 }), step('Restless Dead', 'They rise 12% sooner', { rate: .12 })],
      step('Shallow Graves', 'Costs 10% less', { cost: .1 }),
      [step('Crowded Grave', 'One more of the dead at once', { n: 1 }), step('Grave Chill', 'Whoever the dead touch is slowed by 25%', { chill: .25 })]],
    griffin: [
      step('Wide Wings', '8% more range', { range: .08 }),
      step('Sharp Beaks', '10% more damage', { dmg: .1 }),
      [step('Lords of the Sky', '25% more damage to flyers', { sky: .25 }), step('Swift Wings', '12% faster', { rate: .12 })],
      step('Tame Hatchlings', 'Costs 10% less', { cost: .1 }),
      [step('Screech', 'One strike in five stuns for 0.8 s', { shriek: .8 }), step('Shiny Things', 'Whoever falls to a griffin pays 2 coins more', { shiny: 2 })]],
    drum: [
      step('Big Skins', '8% more range', { range: .08 }),
      step('Hard Sticks', 'Every beat hurts 30% more', { dmg: .3 }),
      [step('Quick March', 'Towers nearby 4% faster still', { haste: .04 }), step('Battle Song', 'Soldiers nearby hit 10% harder still', { cheer: .1 })],
      step('Village Drums', 'Costs 10% less', { cost: .1 }),
      [step('Heart Stopper', 'Every fifth beat stuns everyone for half a second', { fifth: .5 }), step('Slow March', 'Every beat slows whoever hears it by 15%', { march: .15 })]]
  };
  /* One step of a line, with the choice made: pick is 0 or 1 */
  LS.starStep = (type, i, pick = 0) => { const q = LS.starLines[type][i]; return Array.isArray(q) ? q[pick] : q; };
  /* How far a line has come, [steps, choice at the third, choice at the fifth]; a plain number is a line with the first choice of each */
  LS.starLine = (perks, type) => { const q = perks && perks[type]; return Array.isArray(q) ? q : [q || 0, 0, 0]; };
  /* Everything a line adds up to */
  LS.starFx = function (type, perks) { const fx = {}, [n, a, b] = LS.starLine(perks, type); for (let i = 0; i < n; i++) { const q = LS.starStep(type, i, i === 2 ? a : b).fx; for (const k in q) fx[k] = (fx[k] || 0) + q[k]; } return fx; };
  LS.starSpent = q => LS.starCost.slice(0, q[0]).reduce((n, c) => n + c, 0);
})();
