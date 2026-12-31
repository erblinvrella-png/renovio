'use strict';
/* Setzt in jedes freie Textfeld einen präparierten Text und öffnet damit alle Seiten und Blätter. Nichts davon darf zu echtem Code oder zu echten Elementen werden. */
const { describe, test, before, after } = require('node:test'), gleich = require('node:assert/strict'), { auf, zu, geraet } = require('./browser.js');
before(auf); after(zu);

/* Alle Felder, in denen freier Text stehen darf. Dieselbe Liste prüft auch das Einspielen einer Sicherung (js/studio.js). */
const FREI = /^(name|slogan|text|strasse|ort|tel|mail|insta|notiz|gruss|fuer|titel|antwort|grund|lieferant|einheit|rolle|stornoText|termin|wieder|geburtstag|bewertung|t|hinweis|schnitt|kleber|heim|produkt|inhaberin|vor|nach|allergien|styles|antworten|code|art|kat|hauttyp|zustand|farbe|von)$/;
const vergiften = async (g, frei) => g.tu(muster => {
  const frei = new RegExp(muster), gift = '"\'><img src=x onerror="window.__boese=(window.__boese||0)+1" class=boese></textarea></option><b class=boese>{vorname}', fest = /^(\d\d:\d\d|\d{4}-\d\d-\d\d|support|studio)$/, bleibt = new Set(['studio.farbe', 'galerie.bild.art', 'galerie.vorher.art', 'formulare.vorlagen.fragen.art', 'formulare.vorlagen.fragen.zweck']);
  let n = 0; const geh = (x, pfad, schl) => { if (typeof x === 'string') { if (!frei.test(schl) || fest.test(x) || bleibt.has(pfad)) return x; n++; return x.slice(0, 6) + gift; } if (Array.isArray(x)) return x.map(y => geh(y, pfad, schl)); if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, y]) => [k, geh(y, pfad ? pfad + '.' + k : k, k)])); return x; };
  BD.ersetzen({ ...geh(BD.S, '', ''), geaendert: true }); return n;
}, frei.source);
const sauber = async (g, wo) => { const r = await g.tu(() => ({ e: document.querySelectorAll('.boese, img[src="x"]').length, x: window.__boese || 0 })); gleich.deepEqual(r, { e: 0, x: 0 }, wo); };

describe('Sicherheit', { concurrency: 3 }, () => {
  test('alle Seiten', async () => {
    const g = await geraet({ breite: 1300, hoehe: 900 }); gleich.ok(await vergiften(g, FREI) > 1500, 'es wurden viele Felder präpariert'); const S = await g.S(), k = S.kundinnen[0].id;
    for (const h of ['heute', 'kalender-tag-20270309', 'kalender-woche-20270309', 'kalender-monat-20270309', 'kundinnen', 'galerie', 'finanzen', 'preise', 'assistent', 'nachrichten', 'warteliste', 'gutscheine', 'bewertungen', 'formulare', 'studio', 'buchen', 'team', 'urlaub', 'lager', 'lexikon', 'abo', 'einstellungen', 'admin', 'mehr', ...S.formulare.vorlagen.map(v => `ausfuellen-${v.id}-${k}`)]) { await g.geh(h); await sauber(g, h); }
    for (const x of S.kundinnen.slice(0, 12)) for (const t of ['karte', 'mapping', 'verlauf', 'bilder', 'formulare']) { await g.geh('kundin-' + x.id); await g.tu(w => BD.aktionen['k-tab']({ wert: w }), t); await sauber(g, `Kundin ${x.id} ${t}`); }
    for (const b of ['lashes', 'nails', 'haare', 'brows', 'kosmetik']) { await g.geh(`mapping-${k}-${b}`); await sauber(g, 'mapping ' + b); }
    await g.geh('assistent'); for (const f of [...await g.tu(() => BD.logik.FRAGEN), 'Wann kommt Aylin?', '<img src=x onerror=alert(1) class=boese>']) { await g.fuell('#as-q', f); await g.p.locator('#as-q').press('Enter'); await sauber(g, f); }
    await g.geh('kundinnen'); await g.fuell('#k-q', '<b class=boese>'); await sauber(g, 'Suche in der Kartei'); await g.schluss();
  });

  test('alle Blätter', async () => {
    const g = await geraet({ breite: 1300, hoehe: 900 }); await vergiften(g, FREI); const auf = async (name, arg, wo = name) => { const ok = await g.tu(([n, a]) => { BD.blattZu(true); BD.blatt(n, a); return document.querySelector('#blatt').open; }, [name, arg]); await sauber(g, wo); return ok; }, akt = async (name, d) => { await g.tu(([n, a]) => { BD.blattZu(true); BD.aktionen[n](a); }, [name, d]); await sauber(g, name); };
    const S = await g.S(), t = s => S.termine.filter(x => x.status === s).at(-1), offen = []; const pruef = async (...a) => { if (!await auf(...a)) offen.push(a[0]); };
    for (const s of ['ausstehend', 'bestaetigt', 'fertig', 'abgesagt', 'noshow']) await pruef('termin', { id: t(s).id }, 'Termin ' + s); await pruef('absagen', { id: t('bestaetigt').id }); await pruef('platzfrei', { id: t('abgesagt').id }); await pruef('verschieben', { id: t('bestaetigt').id }); await pruef('kasse', { id: S.termine.find(x => x.status === 'bestaetigt' && x.datum <= '2027-03-09').id }); await pruef('danach', { id: t('fertig').id, text: '<b class=boese>' }); await pruef('voll', {});
    for (const f of S.formulare.ausgefuellt.slice(0, 5)) await pruef('formular-fertig', { id: f.id }); for (const v of S.formulare.vorlagen) await pruef('formular', { id: v.id }); for (const b of S.galerie) await pruef('bild', { id: b.id }); for (const x of S.gutscheine) await pruef('gutschein', { id: x.id }); for (const p of S.admin.pakete) { await pruef('paket', { id: p.id }); await pruef('ad-paket', { id: p.id }); } for (const x of S.admin.studios) await pruef('ad-studio', { id: x.id }); for (const x of S.admin.tickets) await pruef('ad-ticket', { id: x.id });
    await pruef('ad-erledigte', {}); await pruef('ansicht', {}); await pruef('neu', {}); await pruef('bestellliste', {}); for (const x of S.lager.slice(0, 4)) await pruef('produkt', { id: x.id }); for (const x of S.urlaube) await pruef('urlaub', { id: x.id }); for (const x of S.bewertungen) await pruef('bewertung', { id: x.id }); for (const x of S.warteliste) await pruef('warte', { id: x.id }); await pruef('texte', {}); await pruef('ausgabe', { id: S.ausgaben[0].id }); await pruef('frage', { titel: '<b class=boese>', text: '<b class=boese>', ja: '<b class=boese>' });
    await akt('termin-neu', { kid: S.kundinnen[0].id }); await akt('termin-neu', {}); await g.fuell('#tf-q', '<img src=x class=boese>'); await sauber(g, 'Kundin suchen'); await akt('termin-bearbeiten', { id: t('bestaetigt').id }); await akt('kundin-bearbeiten', { id: S.kundinnen[0].id }); await akt('dienst', { id: S.dienste[0].id }); await akt('preise-anpassen', {}); await akt('person', { id: S.team[1].id }); await akt('gutschein-neu', {}); await akt('bild-neu', {}); await akt('bild-bearbeiten', { id: S.galerie[0].id }); await akt('vorlage', { id: S.formulare.vorlagen[0].id }); await akt('eigenes', {}); for (const n of ['studio-text', 'studio-kontakt', 'studio-regeln']) await akt(n, {}); await akt('suche', {}); await g.fuell('#s-q', 'boese'); await sauber(g, 'Suche'); await g.fuell('#s-q', '<b class=boese>'); await sauber(g, 'Suche nach Code');
    for (let i = 0; i < await g.tu(() => BD.logik.nachrichten(BD.S).length); i++) { await g.tu(() => { BD.blattZu(true); }); await g.geh('nachrichten'); await g.tu(n => document.querySelectorAll('.mit-haken [data-akt=nachricht]')[n]?.click(), i); await sauber(g, 'Nachricht ' + i); }
    gleich.deepEqual(offen, [], 'diese Blätter gingen nicht auf'); await g.tu(() => BD.blattZu(true)); await g.schluss();
  });

  test('Buchungsseite mit präpariertem Studio', async () => {
    const g = await geraet({ hash: 'buchen' }); await vergiften(g, FREI); await g.geh('buchen'); await sauber(g, 'Start'); await g.tipp('[data-akt=bw-dienst]'); await sauber(g, 'Extras und Zeit'); await g.tipp('[data-akt=bw-zeit]'); await sauber(g, 'Daten'); await g.fuell('#f-vor', '<img src=x class=boese>'); await g.fuell('#f-nach', '<b class=boese>'); await g.fuell('#f-tel', '0170 1234567'); await g.fuell('#f-notiz', '<img src=x class=boese>'); await g.tipp('.schalter:has([name=ok])'); await g.tipp('.bp-schritt [type=submit]'); await g.da(/Danke, </); await sauber(g, 'Fertig'); await g.schluss();
  });
});
