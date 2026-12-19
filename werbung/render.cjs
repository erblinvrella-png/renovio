'use strict';
/* Rendert eine Werbevideo-Bühne Bild für Bild zu einer MP4-Datei.
   Aufruf: node werbung/render.cjs [html] [mp4] [--fps 30]
   Die Seite muss window.bereit (Promise), window.DAUER (Sekunden) und window.seek(t) anbieten. */
const path = require('node:path');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

async function main() {
  let fps = 30;
  const pfade = [];
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--fps') fps = Number(args[++i]);
    else pfade.push(args[i]);
  }
  if (!(fps > 0)) throw new Error('--fps braucht eine Zahl größer als 0');
  const html = path.resolve(pfade[0] || path.join(__dirname, 'kunden-9x16.html'));
  const mp4 = path.resolve(pfade[1] || path.join(__dirname, 'renovio-werbung-kunden-9x16.mp4'));

  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    await page.goto(pathToFileURL(html).href + '?render=1');
    const dauer = await page.evaluate(async () => { await window.bereit; return window.DAUER; });
    const bilder = Math.round(dauer * fps);

    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error',
      '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'png', '-i', '-',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-x264-params', 'aq-mode=3', /* hält Korn in dunklen Verläufen */
      /* BT.709 umrechnen und markieren: so lesen Handys und Browser HD-Video, das Rot bleibt Renovio-Rot */
      '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
      '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
      '-profile:v', 'high', '-movflags', '+faststart', mp4],
    { stdio: ['pipe', 'inherit', 'inherit'] });
    ff.stdin.on('error', () => {}); /* ein Abbruch von ffmpeg wird unten über den Exit-Code gemeldet */
    const beendet = once(ff, 'close');

    for (let i = 0; i < bilder && ff.exitCode === null; i++) {
      await page.evaluate((t) => window.seek(t), i / fps);
      const png = await page.screenshot({ type: 'png' });
      if (!ff.stdin.write(png)) await Promise.race([once(ff.stdin, 'drain'), beendet]);
      if (i % fps === 0) process.stdout.write('\r' + Math.round(i / fps) + ' / ' + dauer + ' s');
    }
    ff.stdin.end();
    const [code] = await beendet;
    if (code !== 0) throw new Error('ffmpeg endete mit Code ' + code);
    process.stdout.write('\rfertig: ' + path.relative(process.cwd(), mp4) + ' (' + bilder + ' Bilder)\n');
  } finally {
    await browser.close();
  }
}

main().catch((e) => { console.error(e.message || e); process.exit(1); });
