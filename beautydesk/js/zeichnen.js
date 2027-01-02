'use strict';
/* BeautyDesk – Zeichnungen.
   Auge, Hand, Haare, Braue und Gesicht entstehen als SVG direkt aus den Werten im Behandlungsprofil. */
{
  const R = n => Math.round(n * 10) / 10;
  const misch = (a, b, t) => a + (b - a) * t;
  const grenze = (v, a, b) => Math.min(b, Math.max(a, v));
  /* Gleichmäßiges „Zufallsrauschen“ von -1 bis 1, bei jedem Zeichnen identisch */
  const rausch = (i, s = 1) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const ton = (a, b, t) => '#' + rgb(a).map((v, i) => Math.round(grenze(misch(v, rgb(b)[i], t), 0, 255)).toString(16).padStart(2, '0')).join('');
  const dunkel = (f, t) => ton(f, '#2A0710', t);
  const hell = (f, t) => ton(f, '#FFFFFF', t);
  let nr = 0;
  const uid = () => 'z' + (++nr);
  const bez = (p, t) => { const u = 1 - t; return [0, 1].map(k => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]); };
  const svg = (inhalt, titel, extra = '') => `<svg class="zeichnung" viewBox="0 0 440 280" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${BD.esc(titel)}" ${extra}>${inhalt}</svg>`;

  /* Hintergrund wie im Fotostudio: in der Mitte heller, zum Rand dunkel. Davor sind blonde wie schwarze Haare gut zu sehen. */
  const studio = id => `<radialGradient id="${id}" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#8D7A83"/><stop offset=".5" stop-color="#5A4B53"/><stop offset="1" stop-color="#2A2227"/></radialGradient>`;

  const HAUT = [['Hell', '#FADFD6'], ['Rosig', '#F2C5B4'], ['Olive', '#D9A483'], ['Braun', '#A56B4C'], ['Dunkel', '#6B402F']];
  const AUGEN = { Braun: ['#2F150B', '#94592F'], Blau: ['#1F4866', '#86B9DA'], Grün: ['#2F4A26', '#9AB06A'], Grau: ['#3F4A54', '#AAB8C3'] };
  const haut = i => (HAUT[i ?? 1] || HAUT[1])[1];

  /* ================= Lashes ================= */
  const CURLS = {
    B: { bauch: .1, d: 'M4 25C18 26 33 23 44 13', text: 'Sehr sanft. Für gerade, eher nach oben wachsende Naturwimpern.' },
    C: { bauch: .19, d: 'M4 25C19 27 35 22 42 8', text: 'Der Klassiker. Natürlicher Schwung, passt fast immer.' },
    CC: { bauch: .26, d: 'M4 25C21 28 38 20 38 5', text: 'Zwischen C und D. Öffnet den Blick, bleibt weich.' },
    D: { bauch: .34, d: 'M4 25C23 30 40 18 33 3', text: 'Starker Schwung für einen deutlich geöffneten Blick.' },
    DD: { bauch: .41, d: 'M4 25C26 32 42 16 28 2', text: 'Maximaler Schwung. Für einen glamourösen Look.' },
    L: { bauch: .3, knick: 1, d: 'M4 25H20C26 25 31 19 38 5', text: 'Gerade Basis, dann ein Knick. Ideal bei Schlupflidern.' },
    M: { bauch: .37, knick: 1, d: 'M4 25H18C24 25 28 14 32 2', text: 'Gerade Basis, steiler Knick. Lifting-Effekt am Außenwinkel.' }
  };
  const STAERKEN = ['0.03', '0.05', '0.07', '0.10', '0.12', '0.15', '0.18', '0.20'];
  const VOLUMEN = ['1:1', '2D', '3D', '4D', '5D', '6D', '8D'];
  const STILE = {
    natural: { name: 'Natural', form: [.15, .4, .65, .85, 1, .9, .6], text: 'Folgt dem natürlichen Wuchs. Unauffällig und weich.' },
    cat: { name: 'Cat Eye', form: [0, .15, .3, .5, .75, 1, .85], text: 'Wird nach außen länger. Zieht runde Augen in die Länge.' },
    doll: { name: 'Doll Eye', form: [.1, .45, .85, 1, .85, .45, .2], text: 'Am längsten über der Pupille. Lässt Augen größer und runder wirken.' },
    open: { name: 'Open Eye', form: [.3, .65, 1, 1, 1, .65, .4], text: 'Breite lange Mitte. Öffnet müde oder schmale Augen.' },
    squirrel: { name: 'Squirrel', form: [.05, .25, .5, .8, 1, .7, .35], text: 'Höchster Punkt unter dem Brauenbogen. Hebt den Blick, ohne zu beschweren.' },
    wispy: { name: 'Wispy', form: [.1, .35, .6, .8, .95, .85, .55], spikes: 1, text: 'Weiche Basis mit einzelnen Spikes. Federleicht und lebendig.' }
  };
  const stilZonen = (stil, von = 9, bis = 13) => STILE[stil].form.map(f => Math.round(misch(von, bis, f)));

  const LID = [[70, 208], [120, 122], [262, 106], [338, 190]];
  const T0 = .03, T1 = .985;
  const richtung = t => misch(-124, -40, t) * Math.PI / 180;
  const px = mm => (mm - 3.6) * 8.4;

  function wimpern(p, natur) {
    const n = natur ? 1 : +(p.volumen || '1:1').replace('1:1', '1').replace('D', '');
    const curl = CURLS[natur ? 'B' : p.curl] || CURLS.C;
    const breite = natur ? 1.5 : 1.2 + (+p.staerke || .07) * 15;
    const basis = natur ? 34 : n === 1 ? 48 : n < 4 ? 40 : 34;
    const zonen = natur ? [7, 7, 8, 8, 8, 8, 7] : p.zonen;
    const spikes = !natur && STILE[p.stil]?.spikes;
    const laenge = t => {
      const x = (t - T0) / (T1 - T0) * zonen.length - .5, i = Math.floor(x), k = x - i, w = k * k * (3 - 2 * k);
      return misch(zonen[grenze(i, 0, zonen.length - 1)], zonen[grenze(i + 1, 0, zonen.length - 1)], w);
    };
    let vorn = '', hinten = '';
    const einzel = (x, y, a, len, b) => {
      const dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx;
      const seite = grenze((a * 180 / Math.PI + 90) / 34, -1, 1), bau = curl.bauch * len * seite;
      const k = curl.knick ? .4 : .55;
      const cx = x + dx * len * k + nx * bau, cy = y + dy * len * k + ny * bau;
      const sx = x + dx * len - nx * bau * .35, sy = y + dy * len - ny * bau * .35, h = b / 2;
      return `M${R(x - nx * h)} ${R(y - ny * h)}Q${R(cx - nx * h * .8)} ${R(cy - ny * h * .8)} ${R(sx)} ${R(sy)}Q${R(cx + nx * h * .8)} ${R(cy + ny * h * .8)} ${R(x + nx * h)} ${R(y + ny * h)}Z`;
    };
    for (let i = 0; i < basis; i++) {
      const t = misch(T0, T1, (i + .5) / basis), [x, y] = bez(LID, t);
      const spitze = spikes && i % 4 === 1;
      const mm = laenge(t) + (spikes ? (spitze ? 1.4 : -1.5) : 0);
      const len = px(mm) * (1 + rausch(i) * (natur ? .12 : .035));
      const a = richtung(t) + rausch(i, 2) * (natur ? .09 : .035);
      const m = spitze ? Math.min(n, 3) : n, faecher = m > 1 ? grenze(m * 4.6, 9, 27) * (spitze ? .3 : 1) : 0;
      for (let j = 0; j < m; j++) {
        const v = m > 1 ? j / (m - 1) - .5 : 0;
        const d = einzel(x, y, a + v * faecher * Math.PI / 180, len * (1 - Math.abs(v) * .12), breite * (m > 1 ? .8 : 1) * (spitze ? 1.25 : 1));
        if (m > 2 && j % 2) hinten += d; else vorn += d;
      }
    }
    return { vorn, hinten, laenge };
  }

  function auge(p, o = {}) {
    const h = haut(p.haut), u = uid(), [ir1, ir2] = AUGEN[p.auge] || AUGEN.Braun;
    const farbe = o.natur ? dunkel(h, .72) : (LASHFARBEN[p.farbe] || LASHFARBEN.Schwarz);
    const { vorn, hinten } = wimpern(p, o.natur);
    const form = 'M70 208C120 122 262 106 338 190C296 236 136 250 70 208Z';
    let s = `<defs><clipPath id="${u}a"><path d="${form}"/></clipPath>
      <radialGradient id="${u}i"><stop offset=".28" stop-color="${ir2}"/><stop offset=".78" stop-color="${ton(ir1, ir2, .35)}"/><stop offset="1" stop-color="${ir1}"/></radialGradient>
      <linearGradient id="${u}h" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="${hell(h, .22)}"/><stop offset="1" stop-color="${ton(h, '#C9657C', .16)}"/></linearGradient></defs>
      <rect width="440" height="280" fill="url(#${u}h)"/>
      <path d="M58 196C108 84 276 62 356 170C344 180 340 186 338 190C262 106 120 122 70 208Z" fill="${ton(h, '#B4506A', .26)}"/>
      <path d="M54 194C106 80 280 58 360 168" fill="none" stroke="${dunkel(h, .3)}" stroke-width="2.2" stroke-linecap="round" opacity=".75"/>
      <path d="M92 236C164 268 268 258 330 214" fill="none" stroke="${dunkel(h, .22)}" stroke-width="2" stroke-linecap="round" opacity=".4"/>
      <path d="${form}" fill="#FFFAF8"/>
      <g clip-path="url(#${u}a)"><path d="M66 208C84 196 98 200 102 212C92 220 80 220 66 208Z" fill="#E9A3A5"/>
        <circle cx="206" cy="180" r="50" fill="url(#${u}i)"/>
        <g stroke="${ir2}" stroke-width="1.1" opacity=".5">${Array.from({ length: 30 }, (_, i) => { const a = i / 30 * 6.283, r = 41 + rausch(i) * 5; return `<path d="M${R(206 + Math.cos(a) * 24)} ${R(180 + Math.sin(a) * 24)}L${R(206 + Math.cos(a) * r)} ${R(180 + Math.sin(a) * r)}"/>`; }).join('')}</g>
        <circle cx="206" cy="180" r="21" fill="#14060A"/><circle cx="224" cy="160" r="9" fill="#fff"/><circle cx="190" cy="198" r="4.5" fill="#fff" opacity=".7"/>
        <path d="M70 208C120 122 262 106 338 190" fill="none" stroke="#5B2331" stroke-width="16" opacity=".2"/></g>`;
    /* Untere Wimpern */
    let unten = '';
    const nu = p.unterlid && !o.natur ? 34 : 22, lu = p.unterlid && !o.natur ? 19 : 11;
    for (let i = 0; i < nu; i++) {
      const t = (i + 1.5) / (nu + 1.5), [x, y] = bez([[338, 190], [296, 236], [136, 250], [70, 208]], t), a = misch(38, 128, t) * Math.PI / 180, l = lu * (1 + rausch(i, 3) * .2);
      unten += `M${R(x)} ${R(y)}q${R(Math.cos(a) * l * .4)} ${R(Math.sin(a) * l * .6)} ${R(Math.cos(a) * l)} ${R(Math.sin(a) * l)}`;
    }
    s += `<path d="${unten}" fill="none" stroke="${farbe}" stroke-width="${p.unterlid && !o.natur ? 1.7 : 1.2}" stroke-linecap="round" opacity=".75"/>`;
    if (hinten) s += `<path d="${hinten}" fill="${ton(farbe, h, .3)}"/>`;
    s += `<path d="M66 210C118 118 262 102 344 188C262 114 122 130 66 210Z" fill="${farbe}" stroke="${farbe}" stroke-width="${o.natur ? .8 : 2}" stroke-linejoin="round"/><path d="${vorn}" fill="${farbe}"/>`;
    if (o.karte) s += lashKarte(p, o.aktiv, h);
    return svg(s, o.titel || (o.natur ? 'Auge mit Naturwimpern' : `Lash-Mapping ${STILE[p.stil]?.name || ''}, Längen ${p.zonen.join(', ')} Millimeter, Curl ${p.curl}, ${p.volumen}`));
  }
  const LASHFARBEN = { Schwarz: '#1B070C', Braun: '#4B2A1C', Pflaume: '#4C1D4A', Blau: '#1D3263' };

  /* Mapping-Linien mit Längen wie auf dem Eye-Pad */
  function lashKarte(p, aktiv, h) {
    const K = p.zonen.length, linie = lum(h) > .35 ? '#4B0A1D' : '#FFF3F5', rand = i => misch(T0, T1, i / K);
    const pt = (t, l) => { const [x, y] = bez(LID, t), a = richtung(t); return [R(x + Math.cos(a) * l), R(y + Math.sin(a) * l)]; };
    let d = '', z = '';
    for (let i = 0; i <= K; i++) {
      const l = Math.max(px(p.zonen[Math.max(0, i - 1)]), px(p.zonen[Math.min(K - 1, i)])) + 9;
      d += `M${pt(rand(i), 5)}L${pt(rand(i), l)}`;
    }
    p.zonen.forEach((mm, i) => {
      const l = px(mm) + 9, m = rand(i + .5), [x, y] = pt(m, l + 15);
      d += `M${pt(rand(i), l)}L${pt(m, l + 1.5)}L${pt(rand(i + 1), l)}`;
      z += `<g class="zone${aktiv === i ? ' an' : ''}" data-zone="${i}"><path d="M${pt(rand(i), 2)}L${pt(rand(i), l + 26)}L${pt(rand(i + 1), l + 26)}L${pt(rand(i + 1), 2)}Z" fill="transparent"/>
        <circle cx="${x}" cy="${y}" r="13" fill="${aktiv === i ? 'var(--akzent)' : lum(h) > .35 ? '#FFFFFF' : '#2A0710'}" fill-opacity="${aktiv === i ? 1 : .82}"/>
        <text x="${x}" y="${y + 4.8}" text-anchor="middle" font-size="14" font-weight="700" fill="${aktiv === i ? '#171213' : lum(h) > .35 ? '#320D16' : '#FFF3F5'}">${mm}</text></g>`;
    });
    return `<path d="${d}" fill="none" stroke="${linie}" stroke-width="1.3" stroke-linecap="round" opacity=".62"/>${z}`;
  }
  const lum = h => { const [r, g, b] = rgb(h).map(v => (v / 255) ** 2.2); return .21 * r + .72 * g + .07 * b; };

  /* ================= Nails ================= */
  const FORMEN = { mandel: 'Mandel', oval: 'Oval', eckig: 'Eckig', squoval: 'Squoval', ballerina: 'Ballerina', stiletto: 'Stiletto' };
  const LAENGEN = { XS: 6, S: 15, M: 28, L: 43, XL: 60 };
  const LACKE = [['Milky Rosé', '#F8DDE0'], ['Ballerina', '#F2BFC9'], ['Puder', '#E39BAA'], ['Nude Latte', '#DDB69F'], ['Toffee', '#B57A58'], ['Flamingo', '#F3759C'], ['Fuchsia', '#CF1F78'], ['Lippenstift', '#D1103F'], ['Koralle', '#FF6B58'], ['Aperol', '#F98538'],
    ['Cherry Cola', '#5A0B22'], ['Pflaume', '#5C2D69'], ['Flieder', '#C8B1E4'], ['Babyblau', '#B7D3EC'], ['Jeans', '#4C78A8'], ['Mitternacht', '#1C2850'], ['Salbei', '#A8BEA2'], ['Tanne', '#1E4A3B'], ['Butter', '#FFE8A3'], ['Honig', '#DFA339'], ['Schneeweiß', '#FFFFFF'], ['Perle', '#EDE4DD'], ['Espresso', '#3A2019'], ['Schwarz', '#17100F'], ['Rosegold', '#D9988A'], ['Silber', '#C3C7CD']];
  const FINISH = { glanz: 'Glanz', matt: 'Matt', chrome: 'Chrome', glitzer: 'Glitzer', cateye: 'Cat-Eye' };
  const DESIGNS = { uni: 'Uni', french: 'French', babyboomer: 'Babyboomer', aura: 'Aura', marmor: 'Marmor', blumen: 'Blumen', herzen: 'Herzen', punkte: 'Punkte', strass: 'Strass', schleife: 'Schleife' };

  /* Nagel in eigenen Koordinaten: Spitze oben (y = -len), Nagelhaut unten (y ≈ 42), halbe Breite h */
  function nagelPfad(form, len, h = 18) {
    const l = Math.max(len, 5), unten = `C${h} 47 ${-h} 47 ${-h} 27`;
    const r = { eckig: 2.5, squoval: 8 }[form];
    if (r) return `M${-h} 27L${-h} ${R(-l + r)}Q${-h} ${-l} ${-h + r} ${-l}L${h - r} ${-l}Q${h} ${-l} ${h} ${R(-l + r)}L${h} 27${unten}Z`;
    if (form === 'oval') return `M${-h} 27L${-h} ${R(-l + 21)}C${-h} ${R(-l + 8)} ${R(-h * .58)} ${-l} 0 ${-l}C${R(h * .58)} ${-l} ${h} ${R(-l + 8)} ${h} ${R(-l + 21)}L${h} 27${unten}Z`;
    if (form === 'ballerina') { const s = h * misch(.86, .5, l / 60); return `M${-h} 27L${-h} 8L${R(-s)} ${R(-l + 3)}Q${R(-s + .5)} ${-l} ${R(-s + 4)} ${-l}L${R(s - 4)} ${-l}Q${R(s - .5)} ${-l} ${R(s)} ${R(-l + 3)}L${h} 8L${h} 27${unten}Z`; }
    if (form === 'stiletto') return `M${-h} 27L${-h} 9C${R(-h * .94)} ${R(-l * .3)} ${R(-h * .3)} ${R(-l * .8)} 0 ${R(-l - 5)}C${R(h * .3)} ${R(-l * .8)} ${R(h * .94)} ${R(-l * .3)} ${h} 9L${h} 27${unten}Z`;
    return `M${-h} 27L${-h} 8C${-h} ${R(-l * .55)} ${R(-h * .55)} ${-l} 0 ${-l}C${R(h * .55)} ${-l} ${h} ${R(-l * .55)} ${h} 8L${h} 27${unten}Z`;
  }
  const HERZ = 'M0 4.4C-6.6-.6-4-5.6 0-2.4C4-5.6 6.6-.6 0 4.4Z';
  function nagel(form, len, n, h = 18) {
    const u = uid(), d = nagelPfad(form, len, h), f = n.f || '#D1103F', f2 = n.f2 || '#FFFFFF', fin = n.fin || 'glanz', l = Math.max(len, 5);
    const nude = '#F6D3CF';
    let s = `<clipPath id="${u}"><path d="${d}"/></clipPath>`, fuell = f, innen = '';
    const H = l + 42;
    if (n.d === 'french') { fuell = nude; innen += `<path d="M${-h - 2} ${-l - 8}H${h + 2}V${R(-l * .28 + 6)}C${R(h * .5)} ${R(-l * .28 - 9)} ${R(-h * .5)} ${R(-l * .28 - 9)} ${-h - 2} ${R(-l * .28 + 6)}Z" fill="${f}"/>`; }
    if (n.d === 'babyboomer') { s += `<linearGradient id="${u}b" gradientUnits="userSpaceOnUse" x1="0" y1="${-l}" x2="0" y2="34"><stop offset=".05" stop-color="${f}"/><stop offset=".75" stop-color="${nude}"/></linearGradient>`; fuell = `url(#${u}b)`; }
    if (n.d === 'aura') { s += `<radialGradient id="${u}r" gradientUnits="userSpaceOnUse" cx="0" cy="${R(8 - l * .4)}" r="${R(h * 1.25)}"><stop offset=".05" stop-color="${f2}"/><stop offset="1" stop-color="${f}"/></radialGradient>`; fuell = `url(#${u}r)`; }
    if (fin === 'chrome' && !['french', 'babyboomer', 'aura'].includes(n.d)) { s += `<linearGradient id="${u}c" gradientUnits="userSpaceOnUse" x1="${-h}" y1="0" x2="${h}" y2="${R(-l * .25)}"><stop offset="0" stop-color="${dunkel(f, .28)}"/><stop offset=".22" stop-color="${hell(f, .62)}"/><stop offset=".42" stop-color="${f}"/><stop offset=".62" stop-color="${dunkel(f, .22)}"/><stop offset=".82" stop-color="${hell(f, .5)}"/><stop offset="1" stop-color="${dunkel(f, .15)}"/></linearGradient>`; fuell = `url(#${u}c)`; }
    if (fin === 'cateye') { s += `<linearGradient id="${u}k" gradientUnits="userSpaceOnUse" x1="${-h}" y1="${R(-l * .7)}" x2="${h}" y2="34"><stop offset=".25" stop-color="${hell(f, .75)}" stop-opacity="0"/><stop offset=".48" stop-color="${hell(f, .75)}" stop-opacity=".9"/><stop offset=".72" stop-color="${hell(f, .75)}" stop-opacity="0"/></linearGradient>`; innen += `<rect x="${-h - 2}" y="${-l - 8}" width="${2 * h + 4}" height="${H + 14}" fill="url(#${u}k)"/>`; }
    const streu = (k, fn) => Array.from({ length: k }, (_, i) => fn(rausch(i, 5) * h * .82, 34 - (rausch(i, 6) + 1) / 2 * (H - 6), i)).join('');
    if (n.d === 'marmor') innen += `<g fill="none" stroke="${f2}" stroke-linecap="round"><path d="M${-h} 18C-6 8 2 20 6 2S${h} -6 ${h} ${R(-l * .5)}" stroke-width="2"/><path d="M-4 ${R(-l)}C2 ${R(-l * .5)} -10 ${R(-l * .3)} ${-h} 0" stroke-width="1.2" opacity=".8"/><path d="M4 34C8 24 0 16 6 2" stroke-width="1" opacity=".7"/></g>`;
    if (n.d === 'blumen') innen += [[-4, 20, 1], [6, R(-l * .25), .85], [-7, R(-l * .62), .65]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})" fill="${f2}">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-4.6" rx="3" ry="4.2" transform="rotate(${a})"/>`).join('')}<circle r="2.2" fill="#F2B632"/></g>`).join('');
    if (n.d === 'herzen') innen += [[0, 16, 1.5], [-6, R(-l * .28), .95], [6, R(-l * .55), .8]].map(([x, y, k]) => `<path d="${HERZ}" transform="translate(${x} ${y}) scale(${k})" fill="${f2}"/>`).join('');
    if (n.d === 'punkte') { for (let y = 30, z = 0; y > -l + 2; y -= 11, z++) for (let x = -12 + (z % 2) * 6; x <= 13; x += 12) innen += `<circle cx="${x}" cy="${y}" r="2.1" fill="${f2}"/>`; }
    if (n.d === 'strass') innen += [[0, 28], [-6.5, 23], [6.5, 23], [0, 18], [-10.5, 16], [10.5, 16]].map(([x, y]) => `<g transform="translate(${x} ${y})"><circle r="3" fill="#EAF2FA"/><path d="M0-3L2.1 0L0 3L-2.1 0Z" fill="#fff"/><path d="M0 3L2.1 0L3 0A3 3 0 0 1 0 3" fill="#9DB4CC"/></g>`).join('');
    if (n.d === 'schleife') innen += `<g transform="translate(0 12)" fill="${f2}" stroke="${dunkel(f2, .25)}" stroke-width=".6"><path d="M0 0C-4-8-13-8-12-1C-12 6-4 6 0 0Z"/><path d="M0 0C4-8 13-8 12-1C12 6 4 6 0 0Z"/><path d="M-1 1L-7 14L-2 11Z M1 1L7 14L2 11Z"/><circle r="2.6"/></g>`;
    if (fin === 'glitzer') innen += streu(Math.round(H * 1.1), (x, y, i) => `<circle cx="${R(x)}" cy="${R(y)}" r="${i % 5 ? .8 : 1.5}" fill="${i % 3 ? '#fff' : hell(f, .5)}" opacity="${i % 2 ? .95 : .6}"/>`);
    s += `<path d="${d}" fill="${fuell}"/><g clip-path="url(#${u})">${innen}
      <path d="M${-h - 2} 48V${-l - 8}H${R(-h * .72)}C${R(-h * .9)} 0 ${R(-h * .82)} 20 ${R(-h * .5)} 48Z" fill="#2A0710" opacity=".1"/>
      ${fin === 'matt' ? '' : `<path d="M${R(h * .3)} ${R(-l * .72 + 4)}C${R(h * .72)} ${R(-l * .4)} ${R(h * .74)} 8 ${R(h * .6)} 24C${R(h * .5)} 8 ${R(h * .44)} ${R(-l * .3)} ${R(h * .3)} ${R(-l * .72 + 4)}Z" fill="#fff" opacity="${lum(f.startsWith('#') ? f : '#888888') > .8 ? .9 : .5}"/>`}</g>
      <path d="${d}" fill="none" stroke="#2A0710" stroke-opacity=".18" stroke-width="1"/>`;
    return s;
  }
  const FINGER = [{ n: 'Daumen', x: 76, y: 176, w: 60, a: -27, h: 21 }, { n: 'Zeigefinger', x: 152, y: 104, w: 52, a: -7, h: 17.5 }, { n: 'Mittelfinger', x: 217, y: 84, w: 54, a: -1, h: 18.5 }, { n: 'Ringfinger', x: 283, y: 98, w: 51, a: 5, h: 17.5 }, { n: 'Kleiner Finger', x: 344, y: 138, w: 44, a: 12, h: 15 }];
  function hand(p, o = {}) {
    const h = haut(p.haut), u = uid(), len = LAENGEN[p.laenge] ?? 28;
    let s = `<defs>${studio(u + 'g')}
      <linearGradient id="${u}f" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${dunkel(h, .14)}"/><stop offset=".3" stop-color="${h}"/><stop offset=".72" stop-color="${hell(h, .18)}"/><stop offset="1" stop-color="${ton(h, '#B5566A', .2)}"/></linearGradient></defs>
      <rect width="440" height="280" fill="url(#${u}g)"/><path d="M96 280C96 232 128 214 196 210H338C372 214 378 250 376 280Z" fill="${dunkel(h, .1)}"/>`;
    const reihe = [4, 3, 2, 1, 0];
    s += reihe.map(i => {
      const f = FINGER[i], n = p.finger[i], w = f.w / 2;
      return `<g class="finger${o.aktiv === i ? ' an' : ''}" ${o.karte ? `data-finger="${i}"` : ''} transform="translate(${f.x} ${f.y}) rotate(${f.a})">
        <path d="M${-w - 5} 270V${w + 6}A${w + 5} ${w + 5} 0 0 1 ${w + 5} ${w + 6}V270Z" fill="#000" opacity=".3" transform="translate(5 3)"/>
        <path d="M${-w} 270V${w}A${w} ${w} 0 0 1 ${w} ${w}V270Z" fill="url(#${u}f)"/>
        <path d="M${R(-w * .5)} 96Q0 101 ${R(w * .5)} 96M${R(-w * .42)} 103Q0 107 ${R(w * .42)} 103" fill="none" stroke="${dunkel(h, .32)}" stroke-width="1.5" stroke-linecap="round" opacity=".6"/>
        <g transform="translate(0 16)"><path d="M${-f.h - 3} 27C${-f.h - 3} 52 ${f.h + 3} 52 ${f.h + 3} 27" fill="none" stroke="${dunkel(h, .26)}" stroke-width="2.4" opacity=".45" stroke-linecap="round"/>${nagel(p.form, len * (i === 0 ? .8 : i === 4 ? .85 : 1), n, f.h)}</g>
        ${o.aktiv === i ? `<circle cx="0" cy="${76}" r="5" fill="var(--akzent)" stroke="#fff" stroke-width="2"/>` : ''}</g>`;
    }).join('');
    return svg(s, o.titel || `Nageldesign, Form ${FORMEN[p.form]}, Länge ${p.laenge}`);
  }

  /* ================= Haare ================= */
  const HAARFARBEN = { '1/0': ['Schwarz', '#1A1213'], '3/0': ['Dunkelbraun', '#36211B'], '4/0': ['Mittelbraun', '#4B2E22'], '5/0': ['Hellbraun', '#664028'], '5/5': ['Hellbraun Mahagoni', '#5E2226'], '6/0': ['Dunkelblond', '#83593A'], '6/7': ['Dunkelblond Schoko', '#6E4634'], '6/4': ['Dunkelblond Rot', '#92361F'], '7/0': ['Mittelblond', '#A57A4C'], '7/43': ['Mittelblond Kupfergold', '#B9602B'], '8/0': ['Hellblond', '#C39C66'], '8/1': ['Hellblond Asch', '#B5A08A'], '9/0': ['Lichtblond', '#D9BA85'], '9/3': ['Lichtblond Gold', '#E0B66C'], '10/1': ['Platin Asch', '#E3D8C6'], '10/8': ['Platin Perl', '#EADFD8'], '0/65': ['Pastell Rosé', '#E8A7AE'], '0/66': ['Violett', '#6B3A78'] };
  const HAARLAENGEN = { Pixie: 116, Bob: 146, 'Long Bob': 172, Mittel: 206, Lang: 240, 'Sehr lang': 276 };
  const STRUKTUR = { Glatt: { n: 19, amp: 0, lang: 60, versatz: 0, dick: 1.25, vol: 1 }, Wellig: { n: 15, amp: 6, lang: 58, versatz: .42, dick: 1.35, vol: 1.08 }, Lockig: { n: 13, amp: 8.5, lang: 35, versatz: .9, dick: 1.3, vol: 1.2 }, Kraus: { n: 0, amp: 0, lang: 0, versatz: 0, dick: 0, vol: 1.4 } };
  const TECHNIKEN = { global: 'Ganze Länge', ansatz: 'Ansatz', straehnen: 'Strähnen', balayage: 'Balayage', gloss: 'Glossing' };
  /* Ein Ton aus der Liste oder eine eigene Farbe als #RRGGBB */
  const haarfarbe = c => /^#[\da-f]{6}$/i.test(c) ? c : (HAARFARBEN[c] || HAARFARBEN['6/0'])[1];
  function haare(p, o = {}) {
    const h = haut(p.haut), u = uid(), saum = HAARLAENGEN[p.laenge] ?? 240, st = STRUKTUR[p.struktur] || STRUKTUR.Glatt;
    const a = haarfarbe(p.ansatz), l = haarfarbe(p.laengen), sp = haarfarbe(p.spitzen), kurz = saum < 130, kraus = p.struktur === 'Kraus';
    const oben = 22, cx = 220;
    /* halbe Breite der Frisur auf Höhe y */
    const breite = y => {
      const k = grenze((y - oben) / 82, 0, 1), kopf = 76 * (1 - (1 - k) ** 2.5) ** (1 / 2.5);
      if (kurz) return kopf * (y > 84 ? Math.sqrt(Math.max(.12, 1 - ((y - 84) / 44) ** 2)) : 1) * misch(1, st.vol, k);
      const fall = y < 104 ? kopf : y < 150 ? misch(76, 73, (y - 104) / 46) : misch(73, saum > 210 ? 90 : 80, grenze((y - 150) / 70, 0, 1));
      return fall * misch(1, st.vol, grenze((y - 40) / 70, 0, 1)) * (y > saum - 40 ? misch(1, saum > 210 ? .8 : .93, ((y - saum + 40) / 40) ** 2) : 1);
    };
    const stopps = f => p.technik === 'balayage' ? [[0, f[0]], [.3, f[0]], [.62, f[1]], [1, f[2]]] : p.technik === 'ansatz' ? [[0, f[0]], [.16, f[0]], [.36, f[1]], [1, f[2]]] : [[0, f[0]], [.5, f[1]], [1, f[2]]];
    const verlauf = (id, fn) => `<linearGradient id="${u}${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${oben}" x2="0" y2="${saum}">${stopps([a, l, sp].map(fn)).map(([k, f]) => `<stop offset="${k}" stop-color="${f}"/>`).join('')}</linearGradient>`;
    const straehne = p.technik === 'straehnen' ? `<linearGradient id="${u}s" gradientUnits="userSpaceOnUse" x1="0" y1="${oben}" x2="0" y2="${saum}"><stop offset="0" stop-color="${ton(a, sp, .35)}"/><stop offset=".2" stop-color="${sp}"/><stop offset="1" stop-color="${hell(sp, .15)}"/></linearGradient>` : verlauf('s', x => hell(x, .24));
    let s = `<defs>${verlauf('m', x => x)}${verlauf('h', x => hell(x, .1))}${verlauf('d', x => dunkel(x, .24))}${verlauf('t', x => dunkel(x, .46))}${straehne}
      ${studio(u + 'g')}</defs>
      <rect width="440" height="280" fill="url(#${u}g)"/>
      <path d="M193 104H247V190C251 206 288 210 330 222C366 232 382 256 386 280H54C58 256 74 232 110 222C152 210 189 206 193 190Z" fill="${h}"/>
      <path d="M193 ${kurz ? 118 : 150}C206 ${kurz ? 136 : 166} 234 ${kurz ? 136 : 166} 247 ${kurz ? 118 : 150}V178C232 188 208 188 193 178Z" fill="${dunkel(h, .3)}" opacity=".3"/>
      <path d="M54 280C58 256 74 232 110 222C122 218 134 216 146 213C176 238 264 238 294 213C306 216 318 218 330 222C366 232 382 256 386 280Z" fill="#1D181B"/>
      <path d="M146 213C176 238 264 238 294 213" fill="none" stroke="#6E5F67" stroke-width="2.5"/>`;
    /* Grundform als dunkler Untergrund */
    const ys = []; for (let y = oben; y < saum - (kurz || kraus ? 5 : 19); y += 5) ys.push(y);
    s += `<path d="M${ys.map(y => `${R(cx - breite(y))} ${y}`).join('L')}Q${cx} ${saum + (kurz ? 5 : kraus ? 3 : -11)} ${ys.map(y => `${R(cx + breite(y))} ${y}`).reverse().join('L')}Z" fill="url(#${u}t)"/>`;
    if (kraus) {
      /* Feste Locken: viele kleine Kringel, unten zuerst */
      const reihen = []; for (let y = saum - 6, z = 0; y > oben + 4; y -= 8.5, z++) reihen.push([y, z]);
      const teile = { d: '', m: '', h: '' };
      reihen.forEach(([y, z]) => { const b = breite(y) + 5, n = Math.max(3, Math.round(b * 2 / 11)); for (let i = 0; i < n; i++) { const k = z * 31 + i, x = cx - b + (i + .5 + (z % 2) * .5 - .25) * (2 * b / n) + rausch(k) * 2.4, r = 6.6 + rausch(k, 2) * 1.1; teile[k % 7 === 0 ? 'h' : k % 3 ? 'm' : 'd'] += `M${R(x - r)} ${R(y + 2)}a${R(r)} ${R(r)} 0 1 1 ${R(r * 1.7)} ${R(r * .55)}a${R(r * .55)} ${R(r * .55)} 0 1 1 ${R(-r * .9)} ${R(-r * .62)}`; } });
      s += `<path d="${teile.d}" stroke="url(#${u}m)"/><path d="${teile.m}" stroke="url(#${u}h)"/><path d="${teile.h}" stroke="url(#${u}s)" stroke-opacity=".6"/>`.replace(/<path/g, '<path fill="none" stroke-width="3.6" stroke-linecap="round"');
    } else {
      /* Strähnen als Bänder, außen zuerst, Mitte obenauf */
      const n = st.n, reihe = Array.from({ length: n }, (_, i) => i).sort((x, y) => Math.abs(y - (n - 1) / 2) - Math.abs(x - (n - 1) / 2));
      const welle = (i, y) => Math.sin(y / st.lang * 6.283 + i * st.versatz) * st.amp * grenze((y - 58) / 56, 0, 1);
      reihe.forEach(i => {
        const q = (i + .5) / n * 2 - 1, ende = saum + (kurz ? rausch(i, 7) * 3 : (rausch(i, 7) * 5 - Math.abs(q) * (saum > 210 ? 16 : 3))), li = [], re = [], mi = [];
        for (let y = oben; y <= ende; y += 5) {
          const b = breite(Math.min(y, saum - 1)), x = cx + q * b * .98 + welle(i, y), halb = b / n * st.dick * (kurz ? 1 : misch(1, .16, grenze((y - ende + 46) / 46, 0, 1) ** 1.6));
          li.push(`${R(x - halb)} ${R(y)}`); re.unshift(`${R(x + halb)} ${R(y)}`); mi.push([x, y, halb]);
        }
        const farbe = p.technik === 'straehnen' ? (i % 3 === 1 ? 's' : i % 2 ? 'm' : 'h') : ['m', 'h', 'd', 'h', 'm', 's'][(i * 5 + 1) % 6];
        const linie = (v, f, w, op) => `<path d="M${mi.filter(m => m[1] > oben + 6).map(([x, y, hb]) => `${R(x + hb * v)} ${R(y)}`).join('L')}" fill="none" stroke="url(#${u}${f})" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`;
        s += `<path d="M${li.join('L')}L${re.join('L')}Z" fill="url(#${u}${farbe})" stroke="url(#${u}t)" stroke-width=".7" stroke-opacity=".55"/>${linie(.45, 'd', 1.3, .7)}${linie(-.1, 't', .8, .35)}${linie(-.45, 's', 1.5, .8)}`;
      });
    }
    s += `<path d="M${R(cx - 58)} 82C${cx - 34} 63 ${cx + 34} 63 ${R(cx + 58)} 82C${cx + 34} 75 ${cx - 34} 75 ${R(cx - 58)} 82Z" fill="#fff" opacity="${kraus ? .06 : .3}"/>`;
    return svg(s, o.titel || `Haare ${p.laenge}, ${p.struktur}, ${TECHNIKEN[p.technik]}, von ${o.von || HAARFARBEN[p.ansatz]?.[0]} zu ${o.zu || HAARFARBEN[p.spitzen]?.[0]}`);
  }

  /* ================= Brows ================= */
  const BROWFORMEN = { weich: ['Weicher Bogen', 34, .62], hoch: ['Hoher Bogen', 54, .64], gerade: ['Gerade', 12, .6], rund: ['Rund', 40, .5], schwung: ['Schwungvoll', 42, .74] };
  const BROWFARBEN = { Blond: '#A98056', Hellbraun: '#7B5236', Mittelbraun: '#5A3826', Dunkelbraun: '#3C231A', Schwarzbraun: '#241513', Rotbraun: '#7A3A22' };
  const BROWTECHNIK = { zupfen: 'Zupfen', tint: 'Färben', henna: 'Henna', lamination: 'Lamination', powder: 'Powder Brows', microblading: 'Microblading' };
  const BROWFUELLE = { fein: 13, mittel: 19, voll: 26 };
  function braue(p, o = {}) {
    const h = haut(p.haut), u = uid(), farbe = BROWFARBEN[p.farbe] || BROWFARBEN.Mittelbraun, [, hoehe, ort] = BROWFORMEN[p.form] || BROWFORMEN.weich, dick = BROWFUELLE[p.fuelle] || 19;
    const x0 = 92, x1 = 362, y0 = 142;
    const mitte = t => { const x = misch(x0, x1, t); const k = t < ort ? Math.sin(t / ort * Math.PI / 2) : Math.cos((t - ort) / (1 - ort) * Math.PI / 2 * .92); return [x, y0 - hoehe * (t < ort ? k : k ** .8) + (t > ort ? (t - ort) * 30 : 0)]; };
    const halb = t => dick * (t < .1 ? misch(.72, .9, t / .1) : t < ort ? misch(.9, .8, (t - .1) / (ort - .1)) : misch(.8, .05, (t - ort) / (1 - ort)));
    let ob = '', un = '';
    for (let i = 0; i <= 40; i++) { const t = i / 40, [x, y] = mitte(t), b = halb(t); ob += (i ? 'L' : 'M') + R(x) + ' ' + R(y - b); un = 'L' + R(x) + ' ' + R(y + b) + un; }
    const weich = ['henna', 'powder', 'tint'].includes(p.technik), dichte = { zupfen: 118, tint: 140, henna: 130, lamination: 170, powder: 70, microblading: 150 }[p.technik] || 130;
    let haar = '';
    for (let i = 0; i < dichte; i++) {
      const t = (i + .5) / dichte * .985, [x, y] = mitte(t), b = halb(t), lage = rausch(i, 4), yy = y + b * (p.technik === 'lamination' ? .75 : .3 + lage * .55);
      const auf = p.technik === 'lamination' ? misch(-88, -34, t) : misch(-84, -4, Math.min(1, t * 1.15)) + (lage < -.2 ? 16 : 0), w = auf * Math.PI / 180 + rausch(i, 8) * .12, l = (p.technik === 'lamination' ? b * 1.75 : b * 1.15 + 5) * (1 + rausch(i, 9) * .15);
      const xx = x + rausch(i, 2) * 3, bx = Math.cos(w) * l, by = Math.sin(w) * l;
      haar += `M${R(xx - 1)} ${R(yy)}Q${R(xx + bx * .35)} ${R(yy + by * .62)} ${R(xx + bx)} ${R(yy + by)}Q${R(xx + bx * .45 + 1)} ${R(yy + by * .55 + 1)} ${R(xx + 1)} ${R(yy + .6)}Z`;
    }
    let wimp = ''; for (let i = 0; i < 26; i++) { const t = (i + .5) / 26, [x, y] = bez([[124, 218], [170, 254], [262, 256], [318, 212]], t), a = misch(128, 40, t) * Math.PI / 180, l = misch(16, 27, Math.sin(t * 2.4)); wimp += `M${R(x)} ${R(y)}q${R(Math.cos(a) * l * .3)} ${R(Math.sin(a) * l * .8)} ${R(Math.cos(a) * l)} ${R(Math.sin(a) * l)}`; }
    let s = `<defs><linearGradient id="${u}h" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="${hell(h, .22)}"/><stop offset="1" stop-color="${ton(h, '#C9657C', .16)}"/></linearGradient>
      <linearGradient id="${u}p" x1="0" x2="1"><stop offset="0" stop-color="${farbe}" stop-opacity=".12"/><stop offset=".3" stop-color="${farbe}" stop-opacity=".7"/><stop offset="1" stop-color="${farbe}" stop-opacity=".95"/></linearGradient></defs>
      <rect width="440" height="280" fill="url(#${u}h)"/>
      <path d="M112 212C160 150 276 146 330 204C318 212 318 212 318 212C262 256 170 254 124 218Z" fill="${ton(h, '#B4506A', .22)}"/>
      <path d="M112 208C162 154 276 148 332 200" fill="none" stroke="${dunkel(h, .28)}" stroke-width="2" stroke-linecap="round" opacity=".6"/>
      <path d="M124 218C170 254 262 256 318 212" fill="none" stroke="#1B070C" stroke-width="3" stroke-linecap="round"/><path d="${wimp}" fill="none" stroke="#1B070C" stroke-width="2" stroke-linecap="round"/>
      <path d="${ob}${un}Z" fill="${weich ? `url(#${u}p)` : ton(h, farbe, .3)}" opacity="${weich ? .85 : .55}"/><path d="${haar}" fill="${farbe}" opacity="${p.technik === 'powder' ? .45 : 1}"/>`;
    if (o.karte) {
      const linie = lum(h) > .35 ? '#4B0A1D' : '#FFF3F5', punkte = [['Start', .015], ['Bogen', ort], ['Ende', .985]];
      s += punkte.map(([n, t]) => { const [x, y] = mitte(t), b = halb(t); return `<path d="M${R(misch(80, x, .12))} 272L${R(x)} ${R(y - b - 22)}" stroke="${linie}" stroke-width="1.3" stroke-dasharray="1 5" stroke-linecap="round" opacity=".8"/><circle cx="${R(x)}" cy="${R(y - b - 6)}" r="3.4" fill="var(--akzent)" stroke="#fff" stroke-width="1.5"/><text x="${R(grenze(x, 34, 404))}" y="${R(y - b - 29)}" text-anchor="middle" font-size="14" font-weight="600" fill="${lum(h) > .35 ? '#320D16' : '#FFF3F5'}">${n}</text>`; }).join('');
    }
    return svg(s, o.titel || `Augenbraue, ${BROWFORMEN[p.form]?.[0]}, ${p.farbe}, ${BROWTECHNIK[p.technik]}`);
  }

  /* ================= Kosmetik ================= */
  const HAUTZONEN = { stirn: 'Stirn', augen: 'Augenpartie', nase: 'Nase', wangeR: 'Rechte Wange', wangeL: 'Linke Wange', kinn: 'Kinn' };
  const HAUTZUSTAND = { normal: ['Normal', ''], trocken: ['Trocken', '#F2C14E'], fettig: ['Fettig', '#2FA79A'], unrein: ['Unrein', '#D1103F'], empfindlich: ['Empfindlich', '#F07C9C'], pigment: ['Pigmentflecken', '#8A4A1E'], faeltchen: ['Fältchen', '#8B5AA8'] };
  const ZONENFORM = {
    stirn: 'M152 100C166 80 274 80 288 100C292 112 290 120 286 124C262 112 178 112 154 124C150 120 148 112 152 100Z',
    augen: 'M150 138C164 128 194 130 206 142C200 156 168 160 154 152C148 148 147 142 150 138ZM290 138C276 128 246 130 234 142C240 156 272 160 286 152C292 148 293 142 290 138Z',
    nase: 'M211 140C216 132 224 132 229 140L236 178C234 190 206 190 204 178Z',
    wangeR: 'M150 164C164 158 190 162 198 174C200 190 188 206 172 206C158 200 148 182 150 164Z',
    wangeL: 'M290 164C276 158 250 162 242 174C240 190 252 206 268 206C282 200 292 182 290 164Z',
    kinn: 'M196 228C206 222 234 222 244 228C246 240 234 252 220 252C206 252 194 240 196 228Z'
  };
  function gesicht(p, o = {}) {
    const h = haut(p.haut), u = uid(), sch = dunkel(h, .3);
    let s = `<defs>${studio(u + 'g')}<linearGradient id="${u}t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#F3D6DD"/></linearGradient></defs>
      <rect width="440" height="280" fill="url(#${u}g)"/>
      <path d="M192 226V262C186 274 150 274 116 280H324C290 274 254 274 248 262V226Z" fill="${dunkel(h, .12)}"/>
      <path d="M137 150C128 144 124 156 128 168C131 180 138 184 142 180ZM303 150C312 144 316 156 312 168C309 180 302 184 298 180Z" fill="${dunkel(h, .1)}"/>
      <path d="M140 126C140 84 166 64 220 64S300 84 300 126C302 172 290 214 262 240C246 256 236 262 220 262S194 256 178 240C150 214 138 172 140 126Z" fill="${h}"/>
      <path d="M262 240C290 214 302 172 300 126C300 112 298 102 294 94C296 150 284 200 240 260C248 256 254 248 262 240Z" fill="${ton(h, '#B5566A', .22)}" opacity=".45"/>
      <path d="M132 118C124 62 162 22 222 20C284 18 318 62 308 118C292 88 262 78 220 78S148 88 132 118Z" fill="url(#${u}t)"/>
      <path d="M140 92C170 60 250 50 300 88M170 34C206 40 270 58 304 96M222 20C246 14 264 22 262 36C250 48 226 40 222 20Z" fill="none" stroke="#E2AEBC" stroke-width="2.4" stroke-linecap="round"/><path d="M222 20C246 12 266 22 262 38C250 48 226 40 222 20Z" fill="#fff" stroke="#E2AEBC" stroke-width="2"/>`;
    s += Object.entries(ZONENFORM).map(([z, d]) => { const [, f] = HAUTZUSTAND[p.zonen?.[z] || 'normal']; return `<path d="${d}" ${o.karte ? `data-zone="${z}" class="zone"` : ''} fill="${f || h}" fill-opacity="${f ? .5 : 0}" stroke="${o.aktiv === z ? 'var(--akzent)' : f || sch}" stroke-width="${o.aktiv === z ? 3 : 1.4}" ${f || o.aktiv === z ? '' : 'stroke-dasharray="3 5" stroke-opacity=".5"'}/>`; }).join('');
    s += `<g pointer-events="none"><path d="M156 128C168 119 190 119 202 126M284 128C272 119 250 119 238 126" fill="none" stroke="${dunkel(h, .66)}" stroke-width="4.6" stroke-linecap="round"/>
      <path d="M158 144C168 152 190 152 200 144M282 144C272 152 250 152 240 144" fill="none" stroke="#1B070C" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M161 147l-4 6M170 150l-3 7M179 151v8M188 150l3 7M196 147l4 6M279 147l4 6M270 150l3 7M261 151v8M252 150l-3 7M244 147l-4 6" stroke="#1B070C" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M210 184C214 189 226 189 230 184" fill="none" stroke="${sch}" stroke-width="2" stroke-linecap="round"/>
      <path d="M198 212C206 204 214 206 220 209C226 206 234 204 242 212C232 222 208 222 198 212Z" fill="#CC4058"/><path d="M199 212C212 214 228 214 241 212" fill="none" stroke="#7E1830" stroke-width="1.4"/></g>`;
    if (o.karte) {
      const orte = { stirn: [262, 98, 334, 66, 'start'], augen: [174, 146, 104, 108, 'end'], nase: [232, 170, 334, 150, 'start'], wangeR: [168, 186, 104, 196, 'end'], wangeL: [274, 190, 334, 206, 'start'], kinn: [206, 240, 104, 246, 'end'] };
      s += Object.entries(orte).filter(([z]) => (p.zonen?.[z] || 'normal') !== 'normal').map(([z, [x, y, tx, ty, an]]) => `<g pointer-events="none"><path d="M${x} ${y}L${tx + (an === 'end' ? 4 : -4)} ${ty}" stroke="#FFF6F8" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="2.6" fill="#FFF6F8"/><text x="${tx}" y="${ty - 1}" text-anchor="${an}" font-size="13.5" font-weight="700" fill="#FFF6F8">${HAUTZUSTAND[p.zonen[z]][0]}</text><text x="${tx}" y="${ty + 14}" text-anchor="${an}" font-size="12.5" fill="#EADDE3">${HAUTZONEN[z]}</text></g>`).join('');
    }
    return svg(s, o.titel || 'Hautbild: ' + (Object.entries(p.zonen || {}).filter(([, z]) => z !== 'normal').map(([z, v]) => `${HAUTZONEN[z]} ${HAUTZUSTAND[v][0]}`).join(', ') || 'keine Auffälligkeiten'));
  }

  /* ================= Zeichen ================= */
  /* Logo: zwei liegende Nägel ergeben ein B */
  const logo = (extra = '') => `<svg class="logo" viewBox="0 0 44 48" aria-hidden="true" ${extra}><path d="M3 5.5A3.5 3.5 0 0 1 6.500 2H22C33 2 36.500 8 36.500 12.500S33 23 22 23H3Z" fill="var(--logo1,#F6A5B8)"/><path d="M3 25.500H26C37.500 25.500 42 31 42 35.750S37.500 46 26 46H6.500A3.500 3.500 0 0 1 3 42.500Z" fill="var(--logo2,#E8194D)"/><path d="M9 7.500H22.500C27 7.500 29.500 9 30.500 11" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".75"/><path d="M9 31H26C31.500 31 34.500 32.500 35.800 34.500" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".6"/></svg>`;
  const curlBild = c => `<svg class="curl" viewBox="0 0 48 30" aria-hidden="true"><path d="${CURLS[c].d}" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  /* Einzelner Nagel für Tagesübersicht und Auswahl; anteil = wie weit er lackiert ist (0–1) */
  function einzelnagel({ form = 'mandel', len = 30, lack = '#D1103F', anteil = 1, leer = 'rgba(255,255,255,.12)', rand = 'rgba(255,255,255,.55)' }) {
    const u = uid(), d = nagelPfad(form, len, 18), H = len + 44;
    return `<svg class="einzelnagel" viewBox="-20 ${-len - 6} 40 ${H + 10}" aria-hidden="true"><clipPath id="${u}"><path d="${d}"/></clipPath><path d="${d}" fill="${leer}" stroke="${rand}" stroke-width="1.4"/>
      <g clip-path="url(#${u})"><rect class="lack" x="-20" y="${-len - 6}" width="40" height="${H + 10}" style="--rest:${R((1 - anteil) * 100)}%" fill="${lack}"/>${anteil >= 1 ? `<path class="glanz" d="M6 ${R(-len * .7 + 4)}C13 ${R(-len * .4)} 13.500 8 11 24C9 8 8 ${R(-len * .3)} 6 ${R(-len * .7 + 4)}Z" fill="#fff" opacity=".6"/>` : ''}</g></svg>`;
  }
  const formBild = f => `<svg class="formbild" viewBox="-22 -46 44 92" aria-hidden="true"><path d="${nagelPfad(f, 38, 18)}" fill="currentColor"/></svg>`;

  BD.zeichne = { auge, hand, haare, braue, gesicht, logo, curlBild, einzelnagel, formBild, nagel };
  Object.assign(BD, { HAUT, AUGEN: Object.keys(AUGEN), CURLS, STAERKEN, VOLUMEN, STILE, stilZonen, LASHFARBEN, FORMEN, LAENGEN, LACKE, FINISH, DESIGNS, FINGER, HAARFARBEN, HAARLAENGEN, STRUKTUR, TECHNIKEN, haarfarbe, BROWFORMEN, BROWFARBEN, BROWTECHNIK, BROWFUELLE, HAUTZONEN, HAUTZUSTAND, ton, lum });
}
