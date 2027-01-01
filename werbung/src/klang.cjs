'use strict';
/* Klang-Bausteine für die Tonspur der Werbevideos: reine, reproduzierbare Funktionen bei 48 kHz. */

const SR = 48000;

/* mulberry32: kleiner Zufallsgenerator mit Saat, damit jedes Rauschen bei jedem Lauf gleich klingt. */
function zufall(saat) {
  let a = saat >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function midiHz(n) { return 440 * Math.pow(2, (n - 69) / 12); }

/* Sägezahn mit PolyBLEP: glättet den Sprung, damit hohe Töne nicht kratzig klingen. */
function blep(t, dt) {
  if (t < dt) { t /= dt; return t + t - t * t - 1; }
  if (t > 1 - dt) { t = (t - 1) / dt; return t * t + t + t + 1; }
  return 0;
}
function saege(phase, dt) { return 2 * phase - 1 - blep(phase, dt); }

/* Zustandsvariablen-Filter (TPT nach Andrew Simper): bleibt stabil, auch wenn sich hz von Sample zu Sample ändert. */
class Filter {
  constructor() { this.ic1 = 0; this.ic2 = 0; this.tp = 0; this.bp = 0; this.hp = 0; this.hz = -1; this.q = -1; }
  schritt(x, hz, q) {
    if (hz !== this.hz || q !== this.q) {
      const g = Math.tan(Math.PI * Math.min(hz, 0.45 * SR) / SR);
      this.k = 1 / q;
      this.a1 = 1 / (1 + g * (g + this.k));
      this.a2 = g * this.a1;
      this.a3 = g * this.a2;
      this.hz = hz; this.q = q;
    }
    const v3 = x - this.ic2;
    const v1 = this.a1 * this.ic1 + this.a2 * v3;
    const v2 = this.ic2 + this.a2 * this.ic1 + this.a3 * v3;
    this.ic1 = 2 * v1 - this.ic1;
    this.ic2 = 2 * v2 - this.ic2;
    this.tp = v2; this.bp = v1; this.hp = x - this.k * v1 - v2;
  }
}

/* Freeverb (Jezar): acht Kammfilter und vier Allpässe je Kanal, rechts leicht verstimmt für Breite.
   Liefert nur den Hallanteil. */
const KAEMME = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617], ALLPAESSE = [556, 441, 341, 225], VERSATZ = 23;
function hall(l, r, { raum = 0.82, daempfung = 0.35 } = {}) {
  const fak = SR / 44100, rueck = raum * 0.28 + 0.7, d = daempfung * 0.4;
  function kanal(plus) {
    const kaemme = KAEMME.map((n) => ({ buf: new Float64Array(Math.round((n + plus) * fak)), i: 0, f: 0 }));
    const allp = ALLPAESSE.map((n) => ({ buf: new Float64Array(Math.round((n + plus) * fak)), i: 0 }));
    const y = new Float32Array(l.length);
    for (let n = 0; n < l.length; n++) {
      const ein = (l[n] + r[n]) * 0.015;
      let s = 0;
      for (let k = 0; k < kaemme.length; k++) {
        const c = kaemme[k], o = c.buf[c.i];
        c.f = o * (1 - d) + c.f * d;
        c.buf[c.i] = ein + c.f * rueck;
        if (++c.i === c.buf.length) c.i = 0;
        s += o;
      }
      for (let k = 0; k < allp.length; k++) {
        const a = allp[k], o = a.buf[a.i];
        a.buf[a.i] = s + o * 0.5;
        s = o - s;
        if (++a.i === a.buf.length) a.i = 0;
      }
      y[n] = s;
    }
    return y;
  }
  return { l: kanal(0), r: kanal(VERSATZ) };
}

/* Lautheit nach ITU-R BS.1770-4 / EBU R128: K-Filter, Blöcke von 400 ms, Gates bei −70 LUFS und −10 LU. */
const K1 = { b: [1.53512485958697, -2.69169618940638, 1.19839281085285], a: [1, -1.69065929318241, 0.73248077421585] };
const K2 = { b: [1, -2, 1], a: [1, -1.99004745483398, 0.99007225036621] };
function biquad(x, b, a) {
  const y = new Float64Array(x.length);
  let z1 = 0, z2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = x[i], o = b[0] * v + z1;
    z1 = b[1] * v - a[1] * o + z2;
    z2 = b[2] * v - a[2] * o;
    y[i] = o;
  }
  return y;
}
function lautheit(l, r) {
  const summen = [l, r].map((x) => {
    const y = biquad(biquad(x, K1.b, K1.a), K2.b, K2.a), s = new Float64Array(y.length + 1);
    for (let i = 0; i < y.length; i++) s[i + 1] = s[i] + y[i] * y[i];
    return s;
  });
  const block = Math.round(0.4 * SR), schritt = Math.round(0.1 * SR), bloecke = [];
  for (let start = 0; start + block <= l.length; start += schritt) {
    bloecke.push(summen.map((s) => (s[start + block] - s[start]) / block));
  }
  const laut = (z) => -0.691 + 10 * Math.log10(z[0] + z[1]);
  const mittel = (liste) => [0, 1].map((k) => liste.reduce((a, z) => a + z[k], 0) / liste.length);
  const ueberStille = bloecke.filter((z) => laut(z) > -70);
  if (!ueberStille.length) return -Infinity;
  const schwelle = laut(mittel(ueberStille)) - 10;
  return laut(mittel(ueberStille.filter((z) => laut(z) > schwelle)));
}

/* Wahre Spitze: je Sample n der größte Betrag auf [n, n+1), mit drei Zwischenwerten aus einem gefensterten Sinc. */
const HALB = 16;
const KERNE = [0.25, 0.5, 0.75].map((p) => {
  const k = new Float64Array(2 * HALB);
  for (let j = 0; j < 2 * HALB; j++) {
    const d = (j - HALB + 1) - p;
    k[j] = (d === 0 ? 1 : Math.sin(Math.PI * d) / (Math.PI * d)) * (0.5 + 0.5 * Math.cos(Math.PI * d / HALB));
  }
  return k;
});
function spitzenVerlauf(x) {
  const n = x.length, p = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let m = Math.abs(x[i]);
    const anfang = i - HALB + 1;
    for (let q = 0; q < KERNE.length; q++) {
      const k = KERNE[q];
      let s = 0;
      if (anfang >= 0 && anfang + 2 * HALB <= n) {
        for (let j = 0; j < 2 * HALB; j++) s += k[j] * x[anfang + j];
      } else {
        for (let j = 0; j < 2 * HALB; j++) { const a = anfang + j; if (a >= 0 && a < n) s += k[j] * x[a]; }
      }
      if (s > m) m = s; else if (-s > m) m = -s;
    }
    p[i] = m;
  }
  return p;
}
function wahreSpitze(l, r) {
  let m = 0;
  for (const x of [l, r]) {
    const p = spitzenVerlauf(x);
    for (let i = 0; i < p.length; i++) if (p[i] > m) m = p[i];
  }
  return 20 * Math.log10(m);
}

/* Gleitendes Minimum über [i−a, i+a] mit monotoner Warteschlange. */
function minimumUm(x, a) {
  const n = x.length, aus = new Float32Array(n), schlange = new Int32Array(n);
  let kopf = 0, ende = 0, naechstes = 0;
  for (let i = 0; i < n; i++) {
    for (; naechstes <= Math.min(n - 1, i + a); naechstes++) {
      while (ende > kopf && x[schlange[ende - 1]] >= x[naechstes]) ende--;
      schlange[ende++] = naechstes;
    }
    while (schlange[kopf] < i - a) kopf++;
    aus[i] = x[schlange[kopf]];
  }
  return aus;
}

/* Begrenzer mit Vorausschau: Die Verstärkung sinkt schon vor einer Spitze und steigt danach weich (60 ms) wieder an.
   Minimum über ±2 ms und Mittel über 2 ms sorgen dafür, dass rund um jede Spitze genug abgesenkt ist. */
function begrenzen(l, r, deckeDb) {
  const decke = Math.pow(10, (deckeDb - 0.05) / 20), n = l.length;
  const pl = spitzenVerlauf(l), pr = spitzenVerlauf(r), bedarf = new Float32Array(n);
  let noetig = false;
  for (let i = 0; i < n; i++) {
    const s = Math.max(pl[i], pr[i]);
    bedarf[i] = s > decke ? decke / s : 1;
    if (s > decke) noetig = true;
  }
  if (!noetig) return;
  const a = Math.round(0.002 * SR), halb = a >> 1, mini = minimumUm(bedarf, a);
  const summe = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) summe[i + 1] = summe[i] + mini[i];
  const frei = 1 - Math.exp(-1 / (0.06 * SR));
  let g = 1;
  for (let i = 0; i < n; i++) {
    const von = Math.max(0, i - halb), bis = Math.min(n, i + halb + 1);
    const glatt = (summe[bis] - summe[von]) / (bis - von);
    g = Math.min(glatt, g + (1 - g) * frei);
    l[i] *= g; r[i] *= g;
  }
}

/* WAV-Datei: IEEE-Float, 32 Bit, Stereo, 48 kHz. */
function wav(l, r) {
  const n = l.length, daten = n * 8, buf = Buffer.alloc(44 + daten);
  buf.write('RIFF', 0, 'latin1'); buf.writeUInt32LE(36 + daten, 4); buf.write('WAVE', 8, 'latin1');
  buf.write('fmt ', 12, 'latin1'); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(3, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 8, 28); buf.writeUInt16LE(8, 32); buf.writeUInt16LE(32, 34);
  buf.write('data', 36, 'latin1'); buf.writeUInt32LE(daten, 40);
  for (let i = 0; i < n; i++) { buf.writeFloatLE(l[i], 44 + i * 8); buf.writeFloatLE(r[i], 48 + i * 8); }
  return buf;
}

module.exports = { SR, zufall, midiHz, saege, Filter, hall, lautheit, wahreSpitze, begrenzen, wav };
