/* The horde. armour blunts blades, arrows and (half) blasts; ward blunts magic; nothing blunts acid. wide: how far off soldiers stand to fight it. */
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

    grub: { name: 'Goblin King Grubnash', boss: true, hp: 1000, speed: 20, dmg: [18, 28], rate: 1.6, gold: 120, lives: 8, h: 102, wide: 54, big: true, note: 'Stamps his feet and stuns every soldier near him.' },
    drummer: { name: 'Skarg Wardrum', boss: true, hp: 1300, speed: 25, dmg: [18, 26], rate: 1.3, armour: .5, gold: 140, lives: 8, h: 100, wide: 58, big: true, note: 'Armoured. His drum makes everyone around him hurry.' },
    boulder: { name: 'Boulderback', boss: true, hp: 1500, speed: 17, dmg: [24, 34], rate: 1.6, armour: .35, gold: 160, lives: 8, h: 82, wide: 62, big: true, note: 'Rolls straight through soldiers, then has to rest. Strike while it rests.' },
    packmaster: { name: 'Krall the Packmaster', boss: true, hp: 2100, speed: 21, dmg: [26, 38], rate: 1.4, armour: .35, gold: 180, lives: 8, h: 104, wide: 58, big: true, reflect: .25, note: 'Blows his horn for wolves. His spikes hurt whoever hits him up close.' },
    batqueen: { name: 'The Bat Queen', boss: true, hp: 1300, speed: 20, fly: true, gold: 190, lives: 8, h: 100, big: true, note: 'Flies, and calls more bats. Build towers that reach the sky.' },
    bogbelly: { name: 'Old Bogbelly', boss: true, hp: 2800, speed: 16, dmg: [26, 38], rate: 1.5, ward: .4, aura: 16, gold: 200, lives: 8, h: 92, wide: 56, big: true, note: 'His fumes hurt everyone near him. He gets faster as he shrinks.' },
    crusher: { name: 'The Scrap Crusher', boss: true, hp: 3200, speed: 17, dmg: [30, 44], rate: 1.2, armour: .7, sweep: 86, gold: 220, lives: 8, h: 122, wide: 68, big: true, note: 'Almost all armour, until it overheats and has to stop. Then hit it with everything.' },
    mammoth: { name: 'The Siege Mammoth', boss: true, hp: 3900, speed: 22, dmg: [34, 48], rate: 1.5, armour: .2, gold: 240, lives: 8, h: 130, wide: 76, big: true, note: 'Charges, and goblins jump off its back when it is hurt.' },
    giant: { name: 'Frost Giant Hrimgar', boss: true, hp: 4200, speed: 19, dmg: [32, 46], rate: 1.5, ward: .5, gold: 260, lives: 8, h: 122, wide: 60, big: true, note: 'Freezes the towers nearest to him. Keep some far apart.' },
    king: { name: 'The Hollow King', boss: true, hp: 4200, speed: 16, dmg: [38, 54], rate: 1.6, armour: .2, ward: .2, sweep: 82, gold: 0, lives: 20, h: 128, wide: 64, big: true, note: 'His bats silence towers. Beating him once is not enough.' },
    king2: { name: 'The Hollow King, Burning', boss: true, hp: 2900, speed: 19, dmg: [42, 60], rate: 1.3, sweep: 82, aura: 18, gold: 400, lives: 20, h: 130, wide: 64, big: true, note: 'Now he is on fire, and angry about it.' }
  };
  LS.foeOrder = ['goblin', 'orc', 'bat', 'wolf', 'barrel', 'nipper', 'ironorc', 'thrower', 'balloon', 'shaman', 'imp', 'cultist', 'wraith', 'kobold', 'magma', 'berserk', 'boar', 'wyvern', 'cyclops', 'grub', 'drummer', 'boulder', 'packmaster', 'batqueen', 'bogbelly', 'crusher', 'mammoth', 'giant', 'king', 'king2'];
})();
