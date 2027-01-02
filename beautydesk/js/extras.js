'use strict';
/* BeautyDesk – Extras: kleine Werkzeuge in einer Reihe auf „Termine“. Jeder Laden schaltet an, was er braucht, und legt eigene Listen an.
   Neues Extra: BD.extra('name', { name, kurz, i, text, arten, stand }) und eine Seite mit demselben Namen. arten: nur für diese Laden-Arten.
   stand(S) sagt, was die Kachel gerade zeigt: { zahl: kleine Zahl, sagt: dasselbe in Worten, p: wie voll der Nagel ist in Prozent, text, bild, uhr: id eines Timers, der mitläuft } */
{
  const { esc, ic, liste: undListe, wort, laengstes, $, seite, aktionen, blaetter, formulare, knopf, feld, zeile } = BD, L = BD.logik;
  const EXTRAS = BD.EXTRAS = {}, VORSCHLAEGE = ['Warteliste', 'Bestellungen', 'Ideen'];
  BD.extra = (id, def) => { EXTRAS[id] = def; };
  const finde = id => L.finde(BD.S, 'listen', id), offen = l => l.punkte.filter(p => !p.da).length, sauber = t => t.replace(/\s+/g, ' ').trim();
  /* Ein Extra oder eine eigene Liste. null, wenn es nicht (mehr) zum Laden passt. */
  const eintrag = id => {
    if (id.startsWith('liste-')) { const l = finde(id.slice(6)); return l ? { name: l.name, i: 'list-bullets~', text: wort(l.punkte.length, 'Punkt', 'Punkte'), stand: () => ({ zahl: offen(l), sagt: `${offen(l)} offen` }) } : null; }
    const x = EXTRAS[id]; return x && (!x.arten || x.arten.some(a => BD.S.laden.arten.includes(a))) ? x : null;
  };
  const aktiv = () => BD.S.extras.filter(eintrag);

  /* ---------- Die Reihe auf „Termine“ ---------- */
  const kachel = id => { const x = eintrag(id), s = x.stand?.(BD.S) || {}; return `<a class="extra${s.p > 54 ? ' dunkel' : ''}" href="#${id}" data-extra="${id}" aria-label="${esc(x.name)}${s.sagt ? `, ${esc(s.sagt)}` : ''}"><i${s.p == null ? '' : ` class="fuellt" style="--p:${s.p}%"`}${s.uhr ? ` data-voll="${s.uhr}"` : ''}>${s.bild || ic(x.i)}${s.zahl ? `<u>${s.zahl}</u>` : ''}</i><span${s.uhr ? ` data-rest="${s.uhr}"` : ''}>${esc(s.text || x.kurz || x.name)}</span></a>`; };
  BD.extrasReihe = () => `<nav class="extras wisch" aria-label="Extras">${aktiv().map(kachel).join('')}<button type="button" class="extra" data-akt="extras"><i>${ic('plus')}</i><span>Mehr</span></button></nav>`;
  BD.extrasKurz = () => undListe(aktiv().map(id => eintrag(id).name)) || 'Alles aus';

  /* ---------- An- und ausschalten, neue Liste ---------- */
  const schalter = id => { const x = eintrag(id); return `<label class="zeile haken schalter" data-id="${id}"><span class="z-ic">${ic(x.i)}</span><span class="z-text"><b>${esc(x.name)}</b><small>${esc(x.text)}</small></span><input type="checkbox" id="extra-${id}" data-bei="extra-an" data-id="${id}"${BD.S.extras.includes(id) ? ' checked' : ''}><i></i></label>`; };
  const eingabe = (form, id, text, x = '') => `<form data-form="${form}" class="dazu"><input id="${id}" name="name" maxlength="60" autocomplete="off" enterkeyhint="done" placeholder="${text}" aria-label="${text}">${x}<button type="submit" class="rund" aria-label="Hinzufügen">${ic('plus')}</button></form>`;
  blaetter.extras = () => { const S = BD.S, frei = VORSCHLAEGE.filter(v => !S.listen.some(l => l.name === v)); return { titel: 'Extras', inhalt: `<p class="leise vorsatz">Was du anschaltest, liegt auf der Seite Termine.</p><div class="liste">${[...Object.keys(EXTRAS), ...S.listen.map(l => 'liste-' + l.id)].filter(eintrag).map(schalter).join('')}</div>
      <h3>Eigene Liste anlegen</h3>${eingabe('liste-neu', 'liste-name', 'Wie soll sie heißen?')}${frei.length ? `<div class="vorschlaege">${frei.map(v => `<button type="button" class="chip-knopf" data-akt="liste-vorschlag" data-name="${v}">${v}</button>`).join('')}</div>` : ''}` }; };
  aktionen.extras = () => BD.blatt('extras');
  aktionen['extra-an'] = d => BD.aendern('', S => { S.extras = d.wert ? [...S.extras, d.id] : S.extras.filter(x => x !== d.id); });
  const anlegen = name => { const id = BD.neu('l'); BD.blattZu(true); BD.aendern(`${name} angelegt`, S => { S.listen.push({ id, name, punkte: [] }); S.extras.push('liste-' + id); }); BD.gehe('liste-' + id); };
  formulare['liste-neu'] = w => { const name = sauber(w.name); if (!name) return BD.meldung('Wie soll die Liste heißen?'); anlegen(name); };
  aktionen['liste-vorschlag'] = d => anlegen(d.name);

  /* ---------- „Bearbeiten“: Auf Seiten, wo ein Tipp schon etwas anderes tut, schaltet dieser Knopf um. Gilt, bis man die Seite verlässt. ---------- */
  let B = ''; const hier = () => location.hash.slice(1); addEventListener('hashchange', () => { B = ''; });
  BD.bearbeitet = () => !!B && B === hier();
  BD.bearbeitenKnopf = () => knopf(BD.bearbeitet() ? 'Fertig' : 'Bearbeiten', { akt: 'bearbeiten', art: 'still' });
  aktionen.bearbeiten = () => { B = BD.bearbeitet() ? '' : hier(); BD.zeige(); };

  /* Eine Zeile zum Abhaken. Auch die Checkliste nimmt sie. */
  BD.haekchen = (x, an, bei) => `<label class="zeile haekchen"><input type="checkbox" id="h-${x.id}" data-bei="${bei}" data-id="${x.id}"${an ? ' checked' : ''}><i>${ic('check')}</i><span class="z-text"><b>${esc(x.name)}</b></span></label>`;
  BD.aenderbar = (x, akt, sub) => zeile({ titel: x.name, sub, rechts: ic('pencil-simple'), akt, d: { id: x.id } });

  /* ---------- Die Seite einer eigenen Liste ---------- */
  const jetzt = () => finde(BD.weg()[1]);
  seite('liste', { tab: 'termine', zurueck: 'termine', titel: ([id]) => finde(id)?.name ?? null, rechts: BD.bearbeitenKnopf,
    kopf: ([id]) => `<h1 tabindex="-1" ${laengstes(finde(id).name)}>${esc(finde(id).name)}</h1>`,
    inhalt: ([id]) => { const l = finde(id), da = l.punkte.filter(p => p.da), rest = l.punkte.filter(p => !p.da);
      if (BD.bearbeitet()) return `${l.punkte.length ? `<div class="liste">${l.punkte.map(p => BD.aenderbar(p, 'punkt')).join('')}</div>` : ''}<div class="stapel">${knopf('Liste umbenennen oder löschen', { akt: 'liste-aendern', i: 'pencil-simple' })}</div>`;
      return `${eingabe('punkt-neu', 'punkt-name', 'Was kommt dazu?')}${rest.length ? `<div class="liste">${rest.map(p => BD.haekchen(p, false, 'punkt-da')).join('')}</div>` : `<p class="leise zu-text">${da.length ? 'Alles erledigt.' : 'Noch leer. Schreib oben hinein, was du dir merken willst.'}</p>`}
        ${da.length ? `<section class="abschnitt"><div class="a-kopf"><h2>Erledigt</h2>${knopf('Entfernen', { akt: 'punkte-weg', klasse: 'klein' })}</div><div class="liste">${da.map(p => BD.haekchen(p, true, 'punkt-da')).join('')}</div></section>` : ''}`; } });
  formulare['punkt-neu'] = w => { const name = sauber(w.name); if (name) BD.aendern('', () => { jetzt().punkte.push({ id: BD.neu('p'), name, da: false }); }); $('#punkt-name').focus({ preventScroll: true }); };
  aktionen['punkt-da'] = d => BD.aendern('', () => { L.finde({ p: jetzt().punkte }, 'p', d.id).da = d.wert; });
  aktionen['punkte-weg'] = () => BD.aendern('Erledigtes entfernt', () => { const l = jetzt(); l.punkte = l.punkte.filter(p => !p.da); });

  blaetter.punkt = ({ id }) => { const p = jetzt()?.punkte.find(p => p.id === id); return p ? { titel: 'Ändern', inhalt: `<form data-form="punkt" id="pf" class="form"><input type="hidden" name="id" value="${p.id}">${feld('Was steht da?', 'name', p.name, { maxlength: 60 })}</form>`, fuss: `${knopf('Löschen', { akt: 'punkt-weg', d: { id }, art: 'gefahr', i: 'trash' })}${knopf('Speichern', { typ: 'submit', form: 'pf', art: 'haupt' })}` } : null; };
  aktionen.punkt = d => BD.blatt('punkt', { id: d.id });
  formulare.punkt = w => { const name = sauber(w.name); if (!name) return BD.meldung('Da steht noch nichts.'); BD.blattZu(true); BD.aendern('Gespeichert', () => { jetzt().punkte.find(p => p.id === w.id).name = name; }); };
  aktionen['punkt-weg'] = d => { BD.blattZu(true); BD.aendern('Gelöscht', () => { const l = jetzt(); l.punkte = l.punkte.filter(p => p.id !== d.id); }); };

  blaetter.liste = () => { const l = jetzt(); return l ? { titel: 'Liste ändern', inhalt: `<form data-form="liste" id="lif" class="form">${feld('Wie heißt sie?', 'name', l.name, { maxlength: 60 })}</form>`, fuss: `${knopf('Löschen', { akt: 'liste-weg', art: 'gefahr', i: 'trash' })}${knopf('Speichern', { typ: 'submit', form: 'lif', art: 'haupt' })}` } : null; };
  aktionen['liste-aendern'] = () => BD.blatt('liste');
  formulare.liste = w => { const name = sauber(w.name); if (!name) return BD.meldung('Wie soll die Liste heißen?'); BD.blattZu(true); BD.aendern('Gespeichert', () => { jetzt().name = name; }); };
  aktionen['liste-weg'] = () => { const { id, name } = jetzt(); BD.blattZu(true); BD.aendern(`${name} gelöscht`, S => { S.listen = S.listen.filter(l => l.id !== id); S.extras = S.extras.filter(x => x !== 'liste-' + id); }); };
}
