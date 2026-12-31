'use strict';
/* BeautyDesk – Kern: Speicher auf dem Gerät, Navigation, Blätter (Dialoge), Meldungen und Bausteine.
   Jede Seite meldet sich mit BD.seite(...) an, jedes Blatt mit BD.blaetter.name = ..., jede Aktion mit BD.aktionen.name = ... */
{
  const { esc, ic, heute } = BD, L = BD.logik;
  const SCHLUESSEL = 'beautydesk-1';
  const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
  const seiten = {}, blaetter = {}, aktionen = {}, formulare = {}, live = {};

  /* ================= Speicher ================= */
  BD.dauerhaft = true;
  const lies = k => { try { return localStorage.getItem(k); } catch { BD.dauerhaft = false; return null; } };
  const schreib = (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } };
  function laden() {
    let S = null; try { S = JSON.parse(lies(SCHLUESSEL)); } catch { S = null; }
    /* Unveränderte Beispiele wandern jeden Tag mit, damit der Kalender nie veraltet aussieht */
    if (!S || S.v !== 1 || (S.beispiel && !S.geaendert && S.erzeugt !== heute())) S = { ...BD.beispielDaten(), darstellung: S?.darstellung || '' };
    BD.S = BD.auffrischen(S); sichern();
  }
  let gewarnt = false;
  function sichern() {
    if (schreib(SCHLUESSEL, JSON.stringify(BD.S))) return;
    BD.dauerhaft = false;
    if (!gewarnt && BD.S.geaendert) { gewarnt = true; meldung('Dieser Browser speichert nichts. Sichere deine Daten in den Einstellungen, bevor du die App schließt.', { lang: true }); }
  }
  /* Jede Änderung läuft hier durch: ändern, speichern, neu zeichnen, „Rückgängig“ anbieten. fn gibt false zurück, wenn nichts passieren soll. */
  function aendern(text, fn) {
    const alt = JSON.stringify(BD.S), r = fn(BD.S); if (r === false) return false;
    BD.S.geaendert = true; entwurfWeg(); sichern(); zeichne();
    if (text) meldung(text, { rueck: () => { BD.S = JSON.parse(alt); sichern(); nebenbei(); } });
    return r;
  }
  const ersetzen = (S, text) => { BD.S = BD.auffrischen(S); entwurfWeg(); sichern(); blattZu(true); gehe('heute'); zeichne(true); if (text) meldung(text); };
  const neu = art => art + 'x' + (BD.S.nr++).toString(36);

  /* ================= Bilder (IndexedDB, sonst nur solange die App offen ist) ================= */
  const bildurl = new Map(), blobs = new Map(); let lager = null, bildGewarnt = false;
  const oeffnen = () => new Promise((ok, nein) => { const r = indexedDB.open('beautydesk', 1); r.onupgradeneeded = () => r.result.createObjectStore('bilder'); r.onsuccess = () => ok(r.result); r.onerror = () => nein(r.error); });
  /* Zwei Versuche, weil das iPhone die Verbindung trennt, wenn die App länger im Hintergrund war */
  async function db(art, fn) {
    for (let nochmal = true; ; nochmal = false) try {
      lager ||= await oeffnen();
      return await new Promise((ok, nein) => { const t = lager.transaction('bilder', art), r = fn(t.objectStore('bilder')); t.oncomplete = () => ok(r.result); t.onabort = t.onerror = () => nein(t.error || r.error); });
    } catch (e) { lager = null; if (!nochmal) throw e; }
  }
  const merke = (id, blob) => { if (bildurl.has(id)) URL.revokeObjectURL(bildurl.get(id)); blobs.set(id, blob); bildurl.set(id, URL.createObjectURL(blob)); };
  /* Als reine Bytes, denn Safari legt im privaten Modus keine Bilddateien in die Datenbank */
  async function ablegen(id, blob) {
    merke(id, blob);
    try { const daten = await blob.arrayBuffer(); await db('readwrite', o => o.put({ typ: blob.type, daten }, id)); } catch {
      if (!bildGewarnt) meldung('Dieser Browser behält Bilder nur, solange die App offen ist. Eine Sicherung in den Einstellungen nimmt sie mit.', { lang: true }); bildGewarnt = true;
    }
  }
  async function bilderLaden() {
    try {
      const ids = await db('readonly', o => o.getAllKeys()), daten = await db('readonly', o => o.getAll()), text = JSON.stringify([BD.S, Object.values(merker).map(m => m.lesen())]);
      ids.forEach((id, i) => text.includes(`"${id}"`) ? merke(id, new Blob([daten[i].daten], { type: daten[i].typ })) : db('readwrite', o => o.delete(id)).catch(() => {}));
      if (bildurl.size) nebenbei();
    } catch { /* keine Datenbank: Beim ersten Bild kommt der Hinweis */ }
  }
  /* Verkleinert ein Foto auf dem Gerät und legt es ab. Es verlässt den Browser nicht. */
  async function bildSpeichern(datei, max = 1400) {
    const url = URL.createObjectURL(datei), img = new Image();
    try { await new Promise((ok, nein) => { img.onload = ok; img.onerror = () => nein(new Error('Bild')); img.src = url; }); } finally { URL.revokeObjectURL(url); }
    const f = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * f); c.height = Math.round(img.naturalHeight * f); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .86)), id = 'f' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
    await ablegen(id, blob); return { art: 'datei', id };
  }
  const bild = (b, alt = '', x = {}) => {
    if (!b) return ''; if (b.art === 'foto') return `<img src="${esc(b.src)}" alt="${esc(alt)}" style="--ar:${BD.FOTOS[b.src.slice(7, -4)] || 'auto'}" loading="lazy" decoding="async" draggable="false">`;
    if (b.art === 'datei') return bildurl.has(b.id) ? `<img src="${bildurl.get(b.id)}" alt="${esc(alt)}" draggable="false">` : `<span class="kein-bild">${ic('image')}Bild wird geladen</span>`;
    return BD.zeichne[b.art] ? BD.zeichne[b.art](b.p, { natur: b.natur, titel: alt || undefined, ...x }) : '';
  };
  const bildBlob = id => blobs.get(id) || null;
  /* Bild aus einer Sicherung (data:-Adresse) zurückholen */
  async function bildAblegen(id, adresse) { const [kopf, inhalt] = adresse.split(','), roh = atob(inhalt); await ablegen(id, new Blob([Uint8Array.from(roh, z => z.charCodeAt(0))], { type: kopf.slice(5).split(';')[0] })); }
  async function bilderWeg() { bildurl.forEach(u => URL.revokeObjectURL(u)); bildurl.clear(); blobs.clear(); await db('readwrite', o => o.clear()).catch(() => {}); }

  /* ================= Datei speichern ================= */
  /* In der Vorschau auf claude.ai übernimmt die Umgebung das Speichern und fragt vorher nach. Deshalb schon beim Start anklopfen, dann geht es beim Tippen sofort. */
  const umgebung = () => Promise.race([window.claude.use('downloads'), new Promise(ok => setTimeout(ok, 5000, null))]).catch(() => null);
  if (window.claude?.use) umgebung();
  async function datei(was, name, inhalt, typ) {
    if (window.claude?.use) {
      const c = await umgebung();
      try { await c.save({ filename: name, data: inhalt }); return meldung(`${was} gespeichert`); } catch (e) {
        return meldung(`${was} nicht gespeichert${e?.code === 'declined' ? '' : e?.code === 'rate_limited' ? '. Versuch es gleich noch einmal.' : '. Das geht in dieser Ansicht nicht, öffne BeautyDesk dafür im Browser.'}`);
      }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(inhalt instanceof Blob ? inhalt : new Blob([inhalt], { type: typ })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); meldung(`${was} wird gespeichert`);
  }
  async function kopieren(text, ok = 'Text kopiert') {
    try { await navigator.clipboard.writeText(text); } catch {
      const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; ($('#blatt').open ? $('#blatt') : document.body).append(t); t.select(); let g = false; try { g = document.execCommand('copy'); } catch { g = false; } t.remove();
      if (!g) return meldung('Kopieren ist hier gesperrt. Halte den Text gedrückt, um ihn zu markieren.');
    }
    meldung(ok);
  }

  /* ================= Meldungen ================= */
  function meldung(text, { rueck, lang } = {}) {
    $$('.meldung').forEach(m => m.remove());
    const m = document.createElement('div'); m.className = 'meldung'; m.setAttribute('role', 'status');
    m.innerHTML = `<span>${esc(text)}</span>${rueck ? '<button type="button">Rückgängig</button>' : ''}`;
    ($('#blatt').open ? $('#blatt') : document.body).append(m);
    const weg = () => m.remove(), uhr = setTimeout(weg, lang ? 9000 : rueck ? 6500 : 3200);
    m.onclick = () => { clearTimeout(uhr); weg(); };              // antippen räumt sie weg
    if (rueck) $('button', m).onclick = e => { e.stopPropagation(); clearTimeout(uhr); weg(); rueck(); meldung('Rückgängig gemacht'); };
  }

  /* ================= Navigation ================= */
  const MENUE = [
    ['', [['heute', 'Heute', 'sun-horizon'], ['kalender', 'Kalender', 'calendar-blank'], ['kundinnen', 'Kundinnen', 'users-three'], ['galerie', 'Galerie', 'images'], ['finanzen', 'Finanzen', 'chart-bar'], ['preise', 'Preisliste', 'tag'], ['assistent', 'Assistent', 'sparkle']]],
    ['Kundinnen binden', [['nachrichten', 'Nachrichten', 'chat-circle-text'], ['warteliste', 'Warteliste', 'hourglass-medium'], ['gutscheine', 'Gutscheine', 'gift'], ['bewertungen', 'Bewertungen', 'star'], ['formulare', 'Formulare', 'clipboard-text']]],
    ['Studio', [['studio', 'Studio-Profil', 'storefront'], ['buchen', 'Buchungsseite', 'device-mobile'], ['team', 'Team', 'identification-card'], ['urlaub', 'Urlaub', 'airplane-tilt'], ['lager', 'Materiallager', 'package'], ['lexikon', 'Beauty-Lexikon', 'book-open-text']]],
    ['Konto', [['abo', 'Abo', 'crown'], ['einstellungen', 'Einstellungen', 'gear-six'], ['admin', 'App-Verwaltung', 'buildings']]]
  ];
  /* iPhones vor iOS 17.5 kennen light-dark() nicht: Dann jede Farbe einzeln nachreichen, einmal hell und einmal dunkel */
  if (!CSS.supports('color', 'light-dark(#000, #fff)')) try {
    const stil = document.createElement('style');
    for (const b of document.styleSheets) for (const r of b.cssRules) if (r.selectorText?.startsWith(':root')) {
      const paare = [...r.style].map(n => [n, r.style.getPropertyValue(n).match(/light-dark\((#\w+), (#\w+)\)/)]).filter(([, m]) => m), satz = i => `{ ${paare.map(([n, m]) => `${n}: ${m[i]}`).join('; ')} }`, w = r.selectorText;
      if (paare.length) stil.textContent += `${w} ${satz(1)} ${w}[data-theme=dark] ${satz(2)} @media (prefers-color-scheme: dark) { ${w}:not([data-theme=light]) ${satz(2)} } `;
    }
    document.head.append(stil);
  } catch { /* dann bleibt es bei den Farben, die der Browser versteht */ }
  /* Hell oder Dunkel: normalerweise wie am Gerät, in den Einstellungen fest wählbar */
  const wurzel = document.documentElement; let vorgabe = wurzel.dataset.theme || '';
  const setze = t => { if ((wurzel.dataset.theme || '') !== t) { if (t) wurzel.dataset.theme = t; else delete wurzel.dataset.theme; } };
  const thema = () => setze(BD.S?.darstellung || vorgabe);
  new MutationObserver(() => { const t = wurzel.dataset.theme || ''; if (t !== (BD.S?.darstellung || vorgabe)) { vorgabe = t; thema(); } }).observe(wurzel, { attributeFilter: ['data-theme'] });

  const seite = (name, def) => { seiten[name] = { name, ...def }; };
  const weg = () => (location.hash.slice(1) || 'heute').split('-');
  const gehe = hash => { if (location.hash.slice(1) !== hash) location.hash = hash; };
  const sichtbar = name => { const s = seiten[name]; return s && (!s.recht || L.darf(BD.S, s.recht)) && !(s.nurChefin && BD.S.ansicht); };
  const zaehler = name => name === 'nachrichten' ? L.nachrichten(BD.S).length : name === 'warteliste' ? BD.S.warteliste.length : name === 'lager' ? L.nachbestellen(BD.S).length : name === 'admin' ? BD.S.admin.tickets.filter(t => t.status !== 'erledigt').length : 0;
  const verlauf = [], rollen = new Map(); let letzter = '';

  function gesperrt(s) {
    const p = L.paketFuer(BD.S, s.funktion);
    return `<div class="sperre"><div class="sperre-bild">${ic('lock-simple', 1)}</div><h2>${esc(L.FUNKTIONEN[s.funktion])}</h2><p>${esc(s.wozu || '')} Das gehört zum Paket ${esc(p?.name || 'Premium')}, du nutzt gerade ${esc(L.paket(BD.S).name)}.</p><a class="knopf haupt" href="#abo">Pakete vergleichen</a></div>`;
  }
  /* In einer Reihe zum Wischen soll der gewählte Knopf zu sehen sein */
  const inSicht = () => $$('.filter').forEach(r => { const a = r.querySelector('[aria-pressed=true]'); if (a && r.scrollWidth > r.clientWidth) r.scrollLeft = a.offsetLeft - r.offsetLeft - (r.clientWidth - a.offsetWidth) / 2; });
  /* Textfelder wachsen mit ihrem Text, damit nichts verdeckt ist */
  const strecke = e => { const mehr = e.scrollHeight - e.clientHeight; if (mehr > 0) e.style.height = `${e.offsetHeight + mehr}px`; }, strecken = () => $$('textarea').forEach(strecke);
  function zeichne(nachOben) {
    const [name, ...arg] = weg(), s = sichtbar(name) ? seiten[name] : seiten.heute, S = BD.S, w = document.documentElement;
    const zu = s.funktion && !L.imPaket(S, s.funktion), pur = s.pur && !zu; w.dataset.farbe = S.studio.farbe; w.dataset.seite = s.name; w.classList.toggle('pur', !!pur); w.classList.toggle('gast', !!s.fuerKundin && !zu); thema();
    const fokus = document.activeElement?.id, auswahl = (() => { try { return document.activeElement.selectionStart; } catch { return null; } })();
    const titel = typeof s.titel === 'function' ? s.titel(arg) : s.titel;
    if (titel === null) return gehe(typeof s.zurueck === 'function' ? s.zurueck(arg) : s.zurueck || 'heute');
    document.title = s.name === 'heute' ? 'BeautyDesk' : `${titel} – BeautyDesk`;
    $('#oben').innerHTML = pur ? '' : oben(s, titel, arg);
    $('#kopf').innerHTML = pur ? '' : (s.ohneTitel && !zu ? '' : `<h1 tabindex="-1" ${BD.laengstes(titel)}>${esc(titel)}</h1>`) + (zu ? '' : s.kopf?.(arg) || '');
    $('#inhalt').innerHTML = zu ? gesperrt(s) : s.inhalt(arg);
    $('#leiste').innerHTML = seitenleiste(s.name); $('#tabs').innerHTML = tabs(s);
    inSicht(); strecken(); if (!zu) s.nach?.(arg);
    if (offen.length) zeichneBlatt();
    if (nachOben === true) { scrollTo(0, 0); } else if (fokus && !offen.length) { const f = document.getElementById(fokus); if (f && f !== document.activeElement) { f.focus({ preventScroll: true }); try { f.setSelectionRange(auswahl, auswahl); } catch { /* kein Textfeld */ } } }
  }
  function oben(s, titel, arg) {
    const S = BD.S, p = S.ansicht && L.finde(S, 'team', S.ansicht), ich = p || S.team[0];
    return `<div class="oben-zeile">${s.haupt ? `<a class="marke" href="#heute" aria-label="BeautyDesk, zur Startseite">${S.studio.logo ? `<span class="studiologo">${bild(S.studio.logo, '')}</span>` : BD.zeichne.logo()}<b>${esc(S.studio.name)}</b></a>`
      : `<button type="button" class="rund" data-akt="zurueck" data-ziel="${esc(typeof s.zurueck === 'function' ? s.zurueck(arg) : s.zurueck || 'mehr')}" aria-label="Zurück">${ic('arrow-left')}</button><b class="oben-titel" aria-hidden="true">${esc(titel)}</b>`}
      <span class="oben-rechts">${s.aktionen?.(arg) || ''}${s.haupt ? `<button type="button" class="rund" data-akt="suche" aria-label="Suchen">${ic('magnifying-glass')}</button><button type="button" class="ich" data-akt="ansicht" aria-label="Angemeldet als ${esc(ich.name)}. Ansicht wechseln">${esc(BD.initialen(...ich.name.split(' ')))}</button>` : ''}</span></div>
      ${p ? `<div class="ansicht"><span>Ansicht von ${esc(p.name)}</span><button type="button" data-akt="ansicht-setzen" data-id="">Zurück zur Inhaberin</button></div>` : ''}`;
  }
  const punkt = (name, text, i, aktiv) => { const n = zaehler(name); return `<a href="#${name}" ${aktiv ? 'aria-current="page"' : ''}>${ic(i, aktiv)}<span>${text}</span>${n ? `<em>${n}</em>` : ''}</a>`; };
  const seitenleiste = aktiv => `<a class="marke" href="#heute">${BD.zeichne.logo()}<b>BeautyDesk</b></a><button type="button" class="knopf haupt" data-akt="termin-neu">${ic('plus')}Neuer Termin</button>
    <div class="leiste-punkte">${MENUE.map(([t, l]) => { const p = l.filter(([n]) => sichtbar(n)); return p.length ? `${t ? `<h2>${t}</h2>` : ''}${p.map(([n, x, i]) => punkt(n, x, i, n === aktiv || seiten[aktiv]?.gehoertZu === n)).join('')}` : ''; }).join('')}</div>`;
  const tabs = s => { const a = s.name, zu = seiten[a].gehoertZu || a, haupt = ['heute', 'kalender', 'kundinnen'];
    return `${punkt('heute', 'Heute', 'sun-horizon', a === 'heute')}${punkt('kalender', 'Kalender', 'calendar-blank', a === 'kalender')}<button type="button" class="tab-plus" data-akt="neu" aria-label="Neu anlegen">${ic('plus')}</button>${punkt('kundinnen', 'Kundinnen', 'users-three', zu === 'kundinnen')}${punkt('mehr', 'Mehr', 'squares-four', !haupt.includes(zu))}`; };

  seite('mehr', { titel: 'Mehr', haupt: true, inhalt: () => MENUE.map(([t, l], i) => { const p = l.filter(([n]) => sichtbar(n) && !['heute', 'kalender', 'kundinnen'].includes(n)); return p.length ? `<section class="abschnitt"><h2>${t || 'Täglich'}</h2><div class="kacheln">${p.map(([n, x, ico]) => { const z = zaehler(n), zu = seiten[n].funktion && !L.imPaket(BD.S, seiten[n].funktion); return `<a href="#${n}">${ic(ico, i === 0)}<span>${x}</span>${zu ? `<i class="schloss" aria-label="Nicht im Paket">${ic('lock-simple', 1)}</i>` : z ? `<em>${z}</em>` : ''}</a>`; }).join('')}</div></section>` : ''; }).join('') });

  addEventListener('hashchange', () => {
    const hash = location.hash.slice(1); if (hash === letzter) return; rollen.set(letzter, scrollY); entwurfWeg();
    const rueck = verlauf.length > 1 && verlauf.at(-2) === hash; if (rueck) verlauf.pop(); else verlauf.push(hash);
    letzter = hash; if (offen.length) blattZu(true); zeichne(true);
    if (rueck) scrollTo(0, rollen.get(hash) || 0); else $('#kopf h1')?.focus({ preventScroll: true });
  });
  aktionen.zurueck = d => { verlauf.length > 1 ? history.back() : gehe(d.ziel); };
  aktionen.gehe = d => { blattZu(true); gehe(d.hash); };

  /* ================= Blätter ================= */
  let offen = [];
  const blatt = (name, arg = {}) => { offen.push({ name, arg }); zeichneBlatt(true); };
  function blattZu(alle) { offen = alle ? [] : offen.slice(0, -1); if (offen.length) return zeichneBlatt(true); if (!eingabeSeite()) entwurfWeg(); if ($('#blatt').open) $('#blatt').close(); }
  function zeichneBlatt(frisch) {
    if (!offen.length) return; const d = $('#blatt'), { name, arg } = offen.at(-1), b = blaetter[name](arg); if (!b) return blattZu();
    const roll = frisch ? 0 : $('.b-inhalt', d)?.scrollTop || 0, fokus = frisch ? '' : document.activeElement?.id, m = frisch ? null : $('.meldung', d);
    d.className = b.klasse || ''; d.setAttribute('aria-label', b.titel);
    d.innerHTML = `<div class="b-kopf">${offen.length > 1 ? `<button type="button" class="rund" data-akt="blatt-zu" aria-label="Zurück">${ic('arrow-left')}</button>` : ''}<h2>${esc(b.titel)}</h2><button type="button" class="rund" data-akt="blatt-alle-zu" aria-label="Schließen">${ic('x')}</button></div><div class="b-inhalt">${b.inhalt}</div>${b.fuss ? `<div class="b-fuss">${b.fuss}</div>` : ''}`;
    if (!d.open) d.showModal(); if (m) { m.classList.add('steht'); d.append(m); }
    strecken(); $('.b-inhalt', d).scrollTop = roll; inSicht(); b.nach?.(d); vormerken();
    if (fokus) document.getElementById(fokus)?.focus({ preventScroll: true }); else if (frisch) { const a = $('[data-fokus]', d); if (a) a.focus(); else $('.b-kopf .rund:last-child', d).blur(); }
  }
  aktionen['blatt-zu'] = () => blattZu();
  aktionen['blatt-alle-zu'] = () => blattZu(true);
  /* Rückfrage nur, wenn sich etwas nicht rückgängig machen lässt */
  blaetter.frage = a => ({ titel: a.titel, inhalt: `<p class="fliess">${esc(a.text)}</p>`, fuss: `<button type="button" class="knopf still" data-akt="blatt-zu">Abbrechen</button><button type="button" class="knopf gefahr" data-akt="frage-ja">${esc(a.ja)}</button>` });
  aktionen['frage-ja'] = () => { const f = offen.at(-1).arg.fn; blattZu(true); f(); };

  /* ================= Angefangene Eingaben ================= */
  /* Das Handy lädt die Seite neu, wenn man kurz telefoniert oder eine neue Version erscheint. Was schon eingetippt war, steht am selben Tag wieder da.
     Abgelegt wird schon beim Eintippen und nicht erst beim Verlassen: Eine neue Version startet, bevor die alte Seite geht, und bei einem Absturz geht niemand mehr.
     BD.entwurf(name, lesen, setzen): so meldet jede Datei an, was sie sich neben den Eingabefeldern merkt. */
  const ENTWURF = SCHLUESSEL + '-entwurf', merker = {}; let angefangen = false, ablage = 0;
  const entwurf = (name, lesen, setzen) => { merker[name] = { lesen, setzen }; };
  const vormerken = () => { ablage ||= setTimeout(() => { ablage = 0; ablegenEntwurf(); }, 150); };
  const eingabeSeite = () => !!seiten[weg()[0]]?.eingabe, begonnen = () => { angefangen = true; vormerken(); };
  const entwurfWeg = () => { if (!angefangen) return; angefangen = false; try { localStorage.removeItem(ENTWURF); } catch { /* kein Speicher, dann liegt auch nichts da */ } };
  const anKreuz = e => /radio|checkbox/.test(e.type), kennung = e => e.id || e.name + (anKreuz(e) ? `=${e.value}` : '');
  const felder = () => $$(['#blatt', eingabeSeite() && '#inhalt'].filter(Boolean).map(w => `${w} :is(input, select, textarea)`).join()).filter(e => kennung(e) && e.type !== 'file');
  const abschrift = () => felder().map(e => [kennung(e), anKreuz(e) ? e.checked : e.value]);
  /* Zwei Durchgänge, weil manche Auswahl weitere Felder erst einblendet */
  const fuelle = liste => [1, 2].forEach(() => liste.forEach(([k, w]) => {
    const e = felder().find(f => kennung(f) === k); if (!e || (anKreuz(e) ? e.checked === w || (e.type === 'radio' && !w) : e.value === w)) return;
    if (anKreuz(e)) e.checked = w; else e.value = w; ['input', 'change'].forEach(a => e.dispatchEvent(new Event(a, { bubbles: true })));
  }));
  const stand = () => ({ tag: heute(), hash: location.hash.slice(1), offen: offen.filter(b => !b.arg.fn), merker: Object.fromEntries(Object.entries(merker).map(([n, m]) => [n, m.lesen()])), felder: abschrift(), roll: [scrollY, $('#blatt .b-inhalt')?.scrollTop || 0] });
  const ablegenEntwurf = () => { if (angefangen) schreib(ENTWURF, JSON.stringify(stand())); };
  function weiter(x) {
    if (!x?.felder || x.tag !== heute()) return;
    try {
      Object.entries(x.merker).forEach(([n, w]) => merker[n]?.setzen(w));
      if (location.hash.slice(1) !== x.hash) { location.hash = letzter = x.hash; verlauf.push(letzter); }
      zeichne(true); offen = x.offen; zeichneBlatt(true); fuelle(x.felder); scrollTo(0, x.roll[0]); $('#blatt .b-inhalt')?.scrollTo(0, x.roll[1]); begonnen(); meldung('Weiter, wo du aufgehört hast.');
    } catch { angefangen = false; blattZu(true); zeichne(true); }
  }
  /* Neu zeichnen, ohne dass Eingetipptes verschwindet: für alles, was die Nutzerin nicht selbst angestoßen hat */
  function nebenbei() { const f = angefangen ? abschrift() : []; zeichne(); fuelle(f); }

  /* ================= Ereignisse ================= */
  const werte = f => { const o = {}; for (const el of f.elements) { if (!el.name || el.disabled || el.type === 'file') continue; const viele = el.name.endsWith('[]'), n = viele ? el.name.slice(0, -2) : el.name; if (viele) { o[n] ||= []; if (el.type !== 'checkbox' || el.checked) o[n].push(el.value.trim()); } else if (el.type === 'checkbox') o[n] = el.checked; else if (el.type === 'radio') { if (el.checked) o[n] = el.value; else o[n] ??= ''; } else o[n] = el.value.trim(); } return o; };
  function lauschen() {
    document.addEventListener('click', e => { const el = e.target.closest('[data-akt]'); if (!el || el.disabled) return; const fn = aktionen[el.dataset.akt]; if (!fn) return; if (el.tagName === 'A') e.preventDefault();
      const vorher = angefangen, oben = offen.at(-1); if (el.closest('#blatt') || eingabeSeite()) begonnen(); fn(el.dataset, el, e); if (offen.at(-1) !== oben) angefangen &&= vorher; });
    document.addEventListener('submit', e => { const f = e.target.closest('form[data-form]'); if (!f) return; e.preventDefault(); formulare[f.dataset.form]?.(werte(f), f); });
    ['input', 'change'].forEach(a => document.addEventListener(a, e => { if (e.target.closest('#blatt') || eingabeSeite()) begonnen(); }, true));
    addEventListener('resize', strecken); addEventListener('pagehide', ablegenEntwurf); document.addEventListener('visibilitychange', () => { if (document.hidden) ablegenEntwurf(); });
    document.addEventListener('change', e => { const el = e.target.closest('[data-bei]'); if (el) aktionen[el.dataset.bei]?.({ ...el.dataset, wert: e.target.type === 'checkbox' ? e.target.checked : e.target.value }, e.target, e); });
    document.addEventListener('input', e => { if (e.target.matches('textarea')) strecke(e.target); const el = e.target.closest('[data-live]'); if (el) live[el.dataset.live]?.(e.target.value, e.target); });
    const d = $('#blatt'); d.addEventListener('cancel', e => { e.preventDefault(); blattZu(); }); d.addEventListener('close', () => { if (d.open) return; offen = []; const m = $('.meldung', d); if (m) { m.classList.add('steht'); document.body.append(m); } d.innerHTML = ''; });   /* kommt verzögert: vielleicht ist schon das nächste Blatt offen */ let unten = null; d.addEventListener('pointerdown', e => { unten = e.target; }); d.addEventListener('click', e => { if (e.target === d && unten === d) blattZu(true); });
    addEventListener('storage', e => { if (e.key === SCHLUESSEL && e.newValue) { BD.S = JSON.parse(e.newValue); nebenbei(); } });
    /* Kopfzeile bekommt den Titel, sobald die große Überschrift aus dem Bild rollt */
    addEventListener('scroll', () => document.documentElement.classList.toggle('gerollt', scrollY > 56), { passive: true });
  }

  /* ================= Bausteine ================= */
  const attr = o => Object.entries(o).map(([k, v]) => v === true ? ` ${k}` : v === false || v == null ? '' : ` ${k}="${esc(v)}"`).join('');
  const daten = o => attr(Object.fromEntries(Object.entries(o || {}).map(([k, v]) => ['data-' + k, v])));
  const knopf = (text, { akt, d, art = 'neben', i, typ = 'button', form, hash, aus, klasse = '' } = {}) => hash ? `<a class="knopf ${art} ${klasse}" href="#${hash}">${i ? ic(i) : ''}${esc(text)}</a>` : `<button type="${typ}" class="knopf ${art} ${klasse}"${attr({ 'data-akt': akt, form, disabled: aus })}${daten(d)}>${i ? ic(i) : ''}${esc(text)}</button>`;
  const rund = (i, text, akt, d, klasse = '') => `<button type="button" class="rund ${klasse}" data-akt="${akt}"${daten(d)} aria-label="${esc(text)}">${ic(i)}</button>`;
  const feld = (label, name, wert = '', { typ = 'text', zeilen, einheit, hinweis, id, klasse = '', bei, live: li, ...x } = {}) => {
    const a = attr({ name, id: id || 'f-' + name, 'data-bei': bei, 'data-live': li, autocomplete: 'off', ...x }), h = hinweis ? `<small>${hinweis}</small>` : '';
    return `<label class="feld ${klasse}"><span>${label}</span>${zeilen ? `<textarea rows="${zeilen}"${a}>${esc(wert)}</textarea>` : `<span class="feld-innen"><input type="${typ}" value="${esc(wert)}"${a}>${einheit ? `<i>${einheit}</i>` : ''}</span>`}${h}</label>`;
  };
  const wahl = (label, name, optionen, wert, { hinweis, bei, id, klasse = '' } = {}) => `<label class="feld ${klasse}"><span>${label}</span><span class="feld-innen wahl"><select name="${name}" id="${id || 'f-' + name}"${bei ? ` data-bei="${bei}"` : ''}>${optionen.map(o => { const [v, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}"${String(v) === String(wert ?? '') ? ' selected' : ''}>${esc(t)}</option>`; }).join('')}</select>${ic('caret-down')}</span>${hinweis ? `<small>${hinweis}</small>` : ''}</label>`;
  const chips = (label, name, optionen, wert, { viele, bei, stumm, klasse = '' } = {}) => `<fieldset class="chips ${klasse}"${bei ? ` data-bei="${bei}"` : ''}><legend${stumm ? ' class="nur-vorlesen"' : ''}>${label}</legend>${optionen.map(o => { const [v, t, vor] = Array.isArray(o) ? o : [o, o]; return `<label class="chip"><input type="${viele ? 'checkbox' : 'radio'}" name="${name}${viele ? '[]' : ''}" value="${esc(v)}"${(viele ? (wert || []).includes(v) : String(v) === String(wert ?? '')) ? ' checked' : ''}><span>${vor || ''}${esc(t)}</span></label>`; }).join('')}</fieldset>`;
  const schalter = (label, name, an, { hinweis, bei, d } = {}) => `<label class="schalter"><span><b>${label}</b>${hinweis ? `<small>${hinweis}</small>` : ''}</span><input type="checkbox" role="switch" name="${name}"${an ? ' checked' : ''}${bei ? ` data-bei="${bei}"` : ''}${daten(d)}></label>`;
  /* Filterleiste aus Links oder Aktionen */
  const filter = (akt, optionen, wert, label = 'Filter') => `<div class="filter" role="group" aria-label="${label}">${optionen.map(([v, t, n]) => `<button type="button" data-akt="${akt}" data-wert="${esc(v)}" aria-pressed="${v === wert}">${esc(t)}${n != null ? `<i>${n}</i>` : ''}</button>`).join('')}</div>`;
  const zeile = ({ i, vorn, titel, sub, rechts, hash, akt, d, klasse = '', warn }) => {
    const innen = `${vorn || (i ? `<span class="z-ic">${ic(i)}</span>` : '')}<span class="z-text"><b>${esc(titel)}</b>${sub ? `<small>${sub}</small>` : ''}${warn ? `<small class="warn">${ic('warning', 1)}${esc(warn)}</small>` : ''}</span>${rechts != null ? `<span class="z-rechts">${rechts}</span>` : ''}`;
    return hash ? `<a class="zeile ${klasse}" href="#${hash}">${innen}</a>` : akt ? `<button type="button" class="zeile ${klasse}" data-akt="${akt}"${daten(d)}>${innen}</button>` : `<div class="zeile ${klasse}">${innen}</div>`;
  };
  const abschnitt = (titel, inhalt, { rechts = '', klasse = '' } = {}) => `<section class="abschnitt ${klasse}"><div class="a-kopf"><h2>${esc(titel)}</h2>${rechts}</div>${inhalt}</section>`;
  const leer = (i, titel, text = '', k = '') => `<div class="leer">${ic(i)}<b>${esc(titel)}</b>${text ? `<p>${esc(text)}</p>` : ''}${k}</div>`;
  const hauptbereich = k => { const z = {}; BD.S.termine.forEach(t => { if (t.kid === k.id && L.belegt(t)) { const b = L.bereichVon(BD.S, t); z[b] = (z[b] || 0) + 1; } }); return Object.keys(z).sort((a, b) => z[b] - z[a])[0] || Object.keys(k.profile || {})[0] || ''; };
  const avatar = (k, { gross, b } = {}) => `<span class="avatar ${gross ? 'gross' : ''}" data-b="${b ?? (k.profile ? hauptbereich(k) : k.bereiche?.[0] || '')}" aria-hidden="true">${k.bild ? bild(k.bild) : esc(BD.initialen(k.vor || k.name?.split(' ')[0], k.nach || k.name?.split(' ')[1]))}</span>`;
  const status = t => `<span class="status s-${t.status}">${ic({ ausstehend: 'hourglass-medium', bestaetigt: 'check', fertig: 'seal-check', abgesagt: 'x', noshow: 'prohibit' }[t.status])}${L.STATUS[t.status]}</span>`;
  const zahlung = t => { const [text, art] = L.zahlstatus(t); return `<span class="zahl z-${art || 'neutral'}">${esc(text)}</span>`; };
  const num = s => { s = String(s ?? '').replace(/[^\d.,-]/g, ''); if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); else if (/\.\d{3}$/.test(s) && !/^0\./.test(s)) s = s.replace(/\./g, ''); return +s || 0; };
  const komma = n => n == null || n === '' ? '' : String(n).replace('.', ',');
  const betrag = n => n == null || n === '' || Number.isInteger(+n) ? komma(n) : (+n).toFixed(2).replace('.', ',');   // 62 oder 14,90
  const sterne = n => `<span class="sterne" role="img" aria-label="${n} von 5 Sternen">${[1, 2, 3, 4, 5].map(i => `<span class="${i <= Math.round(n) ? 'an' : ''}">${ic('star', 1)}</span>`).join('')}</span>`;

  Object.assign(BD, { menue: () => MENUE.flatMap(([, l]) => l).filter(([n]) => sichtbar(n)), $, $$, seite, seiten, blaetter, aktionen, formulare, live, laden, sichern, aendern, ersetzen, neu, zeige: zeichne, zeigeBlatt: zeichneBlatt, entwurf, begonnen, gehe, weg, blatt, blattZu, meldung, kopieren, datei, bild, bildurl, bildSpeichern, bilderLaden, bildBlob, bildAblegen, bilderWeg, lauschen,
    attr, daten, knopf, rund, feld, wahl, chips, schalter, filter, zeile, abschnitt, leer, avatar, hauptbereich, status, zahlung, num, komma, betrag, sterne, SCHLUESSEL, start() { laden(); letzter = location.hash.slice(1) || 'heute'; verlauf.push(letzter); lauschen(); zeichne(true);
      const alt = lies(ENTWURF); if (alt) { angefangen = true; entwurfWeg(); try { weiter(JSON.parse(alt)); } catch { /* unlesbar: normal starten */ } } bilderLaden();
      const neueVersion = window.claude?.hot; neueVersion?.snapshot?.(() => angefangen ? JSON.parse(JSON.stringify(stand())) : {}); neueVersion?.ready?.(x => { if (!angefangen) weiter(x); }); } });
}
