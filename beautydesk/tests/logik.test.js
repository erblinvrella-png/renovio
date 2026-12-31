'use strict';
/* Prüft die Rechenlogik: node --test beautydesk/tests/logik.test.js */
process.env.TZ = 'Europe/Berlin';
const { test } = require('node:test'), gleich = require('node:assert/strict'), laden = require('./laden.js');
const BD = laden('2026-03-10T09:00:00Z'), L = BD.logik;            // Dienstag, 10 Uhr in Berlin
const wie = (a, b, text) => gleich.deepEqual(JSON.parse(JSON.stringify(a)), b, text);

/* Kleines, überschaubares Studio: Mo bis Fr 9 bis 17 Uhr, eine Mitarbeiterin zusätzlich */
const studio = (x = {}) => {
  const S = BD.neuesStudio({ name: 'Probe', inhaberin: 'Anna Probe', bereiche: ['lashes', 'nails'], farbe: 'cherry' }), woche = [null, ...Array(5).fill(['09:00', '17:00']), null];
  S.team[0].zeiten = woche; S.team.push({ id: 'm2', name: 'Berta Beispiel', rolle: 'Nageldesignerin', bereiche: ['nails'], zeiten: woche, rechte: [], chefin: false, aktiv: true });
  S.kundinnen = [{ id: 'k1', vor: 'Clara', nach: 'Muster', tel: '0170 1', geb: '1990-03-12', allergien: ['Latex'], profile: {} }, { id: 'k2', vor: 'Dora', nach: 'Muster', tel: '0170 2', geb: '', allergien: [], profile: {} }];
  return Object.assign(S, x);
};
const termin = (id, datum, von, x = {}) => ({ id, kid: 'k1', did: 'l3', extras: [], mid: 'm1', datum, von, dauer: 60, preis: 62, status: 'bestaetigt', anzahlung: null, zahlung: null, notiz: '', online: false, ...x });

test('Feiertage stimmen, auch die beweglichen', () => {
  gleich.ok(BD.feiertag('2026-04-03')); gleich.ok(BD.feiertag('2026-04-06')); gleich.ok(BD.feiertag('2027-03-29')); gleich.ok(BD.feiertag('2026-10-03')); gleich.ok(BD.feiertag('2026-12-25')); gleich.ok(!BD.feiertag('2026-03-11'));
});

test('Freie Zeiten: Arbeitszeit, Termine, Urlaub, Feiertag und Vergangenheit', () => {
  const S = studio(), am = (datum, x = {}) => L.freieZeiten(S, { datum, mid: 'm1', dauer: 60, schritt: 60, ...x });
  wie(am('2026-03-11'), ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00']);
  S.termine = [termin('t1', '2026-03-11', '10:00', { dauer: 75 })];
  wie(am('2026-03-11'), ['09:00', '11:15', '12:00', '13:00', '14:00', '15:00', '16:00'], 'direkt nach einem Termin darf es weitergehen');
  wie(am('2026-03-11', { ohne: 't1' })[1], '10:00', 'beim Verschieben blockiert der eigene Termin nicht');
  S.termine[0].status = 'abgesagt'; wie(am('2026-03-11').length, 8, 'abgesagte Termine blockieren nicht');
  wie(am('2026-03-14'), [], 'Samstag ist frei'); wie(am('2026-03-09'), [], 'gestern geht nicht mehr'); wie(am('2026-04-03'), [], 'Karfreitag ist geschlossen');
  wie(am('2026-03-10')[0], '11:00', 'heute erst mit etwas Vorlauf');
  S.urlaube = [{ id: 'u1', mid: 'm1', von: '2026-03-11', bis: '2026-03-13', grund: 'Urlaub' }]; wie(am('2026-03-12'), []); wie(L.freieZeiten(S, { datum: '2026-03-12', mid: 'm2', dauer: 60 }).length > 0, true, 'Urlaub gilt nur für eine Person');
});

test('Doppelte Termine und Zeiten außerhalb der Arbeitszeit werden erkannt', () => {
  const S = studio({ termine: [termin('t1', '2026-03-11', '10:00')] }), k = x => L.konflikt(S, { mid: 'm1', datum: '2026-03-11', von: '10:30', dauer: 60, ...x });
  gleich.match(k(), /schon einen Termin mit Clara Muster/); gleich.equal(k({ von: '11:00' }), null, 'direkt danach ist erlaubt'); gleich.equal(k({ von: '09:00' }), null, 'direkt davor ist erlaubt');
  gleich.equal(k({ id: 't1' }), null); gleich.equal(k({ mid: 'm2' }), null); gleich.match(k({ von: '16:30' }), /außerhalb der Arbeitszeit/); gleich.match(k({ datum: '2026-03-15' }), /arbeitet an diesem Wochentag nicht/); gleich.match(k({ datum: '2026-04-06' }), /Ostermontag/);
});

test('Preis, Dauer und Anzahlung', () => {
  const S = studio(); gleich.equal(L.preisVon(S, 'l1', ['x1', 'x2']), 95 + 15 + 10); gleich.equal(L.dauerVon(S, 'l1', ['x1']), 135);
  gleich.equal(L.anzahlungFuer(S, 'l2', 125), 30, '25 Prozent, auf 5 Euro gerundet'); gleich.equal(L.anzahlungFuer(S, 'l3', 62), 0); S.studio.anzahlung.aktiv = false; gleich.equal(L.anzahlungFuer(S, 'l2', 125), 0);
});

test('Geld: Anzahlung, Rest, Trinkgeld und Gutscheine werden nie doppelt gezählt', () => {
  const S = studio({
    termine: [
      termin('t1', '2026-03-02', '10:00', { preis: 100, status: 'fertig', anzahlung: { betrag: 25, am: '2026-02-20' }, zahlung: { betrag: 75, trinkgeld: 5, art: 'Karte', am: '2026-03-02' } }),
      termin('t2', '2026-03-03', '10:00', { preis: 60, status: 'fertig', zahlung: { betrag: 10, trinkgeld: 0, art: 'Bar', am: '2026-03-03', gutschein: { id: 'g1', code: 'A', betrag: 50 } } }),
      termin('t3', '2026-03-04', '10:00', { preis: 80, status: 'fertig', anzahlung: { betrag: 20, am: '2026-03-01' } }),
      termin('t4', '2026-03-05', '10:00', { preis: 40, status: 'noshow', anzahlung: { betrag: 10, am: '2026-03-01' } })
    ],
    gutscheine: [{ id: 'g1', code: 'A', wert: 50, rest: 0, gekauft: '2026-02-10', bis: '2029-12-31', verlauf: [] }], ausgaben: [{ id: 'a1', art: 'Miete', text: '', betrag: 30, datum: '2026-03-01' }]
  }), w = L.monatswerte(S, '2026-03');
  gleich.equal(w.ein, 75 + 10 + 20 + 10); gleich.equal(w.aus, 30); gleich.equal(w.gewinn, 85); gleich.equal(w.trinkgeld, 5); gleich.equal(w.proTag[1], 75); gleich.equal(L.monatswerte(S, '2026-02').ein, 75);
  wie(L.offeneRechnungen(S).map(t => t.id), ['t3']); gleich.equal(L.offenerBetrag(S.termine[2]), 60); wie(L.zahlstatus(S.termine[3])[0], '10\u00a0€ einbehalten'.replace('\u00a0', BD.geld(10).includes('\u00a0') ? '\u00a0' : ' '));
});

test('Gutscheine: Schreibweise egal, abgelaufen und leer werden abgelehnt', () => {
  const S = studio({ gutscheine: [{ id: 'a', code: 'LILA-7K2M', wert: 50, rest: 20, gekauft: '2026-01-01', bis: '2029-12-31' }, { id: 'b', code: 'ALT-1111', wert: 50, rest: 50, gekauft: '2022-01-01', bis: '2025-12-31' }, { id: 'c', code: 'LEER-1111', wert: 50, rest: 0, gekauft: '2026-01-01', bis: '2029-12-31' }] });
  gleich.equal(L.gutscheinPruefen(S, ' lila 7k2m ').g.id, 'a'); gleich.match(L.gutscheinPruefen(S, 'ALT-1111').fehler, /abgelaufen/); gleich.match(L.gutscheinPruefen(S, 'LEER-1111').fehler, /eingelöst/); gleich.match(L.gutscheinPruefen(S, '').fehler, /gibt es nicht/);
});

test('Wieder fällig: üblicher Abstand der Kundin, nicht wenn schon ein Termin steht', () => {
  const S = studio({ termine: ['2025-12-29', '2026-01-19', '2026-02-09'].map((d, i) => termin('t' + i, d, '10:00', { status: 'fertig' })) });
  wie([L.rhythmus(S, 'k1').tage, L.wiederbuchungen(S).map(x => x.k.id)], [21, ['k1']]); S.termine.push(termin('neu', '2026-03-20', '10:00')); wie(L.wiederbuchungen(S), []); gleich.equal(L.naechsterTermin(S, 'k1').id, 'neu');
});

test('Pakete sperren Funktionen und begrenzen die Kartei', () => {
  const S = studio(); S.abo.paket = 'starter'; gleich.ok(L.imPaket(S, 'termine')); gleich.ok(!L.imPaket(S, 'galerie')); gleich.equal(L.paketFuer(S, 'galerie').id, 'pro'); gleich.equal(L.paketFuer(S, 'buchung').id, 'premium');
  gleich.ok(L.platzFuerKundin(S)); S.kundinnen = Array.from({ length: 30 }, (_, i) => ({ id: 'k' + i, vor: 'A', nach: 'B' })); gleich.ok(!L.platzFuerKundin(S)); S.abo.paket = 'pro'; gleich.ok(L.platzFuerKundin(S)); wie(L.nachrichten(S).filter(n => n.art === 'geburtstag'), []);
});

test('Ohne Berechtigung keine Finanzen und keine fremden Termine, auch nicht im Assistenten', () => {
  const S = studio({ termine: [termin('t1', '2026-03-11', '10:00'), termin('t2', '2026-03-11', '12:00', { mid: 'm2', did: 'n2', kid: 'k2' })] }); S.ansicht = 'm2';
  gleich.ok(!L.darf(S, 'finanzen')); gleich.match(L.antwort(S, 'Wie viel habe ich diesen Monat verdient?').text, /fehlt dir die Berechtigung/);
  wie(L.antwort(S, 'Welche Termine habe ich morgen?').zeilen.map(z => z.titel), ['Dora Muster']); wie(L.antwort(S, 'Wann ist morgen noch etwas frei?').zeilen.map(z => z.titel), ['Berta Beispiel']); S.ansicht = null; gleich.equal(L.antwort(S, 'Welche Termine habe ich morgen?').zeilen.length, 2);
});

test('Nachrichten füllen alle Platzhalter und verschwinden, wenn sie erledigt sind', () => {
  const S = studio({ termine: [termin('t1', '2026-03-11', '10:00')] }), n = L.nachrichten(S); wie(n.map(x => x.art), ['termin', 'geburtstag']); n.forEach(x => gleich.doesNotMatch(x.text, /[{}]|undefined/)); gleich.match(n[0].text, /Clara.*Mittwoch, 11\.\sMärz um 10:00 Uhr/);
  S.erledigt['t-t1'] = '2026-03-10'; wie(L.nachrichten(S).map(x => x.art), ['geburtstag']);
});

test('Erinnert wird nur, solange der Termin noch nicht begonnen hat', () => {
  const S = studio(); S.termine = [termin('t1', '2026-03-10', '09:30'), termin('t2', '2026-03-10', '14:00'), termin('t3', '2026-03-11', '09:00')];
  wie(L.nachrichten(S).filter(n => n.art === 'termin').map(n => n.tid), ['t2', 't3']);
});

test('Stammkundin ist man ab dem fünften Besuch, auf der Karte und in der Statistik', () => {
  const S = studio(), fertig = (kid, tage) => tage.map((d, i) => termin(kid + i, d, '10:00', { status: 'fertig', kid }));
  S.termine = [...fertig('k1', ['2025-11-04', '2025-12-02', '2026-01-06', '2026-02-03', '2026-03-03']), ...fertig('k2', ['2026-02-10', '2026-03-05'])];
  wie([L.istStamm(S, 'k1'), L.istStamm(S, 'k2')], [true, false]);
  wie(L.statistik(S, '2026-03').stamm, .5); wie(L.statistik(S, '2026-02').stamm, 0, 'im Februar war es erst der vierte Besuch');
});

test('Der letzte Wunsch aus den Formularen zählt, auch wenn sich die Vorlage später ändert', () => {
  const S = studio(), f = (id, kid, datum, wunsch, x = {}) => ({ id, vid: 'f1', kid, datum, antworten: ['nein', 'nein', 'nein', 'nein', '', wunsch], unterschrift: 'M0 0', name: 'Clara Muster', ...x }), wunsch = kid => L.angabe(S, kid, 'wunsch'); gleich.equal(wunsch('k1'), null);
  S.formulare.ausgefuellt.push(f('e1', 'k1', '2026-01-10', 'Kürzer'), f('e2', 'k1', '2026-02-10', 'Natürlich'), f('e3', 'k1', '2026-03-01', ''), f('e4', 'k2', '2026-03-05', 'Glitzer')); wie(wunsch('k1'), { wert: 'Natürlich', datum: '2026-02-10' }); wie(wunsch('k2'), { wert: 'Glitzer', datum: '2026-03-05' });
  const alt = L.formularStand(S, S.formulare.ausgefuellt[1]); gleich.equal(alt.name, 'Anamnese Wimpern'); gleich.equal(alt.fragen.length, 6); L.festhalten(S, 'f1'); S.formulare.vorlagen = S.formulare.vorlagen.filter(v => v.id !== 'f1'); wie(L.formularStand(S, S.formulare.ausgefuellt[1]), JSON.parse(JSON.stringify({ name: alt.name, text: alt.text, fragen: alt.fragen }))); gleich.equal(wunsch('k1').wert, 'Natürlich');
});
test('Die Foto-Erlaubnis hängt an der Frage, nicht an ihrer Reihenfolge, und ein späteres Nein zählt', () => {
  const S = studio(), f = (id, datum, antworten, x = {}) => S.formulare.ausgefuellt.push({ id, vid: 'f5', kid: 'k1', datum, antworten, unterschrift: 'M0 0', name: 'Clara Muster', ...x }), darf = () => L.angabe(S, 'k1', 'buchungsseite')?.wert === 'ja', v = S.formulare.vorlagen.find(x => x.id === 'f5'); gleich.equal(darf(), false);
  f('e1', '2026-01-10', ['nein', 'ja', 'nein']); gleich.equal(darf(), true); L.festhalten(S, 'f5'); v.fragen.shift(); gleich.equal(darf(), true, 'Die alte Unterschrift gilt weiter'); S.formulare.ausgefuellt = []; f('e2', '2026-02-01', ['nein', 'ja']); gleich.equal(darf(), false, 'Ja zu Instagram ist kein Ja zur Buchungsseite');
  f('e3', '2026-02-02', ['ja', 'nein']); gleich.equal(darf(), true); f('e4', '2026-02-02', ['nein', 'nein'], { vid: 'f5' }); gleich.equal(darf(), false, 'Am selben Tag zählt die letzte Unterschrift');
  const alt = JSON.parse(JSON.stringify(studio())); alt.formulare.vorlagen.forEach(x => x.fragen.forEach(q => { delete q.zweck; })); wie(BD.auffrischen(alt).formulare.vorlagen, JSON.parse(JSON.stringify(studio().formulare.vorlagen)));
});
test('Der Assistent beantwortet die wichtigsten Fragen aus den eigenen Daten', () => {
  const S = studio({ termine: [termin('t1', '2026-01-05', '10:00', { status: 'fertig', zahlung: { betrag: 62, trinkgeld: 0, art: 'Bar', am: '2026-01-05' } }), termin('t2', '2026-03-03', '10:00', { kid: 'k2', status: 'fertig', zahlung: { betrag: 62, trinkgeld: 0, art: 'Bar', am: '2026-03-03' } })], lager: [{ id: 'a1', name: 'Kleber', bestand: 1, min: 2, einheit: 'Flasche', preis: 30 }] });
  gleich.match(L.antwort(S, 'Wie viel habe ich diesen Monat verdient?').text, /62/); wie(L.antwort(S, 'Welche Kundinnen waren seit 6 Wochen nicht da?').zeilen.map(z => z.titel), ['Clara Muster']); wie(L.antwort(S, 'Wie viel Material muss ich nachbestellen?').zeilen.map(z => z.titel), ['Kleber']);
  gleich.match(L.antwort(S, 'Welche Termine habe ich morgen?').text, /nichts eingetragen/); gleich.match(L.antwort(S, 'Hat Clara eine Allergie?').text, /Latex/); gleich.ok(L.antwort(S, 'Wie wird das Wetter?').unklar); L.FRAGEN.forEach(f => gleich.ok(!L.antwort(S, f).unklar, f));
});

test('Ein eigenes Studio startet leer und nur mit den gewählten Bereichen', () => {
  const S = BD.neuesStudio({ name: 'Neu', inhaberin: 'Eva Neu', bereiche: ['haare'], farbe: 'salbei' }); wie([S.kundinnen, S.termine, S.galerie, S.ausgaben, S.admin.studios], [[], [], [], [], []]); gleich.ok(S.dienste.length && S.dienste.every(d => d.bereich === 'haare')); gleich.equal(S.abo.status, 'test'); gleich.equal(S.abo.bis, '2026-03-17');
});

for (const jetzt of ['2026-01-01T08:00:00Z', '2026-05-15T11:30:00Z', '2026-10-31T17:45:00Z', '2026-12-31T13:20:00Z', '2028-02-29T10:00:00Z']) test(`Das Beispielstudio passt zusammen, geöffnet am ${jetzt.slice(0, 10)}`, () => {
  const B = laden(jetzt), l = B.logik, S = B.beispielDaten(), ids = a => new Set(S[a].map(x => x.id)), K = ids('kundinnen'), D = ids('dienste'), M = ids('team'), T = ids('termine');
  gleich.doesNotMatch(JSON.stringify(S), /NaN|undefined|Invalid/); gleich.equal(T.size, S.termine.length); S.termine.forEach(t => gleich.ok(K.has(t.kid) && D.has(t.did) && M.has(t.mid), t.id));
  const wann = t => B.minuten(t.von), belegt = S.termine.filter(l.belegt); for (const a of belegt) for (const b of belegt) if (a.id < b.id && a.mid === b.mid && a.datum === b.datum) gleich.ok(wann(a) + a.dauer <= wann(b) || wann(b) + b.dauer <= wann(a), `${a.datum} ${a.von} überschneidet ${b.von}`);
  S.termine.forEach(t => { if (l.belegt(t) && t.datum !== B.heute()) gleich.ok(!B.feiertag(t.datum), `${t.datum} ist ein Feiertag`); if (t.datum > B.heute()) gleich.notEqual(t.status, 'fertig'); }); [...S.bewertungen, ...S.warteliste, ...S.formulare.ausgefuellt].forEach(x => gleich.ok(K.has(x.kid))); l.FRAGEN.forEach(f => gleich.ok(!l.antwort(S, f).unklar, f));
});
