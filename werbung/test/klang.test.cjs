'use strict';
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');
const K = require('../src/klang.cjs');

const SR = 48000;
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'klang-test-'));
after(() => fs.rmSync(TMP, { recursive: true, force: true }));

function sinus(sek, hz, amp, phase = 0) {
  const x = new Float32Array(Math.round(sek * SR));
  for (let i = 0; i < x.length; i++) x[i] = amp * Math.sin(2 * Math.PI * hz * i / SR + phase);
  return x;
}
function rauschen(sek, saat, amp) {
  const z = K.zufall(saat), x = new Float32Array(Math.round(sek * SR));
  for (let i = 0; i < x.length; i++) x[i] = amp * (2 * z() - 1);
  return x;
}
function rms(x, a = 0, b = x.length) {
  let s = 0;
  for (let i = Math.round(a); i < Math.round(b); i++) s += x[i] * x[i];
  return Math.sqrt(s / (Math.round(b) - Math.round(a)));
}
const db = (v) => 20 * Math.log10(v);
let nr = 0;
function alsWav(l, r) {
  const datei = path.join(TMP, 'x' + (nr++) + '.wav');
  fs.writeFileSync(datei, K.wav(l, r));
  return datei;
}
/* Gemessen von ffmpeg: integrierte Lautheit (LUFS) aus der Zusammenfassung von ebur128. */
function ffmpegLautheit(datei) {
  const aus = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', datei, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
  const treffer = [...aus.matchAll(/I:\s+(-?\d+(?:\.\d+)?) LUFS/g)];
  return parseFloat(treffer[treffer.length - 1][1]);
}

test('zufall: gleiche Saat, gleiche Folge, Werte in [0, 1)', () => {
  const a = K.zufall(7), b = K.zufall(7), c = K.zufall(8);
  let anders = false;
  for (let i = 0; i < 1000; i++) {
    const x = a();
    assert.equal(x, b());
    assert.ok(x >= 0 && x < 1, String(x));
    if (c() !== x) anders = true;
  }
  assert.ok(anders, 'andere Saat gibt dieselbe Folge');
});

test('lautheit: 1-kHz-Sinus mit Amplitude 0,1 auf beiden Kanälen ergibt −20 LUFS', () => {
  const s = sinus(10, 1000, 0.1);
  const ohne = K.lautheit(s, s);
  assert.ok(Math.abs(ohne + 20) <= 0.2, String(ohne));
  const mitStille = new Float32Array(15 * SR);
  mitStille.set(s, 5 * SR);
  const mit = K.lautheit(mitStille, mitStille);
  assert.ok(Math.abs(mit + 20) <= 0.2, 'mit Stille davor: ' + mit);
});

test('lautheit stimmt mit ffmpeg ebur128 überein', () => {
  const l = rauschen(10, 1, 0.3), r = rauschen(10, 2, 0.3);
  const eigen = K.lautheit(l, r), ff = ffmpegLautheit(alsWav(l, r));
  assert.ok(Math.abs(eigen - ff) <= 0.3, eigen + ' gegen ffmpeg ' + ff);
});

test('wahreSpitze findet Spitzen zwischen den Samples', () => {
  const s = sinus(1, SR / 4, 1, Math.PI / 4); /* jedes Sample ±0,707, die Welle erreicht dazwischen 1 */
  const tp = K.wahreSpitze(s, s);
  assert.ok(tp >= -0.3 && tp <= 0.2, String(tp));
});

test('begrenzen hält die Decke und lässt Leises unverändert', () => {
  const l = rauschen(3, 3, 4), r = rauschen(3, 4, 4);
  K.begrenzen(l, r, -1);
  const tp = K.wahreSpitze(l, r);
  assert.ok(tp <= -0.9, 'wahre Spitze ' + tp);
  const s = sinus(1, 440, 0.3), s2 = Float32Array.from(s), vorher = Float32Array.from(s);
  K.begrenzen(s, s2, -1);
  assert.deepEqual(s, vorher);
});

test('Filter: Tiefpass 1 kHz dämpft 8 kHz um mehr als 24 dB, 100 Hz um weniger als 1 dB', () => {
  for (const [hz, min, max] of [[8000, -Infinity, -24], [100, -1, 0.5]]) {
    const x = sinus(1, hz, 0.5), y = new Float32Array(x.length), f = new K.Filter();
    for (let i = 0; i < x.length; i++) { f.schritt(x[i], 1000, 0.707); y[i] = f.tp; }
    const d = db(rms(y, SR / 2) / rms(x, SR / 2));
    assert.ok(d >= min && d <= max, hz + ' Hz: ' + d.toFixed(2) + ' dB');
  }
});

test('saege: mittelwertfrei und begrenzt', () => {
  const dt = 1000 / SR;
  let phase = 0, summe = 0, max = 0;
  for (let i = 0; i < SR; i++) {
    const v = K.saege(phase, dt);
    summe += v;
    max = Math.max(max, Math.abs(v));
    phase += dt;
    if (phase >= 1) phase -= 1;
  }
  assert.ok(Math.abs(summe / SR) < 0.01, 'Mittel ' + summe / SR);
  assert.ok(max <= 1.1, 'Spitze ' + max);
});

test('hall klingt aus und ist reproduzierbar', () => {
  const l = new Float32Array(3 * SR), r = new Float32Array(3 * SR);
  l[0] = 1; r[0] = 1;
  const a = K.hall(l, r), b = K.hall(l, r);
  assert.equal(a.l.length, 3 * SR);
  assert.deepEqual(a.l, b.l);
  assert.deepEqual(a.r, b.r);
  assert.ok(a.l.every(Number.isFinite) && a.r.every(Number.isFinite), 'nicht endlich');
  const abfall = db(rms(a.l, 1.5 * SR, 2.0 * SR) / rms(a.l, 0.05 * SR, 0.5 * SR));
  assert.ok(abfall <= -20, abfall.toFixed(1) + ' dB');
});

test('wav: ffprobe liest 48 kHz, 2 Kanäle, 1,000 s', () => {
  const s = sinus(1, 440, 0.5);
  const p = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_streams', alsWav(s, s)]).toString()).streams[0];
  assert.equal(p.codec_name, 'pcm_f32le');
  assert.equal(p.sample_rate, '48000');
  assert.equal(p.channels, 2);
  assert.ok(Math.abs(parseFloat(p.duration) - 1) < 0.001, p.duration);
});
