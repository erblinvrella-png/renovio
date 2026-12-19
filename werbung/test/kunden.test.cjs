'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const SEITE = pathToFileURL(path.join(__dirname, '..', 'kunden-9x16.html')).href + '?render=1';
let browser, page;

before(async () => {
  browser = await chromium.launch();
  page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto(SEITE);
  await page.evaluate(() => window.bereit);
});

after(async () => { if (browser) await browser.close(); });

/* Zustand aller wichtigen Texte zum Zeitpunkt t. */
function zustand(t) {
  return page.evaluate((t) => {
    window.seek(t);
    return Array.from(document.querySelectorAll('[data-wichtig]')).map((el) => {
      let deckkraft = 1;
      for (let e = el; e; e = e.parentElement) deckkraft *= parseFloat(getComputedStyle(e).opacity);
      const r = el.getBoundingClientRect();
      return {
        text: el.innerText.replace(/\s+/g, ' ').trim(),
        rolle: el.dataset.rolle,
        deckkraft,
        box: { left: r.left, right: r.right, top: r.top, bottom: r.bottom },
        schrift: parseFloat(getComputedStyle(el).fontSize)
      };
    });
  }, t);
}

const sichtbar = (liste, rolle) => liste.filter((x) => (!rolle || x.rolle === rolle) && x.deckkraft >= 0.99).map((x) => x.text);

test('lädt Manrope und meldet 20 s', async () => {
  const r = await page.evaluate(() => {
    const c = document.createElement('canvas').getContext('2d');
    c.font = '800 80px Manrope'; const manrope = c.measureText('Die richtigen Hände').width;
    c.font = '800 80px sans-serif'; const ersatz = c.measureText('Die richtigen Hände').width;
    return {
      geladen: Array.from(document.fonts).some((f) => f.family.replace(/"/g, '') === 'Manrope' && f.status === 'loaded'),
      manrope, ersatz, dauer: window.DAUER
    };
  });
  assert.ok(r.geladen, 'Manrope ist nicht geladen');
  assert.notEqual(r.manrope, r.ersatz, 'Text wird in der Ersatzschrift gesetzt');
  assert.equal(r.dauer, 20);
});

test('zeigt die Fragen und den Abschluss wörtlich', async () => {
  for (const [t, frage] of [[0.6, 'Fliesen im Bad?'], [1.6, 'Lampe im Flur?'], [2.6, 'Wand streichen?']]) {
    const z = await zustand(t);
    assert.deepEqual(sichtbar(z, 'frage'), [frage], 'bei ' + t + ' s');
    const andere = z.filter((x) => x.rolle === 'frage' && x.text !== frage && x.deckkraft > 0.01);
    assert.deepEqual(andere.map((x) => x.text), [], 'bei ' + t + ' s noch sichtbar');
  }
  const ende = sichtbar(await zustand(19.5), 'ende');
  for (const text of ['Renovio', 'Dein Projekt. Die richtigen Hände.', 'renovio.net']) {
    assert.ok(ende.includes(text), '„' + text + '“ fehlt am Ende, sichtbar: ' + JSON.stringify(ende));
  }
});

test('zeigt die drei Kernaussagen wörtlich', async () => {
  const erwartet = [
    [6.0, 'titel', 'Stell deinen Auftrag kostenlos ein.'],
    [11.0, 'titel', 'Geprüfte Betriebe aus deiner Nähe melden sich.'],
    [11.0, 'unterzeile', 'mit Gewerbeschein-Nachweis'],
    [15.0, 'titel', 'Du entscheidest, mit wem du chattest.'],
    [15.0, 'unterzeile', 'Chat erst, wenn du eine Anfrage annimmst.']
  ];
  for (const [t, rolle, text] of erwartet) {
    assert.deepEqual(sichtbar(await zustand(t), rolle), [text], rolle + ' bei ' + t + ' s');
  }
});

test('Texte überdecken das Handy nicht', async () => {
  const fehler = [];
  for (let t = 3.5; t <= 16.7; t += 0.25) {
    const oben = await page.evaluate(() => document.querySelector('[data-handy]').getBoundingClientRect().top);
    for (const x of await zustand(t)) {
      if ((x.rolle === 'titel' || x.rolle === 'unterzeile') && x.deckkraft > 0.5 && x.box.bottom > oben - 12) {
        fehler.push(t.toFixed(2) + ' s „' + x.text + '“ endet bei ' + Math.round(x.box.bottom) + ', Handy beginnt bei ' + Math.round(oben));
      }
    }
  }
  assert.deepEqual(fehler, []);
});

/* Texte im Handy, die zum Zeitpunkt t voll sichtbar im Bildschirm stehen. */
function imHandy(t) {
  return page.evaluate((t) => {
    window.seek(t);
    const schirm = document.querySelector('[data-handy] .schirm').getBoundingClientRect();
    const texte = [];
    for (const el of document.querySelectorAll('[data-handy] *')) {
      if (!Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
      let deckkraft = 1;
      for (let e = el; e; e = e.parentElement) deckkraft *= parseFloat(getComputedStyle(e).opacity);
      const r = el.getBoundingClientRect();
      const drin = r.top >= schirm.top && r.bottom <= Math.min(schirm.bottom, 1920) && r.left >= schirm.left - 1 && r.right <= schirm.right + 1;
      if (deckkraft >= 0.99 && drin) texte.push({ text: el.innerText.replace(/\s+/g, ' ').trim(), feld: el.dataset.feld || '' });
    }
    return texte;
  }, t);
}

test('Handy zeigt den Ablauf', async () => {
  const titel = (await imHandy(5.0)).find((x) => x.feld === 'titel');
  assert.ok(titel && titel.text.length > 0 && 'Bad neu fliesen'.startsWith(titel.text), 'Titelfeld bei 5,0 s: ' + JSON.stringify(titel));
  assert.ok((await imHandy(7.2)).some((x) => x.text === 'Auftrag veröffentlicht'), 'Toast fehlt bei 7,2 s');
  assert.ok((await imHandy(11.0)).some((x) => x.text === 'Anfragen von Betrieben (3)'), 'Zähler fehlt bei 11,0 s');
  const chat = (await imHandy(15.9)).map((x) => x.text);
  for (const blase of ['Danke für die Zusage! Passt Ihnen Donnerstag um 10 Uhr?', 'Perfekt, bis Donnerstag!']) {
    assert.ok(chat.some((x) => x.startsWith(blase)), '„' + blase + '“ fehlt bei 15,9 s');
  }
});

test('jede Aussage bleibt lange genug lesbar', async () => {
  const mindest = { frage: 0.7, titel: 2.5, unterzeile: 2.0, ende: 1.6 };
  const lauf = new Map(), best = new Map();
  for (let i = 0; i < 200; i++) {
    const z = await zustand(i / 10);
    const jetzt = new Set();
    for (const x of z) {
      if (x.deckkraft < 0.99) continue;
      const k = x.rolle + '|' + x.text;
      jetzt.add(k);
      lauf.set(k, (lauf.get(k) || 0) + 1);
      best.set(k, Math.max(best.get(k) || 0, lauf.get(k)));
    }
    for (const k of lauf.keys()) if (!jetzt.has(k)) lauf.set(k, 0);
  }
  const alle = new Set((await zustand(0)).map((x) => x.rolle + '|' + x.text));
  for (const k of alle) {
    const rolle = k.split('|')[0];
    const sek = (best.get(k) || 0) / 10;
    assert.ok(sek >= mindest[rolle], k + ' nur ' + sek.toFixed(1) + ' s lesbar (mindestens ' + mindest[rolle] + ' s)');
  }
});

test('wichtige Texte liegen in der sicheren Zone', async () => {
  const fehler = [];
  for (let i = 0; i < 80; i++) {
    const t = i / 4;
    for (const x of await zustand(t)) {
      if (x.deckkraft <= 0.5) continue;
      const b = x.box;
      const ok = b.left >= 72 && b.right <= 1008 && b.top >= 250 && b.bottom <= 1440 && (b.bottom <= 700 || b.right <= 920);
      if (!ok) fehler.push(t + ' s „' + x.text + '“ ' + JSON.stringify(b));
    }
  }
  assert.deepEqual(fehler, []);
});

test('Texte überlagern sich nie', async () => {
  const fehler = [];
  for (let i = 0; i < 400; i++) {
    const t = i / 20;
    const teile = await page.evaluate((t) => {
      window.seek(t);
      const schnitt = (a, b) => ({ l: Math.max(a.left, b.left), r: Math.min(a.right, b.right), o: Math.max(a.top, b.top), u: Math.min(a.bottom, b.bottom) });
      return Array.from(document.querySelectorAll('[data-wichtig]')).map((el) => {
        let deckkraft = 1;
        for (let e = el; e; e = e.parentElement) deckkraft *= parseFloat(getComputedStyle(e).opacity);
        const masken = Array.from(el.querySelectorAll('.m'));
        const flaechen = masken.length
          ? masken.map((m) => schnitt(m.querySelector('.z').getBoundingClientRect(), m.getBoundingClientRect()))
          : [(({ left, right, top, bottom }) => ({ l: left, r: right, o: top, u: bottom }))(el.getBoundingClientRect())];
        return { text: el.innerText.replace(/\s+/g, ' ').trim(), deckkraft, flaechen: flaechen.filter((f) => f.r - f.l > 1 && f.u - f.o > 1) };
      }).filter((x) => x.deckkraft > 0.05);
    }, t);
    for (let a = 0; a < teile.length; a++) {
      for (let b = a + 1; b < teile.length; b++) {
        for (const fa of teile[a].flaechen) {
          for (const fb of teile[b].flaechen) {
            const breite = Math.min(fa.r, fb.r) - Math.max(fa.l, fb.l), hoehe = Math.min(fa.u, fb.u) - Math.max(fa.o, fb.o);
            if (breite > 2 && hoehe > 2) fehler.push(t + ' s: „' + teile[a].text + '“ über „' + teile[b].text + '“');
          }
        }
      }
    }
  }
  assert.deepEqual(fehler, []);
});

test('jedes Bild ist reproduzierbar', async () => {
  const bild = async (t) => { await page.evaluate((t) => window.seek(t), t); return page.screenshot({ type: 'png' }); };
  for (const t of [0.6, 5.0, 15.3, 19.5]) {
    const a = await bild(t);
    await bild(12);
    const b = await bild(t);
    assert.ok(a.equals(b), 'Bild bei ' + t + ' s ist beim zweiten Mal anders');
  }
});

test('keine erfundenen Zahlen oder Bewertungen', async () => {
  const text = await page.evaluate(() => document.body.textContent);
  assert.doesNotMatch(text, /★|Bewertung|Sterne|\d+\s?%|\d{2,}\s*(Kunden|Betriebe|Handwerker|Aufträge)|GmbH/);
});
