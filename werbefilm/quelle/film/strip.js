/* node strip.js <name> <von> <bis> <schritt> [breite] [teilbilder] [spalten] – viele kleine Bilder in Bögen zu je 35, mehrere Browser parallel */
const S = require('./serve.js'), fs = require('fs'), { execFileSync } = require('child_process');
(async () => {
  const [name, a, b, st, w = '480', sub = '4', cols = '7'] = process.argv.slice(2), W = +w, H = Math.round(W * 9 / 32) * 2, dir = 'out/_p' + process.pid; fs.mkdirSync(dir, { recursive: true });
  const ts = []; for (let t = +a; t <= +b + 1e-6; t += +st) ts.push(+t.toFixed(3)); const q = ts.map((t, i) => [i, t]), t0 = Date.now(), per = +cols * 5;
  await Promise.all([0, 1, 2].map(async () => { const s = await S.start({ page: 'page.html', w: W, h: H }); s.on((b, n) => S.png(b, W, H, `${dir}/${n}.png`)); while (q.length) { const [i, t] = q.shift(); await s.pg.evaluate(([t, n, nm]) => window.shot(t, n, { name: nm, max: 10 }), [t, +sub, String(i).padStart(4, '0')]); } await s.close(); }));
  const n = Math.ceil(ts.length / per); for (let k = 0; k < n; k++) execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-start_number', String(k * per), '-i', `${dir}/%04d.png`, '-vf', `drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='%{eif\\:floor((n+${k * per})*${st}+${a})\\:d}.%{eif\\:mod(floor(((n+${k * per})*${st}+${a})*100+0.5)\\,100)\\:d\\:2}':x=6:y=6:fontsize=${Math.round(W / 24)}:fontcolor=yellow,tile=${cols}x5:padding=3`, '-frames:v', '1', `out/${name}${k}.png`]);
  fs.readdirSync(dir).forEach(f => fs.unlinkSync(`${dir}/${f}`)); fs.rmdirSync(dir); console.log(n + ' Bögen', ts.length + ' Bilder', ((Date.now() - t0) / 1000).toFixed(1) + ' s');
})();
