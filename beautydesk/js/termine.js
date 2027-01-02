'use strict';
/* BeautyDesk – Termine: der Tag mit seiner Woche, Termin eintragen (Wer? Was? Wann?), kassieren und absagen */
{
  const { esc, ic, heute, jetztMin, minuten, summe, plusTage, montag, wochentag, tageZwischen, uhr, geld, wort, fLang, fRel, fSatz, fDauer, fKurz, fDatum, feiertag, alter, $, $$, seite, aktionen, blaetter, live, knopf, rund, feld, chips, zeile, avatar, num, betrag } = BD, L = BD.logik;
  const TAGE = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'], GANZ = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  const T = id => L.finde(BD.S, 'termine', id), K = id => L.finde(BD.S, 'kundinnen', id), team = () => BD.S.team.filter(p => p.aktiv), wer = mid => L.finde(BD.S, 'team', mid)?.name || '';

  /* ---------- Der gewählte Tag, gilt bis Mitternacht ---------- */
  const D = { tag: '', am: '', mid: '' };
  const tag = () => { if (D.am !== heute()) Object.assign(D, { tag: '', am: heute() }); return D.tag || heute(); };
  BD.zeigTag = datum => { tag(); D.tag = datum; };
  /* Eine Woche zum Antippen: sieben Nägel, der gewählte ist lackiert */
  let gezeigt = '';
  const woche = (gewaehlt, akt) => { const frisch = gezeigt && gezeigt !== gewaehlt; gezeigt = gewaehlt; return `<div class="woche" role="group" aria-label="Tag wählen">${[0, 1, 2, 3, 4, 5, 6].map(i => { const d = plusTage(montag(gewaehlt), i), n = L.termineAm(BD.S, d).length; return `<button type="button" data-akt="${akt}" data-tag="${d}" aria-pressed="${d === gewaehlt}" class="${d === heute() ? 'heute' : ''}${L.oeffnung(BD.S, d) ? '' : ' zu'}${frisch && d === gewaehlt ? ' frisch' : ''}" aria-label="${fLang(d)}, ${n ? wort(n, 'Termin', 'Termine') : 'kein Termin'}"><small>${TAGE[wochentag(d)]}</small><b>${+d.slice(8)}</b><i>${'<u></u>'.repeat(Math.min(n, 4))}</i></button>`; }).join('')}</div>`; };
  const pfeile = (gewaehlt, akt) => `<span class="pfeile">${rund('caret-left', 'Eine Woche zurück', akt, { tag: plusTage(gewaehlt, -7) })}${rund('caret-right', 'Eine Woche weiter', akt, { tag: plusTage(gewaehlt, 7) })}</span>`;

  /* Wie steht es gerade um diesen Termin? */
  const stand = t => { const n = minuten(t.von || '00:00') - jetztMin(); return t.status !== 'offen' ? '' : L.laeuft(t) ? `Jetzt dran, noch ${fDauer(L.bis(t) - jetztMin())}` : L.vorbei(t) ? 'Noch nicht kassiert' : t.datum === heute() && n <= 60 ? `In ${fDauer(n)}` : ''; };
  const text = t => { const k = K(t.kid), s = stand(t); return `<span class="t-text">${s ? `<em>${s}</em>` : ''}<b>${esc(L.name(BD.S, t.kid))}</b><small>${esc(t.was || 'Behandlung')}${team().length > 1 && !D.mid ? `, bei ${esc(wer(t.mid))}` : ''}</small>${k?.achtung ? `<small class="warn">${ic('warning', 1)}${esc(k.achtung)}</small>` : ''}</span>`; };
  const karte = t => `<button type="button" class="termin ist-${t.status}${L.laeuft(t) ? ' jetzt' : ''}" data-akt="termin" data-id="${t.id}"><span class="t-zeit"><b>${t.von || ''}</b>${t.von ? `<small>${uhr(L.bis(t))}</small>` : ''}</span><span class="t-karte">${text(t)}
      <span class="t-rechts">${t.status === 'fehlte' ? 'Nicht gekommen' : `${geld(t.zahlung ? L.bezahlt(t) : t.preis)}${t.zahlung ? `<span class="bezahlt">${ic('check')}<span>Bezahlt</span></span>` : ''}`}</span></span></button>`;
  /* Die große Karte: wer gerade da ist, was es letztes Mal war, und gleich kassieren */
  const dran = t => { const k = L.letzteKarte(BD.S, t.kid, t.art)?.karte, foto = k && (k.nachher || k.vorher), p = Math.min(100, Math.round((jetztMin() - minuten(t.von)) / (t.dauer || 1) * 100));
    return `<div class="dran"><button type="button" class="termin ist-offen${L.laeuft(t) ? ' jetzt' : ''}" data-akt="termin" data-id="${t.id}"><span class="d-bild" aria-hidden="true">${foto ? BD.bild(foto) : (k && BD.karteBild(k)) || avatar(L.name(BD.S, t.kid), 1)}</span>${text(t)}</button>${knopf(t.preis ? `${geld(t.preis)} kassieren` : 'Kassieren', { akt: 'kasse', d: { id: t.id }, i: 'money' })}<i class="d-weg" style="--p:${p}%"></i></div>`; };
  /* Eine Pause oder etwas Privates: schraffiert, damit sie nicht wie ein Termin aussieht */
  const pause = p => `<button type="button" class="termin pause" data-akt="pause" data-id="${p.id}"><span class="t-zeit"><b>${p.von}</b><small>${uhr(L.bis(p))}</small></span><span class="t-karte">${ic('coffee')}<span class="t-text"><b>${esc(p.was)}</b>${team().length > 1 && !D.mid ? `<small>bei ${esc(wer(p.mid))}</small>` : ''}</span></span></button>`;
  const luecke = l => `<button type="button" class="luecke" data-akt="termin-neu" data-tag="${tag()}" data-von="${l.von}"><span class="t-zeit"><b>${l.von}</b></span><span class="l-frei">${ic('plus')}<span>${l.ganz ? 'Den ganzen Tag frei' : `Frei bis ${l.bis}`}</span></span></button>`;

  /* Für einen neuen Laden: die ersten drei Schritte. Verschwindet von selbst. */
  const losgehts = () => { const S = BD.S, l = [[S.laden.preiseGesehen, 'Preise prüfen', 'Übliche Preise stehen schon drin', { hash: 'preise' }], [S.kundinnen.length, 'Erste Kundin eintragen', 'Name genügt', { akt: 'kundin-neu' }], [S.termine.length, 'Ersten Termin eintragen', 'Wer, was und wann', { akt: 'termin-neu' }]]; if (l.every(x => x[0])) return '';
    return `<section class="karte losgehts"><h2>So geht’s los</h2><div class="liste">${l.map(([da, titel, sub, x], i) => zeile({ vorn: `<span class="nr${da ? ' da' : ''}">${da ? ic('check') : i + 1}</span>`, titel, sub: da ? 'Erledigt' : sub, rechts: ic('caret-right'), ...x })).join('')}</div>${S.kundinnen.length || S.termine.length ? '' : knopf('Erst mit Beispielen ausprobieren', { akt: 'beispiele-rein', art: 'still' })}</section>`; };

  seite('termine', { uhr: true, buehne: 'tag', titel: () => fRel(tag()), taste: ['Termin eintragen', 'termin-neu'],
    kopf: () => { const d = tag(), n = tageZwischen(heute(), d), titel = Math.abs(n) < 2 || n === 2 ? fRel(d) : GANZ[wochentag(d)];
      return `<p class="ladenname">${BD.zeichne.logo()}<span>${esc(BD.S.laden.name)}</span></p><div class="tag-kopf"><div><h1 tabindex="-1">${titel}</h1><label class="datum"><span>${fLang(d)}</span>${ic('caret-down')}<input type="date" id="tag-wahl" value="${d}" data-bei="tag-wahl" aria-label="Anderen Tag wählen"></label></div>${n ? knopf('Heute', { akt: 'tag', d: { tag: heute() }, klasse: 'klein' }) : ''}${pfeile(d, 'tag')}</div>${woche(d, 'tag')}${BD.extrasReihe()}`; },
    inhalt: () => { const S = BD.S, d = tag(), viele = team().length > 1; if (D.mid && !team().some(p => p.id === D.mid)) D.mid = '';
      /* Heute steht ganz oben, wer gerade da ist, sonst, wer noch nicht bezahlt hat. Was fertig ist, rutscht nach unten. */
      const l = L.termineAm(S, d, D.mid), heut = d === heute(), da = heut ? l.filter(L.laeuft) : [], oben = da.length || !heut ? da : l.filter(t => t.status === 'offen' && L.vorbei(t)).slice(0, 1), fertig = heut ? l.filter(t => t.status !== 'offen') : [], kassiert = summe(fertig, L.bezahlt);
      const frei = viele && !D.mid ? [] : L.luecken(S, d, D.mid || team()[0].id), alles = [...l.filter(t => !oben.includes(t) && !fertig.includes(t)).map(t => [t.von || '99', karte(t)]), ...L.pausenAm(S, d, D.mid).filter(p => !heut || !L.vorbei(p)).map(p => [p.von, pause(p)]), ...frei.map(x => [x.von, luecke(x)])].sort((a, b) => a[0].localeCompare(b[0]));
      const zu = L.oeffnung(S, d) ? '' : `${feiertag(d) || (L.urlaub(S, d) ? 'Urlaub' : GANZ[wochentag(d)])}: geschlossen`;
      return `${S.beispiel ? `<div class="hinweis"><span>Das sind nur Beispiele.</span>${knopf('Entfernen', { akt: 'beispiele-weg', klasse: 'klein' })}</div>` : losgehts()}
        ${viele ? `<div class="wisch" role="group" aria-label="Wessen Termine?">${[['', 'Alle'], ...team().map(p => [p.id, p.name])].map(([v, t]) => `<button type="button" class="chip-knopf" data-akt="tag-wer" data-mid="${v}" aria-pressed="${v === D.mid}">${esc(t)}</button>`).join('')}</div>` : ''}
        ${L.geburtstage(S, d).map(k => `<a class="geburtstag" href="#kundin-${k.id}">${ic('cake')}<span>${esc(k.name)} wird ${alter(k.geb) + (d > heute() ? 1 : 0)}</span></a>`).join('')}
        ${oben.map(dran).join('')}${zu ? `<p class="leise zu-text">${zu}</p>` : ''}<div class="tagesliste">${alles.map(x => x[1]).join('')}</div>${!alles.length && !oben.length && !zu ? `<p class="leise zu-text">${fertig.length ? 'Für heute ist alles geschafft.' : d < heute() ? 'An diesem Tag war kein Termin.' : 'Noch kein Termin.'}</p>` : ''}
        ${fertig.length ? `<section class="fertiges"><div class="a-kopf"><h2>Schon fertig</h2>${kassiert ? `<b>${geld(kassiert)}</b>` : ''}</div><div class="tagesliste">${fertig.map(karte).join('')}</div></section>` : ''}`; } });
  aktionen.tag = d => { BD.zeigTag(d.tag); BD.zeige(); };
  aktionen['tag-wahl'] = d => { if (d.wert) aktionen.tag({ tag: d.wert }); };
  aktionen['tag-wer'] = d => { D.mid = d.mid; BD.zeige(); };
  aktionen['beispiele-weg'] = () => BD.aendern('Beispiele entfernt', S => { S.kundinnen = S.kundinnen.filter(k => !k.b); S.termine = S.termine.filter(t => !t.b && (!t.kid || L.finde(S, 'kundinnen', t.kid))); ['buchungen', 'material', 'gutscheine', 'farben'].forEach(l => { S[l] = S[l].filter(x => !x.b); }); S.haken = { am: '', ids: [] }; if (S.stempel.b) S.stempel = { ...BD.leer().stempel, seit: heute() }; S.beispiel = ''; if (Object.values(BD.BEISPIELNAME).includes(S.laden.name)) S.laden.name = 'Mein Laden'; });
  /* Was schon eingestellt ist (Preise, Zeiten, Team, Stempelkarte), bleibt. Die Gutscheine der Beispiele zählen hinter den eigenen weiter, sonst gäbe es eine Nummer zweimal. */
  aktionen['beispiele-rein'] = () => { const b = BD.mitBeispielen(BD.S.laden.arten, BD.S.laden.name, BD.S.laden.sparte), mid = team()[0].id, { ziel, was } = BD.leer().stempel, ab = L.naechsteNummer(BD.S), nummern = b.gutscheine.map(g => g.nr);
    b.gutscheine.forEach((g, i) => { g.nr = ab + i; }); b.buchungen.forEach(x => { if (x.gutschein) x.was = x.was.replace(/\d+/, n => ab + nummern.indexOf(+n)); });
    if (BD.S.geaendert) BD.aendern('Beispiele eingetragen', S => { S.kundinnen.push(...b.kundinnen); S.termine.push(...b.termine.map(t => ({ ...t, mid }))); ['buchungen', 'material', 'gutscheine', 'farben'].forEach(l => S[l].push(...b[l])); if (S.stempel.ziel === ziel && S.stempel.was === was) S.stempel = b.stempel; S.beispiel = b.beispiel; }); else BD.ersetzen(b, 'Beispiele eingetragen');
    BD.zeigVollenTag(); BD.zeige(); };
  /* Ist heute geschlossen oder schon Feierabend, zeigt der erste Blick mit Beispielen den nächsten vollen Tag */
  BD.zeigVollenTag = () => { const n = [0, 1, 2, 3, 4, 5, 6, 7].find(n => L.termineAm(BD.S, plusTage(heute(), n)).some(t => t.status === 'offen')); if (n) BD.zeigTag(plusTage(heute(), n)); };

  /* ---------- Ein Termin ---------- */
  /* „Heute, Di, 9. März“, weiter weg nur das Datum, in anderen Jahren mit Jahreszahl */
  const wannText = d => { const nah = fRel(d) !== fKurz(d); return `${nah ? `${fRel(d)}, ` : ''}${fKurz(d)}${d.slice(0, 4) === heute().slice(0, 4) ? '' : ` ${d.slice(0, 4)}`}`; };
  const behandlung = t => { const k = t.karte; if (!k) return ''; const fotos = [k.vorher, k.nachher].filter(Boolean), [kurz, ...mehr] = BD.karteZeilen(k); return `<button type="button" class="gemacht" data-akt="karte" data-tid="${t.id}">${BD.karteBild(k)}<span class="g-text"><b>${esc(kurz)}</b>${mehr.map(z => `<small>${esc(z)}</small>`).join('')}</span></button>${fotos.length ? BD.fotoReihe(t) : ''}`; };
  BD.behandlung = behandlung;
  blaetter.termin = ({ id }) => { const t = T(id); if (!t) return null; const k = K(t.kid), offen = t.status === 'offen', letzte = offen && L.letzteKarte(BD.S, t.kid, t.art), da = t.datum <= heute();
    return { titel: L.name(BD.S, t.kid), inhalt: `<p class="wann">${wannText(t.datum)}${t.von ? `, ${t.von} bis ${uhr(L.bis(t))}` : ''}</p>
        <p class="was"><span>${esc(t.was || 'Behandlung')}${team().length > 1 ? `, bei ${esc(wer(t.mid))}` : ''}</span><b>${t.zahlung || t.preis ? geld(t.zahlung ? L.bezahlt(t) : t.preis) : ''}</b></p>${t.zahlung ? `<p class="leise">${BD.zahlweise(t.zahlung)}</p>` : ''}${BD.belohnung(t.kid)}
        ${t.status === 'fehlte' ? `<p class="hinweis"><span>Sie ist nicht gekommen.</span>${knopf('Doch gekommen', { akt: 'doch-da', d: { id }, klasse: 'klein' })}</p>` : ''}
        ${k?.achtung ? `<p class="achtung">${ic('warning', 1)}<span>${esc(k.achtung)}</span></p>` : ''}${k?.notiz && offen ? `<p class="notiz">${esc(k.notiz)}</p>` : ''}
        <div class="knoepfe zwei">${k ? knopf('Zur Kundin', { akt: 'gehe', d: { hash: 'kundin-' + k.id }, i: 'user' }) : ''}${k?.tel && offen ? knopf('Anrufen', { link: 'tel:' + k.tel.replace(/[^\d+]/g, ''), d: { nummer: k.tel }, i: 'phone' }) : ''}
          ${offen ? `${knopf('Ändern', { akt: 'termin-aendern', d: { id }, i: 'pencil-simple' })}${knopf('Absagen', { akt: 'absagen', d: { id }, i: 'x' })}${da ? knopf('Nicht gekommen', { akt: 'fehlte', d: { id }, i: 'prohibit' }) : ''}` : `${k ? knopf('Neuer Termin', { akt: 'termin-neu', d: { kid: k.id, wie: id }, i: 'calendar-blank' }) : ''}${t.status === 'fertig' ? knopf(t.zahlung ? 'Zahlung ändern' : 'Kassieren', { akt: 'kasse', d: { id }, i: 'money' }) : ''}${knopf('Löschen', { akt: 'absagen', d: { id, weg: 1 }, i: 'trash' })}`}</div>
        ${letzte ? `<h3>Letztes Mal, ${fDatum(letzte.datum)}</h3>${behandlung(letzte)}` : ''}${t.karte ? `<h3>Das hast du gemacht</h3>${behandlung(t)}` : ''}`,
      fuss: offen && da ? knopf('Fertig, jetzt kassieren', { akt: 'kasse', d: { id }, art: 'haupt' }) : t.status === 'fertig' && !t.karte && k ? knopf('Behandlung merken', { akt: 'karte', d: { tid: id }, art: 'haupt' }) : '' }; };
  aktionen.termin = d => BD.blatt('termin', { id: d.id });
  aktionen.absagen = d => { const t = T(d.id); BD.blattZu(true); BD.aendern(d.weg ? 'Gelöscht' : `Termin von ${L.name(BD.S, t.kid)} abgesagt`, S => { L.zahle(S, T(d.id), null); S.termine = S.termine.filter(x => x.id !== d.id); }); };
  aktionen.fehlte = d => { BD.blattZu(true); BD.aendern('Als nicht gekommen eingetragen', () => { T(d.id).status = 'fehlte'; }); };
  aktionen['doch-da'] = d => BD.aendern('Wieder offen', () => { T(d.id).status = 'offen'; });

  /* ---------- Kassieren: Betrag steht schon da, ein Tipp auf Bar oder Karte genügt. Trinkgeld und Gutschein kommen nur dazu, wenn man sie braucht. ---------- */
  let Z = null; BD.entwurf('kasse', () => Z, x => { Z = x; });
  const eingabe = s => Math.round(Math.abs(num(s)) * 100) / 100;
  /* „Bar“, „Karte und Gutschein 102, 5 € Trinkgeld“. mitten: steht mitten in einer Zeile, dann „bar“ */
  BD.zahlweise = (z, mitten) => { const g = z.gutschein && `Gutschein ${L.finde(BD.S, 'gutscheine', z.gutschein.id)?.nr || ''}`.trim(); return `${[z.womit === 'bar' ? (mitten ? 'bar' : 'Bar') : z.womit === 'karte' ? 'Karte' : '', g].filter(Boolean).join(' und ')}${z.trinkgeld ? `, ${geld(z.trinkgeld)} Trinkgeld` : ''}`; };
  /* Wie viel der gewählte Gutschein übernimmt. Wird eine Zahlung geändert, zählt auch mit, was sie schon abgezogen hatte. */
  const vomGutschein = () => { const g = Z.gid && L.finde(BD.S, 'gutscheine', Z.gid), alt = T(Z.id).zahlung?.gutschein; return g ? Math.min(eingabe(Z.betrag), g.rest + (alt?.id === g.id ? alt.betrag : 0)) : 0; };
  const wegWomit = () => { const ab = vomGutschein(), g = ab && L.finde(BD.S, 'gutscheine', Z.gid), rest = eingabe(Z.betrag) - ab;
    return `${ab ? `<dl class="abzug"><div><dt>Gutschein ${g.nr}</dt><dd>${geld(-ab)}</dd>${rund('x', 'Gutschein nicht nehmen', 'kasse-ohne')}</div><div><dt>Noch zu zahlen</dt><dd>${geld(rest)}</dd></div></dl>` : ''}
      ${Z.trink === null || (!ab && L.offeneGutscheine(BD.S).length) ? `<div class="knoepfe">${Z.trink === null ? knopf('Trinkgeld', { akt: 'kasse-trink', i: 'plus', klasse: 'klein' }) : ''}${!ab && L.offeneGutscheine(BD.S).length ? knopf('Gutschein', { akt: 'kasse-gutscheine', i: 'plus', klasse: 'klein' }) : ''}</div>` : ''}
      ${ab && rest < .005 ? knopf('Mit Gutschein bezahlt', { akt: 'bezahlt', d: { womit: 'gutschein' }, art: 'haupt', klasse: 'breit' }) : `<div class="bezahlen"><button type="button" data-akt="bezahlt" data-womit="bar">${ic('money')}Bar</button><button type="button" data-akt="bezahlt" data-womit="karte">${ic('credit-card')}Karte</button></div>`}`; };
  blaetter.kasse = () => { const t = Z && T(Z.id); if (!t) return null; return { titel: 'Kassieren', inhalt: `<p class="was"><span>${esc(L.name(BD.S, t.kid))}, ${esc(t.was || 'Behandlung')}</span></p>${BD.belohnung(t.kid)}${feld('Wie viel bekommst du?', 'betrag', Z.betrag, { einheit: '€', inputmode: 'decimal', klasse: 'gross', id: 'kasse-betrag', live: 'kasse-betrag' })}
        ${Z.trink === null ? '' : feld('Trinkgeld', 'trink', Z.trink, { einheit: '€', inputmode: 'decimal', id: 'kasse-trink', live: 'kasse-trink' })}<div id="kasse-womit">${wegWomit()}</div>${t.zahlung ? knopf('Doch nicht bezahlt', { akt: 'unbezahlt', d: { id: t.id }, art: 'still', klasse: 'breit' }) : ''}` }; };
  live['kasse-betrag'] = v => { Z.betrag = v; $('#kasse-womit').innerHTML = wegWomit(); };
  live['kasse-trink'] = v => { Z.trink = v; };
  /* Direkt von der Seite aus liegt der Termin darunter: Nach dem Kassieren geht es dort weiter */
  aktionen.kasse = d => { const t = T(d.id), z = t.zahlung; Z = { id: d.id, betrag: betrag(z ? L.bezahlt(t) : t.preis), trink: z?.trinkgeld ? betrag(z.trinkgeld) : null, gid: z?.gutschein?.id || '' }; if (!$('#blatt').open) BD.blatt('termin', { id: d.id }); BD.blatt('kasse'); };
  aktionen['kasse-trink'] = () => { Z.trink = ''; BD.zeigeBlatt(); $('#kasse-trink').focus(); };
  aktionen['kasse-nimm'] = d => { Z.gid = d.id; BD.blattZu(); };
  aktionen['kasse-ohne'] = () => { Z.gid = ''; BD.zeigeBlatt(); };
  aktionen.bezahlt = d => { const ab = vomGutschein(), g = ab && L.finde(BD.S, 'gutscheine', Z.gid), rest = Math.round((eingabe(Z.betrag) - ab) * 100) / 100, trink = eingabe(Z.trink), id = Z.id; Z = null; BD.blattZu();
    BD.aendern(`${d.womit === 'gutschein' ? `Mit Gutschein ${g.nr} bezahlt` : `${geld(rest)} ${d.womit === 'bar' ? 'bar' : 'mit Karte'} kassiert`}${trink ? `, dazu ${geld(trink)} Trinkgeld` : ''}`, S => { const t = T(id); t.status = 'fertig'; L.zahle(S, t, { datum: t.zahlung?.datum || t.datum, womit: d.womit, betrag: rest, ...(ab ? { gutschein: { id: g.id, betrag: ab } } : {}), ...(trink ? { trinkgeld: trink } : {}) }); }); };
  aktionen.unbezahlt = d => { Z = null; BD.blattZu(); BD.aendern('Zahlung entfernt', S => { const t = T(d.id); L.zahle(S, t, null); if (t.von) t.status = 'offen'; }); };

  /* ---------- Eintragen: drei Fragen nacheinander ---------- */
  let N = null, Q = ''; BD.entwurf('termin', () => [N, Q], x => { [N, Q] = x; });
  /* wie: der Termin, der gerade fertig ist. Dann steht dieselbe Behandlung schon da, in drei Wochen. */
  aktionen['termin-neu'] = d => { const w = d.wie && T(d.wie); N = { id: '', kid: d.kid || '', dids: w ? w.dids.filter(x => L.finde(BD.S, 'dienste', x)) : [], datum: w ? plusTage(heute(), 21) : d.tag || tag(), von: d.von || '', mid: w && team().some(p => p.id === w.mid) ? w.mid : D.mid || team()[0].id, offen: '', dazu: false, wie: !!w }; Q = ''; BD.blatt('termin-form'); };
  aktionen['termin-aendern'] = d => { const t = T(d.id); N = { id: t.id, kid: t.kid, dids: [...t.dids], datum: t.datum, von: t.von, mid: t.mid, offen: 'wann', dazu: false, alt: { dids: String(t.dids), was: t.was, art: t.art, dauer: t.dauer, preis: t.preis } }; Q = ''; BD.blatt('termin-form'); };
  /* Beim Verschieben gilt, was vereinbart war, auch wenn die Preisliste inzwischen anders aussieht */
  const umfang = () => { const a = N.alt; if (a && a.dids === String(N.dids)) return { was: a.was, art: a.art, dauer: a.dauer, preis: a.preis }; return L.zusammen(BD.S, N.dids); };
  const treffer = () => { const S = BD.S, l = L.suche(S, Q), zuletzt = {}; if (!Q.trim()) { S.termine.forEach(t => { if (!(zuletzt[t.kid] > t.datum)) zuletzt[t.kid] = t.datum; }); l.sort((a, b) => (zuletzt[b.id] || b.seit).localeCompare(zuletzt[a.id] || a.seit)); }
    const q = Q.trim(); return `<div class="liste">${zeile({ i: 'user-plus', titel: q ? `„${q}“ neu eintragen` : 'Neue Kundin', akt: 'kundin-neu', d: { name: q, fuer: 'termin' }, klasse: 'neu' })}${q || N.id ? '' : zeile({ i: 'coffee', titel: 'Pause oder Privates', akt: 'pause-neu', klasse: 'neu' })}${l.slice(0, 8).map(k => zeile({ vorn: avatar(k.name), titel: k.name, sub: esc(k.tel), akt: 'n-wer', d: { kid: k.id } })).join('')}</div>${l.length > 8 ? '<p class="leise klein-text">Tipp den Namen ein, um weitere zu finden.</p>' : ''}`; };
  live['n-suche'] = v => { Q = v; $('#n-treffer').innerHTML = treffer(); };
  const FRAGEN = {
    wer: () => `<label class="suche">${ic('magnifying-glass')}<input type="search" id="n-suche" value="${esc(Q)}" data-live="n-suche" placeholder="Name" aria-label="Kundin suchen" autocomplete="off"></label><div id="n-treffer">${treffer()}</div>`,
    was: () => { const S = BD.S, viele = S.laden.arten.length > 1; return S.dienste.length ? S.laden.arten.map(a => { const l = S.dienste.filter(d => d.art === a); return l.length ? `${viele ? `<h3>${esc(BD.artName(a))}</h3>` : ''}<div class="liste">${l.map(d => zeile({ titel: d.name, sub: fDauer(d.dauer), rechts: geld(d.preis), akt: 'n-was', d: { did: d.id }, klasse: N.dids.includes(d.id) ? 'gewaehlt' : '' })).join('')}</div>` : ''; }).join('') : `<p class="leise">Deine Preisliste ist noch leer.</p>${knopf('Zur Preisliste', { akt: 'gehe', d: { hash: 'preise' } })}`; },
    wann: () => { const S = BD.S, z = umfang(), frei = L.freieZeiten(S, { datum: N.datum, dauer: z.dauer || 30, mid: N.mid, ohne: N.id }), name = GANZ[wochentag(N.datum)];
      return `<div class="wisch">${[[0, 'Heute'], [1, 'Morgen'], [7, 'In 1 Woche'], [14, 'In 2 Wochen'], [21, 'In 3 Wochen'], [28, 'In 4 Wochen']].map(([n, t]) => { const d = plusTage(heute(), n); return `<button type="button" class="chip-knopf" data-akt="n-tag" data-tag="${d}" aria-pressed="${d === N.datum}">${t}</button>`; }).join('')}</div>
        <div class="tag-kopf"><b>${fLang(N.datum)}</b>${pfeile(N.datum, 'n-tag')}</div>${woche(N.datum, 'n-tag')}
        ${team().length > 1 ? chips('Bei wem?', 'mid', team().map(p => [p.id, p.name]), N.mid, { bei: 'n-mid' }) : ''}
        ${frei.length ? `<div class="zeiten" role="group" aria-label="Freie Zeiten">${frei.map(v => `<button type="button" data-akt="n-zeit" data-von="${v}" aria-pressed="${v === N.von}">${v}</button>`).join('')}</div>` : `<p class="leise zu-text">${N.datum < heute() ? 'Der Tag ist schon vorbei.' : L.urlaub(S, N.datum) ? 'Da ist Urlaub.' : feiertag(N.datum) ? `${feiertag(N.datum)}: geschlossen.` : !S.laden.woche[wochentag(N.datum)] ? `${name} ist geschlossen.` : 'An diesem Tag ist nichts mehr frei.'}</p>`}
        <div class="andere-zeit">${feld(frei.length ? 'Oder eine andere Uhrzeit' : 'Trotzdem eintragen? Dann gib die Uhrzeit ein', 'zeit', frei.includes(N.von) ? '' : N.von, { typ: 'time', id: 'n-zeit', bei: 'n-andere' })}</div>`; }
  };
  /* Welche Frage ist gerade dran? */
  const schritt = () => N.offen || (!K(N.kid) ? 'wer' : !N.dids.length ? 'was' : !N.von ? 'wann' : '');
  const stehtSchon = t => t.kid ? `ist schon ${L.name(BD.S, t.kid)} da` : `ist „${t.was}“ eingetragen`;
  const warnung = () => { const t = N.von && N.dids.length && L.konflikt(BD.S, { ...N, dauer: umfang().dauer }); return t ? `<p class="achtung">${ic('warning', 1)}<span>Um diese Zeit ${esc(stehtSchon(t))}, von ${t.von} bis ${uhr(L.bis(t))}. Du kannst trotzdem eintragen.</span></p>` : ''; };
  const fertigKnopf = () => K(N.kid) && N.dids.length && N.von && ['', 'wann'].includes(schritt()) ? knopf(N.id ? 'Speichern' : 'Eintragen', { akt: 'n-fertig', art: 'haupt' }) : '';
  blaetter['termin-form'] = () => { if (!N) return null; const k = K(N.kid), z = umfang(), jetzt = schritt();
    const antwort = (schritt, frage, text, sub) => `<button type="button" class="antwort" data-akt="n-offen" data-schritt="${schritt}"><span><small>${frage}</small><b>${esc(text)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span>${ic('pencil-simple')}</button>`, frage = (schritt, text) => `<section class="frage"><h3>${text}</h3>${FRAGEN[schritt]()}</section>`;
    return { titel: N.id ? 'Termin ändern' : 'Neuer Termin', klasse: 'hoch', eingabe: true, inhalt: `${jetzt === 'wer' ? frage('wer', 'Wer kommt?') : k ? antwort('wer', 'Wer?', k.name) : ''}
        ${jetzt === 'was' ? frage('was', N.dazu ? 'Was kommt dazu?' : 'Was machst du?') : N.dids.length ? `${antwort('was', 'Was?', z.was, `${fDauer(z.dauer)}, ${geld(z.preis)}`)}${jetzt === '' || jetzt === 'wann' ? knopf('Noch etwas dazu', { akt: 'n-dazu', art: 'still', i: 'plus' }) : ''}` : ''}
        ${jetzt === 'wann' ? frage('wann', 'Wann?') : N.von ? antwort('wann', 'Wann?', `${fRel(N.datum)} um ${N.von}`, `${fLang(N.datum)}${team().length > 1 ? `, bei ${wer(N.mid)}` : ''}`) : ''}
        <div id="n-warnung">${warnung()}</div>`, fuss: fertigKnopf() }; };
  const neu = oben => { BD.zeigeBlatt(); if (oben) $('#blatt .b-inhalt').scrollTop = 0; };
  aktionen['n-offen'] = d => { N.offen = d.schritt; N.dazu = false; neu(true); };
  aktionen['n-wer'] = d => { N.kid = d.kid; N.offen = ''; Q = ''; neu(true); };
  aktionen['n-was'] = d => { N.dids = N.dids.includes(d.did) ? (N.dazu ? N.dids.filter(x => x !== d.did) : [d.did]) : N.dazu ? [...N.dids, d.did] : [d.did]; N.offen = N.dids.length ? '' : 'was'; N.dazu = false; neu(true); };
  aktionen['n-dazu'] = () => { N.offen = 'was'; N.dazu = true; neu(true); };
  aktionen['n-tag'] = d => { N.datum = d.tag; N.offen = 'wann'; if (!N.id) N.von = ''; neu(); };
  aktionen['n-mid'] = d => { N.mid = d.wert; N.offen = 'wann'; if (!N.id) N.von = ''; neu(); };
  aktionen['n-zeit'] = d => { N.von = d.von; N.offen = ''; neu(true); };
  /* Das iPhone meldet jede Drehung am Uhrzeit-Rad, der Computer jede Ziffer. Deshalb bleibt das Feld stehen, und nur der Rest zieht nach. */
  aktionen['n-andere'] = (d, el) => { N.von = d.wert; $$('#blatt .zeiten button').forEach(b => b.setAttribute('aria-pressed', b.dataset.von === N.von)); $('#n-warnung').innerHTML = warnung(); $('#blatt .b-fuss').innerHTML = fertigKnopf(); el.scrollIntoView({ block: 'nearest' }); };
  /* Wer auf der Seite „Termine“ einträgt, sieht danach den Tag. Beim nächsten Termin nach dem Kassieren bleibt der heutige Tag stehen. */
  aktionen['n-fertig'] = () => { const n = N, z = umfang(); N = null; BD.blattZu(true); if (BD.weg()[0] === 'termine' && !n.wie) BD.zeigTag(n.datum);
    BD.aendern(`${L.name(BD.S, n.kid)}, ${fSatz(n.datum)} um ${n.von} ${n.id ? 'geändert' : 'eingetragen'}`, S => { const alt = n.id && T(n.id), x = { kid: n.kid, dids: n.dids, ...z, datum: n.datum, von: n.von, mid: n.mid }; if (alt) Object.assign(alt, x); else S.termine.push({ id: BD.neu('t'), ...x, status: 'offen', zahlung: null, karte: null }); }); };

  /* ---------- Pause und Privates: belegt Zeit wie ein Termin ---------- */
  const P = id => L.finde(BD.S, 'pausen', id);
  blaetter.pause = ({ id, tag: d, von }) => { const p = id ? P(id) : { was: '', datum: d || tag(), von: von || '', dauer: 30, mid: D.mid || team()[0].id }; if (!p) return null;
    return { titel: id ? 'Pause ändern' : 'Pause eintragen', inhalt: `<form data-form="pause" id="paf" class="form"><input type="hidden" name="id" value="${esc(id || '')}"><div>${feld('Was ist es?', 'was', p.was, { maxlength: 60, placeholder: 'Pause' })}<div class="vorschlaege">${['Mittagspause', 'Arzttermin', 'Einkaufen', 'Privat'].map(w => `<button type="button" class="chip-knopf" data-akt="b-was" data-was="${w}">${w}</button>`).join('')}</div></div>
        <div class="paar">${feld('Tag', 'datum', p.datum, { typ: 'date' })}${feld('Beginn', 'von', p.von, { typ: 'time' })}</div>${BD.dauerWahl('Wie lange?', p.dauer)}${team().length > 1 ? chips('Bei wem?', 'mid', team().map(x => [x.id, x.name]), p.mid) : `<input type="hidden" name="mid" value="${p.mid}">`}</form>`,
      fuss: `${id ? knopf('Löschen', { akt: 'pause-weg', d: { id }, art: 'gefahr', i: 'trash' }) : ''}${knopf(id ? 'Speichern' : 'Eintragen', { typ: 'submit', form: 'paf', art: 'haupt' })}` }; };
  aktionen['pause-neu'] = () => { const { datum, von } = N; N = null; BD.blattZu(true); BD.blatt('pause', { tag: datum, von }); };
  aktionen.pause = d => BD.blatt('pause', { id: d.id });
  BD.formulare.pause = w => { if (!w.datum) return BD.meldung('An welchem Tag?'); if (!w.von) return BD.meldung('Wann fängt sie an?'); const x = { was: w.was.replace(/\s+/g, ' ').trim() || 'Pause', datum: w.datum, von: w.von, dauer: +w.dauer, mid: w.mid || (w.id ? P(w.id).mid : team()[0].id) }, t = L.konflikt(BD.S, { id: w.id, ...x });
    BD.blattZu(true); if (BD.weg()[0] === 'termine') BD.zeigTag(x.datum); BD.aendern(`${w.id ? 'Gespeichert' : `${x.was} eingetragen`}${t ? `. In der Zeit ${stehtSchon(t)}.` : ''}`, S => { if (w.id) Object.assign(P(w.id), x); else S.pausen.push({ id: BD.neu('q'), ...x }); }); };
  aktionen['pause-weg'] = d => { const { was } = P(d.id); BD.blattZu(true); BD.aendern(`${was} gelöscht`, S => { S.pausen = S.pausen.filter(p => p.id !== d.id); }); };

  BD.neueKundinImTermin = kid => { if (!N) return; N.kid = kid; N.offen = ''; Q = ''; };
}
