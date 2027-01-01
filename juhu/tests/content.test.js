'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const T = require('../js/text.js');
const S = require('../js/sample.js');
const CFG = require('../js/config.js');

const holes = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
const filled = (s) => typeof s === 'string' && s.trim().length > 0;

test('every text exists in English and German with the same placeholders', () => {
  const en = Object.keys(T.en).sort(), de = Object.keys(T.de).sort();
  assert.ok(en.length > 100);
  assert.deepEqual(de.filter((k) => !T.en[k]), [], 'only in German');
  assert.deepEqual(en.filter((k) => !T.de[k]), [], 'only in English');
  for (const k of en) {
    assert.ok(filled(T.en[k]) && filled(T.de[k]), k);
    assert.equal(holes(T.de[k]), holes(T.en[k]), `placeholders of "${k}"`);
  }
});

test('everyone in the preview is an adult with a picture, a portrait and complete texts in both languages', () => {
  assert.ok(S.people.length > CFG.freePerDay, 'enough people to reach the daily limit');
  for (const p of S.people) {
    assert.ok(p.age >= 18, p.id);
    assert.ok(CFG.colours[p.colour], `${p.id}: colour ${p.colour}`);
    assert.ok(['w', 'm', 'x'].includes(p.g), p.id);
    for (const t of p.tags) assert.ok(S.tags[t], `${p.id}: unknown interest ${t}`);
    for (const f of [...p.photos, p.disc]) assert.ok(fs.existsSync(path.join(__dirname, '..', f)), `${p.id}: ${f} is missing`);
    for (const lang of ['en', 'de']) {
      const x = p[lang];
      assert.ok(filled(x.job) && filled(x.bio) && filled(x.ask), `${p.id} ${lang}`);
      assert.ok(x.answers.length === 2 && x.answers.every(filled), `${p.id} ${lang}: answers`);
      assert.ok(x.replies.length >= 3 && x.replies.every(filled), `${p.id} ${lang}: replies`);
    }
    for (const q of p.prompts) assert.ok(S.prompts[q] && filled(S.prompts[q].en) && filled(S.prompts[q].de), `${p.id}: prompt ${q}`);
  }
  assert.equal(new Set(S.people.map((p) => p.id)).size, S.people.length, 'ids are unique');
});

test('in every room only people who are there speak, in both languages', () => {
  const ids = S.people.map((p) => p.id);
  assert.ok(S.rooms.length >= 5);
  for (const r of S.rooms) {
    assert.ok(CFG.colours[r.colour] && filled(r.en) && filled(r.de), r.id);
    for (const id of r.people) assert.ok(ids.includes(id), `${r.id}: ${id}`);
    for (const [who, en, de] of r.talk) assert.ok(r.people.includes(who) && filled(en) && filled(de), `${r.id}: ${who} "${en}"`);
    assert.ok(r.replies.length >= 2 && r.replies.every(([who, en, de]) => r.people.includes(who) && filled(en) && filled(de)), r.id);
  }
});

test('every interest has a name in both languages', () => {
  for (const [k, v] of Object.entries(S.tags)) assert.ok(filled(v.en) && filled(v.de), k);
});

test('texts use real typographic quotes and apostrophes', () => {
  const bad = [];
  const look = (where, x) => { if (typeof x === 'string') { if (/['"]/.test(x)) bad.push(where + ': ' + x); } else if (x && typeof x === 'object') Object.keys(x).forEach((k) => look(where + '.' + k, x[k])); };
  look('text', T);
  ['tags', 'prompts', 'people', 'rooms', 'guest'].forEach((k) => look(k, S[k]));
  assert.deepEqual(bad, []);
  assert.match(T.en.name_title, /What\u2019s/);
  assert.match(T.en.chat_nudge, /\u201c\{ask\}\u201d/);
  assert.match(T.de.chat_nudge, /\u201e\{ask\}\u201c/);
});

test('the name of the app comes from the settings, not from the texts', () => {
  const name = require('../js/config.js').name;
  ['en', 'de'].forEach((l) => Object.keys(T[l]).filter((k) => !/^(match_word|re_juhu)$/.test(k)).forEach((k) => assert.ok(!T[l][k].includes(name), l + '.' + k + ' contains ' + name)));
});
