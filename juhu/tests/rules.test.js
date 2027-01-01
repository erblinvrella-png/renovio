'use strict';
process.env.TZ = 'Europe/Berlin';
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../js/rules.js');

const at = (s) => new Date(s).getTime();
const NOON = at('2027-01-15T12:00:00');
const ids = (n, from = 1) => Array.from({ length: n }, (_, i) => 'p' + (i + from));
const sendAll = (s, list, now = NOON) => list.map((id) => R.send(s, id, now));

/* ---------- 20 matches a day ---------- */
test('a free member can send 20 matches, the 21st is refused and not recorded', () => {
  const s = R.fresh();
  assert.deepEqual(sendAll(s, ids(20)), Array(20).fill('sent'));
  assert.equal(R.left(s, NOON), 0);
  assert.equal(R.send(s, 'p21', NOON), 'limit');
  const people = [{ id: 'p21', age: 25, km: 1, g: 'w', tags: [] }];
  assert.equal(R.deck(s, people).length, 1, 'the refused person is still in the deck');
});

test('the count goes down by one with every match sent', () => {
  const s = R.fresh();
  assert.equal(R.left(s, NOON), 20);
  sendAll(s, ids(4));
  assert.equal(R.left(s, NOON), 16);
});

test('20 new matches arrive at local midnight, not before', () => {
  const s = R.fresh();
  sendAll(s, ids(20), at('2027-01-15T22:00:00'));
  assert.equal(R.send(s, 'p21', at('2027-01-15T23:59:59')), 'limit');
  assert.equal(R.left(s, at('2027-01-16T00:00:00')), 20);
  assert.equal(R.send(s, 'p21', at('2027-01-16T00:00:00')), 'sent');
});

test('unused matches are not carried over to the next day', () => {
  const s = R.fresh();
  sendAll(s, ids(3));
  assert.equal(R.left(s, at('2027-01-16T09:00:00')), 20);
});

test('passing on someone costs nothing', () => {
  const s = R.fresh();
  ids(30).forEach((id) => R.pass(s, id, NOON));
  assert.equal(R.left(s, NOON), 20);
});

test('sending to the same person twice costs one match, not two', () => {
  const s = R.fresh();
  R.send(s, 'p1', NOON);
  assert.equal(R.send(s, 'p1', NOON), 'already');
  assert.equal(R.left(s, NOON), 19);
});

test('time until the refill counts to the next local midnight, also when the clocks change', () => {
  assert.equal(R.untilMidnight(at('2027-01-15T22:30:00')), 90 * 60000);
  // 28 March 2027: clocks jump from 2:00 to 3:00, so this day has only 23 hours
  assert.equal(R.untilMidnight(at('2027-03-28T01:00:00')), 22 * 3600000);
});

/* ---------- Pro ---------- */
test('Pro has no daily limit', () => {
  const s = R.fresh();
  R.startPro(s, NOON);
  assert.ok(sendAll(s, ids(50)).every((r) => r === 'sent'));
  assert.equal(R.left(s, NOON), Infinity);
});

test('Pro ends after 30 days and the free limit is back', () => {
  const s = R.fresh();
  R.startPro(s, NOON);
  assert.equal(R.isPro(s, at('2027-02-14T11:59:59')), true);
  assert.equal(R.isPro(s, at('2027-02-14T12:00:00')), false);
  assert.equal(R.left(s, at('2027-02-14T12:00:00')), 20);
});

test('someone who used more than 20 on the day Pro ends has 0 left, never less', () => {
  const s = R.fresh();
  R.startPro(s, NOON);
  const lastMorning = at('2027-02-14T09:00:00');
  sendAll(s, ids(35), lastMorning);
  assert.equal(R.left(s, at('2027-02-14T13:00:00')), 0);
});

test('buying Pro again while it is running adds 30 days to the end', () => {
  const s = R.fresh();
  R.startPro(s, NOON);
  R.startPro(s, at('2027-01-20T12:00:00'));
  assert.equal(R.isPro(s, at('2027-03-16T11:00:00')), true);
  assert.equal(R.isPro(s, at('2027-03-16T13:00:00')), false);
});

/* ---------- saying yes ---------- */
test('sending to someone who already likes you is a match at once', () => {
  const s = R.fresh();
  s.likes = ['p7'];
  assert.equal(R.send(s, 'p7', NOON), 'match');
  assert.equal(s.matches.p7.at, NOON);
  assert.deepEqual(s.likes, [], 'they are no longer listed as a waiting like');
});

test('someone can say yes later, but only if you asked them', () => {
  const s = R.fresh();
  R.send(s, 'p1', NOON);
  R.pass(s, 'p2', NOON);
  assert.equal(R.accept(s, 'p1', NOON + 1000), true);
  assert.equal(R.accept(s, 'p2', NOON + 1000), false);
  assert.equal(R.accept(s, 'p3', NOON + 1000), false);
  assert.deepEqual(Object.keys(s.matches), ['p1']);
});

test('a yes from someone you blocked in the meantime does not become a match', () => {
  const s = R.fresh();
  R.send(s, 'p1', NOON);
  R.block(s, 'p1');
  assert.equal(R.accept(s, 'p1', NOON + 1000), false);
  assert.deepEqual(s.matches, {});
});

/* ---------- undo ---------- */
test('undo belongs to Pro', () => {
  const s = R.fresh();
  R.pass(s, 'p1', NOON);
  assert.deepEqual(R.undo(s, NOON), { ok: false, why: 'pro' });
});

test('undo brings the last person back and returns the match that was used', () => {
  const s = R.fresh();
  R.startPro(s, NOON);
  R.pass(s, 'p1', NOON);
  R.send(s, 'p2', NOON);
  assert.deepEqual(R.undo(s, NOON), { ok: true, id: 'p2' });
  assert.equal(s.sent, 0);
  assert.deepEqual(R.undo(s, NOON), { ok: true, id: 'p1' });
  assert.deepEqual(R.undo(s, NOON), { ok: false, why: 'none' });
});

test('a match cannot be undone by going back', () => {
  const s = R.fresh();
  R.startPro(s, NOON);
  s.likes = ['p1'];
  R.send(s, 'p1', NOON);
  assert.deepEqual(R.undo(s, NOON), { ok: false, why: 'match' });
  assert.ok(s.matches.p1);
});

/* ---------- adults only ---------- */
test('someone turning 18 today is let in, someone turning 18 tomorrow is not', () => {
  assert.deepEqual(R.checkBirth('15', '1', '2009', NOON), { ok: true, age: 18, birth: '2009-01-15' });
  assert.deepEqual(R.checkBirth('16', '1', '2009', NOON), { ok: false, why: 'young', from: '2027-01-16' });
});

test('a leap-day birthday counts from 1 March in years without 29 February', () => {
  assert.deepEqual(R.checkBirth('29', '2', '2008', at('2026-02-28T12:00:00')), { ok: false, why: 'young', from: '2026-03-01' });
  assert.equal(R.checkBirth('29', '2', '2008', at('2026-03-01T00:00:00')).ok, true);
});

test('dates that do not exist or make no sense are refused', () => {
  const bad = [['31', '2', '2000'], ['0', '5', '2000'], ['12', '13', '2000'], ['1', '1', '99'], ['1', '1', '2031'], ['1', '1', '1890'], ['', '', ''], ['a', 'b', 'c'], ['1.5', '1', '2000']];
  for (const [d, m, y] of bad) assert.deepEqual(R.checkBirth(d, m, y, NOON), { ok: false, why: 'invalid' }, `${d}.${m}.${y}`);
});

/* ---------- who you see ---------- */
const crowd = [
  { id: 'a', age: 24, km: 3, g: 'w', tags: ['film', 'dogs'] },
  { id: 'b', age: 31, km: 8, g: 'm', tags: ['techno'] },
  { id: 'c', age: 26, km: 40, g: 'x', tags: ['film'] }
];
const seen = (s) => R.deck(s, crowd).map((p) => p.id).join('');

test('without filters you see everyone once, until you decide', () => {
  const s = R.fresh();
  assert.equal(seen(s), 'abc');
  R.pass(s, 'a', NOON);
  R.send(s, 'b', NOON);
  assert.equal(seen(s), 'c');
});

test('filters for who, age, distance and shared interests are respected', () => {
  const s = R.fresh();
  s.me = { tags: ['film'] };
  s.filters.show = ['w', 'x']; assert.equal(seen(s), 'ac');
  s.filters.show = ['w', 'm', 'x']; s.filters.min = 25; assert.equal(seen(s), 'bc');
  s.filters.max = 30; assert.equal(seen(s), 'c');
  s.filters.min = 18; s.filters.max = 60; s.filters.km = 10; assert.equal(seen(s), 'ab');
  s.filters.km = 100; s.filters.common = true; assert.equal(seen(s), 'ac');
});

test('starting the deck over brings back people without an answer, not matches or blocked people, and refunds nothing', () => {
  const s = R.fresh();
  s.likes = ['a'];
  R.send(s, 'a', NOON); R.send(s, 'b', NOON); R.pass(s, 'c', NOON); R.block(s, 'c');
  R.resetDeck(s);
  assert.equal(seen(s), 'b');
  assert.equal(R.left(s, NOON), 18);
});

test('shared interests come back in the other person\'s order', () => {
  assert.deepEqual(R.shared(['dogs', 'techno', 'film'], ['film', 'ramen', 'dogs']), ['film', 'dogs']);
  assert.deepEqual(R.shared([], ['film']), []);
});

/* ---------- safety ---------- */
test('blocking removes someone everywhere', () => {
  const s = R.fresh();
  s.likes = ['a', 'b'];
  R.send(s, 'a', NOON); R.say(s, 'a', 'them', 'Hi', NOON);
  R.block(s, 'a'); R.block(s, 'b');
  assert.deepEqual(s.matches, {});
  assert.deepEqual(s.chats, {});
  assert.deepEqual(s.likes, []);
  assert.equal(seen(s), 'c');
});

test('reporting keeps the reason and blocks the person', () => {
  const s = R.fresh();
  R.report(s, 'a', 'underage', NOON);
  assert.deepEqual(s.reports, [{ id: 'a', why: 'underage', at: NOON }]);
  assert.equal(seen(s), 'bc');
});

/* ---------- being shown first ---------- */
test('the boost is for Pro, lasts an hour and comes back after seven days', () => {
  const s = R.fresh();
  assert.deepEqual(R.boost(s, NOON), { ok: false, why: 'pro' });
  R.startPro(s, NOON);
  assert.deepEqual(R.boost(s, NOON), { ok: true });
  assert.equal(R.boostLeft(s, NOON + 20 * 60000), 40 * 60000);
  assert.equal(R.boostLeft(s, NOON + 60 * 60000), 0);
  assert.deepEqual(R.boost(s, at('2027-01-22T11:59:59')), { ok: false, why: 'wait' });
  assert.equal(R.nextBoost(s), at('2027-01-22T12:00:00'));
  assert.deepEqual(R.boost(s, at('2027-01-22T12:00:00')), { ok: true });
});

/* ---------- chat ---------- */
test('you can only write to people you matched with', () => {
  const s = R.fresh();
  assert.equal(R.say(s, 'p1', 'me', 'Hi', NOON), false);
  R.send(s, 'p1', NOON);
  assert.equal(R.say(s, 'p1', 'me', 'Hi', NOON), false);
  R.accept(s, 'p1', NOON);
  assert.equal(R.say(s, 'p1', 'me', '  Hi  ', NOON), true);
  assert.deepEqual(s.chats.p1, [{ from: 'me', text: 'Hi', at: NOON }]);
});

test('empty messages are not sent and very long ones are cut at 500 characters', () => {
  const s = R.fresh(); s.likes = ['p1']; R.send(s, 'p1', NOON);
  assert.equal(R.say(s, 'p1', 'me', '   ', NOON), false);
  R.say(s, 'p1', 'me', 'x'.repeat(900), NOON);
  assert.equal(s.chats.p1[0].text.length, 500);
});

test('the inbox lists new matches apart from conversations, newest first, with unread counts', () => {
  const s = R.fresh(); s.likes = ['a', 'b', 'c'];
  R.send(s, 'a', NOON); R.send(s, 'b', NOON + 1); R.send(s, 'c', NOON + 2);
  R.say(s, 'a', 'them', 'one', NOON + 10); R.say(s, 'a', 'them', 'two', NOON + 11);
  R.say(s, 'b', 'me', 'hey', NOON + 20);
  let box = R.inbox(s);
  assert.deepEqual(box.fresh, ['c']);
  assert.deepEqual(box.talks.map((t) => [t.id, t.last.text, t.unread]), [['b', 'hey', 0], ['a', 'two', 2]]);
  assert.equal(box.unread, 2);
  R.read(s, 'a');
  assert.equal(R.inbox(s).unread, 0);
});

/* ---------- two colours make a third ---------- */
const ch = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
test('colours mix the way paint does', () => {
  const [r1, g1, b1] = ch(R.mix('#45B9FF', '#FF86C8')); assert.ok(r1 > g1 && b1 > g1, 'blue and pink make purple');
  const [r2, g2, b2] = ch(R.mix('#FFCB2E', '#45B9FF')); assert.ok(g2 > r2 && g2 > b2, 'yellow and blue make green');
  const [r3, g3, b3] = ch(R.mix('#FF86C8', '#FFCB2E')); assert.ok(r3 > g3 && g3 > b3, 'pink and yellow make orange');
});
test('it does not matter whose colour comes first', () => {
  assert.match(R.mix('#FF6A4D', '#35D39A'), /^#[0-9A-F]{6}$/);
  assert.equal(R.mix('#FF6A4D', '#35D39A'), R.mix('#35D39A', '#FF6A4D'));
});

/* white text sits on the mixed colour, so it has to be readable on every pair */
test('white text is readable on every mix of two member colours', () => {
  const colours = Object.values(require('../js/config.js').colours);
  assert.ok(colours.length >= 2);
  const lum = (hex) => { const [r, g, b] = ch(hex).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  for (const a of colours) for (const b of colours) {
    const contrast = 1.05 / (lum(R.mix(a, b)) + 0.05);
    assert.ok(contrast >= 4.5, `${a} + ${b} = ${R.mix(a, b)} only reaches ${contrast.toFixed(2)}`);
  }
});
test('dark text is readable on every member colour', () => {
  const { colours, ink } = require('../js/config.js');
  const lum = (hex) => { const [r, g, b] = ch(hex).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  for (const c of Object.values(colours)) assert.ok((lum(c) + 0.05) / (lum(ink) + 0.05) >= 4.5, c);
});

test('unmatching ends the chat for good: they do not come back in the deck or in the list of likes', () => {
  const s = R.fresh();
  s.likes = ['a'];
  R.send(s, 'a', NOON); R.say(s, 'a', 'them', 'Hi', NOON);
  R.unmatch(s, 'a');
  assert.deepEqual(s.matches, {});
  assert.deepEqual(s.chats, {});
  assert.equal(R.inbox(s).unread, 0);
  assert.equal(seen(s), 'bc');
  R.resetDeck(s);
  assert.equal(seen(s), 'bc', 'also not after starting the deck over');
  assert.equal(R.accept(s, 'a', NOON + 10), false);
});
