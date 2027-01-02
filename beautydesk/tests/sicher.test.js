'use strict';
/* Setzt in jedes freie Textfeld einen präparierten Text und öffnet damit alle Seiten und Blätter. Nichts davon darf zu echtem Code oder zu echten Elementen werden.
   Und: Eine Sicherung, an der jemand herumgeschraubt hat, wird abgelehnt. */
const { describe, test, before, after } = require('node:test'), gleich = require('node:assert/strict'), { auf, zu, geraet } = require('./browser.js'), { auffuellen, ANSICHTEN } = require('./messen.js');
before(auf); after(zu);

/* Alle Felder, in denen freier Text stehen darf. Dieselbe Liste prüft auch das Einspielen einer Sicherung (js/laden.js). */
const FREI = /^(name|tel|achtung|notiz|was|rezept|mittel)$/, GIFT = '"\'><img src=x onerror="window.__boese=(window.__boese||0)+1" class=boese></textarea></option></button></a><b class=boese>';
const vergiften = g => g.tu(auffuellen).then(() => g.tu(([muster, gift]) => {
  const frei = new RegExp(muster); let n = 0; const geh = (x, schl) => { if (typeof x === 'string') { if (!frei.test(schl)) return x; n++; return x.slice(0, 6) + gift; } if (Array.isArray(x)) return x.map(y => geh(y, schl)); if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, y]) => [k, geh(y, k)])); return x; };
  const S = geh(BD.S, ''); S.team.push({ id: 'm2', name: 'Berta' + gift, aktiv: true }); BD.ersetzen({ ...S, geaendert: true }); return n;
}, [FREI.source, GIFT]));
const sauber = async (g, wo) => gleich.deepEqual(await g.tu(() => ({ e: document.querySelectorAll('.boese, img[src="x"]').length, x: window.__boese || 0 })), { e: 0, x: 0 }, wo);

describe('Sicherheit', { concurrency: 4 }, () => {
  for (const art of ['lashes', 'nails', 'haare', 'kosmetik']) test(`Alle Seiten und Blätter mit präpariertem Text: ${art}`, async () => {
    const g = await geraet({ breite: 1300, hoehe: 900, arten: [art, art === 'nails' ? 'haare' : 'nails'], beispiele: true }); gleich.ok(await vergiften(g) > 500, 'es wurden viele Felder präpariert');
    for (const [name, adresse, aktion] of ANSICHTEN) { await g.tu(() => BD.blattZu(true)); await g.geh(adresse); if (aktion) await g.tu(aktion); await g.p.waitForTimeout(15); gleich.equal(await g.tu(() => document.querySelector('#blatt').open), name.startsWith('b-'), name); await sauber(g, name); }
    await g.schluss();
  });

  test('Präparierter Text in jedem Eingabefeld, beim Suchen und in den Meldungen', async () => {
    const g = await geraet({ arten: ['haare'], vorher: undefined }), G = '<img src=x class=boese onerror=window.__boese=1>'; const speichern = async wo => { await sauber(g, wo + ' ausgefüllt'); await g.tipp('#blatt [type=submit]'); await g.p.waitForSelector('.meldung'); await sauber(g, wo + ' gespeichert'); await g.tu(() => BD.blattZu(true)); await g.ruhe(); };
    await g.geh('kundinnen'); await g.tipp('#taste button'); for (const f of ['name', 'tel', 'achtung', 'notiz']) await g.fuell('#f-' + f, G); await speichern('Kundin'); gleich.equal((await g.S()).kundinnen[0].name, G); await g.geh('termine'); await g.geh('kundinnen'); await sauber(g, 'Liste');
    await g.geh('preise'); await g.tipp('#taste button'); await g.fuell('#f-name', G); await g.fuell('#f-preis', G + '12'); await speichern('Preise'); await g.geh('geld'); await g.tipp('#taste button'); await g.fuell('#f-betrag', '12'); await g.fuell('#f-was', G); await speichern('Geld');
    await g.geh('laden'); await g.tipp('[data-akt=team]'); await g.fuell('#p-0', G); await speichern('Team'); await g.tipp('[data-akt=laden-aendern]'); await g.fuell('#f-name', G); await speichern('Name'); await g.geh('termine'); await g.tipp('#taste button'); await g.fuell('#n-suche', G); await sauber(g, 'Suche im Termin'); await g.fuell('#n-suche', G.toUpperCase()); await sauber(g, 'Suche im Termin'); await g.tipp('#n-treffer [data-akt=kundin-neu]'); gleich.equal(await g.wert('#f-name'), G.toUpperCase().slice(0, 60)); await sauber(g, 'Neue Kundin aus der Suche'); await g.tu(() => BD.blattZu(true));
    await g.tu(() => { const S = BD.S; for (let i = 0; i < 6; i++) S.kundinnen.push({ ...S.kundinnen[0], id: 'k9' + i }); }); await g.geh('kundinnen'); await g.fuell('#k-suche', G); await sauber(g, 'Suche'); for (const h of ['kundin-"><img src=x class=boese>', '"><img src=x class=boese>', 'kundin-%22%3E%3Cimg src=x class=boese%3E']) { await g.tu(x => { location.hash = x; }, h); await g.p.waitForTimeout(60); await sauber(g, h); }
    await g.tu(() => { BD.ersetzen(BD.leer()); }); await g.auf('start'); await g.tipp('[data-art=nails]'); await g.tipp('[data-akt=st-weiter]'); await g.fuell('#st-name', G); await g.tipp('form [type=submit]'); await g.auf('termine'); await sauber(g, 'Ladenname'); await g.neuLaden(); await sauber(g, 'nach dem Neuladen'); await g.schluss();
  });

  test('Eine veränderte Sicherung wird abgelehnt, egal an welcher Stelle', async () => {
    const g = await geraet({ arten: ['lashes', 'nails', 'haare', 'kosmetik'], beispiele: true });
    const r = await g.tu(([muster, gift]) => {
      const frei = new RegExp(muster), S = BD.S; S.laden.foto = { art: 'datei', id: 'fabc' }; for (const a of S.laden.arten) { const t = S.termine.find(t => t.karte?.art === a); t.karte.vorher = { art: 'datei', id: 'fdef' }; t.karte.nachher = { art: 'foto', src: 'nails-rot' }; }
      S.wecker = [{ id: 'wx1', name: 'Maske', min: 15, ende: 1804670400000 }]; S.listen = [{ id: 'lx1', name: 'Warteliste', punkte: [{ id: 'px1', name: 'Eva', da: false }] }]; S.extras.push('liste-lx1'); S.werke = [{ id: 'wx2', was: 'Muster', am: '2027-03-01', bild: { art: 'datei', id: 'fghi' } }]; S.pausen = [{ id: 'ux1', mid: 'm1', datum: '2027-03-09', von: '12:00', dauer: 30, was: 'Pause' }]; S.laden.urlaub = [{ id: 'ux2', von: '2027-04-01', bis: '2027-04-05', was: 'Urlaub' }]; S.kundinnen[0].belohnt = 10;
      const echt = JSON.stringify({ app: 'BeautyDesk', v: 2, am: '2027-03-09', S }), nimmt = d => !!BD.pruefeSicherung(JSON.parse(d));
      if (!nimmt(echt)) return ['Die echte Sicherung wird abgelehnt'];
      /* Jede Stelle einmal, Listen stehen für alle ihre Einträge, Karten je Art */
      const wege = new Map(), geh = (x, weg, art) => { if (x && typeof x === 'object') { const a = x.karte?.art || art; for (const [k, y] of Object.entries(x)) geh(y, [...weg, k], a); } else { const n = weg.map(k => /^\d+$/.test(k) ? '*' : k).join('.') + (weg.includes('karte') ? ' ' + art : ''); if (!wege.has(n)) wege.set(n, weg); } }; geh(S, []);
      const durch = [], setze = (weg, w) => { const d = JSON.parse(echt); let o = d.S; for (const k of weg.slice(0, -1)) o = o[k]; o[weg.at(-1)] = w; return JSON.stringify(d); };
      for (const [n, weg] of wege) { const schl = weg.at(-1), freiText = frei.test(schl); if (nimmt(setze(weg, 'x' + gift)) !== freiText) durch.push(`${n}: ${freiText ? 'freier Text abgelehnt' : 'Code angenommen'}`); if (nimmt(setze(weg, { a: gift }))) durch.push(`${n}: Objekt mit Code angenommen`); }
      { const d = JSON.parse(echt); d.S.laden[gift] = 1; if (nimmt(JSON.stringify(d))) durch.push('Code im Namen eines Feldes'); }
      for (const [n, aendern] of Object.entries({ 'andere App': d => { d.app = 'X'; }, 'andere Version': d => { d.S.v = 1; }, 'kein Laden': d => { d.S.laden = null; }, 'keine Art': d => { d.S.laden.arten = []; }, 'niemand im Team': d => { d.S.team = []; }, 'Termine fehlen': d => { delete d.S.termine; }, 'Preis als Text': d => { d.S.dienste[0].preis = '12'; }, 'Kundin ohne Namen': d => { delete d.S.kundinnen[0].name; }, 'Termin bei Unbekannt': d => { d.S.termine[0].mid = 'm99'; }, 'falsches Datum': d => { d.S.termine[0].datum = '09.03.2027'; },
        'unbekanntes Extra': d => { d.S.extras.push('konto'); }, 'Liste ohne Inhalt': d => { delete d.S.listen[0].punkte; }, 'Gutschein über Wert': d => { d.S.gutscheine[0].rest = 1e6; }, 'Gutschein ohne Nummer': d => { delete d.S.gutscheine[0].nr; }, 'Farbe ohne Farbton': d => { d.S.farben[0].f = 'red'; }, 'Zeit ohne Minuten': d => { d.S.zeiten[0].min = 'lang'; }, 'Material ohne Menge': d => { delete d.S.material[0].menge; }, 'Pause bei Unbekannt': d => { d.S.pausen[0].mid = 'm99'; }, 'Urlaub ohne Ende': d => { delete d.S.laden.urlaub[0].bis; }, 'eigenes Bild fehlt': d => { d.S.werke[0].bild = null; }, 'Stempelkarte ohne Ziel': d => { d.S.stempel.ziel = 0; }, 'Trinkgeld als Text': d => { d.S.termine.find(t => t.zahlung?.trinkgeld).zahlung.trinkgeld = '5'; }, 'Checkliste ohne Zeitpunkt': d => { d.S.aufgaben[0].wann = 'mittags'; } })) { const d = JSON.parse(echt); aendern(d); if (nimmt(JSON.stringify(d))) durch.push(n + ' angenommen'); }
      return [wege.size > 60 ? '' : `nur ${wege.size} Stellen geprüft`, ...durch].filter(Boolean);
    }, [FREI.source, GIFT]); gleich.deepEqual(r, []);
    /* Eine Sicherung aus der Zeit vor den Extras geht weiter */
    gleich.deepEqual(await g.tu(() => { const d = JSON.parse(JSON.stringify({ app: 'BeautyDesk', v: 2, am: '2027-03-09', S: BD.S })), n = d.S.kundinnen.length; for (const k of ['extras', 'zeiten', 'wecker', 'material', 'aufgaben', 'haken', 'gutscheine', 'stempel', 'listen', 'farben', 'werke', 'pausen', 'felder']) delete d.S[k]; delete d.S.laden.urlaub; d.S.kundinnen.forEach(k => { delete k.belohnt; }); d.S.termine.forEach(t => { if (t.zahlung) t.zahlung = { datum: t.zahlung.datum, womit: 'bar', betrag: t.preis }; }); d.S.buchungen = d.S.buchungen.filter(b => !b.gutschein); const S = BD.pruefeSicherung(d); return [S?.kundinnen.length === n, S?.extras.length > 3, S?.material.length, S?.laden.urlaub.length]; }), [true, true, 0, 0]);
    /* Bilder: nur echte Fotos mit harmlosem Namen */
    const d = await g.tu(() => JSON.stringify({ app: 'BeautyDesk', v: 2, am: '2027-03-09', S: BD.S, bilder: { 'x"><img src=x class=boese>': 'data:image/png;base64,AAAA', fsvg: 'data:image/svg+xml;base64,PHN2Zy8+', fhtml: 'data:text/html;base64,PGI+', fgut: 'data:image/png;base64,iVBORw0KGgo=' } })); await g.geh('laden'); await g.tipp('[data-akt=sicherung]'); await g.p.locator('input[data-bei=einspielen]').setInputFiles({ name: 's.json', mimeType: 'application/json', buffer: Buffer.from(d) }); await g.tipp('[data-akt=frage-ja]'); await g.meldung(/Sicherung eingespielt/); gleich.deepEqual(await g.tu(() => [...BD.bildurl.keys()]), ['fgut']); await sauber(g, 'nach dem Einspielen'); await g.schluss();
  });
});
