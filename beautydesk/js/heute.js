'use strict';
/* BeautyDesk – Startseite. Jeder Termin des Tages ist ein Nagel: je länger der Termin, desto länger der Nagel.
   Was fertig ist, ist lackiert. Was gerade läuft, wird mit der Zeit voller. */
{
  const { esc, ic, heute, jetztMin, minuten, uhr, plusTage, fLang, fRel, fDauer, feiertag, geld, summe, wort, liste, seite, zeile, abschnitt, avatar, knopf, BEREICHE } = BD, L = BD.logik;
  const FARBE = b => `var(--h-${b})`;
  const meine = t => !BD.S.ansicht || L.darf(BD.S, 'alleTermine') || t.mid === BD.S.ansicht;
  const kundin = t => L.finde(BD.S, 'kundinnen', t.kid), vorname = t => kundin(t)?.vor || 'Kundin';
  const amTag = d => L.termineAm(BD.S, d).filter(t => t.status !== 'abgesagt' && meine(t));
  const kurz = v => { const [h, m] = v.split(':'); return `${+h}<small>${m === '00' ? '' : m}</small>`; };

  /* Anteil, wie weit ein Nagel lackiert ist */
  const anteil = t => t.status === 'fertig' ? 1 : t.status === 'noshow' ? 0 : L.laeuft(t) ? Math.max(.12, Math.min(.88, (jetztMin() - minuten(t.von)) / t.dauer)) : 0;
  let gesehen = null;                                           // schon lackierte Nägel, damit nur neue animiert werden

  function satz(l) {
    if (!l.length) return feiertag(heute()) ? `Heute ist ${feiertag(heute())}. Es ist nichts eingetragen.` : 'Heute ist nichts eingetragen.';
    const f = l.filter(t => t.status === 'fertig').length, lauf = l.filter(t => L.laeuft(t) && t.status !== 'fertig'), n = l.find(t => minuten(t.von) > jetztMin() && L.belegt(t) && t.status !== 'fertig');
    if (f === l.length) return l.length === 1 ? 'Der Termin für heute ist geschafft.' : `Alle ${l.length} Termine sind geschafft.`;
    const eins = `${f} von ${wort(l.length, 'Termin', 'Terminen')} ${f === 1 ? 'ist' : 'sind'} fertig.`;
    return `${f ? eins : `Heute ${l.length === 1 ? 'steht ein Termin' : `stehen ${l.length} Termine`} an.`} ${n ? `Als Nächstes kommt ${vorname(n)} um ${n.von}.` : lauf.length ? `${liste(lauf.map(vorname))} ${lauf.length === 1 ? 'ist' : 'sind'} gerade da.` : ''}`;
  }
  function naegel(l) {
    const neu = gesehen === null, alt = gesehen || new Set(), dran = l.find(t => !['fertig', 'noshow'].includes(t.status) && !L.vorbei(t))?.id; gesehen = new Set(l.filter(t => t.status === 'fertig').map(t => t.id));
    return `<div class="naegel${neu ? ' erst' : ''}" style="--n:${l.length}">${l.map((t, i) => { const a = anteil(t), k = kundin(t), len = 8 + Math.min(62, t.dauer / 180 * 54);
      return `<button type="button" data-akt="termin" data-id="${t.id}" class="${L.laeuft(t) && a < 1 ? 'laeuft' : ''} ${t.id === dran ? 'dran' : ''} ${t.status === 'noshow' ? 'weg' : ''} ${!neu && a === 1 && !alt.has(t.id) ? 'frisch' : ''}" style="--i:${i}" aria-label="${t.von} Uhr, ${esc(L.voll(k))}, ${esc(L.terminText(BD.S, t))}, ${L.laeuft(t) && a < 1 ? 'läuft gerade' : L.STATUS[t.status]}">${BD.zeichne.einzelnagel({ form: 'mandel', len, lack: FARBE(L.bereichVon(BD.S, t)), anteil: a, leer: 'color-mix(in srgb, var(--auf-lack) 9%, transparent)', rand: t.status === 'ausstehend' ? 'var(--butter)' : 'color-mix(in srgb, var(--auf-lack) 58%, transparent)' })}<span>${kurz(t.von)}</span><i>${esc(vorname(t))}</i></button>`; }).join('')}</div>`;
  }

  /* Zeichnung des Profils zum Termin: was die Mitarbeiterin gleich braucht */
  const ART = { lashes: 'auge', nails: 'hand', haare: 'haare', brows: 'braue', kosmetik: 'gesicht' };
  BD.profilBild = (k, b, x = {}) => { const p = k?.profile?.[b]; return p ? BD.zeichne[ART[b]]({ ...p, haut: k.haut, auge: k.auge }, x) : ''; };
  BD.profilKurz = (b, p) => { if (!p) return ''; const teile = {
    lashes: () => [BD.STILE[p.stil]?.name, `${Math.min(...p.zonen)} bis ${Math.max(...p.zonen)} mm`, `Curl ${p.curl}`, p.staerke, p.volumen],
    nails: () => [BD.FORMEN[p.form], `Länge ${p.laenge}`, [...new Set(p.finger.map(f => BD.LACKE.find(l => l[1] === f.f)?.[0]))].filter(Boolean).slice(0, 2).join(' und ')],
    haare: () => [p.laenge, BD.TECHNIKEN[p.technik], (p.rezept || []).map(r => `${BD.zahl(r.g)} g ${r.nuance}`).join(' + '), p.ox ? `${BD.zahl(p.ox, 1)} %` : ''],
    brows: () => [BD.BROWFORMEN[p.form]?.[0], p.farbe, BD.BROWTECHNIK[p.technik]],
    kosmetik: () => [p.hauttyp, ...Object.entries(p.zonen || {}).filter(([, v]) => v !== 'normal').slice(0, 2).map(([z, v]) => `${BD.HAUTZONEN[z]} ${BD.HAUTZUSTAND[v][0].toLowerCase()}`)] }[b]();
    return teile.filter(Boolean).join(', '); };

  function karte(t, wer) {
    const k = kundin(t), b = L.bereichVon(BD.S, t), jetzt = L.laeuft(t), da = L.imPaket(BD.S, 'mapping') && k?.profile?.[b], in_ = minuten(t.von) - jetztMin();
    const wann = jetzt ? `Jetzt, bis ${uhr(L.bis(t))}` : t.datum !== heute() ? `${fRel(t.datum)}, ${t.von}` : in_ > 0 && in_ <= 90 ? `In ${fDauer(in_)}, um ${t.von}` : `Um ${t.von}`;
    return `<article class="stuhl${jetzt ? ' jetzt' : ''}" data-b="${b}"><a class="stuhl-bild" href="#kundin-${t.kid}" tabindex="-1" aria-hidden="true">${da ? BD.profilBild(k, b) : `<span class="stuhl-leer">${ic(BEREICHE[b].ic)}</span>`}</a>
      <div class="stuhl-text"><p class="wann">${jetzt ? '<i class="puls"></i>' : ''}${wann}${wer ? `<span>${esc(wer)}</span>` : ''}</p><h2><a href="#kundin-${t.kid}">${esc(L.voll(k))}</a></h2><p>${esc(L.terminText(BD.S, t))}</p>${da ? `<p class="leise">${esc(BD.profilKurz(b, k.profile[b]))}</p>` : ''}
      ${k?.allergien?.length ? `<p class="allergie">${ic('warning', 1)}<span>${esc(k.allergien.join(', '))}</span></p>` : ''}
      <div class="knoepfe">${knopf(jetzt ? 'Abschließen' : 'Termin öffnen', { akt: jetzt ? 'kasse' : 'termin', d: { id: t.id }, art: jetzt ? 'haupt' : 'neben' })}<a class="knopf still" href="#kundin-${t.kid}">Kundenkarte</a></div></div></article>`;
  }
  const reihe = t => zeile({ vorn: `<span class="z-zeit">${t.von}<i class="farbe" data-b="${L.bereichVon(BD.S, t)}"></i></span>`, titel: L.voll(kundin(t)), sub: esc(L.terminText(BD.S, t)), rechts: BD.S.team.length > 1 ? `<small>${esc(L.finde(BD.S, 'team', t.mid)?.name.split(' ')[0] || '')}</small>` : null, akt: 'termin', d: { id: t.id }, klasse: t.status === 'ausstehend' ? 'offen' : '' });

  /* Erste Schritte in einem neuen, eigenen Studio */
  const schritte = S => S.beispiel || S.ansicht ? [] : [
    ['preise', 'Preisliste anpassen', 'Preise und Dauer prüfen', 'tag', 'preise', S.erledigt['start-preise']],
    ['zeiten', 'Arbeitszeiten eintragen', 'Daraus rechnet die App freie Termine', 'clock', 'team', S.erledigt['start-zeiten']],
    ['profil', 'Adresse und Telefon ergänzen', 'Steht auf deiner Buchungsseite', 'storefront', 'studio', S.studio.strasse || S.studio.tel],
    ['kundin', 'Erste Kundin anlegen', 'Oder trag direkt einen Termin ein', 'user-plus', 'kundinnen', S.kundinnen.length]
  ];
  BD.aktionen.start = d => { if (d.art === 'preise' || d.art === 'zeiten') { BD.S.erledigt['start-' + d.art] = heute(); BD.sichern(); } BD.gehe(d.hash); };
  seite('heute', {
    titel: () => fLang(heute()), haupt: true,
    kopf: () => { const l = amTag(heute()); return `<p>${esc(satz(l))}</p>${l.length ? naegel(l) : ''}`; },
    inhalt: () => {
      const S = BD.S, l = amTag(heute()), offen = l.filter(t => t.status !== 'fertig' && t.status !== 'noshow' && !L.vorbei(t)), team = S.team.filter(p => p.aktiv && (!S.ansicht || L.darf(S, 'alleTermine') || p.id === S.ansicht));
      const stuehle = team.map(p => [offen.find(t => t.mid === p.id), p]).filter(([t]) => t).sort((a, b) => L.nachZeit(a[0], b[0])), dabei = new Set(stuehle.map(([t]) => t.id)), danach = offen.filter(t => !dabei.has(t.id));
      const naechster = S.termine.filter(t => t.datum > heute() && L.belegt(t) && meine(t)).sort(L.nachZeit)[0]?.datum, folge = naechster ? amTag(naechster).filter(L.belegt) : [];
      const a = L.aufgaben(S), erste = schritte(S), start = erste.some(x => !x[5]), geldDa = L.darf(S, 'finanzen') && L.imPaket(S, 'finanzen'), ein = summe(L.einnahmen(S).filter(x => x.datum === heute()), x => x.betrag), kommt = summe(offen.filter(L.belegt), L.rest) + summe(l.filter(t => t.status !== 'fertig' && L.vorbei(t) && L.belegt(t)), L.rest);
      return `${stuehle.length ? `<div class="stuehle" style="--n:${stuehle.length}">${stuehle.map(([t, p]) => karte(t, team.length > 1 ? p.name.split(' ')[0] : '')).join('')}</div>` : l.length ? '' : BD.leer('calendar-plus', 'Noch frei heute', S.warteliste.length ? 'Trag einen Termin ein oder schau in die Warteliste.' : S.termine.length ? 'Zeit für einen spontanen Termin.' : 'Trag deinen ersten Termin ein.', knopf('Termin eintragen', { akt: 'termin-neu', art: 'haupt', i: 'plus' }))}
        <div class="heute-raster"><div>${danach.length ? abschnitt('Danach', `<div class="liste">${danach.slice(0, 5).map(reihe).join('')}</div>`, { rechts: '<a class="text-knopf" href="#kalender">Ganzer Tag</a>' }) : ''}
          ${folge.length && offen.length < 3 ? abschnitt(`${fRel(naechster)}, ${wort(folge.length, 'Termin', 'Termine')}`, `<div class="liste">${folge.slice(0, 5).map(reihe).join('')}</div>`, { rechts: `<a class="text-knopf" href="#kalender-tag-${naechster.replace(/-/g, '')}">Ganzer Tag</a>` }) : ''}</div>
        <div class="hr-rechts">${start ? abschnitt('Erste Schritte', `<div class="liste">${erste.map(([s, t, u, i, h, da]) => zeile({ i: da ? 'check' : i, titel: t, sub: da ? 'Erledigt' : u, rechts: da ? '' : ic('caret-right'), akt: 'start', d: { art: s, hash: h }, klasse: da ? 'fertig-z' : '' })).join('')}</div>`) : ''}
          ${start && !a.length ? '' : abschnitt('Zu erledigen', a.length ? `<div class="liste">${a.map(x => zeile({ i: x.ic, titel: x.text, sub: esc(x.sub), ...(x.ziel.hash ? { hash: x.ziel.hash } : { akt: x.ziel.akt, d: { id: x.ziel.id } }) })).join('')}</div>` : `<div class="liste">${BD.leer('seal-check', 'Alles erledigt', 'Neue Aufgaben erscheinen hier von selbst.')}</div>`)}</div>
        <div>${geldDa && (!start || ein || kommt) ? abschnitt('Kasse heute', `<a class="kasse-heute" href="#finanzen"><b>${geld(ein)}</b><span>${kommt ? `eingenommen, ${geld(kommt)} kommen noch dazu` : 'eingenommen'}</span><i style="--w:${Math.round(ein / Math.max(1, ein + kommt) * 100)}%"></i></a>`) : ''}
          ${S.beispiel ? `<p class="beispiel">Das ist ein Beispielstudio, alle Namen und Zahlen sind erfunden. <a href="#einstellungen">Eigenes Studio anlegen</a></p>` : ''}</div></div>`;
    },
    nach: () => { const n = BD.$('.naegel'), a = n && BD.$('.dran', n); if (a && n.scrollWidth > n.clientWidth) n.scrollLeft = a.offsetLeft - n.offsetLeft - n.clientWidth / 2 + a.offsetWidth / 2; }
  });
  /* Jede Minute nachsehen, ob sich etwas verschiebt */
  setInterval(() => { if (BD.S && BD.weg()[0] === 'heute' && !BD.$('#blatt').open && !document.hidden) BD.zeige(); }, 60000);
}
