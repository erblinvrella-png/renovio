'use strict';
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const K = require('../src/klang.cjs');
const T = require('../src/tonspur.cjs');

const SR = 48000;
const SEITE = pathToFileURL(path.join(__dirname, '..', 'kunden-9x16.html')).href + '?render=1';
const SPUR = T.tonspur({ spuren: true });
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'tonspur-test-'));
after(() => fs.rmSync(TMP, { recursive: true, force: true }));

function rms(x, von, bis) {
  const a = Math.round(von * SR), b = Math.round(bis * SR);
  let s = 0;
  for (let i = a; i < b; i++) s += x[i] * x[i];
  return Math.sqrt(s / (b - a));
}
const db = (v) => 20 * Math.log10(Math.max(v, 1e-12));
const stereoRms = (spur, von, bis) => Math.hypot(rms(spur.l, von, bis), rms(spur.r, von, bis));
function tiefpass(x, hz) {
  const a = new K.Filter(), b = new K.Filter(), y = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) { a.schritt(x[i], hz, 0.707); b.schritt(a.tp, hz, 0.707); y[i] = b.tp; }
  return y;
}
/* Integrierte Lautheit laut ffmpeg ebur128, wahlweise nach einem Filter. */
function ffmpegLautheit(datei, filter) {
  const af = (filter ? filter + ',' : '') + 'ebur128';
  const aus = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', datei, '-af', af, '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
  const treffer = [...aus.matchAll(/I:\s+(-?\d+(?:\.\d+)?) LUFS/g)];
  return parseFloat(treffer[treffer.length - 1][1]);
}

test('Tonspur: 20 s, 48 kHz, Stereo, reproduzierbar', () => {
  assert.equal(SPUR.l.length, 20 * SR);
  assert.equal(SPUR.r.length, 20 * SR);
  const zweite = T.tonspur();
  assert.ok(Buffer.from(zweite.l.buffer).equals(Buffer.from(SPUR.l.buffer)), 'links klingt beim zweiten Mal anders');
  assert.ok(Buffer.from(zweite.r.buffer).equals(Buffer.from(SPUR.r.buffer)), 'rechts klingt beim zweiten Mal anders');
});

test('Lautheit −14 LUFS, wahre Spitze höchstens −1 dBTP', () => {
  const lufs = K.lautheit(SPUR.l, SPUR.r), tp = K.wahreSpitze(SPUR.l, SPUR.r);
  assert.ok(Math.abs(lufs + 14) <= 0.5, 'Lautheit ' + lufs.toFixed(2) + ' LUFS');
  assert.ok(tp <= -1.0, 'wahre Spitze ' + tp.toFixed(2) + ' dBTP');
});

test('Kein Knacken in der Schleife: leiser Anfang, ausgeblendetes Ende', () => {
  assert.ok(Math.abs(SPUR.l[0]) < 1e-3 && Math.abs(SPUR.r[0]) < 1e-3, 'erstes Sample ' + SPUR.l[0] + ' / ' + SPUR.r[0]);
  assert.ok(db(stereoRms(SPUR, 0, 0.005)) < -30, 'Anfang zu laut');
  assert.ok(db(stereoRms(SPUR, 19.98, 20)) < -50, 'Ende nicht ausgeblendet');
});

test('Klingt auf Handylautsprechern: Hochpass 200 Hz kostet höchstens 6 LU', () => {
  const datei = path.join(TMP, 'spur.wav');
  fs.writeFileSync(datei, K.wav(SPUR.l, SPUR.r));
  const voll = ffmpegLautheit(datei), handy = ffmpegLautheit(datei, 'highpass=f=200,highpass=f=200');
  assert.ok(voll - handy <= 6, 'Hochpass 200 Hz kostet ' + (voll - handy).toFixed(1) + ' LU');
});

test('Monotauglich: die Monosumme verliert höchstens 2 LU', () => {
  const m = new Float32Array(SPUR.l.length);
  for (let i = 0; i < m.length; i++) m[i] = (SPUR.l[i] + SPUR.r[i]) / 2;
  const verlust = K.lautheit(SPUR.l, SPUR.r) - K.lautheit(m, m);
  assert.ok(verlust <= 2, 'Monosumme verliert ' + verlust.toFixed(2) + ' LU');
});

test('Alle Töne liegen in A-Dur', () => {
  const DUR = new Set([9, 11, 1, 2, 4, 6, 8]);
  const toene = T.partitur().filter((e) => e.midi !== undefined).map((e) => e.midi)
    .concat(...T.EFFEKTE.filter((e) => e.midi).map((e) => e.midi));
  assert.ok(toene.length > 50, 'nur ' + toene.length + ' Töne');
  toene.forEach((m) => assert.ok(DUR.has(((m % 12) + 12) % 12), 'Ton ' + m + ' liegt nicht in A-Dur'));
});

test('Bass setzt genau beim Einsatz und beim Schlussakkord ein', () => {
  const tief = tiefpass(SPUR.musik.l, 150);
  for (const t of [T.EINSATZ, T.SCHLUSS]) {
    const sprung = db(rms(tief, t + 0.01, t + 0.21)) - db(rms(tief, t - 0.20, t - 0.01));
    assert.ok(sprung >= 10, 'bei ' + t + ' s nur ' + sprung.toFixed(1) + ' dB mehr Bass');
  }
});

test('Erster Effekt beginnt bei Sample 2400 (0,05 s)', () => {
  const e = SPUR.effekte.l;
  let i = 0;
  while (i < e.length && Math.abs(e[i]) <= 1e-4) i++;
  assert.ok(i >= 2400 && i <= 2402, 'erstes hörbares Effekt-Sample: ' + i);
});

test('Effekte hörbar, aber nicht lauter als die Musik', () => {
  for (const e of T.EFFEKTE.filter((x) => x.zeit >= T.EINSATZ)) {
    const abstand = db(stereoRms(SPUR.effekte, e.zeit, e.zeit + 0.12)) - db(stereoRms(SPUR.musik, e.zeit, e.zeit + 0.12));
    assert.ok(abstand >= -18 && abstand <= 6, e.art + ' bei ' + e.zeit.toFixed(2) + ' s: ' + abstand.toFixed(1) + ' dB gegenüber der Musik');
  }
});

test('Jeder Effekt und jeder Einsatz liegt auf seinem Bildmoment', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    await page.goto(SEITE);
    await page.evaluate(() => window.bereit);
    const bild = (id, t, text) => page.evaluate(([id, t, text]) => {
      window.seek(t);
      const el = document.getElementById(id);
      return text ? el.textContent : el.style.cssText;
    }, [id, t, text]);
    const momente = T.EFFEKTE.concat([
      { zeit: T.EINSATZ, art: 'einsatz', ziel: 't2' },
      { zeit: T.SCHLUSS, art: 'schluss', ziel: 'logo' }
    ]);
    for (const m of momente) {
      const name = m.art + ' bei ' + m.zeit.toFixed(3) + ' s (' + m.ziel + ')';
      if (m.art === 'taste') {
        const vor = await bild(m.ziel, m.zeit - 0.004, true), nach = await bild(m.ziel, m.zeit + 0.004, true);
        assert.ok(nach.length > vor.length, name + ': kein neuer Buchstabe');
      } else {
        const davor = await bild(m.ziel, m.zeit - 0.08), kurzVor = await bild(m.ziel, m.zeit - 0.03), danach = await bild(m.ziel, m.zeit + 0.05);
        assert.equal(kurzVor, davor, name + ': das Bild bewegt sich schon vorher');
        assert.notEqual(danach, kurzVor, name + ': das Bild ändert sich nicht');
      }
    }
  } finally {
    await browser.close();
  }
});
