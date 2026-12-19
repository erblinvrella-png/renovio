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

  /* Szenen 2–4: Überschriften rollen wie eine Walze, Unterzeilen blenden ein. */
  var TITEL = [
    { el: 't2', ein: 3.35, aus: 8.1, erst: true },
    { el: 't3', ein: 8.1, aus: 13.1 },
    { el: 't4', ein: 13.1, aus: 16.7 }
  ];
  var HUB = 330; /* px, höher als der höchste Titelblock: alter und neuer Titel treffen sich nie */
  szenen.push(function (t) {
    TITEL.forEach(function (ti) {
      var el = $(ti.el);
      el.style.opacity = f(t, ti.ein, 0.3) * (1 - f(t, ti.aus, 0.3, E.inCubic));
      var rein = ti.erst ? f(t, ti.ein, 0.6, E.outExpo) : f(t, ti.ein, WALZE, E.inOutCubic);
      var raus = f(t, ti.aus, WALZE, E.inOutCubic);
      el.querySelector('.z').style.transform = 'translateY(' + px((1 - rein) * HUB - raus * HUB) + ')';
    });
    $('mark').style.setProperty('--s', f(t, 4.0, 0.5, E.inOutCubic).toFixed(4));
    [['u3', 8.5, 13.1], ['u4', 13.5, 16.7]].forEach(function (u) {
      var ein = f(t, u[1], 0.4), aus = f(t, u[2], 0.25, E.inCubic);
      $(u[0]).style.opacity = ein * (1 - aus);
      $(u[0]).style.transform = 'translateY(' + px(18 * (1 - ein)) + ')';
    });
  });

  /* Handy mit nachgebauter App. */
  function aktiv(box, an) {
    box.style.borderColor = an ? '#ef4a43' : '';
    box.style.boxShadow = an ? '0 0 0 1px #ef4a43' : '';
  }
  function feld(boxId, wertId, text, t, start, dauer) {
    var box = $(boxId), wert = Z.tippen(text, t, start, dauer), an = t >= start - 0.1 && t < start + dauer + 0.2;
    $(wertId).textContent = wert;
    box.querySelector('.ph').style.opacity = wert ? 0 : 1;
    box.querySelector('.cursor').style.opacity = an ? 1 : 0;
    aktiv(box, an);
  }
  function druck(id, t, start) {
    var d = f(t, start, 0.1) * (1 - f(t, start + 0.15, 0.12));
    $(id).style.transform = 'scale(' + (1 - 0.05 * d).toFixed(4) + ')';
    $(id).style.filter = d > 0 ? 'brightness(' + (1 - 0.18 * d).toFixed(3) + ')' : '';
  }
  function toast(id, t, ein, aus) {
    $(id).style.opacity = f(t, ein, 0.2) * (1 - f(t, aus, 0.25, E.inCubic));
    $(id).style.transform = 'translateX(-50%) translateY(' + px(10 * (1 - f(t, ein, 0.3))) + ')';
  }
  function blase(id, t, start) {
    var p = f(t, start, 0.45, E.outBack);
    $(id).style.opacity = f(t, start, 0.2);
    $(id).style.transform = 'translateY(' + px(14 * (1 - p)) + ') scale(' + (0.9 + 0.1 * p).toFixed(4) + ')';
  }
  var ANKUNFT = [9.0, 9.9, 10.8];

  szenen.push(function (t) {
    /* steigt auf, schwebt leicht, fällt am Ende heraus */
    var auf = f(t, 3.5, 0.75, E.outExpo), ab = f(t, 16.8, 0.5, E.inCubic);
    $('handy').style.transform = 'translateY(' + px((1 - auf) * 1400 + ab * 1500 + Math.sin(t * 1.3) * 4 * auf) + ')';

    /* Szene 2: Auftrag einstellen */
    feld('fTitel', 'wTitel', 'Bad neu fliesen', t, 4.45, 0.8);
    var gewerk = f(t, 5.35, 0.15);
    $('gewerkLeer').style.opacity = 1 - gewerk;
    $('gewerkWert').style.opacity = gewerk;
    aktiv($('fGewerk'), t >= 5.25 && t < 5.55);
    feld('fOrt', 'wOrt', 'Köln', t, 5.6, 0.3);
    feld('fText', 'wText', 'Boden und Wände im Bad neu fliesen.', t, 6.0, 0.65);
    druck('senden', t, 6.75);
    var zu = f(t, 6.95, 0.4, E.inCubic);
    $('blatt').style.transform = 'translateY(' + (zu * 110).toFixed(3) + '%)';
    $('dunkel').style.opacity = 1 - f(t, 6.95, 0.4);
    toast('toast1', t, 6.95, 7.9);

    /* Szene 3: Anfragen kommen an */
    var n = Z.zaehler(t, ANKUNFT);
    $('anzahl').textContent = '(' + n + ')';
    $('glocke').textContent = String(n);
    $('glocke').style.opacity = n > 0 ? 1 : 0;
    $('glocke').style.transform = 'scale(' + (n > 0 ? 1.5 - 0.5 * f(t, ANKUNFT[n - 1], 0.35, E.outBack) : 1).toFixed(4) + ')';
    $('leer').style.opacity = 1 - f(t, ANKUNFT[0], 0.2);
    var gedimmt = f(t, 13.65, 0.3);
    ['k1', 'k2', 'k3'].forEach(function (id, i) {
      var p = f(t, ANKUNFT[i], 0.5, E.outBack);
      $(id).style.opacity = f(t, ANKUNFT[i], 0.25) * (i > 0 ? 1 - 0.55 * gedimmt : 1);
      $(id).style.transform = 'translateX(' + px(40 * (1 - p)) + ') scale(' + (0.96 + 0.04 * p).toFixed(4) + ')';
    });
    var rollen = 52.5 * f(t, ANKUNFT[1] - 0.05, 0.5, E.inOutCubic) + 52.5 * f(t, ANKUNFT[2] - 0.05, 0.5, E.inOutCubic);
    $('auftragInhalt').style.transform = 'translateY(' + px(-rollen) + ')';

    /* Szene 4: annehmen und chatten */
    druck('k1annehmen', t, 13.45);
    var an = f(t, 13.65, 0.25);
    $('k1offen').style.opacity = 1 - an;
    $('k1an').style.opacity = an;
    $('k1knoepfe').style.opacity = 1 - an;
    $('k1chat').style.opacity = an;
    toast('toast2', t, 13.75, 14.5);
    druck('k1chatknopf', t, 14.45);
    var wechsel = f(t, 14.65, 0.4, E.inOutCubic);
    $('vChat').style.transform = 'translateX(' + (100 * (1 - wechsel)).toFixed(3) + '%)';
    $('vAuftrag').style.transform = 'translateX(' + (-28 * wechsel).toFixed(3) + '%)';
    $('vAuftrag').style.opacity = 1 - 0.6 * wechsel;
    blase('b1', t, 15.05);
    blase('b2', t, 15.7);
    blase('b3', t, 16.2);
    alle('i', $('b3')).forEach(function (punkt, i) {
      punkt.style.transform = 'translateY(' + px(-4 * Math.max(0, Math.sin(t * 7 - i * 0.9))) + ')';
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
