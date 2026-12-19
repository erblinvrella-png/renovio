'use strict';
/* Tonspur des Kunden-Werbevideos: eigene Musik und Effekte, komplett im Code erzeugt und frei nutzbar.
   Alle Zeiten stammen aus src/kunden.js. Der Test „Jeder Effekt … liegt auf seinem Bildmoment“
   prüft jede Zeit gegen das Bild: Wer dort eine Zeit ändert, muss sie hier mitziehen.
   Zum Anhören: node werbung/src/tonspur.cjs ton.wav */
const fs = require('node:fs');
const K = require('./klang.cjs');

const SR = K.SR;
const DAUER = 20;
const N = DAUER * SR;
const EINSATZ = 3.35; /* „Stell deinen Auftrag kostenlos ein.“ erscheint: der Beat setzt ein */
const SCHLUSS = 17.2; /* das Logo erscheint: Schlussakkord */
const TAKT = (SCHLUSS - EINSATZ) / 6; /* sechs Takte, ≈ 104 BPM */
const SCHLAG = TAKT / 4;
const ZIEL_LUFS = -14, DECKE_DBTP = -1.2;

/* Ein Tastenklick je neuem Buchstaben (wie Zeit.tippen), höchstens alle 50 ms. */
function tasten(text, start, dauer, ziel) {
  const laenge = Array.from(text).length, liste = [];
  for (let k = 1; k <= laenge; k++) {
    const zeit = start + dauer * k / laenge;
    if (!liste.length || zeit - liste[liste.length - 1].zeit >= 0.05) liste.push({ zeit, art: 'taste', ziel });
  }
  return liste;
}

/* Effekte: Zeit, Art, das Bildelement, das sich ab dieser Zeit ändert, und Tonhöhen passend zum Akkord. */
const EFFEKTE = [
  { zeit: 0.05, art: 'frage', ziel: 'f1', midi: [76] },
  { zeit: 1.10, art: 'frage', ziel: 'f2', midi: [78] },
  { zeit: 2.15, art: 'frage', ziel: 'f3', midi: [81] },
  { zeit: 3.50, art: 'wisch', wie: 'auf', ziel: 'handy' },
  { zeit: 4.00, art: 'wisch', wie: 'marker', ziel: 'mark' },
  ...tasten('Bad neu fliesen', 4.45, 0.8, 'wTitel'),
  { zeit: 5.35, art: 'auswahl', ziel: 'gewerkWert' },
  ...tasten('Köln', 5.6, 0.3, 'wOrt'),
  ...tasten('Boden und Wände im Bad neu fliesen.', 6.0, 0.65, 'wText'),
  { zeit: 6.75, art: 'klick', ziel: 'senden' },
  { zeit: 6.95, art: 'erfolg', ziel: 'toast1', midi: [83, 88] },
  { zeit: 6.95, art: 'wisch', wie: 'ab', ziel: 'blatt' },
  { zeit: 8.10, art: 'wisch', wie: 'walze', ziel: 't3' },
  { zeit: 9.00, art: 'ping', ziel: 'k1', midi: [85] },
  { zeit: 9.90, art: 'ping', ziel: 'k2', midi: [88] },
  { zeit: 10.80, art: 'ping', ziel: 'k3', midi: [93] },
  { zeit: 13.10, art: 'wisch', wie: 'walze', ziel: 't4' },
  { zeit: 13.45, art: 'klick', ziel: 'k1annehmen' },
  { zeit: 13.75, art: 'erfolg', ziel: 'toast2', midi: [86, 90, 93] },
  { zeit: 14.45, art: 'klick', ziel: 'k1chatknopf' },
  { zeit: 14.65, art: 'wisch', wie: 'seite', ziel: 'vChat' },
  { zeit: 15.05, art: 'pop', ziel: 'b1', midi: [76] },
  { zeit: 15.70, art: 'pop', ziel: 'b2', midi: [83] },
  { zeit: 16.20, art: 'pop', ziel: 'b3', midi: [88], leise: true },
  { zeit: 16.70, art: 'wisch', wie: 'abgang', ziel: 't4' },
  { zeit: 17.50, art: 'glocke', ziel: 'slogan', midi: [88] },
  { zeit: 17.85, art: 'pop', ziel: 'cta', midi: [81, 93] }
];

/* ---------- Musik als Daten ---------- */

const INTRO = [
  { zeit: 0, dauer: 2.15, toene: [62, 66, 69, 76], hellVon: 450, hellBis: 1000 }, /* D(add9) */
  { zeit: 2.15, dauer: EINSATZ - 2.15, toene: [64, 69, 71], hellVon: 1000, hellBis: 1700 } /* Esus4 */
];
const TAKTE = [
  { toene: [57, 61, 64, 71], bass: 45 }, /* A(add9) */
  { toene: [56, 59, 64, 68], bass: 44 }, /* E/G♯ */
  { toene: [54, 57, 61, 64], bass: 42 }, /* F♯m7 */
  { toene: [54, 57, 62, 64], bass: 38 }, /* D(add9) */
  { toene: [54, 57, 59, 62], bass: 47 }, /* Hm7 */
  { toene: [52, 57, 59, 64], bass: 40, danach: [52, 56, 59, 64] } /* Esus4 → E */
];
const ENDAKKORD = [57, 61, 64, 69, 71]; /* A(add9) */
const STRUM = [69, 73, 76, 81, 85, 88];
const MUSTER8 = [0, 1, 2, 3, 2, 1, 2, 3];
const MUSTER16 = [0, 1, 2, 3, 2, 1, 2, 3, 0, 2, 1, 3, 2, 3, 1, 2];

function partitur() {
  const ev = [];
  INTRO.forEach((a) => a.toene.forEach((midi) => ev.push({
    zeit: a.zeit, dauer: a.dauer, instr: 'flaeche', midi, staerke: 0.8, hellVon: a.hellVon, hellBis: a.hellBis, anschlag: a.zeit ? 0.15 : 0.5
  })));
  ev.push({ zeit: 2.0, dauer: EINSATZ - 2.0, instr: 'riser', staerke: 1 });

  for (let takt = 0; takt < 6; takt++) {
    const a = TAKTE[takt], t0 = EINSATZ + takt * TAKT, hell = 1500 + 180 * takt;
    const flaeche = (toene, zeit, dauer) => toene.forEach((midi) => ev.push({
      zeit, dauer, instr: 'flaeche', midi, staerke: takt < 2 ? 0.85 : 1, hellVon: hell, hellBis: hell + 180, anschlag: 0.06
    }));
    if (a.danach) { flaeche(a.toene, t0, 2 * SCHLAG); flaeche(a.danach, t0 + 2 * SCHLAG, 2 * SCHLAG); }
    else flaeche(a.toene, t0, TAKT);

    for (let s = 0; s < 4; s++) {
      const schlag = takt * 4 + s, ts = t0 + s * SCHLAG;
      if (schlag === 23) continue; /* letzter Schlag vor dem Logo: nur Rückwärts-Becken und Wischgeräusch */
      ev.push({ zeit: ts, instr: 'kick', staerke: 1 });
      if (s % 2 === 1) ev.push({ zeit: ts, instr: 'klatsch', staerke: 1 });
      ev.push({ zeit: ts + SCHLAG / 2, instr: 'hat', staerke: s % 2 ? 1 : 0.8 });
      ev.push({ zeit: ts + SCHLAG / 2, dauer: 0.45 * SCHLAG, instr: 'bass', midi: a.bass, staerke: 1 });
      if (takt >= 2) [0.9, 0.45, 0.7, 0.45].forEach((st, k) => ev.push({ zeit: ts + k * SCHLAG / 4, instr: 'shaker', staerke: st }));

      const toene = (a.danach && s >= 2 ? a.danach : a.toene).map((m) => m + 12);
      const proSchlag = takt < 2 ? 2 : 4, muster = takt < 2 ? MUSTER8 : MUSTER16;
      for (let k = 0; k < proSchlag; k++) {
        const nr = s * proSchlag + k;
        ev.push({
          zeit: ts + k * SCHLAG / proSchlag, dauer: 0.3, instr: 'zupf', midi: toene[muster[nr % muster.length]],
          staerke: proSchlag === 2 ? [1, 0.75][k] : [1, 0.5, 0.75, 0.5][k], hell: 0.35 + 0.12 * takt, abkling: 0.15
        });
      }
    }
  }
  ev.push({ zeit: SCHLUSS - SCHLAG, dauer: SCHLAG, instr: 'beckenRueck', staerke: 1 });

  ev.push({ zeit: SCHLUSS, instr: 'boom', staerke: 1 }, { zeit: SCHLUSS, instr: 'becken', staerke: 1 });
  ENDAKKORD.forEach((midi) => ev.push({
    zeit: SCHLUSS, dauer: DAUER - SCHLUSS - 0.9, instr: 'flaeche', midi, staerke: 1.1, hellVon: 2600, hellBis: 900, anschlag: 0.02
  }));
  ev.push({ zeit: SCHLUSS, dauer: 2.4, instr: 'bass', midi: 33, staerke: 0.9, abkling: 1.1 });
  ev.push({ zeit: SCHLUSS, dauer: 2.4, instr: 'bass', midi: 45, staerke: 0.6, abkling: 0.9 });
  STRUM.forEach((midi, i) => ev.push({ zeit: SCHLUSS + i * 0.035, dauer: 1.6, instr: 'zupf', midi, staerke: 0.75, hell: 0.9, abkling: 0.6 }));
  return ev;
}

/* ---------- Klänge (je ein Mono- oder Stereo-Puffer, Beginn bei Sample 0) ---------- */

const ende = (i, n, sek) => Math.min(1, (n - i) / (sek * SR));
const rauschen = (z) => 2 * z() - 1;
const panL = (p) => Math.cos((p + 1) * Math.PI / 4) * Math.SQRT2;
const panR = (p) => Math.sin((p + 1) * Math.PI / 4) * Math.SQRT2;

function kick() {
  const n = Math.round(0.5 * SR), x = new Float32Array(n), z = K.zufall(11), klick = new K.Filter();
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const koerper = Math.sin(2 * Math.PI * ph) * Math.exp(-t / 0.2) * Math.min(1, t / 0.0008);
    ph += (48 + 120 * Math.exp(-t / 0.035)) / SR;
    klick.schritt(rauschen(z) * Math.exp(-t / 0.004), 1800, 0.7);
    x[i] = (Math.tanh(1.8 * koerper) / Math.tanh(1.8) + 0.18 * klick.hp) * ende(i, n, 0.04);
  }
  return x;
}

function klatsch(saat) {
  const n = Math.round(0.32 * SR), x = new Float32Array(n), z = K.zufall(saat), bp = new K.Filter(), hp = new K.Filter();
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    let env = t >= 0.022 ? 0.6 * Math.exp(-(t - 0.022) / 0.08) : 0;
    for (const s of [0, 0.011, 0.022]) if (t >= s) env = Math.max(env, Math.exp(-(t - s) / 0.004));
    bp.schritt(rauschen(z) * env, 1300, 0.8);
    hp.schritt(bp.bp, 500, 0.7);
    x[i] = hp.hp * ende(i, n, 0.03);
  }
  return x;
}

function hat(saat) {
  const n = Math.round(0.15 * SR), x = new Float32Array(n), z = K.zufall(saat), f = new K.Filter(), g = new K.Filter();
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    f.schritt(rauschen(z), 7500, 0.7);
    g.schritt(f.hp, 11000, 1.5);
    x[i] = (0.7 * f.hp + 0.5 * g.bp) * Math.exp(-t / 0.03) * Math.min(1, t / 0.0005) * ende(i, n, 0.01);
  }
  return x;
}

function shaker(saat) {
  const n = Math.round(0.11 * SR), x = new Float32Array(n), z = K.zufall(saat), f = new K.Filter();
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    f.schritt(rauschen(z), 6200, 1.1);
    x[i] = f.bp * Math.min(1, t / 0.006) * Math.exp(-t / 0.028) * ende(i, n, 0.01);
  }
  return x;
}

/* Bass: Sinus plus gefilterte Säge, gesättigt: Die Obertöne machen ihn auch auf Handylautsprechern hörbar. */
function bass(midi, dauer, abkling) {
  const dt = K.midiHz(midi) / SR, n = Math.round((dauer + 0.04) * SR), x = new Float32Array(n), f = new K.Filter();
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    f.schritt(K.saege(ph, dt), 600 + 1200 * Math.exp(-t / 0.06), 0.8);
    const roh = 0.45 * Math.sin(2 * Math.PI * ph) + 0.65 * f.tp;
    ph += dt; if (ph >= 1) ph -= 1;
    const env = Math.min(1, t / 0.004) * (t < dauer ? 1 : Math.max(0, 1 - (t - dauer) / 0.04)) * (abkling ? Math.exp(-t / abkling) : 1);
    x[i] = Math.tanh(1.7 * roh) / Math.tanh(1.7) * env;
  }
  return x;
}

/* Fläche: drei leicht verstimmte Sägezähne je Ton (links, Mitte, rechts), Tiefpass gleitet von hellVon nach hellBis. */
function flaeche(e, saat) {
  const freigabe = 0.6, n = Math.round((e.dauer + freigabe) * SR), z = K.zufall(saat), stimmen = [];
  for (const [cent, pan] of [[-9, -0.75], [0, 0], [9, 0.75]]) {
    const dt = K.midiHz(e.midi) * Math.pow(2, cent / 1200) / SR, x = new Float32Array(n), f = new K.Filter();
    let ph = z(), hz = e.hellVon;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      if ((i & 31) === 0) hz = e.hellVon * Math.pow(e.hellBis / e.hellVon, Math.min(1, t / (e.dauer + freigabe)));
      f.schritt(K.saege(ph, dt), hz, 0.6);
      ph += dt; if (ph >= 1) ph -= 1;
      const env = Math.min(1, t / e.anschlag) * (t < e.dauer ? 1 : Math.max(0, 1 - (t - e.dauer) / freigabe));
      x[i] = f.tp * env;
    }
    stimmen.push({ x, pan });
  }
  return stimmen;
}

/* Zupfen: zwei verstimmte Sägezähne, Tiefpass schließt schnell. */
function zupf(midi, dauer, hell, abkling) {
  const hz = K.midiHz(midi), n = Math.round((dauer + 0.05) * SR), x = new Float32Array(n), f = new K.Filter();
  const dt1 = hz * Math.pow(2, -6 / 1200) / SR, dt2 = hz * Math.pow(2, 6 / 1200) / SR;
  let p1 = 0, p2 = 0.37;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    f.schritt(0.5 * (K.saege(p1, dt1) + K.saege(p2, dt2)), 300 + (1200 + 3600 * hell) * Math.exp(-t / 0.07), 0.9);
    p1 += dt1; if (p1 >= 1) p1 -= 1;
    p2 += dt2; if (p2 >= 1) p2 -= 1;
    x[i] = f.tp * Math.min(1, t / 0.0015) * Math.exp(-t / abkling) * ende(i, n, 0.05);
  }
  return x;
}

/* FM-Ton für Fragen, Pings, Erfolgstöne und Glocken. */
function fm(midi, { verh = 3.5, index = 2, indexAbfall = 0.05, abkling = 0.5, laenge = 1.2, anschlag = 0.002 } = {}) {
  const w = 2 * Math.PI * K.midiHz(midi) / SR, n = Math.round(laenge * SR), x = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    x[i] = Math.sin(w * i + index * Math.exp(-t / indexAbfall) * Math.sin(w * verh * i)) *
      Math.min(1, t / anschlag) * Math.exp(-t / abkling) * ende(i, n, 0.05);
  }
  return x;
}
const MARIMBA = { verh: 4, index: 2.2, indexAbfall: 0.025, abkling: 0.35, laenge: 1.0 };
const PING = { verh: 2, index: 1.1, indexAbfall: 0.12, abkling: 0.4, laenge: 1.2 };
const GLAS = { verh: 3.5, index: 0.6, indexAbfall: 0.05, abkling: 0.12, laenge: 0.5 };
const KALIMBA = { verh: 2, index: 1.4, indexAbfall: 0.06, abkling: 0.45, laenge: 1.2 };
const GLOCKE = { verh: 3.5, index: 1.6, indexAbfall: 0.08, abkling: 0.8, laenge: 2.0 };

/* Wischgeräusch: Rauschen durch einen wandernden Bandpass; gipfel = Anteil der Dauer bis zur lautesten Stelle. */
const WISCH = {
  frage: { dauer: 0.40, von: 700, bis: 3500, gipfel: 0.35, q: 1.3, pegel: 0.55 },
  auf: { dauer: 0.50, von: 250, bis: 2400, gipfel: 0.22, q: 1.2, pegel: 1.3 },
  marker: { dauer: 0.40, von: 2600, bis: 6000, gipfel: 0.35, q: 2.5, pegel: 1.5 },
  ab: { dauer: 0.45, von: 2400, bis: 380, gipfel: 0.72, q: 1.2, pegel: 0.8 },
  walze: { dauer: 0.45, von: 500, bis: 2800, gipfel: 0.35, q: 1.3, pegel: 2.5 },
  seite: { dauer: 0.42, von: 650, bis: 3200, gipfel: 0.5, q: 1.3, pegel: 0.8, panVon: 0.7, panBis: 0 },
  abgang: { dauer: 0.50, von: 2600, bis: 300, gipfel: 0.5, q: 1.1, pegel: 1 }
};
function wisch(wie, saat) {
  const a = WISCH[wie], n = Math.round(a.dauer * SR), l = new Float32Array(n), r = new Float32Array(n);
  const z = K.zufall(saat), f = new K.Filter(), panVon = a.panVon || 0, panBis = a.panBis || 0;
  for (let i = 0; i < n; i++) {
    const p = i / n;
    const env = p < a.gipfel ? Math.pow(Math.sin(0.5 * Math.PI * p / a.gipfel), 2)
      : Math.pow(Math.cos(0.5 * Math.PI * (p - a.gipfel) / (1 - a.gipfel)), 2);
    f.schritt(rauschen(z), a.von * Math.pow(a.bis / a.von, p), a.q);
    const v = f.bp * env * a.pegel, pan = panVon + (panBis - panVon) * p;
    l[i] = v * panL(pan); r[i] = v * panR(pan);
  }
  let summe = 0;
  for (let i = 0; i < n; i++) summe += l[i] * l[i] + r[i] * r[i];
  const g = 0.06 * a.pegel / Math.sqrt(summe / (2 * n));
  for (let i = 0; i < n; i++) { l[i] *= g; r[i] *= g; }
  return { l, r };
}

/* Kurzer Klick: Ton plus Rauschstoß. Taste, Auswahl und Knopf unterscheiden sich in Tonhöhe und Länge. */
const TASTE = { hz: 1900, rauschHz: 3800, laenge: 0.03, tonAbfall: 0.005, rauschAbfall: 0.003, tief: 0 };
const AUSWAHL = { hz: 1500, rauschHz: 3200, laenge: 0.04, tonAbfall: 0.008, rauschAbfall: 0.003, tief: 0 };
const KNOPF = { hz: 1250, rauschHz: 2400, laenge: 0.05, tonAbfall: 0.007, rauschAbfall: 0.003, tief: 0.8 };
function klick(saat, a) {
  const z = K.zufall(saat), n = Math.round(a.laenge * SR), x = new Float32Array(n), f = new K.Filter();
  const ton = a.hz * (0.93 + 0.14 * z()), staerke = 0.8 + 0.2 * z();
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    f.schritt(rauschen(z) * Math.exp(-t / a.rauschAbfall), a.rauschHz, 1.2);
    let v = 0.6 * Math.sin(2 * Math.PI * ton * t) * Math.exp(-t / a.tonAbfall) + 0.9 * f.bp;
    if (a.tief) v += a.tief * Math.sin(Math.PI * ton * t) * Math.exp(-t / (a.tonAbfall * 2.5));
    x[i] = staerke * v * Math.min(1, t / 0.0003) * ende(i, n, 0.004);
  }
  return x;
}

/* Pop: Sinus, der in 30 ms auf seine Tonhöhe springt. */
function pop(midi) {
  const ziel = K.midiHz(midi), n = Math.round(0.16 * SR), x = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    x[i] = Math.sin(2 * Math.PI * ph) * Math.min(1, t / 0.002) * Math.exp(-t / 0.05) * ende(i, n, 0.01);
    ph += ziel * (0.55 + 0.45 * (1 - Math.exp(-t / 0.012))) / SR;
  }
  return x;
}

/* Riser vor dem Einsatz: Rauschen, Bandpass steigt, wird lauter, endet hart am Einsatz. */
function riser(dauer, saat) {
  const n = Math.round(dauer * SR), l = new Float32Array(n), r = new Float32Array(n);
  const zl = K.zufall(saat), zr = K.zufall(saat + 1), fl = new K.Filter(), fr = new K.Filter();
  for (let i = 0; i < n; i++) {
    const p = i / n, hz = 300 * Math.pow(7000 / 300, p), env = Math.pow(p, 2.2) * ende(i, n, 0.004);
    fl.schritt(rauschen(zl), hz, 0.9); fr.schritt(rauschen(zr), hz, 0.9);
    l[i] = fl.bp * env; r[i] = fr.bp * env;
  }
  return { l, r };
}

/* Becken: helles Rauschen, vorwärts (ausklingend) oder rückwärts (anschwellend bis zum Schluss). */
function becken(dauer, saat, rueckwaerts) {
  const n = Math.round(dauer * SR), l = new Float32Array(n), r = new Float32Array(n);
  const zl = K.zufall(saat), zr = K.zufall(saat + 1), fl = new K.Filter(), fr = new K.Filter();
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    fl.schritt(rauschen(zl), 6500, 0.7); fr.schritt(rauschen(zr), 6500, 0.7);
    const env = rueckwaerts ? Math.pow(i / n, 3) * ende(i, n, 0.003)
      : Math.min(1, t / 0.004) * Math.exp(-t / 0.9) * ende(i, n, 0.2);
    l[i] = fl.hp * env; r[i] = fr.hp * env;
  }
  return { l, r };
}

/* Boom zum Logo: Sinus gleitet von A2 auf A1, dazu ein tiefer Schlag. */
function boom() {
  const n = Math.round(2.6 * SR), x = new Float32Array(n), z = K.zufall(21), f = new K.Filter();
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    f.schritt(rauschen(z) * Math.exp(-t / 0.03), 220, 0.7);
    const ton = Math.tanh(1.6 * Math.sin(2 * Math.PI * ph)) / Math.tanh(1.6) * Math.exp(-t / 0.7) * Math.min(1, t / 0.001);
    ph += (55 + 55 * Math.exp(-t / 0.06)) / SR;
    x[i] = (ton + 0.6 * f.tp) * ende(i, n, 0.3);
  }
  return x;
}

/* ---------- Mischen ---------- */

function neueSpur() { return { l: new Float32Array(N), r: new Float32Array(N) }; }

/* Mono-Klang ab zeit einmischen: Pegel, Panorama (−1 links … 1 rechts), Anteil in den Hall. */
function mische(ziel, x, zeit, pegel, pan = 0, hallBus = null, hallAnteil = 0) {
  const a = Math.round(zeit * SR), gl = pegel * panL(pan), gr = pegel * panR(pan), bis = Math.min(x.length, N - a);
  for (let i = Math.max(0, -a); i < bis; i++) { ziel.l[a + i] += x[i] * gl; ziel.r[a + i] += x[i] * gr; }
  if (hallBus && hallAnteil) mische(hallBus, x, zeit, pegel * hallAnteil, pan);
}
function mischeStereo(ziel, s, zeit, pegel, hallBus = null, hallAnteil = 0) {
  const a = Math.round(zeit * SR), bis = Math.min(s.l.length, N - a);
  for (let i = Math.max(0, -a); i < bis; i++) { ziel.l[a + i] += s.l[i] * pegel; ziel.r[a + i] += s.r[i] * pegel; }
  if (hallBus && hallAnteil) mischeStereo(hallBus, s, zeit, pegel * hallAnteil);
}
function addiere(ziel, quelle, pegel = 1) {
  for (let i = 0; i < N; i++) { ziel.l[i] += quelle.l[i] * pegel; ziel.r[i] += quelle.r[i] * pegel; }
}
function skaliere(s, g) { for (let i = 0; i < N; i++) { s.l[i] *= g; s.r[i] *= g; } }

/* Fläche und Zupfen machen der Kick Platz: kurz leiser, nach 5 ms Absenkung wieder hoch (Pumpen). */
function ducken(s, kicks, tiefe, tau) {
  const g = new Float32Array(N).fill(1);
  for (const k of kicks) {
    const a = Math.round(k * SR), b = Math.min(N, a + Math.round(0.5 * SR));
    for (let n = a; n < b; n++) {
      const dt = (n - a) / SR, v = 1 - tiefe * Math.min(1, dt / 0.005) * Math.exp(-dt / tau);
      if (v < g[n]) g[n] = v;
    }
  }
  for (let n = 0; n < N; n++) { s.l[n] *= g[n]; s.r[n] *= g[n]; }
}

/* Tiefen unter 30 Hz weg, weich einblenden, am Ende 0,6 s ausblenden (Schleife ohne Knacken). */
function abschliessen(s) {
  for (const x of [s.l, s.r]) {
    const f = new K.Filter();
    for (let i = 0; i < N; i++) {
      f.schritt(x[i], 30, 0.707);
      const t = i / SR, aus = t < 19.4 ? 1 : Math.pow(Math.cos(0.5 * Math.PI * Math.min(1, (t - 19.4) / 0.6)), 2);
      x[i] = f.hp * Math.min(1, t / 0.003) * aus;
    }
  }
}

function tonspur({ spuren = false } = {}) {
  const musik = neueSpur(), geduckt = neueSpur(), effekte = neueSpur(), hallM = neueSpur(), hallE = neueSpur();
  const KICK = kick(), KLATSCH = [klatsch(31), klatsch(32)], HATS = [hat(41), hat(42), hat(43)];
  const SHAKER = [shaker(51), shaker(52), shaker(53), shaker(54)];

  const noten = partitur();
  noten.forEach((e, nr) => {
    switch (e.instr) {
      case 'kick': mische(musik, KICK, e.zeit, 0.7 * e.staerke); break;
      case 'klatsch': mische(musik, KLATSCH[nr % 2], e.zeit, 0.5 * e.staerke, 0, hallM, 0.35); break;
      case 'hat': mische(musik, HATS[nr % 3], e.zeit, 0.16 * e.staerke, 0.25); break;
      case 'shaker': mische(musik, SHAKER[nr % 4], e.zeit, 0.13 * e.staerke, -0.3); break;
      case 'bass': mische(musik, bass(e.midi, e.dauer, e.abkling), e.zeit, 0.3 * e.staerke); break;
      case 'flaeche':
        for (const s of flaeche(e, 1000 + nr)) mische(geduckt, s.x, e.zeit, 0.055 * e.staerke, s.pan, hallM, 0.5);
        break;
      case 'zupf': mische(geduckt, zupf(e.midi, e.dauer, e.hell, e.abkling), e.zeit, 0.2 * e.staerke, nr % 2 ? 0.25 : -0.25, hallM, 0.35); break;
      case 'riser': mischeStereo(musik, riser(e.dauer, 61), e.zeit, 0.35, hallM, 0.3); break;
      case 'beckenRueck': mischeStereo(musik, becken(e.dauer, 71, true), e.zeit, 0.3, hallM, 0.3); break;
      case 'becken': mischeStereo(musik, becken(2.8, 73, false), e.zeit, 0.22, hallM, 0.5); break;
      case 'boom': mische(musik, boom(), e.zeit, 0.6); break;
    }
  });
  ducken(geduckt, noten.filter((e) => e.instr === 'kick').map((e) => e.zeit), 0.45, 0.13);
  addiere(musik, geduckt);

  EFFEKTE.forEach((e, k) => {
    const saat = 100 + k;
    switch (e.art) {
      case 'frage':
        mische(effekte, fm(e.midi[0], MARIMBA), e.zeit, 0.3, 0, hallE, 0.35);
        mischeStereo(effekte, wisch('frage', saat), e.zeit, 1, hallE, 0.2);
        break;
      case 'wisch': mischeStereo(effekte, wisch(e.wie, saat), e.zeit, 1, hallE, 0.2); break;
      case 'taste': mische(effekte, klick(saat, TASTE), e.zeit, 0.8, ((k % 3) - 1) * 0.12); break;
      case 'auswahl': mische(effekte, klick(saat, AUSWAHL), e.zeit, 0.75); break;
      case 'klick': mische(effekte, klick(saat, KNOPF), e.zeit, 0.75, 0, hallE, 0.1); break;
      case 'erfolg':
        e.midi.forEach((m, j) => mische(effekte, fm(m, KALIMBA), e.zeit + j * 0.075, 0.38, (j - (e.midi.length - 1) / 2) * 0.2, hallE, 0.4));
        break;
      case 'ping':
        mische(effekte, fm(e.midi[0], PING), e.zeit, 0.32, 0, hallE, 0.35);
        mische(effekte, fm(e.midi[0] + 12, GLAS), e.zeit, 0.09, 0, hallE, 0.35);
        break;
      case 'pop':
        mische(effekte, pop(e.midi[0]), e.zeit, e.leise ? 0.28 : 0.55, 0, hallE, 0.15);
        if (e.midi[1]) mische(effekte, fm(e.midi[1], GLOCKE), e.zeit, 0.25, 0, hallE, 0.45);
        break;
      case 'glocke': mische(effekte, fm(e.midi[0], GLOCKE), e.zeit, 0.25, 0, hallE, 0.5); break;
    }
  });

  const hm = K.hall(hallM.l, hallM.r, { raum: 0.8, daempfung: 0.5 }), he = K.hall(hallE.l, hallE.r, { raum: 0.75, daempfung: 0.45 });
  addiere(musik, hm, 1.0);
  addiere(effekte, he, 1.0);

  abschliessen(musik);
  abschliessen(effekte);
  const summe = neueSpur();
  addiere(summe, musik);
  addiere(summe, effekte);

  /* Auf −14 LUFS bringen, begrenzen, nachmessen und nachregeln; die Spuren bekommen dieselbe Verstärkung. */
  const verstaerke = (g) => { skaliere(summe, g); skaliere(musik, g); skaliere(effekte, g); };
  verstaerke(Math.pow(10, (ZIEL_LUFS - K.lautheit(summe.l, summe.r)) / 20));
  K.begrenzen(summe.l, summe.r, DECKE_DBTP);
  for (let runde = 0; runde < 4; runde++) {
    const fehler = ZIEL_LUFS - K.lautheit(summe.l, summe.r);
    if (Math.abs(fehler) < 0.1) break;
    verstaerke(Math.pow(10, fehler / 20));
    K.begrenzen(summe.l, summe.r, DECKE_DBTP);
  }

  const ergebnis = { l: summe.l, r: summe.r };
  if (spuren) { ergebnis.musik = musik; ergebnis.effekte = effekte; }
  return ergebnis;
}

if (require.main === module) {
  const datei = process.argv[2] || 'tonspur.wav', s = tonspur();
  fs.writeFileSync(datei, K.wav(s.l, s.r));
  console.log('fertig: ' + datei);
}

module.exports = { DAUER, EINSATZ, SCHLUSS, TAKT, SCHLAG, EFFEKTE, partitur, tonspur };
