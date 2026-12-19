'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { execFileSync } = require('node:child_process');
const { chromium } = require('playwright');

const MP4 = path.join(__dirname, '..', 'renovio-werbung-kunden-9x16.mp4');
const SEITE = pathToFileURL(path.join(__dirname, '..', 'kunden-9x16.html')).href + '?render=1';

test('Video hat das Format für Reels und TikTok', () => {
  const p = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_streams', '-show_format', '-count_frames', MP4]).toString());
  const v = p.streams.find((s) => s.codec_type === 'video');
  assert.equal(v.codec_name, 'h264');
  assert.equal(v.profile, 'High');
  assert.equal(v.width, 1080);
  assert.equal(v.height, 1920);
  assert.equal(v.pix_fmt, 'yuv420p');
  assert.equal(v.avg_frame_rate, '30/1');
  assert.equal(v.nb_read_frames, '600');
  const dauer = parseFloat(p.format.duration);
  assert.ok(dauer >= 19.95 && dauer <= 20.05, 'Dauer ' + dauer);
  assert.ok(fs.statSync(MP4).size < 30 * 1024 * 1024, 'Datei größer als 30 MB');
});

test('moov steht vor mdat, damit das Video sofort startet', () => {
  const buf = fs.readFileSync(MP4);
  const boxen = [];
  for (let pos = 0; pos + 8 <= buf.length;) {
    let groesse = buf.readUInt32BE(pos);
    boxen.push(buf.toString('latin1', pos + 4, pos + 8));
    if (groesse === 1) groesse = Number(buf.readBigUInt64BE(pos + 8));
    else if (groesse === 0) groesse = buf.length - pos;
    pos += groesse;
  }
  assert.ok(boxen.includes('moov') && boxen.includes('mdat'), boxen.join(','));
  assert.ok(boxen.indexOf('moov') < boxen.indexOf('mdat'), boxen.join(','));
});

/* Mittlere Farbe eines 16×16-Ausschnitts um (x, y) im Bild bei t Sekunden.
   Mit matrix wird so dekodiert, wie es Handys und Browser bei HD-Video tun. */
function farbe(t, x, y, matrix) {
  const ausschnitt = 'crop=16:16:' + Math.round(x - 8) + ':' + Math.round(y - 8);
  const roh = execFileSync('ffmpeg', ['-v', 'error', '-ss', String(t), '-i', MP4, '-frames:v', '1',
    '-vf', matrix ? 'scale=in_color_matrix=' + matrix + ':in_range=tv,format=rgb24,' + ausschnitt : ausschnitt,
    '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']);
  const summe = [0, 0, 0];
  for (let i = 0; i < roh.length; i += 3) for (let k = 0; k < 3; k++) summe[k] += roh[i + k];
  return summe.map((s) => s / (roh.length / 3));
}

test('Verlauf im Hintergrund zeigt keine Farbstufen', () => {
  /* Drei Linien durch das rote Licht oben rechts bei 0,6 s: lange Strecken mit exakt gleichem Rotwert sind sichtbare Stufen. */
  for (const y of [150, 300, 420]) {
    const roh = execFileSync('ffmpeg', ['-v', 'error', '-ss', '0.6', '-i', MP4, '-frames:v', '1',
      '-vf', 'format=rgb24,crop=600:1:480:' + y, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']);
    let laengste = 1, lauf = 1;
    for (let i = 3; i < roh.length; i += 3) {
      lauf = roh[i] === roh[i - 3] ? lauf + 1 : 1;
      laengste = Math.max(laengste, lauf);
    }
    assert.ok(laengste <= 24, 'Linie y=' + y + ': ' + laengste + ' px ohne Farbwechsel');
  }
});

/* Punkt im roten Knopf bei 19,5 s: links neben dem Text, damit nur Knopffarbe im Ausschnitt liegt. */
async function knopfPunkt() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    await page.goto(SEITE);
    await page.evaluate(() => window.bereit);
    return await page.evaluate(() => {
      window.seek(19.5);
      const r = document.getElementById('cta').getBoundingClientRect();
      return { x: r.left + 30, y: r.top + r.height / 2 };
    });
  } finally {
    await browser.close();
  }
}

test('Farben sind als BT.709 markiert, das Renovio-Rot stimmt auf dem Handy', async () => {
  const p = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-print_format', 'json',
    '-show_entries', 'stream=color_space,color_primaries,color_transfer,color_range', MP4]).toString()).streams[0];
  assert.deepEqual(p, { color_range: 'tv', color_space: 'bt709', color_transfer: 'bt709', color_primaries: 'bt709' });
  const k = await knopfPunkt();
  const ist = farbe(19.5, k.x, k.y, 'bt709');
  [239, 74, 67].forEach((soll, i) => assert.ok(Math.abs(ist[i] - soll) <= 8, 'Rot ' + ist.map(Math.round) + ' statt 239,74,67'));
});

test('Bild bei 19,5 s zeigt den roten Knopf, bei 6 s noch nicht', async () => {
  {
    const k = await knopfPunkt();
    const [r, g, b] = farbe(19.5, k.x, k.y);
    assert.ok(r > 200 && g < 110 && b < 110, 'Knopf bei 19,5 s nicht rot: ' + [r, g, b].map(Math.round));
    const [r6, g6, b6] = farbe(6.0, k.x, k.y);
    assert.ok(!(r6 > 200 && g6 < 110 && b6 < 110), 'Knopf schon bei 6 s zu sehen');
  }
});
