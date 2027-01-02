'use strict';
/* BeautyDesk – Grundlagen: Datum, Geld, Text und Icons.
   Datumswerte sind überall Ortszeit als Text: 'JJJJ-MM-TT' oder 'JJJJ-MM-TTTHH:MM'. */
const BD = {};
{
  const esc = s => String(s ?? '').replace(/[&<>"']/g, z => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[z]);
  const zwei = n => String(n).padStart(2, '0');

  /* ---------- Datum und Uhrzeit ---------- */
  const iso = d => `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}`;
  const tag = s => { const [j, m, t] = s.slice(0, 10).split('-').map(Number); return new Date(j, m - 1, t); };
  const minuten = hhmm => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
  const uhr = min => zwei(Math.floor(min / 60)) + ':' + zwei(min % 60);
  const plusTage = (s, n) => { const d = tag(s); d.setDate(d.getDate() + n); return iso(d); };
  const plusMonate = (monat, n) => { const [j, m] = monat.split('-').map(Number); const d = new Date(j, m - 1 + n, 1); return iso(d).slice(0, 7); };
  const tageZwischen = (a, b) => Math.round((tag(b) - tag(a)) / 864e5);
  const heute = () => iso(new Date());
  const jetztMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  const wochentag = s => tag(s).getDay();                       // 0 = Sonntag
  const montag = s => plusTage(s, -((wochentag(s) + 6) % 7));
  const tageImMonat = monat => { const [j, m] = monat.split('-').map(Number); return new Date(j, m, 0).getDate(); };

  const f = (s, o) => tag(s).toLocaleDateString('de-DE', o);
  const fest = t => t.replace(/(\d\.) /, '$1\u00a0'); /* Tag und Monat bleiben in einer Zeile */
  const fKurz = s => fest(f(s, { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\.,/, ',').replace(/\.$/, ''));
  const fLang = s => fest(f(s, { weekday: 'long', day: 'numeric', month: 'long' })) + (s.slice(0, 4) === heute().slice(0, 4) ? '' : ` ${s.slice(0, 4)}`);
  const fDatum = s => f(s, { day: '2-digit', month: '2-digit', year: 'numeric' });
  const fMonat = m => f(m + '-01', { month: 'long', year: 'numeric' });
  const fMonatKurz = m => f(m + '-01', { month: 'short' }).replace('.', '');
  const fRel = s => {
    const n = tageZwischen(heute(), s.slice(0, 10));
    return n === 0 ? 'Heute' : n === 1 ? 'Morgen' : n === 2 ? 'Übermorgen' : n === -1 ? 'Gestern' : fKurz(s);
  };
  /* mitten im Satz: „heute“ statt „Heute“, Wochentage bleiben groß */
  const fSatz = s => fRel(s).replace(/^(Heute|Morgen|Übermorgen|Gestern)$/, w => w.toLowerCase());
  const fDauer = min => min < 60 ? `${min} Min.` : `${Math.floor(min / 60)} Std.${min % 60 ? ` ${min % 60} Min.` : ''}`;
  const alter = geb => { const g = tag(geb), h = new Date(); let a = h.getFullYear() - g.getFullYear(); if (h.getMonth() < g.getMonth() || (h.getMonth() === g.getMonth() && h.getDate() < g.getDate())) a--; return a; };
  /* Tage bis zum nächsten Geburtstag (0 = heute) */
  const tageBisGeburtstag = geb => {
    const h = heute(), jahr = +h.slice(0, 4);
    const naechster = j => iso(new Date(j, +geb.slice(5, 7) - 1, +geb.slice(8, 10)));
    const d = naechster(jahr) >= h ? naechster(jahr) : naechster(jahr + 1);
    return tageZwischen(h, d);
  };

  /* Bundesweite Feiertage in Deutschland (Ostern nach der Gaußschen Formel) */
  const feiertage = {};
  function feiertag(s) {
    const j = +s.slice(0, 4);
    if (!feiertage[j]) {
      const a = j % 19, b = Math.floor(j / 100), c = j % 100, d = Math.floor(b / 4), e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 19 * l) / 433), n = Math.floor((h + l - 7 * m + 90) / 25);
      const ostern = `${j}-${zwei(n)}-${zwei((h + l - 7 * m + 33 * n + 19) % 32)}`;
      feiertage[j] = { [`${j}-01-01`]: 'Neujahr', [plusTage(ostern, -2)]: 'Karfreitag', [plusTage(ostern, 1)]: 'Ostermontag', [`${j}-05-01`]: 'Tag der Arbeit', [plusTage(ostern, 39)]: 'Christi Himmelfahrt', [plusTage(ostern, 50)]: 'Pfingstmontag', [`${j}-10-03`]: 'Tag der Deutschen Einheit', [`${j}-12-25`]: '1. Weihnachtstag', [`${j}-12-26`]: '2. Weihnachtstag' };
    }
    return feiertage[j][s] || '';
  }

  /* ---------- Geld und Text ---------- */
  const geld = n => (Math.round((+n || 0) * 100) / 100 + 0).toLocaleString('de-DE', { style: 'currency', currency: 'EUR', minimumFractionDigits: Math.round(n * 100) % 100 ? 2 : 0, maximumFractionDigits: 2 }).replace('-', '−');
  const zahl = (n, k = 0) => (+n || 0).toLocaleString('de-DE', { maximumFractionDigits: k });
  const wort = (n, eins, viele) => `${zahl(n)} ${n === 1 ? eins : viele}`;
  /* Länge des längsten Wortes. Damit werden große Überschriften kleiner, wenn ein Wort sonst nicht in die Zeile passt. */
  const laengstes = t => `style="--wort:${Math.max(6, ...String(t || '').split(/[\s/–-]+/).map(w => w.length))}"`;
  /* „Aylin Demir“ wird AD, „Aylin“ wird A */
  const initialen = name => { const t = String(name || '').trim().split(/\s+/); return ((t[0]?.[0] || '') + (t.length > 1 ? t.at(-1)[0] : '')).toUpperCase(); };
  const liste = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' und ' + a.at(-1);
  const summe = (a, fn = x => x) => a.reduce((s, x) => s + (+fn(x) || 0), 0);
  const klein = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss');

  /* ---------- Icons (Phosphor, MIT-Lizenz; Pfade in icons.js) ---------- */
  const ic = (name, voll) => `<svg class="ic" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${BD.ICONS[voll ? name + '!' : name] || BD.ICONS[name] || ''}</svg>`;

  /* Was für ein Laden ist es? Davon hängen Preisliste, Zeichnung, Foto und Farbe ab. mehr: steht beim ersten Start hinter „Etwas anderes“ und kommt ohne Zeichnung aus. eigen: So heißt, was die Inhaberin selbst hineinschreibt (laden.sparte). */
  const ARTEN = {
    lashes: { name: 'Lashes', bild: 'lashes-nah', zeichnung: 'auge', farbe: 'rose' },
    nails: { name: 'Nails', bild: 'nails-schwarz', zeichnung: 'hand', farbe: 'kirsch' },
    haare: { name: 'Friseur', bild: 'haare-waschen', zeichnung: 'haare', farbe: 'kupfer' },
    kosmetik: { name: 'Kosmetik', bild: 'kosmetik-maske', zeichnung: 'gesicht', farbe: 'salbei' },
    makeup: { name: 'Make-up', bild: 'makeup-lippen', mitte: '8%', farbe: 'gold', mehr: 1 },
    waxing: { name: 'Waxing', bild: 'waxing-tuch', mitte: '86%', farbe: 'flieder', mehr: 1 },
    massage: { name: 'Massage', bild: 'massage-oel', farbe: 'kupfer', mehr: 1 },
    fuss: { name: 'Fußpflege', bild: 'fuss-blumen', farbe: 'rose', mehr: 1 },
    pmu: { name: 'Permanent Make-up', bild: 'pmu-braue', farbe: 'eis', mehr: 1 },
    braut: { name: 'Brautstyling', bild: 'braut-haar', farbe: 'perle', mehr: 1 },
    eigen: { name: 'Etwas anderes', bild: 'pinsel', farbe: 'gold', mehr: 1 }
  };
  const artNamen = x => x.arten.map(a => (a === 'eigen' && x.sparte) || ARTEN[a].name), artName = a => artNamen({ arten: [a], sparte: BD.S?.laden?.sparte })[0];
  /* Die acht Lacke, in denen die App glänzen kann. Die Farbwerte stehen in stil.css. */
  const APPFARBEN = { kirsch: 'Kirsche', rose: 'Rosé', flieder: 'Flieder', kupfer: 'Kupfer', gold: 'Gold', salbei: 'Salbei', eis: 'Eisblau', perle: 'Perle' };

  Object.assign(BD, { esc, zwei, iso, tag, minuten, uhr, plusTage, plusMonate, tageZwischen, heute, jetztMin, wochentag, montag, tageImMonat,
    fKurz, fLang, fDatum, fMonat, fMonatKurz, fRel, fSatz, fDauer, alter, tageBisGeburtstag, feiertag, geld, zahl, wort, laengstes, initialen, liste, summe, klein, ic, ARTEN, artNamen, artName, APPFARBEN });
}
