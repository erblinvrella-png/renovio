/* Zeit-Helfer für die Werbevideos: reine Funktionen von t (Sekunden), ohne Uhr. */
(function (root) {
  'use strict';

  function klemm(x, a, b) {
    if (a === undefined) a = 0;
    if (b === undefined) b = 1;
    return x < a ? a : x > b ? b : x;
  }

  function mix(a, b, p) { return a + (b - a) * p; }

  var C1 = 1.70158, C3 = C1 + 1;
  var ease = {
    linear: function (p) { return p; },
    inCubic: function (p) { return p * p * p; },
    outCubic: function (p) { return 1 - Math.pow(1 - p, 3); },
    inOutCubic: function (p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; },
    outExpo: function (p) { return p >= 1 ? 1 : 1 - Math.pow(2, -10 * p); },
    outBack: function (p) { return 1 + C3 * Math.pow(p - 1, 3) + C1 * Math.pow(p - 1, 2); }
  };

  function anteil(t, start, dauer) {
    if (!(dauer > 0)) return t >= start ? 1 : 0;
    return klemm((t - start) / dauer);
  }

  function fenster(t, start, dauer, e) {
    var p = anteil(t, start, dauer);
    if (p <= 0) return 0;
    if (p >= 1) return 1;
    return (e || ease.outCubic)(p);
  }

  function sichtbar(t, ein, aus, d, e) {
    if (d === undefined) d = 0.35;
    return fenster(t, ein, d, e) * (1 - fenster(t, aus, d, e));
  }

  function tippen(text, t, start, dauer) {
    var z = Array.from(text);
    return z.slice(0, Math.floor(z.length * anteil(t, start, dauer) + 1e-9)).join('');
  }

  function zaehler(t, zeiten) {
    return zeiten.filter(function (z) { return z <= t; }).length;
  }

  var Zeit = { klemm: klemm, mix: mix, ease: ease, fenster: fenster, sichtbar: sichtbar, tippen: tippen, zaehler: zaehler };
  if (typeof module === 'object' && module.exports) module.exports = Zeit;
  else root.Zeit = Zeit;
})(typeof self !== 'undefined' ? self : this);
