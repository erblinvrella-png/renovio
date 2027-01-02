'use strict';
/* BeautyDesk – Timer für Einwirkzeiten. Mehrere laufen nebeneinander, auch über das Neuladen hinweg, und klingeln auf jeder Seite.
   Wecker: { id, name, min, ende }, ende in Millisekunden. Er bleibt in der Liste, bis man ihn ausmacht. */
{
  const { esc, ic, zwei, uhr, fDauer, num, $, $$, seite, aktionen, blaetter, formulare, knopf, feld } = BD, L = BD.logik;
  const MAX = 240, W = id => L.finde(BD.S, 'wecker', id), Z = id => L.finde(BD.S, 'zeiten', id);
  const uebrig = w => Math.ceil((w.ende - Date.now()) / 1000), fertig = w => uebrig(w) <= 0, alle = () => [...BD.S.wecker].sort((a, b) => a.ende - b.ende);
  const rest = w => { const n = uebrig(w); return n <= 0 ? 'Fertig' : `${Math.floor(n / 60)}:${zwei(n % 60)}`; };
  const voll = w => `${Math.round(Math.min(100, Math.max(0, 100 - uebrig(w) / w.min / .6)) * 10) / 10}%`;
  const seit = w => { const n = Math.floor((Date.now() - w.ende) / 60000); return n < 1 ? '' : `seit ${fDauer(n)}`; };
  const bis = w => { const d = new Date(w.ende); return `bis ${uhr(d.getHours() * 60 + d.getMinutes())}`; };

  BD.extra('timer', { name: 'Timer', i: 'timer~', text: 'Für Einwirkzeiten, klingelt von selbst', stand: () => { const w = alle()[0]; return w ? { uhr: w.id, text: rest(w), p: parseFloat(voll(w)), sagt: fertig(w) ? `${w.name} ist fertig` : `${w.name} noch ${fDauer(Math.ceil(uebrig(w) / 60))}` } : {}; } });

  /* ---------- Die Seite ---------- */
  const laeufer = w => { const f = fertig(w); return `<div class="laeufer${f ? ' fertig' : ''}"><i class="fuellt" data-voll="${w.id}" style="--p:${voll(w)}"></i><div><b>${esc(w.name)}</b><strong data-rest="${w.id}" role="timer">${rest(w)}</strong><small>${f ? seit(w) || 'gerade eben' : bis(w)}</small></div>
      <div class="knoepfe zwei">${knopf(f ? 'Noch 5 Min.' : '5 Min. mehr', { akt: 'timer-plus', d: { id: w.id }, i: 'plus' })}${knopf(f ? 'Ausmachen' : 'Stoppen', { akt: 'timer-aus', d: { id: w.id }, i: f ? 'check' : 'x' })}</div></div>`; };
  const nagel = z => { const neu = BD.bearbeitet(); return `<button type="button" class="zeit" data-akt="${neu ? 'zeit' : 'timer-start'}" data-id="${z.id}"><i><b>${z.min}</b><small>Min.</small></i><span>${neu ? ic('pencil-simple') : ''}${esc(z.name)}</span></button>`; };
  seite('timer', { tab: 'termine', zurueck: 'termine', titel: 'Timer', rechts: BD.bearbeitenKnopf, taste: ['Eigene Zeit', 'zeit-neu'],
    kopf: () => `<h1 tabindex="-1">Timer</h1><p>${BD.bearbeitet() ? 'Tipp auf eine Zeit, um sie zu ändern.' : 'Tipp auf eine Zeit, dann läuft sie.'}</p>`,
    inhalt: () => `${alle().map(laeufer).join('')}<div class="zeitwahl">${BD.S.zeiten.map(nagel).join('')}</div><p class="leise klein-text">Klingelt nur, solange BeautyDesk offen und der Ton an ist. Wie lange etwas einwirkt, steht auf der Packung.</p>` });

  /* Ein Timer ist keine Änderung am Laden: speichern und neu zeichnen, ohne dass gerade Eingetipptes verloren geht */
  const tue = (fn, text) => { const alt = JSON.stringify(BD.S.wecker); fn(BD.S.wecker); BD.sichern(); BD.auffrischen(); if (text) BD.meldung(text, { rueck: () => { BD.S.wecker = JSON.parse(alt); BD.sichern(); BD.auffrischen(); } }); };
  const starten = z => { wecken(); tue(l => { l.push({ id: BD.neu('w'), name: z.name, min: z.min, ende: Date.now() + z.min * 60000 }); }); scrollTo(0, 0); wachhalten(); };
  aktionen['timer-start'] = d => starten(Z(d.id));
  aktionen['timer-plus'] = d => { wecken(); tue(() => { const w = W(d.id), f = fertig(w); w.ende = Math.max(w.ende, Date.now()) + 300000; w.min = f ? 5 : w.min + 5; }); };
  aktionen['timer-aus'] = d => { const w = W(d.id); tue(() => { BD.S.wecker = BD.S.wecker.filter(x => x !== w); }, fertig(w) ? '' : `${w.name} gestoppt`); wachhalten(); };

  /* ---------- Eigene Zeiten ---------- */
  blaetter.zeit = ({ id }) => { const z = id ? Z(id) : { name: '', min: '' }; if (!z) return null;
    return { titel: id ? 'Zeit ändern' : 'Eigene Zeit', inhalt: `<form data-form="zeit" id="zeitf" class="form"><input type="hidden" name="id" value="${esc(id || '')}">${feld('Wie lange?', 'min', z.min, { einheit: 'Min.', inputmode: 'numeric', maxlength: 3, klasse: 'gross', ...(id ? {} : { 'data-fokus': true }) })}${feld('Wofür?', 'name', z.name, { maxlength: 40, placeholder: BD.S.zeiten[0]?.name || 'Maske' })}${id ? '' : '<p class="leise">Läuft sofort los und bleibt für das nächste Mal gemerkt.</p>'}</form>`,
      fuss: `${id ? knopf('Löschen', { akt: 'zeit-weg', d: { id }, art: 'gefahr', i: 'trash' }) : ''}${knopf(id ? 'Speichern' : 'Starten', { typ: 'submit', form: 'zeitf', art: 'haupt' })}` }; };
  aktionen['zeit-neu'] = () => BD.blatt('zeit');
  aktionen.zeit = d => BD.blatt('zeit', { id: d.id });
  formulare.zeit = w => { const min = Math.round(num(w.min)), name = w.name.replace(/\s+/g, ' ') || 'Timer'; if (min < 1) return BD.meldung('Wie viele Minuten soll er laufen?'); if (min > MAX) return BD.meldung(`Er läuft höchstens ${MAX} Minuten.`);
    BD.blattZu(true); BD.aendern(w.id ? 'Gespeichert' : '', S => { if (w.id) Object.assign(Z(w.id), { name, min }); else S.zeiten.push({ id: BD.neu('z'), name, min }); }); if (!w.id) starten({ name, min }); };
  aktionen['zeit-weg'] = d => { BD.blattZu(true); BD.aendern('Gelöscht', S => { S.zeiten = S.zeiten.filter(z => z.id !== d.id); }); };

  /* ---------- Klingeln ---------- */
  /* Ton gibt der Browser erst nach einem Tipp frei, deshalb wird er beim Starten geweckt */
  let ton = null; const wecken = () => { try { ton ||= new (window.AudioContext || window.webkitAudioContext)(); if (ton.state !== 'running') ton.resume(); } catch { ton = null; } };
  function klingeln() {
    try { if (ton) [0, .24, 1, 1.24, 2, 2.24].forEach((t, i) => { const o = ton.createOscillator(), g = ton.createGain(), a = ton.currentTime + t; o.frequency.value = i % 2 ? 1318.5 : 987.8; g.gain.setValueAtTime(.0001, a); g.gain.exponentialRampToValueAtTime(.6, a + .02); g.gain.exponentialRampToValueAtTime(.0001, a + .8); o.connect(g); g.connect(ton.destination); o.start(a); o.stop(a + .85); }); } catch { /* ohne Ton bleibt der Hinweis */ }
    if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.([250, 120, 250, 120, 250]);
  }
  /* Solange etwas läuft, bleibt der Bildschirm an, wenn das Handy es erlaubt */
  let wach = null; const wachhalten = async () => { const soll = !document.hidden && BD.S.wecker.some(w => !fertig(w)); try { if (soll && !wach) { wach = await navigator.wakeLock.request('screen'); wach.addEventListener('release', () => { wach = null; }); } else if (!soll && wach) await wach.release(); } catch { wach = null; } };

  /* Der Hinweis oben auf jeder Seite und über jedem Blatt. Auf der Seite „Timer“ steht es schon groß da. */
  const hinweis = document.createElement('div'); hinweis.className = 'klingel'; hinweis.setAttribute('role', 'alert'); let steht = '';
  function zeigeHinweis() {
    const blatt = $('#blatt'), wo = blatt.open ? blatt : document.body, l = !blatt.open && BD.weg()[0] === 'timer' ? [] : alle().filter(fertig);
    const html = l.map(w => `<div>${ic('bell-ringing')}<span><b>${esc(w.name)} ist fertig</b>${seit(w) ? ` <small>${seit(w)}</small>` : ''}</span><button type="button" data-akt="timer-aus" data-id="${w.id}" aria-label="${esc(w.name)} ausmachen">Aus</button></div>`).join('');
    if (!html) { hinweis.remove(); steht = ''; return; }
    if (hinweis.parentElement !== wo) wo.append(hinweis); if (html !== steht) hinweis.innerHTML = steht = html;
  }

  /* ---------- Der Takt: einmal je Sekunde, nur solange es etwas zu zählen gibt ---------- */
  /* Was schon fertig war, als die App aufging, klingelt nicht mehr. Sonst alle zehn Sekunden, bis zu einer Minute lang. */
  let takt = 0, fertige = null; const gehoert = new Map(), stand = () => alle().filter(fertig).map(w => w.id + w.ende).join();
  function tick() {
    $$('[data-rest]').forEach(e => { const w = W(e.dataset.rest); if (w && e.textContent !== rest(w)) e.textContent = rest(w); });
    $$('[data-voll]').forEach(e => { const w = W(e.dataset.voll); if (w) { e.style.setProperty('--p', voll(w)); e.parentElement.classList.toggle('dunkel', parseFloat(voll(w)) > 54); } });
    alle().filter(fertig).forEach(w => { const k = w.id + w.ende, n = Math.floor((Date.now() - w.ende) / 10000); if (n < 6 && n > (gehoert.get(k) ?? -1)) { gehoert.set(k, n); klingeln(); } });
    if (stand() !== fertige && !$('#blatt').open) BD.auffrischen(); else zeigeHinweis();
  }
  BD.danach(() => {
    if (fertige === null) alle().filter(fertig).forEach(w => gehoert.set(w.id + w.ende, 9));
    fertige = stand(); zeigeHinweis(); if (BD.S.wecker.length) takt ||= setInterval(tick, 1000); else { clearInterval(takt); takt = 0; }
  });
  document.addEventListener('visibilitychange', () => { if (!BD.S?.wecker.length) return; if (!document.hidden) tick(); wachhalten(); });
  document.addEventListener('click', () => { if (BD.S?.wecker.length) wecken(); });
}
