/* Who stands in more sun. Some figures are made of dark things: bat wings, iron, old leather. On a bright battlefield they would be a dark spot,
   so their dark colours are painted brighter; the faces, blades and bones stay as they are. 1 is the light everybody has. */
(function () {
  'use strict';
  const SUN = {
    foeArt: {
      goblin: 1.15, orc: 1.4, nipper: 1.15, barrel: 1.4, thrower: 1.5, berserk: 1.2, ironorc: 1.45, wolf: 1.3, bat: 1.6, cultist: 1.55,
      shaman: 1.2, kobold: 1.3, imp: 1.6, magma: 1.6, raider: 1.25, boar: 1.6, knight: 1.6, wyvern: 1.25, cyclops: 1.25, balloon: 1.15,
      wraith: 1.5, grub: 1.15, drummer: 1.1, boulder: 1.2, packmaster: 1.15, batqueen: 1.55, bogbelly: 1.25, crusher: 1.4, mammoth: 1.45, king: 1.35,
      king2: 1.6, doorgob: 1.2, doorgob2: 1.2, kite: 1.2, ogre: 1.1, slime: 1.6, slimelet: 1.55, mimic: 1.6, mimic0: 1.4, troll: 1.2,
      skeleton: 1.25, bonearcher: 1.25, ghoul: 1.1, necro: 1.35, spider: 1.6, spiderling: 1.55, brood: 1.55, sporeling: 1.3, moth: 1.4, gargoyle: 1.4,
      gargoyle2: 1.1, golem: 1.25, drake: 1.35, webmother: 1.35, morel: 1.25, tharn: 1.1, malgrath: 1.15, malgrath2: 1.35, malgrath3: 1.45
    },
    troopArt: {
      militia: 1.1, sapling: 1.25, archer1: 1.35, archer2: 1.45, archer3: 1.4, hawkeye: 1.35, mage: 1.2, starmage: 1.45, stormmage: 1.1, gunner: 1.5,
      rocketeer: 1.6, pyro: 1.35, gravekeeper: 1.35, stoker: 1.15, bellringer: 1.15, harpooner: 1.1
    },
    heroArt: {
      wren: 1.35, wren1: 1.35, wren2: 1.35, barley: 1.15, barley1: 1.15, barley2: 1.15, ottoline: 1.35, ottoline1: 1.35, ottoline2: 1.35,
      isolde: 1.35, isolde1: 1.35, isolde2: 1.35, goran: 1.2, goran1: 1.2, goran2: 1.2, pip: 1.25, pip1: 1.25, pip2: 1.25,
      vesna: 1.15, vesna1: 1.15, vesna2: 1.15, granny: 1.5, granny1: 1.5, granny2: 1.5, piper: 1.6, piper1: 1.6, piper2: 1.6,
      bruna: 1.25, bruna1: 1.25, bruna2: 1.25, tock: 1.25, tock1: 1.25, tock2: 1.25, sable: 1.3, sable1: 1.3, sable2: 1.3,
      cinder: 1.25, cinder1: 1.25, cinder2: 1.25, alder: 1.35, alder1: 1.35, alder2: 1.35
    }
  };
  for (const set in SUN) for (const id in SUN[set]) { const a = LS[set][id], k = SUN[set][id]; for (const part of ['draw', 'shield']) if (a[part]) { const paint = a[part]; a[part] = (...q) => LS.paint.sunlit(k, () => paint(...q)); } }
})();
