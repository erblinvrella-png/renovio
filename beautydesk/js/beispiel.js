'use strict';
/* BeautyDesk – Beispiele zum Ausprobieren. Alle Personen, Nummern und Zahlen sind erfunden.
   Die Termine liegen immer passend zum heutigen Tag. Alles hier trägt b: 1 und lässt sich mit einem Tipp wieder entfernen. */
{
  const { heute, jetztMin, minuten, uhr, plusTage, klon, zwei } = BD, L = BD.logik;
  const LEUTE = 'Aylin Demir|1994-03-12,Lena Hoffmann|1991-07-28,Sophie Brandt|1988-11-03,Mia Keller|2001-05-17,Elif Kaya|1996-09-09,Julia Wagner|1985-02-21,Chiara Romano|1999-06-30,Nina Vogt|1979-04-05,Samira Haddad|1993-10-14,Laura Stein|1990-01-22,Elira Krasniqi|1998-08-08,Katharina Busch|1974-12-02,Fatima El Amrani|1987-05-29,Vanessa Koch|1995-03-03,Jana Lindner|1992-09-19,Melina Papadopoulos|1989-07-07,Paula Richter|1968-10-25,Zeynep Arslan|1997-02-11,Hannah Schulte|1983-06-16,Leonie Franke|2003-04-27,Bianca Moretti|1977-08-31,Alina Petrova|1996-11-20,Marie Dubois|1981-03-26,Tuğba Yıldız|1994-12-13,Greta Neumann|1959-05-08,Sina Albrecht|1990-09-02,Dilan Öztürk|2000-01-15,Franziska Maurer|1986-07-19,Ivana Kovač|1984-10-10,Carolin Weiß|1993-02-28,Noura Saleh|1991-06-06,Theresa Vogel|1965-11-11,Amelie Krüger|2002-08-23,Kübra Şahin|1995-04-18,Pia Zimmermann|1980-12-19,Olivia Nowak|1994-09-27,Selin Aydın|1989-01-09,Johanna Pfeiffer|1971-07-12,Rania Mansour|1992-10-03,Emma Lehmann|2004-02-07,Valentina Rossi|1987-08-14,Luisa Beck|1999-12-05,Sarah Horn|1993-11-29,Denise Fuchs|1988-04-12,Merve Kılıç|1997-06-17,Anna Schuster|1984-03-23,Lea Baumann|2000-09-08,Jasmina Hadžić|1990-05-30,Helin Yalçın|1998-01-26,Nele Petersen|1982-08-02'.split(',').map(z => z.split('|'));
  const NOTIZEN = { 0: 'Trinkt gern Cappuccino mit Hafermilch.', 3: 'Kommt oft fünf Minuten später.', 7: 'Mag es ruhig, bitte ohne Musik.', 11: 'Zahlt immer bar.', 13: 'Bringt manchmal ihre Schwester mit.', 17: 'Verlobungsfeier im Sommer.', 22: 'Möchte beim Termin am liebsten schlafen.' };
  const ACHTUNG = { lashes: ['Nur sensitiver Kleber', 'Pflasterallergie, Gelpads nehmen'], nails: ['Nur HEMA-freies Gel', 'Latexallergie'], haare: ['Keine Farbe mit PPD', 'Empfindliche Kopfhaut'], kosmetik: ['Keine Fruchtsäure', 'Rosazea, keine Hitze'] }, SONST = ['Duftstoffallergie', 'Empfindliche Haut'];
  /* Je Laden-Art: Stammbehandlungen als [Nummer in der Preisliste, alle wie viel Tage] und Vorlagen für „Was hast du gemacht?“. Die kleineren Arten teilen sich eine. */
  const STAMM = { lashes: [[2, 21], [2, 23], [1, 60], [2, 19], [3, 45]], nails: [[1, 24], [2, 26], [1, 22], [0, 70], [2, 21]], haare: [[0, 38], [3, 30], [1, 34], [5, 85], [4, 60]], kosmetik: [[0, 32], [1, 40], [0, 28], [2, 45], [1, 35]], pmu: [[3, 40], [0, 60], [4, 55], [5, 35], [1, 70]] }, UEBLICH = [[0, 30], [1, 45], [2, 28], [3, 60], [1, 35]];
  const MIT_KARTE = { lashes: [0, 1, 2], nails: [0, 1, 2], haare: [0, 1, 3, 4, 5] };
  const FARBEN = { nails: [['Kirschkern', '#7A0F2B'], ['Sorbet', '#F7A8B8'], ['Eiskaffee', '#C9A88F'], ['Salbeitee', '#9DB59A'], ['Nachthimmel', '#1C2340']], haare: [['Mokka', '#3B241C'], ['Honig', '#C98F4A'], ['Erdbeerblond', '#D08A63']] };
  const nagel = (f, d = 'uni', fin = 'glanz') => ({ f, d, fin, f2: '#FFFFFF' }), alle = n => Array(5).fill(n), foto = src => ({ art: 'foto', src });
  const KARTEN = {
    lashes: [['cat', 9, 13, 'D', '0.07', '3D', 'Links am Außenwinkel eine Stufe kürzer.', 'lashes-setzen'], ['natural', 8, 12, 'C', '0.10', '1:1', ''], ['doll', 9, 13, 'CC', '0.05', '4D', 'Hält bei ihr gut drei Wochen.'], ['wispy', 9, 13, 'C', '0.07', '2D', '', 'auge-natur'], ['open', 8, 11, 'CC', '0.07', '2D', '']].map(([stil, a, b, curl, staerke, volumen, notiz, bild]) => ({ art: 'lashes', stil, zonen: BD.stilZonen(stil, a, b), curl, staerke, volumen, farbe: 'Schwarz', notiz, vorher: null, nachher: bild ? foto(bild) : null })),
    nails: [['mandel', 'M', alle(nagel('#D1103F')), 'Beim nächsten Mal etwas kürzer.', 'nails-rot', 'nails-nude'], ['ballerina', 'L', alle(nagel('#FFFFFF', 'babyboomer')), ''], ['oval', 'S', alle(nagel('#F8DDE0')), 'Ringfinger rechts bricht leicht.', 'nails-milky'], ['mandel', 'L', alle(nagel('#F8DDE0', 'uni', 'chrome')), '', 'nails-glitzer'], ['squoval', 'M', alle(nagel('#DDB69F', 'uni', 'matt')), ''], ['mandel', 'M', [nagel('#F3759C'), nagel('#F3759C'), nagel('#F8DDE0', 'blumen'), nagel('#F3759C'), nagel('#F3759C')], '', 'nails-rosa']].map(([form, laenge, finger, notiz, b, v]) => ({ art: 'nails', form, laenge, finger, notiz, vorher: v ? foto(v) : null, nachher: b ? foto(b) : null })),
    haare: [['Lang', 'Wellig', 'balayage', '4/0', '9/3', '40 g 9/3, 9 %, 35 Minuten', '', 'haare-wellen'], ['Bob', 'Glatt', 'global', '7/43', '7/43', '50 g 7/43, 6 %, 35 Minuten', 'Pony nur ganz leicht kürzen.'], ['Mittel', 'Lockig', 'straehnen', '3/0', '8/0', '30 g 8/0, 9 %, 40 Minuten', ''], ['Long Bob', 'Wellig', 'balayage', '8/1', '10/1', '40 g 10/1, 3 %, 25 Minuten', '', 'haare-blond'], ['Sehr lang', 'Glatt', 'global', '6/7', '6/7', '60 g 6/7, 3 %, 20 Minuten', 'Spitzen alle acht Wochen.', 'haare-karamell']].map(([laenge, struktur, technik, ansatz, spitzen, rezept, notiz, bild]) => ({ art: 'haare', laenge, struktur, technik, ansatz, laengen: ansatz, spitzen, rezept, notiz, vorher: null, nachher: bild ? foto(bild) : null })),
    kosmetik: [['Mischhaut', { stirn: 'fettig', nase: 'fettig', wangeR: 'trocken', wangeL: 'trocken' }, 'Enzympeeling, Feuchtigkeitsmaske', ''], ['Empfindliche Haut', { wangeR: 'empfindlich', wangeL: 'empfindlich' }, 'Aloe-Ampulle, Kühlmaske', 'Nur lauwarmes Wasser.', 'kosmetik-pflege'], ['Trockene Haut', { augen: 'faeltchen', wangeR: 'trocken', wangeL: 'trocken' }, 'Hyaluron, Ultraschall', ''], ['Fettige Haut', { stirn: 'unrein', kinn: 'unrein' }, 'Ausreinigen, Tonerde', 'In vier Wochen wiederholen.']].map(([hauttyp, zonen, mittel, notiz, bild]) => ({ art: 'kosmetik', hauttyp, zonen, mittel, notiz, vorher: null, nachher: bild ? foto(bild) : null }))
  };

  /* Ohne Zeichnung: nur eigene Angaben, eine Notiz und vielleicht ein Foto */
  const NOTIZ = ['Nächstes Mal 15 Minuten mehr einplanen.', '', 'Wieder genauso, sie war sehr zufrieden.', '', 'Mag es ruhig und etwas wärmer.'], BILD = { makeup: 'makeup-lippen', pmu: 'auge-natur', braut: 'haare-braut' };
  const karten = art => KARTEN[art] || NOTIZ.map((notiz, i) => ({ art, notiz, vorher: null, nachher: BILD[art] && !(i % 2) ? foto(BILD[art]) : null }));
  const TEXTE = { Foundation: ['2N1 Sand', '1W2 Elfenbein', '3C2 Honig'], Stellen: ['Beine und Achseln', 'Nur Beine', 'Arme'], Pigment: ['Mokka', 'Taupe', 'Haselnuss'], 'Hochzeit am': ['12. Juni', '28. August', '4. September'], Womit: ['Muster 3', 'Wie beim letzten Mal', 'Etwas feiner als sonst'] };
  /* Was bei einer Kundin unter „Achtung“ steht, passt zur Angabe: nur sensitiver Kleber heißt auch hier sensitiv */
  const eigen = (S, k, n) => S.felder.filter(f => f.art === k._art).map((f, j) => { const l = f.wahl.length ? f.wahl : TEXTE[f.name]; return { id: f.id, name: f.name, text: l.find(w => k.achtung.toLowerCase().includes(w.toLowerCase())) || l[(n + j) % l.length] }; });

  BD.mitBeispielen = (arten, name, sparte) => {
    const S = BD.neuerLaden(arten, name, sparte), H = heute(), b = 1; let z = 2027, nr = 1;       // fester Startwert: überall dieselben Beispiele
    const rnd = () => (z = (z * 1103515245 + 12345) % 2147483648) / 2147483648;
    S.beispiel = H;
    S.kundinnen = LEUTE.map(([name, geb], i) => { const art = arten[i % arten.length], [nr, tage] = (STAMM[art] || UEBLICH)[i % 5]; return { id: 'bk' + i, name, tel: `0176 040690${zwei(i)}`, geb: i === 2 ? (plusTage(H, 1).endsWith('02-29') ? '1992' : geb.slice(0, 4)) + plusTage(H, 1).slice(4) : geb, achtung: i % 9 === 4 ? (ACHTUNG[art] || SONST)[i % 2] : '', notiz: NOTIZEN[i] || '', seit: plusTage(H, -160 - i * 9), b, _art: art, _did: art + nr, _nr: nr, _tage: tage, _da: -165 + Math.round(rnd() * tage) - tage }; });

    /* Tag für Tag: Wer am längsten überfällig ist, kommt als Nächste */
    for (let n = -155; n <= 34; n++) {
      const datum = plusTage(H, n), zeiten = L.oeffnung(S, datum); if (!zeiten) continue;
      const wieViele = n === 0 ? 4 : n < 0 ? 2 + (rnd() < .6) - (rnd() < .2) : n < 8 ? 2 + (rnd() < .5) : n < 20 ? 1 + (rnd() < .5) : 1; let ab = zeiten[0] + (n && rnd() < .5 ? 60 : 0);
      for (let i = 0; i < wieViele; i++) {
        const k = S.kundinnen.map(k => [k, (n - k._da) / k._tage]).filter(x => x[1] > (n === 0 ? .4 : .7)).sort((x, y) => y[1] - x[1])[0]?.[0]; if (!k) break;
        const d = L.finde(S, 'dienste', k._did); if (ab + d.dauer > zeiten[1]) break;
        S.termine.push({ id: 'bt' + nr++, kid: k.id, dids: [d.id], was: d.name, art: d.art, datum, von: uhr(ab), dauer: d.dauer, preis: d.preis, mid: 'm1', status: 'offen', zahlung: null, karte: null, b });
        k._da = n; ab += d.dauer + (n === 0 ? [0, 45, 0][i] || 0 : Math.floor(rnd() * 4) * 30); ab = Math.ceil(ab / 15) * 15;
      }
    }
    /* Drei waren länger nicht da */
    { const l = S.kundinnen.filter(k => !S.termine.some(t => t.kid === k.id && t.datum >= H)).slice(0, 3).map(k => k.id); S.termine = S.termine.filter(t => !l.includes(t.kid) || t.datum < plusTage(H, -60)); }
    const fertig = S.termine.filter(L.vorbei);
    fertig.forEach((t, i) => {
      /* Von heute ist der letzte noch nicht kassiert, damit man es einmal ausprobieren kann */
      if (t.datum === H && i === fertig.length - 1 && i && fertig[i - 1].datum === H) return;
      if (t.datum < plusTage(H, -9) && i % 31 === 17) { t.status = 'fehlte'; return; }
      t.status = 'fertig'; t.zahlung = { datum: t.datum, womit: rnd() < .55 ? 'karte' : 'bar', betrag: t.preis };
    });
    S.kundinnen.forEach((k, i) => { const l = karten(k._art), ab = Math.floor(i / arten.length) + 1;
      if (MIT_KARTE[k._art]?.includes(k._nr) ?? true) fertig.filter(t => t.kid === k.id && t.status === 'fertig').slice(-2).forEach((t, n) => { t.karte = { ...klon(l[(ab - n) % l.length]), eigen: eigen(S, k, ab - n) }; });
      ['_art', '_did', '_nr', '_tage', '_da'].forEach(x => { delete k[x]; });
    });
    for (let n = 0; n < 6; n++) { const m = BD.plusMonate(H.slice(0, 7), -n); [['05', 'Miete', -480], ['11', 'Material', -(78 + n * 9)], ['19', 'Pflegeöl verkauft', 14.9], ['24', 'Material', -(46 + n * 7.5)]].forEach(([t, was, betrag], i) => { if (`${m}-${t}` <= H && `${m}-${t}` >= plusTage(H, -155)) S.buchungen.push({ id: `bb${n}-${i}`, datum: `${m}-${t}`, was, betrag, b }); }); }

    /* Auch die Extras sind gefüllt. Hier ohne rnd(), damit Termine und Geld dieselben bleiben. */
    fertig.filter(t => t.zahlung).forEach((t, i) => { if (i % 4 === 1) t.zahlung.trinkgeld = [2, 5, 3][i % 3]; });
    S.material = BD.VORRAT[arten[0]].map((name, i) => ({ id: 'bm' + i, name, menge: [1, 6, 3, 0, 24, 4, 2][i], ab: [1, 2, 1, 1, 6, 1, 1][i], b }));
    S.gutscheine = [[40, 50, 'Sabine'], [21, 75, 'Nora'], [6, 100, '']].map(([vor, wert, name], i) => ({ id: 'bg' + i, nr: 101 + i, am: plusTage(H, -vor), wert, rest: wert, name, b }));
    S.gutscheine.forEach((g, i) => S.buchungen.push({ id: 'bbg' + i, datum: g.am, was: `Gutschein ${g.nr} verkauft`, betrag: g.wert, gutschein: g.id, b }));
    /* Der zweite Gutschein ist schon zum Teil eingelöst */
    { const g = S.gutscheine[1], t = fertig.find(t => t.zahlung && t.datum > g.am && t.datum < H && t.preis < g.wert); if (t) { t.zahlung = { datum: t.datum, womit: 'gutschein', betrag: 0, gutschein: { id: g.id, betrag: t.preis } }; g.rest -= t.preis; } }
    /* Zwei Stempelkarten sind gerade voll, die anderen waren es schon einmal */
    Object.assign(S.stempel, { ziel: 6, seit: plusTage(H, -165), b }); S.kundinnen.filter(k => L.stempel(S, k.id).voll).slice(2).forEach(k => { k.belohnt = 6; }); S.haken = { am: H, ids: S.aufgaben.filter(a => a.wann === 'auf').slice(0, 2).map(a => a.id) };
    S.farben = Object.entries(FARBEN).filter(([art]) => arten.includes(art)).flatMap(([art, l]) => l.map(([name, f], i) => ({ id: `bf${art}${i}`, art, name, f, b })));
    return S;
  };
}
