/* The horde. armour blunts blades, arrows and (half) blasts; ward blunts magic; nothing blunts acid. wide: how far off soldiers stand to fight it.
   look: the picture it starts with if that is not its own; looks: others it can take on; calls: whom it brings along; next: what it turns into.
   What the special numbers do is written down in sim/foes.js. */
(function () {
  'use strict';
  LS.foes = {
    goblin: { name: 'Goblin', hp: 42, speed: 44, dmg: [2, 4], rate: 1.0, gold: 5, h: 39, wide: 28, note: 'Small, loud and never alone.' },
    orc: { name: 'Orc', hp: 105, speed: 32, dmg: [5, 8], rate: 1.3, gold: 9, h: 53, note: 'Slow and sturdy, with a heavy axe.' },
    wolf: { name: 'Wolf', hp: 62, speed: 88, dmg: [3, 6], rate: .8, gold: 8, h: 38, wide: 40, note: 'Very fast. Have swordsmen waiting for it.' },
    bat: { name: 'Cave Bat', hp: 48, speed: 60, fly: true, gold: 8, h: 33, note: 'Flies. Only archers, magic, alchemists and rockets can reach it.' },
    nipper: { name: 'Nipper', hp: 18, speed: 60, dmg: [1, 2], rate: .8, gold: 1, h: 32, wide: 25, note: 'Rides inside barrels. Bites ankles.' },
    barrel: { name: 'Barrel Roller', hp: 150, speed: 56, dmg: [18, 26], rate: 1, gold: 14, h: 46, wide: 30, note: 'Bursts on the first soldier it meets. Three nippers climb out.' },
    ironorc: { name: 'Iron Orc', hp: 150, speed: 30, dmg: [8, 12], rate: 1.3, armour: .6, gold: 17, h: 51, note: 'Heavy armour. Arrows bounce off it; magic and acid do not.' },
    cultist: { name: 'Cultist', hp: 130, speed: 36, dmg: [7, 11], rate: 1.2, ward: .7, gold: 15, h: 49, note: 'A charm soaks up most magic. Use arrows and blasts.' },
    shaman: { name: 'Shaman', hp: 140, speed: 32, dmg: [5, 8], rate: 1.3, gold: 21, h: 55, note: 'Heals everyone around him, unless a soldier keeps him busy.' },
    kobold: { name: 'Kobold Digger', hp: 115, speed: 42, dmg: [7, 11], rate: 1.1, gold: 15, h: 40, note: 'Tunnels under your soldiers. Nothing can hit it down there.' },
    thrower: { name: 'Axe Thrower', hp: 85, speed: 36, dmg: [8, 12], rate: 1.5, reach: 125, gold: 13, h: 46, note: 'Stops to throw axes at soldiers from a distance.' },
    berserk: { name: 'Berserker', hp: 240, speed: 36, dmg: [14, 20], rate: 1.4, armour: .2, sweep: 56, gold: 26, h: 56, wide: 40, note: 'Two axes. Cuts every soldier around him at once.' },
    imp: { name: 'Imp', hp: 26, speed: 78, fly: true, gold: 3, h: 31, note: 'Flies. Weak and quick, and always in a swarm.' },
    magma: { name: 'Magma Brute', hp: 280, speed: 27, dmg: [8, 12], rate: 1.2, ward: .4, aura: 9, gold: 28, h: 55, note: 'Anyone standing close to it burns.' },
    boar: { name: 'Boar Rider', hp: 320, speed: 46, dmg: [14, 20], rate: 1.3, armour: .3, gold: 30, h: 44, wide: 44, note: 'Charges when the road is clear and knocks soldiers flat.' },
    wyvern: { name: 'Wyvern Rider', hp: 140, speed: 50, fly: true, armour: .35, gold: 18, h: 48, note: 'An armoured flyer. Magic and acid bring it down best.' },
    balloon: { name: 'Bomb Balloon', hp: 210, speed: 27, fly: true, bomb: [16, 24], gold: 24, h: 72, note: 'Flies, slowly, and drops bombs on your soldiers.' },
    wraith: { name: 'Wraith', hp: 125, speed: 40, fly: true, armour: .8, gold: 20, h: 54, note: 'Floats over every wall. Arrows go right through it; magic does not.' },
    cyclops: { name: 'Cyclops', hp: 950, speed: 21, dmg: [32, 46], rate: 1.8, sweep: 68, armour: .1, gold: 72, lives: 3, h: 93, wide: 52, big: true, note: 'Huge. Costs three lives if it gets through.' },
    doorgob: { name: 'Door Goblin', hp: 120, speed: 38, dmg: [3, 6], rate: 1.1, armour: .55, gold: 11, h: 44, wide: 32, looks: ['doorgob2'], note: 'Hides behind somebody\u2019s front door. When it breaks, he runs.' },
    kite: { name: 'Kite Goblin', hp: 62, speed: 54, fly: true, gold: 7, h: 70, calls: ['goblin'], note: 'Flies. Shoot him down, and he walks the rest of the way.' },
    ogre: { name: 'Ogre', hp: 520, speed: 26, dmg: [20, 30], rate: 1.7, fell: 3, gold: 42, lives: 2, h: 73, wide: 46, big: true, note: 'Every third blow knocks a soldier flat. Costs two lives.' },
    slime: { name: 'Slime', hp: 190, speed: 28, dmg: [6, 9], rate: 1.2, gold: 10, h: 31, wide: 34, calls: ['slimelet'], note: 'Splits in two when it dies. Fire stops that.' },
    slimelet: { name: 'Slimelet', hp: 58, speed: 44, dmg: [3, 5], rate: 1, gold: 3, h: 20, wide: 25, note: 'Half a slime, and twice as quick.' },
    mimic: { name: 'Mimic', hp: 330, speed: 34, dmg: [20, 28], rate: 1.3, armour: .7, steal: 60, gold: 60, h: 48, wide: 36, look: 'mimic0', looks: ['mimic0'], note: 'A treasure chest with teeth. If it gets away, some of your coins go with it.' },
    troll: { name: 'Troll', hp: 600, speed: 24, dmg: [24, 34], rate: 1.7, regen: .035, gold: 50, lives: 2, h: 80, wide: 48, big: true, note: 'Its wounds close by themselves. Fire and acid keep them open.' },
    ghoul: { name: 'Ghoul', hp: 125, speed: 64, dmg: [8, 12], rate: .8, eats: .4, gold: 13, h: 34, wide: 36, note: 'Quick and hungry. When a soldier falls near it, it eats and heals.' },
    skeleton: { name: 'Skeleton', hp: 100, speed: 38, dmg: [7, 10], rate: 1.1, rises: .5, gold: 9, h: 49, note: 'Gets up again once. Magic and blasts finish it for good.' },
    bonearcher: { name: 'Bone Archer', hp: 80, speed: 36, dmg: [9, 13], rate: 1.6, reach: 150, shot: 'bone', rises: .5, gold: 13, h: 50, note: 'Shoots soldiers from far off, and gets up again once.' },
    necro: { name: 'Necromancer', hp: 240, speed: 29, dmg: [9, 13], rate: 1.4, ward: .6, gold: 34, h: 56, calls: ['skeleton'], note: 'Calls skeletons out of the ground. Get to him first.' },
    spider: { name: 'Cave Spider', hp: 130, speed: 58, dmg: [6, 9], rate: .9, venom: 7, gold: 12, h: 30, wide: 40, note: 'Quick, and its bite goes on hurting for a while.' },
    spiderling: { name: 'Spiderling', hp: 26, speed: 74, dmg: [2, 3], rate: .8, gold: 2, h: 18, wide: 26, note: 'One of them is nothing. It is never one of them.' },
    brood: { name: 'Brood Mother', hp: 430, speed: 25, dmg: [12, 18], rate: 1.4, venom: 9, gold: 36, lives: 2, h: 45, wide: 52, big: true, calls: ['spiderling'], note: 'Carries her young on her back. They jump off whenever they like.' },
    sporeling: { name: 'Sporeling', hp: 95, speed: 40, dmg: [4, 7], rate: 1.1, doze: 2.2, gold: 10, h: 41, wide: 28, note: 'Bursts into spores, and the soldiers around it fall asleep.' },
    moth: { name: 'Lantern Moth', hp: 110, speed: 42, fly: true, dust: .4, gold: 14, h: 50, note: 'Flies. The dust from its wings slows down every tower it passes.' },
    gargoyle: { name: 'Gargoyle', hp: 200, speed: 44, fly: true, armour: .5, gold: 20, h: 54, looks: ['gargoyle2'], note: 'Flies. When it is hurt it turns to stone, and nothing can break that.' },
    golem: { name: 'Stone Golem', hp: 1250, speed: 18, dmg: [34, 48], rate: 1.9, armour: .75, sweep: 70, gold: 84, lives: 3, h: 89, wide: 54, big: true, note: 'Living rock. Blades and arrows do next to nothing. Magic and acid do.' },
    drake: { name: 'Ember Drake', hp: 340, speed: 38, fly: true, armour: .2, bomb: [18, 26], gold: 40, lives: 2, h: 74, note: 'Flies, and spits fire at your soldiers. Costs two lives.' },

    grub: { name: 'Goblin King Grubnash', boss: true, hp: 1000, speed: 20, dmg: [18, 28], rate: 1.6, gold: 120, lives: 8, h: 102, wide: 54, big: true, note: 'Stamps his feet and stuns every soldier near him.' },
    drummer: { name: 'Skarg Wardrum', boss: true, hp: 1300, speed: 25, dmg: [18, 26], rate: 1.3, armour: .5, gold: 140, lives: 8, h: 100, wide: 58, big: true, note: 'Armoured. His drum makes everyone around him hurry.' },
    boulder: { name: 'Boulderback', boss: true, hp: 1250, speed: 17, dmg: [24, 34], rate: 1.6, armour: .35, gold: 160, lives: 8, h: 82, wide: 62, big: true, note: 'Rolls straight through soldiers, then has to rest.' },
    packmaster: { name: 'Krall the Packmaster', boss: true, hp: 2100, speed: 21, dmg: [26, 38], rate: 1.4, armour: .35, gold: 180, lives: 8, h: 104, wide: 58, big: true, reflect: .25, note: 'Blows his horn for wolves. His spikes hurt whoever hits him up close.' },
    batqueen: { name: 'The Bat Queen', boss: true, hp: 1300, speed: 20, fly: true, gold: 190, lives: 8, h: 100, big: true, note: 'Flies, and calls more bats. Build towers that reach the sky.' },
    bogbelly: { name: 'Old Bogbelly', boss: true, hp: 2800, speed: 16, dmg: [26, 38], rate: 1.5, ward: .4, aura: 16, gold: 200, lives: 8, h: 92, wide: 56, big: true, note: 'His fumes hurt everyone near him. He gets faster as he shrinks.' },
    crusher: { name: 'The Scrap Crusher', boss: true, hp: 3200, speed: 17, dmg: [30, 44], rate: 1.2, armour: .7, sweep: 86, gold: 220, lives: 8, h: 122, wide: 68, big: true, note: 'Armoured all over, until it overheats and stops.' },
    mammoth: { name: 'The Siege Mammoth', boss: true, hp: 3900, speed: 22, dmg: [34, 48], rate: 1.5, armour: .2, gold: 240, lives: 8, h: 130, wide: 76, big: true, note: 'Charges, and goblins jump off its back when it is hurt.' },
    giant: { name: 'Frost Giant Hrimgar', boss: true, hp: 4200, speed: 19, dmg: [32, 46], rate: 1.5, ward: .5, gold: 260, lives: 8, h: 122, wide: 60, big: true, note: 'Freezes the towers nearest to him. Keep some far apart.' },
    king: { name: 'The Hollow King', boss: true, lord: true, next: 'king2', calls: ['goblin'], hp: 4200, speed: 16, dmg: [38, 54], rate: 1.6, armour: .2, ward: .2, sweep: 82, gold: 0, lives: 20, h: 128, wide: 64, big: true, note: 'His bats silence towers. Beating him once is not enough.' },
    king2: { name: 'The Hollow King, Burning', boss: true, lord: true, hp: 2900, speed: 19, dmg: [42, 60], rate: 1.3, sweep: 82, aura: 18, gold: 400, lives: 20, h: 130, wide: 64, big: true, note: 'Now he is on fire, and angry about it.' },

    webmother: { name: 'Arvessa, Mother of Webs', boss: true, lord: true, hp: 3900, speed: 18, dmg: [34, 48], rate: 1.3, venom: 14, gold: 280, lives: 10, h: 98, wide: 74, big: true, calls: ['spiderling'], note: 'Spins towers shut. Tap them to tear the web.' },
    morel: { name: 'Old Morel', boss: true, lord: true, hp: 4500, speed: 15, dmg: [32, 46], rate: 1.6, ward: .45, gold: 300, lives: 10, h: 150, wide: 62, big: true, calls: ['sporeling'], note: 'His spores put soldiers to sleep, and his children jump off his hat.' },
    tharn: { name: 'Tharn of the Drowned Hall', boss: true, lord: true, hp: 4700, speed: 16, dmg: [40, 56], rate: 1.7, armour: .5, sweep: 84, gold: 320, lives: 10, h: 122, wide: 66, big: true, calls: ['skeleton'], note: 'Brings the lake with him. The wave carries soldiers off and enemies along.' },
    vharn: { name: 'Vharn the Bone Drake', boss: true, lord: true, hp: 3700, speed: 18, fly: true, bomb: [34, 48], gold: 340, lives: 10, h: 138, big: true, note: 'Flies. Burns soldiers, and his wings blow whole towers silent.' },
    malgrath: { name: 'Malgrath, the King Below', boss: true, lord: true, last: true, next: 'malgrath2', calls: ['ghoul', 'skeleton'], hp: 2800, speed: 16, dmg: [40, 56], rate: 1.6, armour: .6, sweep: 84, gold: 0, lives: 20, h: 158, wide: 70, big: true, note: 'Everybody else was running away from him.' },
    malgrath2: { name: 'Malgrath, Unchained', boss: true, lord: true, last: true, next: 'malgrath3', calls: ['imp'], hp: 2000, speed: 18, fly: true, bomb: [36, 50], gold: 0, lives: 20, h: 160, big: true, note: 'His armour is off, and there were wings under it.' },
    malgrath3: { name: 'Malgrath, the Burning Heart', boss: true, lord: true, last: true, hp: 3200, speed: 18, dmg: [46, 64], rate: 1.3, sweep: 92, aura: 22, gold: 600, lives: 20, h: 168, wide: 70, big: true, note: 'He cannot fly any more. He can still burn.' }
  };
  for (const [k, list] of Object.entries({ barrel: ['nipper'], packmaster: ['wolf'], batqueen: ['bat'], mammoth: ['goblin', 'orc', 'ironorc'] })) LS.foes[k].calls = list;
  LS.foeOrder = ['goblin', 'orc', 'bat', 'wolf', 'doorgob', 'barrel', 'nipper', 'kite', 'ironorc', 'thrower', 'ogre', 'balloon', 'shaman', 'ghoul', 'skeleton', 'imp', 'cultist', 'slime', 'slimelet', 'wraith', 'kobold', 'mimic', 'magma', 'berserk', 'boar', 'wyvern', 'troll', 'cyclops', 'spider', 'spiderling', 'brood', 'moth', 'sporeling', 'bonearcher', 'necro', 'gargoyle', 'golem', 'drake',
    'grub', 'drummer', 'boulder', 'packmaster', 'batqueen', 'bogbelly', 'crusher', 'mammoth', 'giant', 'king', 'king2', 'webmother', 'morel', 'tharn', 'vharn', 'malgrath', 'malgrath2', 'malgrath3'];
})();
