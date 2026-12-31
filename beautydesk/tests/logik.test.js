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
  wie(L.monatswerte(S, '2026-03'), { ein: 62 + 40.5 + 14.9, aus: 480, rest: 62 + 40.5 + 14.9 - 480 }); wie(L.monatswerte(S, '2026-02'), { ein: 100, aus: 0, rest: 100 }); wie(L.monatswerte(S, '2025-12'), { ein: 0, aus: 0, rest: 0 });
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

for (const jetzt of ['2026-01-01T08:00:00Z', '2026-05-15T11:30:00Z', '2026-10-31T17:45:00Z', '2026-12-31T13:20:00Z', '2028-02-28T10:00:00Z', '2028-02-29T10:00:00Z']) test(`Die Beispiele passen zusammen, geöffnet am ${jetzt.slice(0, 10)}`, () => {
  const B = laden(jetzt), l = B.logik, H = B.heute();
  for (const arten of [['lashes'], ['nails'], ['haare'], ['kosmetik'], ['haare', 'lashes'], ['kosmetik', 'nails', 'lashes', 'haare']]) {
    const S = B.mitBeispielen(arten, 'Probe'), wo = arten.join(), ids = a => new Set(S[a].map(x => x.id)), K = ids('kundinnen'), D = ids('dienste');
    gleich.doesNotMatch(JSON.stringify(S), /NaN|undefined|Invalid|"_/, wo); gleich.equal(JSON.stringify(B.mitBeispielen(arten, 'Probe')), JSON.stringify(S), 'immer dieselben'); for (const a of ['kundinnen', 'termine', 'buchungen']) { gleich.equal(ids(a).size, S[a].length); gleich.ok(S[a].every(x => x.b === 1), a); }
    gleich.equal(new Set(S.kundinnen.map(k => k.name)).size, 50); gleich.ok(S.termine.length > 150, `${wo}: ${S.termine.length} Termine`); gleich.equal(l.geburtstage(S, B.plusTage(H, 1)).length >= 1, true, 'morgen hat jemand Geburtstag');
    for (const t of S.termine) { const z = l.oeffnung(S, t.datum); gleich.ok(K.has(t.kid) && t.dids.every(d => D.has(d)) && arten.includes(t.art), t.id); gleich.ok(z && B.minuten(t.von) >= z[0] && l.bis(t) <= z[1], `${wo} ${t.datum} ${t.von} liegt außerhalb der Öffnungszeit`); if (t.karte) gleich.ok(arten.includes(t.karte.art)); if (!l.vorbei(t)) gleich.equal(t.status, 'offen'); }
    for (const t of S.termine) for (const u of S.termine) if (t.id < u.id && t.datum === u.datum) gleich.ok(l.bis(t) <= B.minuten(u.von) || l.bis(u) <= B.minuten(t.von), `${wo} ${t.datum}: ${t.von} überschneidet ${u.von}`);
    gleich.ok(l.nichtKassiert(S).length <= 1); gleich.ok(S.termine.filter(t => t.karte).length >= 25, 'genug zum Ansehen'); gleich.ok(l.monatswerte(S, B.plusMonate(H.slice(0, 7), -1)).ein > 1500, 'der letzte Monat sieht nach Betrieb aus');
  }
});
