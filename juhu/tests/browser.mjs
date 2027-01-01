/* Tries the finished app, juhu.html, in a real browser the way a person would.
   Every test also fails on any error in the page and on any attempt to reach the internet.
   Needs Playwright with Chromium. Run: node tools/build.mjs && node tests/browser.mjs [part of a test name, or -part to leave those out] */
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const need = createRequire(import.meta.url), { chromium } = need('playwright');
const R = need('../js/rules.js'), S = need('../js/sample.js'), T = need('../js/text.js'), CFG = need('../js/config.js');
const url = pathToFileURL(fileURLToPath(new URL('../juhu.html', import.meta.url))).href;
const only = process.argv[2] || '', photo = fileURLToPath(new URL('../img/luca.webp', import.meta.url));
const DAY = 86400000, tests = [];
const test = (name, o, run) => tests.push({ name, o: run ? o : {}, run: run || o });

/* ---------- helpers ---------- */
const sam = () => { const g = S.guest; return { guest: true, name: g.name, birth: g.birth, g: g.g, colour: g.colour, tags: [...g.tags], photos: [...g.photos], disc: g.disc, job: g.job, bio: g.bio }; };
const state = (tweak) => { const s = Object.assign(R.fresh(), { pending: [], line: {}, seen: { hint: true, room: true, likes: true }, likes: S.people.filter((p) => p.yes === 0).map((p) => p.id), me: sam() }); if (tweak) tweak(s); return s; };
const sentTo = (s, n, at = Date.now()) => { S.people.filter((p) => p.yes !== 0).slice(0, n).forEach((p) => s.swipes.push({ id: p.id, dir: 'send', at })); s.sent = n; s.day = R.dayOf(at); };
const noLikes = (s) => { s.likes = []; };
const left = (p) => p.locator('.send .ring text').textContent().then(Number);
const card = (p) => p.locator('.card:not([inert]) .name').first().textContent();
/* what the app finds on its next start: the newer of its two copies on this device */
const saved = (p) => p.evaluate(async () => {
  const db = await new Promise((ok) => { const r = indexedDB.open('juhu-preview'); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); });
  const second = db && db.objectStoreNames.length ? await new Promise((ok) => { const g = db.transaction('state').objectStore('state').get('juhu-preview'); g.onsuccess = () => ok(g.result); g.onerror = () => ok(null); }) : null;
  if (db) db.close();
  return [localStorage.getItem('juhu-preview'), second].map((x) => JSON.parse(x || 'null')).filter(Boolean).sort((a, b) => (b.rev || 0) - (a.rev || 0))[0] || null;
});
const go = (p, k) => p.click(`.nav [data-k=${k}]`);
/* until everything that moves into place has arrived */
const settled = async (p) => { await p.waitForTimeout(120); await p.evaluate(() => Promise.race([Promise.allSettled(document.getAnimations().filter((a) => a.effect && a.effect.getComputedTiming().endTime < 5000).map((a) => a.finished)), new Promise((r) => setTimeout(r, 3000))])); };
/* the colour you really see at one point of the screen */
const pixel = async (p, x, y) => p.evaluate(async (shot) => { const i = new Image(); i.src = 'data:image/png;base64,' + shot; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 1; const k = c.getContext('2d'); k.drawImage(i, 0, 0); return '#' + [...k.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v.toString(16).padStart(2, '0')).join(''); }, (await p.screenshot({ clip: { x: Math.round(x), y: Math.round(y), width: 1, height: 1 } })).toString('base64'));
const near = (a, b, by = 8) => [1, 3, 5].every((i) => Math.abs(parseInt(a.slice(i, i + 2), 16) - parseInt(b.slice(i, i + 2), 16)) <= by);
const gone = (p, sel) => p.waitForSelector(sel, { state: 'detached' });
const pull = async (p, dx, dy = 0, steps = 8) => { const b = await p.locator('.card:not([inert]) .photo').first().boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2; await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + dx, y + dy, { steps }); await p.waitForTimeout(90); await p.mouse.move(x + dx, y + dy); await p.mouse.up(); };

/* ---------- first visit ---------- */
test('a new visitor can look around as a guest and change the language', { fresh: true }, async (p) => {
  await p.waitForSelector('.hello');
  await p.click('[data-do=lang]'); await p.getByText('Erst mal umschauen').waitFor();
  await p.click('[data-do=lang]'); await p.click('[data-do=look]');
  await p.waitForSelector('.hint'); await p.click('[data-do=hint]'); await gone(p, '.hint');
  assert.match(await card(p), /^Mia/); assert.equal(await left(p), 20); assert.equal(await p.getByRole('button', { name: 'Send match to Mia, 20 left today', exact: true }).count(), 1);
  await p.reload(); await p.waitForSelector('.card'); assert.equal(await p.locator('.hint').count(), 0);
});
test('sign-up with six questions, a photo, and only the people you asked for', { fresh: true }, async (p) => {
  await p.click('[data-do=create]');
  await p.keyboard.type('31022000'); await p.keyboard.press('Enter'); await p.getByText('This date doesn’t exist').waitFor();
  for (let i = 0; i < 9; i++) await p.keyboard.press('Backspace');
  await p.keyboard.type('24081999'); await p.keyboard.press('Enter');
  await p.getByText('What’s your name?').waitFor(); await p.click('[data-do=next]'); await p.getByText('Please enter your first name.').waitFor();
  await p.keyboard.type('  <b>Nele</b> '.slice(0, 14)); await p.keyboard.press('Control+A'); await p.keyboard.type('Nele'); await p.keyboard.press('Enter');
  await p.click('[data-k=pink]'); await p.click('[data-do=next]');
  await p.setInputFiles('input[type=file]', { name: 'a.txt', mimeType: 'text/plain', buffer: Buffer.from('no photo') }); await p.getByText('This file can’t be opened').waitFor();
  await p.setInputFiles('input[type=file]', photo); await p.waitForSelector('.face .print'); await p.click('[data-do=next]');
  assert.ok(await p.locator('[data-do=next]').isDisabled());
  for (const k of ['film', 'dogs', 'sea']) await p.click(`[data-k=${k}]`);
  assert.ok(await p.locator('[data-do=next]').isEnabled()); await p.click('[data-do=next]');
  await p.click('[data-do=next]'); await p.getByText('Please choose at least one.').waitFor();
  await p.click('[data-do=show][data-k=m]'); await p.click('[data-do=am][data-k=w]'); await p.click('[data-do=next]');
  await p.waitForSelector('.card');
  const s = await saved(p), deck = R.deck(s, S.people);
  assert.equal(s.me.name, 'Nele'); assert.equal(s.me.birth, '1999-08-24'); assert.ok(s.me.photos[0].startsWith('data:image/jpeg')); assert.ok(s.me.disc.startsWith('data:image/jpeg'));
  assert.ok(deck.length > 5 && deck.every((x) => x.g === 'm')); assert.match(await card(p), /^Jonas/);
  await p.reload(); await p.waitForSelector('.card'); await go(p, 'me'); assert.match(await p.locator('.poster .name').textContent(), /^Nele/);
});
test('nobody under 18 gets in, not even after reloading', { fresh: true, at: '2027-03-10T12:00:00+01:00' }, async (p) => {
  await p.click('[data-do=create]'); await p.keyboard.type('11032009'); await p.keyboard.press('Enter');
  await p.getByText('See you on 11 March 2027').waitFor(); await p.reload(); await p.getByText('See you on 11 March 2027').waitFor();
  assert.equal(await p.locator('.nav').count(), 0);
  await p.click('[data-do=retry]'); await p.keyboard.type('10032009'); await p.keyboard.press('Enter'); await p.getByText('What’s your name?').waitFor();
});
test('a guest who signs up starts clean, but today’s count stays', { s: (s) => { sentTo(s, 4); R.accept(s, 'mia', Date.now()); R.say(s, 'mia', 'them', 'Hi', Date.now()); s.pending = [{ id: 'jonas', at: Date.now() + 900, kind: 'yes' }]; } }, async (p) => {
  await go(p, 'me'); await p.click('[data-do=join]'); await p.keyboard.type('24081999'); await p.keyboard.press('Enter'); await p.waitForTimeout(1300);
  assert.equal(await p.locator('.toast').count(), 0, 'no messages during sign-up');
  await p.keyboard.type('Ada'); await p.keyboard.press('Enter'); await p.click('[data-do=next]'); await p.click('[data-do=next]');
  for (const k of ['film', 'dogs', 'sea']) await p.click(`[data-k=${k}]`);
  await p.click('[data-do=next]'); await p.click('[data-do=show][data-k=w]'); await p.click('[data-do=am][data-k=x]'); await p.click('[data-do=next]');
  await p.waitForSelector('.card'); assert.equal(await left(p), 16); assert.match(await card(p), /^Mia/);
  await go(p, 'chats'); assert.equal(await p.locator('.talk').count(), 0);
});

/* ---------- Meet ---------- */
test('dragging right sends, left passes, a short drag does nothing, up opens the profile', { s: noLikes }, async (p) => {
  await pull(p, 60); await p.waitForTimeout(350); assert.match(await card(p), /^Mia/); assert.equal(await left(p), 20);
  await pull(p, 210); await p.waitForTimeout(450); assert.match(await card(p), /^Jonas/); assert.equal(await left(p), 19);
  await pull(p, -210); await p.waitForTimeout(450); assert.match(await card(p), /^Noor/); assert.equal(await left(p), 19);
  await pull(p, 4, -170); await p.waitForSelector('.prof'); await p.keyboard.press('Escape'); await gone(p, '.prof');
  const s = await saved(p); assert.deepEqual(s.swipes.map((x) => x.id + ' ' + x.dir), ['mia send', 'jonas pass']);
});
test('a quick flick is enough', { s: noLikes }, async (p) => {
  const b = await p.locator('.card:not([inert]) .photo').boundingBox(), x = b.x + 150, y = b.y + 300;
  await p.mouse.move(x, y); await p.mouse.down(); for (let i = 1; i <= 4; i++) await p.mouse.move(x + i * 22, y); await p.mouse.up();
  await p.waitForTimeout(450); assert.match(await card(p), /^Jonas/);
});
test('tapping the photo shows the next one, tapping the name opens the profile', { s: noLikes }, async (p) => {
  const on = () => p.$$eval('.card:not([inert]) .bars i', (x) => x.findIndex((i) => i.classList.contains('on')));
  const at = await p.locator('.card:not([inert]) .photo').boundingBox();
  assert.equal(await on(), 0); await p.mouse.click(at.x + at.width * .7, at.y + 260); assert.equal(await on(), 1); await p.mouse.click(at.x + 40, at.y + 260); assert.equal(await on(), 0);
  await p.click('.card:not([inert]) .open'); await p.waitForSelector('.prof'); await p.locator('.prof [data-do=send]').click(); await gone(p, '.prof'); await p.waitForTimeout(400);
  assert.match(await card(p), /^Jonas/); assert.equal(await left(p), 19);
});
test('someone who likes you already: the match moment leads into the chat', { s: (s) => { s.swipes = [{ id: 'mia', dir: 'pass', at: 1 }, { id: 'jonas', dir: 'pass', at: 1 }]; } }, async (p) => {
  await p.click('.send'); await p.waitForSelector('.match'); await p.waitForTimeout(1700);
  await p.getByText('You and Noor both said yes.').waitFor(); await p.click('.match [data-do=chat]');
  await p.locator('.starts [data-do=idea]').first().click(); await p.locator('.wait').waitFor(); await p.locator('.msg.them').getByText('A Turkish disco record from 1977.').waitFor();
  assert.equal(await p.locator('.starts').count(), 0);
  await p.click('.thread [data-do=back]'); await gone(p, '.talkpage'); assert.match(await p.locator('.talk .last').textContent(), /Turkish disco/);
});
test('after 20 matches the day is over until Pro is switched on', { s: (s) => { sentTo(s, 19); s.likes = ['noor']; } }, async (p) => {
  assert.equal(await left(p), 1); await p.click('.send'); await p.waitForSelector('.match'); await p.keyboard.press('Escape'); await gone(p, '.match');
  assert.equal(await left(p), 0); const who = await card(p); await p.click('.send'); await p.getByText('That’s your 20 for today').waitFor();
  assert.match(await p.locator('.clock').textContent(), /^\d\d:\d\d:\d\d$/); assert.equal(await p.locator('.twenty .disc').count(), 20);
  assert.equal(await card(p), who, 'the person stays'); assert.equal((await saved(p)).swipes.length, 20);
  await p.click('.sheet [data-do=pro]'); await p.click('[data-do=buy]'); await p.getByText(/Pro is on until/).waitFor();
  await p.click('.send'); await p.waitForTimeout(450); assert.notEqual(await card(p), who); assert.equal(await p.locator('.sheet').count(), 0);
});
test('at midnight the 20 come back while the app is open', { at: '2027-03-10T23:59:20+01:00', s: (s) => { sentTo(s, 20, Date.parse('2027-03-10T20:00:00+01:00')); noLikes(s); } }, async (p) => {
  assert.equal(await left(p), 0); await p.click('.send'); await p.waitForSelector('.clock'); assert.match(await p.locator('.clock').textContent(), /^00:00:[0-4]\d$/);
  await p.clock.fastForward(50000); await gone(p, '.clock'); assert.equal(await left(p), 20);
});
test('filters change who you see, and nobody left is explained', { s: noLikes }, async (p) => {
  await p.click('[data-do=filters]'); const btn = p.locator('.sheet .btn');
  assert.match(await btn.textContent(), /Show 28 people/); await p.click('.sheet [data-k=m]'); await p.click('.sheet [data-k=x]'); assert.match(await btn.textContent(), /Show 14 people/);
  await p.locator('#ages input').nth(1).fill('25'); assert.match(await p.locator('.age').textContent(), /Age 18 to 25/); await p.click('.sheet [data-do=common]');
  const n = Number((await btn.textContent()).match(/\d+/)[0]); await btn.click(); await gone(p, '.sheet');
  const s = await saved(p); assert.equal(R.deck(s, S.people).length, n); assert.ok(R.deck(s, S.people).every((x) => x.g === 'w' && x.age <= 25));
  for (let i = 0; i < n; i++) { await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(260); }
  await p.getByText('You’ve seen everyone').waitFor(); await p.click('[data-do=again]'); await p.waitForSelector('.card');
});
test('undo belongs to Pro and gives the match back', { s: noLikes }, async (p) => {
  await p.click('.send'); await p.waitForTimeout(450); await p.click('[data-do=undo]'); await p.getByText('Bring Mia back?').waitFor(); await p.keyboard.press('Escape'); await gone(p, '.sheet');
  await p.evaluate(() => { Rules.startPro(App.state, Date.now()); App.refresh(); }); await p.click('[data-do=undo]'); await p.waitForTimeout(450); assert.match(await card(p), /^Mia/);
  assert.equal((await saved(p)).sent, 0); await p.click('[data-do=undo]'); await p.getByText('There is nobody to bring back.').waitFor();
});
test('everything on Meet works from the keyboard', { s: noLikes }, async (p) => {
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(420); assert.match(await card(p), /^Jonas/); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(420); assert.match(await card(p), /^Noor/);
  await p.keyboard.press('ArrowUp'); await p.waitForSelector('.prof'); assert.ok(await p.evaluate(() => document.getElementById('app').inert)); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300); assert.match(await card(p), /^Noor/, 'nothing happens behind the profile');
  for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); assert.ok(await p.evaluate(() => document.activeElement === document.body || !!document.activeElement.closest('.prof'))); }
  await p.keyboard.press('Escape'); await gone(p, '.prof'); await p.keyboard.press('z'); await p.getByText('Bring Jonas back?').waitFor();
});

/* ---------- people answer later ---------- */
test('someone says yes a little later, and the message takes you to the match', { s: noLikes }, async (p) => {
  await p.evaluate(() => { App.people.mia.yes = 1; }); await p.click('.send'); const m = p.getByText('Mia said yes'); await m.waitFor(); await m.click();
  await p.waitForSelector('.match'); await p.waitForTimeout(1500); await p.click('.match [data-do=close]'); await gone(p, '.match');
  assert.equal(await p.locator('.nav .dot').textContent(), '1'); assert.ok((await saved(p)).pending.some((q) => q.id === 'mia' && q.kind === 'msg'), 'Mia writes first');
});

/* ---------- chats ---------- */
const talkMia = (s) => { noLikes(s); sentTo(s, 1); R.accept(s, 'mia', Date.now() - 5e5); };
test('chat: text stays text, empty is not sent, long is cut, every answer comes, then an honest end', { s: talkMia }, async (p) => {
  await p.evaluate(() => { const n = App.now, t0 = n(); App.now = () => t0 + (n() - t0) * 6; });
  await go(p, 'chats'); await p.click('.fresh [data-id=mia]'); const box = p.locator('.write textarea');
  await box.fill('   '); await p.keyboard.press('Enter'); assert.equal(await p.locator('.msg.me').count(), 0);
  await box.fill('<img src=x onerror="window.bad=1"> & <b>hi</b>'); await p.keyboard.press('Enter'); await p.locator('.msg.them').getByText('Most people start with').waitFor();
  assert.equal(await p.locator('.msg.me').textContent(), '<img src=x onerror="window.bad=1"> & <b>hi</b>'); assert.equal(await p.evaluate(() => window.bad), undefined);
  await p.locator('.starts [data-do=idea]').click(); await p.locator('.msg.them').getByText('Nothing! I had a pretzel.').waitFor();
  await box.fill('x'.repeat(700)); await p.keyboard.press('Enter'); assert.equal((await p.locator('.msg.me').last().textContent()).length, CFG.maxMessage);
  await p.locator('.msg.them').getByText('Do you have an enemy').waitFor(); await box.fill('A goose'); await p.keyboard.press('Enter'); await p.locator('.msg.them').getByText('I’m on shift until six.').waitFor();
  await box.fill('Good night'); await p.keyboard.press('Enter'); await p.locator('.msg.them').getByText('That was my last scripted line.').waitFor();
  const wide = await p.$$eval('.msg', (x) => x.every((m) => m.scrollWidth <= m.clientWidth + 1)); assert.ok(wide, 'long words break');
});
test('a message that arrives elsewhere shows up as a note and as a number', { s: (s) => { talkMia(s); s.pending = [{ id: 'mia', at: Date.now() + 900, kind: 'msg', text: 'Are you there?' }]; } }, async (p) => {
  const n = p.getByText('Mia: Are you there?'); await n.waitFor(); assert.equal(await p.locator('.nav .dot').textContent(), '1'); await n.click(); await p.waitForSelector('.thread'); await p.locator('.msg.them').getByText('Are you there?').waitFor();
  assert.equal(await p.locator('.nav .dot').count(), 0);
});
test('who likes you: dots for free members, people for Pro', async (p) => {
  await go(p, 'chats'); assert.match(await p.locator('.liked').textContent(), /5 people already like you/); assert.equal(await p.locator('.liked img').count(), 0);
  await p.click('.liked'); await p.waitForSelector('.tones'); assert.equal(await p.locator('.sheet img').count(), 0); assert.ok(!/Noor|Kofi|Lotte|Finn|Malou/.test(await p.locator('.sheet').innerText()));
  await p.click('.sheet [data-do=pro]'); await p.click('[data-do=buy]'); await gone(p, '.pro'); await p.click('.liked'); await p.waitForSelector('.likes'); assert.equal(await p.locator('.likes .talk').count(), 5);
  await p.locator('.likes [data-do=send]').first().click(); await p.waitForSelector('.match'); await p.waitForTimeout(1500); await p.click('.match [data-do=close]'); await gone(p, '.match'); assert.match(await p.locator('.liked').textContent(), /4 people/);
});

test('iPhone keyboard: the chat stays in the part of the screen you can still see', { s: (s) => { talkMia(s); for (let i = 0; i < 14; i++) R.say(s, 'mia', i % 2 ? 'me' : 'them', 'Message ' + i, Date.now() - 1e5 + i); }, keyboard: true }, async (p) => {
  await go(p, 'chats'); await p.click('.talk[data-id=mia]'); await settled(p); await p.focus('.write textarea');
  const at = (sel) => p.locator(sel).evaluate((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom)]; });
  await p.evaluate(() => visualViewport.show(336)); await p.waitForTimeout(150);
  assert.deepEqual(await at('.thread'), [336, 844], 'fills the visible part'); assert.ok((await at('.write'))[1] <= 844); assert.ok((await at('.thread .head'))[0] >= 336);
  const last = await at('.msg >> nth=-1'), box = await at('.write'); assert.ok(last[1] <= box[0] + 1, 'the newest message is above the keyboard');
  await p.evaluate(() => { document.activeElement.blur(); visualViewport.hide(); }); await p.waitForTimeout(150); assert.deepEqual(await at('.thread'), [0, 844]);
});
test('a viewer that cannot run the app says so', { noscript: true, fresh: true }, async (p) => { const box = p.locator('.stuck'); await box.waitFor(); const words = await box.innerText(); assert.match(words, /Please open this file in Safari, Chrome or another browser\./); assert.match(words, /Bitte öffne diese Datei in Safari, Chrome oder einem anderen Browser\./); });

/* ---------- safety ---------- */
test('block from the chat: gone from chats, Meet and rooms, and can be undone', { s: talkMia }, async (p) => {
  await go(p, 'chats'); await p.click('.fresh [data-id=mia]'); await p.click('.thread [data-do=menu]'); await p.click('.sheet [data-do=block]'); await p.getByText('Block Mia?').waitFor(); await p.click('.sheet [data-do=yes]'); await p.getByText('Mia is blocked.').waitFor();
  await gone(p, '.thread'); assert.equal(await p.locator('.fresh').count(), 0); await p.getByText('Nobody here yet').waitFor();
  await go(p, 'rooms'); await p.waitForTimeout(700); await p.evaluate(() => [...document.querySelectorAll('.bubble')].find((b) => /Sunday/.test(b.textContent)).click()); await p.waitForSelector('.room'); assert.ok(!(await p.locator('.room').innerText()).includes('Mia')); await p.keyboard.press('Escape'); await gone(p, '.room');
  await go(p, 'me'); await p.click('[data-do=blocked]'); await p.click('[data-do=free]'); await p.getByText('You haven’t blocked anyone.').waitFor(); assert.deepEqual((await saved(p)).blocked, []);
});
test('report from Meet needs a reason, then reports and blocks', { s: noLikes }, async (p) => {
  await p.click('.card:not([inert]) .open'); await p.click('.prof [data-do=report]'); await p.getByText('What’s wrong with Mia?').waitFor(); assert.ok(await p.locator('.sheet [data-do=yes]').isDisabled());
  await p.click('.sheet [data-k=fake]'); await p.click('.sheet [data-do=yes]'); await p.getByText('Reported. Mia is blocked.').waitFor(); await gone(p, '.prof'); await p.waitForTimeout(300); assert.match(await card(p), /^Jonas/);
  const s = await saved(p); assert.equal(s.reports[0].why, 'fake'); assert.equal(s.reports[0].id, 'mia'); assert.deepEqual(s.blocked, ['mia']);
});
test('unmatch removes the chat', { s: (s) => { talkMia(s); R.say(s, 'mia', 'them', 'Hi', Date.now()); } }, async (p) => {
  await go(p, 'chats'); await p.click('.talk[data-id=mia]'); await p.click('.thread [data-do=menu]'); await p.click('.sheet [data-do=unmatch]'); await p.click('.sheet [data-do=yes]'); await p.getByText('You are no longer matched with Mia.').waitFor(); await gone(p, '.thread'); assert.equal(await p.locator('.talk').count(), 0);
});

/* ---------- rooms ---------- */
const enter = async (p, name) => { await go(p, 'rooms'); await p.waitForTimeout(900); await p.evaluate((n) => [...document.querySelectorAll('.bubble')].find((b) => b.textContent.includes(n)).click(), name); await p.waitForSelector('.room'); await p.waitForTimeout(600); };
test('room: people talk, you write, someone answers', async (p) => {
  await enter(p, 'Film club'); assert.equal(await p.locator('.room .who').count(), 6); await p.locator('.says').first().waitFor();
  await p.fill('.room input', 'Paddington <2>'); await p.keyboard.press('Enter'); await p.locator('.says.own').getByText('Paddington <2>').waitFor(); await p.getByText('Yes! That one goes on the list.').first().waitFor();
  await p.click('[data-k=juhu]'); await p.locator('.says.own').getByText('Juhu').waitFor(); await p.click('.room [data-do=close]'); await gone(p, '.room');
});
test('room: dragging yourself to someone mixes the colours and lets you send a match', { s: (s) => { noLikes(s); s.seen.room = false; } }, async (p) => {
  await enter(p, 'Film club'); await p.getByText('Drag yourself to someone').waitFor();
  const at = (sel) => p.locator(sel).boundingBox().then((b) => [b.x + b.width / 2, b.y + b.height / 2]);
  const [x, y] = await at('.who.self'); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x - 12, y - 12);
  for (let i = 0; i < 30 && !await p.locator('.meetcard').count(); i++) { const [tx, ty] = await at('.who:not(.self) >> nth=0'), [sx, sy] = await at('.who.self'); await p.mouse.move(sx + (tx - sx) * .5, sy + (ty - sy) * .5, { steps: 2 }); await p.waitForTimeout(30); }
  await p.mouse.up(); await p.waitForSelector('.meetcard'); await p.waitForTimeout(350);
  /* in the middle of the overlap you really see the colour the two make together */
  const spot = await p.evaluate(() => {
    const c = (e) => { const r = e.querySelector('.disc').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 }; }, me = c(document.querySelector('.who.self')), name = document.querySelector('.meetcard .h3').textContent.split(',')[0];
    const o = c([...document.querySelectorAll('.who:not(.self)')].find((e) => e.querySelector('em').textContent === name)), d = Math.hypot(o.x - me.x, o.y - me.y), at = (me.r + d - o.r) / 2;
    return { x: me.x + (o.x - me.x) / d * at, y: me.y + (o.y - me.y) / d * at, overlap: me.r + o.r - d, mix: App.mix(Object.values(App.people).find((q) => q.name === name)) };
  });
  assert.ok(spot.overlap > 12); assert.ok(near(await pixel(p, spot.x, spot.y), spot.mix), `the overlap shows ${await pixel(p, spot.x, spot.y)} instead of ${spot.mix}`);
  await p.click('.meetcard [data-do=send]'); await p.getByText(/^Match sent to/).waitFor(); assert.ok(await p.locator('.meetcard [disabled]').isVisible()); assert.equal((await saved(p)).sent, 1);
  await p.click('.meetcard [data-do=part]'); await gone(p, '.meetcard'); assert.ok(await p.locator('.room .lens').isHidden());
});
test('room: also works by tapping or with the keyboard', { s: noLikes }, async (p) => {
  await enter(p, 'Film club'); await p.locator('.who:not(.self)').nth(1).focus(); await p.keyboard.press('Enter'); await p.waitForSelector('.meetcard'); await p.click('.meetcard [data-do=see]'); await p.waitForSelector('.prof'); await p.keyboard.press('Escape'); await gone(p, '.prof');
  await p.evaluate(() => document.querySelectorAll('.who:not(.self)')[3].click()); await p.waitForTimeout(700); assert.equal(await p.locator('.meetcard').count(), 1);
});

test('room: when the person you stand with talks, both faces stay visible', async (p) => {
  await enter(p, 'Sunday plans'); await p.locator('.who:not(.self)').filter({ hasText: 'Theo' }).evaluate((e) => e.click()); await p.waitForSelector('.meetcard');
  await p.locator('.says:not(.go)').filter({ hasText: 'If someone brings cake.' }).waitFor(); await p.waitForTimeout(250);
  const hidden = await p.evaluate(() => {
    const s = [...document.querySelectorAll('.says:not(.go)')].find((e) => /cake/.test(e.textContent)).getBoundingClientRect();
    /* how far the bubble reaches into each circle */
    return [...document.querySelectorAll('.who')].filter((e) => e.matches('.self') || /Theo/.test(e.textContent)).map((e) => { const r = e.querySelector('.disc').getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return Math.round(r.width / 2 - Math.hypot(x - Math.min(Math.max(x, s.left), s.right), y - Math.min(Math.max(y, s.top), s.bottom))); });
  });
  assert.equal(hidden.length, 2); assert.ok(hidden.every((d) => d <= 4), 'covered by ' + hidden.join(' and ') + ' px');
});

/* ---------- Pro and Me ---------- */
test('Pro lasts 30 days, adds up, and ends by itself', { at: '2027-03-10T12:00:00+01:00', s: (s) => { sentTo(s, 20, Date.parse('2027-03-10T10:00:00+01:00')); } }, async (p) => {
  await go(p, 'me'); await p.getByText('Free, 0 matches left today').waitFor(); await p.click('[data-do=pro]'); await p.getByText('15 € for 30 days').waitFor(); await p.click('[data-do=buy]'); await p.getByText('Pro until 9 April 2027').waitFor();
  await p.click('[data-do=pro]'); await p.click('[data-do=buy]'); await p.getByText('Pro until 9 May 2027').waitFor();
  await p.click('[data-do=boost]'); await p.getByText(/You’re shown first for 00:59/).waitFor(); await p.clock.fastForward(61 * 60000); await p.reload(); await go(p, 'me'); await p.getByText('Available again on 17 March 2027').waitFor();
  await p.clock.fastForward(60 * DAY); await p.reload(); await go(p, 'me'); await p.getByText('Free, 20 matches left today').waitFor();
});
test('editing the profile: photos, colour, words, interests', async (p) => {
  await go(p, 'me'); await p.click('[data-do=edit]'); await p.setInputFiles('.edit input[type=file]', photo); await p.locator('.slot img').nth(1).waitFor(); await p.locator('[data-do=cut]').first().click(); assert.equal(await p.locator('.slot img').count(), 1);
  await p.click('.edit [data-k=tomato]'); await p.fill('.nm', 'Alex'); await p.fill('.jb', 'Baker & "poet"'); await p.fill('.bi', 'Up at four.'); await p.getByText('149 characters left').waitFor();
  for (const k of S.guest.tags) await p.click(`.edit [data-k=${k}]`); await p.click('[data-do=save]'); await p.getByText('Please keep at least 3 interests.').waitFor();
  for (const k of ['vinyl', 'bake', 'run']) await p.click(`.edit [data-k=${k}]`); await p.click('[data-do=save]'); await gone(p, '.edit'); assert.match(await p.locator('.poster').innerText(), /Alex\s+27\s+Baker & "poet"/);
  await p.reload(); const s = await saved(p); assert.equal(s.me.colour, 'tomato'); assert.deepEqual(s.me.tags, ['vinyl', 'bake', 'run']); assert.ok(s.me.disc.startsWith('data:image/jpeg'));
});
test('preview tools: refill, Pro on and off, start over', { s: (s) => { sentTo(s, 20); } }, async (p) => {
  await go(p, 'me'); await p.click('[data-do=refill]'); await p.getByText('Free, 20 matches left today').waitFor(); await p.click('[data-do=toggle]'); await p.getByText(/^Pro until/).waitFor(); await p.click('[data-do=toggle]'); await p.getByText('Free, 20 matches left today').waitFor();
  await p.click('[data-do=reset]'); await p.click('.sheet [data-do=yes]'); await p.waitForSelector('.hello'); const s = await saved(p); assert.ok(!s || (!s.me && !s.matches && !s.chats), 'nothing personal is left');
});
/* Chromium sometimes gives a page opened from a file an old localStorage after a reload, mostly on a busy computer. This does the same on purpose. */
const oldCopyOnReload = async (p) => p.addInitScript((x) => { if (performance.getEntriesByType('navigation')[0].type === 'reload') localStorage.setItem('juhu-preview', x); }, await p.evaluate(() => JSON.stringify(App.state)));
test('saved data survives a browser that hands out an old copy', { s: noLikes }, async (p) => {
  await oldCopyOnReload(p); for (let i = 0; i < 3; i++) { await p.locator('.send').click(); await p.waitForTimeout(450); }
  const who = await card(p); assert.equal(await left(p), 17); await p.reload(); await p.waitForSelector('.card');
  assert.equal(await left(p), 17); assert.equal(await card(p), who); assert.equal((await saved(p)).sent, 3);
});
test('start over stays that way, even if the browser hands out an old copy', { s: noLikes }, async (p) => {
  await oldCopyOnReload(p); await go(p, 'me'); await p.click('[data-do=reset]'); await p.click('.sheet [data-do=yes]'); await p.waitForSelector('.hello'); await p.waitForTimeout(200);
  await p.reload(); await p.waitForSelector('.hello, .nav'); assert.equal(await p.locator('.nav').count(), 0); assert.equal(await p.locator('.hello').count(), 1);
});

/* ---------- German ---------- */
test('in German nothing is left in English', { locale: 'de-DE', s: (s) => { talkMia(s); s.likes = ['lotte']; s.lang = 'de'; } }, async (p) => {
  const english = new Set(Object.keys(T.en).filter((k) => T.en[k] !== T.de[k] && !/\{/.test(T.en[k]) && k !== 'switch_lang').map((k) => T.en[k])), german = new Set(Object.values(T.de));
  const look = async (where) => { const all = await p.evaluate(() => { const out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) if (!/SCRIPT|STYLE/.test(w.currentNode.parentNode.tagName) && w.currentNode.data.trim()) out.push(w.currentNode.data.trim()); document.querySelectorAll('[aria-label],[placeholder]').forEach((e) => out.push(e.getAttribute('aria-label') || '', e.getAttribute('placeholder') || '')); return out; }); all.forEach((x) => { assert.ok(!english.has(x) || german.has(x), `${where}: "${x}"`); assert.ok(!/\{\w+\}|undefined|\bnull\b|NaN/.test(x), `${where}: "${x}"`); assert.ok(!(x in T.en) || german.has(x), `${where}: missing text ${x}`); }); };
  await look('Meet'); await p.click('.card:not([inert]) .open'); await look('profile'); await p.keyboard.press('Escape'); await gone(p, '.prof'); await p.click('[data-do=filters]'); await look('filters'); await p.keyboard.press('Escape'); await gone(p, '.sheet');
  await p.evaluate(() => { App.state.sent = 20; App.state.day = Rules.dayOf(Date.now()); App.limit(); }); await look('limit'); await p.click('.sheet [data-do=pro]'); await look('Pro'); await p.keyboard.press('Escape'); await gone(p, '.pro');
  await go(p, 'rooms'); await look('rooms'); await enter(p, 'Filmclub'); await look('room'); await p.keyboard.press('Escape'); await gone(p, '.room'); await go(p, 'chats'); await look('chats'); await p.click('.liked'); await look('likes'); await p.keyboard.press('Escape'); await gone(p, '.sheet');
  await p.click('.fresh [data-id=mia]'); await look('chat'); await p.click('.thread [data-do=menu]'); await look('menu'); await p.click('.sheet [data-do=report]'); await look('report'); await p.keyboard.press('Escape'); await p.waitForTimeout(300); await p.keyboard.press('Escape'); await gone(p, '.thread');
  await go(p, 'me'); await look('Me'); for (const k of ['edit', 'safety', 'blocked', 'pro', 'reset']) { await p.click(`[data-do=${k}]`); await p.waitForTimeout(150); await look(k); await p.keyboard.press('Escape'); await p.waitForTimeout(320); }
});

/* ---------- with less motion ---------- */
test('with reduced motion everything still works', { calm: true, s: (s) => { s.swipes = [{ id: 'mia', dir: 'pass', at: 1 }, { id: 'jonas', dir: 'pass', at: 1 }]; } }, async (p) => {
  await p.click('.send'); await p.waitForSelector('.match'); await p.waitForTimeout(450); assert.ok(await p.locator('.match [data-do=chat]').isVisible()); await p.click('.match [data-do=close]'); await gone(p, '.match');
  await enter(p, 'Film club'); await p.locator('.who:not(.self)').first().focus(); await p.keyboard.press('Enter'); await p.waitForSelector('.meetcard'); await p.keyboard.press('Escape'); await gone(p, '.room'); await go(p, 'me'); await p.click('[data-do=pro]'); await p.waitForSelector('.pile .disc');
});

/* ---------- alone in a closed box: no storage, no internet ---------- */
test('works inside a locked frame without storage', { frame: true }, async (p) => {
  const f = p.frameLocator('iframe'); await f.locator('[data-do=look]').click(); await f.locator('[data-do=hint]').click(); await f.locator('.send').click(); await f.locator('.send .ring text').getByText('19').waitFor();
  await f.locator('.nav [data-k=rooms]').click(); await f.locator('.bubble').first().waitFor(); await f.locator('.nav [data-k=chats]').click(); await f.getByText('Nobody here yet').waitFor(); await f.locator('.nav [data-k=me]').click(); await f.getByText('Free, 19 matches left today').waitFor();
  assert.ok(await f.locator('.poster img').evaluate((i) => i.complete && i.naturalWidth > 0 && i.src.startsWith('data:')));
});

/* ---------- every screen on every size, in both languages ---------- */
const sizes = [[320, 568], [360, 640], [390, 844], [430, 932], [768, 1024], [844, 390], [1280, 800], [1920, 1080]];
for (const [w, h] of sizes) for (const lang of ['en', 'de']) test(`fits ${w} x ${h} in ${lang === 'en' ? 'English' : 'German'}`, { w, h, touch: w < 1000, s: (s) => { s.lang = lang; talkMia(s); sentTo(s, 2); s.likes = ['lotte', 'finn']; R.accept(s, 'jonas', Date.now()); R.say(s, 'jonas', 'them', S.people[1][lang].replies[0], Date.now()); R.block(s, 'svea'); s.seen.room = false; } }, async (p) => {
  const bad = [];
  const look = async (where) => { await settled(p); (await p.evaluate(() => {
    const out = [], W = innerWidth, H = innerHeight, shown = (e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && +c.opacity > .05 && !e.closest('[inert]') && !e.closest('.vh'); };
    const scroller = (e) => { for (let n = e.parentElement; n; n = n.parentElement) if (/auto|scroll/.test(getComputedStyle(n).overflow)) return n; return null; };
    if (document.documentElement.scrollWidth > W) out.push('the page scrolls sideways');
    document.querySelectorAll('button, input, textarea').forEach((e) => {
      if (!shown(e) || e.type === 'range' || e.closest('.card')) return;
      const r = e.getBoundingClientRect(), name = (e.textContent || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 40);
      const x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y), box = scroller(e), c = box && box.getBoundingClientRect();
      if (hit && !e.contains(hit) && !hit.contains(e) && !(c && (y < c.top || y > c.bottom || x < c.left || x > c.right)) && !e.matches('.b')) out.push(`"${name}" is covered by ${hit.tagName}.${hit.className}`);
      if (r.left < -1 || r.right > W + 1) out.push(`"${name}" sticks out sideways (${Math.round(r.left)} to ${Math.round(r.right)})`);
      if (e.tagName === 'BUTTON' && e.scrollWidth > e.clientWidth + 1 && !e.matches('.talk, .bubble, .b, .open, .liked')) out.push(`"${name}" is too long for its button (${e.scrollWidth} in ${e.clientWidth})`);
      if (e.tagName === 'BUTTON' && (r.height < 40 || r.width < 40) && !e.matches('.text, .lang')) out.push(`"${name}" is small (${Math.round(r.width)} x ${Math.round(r.height)})`);
    });
    document.querySelectorAll('h1, h2, .name, .meta, .tag, .price, .lead').forEach((e) => { if (shown(e) && !e.closest('.card.going') && e.getBoundingClientRect().right > W + 1) out.push(`text "${e.textContent.trim().slice(0, 40)}" sticks out`); });
    const foot = document.querySelector('.page:not([inert]) .foot, .acts:not([hidden])'); if (foot && shown(foot) && foot.getBoundingClientRect().bottom > H + 1) out.push('the buttons at the bottom are cut off');
    return out;
  })).forEach((x) => bad.push(`${where}: ${x}`)); };
  const esc = async () => { await p.keyboard.press('Escape'); await p.waitForTimeout(260); };
  await look('Meet'); if (await p.locator('.card:not([inert]) .open').evaluate((e) => getComputedStyle(e).cursor !== 'default' && !App.wide())) { await p.click('.card:not([inert]) .open'); await look('profile'); await esc(); }
  await p.click('[data-do=filters]'); await look('filters'); await esc(); await p.evaluate(() => { App.state.sent = 20; App.state.day = Rules.dayOf(Date.now()); App.limit(); }); await look('limit'); await esc(); await p.evaluate(() => App.match(App.people.jonas)); await p.waitForTimeout(1500); await look('match'); await esc();
  await go(p, 'rooms'); await p.waitForTimeout(900); await look('rooms'); await p.evaluate(() => document.querySelector('.bubble').click()); await p.waitForTimeout(900); await look('room'); await p.evaluate(() => document.querySelector('.who:not(.self)').click()); await p.waitForTimeout(500); await look('room card'); await esc();
  await go(p, 'chats'); await look('chats'); await p.click('.liked'); await look('likes'); await esc(); await p.click('.talk[data-id=jonas]'); await look('chat'); await p.click('.thread [data-do=menu]'); await look('menu'); await p.click('.sheet [data-do=report]'); await look('report'); await esc(); if (await p.locator('.talkpage').count()) await esc();
  await go(p, 'me'); await look('Me'); for (const k of ['edit', 'safety', 'blocked', 'pro', 'reset']) { await p.locator(`.rows [data-do=${k}]`).click(); await look(k); await esc(); }
  await p.evaluate(() => { App.wipe(); App.load(); App.at = null; App.state.lang = document.documentElement.lang; App.hello(); }); await p.waitForTimeout(1300); await look('welcome'); await p.click('[data-do=create]'); await look('birthday');
  await p.evaluate(() => App.tooYoung('2029-09-30')); await look('too young');
  assert.deepEqual(bad, []);
});

/* ---------- run, several at a time ---------- */
const browser = await chromium.launch(), word = only.toLowerCase(), t0 = Date.now();
const todo = tests.filter((t) => (word[0] === '-' ? !t.name.toLowerCase().includes(word.slice(1)) : t.name.toLowerCase().includes(word)));
let failed = 0;
const one = async ({ name, o, run }) => {
  const ctx = await browser.newContext({ viewport: { width: o.w || 390, height: o.h || 844 }, locale: o.locale || 'en-GB', timezoneId: 'Europe/Berlin', hasTouch: o.touch !== false, javaScriptEnabled: !o.noscript, reducedMotion: o.calm ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage(), trouble = []; p.setDefaultTimeout(9000);
  p.on('pageerror', (e) => trouble.push('error: ' + e.message)); p.on('console', (m) => { if (m.type() === 'error') trouble.push('console: ' + m.text()); });
  p.on('request', (r) => { if (!r.url().startsWith('data:') && r.url().split('#')[0] !== url && !r.url().startsWith('about:')) trouble.push('request: ' + r.url().slice(0, 120)); });
  try {
    /* stands in for an iPhone: the keyboard covers the page and the visible part moves down */
    if (o.keyboard) await p.addInitScript(() => { const v = new EventTarget(); Object.assign(v, { scale: 1, offsetTop: 0, height: innerHeight || 844, show(n) { v.height = innerHeight - n; v.offsetTop = n; v.dispatchEvent(new Event('resize')); v.dispatchEvent(new Event('scroll')); }, hide() { v.height = innerHeight; v.offsetTop = 0; v.dispatchEvent(new Event('resize')); } }); Object.defineProperty(window, 'visualViewport', { value: v }); });
    /* the starting data goes in on the first visit only; before the clock is replaced, because that hides what kind of visit it is */
    if (!o.fresh && !o.frame) await p.addInitScript((s) => { if (performance.getEntriesByType('navigation')[0].type !== 'reload') localStorage.setItem('juhu-preview', s); }, JSON.stringify(state(o.s)));
    if (o.at) await p.clock.install({ time: new Date(o.at) });
    if (o.frame) { await p.setContent(`<iframe sandbox="allow-scripts" style="position:fixed;inset:0;width:100%;height:100%;border:0"></iframe>`); await p.evaluate((h) => { document.querySelector('iframe').srcdoc = h; }, need('node:fs').readFileSync(fileURLToPath(url), 'utf8')); }
    else { await p.goto(url); if (!o.noscript) await p.waitForSelector(o.fresh ? '.hello, .join' : '.nav'); await p.waitForTimeout(250); }
    await run(p); assert.deepEqual(trouble, []);
    console.log(`ok      ${name}`);
  } catch (e) { failed++; if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/${name.replace(/\W+/g, '-').slice(0, 50)}.png` }).catch(() => {});
    console.log(`NOT OK  ${name}\n        ${(String(e.stack).match(/browser\.mjs:\d+:\d+/) || [''])[0]} ${String(e.message).split('\n').slice(0, 14).join('\n        ')}${trouble.length ? '\n        ' + trouble.join('\n        ') : ''}`); }
  await ctx.close();
};
const queue = [...todo]; await Promise.all(Array.from({ length: Number(process.env.AT_ONCE) || 6 }, async () => { while (queue.length) await one(queue.shift()); }));
await browser.close();
console.log(`\n${todo.length - failed} of ${todo.length} passed in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
process.exitCode = failed ? 1 : 0;
