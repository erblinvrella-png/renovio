// Rendert szene.html Bild für Bild (Playwright/Chromium) und baut daraus mit ffmpeg das Video.
//
//   node render.cjs --w 1920 --h 1080 --out renovio-werbevideo-16x9.mp4
//   node render.cjs --w 1080 --h 1920 --out renovio-werbevideo-9x16.mp4
//   node render.cjs --w 1920 --h 1080 --times 1.5,12,41.2 --dir build/test   (nur Einzelbilder)
//
// Optionen: --workers N (Standard 3), --fps 30, --audio build/ton.wav, --keep (Einzelbilder behalten)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => {
  if (v.startsWith('--')) a.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : true]);
  return a;
}, []));
const W = +(args.w || 1920), H = +(args.h || 1080);
const HERE = __dirname;
const cues = JSON.parse(fs.readFileSync(path.join(HERE, 'cues.json'), 'utf8'));
const FPS = +(args.fps || cues.fps || 30);
const DUR = cues.duration;
const WORKERS = +(args.workers || 3);

async function worker(frames, outDir, label) {
  const browser = await chromium.launch({ args: ['--disable-gpu-vsync', '--disable-frame-rate-limit'] });
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error(`[${label}] Seitenfehler:`, e.message));
  page.on('console', m => { if (m.type() === 'error') console.error(`[${label}]`, m.text()); });
  await page.goto('file://' + path.join(HERE, 'szene.html') + `?w=${W}&h=${H}`);
  await page.evaluate(() => window.ready);
  const t0 = Date.now();
  for (let n = 0; n < frames.length; n++) {
    const { t, file } = frames[n];
    await page.evaluate(tt => window.renderFrame(tt), t);
    await page.screenshot({ path: file, type: 'png', clip: { x: 0, y: 0, width: W, height: H } });
    if (n % 60 === 0) console.log(`[${label}] ${n}/${frames.length}  ${((Date.now() - t0) / Math.max(1, n)).toFixed(0)} ms/Bild`);
  }
  await browser.close();
}

(async () => {
  if (args.times) {
    const dir = path.resolve(args.dir || path.join(HERE, 'build', 'test'));
    fs.mkdirSync(dir, { recursive: true });
    const frames = String(args.times).split(',').map(s => ({ t: +s, file: path.join(dir, `t${(+s).toFixed(2).padStart(6, '0')}.png`) }));
    await worker(frames, dir, 'test');
    console.log('fertig:', dir);
    return;
  }
  const out = path.resolve(args.out || path.join(HERE, `renovio-werbevideo-${W}x${H}.mp4`));
  const dir = path.resolve(args.dir || path.join(HERE, 'build', `frames-${W}x${H}`));
  fs.mkdirSync(dir, { recursive: true });
  const total = Math.round(DUR * FPS);
  const all = Array.from({ length: total }, (_, f) => ({ t: f / FPS, file: path.join(dir, `f${String(f).padStart(5, '0')}.png`) }))
    .filter(fr => args.redo || !fs.existsSync(fr.file));
  console.log(`${total} Bilder, davon ${all.length} zu rendern, ${WORKERS} Worker`);
  const chunks = Array.from({ length: WORKERS }, (_, k) => all.filter((_, i) => i % WORKERS === k));
  const t0 = Date.now();
  await Promise.all(chunks.map((c, k) => worker(c, dir, 'w' + k)));
  console.log(`Rendern: ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  const audio = path.resolve(args.audio || path.join(HERE, 'build', 'ton.wav'));
  const ff = ['-y', '-framerate', String(FPS), '-i', path.join(dir, 'f%05d.png'), '-i', audio,
    // leichtes Filmkorn gegen Stufen in dunklen Verläufen; BT.709 umrechnen und kennzeichnen, damit Rot richtig wiedergegeben wird
    '-vf', 'noise=alls=3:allf=t,scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', String(args.crf || 20), '-maxrate', '8M', '-bufsize', '16M',
    '-profile:v', 'high', '-tune', 'film', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart', out];
  const r = spawnSync('ffmpeg', ff, { stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status || 1);
  if (!args.keep) fs.rmSync(dir, { recursive: true, force: true });
  console.log('Video:', out);
})().catch(e => { console.error(e); process.exit(1); });
