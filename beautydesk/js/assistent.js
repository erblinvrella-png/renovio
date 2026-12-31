'use strict';
/* BeautyDesk – Suche, Schnellmenü, Ansicht wechseln und der Beauty-Assistent.
   Der Assistent rechnet auf dem Gerät mit den eigenen Daten. Es ist kein KI-Dienst angebunden. */
{
  const { esc, ic, heute, klein, geld, fRel, fDauer, wort, seite, zeile, knopf, avatar, aktionen, formulare, blaetter, live } = BD, L = BD.logik;

  /* ================= Suche über alles ================= */
  let Q = ''; BD.entwurf('suche', () => Q, x => { Q = x; });
  function treffer() {
    const S = BD.S, q = klein(Q.trim()), ziffern = Q.replace(/\D/g, ''); if (!q) return `<p class="leise fliess">Finde Kundinnen, Termine, Behandlungen und Bereiche der App.</p>`;
    const teile = q.split(/\s+/), passt = t => { const x = klein(t); return teile.every(w => x.includes(w)); }, gruppe = (t, l) => l.length ? `<h3 class="s-titel">${t}</h3><div class="liste">${l.join('')}</div>` : '';
    const eigene = t => L.darf(S, 'alleTermine') || t.mid === S.ansicht;
    const k = S.kundinnen.filter(x => passt(`${L.voll(x)} ${x.insta}`) || (ziffern.length > 3 && (x.tel || '').replace(/\D/g, '').includes(ziffern))).slice(0, 6), kids = new Set(k.map(x => x.id));
    const t = S.termine.filter(x => !L.vorbei(x) && L.belegt(x) && eigene(x) && (kids.has(x.kid) || passt(L.terminText(S, x)))).sort(L.nachZeit).slice(0, 5);
    const d = S.dienste.filter(x => passt(`${x.name} ${BD.BEREICHE[x.bereich].name}`)).slice(0, 5), m = BD.menue().filter(([, titel]) => passt(titel)).slice(0, 4);
    const html = gruppe('Kundinnen', k.map(x => zeile({ vorn: avatar(x), titel: L.voll(x), sub: esc(x.tel || x.insta || ''), akt: 'gehe', d: { hash: 'kundin-' + x.id } })))
      + gruppe('Kommende Termine', t.map(x => zeile({ i: 'calendar-blank', titel: `${fRel(x.datum)}, ${x.von}`, sub: `${esc(L.voll(L.finde(S, 'kundinnen', x.kid)))}, ${esc(L.terminText(S, x))}`, akt: 'such-termin', d: { id: x.id } })))
      + gruppe('Behandlungen', d.map(x => zeile({ i: BD.BEREICHE[x.bereich].ic, titel: x.name, sub: fDauer(x.dauer), rechts: `${x.ab ? '<small>ab</small>' : ''}${geld(x.preis)}`, akt: 'gehe', d: { hash: 'preise' } })))
      + gruppe('In der App', m.map(([n, titel, i]) => zeile({ i, titel, akt: 'gehe', d: { hash: n } })));
    return (html || `<p class="leise fliess">Nichts gefunden für „${esc(Q)}“.</p>`) + (L.imPaket(S, 'assistent') ? `<div class="liste abstand">${zeile({ i: 'sparkle', titel: 'Den Assistenten fragen', sub: esc(Q), akt: 'fragen', d: { frage: Q } })}</div>` : '');
  }
  blaetter.suche = () => ({ titel: 'Suchen', klasse: 'hoch', inhalt: `<label class="suchfeld">${ic('magnifying-glass')}<span class="nur-vorlesen">Suchbegriff</span><input type="search" id="s-q" data-live="suche" data-fokus value="${esc(Q)}" placeholder="Name, Telefon, Behandlung" autocomplete="off"></label><div id="s-treffer">${treffer()}</div>` });
  aktionen.suche = () => { Q = ''; BD.blatt('suche'); };
  live.suche = v => { Q = v; BD.$('#s-treffer').innerHTML = treffer(); };
  aktionen['such-termin'] = d => { BD.blattZu(true); BD.blatt('termin', { id: d.id }); };

  /* ================= Plus-Knopf ================= */
  blaetter.neu = () => {
    const S = BD.S, da = (f, r) => L.imPaket(S, f) && (!r || L.darf(S, r));
    const l = [['calendar-plus', 'Termin', 'termin-neu'], ['user-plus', 'Kundin', 'kundin-neu'], da('finanzen', 'finanzen') && ['receipt', 'Ausgabe', 'ausgabe'], da('galerie') && ['camera', 'Bild', 'bild-neu'], da('gutscheine') && ['gift', 'Gutschein', 'gutschein-neu'], da('warteliste') && ['hourglass-medium', 'Warteliste', 'warte-neu']].filter(Boolean);
    return { titel: 'Was möchtest du eintragen?', inhalt: `<div class="neu-wahl">${l.map(([i, t, a]) => `<button type="button" data-akt="neu-los" data-ziel="${a}"><span>${ic(i)}</span>${t}</button>`).join('')}</div>` };
  };
  aktionen.neu = () => BD.blatt('neu');
  aktionen['neu-los'] = d => { BD.blattZu(true); aktionen[d.ziel]?.({}); };

  /* ================= Konto: wer sieht was ================= */
  blaetter.ansicht = () => {
    const S = BD.S, p = L.paket(S), ich = S.ansicht || S.team[0].id;
    return { titel: 'Konto', inhalt: `<div class="liste">${S.team.filter(x => x.aktiv).map(x => zeile({ vorn: avatar(x), titel: x.name, sub: x.chefin ? 'Inhaberin, sieht alles' : x.rechte.length ? `Sieht: ${esc(x.rechte.map(r => ({ alleTermine: 'alle Termine', kundinnen: 'Kundenkartei', finanzen: 'Finanzen', preise: 'Preise', lager: 'Lager' })[r]).join(', '))}` : 'Sieht nur die eigenen Termine', rechts: x.id === ich ? ic('check-circle', 1) : null, akt: 'ansicht-setzen', d: { id: x.chefin ? '' : x.id } })).join('')}</div>
      <p class="leise fliess abstand">Tippe auf eine Mitarbeiterin, um die App mit ihren Rechten zu sehen. Eigene Anmeldungen gibt es, sobald BeautyDesk mit einem Server verbunden ist.</p>
      <div class="liste abstand">${S.ansicht ? '' : zeile({ i: 'crown', titel: `Paket ${p.name}`, sub: S.abo.status === 'test' ? `Testphase bis ${BD.fDatum(S.abo.bis)}` : 'Pakete vergleichen und wechseln', akt: 'gehe', d: { hash: 'abo' } })}${zeile({ i: 'gear-six', titel: 'Einstellungen', sub: 'Darstellung, Datensicherung, eigenes Studio', akt: 'gehe', d: { hash: 'einstellungen' } })}</div>` };
  };
  aktionen.ansicht = () => BD.blatt('ansicht');
  aktionen['ansicht-setzen'] = d => { BD.blattZu(true); BD.S.ansicht = d.id || null; BD.sichern(); BD.gehe('heute'); BD.zeige(true); BD.meldung(d.id ? `Du siehst die App jetzt wie ${L.finde(BD.S, 'team', d.id).name.split(' ')[0]}` : 'Du siehst wieder alles'); };

  /* ================= Assistent ================= */
  const A = [];
  const antwort = frage => {
    const a = L.antwort(BD.S, frage), z = a.zeilen || [];
    return `<section class="antwort"><h2>${esc(frage)}</h2><p>${esc(a.text)}</p>${a.unklar ? `<div class="knoepfe">${L.FRAGEN.slice(0, 4).map(f => knopf(f, { akt: 'fragen', d: { frage: f } })).join('')}</div>` : ''}${z.length ? `<div class="liste">${z.map(x => zeile({ titel: x.titel, sub: esc(x.sub || ''), rechts: x.wert ? esc(x.wert) : ic('caret-right'), ...(x.ziel?.hash ? { hash: x.ziel.hash } : x.ziel ? { akt: x.ziel.akt, d: { id: x.ziel.id } } : {}) })).join('')}</div>` : ''}${a.mehr ? `<p class="leise">Und ${wort(a.mehr, 'weitere', 'weitere')}.</p>` : ''}</section>`;
  };
  seite('assistent', { titel: 'Assistent', haupt: true, funktion: 'assistent', wozu: 'Frag nach Umsatz, Terminen, Kundinnen oder Material und bekomme sofort eine Antwort aus deinen Daten.',
    kopf: () => `<form class="fragefeld" data-form="frage-an"><label class="nur-vorlesen" for="as-q">Deine Frage</label><input id="as-q" name="q" type="text" placeholder="Was möchtest du wissen?" autocomplete="off" enterkeyhint="send"><button type="submit" class="knopf haupt" aria-label="Frage stellen">${ic('paper-plane-tilt', 1)}</button></form><div class="kopf-filter"><div class="filter" role="group" aria-label="Beispielfragen">${L.FRAGEN.map(f => `<button type="button" data-akt="fragen" data-frage="${esc(f)}">${esc(f)}</button>`).join('')}</div></div>`,
    inhalt: () => `<div class="antworten">${(A.length ? A : [L.termineAm(BD.S, heute()).some(t => !L.vorbei(t) && L.belegt(t)) ? 'Welche Termine habe ich heute?' : 'Welche Termine habe ich morgen?']).map(antwort).join('')}</div><p class="leise klein-text abstand">Der Assistent rechnet nur mit den Daten auf diesem Gerät. Ein KI-Dienst ist nicht angebunden.</p>` });
  const frag = f => { f = f.trim(); if (!f) return; const i = A.findIndex(x => klein(x) === klein(f)); if (i >= 0) A.splice(i, 1); A.unshift(f); A.length = Math.min(A.length, 12); if (BD.weg()[0] !== 'assistent') { BD.blattZu(true); BD.gehe('assistent'); } else { BD.zeige(); scrollTo({ top: 0 }); } };
  aktionen.fragen = d => frag(d.frage);
  formulare['frage-an'] = (w, f) => { f.reset(); frag(w.q); };
}
