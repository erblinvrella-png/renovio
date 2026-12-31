'use strict';
/* Prüft die App in WebKit, damit sie auch auf dem iPhone läuft: alle Ansichten messen und die wichtigsten Abläufe mit echten Klicks.
   Einrichten steht in safari.js. Start: node --test beautydesk/tests/safari.test.js */
const { describe, test, before, after } = require('node:test'), gleich = require('node:assert/strict'), path = require('node:path'), { vorhanden, start } = require('./safari.js'), { ANSICHTEN, messen, abgeschnitten, vorbereiten, langeNamen } = require('./messen.js');
const FOTO = path.join(__dirname, '../bilder/icon-512.png'), zu = 'BD.blattZu(true); return 1', kante = wo => `const e = document.querySelector('${wo}'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }`;
const gruppe = (name, tests) => describe(name, { concurrency: 1 }, () => { let w; before(async () => { w = await start(390, 844); }); after(async () => { let f; try { f = await w.tu('return fehler'); } finally { await w.ende(); } gleich.deepEqual(f, []); }); for (const [n, fn] of Object.entries(tests)) test(n, () => fn(w)); });

describe('Safari', { concurrency: 3, skip: !vorhanden && 'WebKit ist nicht installiert' }, () => {
  for (const [b, h, lang] of [[360, 800], [390, 700], [1300, 900], [375, 667, 1]]) test(`Alle Seiten und Blätter passen bei ${b} Pixel Breite${lang ? ' mit langen Namen' : ''}`, async () => {
    const w = await start(b, h), fehler = [], messung = `${messen} ${abgeschnitten} return [...messen(), ...abgeschnitten(), ...window.fehler.splice(0)]`;
    try {
      await w.tu(`(${vorbereiten})(); ${lang ? `(${langeNamen})();` : ''} return 1`);
      for (const [name, adresse, aktion] of ANSICHTEN) {
        await w.tu(zu); await w.geh(adresse); if (aktion) await w.tu(`${aktion}; return 1`); await w.warte(25); gleich.equal(await w.tu(`return document.querySelector('#blatt').open`), name.startsWith('b-'), `${name}: Blatt offen?`);
        (await w.tu(messung)).forEach(f => fehler.push(`${name}: ${f}`));
      }
    } finally { await w.ende(); }
    gleich.deepEqual([...new Set(fehler)], []);
  });

  gruppe('Kundin und Termin', {
    'Kundin anlegen': async w => {
      await w.klick('#tabs a[href="#kundinnen"]'); await w.klick('[data-akt=kundin-neu]'); await w.tippe('#f-vor', 'Merle'); await w.tippe('#f-nach', 'Überall'); await w.tippe('#f-allergien', 'Latex, Nickel'); await w.klick('.chip:has(input[name=auge][value="Grün"])'); await w.klick('button[form=kf]'); await w.meldung('Merle');
      gleich.deepEqual(await w.tu('const k = BD.S.kundinnen.at(-1); return [k.vor, k.nach, k.allergien, k.auge]'), ['Merle', 'Überall', ['Latex', 'Nickel'], 'Grün']);
    },
    'Angefangene Eingaben stehen nach dem Neuladen noch da': async w => {
      await w.klick('[data-akt=kundin-bearbeiten]'); await w.tippe('#f-notiz', 'Ruft gerade an'); await w.klick('.chip:has(input[name=auge][value="Blau"])'); await w.neuLaden(); await w.meldung('Weiter, wo du aufgehört hast'); gleich.deepEqual(await w.tu(`return [document.querySelector('#f-notiz').value, document.querySelector('input[name=auge]:checked').value]`), ['Ruft gerade an', 'Blau']);
      await w.tu(`document.querySelector('.meldung').click(); return 1`); await w.klick('button[form=kf]'); await w.bis(`return BD.S.kundinnen.at(-1).notiz === 'Ruft gerade an'`);
    },
    'Termin eintragen und kassieren': async w => {
      const kid = await w.tu(`return BD.S.kundinnen.find(k => k.vor === 'Rania').id`), n = await w.tu('return BD.S.termine.length'); await w.geh('heute'); await w.klick('.tab-plus'); await w.klick('[data-ziel=termin-neu]'); await w.tippe('#tf-q', 'rania'); await w.klick(`[data-akt=tf-kundin][data-id="${kid}"]`); if (await w.tu(`return !!document.querySelector('[data-akt=tf-dienst-neu]')`)) await w.klick('[data-akt=tf-dienst-neu]');
      await w.klick('[data-akt=tf-bereich][data-wert=lashes]'); await w.klick('[data-akt=tf-dienst][data-id=l1]'); await w.klick('[data-akt=tf-zeit]'); await w.klick('#tf-knopf'); await w.bis(`return BD.S.termine.length === ${n + 1}`); const id = await w.tu('return BD.S.termine.at(-1).id');
      await w.tu(`BD.blatt('kasse', { id: '${id}' }); return 1`); await w.klick('.chip:has(input[name=tip][value="5"])'); await w.klick('[data-akt=k-fertig]'); await w.bis(`return BD.S.termine.at(-1).status === 'fertig'`); gleich.equal(await w.tu('return BD.S.termine.at(-1).zahlung.trinkgeld'), 5); await w.tu(zu);
    },
    'Termin im Kalender ziehen': async w => {
      await w.geh('kalender-tag-20270310'); const t = await w.tu(`const plus = v => { const [h, m] = v.split(':').map(Number), n = h * 60 + m + 45; return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0'); }, t = BD.S.termine.filter(t => t.datum === '2027-03-10' && t.status === 'bestaetigt').find(t => !BD.logik.konflikt(BD.S, { ...t, von: plus(t.von) })); return { id: t.id, neu: plus(t.von), px: 45 * (+getComputedStyle(document.querySelector('.kal-gitter')).getPropertyValue('--mpp') || 1.2) }`), r = await w.tu(kante('#ka-' + t.id)), x = r.x + r.w / 2, y = r.y + 14;
      await w.maus([['bewege', x, y], ['druck'], ['bewege', x, y + 20], ['bewege', x, y + t.px], ['los']]); await w.meldung(`Auf ${t.neu} Uhr verschoben`); gleich.equal(await w.tu(`return BD.S.termine.find(t => t.id === '${t.id}').von`), t.neu);
    }
  });

  gruppe('Mapping, Formular und Bilder', {
    'Lash-Mapping ändern und speichern': async w => { const zonen = 'return BD.S.kundinnen[0].profile.lashes.zonen.join()', vor = await w.tu(zonen); await w.geh('mapping-k1-lashes'); await w.klick('[data-akt=m-alle][data-n="1"]'); await w.klick('[data-akt=m-speichern]'); await w.meldung('gespeichert'); gleich.notEqual(await w.tu(zonen), vor); },
    'Formular ausfüllen und unterschreiben': async w => {
      const kid = await w.tu(`return BD.S.kundinnen.find(k => !k.allergien.length && !BD.S.formulare.ausgefuellt.some(f => f.kid === k.id && f.vid === 'f2')).id`); await w.geh('ausfuellen-f2-' + kid); for (const [q, a] of [['q0', 'nein'], ['q1', 'ja'], ['q2', 'nein']]) await w.klick(`.ja-nein .chip:has(input[name=${q}][value=${a}])`); await w.tippe('[name=q3]', 'Nickel');
      const r = await w.tu(kante('#pad')); await w.maus([['bewege', r.x + 40, r.y + r.h / 2], ['druck'], ...Array.from({ length: 14 }, (_, i) => ['bewege', r.x + 40 + i * 14, r.y + r.h / 2 + (i % 2 ? 18 : -18)]), ['los']]); await w.klick('.ausfuellen [type=submit]'); await w.bis(`return BD.S.formulare.ausgefuellt.some(f => f.kid === '${kid}' && f.vid === 'f2')`); gleich.ok(await w.tu(`return BD.S.kundinnen.find(k => k.id === '${kid}').allergien.includes('Nickel')`));
    },
    'Foto ist nach dem Neuladen noch da': async w => { await w.geh('galerie'); await w.klick('.oben [data-akt=bild-neu]'); await w.tippe('input[data-name=bild]', FOTO); await w.bis(`return !!document.querySelector('#bf .bildfeld.voll img')`); await w.tippe('#f-titel', 'Frisch fertig'); await w.klick('button[form=bf]'); await w.meldung('Bild hinzugefügt'); await w.neuLaden(); await w.bis(`return [...document.querySelectorAll('.g-bild img')].some(i => i.src.startsWith('blob:') && i.naturalWidth > 100)`); },
    'Vorher und Nachher schieben': async w => { await w.tu(`BD.blatt('bild', { id: BD.S.galerie.find(g => g.vorher).id }); return 1`); await w.warte(400); const r = await w.tu(kante('.vergleich')), y = r.y + r.h / 2; await w.maus([['bewege', r.x + r.w / 2, y], ['druck'], ['bewege', r.x + r.w * .35, y], ['bewege', r.x + r.w * .2, y], ['los']]); gleich.ok(parseFloat(await w.tu(`return document.querySelector('.vergleich').style.getPropertyValue('--x')`)) < 30); await w.tu(zu); }
  });

  gruppe('Dateien, Buchung und eigenes Studio', {
    'Gutschein als Bild speichern': async w => { await w.geh('gutscheine'); await w.klick('.gutscheine button'); await w.klick('[data-akt=gutschein-bild]'); await w.bis(`return dateien.some(b => b.type === 'image/png' && b.size > 20000)`); await w.tu(zu); },
    'Nachricht kopieren': async w => { await w.geh('nachrichten'); await w.klick('.mit-haken [data-akt=nachricht]'); await w.klick('.b-fuss .knopf.haupt'); await w.meldung('kopiert'); await w.tu(zu); },
    'Sicherung speichern': async w => { await w.geh('einstellungen'); await w.klick('[data-akt=sichern]'); await w.bis(`return dateien.some(b => /json/.test(b.type) && b.size > 50000)`); },
    'Online buchen': async w => { const n = await w.tu('return BD.S.termine.length'); await w.geh('buchen'); await w.klick('[data-akt=bw-dienst]'); await w.klick('[data-akt=bw-zeit]'); await w.tippe('#f-vor', 'Greta'); await w.tippe('#f-nach', 'Gast'); await w.tippe('#f-tel', '0170 1234567'); await w.tu(`document.querySelectorAll('#inhalt [type=checkbox]').forEach(e => { if (!e.checked) e.click(); }); return 1`); await w.klick('#inhalt form [type=submit]'); await w.bis(`return BD.S.termine.length === ${n + 1}`); gleich.equal(await w.tu('return BD.S.termine.at(-1).status'), 'ausstehend'); },
    'Eigenes Studio anlegen, dunkel stellen': async w => { await w.geh('einstellungen'); await w.klick('[data-akt=eigenes]'); await w.tippe('#f-name', 'Nagelzimmer Köln'); await w.tippe('#f-inhaberin', 'Eva Probe'); await w.klick('.chip:has(input[value=nails])'); await w.klick('.studiofarben label:has(input[value=salbei])'); await w.klick('.b-fuss .knopf.haupt'); await w.meldung('Willkommen'); await w.geh('einstellungen'); await w.klick('.chip:has(input[value=dark])'); gleich.deepEqual(await w.tu(`const e = document.documentElement; return [BD.S.studio.name, e.dataset.farbe, getComputedStyle(e).colorScheme]`), ['Nagelzimmer Köln', 'salbei', 'dark']); }
  });
});
