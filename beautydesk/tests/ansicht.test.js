'use strict';
/* Misst jede Seite und jedes Blatt auf kleinem Handy, Handy und Desktop: Nichts ragt heraus, nichts ist zu klein, nichts liegt unter dem festen Knopf, keine kaputten Werte.
   Dasselbe mit sehr langen Namen, mit einem neuen, leeren Laden und mit Rändern, die das Gerät verdeckt.
   Start: node --test beautydesk/tests/ansicht.test.js */
const { describe, test, before, after } = require('node:test'), gleich = require('node:assert/strict'), { auf, zu, geraet } = require('./browser.js'), { auffuellen, ANSICHTEN, JE_ART, LEER, START, messen, abgeschnitten, verdeckt, aufLack, messbild, bildabstand, vorbereiten, langeNamen, mitzaehlen, fehlende } = require('./messen.js');

const pruefe = async (g, ansichten) => {
  const fehler = []; await g.tu(vorbereiten);
  for (const [name, adresse, aktion] of ansichten) {
    await g.tu(() => BD.blattZu(true)); if (adresse !== 'start') await g.geh(adresse); if (aktion) await g.tu(aktion); await g.p.waitForTimeout(25); gleich.equal(await g.tu(() => document.querySelector('#blatt').open), name.startsWith('b-'), `${name}: Blatt offen?`);
    [...await g.tu(messen), ...await g.tu(abgeschnitten), ...await g.tu(verdeckt)].forEach(f => fehler.push(`${name}: ${f}`));
  }
  gleich.deepEqual([...new Set(fehler)], []);
};
const ALLE = ['kosmetik', 'nails', 'lashes', 'haare'], art = n => [ALLE[n % 4]], LACK = ['kirsch', 'rose', 'flieder', 'kupfer', 'gold', 'salbei', 'eis', 'perle'], WEITERE = ['massage', 'eigen', 'fuss', 'pmu', 'makeup', 'waxing', 'braut'];

describe('Layout', { concurrency: 6 }, () => {
  before(auf); after(zu);
  for (const [i, [breite, hoehe, thema]] of [[320, 568, 'dark'], [360, 800, 'light'], [390, 844, 'dark'], [820, 1100, 'light'], [1300, 900, 'dark']].entries()) test(`Alle Seiten und Blätter passen bei ${breite} Pixel Breite`, async () => {
    const g = await geraet({ breite, hoehe, thema, arten: art(i), beispiele: true }); if (!i) await g.tu(mitzaehlen); await pruefe(g, ANSICHTEN); if (!i) gleich.deepEqual((await g.tu(fehlende)), ['Seite start'], 'jede Seite und jedes Blatt war an der Reihe'); await g.schluss();
  });

  for (const [breite, arten] of [[320, ['haare', 'lashes', 'nails', 'kosmetik']], [390, ['nails', 'haare']], [1300, ALLE]]) test(`Auch lange Namen, hohe Preise und drei Personen passen bei ${breite} Pixel Breite`, async () => { const g = await geraet({ breite, hoehe: breite < 700 ? 800 : 900, arten, beispiele: true }); await g.tu(`window.auffuellen = ${auffuellen}`); await g.tu(langeNamen); await pruefe(g, ANSICHTEN); await g.schluss(); });

  for (const [breite, arten, lang] of [[320, ['eigen', 'massage'], 1], [390, ['pmu', 'makeup', 'waxing']], [1300, ['fuss', 'braut', 'eigen'], 1]]) test(`Auch die weiteren Laden-Arten passen bei ${breite} Pixel Breite${lang ? ', mit langen Namen' : ''}`, async () => { const g = await geraet({ breite, hoehe: breite < 700 ? 700 : 900, arten, beispiele: true }); if (lang) { await g.tu(`window.auffuellen = ${auffuellen}`); await g.tu(langeNamen); } await pruefe(g, JE_ART); await g.schluss(); });

  for (const breite of [320, 1300]) test(`Auch der erste Start und ein leerer Laden passen bei ${breite} Pixel Breite`, async () => {
    const g = await geraet({ breite, hoehe: breite < 700 ? 640 : 900, arten: [], thema: 'dark' }); await g.auf('start'); await pruefe(g, START); await g.fuell('#st-name', 'Haarwerk und Wimpernliebe Oberschöneweide'); await g.tipp('form [type=submit]'); await g.auf('termine'); gleich.deepEqual(await g.tu(() => [BD.S.kundinnen.length, BD.S.termine.length, BD.S.laden.arten.length]), [0, 0, 8]); await pruefe(g, LEER); await g.schluss();
  });

  for (const [i, [was, breite, hoehe, raender]] of [['iPhone mit Dynamic Island', 393, 852, [59, 34, 0]], ['in einer App mit eigener Leiste oben', 390, 844, [103, 34, 0]], ['iPhone quer', 852, 393, [0, 21, 59]], ['großes iPhone quer', 932, 430, [0, 21, 62]]].entries()) test(`Nichts liegt unter verdeckten Rändern: ${was}`, async () => {
    const g = await geraet({ breite, hoehe, raender, arten: art(i), beispiele: true }); gleich.deepEqual(await g.tu(() => { const e = document.body.appendChild(document.createElement('i')); e.style.cssText = 'position: fixed; top: env(safe-area-inset-top); bottom: env(safe-area-inset-bottom); left: env(safe-area-inset-left)'; const r = e.getBoundingClientRect(); e.remove(); return [r.top, innerHeight - r.bottom, r.left]; }), raender, 'die Ränder wirken'); await pruefe(g, ANSICHTEN); await g.schluss();
  });

  /* Es gibt nur ein Design. Weder das Handy noch eine umgebende App darf etwas davon aufhellen. */
  test('Die App ist schwarz und sieht immer gleich aus, egal was am Gerät eingestellt ist', async () => {
    const bilder = new Map();
    for (const thema of ['light', 'dark']) for (const fest of ['', 'light', 'dark']) {
      const g = await geraet({ thema, beispiele: true }); await g.tu(vorbereiten); await g.tu(t => { if (t) document.documentElement.dataset.theme = t; }, fest);
      gleich.deepEqual(await g.tu(() => [getComputedStyle(document.body).backgroundColor, getComputedStyle(document.documentElement).backgroundColor, getComputedStyle(document.body).colorScheme, document.querySelector('meta[name=theme-color]').content]), ['rgb(0, 0, 0)', 'rgb(0, 0, 0)', 'dark', '#000000'], `Gerät ${thema}, Vorgabe ${fest || 'keine'}`);
      for (const [name, adresse, aktion] of [['termine', 'termine'], ['geld', 'geld'], ['formular', 'geld', 'BD.aktionen["geld-neu"]()']]) { await g.tu(() => BD.blattZu(true)); await g.geh(adresse); if (aktion) await g.tu(aktion); await g.tu(() => { document.activeElement.blur(); return Promise.all([...document.images].map(i => i.decode().catch(() => 0))); }); const b = (await g.p.screenshot()).toString('base64'); if (!bilder.has(name)) bilder.set(name, b); gleich.ok(bilder.get(name) === b || await g.tu(bildabstand, [bilder.get(name), b]) < 3, `${name}: Gerät ${thema}, Vorgabe ${fest || 'keine'} sieht anders aus`); }
      await g.schluss();
    }
  });

  for (const teil of [0, 1]) test(`Text ist überall gut lesbar, in jeder Farbe der App (${teil + 1} von 2)`, async () => {
    for (const [i, farbe] of LACK.entries()) { if (i % 2 !== teil) continue; const a = [...ALLE, ...WEITERE][i];
      const g = await geraet({ arten: [a], beispiele: true }), fehler = await g.tu(async ([liste, farbe]) => {
        const s = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), farben = {}, zahl = c => farben[c] ||= (s.clearRect(0, 0, 1, 1), s.fillStyle = c, s.fillRect(0, 0, 1, 1), [...s.getImageData(0, 0, 1, 1).data]), hell = c => c.slice(0, 3).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0), o = new Set(), blatt = document.querySelector('#blatt');
        document.head.appendChild(document.createElement('style')).textContent = '*, *::before, *::after, ::backdrop { animation: none !important; transition: none !important; }'; BD.S.laden.farbe = farbe; BD.zeige(); if (document.documentElement.dataset.farbe !== farbe) return [`Die Farbe ${farbe} kommt nicht an`];
        for (const [name, adresse, aktion] of liste) {
          BD.blattZu(true); BD.gehe(adresse); await new Promise(ok => setTimeout(ok, 15)); if (aktion) { (0, eval)(aktion); await new Promise(ok => setTimeout(ok, 15)); } const w = blatt.open ? blatt : document.body;
          for (const lauf = document.createTreeWalker(w, NodeFilter.SHOW_TEXT); lauf.nextNode();) { const e = lauf.currentNode.parentElement; if (!lauf.currentNode.textContent.trim() || blatt.contains(e) !== blatt.open || e.closest('svg, .nur-vorlesen, script, style, .v-oben, .vergleich, .bogen, .foto-platz:has(img), .fotos, .toastet')) continue; const r = e.getBoundingClientRect(), s = getComputedStyle(e); if (r.width < 2 || s.visibility === 'hidden' || +s.opacity < .05) continue;
            let grund = null, bild = false; for (let q = e; q; q = q.parentElement) { const b = getComputedStyle(q); if (b.backgroundImage !== 'none') bild = true; const c = zahl(b.backgroundColor); if (c[3] > 250) { grund = c; break; } if (c[3] > 5) { bild = true; } } if (!grund || bild) continue;
            const [x, y] = [hell(zahl(s.color)), hell(grund)].sort((a, b) => b - a), k = (x + .05) / (y + .05), gross = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.6 && +s.fontWeight >= 700); if (k < (gross ? 3 : 4.5) - .02) o.add(`${name}: ${k.toFixed(2)} ${e.tagName.toLowerCase()}.${e.className} „${lauf.currentNode.textContent.trim().slice(0, 20)}“`); }
        } return [...o];
      }, [ANSICHTEN, farbe]); gleich.deepEqual(fehler, [], `${a} in ${farbe}`); await g.schluss();
    }
  });

  /* Auf Lack und Fotos wechselt der Grund von Punkt zu Punkt. Deshalb wird hier das fertige Bild gemessen, auch mit einem ganz weißen eigenen Foto. */
  const AUF_LACK = ['termine', 'geld', 'laden', 'b-kasse', 'b-neu-wann', 'b-neu-fertig', 'b-karte-lashes', 'b-zeiten', 'termine-voll', 'timer', 'timer-laeuft', 'checkliste', 'b-gutschein', 'b-kasse-gutschein', 'stempel', 'farben', 'b-farbe-neu'].map(n => ANSICHTEN.find(a => a[0] === n));
  const lackPruefen = async (g, wo, ansichten) => { let n = 0; for (const [name, adresse, aktion] of ansichten) { await g.tu(() => BD.blattZu(true)); await g.geh(adresse); if (aktion) await g.tu(aktion); await g.tu(() => Promise.all([...document.images].map(i => i.decode().catch(() => 0)))); const texte = await g.tu(aufLack), r = await g.tu(messbild, [(await g.p.screenshot()).toString('base64'), texte]); n += r.n; gleich.ok(r.n, `${wo}, ${name}: es wurde wirklich gemessen`); gleich.deepEqual(r.o, [], `${wo}, ${name}`); } return n; };
  for (const teil of [0, 1]) test(`Schrift auf Lack und auf Fotos ist gut lesbar (${teil + 1} von 2)`, async () => {
    for (const [i, farbe] of LACK.entries()) { if (i % 2 !== teil) continue; const g = await geraet({ arten: [ALLE[(i >> 1) % 4]], beispiele: true }); await g.tu(vorbereiten); await g.tu(f => { BD.S.laden.farbe = f; BD.zeige(); }, farbe); gleich.ok(await lackPruefen(g, farbe, AUF_LACK) > 20, 'es wurde wirklich gemessen'); await g.schluss(); }
    const g = await geraet({ beispiele: true, breite: teil ? 1300 : 390, hoehe: teil ? 900 : 844 }), KOPF = AUF_LACK.filter(a => ['termine', 'laden'].includes(a[0])); await g.tu(vorbereiten);
    for (const a of WEITERE) { await g.tu(a => { BD.S.laden.arten = [a]; BD.zeige(); }, a); await lackPruefen(g, `Foto für ${a}`, KOPF); }
    await g.tu(async () => { const c = document.createElement('canvas'); c.width = c.height = 400; const s = c.getContext('2d'); s.fillStyle = '#fff'; s.fillRect(0, 0, 400, 400); await BD.bildAblegen('fweiss', c.toDataURL('image/png')); BD.S.laden.foto = { art: 'datei', id: 'fweiss' }; BD.zeige(); });
    gleich.match(await g.p.locator('.buehne img').getAttribute('src'), /^blob:/); gleich.ok(await lackPruefen(g, 'weißes Foto', KOPF) > 8); await g.schluss();
  });

  test('Unter jedem Extra steht der ganze Name, auch auf schmalen Handys', async () => {
    for (const breite of [320, 375, 390]) { const g = await geraet({ breite, arten: ['haare', 'nails'], beispiele: true }); await g.tu(() => { BD.S.extras = Object.keys(BD.EXTRAS); BD.zeige(); });
      const [n, knapp] = await g.tu(() => { const l = [...document.querySelectorAll('.extra > span')].map(e => { const t = document.createRange(); t.selectNodeContents(e); const r = t.getBoundingClientRect(); return { name: e.textContent, von: r.left, bis: r.right, zu: r.width > e.getBoundingClientRect().width + .05 }; }); return [l.length, l.filter((x, i) => x.zu || l[i + 1]?.von - x.bis < 3).map(x => x.name)]; }); gleich.ok(n > 8); gleich.deepEqual(knapp, [], `bei ${breite} Pixel`); await g.schluss(); }
  });

  test('Der gewählte Knopf ist in jeder Wischreihe zu sehen', async () => {
    const g = await geraet({ breite: 320, beispiele: true }), lage = wo => g.tu(x => { const b = document.querySelector(x).getBoundingClientRect(); return [b.left, b.right]; }, wo), drin = async wo => { const [l, r] = await lage(wo); gleich.ok(l >= 0 && r <= 320, `${wo} liegt bei ${l} bis ${r}`); };
    await g.geh('geld'); await drin('.monate [aria-pressed=true]'); await g.geh('termine'); await g.tipp('.termin.ist-fertig'); await g.tipp('#blatt [data-akt=termin-neu]'); await drin('#blatt .wisch [aria-pressed=true]'); await g.tu(() => BD.blattZu(true)); await g.tipp('.termin.ist-fertig'); await g.tipp('[data-akt=karte]'); await g.tu(() => { const e = document.querySelector('#blatt input[name=muster][value=marmor]'); e.checked = true; e.dispatchEvent(new Event('change', { bubbles: true })); }); await drin('#blatt label:has(input[name=muster]:checked)'); await g.schluss();
  });
});
