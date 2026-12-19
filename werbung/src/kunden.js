/* Zeitleiste des Kunden-Werbevideos. seek(t) setzt jedes Bild allein aus t (Sekunden). */
(function () {
  'use strict';
  var Z = window.Zeit, E = Z.ease, f = Z.fenster;
  var DAUER = 20;
  var GEWERKE = ['Elektro', 'Sanitär', 'Heizung', 'Maler', 'Bodenarbeiten', 'Fliesen', 'Dach', 'Trockenbau', 'Schreiner', 'Garten', 'Umzug'];

  function $(id) { return document.getElementById(id); }
  function alle(sel, wurzel) { return Array.prototype.slice.call((wurzel || document).querySelectorAll(sel)); }
  function px(n) { return n.toFixed(2) + 'px'; }

  function rgb(hex) { var n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function farbe(a, b, p) {
    var x = rgb(a), y = rgb(b);
    return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(Z.mix(x[i], y[i], p)); }).join(',') + ')';
  }

  /* Zeilen eines Blocks gleiten nacheinander aus ihrer Maske nach oben. */
  function zeilen(el, t, start, dauer, versatz) {
    alle('.z', el).forEach(function (z, i) {
      var p = f(t, start + i * versatz, dauer, E.outExpo);
      z.style.transform = 'translateY(' + ((1 - p) * 110).toFixed(2) + '%)';
    });
  }

  var szenen = [];
  function seek(t) { for (var i = 0; i < szenen.length; i++) szenen[i](t); }

  /* Hintergrund: zwei langsam wandernde rote Lichter, am Ende der warme Verlauf der App. */
  szenen.push(function (t) {
    $('lichtA').style.transform = 'translate(' + px(Math.sin(t * 0.5) * 70) + ',' + px(Math.cos(t * 0.4) * 45 - 45) + ')';
    $('lichtB').style.transform = 'translate(' + px(Math.cos(t * 0.45) * 60) + ',' + px(Math.sin(t * 0.35) * 50) + ')';
    $('hero').style.opacity = f(t, 16.9, 0.7, E.inOutCubic);
  });

  /* Szene 1: drei Fragen, die Gewerke wechseln. */
  /* Beim Wechsel laufen alte und neue Zeile gemeinsam wie eine Walze: ein = aus der vorigen Frage. */
  var FRAGEN = [
    { el: 'f1', ico: 'icoFliesen', chip: 'Fliesen', ein: 0.05, aus: 1.10 },
    { el: 'f2', ico: 'icoLampe', chip: 'Elektro', ein: 1.10, aus: 2.15 },
    { el: 'f3', ico: 'icoRolle', chip: 'Maler', ein: 2.15, aus: 3.20 }
  ];
  var WALZE = 0.45, VERSATZ = 0.05;
  var reihe = $('reihe');
  reihe.innerHTML = GEWERKE.map(function (g) { return '<span class="chip">' + g + '</span>'; }).join('');
  var chips = alle('.chip', reihe);
  function chipLinks(name) { return chips[GEWERKE.indexOf(name)].offsetLeft; }

  szenen.push(function (t) {
    var raus = f(t, 3.2, 0.3, E.inCubic);
    $('s1').style.opacity = 1 - raus;
    $('s1').style.transform = 'translateY(' + px(-120 * raus) + ')';

    FRAGEN.forEach(function (fr, i) {
      var el = $(fr.el);
      el.style.opacity = f(t, fr.ein, 0.3) * (1 - f(t, fr.aus, 0.3, E.inCubic));
      alle('.z', el).forEach(function (z, j) {
        var rein = i === 0 ? f(t, fr.ein + j * 0.06, 0.5, E.outExpo) : f(t, fr.ein + j * VERSATZ, WALZE, E.inOutCubic);
        var raus = f(t, fr.aus + j * VERSATZ, WALZE, E.inOutCubic);
        z.style.transform = 'translateY(' + ((1 - rein) * 125 - raus * 125).toFixed(2) + '%)';
      });

      var naechste = FRAGEN[i + 1], weg = naechste ? f(t, naechste.ein, 0.15) : 0;
      var pop = i === 0 ? 1 : f(t, fr.ein, 0.45, E.outBack);
      var ico = $(fr.ico);
      ico.style.opacity = (i === 0 ? 1 : f(t, fr.ein, 0.12)) * (1 - weg);
      ico.style.transform = 'scale(' + (0.55 + 0.45 * pop).toFixed(4) + ') rotate(' + ((1 - pop) * -14).toFixed(2) + 'deg)';
    });

    /* Chip-Reihe gleitet zum aktiven Gewerk, der aktive Chip wird rot. */
    var x = 90 - chipLinks(FRAGEN[0].chip);
    for (var k = 1; k < FRAGEN.length; k++) {
      var p = f(t, FRAGEN[k].ein - 0.05, 0.5, E.inOutCubic);
      x = Z.mix(x, 90 - chipLinks(FRAGEN[k].chip), p);
    }
    reihe.style.transform = 'translateX(' + px(x) + ')';
    chips.forEach(function (c) { c.style.background = ''; c.style.borderColor = ''; c.style.color = ''; });
    FRAGEN.forEach(function (fr, i) {
      var naechste = FRAGEN[i + 1];
      var a = (i === 0 ? 1 : f(t, fr.ein, 0.25)) * (naechste ? 1 - f(t, naechste.ein, 0.2) : 1);
      if (a <= 0) return;
      var c = chips[GEWERKE.indexOf(fr.chip)];
      c.style.background = farbe('#17181c', '#ef4a43', a);
      c.style.borderColor = farbe('#2b2c33', '#ef4a43', a);
      c.style.color = farbe('#f4f1ee', '#ffffff', a);
    });
  });

  /* Szene 5: Logo, Slogan, Handlungsaufforderung. */
  szenen.push(function (t) {
    var logo = f(t, 17.2, 0.6);
    $('logo').style.opacity = logo;
    $('logo').style.transform = 'translateY(' + px(40 * (1 - logo)) + ') scale(' + (0.94 + 0.06 * logo).toFixed(4) + ')';

    $('slogan').style.opacity = f(t, 17.5, 0.45);
    zeilen($('slogan'), t, 17.5, 0.6, 0.1);

    var text = f(t, 17.8, 0.4);
    $('ctaText').style.opacity = text;
    $('ctaText').style.transform = 'translateY(' + px(24 * (1 - text)) + ')';

    var knopf = f(t, 17.85, 0.55, E.outBack), puls = t > 18.8 ? Math.sin((t - 18.8) * Math.PI * 1.6) * 0.022 : 0;
    $('cta').style.opacity = f(t, 17.85, 0.3);
    $('cta').style.transform = 'scale(' + (0.8 + 0.2 * knopf + puls).toFixed(4) + ')';
  });

  window.DAUER = DAUER;
  window.seek = seek;
  window.bereit = Promise.all([document.fonts.load('800 80px Manrope'), document.fonts.ready]).then(function () { seek(0); });

  /* Vorschau im Browser: ?t=12.5 hält an, ?render=1 spielt nicht ab, sonst Endlosschleife. */
  var q = new URLSearchParams(location.search);
  if (q.has('t')) window.bereit.then(function () { seek(parseFloat(q.get('t')) || 0); });
  else if (!q.has('render')) window.bereit.then(function () {
    var start = performance.now();
    (function bild(jetzt) { seek(((jetzt - start) / 1000) % DAUER); requestAnimationFrame(bild); })(start);
  });
})();
