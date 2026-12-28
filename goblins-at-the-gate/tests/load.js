/* Loads the rules (no drawing) into Node */
const path = require('path'), js = f => require(path.join(__dirname, '..', 'js', f + '.js'));
['util', 'sim/path', 'data/maps', 'data/towers', 'data/heroes', 'data/foes', 'data/levels', 'data/dungeon', 'data/story', 'sim/battle', 'sim/towers', 'sim/foes', 'sim/heroes'].forEach(js);
module.exports = globalThis.LS;
