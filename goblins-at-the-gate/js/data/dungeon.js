/* The Endless Stair: its rooms, what waits in them, and the treasures in between.
   A run is plain data, so it can be saved, checked and played by the tests:
   { seed, floor, lives, relics: { id: how many }, stage: 'fight' | 'loot' }. The same seed always digs the same dungeon. */
(function () {
  'use strict';
  const { rng, clamp } = LS.util;

  /* ---- Rooms. Drawn for one side; half of the time they are turned round. pits: [x, y, half width, half height].
     hp: a long single road is much easier to hold than two short ones, so whoever walks it is tougher. Measured like THREAT below. ---- */
  const ROOMS = [
    { id: 'gallery', hp: 1.32, r: 84, goal: [1090, 504], roads: [[[-240, 170], [1000, 170], [1120, 255], [1000, 340], [290, 340], [170, 425], [290, 510], [1090, 510]]], plots: [[248, 258], [350, 432], [374, 258], [470, 426], [512, 252], [596, 426], [650, 258], [716, 426], [776, 252], [848, 426], [938, 252], [968, 420]] },
    { id: 'doors', hp: .67, r: 84, goal: [640, 426], roads: [[[-240, 212], [290, 212], [420, 302], [300, 392], [170, 482], [300, 577], [640, 577], [640, 432]], [[1520, 212], [990, 212], [860, 302], [980, 392], [1110, 482], [980, 577], [640, 577], [640, 432]]], plots: [[98, 296], [246, 300], [390, 182], [350, 484], [540, 518], [446, 658], [640, 648], [834, 658], [740, 518], [930, 484], [890, 182], [1034, 300], [1182, 296], [1104, 382]] },
    { id: 'fork', hp: .75, r: 100, goal: [1196, 358], roads: [[[-240, 364], [150, 364], [260, 204], [470, 184], [610, 279], [760, 184], [960, 199], [1060, 364], [1196, 364]], [[-240, 364], [150, 364], [260, 519], [470, 559], [610, 459], [760, 559], [960, 539], [1060, 364], [1196, 364]]], plots: [[62, 302], [62, 446], [242, 368], [380, 278], [398, 476], [602, 182], [616, 560], [728, 454], [728, 282], [858, 474], [860, 274], [968, 368], [1100, 254], [1106, 458]] },
    { id: 'spiral', hp: 1.49, r: 110, goal: [780, 424], roads: [[[1520, 145], [250, 145], [120, 345], [250, 560], [970, 560], [1110, 430], [990, 290], [440, 290], [320, 360], [440, 430], [780, 430]]], plots: [[266, 336], [290, 432], [350, 236], [380, 488], [494, 222], [506, 364], [622, 222], [638, 364], [750, 222], [878, 222], [886, 494], [962, 390], [1004, 226]] },
    { id: 'pit', hp: 1.16, r: 110, goal: [96, 379], pits: [[640, 345, 176, 84]], from: { 1: 'chasm' }, roads: [[[-240, 190], [260, 170], [640, 150], [990, 180], [1100, 330], [990, 510], [640, 560], [330, 520], [230, 385], [96, 385]], [[812, 335], [930, 335], [1040, 400], [990, 510], [640, 560], [330, 520], [230, 385], [96, 385]]], plots: [[188, 480], [330, 262], [350, 392], [412, 462], [464, 624], [524, 476], [626, 640], [650, 484], [776, 470], [794, 624], [894, 432], [926, 262], [1092, 516]] },
    { id: 'crossing', hp: .95, r: 96, goal: [1196, 344], roads: [[[-240, 170], [320, 170], [480, 230], [640, 355], [800, 480], [960, 545], [1090, 480], [1100, 350], [1196, 350]], [[-240, 545], [320, 545], [480, 480], [640, 355], [800, 230], [960, 165], [1090, 220], [1100, 350], [1196, 350]]], plots: [[70, 262], [70, 462], [196, 470], [262, 254], [330, 462], [404, 276], [500, 356], [640, 254], [640, 462], [776, 356], [930, 440], [940, 262], [1016, 352], [1172, 236]] },
    { id: 'key', hp: 1.29, r: 40, goal: [1130, 520], roads: [[[-240, 176], [550, 176], [550, 326], [230, 326], [230, 496], [710, 496], [710, 176], [1050, 176], [1050, 346], [880, 346], [880, 526], [1130, 526]]], plots: [[186, 254], [306, 252], [426, 252], [340, 412], [460, 414], [580, 412], [630, 182], [630, 274], [794, 368], [794, 460], [824, 264], [944, 264], [998, 436]] },
    { id: 'bridges', hp: .73, r: 80, goal: [1196, 375], roads: [[[-240, 206], [860, 206], [980, 276], [1060, 381], [1196, 381]], [[1520, 571], [420, 571], [300, 476], [420, 381], [1060, 381], [1196, 381]]], rivers: [{ w: 84, p: [[660, -144], [620, 86], [640, 206], [655, 296], [640, 381], [620, 476], [640, 571], [600, 726], [630, 906]] }], bridges: [[640, 206, 150], [640, 381, 150], [640, 571, 150]], plots: [[188, 294], [396, 294], [520, 294], [484, 478], [404, 654], [752, 478], [752, 294], [812, 656], [872, 476], [872, 310], [962, 182], [990, 468], [1084, 282], [1108, 476]] }
  ];

  /* ---- Five kinds of cave. kin: who lives there ---- */
  const THEMES = {
    cavern: { kin: ['goblins', 'web', 'iron'], names: ['The Crooked Gallery', 'The Whispering Cut', 'Candle Hollow', 'The Old Mine Head', 'The Echoing Halls', 'The Long Crawl', 'Pickaxe Row'], scatter: [['support', 1, 420], ['camp_goods', 2, 300], ['crystal_violet', 7, 160], ['crystal_cyan', 5, 190], ['cocoon', 3, 240], ['lamppost', 4, 250], ['stalag', 16, 80, 'clump'], ['boulder_cave', 12, 82], ['eggs', 3, 200], ['web_low', 3, 180]] },
    glowcap: { kin: ['spores', 'web', 'goblins'], names: ['The Lantern Garden', 'The Spore Cellar', 'Toadstool Row', 'The Damp Orchard', 'The Blue Meadow', 'Snail Common', 'The Glowing Steps'], scatter: [['cap_teal', 8, 120, 'clump'], ['cap_violet', 7, 120, 'clump'], ['cap_amber', 6, 130], ['cap_rose', 5, 140], ['lamppost', 3, 280], ['roots', 4, 150], ['puffball', 6, 90], ['caplet', 16, 60], ['caplet_violet', 11, 60], ['caplet_amber', 9, 60], ['glowfern', 16, 56]] },
    sunken: { kin: ['bones', 'spores', 'iron'], names: ['The Tiled Court', 'The Quiet Baths', 'The Salt Chapel', 'The Sunken Market', 'The Tide Room', 'The Hall of Wet Kings', 'The Pearl Stair'], scatter: [['hallway', 2, 420], ['old_king', 3, 270], ['sealamp', 5, 210], ['hoard', 2, 300], ['marble', 12, 110], ['coral_pink', 9, 90], ['coral_orange', 8, 90], ['coral_violet', 7, 90], ['amphora', 6, 120], ['clam', 3, 170], ['kelp', 14, 64, 'clump'], ['boulder_teal', 7, 100]] },
    bones: { kin: ['bones', 'fire', 'goblins'], names: ['The Ash Nave', 'Rib Hall', 'The Grey Dunes', 'The Dry Chapel', 'The Long Table', 'The Wyrm\u2019s Cradle', 'The Hall of Names'], scatter: [['dragon_skull', 1, 520], ['ribs', 4, 240], ['talon', 3, 240], ['wisplamp', 5, 220], ['spine', 4, 220], ['drake_eggs', 2, 260], ['relics', 8, 110], ['bonepile', 12, 100], ['stalag_ash', 12, 90, 'clump'], ['boulder_ash', 13, 90]] },
    deep: { kin: ['fire', 'iron', 'bones'], names: ['The Cinder Works', 'Anvil Row', 'The Black Forge', 'The Smoking Floor', 'The Hot Gallery', 'The Red Cellar', 'The Last Furnace'], scatter: [['forge', 2, 380], ['cauldron', 3, 260], ['obelisk', 6, 170], ['chainpost', 4, 190], ['gibbet', 3, 240], ['crystal_red', 8, 130], ['vent', 4, 200], ['basalt', 16, 90, 'clump'], ['boulder_deep', 12, 90], ['bonepile', 5, 140]] }
  };
  const themeIds = Object.keys(THEMES);

  /* ---- Who lives where: [kind, first floor], by the part it plays ---- */
  const KIN = {
    goblins: { crowd: [['goblin', 1], ['nipper', 2]], line: [['orc', 1], ['wolf', 2], ['doorgob', 3], ['barrel', 4]], sky: [['bat', 1], ['kite', 3], ['balloon', 9]], back: [['thrower', 3], ['shaman', 5]], heavy: [['berserk', 7], ['ogre', 6], ['boar', 9]] },
    web: { crowd: [['spiderling', 1]], line: [['spider', 2], ['wolf', 2]], sky: [['bat', 1], ['moth', 5]], back: [['shaman', 6]], heavy: [['brood', 7]] },
    spores: { crowd: [['goblin', 1], ['sporeling', 4]], line: [['sporeling', 2], ['slime', 3], ['spider', 4]], sky: [['bat', 1], ['moth', 4]], back: [['shaman', 6]], heavy: [['ogre', 7], ['troll', 10]] },
    bones: { crowd: [['skeleton', 1]], line: [['skeleton', 1], ['ghoul', 3]], sky: [['bat', 1], ['wraith', 8]], back: [['bonearcher', 4], ['necro', 9]], heavy: [['troll', 10], ['golem', 16]] },
    iron: { crowd: [['goblin', 1]], line: [['orc', 1], ['kobold', 4], ['ironorc', 5], ['cultist', 7]], sky: [['kite', 3], ['wyvern', 8], ['balloon', 9]], back: [['thrower', 3], ['shaman', 6]], heavy: [['berserk', 7], ['boar', 9], ['cyclops', 14]] },
    fire: { crowd: [['imp', 1]], line: [['orc', 1], ['ghoul', 3], ['cultist', 6]], sky: [['imp', 1], ['gargoyle', 8], ['drake', 13]], back: [['bonearcher', 5], ['necro', 11]], heavy: [['magma', 8], ['berserk', 9], ['golem', 15]] }
  };
  /* How dangerous one of a kind is. Measured: whole floors of a single kind, played by stand-in players until they broke. Coins would be a poor guide: a golem is worth two of what it pays, an axe thrower a third. */
  const THREAT = { goblin: 2.8, nipper: .6, orc: 6, wolf: 8, doorgob: 11, barrel: 8.5, bat: 7.6, kite: 9.6, balloon: 19, thrower: 6, shaman: 24, berserk: 25, ogre: 42, boar: 44, spiderling: 1.4, spider: 14.6, moth: 19.5, brood: 70, sporeling: 8.6, slime: 16, troll: 88, skeleton: 9.4, ghoul: 21, wraith: 18, bonearcher: 7.5, necro: 51, golem: 175, kobold: 12.5, ironorc: 13.5, cultist: 10.6, wyvern: 20, cyclops: 102, imp: 4.4, gargoyle: 32, drake: 53, magma: 22 };
  /* Seconds between two of the same kind */
  const GAP = { crowd: .55, line: 1.15, sky: 1.3, back: 2.2, heavy: 3.2 };
  /* Everyone who ever climbed these stairs comes back as an echo, the small ones first */
  const BOSSES = [['grub', 'drummer', 'boulder'], ['packmaster', 'batqueen', 'bogbelly'], ['crusher', 'mammoth', 'giant', 'webmother'], ['king', 'morel', 'tharn', 'vharn'], ['malgrath']];

  /* ---- Some floors are different. mods: read by the battle; crowd, sky: read by the one who fills the rooms ---- */
  const OMENS = {
    vein: { icon: 'coin', name: 'Vein of Gold', text: 'Enemies pay a third more here.', mods: { gold: 1.33 } },
    swift: { icon: 'boot', name: 'Draught from Below', text: 'Enemies are 12% faster here.', mods: { speed: 1.12 } },
    mist: { icon: 'cloud', name: 'Thick Mist', text: 'Towers see 8% less far here.', mods: { range: .92 } },
    swarm: { icon: 'skull', name: 'Too Many Feet', text: 'Many more enemies, but weaker ones.', crowd: 1.6, mods: { hp: .62 } },
    few: { icon: 'shield', name: 'Heavy Steps', text: 'Fewer enemies, but much tougher ones.', crowd: .62, mods: { hp: 1.5 } },
    wings: { icon: 'wing', name: 'Wings in the Dark', text: 'Most of them fly today.', sky: true, mods: {} },
    camp: { icon: 'flag', name: 'An Old Camp', text: 'Somebody left 150 coins here.', mods: { coins: 150 } }
  };

  /* ---- Treasures: one of three after every floor. most: how many of one kind are any use; rare: seldom, but certain after a boss ---- */
  const RELICS = {
    purse: { name: 'Miner\u2019s Purse', text: 'Every floor starts with 90 more coins.' },
    feathers: { name: 'Eagle Feathers', text: 'Archers, ballistas and griffins do 12% more damage.' },
    banner: { name: 'Old Guard\u2019s Banner', text: 'Swordsmen and the dead have 20% more health and hit 10% harder.' },
    moon: { name: 'Moonstone', text: 'Magic and frost do 12% more damage.' },
    powder: { name: 'Dry Powder', text: 'Gunpowder and dragon fire do 12% more damage.' },
    kettle: { name: 'Black Kettle', text: 'Thorns, hammers and drums do 15% more damage.' },
    feast: { name: 'Hero\u2019s Feast', text: 'Your hero has 15% more health and hits 15% harder.' },
    star: { name: 'Shard of a Star', text: 'All your powers are 15% stronger, and ready 6% sooner.', most: 4 },
    roll: { name: 'Muster Roll', text: 'One more man answers when you call the militia, and fallen soldiers are back 10% sooner.', most: 3 },
    heart: { name: 'Heartstone', text: 'Four lives, right now.', most: 99 },
    tooth: { name: 'Golden Tooth', text: 'Enemies pay 8% more.', most: 5 },
    cold: { name: 'Cold Stone', text: 'Enemies walk 4% slower.', most: 5 },
    crown: { name: 'Cracked Crown', text: 'Bosses have 12% less health.', most: 4 },
    nails: { name: 'Box of Nails', text: 'Towers and upgrades cost 6% less.', most: 4 },
    thorns: { name: 'Bramble Bracelet', text: 'Whoever strikes your soldiers takes a quarter of the blow.', most: 4 },
    lens: { name: 'Long Lens', text: 'Every tower sees 5% further.', most: 4 },
    spring: { name: 'Spring Water', text: 'One life comes back after every floor.', most: 3 },
    bell: { name: 'Watchman\u2019s Bell', text: 'Waves called early pay twice as much.', most: 1 },
    masons: { name: 'Old Masons', text: 'The first two towers on every floor start at level two.', most: 3, rare: true },
    ember: { name: 'Splinter of the Beacon', text: 'All towers do 10% more damage.', rare: true },
    glass: { name: 'Cracked Hourglass', text: 'Your hero\u2019s ability and all your powers are ready 15% sooner.', most: 3, rare: true },
    phoenix: { name: 'Phoenix Feather', text: 'Once, when all is lost, you stand up again with five lives.', most: 1, rare: true }
  };
  const relicIds = Object.keys(RELICS), LIVES = 20, MOST = 25;

  /* Which treasure makes which tower stronger, and by how much */
  const KIND = { archer: ['feathers', .12], ballista: ['feathers', .12], griffin: ['feathers', .12], sword: ['banner', .1], crypt: ['banner', .1], magic: ['moon', .12], frost: ['moon', .12], powder: ['powder', .12], flame: ['powder', .12], thorn: ['kettle', .15], hammer: ['kettle', .15], drum: ['kettle', .15] };
  /* What a bag of treasures adds up to. Without one, everything is 1 and nothing is added. */
  function boons(relics = {}) {
    const n = id => relics[id] || 0, all = 1 + .1 * n('ember');
    return {
      dmg: Object.fromEntries(LS.towerOrder.map(t => [t, all * (1 + KIND[t][1] * n(KIND[t][0]))])),
      men: 1 + .2 * n('banner'), hero: 1 + .15 * n('feast'), range: 1 + .05 * n('lens'), price: 1 - .06 * n('nails'), gold: 1 + .08 * n('tooth'), slow: 1 - .04 * n('cold'), boss: 1 - .12 * n('crown'), thorns: .25 * n('thorns'),
      soon: 1 - .15 * n('glass'), star: 1 - .06 * n('star'), force: 1 + .15 * n('star'), militia: n('roll'), back: 1 - .1 * n('roll'), early: n('bell') ? 2 : 1, masons: 2 * n('masons'), coins: 90 * n('purse'), spring: n('spring'), phoenix: n('phoenix')
    };
  }

  /* ---- The numbers of a floor ---- */
  const isBoss = n => n % 5 === 0;
  const purse = n => Math.round(Math.min(1800, 430 + 72 * (n - 1)) / 5) * 5, budget = n => Math.min(780, 92 + 34 * (n - 1)), GENTLE = [.78, .87, .95], tough = n => 1.35 * Math.pow(1.075, n - 1) * (GENTLE[n - 1] || 1), might = n => 1 + n * .8; // the first floors let everybody in

  const flip = q => {
    const x = p => [1280 - p[0], ...p.slice(1)], m = { ...q, goal: x(q.goal), roads: q.roads.map(r => r.map(x)), plots: q.plots.map(x) };
    if (q.pits) m.pits = q.pits.map(x); if (q.rivers) m.rivers = q.rivers.map(v => ({ ...v, p: v.p.map(x) })); if (q.bridges) m.bridges = q.bridges.map(x); return m;
  };
  /* The rock around a room: it leaves the way open where somebody comes in, and comes all the way down where nobody does */
  function walls(roads, r) {
    const L = roads.filter(p => p[0][0] < 0).map(p => p[0][1]), R = roads.filter(p => p[0][0] > 1280).map(p => p[0][1]), j = k => (r() - .5) * 2 * k;
    const top = ys => { const t = Math.min(...ys) - 122; return ys.length ? [[-260, t + 8], [-124, t - 4 + j(6)], [-30, t - 14 + j(8)], [92, t * .5 + 4 + j(8)]] : [[-260, 350], [-112, 332], [-76 + j(8), 214], [-26 + j(8), 118], [72, 56 + j(8)]]; };
    const low = ys => { const b = ys.length ? Math.max(...ys) + 74 : 372; return [[-260, b], [-128, b + 16], [-92 + j(6), b + (640 - b) * .36 + 10], [-36 + j(8), Math.max(b + 24, b + (654 - b) * .74)], [76, Math.max(b + 34, 652 + j(8))]]; };
    const over = q => q.map(p => [1280 - p[0], p[1]]), mid = (lo, hi) => [230, 390, 560, 720, 880, 1050].map(x => [x + j(26), lo + r() * (hi - lo)]);
    return [{ h: 50, p: [[1540, -180], ...over(top(R)), ...mid(-16, 22).reverse(), ...top(L).reverse(), [-260, -180]] }, { h: 50, p: [...low(L), ...mid(696, 722), ...over(low(R)).reverse(), [1540, 900], [-260, 900]] }];
  }

  /* ---- Who comes on floor n ---- */
  function waves(n, r, roads, kin, boss, omen) {
    const T = boss ? 5 : 4, G = budget(n), F = boss ? [.62, .82, 1, 1.12, .8] : [.66, .9, 1.12, 1.44], K = KIN[kin], out = [];
    // floors further down draw on everything they can: the small fry of the first floors stays away
    const may = part => { const a = K[part].filter(q => q[1] <= n), b = a.filter(q => THREAT[q[0]] * 32 >= G * .46); return (b.length ? b : a).map(q => q[0]); }, big = () => may('heavy').length > 0;
    for (let i = 0; i < T; i++) {
      const g = G * F[i] * (.94 + r() * .12), w = [], other = roads > 1 ? 1 - (i + (n & 1)) % 2 : 0, road = roads > 1 ? (i + (n & 1)) % 2 : 0;
      const add = (part, share, at, way) => { let list = may(part); if (!list.length) list = may('crowd'); const fresh = list.filter(t => !w.some(q => q.type === t)); if (fresh.length) list = fresh; const type = r.pick(list), k = omen && omen.crowd && !LS.foes[type].big ? omen.crowd : 1, c = Math.max(1, Math.round(g * share * k / THREAT[type])), num = Math.min(c, 44), gap = Math.min(GAP[part] * (.85 + r() * .3) / Math.sqrt(k), 17 / num); w.push({ type, n: num, gap: Math.round(gap * 100) / 100, at: Math.round(at * 10) / 10, road: way }); };
      const wings = omen && omen.sky; if (wings) { add('sky', .62, 0, road); add(r.chance(.5) ? 'line' : 'crowd', .38, 5, other); }
      else {
        add(i % 2 || !may('crowd').length ? 'line' : r.chance(.6) ? 'crowd' : 'line', .46, 0, road);
        const second = i === 0 ? 'line' : big() && r.chance(.62) ? 'heavy' : r.chance(.5) && may('back').length ? 'back' : 'line'; add(second, .3, 4 + r() * 3, other);
        add(i === 1 || i === 3 || r.chance(.3) ? 'sky' : r.chance(.4) && may('back').length ? 'back' : 'crowd', .26, 9 + r() * 4, r.chance(.5) ? road : other);
      }
      if (boss && i === T - 1) boss.forEach((type, k) => w.push({ type, n: 1, gap: 1, at: 5 + k * 12, road: roads > 1 ? k % roads : 0 }));
      out.push(w.sort((a, b) => a.at - b.at));
    } return out;
  }

  /* Everything about one floor: a level and a map, as the battle and the painter know them */
  function floor(run, n = run.floor) {
    const s = (run.seed >>> 0) % 1e6, r = rng(s * 131 + n * 7919), lap = rng(s * 17 + Math.floor((n - 1) / 5) * 101), order = [...themeIds]; for (let i = order.length - 1; i > 0; i--) { const k = Math.floor(lap() * (i + 1)); [order[i], order[k]] = [order[k], order[i]]; }
    // five floors, five different caves; and never the same room twice in a row
    const theme = order[(n - 1) % 5], N = ROOMS.length, turn = Math.floor((n - 1) / N), deal = k => { const q = rng(s * 53 + k * 977), a = ROOMS.map((_, i) => i); for (let i = N - 1; i > 0; i--) { const j = Math.floor(q() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, rooms = deal(turn); if (turn && rooms[0] === deal(turn - 1)[N - 1]) rooms.unshift(rooms.splice(1, 1)[0]); const ri = rooms[(n - 1) % N];
    const T = THEMES[theme], base = ROOMS[ri], q = r.chance(.5) ? flip(base) : base, tier = Math.min(BOSSES.length - 1, Math.floor(n / 5) - 1), boss = isBoss(n) ? [r.pick(BOSSES[n > 25 ? r.int(1, 3) : tier])] : null; if (boss && n > 25) boss.push(r.pick(BOSSES[r.int(0, 2)].filter(b => b !== boss[0])));
    const omen = !boss && n > 2 && r.chance(.42) ? r.pick(Object.keys(OMENS)) : null, O = omen ? OMENS[omen] : null, kin = r.pick(T.kin), mods = { toll: 10, ...(O ? O.mods : {}) }, name = T.names[(n * 3 + s) % T.names.length];
    // whoever comes, a floor as a whole pays about the same
    const list = waves(n, r, q.roads.length, kin, boss, O), pays = list.flat().reduce((a, g) => a + (LS.foes[g.type].boss ? 0 : g.n * LS.foes[g.type].gold), 0); mods.gold = (mods.gold || 1) * clamp(budget(n) * 4.1 / pays, .4, 1.8);
    const level = { name, boss: boss && boss[0], coins: purse(n) + (mods.coins || 0), hp: tough(n) * q.hp * (mods.hp || 1), rest: 14, waves: list, mods, echo: true };
    const map = { id: 'floor' + n, name, biome: theme, r: q.r, seed: (s + n * 37) % 9973 + 11, gate: 'stair', roads: q.roads, goal: q.goal, plots: q.plots, props: [], scatter: T.scatter, critters: Array.from({ length: 3 }, () => [160 + r() * 960, 200 + r() * 360]), terraces: walls(q.roads, r) };
    if (q.from) map.from = q.from; if (q.pits) map.pits = q.pits; if (q.rivers) { const dry = theme === 'cavern' || theme === 'bones'; map.rivers = q.rivers.map(v => ({ ...v, void: dry })); map.bridges = q.bridges; } if (theme === 'sunken' && !q.pits && !q.rivers) map.mosaics = [[640, 360, 116]];
    return { n, name, theme, room: q.id, kin, omen, boss, level, map };
  }

  /* Five towers that do well on this floor. perks: the star upgrades */
  const five = (F, perks) => { const n = {}; for (const g of F.level.waves.flat()) n[g.type] = (n[g.type] || 0) + g.n; return LS.fiveFor(Object.entries(n), perks); };

  /* ---- A run ---- */
  const start = seed => ({ seed: (seed >>> 0) % 1e6, floor: 1, lives: LIVES, relics: {}, stage: 'fight' });
  /* Three treasures to choose from; always the same three, however often the page is opened again */
  function offer(run) {
    const r = rng((run.seed >>> 0) * 71 + run.floor * 5381), can = relicIds.filter(id => (run.relics[id] || 0) < (RELICS[id].most || 8)), out = [], boss = isBoss(run.floor);
    const draw = list => { const all = list.filter(id => !out.includes(id)); if (!all.length) return; const w = all.map(id => id === 'heart' ? run.lives < 8 ? 4 : run.lives < 16 ? 1.6 : .5 : 1), sum = w.reduce((a, c) => a + c, 0); let k = r() * sum; for (let i = 0; i < all.length; i++) if ((k -= w[i]) <= 0) { out.push(all[i]); return; } out.push(all[all.length - 1]); };
    for (let i = 0; i < 3; i++) draw(can.filter(id => !!RELICS[id].rare === (boss ? i === 0 || r.chance(.35) : r.chance(.09)))); while (out.length < 3) { const n = out.length; draw(can); if (out.length === n) break; } if (!out.length) out.push('heart'); return out; // whoever has found everything still gets a heart, never an empty table
  
  }
  /* The floor is clear: what is left of the lives comes along, and the treasure waits */
  function clear(run, lives) { run.lives = clamp(lives + boons(run.relics).spring, 1, Math.max(MOST, lives)); run.stage = 'loot'; return run; }
  function take(run, id) { if (run.stage !== 'loot' || !offer(run).includes(id)) return false; run.relics[id] = (run.relics[id] || 0) + 1; if (id === 'heart') run.lives = Math.min(MOST, run.lives + 4); run.floor++; run.stage = 'fight'; return true; }
  /* Only a sensible run gets through, whatever was saved */
  function mend(q) {
    if (!q || typeof q !== 'object') return null; const whole = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi; if (!whole(q.seed, 0, 1e6) || !whole(q.floor, 1, 999) || !whole(q.lives, 1, 40)) return null;
    const relics = {}; let sum = 0; if (q.relics && typeof q.relics === 'object') for (const id of relicIds) { const n = q.relics[id]; if (whole(n, 1, RELICS[id].most || 8)) { relics[id] = n; sum += n; } } if (sum > q.floor) return null; return { seed: q.seed, floor: q.floor, lives: q.lives, relics, stage: q.stage === 'loot' ? 'loot' : 'fight' };
  }

  LS.dungeon = { ROOMS, THEMES, KIN, THREAT, BOSSES, OMENS, RELICS, LIVES, MOST, boons, floor, five, start, offer, clear, take, mend, isBoss, purse, budget, tough, might };
})();
