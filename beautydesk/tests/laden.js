'use strict';
/* Lädt die Rechenlogik von BeautyDesk ohne Browser. Datum und Uhrzeit sind fest, damit jede Prüfung immer gleich ausgeht. */
const vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');
module.exports = jetzt => {
  const raum = vm.createContext({ console });
  vm.runInContext(`{ const Echt = Date, fest = new Echt(${JSON.stringify(jetzt)}).getTime(); globalThis.Date = class extends Echt { constructor(...a) { a.length ? super(...a) : super(fest); } static now() { return fest; } }; }`, raum);
  const quelle = ['grund', 'icons', 'zeichnen', 'logik', 'vorlagen', 'beispiel'].map(f => fs.readFileSync(path.join(__dirname, '../js', f + '.js'), 'utf8')).join('\n');
  vm.runInContext(quelle + '\nglobalThis.BD = BD;', raum);
  return raum.BD;
};
