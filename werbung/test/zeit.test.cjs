'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const Z = require(path.join(__dirname, '..', 'src', 'zeit.js'));

test('klemm begrenzt auf 0 bis 1', () => {
  assert.equal(Z.klemm(-1), 0);
  assert.equal(Z.klemm(2), 1);
  assert.equal(Z.klemm(0.3), 0.3);
  assert.equal(Z.klemm(5, 0, 3), 3);
});

test('mix mischt linear', () => {
  assert.equal(Z.mix(10, 20, 0), 10);
  assert.equal(Z.mix(10, 20, 1), 20);
  assert.equal(Z.mix(10, 20, 0.25), 12.5);
});

test('jede Kurve beginnt bei 0 und endet bei 1', () => {
  for (const [name, f] of Object.entries(Z.ease)) {
    assert.ok(Math.abs(f(0)) < 1e-9, name + '(0)');
    assert.ok(Math.abs(f(1) - 1) < 1e-9, name + '(1)');
  }
  assert.equal(Z.ease.outCubic(0.5), 0.875);
  assert.deepEqual(Object.keys(Z.ease).sort(), ['inCubic', 'inOutCubic', 'linear', 'outBack', 'outCubic', 'outExpo']);
});

test('fenster ist 0 davor, 1 danach und dazwischen geglättet', () => {
  assert.equal(Z.fenster(1, 2, 1), 0);
  assert.equal(Z.fenster(3, 2, 1), 1);
  assert.equal(Z.fenster(2.5, 2, 1, Z.ease.linear), 0.5);
  assert.equal(Z.fenster(2, 2, 0), 1);
  assert.equal(Z.fenster(1.99, 2, 0), 0);
});

test('sichtbar blendet ein und wieder aus', () => {
  assert.equal(Z.sichtbar(0.9, 1, 3, 0.5), 0);
  assert.equal(Z.sichtbar(2.9, 1, 3, 0.5), 1);
  assert.equal(Z.sichtbar(3.6, 1, 3, 0.5), 0);
});

test('tippen schreibt Zeichen für Zeichen', () => {
  assert.equal(Z.tippen('Köln', 0, 1, 1), '');
  assert.equal(Z.tippen('Köln', 1, 1, 1), '');
  assert.equal(Z.tippen('Köln', 1.5, 1, 1), 'Kö');
  assert.equal(Z.tippen('Köln', 2, 1, 1), 'Köln');
  assert.equal(Z.tippen('Köln', 5, 1, 1), 'Köln');
});

test('zaehler zählt vergangene Zeitpunkte', () => {
  const z = [9, 9.9, 10.8];
  assert.equal(Z.zaehler(8, z), 0);
  assert.equal(Z.zaehler(9, z), 1);
  assert.equal(Z.zaehler(9.5, z), 1);
  assert.equal(Z.zaehler(11, z), 3);
});
