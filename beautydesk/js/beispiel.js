'use strict';
/* BeautyDesk – Beispielstudio. Alle Personen, Zahlen und Bewertungen sind erfunden.
   Die Termine werden immer passend zum heutigen Datum erzeugt, damit der Kalender lebt. */
{
  const { heute, feiertag, jetztMin, minuten, uhr, plusTage, plusMonate, wochentag, summe, klon, DIENSTE, EXTRAS, FORMULARE, PAKETE, stilZonen } = BD;

  /* Vorname, Nachname, Geburtstag, Hautton, Augen, regelmäßige Behandlungen (Kürzel:Tage), Besonderheit: x = kein neuer Termin, -n = seit n Tagen nicht da */
  const LEUTE = `Aylin|Demir|1994-03-12|2|Braun|l3:21 b2:42
Lena|Hoffmann|1991-07-28|0|Blau|n2:26
Sophie|Brandt|1988-11-03|1|Grün|h3:112 h1:56
Mia|Keller|2001-05-17|1|Blau|l3:21 n3:28
Elif|Kaya|1996-09-09|2|Braun|n2:24 b1:28
Julia|Wagner|1985-02-21|1|Grau|h2:38 h1:60
Chiara|Romano|1999-06-30|2|Braun|l3:20
Nina|Vogt|1979-04-05|0|Blau|k1:35
Samira|Haddad|1993-10-14|3|Braun|l3:19 h1:70|x
Laura|Stein|1990-01-22|1|Grün|n3:28
Elira|Krasniqi|1998-08-08|1|Braun|l3:21
Katharina|Busch|1974-12-02|0|Blau|h2:35 k2:42
Fatima|El Amrani|1987-05-29|3|Braun|l4:49 h1:80
Vanessa|Koch|1995-03-03|1|Grau|n2:25 l3:21
Jana|Lindner|1992-09-19|0|Blau|h1:49
Melina|Papadopoulos|1989-07-07|2|Braun|b2:42 n2:27
Paula|Richter|1968-10-25|0|Grau|k1:30
Zeynep|Arslan|1997-02-11|2|Braun|l3:20 n3:30
Hannah|Schulte|1983-06-16|1|Blau|h4:92 h1:90
Leonie|Franke|2003-04-27|0|Grün|n2:28|x
Bianca|Moretti|1977-08-31|2|Braun|h2:40
Alina|Petrova|1996-11-20|1|Blau|l3:22 n2:22
Marie|Dubois|1981-03-26|1|Grün|k3:40
Tuğba|Yıldız|1994-12-13|2|Braun|n2:24
Greta|Neumann|1959-05-08|0|Blau|h1:63|x
Sina|Albrecht|1990-09-02|1|Grau|b1:28
Dilan|Öztürk|2000-01-15|2|Braun|l3:21
Franziska|Maurer|1986-07-19|0|Grün|h3:120 k1:45
Ivana|Kovač|1984-10-10|1|Braun|n5:42 n3:30
Carolin|Weiß|1993-02-28|0|Blau|l4:56
Noura|Saleh|1991-06-06|3|Braun|b3:30
Theresa|Vogel|1965-11-11|0|Grau|h1:42
Amelie|Krüger|2002-08-23|1|Blau|n2:27
Kübra|Şahin|1995-04-18|2|Braun|l3:22 b1:35
Pia|Zimmermann|1980-12-19|1|Grün|h2:45
Lara|Winkler|1998-03-30|0|Blau|n4:35|x
Michelle|Braun|1996-05-05|4|Braun|l3:21|x
Olivia|Nowak|1994-09-27|1|Blau|n2:26 h1:75
Selin|Aydın|1989-01-09|2|Braun|k2:38
Johanna|Pfeiffer|1971-07-12|0|Grau|h1:56
Rania|Mansour|1992-10-03|3|Braun|l3:24
Emma|Lehmann|2004-02-07|0|Grün|n3:33
Valentina|Rossi|1987-08-14|2|Braun|h6:150 h1:75
Luisa|Beck|1999-12-05|1|Grau|b2:45
Sarah|Horn|1993-11-29|1|Blau|n1:200
Denise|Fuchs|1988-04-12|0|Grau|n2:26|-64
Natalie|Jung|1995-06-24|1|Grün|l3:21|-52
Ronja|Peters|1990-10-17|0|Blau|h1:50|-83`;

  /* Weitere Kundinnen: Geburtstag, Typ und Rhythmus werden dazu gewürfelt */
  const WEITERE = 'Merve Kılıç,Anna Schuster,Lea Baumann,Jasmina Hadžić,Carla Fernández,Helin Yalçın,Miriam Goldmann,Nele Petersen,Fiona Huber,Derya Aslan,Klara Engel,Linh Pham,Stella Karras,Maren Dietrich,Büşra Taş,Linda Osei,Tamara Jovanović,Svenja Kruse,Romy Hartmann,Layla Nasser,Edona Berisha,Judith Arnold,Malin Berg,Gizem Tekin,Teresa Simon,Aleyna Korkmaz,Viktoria Lange,Nadine Graf,Ella Sommerfeld,Yara Hamdan,Britta Thiel,Ceyda Acar,Rebecca Otto,Milena Stanić,Dana Böhm,Ines Carvalho,Shirin Rahimi,Lotta Winter,Ayla Doğan,Merle Voss,Oksana Lysenko,Tara Schmitt'.split(',');
  const MUSTER = ['l3:21 b1:35', 'n2:25 h1:56', 'l3:21 n2:26', 'h1:42 n3:28', 'h2:38 h1:60', 'n2:27 b1:30', 'l3:20 b2:42', 'h3:110 n2:28', 'k1:32 h1:63', 'l3:22 h1:56', 'n2:24 h1:63', 'b2:45 n3:30', 'h4:90 h1:49', 'k2:45 l3:21', 'h2:35 k1:42'];

  const EIGEN = {
    Aylin: { allergien: ['Cyanacrylat-Kleber (nur Sensitive verwenden)'], styles: ['Cat Eye', 'Dunkel und dicht'], notiz: 'Trinkt gern Cappuccino mit Hafermilch. Möchte beim Termin am liebsten schlafen.' },
    Lena: { styles: ['Mandelform', 'Klassisches Rot'], notiz: 'Arbeitet am Computer, Nägel nicht länger als M.' },
    Sophie: { styles: ['Weicher Verlauf', 'Beach Waves'], notiz: 'Hochzeit im Sommer. Probetermin für die Hochsteckfrisur ansprechen.' },
    Elif: { allergien: ['HEMA in Gel und Acryl'], styles: ['Babyboomer'], notiz: 'Nur HEMA-freies Gel aus dem oberen Schrank.' },
    Nina: { allergien: ['Duftstoffe'], styles: ['Natürliche Haut'], notiz: 'Mag es ruhig, bitte ohne Musik.' },
    Katharina: { allergien: ['PPD in Haarfarbe'], styles: ['Kühle Töne'], notiz: 'Vor jeder Farbe Hauttest machen, 48 Stunden vorher.' },
    Mia: { styles: ['Wispy', 'Milky Nails'], notiz: 'Kommt oft fünf Minuten später, hat immer den Hund dabei.' },
    Valentina: { allergien: ['Nussöle'], styles: ['Glatt und glänzend'], notiz: '' },
    Luisa: { allergien: ['Schwarzes Henna'], styles: ['Soft Brows'], notiz: '' },
    Vanessa: { styles: ['Glamourös', 'French'], notiz: 'Bucht Nägel und Lashes gern am selben Tag.' },
    Paula: { styles: ['Entspannung'], notiz: 'Kommt mit dem Rad. Bekommt gern Proben für zu Hause.' },
    Zeynep: { styles: ['Doll Eye'], notiz: 'Verlobungsfeier im Frühjahr.' },
    Selin: { styles: ['Glow'], notiz: '' }
  };

  const lack = n => BD.LACKE.find(l => l[0] === n)[1];
  const N = (f, d = 'uni', fin = 'glanz', f2 = '#FFFFFF') => ({ f: lack(f), d, fin, f2: f2.startsWith('#') ? f2 : lack(f2) });
  const SETS = [
    ['mandel', 'M', [N('Lippenstift'), N('Lippenstift'), N('Lippenstift', 'herzen', 'glanz', 'Milky Rosé'), N('Lippenstift'), N('Lippenstift')], 'Rot mit kleinen Herzen'],
    ['ballerina', 'L', [N('Schneeweiß', 'french'), N('Schneeweiß', 'french'), N('Schneeweiß', 'babyboomer'), N('Schneeweiß', 'babyboomer', 'glitzer'), N('Schneeweiß', 'french')], 'French und Babyboomer'],
    ['mandel', 'M', [N('Milky Rosé'), N('Milky Rosé'), N('Milky Rosé', 'schleife', 'glanz', 'Lippenstift'), N('Milky Rosé'), N('Milky Rosé')], 'Milky mit roter Schleife'],
    ['stiletto', 'L', [N('Cherry Cola', 'uni', 'cateye'), N('Cherry Cola', 'uni', 'cateye'), N('Silber', 'uni', 'chrome'), N('Cherry Cola', 'uni', 'glitzer'), N('Cherry Cola', 'uni', 'cateye')], 'Cherry Cola Cat-Eye'],
    ['squoval', 'S', [N('Puder'), N('Milky Rosé', 'blumen'), N('Puder'), N('Milky Rosé', 'blumen'), N('Puder')], 'Zarte Blüten'],
    ['oval', 'S', [N('Butter'), N('Butter'), N('Schneeweiß', 'punkte', 'glanz', 'Honig'), N('Butter'), N('Butter')], 'Butter mit Punkten'],
    ['mandel', 'L', [N('Lippenstift', 'aura', 'glanz', 'Flamingo'), N('Lippenstift', 'aura', 'glanz', 'Flamingo'), N('Lippenstift', 'aura', 'glanz', 'Milky Rosé'), N('Lippenstift', 'aura', 'glanz', 'Flamingo'), N('Lippenstift', 'aura', 'glanz', 'Flamingo')], 'Aura in Rot und Pink'],
    ['ballerina', 'M', [N('Nude Latte'), N('Nude Latte', 'marmor'), N('Espresso', 'uni', 'matt'), N('Nude Latte', 'marmor'), N('Nude Latte')], 'Latte mit Marmor'],
    ['mandel', 'M', [N('Rosegold', 'uni', 'chrome'), N('Rosegold', 'uni', 'chrome'), N('Rosegold', 'uni', 'chrome'), N('Rosegold', 'uni', 'chrome'), N('Rosegold', 'uni', 'chrome')], 'Rosegold Chrome'],
    ['oval', 'M', [N('Flieder'), N('Babyblau'), N('Flieder', 'strass'), N('Babyblau'), N('Flieder')], 'Pastell mit Strass']
  ];
  const HAARE = [['Lang', 'Wellig', 'balayage', '4/0', '6/0', '9/3', '4/0', [['6/0', 30], ['9/3', 40]], 6, 35], ['Bob', 'Glatt', 'global', '7/43', '7/43', '7/43', '6/0', [['7/43', 50], ['7/0', 10]], 6, 35], ['Mittel', 'Lockig', 'straehnen', '3/0', '4/0', '8/0', '3/0', [['8/0', 30]], 9, 40], ['Long Bob', 'Wellig', 'ansatz', '3/0', '8/1', '10/1', '4/0', [['8/1', 40], ['10/1', 20]], 3, 25], ['Sehr lang', 'Glatt', 'gloss', '5/0', '6/7', '6/7', '5/0', [['6/7', 60]], 1.9, 20], ['Pixie', 'Glatt', 'global', '10/1', '10/1', '10/8', '7/0', [['10/1', 40]], 9, 35], ['Mittel', 'Glatt', 'ansatz', '5/5', '5/5', '5/5', '5/0', [['5/5', 45]], 6, 35], ['Lang', 'Lockig', 'global', '4/0', '4/0', '5/0', '4/0', [], 0, 0]];

  BD.beispielDaten = () => {
    let z = 20261;                                             // fester Startwert: gleiche Beispiele auf jedem Gerät
    const rnd = () => { z = (z + 0x6D2B79F5) | 0; let t = Math.imul(z ^ (z >>> 15), 1 | z); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const wahl = a => a[Math.floor(rnd() * a.length)], H = heute(), W = wochentag(H), tagein = n => plusTage(H, n);
    const zeit = (tage, von, bis, sa) => { const w = Array(7).fill(null); tage.forEach(t => { w[t] = t === 6 ? sa : [von, bis]; }); w[W] = [von, bis]; return w; };
    const team = [
      { id: 'm1', name: 'Mila Sommer', rolle: 'Inhaberin', bereiche: ['lashes', 'brows', 'kosmetik'], zeiten: zeit([2, 3, 4, 5, 6], '09:00', '17:00', ['09:00', '14:00']), rechte: ['alleTermine', 'kundinnen', 'finanzen', 'preise', 'lager'], chefin: true, aktiv: true },
      { id: 'm2', name: 'Dilara Aksoy', rolle: 'Nageldesignerin', bereiche: ['nails'], zeiten: zeit([3, 5, 6], '10:00', '18:00', ['09:00', '14:00']), rechte: ['kundinnen', 'lager'], aktiv: true },
      { id: 'm3', name: 'Jasmin Roth', rolle: 'Friseurin', bereiche: ['haare'], zeiten: zeit([4, 6], '09:00', '17:00', ['09:00', '14:00']), rechte: ['alleTermine', 'kundinnen'], aktiv: true }
    ];
    const dienste = klon(DIENSTE), D = id => dienste.find(d => d.id === id), person = d => team.find(p => p.bereiche.includes(D(d).bereich));

    /* ---------- Kundinnen ---------- */
    const mehr = WEITERE.map((n, i) => { const [vor, ...nach] = n.split(' '); return [vor, nach.join(' '), `${1966 + Math.floor(rnd() * 39)}-${BD.zwei(1 + Math.floor(rnd() * 12))}-${BD.zwei(1 + Math.floor(rnd() * 28))}`, wahl([0, 0, 1, 1, 2, 3]), wahl(['Braun', 'Braun', 'Blau', 'Grün', 'Grau']), MUSTER[i % MUSTER.length]].join('|'); });
    const kundinnen = [...LEUTE.split('\n'), ...mehr].map((zeile, i) => {
      const [vor, nach, geb, haut, auge, abos, besonders] = zeile.split('|'), e = EIGEN[vor] || {};
      return { id: 'k' + (i + 1), vor, nach, geb, tel: i < 24 ? `0171 39200${BD.zwei(i + 11)}` : `0176 040690${BD.zwei(i - 14)}`, mail: '', insta: i % 4 === 3 ? '' : `@${BD.klein(vor)}.${BD.klein(nach).replace(/ /g, '').slice(0, 5)}.beispiel`.replace(/ı/g, 'i'), seit: plusTage(H, -190 - Math.floor(rnd() * 700)), notiz: e.notiz ?? '', allergien: e.allergien || [], styles: e.styles || [], haut: +haut, auge, profile: {}, _abos: abos.split(' ').map(a => { const [did, t] = a.split(':'); return { did, tage: +t }; }), _x: besonders || '', _seit: i >= 48 && i % 6 === 2 ? 5 + Math.floor(rnd() * 38) : 185 };
    });
    const K = vor => kundinnen.find(k => k.vor === vor);
    [['Chiara', 1], ['Marie', 2], ['Rania', 9], ['Olivia', 17]].forEach(([v, n]) => { K(v).geb = K(v).geb.slice(0, 4) + tagein(n).slice(4); if (K(v).geb.endsWith('02-29')) K(v).geb = K(v).geb.slice(0, 4) + '-02-28'; });

    /* ---------- Termine ---------- */
    const termine = [], voll = {}; let nr = 1;
    const urlaube = [{ id: 'u1', mid: 'm3', von: tagein(12), bis: tagein(17), grund: 'Urlaub' }, { id: 'u2', mid: 'm2', von: tagein(8), bis: tagein(8), grund: 'Fortbildung' }];
    const lege = (kid, did, datum, von, x = {}) => {
      const d = D(did), p = person(did), extras = x.extras || [], dauer = d.dauer + summe(extras, e => EXTRAS.find(y => y.id === e).dauer), preis = d.preis + summe(extras, e => EXTRAS.find(y => y.id === e).preis);
      (voll[p.id + datum] ||= []).push([minuten(von), minuten(von) + dauer]);
      const t = { id: 't' + nr++, kid, did, extras, mid: p.id, datum, von, dauer, preis, status: 'bestaetigt', anzahlung: null, zahlung: null, notiz: x.notiz || '', online: !!x.online, seit: plusTage(datum, -10) };
      if (d.anzahlung) t.anzahlung = { betrag: Math.round(preis * .25 / 5) * 5, am: x.ohneAnzahlung ? null : plusTage(datum, -7) > H ? H : plusTage(datum, -7) };
      termine.push(t); return t;
    };
    const suche = (did, tag, dauer = D(did).dauer) => {
      const p = person(did);
      for (const v of [0, 1, -1, 2, -2, 3, -3]) {
        const datum = tagein(tag + v), a = p.zeiten[wochentag(datum)];
        if (tag + v === 0 || !a || (tag > 0 && tag + v < 0) || urlaube.some(u => u.mid === p.id && u.von <= datum && u.bis >= datum)) continue;
        if (feiertag(datum) || wochentag(datum) === 0) continue;              // geschlossen, außer heute
        const frei = []; for (let m = minuten(a[0]); m + dauer <= minuten(a[1]); m += 30) if (!(voll[p.id + datum] || []).some(([x, y]) => m < y && m + dauer > x)) frei.push(uhr(m));
        if (frei.length) return [datum, wahl(frei.slice(0, 7))];
      }
      return null;
    };
    const HEUTE = [['Mia', 'l3', '09:00'], ['Melina', 'b2', '10:30'], ['Aylin', 'l2', '11:45', { extras: ['x1'] }], ['Selin', 'k2', '15:00'], ['Lena', 'n2', '10:00', { extras: ['x5'] }], ['Sarah', 'n1', '12:15', { extras: ['x4'] }], ['Vanessa', 'n3', '15:15'], ['Jana', 'h1', '09:30'], ['Sophie', 'h3', '11:00', { extras: ['x7'], notiz: 'Etwas heller als beim letzten Mal, Ansatz dunkel lassen.' }], ['Julia', 'h2', '15:00']];
    HEUTE.forEach(([v, d, u, x]) => lege(K(v).id, d, H, u, x));
    kundinnen.forEach(k => k._abos.forEach(({ did, tage }) => {
      const ende = k._x === 'x' ? -Math.round(tage * (.95 + rnd() * .5)) : +k._x ? +k._x : 36, hatHeute = HEUTE.some(h => h[0] === k.vor && D(h[1]).bereich === D(did).bereich);
      const anker = hatHeute ? 0 : ende > 0 ? Math.floor(rnd() * tage) + 1 : ende;
      if (anker > 0 && anker <= 36) { const s = suche(did, anker); if (s) lege(k.id, did, ...s, { ohneAnzahlung: rnd() < .3 }); }
      for (let t = hatHeute ? -tage : ende > 0 ? anker - tage : ende; t > -k._seit; t -= tage + Math.floor(rnd() * 5) - 2) {
        const erst = t - tage < -k._seit && did === 'l3', wer = erst ? 'l2' : did, extra = rnd() < .16 ? wahl(EXTRAS.filter(x => x.bereich === D(did).bereich)) : null, s = t < 0 ? suche(wer, t, D(wer).dauer + (extra?.dauer || 0)) : null;
        if (s) lege(k.id, wer, ...s, { extras: extra ? [extra.id] : [] });
      }
    }));
    termine.sort(BD.logik.nachZeit);
    kundinnen.forEach(k => { if (k._seit < 185) k.seit = termine.find(t => t.kid === k.id && t.datum < H)?.datum || H; });
    const arten = ['Karte', 'Karte', 'Bar', 'Bar', 'Karte', 'Überweisung'];
    termine.forEach(t => {
      const vorbei = t.datum < H || (t.datum === H && minuten(t.von) + t.dauer <= jetztMin()); if (!vorbei) return;
      const w = rnd();
      if (t.datum < H && w < .035) { t.status = 'noshow'; return; }
      if (t.datum < H && w < .075) { t.status = 'abgesagt'; if (t.anzahlung) t.anzahlung.am = null; return; }
      t.status = 'fertig';
      t.zahlung = { betrag: BD.logik.rest(t), trinkgeld: rnd() < .38 ? wahl([2, 3, 5, 5, 8, 10]) : 0, art: wahl(arten), am: t.datum };
    });
    /* Drei offene Rechnungen und ein paar Online-Anfragen */
    const fertig = termine.filter(t => t.status === 'fertig' && t.datum < H && t.datum > tagein(-20));
    [2, Math.floor(fertig.length / 2), fertig.length - 3].forEach(i => { if (fertig[i]) fertig[i].zahlung = null; });
    let anfragen = 0; termine.filter(t => t.datum > H).forEach((t, i) => { if (i % 5 === 2 && anfragen < 3) { t.status = 'ausstehend'; t.online = true; anfragen++; } });

    /* ---------- Behandlungsprofile ---------- */
    const stile = ['cat', 'doll', 'natural', 'open', 'wispy', 'squirrel'], alsProfil = {
      l: k => { const stil = wahl(stile), vol = wahl(['1:1', '2D', '3D', '4D', '5D']), von = wahl([8, 9, 9]); return { lashes: { stil, zonen: stilZonen(stil, von, von + wahl([3, 4, 5])), curl: wahl(['C', 'CC', 'D', 'D', 'L']), staerke: vol === '1:1' ? wahl(['0.12', '0.15']) : +vol[0] < 4 ? '0.07' : '0.05', volumen: vol, farbe: wahl(['Schwarz', 'Schwarz', 'Schwarz', 'Braun']), unterlid: rnd() < .25, kleber: 'Sensitive Black, 2 Sekunden', produkte: ['a1', 'a2', 'a4'], notiz: '' } }; },
      n: () => { const [form, laenge, finger] = wahl(SETS); return { nails: { form, laenge, finger: klon(finger), produkte: ['b1', 'b3'], notiz: '' } }; },
      h: () => { const [laenge, struktur, technik, ansatz, laengen, spitzen, natur, rezept, ox, dauer] = wahl(HAARE); return { haare: { laenge, struktur, technik, ansatz, laengen, spitzen, natur, grau: wahl([0, 0, 10, 20]), rezept: rezept.map(([nuance, g]) => ({ nuance, g })), ox, oxG: summe(rezept, r => r[1]) * 2, dauer, zustand: wahl(['Gesund', 'Trockene Spitzen', 'Coloriert']), schnitt: '', produkte: ['c2'], notiz: '' } }; },
      b: () => ({ brows: { form: wahl(['weich', 'hoch', 'gerade', 'schwung']), fuelle: wahl(['mittel', 'voll', 'mittel', 'fein']), farbe: wahl(['Mittelbraun', 'Dunkelbraun', 'Hellbraun', 'Schwarzbraun']), technik: wahl(['lamination', 'tint', 'henna']), mass: { laenge: wahl([48, 50, 52]), hoehe: wahl([8, 9, 10]), abstand: wahl([28, 30, 32]) }, dauer: 8, produkte: ['d1'], notiz: '' } }),
      k: () => ({ kosmetik: { hauttyp: wahl(['Mischhaut', 'Trockene Haut', 'Empfindliche Haut']), zonen: { stirn: wahl(['fettig', 'normal']), nase: wahl(['fettig', 'unrein']), wangeR: wahl(['trocken', 'empfindlich']), wangeL: wahl(['trocken', 'empfindlich', 'pigment']), kinn: wahl(['unrein', 'normal']), augen: wahl(['faeltchen', 'normal', 'trocken']) }, ablauf: [['Reinigung', 10, 'Milde Reinigungsmilch'], ['Peeling', 8, 'Enzympeeling'], ['Ausreinigung', 20, ''], ['Maske', 15, 'Hyaluron'], ['Pflege und Sonnenschutz', 7, 'LSF 50']].map(([text, min, produkt]) => ({ text, min, produkt })), heim: 'Morgens LSF 50, abends milde Creme ohne Duftstoffe.', produkte: [], notiz: '' } })
    };
    kundinnen.forEach(k => {
      k._abos.forEach(({ did }) => Object.assign(k.profile, alsProfil[did[0]](k)));
      Object.entries(k.profile).forEach(([b, p]) => { const l = termine.filter(t => t.kid === k.id && D(t.did).bereich === b && t.status === 'fertig' && t.datum < H); p.datum = l.at(-1)?.datum || tagein(-30); p.verlauf = l.length > 2 ? [{ ...klon(alsProfil[{ lashes: 'l', nails: 'n', haare: 'h', brows: 'b', kosmetik: 'k' }[b]](k)[b]), datum: l.at(-3).datum }] : []; });
    });
    Object.assign(K('Aylin').profile.lashes, { stil: 'cat', zonen: [9, 10, 11, 12, 13, 14, 13], curl: 'D', staerke: '0.05', volumen: '4D', farbe: 'Schwarz', notiz: 'Linkes Auge steht etwas tiefer, dort außen 1 mm länger. Nur Sensitive-Kleber.' });
    Object.assign(K('Mia').profile.lashes, { stil: 'wispy', zonen: stilZonen('wispy', 8, 12), curl: 'CC', staerke: '0.07', volumen: '3D' });
    [['Lena', 0], ['Mia', 2], ['Vanessa', 1], ['Sarah', 6], ['Elif', 1]].forEach(([v, i]) => { const [form, laenge, finger] = SETS[i]; K(v).profile.nails = { ...(K(v).profile.nails || { produkte: ['b1', 'b3'], verlauf: [], datum: tagein(-26) }), form, laenge, finger: klon(finger), notiz: v === 'Lena' ? 'Ringfinger rechts ist empfindlich, wenig feilen.' : '' }; });
    { const [laenge, struktur, technik, ansatz, laengen, spitzen, natur, rezept, ox, dauer] = HAARE[0]; Object.assign(K('Sophie').profile.haare, { laenge, struktur, technik, ansatz, laengen, spitzen, natur, rezept: rezept.map(([nuance, g]) => ({ nuance, g })), ox, oxG: 140, dauer, schnitt: 'Spitzen 2 cm, vorne lange Stufen', notiz: 'Zieht am Hinterkopf schnell warm, mit 9/3 abmattieren.' }); }

    /* ---------- Geld, Lager, Bindung ---------- */
    const ausgaben = []; let an = 1; const aus = (datum, art, text, betrag) => { if (datum <= H && datum > tagein(-186)) ausgaben.push({ id: 'a' + an++, datum, art, text, betrag }); };
    for (let i = 0; i < 7; i++) {
      const m = plusMonate(H.slice(0, 7), -i);
      aus(m + '-01', 'Miete', 'Ladenmiete', 890); aus(m + '-05', 'Strom und Wasser', 'Abschlag', 118); aus(m + '-10', 'Versicherung', 'Betriebshaftpflicht', 64); aus(m + '-15', 'Software', 'BeautyDesk Premium', 29.99); aus(m + '-27', 'Gehälter', 'Dilara und Jasmin, Teilzeit', 3150);
      aus(`${m}-${BD.zwei(3 + Math.floor(rnd() * 4))}`, 'Material', wahl(['Wimpern und Kleber', 'Gele und Feilen', 'Haarfarben']), 90 + Math.round(rnd() * 130)); aus(`${m}-${BD.zwei(17 + Math.floor(rnd() * 9))}`, 'Material', wahl(['Nachbestellung Pflege', 'Folien und Handschuhe', 'Gellacke neue Farben']), 60 + Math.round(rnd() * 120));
      if (i % 2) aus(`${m}-${BD.zwei(12)}`, 'Werbung', 'Flyer und Anzeige', 75); if (i === 2) aus(m + '-20', 'Weiterbildung', 'Kurs Wispy-Technik', 340);
    }
    ausgaben.sort((x, y) => x.datum < y.datum ? 1 : -1);
    const La = (id, bereich, name, bestand, min, einheit, preis, lieferant) => ({ id, bereich, name, bestand, min, einheit, preis, lieferant });
    const lager = [La('a1', 'lashes', 'Volumenwimpern 0.05 D, Mix 8 bis 15 mm', 3, 4, 'Boxen', 14.9, 'Lash-Großhandel'), La('a2', 'lashes', 'Wimpernkleber Sensitive 5 ml', 1, 2, 'Flaschen', 32, 'Lash-Großhandel'), La('a3', 'lashes', 'Classic-Wimpern 0.15 C', 6, 3, 'Boxen', 12.5, 'Lash-Großhandel'), La('a4', 'lashes', 'Gelpads', 46, 20, 'Paar', .45, 'Lash-Großhandel'), La('a5', 'lashes', 'Remover-Creme', 2, 1, 'Dosen', 11.9, 'Lash-Großhandel'),
      La('b1', 'nails', 'Aufbaugel Milky, HEMA-frei', 2.5, 2, 'Dosen', 24.5, 'Nail-Depot'), La('b2', 'nails', 'Gellack Lippenstift', 1, 1, 'Flaschen', 9.9, 'Nail-Depot'), La('b3', 'nails', 'Versiegelung Hochglanz', 3, 2, 'Flaschen', 13.5, 'Nail-Depot'), La('b4', 'nails', 'Feilen 100/180', 38, 25, 'Stück', .6, 'Nail-Depot'), La('b5', 'nails', 'Nagelöl Mandel', 7, 3, 'Flaschen', 4.2, 'Nail-Depot'),
      La('c1', 'haare', 'Blondierpulver 500 g', 1.4, 1, 'Dosen', 19.8, 'Friseurbedarf Süd'), La('c2', 'haare', 'Oxidant 6 %, 1 Liter', 1, 2, 'Flaschen', 6.9, 'Friseurbedarf Süd'), La('c3', 'haare', 'Haarfarbe 7/43', 5, 3, 'Tuben', 8.4, 'Friseurbedarf Süd'), La('c4', 'haare', 'Alufolie, Zuschnitte', 180, 100, 'Blatt', .04, 'Friseurbedarf Süd'),
      La('d1', 'brows', 'Lamination-Set', 9, 5, 'Sachets', 3.8, 'Lash-Großhandel'), La('d2', 'brows', 'Henna Mittelbraun', 4, 2, 'Kapseln', 2.9, 'Lash-Großhandel'), La('d3', 'kosmetik', 'Fruchtsäure 30 %', 1.6, 1, 'Flaschen', 28, 'Kosmetik-Kontor')];
    const G = (id, code, wert, rest, von, fuer, n, gruss, verlauf = []) => ({ id, code, wert, rest, von, fuer, gruss, gekauft: tagein(n), bis: `${+tagein(n).slice(0, 4) + 3}-12-31`, verlauf });
    const gutscheine = [G('g1', 'ROSE-7K4M', 100, 100, 'Thomas Brandt', 'Sophie', -7, 'Frohe Weihnachten, gönn dir was.'), G('g2', 'LACK-2PX9', 50, 11, 'Petra Hoffmann', 'Lena', -38, 'Zum neuen Job!', [{ am: tagein(-26), betrag: 39 }]), G('g3', 'GLOW-5TR8', 89, 89, 'Studio-Verkauf', 'Marie', -15, ''), G('g4', 'WIMP-9QA3', 60, 0, 'Deniz Kaya', 'Elif', -80, 'Alles Liebe zum Geburtstag', [{ am: tagein(-52), betrag: 26 }, { am: tagein(-24), betrag: 34 }])];
    const letzter = (v, b) => termine.filter(t => t.kid === K(v).id && t.status === 'fertig' && t.datum < H && (!b || D(t.did).bereich === b)).at(-1);
    const Bw = (id, v, b, sterne, text, antwort = '', zeigen = true) => { const t = letzter(v, b); return { id, kid: K(v).id, tid: t?.id || null, did: t?.did || DIENSTE[0].id, sterne, text, antwort, datum: t ? (plusTage(t.datum, 1) > H ? H : plusTage(t.datum, 1)) : tagein(-20), zeigen }; };
    const bewertungen = [Bw('r1', 'Aylin', 'lashes', 5, 'Die Lashes halten bei mir drei Wochen und sehen immer noch ordentlich aus. Mila fragt jedes Mal nach, ob ich den Kleber gut vertragen habe.', 'Danke dir, Aylin. Bis zum nächsten Mal!'), Bw('r2', 'Lena', 'nails', 5, 'Genau das Rot, das ich wollte. Dilara arbeitet ruhig und sehr sauber.'), Bw('r3', 'Hannah', 'haare', 5, 'Die Strähnen sind weich verlaufen, nichts wirkt streifig.'), Bw('r4', 'Paula', 'kosmetik', 4, 'Die Behandlung war super, nur das Parken vor dem Laden ist schwierig.', 'Hinter dem Haus sind zwei Plätze für dich frei, klingel einfach kurz durch.'), Bw('r5', 'Zeynep', 'lashes', 5, 'Endlich ein Mapping, das zu meinen Augen passt.'), Bw('r6', 'Tuğba', 'nails', 4, 'Schöne Form, hat nur etwas länger gedauert als geplant.', '', false), Bw('r7', 'Luisa', 'brows', 5, 'Meine Brauen sitzen jeden Morgen, ohne dass ich etwas machen muss.')].sort((a, b) => a.datum < b.datum ? 1 : -1);
    const warteliste = [{ id: 'w1', kid: K('Noura').id, did: 'l2', mid: '', zeit: 'nachmittag', notiz: 'Vor dem Familienfest', seit: tagein(-3) }, { id: 'w2', kid: K('Emma').id, did: 'n2', mid: '', zeit: 'abend', notiz: '', seit: tagein(-2) }, { id: 'w3', kid: K('Carolin').id, did: 'h1', mid: '', zeit: '', notiz: 'Flexibel, wohnt nebenan', seit: tagein(-1) }];
    /* Fast alle haben ihr Formular schon ausgefüllt, nur die neueste Kundin und ein paar andere nicht */
    const vorlagen = klon(FORMULARE), ausgefuellt = []; let en = 1;
    const wuensche = { lashes: ['Etwas länger als beim letzten Mal', 'Natürlich, nicht zu schwer', 'Ein Cat Eye für den Urlaub', 'Bitte leicht, ich trage eine Brille'], nails: ['Kurz und pflegeleicht', 'Gern mit French', 'Kräftiges Rot', 'Etwas Glitzer am Ringfinger'], haare: ['Länge behalten, nur die Spitzen', 'Ein wärmerer Ton', 'Grauen Ansatz abdecken', 'Mehr Volumen am Oberkopf'], kosmetik: ['Weniger Rötungen', 'Mehr Feuchtigkeit', 'Feinere Poren', 'Einfach mal abschalten'] };
    const unterschrift = () => { let x = 6, d = 'M6 40'; for (let i = 0; i < 7; i++) { const h = 6 + rnd() * 26, w = 10 + rnd() * 8; d += `C${Math.round(x + w * .2)} ${Math.round(40 - h * 1.2)} ${Math.round(x + w * .7)} ${Math.round(40 - h)} ${Math.round(x + w)} ${Math.round(38 + rnd() * 8)}`; x += w; } return d; };
    kundinnen.forEach((k, i) => { if (k.vor === 'Sarah' || i % 13 === 7) return; vorlagen.filter(v => k._abos.some(a => D(a.did).bereich === v.bereich) || (v.id === 'f5' && i % 3 < 2)).forEach(v => {
      const erster = termine.find(t => t.kid === k.id && (!v.bereich || D(t.did).bereich === v.bereich) && t.datum < H);
      ausgefuellt.push({ id: 'e' + en++, vid: v.id, kid: k.id, datum: erster?.datum || tagein(-30), antworten: v.fragen.map(f => f.art === 'text' ? (f.hinweis === 'direkt' ? k.allergien.join(', ') : f.zweck === 'wunsch' ? wuensche[v.bereich]?.[(i * 5 + 2) % 6] || '' : '') : v.id === 'f5' || /Hauttest/.test(f.t) ? (rnd() < .85 ? 'ja' : 'nein') : f.hinweis && k.allergien.length ? 'ja' : rnd() < .08 ? 'ja' : 'nein'), unterschrift: unterschrift(), name: `${k.vor} ${k.nach}` });
    }); });

    kundinnen.forEach(k => { delete k._abos; delete k._x; delete k._seit; });

    /* ---------- Galerie ---------- */
    const foto = src => ({ art: 'foto', src: `bilder/${src}.jpg` }), Gal = (i, kat, titel, bild, x = {}) => ({ id: 'b' + i, kat, titel, bild, vorher: x.vorher || null, kid: x.v ? K(x.v).id : '', did: x.did || '', datum: tagein(x.n ?? -i * 3), fav: !!x.fav });
    const lashNach = v => ({ art: 'auge', p: { ...klon(K(v).profile.lashes), haut: K(v).haut, auge: K(v).auge, verlauf: undefined } }), hp = (i, haut = 1) => { const [laenge, struktur, technik, ansatz, laengen, spitzen] = HAARE[i]; return { art: 'haare', p: { laenge, struktur, technik, ansatz, laengen, spitzen, haut } }; }, np = (i, haut) => { const [form, laenge, finger] = SETS[i]; return { art: 'hand', p: { form, laenge, finger: klon(finger), haut } }; };
    const galerie = [
      Gal(1, 'Vorher-Nachher', 'Cat Eye 4D für Aylin', lashNach('Aylin'), { vorher: { ...lashNach('Aylin'), natur: true }, v: 'Aylin', did: 'l2', n: -21, fav: true }),
      Gal(2, 'Eigene Arbeiten', 'Rot mit Schriftzug', foto('nails-rot'), { fav: true, did: 'n2' }), Gal(3, 'Frisuren', 'Lange Wellen mit Balayage', foto('haare-wellen'), { fav: true, did: 'h3' }), Gal(4, 'Nageldesigns', 'Rosé auf Pink', foto('nails-rosa'), { did: 'n1' }), Gal(5, 'Eigene Arbeiten', 'Kühles Blond, weich gestuft', foto('haare-blond'), { did: 'h4' }),
      Gal(6, 'Vorher-Nachher', 'Balayage für Sophie', hp(0), { vorher: { art: 'haare', p: { laenge: 'Lang', struktur: 'Glatt', technik: 'global', ansatz: '4/0', laengen: '4/0', spitzen: '5/0', haut: 1 } }, v: 'Sophie', did: 'h3', n: -112 }),
      Gal(7, 'Nageldesigns', 'Cherry Cola Cat-Eye', np(3, 2)), Gal(8, 'Lash-Inspiration', 'Volumen setzen, Pads und Mapping', foto('lashes-setzen'), { did: 'l2' }), Gal(9, 'Nageldesigns', 'Milky mit French', foto('nails-milky'), { fav: true }), Gal(10, 'Frisuren', 'Hochzeit, halb offen mit Haarschmuck', foto('haare-braut'), { did: 'h5' }), Gal(11, 'Brows und Kosmetik', 'Pflege mit Blüten', foto('kosmetik-pflege'), { did: 'k1' }),
      Gal(12, 'Nageldesigns', 'Milky mit roter Schleife', np(2, 1)), Gal(13, 'Eigene Arbeiten', 'Glitzer und Flieder', foto('nails-glitzer')), Gal(14, 'Frisuren', 'Karamell mit Lockenstab', foto('haare-karamell'), { did: 'h3' }), Gal(15, 'Lash-Inspiration', 'Naturwimpern vor dem Lifting', foto('auge-natur')), Gal(16, 'Nageldesigns', 'Schwarz und Schildpatt', foto('nails-dunkel')), Gal(17, 'Nageldesigns', 'Farbwirbel', foto('nails-bunt')), Gal(18, 'Brows und Kosmetik', 'Roller und Öl', foto('kosmetik-roller')), Gal(19, 'Eigene Arbeiten', 'Nude, kurz und natürlich', foto('nails-nude')), Gal(20, 'Lash-Inspiration', 'Wispy für Mia', lashNach('Mia'), { v: 'Mia' })
    ];

    /* ---------- Bereich der App-Besitzerin ---------- */
    const St = (i, name, ort, inhaberin, paket, status, monate, kundinnen, n) => ({ id: 's' + i, name, ort, inhaberin, paket, status, seit: plusTage(H, -monate * 30 - i), kundinnen, aktiv: tagein(-n), testBis: status === 'test' ? tagein(n + 2) : null, ende: status === 'gekuendigt' ? tagein(12) : null });
    const studios = [St(1, 'Studio Morelle', 'Berlin', 'Mila Sommer', 'premium', 'aktiv', 12, kundinnen.length, 0), St(2, 'Nagelzimmer am Park', 'Leipzig', 'Yasemin Çelik', 'pro', 'aktiv', 11, 86, 0), St(3, 'Haarsalon Linde', 'Köln', 'Britta Linde', 'premium', 'aktiv', 9, 214, 0), St(4, 'Lash Loft Süd', 'München', 'Katja Reuter', 'pro', 'aktiv', 8, 132, 1), St(5, 'Beauty by Lina', 'Hamburg', 'Lina Osman', 'starter', 'aktiv', 7, 27, 2), St(6, 'Wimpernwerk', 'Stuttgart', 'Eda Polat', 'pro', 'aktiv', 6, 98, 0), St(7, 'Salon Amara', 'Frankfurt', 'Amara Okafor', 'premium', 'aktiv', 6, 176, 1), St(8, 'Kosmetik Rosenrot', 'Dresden', 'Ute Schenk', 'starter', 'gekuendigt', 5, 19, 14), St(9, 'Brow Atelier K', 'Düsseldorf', 'Kira Jansen', 'pro', 'aktiv', 4, 61, 3), St(10, 'Nails am Markt', 'Bremen', 'Mai Tran', 'pro', 'aktiv', 4, 143, 0), St(11, 'Studio Perle', 'Nürnberg', 'Perihan Koç', 'starter', 'aktiv', 3, 22, 1), St(12, 'Glanzstück', 'Hannover', 'Sandra Pohl', 'pro', 'gesperrt', 3, 40, 26), St(13, 'Hair & Lash Bonn', 'Bonn', 'Tanja Kessler', 'premium', 'aktiv', 2, 88, 0), St(14, 'Nagelliebe', 'Mainz', 'Alicia Brenner', 'pro', 'test', 0, 9, 3), St(15, 'Zopf und Zeit', 'Kiel', 'Merle Hansen', 'starter', 'test', 0, 4, 5)];
    const T = (id, sid, titel, text, status, n, verlauf = []) => ({ id, sid, titel, text, status, datum: tagein(-n), verlauf });
    const tickets = [T('q1', 's4', 'Mehrere Kleber pro Set speichern', 'Ich nutze innen einen anderen Kleber als außen. Kann ich beide im Lash-Profil eintragen?', 'offen', 0), T('q2', 's3', 'Kalender auf dem Tablet', 'Bei uns arbeiten fünf Leute. Lassen sich die Spalten schmaler stellen?', 'offen', 1), T('q3', 's11', 'Wechsel auf Pro', 'Wir haben bald 30 Kundinnen. Bleiben die Daten beim Wechsel erhalten?', 'bearbeitung', 2, [{ von: 'support', text: 'Hallo Perihan, ja, beim Wechsel bleibt alles erhalten. Soll ich dich ab dem nächsten Monat umstellen?', am: tagein(-1) }]), T('q4', 's12', 'Zahlung fehlgeschlagen', 'Meine Karte wurde ersetzt. Wie kann ich die neue hinterlegen?', 'offen', 4), T('q5', 's2', 'Danke für die Galerie', 'Das Vorher-Nachher kommt super an.', 'erledigt', 9)];

    return {
      v: 1, nr: 1000, beispiel: true, erzeugt: H,
      studio: BD.grundstudio({ name: 'Studio Morelle', slogan: 'Lashes, Nails und Haare in Berlin', text: 'Drei Handwerke unter einem Dach. Bei uns nimmst du dir Zeit, und wir merken uns, was dir steht.', strasse: 'Beispielstraße 12', ort: '10115 Berlin', tel: '030 23125 118', mail: 'hallo@studio-morelle.example', insta: '@studio.morelle.beispiel', titelbild: { art: 'foto', src: 'bilder/studio.jpg' }, feiertageZu: !feiertag(H) }),
      abo: { paket: 'premium', status: 'aktiv', bis: '' }, ansicht: null, team, dienste, extras: klon(EXTRAS), kundinnen, termine, ausgaben, lager, gutscheine, formulare: { vorlagen, ausgefuellt }, warteliste, bewertungen, urlaube, galerie, erledigt: {}, admin: { testtage: 7, pakete: klon(PAKETE), studios, tickets }
    };
  };
}
