'use strict';
/* Prüft die Rechenlogik: node --test beautydesk/tests/logik.test.js */
process.env.TZ = 'Europe/Berlin';
const { test } = require('node:test'), gleich = require('node:assert/strict'), laden = require('./laden.js');
const BD = laden('2026-03-10T09:00:00Z'), L = BD.logik;            // Dienstag, 10 Uhr in Berlin
const wie = (a, b, text) => gleich.deepEqual(JSON.parse(JSON.stringify(a)), b, text);

/* Kleiner, überschaubarer Laden: Mo bis Fr 9 bis 17 Uhr, zwei Personen, drei Kundinnen */
const laedchen = (x = {}) => {
  const S = BD.neuerLaden(['lashes', 'nails'], 'Probe'), k = (id, name, tel, geb) => ({ id, name, tel, geb, achtung: '', notiz: '', seit: '2026-01-01' });
  S.laden.woche = [null, ...Array(5).fill(['09:00', '17:00']), null]; S.team.push({ id: 'm2', name: 'Berta', aktiv: true });
  S.kundinnen = [k('k1', 'Clara Muster', '0170 123 45 67', '1990-03-12'), k('k2', 'Şirin Weiß', '0171 9', ''), k('k3', 'Anna Übel', '', '1996-02-29')];
  return Object.assign(S, x);
};
const termin = (id, datum, von, x = {}) => ({ id, kid: 'k1', dids: ['lashes2'], was: 'Wimpern auffüllen', art: 'lashes', datum, von, dauer: 60, preis: 62, mid: 'm1', status: 'offen', zahlung: null, karte: null, ...x });
const bezahlt = (datum, betrag, womit = 'bar') => ({ status: 'fertig', zahlung: { datum, womit, betrag } });

test('Feiertage stimmen, auch die beweglichen', () => {
  for (const d of ['2026-04-03', '2026-04-06', '2027-03-29', '2026-05-14', '2026-10-03', '2026-12-25']) gleich.ok(BD.feiertag(d), d); gleich.ok(!BD.feiertag('2026-03-11'));
});

test('Freie Zeiten: Öffnungszeit, Termine, Feiertag und Vergangenheit', () => {
  const S = laedchen(), am = (datum, x = {}) => L.freieZeiten(S, { datum, mid: 'm1', dauer: 60, ...x });
  wie([am('2026-03-11').length, am('2026-03-11')[0], am('2026-03-11').at(-1)], [15, '09:00', '16:00'], 'jede halbe Stunde, der letzte Termin passt noch vor Ladenschluss');
  S.termine = [termin('t1', '2026-03-11', '10:00', { dauer: 75 })];
  wie(am('2026-03-11').slice(0, 4), ['09:00', '11:15', '11:30', '12:00'], 'direkt nach einem Termin darf es weitergehen');
  wie(am('2026-03-11', { ohne: 't1' })[2], '10:00', 'beim Verschieben blockiert der eigene Termin nicht'); wie(am('2026-03-11', { mid: 'm2' }).length, 15, 'die andere Person ist frei');
  S.termine[0].status = 'fehlte'; wie(am('2026-03-11').length, 15, 'wer nicht kam, blockiert nicht');
  wie(am('2026-03-14'), [], 'Samstag ist zu'); wie(am('2026-03-09'), [], 'gestern geht nicht mehr'); wie(am('2026-04-03'), [], 'Karfreitag ist geschlossen'); wie(am('2026-03-10')[0], '10:00', 'heute ab jetzt'); wie(am('2026-03-11', { dauer: 600 }), [], 'länger als der Tag');
});

test('Lücken im Tag: ab einer halben Stunde, heute erst ab jetzt', () => {
  const S = laedchen({ termine: [termin('t1', '2026-03-11', '10:00', { dauer: 75 }), termin('t2', '2026-03-11', '11:30'), termin('t3', '2026-03-11', '12:00', { dauer: 120 })] });
  wie(L.luecken(S, '2026-03-11', 'm1'), [{ von: '09:00', bis: '10:00', ganz: false }, { von: '14:00', bis: '17:00', ganz: false }], 'die Viertelstunde dazwischen zählt nicht, Überschneidungen stören nicht');
  wie(L.luecken(S, '2026-03-12', 'm1'), [{ von: '09:00', bis: '17:00', ganz: true }]); wie(L.luecken(S, '2026-03-10', 'm1'), [{ von: '10:00', bis: '17:00', ganz: false }]); wie(L.luecken(S, '2026-03-09', 'm1'), []); wie(L.luecken(S, '2026-03-15', 'm1'), []);
});

test('Doppelte Termine werden erkannt', () => {
  const S = laedchen({ termine: [termin('t1', '2026-03-11', '10:00')] }), k = x => L.konflikt(S, { mid: 'm1', datum: '2026-03-11', von: '10:30', dauer: 60, ...x })?.id ?? null;
  gleich.equal(k(), 't1'); gleich.equal(k({ von: '11:00' }), null, 'direkt danach ist erlaubt'); gleich.equal(k({ von: '09:00' }), null, 'direkt davor ist erlaubt'); gleich.equal(k({ von: '09:01' }), 't1');
  gleich.equal(k({ id: 't1' }), null, 'nicht mit sich selbst'); gleich.equal(k({ mid: 'm2' }), null); gleich.equal(k({ datum: '2026-03-12' }), null); gleich.equal(k({ von: '' }), null); S.termine[0].status = 'fehlte'; gleich.equal(k(), null);
});

test('Mehrere Behandlungen zählen zusammen', () => {
  const S = laedchen(); wie(L.zusammen(S, ['nails2', 'lashes5']), { was: 'Maniküre mit Gellack + Augenbrauen zupfen und färben', art: 'nails', dauer: 90, preis: 65 });
  wie(L.zusammen(S, ['gibtsnicht', 'lashes3']), { was: 'Wimpernlifting', art: 'lashes', dauer: 60, preis: 58 }); wie(L.zusammen(S, []), { was: '', art: 'lashes', dauer: 0, preis: 0 });
});

test('Suche findet Namen ohne Akzente und Handynummern mit und ohne Leerzeichen', () => {
  const S = laedchen(), s = q => L.suche(S, q).map(k => k.id);
  wie(s(''), ['k3', 'k1', 'k2'], 'nach Namen sortiert'); wie(s('sirin'), ['k2']); wie(s('weiss'), ['k2']); wie(s('UBEL'), ['k3']); wie(s('1234567'), ['k1']); wie(s('0170 1'), ['k1']); wie(s('45 67'), ['k1']); wie(s('+49 170'), ['k1']); wie(s('0049'), []); S.kundinnen[0].tel = '+49 170 / 1234567'; wie(s('0170'), ['k1']); wie(s('01701234567'), ['k1']); wie(s('12'), [], 'zwei Ziffern sind zu wenig'); wie(s('muster 1'), []); wie(s('zz'), []);
});

test('Besuche, nächster Termin und letzte Behandlung', () => {
  const S = laedchen({ termine: [termin('a', '2026-01-10', '10:00', { ...bezahlt('2026-01-10', 62), karte: { art: 'lashes' } }), termin('b', '2026-02-10', '10:00', { ...bezahlt('2026-02-10', 62), karte: { art: 'nails' } }), termin('c', '2026-03-10', '09:00', { status: 'fehlte' }), termin('d', '2026-03-10', '09:30'), termin('e', '2026-03-20', '09:00'), termin('f', '2026-03-12', '09:00'), termin('g', '2026-03-12', '10:00', { kid: 'k2' })] });
  wie(L.besuche(S, 'k1').map(t => t.id), ['c', 'b', 'a'], 'neueste zuerst'); gleich.equal(L.naechster(S, 'k1').id, 'd', 'was gerade läuft, ist noch nicht vorbei'); gleich.equal(L.letzteKarte(S, 'k1').id, 'b'); gleich.equal(L.letzteKarte(S, 'k1', 'lashes').id, 'a'); gleich.equal(L.letzteKarte(S, 'k2'), null);
  wie([L.laeuft(S.termine[3]), L.laeuft(S.termine[4]), L.vorbei(S.termine[2]), L.vorbei(S.termine[3])], [true, false, true, false]); const nachgetragen = { von: '', status: 'fertig', karte: { art: 'nails' } }; S.termine.push(termin('h', '2026-02-20', '', nachgetragen), termin('i', '2026-02-20', '', nachgetragen)); wie([L.besuche(S, 'k1').map(t => t.id), L.letzteKarte(S, 'k1').id], [['c', 'i', 'h', 'b', 'a'], 'i'], 'am selben Tag zählt der spätere Eintrag'); wie(L.nichtKassiert(S), []); S.termine[3].von = '08:30'; wie(L.nichtKassiert(S).map(t => t.id), ['d']);
});

test('Geburtstage, auch am 29. Februar', () => {
  const S = laedchen(), am = d => L.geburtstage(S, d).map(k => k.id); wie(am('2026-03-12'), ['k1']); wie(am('2026-03-13'), []); wie(am('2028-02-29'), ['k3']); wie(am('2028-03-01'), []); wie(am('2026-03-01'), ['k3'], 'ohne Schalttag am 1. März');
});

test('Geld: Zahlungen, Einnahmen und Ausgaben zählen einmal und im richtigen Monat', () => {
  const S = laedchen({ termine: [termin('a', '2026-03-02', '10:00', bezahlt('2026-03-02', 62, 'karte')), termin('b', '2026-03-05', '10:00', { ...bezahlt('2026-03-05', 40.5), kid: '' }), termin('c', '2026-02-28', '10:00', bezahlt('2026-02-28', 100)), termin('d', '2026-03-04', '10:00', { status: 'fehlte' }), termin('e', '2026-03-12', '10:00')], buchungen: [{ id: 'x', datum: '2026-03-05', was: 'Miete', betrag: -480 }, { id: 'y', datum: '2026-03-01', was: 'Öl verkauft', betrag: 14.9 }] });
  wie(L.monatswerte(S, '2026-03'), { ein: 62 + 40.5 + 14.9, aus: 480, trinkgeld: 0, rest: 62 + 40.5 + 14.9 - 480 }); wie(L.monatswerte(S, '2026-02'), { ein: 100, aus: 0, trinkgeld: 0, rest: 100 }); wie(L.monatswerte(S, '2025-12'), { ein: 0, aus: 0, trinkgeld: 0, rest: 0 });
  wie(L.geldListe(S, '2026-03').map(x => [x.datum.slice(8), x.titel, x.betrag]), [['05', 'Miete', -480], ['05', 'Ehemalige Kundin', 40.5], ['02', 'Clara Muster', 62], ['01', 'Öl verkauft', 14.9]]);
});

test('Texte: Geld, Dauer und Tage lesen sich natürlich', () => {
  const g = n => BD.geld(n).replace(/\s/g, ' '); wie([g(62), g(14.9), g(-480), g(0), g(-0), g(1249.5)], ['62 €', '14,90 €', '−480 €', '0 €', '0 €', '1.249,50 €']);
  wie([BD.fDauer(45), BD.fDauer(60), BD.fDauer(75)], ['45 Min.', '1 Std.', '1 Std. 15 Min.']); wie(['2026-03-10', '2026-03-11', '2026-03-12', '2026-03-09', '2026-03-13'].map(d => BD.fRel(d).replace(/\s/g, ' ')), ['Heute', 'Morgen', 'Übermorgen', 'Gestern', 'Fr, 13. März']); gleich.equal(BD.fSatz('2026-03-11'), 'morgen'); wie(['2026-03-10', '2027-01-04'].map(d => BD.fLang(d).replace(/\s/g, ' ')), ['Dienstag, 10. März', 'Montag, 4. Januar 2027'], 'die Jahreszahl nur, wenn es ein anderes Jahr ist');
});

test('Ein neuer Laden startet leer und nur mit dem, was er anbietet', () => {
  for (const art of Object.keys(BD.ARTEN)) { const S = BD.neuerLaden([art], 'Neu'); wie([S.kundinnen, S.termine, S.buchungen, S.beispiel ?? ''], [[], [], [], '']); gleich.ok(S.dienste.length >= 5 && S.dienste.every(d => d.art === art && d.preis > 0 && d.dauer >= 15 && d.dauer % 15 === 0), art); gleich.equal(S.team.length, 1); gleich.equal(S.laden.woche.length, 7); }
  gleich.equal(BD.neuerLaden(['nails'], '').laden.name, 'Mein Laden'); gleich.equal(BD.leer().laden, null);
});

/* ================= Extras und Eigenes ================= */
const NEUES = ['extras', 'zeiten', 'wecker', 'material', 'aufgaben', 'haken', 'gutscheine', 'stempel', 'listen', 'farben', 'werke', 'pausen', 'felder'];
test('Jede Laden-Art bringt vier passende Extras und Startwerte mit', () => {
  for (const art of Object.keys(BD.ARTEN)) {
    const S = BD.neuerLaden([art], 'Neu'); gleich.equal(S.extras.length, 4, art); gleich.equal(new Set(S.extras).size, 4); gleich.ok(S.zeiten.length >= 3 && S.zeiten.every(z => z.name && z.min > 0), `${art}: Zeiten`); gleich.ok(BD.VORRAT[art].length >= 5, `${art}: Vorschläge fürs Material`);
    gleich.ok(S.felder.length >= 1 && S.felder.every(f => f.art === art && f.name && Array.isArray(f.wahl)), `${art}: eigene Angaben`);
    for (const wann of ['auf', 'zu']) gleich.ok(S.aufgaben.filter(a => a.wann === wann).length >= 2, `${art}: Aufgaben ${wann}`);
    wie([S.wecker, S.material, S.gutscheine, S.listen, S.farben, S.werke, S.pausen, S.laden.urlaub], [[], [], [], [], [], [], [], []], 'nichts ist erfunden'); wie([S.haken, S.stempel], [{ am: '', ids: [] }, { ziel: 10, was: '10 € geschenkt', seit: '2026-03-10' }]);
    const ids = [...S.zeiten, ...S.aufgaben, ...S.felder].map(x => x.id); gleich.equal(new Set(ids).size, ids.length);
  }
  const mit = (...a) => BD.neuerLaden(a, '').extras; gleich.ok(mit('haare').includes('mischen') && !mit('nails').includes('mischen')); gleich.ok(mit('nails').includes('farben')); gleich.ok(mit('lashes').includes('timer'));
  wie(mit('nails', 'haare'), [...mit('nails'), 'timer', 'mischen'], 'eine zweite Art bringt nur ihre eigenen Werkzeuge mit'); const S = BD.neuerLaden(['lashes', 'kosmetik'], ''); gleich.equal(new Set(S.aufgaben.map(a => a.name)).size, S.aufgaben.length, 'keine Aufgabe doppelt');
});

/* Neben den vier großen Arten gibt es kleinere zum Antippen, und was ganz anderes ist, schreibt man selbst hin */
test('Jede Laden-Art hat Namen, Foto und Farbe, und eine ganz eigene heißt, wie der Laden sie nennt', () => {
  const fs = require('node:fs'), pfad = require('node:path'), alle = Object.entries(BD.ARTEN), gross = alle.filter(([, a]) => !a.mehr).map(([a]) => a); wie(gross, ['lashes', 'nails', 'haare', 'kosmetik']); gleich.ok(alle.length >= 10, `nur ${alle.length} Arten`); gleich.equal(alle.at(-1)[0], 'eigen');
  for (const [art, a] of alle) { gleich.ok(a.name && BD.APPFARBEN[a.farbe], art); gleich.ok(fs.existsSync(pfad.join(__dirname, '../bilder', a.bild + '.jpg')) && /^\d+\/\d+$/.test(BD.FOTOS[a.bild]), `${art}: Foto ${a.bild}`); gleich.equal(!!a.zeichnung, gross.includes(art), `${art}: Zeichnung`); gleich.ok(BD.BEISPIELNAME[art], `${art}: Name für die Beispiele`); }
  for (const a of alle) for (const b of alle) if (a !== b) gleich.ok(!b[0].startsWith(a[0]), 'Kennungen beginnen mit der Art');
  const S = BD.neuerLaden(['waxing', 'eigen'], 'Probe', 'Zahnschmuck'); gleich.equal(S.laden.sparte, 'Zahnschmuck'); BD.S = S; wie(['nails', 'waxing', 'eigen'].map(BD.artName), ['Nails', 'Waxing', 'Zahnschmuck']); S.laden.sparte = ''; gleich.equal(BD.artName('eigen'), 'Etwas anderes'); BD.S = BD.leer(); gleich.equal(BD.artName('eigen'), 'Etwas anderes');
});

test('Eigene Angaben lesen sich als Text, auch wenn es sie nicht mehr gibt', () => {
  wie([{}, { eigen: [] }, { eigen: [{ id: 'f1', name: 'Kleber', text: 'Sensitiv' }] }, { eigen: [{ id: 'f1', name: 'Kleber', text: 'Sensitiv' }, { id: 'weg', name: 'Allergietest', text: 'Gemacht' }] }].map(L.eigenes), ['', '', 'Kleber: Sensitiv', 'Kleber: Sensitiv, Allergietest: Gemacht']);
});
test('Was zur Auswahl steht, lässt sich mit Komma oder Zeilen trennen', () => {
  wie(['Normal, Sensitiv, Schnell', ' Normal ,Sensitiv;  Schnell ', 'Normal\n\nSensitiv\nNormal', '0,07, 0,10', '3 %,6 %', '10,11,12', '0,05,0,07,0,1', '1,5, 2,5', '', ' , ;', 'Nur eins'].map(L.teile), [['Normal', 'Sensitiv', 'Schnell'], ['Normal', 'Sensitiv', 'Schnell'], ['Normal', 'Sensitiv'], ['0,07', '0,10'], ['3 %', '6 %'], ['10', '11', '12'], ['0,05', '0,07', '0,1'], ['1,5', '2,5'], [], [], ['Nur eins']]);
});

test('Ein Laden von früher bekommt die neuen Listen dazu und behält alles', () => {
  const S = JSON.parse(JSON.stringify(laedchen({ termine: [termin('t1', '2026-03-11', '10:00')], buchungen: [{ id: 'x', datum: '2026-03-05', was: 'Miete', betrag: -480 }] }))); NEUES.forEach(k => { delete S[k]; }); delete S.laden.urlaub; const vorher = JSON.parse(JSON.stringify(S));
  const E = JSON.parse(JSON.stringify(BD.ergaenze(S))); for (const k of Object.keys(vorher)) if (k !== 'laden') wie(E[k], vorher[k], k); { const { urlaub, ...rest } = E.laden; wie(rest, vorher.laden); } for (const k of NEUES) gleich.ok(k in E, k); wie([E.extras, E.laden.urlaub, E.stempel.seit, E.felder.map(f => f.art)], [JSON.parse(JSON.stringify(BD.neuerLaden(['lashes', 'nails'], '').extras)), [], '2026-03-10', ['lashes', 'nails']]);
  E.extras = []; E.felder = []; E.material = [{ id: 'm', name: 'Kleber', menge: 1, ab: 1 }]; E.zeiten = []; const nochmal = JSON.stringify(E); gleich.equal(JSON.stringify(BD.ergaenze(JSON.parse(nochmal))), nochmal, 'was schon da ist, bleibt, auch leere Listen'); wie(BD.ergaenze(BD.leer()).laden, null, 'ohne Laden passiert nichts');
});

test('Kommt eine Laden-Art dazu, kommen ihre Preise, Zeiten und Aufgaben dazu, aber nichts doppelt', () => {
  const S = BD.neuerLaden(['nails'], ''), n = [S.dienste.length, S.zeiten.length]; BD.dazu(S, 'haare'); gleich.ok(S.dienste.length > n[0] && S.zeiten.length > n[1] && S.extras.includes('mischen')); wie(S.felder.map(f => f.art), ['nails', 'haare']); const nachher = JSON.stringify(S); BD.dazu(S, 'haare'); BD.dazu(S, 'nails'); gleich.equal(JSON.stringify(S), nachher);
});

test('Pausen und Urlaub halten Zeiten frei', () => {
  const S = laedchen({ pausen: [{ id: 'p1', mid: 'm1', datum: '2026-03-11', von: '12:00', dauer: 60, was: 'Pause' }] }), am = (datum, x = {}) => L.freieZeiten(S, { datum, mid: 'm1', dauer: 60, ...x });
  gleich.ok(!am('2026-03-11').includes('12:00') && !am('2026-03-11').includes('11:30') && am('2026-03-11').includes('11:00') && am('2026-03-11').includes('13:00')); gleich.ok(am('2026-03-11', { mid: 'm2' }).includes('12:00'), 'nur wer Pause hat, ist weg');
  wie(L.luecken(S, '2026-03-11', 'm1').map(l => [l.von, l.bis]), [['09:00', '12:00'], ['13:00', '17:00']]); gleich.equal(L.konflikt(S, { id: '', mid: 'm1', datum: '2026-03-11', von: '12:30', dauer: 30 }).id, 'p1'); gleich.equal(L.konflikt(S, { id: 'p1', mid: 'm1', datum: '2026-03-11', von: '12:30', dauer: 30 }), null);
  S.laden.urlaub = [{ id: 'u1', von: '2026-03-16', bis: '2026-03-18', was: 'Urlaub' }]; wie(['2026-03-15', '2026-03-16', '2026-03-17', '2026-03-18', '2026-03-19'].map(d => L.urlaub(S, d)?.id || ''), ['', 'u1', 'u1', 'u1', '']); gleich.equal(L.oeffnung(S, '2026-03-17'), null); wie(am('2026-03-17'), []); gleich.ok(am('2026-03-19').length);
});

test('Checkliste und Material: was heute fehlt', () => {
  const S = laedchen({ haken: { am: '2026-03-10', ids: ['a'] }, material: [{ id: 'x', name: 'Kleber', menge: 1, ab: 1 }, { id: 'y', name: 'Pads', menge: 5, ab: 2 }, { id: 'z', name: 'Primer', menge: 0, ab: 0 }] });
  wie(L.erledigt(S), ['a']); S.haken.am = '2026-03-09'; wie(L.erledigt(S), [], 'morgens fängt sie neu an'); wie(L.nachkaufen(S).map(m => m.id), ['x', 'z']);
});

test('Stempelkarte: jeder bezahlte Besuch zählt einmal, Eingelöstes ist weg', () => {
  const zahl = n => Array.from({ length: n }, (_, i) => termin('t' + i, BD.plusTage('2026-02-01', i), '10:00', bezahlt(BD.plusTage('2026-02-01', i), 50))), S = laedchen({ termine: [...zahl(12), termin('u', '2026-03-09', '10:00'), termin('v', '2026-03-09', '11:00', { status: 'fehlte' })], stempel: { ziel: 10, was: 'Maske gratis', seit: '2026-02-01' } });
  wie(L.stempel(S, 'k1'), { n: 12, voll: true }); S.kundinnen[0].belohnt = 10; wie(L.stempel(S, 'k1'), { n: 2, voll: false }); S.stempel.seit = '2026-02-12'; S.kundinnen[0].belohnt = 0; wie(L.stempel(S, 'k1'), { n: 1, voll: false }, 'erst ab dem ersten Tag der Karte'); wie(L.stempel(S, 'k2'), { n: 0, voll: false }); S.kundinnen[0].belohnt = 10; wie(L.stempel(S, 'k1').n, 0, 'nie weniger als null');
});

test('Gutschein zählt beim Verkauf, nicht noch einmal beim Einlösen, und Trinkgeld steht für sich', () => {
  const S = laedchen({ gutscheine: [{ id: 'g1', nr: 101, am: '2026-03-02', wert: 50, rest: 0, name: '' }, { id: 'g2', nr: 102, am: '2026-03-03', wert: 30, rest: 12.5, name: 'Eva' }], buchungen: [{ id: 'b1', datum: '2026-03-02', was: 'Gutschein 101 verkauft', betrag: 50, gutschein: 'g1' }],
    termine: [termin('a', '2026-03-05', '10:00', { status: 'fertig', zahlung: { datum: '2026-03-05', womit: 'bar', betrag: 12, gutschein: { id: 'g1', betrag: 50 }, trinkgeld: 5 } }), termin('b', '2026-03-06', '10:00', { status: 'fertig', zahlung: { datum: '2026-03-06', womit: 'gutschein', betrag: 0, gutschein: { id: 'g1', betrag: 40 } } })] });
  wie(L.monatswerte(S, '2026-03'), { ein: 62, aus: 0, trinkgeld: 5, rest: 67 }); wie(S.termine.map(L.bezahlt), [62, 40], 'an der Behandlung steht der ganze Preis'); gleich.equal(L.bezahlt(termin('c', '2026-03-06', '10:00')), 0); wie(L.offeneGutscheine(S).map(g => g.nr), [102]); gleich.equal(L.naechsteNummer(S), 103); gleich.equal(L.naechsteNummer(laedchen()), 101);
  gleich.equal(L.umsatz(S, 'k1'), 102, 'was die Kundin bisher bezahlt hat'); gleich.equal(L.umsatz(S, 'k2'), 0);
});

test('Haarfarbe mischen: Entwickler und Gesamtmenge', () => { wie([[40, 1], [40, 1.5], [45, 2], [25, 1.5]].map(([g, t]) => L.mischung(g, t)), [{ entwickler: 40, zusammen: 80 }, { entwickler: 60, zusammen: 100 }, { entwickler: 90, zusammen: 135 }, { entwickler: 37.5, zusammen: 62.5 }]); });

test('Was am meisten gemacht wurde: die ersten drei des Monats', () => {
  const S = laedchen(), t = (i, dids, x = {}) => termin('t' + i, '2026-03-0' + (i % 8 + 1), '10:00', { ...bezahlt('2026-03-01', 50), dids, was: 'Von früher', ...x }); S.termine = [t(1, ['lashes2']), t(2, ['lashes2', 'nails3']), t(3, ['nails3']), t(4, ['lashes2']), t(5, ['weg']), t(6, ['nails5']), t(7, ['nails5']), t(8, ['lashes0'], { status: 'offen' }), t(9, ['lashes0'], { datum: '2026-02-09' })];
  wie(L.beliebt(S, '2026-03'), [{ name: 'Wimpern auffüllen', n: 3 }, { name: 'Maniküre', n: 2 }, { name: 'Nagel reparieren', n: 2 }]); wie(L.beliebt(S, '2025-01'), []);
});

test('Wer lange nicht da war und wer bald Geburtstag hat', () => {
  const S = laedchen({ termine: [termin('a', '2026-01-05', '10:00', bezahlt('2026-01-05', 50)), termin('b', '2026-01-02', '10:00', { kid: 'k2', ...bezahlt('2026-01-02', 50) }), termin('c', '2026-03-20', '10:00', { kid: 'k2' }), termin('d', '2026-02-20', '10:00', { kid: 'k3', ...bezahlt('2026-02-20', 50) })] });
  wie(L.langeNicht(S).map(k => k.id), ['k1'], 'wer schon wieder einen Termin hat, zählt nicht'); wie(L.geburtstagBald(S).map(k => k.id), ['k1']); S.kundinnen[1].geb = '1980-03-10'; wie(L.geburtstagBald(S).map(k => k.id), ['k2', 'k1'], 'der nächste zuerst, auch heute');
});

test('Galerie: neueste zuerst, jedes Bild nur einmal', () => {
  const foto = src => ({ art: 'foto', src }), karte = (v, n) => ({ art: 'nails', vorher: v && foto(v), nachher: n && foto(n) }), S = laedchen({ termine: [termin('a', '2026-02-01', '10:00', { karte: karte(null, 'nails-rot') }), termin('b', '2026-03-01', '10:00', { karte: karte('nails-nude', 'nails-rosa') }), termin('c', '2026-03-02', '10:00', { karte: karte(null, 'nails-rot') }), termin('d', '2026-03-03', '10:00')], werke: [{ id: 'w1', was: 'Muster', bild: { art: 'datei', id: 'f1' }, am: '2026-02-15' }] });
  wie(L.galerie(S).map(x => [x.bild.src || x.bild.id, x.tid || x.wid]), [['nails-rot', 'c'], ['nails-rosa', 'b'], ['f1', 'w1']], 'vom Besuch zählt das Foto danach');
});

for (const jetzt of ['2026-01-01T08:00:00Z', '2026-05-15T11:30:00Z', '2026-10-31T17:45:00Z', '2026-12-31T13:20:00Z', '2028-02-28T10:00:00Z', '2028-02-29T10:00:00Z']) test(`Die Beispiele passen zusammen, geöffnet am ${jetzt.slice(0, 10)}`, () => {
  const B = laden(jetzt), l = B.logik, H = B.heute();
  for (const arten of [...Object.keys(B.ARTEN).map(a => [a]), ['haare', 'lashes'], ['kosmetik', 'nails', 'lashes', 'haare'], ['nails', 'fuss', 'eigen']]) {
    const S = B.mitBeispielen(arten, 'Probe'), wo = arten.join(), ids = a => new Set(S[a].map(x => x.id)), K = ids('kundinnen'), D = ids('dienste');
    gleich.doesNotMatch(JSON.stringify(S), /NaN|undefined|Invalid|"_/, wo); gleich.equal(JSON.stringify(B.mitBeispielen(arten, 'Probe')), JSON.stringify(S), 'immer dieselben'); for (const a of ['kundinnen', 'termine', 'buchungen']) { gleich.equal(ids(a).size, S[a].length); gleich.ok(S[a].every(x => x.b === 1), a); }
    gleich.equal(new Set(S.kundinnen.map(k => k.name)).size, 50); gleich.ok(S.termine.length > 150, `${wo}: ${S.termine.length} Termine`); gleich.equal(l.geburtstage(S, B.plusTage(H, 1)).length >= 1, true, 'morgen hat jemand Geburtstag');
    for (const t of S.termine) { const z = l.oeffnung(S, t.datum); gleich.ok(K.has(t.kid) && t.dids.every(d => D.has(d)) && arten.includes(t.art), t.id); gleich.ok(z && B.minuten(t.von) >= z[0] && l.bis(t) <= z[1], `${wo} ${t.datum} ${t.von} liegt außerhalb der Öffnungszeit`); if (t.karte) { gleich.ok(arten.includes(t.karte.art)); gleich.ok(l.eigenes(t.karte) && t.karte.eigen.every(e => S.felder.some(f => f.id === e.id && f.art === t.karte.art && f.name === e.name && (!f.wahl.length || f.wahl.includes(e.text)))), `${wo}: eigene Angaben`); } if (!l.vorbei(t)) gleich.equal(t.status, 'offen'); }
    for (const t of S.termine) for (const u of S.termine) if (t.id < u.id && t.datum === u.datum) gleich.ok(l.bis(t) <= B.minuten(u.von) || l.bis(u) <= B.minuten(t.von), `${wo} ${t.datum}: ${t.von} überschneidet ${u.von}`);
    gleich.ok(S.material.length >= 5 && l.nachkaufen(S).length >= 1 && l.offeneGutscheine(S).length >= 2 && S.material.every(x => x.b) && S.gutscheine.every(x => x.b), 'Extras sind gefüllt'); gleich.ok(S.kundinnen.some(k => l.stempel(S, k.id).n >= 3), 'Stempel sind zu sehen'); gleich.ok(S.gutscheine.every(g => S.buchungen.some(b => b.gutschein === g.id && b.betrag === g.wert)), 'jeder Gutschein steht beim Geld'); gleich.ok(S.termine.some(t => t.zahlung?.trinkgeld > 0)); gleich.ok(l.erledigt(S).length >= 1);
    gleich.ok(l.nichtKassiert(S).length <= 1); gleich.ok(S.termine.filter(t => t.karte).length >= 25, 'genug zum Ansehen'); gleich.ok(l.monatswerte(S, B.plusMonate(H.slice(0, 7), -1)).ein > 1500, 'der letzte Monat sieht nach Betrieb aus');
  }
});
