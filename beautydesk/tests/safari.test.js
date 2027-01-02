'use strict';
/* Prüft die App in WebKit, damit sie auch auf dem iPhone läuft: alle Ansichten messen und die wichtigsten Abläufe mit echten Klicks.
   Einrichten steht in safari.js. Start: node --test beautydesk/tests/safari.test.js */
const { describe, test, before, after } = require('node:test'), gleich = require('node:assert/strict'), path = require('node:path'), { vorhanden, start } = require('./safari.js'), { ANSICHTEN, messen, abgeschnitten, vorbereiten, langeNamen } = require('./messen.js');
const FOTO = path.join(__dirname, '../bilder/icon-512.png'), zu = 'BD.blattZu(true); return 1', kante = wo => `const e = document.querySelector('${wo}'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }`;
const gruppe = (name, wie, tests) => describe(name, { concurrency: 1 }, () => { let w; before(async () => { w = await start(390, 844, wie); }); after(async () => { let f; try { f = await w.tu('return fehler'); } finally { await w.ende(); } gleich.deepEqual(f, []); }); for (const [n, fn] of Object.entries(tests)) test(n, () => fn(w)); });
const auf = (w, seite) => w.bis(`return document.documentElement.dataset.seite === '${seite}'`), waehl = (w, name, wert) => w.klick(`#blatt label:has(input[name="${name}"][value="${wert}"])`), letzter = 'BD.S.termine.at(-1)', text = wo => `return document.querySelector(${JSON.stringify(wo)}).innerText.replace(/\\s+/g, ' ').trim()`;

describe('Safari', { concurrency: 4, skip: !vorhanden && 'WebKit ist nicht installiert' }, () => {
  for (const [b, h, art, lang] of [[360, 800, 'lashes'], [390, 700, 'nails'], [1300, 900, 'haare'], [375, 667, 'kosmetik', 1]]) test(`Alle Seiten und Blätter passen bei ${b} Pixel Breite${lang ? ' mit langen Namen' : ''}`, async () => {
    const w = await start(b, h, { arten: [art] }), fehler = [], messung = `${messen} ${abgeschnitten} return [...messen(), ...abgeschnitten(), ...window.fehler.splice(0)]`;
    try {
      await w.tu(`(${vorbereiten})(); ${lang ? `(${langeNamen})();` : ''} return 1`);
      for (const [name, adresse, aktion] of ANSICHTEN) {
        await w.tu(zu); await w.geh(adresse); if (aktion) await w.tu(`${aktion}; return 1`); await w.warte(25); gleich.equal(await w.tu(`return document.querySelector('#blatt').open`), name.startsWith('b-'), `${name}: Blatt offen?`);
        (await w.tu(messung)).forEach(f => fehler.push(`${name}: ${f}`));
      }
    } finally { await w.ende(); }
    gleich.deepEqual([...new Set(fehler)], []);
  });

  gruppe('Vom ersten Start bis zum nächsten Termin', { arten: [] }, {
    'Die App fragt zuerst nach dem Laden': async w => {
      gleich.equal(await w.tu(text('h1')), 'Was für einen Laden hast du?'); await w.klick('[data-art=lashes]'); await w.klick('[data-akt=st-weiter]'); await w.tippe('#st-name', 'Bei Mira'); await w.klick('form [type=submit]'); await auf(w, 'termine'); gleich.deepEqual(await w.tu('return [BD.S.laden.name, BD.S.laden.arten.join(), BD.S.dienste.length]'), ['Bei Mira', 'lashes', 6]); gleich.equal(await w.tu(text('.ladenname')), 'Bei Mira');
    },
    'Kundin eintragen': async w => { await w.klick('.losgehts [data-akt=kundin-neu]'); await w.tippe('#f-name', 'Merle Überall'); await w.tippe('#f-tel', '0170 1234567'); await w.tippe('#f-achtung', 'Latex'); await w.klick('#blatt [type=submit]'); await w.meldung('Merle Überall eingetragen'); await auf(w, 'kundin'); gleich.deepEqual(await w.tu('const k = BD.S.kundinnen[0]; return [k.name, k.tel, k.achtung]'), ['Merle Überall', '0170 1234567', 'Latex']); },
    'Angefangene Eingaben stehen nach dem Neuladen noch da': async w => { await w.klick('[data-akt=kundin-aendern]'); await w.tippe('#f-notiz', 'Ruft gerade an'); await w.neuLaden(); await w.meldung('Weiter, wo du aufgehört hast'); gleich.equal(await w.tu(`return document.querySelector('#f-notiz').value`), 'Ruft gerade an'); await w.tu(`document.querySelector('.meldung').click(); return 1`); await w.klick('#blatt [type=submit]'); await w.bis(`return BD.S.kundinnen[0].notiz === 'Ruft gerade an'`); },
    'Termin eintragen': async w => { await w.geh('termine'); await w.klick('#taste button'); await w.tippe('#n-suche', 'merle'); await w.klick('[data-akt=n-wer]'); await w.klick('[data-akt=n-was][data-did=lashes2]'); await w.klick('.zeiten button'); await w.klick('[data-akt=n-fertig]'); await w.meldung('Merle Überall, heute um 10:30 eingetragen'); gleich.deepEqual(await w.tu(`const t = ${letzter}; return [t.von, t.dauer, t.preis, t.status]`), ['10:30', 75, 62, 'offen']); },
    'Kassieren und den nächsten Termin mitnehmen': async w => {
      await w.klick('.termin'); await w.klick('.b-fuss [data-akt=kasse]'); await w.klick('[data-womit=karte]'); await w.bis(`return ${letzter}.status === 'fertig'`); gleich.deepEqual(await w.tu(`return ${letzter}.zahlung`), { datum: '2027-03-09', womit: 'karte', betrag: 62 }); await w.klick('#blatt [data-akt=termin-neu]'); gleich.equal(await w.tu(text('.frage .wisch [aria-pressed=true]')), 'In 3 Wochen');
      await w.tu(`const f = document.querySelector('#n-zeit'); f.value = '19:15'; f.dispatchEvent(new Event('change', { bubbles: true })); return 1`); await w.klick('[data-akt=n-fertig]'); await w.bis('return BD.S.termine.length === 2'); gleich.deepEqual(await w.tu(`const t = ${letzter}; return [t.datum, t.von, t.dids.join()]`), ['2027-03-30', '19:15', 'lashes2']); gleich.equal(await w.tu(text('h1')), 'Heute');
    }
  });

  gruppe('Behandlung, Fotos und Sicherung', { arten: ['nails'] }, {
    'Merken, was gemacht wurde': async w => {
      await w.klick('.termin.ist-fertig'); await w.klick('#blatt [data-akt=karte]'); await waehl(w, 'form', 'stiletto'); await w.klick('.m-bild [data-finger="3"]').catch(() => w.tu(`document.querySelector('.m-bild [data-finger="3"]').dispatchEvent(new MouseEvent('click', { bubbles: true })); return 1`)); gleich.equal(await w.tu(`return document.querySelector('#blatt input[name=wo]:checked').value`), '3'); await waehl(w, 'muster', 'glitzer'); await w.tippe('#f-notiz', 'Seiten gerade'); await w.tippe('#blatt input[data-platz=vorher]', FOTO); await w.bis(`return document.querySelectorAll('.foto-platz img').length === 1`); await w.tippe('#blatt input[data-platz=nachher]', FOTO); await w.bis(`return document.querySelectorAll('.foto-platz img').length === 2`);
      await w.klick('[data-akt=ka-fertig]'); await w.meldung('Behandlung gemerkt'); gleich.deepEqual(await w.tu(`const k = BD.S.termine.find(t => t.karte?.notiz === 'Seiten gerade').karte; return [k.form, k.finger[3].fin, k.vorher.art]`), ['stiletto', 'glitzer', 'datei']);
    },
    'Fotos sind nach dem Neuladen noch da und lassen sich vergleichen': async w => { await w.neuLaden(); await w.klick('.termin.ist-fertig'); await w.klick('.fotos'); await w.bis(`const b = [...document.querySelectorAll('.vergleich img')]; return b.length === 2 && b.every(i => i.src.startsWith('blob:') && i.naturalWidth > 100)`); await w.warte(400); const r = await w.tu(kante('.vergleich')), y = r.y + r.h / 2; await w.maus([['bewege', r.x + r.w / 2, y], ['druck'], ['bewege', r.x + r.w * .35, y], ['bewege', r.x + r.w * .2, y], ['los']]); gleich.ok(parseFloat(await w.tu(`return document.querySelector('.vergleich').style.getPropertyValue('--x')`)) < 30); await w.tu(zu); },
    'Sicherung speichern, alles löschen und wieder einspielen': async w => {
      await w.geh('laden'); await w.klick('[data-akt=sicherung]'); await w.klick('[data-akt=sichern]'); await w.bis(`return dateien.some(b => /json/.test(b.type) && b.size > 50000)`); await w.tu(`window.sicherung = dateien.find(b => /json/.test(b.type)); return 1`); await w.klick('[data-akt=alles-weg]'); await w.klick('[data-akt=frage-ja]'); await auf(w, 'start'); gleich.equal(await w.tu('return BD.S.laden'), null); await w.klick('[data-art=haare]'); await w.klick('[data-akt=st-weiter]'); await w.klick('form [type=submit]'); await auf(w, 'termine');
      await w.geh('laden'); await w.klick('[data-akt=sicherung]'); await w.tu(`const f = document.querySelector('input[data-bei=einspielen]'), d = new DataTransfer(); d.items.add(new File([window.sicherung], 'BeautyDesk.json', { type: 'application/json' })); f.files = d.files; f.dispatchEvent(new Event('change', { bubbles: true })); return 1`); await w.bis(`return document.querySelector('#blatt h2')?.textContent === 'Sicherung einspielen?'`); await w.klick('[data-akt=frage-ja]'); await w.meldung('Sicherung eingespielt'); gleich.deepEqual(await w.tu('return [BD.S.laden.name, BD.S.kundinnen.length, BD.bildurl.size]'), ['Laden im Test', 50, 2]);
    }
  });

  gruppe('Geld und Laden', { arten: ['kosmetik'] }, {
    'Ausgabe eintragen': async w => { await w.geh('geld'); await w.klick('#taste button'); await w.tippe('#f-betrag', '49,90'); await w.klick('.nur-aus [data-was=Miete]'); await w.klick('#blatt [type=submit]'); await w.meldung('ausgegeben'); gleich.deepEqual(await w.tu('const b = BD.S.buchungen.at(-1); return [b.betrag, b.was, b.datum]'), [-49.9, 'Miete', '2027-03-09']); await w.klick('[data-monat="2027-02"]'); gleich.equal(await w.tu(text('.rechnung h2')), 'Februar 2027'); },
    'Preis ändern': async w => { await w.geh('preise'); await w.klick('[data-akt=dienst][data-id=kosmetik0]'); await w.tu(`document.querySelector('#f-preis').value = ''; return 1`); await w.tippe('#f-preis', '80'); await w.klick('[data-akt=d-dauer][data-n="15"]'); await w.klick('#blatt [type=submit]'); await w.meldung('Gesichtsbehandlung gespeichert'); gleich.deepEqual(await w.tu('const d = BD.S.dienste[0]; return [d.preis, d.dauer]'), [80, 90]); },
    'Öffnungszeiten und Team': async w => { await w.geh('laden'); await w.klick('[data-akt=zeiten]'); await w.klick('.tag-zeile:has([name=an6]) .haken'); await w.klick('#blatt [type=submit]'); await w.meldung('Öffnungszeiten gespeichert'); gleich.equal(await w.tu('return BD.S.laden.woche[6]'), null); await w.klick('[data-akt=team]'); await w.klick('[data-akt=person-neu]'); await w.tippe('#p-1', 'Berta'); await w.klick('#blatt [type=submit]'); await w.meldung('Team gespeichert'); await w.geh('termine'); gleich.equal(await w.tu(`return document.querySelectorAll('[data-akt=tag-wer]').length`), 3); },
    'Zurück mit dem Knopf und mit dem Browser': async w => { await w.geh('laden'); await w.klick('[href="#preise"]'); await auf(w, 'preise'); await w.klick('[data-akt=zurueck]'); await auf(w, 'laden'); await w.klick('[href="#preise"]'); await auf(w, 'preise'); await w.tu('history.back(); return 1'); await auf(w, 'laden'); }
  });
});
