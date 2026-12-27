/* The Husks. armour blunts blades, arrows and (half) blasts; ward blunts magic; nothing blunts bees. */
(function () {
  'use strict';
  LS.foes = {
    strawling: { name: 'Strawling', hp: 42, speed: 44, dmg: [2, 4], rate: 1.0, gold: 5, h: 34, note: 'Straw, string and a stick. They come in crowds.' },
    neep: { name: 'Neep Lout', hp: 105, speed: 32, dmg: [5, 8], rate: 1.3, gold: 9, h: 42, note: 'A turnip with fists. Slow and sturdy.' },
    hound: { name: 'Bramble Hound', hp: 62, speed: 88, dmg: [3, 6], rate: .8, gold: 8, h: 32, note: 'Very fast. Have swordsmen waiting for it.' },
    crow: { name: 'Gallow Crow', hp: 48, speed: 60, fly: true, gold: 8, h: 24, note: 'Flies. Only arrows, magic, bees and rockets can reach it.' },
    pips: { name: 'Pip', hp: 18, speed: 60, dmg: [1, 2], rate: .8, gold: 1, h: 22, note: 'What a burst gourd leaves behind.' },
    gourd: { name: 'Gourd Roller', hp: 150, speed: 56, dmg: [18, 26], rate: 1, gold: 14, h: 32, note: 'Bursts on the first soldier it meets. Three pips climb out.' },
    kettle: { name: 'Kettle Knight', hp: 150, speed: 30, dmg: [8, 12], rate: 1.3, armour: .6, gold: 17, h: 46, note: 'Heavy armour. Arrows ping off; magic and bees do not.' },
    wight: { name: 'Lantern Wight', hp: 130, speed: 36, dmg: [7, 11], rate: 1.2, ward: .7, gold: 15, h: 46, note: 'Its candle drinks magic. Use arrows and blasts.' },
    hag: { name: 'Burlap Hag', hp: 140, speed: 32, dmg: [5, 8], rate: 1.3, gold: 21, h: 44, note: 'Stitches the husks around her back together. Stop her first.' },
    mole: { name: 'Mouldiwarp', hp: 115, speed: 42, dmg: [7, 11], rate: 1.1, gold: 15, h: 36, note: 'Tunnels under your soldiers. Nothing can hit it down there.' },
    slinger: { name: 'Chestnut Slinger', hp: 85, speed: 36, dmg: [8, 12], rate: 1.5, reach: 125, gold: 13, h: 36, note: 'Stops to shoot at soldiers from a distance.' },
    scythe: { name: 'Scythe-hand', hp: 240, speed: 36, dmg: [14, 20], rate: 1.4, armour: .2, sweep: 46, gold: 26, h: 52, note: 'Cuts every soldier around it with one swing.' },
    moth: { name: 'Grain Moth', hp: 26, speed: 78, fly: true, gold: 3, h: 22, note: 'Weak, quick, and never alone.' },
    tallow: { name: 'Tallow Man', hp: 280, speed: 27, dmg: [8, 12], rate: 1.2, ward: .4, aura: 9, gold: 28, h: 48, note: 'Anyone standing close to it burns.' },
    boar: { name: 'Sod Boar', hp: 320, speed: 46, dmg: [14, 20], rate: 1.3, armour: .3, gold: 30, h: 36, note: 'Charges when the road is clear and knocks soldiers flat.' },
    rider: { name: 'Rook Rider', hp: 140, speed: 50, fly: true, armour: .35, gold: 18, h: 34, note: 'An armoured flyer. Magic and bees bring it down best.' },
    wicker: { name: 'Wicker Giant', hp: 950, speed: 21, dmg: [32, 46], rate: 1.8, sweep: 52, armour: .1, gold: 72, lives: 3, h: 72, big: true, note: 'Huge. Costs three sheaves if it gets through.' },

    bigneep: { name: 'Big Neep', boss: true, hp: 1000, speed: 20, dmg: [18, 28], rate: 1.6, gold: 120, lives: 8, h: 74, big: true, note: 'Stamps his feet and stuns every soldier near him.' },
    weathercock: { name: 'The Weathercock', boss: true, hp: 1300, speed: 25, dmg: [18, 26], rate: 1.3, armour: .5, gold: 140, lives: 8, h: 74, big: true, note: 'Armoured. Its crowing makes every husk around it hurry.' },
    millstone: { name: 'The Runaway Millstone', boss: true, hp: 1500, speed: 17, dmg: [24, 34], rate: 1.6, armour: .35, gold: 160, lives: 8, h: 68, big: true, note: 'Rolls straight through soldiers, then has to rest. Strike while it rests.' },
    baron: { name: 'Baron Bramble', boss: true, hp: 2100, speed: 21, dmg: [26, 38], rate: 1.4, armour: .35, gold: 180, lives: 8, h: 78, big: true, reflect: .25, note: 'Whistles for his hounds. His thorns hurt whoever hits him up close.' },
    rookqueen: { name: 'The Rook Queen', boss: true, hp: 1300, speed: 20, fly: true, gold: 190, lives: 8, h: 56, big: true, note: 'Flies, and calls more crows. Build things that reach the sky.' },
    oldtallow: { name: 'Old Tallow', boss: true, hp: 2800, speed: 16, dmg: [26, 38], rate: 1.5, ward: .4, aura: 16, gold: 200, lives: 8, h: 72, big: true, note: 'Burns everyone near him. He gets faster as he melts.' },
    thresher: { name: 'The Thresher', boss: true, hp: 3200, speed: 17, dmg: [30, 44], rate: 1.2, armour: .7, sweep: 58, gold: 220, lives: 8, h: 78, big: true, note: 'Almost all armour, until it overheats and has to stop. Then hit it with everything.' },
    wickerbull: { name: 'The Wicker Bull', boss: true, hp: 3900, speed: 22, dmg: [34, 48], rate: 1.5, armour: .2, gold: 240, lives: 8, h: 74, big: true, note: 'Charges, and lets husks out of its ribs when it is hurt.' },
    jackrime: { name: 'Jack Rime', boss: true, hp: 4200, speed: 19, dmg: [32, 46], rate: 1.5, ward: .5, gold: 260, lives: 8, h: 80, big: true, note: 'Freezes the towers nearest to him. Keep some far apart.' },
    rattlestraw: { name: 'Rattlestraw', boss: true, hp: 4200, speed: 16, dmg: [38, 54], rate: 1.6, armour: .2, ward: .2, sweep: 60, gold: 0, lives: 20, h: 92, big: true, note: 'The Scarecrow King. His crows silence towers. Beating him once is not enough.' },
    rattlestraw2: { name: 'Rattlestraw, Burning', boss: true, hp: 2900, speed: 19, dmg: [42, 60], rate: 1.3, sweep: 62, aura: 18, gold: 400, lives: 20, h: 92, big: true, note: 'Now he is on fire, and angry about it.' }
  };
  LS.foeOrder = ['strawling', 'neep', 'hound', 'crow', 'gourd', 'pips', 'kettle', 'wight', 'hag', 'mole', 'slinger', 'moth', 'scythe', 'tallow', 'boar', 'rider', 'wicker', 'bigneep', 'weathercock', 'millstone', 'baron', 'rookqueen', 'oldtallow', 'thresher', 'wickerbull', 'jackrime', 'rattlestraw', 'rattlestraw2'];
})();
