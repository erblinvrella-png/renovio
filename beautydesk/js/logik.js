'use strict';
/* BeautyDesk – Rechenlogik. Reine Funktionen auf dem Datenstand S, ohne Oberfläche.
   Termin:  { id, kid, dids, was, art, datum, von, dauer, preis, mid, status, zahlung: { datum, womit, betrag }, karte }
            status: offen, fertig oder fehlte (nicht gekommen). Nachgetragene Behandlungen haben keine Uhrzeit (von: '').
   Buchung: { id, datum, was, betrag }, bei Ausgaben ist betrag negativ */
{
  const { heute, jetztMin, minuten, uhr, wochentag, feiertag, summe, klein } = BD;

  const finde = (S, art, id) => S[art].find(x => x.id === id);
  const name = (S, kid) => finde(S, 'kundinnen', kid)?.name || 'Ehemalige Kundin';
  const bis = t => minuten(t.von) + t.dauer;
  const belegt = t => !!t.von && t.status !== 'fehlte';
  const nachZeit = (a, b) => (a.datum + (a.von || '99')).localeCompare(b.datum + (b.von || '99'));
  const vorbei = t => t.datum < heute() || (t.datum === heute() && (!t.von || bis(t) <= jetztMin()));
  const laeuft = t => t.status === 'offen' && t.datum === heute() && minuten(t.von) <= jetztMin() && bis(t) > jetztMin();
  /* Mehrere Behandlungen in einem Termin: Namen, Dauer und Preis zusammen */
  const zusammen = (S, dids) => { const l = dids.map(d => finde(S, 'dienste', d)).filter(Boolean); return { was: l.map(d => d.name).join(' + '), art: l[0]?.art || S.laden.arten[0], dauer: summe(l, d => d.dauer), preis: summe(l, d => d.preis) }; };

  /* ---------- Kalender ---------- */
  const termineAm = (S, datum, mid) => S.termine.filter(t => t.datum === datum && (!mid || t.mid === mid)).sort(nachZeit);
  const oeffnung = (S, datum) => { const z = S.laden.woche[wochentag(datum)]; return z && !feiertag(datum) ? z.map(minuten) : null; };
  const belegtAm = (S, datum, mid, ohne) => termineAm(S, datum, mid).filter(t => belegt(t) && t.id !== ohne);
  /* Freie Anfangszeiten: jede halbe Stunde und direkt im Anschluss an einen Termin, damit keine Lücken entstehen */
  function freieZeiten(S, { datum, dauer, mid, ohne }) {
    const z = oeffnung(S, datum); if (!z || datum < heute()) return [];
    const voll = belegtAm(S, datum, mid, ohne).map(t => [minuten(t.von), bis(t)]), frueh = datum === heute() ? jetztMin() : 0, starts = voll.map(([, b]) => b);
    for (let v = z[0]; v < z[1]; v += 30) starts.push(v);
    return [...new Set(starts)].filter(v => v >= z[0] && v >= frueh && v + dauer <= z[1] && !voll.some(([a, b]) => v < b && v + dauer > a)).sort((a, b) => a - b).map(uhr);
  }
  /* Lücken von mindestens einer halben Stunde, für die Tagesansicht */
  function luecken(S, datum, mid) {
    const z = oeffnung(S, datum), l = []; if (!z || datum < heute()) return l;
    let ab = datum === heute() ? Math.max(z[0], Math.ceil(jetztMin() / 15) * 15) : z[0];
    for (const t of belegtAm(S, datum, mid)) { if (minuten(t.von) - ab >= 30) l.push([ab, minuten(t.von)]); ab = Math.max(ab, bis(t)); }
    if (z[1] - ab >= 30) l.push([ab, z[1]]);
    return l.map(([a, b]) => ({ von: uhr(a), bis: uhr(b), ganz: a === z[0] && b === z[1] }));
  }
  const konflikt = (S, { id, datum, von, dauer, mid }) => von ? belegtAm(S, datum, mid, id).find(t => minuten(von) < bis(t) && minuten(von) + dauer > minuten(t.von)) || null : null;

  /* ---------- Kundinnen ---------- */
  /* Nummern finden sich mit und ohne Leerzeichen, und 0170 findet auch +49 170 */
  const ziffern = t => t.replace(/\D/g, ''), ohneVorwahl = t => ziffern(t).replace(/^((00)?49|0)/, '');
  const suche = (S, q) => { const w = klein(q).trim(), nr = /^[\d\s+/().-]+$/.test(w) && ziffern(w).length > 2 ? w : '', kurz = ohneVorwahl(nr);
    return S.kundinnen.filter(k => !w || klein(k.name).includes(w) || (nr && ziffern(k.tel).includes(ziffern(nr))) || (kurz && ohneVorwahl(k.tel).startsWith(kurz))).sort((a, b) => a.name.localeCompare(b.name, 'de')); };
  /* Neueste zuerst, am selben Tag das zuletzt Eingetragene */
  const besuche = (S, kid) => S.termine.filter(t => t.kid === kid && (t.status !== 'offen' || t.karte)).reverse().sort((a, b) => nachZeit(b, a));
  const naechster = (S, kid) => S.termine.filter(t => t.kid === kid && t.status === 'offen' && !vorbei(t)).sort(nachZeit)[0] || null;
  const letzteKarte = (S, kid, art) => besuche(S, kid).find(t => t.karte && (!art || t.karte.art === art)) || null;
  /* Wer am 29. Februar geboren ist, feiert in anderen Jahren am 1. März */
  const geburtstage = (S, datum) => { const schalt = new Date(+datum.slice(0, 4), 1, 29).getMonth() === 1, tag = datum.slice(5); return S.kundinnen.filter(k => k.geb && (k.geb.slice(5) === tag || (!schalt && tag === '03-01' && k.geb.slice(5) === '02-29'))); };

  /* ---------- Geld ---------- */
  function geldListe(S, monat) {
    const t = S.termine.filter(t => t.zahlung?.datum.startsWith(monat)).map(t => ({ datum: t.zahlung.datum, titel: name(S, t.kid), sub: t.was, betrag: t.zahlung.betrag, womit: t.zahlung.womit, tid: t.id }));
    const b = S.buchungen.filter(b => b.datum.startsWith(monat)).map(b => ({ datum: b.datum, titel: b.was, sub: '', betrag: b.betrag, bid: b.id }));
    return [...t, ...b].reverse().sort((a, b) => b.datum.localeCompare(a.datum));
  }
  const monatswerte = (S, monat) => { const l = geldListe(S, monat), ein = summe(l, x => Math.max(0, x.betrag)), aus = summe(l, x => Math.max(0, -x.betrag)); return { ein, aus, rest: ein - aus }; };
  const nichtKassiert = S => S.termine.filter(t => t.status === 'offen' && vorbei(t)).sort(nachZeit);

  BD.logik = { finde, name, bis, belegt, nachZeit, vorbei, laeuft, zusammen, termineAm, oeffnung, freieZeiten, luecken, konflikt, suche, besuche, naechster, letzteKarte, geburtstage, geldListe, monatswerte, nichtKassiert };
}
