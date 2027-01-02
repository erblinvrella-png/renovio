/* Loads the rules (no drawing) into Node */
const path = require('path'), js = f => require(path.join(__dirname, '..', 'js', f + '.js'));
['util', 'sim/path', 'data/maps', 'data/towers', 'data/heroes', 'data/talents', 'data/powers', 'data/foes', 'data/stars', 'data/levels', 'data/dungeon', 'data/story', 'sim/battle', 'sim/towers', 'sim/arsenal', 'sim/foes', 'sim/heroes', 'sim/powers'].forEach(js);
module.exports = globalThis.LS;
