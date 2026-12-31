'use strict';
/* BeautyDesk – Rechenlogik. Reine Funktionen auf dem Datenstand S, ohne Oberfläche.
   Termin: { id, kid, did, extras, mid, datum, von, dauer, preis, status, anzahlung, zahlung, notiz, online } */
{
  const { heute, jetztMin, minuten, uhr, plusTage, plusMonate, tageZwischen, wochentag, tageImMonat, tageBisGeburtstag, feiertag, summe, klein, geld, wort, menge, liste, fRel, fKurz, fLang, fMonat, BEREICHE } = BD;

  const STATUS = { ausstehend: 'Ausstehend', bestaetigt: 'Bestätigt', fertig: 'Abgeschlossen', abgesagt: 'Abgesagt', noshow: 'Nicht erschienen' };
  const FUNKTIONEN = {
    termine: 'Terminverwaltung', kundinnen: 'Kundenkartei', preise: 'Eigene Preisliste',
    galerie: 'Bildergalerie', mapping: 'Behandlungsprofile und Lash-Mapping', finanzen: 'Einnahmenübersicht', erinnerung: 'Automatische Terminerinnerungen',
    lager: 'Materiallager', formulare: 'Digitale Kundenformulare', warteliste: 'Warteliste',
    buchung: 'Online-Buchung mit eigener Seite', wiederbuchung: 'Kunden-Erinnerungen und Geburtstagsgrüße', statistik: 'Erweiterte Statistiken',
    branding: 'Eigenes Logo und Studiofarben', team: 'Mehrere Mitarbeiterinnen', gutscheine: 'Digitale Gutscheine', bewertungen: 'Kundenbewertungen',
    assistent: 'Beauty-Assistent', support: 'Priorisierter Support'
  };
  const RECHTE = { alleTermine: 'Termine aller Mitarbeiterinnen sehen', kundinnen: 'Kundenkartei bearbeiten', finanzen: 'Finanzen sehen', preise: 'Preisliste ändern', lager: 'Materiallager verwalten' };

  const finde = (S, art, id) => S[art].find(x => x.id === id);
  const voll = k => k ? `${k.vor} ${k.nach}`.trim() : 'Gelöschte Kundin';
  const belegt = t => t.status !== 'abgesagt' && t.status !== 'noshow';
  const zeitwert = t => t.datum + 'T' + t.von;
  const nachZeit = (a, b) => zeitwert(a) < zeitwert(b) ? -1 : 1;
  const bis = t => minuten(t.von) + t.dauer;
  const vorbei = t => t.datum < heute() || (t.datum === heute() && bis(t) <= jetztMin());
  const laeuft = t => t.datum === heute() && minuten(t.von) <= jetztMin() && bis(t) > jetztMin();
  const bereichVon = (S, t) => finde(S, 'dienste', t.did)?.bereich || 'lashes';
  const terminText = (S, t) => [finde(S, 'dienste', t.did)?.name || 'Behandlung', ...(t.extras || []).map(e => finde(S, 'extras', e)?.name).filter(Boolean)].join(' + ');

  /* ---------- Kalender ---------- */
  const termineAm = (S, datum, mid) => S.termine.filter(t => t.datum === datum && (!mid || t.mid === mid)).sort(nachZeit);
  const abwesenheit = (S, mid, datum) => S.urlaube.find(u => (!u.mid || u.mid === mid) && u.von <= datum && u.bis >= datum);
  function arbeitszeit(S, mid, datum) {
    const p = finde(S, 'team', mid), z = p?.zeiten[wochentag(datum)];
    return !z || abwesenheit(S, mid, datum) || (S.studio.feiertageZu && feiertag(datum)) ? null : [minuten(z[0]), minuten(z[1])];
  }
  function freieZeiten(S, { datum, mid, dauer, schritt = 15, ohne }) {
    const z = arbeitszeit(S, mid, datum); if (!z || datum < heute()) return [];
    const voll = termineAm(S, datum, mid).filter(t => belegt(t) && t.id !== ohne).map(t => [minuten(t.von), bis(t)]);
    const frueh = datum === heute() ? jetztMin() + 15 : 0, starts = voll.map(([, b]) => b);       // direkt im Anschluss an einen Termin: keine Lücken
    for (let v = z[0]; v < z[1]; v += schritt) starts.push(v);
    return [...new Set(starts)].filter(v => v >= z[0] && v >= frueh && v + dauer <= z[1] && !voll.some(([a, b]) => v < b && v + dauer > a)).sort((a, b) => a - b).map(uhr);
  }
  function naechsteFreie(S, { mids, dauer, ab = heute(), tage = 28, max = 3, ohne, tageszeit }) {
    const out = [];
    for (let i = 0; i <= tage && out.length < max; i++) {
      const datum = plusTage(ab, i); let bester = null;
      for (const mid of mids) {
        const z = freieZeiten(S, { datum, mid, dauer, schritt: 30, ohne }).filter(v => !tageszeit || (tageszeit === 'vormittag' ? v < '12:00' : tageszeit === 'nachmittag' ? v >= '12:00' && v < '16:00' : v >= '16:00'))[0];
        if (z && (!bester || z < bester.von)) bester = { datum, von: z, mid };
      }
      if (bester) out.push(bester);
    }
    return out;
  }
  function konflikt(S, { id, mid, datum, von, dauer }) {
    const p = finde(S, 'team', mid); if (!p || !datum || !von) return null;
    const v = minuten(von), b = v + dauer, name = p.name.split(' ')[0], u = abwesenheit(S, mid, datum);
    if (u) return `${name} ist an diesem Tag nicht da (${u.grund}).`;
    const andere = termineAm(S, datum, mid).find(t => t.id !== id && belegt(t) && v < bis(t) && b > minuten(t.von));
    if (andere) return `${name} hat von ${andere.von} bis ${uhr(bis(andere))} schon einen Termin mit ${voll(finde(S, 'kundinnen', andere.kid))}.`;
    const z = arbeitszeit(S, mid, datum);
    if (S.studio.feiertageZu && feiertag(datum)) return `An diesem Tag ist ${feiertag(datum)}, das Studio ist geschlossen.`;
    if (!z) return `${name} arbeitet an diesem Wochentag nicht.`;
    if (v < z[0] || b > z[1]) return `Das liegt außerhalb der Arbeitszeit von ${name} (${uhr(z[0])} bis ${uhr(z[1])}).`;
    return null;
  }
  const preisVon = (S, did, extras = []) => (finde(S, 'dienste', did)?.preis || 0) + summe(extras, e => finde(S, 'extras', e)?.preis);
  const dauerVon = (S, did, extras = []) => (finde(S, 'dienste', did)?.dauer || 60) + summe(extras, e => finde(S, 'extras', e)?.dauer);
  const anzahlungFuer = (S, did, preis) => S.studio.anzahlung.aktiv && finde(S, 'dienste', did)?.anzahlung ? Math.round(preis * S.studio.anzahlung.prozent / 100 / 5) * 5 : 0;

  /* ---------- Zahlungen ---------- */
  const angezahlt = t => t.anzahlung?.am ? t.anzahlung.betrag : 0;
  const rest = t => Math.max(0, t.preis - angezahlt(t));
  const offenerBetrag = t => t.status === 'fertig' && !t.zahlung ? rest(t) : 0;
  function zahlstatus(t) {
    if (!belegt(t)) return t.anzahlung?.am ? [`${geld(t.anzahlung.betrag)} einbehalten`, 'warten'] : ['Keine Zahlung', ''];
    if (t.zahlung) return ['Bezahlt', 'gut'];
    if (t.status === 'fertig') return [`${geld(rest(t))} offen`, 'achtung'];
    if (t.anzahlung?.betrag) return t.anzahlung.am ? [`${geld(t.anzahlung.betrag)} angezahlt`, 'gut'] : [`Anzahlung ${geld(t.anzahlung.betrag)} offen`, 'warten'];
    return ['Zahlung vor Ort', ''];
  }
  const offeneRechnungen = S => S.termine.filter(t => offenerBetrag(t) > 0).sort(nachZeit);

  /* Alle Geldeingänge als flache Liste. Eingelöste Gutscheine zählen nicht noch einmal, sie zählen beim Verkauf. */
  function einnahmen(S) {
    const out = [];
    for (const t of S.termine) {
      const basis = { mid: t.mid, did: t.did, tid: t.id, bereich: bereichVon(S, t) };
      if (t.anzahlung?.am) out.push({ ...basis, datum: t.anzahlung.am, betrag: t.anzahlung.betrag, art: 'Anzahlung' });
      if (t.zahlung) out.push({ ...basis, datum: t.zahlung.am, betrag: t.zahlung.betrag, trinkgeld: t.zahlung.trinkgeld || 0, art: t.zahlung.art });
    }
    for (const g of S.gutscheine) out.push({ datum: g.gekauft, betrag: g.wert, art: 'Gutschein verkauft', bereich: 'gutschein' });
    return out;
  }
  function monatswerte(S, monat, bisTag = 31) {
    const im = x => x.datum.slice(0, 7) === monat && +x.datum.slice(8, 10) <= bisTag;
    const e = einnahmen(S).filter(im), a = S.ausgaben.filter(im), f = S.termine.filter(t => im(t) && t.status === 'fertig');
    const n = tageImMonat(monat), proTag = Array(n).fill(0);
    e.forEach(x => { proTag[+x.datum.slice(8, 10) - 1] += x.betrag; });
    const ein = summe(e, x => x.betrag), aus = summe(a, x => x.betrag);
    return { monat, ein, aus, gewinn: ein - aus, proTag, trinkgeld: summe(e, x => x.trinkgeld), termine: f.length, schnitt: f.length ? summe(f, t => t.preis) / f.length : 0, ausgaben: a };
  }
  /* Vergleich mit dem Vormonat; im laufenden Monat nur bis zum gleichen Tag, damit er fair ist */
  function monatsvergleich(S, monat) {
    const laufend = monat === heute().slice(0, 7), tag = laufend ? +heute().slice(8, 10) : 31, vor = plusMonate(monat, -1);
    const teil = laufend && tag < tageImMonat(monat);
    return { jetzt: monatswerte(S, monat), vor: monatswerte(S, vor, teil ? tag : 31), teil, tag, vorMonat: vor };
  }
  function beliebteBehandlungen(S, monat) {
    const m = new Map();
    S.termine.filter(t => t.status === 'fertig' && t.datum.startsWith(monat)).forEach(t => { const x = m.get(t.did) || { did: t.did, zahl: 0, umsatz: 0 }; x.zahl++; x.umsatz += t.preis; m.set(t.did, x); });
    return [...m.values()].map(x => ({ ...x, name: finde(S, 'dienste', x.did)?.name || 'Gelöschte Behandlung', bereich: finde(S, 'dienste', x.did)?.bereich || 'lashes' })).sort((a, b) => b.zahl - a.zahl || b.umsatz - a.umsatz);
  }
  const umsatzProPerson = (S, monat) => S.team.map(p => { const t = S.termine.filter(x => x.mid === p.id && x.status === 'fertig' && x.datum.startsWith(monat)); return { p, zahl: t.length, umsatz: summe(t, x => x.preis), trinkgeld: summe(t, x => x.zahlung?.trinkgeld) }; }).sort((a, b) => b.umsatz - a.umsatz);
  function auslastung(S, von, bisDatum, mid) {
    let moeglich = 0, gebucht = 0;
    for (let d = von; d <= bisDatum; d = plusTage(d, 1)) for (const p of S.team) {
      if (mid && p.id !== mid) continue;
      const z = arbeitszeit(S, p.id, d); if (!z) continue;
      moeglich += z[1] - z[0]; gebucht += summe(termineAm(S, d, p.id).filter(belegt), t => t.dauer);
    }
    return moeglich ? Math.min(1, gebucht / moeglich) : 0;
  }
  function statistik(S, monat) {
    const alle = S.termine.filter(t => t.datum.startsWith(monat) && !(t.datum > heute())), fertig = alle.filter(t => t.status === 'fertig'), nos = alle.filter(t => t.status === 'noshow').length;
    const ende = monat === heute().slice(0, 7) ? heute() : `${monat}-${tageImMonat(monat)}`;
    const kids = new Set(fertig.map(t => t.kid)), stamm = [...kids].filter(k => istStamm(S, k, ende)).length;
    const wt = Array(7).fill(0); fertig.forEach(t => { wt[wochentag(t.datum)] += t.preis; });
    return { auslastung: auslastung(S, monat + '-01', ende), kundinnen: kids.size, stamm: kids.size ? stamm / kids.size : 0, noshow: alle.length ? nos / alle.length : 0, wochentage: [1, 2, 3, 4, 5, 6, 0].map(i => wt[i]) };
  }

  /* ---------- Kundinnen ---------- */
  const besuche = (S, kid) => S.termine.filter(t => t.kid === kid && t.status === 'fertig').sort(nachZeit);
  const letzterBesuch = (S, kid) => besuche(S, kid).at(-1);
  const istStamm = (S, kid, bisDatum = '9999') => besuche(S, kid).filter(t => t.datum <= bisDatum).length >= 5;   // Stammkundin ab dem fünften Besuch
  const naechsterTermin = (S, kid) => S.termine.filter(t => t.kid === kid && ['bestaetigt', 'ausstehend'].includes(t.status) && !vorbei(t)).sort(nachZeit)[0];
  /* Üblicher Abstand in Tagen: mittlerer Wert der letzten Abstände im häufigsten Bereich */
  function rhythmus(S, kid) {
    const alle = besuche(S, kid), zahl = {}; alle.forEach(t => { const b = bereichVon(S, t); zahl[b] = (zahl[b] || 0) + 1; });
    const b = Object.keys(zahl).sort((x, y) => zahl[y] - zahl[x])[0]; if (!b || zahl[b] < 3) return null;
    const tage = [...new Set(alle.filter(t => bereichVon(S, t) === b).map(t => t.datum))].slice(-7), ab = tage.slice(1).map((d, i) => tageZwischen(tage[i], d)).sort((x, y) => x - y);
    return ab.length < 2 ? null : { tage: ab[Math.floor(ab.length / 2)], bereich: b, zuletzt: tage.at(-1) };
  }
  const wochen = tage => Math.max(1, Math.round(tage / 7));
  function wiederbuchungen(S) {
    return S.kundinnen.map(k => { const r = rhythmus(S, k.id); if (!r || naechsterTermin(S, k.id)) return null; const ueber = tageZwischen(r.zuletzt, heute()) - r.tage; return ueber >= -5 && ueber < 90 ? { k, r, ueber } : null; }).filter(Boolean).sort((a, b) => b.ueber - a.ueber);
  }
  const langeNichtDa = (S, w) => S.kundinnen.map(k => ({ k, t: letzterBesuch(S, k.id) })).filter(x => x.t && tageZwischen(x.t.datum, heute()) >= w * 7 && !naechsterTermin(S, x.k.id)).sort((a, b) => a.t.datum < b.t.datum ? -1 : 1);
  const geburtstage = (S, tage) => S.kundinnen.filter(k => k.geb).map(k => ({ k, in: tageBisGeburtstag(k.geb) })).filter(x => x.in <= tage).sort((a, b) => a.in - b.in);
  const kundenwerte = (S, kid) => { const b = besuche(S, kid), alle = S.termine.filter(t => t.kid === kid); return { besuche: b.length, umsatz: summe(b, t => t.preis), noshow: alle.filter(t => t.status === 'noshow').length, abgesagt: alle.filter(t => t.status === 'abgesagt').length, offen: summe(b, offenerBetrag), letzter: b.at(-1), naechster: naechsterTermin(S, kid), rhythmus: rhythmus(S, kid) }; };

  /* ---------- Lager, Gutscheine, Formulare, Warteliste ---------- */
  const nachbestellen = S => S.lager.filter(l => l.bestand <= l.min).sort((a, b) => a.bestand / (a.min || 1) - b.bestand / (b.min || 1));
  const bestellmenge = l => Math.max(1, l.min * 2 - l.bestand);
  function gutscheinPruefen(S, code) {
    const g = S.gutscheine.find(x => klein(x.code).replace(/[^a-z0-9]/g, '') === klein(code).replace(/[^a-z0-9]/g, ''));
    if (!g) return { fehler: 'Diesen Code gibt es nicht. Prüfe die Schreibweise.' };
    if (g.rest <= 0) return { fehler: 'Dieser Gutschein ist schon vollständig eingelöst.' };
    if (g.bis < heute()) return { fehler: `Dieser Gutschein ist seit dem ${BD.fDatum(g.bis)} abgelaufen.` };
    return { g };
  }
  /* Unterschriebenes bleibt, wie es war: Bevor sich eine Vorlage ändert oder verschwindet, schreibt jedes ausgefüllte Formular seine Fragen mit (festhalten). formularStand gibt es so zurück, wie es unterschrieben wurde. */
  const festhalten = (S, vid) => { const v = finde(S.formulare, 'vorlagen', vid); if (v) S.formulare.ausgefuellt.forEach(a => { if (a.vid === vid && !a.fragen) Object.assign(a, { titel: v.name, text: v.text, fragen: v.fragen.map(f => ({ ...f })) }); }); };
  const formularStand = (S, a) => a.fragen ? { name: a.titel, text: a.text, fragen: a.fragen } : finde(S.formulare, 'vorlagen', a.vid) || { name: 'Formular', text: '', fragen: [] };
  /* Die jüngste Antwort einer Kundin auf eine Frage mit festem Zweck: ihr Wunsch oder die Erlaubnis für Bilder. Ein späteres Nein hebt ein früheres Ja auf. */
  const angabe = (S, kid, zweck) => S.formulare.ausgefuellt.filter(a => a.kid === kid).map(a => ({ wert: a.antworten[formularStand(S, a).fragen.findIndex(f => f.zweck === zweck)] || '', datum: a.datum })).filter(a => a.wert).reverse().sort((a, b) => b.datum.localeCompare(a.datum))[0] || null;
  const fehlendeFormulare = (S, kid, bereich) => S.formulare.vorlagen.filter(v => v.pflicht && (!v.bereich || v.bereich === bereich) && !S.formulare.ausgefuellt.some(a => a.vid === v.id && a.kid === kid));
  function wartelistePlatz(S, w) {
    const d = finde(S, 'dienste', w.did); if (!d) return null;
    const mids = S.team.filter(p => p.aktiv && p.bereiche.includes(d.bereich) && (!w.mid || w.mid === p.id)).map(p => p.id);
    return naechsteFreie(S, { mids, dauer: d.dauer, tage: 14, max: 1, tageszeit: w.zeit })[0] || null;
  }
  const passendeWartende = (S, t) => { const b = bereichVon(S, t); return S.warteliste.filter(w => finde(S, 'dienste', w.did)?.bereich === b && (finde(S, 'dienste', w.did)?.dauer || 0) <= t.dauer); };

  /* ---------- Abo und Rechte ---------- */
  const paket = S => S.admin.pakete.find(p => p.id === S.abo.paket) || S.admin.pakete[0];
  const imPaket = (S, f) => paket(S).funktionen.includes(f);
  const paketFuer = (S, f) => [...S.admin.pakete].filter(p => p.aktiv !== false).sort((a, b) => a.preis - b.preis).find(p => p.funktionen.includes(f));
  const darf = (S, recht) => { const p = S.ansicht && finde(S, 'team', S.ansicht); return !p || p.rechte.includes(recht); };
  const platzFuerKundin = S => !paket(S).max || S.kundinnen.length < paket(S).max;

  /* ---------- Nachrichten: was jetzt verschickt werden sollte ---------- */
  const fuelle = (text, w) => text.replace(/\{(\w+)\}/g, (a, k) => w[k] ?? a);
  function nachrichten(S) {
    const out = [], neu = (key, art, k, text, faellig, tid) => { if (!S.erledigt[key]) out.push({ key, art, k, text, faellig, tid }); }, vl = S.studio.texte, st = S.studio.name;
    if (imPaket(S, 'erinnerung')) for (const t of S.termine) if (t.status === 'bestaetigt' && (t.datum > heute() || (t.datum === heute() && minuten(t.von) > jetztMin())) && t.datum <= plusTage(heute(), S.studio.erinnerungTage)) {
      const k = finde(S, 'kundinnen', t.kid); if (!k) continue;
      neu('t-' + t.id, 'termin', k, fuelle(vl.termin, { vorname: k.vor, datum: fLang(t.datum), uhrzeit: t.von, behandlung: finde(S, 'dienste', t.did)?.name || 'Termin', studio: st }), t.datum, t.id);
    }
    if (imPaket(S, 'wiederbuchung')) {
      wiederbuchungen(S).forEach(({ k, r }) => neu(`w-${k.id}-${r.zuletzt}`, 'wieder', k, fuelle(vl.wieder, { vorname: k.vor, wochen: wort(wochen(tageZwischen(r.zuletzt, heute())), 'Woche', 'Wochen'), studio: st }), heute()));
      geburtstage(S, 3).forEach(({ k, in: n }) => neu(`g-${k.id}-${plusTage(heute(), n).slice(0, 4)}`, 'geburtstag', k, fuelle(vl.geburtstag, { vorname: k.vor, studio: st }), plusTage(heute(), n)));
    }
    if (imPaket(S, 'bewertungen')) S.termine.filter(t => t.status === 'fertig' && tageZwischen(t.datum, heute()) <= 2 && !S.bewertungen.some(b => b.tid === t.id)).forEach(t => { const k = finde(S, 'kundinnen', t.kid); if (k) neu('b-' + t.id, 'bewertung', k, fuelle(vl.bewertung, { vorname: k.vor, studio: st }), t.datum, t.id); });
    const rang = { termin: 0, geburtstag: 1, wieder: 2, bewertung: 3 };
    return out.sort((a, b) => rang[a.art] - rang[b.art] || (a.faellig < b.faellig ? -1 : 1));
  }

  /* ---------- Aufgaben für die Startseite ---------- */
  function aufgaben(S) {
    const out = [], neu = (ic, text, sub, ziel, art) => out.push({ ic, text, sub, ziel, art });
    const eigene = t => !S.ansicht || darf(S, 'alleTermine') || t.mid === S.ansicht;
    const name = t => voll(finde(S, 'kundinnen', t.kid));
    S.termine.filter(t => t.status === 'ausstehend' && !vorbei(t) && eigene(t)).sort(nachZeit).slice(0, 4).forEach(t => neu('calendar-plus', `Anfrage von ${name(t)} bestätigen`, `${fRel(t.datum)}, ${t.von}, ${terminText(S, t)}`, { akt: 'termin', id: t.id }, 'anfrage'));
    const alt = S.termine.filter(t => t.status === 'bestaetigt' && vorbei(t) && eigene(t)).sort(nachZeit);
    if (alt.length === 1) neu('check-circle', `Termin mit ${name(alt[0])} abschließen`, `${fRel(alt[0].datum)}, ${alt[0].von}, ${terminText(S, alt[0])}`, { akt: 'termin', id: alt[0].id }, 'abschluss');
    if (alt.length > 1) neu('check-circle', `${alt.length} vergangene Termine abschließen`, liste([...new Set(alt.slice(0, 3).map(name))]) + (alt.length > 3 ? ' und weitere' : ''), { akt: 'termin', id: alt[0].id }, 'abschluss');
    if (imPaket(S, 'formulare')) S.termine.filter(t => belegt(t) && t.status !== 'fertig' && !vorbei(t) && t.datum <= plusTage(heute(), 1) && eigene(t)).sort(nachZeit).forEach(t => { const f = fehlendeFormulare(S, t.kid, bereichVon(S, t)); if (f.length && out.filter(x => x.art === 'formular').length < 2) neu('clipboard-text', `${f[0].name} von ${name(t)} fehlt`, `Termin ${BD.fSatz(t.datum)} um ${t.von}`, { hash: `ausfuellen-${f[0].id}-${t.kid}` }, 'formular'); });
    if (imPaket(S, 'lager') && darf(S, 'lager')) { const n = nachbestellen(S); if (n.length) neu('package', n.length === 1 ? `${n[0].name} geht aus` : `${n.length} Produkte nachbestellen`, liste(n.slice(0, 2).map(l => l.name)) + (n.length > 2 ? ` und ${wort(n.length - 2, 'weiteres', 'weitere')}` : ''), { hash: 'lager' }, 'lager'); }
    if (imPaket(S, 'wiederbuchung')) {
      geburtstage(S, 3).slice(0, 2).forEach(({ k, in: n }) => { if (!S.erledigt[`g-${k.id}-${plusTage(heute(), n).slice(0, 4)}`]) neu('cake', `${voll(k)} hat ${n === 0 ? 'heute' : n === 1 ? 'morgen' : `in ${n} Tagen`} Geburtstag`, 'Glückwunsch vorbereiten', { hash: 'nachrichten' }, 'geburtstag'); });
      const w = wiederbuchungen(S).filter(x => !S.erledigt[`w-${x.k.id}-${x.r.zuletzt}`]); if (w.length) neu('arrow-counter-clockwise', `${wort(w.length, 'Kundin ist', 'Kundinnen sind')} wieder fällig`, liste(w.slice(0, 2).map(x => x.k.vor)) + (w.length > 2 ? ` und ${w.length - 2} mehr` : ''), { hash: 'nachrichten' }, 'wieder');
    }
    if (darf(S, 'finanzen')) { const o = offeneRechnungen(S); if (o.length) neu('receipt', `${geld(summe(o, offenerBetrag))} sind noch offen`, wort(o.length, 'Rechnung', 'Rechnungen'), { hash: imPaket(S, 'finanzen') ? 'finanzen' : 'kundin-' + o[0].kid }, 'offen'); }
    return out;
  }

  /* ---------- Beauty-Assistent: versteht typische Fragen und antwortet aus den eigenen Daten ---------- */
  const WT = ['sonntag', 'montag', 'dienstag', 'mittwoch', 'donnerstag', 'freitag', 'samstag'];
  function zeitraum(f) {
    const h = heute(), m = h.slice(0, 7);
    if (/vorgestern/.test(f)) return { von: plusTage(h, -2), bis: plusTage(h, -2), text: 'vorgestern' };
    if (/gestern/.test(f)) return { von: plusTage(h, -1), bis: plusTage(h, -1), text: 'gestern' };
    if (/ubermorgen/.test(f)) return { von: plusTage(h, 2), bis: plusTage(h, 2), text: 'übermorgen' };
    if (/\bmorgen\b/.test(f)) return { von: plusTage(h, 1), bis: plusTage(h, 1), text: 'morgen' };
    if (/letzte[nr]? monat|vormonat/.test(f)) { const v = plusMonate(m, -1); return { von: v + '-01', bis: `${v}-${tageImMonat(v)}`, text: 'im ' + fMonat(v), monat: v }; }
    if (/letzte[nr]? woche/.test(f)) { const mo = plusTage(BD.montag(h), -7); return { von: mo, bis: plusTage(mo, 6), text: 'letzte Woche' }; }
    if (/nachste[nr]? woche/.test(f)) { const mo = plusTage(BD.montag(h), 7); return { von: mo, bis: plusTage(mo, 6), text: 'nächste Woche' }; }
    if (/woche\b/.test(f) && !/\d+ wochen/.test(f)) { const mo = BD.montag(h); return { von: mo, bis: plusTage(mo, 6), text: 'diese Woche' }; }
    if (/jahr/.test(f)) return { von: h.slice(0, 4) + '-01-01', bis: h, text: 'dieses Jahr' };
    const w = WT.findIndex(t => f.includes(t)); if (w >= 0) { const d = plusTage(h, (w - wochentag(h) + 7) % 7 || 7); return { von: d, bis: d, text: 'am ' + fLang(d) }; }
    if (/heute/.test(f)) return { von: h, bis: h, text: 'heute' };
    if (/monat/.test(f)) return { von: m + '-01', bis: h, text: 'im ' + fMonat(m), monat: m };
    return null;
  }
  const FRAGEN = ['Wie viel habe ich diesen Monat verdient?', 'Welche Kundinnen waren seit 6 Wochen nicht da?', 'Wie viel Material muss ich nachbestellen?', 'Welche Termine habe ich morgen?', 'Wer hat bald Geburtstag?', 'Welche Behandlung ist am beliebtesten?', 'Wer hat noch nicht bezahlt?', 'Wann ist morgen noch etwas frei?'];
  function antwort(S, frage) {
    /* Wer nur die eigenen Termine sehen darf, bekommt auch hier nur Antworten daraus */
    if (!darf(S, 'alleTermine')) S = { ...S, termine: S.termine.filter(t => t.mid === S.ansicht), team: S.team.filter(p => p.id === S.ansicht) };
    const f = klein(frage), z = zeitraum(f), h = heute();
    const kz = t => ({ titel: voll(finde(S, 'kundinnen', t.kid)), sub: terminText(S, t), wert: t.von, ziel: { akt: 'termin', id: t.id } });
    const personen = S.kundinnen.filter(k => k.vor && new RegExp('\\b' + klein(k.vor).replace(/[^a-z0-9 -]/g, '') + '(s)?\\b').test(f));
    const treffer = personen.filter(k => k.nach && f.includes(klein(k.nach))); const k = treffer[0] || (personen.length ? personen.sort((a, b) => besuche(S, b.id).length - besuche(S, a.id).length)[0] : null);
    const finanzSperre = () => !darf(S, 'finanzen') ? { text: 'Für Zahlen zu Einnahmen fehlt dir die Berechtigung. Die Inhaberin kann sie im Bereich Team freischalten.' } : null;

    if (/\b(nicht (mehr )?da|lange nicht|nicht mehr gekommen|verloren)\b/.test(f)) {
      const w = +(f.match(/(\d+)\s*woche/) || [])[1] || (+(f.match(/(\d+)\s*monat/) || [])[1] || 0) * 4 || 6, l = langeNichtDa(S, w);
      return { text: l.length ? `${wort(l.length, 'Kundin war', 'Kundinnen waren')} seit mindestens ${w} Wochen nicht da und ${l.length === 1 ? 'hat' : 'haben'} keinen neuen Termin.` : `Alle Kundinnen waren in den letzten ${w} Wochen da oder haben schon einen neuen Termin.`, zeilen: l.slice(0, 8).map(x => ({ titel: voll(x.k), sub: `Zuletzt ${fKurz(x.t.datum)}, ${terminText(S, x.t)}`, wert: `${Math.floor(tageZwischen(x.t.datum, h) / 7)} Wo.`, ziel: { hash: 'kundin-' + x.k.id } })), mehr: l.length > 8 ? l.length - 8 : 0 };
    }
    if (/(nachbestell|material|lager|bestand|geht aus|einkauf)/.test(f)) {
      const l = nachbestellen(S);
      return { text: l.length ? `${wort(l.length, 'Produkt ist', 'Produkte sind')} knapp. Für den üblichen Vorrat kostet die Bestellung etwa ${geld(summe(l, x => bestellmenge(x) * x.preis))}.` : 'Es ist alles ausreichend da. Du musst nichts nachbestellen.', zeilen: l.map(x => ({ titel: x.name, sub: `Noch ${menge(x.bestand, x.einheit)}, Mindestbestand ${x.min}`, wert: `+${BD.zahl(bestellmenge(x), 1)}`, ziel: { hash: 'lager' } })) };
    }
    if (/(allerg|unvertrag|empfindlich)/.test(f) && !k) {
      const l = S.kundinnen.filter(x => x.allergien?.length);
      return { text: `Bei ${wort(l.length, 'Kundin', 'Kundinnen')} sind Unverträglichkeiten hinterlegt.`, zeilen: l.slice(0, 10).map(x => ({ titel: voll(x), sub: x.allergien.join(', '), ziel: { hash: 'kundin-' + x.id } })) };
    }
    if (/(geburtstag|geburtstage)/.test(f) && !k) {
      const l = geburtstage(S, 30);
      return { text: l.length ? `In den nächsten 30 Tagen ${l.length === 1 ? 'hat eine Kundin' : `haben ${l.length} Kundinnen`} Geburtstag.` : 'In den nächsten 30 Tagen hat keine Kundin Geburtstag.', zeilen: l.slice(0, 8).map(x => ({ titel: voll(x.k), sub: fLang(plusTage(h, x.in)), wert: x.in === 0 ? 'heute' : x.in === 1 ? 'morgen' : `in ${x.in} T.`, ziel: { hash: 'kundin-' + x.k.id } })) };
    }
    if (/(beliebt|meistgebucht|am haufigsten|top.?behandlung|lauft am besten)/.test(f)) {
      const m = z?.monat || (monatswerte(S, h.slice(0, 7)).termine >= 5 ? h.slice(0, 7) : plusMonate(h.slice(0, 7), -1)), b = beliebteBehandlungen(S, m);
      return b.length ? { text: `Im ${fMonat(m)} war „${b[0].name}“ am beliebtesten, mit ${wort(b[0].zahl, 'Termin', 'Terminen')}.`, zeilen: b.slice(0, 5).map(x => ({ titel: x.name, sub: darf(S, 'finanzen') ? geld(x.umsatz) + ' Umsatz' : BEREICHE[x.bereich].name, wert: x.zahl + '×', ziel: { hash: 'finanzen' } })) } : { text: `Im ${fMonat(m)} gibt es noch keine abgeschlossenen Termine.` };
    }
    if (/(nicht bezahlt|offene? (rechnung|betr|zahl|posten)|schulde|noch offen|unbezahlt|ausstehende zahl)/.test(f)) {
      const v = finanzSperre(); if (v) return v; const l = offeneRechnungen(S);
      return { text: l.length ? `Insgesamt sind ${geld(summe(l, offenerBetrag))} offen, verteilt auf ${wort(l.length, 'Termin', 'Termine')}.` : 'Alle abgeschlossenen Termine sind bezahlt.', zeilen: l.map(t => ({ titel: voll(finde(S, 'kundinnen', t.kid)), sub: `${fKurz(t.datum)}, ${terminText(S, t)}`, wert: geld(offenerBetrag(t)), ziel: { akt: 'termin', id: t.id } })) };
    }
    if (/(no.?show|nicht erschienen|verpasst)/.test(f)) {
      const l = S.termine.filter(t => t.status === 'noshow').sort(nachZeit).reverse();
      return { text: l.length ? `Bisher wurden ${wort(l.length, 'Termin', 'Termine')} verpasst. In der Preisliste kannst du für einzelne Behandlungen eine Anzahlung verlangen.` : 'Bisher ist jede Kundin zu ihrem Termin erschienen.', zeilen: l.slice(0, 6).map(t => ({ titel: voll(finde(S, 'kundinnen', t.kid)), sub: `${fKurz(t.datum)}, ${terminText(S, t)}`, ziel: { hash: 'kundin-' + t.kid } })) };
    }
    if (/(frei|lucke|luecke|platz)/.test(f) && !k) {
      let d = z && z.von >= h ? z.von : h; const gefragt = d, da = x => S.team.some(p => p.aktiv && arbeitszeit(S, p.id, x));
      for (let i = 0; i < 14 && !da(d); i++) d = plusTage(d, 1);
      const zeilen = S.team.filter(p => p.aktiv).map(p => { const fr = freieZeiten(S, { datum: d, mid: p.id, dauer: 60, schritt: 30 }); return { titel: p.name, sub: arbeitszeit(S, p.id, d) ? (fr.length ? fr.slice(0, 6).join(', ') + (fr.length > 6 ? ' und weitere' : '') : 'Kein Platz für 60 Minuten') : 'Nicht im Dienst', ziel: { hash: 'kalender-tag-' + d.replace(/-/g, '') } }; });
      const zu = gefragt !== d ? `${fRel(gefragt)} ist geschlossen${feiertag(gefragt) ? ` (${feiertag(gefragt)})` : ''}. ` : '';
      return { text: `${zu}Freie Startzeiten für 60 Minuten am ${fLang(d)}:`, zeilen };
    }
    if (k) {
      const w = kundenwerte(S, k.id), sie = k.vor;
      if (/(telefon|nummer|handy|erreich|insta|kontakt)/.test(f)) return { text: `${voll(k)} erreichst du unter ${k.tel || 'keiner hinterlegten Nummer'}${k.insta ? ` oder auf Instagram als ${k.insta}` : ''}.`, zeilen: [{ titel: 'Kundenkarte öffnen', sub: voll(k), ziel: { hash: 'kundin-' + k.id } }] };
      if (/(allerg|vertrag)/.test(f)) return { text: k.allergien?.length ? `Bei ${sie} ist hinterlegt: ${k.allergien.join(', ')}.` : `Bei ${sie} ist keine Unverträglichkeit hinterlegt.`, zeilen: [{ titel: 'Kundenkarte öffnen', sub: voll(k), ziel: { hash: 'kundin-' + k.id } }] };
      return { text: `${voll(k)} war ${w.besuche}-mal da${w.letzter ? `, zuletzt am ${fLang(w.letzter.datum)}` : ''}. ${w.naechster ? `Der nächste Termin ist ${fRel(w.naechster.datum).toLowerCase() === 'heute' ? 'heute' : 'am ' + fLang(w.naechster.datum)} um ${w.naechster.von}.` : 'Ein neuer Termin ist noch nicht eingetragen.'}${w.rhythmus ? ` ${sie} kommt etwa alle ${wochen(w.rhythmus.tage) === 1 ? '7 Tage' : wochen(w.rhythmus.tage) + ' Wochen'}.` : ''}`, zeilen: [{ titel: 'Kundenkarte öffnen', sub: k.allergien?.length ? 'Achtung: ' + k.allergien.join(', ') : voll(k), ziel: { hash: 'kundin-' + k.id } }] };
    }
    if (/(verdien|einnahm|umsatz|gewinn|eingenommen|kasse|ausgab|ausgegeben|kosten)/.test(f)) {
      const v = finanzSperre(); if (v) return v; const r = z || { von: h.slice(0, 7) + '-01', bis: h, text: 'im ' + fMonat(h.slice(0, 7)), monat: h.slice(0, 7) };
      const im = x => x.datum >= r.von && x.datum <= r.bis, ein = summe(einnahmen(S).filter(im), x => x.betrag), aus = summe(S.ausgaben.filter(im), x => x.betrag);
      let vgl = ''; if (r.monat) { const c = monatsvergleich(S, r.monat), d = c.vor.ein ? Math.round((c.jetzt.ein / c.vor.ein - 1) * 100) : null; if (d !== null) vgl = d === 0 ? '' : ` Das sind ${Math.abs(d)} % ${d > 0 ? 'mehr' : 'weniger'} Einnahmen als ${c.teil ? 'zur gleichen Zeit ' : ''}im ${fMonat(c.vorMonat).split(' ')[0]}.`; }
      return { text: `${r.text[0].toUpperCase() + r.text.slice(1)} hast du ${geld(ein)} eingenommen${aus ? ` und ${geld(aus)} ausgegeben. Es bleiben ${geld(ein - aus)} Gewinn` : ''}.${vgl}`, zeilen: [{ titel: 'Finanzen öffnen', sub: 'Tage, Ausgaben und Vergleich', ziel: { hash: 'finanzen' } }] };
    }
    if (/(termin|kommt|kommen|kalender|ansteh|los|programm)/.test(f) || (z && z.von >= h)) {
      const r = z || { von: h, bis: h, text: 'heute' }, im = (a, b) => S.termine.filter(t => t.datum >= a && t.datum <= b && belegt(t)).sort(nachZeit), l = im(r.von, r.bis), ein = r.von === r.bis;
      if (!l.length && ein && r.von >= h) {                      // leerer Tag: gleich den nächsten mit Terminen zeigen
        const n = im(plusTage(r.von, 1), '9999-12-31')[0], fe = feiertag(r.von), dann = n ? im(n.datum, n.datum) : [];
        return { text: `${r.text[0].toUpperCase() + r.text.slice(1)} ist nichts eingetragen${fe ? `, es ist ${fe}` : ''}.${n ? ` Weiter geht es am ${fLang(n.datum)} mit ${wort(dann.length, 'Termin', 'Terminen')}.` : ''}`, zeilen: dann.slice(0, 10).map(kz), mehr: Math.max(0, dann.length - 10) };
      }
      return { text: l.length ? `${r.text[0].toUpperCase() + r.text.slice(1)} ${l.length === 1 ? 'steht ein Termin' : `stehen ${l.length} Termine`} im Kalender${ein ? `, der erste um ${l[0].von}` : ''}.` : `${r.text[0].toUpperCase() + r.text.slice(1)} ist nichts eingetragen.`, zeilen: l.slice(0, 10).map(t => ({ ...kz(t), wert: ein ? t.von : `${fKurz(t.datum).split(',')[0]} ${t.von}` })), mehr: Math.max(0, l.length - 10) };
    }
    return { unklar: true, text: 'Das kann ich noch nicht beantworten. Ich kenne deine Termine, Kundinnen, Einnahmen, Ausgaben und dein Lager. Versuch es zum Beispiel so:' };
  }

  BD.logik = { STATUS, FUNKTIONEN, RECHTE, FRAGEN, festhalten, formularStand, angabe, finde, voll, belegt, nachZeit, bis, vorbei, laeuft, bereichVon, terminText, termineAm, abwesenheit, arbeitszeit, freieZeiten, naechsteFreie, konflikt, preisVon, dauerVon, anzahlungFuer,
    angezahlt, rest, offenerBetrag, zahlstatus, offeneRechnungen, einnahmen, monatswerte, monatsvergleich, beliebteBehandlungen, umsatzProPerson, auslastung, statistik, besuche, letzterBesuch, istStamm, naechsterTermin, rhythmus, wochen, wiederbuchungen,
    langeNichtDa, geburtstage, kundenwerte, nachbestellen, bestellmenge, gutscheinPruefen, fehlendeFormulare, wartelistePlatz, passendeWartende, paket, imPaket, paketFuer, darf, platzFuerKundin, fuelle, nachrichten, aufgaben, antwort };
}
