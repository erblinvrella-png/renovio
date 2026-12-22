/* node render.js <ordner> <erstes Bild> <letztes Bild> [--w --h --fps --sub --procs --threads --chunk --max --nur 36,72,…]
   Rendert den Film in Stücken (je Stück eine Datei), mehrere Browser parallel. Fertige Stücke werden übersprungen. */
const S = require('./serve.js'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const a = process.argv.slice(2), o = { w: 1920, h: 1080, fps: 30, sub: 9, procs: 3, threads: 2, chunk: 36, max: 99 }, pos = [];
for (let i = 0; i < a.length; i++) a[i].startsWith('--') ? (o[a[i].slice(2)] = a[i] === '--nur' ? a[++i] : +a[++i]) : pos.push(a[i]);
const dir = pos[0], f0 = +pos[1], f1 = +pos[2]; fs.mkdirSync(dir, { recursive: true });
const jobs = []; for (let k = Math.floor(f0 / o.chunk); k <= Math.floor(f1 / o.chunk); k++) { const x = Math.max(f0, k * o.chunk), y = Math.min(f1, k * o.chunk + o.chunk - 1); jobs.push([x, y]); }
if (o.nur) { const L = String(o.nur).split(',').map(Number); for (let i = jobs.length - 1; i >= 0; i--) if (!L.includes(jobs[i][0])) jobs.splice(i, 1); }
const name = x => path.join(dir, 'c' + String(x).padStart(5, '0') + '.mkv'); const todo = jobs.filter(j => !fs.existsSync(name(j[0]))); const t0 = Date.now(); let done = 0, total = todo.reduce((s, j) => s + j[1] - j[0] + 1, 0);
const log = m => { fs.appendFileSync(path.join(dir, 'log.txt'), m + '\n'); console.log(m); };
(async () => {
  await Promise.all(Array.from({ length: o.procs }, async (_, w) => {
    let s = null, ff = null, end = null, z = 0; const open = async () => { s = await S.start({ page: 'page.html', w: o.w, h: o.h, threads: o.threads }); s.on(async b => { if (!ff.stdin.write(b)) await new Promise(k => ff.stdin.once('drain', k)); }); };
    while (todo.length) {
      const [x, y] = todo.shift(), tmp = name(x) + '.tmp.mkv'; let ok = false;
      for (let v = 0; v < 3 && !ok; v++) {
        try {
          if (!s) await open();
          ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', o.w + 'x' + o.h, '-framerate', String(o.fps), '-i', '-', '-vf', 'vflip', '-c:v', 'libx264rgb', '-preset', 'ultrafast', '-qp', '3', '-threads', '2', '-pix_fmt', 'rgb24', tmp], { stdio: ['pipe', 'inherit', 'inherit'] }); end = new Promise((k, r) => ff.on('close', (c, sig) => c || sig ? r(new Error('ffmpeg ' + (c || sig))) : k())); end.catch(() => { });
          for (let f = x; f <= y; f++) { await s.pg.evaluate(([t, n, m]) => window.shot(t, n, { name: 'f', max: m }), [f / o.fps, o.sub, o.max]); }
          ff.stdin.end(); await end; fs.renameSync(tmp, name(x)); ok = true; ff = null; done += y - x + 1; if (++z % 6 === 0) { await s.close(); s = null; } /* Speicher freigeben */ const el = (Date.now() - t0) / 1000; log(`${String(x).padStart(5)}–${y} fertig · ${done}/${total} Bilder · ${el.toFixed(0)} s · ${(el / done).toFixed(2)} s/Bild · Rest ${((total - done) * el / done / 60).toFixed(1)} min`);
        } catch (e) { log(`Stück ${x}: Versuch ${v + 1} fehlgeschlagen: ${String(e.message).slice(0, 200)}`); try { if (ff) { ff.kill('SIGKILL'); await end.catch(() => { }); ff = null; } } catch (_) { } try { await s.close(); } catch (_) { } s = null; } // hart beenden und abwarten, sonst schreibt der alte Kodierer später in die fertige Datei
      }
    }
    if (s) await s.close();
  })); log('ENDE ' + ((Date.now() - t0) / 60000).toFixed(1) + ' min');
})();
