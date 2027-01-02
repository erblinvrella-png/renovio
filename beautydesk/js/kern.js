'use strict';
/* BeautyDesk – Kern: Speicher auf dem Gerät, Seiten, Blätter (Dialoge), Meldungen und Bausteine.
   Jede Seite meldet sich mit BD.seite(...) an, jedes Blatt mit BD.blaetter.name = ..., jede Aktion mit BD.aktionen.name = ... */
{
  const { esc, ic, heute } = BD;
  const SCHLUESSEL = 'beautydesk-2';
  const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
  const seiten = {}, blaetter = {}, aktionen = {}, formulare = {}, live = {};

  /* ================= Speicher ================= */
  const lies = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const schreib = (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } };
  function laden() {
    let S = null; try { S = JSON.parse(lies(SCHLUESSEL)); } catch { S = null; }
    if (S?.v !== 2) S = BD.leer();
    /* Unberührte Beispiele wandern jeden Tag mit, damit der Kalender nie veraltet aussieht */
    if (S.beispiel && !S.geaendert && (S.beispiel !== heute() || !S.extras)) S = BD.mitBeispielen(S.laden.arten, S.laden.name, S.laden.sparte);
    BD.S = BD.ergaenze(S);
  }
  let gewarnt = false;
  function sichern() {
    if (schreib(SCHLUESSEL, JSON.stringify(BD.S)) || gewarnt) return;
    gewarnt = true; meldung('Dieser Browser speichert nichts. Speichere unter „Laden“ eine Sicherung, bevor du die App schließt.', { lang: true });
  }
  /* Jede Änderung läuft hier durch: ändern, speichern, neu zeichnen, „Rückgängig“ anbieten. fn gibt false zurück, wenn nichts passieren soll. */
  let gebeten = false;
  function aendern(text, fn) {
    const alt = JSON.stringify(BD.S), r = fn(BD.S); if (r === false) return false;
    if (!gebeten) { gebeten = true; navigator.storage?.persist?.().catch(() => {}); }        // Bitte an den Browser, die Daten nicht von selbst wegzuräumen
    /* Wer mitten im Termin eine Kundin anlegt oder mitten in der Behandlung eine Angabe, ist darunter noch nicht fertig */
    BD.S.geaendert = true; if (offen.some(b => b.eingabe)) begonnen(); else entwurfWeg(); sichern(); zeichne();
    if (text) meldung(text, { rueck: () => { BD.S = JSON.parse(alt); sichern(); nebenbei(); } });
    return r;
  }
  const ersetzen = (S, text) => { BD.S = BD.ergaenze(S); entwurfWeg(); sichern(); blattZu(true); gehe('termine'); zeichne(true); if (text) meldung(text); };
  const neu = art => art + 'x' + (BD.S.nr++).toString(36);

  /* ================= Bilder (IndexedDB, sonst nur solange die App offen ist) ================= */
  const bildurl = new Map(), blobs = new Map(); let lager = null, bildGewarnt = false;
  const oeffnen = () => new Promise((ok, nein) => { const r = indexedDB.open(SCHLUESSEL, 1); r.onupgradeneeded = () => r.result.createObjectStore('bilder'); r.onsuccess = () => ok(r.result); r.onerror = () => nein(r.error); });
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
      if (!bildGewarnt) meldung('Dieser Browser behält Bilder nur, solange die App offen ist. Eine Sicherung nimmt sie mit.', { lang: true }); bildGewarnt = true;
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
  /* b: { art: 'foto', src } liegt der App bei, { art: 'datei', id } hat die Nutzerin aufgenommen */
  const bild = (b, alt = '') => !b ? '' : b.art === 'foto' ? `<img src="bilder/${esc(b.src)}.jpg" alt="${esc(alt)}" style="--ar:${BD.FOTOS[b.src] || 'auto'}" decoding="async" draggable="false">`
    : bildurl.has(b.id) ? `<img src="${bildurl.get(b.id)}" alt="${esc(alt)}" draggable="false">` : `<span class="kein-bild">${ic('image')}</span>`;
  const bildBlob = id => blobs.get(id) || null;
  /* Bild aus einer Sicherung (data:-Adresse) zurückholen */
  async function bildAblegen(id, adresse) { const [kopf, inhalt] = adresse.split(','), roh = atob(inhalt); await ablegen(id, new Blob([Uint8Array.from(roh, z => z.charCodeAt(0))], { type: kopf.slice(5).split(';')[0] })); }
  async function bilderWeg() { bildurl.forEach(u => URL.revokeObjectURL(u)); bildurl.clear(); blobs.clear(); await db('readwrite', o => o.clear()).catch(() => {}); }
  /* Was die erste, größere Fassung auf diesem Gerät abgelegt hat */
  const altesWeg = () => { try { ['beautydesk-1', 'beautydesk-1-entwurf'].forEach(k => localStorage.removeItem(k)); indexedDB.deleteDatabase('beautydesk'); } catch { /* kein Speicher, dann liegt auch nichts da */ } };

  /* ================= Datei speichern ================= */
  /* In der Vorschau auf claude.ai übernimmt die Umgebung das Speichern und fragt vorher nach. Deshalb schon beim Start anklopfen, dann geht es beim Tippen sofort. */
  const umgebung = () => Promise.race([window.claude.use('downloads'), new Promise(ok => setTimeout(ok, 5000, null))]).catch(() => null);
  if (window.claude?.use) umgebung();
  /* Gibt true zurück, wenn die Datei angenommen wurde */
  async function datei(was, name, inhalt, typ) {
    if (window.claude?.use) {
      const c = await umgebung();
      try { await c.save({ filename: name, data: inhalt }); meldung(`${was} gespeichert`); return true; } catch (e) {
        meldung(`${was} nicht gespeichert${e?.code === 'declined' ? '' : e?.code === 'rate_limited' ? '. Versuch es gleich noch einmal.' : '. Das geht in dieser Ansicht nicht, öffne BeautyDesk dafür im Browser.'}`); return false;
      }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([inhalt], { type: typ })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); meldung(`${was} wird gespeichert`); return true;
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

  /* ================= Seiten ================= */
  const TABS = [['termine', 'Termine', 'calendar-blank'], ['kundinnen', 'Kundinnen', 'users-three'], ['geld', 'Geld', 'wallet'], ['laden', 'Laden', 'storefront']];
  /* Nach dem Neuzeichnen bleibt der Fokus, wo er war. Ein Element wird wiedererkannt an seiner id, an Name und Wert oder an Aktion und Daten. */
  const merkmal = e => !e || e === document.body ? '' : e.id || (e.name ? `${e.name}=${e.value}` : e.dataset.akt ? JSON.stringify(e.dataset) : e.getAttribute('href') || '');
  const wieder = (m, w = document) => { const e = $$('a, button, input, select, textarea', w).find(x => merkmal(x) === m); if (e && e !== document.activeElement) e.focus({ preventScroll: true }); return e; };

  /* def: { tab, titel, kopf, inhalt, taste: [Text, Aktion, Icon, Daten], zurueck, eingabe, uhr, nach, buehne: 'tag' oder 'gross' für das Foto oben, rechts: Knopf neben dem Zurück-Pfeil }. titel, kopf, inhalt, taste und zurueck dürfen Funktionen sein. titel null heißt: gibt es nicht mehr. */
  const seite = (name, def) => { seiten[name] = { name, ...def }; };
  const weg = () => (location.hash.slice(1) || 'termine').split('-');
  const gehe = hash => { if (location.hash.slice(1) !== hash) location.hash = hash; };
  const wert = (x, arg) => typeof x === 'function' ? x(arg) : x;
  const aktuelle = () => { const n = weg()[0]; return !BD.S.laden ? seiten.start : seiten[n === 'start' ? 'termine' : n] || seiten.termine; };
  const verlauf = [], rollen = new Map(); let letzter = '';
  /* BD.danach(fn): läuft nach jedem Zeichnen und wenn ein Blatt zugeht, zum Beispiel für den Hinweis vom Timer */
  const nachher = [], danach = fn => { nachher.push(fn); }, folgen = () => nachher.forEach(f => f());

  /* In einer Reihe zum Wischen soll der gewählte Knopf zu sehen sein */
  const inSicht = () => $$('.wisch, .reihen .chips > div').forEach(r => { const a = r.querySelector('[aria-pressed=true], :checked')?.closest('button, label'); if (a && r.scrollWidth > r.clientWidth) r.scrollLeft = a.offsetLeft - r.offsetLeft - (r.clientWidth - a.offsetWidth) / 2; });
  /* Textfelder wachsen mit ihrem Text, damit nichts verdeckt ist */
  const strecke = e => { const mehr = e.scrollHeight - e.clientHeight; if (mehr > 0) e.style.height = `${e.offsetHeight + mehr}px`; }, strecken = () => $$('textarea').forEach(strecke);
  /* Der Lack der App: selbst gewählt oder passend zur Art des Ladens. probe: nur zum Ansehen, bis das Blatt wieder zu ist. */
  const faerben = probe => { const l = BD.S.laden; document.documentElement.dataset.farbe = probe || l?.farbe || BD.ARTEN[l ? l.arten[0] : aktuelle().farbe?.()]?.farbe || 'kirsch'; };
  /* Das Foto oben auf der Seite bleibt beim Neuzeichnen stehen, sonst würde es bei jedem Tippen flackern */
  let foto = '';
  const buehne = art => { const e = $('#buehne'), l = BD.S.laden; e.className = art && l ? `buehne ${art}${l.foto ? ' eigen' : ''}` : ''; if (!e.className) return; const neu = bild(l.foto || { art: 'foto', src: BD.ARTEN[l.arten[0]].bild }); if (neu !== foto) e.innerHTML = foto = neu; };
  function zeichne(nachOben) {
    const s = aktuelle(), arg = weg().slice(1), titel = wert(s.titel, arg), w = document.documentElement; if (titel === null) return gehe(wert(s.zurueck, arg) || 'termine');
    w.dataset.seite = s.name; faerben(); buehne(s.buehne); document.title = ['termine', 'start'].includes(s.name) ? 'BeautyDesk' : `${titel} – BeautyDesk`;
    const fokus = merkmal(document.activeElement), auswahl = (() => { try { return document.activeElement.selectionStart; } catch { return null; } })(), t = wert(s.taste, arg);
    $('#kopf').innerHTML = `${s.zurueck ? `<div class="oben"><button type="button" class="rund" data-akt="zurueck" data-ziel="${esc(wert(s.zurueck, arg))}" aria-label="Zurück">${ic('arrow-left')}</button>${s.rechts?.(arg) || ''}</div>` : ''}${s.kopf?.(arg) ?? `<h1 tabindex="-1" ${BD.laengstes(titel)}>${esc(titel)}</h1>`}`;
    $('#inhalt').innerHTML = s.inhalt(arg);
    $('#taste').innerHTML = t ? `<button type="button" class="knopf haupt" data-akt="${t[1]}"${daten(t[3])}>${ic(t[2] || 'plus')}${esc(t[0])}</button>` : '';
    $('#tabs').innerHTML = s.name === 'start' ? '' : `<span class="marke">${BD.zeichne.logo()}<b>BeautyDesk</b></span>${TABS.map(([n, x, i]) => `<a href="#${n}" ${n === (s.tab || s.name) ? 'aria-current="page"' : ''}><i>${ic(i, n === (s.tab || s.name))}</i><span>${x}</span></a>`).join('')}`;
    inSicht(); strecken(); s.nach?.(arg);
    if (offen.length) zeichneBlatt();
    if (nachOben === true) scrollTo(0, 0); else if (fokus && !offen.length) try { wieder(fokus).setSelectionRange(auswahl, auswahl); } catch { /* weg oder kein Textfeld */ }
    folgen();
  }
  addEventListener('hashchange', () => {
    const hash = location.hash.slice(1); if (hash === letzter) return; rollen.set(letzter, scrollY); entwurfWeg();
    const rueck = verlauf.length > 1 && verlauf.at(-2) === hash; if (rueck) verlauf.pop(); else verlauf.push(hash);
    letzter = hash; if (offen.length) blattZu(true); zeichne(true);
    if (rueck) scrollTo(0, rollen.get(hash) || 0); else $('#kopf h1')?.focus({ preventScroll: true });
  });
  aktionen.zurueck = d => { verlauf.length > 1 ? history.back() : gehe(d.ziel); };
  aktionen.gehe = d => { blattZu(true); gehe(d.hash); };

  /* ================= Blätter ================= */
  /* blaetter[name](arg) gibt { titel, inhalt, fuss, klasse, eingabe, nach } zurück. eingabe: Hier füllt man etwas aus, und darüber können weitere Blätter liegen, die schon speichern. */
  let offen = [];
  const blatt = (name, arg = {}) => { offen.push({ name, arg }); zeichneBlatt(true); };
  function blattZu(alle) { offen = alle ? [] : offen.slice(0, -1); if (offen.length) return zeichneBlatt(true); faerben(); if (!aktuelle().eingabe) entwurfWeg(); if ($('#blatt').open) $('#blatt').close(); }
  function zeichneBlatt(frisch) {
    if (!offen.length) return; const d = $('#blatt'), o = offen.at(-1), b = blaetter[o.name](o.arg); if (!b) return blattZu(); o.eingabe = b.eingabe;
    const roll = frisch ? 0 : $('.b-inhalt', d)?.scrollTop || 0, fokus = frisch ? '' : merkmal(document.activeElement), m = frisch ? null : $('.meldung', d);
    d.className = b.klasse || ''; d.setAttribute('aria-label', b.titel);
    d.innerHTML = `<div class="b-kopf">${offen.length > 1 ? `<button type="button" class="rund" data-akt="blatt-zu" aria-label="Zurück">${ic('arrow-left')}</button>` : ''}<h2>${esc(b.titel)}</h2><button type="button" class="rund" data-akt="blatt-alle-zu" aria-label="Schließen">${ic('x')}</button></div><div class="b-inhalt">${b.inhalt}</div><div class="b-fuss">${b.fuss || ''}</div>`;
    if (!d.open) d.showModal(); if (m) { m.classList.add('steht'); d.append(m); }
    strecken(); $('.b-inhalt', d).scrollTop = roll; inSicht(); b.nach?.(d); vormerken();
    if (fokus) wieder(fokus, d); else if (frisch) { const a = $('[data-fokus]', d); if (a) a.focus(); else $('.b-kopf .rund:last-child', d).blur(); }
    folgen();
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
  const begonnen = () => { angefangen = true; vormerken(); };
  const entwurfWeg = () => { if (!angefangen) return; angefangen = false; try { localStorage.removeItem(ENTWURF); } catch { /* kein Speicher, dann liegt auch nichts da */ } };
  const anKreuz = e => /radio|checkbox/.test(e.type), kennung = e => e.id || e.name + (anKreuz(e) ? `=${e.value}` : '');
  const felder = () => $$(['#blatt', aktuelle().eingabe && '#inhalt'].filter(Boolean).map(w => `${w} :is(input, select, textarea)`).join()).filter(e => kennung(e) && e.type !== 'file');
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
  const werte = f => { const o = {}; for (const el of f.elements) { if (!el.name || el.disabled || el.type === 'file') continue; if (el.type === 'checkbox') o[el.name] = el.checked; else if (el.type === 'radio') { if (el.checked) o[el.name] = el.value; else o[el.name] ??= ''; } else o[el.name] = el.value.trim(); } return o; };
  function lauschen() {
    document.addEventListener('click', e => { const el = e.target.closest('[data-akt]'); if (!el || el.disabled) return; const fn = aktionen[el.dataset.akt]; if (!fn) return; if (el.tagName === 'A') e.preventDefault();
      const vorher = angefangen, oben = offen.at(-1); if (el.closest('#blatt') || aktuelle().eingabe) begonnen(); fn(el.dataset, el, e); if (offen.at(-1) !== oben) angefangen &&= vorher; });
    document.addEventListener('click', e => { const a = e.target.closest('a[data-nummer]'); if (a) meldung(a.dataset.nummer, { lang: true }); });   /* manche Ansichten lassen Anrufe nicht zu, dann steht wenigstens die Nummer da */
    document.addEventListener('submit', e => { const f = e.target.closest('form[data-form]'); if (!f) return; e.preventDefault(); formulare[f.dataset.form]?.(werte(f), f); });
    ['input', 'change'].forEach(a => document.addEventListener(a, e => { if (e.target.closest('#blatt') || aktuelle().eingabe) begonnen(); }, true));
    addEventListener('resize', strecken); addEventListener('pagehide', ablegenEntwurf);
    document.addEventListener('change', e => { const el = e.target.closest('[data-bei]'); if (el) aktionen[el.dataset.bei]?.({ ...el.dataset, wert: e.target.type === 'checkbox' ? e.target.checked : e.target.value }, e.target, e); });
    document.addEventListener('input', e => { if (e.target.matches('textarea')) strecke(e.target); const el = e.target.closest('[data-live]'); if (el) live[el.dataset.live]?.(e.target.value, e.target); });
    const d = $('#blatt'); d.addEventListener('cancel', e => { e.preventDefault(); blattZu(); }); d.addEventListener('close', () => { if (d.open) return; offen = []; const m = $('.meldung', d); if (m) { m.classList.add('steht'); document.body.append(m); } d.innerHTML = ''; folgen(); });   /* kommt verzögert: vielleicht ist schon das nächste Blatt offen */
    let unten = null; d.addEventListener('pointerdown', e => { unten = e.target; }); d.addEventListener('click', e => { if (e.target === d && unten === d) blattZu(true); });
    addEventListener('storage', e => { if (e.key === SCHLUESSEL && e.newValue) { BD.S = BD.ergaenze(JSON.parse(e.newValue)); if (!BD.S.laden) blattZu(true); nebenbei(); } });
    /* „Jetzt dran“ und freie Zeiten bleiben aktuell, auch wenn das Handy lange lag */
    const frisch = () => { if (!document.hidden && BD.S.laden && !offen.length && aktuelle().uhr) nebenbei(); };
    document.addEventListener('visibilitychange', () => { if (document.hidden) ablegenEntwurf(); else frisch(); }); setInterval(frisch, 60000);
  }

  /* ================= Bausteine ================= */
  const attr = o => Object.entries(o).map(([k, v]) => v === true ? ` ${k}` : v === false || v == null ? '' : ` ${k}="${esc(v)}"`).join('');
  const daten = o => attr(Object.fromEntries(Object.entries(o || {}).map(([k, v]) => ['data-' + k, v])));
  const knopf = (text, { akt, d, art = 'neben', i, typ = 'button', form, hash, link, klasse = '' } = {}) => hash || link ? `<a class="knopf ${art} ${klasse}" href="${hash ? '#' + hash : esc(link)}"${daten(d)}>${i ? ic(i) : ''}${esc(text)}</a>` : `<button type="${typ}" class="knopf ${art} ${klasse}"${attr({ 'data-akt': akt, form })}${daten(d)}>${i ? ic(i) : ''}${esc(text)}</button>`;
  const rund = (i, text, akt, d) => `<button type="button" class="rund" data-akt="${akt}"${daten(d)} aria-label="${esc(text)}">${ic(i)}</button>`;
  const feld = (label, name, wert = '', { typ = 'text', zeilen, einheit, id, klasse = '', bei, live: li, ...x } = {}) => {
    const a = attr({ name, id: id || 'f-' + name, 'data-bei': bei, 'data-live': li, autocomplete: 'off', enterkeyhint: zeilen ? null : 'done', ...x });
    return `<label class="feld ${klasse}"><span>${label}</span>${zeilen ? `<textarea rows="${zeilen}"${a}>${esc(wert)}</textarea>` : `<span class="feld-innen"><input type="${typ}" value="${esc(wert)}"${a}>${einheit ? `<i>${einheit}</i>` : ''}</span>`}</label>`;
  };
  /* Auswahl durch Antippen: optionen sind [Wert, Text, Bild davor] oder nur Text */
  const chips = (label, name, optionen, wert, { bei, stumm, klasse = '' } = {}) => `<fieldset class="chips ${klasse}"${bei ? ` data-bei="${bei}"` : ''}><legend${stumm ? ' class="nur-vorlesen"' : ''}>${label}</legend><div>${optionen.map(o => { const [v, t, vor] = Array.isArray(o) ? o : [o, o]; return `<label class="chip"><input type="radio" name="${name}" value="${esc(v)}"${String(v) === String(wert ?? '') ? ' checked' : ''}><span>${vor || ''}${esc(t)}</span></label>`; }).join('')}</div></fieldset>`;
  const zeile = ({ i, vorn, titel, sub, rechts, hash, akt, d, klasse = '', warn }) => {
    const innen = `${vorn || (i ? `<span class="z-ic">${ic(i)}</span>` : '')}<span class="z-text"><b>${esc(titel)}</b>${sub ? `<small>${sub}</small>` : ''}${warn ? `<small class="warn">${ic('warning', 1)}${esc(warn)}</small>` : ''}</span>${rechts != null ? `<span class="z-rechts">${rechts}</span>` : ''}`;
    return hash ? `<a class="zeile ${klasse}" href="#${hash}">${innen}</a>` : akt ? `<button type="button" class="zeile ${klasse}" data-akt="${akt}"${daten(d)}>${innen}</button>` : `<div class="zeile ${klasse}">${innen}</div>`;
  };
  const abschnitt = (titel, inhalt, rechts = '') => `<section class="abschnitt"><div class="a-kopf"><h2>${esc(titel)}</h2>${rechts}</div>${inhalt}</section>`;
  /* Anfangsbuchstaben in einem von fünf Lacktönen, je Kundin immer im selben */
  const avatar = (name, gross) => `<span class="avatar${gross ? ' gross' : ''}" data-ton="${[...String(name || '')].reduce((s, z) => s + z.charCodeAt(0), 0) % 5}" aria-hidden="true">${esc(BD.initialen(name))}</span>`;
  const num = s => { s = String(s ?? '').replace(/[^\d.,-]/g, ''); if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); else if (/\.\d{3}$/.test(s) && !/^0\./.test(s)) s = s.replace(/\./g, ''); return +s || 0; };
  const betrag = n => n == null || n === '' ? '' : Number.isInteger(+n) ? String(n) : (+n).toFixed(2).replace('.', ',');   // 62 oder 14,90

  Object.assign(BD, { $, $$, seite, seiten, blaetter, aktionen, formulare, live, sichern, aendern, ersetzen, neu, zeige: zeichne, zeigeBlatt: zeichneBlatt, auffrischen: nebenbei, danach, entwurf, begonnen, faerben, gehe, weg, blatt, blattZu, meldung, datei, bild, bildurl, bildSpeichern, bildBlob, bildAblegen, bilderWeg, altesWeg,
    attr, daten, knopf, rund, feld, chips, zeile, abschnitt, avatar, num, betrag, SCHLUESSEL, start() { laden(); letzter = location.hash.slice(1) || 'termine'; verlauf.push(letzter); lauschen(); zeichne(true);
      const alt = lies(ENTWURF); if (alt) { angefangen = true; entwurfWeg(); try { weiter(JSON.parse(alt)); } catch { /* unlesbar: normal starten */ } } bilderLaden();
      const neueVersion = window.claude?.hot; neueVersion?.snapshot?.(() => angefangen ? JSON.parse(JSON.stringify(stand())) : {}); neueVersion?.ready?.(x => { if (!angefangen) weiter(x); }); } });
}
