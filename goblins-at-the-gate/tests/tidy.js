/* Finds slips that still parse: code swallowed by a comment, sounds, pictures and events nobody knows, files the page forgot.
   node tests/tidy.js */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), bad = []; let n = 0;
const is = (what, ok, got) => { n++; if (!ok) bad.push(what + (got === undefined ? '' : '   ' + JSON.stringify(got).slice(0, 300))); };
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]), files = walk(path.join(root, 'js')).sort(), src = {};
/* Splits a file into code and comments, leaving strings and patterns alone */
function split(s) {
  const notes = []; let code = '', i = 0, last = '';
  while (i < s.length) {
    const c = s[i], d = s[i + 1];
    if (c === '/' && d === '/') { let j = s.indexOf('\n', i); if (j < 0) j = s.length; notes.push([i, s.slice(i + 2, j)]); i = j; continue; }
    if (c === '/' && d === '*') { const j = s.indexOf('*/', i + 2); i = j + 2; continue; }
    if (c === '\'' || c === '"') { let j = i + 1; while (s[j] !== c) j += s[j] === '\\' ? 2 : 1; code += s.slice(i, j + 1); last = c; i = j + 1; continue; }
    if (c === '`') { let j = i + 1, deep = 0; while (s[j] !== '`' || deep) { if (s[j] === '\\') j++; else if (s[j] === '$' && s[j + 1] === '{') { deep++; j++; } else if (s[j] === '}' && deep) deep--; else if (s[j] === '`' && deep) { let k = j + 1; while (s[k] !== '`') k += s[k] === '\\' ? 2 : 1; j = k; } j++; } code += s.slice(i, j + 1); last = c; i = j + 1; continue; }
    if (c === '/' && /[(,=:[!&|?{};\n]|^$/.test(last)) { let j = i + 1, set = false; while (s[j] !== '/' || set) { if (s[j] === '\\') j++; else if (s[j] === '[') set = true; else if (s[j] === ']') set = false; j++; } code += s.slice(i, j + 1); last = '/'; i = j + 1; continue; }
    code += c; if (!/\s/.test(c)) last = c; i++;
  }
  return { code, notes };
}
for (const f of files) {
  const s = fs.readFileSync(f, 'utf8'), name = path.relative(root, f), q = split(s); src[name] = q.code;
  for (const [at, text] of q.notes) is(`${name}:${s.slice(0, at).split('\n').length} no code inside a comment`, !/[;{}]\s*((if|for|while) \(|(const|let) \w+ =|return[ ;]|this\.|case '|else |\w+\()|\)\s*\{|=>\s*[{(]/.test(text), text.trim().slice(0, 160));
}
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), listed = [...html.matchAll(/src="(js\/[^"]+)"/g)].map(m => m[1]); for (const f of Object.keys(src)) { const coat = f.match(/^js\/art\/coats\/(?!book)(\w+)\.js$/); f === 'js/art/pics-arsenal.js' ? is('the pictures of the towers are fetched later', src['js/art/pictures.js'].includes(`'${f}'`) && !listed.includes(f)) : coat ? is('the book of coats names ' + f, src['js/art/coats/book.js'].includes(`'${coat[1]}'`) || src['js/art/coats/book.js'].includes(`"${coat[1]}"`)) : is('the page loads ' + f, listed.includes(f)); } for (const f of listed) is(f + ' exists', !!src[f]); is('no file twice', new Set(listed).size === listed.length);
for (const m of html.matchAll(/(?:href|src)="((?:css|fonts)\/[^"]+)"/g)) is(m[1] + ' exists', fs.existsSync(path.join(root, m[1]))); for (const f of walk(path.join(root, 'css'))) for (const m of fs.readFileSync(f, 'utf8').matchAll(/url\(["']?([^)"']+)["']?\)/g)) if (!m[1].startsWith('data:') && !m[1].startsWith('#')) is('style: ' + m[1] + ' exists', fs.existsSync(path.join(path.dirname(f), m[1])));

/* Nobody takes a tool out of the box and leaves it lying there */
const unused = s => [...s.matchAll(/\{([\w\s,:$]+)\} = (?=LS\b|[A-Z]\b)/g)].flatMap(m => m[1].split(',').map(k => k.split(':').pop().trim()).filter(k => /^[\w$]+$/.test(k))).filter(k => [...s.matchAll(new RegExp(`(?<![\\w$])${k.replace(/\$/g, '\\$')}(?![\\w$])`, 'g'))].filter(m => s[m.index - 1] !== '.' || s.slice(m.index - 3, m.index) === '...').length < 2);
for (const [f, s] of Object.entries(src)) { const l = unused(s); is(f + ' uses every tool it takes', !l.length, l.join(' ')); }

/* Every sound that is asked for has been made */
const all = Object.values(src).join('\n'), sim = Object.entries(src).filter(([k]) => k.startsWith('js/sim')).map(([, s]) => s).join('\n'), audio = src['js/audio.js'], made = new Set([...audio.slice(audio.indexOf('const SFX = {'), audio.indexOf('const GAP')).matchAll(/(?:^|[\s,{}])(\w+)\((?:p = 1)?\) \{/g)].map(m => m[1]));
const asked = new Set([...all.matchAll(/(?:sfx|audio\.sfx)\('(\w+)'/g)].map(m => m[1])); for (const m of sim.matchAll(/emit\('sfx', \{ k: ([^,}]+)/g)) for (const q of m[1].replace(/=== '\w+'/g, '').matchAll(/'(\w+)'/g)) asked.add(q[1]); for (const t of ['SOUND', 'SHOT', 'HIT', 'BLAST', 'ENDS', 'HUSH']) { const m = new RegExp('\\b' + t + ' = \\{([^}]*)\\}').exec(src['js/main.js']); if (m) for (const q of m[1].matchAll(/: '(\w+)'/g)) asked.add(q[1]); } for (const m of all.matchAll(/sound: '(\w+)'/g)) asked.add(m[1]);
for (const k of ['js/art/wild.js', 'js/art/under.js']) for (const m of src[k].matchAll(/(\w+): \{ box: \{[^}]*\}, frames: \d+,(?: \w+: \d,)* say: '/g)) asked.add(m[1]);
is('sounds were found', made.size > 60, made.size); is('animals were found', ['toad', 'boar', 'snail', 'crab'].every(k => asked.has(k))); for (const k of asked) is('there is a sound called ' + k, made.has(k));

/* Every event of the battle is drawn, heard or read by somebody */
const told = new Set([...sim.matchAll(/emit\('(\w+)'/g)].map(m => m[1])), QUIET = new Set(['sfx']); for (const k of told) if (!QUIET.has(k)) is('somebody listens to ' + k, new RegExp(`case '${k}'|\\.t === '${k}'|\\b${k}: '|\\b${k}\\(e?\\) \\{`).test(src['js/effects.js'] + src['js/sights.js'] + src['js/main.js'] + src['js/ui/hud.js'])); for (const m of src['js/effects.js'].matchAll(/case '(\w+)':/g)) void m;

/* Every kind of shot and every burst has a picture */
const shots = src['js/art/shots.js'] + src['js/art/arms.js'], bursts = new Set([...all.matchAll(/burst\('(\w+)'/g)].map(m => m[1])); for (const k of bursts) is('there is a burst called ' + k, new RegExp(`\\bB\\.${k} =`).test(shots) || new RegExp(`\\b${k}:`).test(shots)); for (const m of all.matchAll(/art\('shotArt', '(\w+)'( \+)?/g)) is('there is a picture called ' + m[1], (m[2] ? new RegExp(`\\bS\\['${m[1]}' \\+`) : new RegExp(`\\bS\\.${m[1]} =|\\b${m[1]}: \\{`)).test(shots));

/* Two animations with the same name: the later one silently replaces the first */
const css = fs.readFileSync(path.join(root, 'css', 'game.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''), moves = [...css.matchAll(/@keyframes\s+([\w-]+)/g)].map(m => m[1]), used = new Set([...css.matchAll(/animation(?:-name)?\s*:\s*([^;}]+)/g)].flatMap(m => m[1].match(/[\w-]+/g) || [])); is('animations were found', moves.length > 10, moves.length);
for (const k of new Set(moves)) { is('one animation called ' + k, moves.filter(m => m === k).length === 1); is('the animation ' + k + ' is used', used.has(k)); }

/* The comics and the talks keep to themselves: their names are ordinary words, and other pages use them too */
const raw = fs.readFileSync(path.join(root, 'css', 'game.css'), 'utf8'); for (const [title, own] of [['Picture stories', /^\.(tale|unseen)\b/], ['Talks on the field', /^\.(speech|talking|balloon)\b/]]) { const from = raw.indexOf('/* ---- ' + title), to = raw.indexOf('/* ---- ', from + 9), part = raw.slice(from, to < 0 ? raw.length : to).replace(/\/\*[\s\S]*?\*\//g, '').replace(/@keyframes[^{]*\{(?:[^{}]*\{[^}]*\})*\s*\}/g, ''); is('the styles of ' + title + ' were found', from > 0 && part.length > 900); for (const m of part.matchAll(/([^{}]+)\{[^}]*\}/g)) for (const sel of m[1].split(',')) is(`${title}: ${sel.trim()} stays at home`, own.test(sel.trim())); }

/* Whoever stands on the field can be tapped: then the bar below has to know the name (and the picture, tests/sizes.js) */
const read = f => fs.readFileSync(path.join(root, f), 'utf8'), names = (read('js/ui/hud.js').match(/SOLDIER = \{([^}]*)\}/) || [])[1] || ''; for (const f of ['battle', 'powers', 'arsenal', 'heroes', 'towers']) for (const [, art] of read(`js/sim/${f}.js`).matchAll(/\bart: '(\w+)'/g)) is(`the bar knows ${art}`, new RegExp('\\b' + art + (art === 'bones' ? '1' : '') + ':').test(names), art);

console.log(`${n - bad.length} of ${n} checks pass`); for (const x of bad) console.log('  ' + x); process.exitCode = bad.length ? 1 : 0;
