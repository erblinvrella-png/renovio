'use strict';
/* BeautyDesk – Der erste Start: Was für ein Laden ist es, und wie heißt er? Danach ist alles darauf eingestellt. */
{
  const { ic, esc, liste, ARTEN, $, seite, aktionen, formulare, knopf, feld } = BD;
  let A = { arten: [], schritt: 1 }; BD.entwurf('start', () => A, x => { A = x; });
  const BEISPIELNAME = { lashes: 'Lash Studio Lena', nails: 'Nagelzimmer Lena', haare: 'Salon Lena', kosmetik: 'Kosmetik Lena' };
  BD.BEISPIELNAME = BEISPIELNAME;
  const weiter = () => A.arten.length ? `Weiter mit ${liste(A.arten.map(a => ARTEN[a].name))}` : 'Weiter';

  /* Vier Fotos in Nagelform zum Antippen. Auch unter „Laden“ in Gebrauch, wenn sich etwas ändert. */
  BD.artenWahl = (gewaehlt, akt) => `<div class="arten" role="group" aria-label="Art des Ladens">${Object.entries(ARTEN).map(([a, x]) => `<button type="button" data-akt="${akt}" data-art="${a}" aria-pressed="${gewaehlt.includes(a)}"><span class="bogen">${BD.bild({ art: 'foto', src: x.bild })}</span><b>${x.name}</b><i>${ic('check')}</i></button>`).join('')}</div>`;

  seite('start', { titel: 'Willkommen', eingabe: true, farbe: () => A.arten[0],
    kopf: () => `<span class="marke">${BD.zeichne.logo()}<b>BeautyDesk</b></span>${A.schritt === 1 ? '<h1 tabindex="-1">Was für einen Laden hast du?</h1><p>Tipp an, was du anbietest. Mehreres geht auch.</p>' : '<h1 tabindex="-1">Wie heißt dein Laden?</h1><p>Den Namen kannst du später ändern.</p>'}`,
    inhalt: () => A.schritt === 1 ? `${BD.artenWahl(A.arten, 'st-art')}<div class="start-fuss">${knopf(weiter(), { akt: 'st-weiter', art: 'haupt' })}</div>`
      : `<form data-form="start" class="form">${feld('Name', 'name', '', { id: 'st-name', maxlength: 60, placeholder: BEISPIELNAME[A.arten[0]], enterkeyhint: 'done' })}<div class="start-fuss">${knopf('Los geht’s', { typ: 'submit', art: 'haupt' })}${knopf('Erst mit Beispielen ausprobieren', { akt: 'st-beispiele' })}${knopf('Zurück', { akt: 'st-zurueck', art: 'still' })}</div></form>` });

  /* Ohne neu zu zeichnen, damit die Fotos nicht flackern */
  aktionen['st-art'] = (d, el) => {
    A.arten = A.arten.includes(d.art) ? A.arten.filter(a => a !== d.art) : [...A.arten, d.art];
    el.setAttribute('aria-pressed', A.arten.includes(d.art)); document.documentElement.dataset.farbe = A.arten[0] || 'nails'; $('.start-fuss .knopf').textContent = weiter();
  };
  aktionen['st-weiter'] = () => { if (!A.arten.length) return BD.meldung('Tipp zuerst an, was du anbietest.'); A.schritt = 2; BD.zeige(true); $('#st-name').focus({ preventScroll: true }); };
  aktionen['st-zurueck'] = () => { A.schritt = 1; BD.zeige(true); };
  const fertig = (S, text) => { A = { arten: [], schritt: 1 }; BD.ersetzen(S, text); };
  formulare.start = w => fertig(BD.neuerLaden(A.arten, w.name));
  aktionen['st-beispiele'] = () => { fertig(BD.mitBeispielen(A.arten, $('#st-name').value.trim() || BEISPIELNAME[A.arten[0]])); BD.zeigVollenTag(); BD.zeige(); };
}
