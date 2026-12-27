/* Twelve heroes. Each has one ability to press and one habit that always works. */
(function () {
  'use strict';
  LS.heroOrder = ['maren', 'wren', 'barley', 'ottoline', 'isolde', 'goran', 'pip', 'vesna', 'granny', 'piper', 'bruna', 'tock'];
  LS.heroes = {
    maren: { name: 'Maren Oakhand', title: 'Shield of the valley', role: 'Guardian', hp: 260, armour: .4, dmg: [14, 20], rate: 1.0, speed: 82, kind: 'phys', diff: 1,
      ability: { name: 'Hold the Line', cd: 22, desc: 'For 6 s Maren and every soldier near her take 70% less damage. She heals a quarter of her health.' }, passive: { name: 'Shield Bash', desc: 'Every fourth hit stuns.' }, bio: 'She was painting her door when the scarecrows came. She brought the door.' },
    wren: { name: 'Wren Fletcher', title: 'The orchard\u2019s aim', role: 'Archer', hp: 150, armour: .05, dmg: [11, 16], rate: .85, range: 185, speed: 92, kind: 'phys', diff: 1,
      ability: { name: 'Arrow Rain', cd: 18, desc: 'Arrows pour onto the thickest crowd nearby.' }, passive: { name: 'Hobbling Shot', desc: 'Every arrow slows by a quarter.' }, bio: 'Can take an apple off a branch without waking the bird on it.' },
    barley: { name: 'Brother Barley', title: 'Keeper of the cask', role: 'Healer', hp: 230, armour: .2, dmg: [13, 19], rate: 1.15, speed: 76, kind: 'phys', diff: 1,
      ability: { name: 'Open the Cask', cd: 20, desc: 'Heals everyone near him by half, and spills an ale puddle that slows enemies.' }, passive: { name: 'Good Company', desc: 'Soldiers near him heal all the time, even while fighting.' }, bio: 'Took a vow of silence once. It lasted until lunch.' },
    ottoline: { name: 'Ottoline Spark', title: 'Mostly fireproof', role: 'Gunner', hp: 160, armour: .1, dmg: [14, 22], rate: 1.2, range: 150, speed: 84, kind: 'blast', diff: 2,
      ability: { name: 'Powder Keg', cd: 16, desc: 'Rolls a keg into the crowd. It goes off with a very large bang and stuns.' }, passive: { name: 'Double Load', desc: 'Every fifth shot sprays everything in front of her.' }, bio: 'Her eyebrows are drawn on. Please don\u2019t mention it.' },
    isolde: { name: 'Isolde Lampwright', title: 'Lighter of marsh lamps', role: 'Mage', hp: 145, armour: 0, dmg: [15, 22], rate: 1.25, range: 165, speed: 80, kind: 'magic', diff: 2,
      ability: { name: 'Will-o\u2019-Wisps', cd: 17, desc: 'Six wisps fly out, find their own enemies and set them alight.' }, passive: { name: 'Kindle', desc: 'Her hits keep burning for 3 s.' }, bio: 'Keeps a flame that has never gone out. It has opinions.' },
    goran: { name: 'Goran Anvil', title: 'Smith of Mill Crossing', role: 'Tower smith', hp: 280, armour: .3, dmg: [22, 33], rate: 1.45, speed: 68, kind: 'phys', diff: 2,
      ability: { name: 'Stoke the Forges', cd: 28, desc: 'Every tower around him works 55% faster for 8 s.' }, passive: { name: 'Anvil Blow', desc: 'Every third hit shakes the ground, hurting and stunning everyone close.' }, bio: 'Says little. Fixes everything.' },
    pip: { name: 'Pip Gosling', title: 'And Duchess, a goose', role: 'Skirmisher', hp: 190, armour: .15, dmg: [15, 21], rate: .7, speed: 150, kind: 'phys', glide: true, diff: 2,
      ability: { name: 'Honk!', cd: 18, desc: 'Duchess honks. Enemies around them turn and run back down the road.' }, passive: { name: 'Off the Path', desc: 'Goes straight over any ground, and hits wounded enemies twice as hard.' }, bio: 'Pip is nine. Duchess is in charge.' },
    vesna: { name: 'Vesna Skye', title: 'Falconer of the moor', role: 'Falconer', hp: 155, armour: .05, dmg: [12, 18], rate: .95, range: 195, speed: 88, kind: 'phys', diff: 2,
      ability: { name: 'Stoop', cd: 20, desc: 'Her falcon dives on the strongest enemy anywhere on the map for heavy damage.' }, passive: { name: 'Sharp Eyes', desc: 'Towers near her see 12% farther. She hits flyers much harder.' }, bio: 'The falcon\u2019s name is a secret between the two of them.' },
    granny: { name: 'Granny Thistle', title: 'Herbs, cures, grudges', role: 'Hex-weaver', hp: 165, armour: 0, dmg: [13, 19], rate: 1.2, range: 150, speed: 66, kind: 'magic', diff: 3,
      ability: { name: 'Hen Hex', cd: 24, desc: 'Up to four enemies become harmless hens for 7 s, and take half as much damage again.' }, passive: { name: 'Nettle Brew', desc: 'Her flasks leave a poison that ignores armour.' }, bio: 'Knows what you did. Has soup on.' },
    piper: { name: 'Corvin Reed', title: 'The piper', role: 'Trickster', hp: 160, armour: .05, dmg: [16, 23], rate: 1.0, range: 160, speed: 92, kind: 'magic', diff: 3,
      ability: { name: 'Backwards Tune', cd: 26, desc: 'Everyone in earshot walks backwards for 3.5 s, wondering why.' }, passive: { name: 'Lullaby', desc: 'Some hits put the enemy to sleep for 2 s.' }, bio: 'Paid once to lead the rats away. They write to him.' },
    bruna: { name: 'Bruna', title: 'Retired dancing bear', role: 'Brawler', hp: 340, armour: .15, dmg: [22, 32], rate: 1.15, speed: 80, kind: 'phys', diff: 2,
      ability: { name: 'Roar', cd: 22, desc: 'Stuns everyone around her for 2 s, then she fights 60% faster for 6 s.' }, passive: { name: 'Big Paws', desc: 'Swipes up to three enemies at once and never stops healing.' }, bio: 'Left the circus. Kept the hat.' },
    tock: { name: 'Tock', title: 'The clockwork guard', role: 'Timekeeper', hp: 290, armour: .5, dmg: [27, 39], rate: 1.2, speed: 64, kind: 'phys', diff: 3,
      ability: { name: 'Stop the Clock', cd: 32, desc: 'Every enemy on the map freezes for 4 s.' }, passive: { name: 'Wound Up', desc: 'Once a minute, when he falls, he winds himself up and rises again.' }, bio: 'Struck twelve for a hundred years. Now strikes everyone.' }
  };
  LS.heroStart = ['maren', 'wren', 'barley'];
  LS.heroXP = [0, 160, 400, 760, 1280, 2000, 3000, 4400];
})();
