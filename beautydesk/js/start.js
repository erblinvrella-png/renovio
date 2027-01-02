'use strict';
/* BeautyDesk – Der erste Start: Was für ein Laden ist es, und wie heißt er? Danach ist alles darauf eingestellt. */
{
  const { ic, esc, liste, ARTEN, BEISPIELNAME, $, $$, seite, aktionen, blaetter, live, formulare, knopf, feld } = BD;

  /* ---------- „Was bietest du an?“, beim Start und unter „Laden“ ---------- */
  /* BD.artenVon(wo, lesen, danach): Wer die Auswahl braucht, meldet sich an. lesen() gibt das Objekt mit arten und sparte, danach() läuft nach jedem Antippen. */
  const WO = {}; BD.artenVon = (wo, lesen, danach) => { WO[wo] = { lesen, danach }; };
  /* Fotos in Nagelform zum Antippen: die vier großen Arten gleich, die übrigen im Blatt dahinter */
  const kacheln = (wo, x, mehr) => `<div class="arten${mehr ? ' viele' : ''}" role="group" aria-label="Art des Ladens">${Object.entries(ARTEN).filter(([a, y]) => a !== 'eigen' && !y.mehr === !mehr).map(([a, y]) => `<button type="button" data-akt="art" data-wo="${wo}" data-art="${a}" aria-pressed="${x.arten.includes(a)}"><span class="bogen">${BD.bild({ art: 'foto', src: y.bild })}</span><b>${y.name}</b><i>${ic('check')}</i></button>`).join('')}</div>`;
  /* Die Zeile darunter sagt, was es noch gibt oder was davon gewählt ist */
  const weitere = x => { const arten = x.arten.filter(a => ARTEN[a].mehr), da = arten.length > 0; return { da, innen: `<span class="bogen">${BD.bild({ art: 'foto', src: ARTEN[da ? arten[0] : 'eigen'].bild })}</span><span><b>${da ? esc(liste(BD.artNamen({ ...x, arten }))) : ARTEN.eigen.name}</b><small>${da ? 'Tipp hier, um es zu ändern' : 'Make-up, Waxing, Massage, Fußpflege und mehr'}</small></span><i>${ic(da ? 'check' : 'caret-right')}</i>` }; };
  BD.artenWahl = wo => { const x = WO[wo].lesen(), w = weitere(x); return `${kacheln(wo, x)}<button type="button" class="arten-mehr${w.da ? ' an' : ''}" data-akt="arten" data-wo="${wo}" aria-haspopup="dialog">${w.innen}</button>`; };
  /* Ohne die Seite neu zu zeichnen, damit die Fotos nicht flackern */
  const geaendert = wo => { const { lesen, danach } = WO[wo]; $$('.arten-mehr').forEach(e => { const w = weitere(lesen()); e.classList.toggle('an', w.da); e.innerHTML = w.innen; }); danach(); };
  const setze = (x, art, an) => { x.arten = [...x.arten.filter(a => a !== art), ...(an ? [art] : [])]; };
  aktionen.art = (d, el) => { const x = WO[d.wo].lesen(), an = !x.arten.includes(d.art); setze(x, d.art, an); el.setAttribute('aria-pressed', an); geaendert(d.wo); };
  aktionen.arten = d => BD.blatt('arten', { wo: d.wo });
  blaetter.arten = ({ wo }) => { const x = WO[wo].lesen(); return x ? { titel: 'Was bietest du an?', inhalt: `${kacheln(wo, x, 1)}<form data-form="arten" id="af" class="form">${feld('Nicht dabei? Schreib es hier hin.', 'sparte', x.sparte || '', { maxlength: 40, live: 'sparte', placeholder: 'Zum Beispiel Zahnschmuck', 'data-wo': wo })}</form>`, fuss: knopf('Fertig', { typ: 'submit', form: 'af', art: 'haupt' }) } : null; };
  live.sparte = (v, el) => { const x = WO[el.dataset.wo].lesen(); x.sparte = v.replace(/\s+/g, ' ').trim(); if (!x.sparte === x.arten.includes('eigen')) setze(x, 'eigen', !!x.sparte); geaendert(el.dataset.wo); };
  formulare.arten = () => BD.blattZu();

  /* ---------- Der erste Start ---------- */
  const LEER = { arten: [], sparte: '', schritt: 1 }; let A = { ...LEER }; BD.entwurf('start', () => A, x => { A = x; });
  const weiter = () => { const t = liste(BD.artNamen(A)); return t && t.length < 30 ? `Weiter mit ${t}` : 'Weiter'; };
  BD.artenVon('start', () => A, () => { BD.faerben(); $('.start-fuss .knopf').textContent = weiter(); });

  seite('start', { titel: 'Willkommen', eingabe: true, farbe: () => A.arten[0],
    kopf: () => `<span class="marke">${BD.zeichne.logo()}<b>BeautyDesk</b></span>${A.schritt === 1 ? '<h1 tabindex="-1">Was für einen Laden hast du?</h1><p>Tipp an, was du anbietest. Mehreres geht auch.</p>' : '<h1 tabindex="-1">Wie heißt dein Laden?</h1><p>Den Namen kannst du später ändern.</p>'}`,
    inhalt: () => A.schritt === 1 ? `${BD.artenWahl('start')}<div class="start-fuss">${knopf(weiter(), { akt: 'st-weiter', art: 'haupt' })}</div>`
      : `<form data-form="start" class="form start-form">${feld('Name', 'name', '', { id: 'st-name', maxlength: 60, placeholder: BEISPIELNAME[A.arten[0]], enterkeyhint: 'done' })}<div class="start-fuss">${knopf('Los geht’s', { typ: 'submit', art: 'haupt' })}${knopf('Erst mit Beispielen ausprobieren', { akt: 'st-beispiele' })}${knopf('Zurück', { akt: 'st-zurueck', art: 'still' })}</div></form>` });

  aktionen['st-weiter'] = () => { if (!A.arten.length) return BD.meldung('Tipp zuerst an, was du anbietest.'); A.schritt = 2; BD.zeige(true); $('#st-name').focus({ preventScroll: true }); };
  aktionen['st-zurueck'] = () => { A.schritt = 1; BD.zeige(true); };
  const fertig = (S, text) => { A = { ...LEER }; BD.ersetzen(S, text); };
  formulare.start = w => fertig(BD.neuerLaden(A.arten, w.name, A.sparte));
  aktionen['st-beispiele'] = () => { fertig(BD.mitBeispielen(A.arten, $('#st-name').value.trim() || BEISPIELNAME[A.arten[0]], A.sparte)); BD.zeigVollenTag(); BD.zeige(); };
}
